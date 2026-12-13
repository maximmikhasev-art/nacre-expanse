// Read exactly the same catalogue as the game and its shipyard.
const fs = require('node:fs');
const path = require('node:path');
const html = fs.readFileSync(path.join(__dirname,'../../index.html'),'utf8');
const readEngine = Function(html.split('/*SIM_START*/')[1].split('/*SIM_END*/')[0] +
    '\nreturn {TECHS,SCI_HYPER,SCI_BY_AREA,SCI_BASIC,relicTable18};');
const {TECHS,SCI_HYPER,SCI_BY_AREA,SCI_BASIC,relicTable18} = readEngine();
const entries = {};
for (const field of [SCI_BASIC,...SCI_BY_AREA.flat(),...SCI_HYPER]){
    for (const key of field.keys) {
        const module = field.area < 3 ? 'industry' : field.area < 6 ? 'life' : 'fields';
        entries[key] = { module, name: TECHS[key]?.name || field.name };
    }
}
for (const [key,[name]] of Object.entries(relicTable18)) entries[key] = { module:'fields', name };
if(Object.keys(entries).length !== Object.keys(TECHS).length+SCI_HYPER.length+Object.keys(relicTable18).length) throw Error("Technology list changed");
fs.writeFileSync(path.join(__dirname,'catalog.json'), JSON.stringify(entries,null,2)+'\n');

