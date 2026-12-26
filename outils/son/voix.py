"""La voix de Mamie Colvert : une phrase par fichier, dans public/son/voix/<langue>/.

    python3 outils/son/voix.py fr                    # toutes les phrases ; « en » pour Granny Mallard
    python3 outils/son/voix.py fr paie vote          # celles-ci seulement
    python3 outils/son/voix.py fr --graine 7 paie    # une autre prise de la même phrase

Les textes sont dans voix/<langue>.json. La voix vient de voix/reference.flac (reference-en.flac en anglais),
elle-même inventée par Qwen3-TTS VoiceDesign à partir d'une description écrite (voir REFERENCES) : elle n'imite personne.
Il faut `pip install torch qwen-tts soundfile` et ffmpeg ; compter une dizaine de minutes sans carte graphique.
"""
import argparse
import json
import os
import re
import subprocess
import tempfile

ICI = os.path.dirname(os.path.abspath(__file__))
SORTIE = os.path.join(ICI, '..', '..', 'public', 'son', 'voix')
# Pour chaque langue : le nom que lui donne le modèle, la référence, ce qu'elle dit, et la description qui l'a créée.
REFERENCES = {
    'fr': ('French', 'reference.flac',
           "Bienvenue à Couac Street ! Installez-vous autour de la télé, la partie va commencer. Les feuilles tombent, voici l'automne. "
           "Alors, qui avait raison ? Oh, oh… J'entends le renard. Surtout, tout le monde reste calme !",
           'Native French elderly woman, around 75, lightly husky and cheeky voice, a witty grandmother who has seen it all. '
           'Tender, teasing, amused, expressive, clear diction, standard French accent, close studio microphone.'),
    'en': ('English', 'reference-en.flac',
           'Welcome to Quack Street! I am Granny Mallard. You each get three hundred Quacks, so spend them wisely. The leaves are falling, '
           'here comes autumn. So, who was right? Oh, oh… I can hear the fox. Now, everybody stay calm!',
           'Native British elderly woman, around 75, lightly husky and cheeky voice, a witty English grandmother who has seen it all. '
           'Tender, teasing, amused, expressive, clear diction, warm southern English accent, close studio microphone.'),
}
NIVEAU = -16  # LUFS


def finit(wav, mp3):
    """Coupe les silences du bord, retire le grondement, met toutes les phrases au même volume."""
    bords = 'silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.04'
    base = f'{bords},areverse,{bords},areverse,highpass=f=80'
    # Une phrase de deux secondes est trop courte pour la mesure : on la mesure répétée.
    mesure = subprocess.run(['ffmpeg', '-hide_banner', '-i', wav, '-af', f'{base},aresample=48000,aloop=loop=3:size=2e6,ebur128', '-f', 'null', '-'],
                            capture_output=True, text=True, check=True).stderr
    gain = NIVEAU - float(re.findall(r'I:\s+(-?[\d.]+) LUFS', mesure)[-1])
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', wav, '-af',
                    f'{base},volume={gain:.2f}dB,aresample=44100,alimiter=limit=0.8:level=false:attack=3:release=60,afade=t=in:d=0.01,apad=pad_dur=0.12',
                    '-ac', '1', '-b:a', '80k', '-map_metadata', '-1', mp3], check=True)


def enregistre(langue, noms, graine, lot=10):
    import soundfile
    import torch
    from qwen_tts import Qwen3TTSModel
    with open(os.path.join(ICI, 'voix', f'{langue}.json'), encoding='utf-8') as f:
        textes = json.load(f)
    noms = sorted(noms or textes, key=lambda n: len(textes[n]))  # des lots de longueur voisine
    modele = Qwen3TTSModel.from_pretrained('Qwen/Qwen3-TTS-12Hz-1.7B-Base', device_map='cpu', dtype=torch.bfloat16)
    parler, reference, dit, _ = REFERENCES[langue]
    voix = modele.create_voice_clone_prompt(ref_audio=os.path.join(ICI, 'voix', reference), ref_text=dit)
    os.makedirs(os.path.join(SORTIE, langue), exist_ok=True)
    with tempfile.TemporaryDirectory() as dossier:
        for k in range(0, len(noms), lot):
            groupe = noms[k:k + lot]
            torch.manual_seed(graine + k)
            sons, sr = modele.generate_voice_clone(text=[textes[n] for n in groupe], language=[parler] * len(groupe),
                                                   voice_clone_prompt=voix * len(groupe), max_new_tokens=300)
            for nom, son in zip(groupe, sons):
                wav = os.path.join(dossier, f'{nom}.wav')
                soundfile.write(wav, son, sr)
                finit(wav, os.path.join(SORTIE, langue, f'{nom}.mp3'))
                print(f'{nom:28s} {len(son) / sr:.1f} s', flush=True)


if __name__ == '__main__':
    a = argparse.ArgumentParser()
    a.add_argument('langue', choices=list(REFERENCES))
    a.add_argument('noms', nargs='*')
    a.add_argument('--graine', type=int, default=1)
    o = a.parse_intermixed_args()
    enregistre(o.langue, o.noms, o.graine)
