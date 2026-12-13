"""Denoise Cycles render passes and encode the two TV texture levels."""
import argparse
import subprocess
import tempfile
import json
from pathlib import Path

here = Path(__file__).resolve().parent
parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument('renders',type=Path)
parser.add_argument('--oidn',default='oidnDenoise')
parser.add_argument('--partial',action='store_true')
args=parser.parse_args()
out = here.parent / 'plates'
out.mkdir(exist_ok=True)
(out/'hd').mkdir(exist_ok=True)
with tempfile.TemporaryDirectory() as path:
    noisy = Path(path)/'noisy.pfm'
    clean = Path(path)/'clean.pfm'
    for key in json.loads((here/'catalog.json').read_text()):
        source = args.renders / (key+'.png')
        texture = out / (key+'.webp')
        thumb = out / 'hd' / texture.name
        if args.partial and (not source.exists() or source.stat().st_size < 200): continue
        if thumb.exists() and texture.exists() and min(thumb.stat().st_mtime,texture.stat().st_mtime)>source.stat().st_mtime: continue
        subprocess.run(['magick',source,'-background','#101e2c','-alpha','remove','-alpha','off','-depth','32','-endian','LSB',noisy], check=True)
        subprocess.run([args.oidn,'-d','cpu','--ldr',noisy,'--srgb','-o',clean,'--threads','3'],stdout=subprocess.DEVNULL,check=True)
        subprocess.run(['magick',clean,'-set','colorspace','sRGB','(',source,'-alpha','extract',')',
                        '-compose','CopyOpacity','-composite','-quality','91',texture],check=True)
        subprocess.run(['magick',texture,'-resize','256x256','-quality','87',thumb],check=True)
        print(key, flush=True)

