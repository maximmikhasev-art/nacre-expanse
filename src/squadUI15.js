// UI-only selections never enter a save. A map order is bound to the current
// campaign and turn. A restored game, or an individual order, supersedes it.
let squadTarget15=null,squadDraft15=null;
function assignedSquad15(f){
 const d=squadTarget15;
 if(!d||d.game!==G||d.turn!==G.turn||d.ids[0]!==target10){squadTarget15=null;return null}
 return d.ids[0]===f?.id?d.ids:null
}
function squadRange15(f){
 const ids=assignedSquad15(f),ships=ids?squadMembers15(G,ids):[f];
 return ships.length?Math.min(...ships.map(q=>shipRange(G,q))):0
}
function mapLabel15(f){
 const ids=assignedSquad15(f);
 return ids?.length>1?ids.length+' ships · '+G.stars[f.sys].name:f.name
}
function mapLeg15(f,id){
 const ids=assignedSquad15(f);
 return ids?squadLeg15(G,ids,id):route(G,f.id,id)
}
function clearLine15(){el10('fleetPreview15')?.remove()}
function hoverSquad15(id){
 clearLine15();
 const f=G.ships.find(q=>q.id===target10),z=G.stars[id],svg=el10('sky').querySelector('svg.svg10');
 if(!f||!z||!svg)return;
 const here=fleetPos(G,f),leg=mapLeg15(f,id),line=document.createElementNS('http://www.w3.org/2000/svg','polyline');
 for(const [k,v] of Object.entries({id:'fleetPreview15',points:(leg.points||[here,z]).map(p=>p.x+','+p.y).join(' '),stroke:leg.ok?'#70ffd1':'#ff6d60','stroke-width':'2.6','stroke-dasharray':leg.ok?'none':'7 4','vector-effect':'non-scaling-stroke'}))line.setAttribute(k,v);
 svg.append(line)
}
function plotSquad15(to){
 const f=G.ships.find(q=>q.id===target10),ids=assignedSquad15(f);
 if(!ids)return false;
 reviewFleetCourse21(ids,to);
 return true;
}
function targetSquad15(ids=squadDraft15?.ids){
 const ships=squadMembers15(G,ids);
 if(!squadFree15(G)||!ships.length||ships.some(f=>!fleetCanOrder(G,f)))return toast('No ships can receive these orders.');
 const f=ships[0];sel10=f.sys;target10=f.id;squadTarget15={game:G,turn:G.turn,ids:ids.slice()};dismiss()
}
function fleetIndex15(){
 const groups=new Map();
 for(const f of G.ships){
  if(f.type==='base')continue;
  const key=[f.sys,f.to,f.total,f.left,f.ax,f.ay,f.via,f.underway,f.recalled16,f.nav16?.policy,f.nav16?.navigator,f.nav16?.speed].join('/');
  if(!groups.has(key))groups.set(key,{list:[],pos:fleetPos(G,f),sys:f.sys});
  groups.get(key).list.push(f)
 }
 const own=[...groups.values()].map(g=>{
  const f=g.list[0],flying=f.to!==null;
  return {...g,f,act:flying?'openTransit15('+f.id+')':'openSquad15('+f.sys+')',
   text:(flying?sk10(G.stars[f.to])+' · '+f.left+'t':G.stars[f.sys].name)+' · '+g.list.length}
 });
 const others=G.horizon18?armadaPins18():G.rivals.filter(r=>visiblePatrol14(G,r)).map(r=>{
  const p=r.patrol,a=G.stars[p.sys],b=G.stars[p.to],z=b||a,t=b?p.left/p.total:1;
  const pos=!b?a:!a.known&&!omni13(G)&&!r.ally?b:{x:t*a.x+(1-t)*b.x,y:t*a.y+(1-t)*b.y};
  return {r,pos,text:r.race+' · '+sk10(z)+(b?' · '+p.left+'t':''),act:'openBorder14('+r.id+')'}
 });
 return [...own,...others]
}
function squadKeys15(e){
 if(!['1','2'].includes(e.key)||e.ctrlKey||e.altKey||e.metaKey||e.repeat||e.defaultPrevented||G?.battle||!G||/INPUT|TEXTAREA|SELECT/.test(e.target?.tagName||''))return false;
 const modal=el10('window10').open;
 if(modal&&!['Fleet operations','Fleet orders','Fleet in transit','Borders'].includes(lastWindow10))return false;
 const groups=fleetIndex15();if(!groups.length)return false;
 const prev=(lastWindow10==='Fleet orders'||lastWindow10==='Fleet in transit')?squadDraft15?.anchor:null;
 const i=prev?groups.findIndex(o=>o.list?.some(f=>f.id===prev)):lastWindow10==='Borders'?groups.findIndex(g=>g.r&&el10('inside').querySelector('.courtTabs14 button.active')?.textContent.startsWith(g.r.race)):-1;
 const g=groups[(i<0?(e.key==='1'?0:groups.length-1):i+(e.key==='1'?1:groups.length-1))%groups.length];
 e.preventDefault();target10=null;squadTarget15=null;
 if(g.r)openBorder14(g.r.id);else if(g.f.to===null)openSquad15(g.f.sys);else openTransit15(g.f.id);
 return true
}
function openSquad15(sys){
 const f=G.ships.find(ship=>ship.sys===sys&&ship.to===null&&ship.type!=='base');
 if(!f)return openFleets(sys);
 startSquad15(f.id);
}
function openTransit15(id){
 const f=G.ships.find(ship=>ship.id===id);
 if(!f||f.type==='base')return openFleets();
 startSquad15(id);
}
function openFleetPicker21(sys=null,ids=[],dest=null){
 if(!Number.isInteger(dest)||!G.stars[dest]){
  if(sys===null)return openFleets();
  const f=G.ships.find(ship=>ship.sys===sys&&ship.to===null&&ship.type!=='base');
  return f?startSquad15(f.id,ids.length?ids:null):openFleets(sys);
 }
 const candidates=fleetIndex15().filter(g=>!g.r&&g.f.to===null&&g.f.sys!==dest&&(sys===null||g.f.sys===sys)).map(g=>{
  const chosen=g.list.filter(f=>route(G,f.id,dest).ok&&(ids.length===0||ids.includes(f.id)));
  return {sys:g.f.sys,ids:chosen.map(f=>f.id)};
 }).filter(g=>g.ids.length);
 if(candidates.length===1){
  const selected=candidates[0].ids;
  return startSquad15(selected[0],selected,dest);
 }
 const rows=candidates.map(g=>'<div class="fleetPickerRow21"><div><strong>'+fxLabel(g.sys)+'</strong><small>'+fleetCount21(g.ids.length)+' in range</small></div>'+
  btn('Choose ships',`startSquad15(${g.ids[0]},[${g.ids}],${dest})`,'gold')+'</div>').join('');
 show('Reinforcements to '+sk10(G.stars[dest]),'<div class="fx-panel fleetPage21"><p>Choose a group of ships in the same orbit. Troop transports have their own dispatch orders.</p>'+
  (rows||'<p class="fleetEmpty21">No idle ships can reach this system with the current fuel range.</p>')+
  '<div class="fx-footer">'+btn('Destination','openSystem('+dest+')')+btn('Fleets','openFleets()')+'</div></div>','Choose departure');
}

