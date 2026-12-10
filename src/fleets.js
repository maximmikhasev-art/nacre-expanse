// Expedition records keep the ship's actual position distinct from the nearest
// refuelling point. See the manual, PDF pp. 30, 32–33, 56, 69 and 76–77.
const fleetClasses={scout:'Scout',ship:'Colony Ship',outpost:'Outpost Ship',base:'Colony Base'};
const fleetRegistry={
 scout:['Kestrel','Peregrine','Petrel','Ibis','Merlin','Swift','Osprey','Lapwing'],
 ship:['Mayflower','Endeavour','Argo','Horizon','Odyssey','Mariner','Dawn','Bounty'],
 outpost:['Beacon','Lantern','Wayfarer','Watchman','Haven','Compass','Lighthouse']
};
function initFleets(s){
 s.ships=[];s.outposts=[];s.shipNext=1;s.shipCounts={scout:0,ship:0,base:0,outpost:0};
 if(s.start!=='Pre-Warp'){addShip(s,'scout',0);addShip(s,'scout',0);addShip(s,'ship',0)}
}
function addShip(s,type,sys){
 if(!Number.isInteger(sys)||!s.stars[sys]||!Object.hasOwn(fleetClasses,type))return false;
 const names=fleetRegistry[type],n=s.shipCounts[type]++;
 const name=names?names[n%names.length]+(n>=names.length?' '+(1+Math.floor(n/names.length)):''):s.stars[sys].name+' Base '+(1+n);
 const ship={id:s.shipNext++,name,type,sys,to:null,left:0,total:0,built:s.turn,ax:null,ay:null,underway:false,via:'',visited:0};
 if(type==='scout'&&s.designs)ship.design=dockScout(s);
 if(s.epoch17&&type==='scout')initCrew17(s,ship);
 s.ships.push(ship);return ship;
}
function fleetCommand(s){
 const used=s.ships.reduce((n,f)=>n+dockCP(f),0)+(s.realm16?.boats.length||0);
 const bonus=s.tech.includes('comm')?3:s.tech.includes('comm2')?2:s.tech.includes('comm1')?1:0;
 const bases=s.colonies.reduce((n,c)=>n+(ecBase(c)?ecBase(c)+bonus:0),0);
 const officers=typeof polOfficerCP==='function'?polOfficerCP(s):0;
 const standard=5+bases+officers+(!s.custom&&s.race==='Cairren'?2*s.colonies.length:0);
 const imperium=baseGov13(s)==='Dictatorship'&&s.tech.includes('government')?Math.floor(standard/2):0;
 const total=standard+imperium;
 return {used,total,bases,officers,bonus,imperium,fee:10*Math.max(0,used-total)};
}
function fuelRange(s){return s.tech.includes('range4')?99:s.tech.includes('range3')?12:s.tech.includes('range2')?9:s.tech.includes('range')?6:4}
function fleetSpeed(s){const bonus=fold13(s);if(bonus&&!s.tech.includes('drive'))return 1;for(let i=5;i>=1;i--)if(s.tech.includes(i===1?'speed':'speed'+i))return 2+i+bonus;return 2+bonus}
function shipRange(s,f){return f?dockRange(s,f):fuelRange(s)}
function fleetCanOrder(s,f){
 if(f.recalled16||f.retreat14===s.turn)return false;
 if(!f.underway||s.tech.includes('comm'))return true;
 const d=s.tech.includes('comm2')?6:s.tech.includes('comm1')?3:0;
 if(!d)return false;
 const p=fleetPos(s,f);
 return s.stars.some(z=>hasPort(s,z.id)&&pc11(s)*Math.hypot(z.x-p.x,z.y-p.y)<=d+1e-8)
}
function fleetOwnPort(s,sys){return !!s.stars[sys]?.worlds.some(i=>s.worlds[i].owner==='me')}
function hasPort(s,sys){
 if(!Number.isInteger(sys)||!s.stars[sys])return false;
 return s.stars[sys].worlds.some(i=>{
  const owner=s.worlds[i].owner;
  return owner==='me'||s.outposts.includes(i)||(Number.isInteger(owner)&&s.rivals[owner]?.ally);
 });
}
function fleetPos(s,ship){
 const a=s.stars[ship.sys];
 if(ship.to===null||!ship.total)return {x:a.x,y:a.y};
 if(ship.nav16&&s.terrain16){
  const course=terrainCourse16(s,ship);
  if(course&&!course.blocked)return terrainSample16(s,course,ship.total-ship.left).p
 }
 const b=s.stars[ship.to],ratio=ship.left/ship.total;
 return {x:b.x+((ship.ax??a.x)-b.x)*ratio,y:b.y+((ship.ay??a.y)-b.y)*ratio};
}
function fleetNearest(s,to){
 let port=null,reach=Infinity;
 for(const p of s.stars)if(hasPort(s,p.id)){
  const d=dist(s,p.id,to);if(d<reach){port=p.id;reach=d}
 }
 return {port,reach};
}
function route(s,shipId,toSys,allowNavigator=true){
 const f=s.ships.find(x=>x.id===shipId),star=s.stars[toSys];
 const bad={ok:false,turns:0,distance:0,reason:'No such destination.',port:null,reach:Infinity,range:0,worm:false};
 if(!f||!Number.isInteger(toSys)||!star)return bad;
 const {port,reach}=fleetNearest(s,toSys),range=shipRange(s,f),p=fleetPos(s,f);
 const distance=pc11(s)*Math.hypot(star.x-p.x,star.y-p.y);
 const worm=!f.underway&&s.stars[f.sys].worm===toSys;
 const gate=!worm&&!f.underway&&(s.tech.includes('gate')||s.tech.includes('stargate'))&&fleetOwnPort(s,f.sys)&&fleetOwnPort(s,toSys);
 const instant=gate&&s.tech.includes('stargate'),speed=fleetSpeed(s)+(gate?3:0);
 let reason='';
 if(f.type==='base')reason='A Colony Base can only settle its own system.';
 else if(f.recalled16)reason='Fuel access lost. Return to port is compulsory.';
 else if(f.retreat14===s.turn)reason='Withdrawing to a friendly port. Await departure.';
 else if(!fleetCanOrder(s,f))reason='No communication in hyperspace. Await arrival.';
 else if(f.to===toSys)reason='This course is already set.';
 else if(!f.underway&&f.sys===toSys)reason='Already in orbit.';
 else if(!worm&&reach>range+1e-8)reason='Beyond range. A port must be within '+range+' pc of this star.';
 if(s.terrain16&&!worm&&!instant&&!reason){
  const trip=terrainTravel16(s,p,star,speed,s.terrain16.policy,allowNavigator&&hasNavigator16(s,f));
  if(trip.blocked)reason='No clear approach from this position. Wait for the ship to leave the gravity well.';
  return {...trip,ok:!reason,reason,port,reach,range,worm,gate,instant}
 }
 return {ok:!reason,reason,turns:worm||instant?1:Math.max(1,Math.ceil((distance-1e-9)/speed)),distance,port,reach,range,worm,gate,instant,speed};
}
function sendShip(s,shipId,toSys,allowNavigator=true){
 if(s.battle||s.council?.pending)return false;
 const r=route(s,shipId,toSys,allowNavigator);if(s.over||!r.ok)return false;
 const f=s.ships.find(x=>x.id===shipId),p=fleetPos(s,f);
 delete f.plan;delete f.refit27;delete f.refitAt27;f.ax=p.x;f.ay=p.y;f.to=toSys;f.left=f.total=r.turns;f.via=r.worm?'Wormhole':r.instant?'Star gate':r.gate?'Jump gate':'Hyperspace';
 rememberCourse16(s,f,r);
 return true;
}
function cancelCourse(s,shipId){
 if(s.battle||s.council?.pending)return false;
 const f=s.ships.find(x=>x.id===shipId);
 if(s.over||!f||f.to===null||f.underway)return false;
 delete f.plan;delete f.refit27;delete f.refitAt27;delete f.nav16;f.to=null;f.left=f.total=0;f.ax=f.ay=null;f.via='';return true;
}
function fleetLandingCheck(s,f,wid){
 const w=s.worlds[wid];
 if(!Number.isInteger(wid)||!w||!f||f.type==='scout'||f.to!==null||f.sys!==w.sys)return 'No landing craft in orbit.';
 if(!s.stars[w.sys].known)return 'A survey is required.';
 if(w.sys===5&&s.orionOpen!==true)return 'Landing on Nacre is restricted.';
 if(w.owner!==null)return 'This planet is already occupied.';
 if(f.type==='outpost'&&s.outposts.includes(wid))return 'There is already an outpost here.';
 return '';
}
function settle(s,shipId,wid){
 if(s.battle||s.council?.pending)return false;
 const f=s.ships.find(x=>x.id===shipId);
 if(s.over||fleetLandingCheck(s,f,wid))return false;
 const w=s.worlds[wid],station=f.type==='outpost';
 if(station)s.outposts.push(wid);
 else {
  if(!foundColony(s,wid))return false;
  s.outposts=s.outposts.filter(i=>i!==wid);
 }
 s.ships.splice(s.ships.indexOf(f),1);
 const title=w.name+(station?' outpost established':' settled');
 const text=station?f.name+' has deployed its prefabricated port. Survey vessels and transports can now refuel here.':
   (f.type==='base'?'The first shuttles have arrived from the local base. ':f.name+' has made landfall. ')+
   'The founding population is one million.'+(!ecArable(s,w)&&!ecLithovore(s)?' The settlement needs food from other worlds.':'');
 logEvent(s,title,text,w.sys,station?'arrival':'colony');
 if(!station)settleSpecial15(s,wid);
 return true;
}
function fleetScrapValue(s,f=null){return f&&f.type!=='base'?squadSalvage15(s,f):Math.floor(ecFeudalCost13(s,s.balance19?145:PROJECTS.base.cost)/2)}
function scrapBase(s,shipId){
 if(s.battle||s.council?.pending)return false;
 const f=s.ships.find(x=>x.id===shipId);
 if(!f||f.type!=='base'||f.to!==null||s.over)return false;
 const refund=fleetScrapValue(s);
 s.bc+=refund;s.ships.splice(s.ships.indexOf(f),1);
 logEvent(s,s.stars[f.sys].name+' base scrapped','The unused base was salvaged for '+refund+' BC.',f.sys,'news');return true;
}
function fleetSurveyNear(s,f){
 const radius=s.tech.includes('sensors')?8:s.tech.includes('neutron')?5:s.tech.includes('navigator')?3:0;
 if(f.type!=='scout'||!radius)return;
 const targets=s.stars.filter(z=>!z.known&&!z.scanned&&dist(s,f.sys,z.id)<=radius);
 if(!targets.length)return;
 targets.forEach(z=>z.scanned=true);
 logEvent(s,'Long-range scan from '+s.stars[f.sys].name,targets.map(z=>z.name+' · '+z.worlds.length+' orbit'+(z.worlds.length===1?'':'s')).join('   /   ')+'. Close surveys will identify the planets.',f.sys,'news');
}
function advanceFleets(s){
 for(const f of s.ships.slice()){
  if(f.type==='base'){
   if(f.built<s.turn&&!s.over)scrapBase(s,f.id);
   continue;
  }
  if(f.to===null)continue;
  delete f.retreat14;
  if(f.nav16&&f.left>1){
   const n=f.nav16,speed=fleetSpeed(s)+(f.via==='Jump gate'?3:0);
   if(speed>n.speed){
    const p=fleetPos(s,f),trip=terrainTravel16(s,p,s.stars[f.to],speed,n.policy,n.navigator);
    if(!trip.blocked&&trip.turns<f.left){f.ax=p.x;f.ay=p.y;f.total=f.left=trip.turns;rememberCourse16(s,f,trip)}
   }
  }else if(f.left>1){
   const p=fleetPos(s,f),z=s.stars[f.to],speed=fleetSpeed(s)+(f.via==='Jump gate'?3:0);
   const time=Math.max(1,Math.ceil((pc11(s)*Math.hypot(z.x-p.x,z.y-p.y)-1e-9)/speed));
   if(time<f.left){f.ax=p.x;f.ay=p.y;f.total=f.left=time}
  }
  f.underway=true;
  if(--f.left>0)continue;
  const z=s.stars[f.to],first=!z.known;
  delete f.recalled16;delete f.nav16;f.sys=f.to;f.to=null;f.total=0;f.underway=false;f.ax=f.ay=null;f.via='';
  if(first)f.visited++;
  z.known=true;
  const n=z.worlds.length,land=z.worlds.filter(i=>!fleetLandingCheck(s,f,i)).length;
  let msg=f.name+' has entered orbit.';
  if(first)msg+=' '+(n===1?'One planet':n+' planets')+' charted.'+(z.worm!=null?' A stable wormhole crosses this system.':'');
  if(f.type!=='scout')msg+=land?' Choose a world for '+(f.type==='outpost'?'the outpost.':'settlement.'):' No landing site is available. The ship awaits orders.';
  if(!f.refit27||!refitArrival27(s,f))logEvent(s,first?'Survey of '+z.name:f.name+' at '+z.name,msg,z.id,first?'survey':'arrival');
  fleetSurveyNear(s,f);
 }
}
function fleetRetire(s,id){
 if(s.battle||s.council?.pending)return false;
 const f=s.ships.find(x=>x.id===id);
 if(!f||s.over||f.type==='base'||f.to!==null)return false;
 s.ships.splice(s.ships.indexOf(f),1);
 if(typeof polReleaseOfficer==='function')polReleaseOfficer(s,id);
 logEvent(s,f.name+' retired','The vessel has left the registry. Command capacity released · '+dockCP(f)+' CP.',f.sys,'news');
 return true;
}
// Co-located ships can take a shared course. One command validates the entire
// selection before committing it. Individual captains keep their own records.
function fleetGroupRoute(s,ids,to){
 const bad={ok:false,turns:0,reason:'Select ships in the same orbit.'};
 if(!Array.isArray(ids)||!ids.length||new Set(ids).size!==ids.length)return bad;
 if(ids.length===1)return route(s,ids[0],to);
 const ships=ids.map(id=>s.ships.find(f=>f.id===id));
 if(ships.some(f=>!f||f.type==='base'||f.to!==null||f.sys!==ships[0].sys))return bad;
 const legs=ids.map(id=>route(s,id,to,false));
 return legs.find(r=>!r.ok)||legs.reduce((a,b)=>a.range<=b.range?a:b);
}
function sendFleetGroup(s,ids,to){
 if(s.battle||s.council?.pending)return false;
 const plan=fleetGroupRoute(s,ids,to);
 if(s.over||!plan.ok)return false;
 for(const id of ids)sendShip(s,id,to,ids.length===1);
 return true;
}
// The survey, colony-ship manifest and landing confirmation use the same
// population model. Race bonuses are applied once even to unoccupied planets.
function roomAt13(s,w){
 const c=colonyAt(s,w.id);
 return c?ecOrganicRoom(s,c):w.max+ecExtra12(s,w)+5*Number(s.tech.includes('ecology'))
}
function landingForecast13(s,id,wid){
 const f=s.ships.find(x=>x.id===id);
 if(!f||s.over||fleetLandingCheck(s,f,wid))return null;
 const t=JSON.parse(JSON.stringify(s)),before=economy(s);
 if(!settle(t,id,wid))return null;
 const after=economy(t),y=after.rows[wid];
 const added=s.stars.filter(z=>!z.known&&fleetNearest(s,z.id).reach>fuelRange(s)+1e-8&&fleetNearest(t,z.id).reach<=fuelRange(t)+1e-8).length;
 return {added,bc:after.income-before.income,free:after.free,deficit:after.short,
  growth:y?.growth??0,production:y?.pp??0,demand:y?.need??0,imports:y?.imports??0,short:y?.short??0,capacity:y?.max??0}
}
function surveyYield13(s,w){
 const c=colonyAt(s,w.id)||ecCreate(w.id,1000,[0,1,0],['housing']);
 const y=ecLocal(s,c);
 return {farm:y.farm,ore:y.ore,max:y.max}
}
