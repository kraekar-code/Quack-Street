"""Les musiques de Couac Street, écrites note par note.

Tout part du même petit air, « cou-ac, couac ! » (do la do . fa ré) : l'accueil le chante en entier,
chaque saison le déguise, le renard le détourne en tango et la victoire en fait une fanfare.
Chaque boucle dure un nombre entier de mesures ; sa résonance déborde pour recouvrir la reprise.

    python3 outils/son/musiques.py [nom ...]
"""
import json
import os
import sys
from concurrent.futures import ThreadPoolExecutor

from atelier import SORTIE, Morceau, accord, basse, ecris

GROSSE, BAGUETTE, CAISSE, CLAP, CHARLEY, CYMBALE, RIDE = 36, 37, 38, 39, 42, 49, 51
TAMBOURIN, MARACAS, CLAVES, BLOC, BLOC2, SHAKER, TRIANGLE = 54, 70, 75, 76, 77, 82, 81


def grille(texte, mesure=4):
    """« F | Gm C » : [(temps, durée, accord)]"""
    out = []
    for i, m in enumerate(texte.split('|')):
        a = m.split()
        for j, nom in enumerate(a):
            out.append((i * mesure + j * mesure / len(a), mesure / len(a), nom))
    return out


def pompe(m, ch_basse, ch_acc, g, t0=0, mesure=4, fb=84, fa=58, grave=50):
    """La basse marque, l'accord répond : « oum-pah »."""
    for t, d, nom in g:
        f, q = basse(nom)
        for k in range(int(d)):
            fort = k == 0 if mesure == 3 else k % 2 == 0
            if fort:
                m.note(ch_basse, t0 + t + k, 0.85, q if k >= 2 else f, fb)
            else:
                for h in accord(nom, grave):
                    m.note(ch_acc, t0 + t + k, 0.32, h, fa)


def frappe(m, ch, motif, t0, mesures, mesure=4, pas=0.5):
    """motif : {instrument: 'x..x..x.'} ; X = accent, x = coup, - = coup léger."""
    for inst, s in motif.items():
        s = s.replace(' ', '')
        for i in range(int(mesures * mesure / pas)):
            c = s[i % len(s)]
            if c != '.':
                m.note(ch, t0 + i * pas, 0.2, inst, {'X': 96, 'x': 70, '-': 42}[c])


A1 = '''C5:.5 A4:.5 C5:1! r:.5 F5:.5 D5:1 | C5:.5 A4:.5 F4:1 r:1 F4:.5 G4:.5 | Bb4:.5 A4:.5 Bb4:1 r:.5 D5:.5 C5:.5 Bb4:.5 | A4:1.5 C5:.5 F4:1 r:1 |
C5:.5 A4:.5 C5:1! r:.5 F5:.5 D5:1 | Eb5:.5 C5:.5 Eb5:1! D5:1 r:.5 D5:.5 | D5:.5 Bb4:.5 G4:1 E5:.5 D5:.5 C5:.5 Bb4:.5 | A4:.5 C5:.5 F5:1! r:.5 F4:.5 F4:1'''
GA = 'F | Dm | Gm C7 | F | F | F7 Bb | Gm7 C7 | F'
B1 = '''D5:1.5 F5:.5 F5:1 D5:1 | C5:1.5 A4:.5 A4:1 r:1 | B4:1.5 D5:.5 G5:1 F5:1 | E5:.5 F5:.5 E5:.5 D5:.5 C5:1 r:1 |
D5:1.5 F5:.5 Bb5:1! F5:1 | E5:.5 C#5:.5 A4:1 D5:.5 E5:.5 F5:1 | G5:.5 F5:.5 D5:1 E5:.5 D5:.5 Bb4:.5 G4:.5 | F4:1 A4:.5 C5:.5 F5:1! r:1'''
GB = 'Bb | F | G7 | C7 | Bb | A7 Dm | Gm7 C7 | F'


