"""Les petits sons de Couac Street. Chacun doit se reconnaître les yeux fermés.

Trois règles : chaque canard a sa voix ; ce qui monte est au marimba, ce qui baisse au basson ;
chaque commerce a son objet (l'aile du moulin, la sonnette du boulanger, la camionnette du glacier).

    python3 outils/son/bruitages.py [nom ...]
"""
import sys

import numpy as np

from atelier import (SR, Morceau, bois, couac, courbe, ecris, env, filtre, goutte, hasard, pose, salle, souffle, temps,
                     tinte, voix)


def joue(bpm, *parties, percu=(), queue=1.5):
    """Quelques notes : (instrument, volume, panoramique, départ, partition, force)."""
    m = Morceau(bpm)
    for prog, vol, pan, t, texte, force in parties:
        m.chante(m.piste(prog, vol, pan), t, texte, force)
    if percu:
        c = m.piste(0, 100, percu=True)
        for t, inst, f in percu:
            m.note(c, t, 0.4, inst, f)
    return m.joue(queue=queue)


# --- Les canards -----------------------------------------------------------
def c_bivouac():  # posé : deux couacs graves, il a tout calculé
    return pose(0.95, (0, couac(205, 0.24, 0.86), 0.9), (0.42, couac(188, 0.32, 0.84, 0.62), 1))


def c_rafale():  # pressée : trois couacs en escalier
    return pose(0.75, (0, couac(290, 0.11), 0.8), (0.15, couac(335, 0.11), 0.9), (0.3, couac(400, 0.24, 1.08, 0.75), 1))


def c_cire():  # rieur : la voix remonte, avec une goutte
    haut = voix(0.32, [(0, 250), (0.4, 285), (1, 420)],
                [([(0, 450), (0.3, 950), (1, 1050)], 170, 1), ([(0, 900), (0.3, 1750), (1, 2000)], 220, 0.8), ([(0, 2600), (1, 3000)], 350, 0.45)])
    return pose(0.95, (0, couac(265, 0.16), 0.9), (0.24, haut, 1), (0.6, goutte(700, 0.13), 0.5), (0.74, goutte(950, 0.1), 0.35))


def c_volt():  # électrique : une rafale de petits couacs aigus
    return pose(0.75, *((k * 0.085, couac(470 + 22 * k, 0.065, 1.2, 0.8, 0.3), 0.75 + 0.05 * k) for k in range(5)), (0.45, couac(560, 0.16, 1.22, 0.65, 0.3), 1))


def c_mamie():  # chevrotante : un long couac de grande dame
    n = 40
    tremble = [(i / n, 172 * (1 + 0.07 * np.sin(i * 1.9)) * (1.05 - 0.25 * i / n)) for i in range(n + 1)]
    x = voix(0.75, tremble, [([(0, 420), (0.2, 820), (0.8, 860), (1, 500)], 150, 1), ([(0, 800), (0.25, 1500), (1, 1100)], 200, 0.7), ([(0, 2400), (1, 2600)], 300, 0.4)], rape=0.5, chute=0.15)
    return pose(1.15, (0, couac(195, 0.14, 0.85), 0.7), (0.24, x, 1))


# --- Gestes ----------------------------------------------------------------
def eau(d=0.7, force=1.0):
    x = souffle(d, 350, 3800) * env(d, 0.008, 7) * 2.5
    bulles = [(0.08 + 0.05 * i + hasard.uniform(0, 0.03), goutte(hasard.uniform(350, 900), 0.08), 0.35) for i in range(8)]
    return pose(d, (0, x, 0.7 * force), (0, goutte(170, 0.18, 0.6), 0.9 * force), *bulles)


def billet(d=0.09):
    x = souffle(d, 1800, 9000) * env(d, 0.012, 5)
    return x * (1 + 0.8 * np.sign(np.sin(2 * np.pi * 95 * temps(d))))


