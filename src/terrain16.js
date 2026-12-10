// PDF pp. 29–30. Positions are map units, radii and reported lengths are pc.
// The manual specifies the exclusion radius and nebular speed. The choice of
// position, routing algorithm and the assignment of Navigator to Bren are ours.
function terrainLayout16(s){
 const pc=pc11(s),stream={rng:(s.seed^0x139ffe5b)>>>0},parts=[];
 const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y)*pc;
 const holes=['Large','Huge'].includes(s.scale)?2:1,clouds=s.scale==='Huge'?3:2;
 function pick(kind,r){
  let best=null,score=-Infinity;
  for(let i=0;i<160;i++){
   const pad=r*1.055/pc,p={x:+(pad+(28-2*pad)*rnd(stream)).toFixed(3),y:+(pad+(18-2*pad)*rnd(stream)).toFixed(3),r,kind};
   if(parts.some(o=>distance(o,p)<o.r*1.06+r*1.06+.14))continue;
   // Protect the authored crossing on 1996 and leave the first local survey
   // reachable on its original date. No star is inside an exclusion zone.
   const first=s.seed===1996?5:2;
   let nearest=99,close=0,bad=false;
   for(const z of s.stars){
    const d=distance(z,p);
    if(d<(z.id<first?r+.33:kind==='well'?r+.13:0)){bad=true;break}
    if(d<r+.9)close++;if(d<nearest)nearest=d
   }
   if(bad||terrainCut16(s,s.stars[0],s.stars[1],p))continue;
   if(s.seed===1996&&[3,4,9,10].some(id=>terrainCut16(s,s.stars[0],s.stars[id],p)))continue;
   const d=distance(p,s.stars[0]),v=kind==='well'?-.31*d+nearest*.14:Math.min(2,close)+Number(nearest<r-.3)*2-(parts.length===holes?.3:.035)*d;
   if(v>score){score=v;best=p}
   if(kind==='well'&&i>42&&best)break
  }
  if(best)parts.push(best)
 }
 for(let i=0;i<holes;i++)pick('well',2);
 for(let i=0;i<clouds;i++)pick('cloud',+(2.25+.3*rnd(stream)+i*.15).toFixed(2));
 return parts
}
function initTerrain16(s){
 if(s.realm16)s.terrain16={zones:terrainLayout16(s),policy:'fast'}
}
function setPolicy16(s,key){
 if(!s.terrain16||s.battle||s.over||s.council?.pending||!['fast','short'].includes(key))return false;
 s.terrain16.policy=key;return true
}
function hasNavigator16(s,f){
 const captain=s.officers?.[1];return !!(s.terrain16&&captain?.hired&&captain.ship===f.id&&captain.arrival<=s.turn)
}
function rememberCourse16(s,f,r){
 delete f.nav16;
 if(s.terrain16&&!r.worm&&!r.instant)f.nav16={speed:r.speed,policy:r.policy||s.terrain16.policy,navigator:!!r.navigator}
}
function terrainCourse16(s,f){
 const n=f.nav16;
 if(!n||!s.terrain16||f.to===null)return null;
 return terrainTravel16(s,{x:f.ax,y:f.ay},s.stars[f.to],n.speed,n.policy,n.navigator)
}
function terrainInCloud16(s,z){
 return !!s.terrain16?.zones.some(o=>o.kind==='cloud'&&Math.hypot(o.x-z.x,o.y-z.y)*pc11(s)<o.r)
}
// Return the fractional interval lying inside a circle, omitting tangencies.
function terrainCut16(s,a,b,o){
 const dx=b.x-a.x,dy=b.y-a.y,len=dx*dx+dy*dy;
 if(len<1e-16)return null;
 const ex=o.x-a.x,ey=o.y-a.y,r=o.r/pc11(s),at=(ex*dx+ey*dy)/len;
 const cross=ex*dy-ey*dx,sq=(r*r-cross*cross/len)/len;
 if(sq<=1e-13)return null;
 const d=Math.sqrt(sq),u=Math.max(0,at-d),v=Math.min(1,at+d);
 return v>u+1e-8?[u,v]:null
}
function terrainEdge16(s,a,b,navigator=false){
 const distance=Math.hypot(b.x-a.x,b.y-a.y)*pc11(s);let cloud=0,well=false;
 for(const o of s.terrain16?.zones||[]){
  const cut=terrainCut16(s,a,b,o);if(!cut)continue;
  if(o.kind==='well'){if(!navigator)return null;well=true}
  else cloud+=(cut[1]-cut[0])*distance
 }
 return {distance,cloud,well}
}
function terrainCost16(edge,speed){return (edge.distance-edge.cloud)/speed+edge.cloud}
// Circumscribed rings keep even chords at least 2 pc from a singularity.
// A chart's geometry is immutable. Store only its reusable internal edges.
const terrainGraphs16=new WeakMap();
function terrainGraph16(s,navigator){
 let cache=terrainGraphs16.get(s.terrain16);
 if(!cache){cache={};terrainGraphs16.set(s.terrain16,cache)}
 const key=navigator?'pilot':'normal';if(cache[key])return cache[key];
 const points=[];
 for(const o of s.terrain16.zones){
  if(o.kind==='well'&&navigator)continue;
  const n=16,R=o.r/(pc11(s)*Math.cos(Math.PI/n))+.0001;
  for(let i=0;i<n;i++){
   const a=i*2*Math.PI/n;points.push({x:o.x+R*Math.cos(a),y:o.y+R*Math.sin(a)})
  }
 }
 const edges=points.map(()=>[]);
 for(let i=0;i<points.length;i++)for(let j=0;j<i;j++){
  const e=terrainEdge16(s,points[i],points[j],navigator);if(!e)continue;
  edges[i].push([j,e]);edges[j].push([i,e])
 }
 return cache[key]={points,edges}
}
function terrainPath16(s,a,b,speed,policy,navigator,direct){
 if(direct&&(!direct.cloud||speed===1||policy==='short'))return [a,b];
 const {points,edges}=terrainGraph16(s,navigator),N=points.length;
 const cost=e=>policy==='short'?e.distance:terrainCost16(e,speed);
 const done=new Uint8Array(N),via=new Int16Array(N).fill(-1);
 const eta=points.map(p=>{const e=terrainEdge16(s,a,p,navigator);return e?cost(e):Infinity});
 let best=direct?cost(direct):Infinity,last=-1;
 for(let pass=0;pass<N;pass++){
  let k=-1,time=best;
  for(let i=0;i<N;i++)if(!done[i]&&eta[i]<time-1e-9){k=i;time=eta[i]}
  if(k<0)break;
  done[k]=1;
  const exit=terrainEdge16(s,points[k],b,navigator);
  if(exit&&time+cost(exit)<best-1e-9){best=time+cost(exit);last=k}
  for(const [j,e] of edges[k])if(!done[j]&&time+cost(e)<eta[j]-1e-9){eta[j]=time+cost(e);via[j]=k}
 }
 if(!Number.isFinite(best))return null;
 const path=[b];while(last>=0){path.push(points[last]);last=via[last]}
 path.push(a);return path.reverse()
}
function terrainTravel16(s,a,b,speed,policy='fast',navigator=false){
 speed=Math.max(1,speed||1);
 const base=Math.hypot(b.x-a.x,b.y-a.y)*pc11(s);
 const direct=terrainEdge16(s,a,b,navigator);
 const path=terrainPath16(s,a,b,speed,policy,navigator,direct);
 if(!path)return {blocked:true,turns:0,distance:base,cloud:0,extra:0,points:[a,b]};
 let cloud=0,distance=0,through=false;
 for(let i=1;i<path.length;i++){
  const e=path.length===2?direct:terrainEdge16(s,path[i-1],path[i],navigator);
  distance+=e.distance;cloud+=e.cloud;through=through||e.well
 }
 const time=(distance-cloud)/speed+cloud;
 return {turns:Math.max(1,Math.ceil(time-1e-9)),distance,cloud,time,extra:Math.max(0,distance-base),points:path,speed,policy,navigator,through,detour:!direct,avoided:Math.max(0,(direct?.cloud||0)-cloud)}
}
// Divide a polyline at every nebular boundary. Each section runs at the
// appropriate velocity. A final partial turn is spent on arrival in orbit.
function terrainSample16(s,trip,time){
 const points=trip.points;let p=points[0];
 if(time<=0)return {p:{x:p.x,y:p.y},next:1};
 for(let i=1;i<points.length;i++){
  const a=points[i-1],b=points[i],dx=b.x-a.x,dy=b.y-a.y,len=Math.hypot(dx,dy)*pc11(s);
  const cuts=[];
  for(const o of s.terrain16?.zones||[])if(o.kind==='cloud'){
   const x=terrainCut16(s,a,b,o);if(x)cuts.push(x)
  }
  cuts.sort((a,b)=>a[0]-b[0]);cuts.push([1,1]);
  let t=0;
  for(const [u,v] of cuts){
   for(const [end,speed] of [[u,trip.speed],[v,1]]){
    const dt=(end-t)*len/speed;
    if(dt>0&&time<dt){const k=t+(end-t)*time/dt;return {p:{x:a.x+k*dx,y:a.y+k*dy},next:i}}
    time-=dt;t=end
   }
  }
  p=b
 }
 return {p:{x:p.x,y:p.y},next:points.length}
}
function terrainAt16(s,a,b,speed,fraction){
 const trip=terrainTravel16(s,a,b,speed);
 return terrainSample16(s,trip,trip.time*Math.min(1,Math.max(0,fraction))).p
}
const terrainExpected16=new Map();
function validTerrain16(s){
 const t=s.terrain16;
 if(!s.realm16)return t===undefined&&s.ships.every(f=>!Object.hasOwn(f,'nav16')&&!Object.hasOwn(f,'recalled16'));
 if(!t||!['fast','short'].includes(t.policy)||!Array.isArray(t.zones)||t.zones.length>5||Object.keys(t).length!==2)return false;
 const key=[s.seed,s.scale,s.chart12].join('/');
 let expected=terrainExpected16.get(key);
 if(!expected){
  expected=JSON.stringify(terrainLayout16(s));if(terrainExpected16.size>96)terrainExpected16.clear();terrainExpected16.set(key,expected)
 }
 if(expected!==JSON.stringify(t.zones))return false;
 for(const f of s.ships){
  const n=f.nav16;
  if(Object.hasOwn(f,'recalled16')&&(f.recalled16!==true||f.to===null||!f.underway||f.via!=='Hyperspace'||!fleetOwnPort(s,f.to)||f.plan||f.retreat14))return false;
  if(f.to===null||f.via==='Star gate'||f.via==='Wormhole'){if(n!==undefined)return false;continue}
  if(!n||typeof n.navigator!=='boolean'||!['fast','short'].includes(n.policy)||!Number.isInteger(n.speed)||n.speed<1||n.speed>fleetSpeed(s)+(f.via==='Jump gate'?3:0)||Object.keys(n).length!==3||n.navigator&&!f.design)return false;
  const trip=terrainCourse16(s,f);
  if(trip.blocked||trip.turns!==f.total)return false
 }
 return true
}

