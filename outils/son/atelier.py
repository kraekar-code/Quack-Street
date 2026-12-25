"""Atelier son de Couac Street : jouer une partition, sculpter un bruit, écrire un MP3.

Les musiques sont écrites note par note dans musiques.py et jouées par FluidSynth avec la
banque libre MuseScore_General (MIT). Les bruitages de bruitages.py sont calculés ici, à partir
de sinus et de bruit, sauf les couacs : ce sont de vrais canards (prises/canards.mp3, CC0).
"""
import os
import re
import subprocess
import tempfile
import wave

import mido
import numpy as np
from scipy.signal import butter, fftconvolve, resample_poly, sosfilt

SR = 44100
BANQUE = os.environ.get('BANQUE_SON', '/usr/share/sounds/sf3/MuseScore_General.sf3')
SORTIE = os.path.join(os.path.dirname(__file__), '..', '..', 'public', 'son')
hasard = np.random.default_rng(8)

# --- Partitions -----------------------------------------------------------
# « C5:1 A4:.5 r:.5 C4+E4+G4:2! » : note, durée en temps ; + pour un accord, ! pour un accent, ' pour piqué.
DEMI = {'C': 0, 'D': 2, 'E': 4, 'F': 5, 'G': 7, 'A': 9, 'B': 11}
ACCORDS = {
    '': (0, 4, 7), 'm': (0, 3, 7), '7': (0, 4, 7, 10), 'm7': (0, 3, 7, 10), 'M7': (0, 4, 7, 11),
    '6': (0, 4, 7, 9), 'm6': (0, 3, 7, 9), 'dim': (0, 3, 6, 9), 'm7b5': (0, 3, 6, 10), '7b9': (0, 4, 10, 13), 'sus': (0, 5, 7),
}


def hauteur(nom):
    m = re.fullmatch(r'([A-G])([#b]?)(-?\d)', nom)
    return 12 * (int(m[3]) + 1) + DEMI[m[1]] + {'#': 1, 'b': -1, '': 0}[m[2]]


def accord(nom, grave=48):
    """Notes d'un accord, resserrées au-dessus de la note `grave`."""
    m = re.fullmatch(r'([A-G][#b]?)(.*)', nom)
    base = hauteur(m[1] + '0') % 12
    return sorted((base + i - grave) % 12 + grave for i in ACCORDS[m[2]])


def basse(nom, grave=33):
    m = re.fullmatch(r'([A-G][#b]?)(.*)', nom)
    f = (hauteur(m[1] + '0') % 12 - grave) % 12 + grave
    quinte = f + ACCORDS[m[2]][2]
    return f, quinte if quinte <= grave + 14 else quinte - 12