def piece(f=2300):
    return tinte(f, 0.5, ((1, 1, 6), (1.47, 0.6, 7), (2.32, 0.5, 9), (3.9, 0.25, 12)))


def carillon():
    """Le tiroir-caisse d'une boutique de village."""
    return pose(1.0, (0, bois(300, 0.12), 0.8), (0.07, tinte(2350, 0.9), 0.55), (0.07, tinte(2960, 0.8), 0.35))


def ailes(n=5, pas=0.075, v=1.0):
    return [(i * pas, souffle(0.09, 250, 1700) * env(0.09, 0.03, 3), v * (1 if i % 2 else 0.7), -0.5 + i / n) for i in range(n)]


def des(d=0.8):
    """Le dé roule sur la planche puis s'arrête."""
    t, k, out = 0.0, 0, []
    while t < d - 0.05:
        out.append((t, bois(hasard.uniform(1100, 1900), 0.06), 0.4 + 0.5 * hasard.random(), hasard.uniform(-0.5, 0.5)))
        t += 0.045 + 0.018 * k * hasard.uniform(0.5, 1)
        k += 1
    return pose(d + 0.3, *out, (d, bois(950, 0.12), 1))


def rire(f=330, n=4, pas=0.15):
    """Le ricanement du renard, « hé hé hé »."""
    return [(i * pas, voix(0.11, [(0, f * 1.15), (1, f * 0.85)],
                           [([(0, 520), (1, 480)], 110, 1), ([(0, 1900), (1, 1700)], 200, 0.7), ([(0, 2700), (1, 2600)], 300, 0.3)],
                           rape=0.12, air=0.35, chute=0.05), 0.9 - 0.1 * i) for i in range(n)]


def glapit():
    """« Yaouh ! » : le renard s'annonce."""
    return voix(0.6, [(0, 420), (0.18, 900), (0.45, 760), (1, 380)],
                [([(0, 500), (0.25, 1000), (1, 450)], 180, 1), ([(0, 1900), (0.3, 1500), (1, 950)], 220, 0.8), ([(0, 2900), (1, 2500)], 350, 0.4)], rape=0.2, air=0.2, chute=0.25)


def vent(d, f0=300, f1=900, v=1.0):
    n = int(d * SR)
    a, b = souffle(d, f0, f0 * 2.2), souffle(d, f1, f1 * 2)
    w = courbe([(0, 0), (0.45, 1), (1, 0)], n)
    return v * 2 * (a * (1 - w * 0.6) + b * w) * courbe([(0, 0), (0.35, 1), (0.6, 0.8), (1, 0)], n)


def oiseau(f=3200, n=3):
    x = [np.sin(2 * np.pi * np.cumsum(courbe([(0, f), (0.4, f * 1.35), (1, f * 0.95)], int(0.07 * SR))) / SR) * env(0.07, 0.01, 2) for _ in range(n)]
    return [(i * 0.1, s, 0.25) for i, s in enumerate(x)]


def cigales(d):
    t = temps(d)
    return souffle(d, 4200, 7500) * (0.5 + 0.5 * np.sign(np.sin(2 * np.pi * 27 * t))) * courbe([(0, 0), (0.2, 1), (0.8, 1), (1, 0)], len(t))


def pluie(d):
    x = souffle(d, 1500, 8000) * courbe([(0, 0), (0.15, 0.7), (0.8, 0.6), (1, 0)], int(d * SR))
    return pose(d, (0, x, 0.7), *((hasard.uniform(0, d - 0.1), goutte(hasard.uniform(900, 2200), 0.05), 0.25, hasard.uniform(-0.9, 0.9)) for _ in range(int(26 * d))))


def grince(d, f0, f1):
    """Bois qui frotte : des à-coups réguliers dans une planche creuse."""
    n = int(d * SR)
    ph = np.cumsum(courbe([(0, f0), (1, f1)], n)) / SR
    x = (ph % 1 < 0.12) * 1.0 - 0.12
    return (filtre(x, 500, 1100) + 0.6 * filtre(x, 1700, 2600)) * 2.5 * courbe([(0, 0), (0.1, 1), (0.8, 0.8), (1, 0)], n)


