"""Build The Nacre Expanse from its game source and artwork."""
import argparse
import hashlib
import json
import shutil
import subprocess
from base64 import b64encode
from pathlib import Path
from urllib.parse import urlsplit

ROOT = Path(__file__).resolve().parent
CLOUD_ORIGIN = "https://nacre-expanse-saves.animatedbasil32.chatgpt.site"

LOGIC = (
    'relay20.js', 'callisto19.js', 'balance19.js', 'races.js',
    'galaxy.js', 'economy.js', 'fleets.js', 'research.js',
    'politics.js', 'dock.js', 'savecheck.js', 'campaigns.js',
    'encounters.js', 'custom.js', 'frontier.js', 'routes.js',
    'population.js', 'border.js', 'legacy.js', 'info15.js',
    'special15.js', 'squad15.js', 'cycle15.js', 'terrain16.js',
    'governor16.js', 'explore16.js', 'courts16.js', 'technology16.js',
    'realm16.js', 'battle16.js', 'industry17.js', 'envoy17.js',
    'career17.js', 'archive17.js', 'leader17.js', 'theatre17.js',
    'armada18.js', 'culture18.js', 'ground18.js', 'codex18.js',
    'relic18.js', 'strategy18.js', 'dispatches18.js', 'refit27.js',
)

ARTS = (
    'sprites.js', 'art.js', 'portraits.js', 'instruments.js',
)

INTERFACE = (
    'main.js', 'map.js', 'system.js', 'colonyUI.js',
    'fleetUI.js', 'researchUI.js', 'politicsUI.js', 'dockUI.js',
    'encounterUI.js', 'customUI.js', 'frontierUI.js', 'routeUI.js',
    'populationUI.js', 'borderUI.js', 'legacyUI.js', 'infoUI15.js',
    'specialUI15.js', 'squadUI15.js', 'cycleUI15.js', 'terrainUI16.js',
    'governorUI16.js', 'exploreUI16.js', 'courtsUI16.js', 'technologyUI16.js',
    'groundScene23.js', 'realmUI16.js', 'combatFX23.js', 'battleUI16.js',
    'industryUI17.js', 'envoyUI17.js', 'careerUI17.js', 'archiveUI17.js',
    'leaderUI17.js', 'theatreUI17.js', 'armadaUI18.js', 'cultureUI18.js',
    'groundUI18.js', 'codexUI18.js', 'relicUI18.js', 'strategyUI18.js',
    'voyage25.js', 'journal25.js', 'tree25.js', 'refitUI27.js',
    'cloud28.js',
)

CSS = (
    'main.css', 'map.css', 'system.css', 'colonyUI.css',
    'fleetUI.css', 'researchUI.css', 'politicsUI.css', 'dockUI.css',
    'encounterUI.css', 'customUI.css', 'frontierUI.css', 'routeUI.css',
    'populationUI.css', 'borderUI.css', 'legacyUI.css', 'infoUI15.css',
    'specialUI15.css', 'squadUI15.css', 'cycleUI15.css', 'terrainUI16.css',
    'governorUI16.css', 'exploreUI16.css', 'courtsUI16.css', 'technologyUI16.css',
    'realmUI16.css', 'battleUI16.css', 'industryUI17.css', 'envoyUI17.css',
    'careerUI17.css', 'archiveUI17.css', 'leaderUI17.css', 'theatreUI17.css',
    'armadaUI18.css', 'cultureUI18.css', 'groundUI18.css', 'codexUI18.css',
    'relicUI18.css', 'strategyUI18.css', 'nacre-theme.css', 'cockpit21.css',
    'voyage25.css', 'journal25.css', 'tree25.css', 'refitUI27.css',
    'cloud28.css',
)


def joined(names):
    return '\n'.join((ROOT / 'src' / name).read_text(encoding='utf-8') for name in names)


def assemble_images(target, embedded):
    files = sorted(path for path in (ROOT / 'assets').iterdir() if path.suffix in ('.png', '.webp'))
    if embedded:
        return {
            path.stem: 'data:image/' + path.suffix[1:] + ';base64,' + b64encode(path.read_bytes()).decode()
            for path in files
        }
    destination = target.parent / 'assets'
    if destination.resolve() != (ROOT / 'assets').resolve():
        destination.mkdir(parents=True, exist_ok=True)
        for path in files:
            shutil.copy2(path, destination / path.name)
    return {path.stem: './assets/' + path.name for path in files}


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('output', nargs='?', type=Path, default=ROOT / 'index.html')
    parser.add_argument('--embedded', action='store_true', help='Embed artwork in the HTML file')
    parser.add_argument('--cloud-origin', default=CLOUD_ORIGIN, help='HTTPS origin for the cloud save service')
    args = parser.parse_args()
    origin = urlsplit(args.cloud_origin)
    if args.cloud_origin and (origin.scheme != 'https' or not origin.hostname or origin.username or
                              origin.password or origin.path not in ('', '/') or origin.query or origin.fragment):
        parser.error('Cloud storage requires an HTTPS origin')
    target = args.output.resolve()
    target.parent.mkdir(parents=True, exist_ok=True)
    images = assemble_images(target, args.embedded)
    settings = 'window.NACRE_CLOUD_ENDPOINT = ' + json.dumps(args.cloud_origin.rstrip('/')) + ';'
    code = ("'use strict';\n/*SIM_START*/\n" + joined(LOGIC) + '\n/*SIM_END*/\n' + settings +
            '\nconst scenes=' + json.dumps(images) + ';\n' + joined(ARTS) + '\n' + joined(INTERFACE) + '\nboot();')
    subprocess.run(['node', '--check'], input=code.encode('utf-8'), check=True)
    template = (ROOT / 'src' / 'index.html').read_text(encoding='utf-8')
    html = template.replace('@@CSS@@', joined(CSS)).replace('@@JS@@', code)
    if html.count('</script>') != 1 or '@@' in html:
        raise ValueError('Unexpected script tag or unresolved template placeholder')
    output = html.encode('utf-8')
    target.write_bytes(output)
    print(f'{target.name}  {len(output)} bytes  {hashlib.sha256(output).hexdigest()}')


if __name__ == '__main__':
    main()
