// Le lien permanent avec le jeu, le même pour la TV et les téléphones.
// À la maison (server.js) c'est un flux SSE. Sur Internet (en-ligne.mjs) c'est un WebSocket :
// l'hébergeur peut alors endormir la partie entre deux gestes, et elle ne coûte rien.
// S'utilise comme un EventSource : onmessage, onerror, readyState (2 = fermé pour de bon), close().
const Lien = (() => {
  const GONE = 4404; // la partie n'existe plus
  const BEAT = 30000; // un signe de vie, pour repérer vite un téléphone qui a changé de réseau
  let asked = null;
  // { online } sur Internet, { lan, port } à la maison.
  const where = () => (asked ||= fetch('/api/where').then((r) => r.json()).catch((e) => { asked = null; throw e; }));

  function open(query) {
    const lien = { readyState: 0, onmessage: null, onerror: null };
    let line = null;
    let beat = null;
    let retry = null;
    let wait = 1000;
    const failed = () => { if (lien.onerror) lien.onerror(); };
    const later = () => {
      retry = setTimeout(connect, wait);
      wait = Math.min(wait * 2, 20000);
      failed();
    };
    lien.close = () => {
      lien.readyState = 2;
      clearTimeout(retry);
      clearInterval(beat);
      if (line) line.close();
    };

    function home() {
      line = new EventSource(`/api/events?${query}`);
      line.onmessage = (e) => { lien.readyState = 1; if (lien.onmessage) lien.onmessage(e); };
      line.onerror = () => { lien.readyState = line.readyState; failed(); };
    }
    function online() {
      const ws = line = new WebSocket(`${location.origin.replace(/^http/, 'ws')}/api/events?${query}`);
      let quiet = 0; // signes de vie restés sans réponse
      const over = (code) => {
        if (line !== ws || lien.readyState === 2) return;
        line = null;
        clearInterval(beat);
        if (code === GONE) { lien.readyState = 2; failed(); return; }
        lien.readyState = 0;
        later();
      };
      ws.onmessage = (e) => {
        if (line !== ws || lien.readyState === 2) return;
        quiet = 0;
        if (e.data === 'pong') return;
        wait = 1000;
        lien.readyState = 1;
        if (lien.onmessage) lien.onmessage(e);
      };
      ws.onclose = (e) => over(e.code);
      clearInterval(beat);
      beat = setInterval(() => {
        if (ws.readyState > 1 || quiet > 1) { ws.close(); over(); return; }
        if (ws.readyState === 1) { ws.send('ping'); quiet++; }
      }, BEAT);
    }
    async function connect() {
      let w;
      try { w = await where(); } catch { if (lien.readyState !== 2) later(); return; }
      if (lien.readyState === 2) return;
      if (w.online) online(); else home();
    }
    connect();
    return lien;
  }
  return { open, where };
})();