def glisse(f0, f1, d, v=0.5):
    """Flûte à coulisse."""
    n = int(d * SR)
    t = temps(d)
    f = courbe([(0, f0), (1, f1)], n) * (1 + 0.02 * np.sin(2 * np.pi * 7 * t))
    ph = 2 * np.pi * np.cumsum(f) / SR
    return v * (np.sin(ph) + 0.18 * np.sin(2 * ph) + 0.1 * np.sin(3 * ph) + 0.05 * souffle(d, 1500, 5000)) * courbe([(0, 0), (0.06, 1), (0.85, 0.8), (1, 0)], n)


# --- Hausse et baisse : la même phrase, plus longue quand le choc est plus fort --------------------
def hausse(n):
    notes = ['C5', 'E5', 'G5', 'C6', 'E6'][:n + 1]
    ligne = ' '.join(f'{x}:.25' for x in notes[:-1]) + f' {notes[-1]}:1!'
    fin = len(notes) * 0.25 - 0.25
    parts = [(12, 120, 60, 0, ligne, 104), (9, 88, 74, 0, ligne, 70)]
    if n >= 3:
        parts.append((61, 84, 60, fin, 'C4+E4+G4+C5:.75!', 84))
    return joue(132, *parts, percu=[(fin, 81, 90)] if n >= 3 else (), queue=1.0)


def baisse(n):
    notes = ['A3', 'G#3', 'G3', 'F#3', 'F3'][4 - n:] if n < 4 else ['A3', 'G#3', 'G3', 'F#3', 'F3']
    ligne = ' '.join(f'{x}:.33' for x in notes[:-1]) + f' {notes[-1]}:1!'
    fin = (len(notes) - 1) * 0.33
    parts = [(70, 122, 60, 0, ligne, 106), (45, 96, 70, 0, ligne, 90)]
    if n >= 3:
        parts.append((58, 100, 60, fin, 'F2:1!', 90))
    return joue(132, *parts, percu=[(fin, 41, 90)] if n >= 3 else (), queue=1.0)


def nouvelle(scene, sens, apres):
    """Une petite scène d'une seconde, puis ce qu'elle fait aux prix."""
    effet = hausse(sens) if sens > 0 else baisse(-sens)
    return pose(apres + len(effet) / SR, *scene, (apres, effet * 0.16 / np.abs(effet).max() * 4, 1))


def n_bon_vent():
    return nouvelle([(0, vent(1.3), 0.9), (0.15, grince(0.35, 38, 60), 0.35, -0.3), (0.6, grince(0.35, 48, 75), 0.35, 0.3)], 1, 1.05)


def n_grosse_commande():
    sac = lambda: filtre(souffle(0.18, 60, 500) * env(0.18, 0.004, 6), haut=500) * 4
    return nouvelle([(0, tinte(1500, 0.5), 0.3), (0.12, tinte(1500, 0.5), 0.3), *((0.3 + 0.2 * i, sac(), 0.9, -0.5 + 0.3 * i) for i in range(4))], 2, 1.1)


def n_pas_de_vent():
    ronfle = voix(0.6, [(0, 95), (0.5, 120), (1, 85)], [([(0, 300), (1, 420)], 110, 1), ([(0, 1100), (1, 900)], 200, 0.3)], rape=0.6, air=0.5, attaque=0.2, chute=0.25)
    return nouvelle([(0, vent(0.7, 500, 350), 0.7), (0.4, grince(0.45, 50, 14), 0.35), (0.8, ronfle, 0.55)], -1, 1.45)


