"""Package pre-rendered texture families for a build without a Blender installation."""
from pathlib import Path
import json
import zipfile

here = Path(__file__).resolve().parent
catalog = json.loads((here/'catalog.json').read_text())
for family in sorted({item['module'] for item in catalog.values()}):
    with zipfile.ZipFile(here/(family+'.zip'),'w') as pack:
        for key, entry in catalog.items():
            if entry['module'] != family:
                continue
            for prefix in ('', 'hd/'):
                name = prefix + key + '.webp'
                data = (here.parent / 'plates' / name).read_bytes()
                pack.writestr(zipfile.ZipInfo(name), data)

