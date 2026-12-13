"""Assemble local assets for the Android TV build while preserving the browser edition."""
from pathlib import Path
import json
import subprocess
import sys
import zipfile

TV = Path(__file__).resolve().parent
ROOT = TV.parent
sys.path.insert(0,str(ROOT))
import build

def read(name):
    return (TV/name).read_text(encoding='utf-8')

def replace_once(html,old,new):
    if html.count(old) != 1:
        raise ValueError('Game integration point changed: '+old)
    return html.replace(old,new)

def main():
    output=TV/'dist'
    output.mkdir(exist_ok=True)
    art = build.assemble_images(output/'index.html',False)
    catalog = json.loads(read('studio/catalog.json'))
    artwork = {key: item['name'] for key,item in catalog.items()}
    (output/'plates/hd').mkdir(parents=True,exist_ok=True)
    for family in sorted({item['module'] for item in catalog.values()}):
        with zipfile.ZipFile(TV/'studio'/(family+'.zip')) as pack:
            for key, entry in catalog.items():
                if entry['module'] != family:
                    continue
                for prefix in ('hd/',''):
                    name = prefix + key + '.webp'
                    data = pack.read(name)
                    if data[:4]!=b'RIFF' or data[8:12]!=b'WEBP':
                        raise ValueError('Invalid texture '+name)
                    (output/'plates'/name).write_bytes(data)
    head = read('display.js')
    styles = build.joined(build.CSS)+'\n'+read('layout.css')+read('motion.css')+read('tv.css')
    script = '\n'.join([
        "'use strict';", '/*SIM_START*/',build.joined(build.LOGIC),'/*SIM_END*/',
        'window.NACRE_CLOUD_ENDPOINT='+json.dumps(build.CLOUD_ORIGIN)+';',
        'const scenes='+json.dumps(art)+';',build.joined(build.ARTS),build.joined(build.INTERFACE),
        'const TV_PLATES='+json.dumps(artwork)+';',read('tv.js'),'boot();',read('motion.js')])
    script=replace_once(script,'function export10(){','function export10(){\n if(window.nacreTVExport) return window.nacreTVExport();')
    script=replace_once(script,'Battle motion <select','Motion <select')
    for code in [head,script]:
        subprocess.run(['node','--check'],input=code.encode(),check=True)
    template = (ROOT/'src/index.html').read_text()
    template = replace_once(template,'<title>', '<script>'+head+'</script><title>')
    template = replace_once(template,'<noscript>', '<dialog id="tvSettings" class="tvPanel" aria-label="Display and motion"></dialog>'
        '<dialog id="tvViewer" class="tvPanel" aria-label="Technology study"></dialog><noscript>')
    page=template.replace('@@CSS@@',styles).replace('@@JS@@',script)
    (output/'index.html').write_text(page,encoding='utf-8')
    print(f'Built TV game with {len(artwork)} technology models and {len(art)} environmental assets.')

if __name__=='__main__': main()