def n_meule_cassee():
    pierre = filtre(souffle(0.5, 80, 1800) * env(0.5, 0.002, 8), haut=1800) * 4
    return nouvelle([(0, grince(0.5, 45, 25), 0.5), (0.5, pierre, 1), *((0.55 + 0.09 * i, bois(420 - 40 * i, 0.09), 0.5, -0.6 + 0.25 * i) for i in range(5))], -2, 1.15)


def n_file_attente():
    foule = [(hasard.uniform(0.2, 0.9), couac(hasard.uniform(200, 420), 0.09, 1, 0.8), 0.22, hasard.uniform(-0.9, 0.9)) for _ in range(9)]
    return nouvelle([*((t, tinte(1900, 0.6), 0.45, p) for t, p in ((0, -0.3), (0.32, 0.1), (0.64, 0.3))), *foule], 2, 1.1)


def n_baguette_or():
    croc = [(0.02 * i, souffle(0.03, 1500, 7000) * env(0.03, 0.002, 4), hasard.uniform(0.4, 1.2)) for i in range(9)]
    return nouvelle([*croc, (0.35, joue(140, (56, 105, 64, 0, 'G4:.33 G4:.33 G4:.34 C5:1!', 96), (61, 90, 60, 1, 'E4+G4:1!', 84), queue=0.5), 1.5)], 3, 1.6)


def n_four_panne():
    n = int(0.8 * SR)
    moteur = np.sign(np.sin(2 * np.pi * np.cumsum(courbe([(0, 130), (0.3, 120), (1, 28)], n)) / SR)) * courbe([(0, 0.6), (0.8, 0.5), (1, 0)], n)
    return nouvelle([(0, tinte(1900, 0.25), 0.35), (0.15, filtre(moteur, haut=700), 0.26), (0.95, bois(260, 0.15), 0.8)], -2, 1.2)


def n_pain_brule():
    alarme = np.sin(2 * np.pi * 2750 * temps(0.11)) * env(0.11, 0.004, 0.5)
    gresil = souffle(1.4, 3000, 9000) * (hasard.random(int(1.4 * SR)) > 0.6) * courbe([(0, 0), (0.2, 1), (1, 0)], int(1.4 * SR))
    return nouvelle([(0, gresil, 0.5), *((0.25 + 0.2 * i, alarme, 0.28) for i in range(4))], -3, 1.2)


def n_canicule():
    leche = voix(0.28, [(0, 180), (1, 340)], [([(0, 350), (1, 900)], 130, 1), ([(0, 900), (1, 2300)], 250, 0.6)], rape=0.1, air=0.8)
    return nouvelle([(0, cigales(1.2), 0.55), (0.55, leche, 0.45), (0.95, leche, 0.45)], 4, 1.35)


def n_parfum_vedette():  # la camionnette du glacier : trois mesures de carillon
    return nouvelle([(0, joue(150, (10, 127, 70, 0, 'E6:.5 G6:.5 C7:.5 G6:.5 A6:.5 G6:.5 E6:1', 100), (9, 80, 50, 0, 'C6:1 E6:1 F6:.5 E6:.5 C6:1', 70), queue=0.6), 2.4)], 3, 1.6)


def n_ete_pluvieux():
    tonne = filtre(souffle(1.0, 35, 160) * env(1.0, 0.03, 4), haut=160) * 5
    return nouvelle([(0, pluie(1.7), 0.7), (0.25, tonne, 1)], -3, 1.35)


def n_tout_fondu():
    return nouvelle([(0, glisse(1300, 260, 0.9), 0.5), *((0.35 + 0.17 * i, goutte(620 - 60 * i, 0.12), 0.7, -0.4 + 0.2 * i) for i in range(5)), (1.15, eau(0.4), 0.6)], -4, 1.45)