def accueil():
    """L'air du jeu, façon kiosque à musique au bord de l'eau."""
    m = Morceau(118, swing=0.12)
    acc, cla, gui = m.piste(21, 108, 48), m.piste(71, 92, 78), m.piste(24, 76, 40)
    con, mar, siff, per = m.piste(32, 104, 64), m.piste(12, 84, 92), m.piste(78, 62, 70), m.piste(40, 78, percu=True)
    for i, g in enumerate((GA, GA, GB, GA)):
        pompe(m, con, gui, grille(g), i * 32)
        frappe(m, per, {GROSSE: 'x...-...', CAISSE: '..x...x.', SHAKER: '-.-.-.--', BLOC: '........ .......x'}, i * 32, 8)
    m.chante(cla, 0, A1, 80)
    m.chante(acc, 32, A1, 78)
    # Le marimba répond dans les trous de la mélodie.
    for t in (32, 96):
        m.chante(mar, t, 'r:4 | r:2 A4:.5 C5:.5 F5:1 | r:4 | r:2 F5:.5 E5:.5 D5:.5 C5:.5 | r:4 | r:4 | r:4 | r:4', 76)
    m.chante(cla, 64, B1, 82)
    m.chante(acc, 64, 'F4+Bb4:4 | F4+A4:4 | F4+B4:4 | E4+Bb4:4 | F4+Bb4:4 | E4+G4:2 F4+A4:2 | F4+Bb4:2 E4+Bb4:2 | F4+A4:3 r:1', 56)
    m.chante(siff, 96, A1, 66, transpose=12)
    m.chante(cla, 96, A1, 70)
    m.chante(acc, 96, 'A4:3 r:1 | A4:3 r:1 | G4:2 G4:2 | F4:3 r:1 | A4:3 r:1 | A4:2 F4:2 | F4:2 E4:2 | F4:1 A4:1 r:.5 F4:.5 F4:1', 58)
    return m, 128


def printemps():
    """Jour de paie : tout pétille."""
    m = Morceau(132)
    flu, glo, piz, gui = m.piste(73, 88, 74), m.piste(9, 86, 88), m.piste(45, 96, 44), m.piste(24, 80, 40)
    con, per = m.piste(32, 98), m.piste(0, 70, percu=True)
    g = 'D | D | G | A7 | D | Bm | Em A7 | D | G | D | E7 | A7 | G | F#7 Bm | Em A7 | D'
    pompe(m, con, gui, grille(g))
    m.chante(flu, 0, '''A5:.5 F#5:.5 A5:1! r:.5 D6:.5 B5:1 | A5:.5 F#5:.5 D5:1 r:1 D5:.5 E5:.5 | G5:.5 F#5:.5 G5:1 r:.5 B5:.5 D6:1 | C#6:.5 B5:.5 A5:1 r:2 |
A5:.5 F#5:.5 A5:1! r:.5 D6:.5 B5:1 | A5:.5 B5:.5 F#5:1 r:1 D5:.5 F#5:.5 | G5:.5 B5:.5 E5:1 C#6:.5 B5:.5 A5:.5 G5:.5 | F#5:1 D6:1! r:2''', 80)
    m.chante(piz, 32, '''B5:1' B5:.5' D6:.5' B5:1' G5:1' | A5:1' A5:.5' D6:.5' A5:1' F#5:1' | G#5:1' B5:1' E5:.5' F#5:.5' G#5:.5' B5:.5' | A5:1' C#5:1' E5:1' r:1''', 92)
    m.chante(flu, 48, '''B5:1.5 D6:.5 G6:1! D6:1 | C#6:.5 A#5:.5 F#5:1 B5:.5 C#6:.5 D6:1 | E6:.5 D6:.5 B5:1 C#6:.5 B5:.5 G5:.5 E5:.5 | D5:.5 F#5:.5 A5:.5 C#6:.5 D6:1! r:1''', 80)
    m.chante(glo, 0, 'r:4 | r:2 F#6:.5 A6:.5 D7:1 | r:4 | r:2 A6:.5 G6:.5 E6:.5 C#6:.5 | r:4 | r:2 B6:.5 F#6:.5 D6:1 | r:4 | r:2 A6:.5 D7:.5 r:1', 66)
    for t, d, nom in grille(g):
        if t >= 32:
            h = accord(nom, 69)
            for k in range(int(d * 2)):
                m.note(glo, t + k / 2, 0.4, h[(0, 2, 1, 2)[k % 4]] + (12 if k % 8 == 4 else 0), 46)
    frappe(m, per, {TAMBOURIN: '..-...x.', GROSSE: 'x...x...', SHAKER: 'x-x-x-x-', TRIANGLE: 'x.......................-.......'}, 0, 16)
    return m, 64


