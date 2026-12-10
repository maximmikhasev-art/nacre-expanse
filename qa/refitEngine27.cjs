#!/usr/bin/env node
// Usage: node qa/refitEngine27.cjs index.html
// Exercise the embedded campaign simulation without browser shortcuts. Generated
// fixtures supply all six hull classes, additional colonies and a blockade.
// The end-to-end voyage and refit use only normal campaign orders.
'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const file=process.argv[2]||path.resolve(__dirname,'../index.html');
const bytes=fs.readFileSync(file);
const src=bytes.toString().split('/*SIM_START*/')[1]?.split('/*SIM_END*/')[0];
assert(src,'Missing campaign engine');
const api='refitPlan27,dispatchRefit27,newGame,validGame,importCampaign13,nextTurn,route,sendShip,cancelCourse,sendSquad15,cancelSquad15,assignPlan13,grantTech,dockSnapshot,dockAuto,dockCanFit,DOCK_HULLS,dockQueue,dockRefit,technologyRefits16,refitDraft27,setQueue,ecBlocked14,declareWar14,foundColony,loseWorld16,syncGround18,ecSell,ecBase';
const g=Function('"use strict";\n'+src+'\nreturn {'+api+'}')();
const settings={events:false,antarans:false,realm:true,epoch:true,horizon:true,renewal:true,generation:true,frontier21:true,frontier22:true,frontier24:true};
const start=(era='Average',seed=1996,scale='Medium',level='Average',others=4)=>g.newGame(seed,'Driftborn',era,scale,level,others,'Average',true,null,false,settings);
const copy=x=>JSON.parse(JSON.stringify(x));
const ship=(s,id)=>s.ships.find(f=>f.id===id);
const linked=s=>s.log.filter(e=>Object.hasOwn(e,'refitShip27'));
const out={sha256:crypto.createHash('sha256').update(bytes).digest('hex'),restores:0,forgedRejected:[],refusals:[],hulls:[],routes:[],superseded:[],arrivals:[]};
function restore(s,label=''){
 assert(g.validGame(s),'Invalid campaign on turn '+s.turn+' '+label);
 const next=g.importCampaign13(copy(s));
 assert(next,'Failed to load '+label);assert.deepEqual(next,s,'Load changed game '+label);out.restores++;return next
}
function rejectSave(s,label,edit){
 const forged=copy(s);edit(forged);
 assert.equal(g.importCampaign13(forged)===null,true,'Accepted '+label);
 out.forgedRejected.push(label)
}
function next(s){assert(g.nextTurn(s),'Turn blocked at '+s.turn);return restore(s)}
function travel(s,ids,to){
 assert(g.sendSquad15(s,ids,to));
 const eta=ship(s,ids[0]).left;
 for(let i=0;i<eta;i++)s=next(s);
 for(const id of ids){assert.equal(ship(s,id).sys,to);assert.equal(ship(s,id).to,null)}
 return s
}
function preview(s,id){
 const prior=JSON.stringify(s),p=g.refitPlan27(s,id);
 assert.equal(JSON.stringify(s),prior,'Preview issued an order');
 return p
}
function plan(s,id,wid){
 const p=preview(s,id),f=ship(s,id),w=s.worlds[wid];
 assert(p.ok,'No plan for ship '+id+' at '+f.sys+' ('+p.reason+')');
 assert.equal(p.wid,wid,'Unexpected yard');assert.equal(p.name,w.name,'Wrong yard label');
 const local=f.sys===w.sys&&f.to===null;
 assert.equal(p.local,local);assert.equal(p.eta,local?0:g.route(s,id,w.sys).turns,'Forecast differs from flight');
 return p
}
function refuse(s,id,label){
 const p=preview(s,id);assert(!p.ok,label+' wrongly offered');assert(p.reason?.trim(),label+' missing explanation');
 const prior=JSON.stringify(s);assert.equal(g.dispatchRefit27(s,id),false,label+' dispatched');
 assert.equal(JSON.stringify(s),prior,label+' mutated state');out.refusals.push(label)
}
function launch(s,id,wid){
 const p=plan(s,id,wid);assert(!p.local);
 const untouched=copy(s.ships.filter(f=>f.id!==id)),before=copy(ship(s,id)),work=copy(s.colonies),bc=s.bc,turn=s.turn;
 assert.equal(g.dispatchRefit27(s,id),true);
 const f=ship(s,id);
 assert.equal(f.to,s.worlds[wid].sys);assert.equal(f.left,p.eta);assert.equal(f.refit27?.wid,wid);
 assert.deepEqual(f.design,before.design);assert.deepEqual(f.crew17,before.crew17);
 assert.deepEqual(s.ships.filter(f=>f.id!==id),untouched,'Changed another vessel');
 assert.deepEqual(s.colonies,work,'Travel reserved production');assert.equal(s.bc,bc);assert.equal(s.turn,turn);
 return restore(s,'departure')
}
function arrival(s,id,wid){
 const f=ship(s,id),hits=linked(s).filter(e=>e.refitShip27===id&&e.turn===s.turn);
 assert.equal(hits.length,1,'Missing or duplicate arrival for '+id);const e=hits[0];
 assert.equal(e.sys,s.worlds[wid].sys);assert.equal(e.refitYard27,wid);
 assert.equal(f.to,null);assert.equal(f.sys,e.sys);assert.equal(f.refit27,undefined);assert.equal(f.refitAt27,s.turn);
 assert((e.title+' '+e.text).includes(f.name),'Arrival omitted ship name');
 out.arrivals.push({ship:f.name,world:s.worlds[wid].name,turn:s.turn,title:e.title})
}
// Every class must follow the actual shipyard's capacity rules. In this
// Advanced opening ship 4 is stationed at a colony without orbital facilities.
for(let hull=0;hull<g.DOCK_HULLS.length;hull++){
 let s=start('Advanced');
 const yard=s.colonies[1],wid=yard.id,need=g.DOCK_HULLS[hull].need;
 if(need)assert(g.grantTech(s,need));
 ship(s,4).design=g.dockSnapshot(s,g.dockAuto(s,1,hull));
 s=restore(s,'hull '+hull);
 const local=g.dockCanFit(yard,ship(s,4).design);
 assert.equal(local,hull<2);
 const p=plan(s,4,local?wid:0);
 out.hulls.push({class:g.DOCK_HULLS[hull].name,world:p.name,turns:p.eta});
 if(!local){
  const upgrade=copy(s);upgrade.colonies[1].built.push('starbase');plan(restore(upgrade),4,wid);
  const stripped=copy(s);assert(g.ecSell(stripped,0,'starbase'));refuse(restore(stripped),4,'no eligible station for hull '+hull);
  s=launch(s,4,0);while(ship(s,4).to!==null)s=next(s);arrival(s,4,0)
 }
}
// Single quick-start scout, normal survey, genuine in-flight save/load,
// arrival, deliberate refit and return to service with identity intact.
{
 let s=travel(start(),[2],1);
 const original=copy(ship(s,2)),oldOrders=copy(s.colonies[0].queue);
 assert.equal(linked(s).length,0);s=launch(s,2,0);
 rejectSave(s,'invalid world',x=>ship(x,2).refit27.wid=x.worlds.length);
 rejectSave(s,'different system',x=>ship(x,2).refit27.wid=x.stars[1].worlds[0]);
 rejectSave(s,'stationary ship',x=>ship(x,1).refit27={wid:0});
 rejectSave(s,'string yard',x=>ship(x,2).refit27.wid='0');
 rejectSave(s,'arrival marker during travel',x=>ship(x,2).refitAt27=x.turn);
 rejectSave(s,'extra intent keys',x=>ship(x,2).refit27.redirect=2);
 const eta=ship(s,2).left;
 for(let i=0;i<eta;i++){assert.equal(linked(s).length,0);s=next(s)}
 arrival(s,2,0);assert.deepEqual(ship(s,2).design,original.design);
 assert.deepEqual(s.colonies[0].queue,oldOrders);assert(!s.colonies[0].dockJob);
 rejectSave(s,'future arrival marker',x=>ship(x,2).refitAt27=x.turn+1);
 rejectSave(s,'string ship link',x=>linked(x)[0].refitShip27='2');
 rejectSave(s,'missing ship link',x=>delete linked(x)[0].refitShip27);
 rejectSave(s,'wrong report system',x=>linked(x)[0].refitYard27=x.stars[1].worlds[0]);
 const q=g.technologyRefits16(s).find(p=>p.ship.id===2);assert(q.ready,q.issue);
 const expected=g.dockSnapshot(s,q.draft),arrivalTurn=s.turn;
 assert(g.dockRefit(s,0,2,q.draft));s=restore(s,'under refit');
 assert(!ship(s,2));assert.equal(s.colonies[0].dockJob.ship.id,2);assert.equal(s.colonies[0].dockJob.ship.refitAt27,undefined);
 for(let i=0;i<32&&!ship(s,2);i++)s=next(s);
 assert.deepEqual(ship(s,2).design,expected);assert.equal(ship(s,2).name,original.name);
 assert.equal(linked(s).length,1);assert.equal(ship(s,2).refit27,undefined);assert.equal(ship(s,2).refitAt27,undefined);
 plan(s,2,0); // a fully up-to-date hull can still be edited
 out.voyage={ship:original.name,arrivalTurn,returned:s.turn,price:q.cost}
}
// Ships may share an orbit and course, never an identity. Separate reports
// must not collapse if two ships reach the same berth on the same turn.
const away=travel(start(),[1,2],1);
{
 let s=launch(copy(away),2,0);s=launch(s,1,0);
 while(ship(s,1).to!==null)s=next(s);
 assert.equal(linked(s).length,2);arrival(s,1,0);arrival(s,2,0);
 const q=g.technologyRefits16(s).find(p=>p.ship.id===2);
 assert(g.dockRefit(s,0,2,q.draft));s=restore(s);refuse(s,1,'other ship occupying a single yard')
}
for(const [label,change] of [
 ['cancel course',s=>g.cancelCourse(s,2)],['cancel squad',s=>g.cancelSquad15(s,[2])],
 ['ordinary course',s=>g.sendShip(s,2,3)],['new formation',s=>g.sendSquad15(s,[2],4)]
]){
 let s=launch(copy(away),2,0);assert(change(s),label);
 assert.equal(ship(s,2).refit27,undefined,label+' retained intent');s=restore(s,label);
 for(let n=0;n<2;n++)s=next(s);
 assert.equal(linked(s).length,0,label+' left an arrival action');out.superseded.push(label)
}
// Converting an existing flight to the same yard keeps its ETA while
// cancelling the extra survey leg. It must never leave on its own.
{
 let s=copy(away);assert(g.assignPlan13(s,2,[0,3]));
 const eta=ship(s,2).left,prior=copy(s);assert.equal(g.dispatchRefit27(s,2,1),false);assert.deepEqual(s,prior);
 assert(g.dispatchRefit27(s,2,0));s=restore(s);assert.equal(ship(s,2).left,eta);assert.equal(ship(s,2).plan,undefined);
 const again=copy(s);assert.equal(g.dispatchRefit27(s,2),false);assert.deepEqual(s,again);
 for(let i=0;i<eta;i++)s=next(s);
 arrival(s,2,0);out.superseded.push('replace survey with refit at same destination')
}
// Research can finish on the journey. These controlled unlocks must change
// the proposed layout without altering the commissioned vessel.
{
 let s=launch(copy(away),1,0);const actual=copy(ship(s,1).design);
 s=next(s);assert(ship(s,1).underway);refuse(s,1,'in transit without communications');
 for(const k of ['computer2','armor2','shield1'])assert(g.grantTech(s,k));
 s=next(s);arrival(s,1,0);const f=ship(s,1),proposal=g.dockSnapshot(s,g.refitDraft27(s,f));
 assert.equal(proposal.computer,'computer2');assert.equal(proposal.seal.armor,'armor2');assert.equal(proposal.shield,'shield1');
 assert.deepEqual(f.design,actual);assert(!s.colonies[0].dockJob);
 assert(g.sendShip(s,1,3));s=restore(s);
 assert.equal(ship(s,1).refitAt27,undefined);assert.equal(linked(s).length,1);
 s=next(s);s=next(s);s=travel(s,[1],0);
 assert.equal(ship(s,1).refitAt27,undefined);assert.equal(linked(s).length,1);
 out.newResearch={computer:proposal.computer,armor:proposal.seal.armor,shield:proposal.shield,priorLinkCleared:true}
}
// A port may cease to accept work after departure. Its existing job is never
// cancelled or overwritten, and the arriving ship remains in orbit.
{
 let s=launch(copy(away),1,0);
 assert(g.dockQueue(s,0,4));const job=copy(s.colonies[0].dockJob);
 while(ship(s,1).to!==null)s=next(s);
 arrival(s,1,0);assert.deepEqual(s.colonies[0].dockJob,job);refuse(s,1,'yard became occupied in flight')
}
{
 const s=start();plan(s,1,0);refuse(s,3,'civilian ship');refuse(s,99999,'unknown ship');
 for(const value of ['1',null,-1])refuse(s,value,'invalid id '+String(value));
 assert(g.setQueue(s,0,[...Array(6).fill('freight'),'housing']));plan(s,1,0);
 assert(g.setQueue(s,0,Array(7).fill('freight')));refuse(s,1,'seven paid projects');
 const t=start();assert(g.dockQueue(t,0,0));refuse(t,1,'ship construction in progress');
 const u=start();assert(g.sendShip(u,3,1));rejectSave(u,'civilian en route',x=>ship(x,3).refit27={wid:x.stars[1].worlds[0]});
}
{
 const s=start('Advanced');assert(g.foundColony(s,1));assert(g.dockQueue(s,0,0));
 plan(restore(s),1,1); // a second local colony beats even a free remote yard
}
// Dereven is two turns from the orbital-free Vennor colony and four from
// Neris. Vary work and ownership after the plan was computed.
{
 let s=start('Advanced');assert(g.sendShip(s,4,0));s=travel(s,[1],2);
 const wid=s.colonies[1].id;
 const fast=plan(s,1,wid);out.routes.push({case:'closer colony',name:fast.name,eta:fast.eta});
 const busy=copy(s);assert(g.dockQueue(busy,wid,0));const far=plan(restore(busy),1,0);
 assert(far.eta>fast.eta);out.routes.push({case:'nearer yard occupied',name:far.name,eta:far.eta});
 const full=copy(s);assert(g.setQueue(full,wid,Array(7).fill('freight')));plan(restore(full),1,0);
 const hostile=copy(s),r=hostile.rivals[0];assert(g.declareWar14(hostile,r));
 Object.assign(r.patrol,{sys:1,to:null,left:0,total:0,speed18:0});
 assert(g.ecBlocked14(hostile,1));const alt=plan(restore(hostile),1,0);
 out.routes.push({case:'nearer yard blockaded',name:alt.name,eta:alt.eta});
 s=launch(s,1,wid);assert(g.loseWorld16(s,wid,s.rivals[0],'Colony lost'));g.syncGround18(s);s=restore(s,'yard lost en route');
 while(ship(s,1).to!==null)s=next(s);
 assert.equal(ship(s,1).refit27,undefined);assert.equal(s.colonies.length,1);
 assert(s.colonies.every(c=>!c.dockJob));assert(ship(s,1));
 out.lostWorld={arrival:ship(s,1).sys,remainingYards:s.colonies.length,report:linked(s)[0]?.title||'Route superseded'}
}
// Generated-chart routing matrix. Test hypothetical ship origins on all
// non-colony stars, independently sorting the standard navigation forecasts.
// This measures route choice only, separate from the played voyages above.
{
 const levels=['Tutor','Easy','Average','Hard','Impossible'],sizes=['Small','Medium','Large','Huge'];
 const m=out.routeMatrix={levels,sizes,charts:0,origins:0,etaTies:0,fasterLongerRoutes:0,unavailable:0,opponents:[]};
 for(const [i,level] of levels.entries())for(const [j,size] of sizes.entries()){
  const n=1+(i*4+j)%7;
  const s=start('Advanced',320+i*10+j,size,level,n),f=ship(s,1);
  assert(g.validGame(s));m.charts++;if(!m.opponents.includes(n))m.opponents.push(n);
  for(const z of s.stars){
   if(s.colonies.some(c=>s.worlds[c.id].sys===z.id))continue;
   const known=z.known;z.known=true;f.sys=z.id;
   const routes=s.colonies.map(c=>({...g.route(s,f.id,s.worlds[c.id].sys),wid:c.id}))
    .filter(q=>q.ok).sort((a,b)=>a.turns-b.turns||a.distance-b.distance||a.wid-b.wid);
   const q=g.refitPlan27(s,f.id);m.origins++;assert.equal(q.ok,!!routes.length);
   if(!routes.length)m.unavailable++;
   else{
    assert.equal(q.wid,routes[0].wid,'Wrong port at '+s.seed+' / '+z.id);assert.equal(q.eta,routes[0].turns);
    if(routes[1]?.turns===routes[0].turns)m.etaTies++;
    if(routes[1]&&routes[0].distance>routes[1].distance)m.fasterLongerRoutes++
   }
   z.known=known
  }
 }
 assert(m.etaTies>0);assert(m.fasterLongerRoutes>0)
}
console.log(JSON.stringify(out,null,2))