def n_grand_soleil():
    return nouvelle([(0, joue(120, (46, 118, 60, 0, 'C4:.12 E4:.12 G4:.12 C5:.12 E5:.12 G5:.12 C6:.12 E6:.12 G6:1', 92), (48, 80, 64, 0, 'C4+G4+E5:2', 66), queue=0.6), 2.0),
                     *((0.55 + t, x, v, 0.6) for t, x, v in oiseau()), *((0.8 + t, x, v, -0.5) for t, x, v in oiseau(3700, 2))], 2, 1.35)


def n_coin_coin():  # beaucoup de bruit pour rien
    bavards = [(0.02 + i * 0.075 + hasard.uniform(0, 0.03), couac(hasard.uniform(190, 520), 0.08, hasard.uniform(0.85, 1.2)), 0.65, hasard.uniform(-0.9, 0.9)) for i in range(14)]
    return pose(2.1, *bavards, (1.35, bois(700, 0.09), 0.9), (1.55, bois(700, 0.09), 0.9))


# --- Le renard ------------------------------------------------------------
def renard_arrive():
    """Silence, tremblement, trois pas de loup, et le voilà."""
    x = joue(112, (44, 118, 64, 0, 'D3+Ab3:4', 66), (47, 108, 64, 2, 'D2:.25 D2:.25 D2:.25 D2:.25 A2:.5 D2:1.5!', 84),
             (70, 122, 56, 0.5, "A2:.5' A2:.5' G#2:.5' r:1.5 A3:.5 F3:.5 A3:1.5!", 104), (21, 104, 70, 4, 'D4+F4+Ab4+B4:1.5!', 92),
             (57, 96, 50, 4, 'D3+Ab3:1.5!', 88), percu=[(4, 49, 88), (4, 36, 104)], queue=1.6)
    return pose(4.6, (0, x, 2.2), (2.25, glapit(), 0.65, 0.2), *((3.15 + t, r, v * 0.5, 0.35) for t, r, v in rire()))


def renard_rode():
    return pose(2.2, (0, joue(112, (70, 122, 60, 0, "A3:.5 F3:.5 A3:.75! r:.25 D4:.5' Bb3:1", 98), (45, 104, 70, 0, "D3:1' D3:1' G2:1'", 90), queue=0.5), 2),
                *((1.45 + t, r, v * 0.45, 0.4) for t, r, v in rire(310, 3)))


def renard_part():
    pas = [(0.05 + 0.085 * i, bois(500 + 25 * (i % 3), 0.05), 0.8 * (1 - i / 14), i / 13) for i in range(13)]
    joie = joue(138, (12, 118, 60, 2, 'C5:.25 E5:.25 G5:.25 C6:.25 E6:1!', 100), (61, 92, 64, 3, 'C4+E4+G4+C5:1!', 90), (9, 90, 74, 2, 'C6:.25 E6:.25 G6:.25 C7:.25 E7:1', 76), percu=[(3, 49, 76)], queue=1.2)
    return pose(3.2, (0, glisse(500, 1700, 0.45), 0.35), *((0.35 + t, x, v, p) for t, x, v, p in pas), (0.35, joie, 2))


def renard_reste():
    return pose(2.6, (0, joue(104, (57, 122, 60, 0, 'D4:.5 C#4:.5 C4:.5 B3:1.5', 100), (58, 104, 64, 1.5, 'B1:1.5', 88), queue=0.6), 1.8), *((1.55 + t, r, v * 0.6, 0.3) for t, r, v in rire(290, 5, 0.16)))


def envol():
    cris = [(0.02 + 0.14 * i, couac(hasard.uniform(330, 560), 0.12, 1.15, 0.85), 0.75 - 0.08 * i, -0.8 + 0.27 * i) for i in range(7)]
    return pose(2.0, *ailes(18, 0.075, 1.4), *cris, (0, eau(0.6), 0.5), (0.25, glisse(420, 1500, 1.1), 0.22))


