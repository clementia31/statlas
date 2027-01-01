"""Range les documents des dossiers du Studio dans lib/dossier-files.ts (contenu encodé), pour que la page /studio/dossiers
puisse les donner à télécharger sans lecture de disque sur Vercel. À relancer après avoir changé un fichier de data/dossiers/.
Usage : python3 scripts/studio_dossiers.py"""
import base64, os, json
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
D = os.path.join(ROOT, 'data', 'dossiers')
MIME = {'.md': 'text/markdown; charset=utf-8', '.docx': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'}
out = ["// Fichier fabriqué par scripts/studio_dossiers.py : ne pas le modifier à la main.",
       "export const DOSSIER_FILES: Record<string, { mime: string; bytes: number; b64: string }> = {"]
for name in sorted(os.listdir(D)):
    ext = os.path.splitext(name)[1]
    if ext not in MIME or name == 'README.md': continue
    raw = open(os.path.join(D, name), 'rb').read()
    out.append(f"  {json.dumps(name)}: {{ mime: {json.dumps(MIME[ext])}, bytes: {len(raw)}, b64: {json.dumps(base64.b64encode(raw).decode())} }},")
out.append("};\n")
open(os.path.join(ROOT, 'lib', 'dossier-files.ts'), 'w').write('\n'.join(out))
print('ok', len(out) - 3, 'fichiers')
