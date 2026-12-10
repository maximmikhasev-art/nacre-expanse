// Exotic knowledge never enters the research queue, the ordinary exchange
// pool or a rival's list of applications. Its provenance travels with the save.
// Earlier editions kept an individually fitted component out of the hull plan.
// New campaigns store recovered applications in the same plan as ordinary gear.
const recoveredArchive20=['ray','reflection','spatial','xentronium'];
const recoveredSalvage20=['damper','quantum','particle','blackhole'];
const recoveredGear20={
 ray:{slot:'module',space:12,cost:32,power:8},
 particle:{slot:'module',space:8,cost:24,power:5},
 reflection:{slot:'special',space:.18,cost:14},
 damper:{slot:'special',space:.25,cost:18},
 quantum:{slot:'special',space:.13,cost:11},
 spatial:{slot:'special',space:.18,cost:14},
 xentronium:{slot:'special',space:.20,cost:16},
 blackhole:{slot:'special',space:.22,cost:17}
};
function recoveredName20(key){return relicTable18[key]?.[0]||''}
function recoveredEffects20(d){return [...new Set(dockUsedKeys(d).filter(k=>Object.hasOwn(recoveredGear20,k)))]}
function recoveredRule20(key){
 const detail={
  ray:'A compact long-range array. Its first penetrating hit each round drains one crew point.',
  particle:'A shorter-ranged array with a pulse split across two shield facings.',
  reflection:'Returns up to three points to the source after a shield hit. Requires an active shield.',
  damper:'Absorbs half the damage from an incoming pulse with a minimum of one point of damage. Takes the place of conventional shields.',
  quantum:'On loss of this ship, each adjacent ship loses up to four armour points.',
  spatial:'The first hit per round drains one point from each shield facing of other enemy ships within two cells.',
  xentronium:'Adds one quarter of the base hull structure and three points of plate armour.',
  blackhole:'Cuts the closest advancing opponent’s movement allowance in half on the opening round.'
 };
 return detail[key]||'';
}
const relicTable18={
 ray:['Cinder Lance',65,8,'Adds a separate group worth 6 points. The first penetrating hit each round also removes one crew point.'],
 damper:['Fold Matrix',55,7,'Replaces ordinary shields. Incoming pulses lose three quarters of their strength, rounded up to at least one point.'],
 reflection:['Return Screen',45,4,'A shield hit returns up to 3 points to the source’s facing shield and armour.'],
 quantum:['Breakaway Core',30,3,'When this ship is lost, ships on adjacent cells lose up to 6 points of armour. This includes friendly ships.'],
 particle:['Halo Emitter',45,6,'Adds a separate Prismatic group worth 5 points and reaches one cell farther than a standard group.'],
 spatial:['Sink Array',50,5,'The first hit each round also drains one point from each shield facing of nearby opposing vessels within two cells.'],
 xentronium:['Woven Ceramic',60,7,'Doubles plate strength and adds one quarter of the hull’s base structure to the ship.'],
 blackhole:['Inertia Anchor',60,6,'Delays the nearest moving opponent at first contact. Its speed and movement allowance are zero in the opening round.']
};
function initRelic18(s){
 s.relic18={orion:null,known:[],recoveries:[],avenger:null,last:null}
}
function relicName18(key){return relicTable18[key]?.[0]||'Unknown pattern'}
function relicSequence18(s,salt){
 const keys=Object.keys(relicTable18);
 return keys.map((k,i)=>[k,surveyHash15(s.seed,salt+i*1453)]).sort((a,b)=>a[1]-b[1]).map(x=>x[0])
}
function relicReward18(s){
 if(s.generation20)return recoveredArchive20.slice();
 return ['ray',...relicSequence18(s,176221).filter(k=>k!=='ray').slice(0,3)]
}
function relicOrion18(s,way){
 const r=s.relic18;
 if(!s.horizon18||!s.orionOpen||!r||r.orion||!['fleet','reply'].includes(way))return false;
 r.orion={turn:s.turn,way};
 if(way==='fleet'){
  const entitled=relicReward18(s);
  for(const k of entitled)if(!r.known.includes(k))r.known.push(k);
  logEvent(s,'Survey team accounted for','“We’ve kept the flooded workshops isolated long enough to make a copy.” Four patterns survive in the memory of Surveyor Helix. '+entitled.map(relicName18).join(', ')+'. '+(s.generation20?'The complete archive is available in the Design Dock.':'Review Ancient technology to fit them or give Captain Sen an officer’s berth.'),5,'legend')
 }else logEvent(s,'The Quarantine Array accepts the calendar','The Quarantine Array passes on the old charts and stays at its post. The military archive remains sealed. Your scientists can still study recovered Scatter ships.',5,'legend');
 return true
}
function relicManifest18(s,p){
 const options=relicSequence18(s,412661+p.turn*331+p.serial*113+p.sys*11);
 return (s.generation20?options.filter(k=>recoveredSalvage20.includes(k)):options).slice(0,3)
}
function relicStudy18(s,f){
 if(!s.horizon18||!s.relic18||!f?.prize17||f.prize17.kind!=='raid'||f.prize17.refit)return null;
 const ids=[f.id],q=scrapQuote15(s,ids),yards=f.to===null?s.colonies.filter(c=>s.worlds[c.id].sys===f.sys):[];
 const lab=yards.some(c=>c.built.includes('lab')),university=yards.some(c=>c.built.includes('university')||c.built.includes('autolab'));
 const context=s.colonies.some(c=>s.worlds[c.id].special==='Artifacts'&&!ecBlocked14(s,s.worlds[c.id].sys));
 const chance=55+15*Number(lab)+15*Number(university)+15*Number(context);
 const options=relicManifest18(s,f.prize17).filter(k=>!s.relic18.known.includes(k));
 return {lab,university,context,quote:q?.credit||0,options,chance,reason:!squadFree15(s)?'Resolve the current decision first.':!yards.length?'Return to a friendly colony.':!q?'Cancel the current ship orders first.':ecBlocked14(s,f.sys)?'The research yard is under blockade.':!options.length?'All three patterns are already known.':''}
}
function relicRoll18(s,x){return surveyHash15(s.seed,415049+x.captured*104729+x.ship*137+x.serial*61)%100}
function relicAvenger18(s){return s.relic18?.avenger?polBerth(s,s.relic18.avenger.id):null}
function relicSeat18(s){return Number(!!relicAvenger18(s))}
function relicCommission18(s){
 if(!s.horizon18||s.relic18?.orion?.way!=='fleet'||s.relic18.avenger)return 'No commission available.';
 if(!squadFree15(s))return 'Resolve the current decision first.';
 if(s.officers.filter(o=>o.hired).length>=4)return 'Free a ship officer’s berth in Leaders.';
 if(!orbit11(s,5).ships.length&&!fleetOwnPort(s,5))return 'Return a vessel to Nacre to receive the commission.';
 return ''
}
function relicAvengerDesign18(s){
 const yard={race:'Nacre',tech:[...SCI_BASIC.keys,'drive','fuel','armor1','armor3','armor4','shield3','shield5','computer2','array1','repair','reinforced','augmented','scoutlab','computer4'].filter(k=>Object.hasOwn(TECHS,k)),seed:s.seed};
 const d=dockAuto(yard,4,3);d.name='Surveyor Helix';d.livery=4;
 return dockSnapshot(yard,d)
}
function relicFitQuote18(s,f,key){
 if(s.generation20||!s.horizon18||!f?.design||!s.relic18?.known.includes(key)||!Object.hasOwn(relicTable18,key))return null;
 const yard=f.to===null&&(fleetOwnPort(s,f.sys)||s.orionOpen&&f.sys===5);
 const price=relicTable18[key][1],avenger=s.relic18.avenger?.id===f.id;
 const reason=!squadFree15(s)?'Resolve the current decision first.':!yard?'Dock at your colony or cleared Nacre.':ecBlocked14(s,f.sys)?'Port blockaded.':f.relicFit18===key?'Already installed.':avenger&&['ray','xentronium'].includes(key)?'Built into Surveyor Helix.':s.bc<price?'Need '+price+' BC.':'';
 return {price,reason}
}
function relicOrder18(s,op,id=null,key=null){
 if(!s.horizon18||!s.relic18||!squadFree15(s))return false;
 const r=s.relic18;
 if(op==='commission'){
  if(id!==null||key!==null||relicCommission18(s))return false;
  const f=addShip(s,'scout',5);f.name='Surveyor Helix';f.design=relicAvengerDesign18(s);
  r.avenger={id:f.id,turn:s.turn};
  logEvent(s,'A surveyor joins the fleet','Captain Sen has joined aboard Surveyor Helix. The ancient hull carries two integrated patterns. Its captain occupies one officer berth for the life of the ship.',5,'leader');return true
 }
 const f=s.ships.find(f=>f.id===id);
 if(!f?.design||typeof key!=='string')return false;
 if(op==='fit'){
  const q=relicFitQuote18(s,f,key);if(!q||q.reason)return false;
  s.bc-=q.price;f.relicFit18=key;
  logEvent(s,f.name+' · '+relicName18(key),'The yard installed the recovered design for '+q.price+' BC. It stays aboard during an ordinary refit.',f.sys,'news');return true
 }
 if(op==='study'){
  const q=relicStudy18(s,f);if(!q||q.reason||!q.options.includes(key))return false;
  const p=f.prize17,x={turn:s.turn,ship:id,captured:p.turn,serial:p.serial,sys:p.sys,port:f.sys,key,chance:q.chance};
  if(!fleetRetire(s,id))return false;
  s.bc+=q.quote;r.last=x;
  const pass=relicRoll18(s,x)<q.chance;
  if(pass){r.known.push(key);r.recoveries.push({...x})}
  logEvent(s,pass?'Scatter archive · '+relicName18(key):'An incomplete pattern',f.name+' was dismantled at '+s.stars[f.sys].name+' for '+q.quote+' BC. '+(pass?(s.generation20?'Production plans can now specify this equipment.':'The design can be installed on commissioned ships.'):'The remaining fragments could not be read.'),f.sys,'legend');return true
 }
 return false
}
function relicRating18(s,f){
 return (s.relic18?.avenger?.id===f.id?15:0)+(relicTable18[f.relicFit18]?.[2]||0)
}
function relicField18(s,b,k,w){
 if(!s.horizon18||!s.relic18||['manoeuvres','drill','academy'].includes(k))return;
 const heroes=b.units.filter(u=>!u.enemy);
 if(s.generation20)b.generation20=true;
 for(const u of heroes){
  const f=s.ships.find(f=>f.id===u.id);if(!f)continue;
  const veteran=s.relic18.avenger?.id===f.id;
  const fitted=s.generation20?recoveredEffects20(f.design):f.relicFit18?[f.relicFit18]:[];
  const installed=[...new Set([...(veteran?(s.generation20?['xentronium','reflection']:['ray','xentronium']):[]),...fitted])];
  if(!installed.length)continue;
  u.exotic18=installed;
  if(veteran){u.rank17='Captain Sen · '+u.rank17;u.crew+=3}
  for(const key of installed)switch(key){
   case 'ray':
   case 'particle':{
    const ray=key==='ray',points=ray?6:5;
    if(s.generation20){
     for(const [i,g] of f.design.groups.entries())if(g.key===key){
      const bank=u.banks[i];
      bank.mode17=ray?'Standard':'Prismatic';bank.reach17=ray?5:3;bank.exotic18=key;
     }
     break;
    }
    u.banks.push({name:relicName18(key),qty:1,points,mode17:ray?'Standard':'Prismatic',reach17:ray?4:5,available17:1,exotic18:key});u.power+=points;break
   }
   case 'xentronium':{
    const extra=Math.ceil(u.max/4);u.max+=extra;u.hp+=extra;if(s.generation20){u.plate+=3;u.plateMax+=3}else{u.plate*=2;u.plateMax*=2}break
   }
   case 'damper':u.arcs.fill(0);u.maxShield=0;if(b.strategic){const plate=s.generation20?4:8;u.plate+=plate;u.plateMax+=plate}break;
   case 'blackhole':{
    const v=b.units.filter(x=>x.enemy&&x.pace&&!x.well18).sort((v,w)=>separation17(u.pos,v.pos)-separation17(u.pos,w.pos))[0];
    if(v){
     v.well18=v.pace;
     v.pace=s.generation20?Math.floor(v.pace/2):0;
     v.left17=v.pace;
     noteBattle16(b,v.name+' loses movement during round one.');
    }break
   }
  }
  if(b.strategic)u.power+=Math.ceil(relicRating18(s,f)/2)
 }
}
function relicAfter18(b,u,v,shield,plate,hull){
 const active=u.exotic18||[],other=v.exotic18||[];
 if(shield&&other.includes('reflection')){
  const i=arc16(u,v),d=Math.min(shield,3),cost=Math.min(d,u.arcs[i]);u.arcs[i]-=cost;
  u.plate=Math.max(0,u.plate-d+cost);noteBattle16(b,v.name+' reflects '+d+' points toward '+u.name+'.')
 }
 if(active.includes('ray')&&v.hp&&hull&&v.crew>0&&!v.station&&u.ray18!==b.round){
  u.ray18=b.round;v.crew--;noteBattle16(b,v.name+' loses one crew point.')
 }
 if(active.includes('spatial')&&u.spatial18!==b.round){
  u.spatial18=b.round;
  for(const q of b.units)if(q.hp&&q.enemy===v.enemy&&q!==v&&separation17(q.pos,v.pos)<=2)q.arcs=q.arcs.map(x=>Math.max(0,x-1));
  noteBattle16(b,'A compression wave crosses '+cell17(v.pos,true)+'.')
 }
 if(!v.hp&&other.includes('quantum')){
  for(const q of b.units)if(q.hp&&separation17(q.pos,v.pos)<=1)q.plate=Math.max(0,q.plate-(b.generation20?4:6));
  noteBattle16(b,'The collapse of '+v.name+' shakes adjacent ships.')
 }
}
function relicEndRound18(b){
 for(const u of b.units)if(u.well18){if(!u.disabled&&u.hp)u.pace=u.left17=u.well18;delete u.well18}
}
function advanceRelic18(s){
 const r=s.relic18;if(!r)return;
 if(r.orion?.way==='fleet'&&!r.avenger&&r.orion.turn+4===s.turn)logEvent(s,'Still on station','Captain Sen waits at Nacre. Keep one ship officer berth free if you want Surveyor Helix to join your fleet.',5,'leader')
}
function relicTurn18(s){
 if(!s.horizon18||!squadFree15(s))return false;
 if(relicOrder18(s,'commission'))return true;
 for(const f of s.ships){
  const q=relicStudy18(s,f);if(q&&!q.reason&&relicOrder18(s,'study',f.id,q.options[0]))return true
 }
 if(s.generation20){
  for(const f of s.ships.filter(f=>f.to===null&&f.design&&f.design.hull>=1&&!f.prize17&&s.relic18.avenger?.id!==f.id&&!recoveredEffects20(f.design).length)){
   const c=s.colonies.find(c=>s.worlds[c.id].sys===f.sys&&!c.dockJob);
   if(!c)continue;
   const d=dockDraft(f.design);
   const installed=s.relic18.known.find(k=>{
    const g=recoveredGear20[k];
    return g.slot==='special'&&d.specials.length<8&&g!==recoveredGear20.damper&&dockStats(s,d).free>=dockGear(s,d,k).space;
   });
   if(installed){d.specials.push(installed);if(dockRefit(s,c.id,f.id,d))return true}
  }
  return false
 }
 if(s.bc<130)return false;
 for(const f of s.ships.filter(f=>f.design&&!f.relicFit18&&f.design.hull>=1).sort((a,b)=>dockRating(b)-dockRating(a)))
  for(const k of ['ray','xentronium','particle','damper','reflection','blackhole','spatial'])if(relicOrder18(s,'fit',f.id,k))return true;
 return false
}
function validRelic18(s){
 const r=s.relic18,own=(obj,n)=>!!obj&&typeof obj==='object'&&!Array.isArray(obj)&&Object.keys(obj).length===n;
 const pos=(n,limit)=>Number.isSafeInteger(n)&&n>0&&n<=limit,star=i=>Number.isSafeInteger(i)&&s.stars[i]?.known;
 if(!own(r,5)||!Array.isArray(r.known)||r.known.length>8||!Array.isArray(r.recoveries)||r.recoveries.length>8||!!r.orion!==!!s.orionOpen)return false;
 const expected=new Set(),used=new Set();
 if(r.orion!==null){
  if(!own(r.orion,2)||!pos(r.orion.turn,s.turn)||!['fleet','reply'].includes(r.orion.way)||!s.stars[5].known)return false;
  if(r.orion.way==='fleet')for(const k of relicReward18(s))expected.add(k)
 }
 function record(x){
  return own(x,8)&&pos(x.turn,s.turn)&&pos(x.captured,x.turn)&&pos(x.ship,s.shipNext-1)&&!polBerth(s,x.ship)&&pos(x.serial,24)&&star(x.sys)&&star(x.port)&&[55,70,85,100].includes(x.chance)&&relicManifest18(s,{turn:x.captured,sys:x.sys,serial:x.serial}).includes(x.key)
 }
 if(r.last!==null&&(!record(r.last)||!s.cycle15?.repelled))return false;
 if(r.recoveries.length>0&&!r.last)return false;
 let when=0;
 for(const x of r.recoveries){
  if(!record(x)||x.turn<when||x.turn>r.last.turn||used.has(x.ship)||relicRoll18(s,x)>=x.chance||(expected.has(x.key)&&x.turn>(r.orion?.turn??0)))return false;
  if(r.recoveries.some(y=>y!==x&&y.key===x.key))return false;
  expected.add(x.key);used.add(x.ship);when=x.turn
 }
 if(r.last&&(relicRoll18(s,r.last)<r.last.chance?!r.recoveries.some(x=>Object.keys(x).every(k=>r.last[k]===x[k])):used.has(r.last.ship)))return false;
 if(expected.size!==r.known.length||new Set(r.known).size!==r.known.length||!r.known.every(k=>expected.has(k)))return false;
 if(r.avenger!==null){
  const x=r.avenger;
  if(!own(x,2)||r.orion?.way!=='fleet'||!pos(x.id,s.shipNext-1)||!pos(x.turn,s.turn)||x.turn<r.orion.turn||used.has(x.id)||r.last?.ship===x.id)return false;
  const ship=relicAvenger18(s);
  if(ship&&(ship.type!=='scout'||ship.name!=='Surveyor Helix'||ship.built!==x.turn||ship.design?.hull!==3||ship.prize17||s.officers.some(o=>o.ship===x.id)||s.officers.filter(o=>o.hired).length>=4||['ray','xentronium'].includes(ship.relicFit18)))return false
 }
 return [...s.ships,...s.colonies.map(c=>c.dockJob?.ship).filter(Boolean)].every(f=>f.relicFit18===undefined||!s.generation20&&f.design&&expected.has(f.relicFit18))
}
function relicOpening18(){
 const s=newGame(203,'Driftborn','Advanced','Small','Average',3,'Average',true,null,false,{events:false,antarans:true,realm:true,epoch:true,horizon:true});
 const ok=v=>{if(!v)throw Error('Nacre expedition on turn '+s.turn)};
 while(moveJob(s,0,2,1)){}
 for(const id of [1,2,3,4,5])ok(sendShip(s,id,5));
 while(s.turn<=85&&orbit11(s,5).score<45){
  const c=s.colonies[0];
  if(!c.dockJob&&s.ships.filter(f=>f.design).reduce((a,f)=>a+dockRating(f),0)<45){ok(setQueue(s,0,['housing']));ok(dockQueue(s,0,4))}
  for(const f of s.ships)if(f.id>5&&f.sys===0&&f.to===null)ok(sendShip(s,f.id,5));
  ok(nextTurn(s))
 }
 ok(orbit11(s,5).score>=45&&validGame(s));return s
}
function relicPrizeOpening18(){
 const s=newGame(138,'Driftborn','Advanced','Small','Average',1,'Average',true,null,false,{events:false,antarans:true,realm:true,epoch:true,horizon:true});
 const ok=v=>{if(!v)throw Error('Recovered vessel on turn '+s.turn)};
 while(s.turn<40&&!raidReady15(s))ok(nextTurn(s));
 ok(raidReady15(s));ok(enter12(s,'raid',s.cycle15.raid.wid));ok(auto12(s));ok(close12(s));
 ok(s.ships.some(f=>relicStudy18(s,f)?.options.length)&&validGame(s));return s
}
function expedition20(reinforcements=2,tactical=true){
 const settings={events:false,antarans:true,realm:true,epoch:true,horizon:true,renewal:true,generation:true};
 const race=newGame().race;
 const s=newGame(203,race,'Advanced','Small','Average',3,'Average',tactical,null,false,settings);
 const home=s.colonies[0],front=s.colonies[1];
 const ok=value=>{if(!value)throw Error('Expedition order failed on turn '+s.turn)};
 // Build a reserve before adding a hull that exceeds the fleet budget.
 while(moveJob(s,home.id,2,1)){}
 ok(setQueue(s,home.id,['goods']));ok(setQueue(s,front.id,['goods']));
 ok(scrapSquad15(s,[1,2]));
 for(const f of s.ships)ok(sendShip(s,f.id,5));
 let orders=0;
 while(s.turn<=80){
  if(s.ships.filter(f=>f.design&&f.sys===5&&f.to===null).length===2+reinforcements){
   ok(validGame(s));
   return s
  }
  if(s.turn>=25&&orders<reinforcements&&!home.dockJob&&home.queue[0]==='goods'){
   ok(dockQueue(s,home.id,4));orders++;
  }
  if(home.dockJob&&s.bc>=Math.max(120,2*ecPrice(home,s))&&economy(s).income>=0)rush(s,home.id);
  for(const f of s.ships)if(f.id>5&&f.sys===0&&f.to===null)ok(sendShip(s,f.id,5));
  if(s.council.pending){
   if(!s.council.pending.decided)castVote(s,null);
   if(s.council.pending)resolveCouncil(s,false);
  }
  ok(nextTurn(s))
 }
 throw Error('The expedition never assembled');
}
