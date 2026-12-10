// Colony sovereignty, relief, transport manifests and the last surface report.
function realmButton16(){
 const e=G.realm16;if(!e)return '';
 return btn('Campaigns'+(e.threats.length?' · '+e.threats.length:''),'openRealms16()',e.threats.length?'gold':'',false,'Planetary campaigns, transports and unrest')
}
function realmLinks16(){
 if(!G.realm16)return '';
 return '<div class="barrow">'+realmButton16()+btn('Scanner','openExplore16()')+btn('Terrain','openTerrain16()')+btn('Foreign affairs','openCourts16()')+'</div>'
}
function realmSystem16(sys){
 const z=G.stars[sys],traffic=exploreSystem16(sys);if(!G.realm16||!z?.known)return traffic;
 const entry=operationsEntry21(sys);
 return traffic+(entry?'<div class="barrow realmEntry21">'+entry+'</div>':'')
}
function realmMarkers16(){
 if(!G.realm16)return '';
 const points=new Set();
 return G.realm16.threats.map(t=>{
  const sys=G.worlds[t.wid].sys;if(points.has(sys))return '';points.add(sys);
  return '<span class="realmAlert16" aria-hidden="true" style="'+at10(G.stars[sys])+'">! '+Math.max(0,t.due-G.turn)+'t</span>'
 }).join('')
}
function realmOrderQueue16(c,key){
 const q=c.queue.slice();if(!PROJECTS[q.at(-1)].cost)q.pop();q.push(key);return q
}
function queueRealm16(c,key,title){
 if(!ecPossible(G,c,key))return '';
 const q=realmOrderQueue16(c,key),ok=squadFree15(G)&&ecQueueValid(G,c,q)&&(!c.paid||c.queue[0]===q[0]);
 return btn(title+' · '+ecCost(G,c,key)+' PP',"orderRealm16("+c.id+",'"+key+"')",'',!ok,ok?'Place this project at the end of the queue.':'Check the production queue or resolve the current decision.')
}
function realmDone16(ok,wid,message){
 if(!ok)return toast('The order could not be completed. Review the current position.');
 refreshMap();openRealms16(wid);if(message)toast(message)
}
function orderRealm16(wid,k){
 const c=colonyAt(G,wid);if(!c||!['transport','marine','barracks','alien','capital16'].includes(k)||!squadFree15(G))return;
 realmDone16(setQueue(G,wid,realmOrderQueue16(c,k)),wid,PROJECTS[k].name+' added to the queue.')
}
function guardRealm16(id,wid){realmDone16(reinforce16(G,id,wid),wid,'The transport has joined the permanent garrison.')}
function relieve16(wid){realmDone16(calm16(G,wid),wid,'A civil relief grant has reached the colony.')}
function launchLift16(id,sys,wid){
 const w=G.worlds[wid],dest=G.stars[sys],to=dest?.worlds.find(i=>G.worlds[i].owner==='me'||worldScreen16(G,i));
 const target=w?.sys===sys?wid:to??null;
 realmDone16(sendLift16(G,id,sys,target),target??wid,'Transport '+id+' bound for '+dest?.name+'.')
}
function orbitalOrder16(wid){realmDone16(orbital16(G,wid),wid,'The orbital action is recorded. Review the remaining opposition.')}
function musterTransportOrder22(id,yard,dest){
 const order=liftMuster22(G,id,yard);
 if(!order||!orderLiftMuster22(G,id,yard))return toast(order?.reason||'The replacement order is no longer available.');
 refreshMap();openTransportPlan21(dest)
}
function musterTransportButton22(boat,dest){
 const order=liftMuster22(G,boat.id);
 if(!order)return '';
 const hint=order.reason||order.additional+' replacement '+(order.additional===1?'company':'companies')+' ready on turn '+order.due+'.';
 return btn('Train replacements · '+order.cost+' BC','musterTransportOrder22('+boat.id+','+order.wid+','+(dest??order.wid)+')','',!!order.reason,hint)
}
function reviewLift16(id,wid=null){
 const f=G.realm16?.boats.find(t=>t.id===id);if(!f||f.to!==null)return openRealms16(wid);
 const current=G.worlds[wid]?.sys,origin=G.stars[f.sys],free=squadFree15(G);
 if(f.muster22)return openTransportPlan21(wid??f.muster22.wid);
 const choices=G.stars.filter(z=>z.known&&z.id!==f.sys).map(z=>({z,leg:liftLeg16(G,f.id,z.id)})).sort((x,y)=>Number(y.z.id===current)-Number(x.z.id===current)||Number(!x.leg)-Number(!y.leg)||(x.leg?.turns||0)-(y.leg?.turns||0)||x.z.id-y.z.id);
 const list=choices.map(({z,leg})=>{
  const flags=new Set(z.worlds.map(i=>G.worlds[i].owner).filter(v=>v!==null).map(v=>v==='me'?'Our port':G.rivals[v]?.met?G.rivals[v].name:'Unknown government'));
  const eta=leg?('Turn '+(G.turn+leg.turns)+(leg.cloud>0?' · Nebula':'')+(leg.detour?' · Detour':'')):'Out of range or blocked';
  return '<div class="realmRow16"><div><b>'+esc(z.name)+'</b><small>'+esc([...flags].join(' · ')||'No colony')+' · '+eta+'</small></div>'+btn(leg?'Send · '+leg.turns+'t':'Unavailable','launchLift16('+id+','+z.id+','+wid+')',current===z.id?'gold':'active',!free||!leg)+'</div>'
 }).join('');
 const guards=G.colonies.filter(c=>G.worlds[c.id].sys===f.sys).map(c=>btn('Reinforce '+G.worlds[c.id].name,'guardRealm16('+id+','+c.id+')','',!free)).join('');
 show('Transport '+id,'<div class="realm16"><h3>'+esc(origin.name)+' · '+f.units+' companies aboard</h3><p>Dispatch to a surveyed star or disband here to add all companies to a permanent garrison. A new destination cannot be assigned in transit.</p><div class="barrow">'+btn('Campaigns','openRealms16('+wid+')')+guards+musterTransportButton22(f,wid)+'</div><div class="realmRoutes16">'+(list||'<p>Survey another star to open a route.</p>')+'</div></div>','Transport orders  /  '+sd10())
}
function realmMetric16(title,n){return '<div><small>'+title+'</small><strong>'+n+'</strong></div>'}
function homeRealm16(c){
 const e=G.realm16,w=G.worlds[c.id],p=e.provinces.find(x=>x.wid===c.id),t=e.threats.find(x=>x.wid===c.id);
 const pending=pending16(G,c),local=troops16(G,w.sys),y=economy(G).rows[c.id],ground=garrison16(G,c);
 const projected=t&&G.frontier21&&typeof rivalLandingProjection21==='function'?rivalLandingProjection21(G,G.rivals[t.rid],w.sys):null;
 const recommend=t?opsNext21('Defend the colony',
  G.rivals[t.rid].name+' hold the orbit. A landing is expected on turn '+t.due+'.'+(projected?' Their current fleet could commit '+projected.units+' companies.':''),
  btn('Send a relief fleet','openFleetPicker21(null,[],'+w.sys+')','gold')+btn('Review peace terms','openTreaty14('+t.rid+')')):
  p?opsNext21('Occupation and recovery',pending?pending+' million residents remain in transition. Your garrison protects the colony while they integrate. Insufficient food increases unrest.':'All residents are integrated. The colony is now part of your economy.',btn('Open colony','openColony('+w.id+')','gold')+(y.short?btn('Review food supply','openFreight()','active'):'')):
  e.capital===null?opsNext21('Restore the capital','Build a new capital to restore administration.',queueRealm16(c,'capital16','Restore capital')):
  opsNext21('Garrison and transport operations',local.length?local.length+' local '+(local.length===1?'transport is':'transports are')+' available for permanent reinforcement or dispatch.':'There are no troop transports in orbit. Queue a transport or build local barracks.',btn('Arrange transports','openTransportPlan21('+w.id+')','gold'));
 const overview='<div class="realmMetrics16">'+realmMetric16('Garrison',ground)+realmMetric16('Unrest',p?p.unrest:'—')+realmMetric16('Industry',y.pp+' PP')+realmMetric16('Unmet food',y.short)+'</div>';
 const extra=G.horizon18?groundHomeUI18(c):'';
 const transition=p?charterPanel17(p,pending)+'<div class="barrow">'+btn('Civil relief · 25 BC','relieve16('+w.id+')','',!squadFree15(G)||G.bc<25||p.aid===G.turn||!pending||!p.unrest)+btn('Review residents','openPopulation14('+w.id+')')+queueRealm16(c,'alien','Integration center')+'</div>':'';
 const groundOrders=queueRealm16(c,'marine','Marine Barracks')+queueRealm16(c,'barracks','Armor Barracks');
 const reinforce=local.map(f=>btn('Disband transport '+f.id+' · +'+f.units+' garrison','guardRealm16('+f.id+','+w.id+')','',!squadFree15(G),'Permanently joins the troops to this colony.')).join('');
 const extraOrders='<details'+(t||p&&G.horizon18&&groundOptions18(G,w.id)?' open':'')+'><summary>'+((p||t)?'Local response and training':'Barracks, garrison, and standing orders')+'</summary>'+extra+transition+'<div class="barrow">'+groundOrders+reinforce+btn('Open construction','openBuild('+w.id+')')+'</div></details>';
 return recommend+overview+extraOrders
}
function operationWorld21(sys,wid=null){
 const candidates=G.stars[sys]?.worlds||[];
 if(candidates.includes(wid)&&(colonyAt(G,wid)||worldScreen16(G,wid)))return wid;
 const foreign=candidates.filter(id=>worldScreen16(G,id));
 const hostile=foreign.map(id=>worldScreen16(G,id)).filter(q=>G.rivals[q.rid].war);
 const staged=hostile.find(q=>q.cleared&&!q.reason)||hostile.find(q=>!q.strong&&!q.reason);
 return staged?.wid??hostile[0]?.wid??foreign[0]??candidates.find(id=>colonyAt(G,id))??null
}
function openSystemOperations21(sys,wid=null){
 const target=operationWorld21(sys,wid);
 if(target===null)return openSystem(sys,wid);
 return openRealms16(target)
}
function operationsEntry21(sys,wid=null){
 if(!G.realm16||!G.stars[sys]?.known)return '';
 const target=operationWorld21(sys,wid);
 if(target===null)return '';
 const w=G.worlds[target],q=worldScreen16(G,target);
 const warning=G.realm16.threats.some(t=>t.wid===target);
 const label=warning?'Review colony defence':q?'Planetary operations':'Garrison and transports';
 return btn(label,'openSystemOperations21('+sys+','+target+')',warning||q&&!q.reason?'gold':'active',false,w.name)
}
function arrivalOperations21(events){
 if(!G.realm16)return null;
 const arrival=events.map(e=>({event:e,arrival:/^Transport (\d+) arrives$/.exec(e.title)}));
 for(const {event,arrival:match} of arrival){
  if(!match)continue;
  const boat=G.realm16.boats.find(f=>f.id===Number(match[1])&&f.to===null&&f.sys===event.sys);
  if(boat&&boat.objective21!==undefined&&(colonyAt(G,boat.objective21)||worldScreen16(G,boat.objective21)))return boat.objective21;
  const worlds=G.stars[event.sys]?.worlds||[];
  const theatres=worlds.map(w=>worldScreen16(G,w)).filter(q=>q&&G.rivals[q.rid].war);
  const next=theatres.find(q=>!q.reason&&(!q.strong||q.cleared))||theatres[0];
  if(next)return next.wid;
 }
 for(const e of events){
  if(!Number.isInteger(e.sys)||!['arrival','survey'].includes(e.kind))continue;
  const targets=(G.stars[e.sys]?.worlds||[]).map(w=>worldScreen16(G,w)).filter(q=>q?.ships);
  const next=targets.find(q=>G.rivals[q.rid].war&&q.cleared&&!q.reason)||targets.find(q=>G.rivals[q.rid].war)||targets[0];
  if(next)return next.wid
 }
 return null
}
function campaignWar21(wid,commit=false){
 const q=worldScreen16(G,wid);
 if(!q)return openRealms16(wid);
 const r=G.rivals[q.rid],issue=warIssue14(G,r),w=G.worlds[wid];
 if(commit){
  if(issue||!declareWar14(G,r))return toast(issue||'The declaration is no longer available.');
  refreshMap();openRealms16(wid);return
 }
 const consequences=r.ally?'Your alliance, refuelling rights and trade will end.':r.pact?'Your non-aggression pact and trade will end.':'Trade and research agreements will end.';
 show('Declare war on '+r.name+'?','<div class="ops21"><p>'+esc(consequences)+' Combat orders will become available throughout their territory. Confirming declares war immediately. No ships move and no troops land.</p>'+(issue?'<p class="alarm10">'+esc(issue)+'</p>':'')+'<div class="barrow">'+btn('Declare war','campaignWar21('+wid+',true)','danger',!!issue)+btn('Return to '+w.name,'openRealms16('+wid+')')+'</div></div>','Diplomacy')
}
function opsPhase21(name,status,current){
 return '<li'+(current?' aria-current="step"':'')+'><strong>'+esc(name)+'</strong><span>'+esc(status)+'</span></li>'
}
function opsNext21(title,body,actions){
 return '<article class="opsNext21"><h3>'+esc(title)+'</h3><p>'+esc(body)+'</p>'+(actions?'<div class="barrow">'+actions+'</div>':'')+'</article>'
}
function transportTravel21(from,to){
 if(from===to)return 0;
 if(G.stars[from].worm===to)return 1;
 if(fleetNearest(G,to).reach>fuelRange(G)+1e-8)return null;
 const trip=terrainTravel16(G,G.stars[from],G.stars[to],fleetSpeed(G),G.terrain16?.policy??'fast');
 return trip.blocked?null:trip.turns
}
function queueTransport21(yard,wid,key='transport'){
 const c=colonyAt(G,yard);
 if(!c||!G.worlds[wid]||!['marine','transport'].includes(key)||!squadFree15(G))return;
 const list=realmOrderQueue16(c,key);
 if(c.queue.includes(key)||!setQueue(G,yard,list))return toast('Check the current construction queue before adding this order.');
 refreshMap();openTransportPlan21(wid)
}
function dispatchTransport21(id,wid){
 const sys=G.worlds[wid]?.sys;
 if(!sendLift16(G,id,sys,wid))return toast('This route is no longer available.');
 refreshMap();openTransportPlan21(wid)
}
function transportYards21(wid){
 const sys=G.worlds[wid].sys,rows=economy(G).rows;
 return G.colonies.map(c=>{
  const origin=G.worlds[c.id].sys,travel=transportTravel21(origin,sys),industry=rows[c.id].pp;
  const waiting=c.queue.indexOf('transport');
  const canBuild=ecPossible(G,c,'transport'),canPrepare=ecPossible(G,c,'marine');
  let turns=null;
  if(industry>0&&(canBuild||waiting>=0)){
   const orders=(waiting<0?realmOrderQueue16(c,'transport'):c.queue.slice(0,waiting+1));
   const work=orders.reduce((total,k)=>total+ecCost(G,c,k),0);
   turns=Math.max(orders.length,Math.ceil((work-c.pp)/industry));
  }
  return {c,travel,turns,waiting,canBuild,canPrepare,industry}
 }).sort((a,b)=>(a.travel===null)-(b.travel===null)||(a.turns??999)+(a.travel??999)-(b.turns??999)-(b.travel??999)||b.industry-a.industry||a.c.id-b.c.id)
}
function openTransportPlan21(wid){
 const w=G.worlds[wid],q=worldScreen16(G,wid);
 if(!G.realm16||!w||!(q||w.owner==='me'))return openRealms16();
 if(G.battle)return draw12();
 const z=G.stars[w.sys],free=squadFree15(G),hostile=q&&G.rivals[q.rid].war&&!!q.reason;
 const travel=G.realm16.boats.map(boat=>({boat,leg:boat.to===null?liftLeg16(G,boat.id,z.id):null}));
 const present=travel.filter(({boat})=>boat.to===null&&boat.sys===z.id&&!boat.muster22);
 const incoming=travel.filter(({boat})=>boat.to===z.id).sort((a,b)=>a.boat.left-b.boat.left);
 const available=travel.filter(({leg})=>leg).sort((a,b)=>a.leg.turns-b.leg.turns||a.boat.id-b.boat.id);
 const training=travel.filter(({boat})=>boat.muster22);
 const section=(head,body)=>'<section class="opsTable21"><h3>'+head+'</h3>'+body+'</section>';
 const row=(name,detail,actions='')=>'<div class="realmRow16"><div><strong>'+esc(name)+'</strong><small>'+esc(detail)+'</small></div>'+actions+'</div>';
 const name=boat=>'Transport '+boat.id+' · '+boat.units+' companies';
 const local=present.map(({boat})=>row(name(boat),'In orbit at '+z.name,musterTransportButton22(boat,wid))).join('');
 const underway=incoming.map(({boat})=>row(name(boat),'Arrives on turn '+(G.turn+boat.left)+' · '+G.stars[boat.sys].name+' → '+z.name)).join('');
 const recruiting=training.map(({boat})=>row(name(boat),'Training at '+G.worlds[boat.muster22.wid].name+' · Ready on turn '+boat.muster22.due)).join('');
 const ready=available.map(({boat,leg})=>row(name(boat),'From '+G.stars[boat.sys].name+' · '+leg.turns+' '+(leg.turns===1?'turn':'turns'),'<div class="barrow">'+btn('Dispatch transport '+boat.id,'dispatchTransport21('+boat.id+','+wid+')',!q?.units&&!incoming.length?'gold':'active',!free)+musterTransportButton22(boat,wid)+'</div>')).join('');
 const yardRow=({c,travel,turns,waiting,canBuild,canPrepare,industry})=>{
  let status=travel===null?'Target outside transport range.':travel===0?'Built directly in this orbit.':travel+' turns to target after construction.';
  if(waiting>=0)status='Transport already queued. '+status;
  if(turns!==null)status=(waiting>=0?'Estimated completion':'Estimated construction')+' · '+turns+' turns. '+status;
  if(!industry)status='No current industrial output. '+status;
  if(canBuild&&waiting<0)status=ecCost(G,c,'transport')+' PP. '+status;
  if(!canBuild&&canPrepare)status='Marine Barracks required. '+status;
  const key=canBuild?'transport':'marine';
  const queueOk=free&&travel!==null&&waiting<0&&(canBuild||canPrepare)&&!c.queue.includes(key)&&ecQueueValid(G,c,realmOrderQueue16(c,key));
  const action=queueOk?btn(canBuild?'Queue transport':'Queue Marine Barracks',"queueTransport21("+c.id+','+wid+",'"+key+"')",available.length||incoming.length?'':'active'):btn('Construction','openBuild('+c.id+')');
  return row(G.worlds[c.id].name,status,action)
 };
 const yards=transportYards21(wid);
 const yardBody=yards.slice(0,3).map(yardRow).join('')+(yards.length>3?'<details><summary>More colonies</summary>'+yards.slice(3).map(yardRow).join('')+'</details>':'');
 const blueprint=yards.some(x=>x.canBuild)?'':'<p>A transport requires fuel, an interstellar drive, Cold Fusion and Marine Barracks at its yard.</p><div class="barrow">'+btn('Review transport prerequisites',"openTechnology16('transport')")+'</div>';
 const stuck=travel.length>present.length+incoming.length+available.length+training.length?'<small>Other transports are already assigned or outside this system’s range.</small>':'';
 const cmd=fleetCommand(G);
 const capacity=cmd.used+'/'+cmd.total+' command points in use. Each transport uses one. '+(cmd.used>=cmd.total?'One additional transport would add 10 credits per turn in fees.':'');
 const next=present.length&&q&&!q.reason&&!q.barrier?btn('Prepare landing','confirmLanding16('+wid+')','gold'):btn('Back to '+w.name,'openRealms16('+wid+')','active');
 show('Transports to '+z.name,'<div class="ops21 realm16"><p>Transports carry ground companies. They remain in orbit after arriving until you order a landing.'+(hostile?' Secure the orbit with combat ships before relying on this route.':'')+'</p><small>'+capacity+'</small>'+
  (local||underway?section('At the objective or en route',local+underway):'')+(recruiting?section('Training replacements',recruiting):'')+section('Ready to dispatch',ready||'<p>No available transport can currently reach this objective.</p>')+stuck+section('Build at a colony',yardBody+blueprint)+'<div class="barrow">'+next+btn('Star map','dismiss()')+'</div></div>','Transport orders · '+w.name)
}
function foreignRealm16(q){
 const r=G.rivals[q.rid],w=G.worlds[q.wid],z=G.stars[w.sys],free=squadFree15(G);
 const accord=G.frontier22&&r.war?capitulation18(G,r.id):null;
 const surrender=accord&&!accord.reason&&accord.wid===w.id;
 const hostile=q.contestedBy??(inOrbit14(r,z.id)?r.id:null);
 const contested=hostile!==null,attack=r.war&&q.ships&&contested&&rivalInfo14(G,hostile,z.id);
 const control=r.war&&!contested&&q.ships>0;
 const ready=q.units>0&&!q.barrier&&control;
 const incoming=G.realm16.boats.filter(f=>f.to===z.id);
 const landing=btn('Prepare landing','confirmLanding16('+q.wid+')','gold',!ready||!free);
 const plan=btn('Arrange transports','openTransportPlan21('+q.wid+')','active');
 const armedIds=G.ships.filter(f=>f.design?.groups.length).map(f=>f.id);
 const reinforcements=armedIds.length?btn('Send combat ships','openFleetPicker21(null,['+armedIds+'],'+z.id+')','gold',!free):btn('Build combat ships','openDock()','gold',!free);
 const orbitState=!r.war?'At peace':!q.ships?'Combat ships needed':contested?'Defending fleet present':'Under your control';
 const defencesState=q.barrier?'Barrier active':q.strong?q.strong+' active':'Cleared';
 const groundState=q.units?q.units+' companies in orbit':incoming.length?incoming.length+' en route':'No transports here';
 const path='<ol class="opsPath21" aria-label="Progress toward landing">'+opsPhase21('Orbit',orbitState,!control)+opsPhase21('Orbital defences',defencesState,control&&!!q.strong)+opsPhase21('Landing',groundState,control&&!q.strong)+'</ol>';
 const engage=q.acted?'':G.tactical?btn('Attack orbital defences','beginSurface16('+w.id+',false)','gold')+btn('Auto resolve defences','beginSurface16('+w.id+',true)'):btn('Resolve orbital defences','beginSurface16('+w.id+',true)','gold');
 let next;
 if(!free)next=opsNext21('Resolve the pending decision',q.reason||'Orders resume after the active decision closes.');
 else if(!r.war){
  const issue=warIssue14(G,r);
  next=opsNext21('The colony is at peace',issue||'Entering foreign orbit does not start a battle. Negotiate with the government or review a declaration of war.',btn('Open diplomatic talks','openAudience('+r.id+')','active')+(!issue?btn('Review declaration','campaignWar21('+w.id+')','danger'):''));
 }else if(!q.ships)next=opsNext21('Send an armed fleet','A scout or transport without weapons cannot take control of this orbit. Send an equipped ship and wait for its arrival.',reinforcements);
 else if(contested){
  const patrol=G.rivals[hostile];
  const identity=hostile!==r.id&&patrol.met?patrol.name+' also have a hostile fleet here. ':'';
  next=opsNext21('Contest the orbit',attack?identity+'Review the fleets and engage the ships contesting this orbit. Transports cannot start a landing while any hostile fleet remains here.':identity+'The local fleets cannot engage again this turn. Review the fleet or advance a turn.',attack?btn('Engage defending fleet','prospect14('+hostile+','+z.id+','+w.id+')','gold'):btn('Fleet status','openFleets()'));
 }
 else if(surrender){
  next=opsNext21('Surrender offered',r.name+' are prepared to transfer '+(accord.worlds?accord.worlds.length+' remaining colonies.':'their last colony.'),btn('Review surrender','reviewAccord18('+r.id+')','gold'));
 }else if(q.strong){
  const action=q.acted?'Orbit orders were already used this turn. Assess the situation again next turn.':q.barrier?'The planetary barrier prevents any landing. Disable its orbital defences first.':'Disable the orbital stations to reduce support available to the garrison.';
  next=opsNext21('Clear the orbital defences',action,engage+(!q.units?plan:''));
 }else if(q.barrier)next=opsNext21('Landing blocked','An active planetary barrier is preventing the landing. Review local defences before committing transports.');
 else if(!q.units)next=opsNext21(incoming.length?'Transports are on the way':'Bring troops to this orbit',incoming.length?'The first transport arrives on turn '+(G.turn+Math.min(...incoming.map(f=>f.left)))+'. You can then choose which transports to land.':'Queue a troop transport at one of your colonies, then dispatch it to this system.',btn(incoming.length?'View incoming transports':'Arrange transports','openTransportPlan21('+w.id+')','gold'));
 else next=opsNext21('Ready to land','Choose which transports to commit. You’ll review the garrison and each transport before you confirm.',landing);
 const bombard=control&&!q.acted&&(q.strong||q.marines>1)?btn(q.strong?'Disable one orbital defence':'Suppress one garrison unit','orbitalOrder16('+w.id+')'):'';
 const advanced=(G.horizon18?groundEnemyUI18(q):'')+(bombard?'<p>Precision orbital action resolves immediately. The fleet can do this once per turn at this colony.</p><div class="barrow">'+bombard+'</div>':'')+(surrender&&q.strong?'<div class="barrow">'+engage+'</div>':'')+(q.strong&&ready?'<p>Landing with orbital defences intact exposes the transports to extra resistance.</p><div class="barrow">'+landing+'</div>':'');
 const more='<details><summary>Garrison and secondary orders</summary><p>'+q.marines+' garrison '+(q.marines===1?'company':'companies')+' · '+q.ships+' armed '+(q.ships===1?'ship':'ships')+' in orbit.</p>'+(trainingBesieged22(G,w.id)?'<p>Our fleet is holding the siege. The garrison cannot train replacements.</p>':'')+advanced+'<div class="barrow">'+(surrender&&!q.strong&&ready?landing:'')+plan+btn(r.war?'Review peace terms':'Border agreements','openTreaty14('+r.id+')')+btn('Fleet roster','openFleets()')+'</div></details>';
 return path+next+more
}
function confirmLanding16(wid){
 if(G.horizon18)return landingRoster18(wid);
 if(G.epoch17)return landingRoster17(wid);
 const q=worldScreen16(G,wid);if(!q||q.reason||!q.units)return openRealms16(wid);
 const w=G.worlds[wid];
 show('Landing at '+w.name,'<div class="realm16"><div class="realmHead16">'+planetIcon(w,94)+'<div><h3>'+q.units+' companies against '+(q.marines+q.strong)+'</h3><p>Every available transport in this orbit will take part. If the colony changes hands, one remaining company stays behind and survivors return to orbit. A failed landing costs all committed transports.</p></div></div><div class="barrow">'+btn('Back','openRealms16('+wid+')')+btn('Commit landing','invadeRealm16('+wid+')','gold')+'</div></div>','Planetary campaign  /  '+sd10())
}
function invadeRealm16(wid){
 if(!land16(G,wid))return toast('The landing could not proceed.');
 refreshMap();openGround16()
}
function openRealms16(wid=null){
 const e=G.realm16;
 if(!e)return openFleets();
 if(G.battle)return draw12();
 const own=G.colonies.map(c=>c.id);
 const foreign=G.worlds.flatMap(w=>{const q=worldScreen16(G,w.id);return q?[q]:[]});
 const all=[...own,...foreign.map(q=>q.wid)];
 if(!all.includes(wid))wid=e.threats[0]?.wid??foreign.find(q=>!q.reason&&q.units)?.wid??foreign.find(q=>!q.reason)?.wid??e.provinces.at(-1)?.wid??e.capital??all[0];
 const w=G.worlds[wid],c=w&&colonyAt(G,wid),r=w&&G.rivals[w.owner];
 const choices=(ids,title)=>ids.length?'<optgroup label="'+title+'">'+ids.map(id=>'<option value="'+id+'"'+(id===wid?' selected':'')+'>'+esc(G.worlds[id].name+(e.threats.some(t=>t.wid===id)?' · Landing warning':''))+'</option>').join('')+'</optgroup>':'';
 const selector=all.length>1?'<label class="opsTarget21">Colony <select onchange="openRealms16(Number(this.value))">'+choices(own,'Your territory')+choices(foreign.map(q=>q.wid),'Foreign territory')+'</select></label>':'';
 const body=w?'<div class="opsHeader21">'+planetIcon(w,58)+'<div><h3>'+esc(w.name)+'</h3><p>'+esc(G.stars[w.sys].name+' · '+(r?r.name:empireName13(G)))+'</p></div>'+selector+'</div>'+
  (c?homeRealm16(c):foreignRealm16(worldScreen16(G,wid))):'<p>No surveyed colony with accessible orders.</p>';
 const links=(w?btn('View system','openSystem('+w.sys+','+wid+')'):'')+(e.last?btn('Last ground report','openGround16()'):'')+btn('Star map','dismiss()')+(G.over?btn('Outcome','doTurn10()','gold'):'');
 show('Planetary operations','<div class="realm16 ops21">'+body+'<div class="barrow opsFooter21">'+links+'</div></div>','Turn '+G.turn,true)
}
let groundReplayView23=null;
function groundReplayActive23(view){
 return groundReplayView23===view&&view.host.isConnected&&el10('window10').open&&G.realm16?.last===view.t;
}
function stopGroundReplay23(){
 const view=groundReplayView23;if(!view)return;
 clearTimeout(view.timer);
 if(view.frame)cancelAnimationFrame(view.frame);
 view.observer?.disconnect();
 groundReplayView23=null;
}
function groundReportStep23(t,index){
 const end=t.steps.length-1,land=t.kind==='landing',home=land?t.won:!t.won;
 if(index===end){
  if(land)return home?
   ['Colony captured','The colony now answers to your government. One company stayed on the surface. Surviving troops returned to orbit.']:
   ['Landing repelled','The local garrison held. The committed transports were lost.'];
  return home?['Colony held','Your garrison held the colony.']:['Colony lost','Your government lost control of the colony.'];
 }
 if(index===0)return ['Ground combat replay','Both forces are in position.'];
 const before=t.steps[index-1],live=t.steps[index],side=t.details18?.loss[index-1]??Number(before[1]>live[1]);
 const losses=before[side]-live[side],force=side?'Defence':'Attack';
 return ['Ground combat replay',losses?force+' lost '+losses+(losses===1?' unit.':' units.'):force+' took damage.'];
}
function updateGroundReplay23(view,animate=false){
 if(!groundReplayActive23(view))return stopGroundReplay23();
 clearTimeout(view.timer);
 const {host,t,index,hitsRight}=view,end=t.steps.length-1,atEnd=index===end;
 if(atEnd)view.playing=false;
 const [title,message]=groundReportStep23(t,index);
 host.dataset.step=index;host.dataset.playing=String(view.playing);
 view.heading.textContent=title;view.detail.textContent=message;
 t.steps[index].forEach((count,side)=>{view.counts[side].textContent=count});
 view.position.textContent='Step '+index+' of '+end;view.progress.value=index;
 view.status.setAttribute('aria-live',view.playing?'off':'polite');
 view.toggle.textContent=view.playing?'Pause replay':atEnd?'Watch replay':'Play replay';
 view.previous.setAttribute('aria-disabled',String(!index));
 view.next.setAttribute('aria-disabled',String(atEnd));view.skip.setAttribute('aria-disabled',String(atEnd));
 if(view.breakdown)view.breakdown.innerHTML=groundPlayback18(t,index,[index-hitsRight[index],hitsRight[index]]);
 drawGroundScene23(view,animate);
 if(view.playing)view.timer=setTimeout(()=>{
  if(!groundReplayActive23(view))return;
  view.index++;updateGroundReplay23(view,true);
 },view.motion?780:index===0&&t.kind==='landing'?900:590);
}
function groundReplayAction23(view,action){
 if(!groundReplayActive23(view))return;
 const end=view.t.steps.length-1;
 if(action==='toggle'){
  view.playing=!view.playing;
  if(view.playing&&view.index===end)view.index=0;
 }else{
  view.playing=false;
  view.index=action==='skip'?end:Math.max(0,Math.min(end,view.index+(action==='next'?1:-1)));
 }
 updateGroundReplay23(view,action==='next'||action==='toggle'&&view.playing&&view.index===0);
}
function openGround16(index=-1,auto=false){
 stopGroundReplay23();
 const t=G.realm16?.last;if(!t)return openRealms16();
 const end=t.steps.length-1,i=index<0?end:Math.max(0,Math.min(index,end)),r=G.rivals[t.rid],w=G.worlds[t.wid],land=t.kind==='landing';
 const [title,message]=groundReportStep23(t,i);
 const side=(friendly,count,name,role)=>'<div>'+racePortrait(friendly?G.race:r.race,42)+'<span><small>'+role+'</small>'+esc(name)+'</span><b data-ground-count>'+count+'</b></div>';
 const occupation=w.owner==='me'?btn(land?'Manage occupied colony':'Review colony defence','openRealms16('+w.id+')','gold'):'';
 const main=G.over?btn('Review campaign outcome','doTurn10()','gold'):occupation||btn('Back to planetary operations','openRealms16('+w.id+')','gold');
 const controls='<button type="button" class="active" data-replay-action="toggle">'+(i===end?'Watch replay':auto?'Pause replay':'Play replay')+'</button>'+
  '<button type="button" data-replay-action="previous" aria-disabled="'+(i===0)+'">Previous step</button>'+
  '<button type="button" data-replay-action="next" aria-disabled="'+(i===end)+'">Next step</button>'+
  '<button type="button" data-replay-action="skip" aria-disabled="'+(i===end)+'">Skip to result</button>';
 const status='<section class="opsNext21"><div data-ground-status aria-live="polite" aria-atomic="true"><h3 data-ground-heading>'+title+'</h3><p data-ground-detail>'+message+'</p></div><div class="barrow">'+main+'</div></section>';
 const breakdown=t.details18?'<details><summary>Unit breakdown</summary><div data-ground-breakdown>'+groundPlayback18(t,i)+'</div></details>':'';
 const art=groundBackdrop23(w.climate).art;
 const reduce=typeof combatReducedMotion23==='function'?combatReducedMotion23():Boolean(globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches);
 show('Ground report · '+w.name,'<div class="realm16 ops21 groundReplay23" data-ground-replay23 data-step="'+i+'" data-playing="'+auto+'" data-motion="'+(reduce?'reduced':'full')+'">'+status+
  '<div class="groundSides16 groundSides23">'+side(land,t.steps[i][0],land?empireName13(G):t.kind==='revolt'?'Rebels':r.name,'Attack')+side(!land,t.steps[i][1],land?r.name:empireName13(G),'Defence')+'</div>'+
  '<div class="groundStage23" style="background-image:linear-gradient(180deg,#07121955,transparent 45%,#08131c99),url('+art+')"><canvas class="groundScene23" width="'+groundWidth23+'" height="'+groundHeight23+'" aria-hidden="true"></canvas></div>'+
  '<div class="groundTransport23"><div class="groundPosition23"><span data-ground-position>Step '+i+' of '+end+'</span><progress aria-label="Ground combat replay progress" max="'+end+'" value="'+i+'"></progress></div><div class="barrow groundActions23">'+controls+btn('Star map','dismiss()')+'</div></div>'+
  breakdown+'</div>','Turn '+t.turn+' · '+({defence:'Defence',landing:'Landing',revolt:'Revolt'})[t.kind],true);
 const host=document.querySelector('[data-ground-replay23]');if(!host?.querySelector)return;
 const hitsRight=[0];
 for(let step=1;step<=end;step++){
  hitsRight.push(t.details18?hitsRight[step-1]+t.details18.loss[step-1]:t.steps[0][1]-t.steps[step][1]);
 }
 const query=selector=>host.querySelector(selector);
 const view={t,host,index:i,hitsRight,playing:auto,motion:reduce,frame:0,timer:0,
  scene:query('canvas'),terrain:groundTerrain23(w.climate,surveyHash15(G.seed,t.wid*19+t.turn*37)),
  heading:query('[data-ground-heading]'),detail:query('[data-ground-detail]'),status:query('[data-ground-status]'),
  counts:host.querySelectorAll('[data-ground-count]'),position:query('[data-ground-position]'),progress:query('progress'),
  breakdown:query('[data-ground-breakdown]'),toggle:query('[data-replay-action="toggle"]'),
  previous:query('[data-replay-action="previous"]'),next:query('[data-replay-action="next"]'),skip:query('[data-replay-action="skip"]')};
 groundReplayView23=view;
 host.addEventListener('click',event=>{
  const button=event.target.closest('[data-replay-action]');
  if(button&&button.getAttribute('aria-disabled')!=='true')groundReplayAction23(view,button.dataset.replayAction);
 });
 view.observer=new MutationObserver(()=>{
  if(groundReplayView23===view&&!groundReplayActive23(view))stopGroundReplay23();
 });
 view.observer.observe(host.parentElement,{childList:true});
 view.observer.observe(el10('window10'),{attributes:true,attributeFilter:['open']});
 updateGroundReplay23(view);
}
// A current campaign position assembled with ordinary movement and yard orders.
function operationOpening21(tactical=true,rules22=false){
 const s=newGame(8123,undefined,'Advanced','Small','Average',7,'Average',tactical,null,false,
  {realm:true,epoch:true,horizon:true,renewal:true,generation:true,frontier21:true,frontier22:rules22,events:false,antarans:false});
 const target=13;
 const ok=v=>{if(!v)throw Error('Hangfire staging failed on turn '+s.turn)};
 while(moveJob(s,0,2,1)){}
 ok(dockQueue(s,0,2));
 ok(sendShip(s,4,target));
 ok(sendShip(s,5,target));
 while(s.turn<25&&!s.ships.some(f=>f.id>5&&f.to===null&&f.sys===target)){
  for(const ship of s.ships.filter(f=>f.id>5&&f.to===null&&f.sys===0&&f.design))ok(sendShip(s,ship.id,target));
  if(s.council.pending){
   if(!s.council.pending.decided)ok(castVote(s,null));
   if(s.council.pending)ok(resolveCouncil(s,false))
  }
  ok(nextTurn(s));
 }
 ok(worldScreen16(s,27)?.ships>=3&&validGame(s));
 return s
}