def ete():
    """On chuchote, on bluffe : pas de loup et claquements de doigts."""
    m = Morceau(100, swing=0.14)
    con, vib, cla, piz = m.piste(32, 108, 58), m.piste(11, 100, 84), m.piste(71, 86, 46), m.piste(45, 100, 76)
    per = m.piste(40, 74, percu=True)
    marche = '''D2:1 F2:1 A2:1 G#2:1 | G2:1 Bb2:1 A2:1 A1:1 | D2:1 F2:1 A2:1 C3:1 | B2:1 Bb2:1 A2:1 A1:1 |
G2:1 Bb2:1 D3:1 Bb2:1 | D2:1 F2:1 A2:1 F2:1 | E2:1 G2:1 Bb2:1 G#2:1 | A2:1 G2:1 E2:1 C#2:1'''
    for t in (0, 32):
        m.chante(con, t, marche, 88, lie=0.8)
    # Le petit air, en mineur et sur la pointe des palmes.
    m.chante(cla, 0, '''r:1 A4:.5 F4:.5 A4:1! r:1 | r:.5 D5:.5 Bb4:1 A4:.5 G#4:.5 A4:1 | r:1 A4:.5 F4:.5 A4:1! r:1 | r:.5 F4:.5 G#4:.5 G4:.5 F4:.5 D4:.5 r:1 |
r:1 D5:.5 Bb4:.5 D5:1! r:1 | r:.5 F5:.5 D5:1 C5:.5 A4:.5 F4:1 | r:.5 G4:.5 Bb4:.5 D5:.5 C#5:.5 Bb4:.5 G4:1 | A4:2 r:2''', 72)
    m.chante(vib, 32, '''F4+C5:1' r:1.5 F4+C5:.5' r:1 | F4+Bb4:1' r:1.5 E4+C#5:.5' r:1 | F4+C5:1' r:1.5 F4+C5:.5' r:1 | F4+B4:1' r:.5 F4+Bb4:.5 E4+G4:1 r:1 |
Bb4+D5:1' r:1.5 Bb4+D5:.5' r:1 | A4+F5:1' r:1.5 A4+F5:.5' r:1 | Bb4+E5:1 r:.5 D5:.5 C#5:.5 Bb4:.5 G4:1 | A4+C#5:2 r:2''', 70)
    m.chante(piz, 32, '''r:4 | r:2 A5:.5 G#5:.5 A5:1 | r:4 | r:2 D6:.5 A5:.5 F5:1 | r:4 | r:2 D6:.5 C6:.5 A5:1 | r:4 | r:1 E5:.5 G5:.5 Bb5:.5 A5:.5 r:1''', 74)
    frappe(m, per, {CLAP: '..-...-.', CHARLEY: '..x..-x.', BAGUETTE: '........ .....x..'}, 0, 16)
    return m, 64