def courage():
    return pose(2.3, (0, joue(120, (60, 110, 60, 0, 'F3+C4:.5 F3+C4:.5 A3+F4:1 Bb3+F4:.5 C4+A4:1.5!', 92), (47, 96, 64, 0, 'F2:.5 F2:.5 F2:1 C3:.5 F2:1!', 80), queue=0.7), 2))


# --- Saisons et moments ----------------------------------------------------
def s_printemps():
    return pose(3.0, (0, joue(126, (46, 118, 56, 0, ' '.join(f'{x}:.125' for x in 'D4 F#4 A4 D5 F#5 A5 D6 F#6'.split()) + ' A6:1.5', 92), (73, 100, 72, 1, 'A5:.5 F#5:.5 A5:1.5!', 84), queue=1), 2),
                *((0.3 + t, x, v, -0.6) for t, x, v in oiseau()), *((1.1 + t, x, v, 0.6) for t, x, v in oiseau(3700, 4)), (0.1, eau(0.5, 0.4), 0.4))


def s_ete():
    return pose(2.8, (0, cigales(2.4), 0.4), (0.1, joue(100, (11, 118, 60, 0, 'D5:.5 F5:.5 A5:.5 C6:2', 84), (32, 120, 64, 0, 'D2:1.5 A2:.5 D2:1.5', 92), queue=1), 2.2), *((1.5 + t, x, v * 0.6, 0.5) for t, x, v in oiseau(2500, 2)))


def s_automne():
    feuilles = [(hasard.uniform(0.1, 1.9), souffle(0.05, 2500, 8000) * env(0.05, 0.01, 3), 0.7, hasard.uniform(-0.9, 0.9)) for _ in range(22)]
    return pose(3.0, (0, vent(2.4, 260, 700), 0.6), *feuilles, (0.2, joue(96, (71, 112, 60, 0, 'E5:.5 C5:.5 A4:.5 F4:.5 E4:1.5', 86), (45, 104, 70, 0, "A3:1' E3:1' A2:1'", 90), queue=1), 2))


def s_hiver():
    return pose(3.4, (0, vent(3.0, 420, 1300), 0.45), (0.15, joue(112, (10, 127, 60, 0, 'C7:.5 A6:.5 C7:1 F6:.5 D6:.5 C6:1.5', 92), (8, 104, 76, 0, 'F5:1 A5:1 C5:1 F5:1.5', 74), queue=1), 2.2), *((0.4 + 0.5 * i, tinte(3400 + 330 * i, 0.5), 0.1, -0.6 + 0.4 * i) for i in range(4)))


def depart():
    return joue(126, (56, 112, 66, 0, 'C5:.5 A4:.5 C5:1! r:.5 F5:.5 D5:.5 E5:.5 F5:1.5!', 96), (57, 96, 50, 2, 'r:.5 A3:.5 Bb3:.5 C4:.5 A3+C4:1.5!', 86), (58, 104, 64, 0, 'F2:2 r:.5 F2:.5 G2:.5 C2:.5 F2:1.5', 92),
                percu=[*((k / 4, 38, 50 + 3 * k) for k in range(16)), (4, 49, 96), (4, 36, 100)], queue=1.6)


def derniere():
    """La dernière année commence : on sort les timbales."""
    return joue(108, (47, 118, 64, 0, 'C3:.25 C3:.25 C3:.5 F2:1! C3:.25 C3:.25 C3:.5 F2:2!', 98), (61, 108, 60, 1, 'F3+C4+F4:1! r:1 F3+A3+C4+F4+A4:2!', 98), (14, 100, 70, 1, 'F4:2 C5:3', 90), percu=[(1, 49, 80), (4, 49, 100)], queue=1.8)


