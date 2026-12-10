const peoples12={
 Driftborn:['Neris','Democracy','Open ports reward trade, research and diplomacy.'],
 Ivolan:['Hangfire','Survey guilds','The founding system has valuable survey records. Ship crews protect their structures.'],
 Talve:['Kobhel','High-gravity cooperatives','Crews trained under high gravity are resilient. Ordinary gravity carries no penalty.'],
 Osseth:['Serae','Information exchanges','Diplomatic and commercial intelligence can uncover rival designs.'],
 Valei:['Foylight','Synchronized colonies','A shared scan network and fast local communications improve exploration and ship handling.'],
 Marnic:['Emberwell','Port houses','Residents earn additional credits. The founding world has low gravity.'],
 Senovar:['Helwick','Production assemblies','Assemblies improve farms and industry. Research priorities are set in advance.'],
 Orris:['Avenrock','Prosthetic collectives','Workers convert industrial feedstock into higher output and require less food.'],
 Cairren:['Cors Ward','Convoy syndicates','A resource-rich capital supports experienced crews and more command capacity.'],
 Aeclan:['Caul Light','Laboratory cities','Pursue every application in a completed field. The capital has low gravity.'],
 Orvete:['Darsen','Cavern communes','Subsurface construction improves capacity and agriculture. Research is slower.'],
 Virell:['Kestmar','Closed habitats','Ceramic bioreactors need no farm allotment. Demographic growth is slow.'],
 Lutrine:['Poolreach','Current navigators','Navigators can make early interstellar crossings and favour wet worlds.']
};
function home12(s){return peoples12[s.race][0]}
function roster12(s){
 const classic=['Driftborn','Senovar','Aeclan'].includes(s.race);
 if(s.seed===1996||s.chart12){
  if(classic)return [0,1,2,s.race==='Senovar'?4:3,s.race==='Aeclan'?4:5,6,7];
  return Array.from({length:13},(_,i)=>(s.seed%13+i*5)%13).filter(i=>polCourts[i][1]!==s.race).slice(0,7)
 }
 // An independent stream keeps the planet sequence stable when the banner changes.
 const deck=polCourts.map((_,i)=>i).filter(i=>polCourts[i][1]!==s.race),rng={rng:(s.seed^0x536f6c31)>>>0};
 for(let i=deck.length-1;i>0;i--){let j=Math.floor(rnd(rng)*(i+1));[deck[i],deck[j]]=[deck[j],deck[i]]}
 return deck.slice(0,7)
}
function baseGov13(s){return s.custom?traits13(s).government:({Driftborn:'Democracy',Valei:'Feudal',Orvete:'Feudal',Senovar:'Unification'})[s.race]||'Dictatorship'}
function omni13(s){return s.custom?traits13(s).omniscient:s.race==='Valei'}
function creative13(s){return s.custom?traits13(s).creative:s.race==='Aeclan'}
function uncreative13(s){return s.custom?traits13(s).uncreative:s.race==='Senovar'}
function fold13(s){return s.custom?traits13(s).speed:s.race==='Lutrine'?2:0}
function canTravel13(s){return !!fold13(s)||s.tech.includes('drive')}
function cradle13(race,t=null){
 const large=t?t.large:['Senovar','Aeclan','Orvete'].includes(race);
 const climate=t?(t.aquatic?'Ocean':'Terran'):race==='Lutrine'?'Ocean':'Terran';
 const mineral=t?(t.rich?'Rich':t.poor?'Poor':'Abundant'):race==='Cairren'?'Rich':'Abundant';
 const gravity=t?t.gravity:['Aeclan','Marnic'].includes(race)?'Low':race==='Talve'?'Heavy':'Normal';
 return [climate,large?'Large':'Medium',mineral,gravity,large?16:12,(t?t.artifacts:race==='Ivolan')?'Artifacts':'']
}