def marche():
    """Réfléchir longtemps sans se lasser : une bossa légère, avec de longues respirations."""
    m = Morceau(108)
    gui, mar, con, flu, vib, per = m.piste(24, 78, 44), m.piste(12, 100, 82), m.piste(32, 100), m.piste(73, 88, 74), m.piste(11, 110, 50), m.piste(0, 82, percu=True)
    a = 'GM7 | GM7 | Am7 | D7 | GM7 | Em7 | Am7 D7 | GM7'
    b = 'CM7 | Cm6 | GM7 | E7 | Am7 | Cm6 | GM7 E7 | Am7 D7'
    for i, g in enumerate((a, b, a, a)):
        for t, d, nom in grille(g):
            t += i * 32
            f, q = basse(nom, 31)
            h = accord(nom, 55)
            for k in range(int(d / 2)):
                m.note(con, t + k * 2, 1.3, q if k % 2 else f, 82)
                m.note(con, t + k * 2 + 1.5, 0.45, q if k % 2 else f, 62)
            for k in (0, 1, 2.5, 3) if d == 4 else (0, 1.5):
                for x in h:
                    m.note(gui, t + k, 0.35, x, 54)
    m.chante(mar, 0, '''B4:.5 G4:.5 B4:1! r:.5 E5:.5 D5:1 | B4:.5 A4:.5 G4:1 r:2 | C5:.5 A4:.5 C5:1! r:.5 E5:.5 D5:1 | C5:.5 A4:.5 F#4:1 r:2 |
B4:.5 G4:.5 B4:1! r:.5 E5:.5 D5:1 | G5:.5 E5:.5 B4:1 r:1 A4:.5 B4:.5 | C5:1 E5:.5 C5:.5 A4:.5 C5:.5 F#4:1 | G4:1 r:3''', 78)
    m.chante(flu, 32, '''E5:2 G5:1 B5:1 | A5:1.5 G5:.5 Eb5:2 | D5:2 F#5:1 B5:1 | G#5:1.5 B5:.5 E5:2 |
C5:1 E5:1 A5:1 C6:1 | B5:.5 A5:.5 G5:1 Eb5:2 | D5:1 B5:1 G#5:1 E5:1 | A5:1 G5:1 F#5:2''', 66)
    m.chante(vib, 64, '''r:2 B5:.5 D6:.5 r:1 | r:4 | r:2 E6:.5 C6:.5 r:1 | r:4 | r:2 D6:.5 B5:.5 r:1 | r:2 G5:.5 B5:.5 r:1 | r:4 | r:1 G5:.5 B5:.5 D6:2''', 56)
    m.chante(mar, 96, '''D4:.5 G4:.5 B4:.5 G4:.5 D4:.5 G4:.5 B4:1 | r:4 | E4:.5 A4:.5 C5:.5 A4:.5 E4:.5 A4:.5 C5:1 | r:4 |
D4:.5 G4:.5 B4:.5 D5:.5 B4:1 r:1 | E4:.5 G4:.5 B4:.5 E5:.5 B4:1 r:1 | C5:.5 A4:.5 E4:1 C5:.5 A4:.5 F#4:1 | G4:1 r:3''', 66)
    frappe(m, per, {SHAKER: 'x--x--x-', BAGUETTE: 'x..x..x. ..x.x...', GROSSE: '-..-....'}, 0, 32)
    return m, 128


def automne():
    """Les nouvelles vont tomber : on retient son souffle, mais on sourit."""
    m = Morceau(92)
    bas, piz, cel, trem = m.piste(70, 92, 50), m.piste(45, 98, 70), m.piste(8, 106, 86), m.piste(44, 58, 64, 60)
    con, per = m.piste(32, 88), m.piste(0, 62, percu=True)
    g = 'Am | F | Dm | E7 | Am | F | Bm7b5 | E7 | Dm | Am | F | C | Dm | Am | Bm7b5 | E7'
    for t, d, nom in grille(g):
        h = accord(nom, 57)
        f, q = basse(nom, 33)
        m.note(con, t, 0.7, f, 80)
        m.note(con, t + 2, 0.7, q, 66)
        for k in range(8):
            m.note(piz, t + k / 2, 0.25, h[(0, 1, 2, 1, 0, 2, 1, 2)[k] % len(h)], 74 if k % 4 == 0 else 52)
        for x in h[:3]:
            m.note(trem, t, 3.9, x, 40 + 14 * (t % 16 >= 12))
    m.chante(bas, 0, '''E3:.5 C3:.5 E3:1! r:.5 A3:.5 F3:1 | E3:.5 C3:.5 A2:1 r:2 | F3:.5 D3:.5 F3:1! r:.5 A3:.5 D4:1 | B3:.5 G#3:.5 E3:1 r:2 |
E3:.5 C3:.5 E3:1! r:.5 A3:.5 F3:1 | C4:.5 A3:.5 F3:1 r:2 | D4:.5 B3:.5 F3:1 D3:.5 F3:.5 B3:1 | G#3:1 E3:1 r:2''', 78)
    m.chante(cel, 32, '''A5:1 F5:.5 D5:.5 A5:1 r:1 | E5:1 C5:.5 A4:.5 E5:1 r:1 | F5:1 A5:.5 C6:.5 A5:1 r:1 | G5:1 E5:.5 C5:.5 G5:1 r:1 |
A5:1 F5:.5 D5:.5 D6:1 r:1 | C6:1 A5:.5 E5:.5 A5:1 r:1 | B5:.5 A5:.5 F5:.5 D5:.5 B4:1 r:1 | E5:.5 G#5:.5 B5:.5 D6:.5 r:2''', 72)
    frappe(m, per, {BLOC: 'x...-...', BLOC2: '..-...-.', TRIANGLE: '................................ ...............................-'}, 0, 16)
    return m, 64