def fanfare_couac():
    chef = joue(132, (56, 114, 66, 2, 'C5:.33 C5:.33 C5:.34 F5:1! A5:.5 G5:.5 A5:.5 C6:2!', 100), (61, 104, 60, 3, 'F4+A4+C5:1! F4+A4:.5 E4+Bb4:.5 F4+A4:.5 A4+C5+F5:2!', 94), (58, 110, 64, 3, 'F2:1 D2:.5 C2:.5 F2:.5 F2:2!', 96),
                (9, 94, 76, 5.5, 'F6:.25 A6:.25 C7:.25 F7:1.25', 84), percu=[*((k / 8, 38, 34 + 3 * k) for k in range(16)), (3, 49, 92), (5.5, 49, 104), (5.5, 36, 104)], queue=2)
    choeur = [(2.65 + 0.02 * i, couac(f, 0.42, o, 0.7), 0.35, p) for i, (f, o, p) in enumerate(((200, 0.86, -0.7), (300, 1, -0.2), (400, 1.1, 0.3), (510, 1.2, 0.7)))]
    return pose(5.4, (0, chef, 2.2), *choeur, *((3.3 + 0.12 * i, bois(900 + 200 * (i % 3), 0.05), 0.35, -0.8 + 0.3 * i) for i in range(6)))


def fanfare_gagne():
    chef = joue(126, (56, 108, 66, 2, 'C5:.33 C5:.33 C5:.34 F5:1.5!', 94), (60, 100, 56, 3, 'A3+C4+F4:1.5!', 86), (21, 112, 60, 4.75, 'E5:.25 F5:.25 E5:.25 D#5:.25 E5:.5 C5:1', 84),
                percu=[*((k / 8, 38, 34 + 3 * k) for k in range(16)), (3, 49, 84)], queue=1.4)
    return pose(4.9, (0, chef, 2.2), (3.55, c_mamie(), 0.7))


def achat():
    return pose(0.75, (0, bois(520, 0.14), 1), (0.11, piece(2100), 0.3, 0.2), (0.2, piece(2600), 0.35, 0.3))


def vente():
    return pose(1.1, (0, billet(), 0.7, -0.3), (0.08, billet(), 0.7, -0.1), (0.2, carillon(), 0.9))


def passe():
    return pose(0.4, (0, bois(420, 0.12), 0.8), (0.13, bois(330, 0.15), 0.8))


def paie():
    return pose(1.7, *((0.07 * i, billet(), 0.8, -0.5 + 0.12 * i) for i in range(8)), *((0.62 + 0.075 * i, piece(1900 + 260 * (i % 4)), 0.3, 0.5 - 0.15 * i) for i in range(6)), (1.05, carillon(), 0.5))


def tuile():
    """Elle glisse sur le toit, tombe... et quelqu'un la reçoit."""
    casse = [(0.72 + hasard.exponential(0.06), tinte(hasard.uniform(900, 2600), 0.12, ((1, 1, 8), (1.7, 0.7, 10), (2.9, 0.5, 12))), 0.4, hasard.uniform(-0.8, 0.8)) for _ in range(9)]
    return pose(1.6, (0, grince(0.35, 70, 120), 0.4, -0.4), (0.3, glisse(1500, 380, 0.42), 0.35), (0.72, filtre(souffle(0.2, 150, 2500) * env(0.2, 0.002, 7), haut=2500) * 3, 1), *casse, (1.0, couac(260, 0.3, 0.95, 0.5), 0.7))


def oeuf():
    return pose(0.3, (0, goutte(430, 0.09, 2.6), 0.9), (0.05, bois(1250, 0.08, 0.1), 0.4))


def croque():
    miam = lambda f: [(0.016 * i, souffle(0.022, 900, 5000) * env(0.022, 0.002, 4), hasard.uniform(0.5, 1.3)) for i in range(f)]
    return pose(0.6, *miam(6), *((0.2 + t, x, v) for t, x, v in miam(5)), *((0.38 + t, x, v * 0.7) for t, x, v in miam(4)))


def bulletin():
    return pose(0.6, (0, billet(0.14), 0.6), (0.14, bois(290, 0.16), 1))


