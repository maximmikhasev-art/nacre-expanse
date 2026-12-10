// Heraldry and portrait order are independent so existing identity keys stay stable.
const heraldry20 = [["Virell", "Virell", "#daba80", "✹"], ["Lutrine", "Lutrines", "#abdfdd", "◉"], ["Ivolan", "Ivolans", "#b6dacf", "⋈"], ["Senovar", "Senovars", "#e8bcac", "⌘"], ["Driftborn", "Driftborn", "#91d2e5", "✦"], ["Aeclan", "Aeclans", "#dac8eb", "⊙"], ["Cairren", "Cairrens", "#e3be90", "✷"], ["Talve", "Talves", "#b0cf8f", "▣"], ["Nacre", "Nacre", "#ffeaa6", "⌑"], ["Scatter", "Scatter Fleet", "#efa997", "⊗"], ["Osseth", "Osseth", "#d6a8d9", "◈"], ["Valei", "Valei", "#98cacf", "⋇"], ["Marnic", "Marnics", "#f0ce94", "◇"], ["Orris", "Orris", "#adcbd9", "⚭"], ["Orvete", "Orvetes", "#d0e8a2", "✣"]];
const faces25 = ['Driftborn','Ivolan','Talve','Osseth','Valei','Marnic','Senovar','Orris','Cairren','Aeclan','Orvete','Virell','Lutrine','Nacre','Scatter'];
function atlasCut25(sheet,index){
 const pos=n=>((101*n+.5)/304*100).toFixed(5)+'%';
 return '--atlas25:var(--'+sheet+');--cut25:'+pos(index%4)+' '+pos(Math.floor(index/4))
}
function racePortrait(faction,px=104){
 const key=String(faction||'').trim().toLowerCase();
 const badge=heraldry20.find(row=>row[0].toLowerCase()===key||row[1].toLowerCase()===key);
 const size=Math.max(1,Math.min(512,Math.round(Number(px)||104)));
 const [name,,color]=badge||['Traveller','','#91d2e5'];
 return '<span role="img" aria-label="'+name+' portrait" class="race-portrait atlasTile25" style="width:'+size+'px;height:'+size+'px;--crest:'+color+';'+atlasCut25('delegates25',badge?faces25.indexOf(name):15)+'"></span>'
}
// One manually curated visual family per application. Consecutive arrays in one field
// use different optics, coil, dish, and field studies so the forks are easy to compare.
const plates25=[
 'starbase battlestation fortress port gatehouse', 'factory robotic repair recycler damageControl androidW','reinforced heavy armor1 armor2 armor3 armor4 armor5 xentronium','engineering base outpost marine barracks pods alien',
 'drive speed speed2 speed3 speed4 speed5 augmented','fuel tanks range range2 range3 range4 capacitor','colony ship transport titan doom scout dock','mega focus absorber hyperX replicator',
 'computer1 computer3 computer5 guidance cybersec','computer2 computer4 neural analyzer holo virtual accuracy','scanner comm1 comm2 comm sensors beacon scoutlab','university cybernet autolab androidS intelligence',
 'farm biosphere subfarm fungi soil androidF','clone microbiotics antidote mutation symbiosis psionics','ecology exchange astro currency academy pleasure goods','government xeno telepathy',
 'flux radiation barrier','gate portal stargate teleporter transporter displacement spatial','gravity stabilizer nullifier stasis','shield1 shield3 shield5 shield7 shield10 multiphase stealth cloak hard lightning phase damper reflection',
 'foundry mine waste','processor renewer weather','fission freight','troopPods survivalPods',
 'prism ray','warp particle','navigator neutron','nano micro quantum',
 'blackhole singularity temporal','lab science research','terraform gaia seeds','relic'
];
const techPlates25=Object.fromEntries(plates25.flatMap((list,i)=>list.split(' ').map(k=>[k,i])));
Object.assign(techPlates25,{marine:29,nullifier:25,tanks:23,augmented:25,transport:22,outpost:29,micro:1,soil:30,subfarm:12,biosphere:3,focus:24,absorber:25,teleporter:18,displacement:28,phase:28,warp:25,stasis:28,hard:16,antidote:27,symbiosis:12,seeds:5,androidS:11,androidF:12,cybernet:10,planet:30,survivalPods:23,troopPods:3,pods:2,university:11,accuracy:26,cybersec:8,analyzer:26,virtual:9,recycler:21,repair:1,ecology:14,cloak:9,comm1:10,comm:10,sensors:26,neutron:10,psionics:9,intelligence:8,telepathy:9,alien:14,weather:21,processor:21,waste:21,mutation:13,fungi:12,clone:13,replicator:1})
function techIndex25(key){
 if(Object.hasOwn(techPlates25,key))return techPlates25[key];
 const f=sciField(key);
 if(!f)return 31;
 if(f.hyper)return [0,7,27,15,11,13,28,18][f.area];
 const choices=[24,26,25,18,28,9,7,19],i=f.keys.indexOf(key);
 const used=new Set(f.keys.map(k=>techPlates25[k]));
 let free=choices.filter(n=>!used.has(n));
 return free[(f.area*3+f.tier+Math.max(0,i))%free.length]
}
function techArt25(key,extraClass=''){
 const n=techIndex25(key);
 return '<span aria-hidden="true" class="atlasTile25 techArt25 '+esc(extraClass)+'" data-plate="'+n+'" style="'+atlasCut25(n<16?'objects25':'wonders25',n%16)+'"></span>'
}
function installArt25(){
 for(const k of ['chapters25','vessels25','colony25','orbits25','delegates25','objects25','wonders25','horizon25','terran','barren','tundra'])
  document.documentElement.style.setProperty('--'+k,'url("'+scenes[k]+'")')
}

function hullPortrait25(value,extra=''){
 const n=typeof value==='number'?value:(value?.design?.hull??({ship:6,transport:7,cargo:7,outpost:8})[value?.type]??0);
 const loc=v=>v*50+'%';
 const y=[206,205,198,192,181,200,198,194,193][n];
 return '<span class="vesselArt25 '+esc(extra)+'" style="--shipPos:'+loc(n%3)+' '+loc(Math.floor(n/3))+';--shipY:'+(-100*y/418).toFixed(3)+'%" aria-hidden="true"></span>'
}
function chapter25(i,cls=''){
 return '<span class="chapterArt25 '+esc(cls)+'" aria-hidden="true" style="--chapter25:'+(-12.5-i*25)+'%"></span>'
}
