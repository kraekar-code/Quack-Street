// Couac Street sur Internet, chez Cloudflare (voir wrangler.jsonc et « Mettre en ligne » dans le README).
// Les images, les sons et les pages sont servis directement par Cloudflare, sans passer par ce code.
// Chaque partie vit dans son propre objet « Mare », qui dort entre deux gestes : endormi, il ne consomme rien.
import { DurableObject } from 'cloudflare:workers';
import G from './engine.js';
import Salle from './salle.js';
import SIZES from './video-tailles.json';

const GONE = 4404; // le même numéro que dans public/lien.js
const json = (status, obj) => Response.json(obj, { status, headers: { 'Cache-Control': 'no-store' } });
const missing = () => json(404, { error: 'Partie introuvable.' });

// Un message du jeu est tout petit : on arrête de lire dès qu'il est trop long, sans réveiller la partie.
async function bodyOf(req) {
  if (!req.body) return '';
  const parts = [];
  let size = 0;
  for await (const part of req.body) {
    size += part.length;
    if (size > Salle.MAX_BODY) throw new G.RuleError('Message trop long.');
    parts.push(part);
  }
  return new TextDecoder().decode(await new Blob(parts).arrayBuffer());
}

export class Mare extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    const saved = ctx.storage.kv.get('room');
    this.room = saved ? JSON.parse(saved) : null;
    // Répond aux signes de vie des appareils sans réveiller la partie.
    ctx.setWebSocketAutoResponse(new WebSocketRequestResponsePair('ping', 'pong'));
  }

  alive() { return Boolean(this.room) && Salle.alive(this.room); }
  save() { this.ctx.storage.kv.put('room', JSON.stringify(this.room)); }

  broadcast(leaving) {
    const clients = this.ctx.getWebSockets().filter((ws) => ws !== leaving && ws.readyState === WebSocket.OPEN)
      .map((ws) => ({ ws, tokens: ws.deserializeAttachment() }));
    const online = clients.flatMap((c) => c.tokens);
    for (const c of clients) {
      try { c.ws.send(JSON.stringify(Salle.snapshot(this.room, c.tokens, online))); } catch { /* vient de partir */ }
    }
  }

  async fetch(req) {
    const url = new URL(req.url);
    const code = url.searchParams.get('code');
    try {
      if (url.pathname === '/api/room' || url.pathname === '/api/solo') {
        const body = url.pathname === '/api/solo' ? Salle.parse(await req.text()) : null;
        if (this.alive()) return json(409, { error: 'Ce code est pris.' });
        this.room = body ? Salle.newSolo(code, body) : Salle.newRoom(code);
        this.save();
        await this.ctx.storage.setAlarm(Date.now() + Salle.ROOM_TTL);
        return json(200, { code, host: this.room.host, ...(body && { token: this.room.tokens[0] }) });
      }
      if (url.pathname === '/api/events') return this.listen(req, url);
      const body = Salle.parse(await req.text());
      if (!this.alive()) return missing();
      const out = Salle.act(this.room, body);
      Salle.playBots(this.room);
      this.room.touched = Date.now();
      this.save();
      this.broadcast();
      return json(200, out);
    } catch (e) {
      if (e instanceof G.RuleError) return json(400, { error: e.message });
      throw e;
    }
  }

  listen(req, url) {
    const upgrade = req.headers.get('Upgrade') === 'websocket';
    if (!upgrade) return this.alive() ? new Response(null, { status: 204 }) : missing();
    const [client, server] = Object.values(new WebSocketPair());
    if (!this.alive()) {
      // Un navigateur ne voit pas la réponse 404 d'un WebSocket : on ouvre, et on le dit en fermant.
      server.accept();
      server.close(GONE, 'Partie introuvable.');
      return new Response(null, { status: 101, webSocket: client });
    }
    this.ctx.acceptWebSocket(server);
    server.serializeAttachment((url.searchParams.get('tokens') || '').split(',').filter(Boolean).slice(0, 8).map((t) => t.slice(0, 40)));
    this.broadcast();
    return new Response(null, { status: 101, webSocket: client });
  }

  webSocketMessage() { /* les gestes passent par /api/act */ }
  webSocketClose(ws) { if (this.alive()) this.broadcast(ws); }
  webSocketError(ws) { if (this.alive()) this.broadcast(ws); }

  // Un jour après le dernier geste, la partie s'efface.
  async alarm() {
    if (this.alive()) { await this.ctx.storage.setAlarm(this.room.touched + Salle.ROOM_TTL); return; }
    for (const ws of this.ctx.getWebSockets()) ws.close(GONE, 'Partie introuvable.');
    this.room = null;
    await this.ctx.storage.deleteAll();
  }
}

