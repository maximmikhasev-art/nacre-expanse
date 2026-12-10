// Research applications, PDF sheets 67–104. The project cost, distribution of
// usable orbits and board scale are local choices. The original permits four
// positive racial picks. This version offers a subset that can be applied
// without rewriting the empire's founding charter or historical maps.
const adaptations18={
 farming:['Productive farmers',4,'One more food for each of your farmers on arable worlds.'],
 industry:['Industrial workers',3,'One more production point for each of your workers before pollution.'],
 science:['Research aptitude',3,'One more research point for each of your scientists before modifiers.'],
 growth:['Rapid growth',3,'Add 50 percentage points to natural population growth.'],
 trade:['Fantastic traders',4,'Improve the conversion of trade goods and surplus food to credits.'],
 vision:['Sensor Network',3,'Reveal every star on the scanner. A visit is still needed for exploration.']
};
function initCodex18(s){s.codex18={orbits:[],trait:null,notice:false}}
function advanceCodex18(s){
 if(!s.codex18.trait&&!s.codex18.notice&&s.tech.includes('mutation')){
  s.codex18.notice=true;
  logEvent(s,'A new generation','Choose a lasting adaptation in Research → Applications. Up to four picks are available. The decision can wait.',null,'science')
 }
}
function codexHas18(s,k){return !!s.horizon18&&s.codex18?.trait===k}
function codexCan18(s,k){
 if(!s.horizon18||!s.tech.includes('mutation')||typeof k!=='string'||!Object.hasOwn(adaptations18,k))return false;
 const t=s.custom?traits13(s):null;
 if(k==='vision')return !omni13(s);
 if(k==='trade')return !(t?t.trade:s.race==='Marnic');
 if(k==='farming')return !ecLithovore(s)&&(t?t.farming<2:true);
 if(k==='industry')return t?t.industry<2:s.race!=='Orris';
 if(k==='science')return t?t.science<2:s.race!=='Aeclan';
 return t?t.growth<100:s.race!=='Orvete'
}
function codexChoose18(s,k){
 if(s.over||s.battle||s.council.pending||s.codex18?.trait||!codexCan18(s,k))return false;
 s.codex18.trait=k;s.codex18.notice=true;
 if(k==='vision')for(const z of s.stars)z.scanned=true;
 logEvent(s,adaptations18[k][0],adaptations18[k][2],null,'science');return true
}
function codexOrbit18(s,sys){
 const z=s.stars[sys];if(!z||!s.horizon18||z.worlds.length>=5||s.codex18.orbits.some(x=>x.sys===sys))return null;
 const gas=surveyHash15(s.seed,sys+4201)%2===1;
 return {label:gas?'Gas giant':'Asteroid belt',size:gas?'Huge':'Large',capacity:gas?7:6}
}
function codexCanBuild18(s,c){
 if(!s.horizon18||!s.tech.includes('planet'))return false;
 const sys=s.worlds[c.id].sys;
 return !!codexOrbit18(s,sys)&&!s.colonies.some(d=>d.id!==c.id&&s.worlds[d.id].sys===sys&&d.queue.includes('planet'))
}
function codexAppend18(chart,sys){
 const z=chart.stars[sys],gas=surveyHash15(chart.seed,sys+4201)%2===1;
 const w={id:chart.worlds.length,sys,name:z.name+' '+orbits10[z.worlds.length],climate:'Barren',size:gas?'Huge':'Large',mineral:'Abundant',gravity:'Normal',farm:0,ore:3,max:gas?7:6,owner:null,special:''};
 chart.worlds.push(w);z.worlds.push(w.id);return w
}
function codexBuild18(s,c){
 const sys=s.worlds[c.id].sys,site=codexOrbit18(s,sys);
 if(!site||!codexCanBuild18(s,c))throw Error('Unavailable artificial orbit');
 const w=codexAppend18(s,sys);
 s.codex18.orbits.push({sys,wid:w.id,turn:s.turn,origin:c.id});
 return site.label+' reformed as '+w.name+', a '+w.size+' Barren world. Build a colony base or send a colony ship to settle it.'
}
// Compare new worlds against a copy of the seed chart, in completion order.
// Never append to the validator's cached baseline. Later terraforming is
// validated in exactly the same way as on a naturally occurring world.
function codexChart18(s,ref){
 const t=s.codex18,orbits=t?.orbits;
 if(!Array.isArray(orbits)||orbits.length>ref.stars.length)throw Error('Invalid artificial orbit list');
 if(!orbits.length)return ref;
 if(!s.tech.includes('planet'))throw Error('Construction technology missing');
 const chart={...ref,stars:ref.stars.map(z=>({...z,worlds:z.worlds.slice()})),worlds:ref.worlds.slice()},seen=new Set();
 let turn=1;
 for(const row of orbits){
  if(!row||Object.keys(row).length!==4||!Number.isInteger(row.sys)||!Number.isInteger(row.origin)||!Number.isSafeInteger(row.turn)||row.turn<2||row.turn<turn||row.turn>s.turn||seen.has(row.sys)||chart.worlds[row.origin]?.sys!==row.sys||!s.stars[row.sys]?.known||chart.stars[row.sys].worlds.length>=5||row.wid!==chart.worlds.length)throw Error('Inconsistent artificial planet');
  seen.add(row.sys);turn=row.turn;codexAppend18(chart,row.sys)
 }
 return chart
}
function validCodex18(s){
 const t=s.codex18;
 return !!t&&Object.keys(t).length===3&&Array.isArray(t.orbits)&&typeof t.notice==='boolean'&&(!t.notice||s.tech.includes('mutation'))&&
 (t.trait===null||t.notice&&codexCan18(s,t.trait)&&(t.trait!=='vision'||s.stars.every(z=>z.scanned)))
}
function codexOriginal18(s,z){
 return s.horizon18&&s.codex18?.orbits?.some(o=>o.sys===z.id)?z.worlds.slice(0,-1):z.worlds
}
// A group keeps its hull-specific cost, profile and miniaturisation. Each
// research key also receives one named resonance with an explicit condition.
// One group checks it once when used. No roll or hidden random state.
const codexTriggers18=[
 ['First light','on the opening round',(b,u)=>b.round===1],
 ['Long watch','from round three',(b,u)=>b.round>=3],
 ['Odd tide','on odd rounds',(b,u)=>b.round%2===1],
 ['Even tide','on even rounds',(b,u)=>b.round%2===0],
 ['Momentum','after moving or turning',(b,u)=>u.moved],
 ['Anchor','before moving or turning',(b,u)=>!u.moved],
 ['Formation','with a surviving companion',(b,u)=>b.units.some(q=>q!==u&&q.hp&&q.enemy===u.enemy)],
 ['Solitude','when alone on your side',(b,u)=>!b.units.some(q=>q!==u&&q.hp&&q.enemy===u.enemy)],
 ['Close orbit','within two cells',(b,u,v)=>separation17(u.pos,v.pos)<=2]
];
const codexResponses18=[
 ['Lumen','add one point to this group'],
 ['Veil','recover one missing shield point'],
 ['Forge','restore one missing armour point'],
 ['Reserve','store a point against the next impact, up to two'],
 ['Drift','reduce the other ship’s next movement allowance by one, once per round'],
 ['Twilight','pause shield recovery on the other ship for this round']
];
const codexMatrix18=[
 'prism beacon horizon falcon oriel swarm',
 'swift alba zenith halo harrier eclipse',
 'starlight sunburst corona aurora flare abacus',
 'phasewheel nova lunar cinder iris quartz',
 'crystal lotus array1 polaris lyra sirius',
 'orionEye pulsar atlas anchor medusa stellar',
 'phoenix mantle cobalt comet quasar temporal',
 'vortex ember mirage tensor haloG gossamer',
 'shadow spectrum tempest singularity equinox arc'
];
const codexPairs18=Object.fromEntries(codexMatrix18.flatMap((row,when)=>row.split(' ').map((k,what)=>[k,{when,what}])));
function codexSignature18(k){
 const row=codexPairs18[k];if(!row)return '';
 const start=codexTriggers18[row.when],end=codexResponses18[row.what];
 return start[0]+' · '+end[0]+' — '+start[1]+', '+end[1]+'.'
}
function codexResonate18(b,u,v,g){
 const row=codexPairs18[g.key18];if(!row||!codexTriggers18[row.when][2](b,u,v))return 0;
 if(row.what===1)recharge17(u,1);
 if(row.what===2)u.plate=Math.min(u.plateMax,u.plate+1);
 if(row.what===3)u.reserve18=Math.min(2,u.reserve18+1);
 if(row.what===4)v.slow18=1;
 if(row.what===5)v.crack17=1;
 return Number(row.what===0)
}
function codexField18(s,b,k){
 b.codex18=true;
 for(const u of b.units){
  const d=k==='manoeuvres'||u.enemy?u.design17:s.ships.find(f=>f.id===u.id)?.design;
  const has=key=>u.gear17.includes(key);
  u.guardian18=k==='orion'&&!!u.enemy;
  u.reserve18=0;u.slow18=0;u.evade18=0;u.costless18=has('nullifier')?2:Number(has('stabilizer'));
  u.ward18=Number(has('stasis'));u.shift18=Number(has('phase'));
  if(has('reinforced')){u.hp+=3;u.max+=3}
  if(has('heavy')){u.plate+=3;u.plateMax+=3}
  if(has('security'))u.crew+=2;
  if(has('multiphase')&&u.maxShield){
   const n=Math.ceil(u.maxShield/2);
   u.maxShield+=n;u.arcs=u.arcs.map(x=>x+n)
  }
  if(has('stealth'))u.reserve18=2;
  if(has('cloak'))u.evade18=1;
  if(has('warp'))for(const v of b.units)if(v.enemy!==u.enemy)v.warp18=true;
  u.banks.forEach((g,i)=>{const key=d?.groups?.[i]?.key;if(codexPairs18[key])g.key18=key})
 }
 for(const u of b.units)if(u.warp18)u.left17=Math.max(0,u.left17-1)
}
function codexPoints18(b,u,v,g){
 const gear=u.gear17;
 return g.points+codexResonate18(b,u,v,g)+Number(gear.includes('accuracy')&&v.guard)+
  Number(gear.includes('analyzer')&&!v.plate)+Number(gear.includes('guidance')&&g.mode17==='Echo')*2
}
function codexGuard18(b,v,n){
 const has=k=>v.gear17.includes(k);
 if(v.shift18){v.shift18=0;return 0}
 if(v.evade18){v.evade18=0;n=Math.max(0,n-2)}
 if(has('displacement')&&b.round%2===0)n=Math.max(0,n-1);
 const use=Math.min(n,v.reserve18);n-=use;v.reserve18-=use;
 if(has('absorber')&&n>0)recharge17(v,1);
 return n
}
function codexCycle18(u){
 u.left17=Math.max(0,u.left17-u.slow18);u.slow18=0;
 u.costless18=u.gear17.includes('nullifier')?2:Number(u.gear17.includes('stabilizer'));
 if(u.gear17.includes('cloak')&&!u.banks.some(g=>g.spent))u.evade18=1
}
const codexGear18={
 reinforced:'The hull carries three additional structure points.',
 heavy:'Adds three points to the armour layer. Powered armour also improves Marine rating by 10 and endurance by one.',
 pods:'Adds half the hull’s base capacity. The bonus stacks additively with Compact Conduits.',
 troopPods:'Embark two additional crew teams for boarding.',
 survivalPods:'Reduce lasting wear by up to two points on a surviving ship after an encounter.',
 damageControl:'Use Damage control to restore up to three structure points. It becomes ready again three rounds later.',
 repair:'Restores one structure point after each round. A ship above half structure can regain propulsion.',
 augmented:'Adds one movement point per round to the fitted ship. Interstellar speed follows the empire drive.',
 capacitor:'At round end restore two extra shield points unless the relay is disrupted.',
 transporter:'Allows remote boarding when the facing shield is empty. Stations and the Quarantine Array are excluded.',
 focus:'Extends every installed array group by one cell.',
 absorber:'Recover a missing shield point when an incoming group reaches the shield layer.',
 hyperX:'Flare groups become ready next round, skipping their usual dormant round.',
 tanks:'Fitted scout designs can range 50% farther from a port. Colony and outpost ships have this reach as standard.',
 guidance:'Echo groups deliver two additional points at the round boundary.',
 scoutlab:'Produces 1, 2, 4, 8, 16 or 32 RP per turn according to hull size. Multiple laboratories contribute independently.',
 security:'Adds two crew teams on the ship and five points to the colony defender rating.',
 accuracy:'A group gains one point against a guarding ship.',
 analyzer:'A group gains one point when the other ship has no remaining armour.',
 multiphase:'Adds half the shield class, rounded up, to the capacity of every working shield face.',
 stabilizer:'The first turn of the ship each round costs no movement. A working drive and remaining movement are required.',
 warp:'Opposing vessels start the first round with one fewer movement point. Multiple fields do not stack.',
 stealth:'Starts with two reserve points to absorb early impacts before shields.',
 lightning:'Reduces each incoming delayed Echo by two points, to a minimum of zero.',
 cloak:'Absorbs two points of the first impact. A round without using any group restores this protection.',
 stasis:'Once per encounter a ship that would be lost instead retains one structure point.',
 hard:'A shielded ship keeps its standard shield faces inside nebulae.',
 displacement:'Absorbs one point of each impact on even rounds.',
 teleporter:'Use Fold space once per encounter to move to any open cell, spending all remaining movement.',
 nullifier:'The first two turns of the ship each round cost no movement. Replaces the stabilizer allowance.',
 phase:'The first incoming impact passes through the ship without damage.'
};
const codexText18={
 seeds:'Colonies below four million population gain two food per turn, including on barren worlds. Mature colonies outgrow this reserve.',
 symbiosis:'Mixed-species colonies gain three research points. Each android returns one unit of industry, up to three per colony.',
 mutation:'Choose one lasting positive adaptation costing up to four picks. Your government and founding traits are preserved.',
 planet:'Build an artificial planet in a system with a gas giant or asteroid belt. A new Barren world takes 750 PP. A second project or a colony ship is needed to settle it.',
 fungi:'One extra food per farmer on arable worlds. Farming becomes possible on otherwise unproductive worlds.',
 psionics:'Adds 10 to intelligence. Dictatorships, Imperiums, Feudal governments and Confederations also gain 10% morale.',
 telepathy:'Adds 5 to intelligence. Combines with the Neural Scanner, Cyber Security Link and Psionics.',
 neural:'Adds 10 to intelligence from the time of discovery. Stacks with the Cyber Security Link.',
 cybersec:'Adds a further 10 to intelligence independently of the Neural Scanner.',
 scanner:'Detects nearby rival traffic within three parsecs of colonies, outposts and your ships.',
 navigator:'Detects rival traffic within four parsecs. Scout arrivals scan neighbouring stars within three parsecs.',
 neutron:'Extends both traffic detection and adjacent scout scans to five parsecs.',
 sensors:'Extends traffic detection and adjacent scout scans to eight parsecs and helps track journeys to surveyed systems.',
 virtual:'Adds 20% morale across the empire. Unification governments disregard morale.',
 currency:'Adds one BC per two million residents at each colony, rounding down.',
 mega:'Adds one quarter of base hull space on new designs and refits. Combine with Battle Pods for a total of 75% extra space.'
};
function codexProject18(k){return ({engineering:'base',colony:'ship',fission:'freight'})[k]||k}
function codexEffect18(s,k){
 if(!Object.hasOwn(TECHS,k))return '';
 const t=TECHS[k],p=PROJECTS[codexProject18(k)];
 if(t.slot==='module'){
  const mode=fieldKind17(k,0);
  return mode+' · '+fieldRules17[mode][0]+' cells. '+fieldRules17[mode][1]+' '+codexSignature18(k)
 }
 if(t.slot==='armor')return 'Grade '+k.slice(5)+' armour. The strongest known grade is fitted at construction or refit and improves planetary forces. Lower grades do not stack.';
 if(t.slot==='computer')return 'Adds '+k.slice(8)+' agility per hull command point on commissioned designs. Earlier computers can reduce the cost.';
 if(t.slot==='shield')return 'Each of four shield faces holds '+k.slice(6)+' points before equipment bonuses. Nebulae suppress ordinary shields.';
 const extra=({marine:' Marine training becomes available.',barracks:' The armoured garrison can train vehicles.',robotic:' Combine with Armor Barracks for Battleoids.',barrier:' Prevents physical landings while the planetary barrier holds.'})[k]||'';
 return (codexGear18[k]||codexText18[k]||p?.desc||t.desc)+extra
}
function codexOpening18(){
 const s=newGame(27187,'Aeclan','Advanced','Small','Tutor',1,'Average',true,null,false,{realm:true,epoch:true,horizon:true,events:false,antarans:false});
 const plan=technologyPath16(s,'planet');if(!setTechnology16(s,plan))throw Error('Research programme unavailable');
 for(const c of s.colonies)if(!setQueue(s,c.id,['lab','goods']))setQueue(s,c.id,['goods']);
 while(!s.over&&s.turn<250&&!s.tech.includes('planet')){
  if(s.council.pending){if(!s.council.pending.decided)castVote(s,null);if(s.council.pending)resolveCouncil(s,false)}
  for(const c of s.colonies){
   while(moveJob(s,c.id,1,2)){}
   while(moveJob(s,c.id,0,2)){if(economy(s).short){moveJob(s,c.id,2,0);break}}
  }
  if(!nextTurn(s))break
 }
 const c=colonyAt(s,0);if(!c||s.over||!codexCanBuild18(s,c))throw Error('Artificial planet opening unavailable at turn '+s.turn);
 while(moveJob(s,c.id,2,1)){}
 return s
}
function codexOrder18(s,id){
 if(!Number.isSafeInteger(id)||s.over||s.battle||s.council.pending)return false;
 const c=colonyAt(s,id);
 if(!c||!codexCanBuild18(s,c)||c.queue.includes('planet'))return false;
 const q=c.queue.slice(),pos=PROJECTS[q.at(-1)].cost?q.length:q.length-1;
 q.splice(pos,0,'planet');
 return setQueue(s,id,q)
}
function codexGroup18(k){
 const t=TECHS[k];if(!t)return '';
 if(t.slot==='module')return 'Arrays';
 if(t.slot==='special')return 'Special systems';
 if(['armor','computer','shield','hull','space'].includes(t.slot))return 'Hull and systems';
 if(['drive','fuel'].includes(t.slot)||['gate','stargate','scanner','neutron','navigator','comm1','comm2','comm','sensors'].includes(k))return 'Travel and scanning';
 if(PROJECTS[codexProject18(k)])return 'Colony projects';
 return 'Empire benefits'
}
function codexProjection18(s,k,trait=null){
 if(!s.horizon18||!Object.hasOwn(TECHS,k))return null;
 if(!trait&&!['nano','micro','ecology','government','currency','virtual','fungi','seeds','symbiosis','microbiotics','antidote','psionics','intelligence'].includes(k))return null;
 const values=t=>{const e=economy(t);return {food:e.totalFood,pp:e.pp,rp:e.rp,income:e.income,growth:e.growth,capacity:t.colonies.reduce((n,c)=>n+ecRoom(t,c),0)}};
 const no={...s,tech:s.tech.filter(key=>key!==k)},yes={...s,tech:[...no.tech,k]};
 if(trait){
  if(!codexCan18(s,trait))return null;
  no.codex18={...s.codex18,trait:null};yes.codex18={...s.codex18,trait}
 }
 return {before:values(no),after:values(yes)}
}
