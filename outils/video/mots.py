# Écoute les phrases enregistrées et note l'instant de chaque mot : les animations se calent dessus.
# python3 mots.py clé…   (faster-whisper, modèle large-v3-turbo)
import json, os, subprocess, sys
import numpy as np
from faster_whisper import WhisperModel

VOIX = '../../public/son/voix/fr/'
modele = WhisperModel(os.environ.get('WHISPER', 'large-v3-turbo'), device='cpu', compute_type='int8')
mots = json.load(open('mots.json'))
for cle in sys.argv[1:]:
    for n in ('1', '2', '3', 'vrai'):
        f = f'{VOIX}lecon-{cle}-{n}.mp3'
        if not os.path.exists(f):
            continue
        brut = subprocess.run(['ffmpeg', '-v', 'error', '-i', f, '-ac', '1', '-ar', '16000', '-f', 'f32le', '-'], capture_output=True).stdout
        phrases, _ = modele.transcribe(np.frombuffer(brut, np.float32), language='fr', word_timestamps=True)
        mots[f'{cle}-{n}'] = [(round(x.start, 2), round(x.end, 2), x.word.strip()) for p in phrases for x in p.words]
        print(cle, n, ' '.join(x[2] for x in mots[f'{cle}-{n}']), flush=True)
json.dump(mots, open('mots.json', 'w'), ensure_ascii=False)
