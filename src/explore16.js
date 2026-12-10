// Foreign exploration and outpost logistics. Manual PDF pp. 30, 33, 42, 77,
// 117 and 147. Funding, survey policy, radio windows, chart sales and fees
// are this simulation's choices. Scout orders consume no random draws.
function surveyVessel16(sys,turn){
 return {sys,to:null,total:0,left:0,speed:0,worm:false,launch:turn}
}
function initExplore16(s){
 if(!s.realm16)return;
 s.explore16=s.rivals.map(r=>({
  ship:s.start==='Pre-Warp'?null:surveyVessel16(r.home,s.turn),
  visited:[r.home],posts:[],building:null,convoy:null,link:null,sold:0,ready:0
 }))
}
function eliminateExplore16(s,r){
 if(!s.explore16)return;
 const id=Number.isInteger(r)?r:r.id;
 s.explore16[id]=null
}
function surveyEmpty16(s,sys){
 return s.stars[sys].worlds.every(i=>s.worlds[i].owner===null&&!s.outposts.includes(i))
}
function explorePorts16(s,r){
 const x=s.explore16?.[r.id];
 if(!x||r.eliminated16)return [];
 return x.posts.filter(p=>surveyEmpty16(s,p.sys)).map(p=>p.sys)
}
function surveyBases16(s,r){
 return [...new Set([...flags14(s,r).filter(i=>!r.war||!blockadedRival14(s,r,i)),...explorePorts16(s,r),...(typeof courtPorts16==='function'?courtPorts16(s,r):[])])]
}
function surveyClosest16(s,ports,to){
 let sys=null,d=Infinity;
 for(const p of ports){
  const a=s.stars[p].worm===to?1:dist(s,p,to);
  if(a<d){sys=p;d=a}
 }
 return {sys,d}
}
function surveySpeed16(r,base){
 const speed=base??(r.tech.includes('speed5')?7:r.tech.includes('speed4')?6:r.tech.includes('speed3')?5:r.tech.includes('speed2')?4:r.tech.includes('speed')?3:2);
 return r.race==='Lutrine'?r.tech.includes('drive')?speed+2:1:speed
}
function surveyLeg16(s,from,to,speed){
 const a=s.stars[from],b=s.stars[to],worm=a.worm===to;
 const turns=worm?1:typeof terrainTravel16==='function'?terrainTravel16(s,a,b,speed).turns:Math.ceil(dist(s,from,to)/speed);
 return {sys:from,to,total:Math.max(1,turns),left:Math.max(1,turns),speed,worm,launch:s.turn}
}
// Attach a real origin and track to the colony ship already paid for by
// polAdvanceRival. The political engine owns the landing and cancellation.
function exploreEta16(s,r,wid,base){
 const to=s.worlds[wid].sys,from=surveyClosest16(s,surveyBases16(s,r),to).sys??r.home;
 const leg=surveyLeg16(s,from,to,surveySpeed16(r,base));
 if(s.explore16?.[r.id])s.explore16[r.id].convoy={...leg,wid};
 return leg.total
}
function surveyConvoy16(s,r,x){
 if(r.target===null){x.convoy=null;return}
 if(!x.convoy||x.convoy.launch!==r.departed||x.convoy.wid!==r.target){
  exploreEta16(s,r,r.target);
  x.convoy.launch=r.departed;x.convoy.total=r.eta-r.departed
 }
 x.convoy.left=r.eta-s.turn
}
function surveyLocal16(s,sys){
 return fleetOwnPort(s,sys)||s.stars[sys].worlds.some(i=>s.outposts.includes(i))||s.ships.some(f=>f.to===null&&f.sys===sys&&f.type!=='base')
}
function exploreContact16(s,r){
 const x=s.explore16?.[r.id];
 if(!x||r.eliminated16)return null;
 if(s.horizon18){const link=relayContact18(s,r,x);if(link!==null)return link}
 // A receiver at a colony ship's destination is not a meeting in flight.
 if(x.ship?.to===null&&surveyLocal16(s,x.ship.sys))return x.ship.sys;
 if(s.horizon18)for(const p of fleets18(r))if(p.units.length&&p.to===null&&surveyLocal16(s,p.sys))return p.sys;
 if(x.link&&x.link.until>=s.turn)return x.link.sys;
 for(const f of s.ships)if(f.to===null&&courtWorlds14(s,r,f.sys).length)return f.sys;
 if(!x.posts.length)return null;
 const ports=[...s.colonies.map(c=>s.worlds[c.id].sys),...s.outposts.map(i=>s.worlds[i].sys)];
 const reach=Math.max(polRange(s.tech,canTravel13(s)),polRange(r.tech,r.race==='Lutrine'));
 for(const i of explorePorts16(s,r))if(surveyLocal16(s,i)||ports.some(p=>dist(s,i,p)<=reach||reach&&s.stars[p].worm===i))return i;
 return null
}
function visitSurvey16(s,r,x){
 const sys=x.ship.sys;
 if(!x.visited.includes(sys))x.visited.push(sys);
 if(!surveyLocal16(s,sys))return;
 const renewed=!x.link||x.link.until<s.turn||x.link.sys!==sys;
 x.link={sys,until:s.turn+5};
 if(renewed&&s.stars[sys].known){
  logEvent(s,'A visitor at '+s.stars[sys].name,'A survey ship has answered the port on an open frequency. Its relay can maintain contact for five turns after departure. The scanner lists chart offers from friendly expeditions.',sys,'survey16')
 }
}
function surveyMayBuild16(s,r,x,sys){
 if(sys===5||!r.tech.includes('outpost')||!surveyEmpty16(s,sys)||x.posts.length>=2+Math.floor(polLevel(s)/2))return false;
 if(s.explore16.some(y=>y&&(y.posts.some(q=>q.sys===sys)||y.building?.sys===sys)))return false;
 const bases=surveyBases16(s,r),range=polRange(r.tech,r.race==='Lutrine')*1.5;
 if(!bases.length||surveyClosest16(s,bases,sys).d<range*.50)return false;
 // A station must open a new destination outside the present network.
 return s.stars.some(z=>z.id!==5&&!x.visited.includes(z.id)&&
  (s.stars[sys].worm===z.id||dist(s,sys,z.id)<=range)&&surveyClosest16(s,bases,z.id).d>range)
}
function surveyDestination16(s,r,x,bases,range){
 const here=x.ship.sys,seen=new Set(x.visited),v=s.stars[here];
 const local=surveyClosest16(s,bases,here);
 if(local.d>range+1e-8&&v.worm===null)return local.sys;
 let pick=null,score=-Infinity;
 for(const z of s.stars){
  if(z.id===5||z.id===here||seen.has(z.id))continue;
  const tunnel=v.worm===z.id;
  if(!tunnel&&surveyClosest16(s,bases,z.id).d>range+1e-8)continue;
  const d=tunnel?1:dist(s,here,z.id);
  // The pilot knows only the star map. Nearby radio traffic attracts
  // attention only within scanner range, never across the whole galaxy.
  const received=d<=4&&surveyLocal16(s,z.id);
  const center=Math.hypot(z.x-14,z.y-9)*pc11(s);
  const value=(received?15:0)+(z.spectral==='Yellow'?1:0)+(tunnel?2:0)-.92*d-.52*center+surveyHash15(s.seed,r.id*91+z.id)%500/800;
  if(value>score){pick=z.id;score=value}
 }
 if(pick!==null)return pick;
 if(v.worm!==null&&local.d>range+1e-8)return v.worm;
 return bases.includes(here)?null:local.sys
}
function advanceExplore16(s){
 if(!s.explore16)return;
 for(const r of s.rivals){
  if(r.eliminated16){eliminateExplore16(s,r);continue}
  const x=s.explore16[r.id];if(!x)continue;
  if(x.link&&x.link.until<s.turn)x.link=null;
  x.posts=x.posts.filter(p=>surveyEmpty16(s,p.sys));
  surveyConvoy16(s,r,x);
  for(const i of flags14(s,r))if(!x.visited.includes(i))x.visited.push(i);
  const range=polRange(r.tech,r.race==='Lutrine')*1.5;
  if(!range)continue;
  const bases=surveyBases16(s,r);if(!bases.length&&!x.ship)continue;
  if(!x.ship){
   if(r.production<35||r.bc<5)continue;
   r.production-=35;r.bc-=5;x.ship=surveyVessel16(bases[0],s.turn)
  }
  const f=x.ship;
  if(f.to!==null){
   if(--f.left>0)continue;
   x.ship=surveyVessel16(f.to,s.turn);visitSurvey16(s,r,x);continue
  }
  if(surveyLocal16(s,f.sys))visitSurvey16(s,r,x);
  if(x.building){
   if(!surveyEmpty16(s,f.sys)){
    if(s.stars[f.sys].known)logEvent(s,'Survey station abandoned','The new settlement at '+s.stars[f.sys].name+' took priority. The survey crew struck camp.',f.sys,'survey16');
    x.building=null
   }else if(s.turn>=x.building.ready){
    x.posts.push({sys:f.sys,turn:s.turn});x.building=null;
    if(s.stars[f.sys].known)logEvent(s,'Fuel depot at '+s.stars[f.sys].name,(r.met?r.name:'A foreign survey service')+' has opened an orbital refuelling station. Open the scanner for details.',f.sys,'survey16')
   }else continue
  }
  if(r.production>=60&&r.bc>=15&&surveyMayBuild16(s,r,x,f.sys)){
   r.production-=60;r.bc-=15;x.building={sys:f.sys,ready:s.turn+2};
   if(s.stars[f.sys].known)logEvent(s,'Construction at '+s.stars[f.sys].name,'A survey crew is fitting out a refuelling station. An earlier settlement or outpost would take priority.',f.sys,'survey16');
   continue
  }
  if(!bases.length)continue;
  const to=surveyDestination16(s,r,x,bases,range);
  if(to!==null&&to!==f.sys)x.ship=surveyLeg16(s,f.sys,to,surveySpeed16(r))
 }
}
function surveyRadius16(s){
 return s.tech.includes('sensors')?8:s.tech.includes('neutron')?5:s.tech.includes('navigator')?4:s.tech.includes('scanner')?3:2
}
function exploreTraffic16(s){
 if(!s.explore16)return [];
 const eyes=[...new Set([...s.colonies.map(c=>s.worlds[c.id].sys),...s.outposts.map(i=>s.worlds[i].sys)])].map(i=>s.stars[i]);
 for(const f of s.ships)if(f.type!=='base')eyes.push(fleetPos(s,f));
 const radius=surveyRadius16(s),rows=[],omni=omni13(s);
 for(const r of s.rivals){
  const x=s.explore16[r.id];
  if(!x||r.eliminated16)continue;
  const item=(kind,f)=>{
   const sys=f.sys,to=f.to??null;
   let pos=s.stars[sys];
   if(to!==null){
    const b=s.stars[to],frac=1-f.left/f.total;
    if(!f.worm&&typeof terrainAt16==='function')pos=terrainAt16(s,pos,b,f.speed,frac);
    else pos={x:pos.x+(b.x-pos.x)*frac,y:pos.y+(b.y-pos.y)*frac}
   }
   const d=eyes.reduce((v,e)=>Math.min(v,pc11(s)*Math.hypot(pos.x-e.x,pos.y-e.y)),Infinity);
   if(!omni&&!r.ally&&d>radius+1e-8)return;
   // Project only what the player can see. Unidentified traces expose
   // neither the pilot, a hidden origin nor the destination of the journey.
   const publicId=r.met||omni?r.id:null;
   const loc=to===null&&(s.stars[sys].known||s.stars[sys].scanned||omni)?sys:null;
   const tracked=to!==null&&(r.ally||omni||surveyLocal16(s,to)||s.tech.includes('sensors')&&s.stars[to].known);
   rows.push({kind,id:publicId,sys:loc,to:tracked?to:null,flying:to!==null,left:tracked?f.left:0,
    pos:{x:pos.x,y:pos.y},distance:d,ready:kind==='works'?f.ready:null})
  };
  if(x.ship)item(x.building?'works':'survey',x.building||x.ship);
  if(x.convoy&&x.convoy.wid===r.target&&x.convoy.left>0&&x.convoy.to!==x.convoy.sys)item('convoy',x.convoy);
  for(const p of x.posts)if(surveyEmpty16(s,p.sys))item('depot',p)
 }
 return rows
}
function fieldOffer16(s,id,sys=null){
 const r=Number.isInteger(id)&&s.rivals[id],x=r&&s.explore16?.[r.id];
 if(!x||r.eliminated16||!r.met||r.war||polClosed13(s)||polStatus(s,r)<-30)return null;
 if(sys!==null){
  if(!Number.isSafeInteger(sys)||!s.stars[sys]?.known||!explorePorts16(s,r).includes(sys)||!exploreTraffic16(s).some(q=>q.kind==='depot'&&q.id===id&&q.sys===sys))return null;
  if(r.target!==null&&s.worlds[r.target].sys===sys)return null;
  return {kind:'depot',wid:s.stars[sys].worlds[0],cost:r.ally?45:r.pact?60:80}
 }
 if(x.ready>s.turn)return null;
 const list=x.visited.filter(i=>!s.stars[i].scanned&&!s.stars[i].known&&i!==r.home&&i!==5);
 if(!list.length)return null;
 const distances=new Map(list.map(i=>[i,fleetNearest(s,i).reach]));
 list.sort((a,b)=>distances.get(a)-distances.get(b)||a-b);
 const ids=list.slice(0,3);
 return {kind:'chart',ids,cost:ids.length*(r.ally?3:r.trade!==null?5:8)}
}
function buySurvey16(s,id,sys=null){
 if(!polAllow(s,id))return false;
 const q=fieldOffer16(s,id,sys);
 if(!q||s.bc<q.cost)return false;
 const x=s.explore16[id],r=s.rivals[id];
 s.bc-=q.cost;r.bc+=q.cost;
 if(q.kind==='chart'){
  for(const i of q.ids)s.stars[i].scanned=true;
  x.sold+=q.ids.length;x.ready=s.turn+8;
  logEvent(s,'Survey charts from '+r.name,'The treasury paid '+q.cost+' BC for stellar data on '+q.ids.map(i=>s.stars[i].name).join(', ')+'. A visit is still required to survey planets and collect discoveries.',null,'survey16')
 }else{
  x.posts=x.posts.filter(p=>p.sys!==sys);s.outposts.push(q.wid);
  logEvent(s,'A new port at '+s.stars[sys].name,r.name+' transferred its depot to our survey service for '+q.cost+' BC. Our ships can now refuel at '+s.worlds[q.wid].name+'.',sys,'survey16');
  meetRivals(s)
 }
 return true
}
function validExplore16(s){
 if(!s.realm16)return s.explore16===undefined;
 if(!Array.isArray(s.explore16)||s.explore16.length!==s.rivals.length)return false;
 const n=(a,lo,hi)=>Number.isSafeInteger(a)&&a>=lo&&a<=hi,star=i=>n(i,0,s.stars.length-1);
 const posts=new Set();
 const ship=f=>f&&star(f.sys)&&n(f.launch,1,s.turn)&&typeof f.worm==='boolean'&&
   (f.to===null?f.left===0&&f.total===0&&f.speed===0&&!f.worm:
    star(f.to)&&n(f.total,1,128)&&n(f.left,1,f.total)&&n(f.speed,1,9)&&(!f.worm||s.stars[f.sys].worm===f.to));
 return s.rivals.every(r=>{
  const x=s.explore16[r.id];
  if(r.eliminated16)return x===null;
  if(!x||!Array.isArray(x.visited)||x.visited[0]!==r.home||x.visited.length>s.stars.length||!x.visited.every(star)||new Set(x.visited).size!==x.visited.length)return false;
  if(!n(x.sold,0,s.stars.length)||!n(x.ready,0,s.turn+8)||!Array.isArray(x.posts)||x.posts.length>4)return false;
  if(x.ship!==null&&(!ship(x.ship)||!x.visited.includes(x.ship.sys)||x.ship.sys===x.ship.to||x.ship.to!==null&&x.ship.launch+x.ship.total!==s.turn+x.ship.left))return false;
  if((x.convoy===null)!==(r.target===null))return false;
  if(x.convoy!==null){
   const q=x.convoy;
   if(!ship(q)||q.wid!==r.target||q.launch!==r.departed||q.launch+q.total!==r.eta||q.left!==r.eta-s.turn||!n(q.wid,0,s.worlds.length-1)||s.worlds[q.wid].sys!==q.to)return false
  }
  if(x.building!==null&&(!x.building||x.ship?.to!==null||x.building.sys!==x.ship.sys||!n(x.building.ready,s.turn,s.turn+2)))return false;
  if(x.link!==null&&(!x.link||!x.ship||!x.visited.includes(x.link.sys)||!s.stars[x.link.sys].known||!n(x.link.until,Math.max(7,s.turn),s.turn+5)))return false;
  for(const p of x.posts){
   if(!p||p.sys===5||!x.visited.includes(p.sys)||!n(p.turn,1,s.turn)||posts.has(p.sys))return false;
   posts.add(p.sys)
  }
  return true
 })
}
