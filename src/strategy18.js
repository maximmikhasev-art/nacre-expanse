// Campaign overview, last-colony settlement and historical openings.
// The manual sets the three endings on PDF sheets 154–155. Scanner overlap,
// offer thresholds and terms of integration are adaptations in this edition.
function initStrategy18(s){s.strategy18={signal:null,accords:[]}}
function delegate18(s,kind,wid){
 if(!s.horizon18||!['orion','rift'].includes(kind)||!enter12(s,kind,wid))return false;
 if(!auto12(s))throw Error('Unable to finish the expedition');
 return close12(s)
}
function relayContact18(s,r,x){
 if(!x?.ship||x.ship.to!==null||r.eliminated16)return null;
 const sys=x.ship.sys,pulse=s.strategy18.signal;
 // Survey ships know a frequency only when the two scanner circles overlap.
 // Long range diplomatic communications still depend on permanent bases.
 const reach=1+Math.min(4,Math.floor(surveyRadius16(s)*.65))+Number(r.tech.includes('scanner'));
 const ports=new Set(s.colonies.map(c=>s.worlds[c.id].sys));
 for(const f of s.ships)if(f.to===null&&f.design)ports.add(f.sys);
 for(const p of ports)if(dist(s,p,sys)<=reach+(pulse&&p===pulse.sys&&pulse.until>=s.turn?4:0))return p;
 return null
}
function relayOrder18(s,wid){
 if(!s.horizon18||!squadFree15(s)||s.strategy18.signal||!Number.isInteger(wid)||!colonyAt(s,wid)||s.bc<20||!s.tech.includes('scanner'))return false;
 const sys=s.worlds[wid].sys;s.bc-=20;
 s.strategy18.signal={wid,sys,until:s.turn+8};meetRivals(s);
 logEvent(s,'An open frequency at '+s.stars[sys].name,'The colony will listen for passing survey ships over four extra parsecs. An empty sky can still be silent.',sys,'contact');return true
}
function advanceStrategy18(s){
 if(s.balance19)advanceFront19(s);
 const a=s.strategy18.signal;
 if(a&&(a.until<s.turn||!colonyAt(s,a.wid)))s.strategy18.signal=null
}
function militaryAccord22(s,r,worlds){
 const remaining=worlds.reduce((sum,wid)=>sum+r.pops[wid],0);
 const ranked=worlds.slice().sort((a,b)=>r.pops[b]-r.pops[a]||a-b);
 const wid=ranked[0],sys=s.worlds[wid].sys,capital=industryOrigin17(s,r);
 const held=s.realm16.provinces.filter(p=>p.former===r.id&&p.method22==='landing'&&
    s.turn>=p.since+5&&p.unrest<=18&&!isBlockaded14(s,s.worlds[p.wid].sys));
 const systems=new Set(held.map(p=>s.worlds[p.wid].sys)).size;
 const occupied=held.reduce((sum,p)=>sum+colonyAt(s,p.wid).pop,0);
 const navalReserve=fleets18(r).flatMap(f=>f.units).reduce((n,u)=>n+2+u.tier,0);
 const threshold=Math.max(15+3*polLevel(s),8+navalReserve);
 const reason=!squadFree15(s)?'Resolve the current decision first.':
    s.turn-r.warSince<12?'They require twelve turns of hostilities before offering surrender.':
    !held.some(p=>p.wid===capital)?'Hold their original capital under stable occupation for five turns.':
    systems<2?'Hold at least two of their systems through secure landings.':
    occupied<remaining?'Your stable occupations must account for at least half of their conquered and remaining population.':
    !s.stars[sys].known?'Survey their most populous surviving colony.':
    s.rivals.some(v=>v.war&&inOrbit14(v,sys))?'Clear the hostile fleets from '+s.worlds[wid].name+' to open surrender talks.':
    armedOrbit20(s,sys)<threshold?'Control orbit at '+s.worlds[wid].name+' with a fleet rating of '+threshold+'.':
    ranked.some(w=>r.pops[w]>1000*ecReservedRoom(s,ecCreate(w,1000,[0,1,0],['housing'])))?'The remaining populations exceed safe transfer capacity.':null;
 return {id:r.id,reason,wid,sys,pop:remaining,threshold,home:held.length,worlds:ranked};
}
function capitulation18(s,id){
 const r=s.rivals[id];if(!s.horizon18||!Number.isInteger(id)||!r?.met||r.eliminated16||!r.war)return null;
 const ids=Object.keys(r.pops).map(Number),w=s.worlds[ids[0]],wid=w?.id;
 if(s.frontier22&&ids.length>1)return militaryAccord22(s,r,ids);
 const origin=w?.sys,home=s.realm16.provinces.filter(p=>p.former===id).length;
 const group=origin!==undefined?orbit11(s,origin):null;
 const threshold=polLevel(s)*3+10+(r.race==='Talve'||r.race==='Cairren'?5:0);
 const seats=polSeats(s),own=seats.find(a=>a.id==='me')?.pop||0,other=seats.find(a=>a.id===id)?.pop||0;
 const q=worldScreen16(s,wid);
 const obstacle=!squadFree15(s)?'Resolve the current decision first.':ids.length!==1?'Their government still administers more than one colony.':
  !home?'No former colony is under your government.':!s.stars[origin].known?'Survey their last colony.':
  q?.reason||(!group?.ships.length?'No delegation in orbit.':own<2*other?'Their remaining population is over half the size of yours.':
   group.score<threshold?'The delegation requires a fleet rating of '+threshold+'.':null);
 return {id,reason:obstacle,wid,sys:origin,threshold,pop:other,home}
}
function signAccord18(s,id){
 const q=capitulation18(s,id);if(!q||q.reason)return false;
 if(q.worlds){
  const staged=JSON.parse(JSON.stringify(s)),r=staged.rivals[id];
  for(const wid of q.worlds){
   // The single-world transfer also preserves surviving infrastructure and
   // stages civil integration. Mark every province as an agreed transfer.
   if(staged.worlds[wid].owner!==id||!transferGround18(staged,{wid,rid:id,cap:false},[],null))return false;
  }
  staged.strategy18.accords.push({id,wid:q.wid,turn:staged.turn,pop:q.pop,worlds22:q.worlds});
  logEvent(staged,r.name+' surrender',q.worlds.length+' colonies and their industries change hands. All '+(q.pop/1000).toFixed(2)+' million residents remain.',q.sys,'council');
  Object.assign(s,staged);return true;
 }
 const r=s.rivals[id],w=s.worlds[q.wid],pop=r.pops[w.id],capacity=ecReservedRoom(s,ecCreate(w.id,1000,[0,1,0],['housing']));
 if(capacity*1000<pop)return false;
 if(!transferGround18(s,worldScreen16(s,w.id),[],null))return false;
  s.strategy18.accords.push({id,wid:w.id,turn:s.turn,pop});

 logEvent(s,'The compact of '+w.name,r.person+' transfers civil government to your delegation. All '+(pop/1000).toFixed(2)+' million inhabitants remain. The old industries are now part of your economy.',w.sys,'council');
 return true
}
function validStrategy18(s){
 const v=s.strategy18;if(!v||!Array.isArray(v.accords)||v.accords.length>s.rivals.length)return false;
 const a=v.signal;if(a!==null&&(!a||!Number.isInteger(a.wid)||!colonyAt(s,a.wid)||a.sys!==s.worlds[a.wid].sys||!Number.isSafeInteger(a.until)||a.until<s.turn||a.until>s.turn+8||!s.tech.includes('scanner')))return false;
 return new Set(v.accords.map(x=>x.id)).size===v.accords.length&&v.accords.every(x=>{
  const worlds=x.worlds22;
  const tracked=worlds===undefined||s.frontier22&&Array.isArray(worlds)&&worlds.length>=2&&
    worlds[0]===x.wid&&worlds.every(w=>Number.isInteger(w)&&s.worlds[w])&&new Set(worlds).size===worlds.length;
  return tracked&&Number.isInteger(x.id)&&Number.isInteger(x.wid)&&s.worlds[x.wid]&&Number.isInteger(x.turn)&&
    x.turn>=1&&x.turn<=s.turn&&s.rivals[x.id]?.eliminated16===x.turn&&Number.isSafeInteger(x.pop)&&
    x.pop>=1000*(worlds?.length||1)&&x.pop<=100000*(worlds?.length||1);
 })
}
function politicalForecast18(s){
 const seats=polSeats(s),total=seats.reduce((n,r)=>n+r.votes,0),needed=Math.ceil(total*2/3),own=seats.find(x=>x.id==='me').votes;
 const endorsed=seats.slice(2).reduce((n,x)=>n+(x.id!=='me'&&typeof cultureEndorsement18==='function'&&cultureEndorsement18(s,s.rivals[x.id])?x.votes:0),0);
 return {seats,total,needed,own,endorsed,nominee:seats.slice(0,2).some(x=>x.id==='me'),settled:polSystems(s),threshold:Math.ceil(s.stars.length*2/3)}
}
function strategyOpening18(key){
 if(key==='ballot18'){
  const s=cultureBallot18();
  for(const r of s.rivals)if(!cultureSeek18(s,r.id))throw Error('An embassy did not answer.');
  while(!s.council.pending&&s.turn<80)if(!nextTurn(s))throw Error('Unexpected ballot interruption.');
  if(!s.council.pending||!validGame(s))throw Error('No Council session.');
  return s
 }
 const t=dispatches18[key];if(!t)throw Error('Unknown campaign');
 const s=newGame(...t.input);
 const library={nextTurn,moveJob,setQueue,rush,transfer,settle,scrapBase,sendShip,chooseStudy,castVote,resolveCouncil,foreignAct,assignSpy,hireLeader,assignLeader,dockQueue,polOfficer,transit11,orionChoice11,dockUpdate:(s,k)=>dockUpdate(s,k,dockAuto(s,k)),dockRefit,cultureAccept18,cultureSeek18,relayOrder18,declareWar14:(s,i)=>declareWar14(s,s.rivals[i]),sendLift16,land16,enter12,auto12,close12,groundDecision18,signAccord18,mindControl18,relicOrder18,relicTurn18,charterOrder17,orbital16,reinforce16,aid15};
 const calls=t.actions.map(k=>library[k]);
 for(const [i,...args] of t.cmd)if(!calls[i](s,...args))throw Error('Campaign order '+t.actions[i]+' failed at turn '+s.turn);
 if(s.turn!==t.turn||!validGame(s))throw Error('The campaign cannot be restored.');
 return s
}
