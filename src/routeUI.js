function signals13(){
 const f=G.ships.find(x=>x.plan?.paused),r=G.rivals.find(x=>x.met&&x.invite);
 const a=cycleLink15()+specialSignal15()+borderSignals14()+(G.frontier&&['offer','travel','reply'].includes(G.frontier.stage)?frontierLink13():'')+
 (f?btn(f.name+' · paused','openRoutes13('+f.id+')'):'')+(r?btn(r.race+' proposal · '+(r.invite.expires-G.turn)+'t','openAudience('+r.id+')'):'');
 return a?'<div class="signals13">'+a+'</div>':''
}
let chartDraft13=null;
function openRoutes13(id=null,stops=null,focus=null){
 const ships=G.ships.filter(f=>f.type==='scout');
 const f=ships.find(v=>v.id===id)||ships.find(v=>v.plan?.paused)||ships.find(v=>v.to===null)||ships[0];
 if(!f){
  const canBuild=canTravel13(G)&&G.tech.includes('fuel');
  const message=canBuild?'Commission a scout to explore uncharted systems.':'Research fuel cells and an interstellar drive before commissioning a scout.';
  const action=canBuild&&G.colonies.length?btn('Open shipyard','openBuild('+G.colonies[0].id+')','gold'):btn('Open research','openResearch()','gold');
  return show('Survey routes','<div class="fx-panel fleetPage21"><p>'+message+'</p><div class="fleetActions21">'+action+btn('Fleets','openFleets()')+'</div></div>','Explore');
 }
 const flying=f.to!==null,q=stops??f.plan?.queue?.slice()??[];
 chartDraft13={game:G,turn:G.turn,id:f.id,stops:q};
 const preview=routePreview13(G,f.id,q),course=flying?[f.to,...q]:q;
 const reachable=new Map();
 if(!flying&&q.length<6)for(const z of G.stars){
  const next=routePreview13(G,f.id,[...q,z.id])?.at(-1);
  if(next)reachable.set(z.id,next);
 }
 const options=[...reachable].sort((a,b)=>Number(G.stars[a[0]].known)-Number(G.stars[b[0]].known)||a[1].turns-b[1].turns||a[0]-b[0])
  .map(([sys,leg])=>[sys,fxETA(leg.turns)]);
 const scouts=ships.map(ship=>[ship.id,ship.to===null?ship.plan?.paused?'Survey paused':navName25(G.stars[ship.sys]):'Arrives turn '+(G.turn+ship.left)]);
 const picker=orderList25('scout',scouts,f.id);
 const legs=[flying?fleetPos(G,f):G.stars[f.sys],...course.map(i=>G.stars[i])];
 const path=terrainPreview16(f,legs,preview,flying).map(terrainChartPoint16).join(' ');
 const chart='<div class="plot13" aria-label="Survey route star chart">'+terrainMap16()+'<svg viewBox="0 0 28 18" preserveAspectRatio="none" aria-hidden="true"><polyline points="'+path+'" fill="none" stroke="#eec980" stroke-dasharray="5 4" vector-effect="non-scaling-stroke" stroke-width="2"/></svg>'+
 G.stars.map(z=>{
  const n=course.indexOf(z.id),next=reachable.get(z.id),here=!flying&&z.id===f.sys;
  const cls='pin13'+(n>=0?' stop13':here?' start13':next?' possible13':'');
  const label=navName25(z)+(next?' · Add stop · '+fxETA(next.turns):n>=0?' · Stop '+(n+1):'');
  const mark='<i></i>'+(n>=0?'<b>'+(n+1)+'</b>':here?'<small>'+esc(z.name)+'</small>':frontierMark13(G,z.id)?'<em>✧</em>':'');
  const attrs=' class="'+cls+'" style="'+at10(z)+';--glow:'+z.color+'"';
  if(next||n>=0&&!flying)return '<button type="button"'+attrs+' aria-label="'+esc(label)+'" title="'+esc(label)+
   '" data-waypoint="'+z.id+'" onclick="'+(next?'addStop13('+z.id+')':'trimStops13('+n+')')+'">'+mark+'</button>';
  return '<span'+attrs+' title="'+esc(label)+'" aria-hidden="true">'+mark+'</span>';
 }).join('')+'</div>';
 let eta=0;
 const items=course.map((sys,i)=>{
  const z=G.stars[sys],leg=preview?.[i];
  eta+=leg?.turns||0;
  const detail=leg?'Turn '+(G.turn+eta)+' · '+fxETA(leg.turns)+terrainHint16(leg):flying?(i?'Queued after current leg':'Arrives turn '+(G.turn+f.left)):'Outside current survey range';
  return '<li><span><strong>'+esc(navName25(z))+'</strong><small>'+esc(detail)+'</small></span></li>';
 }).join('');
 const text=flying?'The current leg is committed. Cancel later stops to hold here on arrival.':
  !preview?'One of the stops has gone out of range. Undo the last stop or pick a new route.':
  'Pick a ringed star or a row below. The scout visits up to six stops and pauses at new contacts or hazards.';
 const suggested=!flying&&q.length<6&&!!preview&&suggestRoute13(G,f.id,q).length>q.length;
 const next=q.length>=6?'<small>Six stops scheduled.</small>':options.length?'<h4>Next stop</h4>'+orderList25('survey',options):'<small>No further stops in range.</small>';
 const build=btn('Suggest stops','suggestStops13()','',!suggested)+btn('Undo last stop','trimStops13('+(q.length-1)+')','',!q.length);
 const action=flying?(f.plan?btn('Clear later stops','clearStops13()'):''):
  btn(f.plan?.paused?'Resume automatic survey':'Start automatic survey','launch13()','gold',!preview?.length||!squadFree15(G));
 const sheet='<section class="fleetStep21 surveyPlan21"><div class="fleetStepHead21"><h3>'+ (flying?'Current orders':f.plan?.paused?'Paused survey':'Survey plan')+'</h3><span>'+course.length+(course.length===1?' stop':' stops')+'</span></div>'+
  '<p class="fleetGuidance21">'+esc(text)+'</p>'+(items?'<ol class="surveyTimeline21">'+items+'</ol>':'')+(!flying?next:'')+
  '<div class="fleetActions21">'+(flying?'':build)+action+'</div></section>';
 const tools='<details class="fleetDetails21"><summary>Survey settings</summary><div class="fleetActions21">'+
  (G.terrain16?btn('Terrain and route policy','openTerrain16('+f.id+')'):'')+(G.frontier&&G.frontier.stage!=='closed'?frontierLink13():'')+'</div></details>';
 show('Survey routes','<div class="fx-panel fleetPage21">'+picker+'<div class="atlas13">'+chart+sheet+'</div>'+tools+
  '<div class="fx-footer">'+btn('Fleet orders','openShip('+f.id+')')+'</div></div>',G.stars.filter(z=>z.known).length+' / '+G.stars.length+' systems surveyed',true);
 if(focus){fleetFocus21(focus);el10(focus)?.scrollIntoView?.({block:'nearest'})}
}
function validSurveyDraft21(){
 const d=chartDraft13;
 return d&&d.game===G&&d.turn===G.turn?d:null;
}
function addStop13(id,focus=null){
 const d=validSurveyDraft21();
 if(!d)return openRoutes13();
 const q=[...d.stops,id];
 if(routePreview13(G,d.id,q))openRoutes13(d.id,q,focus);
}
function trimStops13(i){
 const d=validSurveyDraft21();
 if(d)openRoutes13(d.id,d.stops.slice(0,Math.max(0,i)));
}
function suggestStops13(){
 const d=validSurveyDraft21();
 if(!d)return openRoutes13();
 const q=suggestRoute13(G,d.id,d.stops);
 if(q.length===d.stops.length)return toast('No unassigned surveys in range.');
 openRoutes13(d.id,q);
}
function launch13(){
 const d=validSurveyDraft21();
 if(!d||!assignPlan13(G,d.id,d.stops))return toast('Review the proposed route.');
 sel10=G.ships.find(f=>f.id===d.id).sys;
 target10=null;
 squadTarget15=null;
 chime10('click');
 refreshMap();
 openTransit15(d.id);
 toast('Survey ordered with '+d.stops.length+(d.stops.length===1?' stop.':' stops.'));
}
function clearStops13(){
 const d=validSurveyDraft21();
 if(!d||!clearPlan13(G,d.id))return;
 refreshMap();
 openRoutes13(d.id,[]);
 toast('Later stops cleared.');
}