def renard():
    """Le tango du renard : il sait qu'il est beau."""
    m = Morceau(120)
    acc, bas, vio, piz, con = m.piste(21, 110, 48), m.piste(70, 98, 60), m.piste(40, 72, 84), m.piste(45, 88, 40), m.piste(32, 112)
    tim, per = m.piste(47, 78), m.piste(0, 66, percu=True)
    g = 'Dm | Dm | Gm | A7 | Dm | Gm | A7 | Dm | Gm | Dm | A7 | Dm | Bb | Gm | A7 | A7'
    for t, d, nom in grille(g):
        f, q = basse(nom, 33)
        for k, x, v in ((0, f, 100), (1.5, f, 74), (2, q, 88), (3, f, 80)):
            m.note(con, t + k, 0.45, x, v)
        for k, v in ((0, 78), (1, 54), (2, 66), (3, 56), (3.5, 70)):
            for x in accord(nom, 55):
                m.note(piz, t + k, 0.2, x, v)
    m.chante(bas, 0, '''A3:.5 F3:.5 A3:1! r:.5 D4:.5 Bb3:1 | A3:.5' G#3:.5' A3:1 r:1 D3:.5' E3:.5' | G3:.5 Bb3:.5 D4:1! C#4:.5 D4:.5 Bb3:1 | A3:.5' C#4:.5' E4:1 r:2 |
A3:.5 F3:.5 A3:1! r:.5 D4:.5 F4:1 | E4:.5 D4:.5 Bb3:1 G3:.5' A3:.5' Bb3:1 | C#4:.5 Bb3:.5 G3:1 E3:.5 G3:.5 C#3:1 | D3:1' A3:.5' A3:.5' D3:1! r:1''', 90)
    m.chante(acc, 32, '''D5:1.5 C#5:.25 D5:.25 G5:1! D5:1 | F5:1.5 E5:.25 F5:.25 A5:1! F5:1 | E5:.5' F5:.5' E5:.5' D5:.5' C#5:1 A4:1 | D5:.5' E5:.5' F5:.5' E5:.5' D5:1! r:1 |
D5:1.5 C#5:.25 D5:.25 F5:1! Bb5:1 | A5:.5 G5:.5 D5:1 Bb4:1 G5:1 | F5:.5' E5:.5' C#5:.5' A4:.5' G5:.5' F5:.5' E5:1 | A4:.5 Bb4:.5 C#5:.5 E5:.5 A5:1! r:1''', 82)
    m.chante(vio, 32, 'Bb4:4 | A4:4 | G4:4 | F4:4 | F4:4 | G4:4 | G4:4 | E4:2 C#4:1 r:1', 60)
    for t in range(0, 64, 16):
        m.chante(tim, t, 'D2:1! r:3 | r:4 | r:4 | A2:.5 A2:.5 A2:1 r:2', 60)
    frappe(m, per, {CAISSE: '-.......x..-x.x.', CLAVES: 'x..x..x.', TAMBOURIN: '......x.'}, 0, 16)
    return m, 64


