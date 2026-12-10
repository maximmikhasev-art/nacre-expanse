// Fleet orders, range and upkeep adapted from the supplied manual, pp. 33,
// 42–43, 117, 125, 146 and 149. The three commands and AI priorities are local.
// r.patrol is the first command and owns the permanent imperial hull counter.
const mission18={watch:'Home watch',escort:'Convoy escort',post:'Depot patrol',relief:'Relief mission',visit:'Allied visit',claim:'Disputed colony',border:'Frontier patrol',siege:'Blockade',recall:'Returning to port',reserve:'Awaiting ships',rally:'Reinforcing another fleet'};
function fleets18(r){return r?.patrol?[r.patrol,...(r.armada18||[])]:[]}
function shipsAt18(r,sys){return fleets18(r).filter(p=>p.to===null&&p.sys===sys).flatMap(p=>p.units)}
function fleetCount18(r,sys){return shipsAt18(r,sys).length}
function rivalsHere18(r,sys){return fleets18(r).filter(p=>p.units.length&&p.to===null&&p.sys===sys)}
function fleetWord18(p){return ['First Fleet','Second Fleet','Third Fleet'][p.id18]||'Fleet'}
function fleetSupply18(s,r){
 const count=Object.keys(r.pops),info=s.explore16?.[r.id];
 const extra=r.tech.includes('comm')?3:r.tech.includes('comm2')?2:r.tech.includes('comm1')?1:0;
 const bases=count.reduce((n,id)=>n+(s.industry17?.sites[id]?.built.includes('starbase')?1+extra:0),0);
 const total=5+bases+(r.race==='Cairren'?2*count.length:0);
 const cap=total+(baseGov13(r)==='Dictatorship'&&r.tech.includes('government')?Math.floor(total/2):0);
 const used=fleets18(r).reduce((a,p)=>a+p.units.reduce((x,u)=>x+1+u.tier,0),0)+Number(!!info?.ship)+Number(!!info?.convoy);
 return {used,cap,fee:10*Math.max(0,used-cap)}
}
function initArmada18(s){
 for(const r of s.rivals){
  Object.assign(r.patrol,{id18:0,task18:r.patrol.units.length?'watch':'reserve',speed18:0});
  r.armada18=[1,2].map(i=>({id18:i,task18:'reserve',sys:r.home,to:null,speed18:0,total:0,left:0,units:[],reports:0,until:s.turn+(i===1?2:9),lock:0,recall:0}));
  r.yard18={built:r.patrol.serial,spent:0,lost:0,discharged:0,launched:0};
 }
}
function eliminateArmada18(s,r){
 for(const p of fleets18(r)){
  Object.assign(p,{units:[],sys:r.home,to:null,total:0,left:0,speed18:0,lock:0,task18:'reserve'})
 }
 r.yard18.discharged=r.patrol.serial-r.yard18.lost
}
function fleetVisible18(s,r,p){
 if(!p||!p.units.length||r.eliminated16||!r.met&&!omni13(s))return false;
 if(omni13(s)||r.ally)return true;
 if(p.to!==null)return fleetOwnPort(s,p.to)||s.stars[p.sys].known&&s.stars[p.to].known;
 return s.stars[p.sys].known||fleetOwnPort(s,p.sys)
}
function fleetBerth18(s,r,from){
 const sites=flags14(s,r);
 return sites.includes(r.home)?r.home:surveyClosest16(s,sites,from).sys
}
function fleetTo18(s,r,p,to,task){
 if(p.to!==null||!p.units.length||!s.stars[to])return false;
 p.task18=task;
 if(p.sys===to){p.until=s.turn+3;return true}
 const trip=surveyLeg16(s,p.sys,to,surveySpeed16(r));
 p.to=to;p.total=p.left=trip.total;p.speed18=trip.speed;
 if(r.met&&r.war&&fleetOwnPort(s,to))logEvent(s,'Traffic at '+s.stars[to].name,r.race+' '+fleetWord18(p)+' is due in '+p.left+' turn'+(p.left===1?'':'s')+'. Review the local fleet or contact the embassy.',to,'border');
 return true
}
function fleetRecall18(s,r,p){
 if(!p.units.length)return false;
 const home=fleetBerth18(s,r,p.sys);if(home===null)return false;
 p.task18='recall';
 // A truce reverses the time already travelled, preserving the position.
 if(p.to===home)return true;
 if(p.to!==null&&p.left!==p.total){
  const old=p.sys;p.sys=p.to;p.to=old;p.left=p.total-p.left;return true
 }
 p.to=null;p.total=p.left=p.speed18=0;
 return fleetTo18(s,r,p,home,'recall')
}
function departFleet18(s,r,id){
 const p=fleets18(r)[id];
 if(!Number.isInteger(id)||!p||s.rivals[r.id]!==r||!r.met||s.battle||s.council.pending||s.over||p.to!==null||!p.units.length||r.war||p.recall>s.turn||!fleetOwnPort(s,p.sys)||p.sys===fleetBerth18(s,r,p.sys))return false;
 const sys=p.sys,temper=cultureTemper18(s,r),bar=temper==='suspicious'?22:temper==='conciliatory'?0:10;
 const yes=r.ally||r.pact||polStatus(s,r)>=bar||orbit11(s,sys).ships.length>p.units.length;
 p.recall=s.turn+10;
 if(yes){fleetRecall18(s,r,p);p.until=p.recall}else r.base=polBound(r.base-3);
 logEvent(s,r.race+' · '+fleetWord18(p),yes?'The admiral agrees to leave '+s.stars[sys].name+'. The order applies only to this fleet.':'The admiral declines. Relations fall by three. We may ask this fleet again in ten turns.',sys,'border');return true
}
function fleetSite18(s,r,p,sites){
 const places=sites.filter(sys=>industryYard17(s,r,sys)!==null);
 if(!places.length)return null;
 if(p.units.length)return places.includes(p.sys)?p.sys:null;
 return places.sort((a,b)=>fleetCount18(r,a)-fleetCount18(r,b)||Number(industryYard17(s,r,b,true)!==null)-Number(industryYard17(s,r,a,true)!==null)||a-b)[0]
}
function outfit18(s,r,p,sites){
 if(p.units.length>=3||p.to!==null||p.until>s.turn||r.yard18.launched===s.turn||r.production<60)return;
 const first=p.units.length===0,level=polLevel(s),n=Object.keys(r.pops).length,doctrine=cultureDoctrine18(s,r);
 const war=!!r.war||s.courts16.pairs.some(q=>(q.a===r.id||q.b===r.id)&&q.war);
 if(first&&p.id18===1&&s.start!=='Advanced'&&n<2&&!war)return;
 if(first&&p.id18===2&&(n<3||!war&&n<5&&doctrine!=='security'))return;
 if(!first&&(!war||p.units.length>=1+Number(n>=2||level>=3)+Number(n>=5&&level>=2)||s.turn<10))return;
 const supply=fleetSupply18(s,r),spare=supply.cap-supply.used;
 const credit=war&&r.bc>180&&supply.fee===0?1:0;
 if(spare+credit<1&&fleets18(r).some(q=>q.units.length))return;
 const sys=fleetSite18(s,r,p,sites);if(sys===null)return;
 const tier=Math.min(patrolTier14(r),Math.max(0,spare+credit-1),industryYard17(s,r,sys,true)===null?1:5);
 const price=60+tier*22,protectedFunds=war||p.id18===0?0:n<2?190:40;
 if(r.production<price+protectedFunds)return;
 r.production-=price;r.yard18.spent+=price;r.yard18.launched=s.turn;
 if(first){p.sys=sys;p.task18='watch'}
 p.units.push({id:++r.patrol.serial,tier});p.until=s.turn+2;r.yard18.built++;
 if(r.met&&fleetVisible18(s,r,p)&&r.war)logEvent(s,r.race+' · '+fleetWord18(p),'A new vessel has joined the fleet at '+s.stars[sys].name+'.',sys,'border')
}
function pickOrder18(s,r,p,sites,ports){
 const priority=cultureDoctrine18(s,r),defence=priority==='security',trade=priority==='commerce';
 const home=fleetBerth18(s,r,p.sys),reach=courtReach16(r);
 if(p.recall>s.turn||!ports.includes(p.sys)&&surveyClosest16(s,ports,p.sys).d>reach)return [home,'recall'];
 const others=fleets18(r).filter(q=>q!==p&&q.units.length),assigned=sys=>others.some(q=>(q.to??q.sys)===sys);
 const options=[];
 function offer(sys,task,score,repeat=28){
  if(!Number.isInteger(sys)||sys===5&&!sites.includes(5)||!sites.includes(sys)&&!ports.includes(sys)&&surveyClosest16(s,ports,sys).d>reach+1e-8)return;
  const value=score-(assigned(sys)?repeat:0)-Math.min(8,courtDist16(s,p.sys,sys))+(sys===p.sys?0:2);
  options.push([sys,task,value])
 }
 const relay=s.frontier21?.rival;
 if(relay&&relay.id===r.id&&relay.work>=Math.floor(PROJECTS.portal.cost/2))offer(s.worlds[relay.wid].sys,'rally',111,6);
 for(const sys of sites){
  if(r.war&&onWatch14(s,sys))offer(sys,'relief',117,14);
  if(s.frontier24&&r.war&&s.ships.some(f=>f.to===sys&&f.left<=3&&militaryRating20(f)>=8))offer(sys,'relief',109,26);
  if(s.courts16.pairs.some(q=>q.war&&(q.a===r.id||q.b===r.id)&&inOrbit14(s.rivals[q.a===r.id?q.b:q.a],sys)))offer(sys,'relief',102,34);
  offer(sys,sys===home?'watch':'border',sys===home?(p.id18===0?68:40):51+(p.id18===1?7:0)+(sys===p.sys?0:7))
 }
 for(const q of s.courts16.pairs){
  if(!q.war||q.a!==r.id&&q.b!==r.id)continue;
  if(q.claim)offer(s.worlds[q.claim.wid].sys,'claim',q.claim.by===r.id?91:107,22);
  const other=s.rivals[q.a===r.id?q.b:q.a];
  for(const sys of flags14(s,other))offer(sys,'claim',61+(defence?16:0)+(p.id18===2?10:0))
 }
 if(r.war){
  const signal=s.frontier21&&s.relay20.port!==null?relayStatus20(s,s.relay20.port):null;
  const support=new Set(s.frontier24&&signal?.stationTargets.length?signal.stationTargets:signal?.guarded||[]);
  const launch=signal?s.worlds[s.relay20.port].sys:null;
  for(const c of s.colonies){
   const sys=s.worlds[c.id].sys;
   const committed=s.frontier21&&(support.has(sys)||sys===launch);
   const defence=s.frontier21?Math.min(26,armedOrbit20(s,sys)):0;
   // Support worlds and logistics hubs are high-priority targets when reachable.
   // A stronger local screen may cost more than the supply disruption warrants.
   const supplyHub=s.frontier21&&(c.built.includes('starbase')||c.pop>=7000)?7:0;
   offer(sys,'siege',83+polLevel(s)*3+(p.id18===2?8:0)+Number(committed)*32+supplyHub-defence,committed?12:30)
  }
 }else if(r.ally)for(const c of s.colonies)offer(s.worlds[c.id].sys,'visit',trade?64:50);
 if(r.target!==null)offer(s.worlds[r.target].sys,'escort',trade?88:72);
 for(const sys of explorePorts16(s,r))offer(sys,'post',priority==='frontier'?75:54);
 const x=s.explore16[r.id];
 if(p.id18&&x?.ship)offer(x.ship.to??x.ship.sys,'border',priority==='science'?69:57);
 if(p.id18&&x?.visited.length){
  const k=(Math.floor(s.turn/5)+r.id+p.id18)%x.visited.length;
  offer(x.visited[k],'border',priority==='frontier'?66:53)
 }
 return options.sort((a,b)=>b[2]-a[2]||a[0]-b[0])[0]||[home,'watch']
}
function armadaMoves18(s){
 if(s.over)return;
 for(const r of s.rivals){
  if(r.eliminated16||!courtReach16(r))continue;
  const sites=flags14(s,r),ports=[...new Set([...sites,...surveyBases16(s,r)])];
  if(!sites.length)continue;
  for(const p of fleets18(r)){
   if(p.to!==null){
    if(--p.left)continue;
    p.sys=p.to;p.to=null;p.total=0;p.speed18=0;p.until=Math.max(p.until,s.turn+2);
    if(p.task18==='recall'&&p.sys!==fleetBerth18(s,r,p.sys)){fleetRecall18(s,r,p);continue}
    if(r.met&&(fleetOwnPort(s,p.sys)||r.war&&onWatch14(s,p.sys)))logEvent(s,r.race+' · '+fleetWord18(p),'The fleet has arrived at '+s.stars[p.sys].name+'. '+(r.war?(isBlockaded14(s,p.sys)?'The port is now closed.':'Your ships can contest the orbit.'):'The visit is peaceful.'),p.sys,'border');
    continue
   }
   if(p.lock>s.turn||p.until>s.turn)continue;
   if(p.units.length&&r.war&&(onWatch14(s,p.sys)||fleetOwnPort(s,p.sys))&&
     (!s.frontier24||armedOrbit20(s,p.sys)>=8||s.realm16.threats.some(t=>t.rid===r.id&&s.worlds[t.wid].sys===p.sys)))continue;
   outfit18(s,r,p,sites);
   if(!p.units.length||p.until>s.turn)continue;
   const [to,task]=pickOrder18(s,r,p,sites,ports);fleetTo18(s,r,p,to,task)
  }
 }
 foreignClashes18(s)
}
function defeatAt18(s,r,p){
 p.until=s.turn+Math.max(5,10-polLevel(s));p.sys=fleetBerth18(s,r,p.sys)??r.home;
 p.to=null;p.total=p.left=p.speed18=0;p.task18='reserve'
}
function foreignClashes18(s){
 for(const pair of s.courts16.pairs){
  if(!pair.war)continue;
  const a=s.rivals[pair.a],b=s.rivals[pair.b];if(a.eliminated16||b.eliminated16)continue;
  for(const sys of new Set(fleets18(a).filter(p=>p.units.length&&p.to===null).map(p=>p.sys))){
   const aa=rivalsHere18(a,sys),bb=rivalsHere18(b,sys);
   if(!bb.length||[...aa,...bb].some(p=>p.lock>s.turn)||onWatch14(s,sys)||fleetOwnPort(s,sys))continue;
   const rate=team=>team.reduce((v,p)=>v+p.units.reduce((n,u)=>n+1+u.tier,0),0);
   const chance=surveyHash15(s.seed,s.turn*3821+pair.a*221+pair.b*71+sys)%100;
   const [loser,group]=chance<100*rate(aa)/(rate(aa)+rate(bb))?[b,bb]:[a,aa];
   const p=group.at(-1);p.units.pop();loser.yard18.lost++;
   for(const q of [...aa,...bb]){q.reports++;q.lock=s.turn+1}
   if(!p.units.length)defeatAt18(s,loser,p);
   if(courtKnown16(s,pair)&&s.stars[sys].known)courtNote16(s,pair,'Fleets meet at '+s.stars[sys].name,loser.race+' '+fleetWord18(p)+' lost a vessel.'+(inOrbit14(loser,sys)?' The orbit remains contested.':' The orbit has changed hands.'),sys)
  }
 }
}
function advanceArmada18(s){
 // Movement was resolved at the frontier phase, before checking ground access.
 // A late colony transfer or disbanded government may change the list of ports.
 for(const r of s.rivals){
  if(r.eliminated16){eliminateArmada18(s,r);continue}
  if(r.bc!==0||!fleetSupply18(s,r).fee)continue;
  const p=fleets18(r).reverse().find(q=>q.to===null&&q.units.length&&q.lock<=s.turn&&courtWorlds14(s,r,q.sys).length&&!onWatch14(s,q.sys));
  if(!p||fleets18(r).reduce((n,p)=>n+p.units.length,0)<2)continue;
  p.units.pop();r.yard18.discharged++;
  if(!p.units.length)defeatAt18(s,r,p)
 }
}
function encounterArmada18(s,r,sys=null){
 if(!r||r.eliminated16||!r.met||!r.war||s.over||s.council.pending)return null;
 if(sys===null)sys=fleets18(r).find(p=>p.units.length&&p.to===null&&onWatch14(s,p.sys)&&rivalsHere18(r,p.sys).every(q=>q.lock<=s.turn))?.sys;
 if(!Number.isInteger(sys)||!s.stars[sys]||!onWatch14(s,sys))return null;
 const gathered=rivalsHere18(r,sys);if(!gathered.length||gathered.some(p=>p.lock>s.turn))return null;
 const level=polLevel(s),roster=gathered.flatMap(p=>p.units);
 return {sys,title:s.stars[sys].name+' · '+r.race+' '+gathered.map(fleetWord18).join(' + '),ships:roster.map(u=>({
  name:r.race+' '+['Voyager','Envoy','Mariner','Wayfarer'][(u.id-1)%4]+' '+u.id,
  hp:7+level+u.tier*4,power:2+Math.floor(level/3)+u.tier,pace:2+Number(u.tier>=2||r.race==='Lutrine')
 }))}
}
function finishArmada18(s,id,b){
 const r=s.rivals[id],sys=b.sys,roster=shipsAt18(r,sys);
 const lost=new Set(b.units.filter(u=>u.enemy&&!u.hp).map(u=>roster[-u.id-1].id));
 for(const p of rivalsHere18(r,sys)){
  p.units=p.units.filter(u=>!lost.has(u.id));p.reports++;p.lock=s.turn+1;
  if(!p.units.length)defeatAt18(s,r,p)
 }
 r.yard18.lost+=lost.size;
 let note='';
 if(b.done==='Withdrew'){
  const sites=s.stars.filter(z=>z.id!==sys&&fleetOwnPort(s,z.id)&&!inOrbit14(r,z.id)).sort((a,b)=>dist(s,sys,a.id)-dist(s,sys,b.id));
  for(const u of b.units.filter(q=>!q.enemy&&q.hp)){
   const dest=sites.find(z=>route(s,u.id,z.id).ok);
   if(dest&&sendShip(s,u.id,dest.id)){const f=s.ships.find(x=>x.id===u.id);f.underway=true;f.retreat14=s.turn}
  }
  note=' Surviving ships with a safe route are returning to port.'
 }
 if(blockadedRival14(s,r,sys))note+=' The opposing colony is cut off.';
 if(isBlockaded14(s,sys))note+=' Check local food imports.';
 logEvent(s,s.stars[sys].name+' · '+b.done,r.race+' losses in this orbit · '+lost.size+'.'+note,sys,'border');return true
}
function validArmada18(s){
 if(!s.horizon18)return true;
 const n=(v,max=1e9)=>Number.isSafeInteger(v)&&v>=0&&v<=max,star=i=>n(i,s.stars.length-1);
 return s.rivals.every(r=>{
  const y=r.yard18;
  if(!Array.isArray(r.armada18)||r.armada18.length!==2||!y||!n(y.built)||!n(y.discharged)||!n(y.lost)||y.built!==r.patrol.serial||!n(y.spent,1e12)||!n(y.launched,s.turn))return false;
  const ids=new Set();
  for(const [i,p] of fleets18(r).entries()){
   if(!p||p.id18!==i||!star(p.sys)||!Object.hasOwn(mission18,p.task18)||!n(p.total,64)||!n(p.left,p.total)||!n(p.speed18,9)||!n(p.until,s.turn+50)||!n(p.lock,s.turn+1)||!n(p.recall,s.turn+20)||!n(p.reports,s.turn)||!Array.isArray(p.units)||p.units.length>3)return false;
   if(!p.units.length!==(p.task18==='reserve')||r.eliminated16&&p.units.length)return false;
   if(p.to===null?(p.total||p.left||p.speed18):(!star(p.to)||p.to===p.sys||!p.speed18||!p.left||!p.units.length))return false;
   for(const u of p.units){
    if(!u||!n(u.id,y.built)||!u.id||ids.has(u.id)||!n(u.tier,patrolTier14(r)))return false;
    ids.add(u.id)
   }
  }
  return ids.size+y.lost+y.discharged===y.built
 })
}
function armadaOpening18(){
 const s=newGame(1,'Valei','Advanced','Small','Average',5,'Average',true,null,false,{realm:true,epoch:true,horizon:true,events:false,antarans:false});
 const ok=v=>{if(!v)throw Error('The divided watch · invalid order on turn '+s.turn)};
 while(s.turn<6)ok(nextTurn(s));
 const r=s.rivals[2];
 ok(sendShip(s,4,0));ok(sendShip(s,5,r.home));ok(declareWar14(s,r));
 while(s.turn<9)ok(nextTurn(s));
 ok(rivalInfo14(s,r.id,r.home));ok(rivalInfo14(s,r.id,0));ok(validGame(s));return s
}
