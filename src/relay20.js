// A colony prepares the containment link with support from two other systems.
// These preparations and expedition recovery persist in an exported campaign.
function relayStatus20(s,wid){
 const colony=colonyAt(s,wid);
 if(!colony?.built.includes('portal')||!s.cycle15?.antarans)return null;
 const origin=s.worlds[wid].sys,links=new Set();
 for(const c of s.colonies){
  const sys=s.worlds[c.id].sys;
  if(sys===origin||c.pop<3000||!c.built.some(k=>['lab','university','autolab'].includes(k)))continue;
  if(dist(s,origin,sys)<=(s.tech.includes('comm')?18:12)&&!isBlockaded14(s,sys))links.add(sys)
 }
 const state=s.relay20;
 const network=state.port===wid?s.frontier22?.relay:null;
 const guardRequired=s.frontier22?[6,8,10,12,14][polLevel(s)]:6;
 const guarded=[...links].filter(sys=>armedOrbit20(s,sys)>=guardRequired);
 const stationTargets=network?.stations??[];
 const offline=isBlockaded14(s,origin)||(stationTargets.length?stationTargets.some(sys=>!guarded.includes(sys)):guarded.length<2);
 const intercept=s.frontier21?.intercept;
 const screened=!s.frontier21||intercept?.port===wid&&intercept.clear;
 return {links:[...links],guarded,offline,ready:!offline&&screened&&state.port===wid&&state.work>=6,
  port:state.port,work:state.work,retry:state.retry,screened,intercept:intercept?.port===wid?intercept:null,
  guardRequired,stationTargets,requiredWins:relayWatchCount22(s),held:network?.held??0,
  flight:s.frontier22?relayFlight22(s,origin):null}
}
function relayWatchCount22(s){return s.frontier22&&polLevel(s)>=2?2:1}
function relayFlight22(s,sys){
 const ships=orbit11(s,sys).ships.filter(f=>f.design.hull>=1&&armed20(f))
   .sort((a,b)=>militaryRating20(b)-militaryRating20(a)||a.id-b.id).slice(0,12);
 return {ships,count:ships.length,score:ships.reduce((sum,f)=>sum+militaryRating20(f),0)}
}
function resetRelay20(s,retry=s.relay20.retry){
 Object.assign(s.relay20,{port:null,work:0,retry});
 if(s.frontier21)s.frontier21.intercept=null;
 if(s.frontier22)s.frontier22.relay=null;
}
function prepareRelay20(s,wid){
 if(!s.generation20||!squadFree15(s))return false;
 const relay=relayStatus20(s,wid);
 if(!relay||relay.offline||relay.port===wid||relay.retry>s.turn)return false;
 Object.assign(s.relay20,{port:wid,work:0});
 if(s.frontier22){
  const stations=relay.guarded.slice().sort((a,b)=>armedOrbit20(s,b)-armedOrbit20(s,a)||a-b).slice(0,2);
  stations.sort((a,b)=>armedOrbit20(s,a)-armedOrbit20(s,b)||a-b);
  s.frontier22.relay={stations,held:0};
 }
 if(s.frontier21)s.frontier21.intercept={port:wid,began:s.turn,target:null,due:0,clear:false};
 logEvent(s,'Containment link under test','Two guarded stations have joined the calibration. Keep both patrols on station through departure.',s.worlds[wid].sys,'legend');
 if(s.frontier21)planRelayInterception21(s);
 return true
}
function advanceRelay20(s){
 if(s.frontier21&&!s.over){
  advanceDominion21(s);
  if(!s.over)advanceRivalRelay21(s);
 }
 if(s.over)return;
 const state=s.relay20;
 if(state.port===null)return;
 const relay=relayStatus20(s,state.port);
 if(!relay||relay.offline){
  logEvent(s,'Containment calibration lost','A station lost its patrol or went offline. Restore the guarded network and begin a new test.',s.worlds[state.port].sys,'legend');
  resetRelay20(s);
 }else if(state.work<6&&++state.work===6&&relay.screened){
  logEvent(s,'Containment link calibrated','The expedition can depart when the fleet is assembled. Inspect the relay before committing.',s.worlds[state.port].sys,'legend')
 }
 if(s.frontier21)planRelayInterception21(s);
}
function relayWindow20(s,k,wid){
 if(!s.generation20)return true;
 if(k==='orion')return s.relay20.quarantine<=s.turn;
 if(k!=='rift')return true;
 const relay=relayStatus20(s,wid);
 if(!relay?.ready||s.relay20.retry>s.turn)return false;
 return (relay.flight?.count??orbit11(s,s.worlds[wid].sys).ships.filter(f=>f.design.hull>=1&&armed20(f)).length)>=2;
}
function recoverExpedition20(s,k,outcome){
 if(!s.generation20||outcome==='Victory')return;
 if(k==='rift'){
  resetRelay20(s,s.turn+6);
  logEvent(s,'Containment link reset','The fleet must wait six turns before a new calibration can begin.',null,'legend');
 }else if(k==='orion'){
  s.relay20.quarantine=s.turn+5;
  logEvent(s,'Quarantine closes the approach','The array changes its approach pattern. Allow five turns before another encounter.',5,'legend');
 }
}
function validRelay20(s){
 if(s.generation20===undefined)return s.relay20===undefined;
 const q=s.relay20;
 return s.generation20===true&&!!s.balance19&&s.horizon18===true&&q&&Object.keys(q).length===4&&
  (q.port===null&&q.work===0||Number.isSafeInteger(q.port)&&!!s.worlds[q.port]&&Number.isSafeInteger(q.work)&&q.work>=0&&q.work<=6)&&
  Number.isSafeInteger(q.retry)&&q.retry>=0&&q.retry<=s.turn+6&&Number.isSafeInteger(q.quarantine)&&q.quarantine>=0&&q.quarantine<=s.turn+5;
}
function fortifyRelay20(board,level){
 board.relayDefense20=true;
 board.amplifiers22=board.units.filter(u=>u.enemy&&u.id<=-6).map(u=>u.id);
 for(const unit of board.units){
  if(!unit.enemy)continue;
  const relay=unit.id===-1;
  unit.maxShield=(relay?5:2)+level;
  unit.arcs.fill(unit.maxShield);
  unit.plate=unit.plateMax=(relay?10:4)+level*2;
  if(relay||board.amplifiers22.includes(unit.id)){
   unit.station=true;
   unit.banks[0].reach17=relay?7:5;
   unit.banks[0].name=relay?'Relay pulse':'Phase pulse';
  }
 }
 board.note=board.amplifiers22.length?'The relay and the amplifiers recharge hostile shields. Destroy an amplifier to weaken the network.':
  'The relay recharges the patrol’s shields after each round. Approach from several sides or disable the relay first.';
}