// PDF p. 117. An abrupt loss of previously available fuel range forces
// the whole formation home. A distant wormhole arrival, never supplied
// by the lost port, must not be recalled by an unrelated political event.
function portList16(s){return s.realm16?s.stars.filter(z=>hasPort(s,z.id)).map(z=>z.id):[]}
function lostAllyPorts16(s,r){
 return s.realm16&&r?.ally?[...new Set(Object.keys(r.pops).map(i=>s.worlds[i].sys))]:[]
}
function recallFleet16(s,former=[]){
 if(!s.realm16||!former?.length)return 0;
 const removed=former.filter(id=>s.stars[id]&&!hasPort(s,id)).map(id=>s.stars[id]);
 const abandoned=f=>(f.recalled16||f.retreat14)&&!fleetOwnPort(s,f.to);
 if(!removed.length&&!s.ships.some(abandoned))return 0;
 const colonies=s.stars.filter(z=>fleetOwnPort(s,z.id));
 if(!colonies.length||s.over){
  for(const f of s.ships)if(abandoned(f)){delete f.recalled16;delete f.retreat14}
  return 0
 }
 const now=portList16(s).map(id=>s.stars[id]),pc=pc11(s),distance=(p,q)=>pc*Math.hypot(p.x-q.x,p.y-q.y);
 const groups=new Map();
 for(const f of s.ships){
  if(f.type==='base'||(f.recalled16||f.retreat14)&&!abandoned(f))continue;
  const key=[f.sys,f.to,f.ax,f.ay,f.total,f.left,f.via,f.underway,f.nav16?.speed,f.nav16?.policy,f.nav16?.navigator].join('/');
  if(!groups.has(key))groups.set(key,[]);groups.get(key).push(f)
 }
 let total=0;
 for(const ships of groups.values()){
  const f=ships[0],p=fleetPos(s,f),dest=s.stars[f.to],range=Math.min(...ships.map(x=>shipRange(s,x)));
  const stranded=x=>removed.some(o=>distance(x,o)<=range+1e-8)&&!now.some(o=>distance(x,o)<=range+1e-8);
  if(!abandoned(f)&&!stranded(p)&&!(dest&&stranded(dest)))continue;
  const home=colonies.reduce((best,z)=>distance(p,z)<distance(p,best)?z:best);
  // A pending departure cancelled at its own port requires no flight.
  const arrived=distance(p,home)<1e-7,speed=fleetSpeed(s);
  const trip=terrainTravel16(s,p,home,speed,'fast',ships.length===1&&!!f.nav16?.navigator);
  if(trip.blocked)continue;
  for(const ship of ships){
   delete ship.retreat14;delete ship.plan;delete ship.refit27;delete ship.refitAt27;
   if(arrived){
    delete ship.recalled16;delete ship.nav16;
    Object.assign(ship,{sys:home.id,to:null,ax:null,ay:null,left:0,total:0,underway:false,via:''})
   }else{
    Object.assign(ship,{to:home.id,ax:p.x,ay:p.y,left:trip.turns,total:trip.turns,underway:true,via:'Hyperspace',recalled16:true});
    rememberCourse16(s,ship,trip)
   }
  }
  total+=ships.length;
  const name=ships.length===1?f.name:ships.length+' ships';
  logEvent(s,'Fuel access lost',name+(arrived?' · Departure cancelled at '+home.name+'.':' · Automatic return to '+home.name+' in '+trip.turns+(trip.turns===1?' turn.':' turns.'))+' The previous fuel stop is no longer available.',home.id,'route')
 }
 return total
}