class Morceau:
    """Des pistes de notes, comptées en temps, jouées par de vrais échantillons d'instruments."""

    def __init__(self, bpm, swing=0.0):
        self.bpm, self.swing, self.notes, self.pistes = bpm, swing, [], []

    def piste(self, programme, volume=90, pan=64, reverb=45, percu=False):
        n = len(self.pistes)
        canal = 9 if percu else (n if n < 9 else n + 1)
        self.pistes.append((canal, programme, volume, pan, reverb))
        return canal

    def note(self, canal, debut, duree, h, force=80):
        # Le swing retarde les croches « en l'air ».
        if self.swing and abs(debut % 1 - 0.5) < 1e-6:
            debut += self.swing
            duree = max(0.1, duree - self.swing)
        self.notes.append((debut, duree, canal, int(h), int(np.clip(force, 1, 127))))

    def chante(self, canal, debut, texte, force=80, lie=0.92, transpose=0):
        mesures = {sum(float(n.split(':')[1].rstrip("!'")) for n in b.split()) for b in texte.split('|') if b.strip()}
        assert len(mesures) <= 1, f'mesures inégales {mesures} : {texte[:60]}'
        t = debut
        for mot in texte.replace('|', ' ').split():
            corps, duree = mot.split(':')
            accent, pique = duree.endswith('!'), duree.endswith("'")
            duree = float(duree.rstrip("!'"))
            if corps != 'r':
                f = force + (18 if accent else 0) + (5 if t % 2 == 0 else 0)
                for h in corps.split('+'):
                    self.note(canal, t, duree * (0.4 if pique else lie), hauteur(h) + transpose, f)
            t += duree
        return t

    def joue(self, duree_temps=None, queue=2.5, reverb=(0.55, 0.35, 0.8)):
        """Rend le morceau en stéréo ; `queue` secondes de résonance dépassent de la fin."""
        mid = mido.MidiFile(ticks_per_beat=480)
        tr = mido.MidiTrack()
        mid.tracks.append(tr)
        tr.append(mido.MetaMessage('set_tempo', tempo=mido.bpm2tempo(self.bpm)))
        for canal, prog, vol, pan, rev in self.pistes:
            tr.append(mido.Message('program_change', channel=canal, program=prog))
            for cc, v in ((7, vol), (10, pan), (91, rev), (93, 0)):
                tr.append(mido.Message('control_change', channel=canal, control=cc, value=v))
        ev = []
        for d, l, c, h, f in self.notes:
            # Un soupçon d'irrégularité, comme de vraies mains.
            d = max(0, d + hasard.normal(0, 0.006))
            f = int(np.clip(f + hasard.normal(0, 3), 1, 127))
            ev += [(round(d * 480), 1, c, h, f), (round((d + l) * 480), 0, c, h, 0)]
        t = 0
        for q, on, c, h, f in sorted(ev):
            tr.append(mido.Message('note_on' if on else 'note_off', channel=c, note=h, velocity=f, time=q - t))
            t = q
        with tempfile.TemporaryDirectory() as tmp:
            mid.save(tmp + '/m.mid')
            piece, humide, largeur = reverb
            subprocess.run(['fluidsynth', '-ni', '-q', '-g', '0.5', '-r', str(SR), '-C', '0', '-R', '1',
                            '-o', f'synth.reverb.room-size={piece}', '-o', f'synth.reverb.level={humide}',
                            '-o', f'synth.reverb.width={largeur}', '-F', tmp + '/m.wav', BANQUE, tmp + '/m.mid'],
                           check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
            with wave.open(tmp + '/m.wav') as w:
                x = np.frombuffer(w.readframes(w.getnframes()), '<i2').reshape(-1, 2) / 32768
        fin = max(d + l for d, l, *_ in self.notes) if duree_temps is None else duree_temps
        n = int((fin * 60 / self.bpm + queue) * SR)
        x = np.pad(x, ((0, max(0, n - len(x))), (0, 0)))[:n]
        f = int(min(queue, 1.5) * SR)
        if f:
            x[-f:] *= np.linspace(1, 0, f)[:, None] ** 2
        return x


# --- Bruits ---------------------------------------------------------------
def temps(d):
    return np.arange(int(d * SR)) / SR


def courbe(points, n):
    """Ligne brisée : [(0, 300), (.5, 500), (1, 200)] étirée sur n échantillons."""
    x, y = zip(*points)
    return np.interp(np.linspace(0, 1, n), x, y)


def env(d, attaque=0.005, chute=4.0):
    t = temps(d)
    return np.minimum(1, t / attaque) * np.exp(-chute * t / d) * np.minimum(1, (d - t) / 0.01)


def filtre(x, bas=None, haut=None, ordre=2):
    if bas and haut:
        s = butter(ordre, [bas, haut], 'band', fs=SR, output='sos')
    elif bas:
        s = butter(ordre, bas, 'high', fs=SR, output='sos')
    else:
        s = butter(ordre, haut, 'low', fs=SR, output='sos')
    return sosfilt(s, x, axis=0)


def souffle(d, bas, haut, ordre=2):
    return filtre(hasard.normal(0, 0.3, int(d * SR)), bas, haut, ordre)


def bois(f=800, d=0.12, dur=0.35):
    """Petit choc sur du bois : trois modes propres d'une lame et le grain de l'impact."""
    t = temps(d)
    x = sum(a * np.sin(2 * np.pi * f * r * t) * np.exp(-t * k / d) for r, a, k in ((1, 1, 6), (2.57, 0.45, 10), (4.95, 0.2, 16)))
    x[:int(0.006 * SR)] += dur * souffle(0.006, 900, 7000)[:int(0.006 * SR)] * 3
    return x * np.minimum(1, t / 0.0008) * np.minimum(1, (d - t) / 0.008)


def tinte(f=2000, d=0.8, modes=((1, 1, 4), (2.76, 0.5, 6), (5.4, 0.25, 9), (8.9, 0.12, 13))):
    """Métal : clochette, pièce."""
    t = temps(d)
    return sum(a * np.sin(2 * np.pi * f * r * t + r) * np.exp(-t * k / d) for r, a, k in modes if f * r < 17000) * np.minimum(1, t / 0.001) * np.minimum(1, (d - t) / 0.02)


def goutte(f=500, d=0.12, monte=2.2):
    t = temps(d)
    return np.sin(2 * np.pi * np.cumsum(f * (1 + (monte - 1) * (t / d) ** 1.5)) / SR) * env(d, 0.004, 4)


def voix(d, f0, formants, rape=0.35, air=0.12, attaque=0.012, chute=0.05, pente=0.9):
    """Une gorge : des harmoniques sculptées par des formants mobiles.

    f0 et chaque formant sont des lignes brisées ; `rape` donne le côté éraillé.
    """
    n = int(d * SR)
    t = temps(d)
    f = courbe(f0, n) * (1 + 0.012 * filtre(hasard.normal(0, 1, n), haut=60) * 8)
    ph = 2 * np.pi * np.cumsum(f) / SR
    fs = [(courbe(pts, n), largeur, gain) for pts, largeur, gain in formants]
    x = np.zeros(n)
    for k in range(1, int(9000 / f.min()) + 1):
        fk = k * f
        g = sum(a / (1 + ((fk - c) / l) ** 2) for c, l, a in fs) * (fk / 500 + 1) ** -pente
        x += g * (fk < 12000) * np.sin(k * ph + 0.35 * k * k % 6.28)
    x *= 1 - rape * (0.5 + 0.5 * np.sin(ph / 2 + 0.6)) - rape * 0.4 * (0.5 + 0.5 * np.sin(ph / 3))
    bruit = souffle(d, 900, 5000)[:n]
    x += air * bruit * np.abs(x).max()
    e = np.minimum(1, t / attaque) * np.minimum(1, (d - t) / chute)
    return x * e * np.linspace(1, 0.65, n) / np.abs(x).max()


_prises = {}


def canard(debut, fin, vitesse=1.0):
    """Un extrait de l'enregistrement de vrais canards, entre deux instants en secondes.

    `vitesse` change un peu la taille du canard : 0.9 plus gros, 1.1 plus petit.
    """
    if 'canards' not in _prises:
        brut = subprocess.run(['ffmpeg', '-v', 'quiet', '-i', os.path.join(os.path.dirname(__file__), 'prises', 'canards.mp3'),
                               '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'], check=True, stdout=subprocess.PIPE).stdout
        _prises['canards'] = filtre(np.frombuffer(brut, '<f4').astype(float), bas=170, ordre=4)  # sans le ronflement du lieu
    x = _prises['canards'][int(debut * SR):int(fin * SR)]
    x = resample_poly(x, 100, round(100 * vitesse))
    t = np.arange(len(x)) / SR
    return x * np.minimum(1, t / 0.006) * np.minimum(1, (t[-1] - t) / 0.03) / np.abs(x).max()


# Des couacs isolés, nets, pour les foules.
SEULS = ((0.37, 0.71), (0.79, 1.15), (1.40, 1.66), (1.87, 2.14), (5.38, 5.46), (5.67, 5.90), (6.12, 6.27), (18.30, 18.44), (18.49, 18.67), (19.19, 19.34))


def couac(k, vitesse=1.0):
    return canard(*SEULS[k % len(SEULS)], vitesse)


def pose(total, *couches):
    """Mélange : pose(durée, (départ, son, volume, panoramique), ...) en stéréo."""
    out = np.zeros((int(total * SR), 2))
    for depart, x, vol, *pan in couches:
        p = pan[0] if pan else 0
        if x.ndim == 1:
            a = (p + 1) * np.pi / 4
            x = np.stack([x * np.cos(a), x * np.sin(a)], 1) * 1.2
        i = int(depart * SR)
        n = min(len(x), len(out) - i)
        if n > 0:
            out[i:i + n] += vol * x[:n]
    return out


_ri = {}


def salle(x, duree=0.5, humide=0.16):
    """La même petite pièce en bois autour de tous les bruitages, pour qu'ils vivent ensemble."""
    if duree not in _ri:
        g = np.random.default_rng(3)
        t = temps(duree)
        r = g.normal(0, 1, (len(t), 2)) * np.exp(-6.9 * t / duree)[:, None]
        r[:int(0.008 * SR)] = 0
        r = filtre(r, 250, 5500)
        _ri[duree] = r / np.sqrt((r ** 2).sum(0))
    if x.ndim == 1:
        x = np.stack([x, x], 1)
    x = np.pad(x, ((0, int(duree * 0.7 * SR)), (0, 0)))
    w = np.stack([fftconvolve(x[:, c], _ri[duree][:, c])[:len(x)] for c in (0, 1)], 1)
    return x + humide * w * 2


# --- Écriture -------------------------------------------------------------
def niveau(x):
    """Volume perçu, en dB : moyenne des passages non silencieux, graves et extrêmes aigus atténués."""
    y = filtre(filtre(x if x.ndim > 1 else x[:, None], bas=120), haut=8000)
    b = int(0.05 * SR)
    n = max(1, len(y) // b)
    e = np.array([np.mean(y[i * b:(i + 1) * b] ** 2) for i in range(n)]) * 2
    e = e[e > e.max() * 0.03]
    return 10 * np.log10(e.mean() + 1e-12)


def ecris(nom, x, db=-20, debit=96, mono=False, crete=0.89):
    """Règle le volume perçu, arrondit les crêtes et encode."""
    x = x * 10 ** ((db - niveau(x)) / 20)
    haut = np.abs(x).max()
    if haut > crete:  # saturation douce : rien ne claque
        s = 0.6 * crete
        a = np.abs(x)
        x = np.where(a > s, np.sign(x) * (s + (crete - s) * np.tanh((a - s) / (crete - s))), x)
    if mono:
        x = x.mean(1, keepdims=True)
    os.makedirs(SORTIE, exist_ok=True)
    pcm = (np.clip(x, -1, 1) * 32767).astype('<i2').tobytes()
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 's16le', '-ar', str(SR), '-ac', str(x.shape[1]), '-i', '-',
                    '-c:a', 'libmp3lame', '-b:a', f'{debit}k', '-map_metadata', '-1', os.path.join(SORTIE, nom + '.mp3')], input=pcm, check=True)
    print(f'{nom:22s} {len(x) / SR:6.2f} s  crête brute {haut:.2f}')