// The calibration signal exposes an actual support station. Existing Scatter
// raids take precedence. There is one interception per calibration, and its
// pending encounter uses the ordinary tactical and delegated combat paths.
function planRelayInterception21(s){
 const attempt=s.frontier21.intercept,cycle=s.cycle15;
 if(!attempt||attempt.clear||s.over||!cycle?.antarans||s.council.pending)return;
 if(attempt.target!==null){
  if(cycle.raid?.wid===attempt.target&&cycle.raid.due===attempt.due)return;
  // A colony that changed hands can remove a pending normal raid. Its loss
  // is a broken support commitment even if another lab has since opened.
  endRelayInterception21(s,attempt.target,attempt.due,false);
  return
 }
 if(cycle.raid)return;
 const status=relayStatus20(s,attempt.port);
 if(!status||status.offline)return;
 const network=s.frontier22?.relay;
 const weaker=network?network.stations[network.held]:status.guarded.slice().sort((a,b)=>armedOrbit20(s,a)-armedOrbit20(s,b)||a-b)[0];
 const station=s.colonies.find(c=>s.worlds[c.id].sys===weaker&&c.pop>=3000&&c.built.some(k=>['lab','university','autolab'].includes(k)));
 if(!station)return;
 const due=s.turn+4,strength=[1,2,2,3,3][polLevel(s)];
 cycle.serial++;
 cycle.raid={wid:station.id,due,strength};
 cycle.nextRaid=Math.max(cycle.nextRaid,due+5);
 Object.assign(attempt,{target:station.id,due});
 const stage=network?' Support action '+(network.held+1)+' of '+status.requiredWins+'.':'';
 broadcast15(s,'Containment signal intercepted at '+s.worlds[station.id].name,'Scatter ships arrive in four turns.'+stage+' Hold the station to continue calibration. Redirect an armed fleet through Fleets.',weaker)
}
function relayRaid21(s,wid,due){
 const attempt=s.frontier21?.intercept;
 return !!attempt&&!attempt.clear&&attempt.target===wid&&attempt.due===due;
}
function endRelayInterception21(s,wid,due,held){
 if(!relayRaid21(s,wid,due))return;
 if(held){
  const network=s.frontier22?.relay;
  if(network&&++network.held<relayWatchCount22(s)){
   Object.assign(s.frontier21.intercept,{target:null,due:0});
   logEvent(s,'First station held','The first patrol withdrew. The second station is still exposed. Keep its escort in orbit.',s.worlds[wid].sys,'legend');
   return;
  }
  s.frontier21.intercept.clear=true;
  logEvent(s,'Support station held','The Scatter patrol withdrew. Keep the two assigned fleets in place until departure.',s.worlds[wid].sys,'legend')
 }else{
  resetRelay20(s,s.frontier22?s.turn+6:s.relay20.retry);
  const recovery=s.frontier22?' The damaged instruments need six turns to recover.':'';
  logEvent(s,'Containment test interrupted','The support raid broke calibration.'+recovery+' Reinforce the station before starting a new test.',s.worlds[wid].sys,'legend')
 }
}
function validFrontier22(s){
 if(s.frontier22===undefined)return true;
 const f=s.frontier22,r=f?.relay,attempt=s.frontier21?.intercept;
 if(!s.frontier21||!f||Object.keys(f).some(k=>k!=='relay'))return false;
 if(!attempt)return r===null;
 if(!r||Object.keys(r).length!==2||!Array.isArray(r.stations)||r.stations.length!==2||r.stations[0]===r.stations[1]||
  r.stations.some(sys=>!Number.isInteger(sys)||!s.stars[sys]||sys===s.worlds[attempt.port].sys)||
  !Number.isInteger(r.held)||r.held<0||r.held>relayWatchCount22(s))return false;
 return attempt.clear===(r.held===relayWatchCount22(s))&&(attempt.target===null||
   s.worlds[attempt.target].sys===r.stations[r.held-Number(attempt.clear)]);
}
function validFrontier21(s){
 if(s.frontier21===undefined)return true;
 if(!s.generation20||!s.frontier21||!Object.hasOwn(s.frontier21,'intercept')||
   Object.keys(s.frontier21).some(k=>!['intercept','rival','dominion'].includes(k)))return false;
 const dominion=s.frontier21.dominion;
 if(dominion!==undefined&&(!Number.isInteger(dominion)||dominion<1||dominion>s.turn||dominion<s.turn-6&&!s.over))return false;
 const program=s.frontier21.rival;
 if(program!==undefined&&(!program||Object.keys(program).length!==(s.frontier24?6:5)||
   (s.frontier24?(typeof program.announced!=='boolean'||program.due>0&&!program.announced):Object.hasOwn(program,'announced'))||
   !Number.isInteger(program.id)||!s.rivals[program.id]||!Number.isInteger(program.wid)||!s.worlds[program.wid]||
   !Number.isInteger(program.began)||program.began<1||program.began>s.turn||
   !Number.isInteger(program.work)||program.work<0||program.work>PROJECTS.portal.cost||
   !Number.isInteger(program.due)||program.due<0||program.due>s.turn+10||program.due>0&&program.work<PROJECTS.portal.cost))return false;
 const attempt=s.frontier21.intercept;
 // A legacy active test remains legal if it was already in progress. The
 // interface never opts an existing save into these rules automatically.
 if(attempt===null)return s.relay20.port===null;
 if(!attempt||Object.keys(attempt).length!==5||
   !Number.isInteger(attempt.port)||!s.worlds[attempt.port]||attempt.port!==s.relay20.port||
   !Number.isSafeInteger(attempt.began)||attempt.began<1||attempt.began>s.turn||
   typeof attempt.clear!=='boolean')return false;
 if(attempt.target===null)return attempt.due===0&&!attempt.clear;
 if(!Number.isInteger(attempt.target)||!s.worlds[attempt.target]||
   !Number.isSafeInteger(attempt.due)||attempt.due<attempt.began+4||attempt.due>s.turn+4)return false;
 return !attempt.clear||attempt.due<=s.turn;
}

