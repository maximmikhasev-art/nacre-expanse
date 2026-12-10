function initRealm16(s){s.realm16={capital:0,lost:[],boats:[],serial:0,provinces:[],threats:[],defences:[],results:[],last:null}}
function capitalPenalty16(s){return s.realm16?.capital===null?({Democracy:s.tech.includes('government')?35:20,Unification:0,Feudal:50,Dictatorship:35})[baseGov13(s)]:0}
// PDF pp 77, 138–140, 143–144, 154–156. The campaign uses an independent
// seeded stream for ground results. Progress and the odds model are adaptations.
function restoreCapital16(s,c){
 const e=s.realm16;if(!e)return;
 e.capital=c.id;
 for(const a of s.colonies)if(a!==c&&a.queue.includes('capital16')){
  if(a.queue[0]==='capital16')a.paid=false;
  a.queue=a.queue.filter(k=>k!=='capital16');if(!a.queue.length)a.queue=['goods']
 }
}
function raiseTransport16(s,wid){
 const e=s.realm16;e.boats.push({id:++e.serial,sys:s.worlds[wid].sys,to:null,left:0,total:0,units:4,...(s.horizon18&&colonyAt(s,wid)?.built.includes('barracks')?{armor18:1}:{})});
}
function liftMuster22(s,id,wid=null){
 if(!s.frontier22||!s.realm16||!Number.isSafeInteger(id))return null;
 const boat=s.realm16.boats.find(b=>b.id===id);
 if(!boat||boat.to!==null||boat.units>=4||boat.muster22)return null;
 const sys=boat.sys;
 const occupied=new Set(s.realm16.boats.flatMap(b=>b.muster22?[b.muster22.wid]:[]));
 const yard=s.colonies.filter(c=>s.worlds[c.id].sys===sys&&c.built.includes('marine')&&
    (wid===null||c.id===wid)).sort((a,b)=>Number(occupied.has(a.id))-Number(occupied.has(b.id))||
    Number(b.built.includes('barracks'))-Number(a.built.includes('barracks'))||a.id-b.id)[0];
 if(!yard)return null;
 const additional=4-boat.units;
 const armor=Number(!boat.armor18&&yard.built.includes('barracks'));
 const cost=8+10*additional+6*armor;
 const reason=!squadFree15(s)?'Resolve the current decision first.':
    trainingBesieged22(s,yard.id)?'Secure this orbit before training replacements.':
    occupied.has(yard.id)?'This barracks is already training replacements.':
    s.bc<cost?'Treasury needs '+cost+' BC.':null;
 return {id,wid:yard.id,additional,armor,cost,due:s.turn+2,reason};
}
function orderLiftMuster22(s,id,wid){
 if(!Number.isSafeInteger(wid))return false;
 const q=liftMuster22(s,id,wid);
 if(!q||q.reason)return false;
 const boat=s.realm16.boats.find(b=>b.id===id);
 s.bc-=q.cost;boat.muster22={wid:q.wid,armor:q.armor,due:q.due};
 logEvent(s,'Transport '+id+' musters replacements',s.worlds[q.wid].name+' will train '+q.additional+' companies by turn '+q.due+'.',boat.sys,'border');return true;
}
function advanceLiftMuster22(s,boat){
 const order=boat.muster22;
 if(!order||order.due>s.turn)return;
 const yard=colonyAt(s,order.wid),w=s.worlds[order.wid];
 delete boat.muster22;
 if(!yard?.built.includes('marine')||trainingBesieged22(s,w.id)){
  logEvent(s,'Transport '+boat.id+' muster interrupted','The port could not complete training. Existing companies remain aboard and the training credit was spent.',boat.sys,'border');return
 }
 boat.units=4;
 if(order.armor&&yard.built.includes('barracks'))boat.armor18=(boat.armor18||0)+order.armor;
 logEvent(s,'Transport '+boat.id+' ready','The replacement companies have boarded. The transport can dispatch.',boat.sys,'border');
}
function liftLeg16(s,id,sys){
 const f=s.realm16?.boats.find(x=>x.id===id),z=s.stars[sys];
 if(!f||!Number.isSafeInteger(sys)||!z?.known||f.to!==null||f.sys===sys||f.muster22)return null;
 if(s.stars[f.sys].worm===sys)return {turns:1};
 if(fleetNearest(s,sys).reach>fuelRange(s)+1e-8)return null;
 const r=terrainTravel16(s,s.stars[f.sys],z,fleetSpeed(s),s.terrain16.policy);
 return r.blocked?null:r
}
function sendLift16(s,id,sys,objective=null){
 if(objective!==null&&(!Number.isSafeInteger(objective)||s.worlds[objective]?.sys!==sys))return false;
 const r=liftLeg16(s,id,sys);if(!squadFree15(s)||!r)return false;
 const f=s.realm16.boats.find(x=>x.id===id);
 f.to=sys;f.left=f.total=r.turns;
 if(objective===null)delete f.objective21;else f.objective21=objective;
 logEvent(s,'Transport '+id+' departs',s.stars[sys].name+' expects the transport in '+r.turns+' turns.',sys,'border');return true
}
function troops16(s,sys){return s.realm16.boats.filter(x=>x.to===null&&x.sys===sys&&!x.muster22)}
function reinforce16(s,id,wid){
 const c=colonyAt(s,wid),e=s.realm16;if(!e||!squadFree15(s)||!c)return false;
 const f=troops16(s,s.worlds[wid].sys).find(q=>q.id===id);if(!f)return false;
 if(s.horizon18){const p=s.ground18.posts[wid]??=groundFresh18(s,wid);p.extra+=f.units-(f.armor18||0);p.heavy+=f.armor18||0}
 else c.guard16=(c.guard16||0)+f.units;
 e.boats=e.boats.filter(x=>x!==f);
 logEvent(s,'Reinforcements at '+s.worlds[wid].name,f.units+' units joined the permanent garrison. The transport was dismantled.',f.sys,'border');return true
}
function garrison16(s,c){if(s.horizon18)return groundDefense18(s,c.id);return 1+Number(c.built.includes('marine'))*2+Number(c.built.includes('barracks'))*3+(c.guard16||0)+Number(c.id===s.realm16.capital)*2}
function pending16(s,c){return groups14(s,c).reduce((n,x)=>n+(x.pending?x.count:0),0)}
function unrest16(s,c){
 const e=s.realm16,p=e?.provinces.find(x=>x.wid===c.id);
 if(!p||s.rivals[p.former].eliminated16||c.built.includes('alien'))return 0;
 const n=pending16(s,c);if(!n)return 0;
 return Math.max(0,Math.min(95,p.unrest-(charters17[p.charter17]?.calm||0)+3*n+12*Number(economy(s).rows[c.id].short>0)-4*garrison16(s,c)))
}
function worldScreen16(s,wid,replay=false){
 const w=s.worlds[wid],r=w&&s.rivals[w.owner],e=s.realm16;
 if(!e||!r||!s.stars[w.sys].known||!r.met)return null;
 const cap=w.sys===r.home&&wid===s.stars[r.home].worlds[0],pop=Math.floor(r.pops[wid]/1000);
 const d=e.defences.find(x=>x.wid===wid&&x.rid===r.id);
 const marines=s.horizon18?groundDefense18(s,wid):Math.max(1,Math.ceil(pop/3)+Number(cap)*2+Number(r.tech.includes('barracks'))-(d?.loss||0));
 const strong=Math.max(0,Number(cap)*2+Number(pop>=3)+(s.epoch17?industryDefence17(s,wid):Number(r.tech.includes('flux')))-(d?.breach||0));
 const ships=orbit11(s,w.sys).ships.filter(q=>q.design.groups.length);
 const units=troops16(s,w.sys).reduce((n,f)=>n+f.units,0);
 const enemy=replay?(inOrbit14(r,w.sys)?r:null):hostileFleet14(s,w.sys,r.id);
 const reason=!squadFree15(s)?'Resolve the current decision first.':!r.war?'At peace. A declaration of war ends treaties and trade.':enemy?(enemy.id===r.id?'The defending patrol holds this orbit.':'Another hostile fleet contests this orbit.'):!ships.length?'An equipped fleet must control this orbit.':'';
 return {wid,rid:r.id,cap,pop,marines,strong,units,reason,...(s.horizon18?{barrier:groundBarrier18(s,wid)}:{}),acted:d?.turn===s.turn,ships:ships.length,cleared:!!d?.cleared,contestedBy:enemy?.id??null}
}
function breach16(s,wid,replay=false){
 const q=worldScreen16(s,wid,replay);if(!q||q.reason||q.acted||!q.strong&&!q.marines)return false;
 const e=s.realm16;
 let d=e.defences.find(x=>x.wid===wid&&x.rid===q.rid);
 if(!d){d={wid,rid:q.rid,breach:0,loss:0,turn:0};e.defences.push(d)}
 return d
}
function orbital16(s,wid){
 const q=worldScreen16(s,wid);if(!q||q.reason||q.acted||!q.strong&&q.marines<=1)return false;
 const d=breach16(s,wid);if(!d)return false;
 d.turn=s.turn;if(q.strong){d.breach+=1;if(s.horizon18&&q.strong===1)d.cleared=true}else if(s.horizon18)groundDamage18(s,wid);else d.loss++;
 const w=s.worlds[wid];logEvent(s,'Orbital assault · '+w.name,q.strong?'One surface defence has gone offline. The civilian districts remain intact.':'The opposition has lost one garrison unit. No further orbital action this turn.',w.sys,'border');return true
}
function groundRoll16(s,wid,a,b,attack,defend){
 const steps=[[a,b]];
 // Each step removes one abstract unit, guaranteeing a finite contest.
 while(a&&b){
  const n=surveyHash15(s.seed,wid*1193+s.turn*353+steps.length*53)%100;
  if(n<Math.max(15,Math.min(85,50+attack-defend)))b--;else a--;
  steps.push([a,b])
 }
 return {steps,won:!!a,left:a||b}
}
function groundRating16(empire){return (empire.race==='Talve'&&!empire.custom?15:0)+['armor2','armor3','armor4','powered','barracks'].filter(k=>empire.tech.includes(k)).length*3}
function removeEmpire16(s,r){
 r.eliminated16=s.turn;if(s.horizon18&&typeof eliminateArmada18==='function')eliminateArmada18(s,r);r.met=false;r.ally=r.pact=r.war=false;r.warSince=r.truceUntil=0;r.invite=r.request=r.target=r.trade=r.research=null;r.eta=0;
 for(const k of ['mission15','tribute15','sharedSince','tributeAfter15'])delete r[k];
 s.spies.home+=s.spies.foreign[r.id];s.spies.foreign[r.id]=0;
 Object.assign(r.patrol,{units:[],to:null,total:0,left:0,lock:0});delete r.patrol.notice;
 eliminateCourt16(s,r);eliminateExplore16(s,r);
 s.realm16.threats=s.realm16.threats.filter(t=>t.rid!==r.id);
 logEvent(s,'The last '+r.race+' colony',r.name+' no longer hold a world. Their seat in the Council is vacant and all diplomatic obligations have ended.',null,'council');
 if(s.rivals.every(x=>x.eliminated16)){
  s.over={title:'Last empire standing',text:'Every inhabited system now answers to one government. The Council chamber is silent.'};
  logEvent(s,s.over.title,s.over.text,null,'legend')
 }
}
function land16(s,wid,ids=null){
 const q=worldScreen16(s,wid);if(!q||q.reason||!q.units||q.barrier)return false;
 const r=s.rivals[q.rid],e=s.realm16,w=s.worlds[wid],sys=w.sys;
 const boats=landingGroup17(s,sys,ids);
 if(!boats.length)return false;
 const strength=boats.reduce((sum,f)=>sum+f.units,0);
 const ground=s.horizon18?groundContest18(s.seed,s.turn,wid,groundForces18(s,boats),groundDefenders18(s,wid,q.strong)):groundRoll16(s,wid,strength,q.marines+q.strong,groundRating16(s),groundRating16(r));
 e.boats=e.boats.filter(f=>!boats.includes(f));
 const report={turn:s.turn,wid,rid:q.rid,kind:'landing',...ground};e.last=report;
 if(ground.won)return transferGround18(s,q,boats,ground);
 else{
  let d=e.defences.find(d=>d.wid===wid&&d.rid===q.rid);
  if(!d){d={wid,rid:q.rid,breach:0,loss:0,turn:s.turn};e.defences.push(d)}
  if(s.horizon18){
   groundHold18(s,wid,ground);d.turn=s.turn;d.breach+=q.strong-survivors18(ground,1,['Orbital support'])
  }else d.loss+=Math.max(0,q.marines-ground.left);
  logEvent(s,'The landing failed at '+w.name,r.name+' retain control. The transports committed to this landing have been lost.',sys,'border')
 }
 return true
}
function transferGround18(s,q,boats,ground,telepathic=false){
  const wid=q.wid,r=s.rivals[q.rid],e=s.realm16,w=s.worlds[wid],sys=w.sys;
  const pop=r.pops[wid];delete r.pops[wid];w.owner=null;
  const capacity=ecReservedRoom(s,ecCreate(wid,1000,[0,1,0],['housing']));
  if(!receiveColony14(s,wid,r.race,Math.min(pop,capacity*1000)))throw Error('Invalid occupation');
  const c=colonyAt(s,wid);if(!s.horizon18)c.guard16=1;syncIndustry17(s);
  if(s.horizon18){
   if(ground)groundDetach18(s,wid,boats,ground);else s.ground18.posts[wid]=groundFresh18(s,wid,true);
   groundCouncil18(s,wid,r,ground?'landing':'transfer')
  }else{
   let rest=ground.left-1;
   for(const f of boats)if(rest){f.units=Math.min(4,rest);rest-=f.units;e.boats.push(f)}
  }
  e.provinces.push({wid,former:r.id,since:s.turn,unrest:0,...(s.frontier22?{method22:ground?'landing':'transfer'}:{})});
  e.defences=e.defences.filter(d=>d.wid!==wid);
  if(r.patrol.notice?.sys===sys)delete r.patrol.notice;
  if(!Object.keys(r.pops).length)removeEmpire16(s,r);
  else if(q.cap){r.production=Math.floor(r.production/2);r.bc=Math.floor(r.bc/2)}
  logEvent(s,'A new government on '+w.name,ground?'The colony has changed hands. One unit stayed on the surface. Review food deliveries, integration and local unrest.':telepathic?'The Valei delegation secured the colony without a landing. All residents are integrated. Review the new government.':'Their delegation has transferred the colony and its surviving institutions. Review the local government.',sys,'border');
  return true
}
function calm16(s,wid){
 const e=s.realm16,p=e?.provinces.find(x=>x.wid===wid),c=colonyAt(s,wid);
 if(!p||!c||!squadFree15(s)||s.bc<25||p.aid===s.turn||!pending16(s,c)||p.unrest<=0)return false;
 p.aid=s.turn;s.bc-=25;p.unrest=Math.max(0,p.unrest-35);logEvent(s,'Civil relief · '+s.worlds[wid].name,'A 25 BC grant funds food distribution and translation services. Unrest falls by up to 35 points.',s.worlds[wid].sys,'border');return true
}
function loseWorld16(s,wid,r,why){
 const e=s.realm16,c=colonyAt(s,wid),w=s.worlds[wid];if(!c||!r||r.eliminated16)return false;
 const sys=w.sys;
 if(c.dockJob?.ship)polReleaseOfficer(s,c.dockJob.ship.id);
 w.owner=r.id;r.pops[wid]=Math.min(w.max*1000,c.pop);syncIndustry17(s);
 if(!e.lost.includes(wid))e.lost.push(wid);
 s.colonies=s.colonies.filter(x=>x!==c);e.provinces=e.provinces.filter(p=>p.wid!==wid);e.threats=e.threats.filter(p=>p.wid!==wid);
 if(e.capital===wid)e.capital=null;
 for(const q of s.rivals)if(q.patrol.notice?.sys===sys&&!fleetOwnPort(s,sys))delete q.patrol.notice;
 for(const l of s.leaders)if(l.sys===sys&&!s.colonies.some(v=>s.worlds[v.id].sys===sys)){l.sys=null;l.arrival=0}
 if(s.cycle15?.outage?.wid===wid)s.cycle15.outage=null;
 if(s.cycle15?.raid?.wid===wid)s.cycle15.raid=null;
 if(s.relocate15){s.relocate15=s.relocate15.filter(q=>canRelocate15(s,q.from)&&canRelocate15(s,q.to));if(!s.relocate15.length)delete s.relocate15}
 const displaced=s.transfers.filter(t=>t.to===wid||!s.frontier24&&t.from===wid);
 s.transfers=s.transfers.filter(t=>!displaced.includes(t));
 if(s.frontier24&&s.transfers.some(t=>t.from===wid)){
  logEvent(s,'Passenger convoys remain underway','Ships that departed '+w.name+' are still travelling to their assigned ports.',sys,'transfer');
 }
 for(const t of displaced){
  const dest=[...s.colonies].sort((a,b)=>Number(b.id===t.to)-Number(a.id===t.to)).find(d=>d.pop+1000*(ecDue(s,d)+1)<=ecReservedRoom(s,d)*1000);
  if(dest){dest.pop+=1000;dest.jobs[1]++;if(t.race&&t.race!=='me')adjustGroup14(dest,t.race,!!t.pending,1,1)}
  else if(r.pops[wid]+1000<=w.max*1000)r.pops[wid]+=1000
 }
 if(s.frontier&&[s.frontier.source,s.frontier.site].some(i=>Number.isInteger(i)&&s.worlds[i]?.sys===sys)&&!ferryPort13(s,sys)){delete s.legacy;delete s.frontier}
 if(s.legacy?.ours===wid)delete s.legacy;
 recallFleet16(s,[sys]);
 logEvent(s,why+' · '+w.name,r.name+' now govern the colony.'+(e.capital===null&&s.colonies.length?' Build an Imperial Capital to restore central administration.':''),sys,'border');
 if(!s.colonies.length){
  s.over={title:'The last colony',text:'Your last government has fallen at '+w.name+'. The surviving ships receive no further orders.'};
  s.council.pending=null;logEvent(s,s.over.title,s.over.text,sys,'legend')
 }
 return true
}
// Rival landings draw their troops from actual hulls in the blockading force
// and an industrial reserve. One force can contest one planet per system.
function rivalLandingProjection21(s,r,sys){
 const roster=shipsAt18(r,sys);
 const lift=roster.reduce((sum,u)=>sum+2+Math.floor(u.tier/2),0);
 const units=lift?Math.min(12,Math.floor(lift*.8)+Math.floor(polLevel(s)/2)+1):0;
 const cost=units*9;
 return {units,cost,funded:!!units&&r.production>=cost};
}
function advanceRealm16(s){
 const e=s.realm16;if(!e||s.over)return;
 for(const f of e.boats)if(f.to!==null&&!--f.left){f.sys=f.to;f.to=null;f.total=0;logEvent(s,'Transport '+f.id+' arrives',s.stars[f.sys].name+' reports '+f.units+' troops ready. Open Campaigns for assignments.',f.sys,'border')}
 if(s.frontier22)for(const f of e.boats)advanceLiftMuster22(s,f);
 for(const f of s.ships)if(f.wear16&&f.to===null&&fleetOwnPort(s,f.sys)){f.wear16=Math.max(0,f.wear16-3);if(!f.wear16)delete f.wear16}
 e.threats=e.threats.filter(t=>!(s.horizon18&&groundBarrier18(s,t.wid))&&blockadeSource14(s,s.worlds[t.wid].sys)?.id===t.rid&&s.worlds[t.wid].owner==='me');
 if(s.council.pending){for(const t of e.threats)t.due++;return}
 const candidates=s.colonies.slice();
 if(s.frontier21)candidates.sort((a,b)=>garrison16(s,a)-garrison16(s,b)||b.pop-a.pop||a.id-b.id);
 const committed=new Set(s.frontier21?e.threats.map(t=>s.worlds[t.wid].sys):[]);
 for(const c of candidates){
  const w=s.worlds[c.id],r=blockadeSource14(s,w.sys);
  if(!r||s.horizon18&&groundBarrier18(s,c.id))continue;
  const projection=s.frontier21?rivalLandingProjection21(s,r,w.sys):null;
  let t=e.threats.find(v=>v.wid===c.id);
  if(!t){
   if(projection&&(!projection.funded||committed.has(w.sys)))continue;
   committed.add(w.sys);
   t={wid:c.id,rid:r.id,due:s.turn+5};e.threats.push(t);
   logEvent(s,'Landing warning · '+w.name,r.name+' have closed the port. Five turns remain to restore access, reinforce the garrison or negotiate peace.',w.sys,'border')
  }else if(t.due<=s.turn){
   if(projection&&!projection.funded){
    e.threats=e.threats.filter(v=>v!==t);
    logEvent(s,'Landing called off at '+w.name,r.name+' lack reserves for a landing. The blockade remains in force.',w.sys,'border');
    continue;
   }
   if(projection)r.production-=projection.cost;
   const strength=projection?projection.units:4+polLevel(s)+Math.max(0,(s.horizon18&&typeof fleetCount18==='function'?fleetCount18(r,w.sys):r.patrol.units.length)-1);
   const q=s.horizon18?groundHome18(s,c,r,'defence',strength):groundRoll16(s,c.id,strength,garrison16(s,c),groundRating16(r),groundRating16(s));
   if(s.horizon18)groundAfterHome18(s,c,r,'defence',q);
   e.last={turn:s.turn,wid:c.id,rid:r.id,kind:'defence',...q};
   if(q.won)loseWorld16(s,c.id,r,'The port has fallen');
   else{t.due=s.turn+7;if(!s.horizon18)c.guard16=Math.max(0,q.left-1);logEvent(s,'The garrison holds · '+w.name,'The colony has held. The port remains closed until the blockade ends.',w.sys,'border')}
   if(s.over)return
  }
 }
 for(const p of e.provinces.slice()){
  const c=colonyAt(s,p.wid);if(!c)continue;
  p.unrest=unrest16(s,c);if(!p.unrest||s.turn<=p.since+1)continue;
  if(p.unrest>=35&&surveyHash15(s.seed,p.wid*3031+s.turn*107)%100<Math.floor(p.unrest/3)){
   const r=s.rivals[p.former],q=s.horizon18?groundHome18(s,c,r,'revolt',pending16(s,c)):groundRoll16(s,c.id,pending16(s,c),garrison16(s,c),0,0);
   if(s.horizon18)groundAfterHome18(s,c,r,'revolt',q);
   e.last={turn:s.turn,wid:c.id,rid:r.id,kind:'revolt',...q};
   if(q.won)loseWorld16(s,c.id,r,'Revolt');else{p.unrest=10;logEvent(s,'Civil unrest · '+s.worlds[p.wid].name,'The local government remains in office. Review integration and food supplies.',s.worlds[p.wid].sys,'border')}
   if(s.over)return
  }
 }
}
function validRealm16(s){
 const e=s.realm16,n=(v,limit=1e8)=>Number.isSafeInteger(v)&&v>=0&&v<=limit;
 if(!e)return e===undefined&&!s.rivals.some(r=>r.eliminated16!==undefined)&&s.ships.every(f=>f.wear16===undefined)&&s.colonies.every(c=>c.guard16===undefined);
 const cell=v=>n(v,s.worlds.length-1),star=v=>n(v,s.stars.length-1)&&s.stars[v].known,rid=v=>n(v,s.rivals.length-1);
 if(!s.cycle15||typeof e!=='object'||!n(e.serial)||e.capital!==null&&(!cell(e.capital)||s.worlds[e.capital].owner!=='me')||!['lost','boats','provinces','threats','defences'].every(k=>Array.isArray(e[k])))return false;
 if(!e.lost.every(cell)||new Set(e.lost).size!==e.lost.length||s.worlds[0].owner!=='me'&&!e.lost.includes(0)||!s.colonies.length!==(s.over?.title==='The last colony'))return false;
 if(e.provinces.length>s.colonies.length||new Set(e.provinces.map(p=>p.wid)).size!==e.provinces.length)return false;
 if(!e.provinces.every(p=>(p.charter17===undefined?p.signed17===undefined:s.epoch17&&Object.hasOwn(charters17,p.charter17)&&n(p.signed17,s.turn)&&p.signed17>=p.since)&&cell(p.wid)&&s.worlds[p.wid].owner==='me'&&rid(p.former)&&n(p.since,s.turn)&&n(p.unrest,95)&&(p.aid===undefined||n(p.aid,s.turn))&&(p.method22===undefined?!s.frontier22:!!s.frontier22&&['landing','transfer'].includes(p.method22))))return false;
 if(!e.threats.every(t=>cell(t.wid)&&s.worlds[t.wid].owner==='me'&&rid(t.rid)&&n(t.due,s.turn+10)&&t.due>s.turn)||e.threats.length>s.colonies.length)return false;
 if(e.defences.length>s.worlds.length*s.opponents||!e.defences.every(d=>cell(d.wid)&&rid(d.rid)&&n(d.loss)&&n(d.breach)&&n(d.turn,s.turn)))return false;
 if(e.boats.length>10000||new Set(e.boats.map(b=>b.id)).size!==e.boats.length||!e.boats.every(b=>n(b.id,e.serial)&&b.id&&star(b.sys)&&n(b.units,4)&&b.units&&n(b.total,100)&&n(b.left,b.total)&&(b.objective21===undefined||cell(b.objective21)&&s.worlds[b.objective21].sys===(b.to??b.sys))&&(b.to===null?!b.left&&!b.total:b.left&&star(b.to)&&b.sys!==b.to)))return false;
 if(!e.boats.every(b=>b.muster22===undefined||Boolean(s.frontier22&&b.muster22&&b.to===null&&b.units<4&&
    cell(b.muster22.wid)&&s.worlds[b.muster22.wid].sys===b.sys&&n(b.muster22.armor,1)&&(!b.muster22.armor||!b.armor18)&&
    n(b.muster22.due,s.turn+2)&&b.muster22.due>s.turn)))return false;
 const musters=e.boats.flatMap(b=>b.muster22?[b.muster22.wid]:[]);
 if(new Set(musters).size!==musters.length)return false;
 if(e.last!==null){const t=e.last;if(!cell(t.wid)||!rid(t.rid)||!n(t.turn,s.turn)||!['defence','landing','revolt'].includes(t.kind)||typeof t.won!=='boolean'||!n(t.left)||!Array.isArray(t.steps)||t.steps.length<2||!t.steps.every(v=>Array.isArray(v)&&v.length===2&&v.every(q=>n(q))))return false}
 if(s.rivals.some(r=>r.eliminated16!==undefined&&(!n(r.eliminated16,s.turn)||!r.eliminated16||r.met||r.war||r.target!==null||r.patrol.units.length||Object.keys(r.pops).length)))return false;
 if(s.ships.some(f=>f.wear16!==undefined&&(!f.design||!n(f.wear16,5000)))||s.colonies.some(c=>c.guard16!==undefined&&!n(c.guard16)))return false;
 return true
}