// Safari ne lit une vidéo que si le serveur sait en donner un morceau, ce que Cloudflare ne fait pas tout seul.
async function video(req, env) {
  const all = await env.ASSETS.fetch(new Request(req.url));
  const size = SIZES[new URL(req.url).pathname]; // Cloudflare ne la donne pas ici
  const headers = new Headers(all.headers);
  headers.set('Accept-Ranges', 'bytes');
  headers.set('Cache-Control', 'public, max-age=86400');
  const m = /^bytes=(\d*)-(\d*)$/.exec(req.headers.get('Range') || '');
  if (all.status !== 200 || !size || !m || !(m[1] || m[2])) return new Response(all.body, { status: all.status, headers });
  const start = m[1] ? Number(m[1]) : Math.max(0, size - Number(m[2]));
  const end = m[1] && m[2] ? Math.min(size - 1, Number(m[2])) : size - 1;
  if (start > end) {
    await all.body.cancel();
    return new Response(null, { status: 416, headers: { 'Content-Range': `bytes */${size}` } });
  }
  headers.set('Content-Range', `bytes ${start}-${end}/${size}`);
  headers.set('Content-Length', String(end - start + 1));
  return new Response(start === 0 && end === size - 1 ? all.body : piece(all.body, start, end - start + 1), { status: 206, headers });
}
// Au fil de l'eau : la vidéo n'est jamais entière en mémoire.
function piece(body, skip, left) {
  const { readable, writable } = new FixedLengthStream(left);
  (async () => {
    const reader = body.getReader();
    const writer = writable.getWriter();
    try {
      while (left > 0) {
        const { done, value } = await reader.read();
        if (done) break;
        const part = value.subarray(Math.min(skip, value.length), skip + left);
        skip = Math.max(0, skip - value.length);
        left -= part.length;
        if (part.length) await writer.write(part);
      }
      await writer.close();
    } catch { /* le lecteur est parti, ou a sauté plus loin */ }
    await reader.cancel().catch(() => {});
  })();
  return readable;
}

export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    if (url.pathname.startsWith('/video/')) return video(req, env);
    if (url.pathname === '/api/where') return json(200, { online: true });
    const mare = (code) => env.MARES.get(env.MARES.idFromName(code));
    try {
      if (req.method === 'POST' && ['/api/room', '/api/solo'].includes(url.pathname)) {
        const body = await bodyOf(req);
        for (let i = 0; i < 5; i++) {
          const code = Salle.newCode();
          const r = await mare(code).fetch(`https://mare${url.pathname}?code=${code}`, { method: 'POST', body });
          if (r.status !== 409) return r;
        }
        return json(503, { error: 'Trop de parties en cours.' });
      }
      const code = (url.searchParams.get('code') || '').toUpperCase();
      const known = url.pathname === '/api/events' || (req.method === 'POST' && url.pathname === '/api/act');
      if (!known || !/^[A-Z]{4}$/.test(code)) return missing();
      if (url.pathname === '/api/events') return await mare(code).fetch(req);
      return await mare(code).fetch(req.url, { method: 'POST', body: await bodyOf(req) });
    } catch (e) {
      if (e instanceof G.RuleError) return json(400, { error: e.message });
      // Le plus souvent : le quota gratuit du jour est atteint. Rien n'est facturé, le jeu reprend le lendemain.
      console.error(e);
      return json(503, { error: 'Trop de parties en cours.' });
    }
  },
};