def tour():
    """« Toc, toc » : c'est à toi. Net, mais discret dans la main."""
    return pose(0.55, (0, bois(880, 0.14), 0.9), (0.15, bois(1175, 0.18), 1), (0.15, tinte(2350, 0.35), 0.12))


def simple(x):
    return lambda: pose(len(x()) / SR + 0.02, (0, x(), 1))


# nom : (fabrication, volume perçu en dB, écho de la pièce)
SONS = {
    **{f'couac-{n}': (f, -19, 0.16) for n, f in (('bivouac', c_bivouac), ('rafale', c_rafale), ('cire', c_cire), ('volt', c_volt), ('mamie', c_mamie))},
    'plouf': (simple(eau), -21, 0.16), 'toc': (simple(lambda: bois(760, 0.1)), -20, 0.1), 'pret': (lambda: pose(0.4, (0, bois(990, 0.12), 0.9), (0.09, bois(1320, 0.14), 1)), -20, 0.14),
    'tic': (simple(lambda: bois(1500, 0.05)), -24, 0.06), 'gong': (lambda: joue(100, (14, 120, 64, 0, 'A4:.5 D5:1.5', 96), (112, 90, 64, 0, 'A5:.5 D6:1.5', 80), queue=1), -20, 0.1),
    'des': (des, -20, 0.14), 'de': (lambda: des(0.32), -20, 0.14), 'oeuf': (oeuf, -19, 0.12), 'croque': (croque, -21, 0.1), 'tuile': (tuile, -18, 0.16),
    'paie': (paie, -20, 0.14), 'achat': (achat, -20, 0.14), 'vente': (vente, -20, 0.14), 'passe': (passe, -20, 0.14), 'bulletin': (bulletin, -21, 0.14),
    **{'n-' + f.__name__[2:].replace('_', '-'): (f, -18, 0.12) for f in (
        n_bon_vent, n_grosse_commande, n_pas_de_vent, n_meule_cassee, n_file_attente, n_baguette_or, n_four_panne, n_pain_brule,
        n_canicule, n_parfum_vedette, n_ete_pluvieux, n_tout_fondu, n_grand_soleil, n_coin_coin)},
    'renard-arrive': (renard_arrive, -16.5, 0.16), 'renard-rode': (renard_rode, -19, 0.14), 'renard-part': (renard_part, -18, 0.14), 'renard-reste': (renard_reste, -18.5, 0.14),
    'envol': (envol, -18, 0.16), 'courage': (courage, -19, 0.12),
    's-printemps': (s_printemps, -20, 0.12), 's-ete': (s_ete, -20, 0.12), 's-automne': (s_automne, -20, 0.12), 's-hiver': (s_hiver, -20, 0.14),
    'depart': (depart, -18, 0.08), 'derniere': (derniere, -17, 0.08), 'fanfare-couac': (fanfare_couac, -16, 0.1), 'fanfare-gagne': (fanfare_gagne, -17, 0.1),
    # Téléphones : courts et doux.
    'tour': (tour, -20, 0.08), 'valide': (lambda: pose(0.5, (0, bois(660, 0.12), 0.8), (0.09, bois(880, 0.14), 0.9), (0.18, bois(1320, 0.18), 1)), -22, 0.1),
    'erreur': (lambda: pose(0.45, (0, bois(330, 0.13), 1), (0.14, bois(247, 0.18), 1)), -21, 0.08),
}


def rends(nom):
    f, db, echo = SONS[nom]
    # Chaque son a son propre hasard : le refaire seul donne toujours le même résultat.
    hasard.bit_generator.state = np.random.default_rng(sum(map(ord, nom))).bit_generator.state
    ecris(nom, salle(f(), humide=echo), db=db, debit=64 if nom in TELEPHONE else 96, mono=nom in TELEPHONE)


TELEPHONE = {'toc', 'tic', 'tour', 'valide', 'erreur', 'des'}

if __name__ == '__main__':
    for n in sys.argv[1:] or SONS:
        rends(n)