// A rival pays normal industrial costs and commits real ships while testing
// their own connection. The public notice names a reachable strategic target
// rather than springing an off-map loss or scaling against the player's navy.
function rivalRelayLabs21(s,r){
 return Object.keys(r.pops).map(Number).filter(wid=>{
  const site=s.industry17.sites[wid],z=s.worlds[wid].sys;
  return r.pops[wid]>=3000&&!blockadedRival14(s,r,z)&&site?.built.some(k=>['lab','university','autolab'].includes(k))
 });
}
function rivalRelayResearch21(s,r){
 return !!s.frontier21&&s.cycle15.antarans&&polLevel(s)>=1&&
  (cultureDoctrine18(s,r)==='science'||r.race==='Aeclan')&&
  Object.keys(r.pops).length>=3&&!r.tech.includes('portal');
}
function rivalLinkReady21(s,r,wid,sites){
 const sys=s.worlds[wid].sys;
 if(s.worlds[wid].owner!==r.id||blockadedRival14(s,r,sys))return false;
 const reach=r.tech.includes('comm')?18:12;
 return new Set(sites.map(id=>s.worlds[id].sys).filter(z=>z!==sys&&dist(s,sys,z)<=reach)).size>=2;
}
function rivalRelayPublic24(s){
 const project=s.frontier21?.rival;
 return !s.frontier24||project?.announced?project:null
}
function announceRivalRelay24(s,project,r,w,sysKnown){
 if(s.frontier24){
  if(project.announced||!r.met||!sysKnown&&project.work<Math.floor(PROJECTS.portal.cost/2))return;
  // A detected transmission locates the launch site without surveying its worlds.
  if(!sysKnown)s.stars[w.sys].scanned=true;
  project.announced=true;
 }
 logEvent(s,'Rival containment project',r.race+' engineers are building a launch link at '+w.name+'. A blockade there, or disruption of its scientific network, interrupts their work.',w.sys,'legend')
}
function advanceRivalRelay21(s){
 if(!s.cycle15.antarans||s.over||s.council.pending)return;
 const state=s.frontier21;
 const pending=state.rival;
 if(!pending){
  const candidates=[];
  for(const r of s.rivals){
   if(!s.frontier24&&!r.met||r.eliminated16||!r.tech.includes('portal')||r.production<250||fleetSupply18(s,r).used<4)continue;
   const labs=rivalRelayLabs21(s,r);
   for(const wid of labs){
    const sys=s.worlds[wid].sys,site=s.industry17.sites[wid];
    if(!s.frontier24&&!s.stars[sys].known||!site.built.includes('starbase')||!rivalLinkReady21(s,r,wid,labs))continue;
    candidates.push({id:r.id,wid,readiness:shipsAt18(r,sys).length*20+r.production/20+(r.pops[wid]/1000)})
   }
  }
  const pick=candidates.sort((a,b)=>b.readiness-a.readiness||a.id-b.id||a.wid-b.wid)[0];
  if(!pick)return;
  const {id,wid}=pick;
  const w=s.worlds[wid];
  state.rival={id,wid,began:s.turn,work:0,due:0,...(s.frontier24?{announced:false}:{})};
  announceRivalRelay24(s,state.rival,s.rivals[id],w,s.stars[w.sys].known);
  return
 }
 const r=s.rivals[pending.id],w=s.worlds[pending.wid],lab=rivalRelayLabs21(s,r);
 if(r.eliminated16||!rivalLinkReady21(s,r,w.id,lab)){
  delete state.rival;
  if(!s.frontier24||pending.announced)logEvent(s,'Rival launch interrupted','The route from '+w.name+' is offline. The rival’s industrial investment cannot be recovered.',w.sys,'legend');
  return
 }
 const budget=Math.min(PROJECTS.portal.cost-pending.work,r.production,Math.floor(10+r.pops[w.id]/500));
 pending.work+=budget;r.production-=budget;
 if(s.frontier24)announceRivalRelay24(s,pending,r,w,s.stars[w.sys].known);
 if(pending.work<PROJECTS.portal.cost)return;
 const fleet=shipsAt18(r,w.sys);
 if(s.frontier24&&(!pending.announced||!r.met)||fleet.length<2||fleet.reduce((sum,u)=>sum+1+u.tier,0)<5){
  pending.due=0;
  return
 }
 if(!pending.due){
  pending.due=s.turn+10;
  logEvent(s,'Rival relay countdown',r.race+' fleets will reach the Drift Relay in ten turns. Beat their expedition or blockade '+w.name+' to interrupt it.',w.sys,'legend');
  return
 }
 if(s.turn>=pending.due){
  s.over={title:'Rival containment victory',text:r.name+' isolated the Scatter network from '+w.name+'. Their engineers now hold the only tested routes through the old relay.'};
  logEvent(s,s.over.title,s.over.text,w.sys,'legend')
 }
}