let fleetReview21=null;
function startSquad15(id,ids=null,dest=null){
 const peers=squadPeers15(G,id);
 if(!peers.length)return openFleets();
 target10=null;
 squadTarget15=null;
 fleetReview21=null;
 const chosen=ids===null?peers.map(f=>f.id):[...new Set(ids)].filter(n=>peers.some(f=>f.id===n));
 squadDraft15={game:G,turn:G.turn,anchor:id,ids:chosen,dest};
 drawSquad15();
}
function liveFleetDraft21(){
 const d=squadDraft15;
 return d&&d.game===G&&d.turn===G.turn&&G.ships.some(f=>f.id===d.anchor)?d:null;
}
function toggleSquad15(id){
 const d=liveFleetDraft21();
 if(!d)return openFleets();
 const ids=squadPeers15(G,d.anchor).map(f=>f.id);
 if(id===0)d.ids=d.ids.length===ids.length?[]:ids;
 else if(ids.includes(id))d.ids=d.ids.includes(id)?d.ids.filter(i=>i!==id):[...d.ids,id];
 drawSquad15(id===0?'fleetToggleAll21':'fleetPick21-'+id);
}
function changeFleetDestination21(value){
 const d=liveFleetDraft21();
 if(!d)return openFleets();
 const id=value===''?null:Number(value);
 d.dest=Number.isInteger(id)&&G.stars[id]?id:null;
 drawSquad15('fleetDestination21');
}
function destinationChoices21(f,ids,destination){
 const choices=G.stars.filter(z=>(f.underway||z.id!==f.sys)&&z.id!==f.to)
  .map(z=>({z,leg:squadLeg15(G,ids,z.id)}))
  .filter(x=>x.leg.ok||x.z.id===destination)
  .sort((a,b)=>Number(b.leg.ok)-Number(a.leg.ok)||a.leg.turns-b.leg.turns||a.leg.distance-b.leg.distance||a.z.id-b.z.id);
 return choices.map(({z,leg})=>[z.id,leg.ok?fxETA(leg.turns):'Unavailable',!leg.ok]);
}
function orderPlot25(f,choices,selected,leg){
 const origin=fleetPos(G,f),destination=G.stars[selected],options=new Map(choices.filter(row=>!row[2]));
 const points=destination&&leg?.ok?(leg.points||[origin,destination]).map(terrainChartPoint16).join(' '):'';
 const line=points?'<svg viewBox="0 0 28 18" preserveAspectRatio="none" aria-hidden="true"><polyline points="'+points+'" fill="none" stroke="#f6d293" stroke-dasharray="5 3" stroke-width="2" vector-effect="non-scaling-stroke"/></svg>':'';
 const pins=G.stars.map(z=>{
  const enabled=options.has(z.id),chosen=z.id===selected,here=!f.underway&&z.id===f.sys;
  const style=at10(z)+';--glow:'+z.color;
  if(!enabled)return '<span aria-hidden="true" class="pin13'+(here?' start13':'')+'" style="'+style+'"><i></i></span>';
  const note=navName25(z)+' · '+options.get(z.id);
  return '<button type="button" class="pin13 possible13" data-order-star="'+z.id+'" aria-label="'+esc(note)+'" title="'+esc(note)+'" aria-pressed="'+chosen+'" style="'+style+'" onclick="changeFleetDestination21('+z.id+')"><i></i></button>'
 }).join('');
 return '<div class="plot13 orderPlot25" role="group" aria-label="Destination system">'+terrainMap16()+line+pins+(f.underway?'<span class="flightPoint25" style="'+at10(origin)+'" aria-hidden="true"></span>':'')+'</div>'
}
function fleetRouteNotice21(dest,ships){
 const z=G.stars[dest];
 if(!z?.known)return 'The crew will survey this system on arrival.';
 if(z.id===5&&!G.orionOpen)return 'The quarantine approach is restricted. Review it from the destination screen.';
 const inForeign=z.worlds.map(i=>G.worlds[i].owner).filter(Number.isInteger);
 const enemies=G.rivals.filter(r=>r.met&&r.war&&(inForeign.includes(r.id)||inOrbit14(r,dest)));
 if(enemies.length)return 'This is a hostile system. On arrival, open Orbit and landing to inspect enemy fleets, defences and available landing orders.';
 if(inForeign.length)return 'This system contains a foreign colony. Entering orbit does not declare war. The system screen shows relations and available orders.';
 if(ships.some(f=>f.type==='ship')&&z.worlds.some(i=>G.worlds[i].owner===null))return 'A colony ship is in the group. Choose a vacant planet from the system screen on arrival.';
 if(ships.some(f=>f.type==='outpost'))return 'A ship in this group can establish a refuelling outpost after arrival.';
 return 'The ships will wait in orbit for their next orders.';
}
function fleetDetailActions21(f,d,peers){
 const scout=peers.find(ship=>ship.id===f.id&&shipRole21(ship)==='Scout')||peers.find(ship=>shipRole21(ship)==='Scout');
 const survey=scout?btn(scout.plan?.paused?'Resume survey plan':'Plan automatic survey','openRoutes13('+scout.id+')'):'';
 const history=f.design&&G.epoch17?btn('Service record','openCareer17('+f.id+')'):'';
 return '<details class="fleetDetails21"><summary>Other ship orders</summary><div class="fleetActions21">'+
  btn('Locate on map','focusStar('+(f.to??f.sys)+')')+survey+history+
  (f.to===null?btn('Scrap selected…','reviewScrap15()','',!d.ids.length||!squadFree15(G)):'')+'</div></details>';
}
function drawSquad15(focusId=null){
 const d=liveFleetDraft21();
 if(!d)return openFleets();
 const f=G.ships.find(ship=>ship.id===d.anchor);
 if(f.type==='base')return openShip(f.id);
 const peers=squadPeers15(G,d.anchor),ships=squadMembers15(G,d.ids),moving=f.to!==null;
 const ready=ships.length>0&&squadFree15(G)&&ships.every(ship=>fleetCanOrder(G,ship));
 const capacity=ships.length?Math.min(...ships.map(ship=>shipRange(G,ship))):0;
 const cards=peers.map(ship=>{
  const checked=d.ids.includes(ship.id);
  return '<div class="fleetPick21'+(checked?' chosen21':'')+'"><label class="fleetChoice27"><input type="checkbox" id="fleetPick21-'+ship.id+
   '" data-squad="'+ship.id+'" onchange="toggleSquad15('+ship.id+')"'+(checked?' checked':'')+'><span class="fleetGlyph21">'+fxIcon11(ship,74)+
   '</span><span><strong>'+esc(ship.name)+'</strong><small>'+esc(shipRole21(ship))+(ship.plan?' · Survey plan active':'')+
   ' · <span class="fleetShipStat21">'+displayRange11(shipRange(G,ship))+' pc · '+dockCP(ship)+' CP</span></small></span></label>'+fleetRefitAction27(ship)+'</div>';
 }).join('');
 const toggle='<button type="button" class="fleetText21" id="fleetToggleAll21" onclick="toggleSquad15(0)">'+(ships.length===peers.length?'Clear selection':'Select all')+'</button>';
 const current=f.to??f.sys;
 const status=moving?(f.recalled16?'Fuel access lost. These ships are returning automatically.':f.underway&&!ready?'Orders resume when these ships reach port or come within communication range.':f.underway?'The selected ships can receive a new course.':'You can cancel departure for the selected ships until the next turn.'):'Select the ships that should fly together.';
 const cancel=moving&&!f.underway?btn('Cancel departure','recallSquad15()','',!ships.length||!squadFree15(G)):'';
 const operations=moving?'':operationButton21(f.sys);
 const place=G.stars[current]?.known&&!operations?btn(moving?'Open destination':'Open system','openSystem('+current+')'):'';
 const selection='<section class="fleetStep21"><div class="fleetStepHead21"><h3>Choose ships</h3><span>'+ships.length+' / '+peers.length+' selected</span>'+toggle+'</div><div class="fleetPicks21">'+cards+'</div></section>';
 const destinations=ready?destinationChoices21(f,d.ids,d.dest):[];
 const leg=Number.isInteger(d.dest)?squadLeg15(G,d.ids,d.dest):null;
 const guidance=!ships.length?'Select at least one ship.':!ready?'The selected ships cannot receive movement orders.':
  !destinations.length?'No other systems are in range. A closer port or longer-range fuel cells can extend your reach.':
  leg?.ok?'Arrives on turn '+(G.turn+leg.turns)+' · '+fxETA(leg.turns):leg?.reason||'Pick a ringed star · Shared range '+displayRange11(capacity)+' pc';
 const destination=ready?'<section class="fleetStep21 courseStep25"><div class="fleetStepHead21"><h3>'+(moving?'Change destination':'Destination')+'</h3>'+btn('Pick on map','targetSquad15(['+d.ids+'])')+'</div>'+
  orderPlot25(f,destinations,d.dest,leg)+'<div class="courseReadout25"><span id="fleetDestination21" tabindex="-1">'+(leg?'<b>'+esc(navName25(G.stars[d.dest]))+'</b>':'')+'<small>'+esc(guidance)+'</small></span>'+
  btn('Review route','reviewFleetCourse21(['+d.ids+'],'+d.dest+')','gold',!leg?.ok)+'</div></section>':'';
 const index=ready&&destinations.length?'<section class="fleetStep21 orderIndex25"><h3>Star index</h3>'+orderList25('fleet',destinations,d.dest)+'</section>':'';
 const settlers=moving?[]:peers.filter(ship=>
  ['ship','outpost'].includes(ship.type)&&G.stars[f.sys].worlds.some(wid=>!fleetLandingCheck(G,ship,wid)));
 const land=settlers.map(fxOrbit).join('');
 show(moving?'Fleet in transit':'Fleet orders','<div class="fx-panel fleetPage21"><header class="fleetOrderHead21"><div>'+fxTrip(f)+
  '<p>'+esc(status)+'</p></div><div class="fleetActions21">'+place+operations+cancel+'</div></header>'+
  '<div class="fleetOrderGrid21">'+selection+destination+index+'</div>'+
  (land?'<details class="fleetDetails21" open><summary>Colonies and outposts</summary>'+land+'</details>':'')+
  fleetDetailActions21(f,d,peers)+'<div class="fx-footer">'+btn('Fleets','openFleets()')+'</div></div>',fleetCount21(peers.length),true);
 if(!focusId&&ships.length===1)el10('fleetPick21-'+ships[0].id)?.closest?.('.fleetPick21')?.scrollIntoView?.({block:'nearest',inline:'nearest'});
 if(focusId){
  fleetFocus21(focusId);
  el10(focusId)?.scrollIntoView?.({block:'nearest',inline:'nearest'})
 }
}
function reviewFleetCourse21(ids,to,back=null){
 const leg=squadLeg15(G,ids,to),ships=squadMembers15(G,ids);
 if(!leg.ok||!ships.length)return toast(leg.reason||'Course unavailable.');
 const f=ships[0],replacing=ships.some(ship=>ship.plan);
 fleetReview21={game:G,turn:G.turn,ids:ids.slice(),to,anchor:f.id,back};
 const depart=f.underway?'Confirm diversion':f.to!==null?'Replace course':'Confirm departure';
 const line=f.underway?'In transit':fxLabel(f.sys);
 const method=leg.worm?'Wormhole':leg.instant?'Star gate':leg.gate?'Jump gate':'Hyperspace';
 const route=leg.distance!=null&&Number.isFinite(leg.distance)?' · '+leg.distance.toFixed(1)+' pc':'';
 const notes=terrainHint16(leg);
 const arrival='Arrives on turn '+(G.turn+leg.turns);
 show('Review route','<div class="fx-panel fleetPage21"><section class="fleetReview21"><p class="fleetPath21">'+line+' <span aria-hidden="true">→</span> '+esc(navName25(G.stars[to]))+'</p>'+
  '<p class="fleetArrival21">'+arrival+' <small>'+fxETA(leg.turns)+' · '+esc(method+route+notes)+'</small></p>'+
  '<p>'+esc(fleetRouteNotice21(to,ships))+'</p></section>'+
  '<section class="fleetCrewSummary21"><h3>'+fleetCount21(ships.length)+' selected</h3><p>'+esc(ships.map(ship=>ship.name+' ('+shipRole21(ship).toLowerCase()+')').join(', '))+'</p>'+
  (replacing?'<p class="fleetAlert21">This order replaces the selected scout’s queued surveys.</p>':'')+
  (ships.some(ship=>ship.refit27)?'<p class="fleetAlert21">Changing course cancels the refit trip for '+esc(ships.filter(ship=>ship.refit27).map(ship=>ship.name).join(', '))+'.</p>':'')+'</section>'+
  '<div class="fleetActions21 fleetReviewActions21">'+btn('Back to orders','reviseFleetCourse21()')+btn(depart,'confirmFleetCourse21()','gold')+'</div></div>','Movement order');
}
function reviseFleetCourse21(){
 const d=fleetReview21;
 if(!d||d.game!==G||d.turn!==G.turn)return openFleets();
 if(d.back)return d.back();
 startSquad15(d.anchor,d.ids,d.to);
}
function confirmFleetCourse21(){
 const d=fleetReview21;
 if(!d||d.game!==G||d.turn!==G.turn)return toast('The fleet changed. Open its current orders to set a new course.');
 const leg=squadLeg15(G,d.ids,d.to);
 if(!leg.ok||!sendSquad15(G,d.ids,d.to))return toast(leg.reason||'Course unavailable.');
 fleetReview21=null;
 target10=null;
 squadTarget15=null;
 chime10('click');
 refreshMap();
 openTransit15(d.anchor);
 toast('Order set. Arrival on turn '+(G.turn+leg.turns)+'.');
}
function recallSquad15(){
 const d=liveFleetDraft21();
 if(!d||!cancelSquad15(G,d.ids))return toast('Departure can only be cancelled before ships leave orbit.');
 const first=d.ids[0],cancelled=d.ids.slice();
 refreshMap();startSquad15(first,cancelled);
 toast('Departure cancelled for '+fleetCount21(cancelled.length)+'.');
}
function reviewScrap15(){
 const d=liveFleetDraft21(),quote=d&&scrapQuote15(G,d.ids);
 if(!quote)return;
 const rows=squadMembers15(G,d.ids).map(f=>'<div class="fx-cargo"><span>'+esc(f.name)+'</span><b>'+fleetScrapValue(G,f)+' BC</b></div>').join('');
 show('Scrap selected ships?',rows+'<p>These ships will be withdrawn from service. Their officers will return to the assignment pool. Recover '+quote.credit+' BC and release '+quote.command+' command points.</p><div class="barrow">'+btn('Keep fleet','drawSquad15()')+btn('Confirm scrap','confirmScrap15()','danger')+'</div>','Fleet operations');
}
function confirmScrap15(){
 const d=liveFleetDraft21();
 if(!d||!scrapSquad15(G,d.ids))return toast('The fleet has changed.');
 refreshMap();openFleets();
}
function openRelocate15(from=null,to=null){
 const systems=G.stars.filter(z=>canRelocate15(G,z.id)),z=systems.find(a=>a.id===from)||systems[0];
 if(!z)return openFleets();
 const order=G.relocate15?.find(p=>p.from===z.id);
 const active=order?G.stars[order.to].name:'Stay in orbit';
 const sources=systems.map(a=>[a.id,a.name]);
 const destinations=systems.filter(a=>a.id!==z.id).map(a=>[a.id,a.name]);
 const chosen=destinations.some(([id])=>id===to)?to:order?.to??null;
 const current=(G.relocate15||[]).map(p=>'<div class="fleetPickerRow21"><div><strong>'+fxLabel(p.from)+' → '+fxLabel(p.to)+'</strong><small>New ships only</small></div>'+
  btn('Cancel order','relocateOrder15('+p.from+',null)','',!squadFree15(G))+'</div>').join('');
 const fromPrompt='<label class="fleetSelect21" for="fleetRelocateFrom21">Shipyard system <select id="fleetRelocateFrom21" onchange="openRelocate15(Number(this.value));fleetFocus21(this.id)">'+fleetOptions21(sources,z.id)+'</select></label>';
 const toPrompt='<label class="fleetSelect21" for="fleetRelocateTo21">Destination system <select id="fleetRelocateTo21" onchange="openRelocate15('+z.id+',this.value===&quot;&quot;?null:Number(this.value));fleetFocus21(this.id)"'+(!destinations.length?' disabled':'')+'>'+fleetOptions21(destinations,chosen,'Choose a friendly system')+'</select></label>';
 show('Route new ships','<div class="fx-panel fleetPage21"><p>New mobile ships from this system will leave as soon as they finish construction, if the destination is in range. Refits, colony bases and ships already in service keep their orders.</p>'+
  '<section class="fleetStep21"><div class="fleetRelocate21">'+fromPrompt+toPrompt+'</div><p class="fleetGuidance21">Current order · '+esc(active)+'</p>'+
  '<div class="fleetActions21">'+btn('Set standing order','relocateOrder15('+z.id+','+chosen+')','gold',!squadFree15(G)||chosen===null||chosen===order?.to)+'</div></section>'+
  (current?'<section class="fleetRegisterSection21"><h3>Standing orders</h3>'+current+'</section>':'')+'<div class="fx-footer">'+btn('Fleets','openFleets()')+'</div></div>','Fleet automation');
}
function relocateOrder15(from,to){
 if(!setRelocation15(G,from,to))return toast('Check that both systems still belong to your empire.');
 refreshMap();openRelocate15(from);
 toast(to===null?'Standing order cancelled.':'Standing order saved.');
}
