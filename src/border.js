// Legacy charts have one strategic patrol. New charts can field three fleets. It occupies exactly one orbit or is
// in transit. The abstract pieces used for a meeting are derived from the
// commissioned roster. No player or rival can collect the same loss twice.
function patrolTier14(r){return Math.min(5,Math.floor(r.tech.length/23))}
function commission14(r){
 const p=r.patrol;
 p.units.push({id:++p.serial,tier:patrolTier14(r)})
}
function initBorder14(s){
 for(const r of s.rivals){
  if(!r||!Array.isArray(r.tech))throw Error('Invalid government');
  const p=r.patrol={sys:r.home,to:null,left:0,total:0,serial:0,units:[],until:s.turn+6,recall:0,lock:0,reports:0};
  if(polRange(r.tech,r.race==='Lutrine')>0){
   commission14(r);
   if(s.start==='Advanced')commission14(r)
  }
 }
}
function inOrbit14(r,sys){if(r.armada18)return fleets18(r).some(p=>p.units.length&&p.to===null&&p.sys===sys);const p=r.patrol;return !!(p?.units.length&&p.to===null&&p.sys===sys)}
function courtWorlds14(s,r,sys){
 return s.stars[sys]?.worlds.filter(i=>s.worlds[i].owner===r.id)||[]
}
function flags14(s,r){
 return [...new Set(Object.keys(r.pops).map(i=>s.worlds[i].sys))]
}
function onWatch14(s,sys){return s.ships.some(f=>f.design&&f.sys===sys&&f.to===null&&(!s.horizon18||f.design.groups.some(g=>g.qty>0)))}
function militaryContact14(s,r){
 if(s.horizon18&&r.war&&fleets18(r).some(p=>p.units.length&&p.to===null&&surveyLocal16(s,p.sys)))return true;
 const p=r.patrol;
 return !!r.war&&(!!p&&p.units.length&&p.to===null&&fleetOwnPort(s,p.sys)||s.ships.some(f=>f.design&&f.to===null&&courtWorlds14(s,r,f.sys).length>0))
}
function visiblePatrol14(s,r){
 if(s.horizon18)return fleets18(r).some(p=>fleetVisible18(s,r,p));
 const p=r.patrol;
 if(!p||!p.units.length||!r.met&&!omni13(s))return false;
 if(omni13(s)||r.ally)return true;
 if(p.to!==null)return fleetOwnPort(s,p.to)||s.stars[p.sys].known&&s.stars[p.to].known;
 return s.stars[p.sys].known||fleetOwnPort(s,p.sys)
}
function hostileFleet14(s,sys,preferred=null){
 const owner=preferred===null?null:s.rivals?.[preferred];
 if(owner?.war&&inOrbit14(owner,sys))return owner;
 return s.rivals?.find(r=>r.war&&inOrbit14(r,sys))||null;
}
function blockadeSource14(s,sys){
 if(!s.rivals?.some(r=>r.war)||!fleetOwnPort(s,sys)||onWatch14(s,sys))return null;
 return hostileFleet14(s,sys);
}
function isBlockaded14(s,sys){return !!blockadeSource14(s,sys)}
function blockadedRival14(s,r,sys){
 return !!r?.war&&onWatch14(s,sys)&&courtWorlds14(s,r,sys).length>0&&!hostileFleet14(s,sys,r.id)
}
function rivalInfo14(s,id,sys=null){
 if(s.horizon18)return Number.isInteger(id)?encounterArmada18(s,s.rivals[id],sys):null;
 const r=Number.isInteger(id)&&s.rivals[id],p=r?.patrol;
 if(!r||!r.war||!r.met||!p||!inOrbit14(r,p.sys)||!onWatch14(s,p.sys)||p.lock>s.turn||s.over||s.council?.pending)return null;
 const level=polLevel(s);
 return {sys:p.sys,title:s.stars[p.sys].name+' · '+r.race+' patrol',ships:p.units.map(u=>({
  name:r.race+' '+['Voyager','Envoy','Mariner','Wayfarer'][(u.id-1)%4]+' '+u.id,
  hp:7+level+u.tier*4,power:2+Math.floor(level/3)+u.tier,pace:2+Number(u.tier>=2||r.race==='Lutrine')
 }))}
}
function patrolLeg14(s,r,dest){
 const p=r.patrol;
 if(!p.units.length||p.sys===dest||p.to!==null||!s.stars[dest])return false;
 const speed=fleetSpeed({race:r.race,tech:r.tech});
 const time=s.stars[p.sys].worm===dest?1:Math.max(1,Math.ceil(dist(s,p.sys,dest)/speed));
 p.to=dest;p.total=p.left=time;return true
}
function recallPatrol14(s,r){
 if(s.horizon18){for(const p of fleets18(r))fleetRecall18(s,r,p);return true}
 const p=r.patrol;
 if(p.to===null)return patrolLeg14(s,r,r.home);
 // Reverse a leg at the actual point of the truce. Continue home from the
 // previous port on arrival. A ship is never moved instantly across the map.
 if(p.to===r.home)return true;
 if(p.left===p.total){p.to=null;p.left=p.total=0;return patrolLeg14(s,r,r.home)}
 const prev=p.sys;p.sys=p.to;p.to=prev;p.left=p.total-p.left;return true
}
function borderPeace14(s,r){
 if(s.horizon18){
  for(const p of fleets18(r)){fleetRecall18(s,r,p);p.until=p.recall=s.turn+10;p.lock=0}
  logEvent(s,'Recall confirmed',r.race+' admirals have ordered every fleet home. Freight traffic can resume.',null,'border');return
 }
 const p=r.patrol;if(!p)return;
 recallPatrol14(s,r);p.until=s.turn+10;p.lock=0;p.recall=s.turn+10;
 logEvent(s,'Patrol recalled','The '+r.race+' fleet is ordered home. Our ports are open to their worldships again.',null,'border')
}
function borderWar14(s,r){
 if(s.horizon18){
  for(const p of fleets18(r)){p.recall=0;if(p.units.length)p.until=s.turn+1}
  for(const sys of new Set(fleets18(r).filter(p=>p.units.length&&p.to===null).map(p=>p.sys))){
   if(onWatch14(s,sys)||fleetOwnPort(s,sys))logEvent(s,'Contested orbit at '+s.stars[sys].name,r.race+' ships in orbit · '+fleetCount18(r,sys)+'. '+(onWatch14(s,sys)?'Review the encounter.':'The local port is blockaded.'),sys,'border')
  }
  return
 }
 const p=r.patrol;if(!p)return;
 p.until=s.turn+1;p.recall=0;
 if(rivalInfo14(s,r.id)||inOrbit14(r,p.sys)&&fleetOwnPort(s,p.sys)){
  logEvent(s,'Contested orbit at '+s.stars[p.sys].name,rivalInfo14(s,r.id)?'Both fleets are present. Take command, withdraw or negotiate.':'The '+r.race+' patrol has cut local freight. Send a fleet or seek terms.',p.sys,'border')
 }
}
function requestDeparture14(s,r,id=0){
 if(s.horizon18)return departFleet18(s,r,id);
 const p=r?.patrol;
 if(!p||s.rivals[r.id]!==r||!r.met||s.battle||s.council.pending||s.over||!inOrbit14(r,p.sys)||r.war||p.recall>s.turn||!fleetOwnPort(s,p.sys)||p.sys===r.home)return false;
 const sys=p.sys,yes=r.ally||r.pact||polStatus(s,r)>=10||orbit11(s,sys).ships.length>p.units.length;
 p.recall=s.turn+10;
 if(yes){recallPatrol14(s,r);p.until=p.recall}else r.base=polBound(r.base-3);
 logEvent(s,r.race+' reply',yes?'The patrol leaves '+s.stars[sys].name+' for home. Our request will stand for ten turns.':'Their envoy refuses to give up the anchorage at '+s.stars[sys].name+'. Relations fall by three. Another demand must wait ten turns.',sys,'border');
 return true
}
function nextStation14(s,r){
 const p=r.patrol,sites=flags14(s,r);
 if(!r.war){
  if(p.recall>s.turn)return r.home;
  const shared=sites.find(i=>fleetOwnPort(s,i));
  if(shared!==undefined)return shared;
  const list=sites.filter(i=>i!==p.sys);
  return list.length?list[(Math.floor(s.turn/8)+r.id)%list.length]:p.sys
 }
 // Defend a contested colony before heading out to another star.
 const defend=sites.filter(i=>blockadedRival14(s,r,i)).sort((a,b)=>dist(s,p.sys,a)-dist(s,p.sys,b));
 if(defend.length)return defend[0];
 const reach=polRange(r.tech,r.race==='Lutrine')*1.5;
 const ports=[...new Set(s.colonies.map(c=>s.worlds[c.id].sys))].filter(i=>sites.some(j=>s.stars[j].worm===i||dist(s,i,j)<=reach+1e-8));
 if(!ports.length)return r.home;
 return ports.sort((a,b)=>dist(s,p.sys,a)-dist(s,p.sys,b)||a-b)[0]
}
function advanceBorder14(s){
 if(s.horizon18)return armadaMoves18(s);
 if(s.over)return;
 for(const r of s.rivals){
  const p=r.patrol;
  if(r.eliminated16||!p||!polRange(r.tech,r.race==='Lutrine'))continue;
  if(p.to!==null){
   if(--p.left)continue;
   p.sys=p.to;p.to=null;p.total=0;
   if(!r.war&&p.recall>s.turn&&p.sys!==r.home){patrolLeg14(s,r,r.home);continue}
   p.until=Math.max(p.until,s.turn+(r.war?3:6));
   if(r.met&&(fleetOwnPort(s,p.sys)||r.war&&onWatch14(s,p.sys))){
    const z=s.stars[p.sys],blocked=isBlockaded14(s,p.sys);
    logEvent(s,r.race+' fleet at '+z.name,blocked?'Freight has stopped. Local farmers and workers are producing less.':r.war?'The two fleets are in the same orbit. Review the encounter.':'The visiting ships are at peace. Your freighters are still moving.',p.sys,'border')
   }
   continue
  }
  const cap=Math.min(4,1+Math.floor((Object.keys(r.pops).length-1)/3)+Number(s.start==='Advanced')+Number(polLevel(s)>2&&s.turn>25));
  if(!p.units.length){
   if(s.turn<p.until&&p.serial)continue;
   const origin17=s.epoch17?industryYard17(s,r):r.home;
   if(origin17===null||(p.serial||s.epoch17)&&r.production<60)continue;
   if(p.serial||s.epoch17)r.production-=60;
   p.sys=origin17;commission14(r);p.until=s.turn+3;
   if(r.war&&r.met)logEvent(s,'A new '+r.race+' patrol',(s.stars[origin17].known?'The shipyards at '+s.stars[origin17].name:'A distant shipyard')+' have commissioned a replacement fleet.',s.stars[origin17].known?origin17:null,'border');
   continue
  }
  if(s.turn<p.until)continue;
  if(r.war&&(onWatch14(s,p.sys)||fleetOwnPort(s,p.sys)))continue;
  if(r.war&&(s.epoch17?industryYard17(s,r,p.sys,true)===p.sys:p.sys===r.home)&&p.units.length<cap&&r.production>=90){commission14(r);r.production-=90}
  const t=nextStation14(s,r);
  if(t===p.sys){p.until=s.turn+3;continue}
  if(patrolLeg14(s,r,t)&&r.met&&r.war&&fleetOwnPort(s,t)){
   logEvent(s,'Traffic at '+s.stars[t].name,r.name+' have a patrol inbound. Arrival in '+p.left+' turns. The colony has time to arrange an escort or open talks.',t,'border')
  }
 }
}
function finishRival14(s,id,b){
 if(s.horizon18)return finishArmada18(s,id,b);
 const r=s.rivals[id],p=r.patrol,sys=p.sys;
 const lost=new Set(b.units.filter(q=>q.enemy&&q.hp===0).map(q=>-q.id-1));
 p.units=p.units.filter((_,i)=>!lost.has(i));p.reports++;p.lock=s.turn+1;
 let text='';
 if(!p.units.length){
  p.until=s.turn+Math.max(5,10-polLevel(s));p.sys=r.home;
  text='The '+r.race+' patrol has been lost. Their yards need at least '+(p.until-s.turn)+' turns to replace it.';
  if(blockadedRival14(s,r,sys))text+=' Their local colonies are now blockaded. You may seek a territorial concession in peace talks.'
 }else if(b.done==='Withdrew'){
  const ports=s.stars.filter(z=>z.id!==sys&&fleetOwnPort(s,z.id)&&!inOrbit14(r,z.id)).sort((a,b)=>dist(s,a.id,sys)-dist(s,b.id,sys));
  let sent=0,held=0;
  for(const q of b.units.filter(x=>!x.enemy&&x.hp)){
   const dest=ports.find(z=>route(s,q.id,z.id).ok);
   if(dest&&sendShip(s,q.id,dest.id)){
    const f=s.ships.find(f=>f.id===q.id);
    f.underway=true;f.retreat14=s.turn;sent++
   }else held++
  }
  text=sent+' ships returning to a friendly port.'+(held?' '+held+' cannot reach another friendly port and remain in this system.':'')
 }else text=b.done==='Defeat'?'The opposing fleet retains the orbit.':'Both sides hold position until next turn.';
 if(isBlockaded14(s,sys))text+=' Local freight has stopped. Check the colony food supply.';
 logEvent(s,s.stars[sys].name+' · '+b.done,text,sys,'border');return true
}
function canAccept14(s,r,wid){
 if(!r||s.rivals[r.id]!==r||!Number.isInteger(wid)||s.worlds[wid]?.owner!==r.id||s.over||s.council.pending||s.battle)return false;
 const sys=s.worlds[wid].sys;
 if(sys===r.home||sys===5||!s.stars[sys].known)return false;
 const ids=courtWorlds14(s,r,sys);
 return ids.length>0&&Object.keys(r.pops).length>ids.length&&ids.every(i=>r.pops[i]>=1000&&r.pops[i]<=s.worlds[i].max*1000)
}
function acceptColony14(s,r,wid){
 if(!canAccept14(s,r,wid))return false;
 if(s.generation20&&peaceQuote14(s,r,wid).reason)return false;
 const sys=s.worlds[wid].sys,ids=courtWorlds14(s,r,sys);
 // Construct all populations on an isolated state, then commit the system as a unit.
 const t=JSON.parse(JSON.stringify(s));
 for(const i of ids){
  t.worlds[i].owner=null;delete t.rivals[r.id].pops[i];
  if(!receiveColony14(t,i,r.race,r.pops[i],false))return false
 }
 for(const i of ids){s.worlds[i].owner='me';delete r.pops[i];s.colonies.push(colonyAt(t,i))}
 syncIndustry17(s);
 s.outposts=t.outposts;
 if(r.patrol.notice?.sys===sys)settleDemand14(s,r,'The system transfer settles the dispute. Our ships may remain in orbit.');
 if(inOrbit14(r,sys)&&!r.war){
  if(s.horizon18){for(const p of rivalsHere18(r,sys)){fleetRecall18(s,r,p);p.recall=s.turn+10}}
  else{recallPatrol14(s,r);r.patrol.recall=s.turn+10}
 }
 logEvent(s,'Transfer of '+s.stars[sys].name,ids.map(i=>s.worlds[i].name).join(', ')+' joined our empire. The '+r.race+' residents remain on their worlds. Review occupations, imports and integration.',sys,'border');
 return true
}
function validBorder14(s){
 const n=(x,m=1e9)=>Number.isSafeInteger(x)&&x>=0&&x<=m;
 return s.rivals.every(r=>{
  const p=r.patrol;
  if(!p||!n(p.sys,s.stars.length-1)||!n(p.left,64)||!n(p.total,64)||p.left>p.total||!n(p.until,s.turn+50)||!n(p.recall,s.turn+20)||!n(p.lock,s.turn+1)||!n(p.reports,s.turn)||!n(p.serial)||!Array.isArray(p.units)||p.units.length>4)return false;
  if(p.nextClaim!==undefined&&!n(p.nextClaim,s.turn+24))return false;
  if(p.notice!==undefined){
   const a=p.notice;
   if(!a||typeof a!=='object'||Object.keys(a).length!==2||!n(a.sys,s.stars.length-1)||!n(a.deadline,s.turn+4)||a.deadline<s.turn||a.deadline<5||!r.met||r.war||!s.stars[a.sys].known||!courtWorlds14(s,r,a.sys).length||!fleetOwnPort(s,a.sys)||s.rivals.filter(o=>o.patrol?.notice).length>1)return false
  }
  if(p.to===null?p.left||p.total:!n(p.to,s.stars.length-1)||p.to===p.sys||!p.left||!p.units.length)return false;
  if(new Set(p.units.map(u=>u.id)).size!==p.units.length||!p.units.every(u=>n(u.id,p.serial)&&u.id>0&&n(u.tier,5)))return false;
  return true
 })
}

