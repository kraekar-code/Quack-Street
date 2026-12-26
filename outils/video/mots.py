# Écoute les phrases enregistrées et note l'instant de chaque mot : les animations se calent dessus.
# python3 mots.py fr|en clé…   (faster-whisper, modèle large-v3-turbo)
import json, os, subprocess, sys
import numpy as np
from faster_whisper import WhisperModel
from temps import phrases

langue, cles = sys.argv[1], sys.argv[2:]
modele = WhisperModel(os.environ.get('WHISPER', 'large-v3-turbo'), device='cpu', compute_type='int8')
FICHIER = f'mots/{langue}.json'
for cle in cles:
    mots = json.load(open(FICHIER)) if os.path.exists(FICHIER) else {}
    for n, f in phrases(cle, langue):
        brut = subprocess.run(['ffmpeg', '-v', 'error', '-i', f, '-ac', '1', '-ar', '16000', '-f', 'f32le', '-'], capture_output=True).stdout
        dits, _ = modele.transcribe(np.frombuffer(brut, np.float32), language=langue, word_timestamps=True)
        mots[f'{cle}-{n}'] = [(round(x.start, 2), round(x.end, 2), x.word.strip()) for p in dits for x in p.words]
        print(cle, n, ' '.join(x[2] for x in mots[f'{cle}-{n}']), flush=True)
    json.dump(mots, open(FICHIER, 'w'), ensure_ascii=False)
