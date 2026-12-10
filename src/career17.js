// Persistent ship service, crew experience and foreign prizes.
// Manual PDF pp. 26, 43, 83, 118 and 136–137.
const CREW17=[
 {name:'Recruit',at:0,attack:0,defence:0,boarding:0},
 {name:'Regular',at:50,attack:15,defence:15,boarding:5},
 {name:'Veteran',at:150,attack:30,defence:30,boarding:10},
 {name:'Elite',at:500,attack:50,defence:50,boarding:15},
 {name:'Ultra-Elite',at:null,attack:75,defence:75,boarding:20}
];
function initCrew17(s,f){
 f.crew17={last:s.turn,service:0,academy:0,instructor:0,kills:0,captures:0,battles:0};
 return f
}
function initCareer17(s){for(const f of s.ships)if(f.design&&!f.crew17)initCrew17(s,f)}
function crewRank17(s,f){
 const c=f.crew17,warlord=s.custom?s.custom.picks.includes('warlord'):s.race==='Cairren';
 const xp=(f.academy?50:0)+c.service+c.academy+c.instructor+2*(c.kills+c.captures);
 const earned=Number(xp>=50)+Number(xp>=150)+Number(xp>=500),level=earned+Number(warlord);
 return {...CREW17[level],level,warlord,xp,next:CREW17[earned+1].at}
}
function crewAcademy17(s,f){
 return f.to===null&&s.colonies.some(c=>s.worlds[c.id].sys===f.sys&&c.built.includes('academy'))
}
function crewTeacher17(s){return typeof leaderGeneral17==='function'&&!!leaderGeneral17(s,'teaching')}
function promoteCrew17(s,f,old){
 const rank=crewRank17(s,f);
 if(rank.level>old.level)logEvent(s,f.name+' · '+rank.name,'Following '+rank.xp+' experience points, this crew advanced from '+old.name+' to '+rank.name+'. Review Fleet operations for its service record.',f.sys,'news')
}
function advanceCareer17(s){
 if(!s.epoch17)return;
 const teacher=crewTeacher17(s);
 for(const f of s.ships){
  const c=f.crew17;if(!c||c.last>=s.turn)continue;
  const old=crewRank17(s,f);c.last=s.turn;c.service++;
  if(crewAcademy17(s,f))c.academy++;
  if(teacher)c.instructor++;
  promoteCrew17(s,f,old)
 }
}
// An identified patrol slot has one equipment manifest at first engagement.
// Enemy design tiers are local abstractions. Bind the captured specimen to
// the original government, hull commission and knowledge at that date.
// A subsequent discovery cannot rewrite the equipment of an existing prize.
function careerManifest17(s,p){
 const r=s.rivals[p.rid],antaran=p.kind!=='rival';
 const tech=antaran?[...SCI_BASIC.keys,'drive','fuel','armor1','armor3','shield3','computer2','array1','repair','reinforced'].filter(k=>Object.hasOwn(TECHS,k)):r.tech.slice(0,p.count);
 const yard={race:antaran?'Scatter':r.race,tech,seed:s.seed};
 const hull=antaran?(p.kind==='orion'?3:2):Math.min(p.tier,tech.includes('doom')?5:tech.includes('titan')?4:3);
 const draft=dockAuto(yard,Math.min(4,hull+1),hull);
 draft.name=antaran?(p.kind==='orion'?'Quarantine Array':['Sentinel','Shade','Warden'][p.serial%3]):['Voyager','Envoy','Mariner','Wayfarer'][(p.serial-1)%4];
 draft.livery=antaran?3:(r.id+p.serial)%6;
 return dockSnapshot(yard,draft)
}
function careerDescriptor17(s,b,v,kind,wid){
 if(v.station||!v.enemy||!['rival','orion','rift','raid'].includes(kind))return null;
 const r=kind==='rival'?s.rivals[wid]:null,slot=r&&s.horizon18?shipsAt18(r,b.sys)[-v.id-1]:r?.patrol.units[-v.id-1];
 if(r&&!slot)return null;
 return {kind,rid:r?r.id:null,serial:slot?slot.id:-v.id,tier:slot?slot.tier:0,count:r?r.tech.length:0,turn:s.turn,sys:b.sys,refit:false}
}
function careerName17(s,p,d){
 return (p.kind==='rival'?s.rivals[p.rid].race:p.kind==='orion'?'Nacre':'Scatter')+' '+d.name+' '+p.serial
}
function prepareCareer17(s,b,kind,wid){
 if(!s.epoch17||!['rival','surface','raid','rift','orion'].includes(kind))return b;
 for(const u of b.units){
  if(u.enemy){
   const specimen=careerDescriptor17(s,b,u,kind,wid);if(!specimen)continue;
   const d=u.design17=careerManifest17(s,specimen);u.specimen17=specimen;
   if(d.groups.length&&u.banks.length){u.banks[0].name=sciName(s,d.groups[0].key);u.banks[0].qty=d.groups[0].qty}
   continue
  }
  const f=s.ships.find(x=>x.id===u.id);if(!f?.crew17)continue;
  const rank=crewRank17(s,f);u.rank17=rank.name;u.kills17=0;u.captures17=0;
  // Convert the reference bonuses to the abstract board scale, with the
  // total rounded once so splitting a group cannot manufacture extra points.
  const boost=Math.ceil(u.power*rank.attack/100);
  if(u.banks.length&&boost){
   const weights=u.banks.map(g=>g.points);let sum=0,used=0;
   u.banks.forEach((g,i)=>{sum+=weights[i];const total=Math.round(boost*sum/u.power);g.points+=total-used;used=total});
   u.power+=boost
  }
  u.plate+=Math.ceil(u.plateMax*rank.defence/100);u.plateMax=u.plate;
  u.crew+=Math.round(rank.boarding/5)
 }
 return b
}
function commitCareer17(s,b,kind,wid){
 if(!s.epoch17||!['rival','surface','raid','rift','orion'].includes(kind)||!b.done)return;
 const surviving=b.units.filter(x=>!x.enemy&&x.hp&&x.rank17);
 // In strategic play the simulation resolves the formation as a whole.
 // Assign each lost opposing ship to a single surviving crew in roster order.
 if(b.strategic&&surviving.length){
  const lost=b.units.filter(x=>x.enemy&&!x.station&&!x.hp);
  lost.forEach((q,i)=>surviving[i%surviving.length].kills17++)
 }
 for(const u of surviving){
  const f=s.ships.find(x=>x.id===u.id);if(!f?.crew17)continue;
  const old=crewRank17(s,f),c=f.crew17;c.battles++;c.kills+=u.kills17||0;c.captures+=u.captures17||0;promoteCrew17(s,f,old)
 }
 const prises=b.units.filter(x=>x.prize&&x.specimen17&&x.design17);if(!prises.length)return;
 if(b.done!=='Victory'){
  logEvent(s,'The prizes were lost','Without control of the field, the prize crews could not bring the captured vessels into service.',b.sys,'border');return
 }
 for(const v of prises){
  const f=addShip(s,'scout',b.sys);
  f.prize17={...v.specimen17};f.design=JSON.parse(JSON.stringify(v.design17));f.name=careerName17(s,f.prize17,f.design);
  f.wear16=Math.max(1,Math.min(6,Math.ceil(v.max/4)));
  logEvent(s,'Prize registered · '+f.name,'The original '+DOCK_HULLS[f.design.hull].name+' design is intact. Keep the ship or return to a colony to study its systems. Open Fleets → Service records.',b.sys,'border')
 }
}
function careerRefit17(f){if(f.prize17)f.prize17.refit=true}
function careerShape17(s,f){
 const p=f.prize17;
 if(!p&&s.horizon18&&s.relic18?.avenger?.id===f.id&&JSON.stringify(f.design)===JSON.stringify(relicAvengerDesign18(s)))return true;
 if(!p)return dockShape(s,f.design,true);
 if(s.horizon18&&p.kind==='orion')return false;
 if(!s.epoch17||!Number.isSafeInteger(p.turn)||p.turn!==f.built||p.turn>s.turn||p.turn<1||!Number.isSafeInteger(p.sys)||!s.stars[p.sys]?.known||typeof p.refit!=='boolean'||!Number.isSafeInteger(p.serial)||p.serial<1||!Number.isSafeInteger(p.tier)||!Number.isSafeInteger(p.count))return false;
 if(p.kind==='rival'){
  const r=s.rivals[p.rid];
  if(!Number.isSafeInteger(p.rid)||!r||p.tier<0||p.tier>5||p.tier>Math.floor(p.count/23)||p.count<SCI_BASIC.keys.length||p.count>r.tech.length||p.serial>r.patrol.serial||fleets18(r).some(q=>q.units.some(u=>u.id===p.serial)))return false
 }else if(!['orion','rift','raid'].includes(p.kind)||p.rid!==null||p.serial>24||p.tier!==0||p.count!==0||p.kind==='orion'&&p.sys!==5)return false;
 const original=careerManifest17(s,p);
 if(f.name!==careerName17(s,p,original)||f.design?.hull!==original.hull)return false;
 return p.refit?dockShape(s,f.design,true):JSON.stringify(original)===JSON.stringify(f.design)
}
function validCareer17(s){
 const seen=new Set(),ships=[...s.ships,...s.colonies.map(c=>c.dockJob?.ship).filter(Boolean)];
 return ships.every(f=>{
  if(!s.horizon18&&f.relicFit18!==undefined)return false;
  if(!s.epoch17||!f.design)return f.crew17===undefined&&f.prize17===undefined;
  const c=f.crew17;
  if(!c||typeof c!=='object'||Array.isArray(c)||Object.keys(c).length!==7||!['last','service','academy','instructor','kills','captures','battles'].every(k=>Number.isSafeInteger(c[k])&&c[k]>=0))return false;
  if(c.last>s.turn||c.last<f.built||c.service>c.last-f.built||c.academy>c.service||c.instructor>c.service||c.battles>400*(1+c.last-f.built)||c.kills+c.captures>24*c.battles)return false;
  if(f.prize17===undefined)return true;
  const p=f.prize17;
  if(!p||f.academy||Object.keys(p).length!==8)return false;
  if(p.kind==='rival'){
   const key=p.rid+'-'+p.serial;if(seen.has(key))return false;seen.add(key)
  }
  return true
 })
}
function careerStudy17(s,f){
 if(!s.epoch17||!f?.prize17||!f.design)return null;
 const p=f.prize17,d=f.design,source=dockUsedKeys(d);
 if(d.seal.armor)source.push(d.seal.armor);if(d.seal.mega)source.push('mega');
 const hull=DOCK_HULLS[d.hull].need;if(hull)source.push(hull);
 const options=p.refit?[]:[...new Set(source)].filter(k=>!s.tech.includes(k));
 const yards=f.to===null?s.colonies.filter(c=>s.worlds[c.id].sys===f.sys):[];
 const knows=k=>yards.some(c=>c.built.includes(k));
 const chance=yards.length&&options.length?70+15*Number(knows('lab'))+15*Number(knows('university')||knows('autolab')):0;
 return {port:!!yards.length,chance,options,credit:fleetScrapValue(s,f)}
}
function careerSalvage17(s,ids,key=null){
 const ships=squadMembers15(s,ids);
 if(key!==null){
  if(ships.length!==1||typeof key!=='string')return false;
  const q=careerStudy17(s,ships[0]);
  if(!q?.chance||!q.options.includes(key))return false
 }
 for(const f of ships){
  const q=careerStudy17(s,f);if(!q?.chance)continue;
  const k=key||q.options[0],p=f.prize17;
  // The same specimen always gives the same roll, even after a reload.
  const roll=surveyHash15(s.seed,p.turn*104729+f.id*137+p.serial*61)%100;
  const success=roll<q.chance&&grantTech(s,k);
  logEvent(s,success?'Recovered · '+sciName(s,k):'Incomplete specimen · '+f.name,success?'The colony recovered a working design from '+f.name+'. The discovery has entered the research archive.':'The study of '+sciName(s,k)+' was inconclusive. The yard recovered the ordinary scrap value.',f.sys,'news')
 }
 return true
}
// Reproduce the capture and return using ordinary campaign commands.
function careerOpening17(){
 const s=newGame(8,'Driftborn','Advanced','Small','Average',7,'Average',true,null,false,{realm:true,epoch:true,events:false,antarans:false});
 const ok=result=>{if(!result)throw Error('Invalid captured cruiser order on turn '+s.turn)};
 ok(sendShip(s,4,14));ok(sendShip(s,5,14));
 while(s.turn<4)ok(nextTurn(s));
 ok(declareWar14(s,s.rivals[6]));ok(enter12(s,'rival',6));ok(auto12(s));ok(close12(s));
 const f=s.ships.find(x=>x.prize17);ok(f);ok(sendShip(s,f.id,0));
 while(s.turn<7)ok(nextTurn(s));
 ok(f.sys===0&&f.to===null&&validGame(s));return s
}
