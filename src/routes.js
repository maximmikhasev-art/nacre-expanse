// Planned courses use the same range checks as individual orders. An unvisited
// system cannot be used as a shortcut via a wormhole that is still unknown.
function routePreview13(s,id,legs){
 const f=s.ships.find(v=>v.id===id);
 if(!f||f.type!=='scout'||f.to!==null||!Array.isArray(legs)||legs.length>6||new Set(legs).size!==legs.length)return null;
 const virtual={...f},map={...s,ships:[virtual]},path=[];
 for(const dest of legs){
  const r=route(map,id,dest);
  if(!r.ok||r.worm&&!s.stars[virtual.sys].known)return null;
  path.push({...r,from:virtual.sys,to:dest});virtual.sys=dest
 }
 return path
}
function suggestRoute13(s,id,legs=[]){
 const chosen=legs.slice(),other=new Set(s.ships.filter(f=>f.id!==id).flatMap(f=>[f.to,...(f.plan?.queue||[])]));
 if(!routePreview13(s,id,chosen))return chosen;
 const limit=Math.min(6,chosen.length+3);
 while(chosen.length<limit){
  const choices=[];
  for(const z of s.stars){
   if(z.known||other.has(z.id)||chosen.includes(z.id))continue;
   const hop=routePreview13(s,id,[...chosen,z.id])?.at(-1);
   if(hop)choices.push({id:z.id,signal:frontierMark13(s,z.id)?1:0,turns:hop.turns,d:hop.distance})
  }
  if(!choices.length)break;
  choices.sort((a,b)=>b.signal-a.signal||a.turns-b.turns||a.d-b.d||a.id-b.id);
  chosen.push(choices[0].id)
 }
 return chosen
}
function assignPlan13(s,id,legs){
 if(s.over||s.council?.pending||s.battle||!routePreview13(s,id,legs)?.length||!sendShip(s,id,legs[0]))return false;
 if(legs.length>1)s.ships.find(f=>f.id===id).plan={paused:false,queue:legs.slice(1)};
 return true
}
function clearPlan13(s,id){
 const f=s.ships.find(x=>x.id===id);
 if(!f?.plan||s.battle||s.over)return false;
 delete f.plan;return true
}
function advancePlans13(s){
 if(s.over||s.battle)return;
 for(const f of s.ships){
  if(!f.plan||f.to!==null||f.plan.paused)continue;
  const queue=f.plan.queue;
  const lead=frontierMark13(s,f.sys)&&['offer','reply'].includes(s.frontier?.stage);
  const first=s.rivals.some(r=>r.firstContact===s.turn);
  const event=s.rivals.some(r=>r.war&&inOrbit14(r,f.sys))?'A rival patrol is in orbit.':lead?'An open transmission awaits you.':first?'A new empire has made contact.':f.sys===5?'Your crew is waiting at Nacre.':s.council.pending?'The Council is in session.':'';
  if(event||!sendShip(s,f.id,queue[0])){
   f.plan.paused=true;
   logEvent(s,f.name+' holding at '+s.stars[f.sys].name,(event||'The next star has fallen outside our range.')+' Review the remaining course in Explore.',f.sys,'route');
  }else if(queue.length>1)f.plan={paused:false,queue:queue.slice(1)}
 }
}
function validPlans13(s){
 if(s.colonies.some(c=>c.dockJob?.ship&&Object.hasOwn(c.dockJob.ship,'plan')))return false;
 return s.ships.every(f=>{
  if(!Object.hasOwn(f,'plan'))return true;
  const p=f.plan,q=p?.queue;
  return f.type==='scout'&&p&&Object.keys(p).length===2&&p.paused===(f.to===null)&&Array.isArray(q)&&q.length>=1&&q.length<=5&&new Set(q).size===q.length&&q.every(i=>Number.isInteger(i)&&!!s.stars[i]&&i!==f.to)&&q[0]!== (f.to??f.sys)
 })
}