// Military authority is recognized when governed population and inhabited
// systems cross a firm threshold and occupied provinces remain secure.
// Establishment is public, and blockade or revolt can remove a province.
function territorialStatus21(s){
 if(!s.frontier21)return null;
 const totalBySystem=new Map(),ownBySystem=new Map();
 let totalPopulation=0,ownPopulation=0;
 for(const w of s.worlds){
  if(w.owner===null)continue;
  const ours=w.owner==='me';
  const pop=ours?(colonyAt(s,w.id)?.pop||0):(s.rivals[w.owner]?.pops[w.id]||0);
  if(!pop)continue;
  totalPopulation+=pop;
  totalBySystem.set(w.sys,(totalBySystem.get(w.sys)||0)+pop);
  if(ours){
   ownPopulation+=pop;
   ownBySystem.set(w.sys,(ownBySystem.get(w.sys)||0)+pop);
  }
 }
 const controlled=[...ownBySystem].filter(([sys,pop])=>!isBlockaded14(s,sys)&&pop*2>totalBySystem.get(sys)).length;
 const established=new Set(s.realm16.provinces.filter(p=>{
  const world=s.worlds[p.wid];
  return world.owner==='me'&&(p.method22??s.ground18.councils[p.wid]?.method)==='landing'&&
   p.since<=s.turn-5&&p.unrest<=18&&!isBlockaded14(s,world.sys)
 }).map(p=>s.worlds[p.wid].sys)).size;
 const populationGoal=Math.ceil(totalPopulation*.6),systemsGoal=Math.ceil(totalBySystem.size*.6);
 const eligible=ownPopulation>=populationGoal&&controlled>=systemsGoal&&established>=3;
 const began=s.frontier21.dominion;
 return {ownPopulation,populationGoal,controlled,systemsGoal,established,eligible,began:began??null,
  remaining:began===undefined?6:Math.max(0,began+6-s.turn)};
}
function advanceDominion21(s){
 const status=territorialStatus21(s);
 if(!status.eligible){
  if(s.frontier21.dominion!==undefined){
   delete s.frontier21.dominion;
   logEvent(s,'Territorial recognition suspended','Population, system control or stability has fallen below the recognition requirements.',null,'legend');
  }
  return
 }
 if(status.began===null){
  s.frontier21.dominion=s.turn;
  logEvent(s,'Territorial recognition begins','Hold 60% of settled population and systems with secure landings in three different systems. Maintain these conditions for six more turns.',null,'legend');
  return
 }
 if(!status.remaining){
  s.over={title:'Territorial authority secured',text:'Your administration holds the settled majority and has brought the occupied worlds back into stable civil rule. Its authority is recognized across the Expanse.'};
  logEvent(s,s.over.title,s.over.text,null,'legend')
 }
}