def hiver():
    """La boîte à musique sous la neige : le même air, en valse."""
    m = Morceau(112)
    boi, cel, har, cor, cla = m.piste(10, 127, 74), m.piste(8, 60, 88), m.piste(46, 66, 44, 60), m.piste(48, 46, 64, 70), m.piste(71, 92, 54)
    g = 'F | F | Bb | F | Gm | C7 | F | C7 | F | F7 | Bb | Bbm6 | F | C7 | F | F | Bb | Bb | F | F | Gm | C7 | F | F7 | Bb | Bbm6 | F | Dm | Gm | C7 | F | F'
    for t, d, nom in grille(g, 3):
        h = accord(nom, 60)
        f, q = basse(nom, 41)
        m.note(har, t, 1.6, f, 66)
        m.note(har, t + 1, 0.9, h[1], 48)
        m.note(har, t + 2, 0.9, h[2], 48)
        for x in accord(nom, 53)[:3]:
            m.note(cor, t, 2.95, x, 44)
    m.chante(boi, 0, '''C6:.5 A5:.5 C6:2 | F6:1 D6:1 C6:1 | D6:.5 Bb5:.5 D6:1 F6:1 | C6:2 r:1 | Bb5:.5 G5:.5 Bb5:1 D6:1 | C6:.5 Bb5:.5 G5:1 E5:1 | A5:3 | G5:2 r:1 |
C6:.5 A5:.5 C6:2 | F6:1 Eb6:1 C6:1 | D6:.5 Bb5:.5 D6:1 F6:1 | G6:1 F6:1 Db6:1 | C6:1 A5:1 F5:1 | G5:1 Bb5:1 E5:1 | F5:3 | r:3''', 80)
    m.chante(cla, 48, '''D5:2 F5:1 | Bb5:2 F5:1 | C5:2 A4:1 | C5:2 r:1 | Bb4:1 D5:1 G5:1 | E5:1 D5:1 C5:1 | A4:3 | Eb5:3 |
D5:2 F5:1 | Db5:2 F5:1 | C5:1 F5:1 A5:1 | F5:2 D5:1 | Bb4:1 D5:1 F5:1 | E5:1 G4:1 Bb4:1 | A4:3 | F4:2 r:1''', 62)
    m.chante(cel, 48, ('r:1 F6:.5 D6:.5 Bb5:1 | r:3 | r:1 C6:.5 A5:.5 F5:1 | r:3 |' * 4).rstrip('|'), 52)
    return m, 96


def victoire():
    """Grand Couac : toute la fanfare du village défile."""
    m = Morceau(126)
    tpt, tbn, cla, pic, tub, cor = m.piste(56, 104, 70), m.piste(57, 66, 46), m.piste(71, 92, 82), m.piste(72, 74, 90), m.piste(58, 92), m.piste(60, 70, 40)
    per = m.piste(0, 84, percu=True)
    for i, g in enumerate((GA, GB, GA)):
        pompe(m, tub, cor, grille(g), i * 32, fb=96, fa=66, grave=53)
        frappe(m, per, {GROSSE: 'X...x...', CAISSE: '..x...xx ..x..xxx', CHARLEY: '-.-.-.-.'}, i * 32, 8)
        m.note(per, i * 32, 1, CYMBALE, 84)
    m.chante(tpt, 0, A1, 88)
    m.chante(cla, 0, A1, 70)
    m.chante(tpt, 32, B1, 86)
    m.chante(cla, 32, '''F5:.5 D5:.5 F5:.5 Bb5:.5 F5:2 | C5:.5 A4:.5 C5:.5 F5:.5 C5:2 | D5:.5 B4:.5 D5:.5 G5:.5 D5:2 | C5:.5 E5:.5 G5:.5 Bb5:.5 G5:2 |
F5:.5 D5:.5 F5:.5 Bb5:.5 F5:2 | E5:1 G5:1 F5:1 A5:1 | Bb5:1 G5:1 G5:1 E5:1 | F5:2 r:2''', 64)
    m.chante(tpt, 64, A1, 92)
    m.chante(tbn, 64, 'C4:2 A3:2 | A3:2 D4:2 | Bb3:2 C4:2 | C4:3 r:1 | C4:2 A3:2 | Eb4:2 D4:2 | D4:2 E4:2 | F4:2 r:.5 A3:.5 A3:1', 80)
    trille = lambda a, b, n: ' '.join(f'{x}:.25' for _ in range(n) for x in (a, b))
    m.chante(pic, 64, f'''{trille("C6", "D6", 8)} | r:2 F6:.5 E6:.5 D6:.5 C6:.5 | {trille("D6", "E6", 8)} | r:2 C6:.5 A5:.5 F5:1 |
{trille("C6", "D6", 8)} | r:4 | {trille("F6", "G6", 4)} {trille("E6", "F6", 4)} | C6:.5 F6:.5 A6:1 r:.5 F6:.5 F6:1''', 66)
    return m, 96