// Ultimata give a neighbour initiative without a hidden war roll. This timing,
// rapport threshold and settlement fee are original balancing decisions.
function demandReason14(s,r,sys){
 if(!r.met||r.war||truceLeft14(s,r)||r.ally||r.pact)return 'The diplomatic position has changed.';
 if(!fleetOwnPort(s,sys)||!courtWorlds14(s,r,sys).length)return 'The two governments no longer share this system.';
 if(!onWatch14(s,sys))return 'Our fleet has left the system.';
 if(polStatus(s,r)>=0)return 'Relations have improved.';
 return ''
}
function demandRoute14(s,sys){
 const units=s.ships.filter(f=>f.design&&f.sys===sys&&f.to===null);
 if(!units.length)return null;
 const targets=s.stars.filter(z=>z.id!==sys&&fleetOwnPort(s,z.id)&&!isBlockaded14(s,z.id)&&units.every(f=>route(s,f.id,z.id).ok));
 targets.sort((a,b)=>dist(s,sys,a.id)-dist(s,sys,b.id)||a.id-b.id);
 return targets.length?{dest:targets[0].id,units}:null
}
function settleDemand14(s,r,text){
 const p=r.patrol,sys=p.notice.sys;
 delete p.notice;p.nextClaim=s.turn+24;
 logEvent(s,r.race+' · Accord at '+s.stars[sys].name,text,sys,'border')
}
function answerDemand14(s,r,reply){
 if(!r||r!==s.rivals[r.id]||!polAllow(s,r.id)||!r.patrol.notice)return false;
 const p=r.patrol,{sys}=p.notice;
 if(demandReason14(s,r,sys))return false;
 if(reply==='refuse')return declareWar14(s,r,true);
 if(reply==='pay'){
  if(s.bc<25)return false;
  s.bc-=25;r.bc+=25;r.base=polBound(r.base+12);
  settleDemand14(s,r,'Our delegates agreed on 25 BC in port dues. The patrols may remain and both colonies stay open. Relations improve by 12.');
  return true
 }
 if(reply!=='withdraw')return false;
 const routeInfo=demandRoute14(s,sys);
 if(!routeInfo)return false;
 for(const f of routeInfo.units){
  sendShip(s,f.id,routeInfo.dest);f.underway=true;f.retreat14=s.turn
 }
 r.base=polBound(r.base+8);
 settleDemand14(s,r,'Our ships leave for '+s.stars[routeInfo.dest].name+'. The colony and its freight rights remain ours. Relations improve by 8.');
 return true
}
function advanceClaims14(s){
 if(s.over)return;
 for(const r of s.rivals){
  const p=r.patrol;
  if(p.notice){
   const {sys,deadline}=p.notice,why=demandReason14(s,r,sys);
   if(why){settleDemand14(s,r,why+' The demand has been withdrawn.');continue}
   if(s.turn>=deadline&&s.council.pending){p.notice.deadline=s.turn+1;continue}
   if(s.turn>=deadline){declareWar14(s,r,true);continue}
   if(s.turn===deadline-1)logEvent(s,'Last call from '+r.race,'The deadline at '+s.stars[sys].name+' falls next turn. Unless our ships leave or the dispute is settled, their government will declare war.',sys,'border');
   continue
  }
  if(s.council.pending||!r.sharedSince||s.turn-r.sharedSince<16-2*polLevel(s)||s.turn<(p.nextClaim||0)||s.rivals.some(o=>o.patrol.notice))continue;
  const sys=sharedSystems14(s,r).find(i=>!demandReason14(s,r,i)&&demandRoute14(s,i));
  if(sys===undefined)continue;
  p.notice={sys,deadline:s.turn+4};
  logEvent(s,r.race+' demands withdrawal','Both colonies claim the approaches to '+s.stars[sys].name+'. Their envoy gives us four turns to move our fleet, improve relations or pay 25 BC in port dues. Ignoring the demand will mean war.',sys,'border')
 }
}
