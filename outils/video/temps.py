# Place les phrases l'une après l'autre et mesure la force de la voix, pour faire remuer Mamie.
# python3 temps.py fr|en clé…
import json, os, re, subprocess, sys

# La vidéo d'ouverture a ses propres phrases, et un silence choisi avant chacune.
SILENCES = {'v1': 0, 'v2': .45, 'v3': .95, 'v4': 1.55, 'v5': .95, 'v6': 1.6, 'v7': 1.5, 'v8': 2.9, 'v9': 1.0, 'v10': 3.6, 'v11': 2.0}


def phrases(cle, langue):
    if cle == 'bienvenue':
        return [(n, f'ouverture/voix/{langue}/{n}.mp3') for n in SILENCES]
    tout = [(n, f'../../public/son/voix/{langue}/lecon-{cle}-{n}.mp3') for n in ('1', '2', '3', 'vrai')]
    return [(n, f) for n, f in tout if os.path.exists(f)]


def telephone():
    """Le style des téléphones, sans les règles d'écran : dans la vidéo, l'écran fait 1920 de large."""
    css = open('../../public/phone.css').read()
    while (m := re.search(r'@media[^{]*\{', css)):
        i, fond = m.end(), 1
        while fond:
            fond += {'{': 1, '}': -1}.get(css[i], 0)
            i += 1
        css = css[:m.start()] + css[i:]
    open('temps/tel.css', 'w').write(css)


def place(cle, langue, mots):
    import numpy as np
    ouverture = cle == 'bienvenue'
    t, V = 2.0 if ouverture else 2.2 if cle == 'renard' else 1.55, {}
    for n, f in phrases(cle, langue):
        x = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', f, '-ac', '1', '-ar', '48000', '-f', 'f32le', '-'], capture_output=True).stdout, np.float32)
        d = len(x) / 48000 - .12
        t += SILENCES[n] if ouverture else 0 if not V else .9 if n == 'vrai' else .75
        V[n] = dict(t=round(t, 3), d=round(d, 3), mots=mots[f'{cle}-{n}'], f=f, x=x)
        t += d
    D = round(t + (4.6 if ouverture else 2.0 if 'vrai' in V else 2.4), 2)
    env = np.zeros(int(D * 60) + 2)
    for v in V.values():
        x = v.pop('x')
        for i in range(0, len(x) - 800, 800):
            q = int(v['t'] * 60) + i // 800
            if q < len(env):
                env[q] = np.sqrt(np.mean(x[i:i + 800] ** 2))
    env = np.minimum(1, np.convolve(env, np.ones(5) / 5, 'same') / .18)
    json.dump(dict(voix=V, duree=D), open(f'temps/{langue}/{cle}.json', 'w'))
    T = dict(voix=V, duree=D, musique=1.0 if ouverture else .2, env=[round(float(e), 2) for e in env])
    open(f'temps/{langue}/{cle}.js', 'w').write('const TEMPS=' + json.dumps(T, ensure_ascii=False))
    print(langue, cle, D)


if __name__ == '__main__':
    langue, cles = sys.argv[1], sys.argv[2:]
    os.makedirs(f'temps/{langue}', exist_ok=True)
    telephone()
    mots = json.load(open(f'mots/{langue}.json'))
    for cle in cles:
        place(cle, langue, mots)