def mamie():
    """Mamie Colvert reste la plus riche : elle s'offre une valse musette, sans se presser."""
    m = Morceau(150)
    acc, gui, con, cla, per = m.piste(21, 118, 56), m.piste(24, 70, 84), m.piste(32, 104), m.piste(71, 88, 40), m.piste(40, 60, percu=True)
    g = 'C | C | G7 | G7 | G7 | G7 | C | C | C | C7 | F | F | C | G7 | C | G7 | F | F | C | C | G7 | G7 | C | C7 | F | Fm6 | C | A7 | D7 | G7 | C | C'
    pompe(m, con, gui, grille(g, 3), mesure=3, fa=60)
    m.chante(acc, 0, '''G5:.5 E5:.5 G5:1 C6:1 | A5:1 G5:1 E5:1 | F5:.5 D5:.5 F5:1 B5:1 | A5:1 G5:1 D5:1 | F5:.5 D5:.5 F5:1 A5:1 | G5:1 F5:1 B4:1 | E5:.5 F5:.5 E5:.5 D#5:.5 E5:1 | G5:2 r:1 |
G5:.5 E5:.5 G5:1 C6:1 | Bb5:1 A5:1 G5:1 | A5:.5 F5:.5 A5:1 C6:1 | D6:1 C6:1 A5:1 | G5:1 E5:1 C5:1 | D5:.5 E5:.5 F5:.5 D5:.5 B4:1 | C5:2 E5:1 | D5:2 r:1 |
A5:2 C6:1 | A5:1 G5:1 F5:1 | G5:2 C6:1 | G5:1 F5:1 E5:1 | F5:2 B5:1 | F5:1 E5:1 D5:1 | E5:.5 F5:.5 G5:1 C6:1 | Bb5:2 r:1 |
A5:2 C6:1 | D6:1 C6:1 Ab5:1 | G5:.5 A5:.5 G5:1 E5:1 | C#5:1 E5:1 G5:1 | F#5:1 A5:1 D5:1 | F5:1 D5:1 B4:1 | C5:1 E5:1 G5:1 | C6:1 r:2''', 80)
    m.chante(cla, 48, '''C5:3 | F4:3 | E4:3 | G4:3 | B4:3 | G4:3 | G4:3 | Bb4:3 | A4:3 | Ab4:3 | G4:3 | G4:3 | F#4:3 | F4:3 | E4:3 | E4:2 r:1''', 60)
    frappe(m, per, {CAISSE: '.--', GROSSE: 'x..'}, 0, 32, 3, 1)
    return m, 96


BOUCLES = {'accueil': accueil, 'printemps': printemps, 'ete': ete, 'marche': marche, 'automne': automne,
           'renard': renard, 'hiver': hiver, 'victoire': victoire, 'mamie': mamie}


def rends(nom):
    m, n = BOUCLES[nom]()
    longs = [d + l for d, l, *_ in m.notes if d + l > n + 0.3]
    assert not longs, f'{nom} : des notes dépassent de la boucle'
    ecris('m-' + nom, m.joue(n, queue=2.2), db=-22, debit=112)
    return nom, round(n * 60 / m.bpm, 4)


if __name__ == '__main__':
    noms = sys.argv[1:] or list(BOUCLES)
    with ThreadPoolExecutor(4) as ex:
        durees = dict(ex.map(rends, noms))
    print(json.dumps(durees))  # à recopier dans public/son.js : la durée exacte de chaque boucle
