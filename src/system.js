function nearest10(sys){const n=fleetNearest(G,sys);return n.reach.toFixed(1)+' pc from '+G.stars[n.port].name}
function sendHere10(f,sys){
 const r=route(G,f,sys);
 if(!sendShip(G,f,sys))return toast(r.reason||'Unable to depart.');
 const ship=G.ships.find(v=>v.id===f);
 sel10=ship.sys;target10=null;dismiss();chime10('click');toast(ship.name+' will arrive in '+fxETA(r.turns)+' · SD '+fxDate(r.turns))
}
function statWorld10(w){return w.size+' '+w.climate+' · '+w.mineral+' · '+w.gravity+' gravity'}
function planetOwner10(w){return w.owner==='me'?empireName13(G)+' colony':w.owner!==null?G.rivals[w.owner].name:G.outposts.includes(w.id)?'Your outpost':w.sys===5&&!G.orionOpen?'Quarantine Array present':w.special==='Natives'?'Independent population':'Uninhabited'}
function landButtons10(w){
 if(w.owner==='me')return btn('Colony','openColony('+w.id+')','gold')+btn('Build','openBuild('+w.id+')');
 if(w.owner!==null)return G.rivals[w.owner].met?btn('Audience','openAudience('+w.owner+')'):'';
 if(w.sys===5&&!G.stars[5].known)return '';
 if(w.sys===5&&!G.orionOpen)return btn('Contact Quarantine Array','openGuardian11()','gold');
 const available=G.ships.filter(f=>!fleetLandingCheck(G,f,w.id));
 const ownBase=available.find(f=>f.type==='base'),ship=available.find(f=>f.type==='ship'),post=available.find(f=>f.type==='outpost');
 let out='';
 if(ownBase)out+=btn('Use base','fxConfirmLand('+ownBase.id+','+w.id+')','gold');
 if(ship)out+=btn('Colonise','fxConfirmLand('+ship.id+','+w.id+')','gold');
 if(post)out+=btn('Outpost','fxConfirmLand('+post.id+','+w.id+')');
 return out
}
function availableShips10(sys){
 return G.ships.filter(f=>f.to===null&&f.type!=='base'&&f.sys!==sys).map(f=>[f,route(G,f.id,sys)]).filter(x=>x[1].ok).sort(([a,u],[b,v])=>u.turns-v.turns||a.id-b.id)
}
function systemDispatch21(sys,colonyOnly=false,wid=null,selected=null){
 const z=G.stars[sys];if(!z)return;
 const candidates=availableShips10(sys).filter(([ship])=>!colonyOnly||ship.type==='ship');
 const arriving=G.ships.filter(f=>f.to===sys&&(!colonyOnly||f.type==='ship'));
 const shipRows=candidates.map(([ship,course])=>
 '<button type="button" class="vessel25'+(ship.id===selected?' active':'')+'" data-ship="'+ship.id+'" onclick="dispatchPreview21('+ship.id+','+sys+','+colonyOnly+','+wid+')">'+hullPortrait25(ship,'dispatchHull25')+'<span><b>'+esc(ship.name)+'</b><small>'+esc(dockShipLabel(ship)+' · '+G.stars[ship.sys].name)+'</small></span><span>'+esc(fxETA(course.turns))+'<small>Review course ›</small></span></button>').join('');
 const hint=!G.tech.includes('fuel')?'Research fuel cells to travel between systems.':colonyOnly?'No idle colony ship from another system can reach this destination. Review fleet orders, build a colony ship or extend your fuel range.':!G.ships.length?'Build a scout from a colony’s construction screen.':'No idle ship can reach this destination. Review fleet orders or extend your fuel range.';
 const back=G.worlds[wid]?.sys===sys?'openSystem('+sys+','+wid+')':'openSystem('+sys+')';
 show('Dispatch to '+sk10(z),'<div class="systemDispatch21"><p>'+(z.known?'Select a vessel to send here.':'A vessel in orbit surveys the planets and looks for local signals.')+'</p>'+
 (shipRows?'<h3>'+(colonyOnly?'Available colony ships':'Available vessels')+'</h3><div id="ship-to-system21">'+shipRows+'</div>':'<p class="muted21">'+hint+'</p>')+
 (arriving.length?'<h3>On the way</h3><ul>'+arriving.map(f=>'<li>'+esc(f.name)+' · '+fxETA(f.left)+'</li>').join('')+'</ul>':'')+
 '<div class="barrow">'+btn('Back to system',back)+(colonyOnly?btn('Back to planets','openPlanets()'):'')+btn('Fleet roster','openFleets()')+'</div></div>','Fleet orders')
}
function dispatchPreview21(id,sys,colonyOnly=false,wid=null){
 if(typeof reviewFleetCourse21==='function')return reviewFleetCourse21([id],sys,()=>systemDispatch21(sys,colonyOnly,wid,id));
 sendHere10(id,sys)
}
function observe10(sys){
 const z=G.stars[sys],incoming=G.ships.filter(f=>f.to===sys);
 const hint=z.scanned?z.worlds.length+' planets detected. Send a ship to survey them.':'Send a scout to find planets and establish contact.';
 show(sk10(z),'<div class="surveyCard21"><div class="orbSun10" style="--light:'+z.color+'"></div><div><h3>'+esc(z.spectral)+' star</h3><p>'+esc(hint)+'</p><small>'+esc(nearest10(sys))+'</small></div></div>'+
 (incoming.length?'<p class="arrivalCard21">'+esc(incoming.map(f=>f.name+' · '+fxETA(f.left)).join(' · '))+'</p>':'')+
 '<div class="barrow">'+btn('Choose a survey ship','systemDispatch21('+sys+')','gold')+btn('Explore routes','openRoutes13()')+'</div>','Unsurveyed system')
}
function openSystem(sys,wid,arrived=false){
 const z=G.stars[sys];if(!z)return;
 sel10=sys;target10=null;squadTarget15=null;refreshMap();if(!z.known&&!omni13(G)){observe10(sys);return}
 const worlds=z.worlds.map(i=>G.worlds[i]);
 const orbit=G.ships.filter(f=>f.to===null&&f.sys===sys),incoming=G.ships.filter(f=>f.to===sys);
 const planned=typeof operationWorld21==='function'?G.worlds[operationWorld21(sys)]:null;
 const foreign=(planned&&Number.isInteger(planned.owner)&&G.rivals[planned.owner]?.war?planned:null)||worlds.find(v=>Number.isInteger(v.owner)&&G.rivals[v.owner]?.war)||
  ((arrived||arrivalNotice21?.sys===sys)?worlds.find(v=>Number.isInteger(v.owner)):null);
 const best=worlds.filter(x=>x.owner===null).sort((a,b)=>b.farm-a.farm||roomAt13(G,b)-roomAt13(G,a)||b.ore-a.ore)[0];
 const w=worlds.find(x=>x.id===wid)||foreign||worlds.find(x=>x.owner==='me')||best||worlds[0];
 if(!w){observe10(sys);return}
 const picks=worlds.map(v=>'<button type="button" onclick="openSystem('+sys+','+v.id+')" class="planetTab21'+(w.id===v.id?' selected':'')+'" aria-pressed="'+(w.id===v.id)+'">'+planetIcon(v,34)+'<span><b>'+esc(v.name)+'</b><small>'+esc(v.owner==='me'?'Our colony':Number.isInteger(v.owner)?'Foreign colony':v.climate)+'</small></span></button>').join('');
 const c=colonyAt(G,w.id),ledger=c?economy(G).rows[w.id]:null,yields=surveyYield13(G,w);
 const facts=[['Climate',w.climate],['Minerals',w.mineral],['Gravity',w.gravity],['Capacity',roomAt13(G,w)+' M']];
 const contact=Number.isInteger(w.owner);
 const action=contact&&typeof operationsEntry21==='function'?operationsEntry21(sys,w.id):
  w.owner==='me'?btn('Manage colony','openColony('+w.id+')','gold')+btn('Construction','openBuild('+w.id+')'):landButtons10(w);
 const banner=(arrivalNotice21?.sys===sys?arrivalNotice21.text:'')||(arrived?(G.log.find(e=>e.sys===sys&&e.turn===G.turn)?.title||''):'');
 const story=G.log.find(e=>e.sys===sys&&(e.title!=='The Reclamation Order'||G.cycle15?.antarans)&&['discovery','legend'].includes(e.kind));
 const related=(G.epoch17?archiveLink17(sys):'')+frontierLink13(sys)+specialLink15(sys,w.id)+cycleLink15(sys)+borderSystem14(sys)+
  (z.worm===null?'':btn('Inspect connected system','openSystem('+z.worm+')'));
 const vesselRows=orbit.map(f=>mapActionRow21(f.name,dockShipLabel(f),'openShip('+f.id+')')).join('')+
  incoming.map(f=>mapActionRow21(f.name,'Arrives in '+fxETA(f.left),'openTransit15('+f.id+')')).join('');
 show(z.name+' system',(banner?'<p class="arrivalCard21">'+esc(banner)+'</p>':'')+
 '<div class="systemWork21"><nav class="planetTabs21" aria-label="Worlds in '+esc(z.name)+'">'+picks+'</nav><section class="planetPanel21"><div class="planetLead21">'+(w.owner!==null?colonyScene25(w.climate):'')+planetIcon(w,118)+'<div><small>'+esc(planetOwner10(w))+'</small><h3>'+esc(w.name)+'</h3><p>'+
 (ledger?esc((c.pop/1000).toFixed(2)+' M people · '+ledger.pp+' production per turn'):esc(w.size+' · '+yields.farm+' food per farmer · '+yields.ore+' production per worker'))+'</p></div></div>'+
 '<dl class="planetFacts21">'+facts.map(([key,value])=>'<div><dt>'+key+'</dt><dd>'+esc(value)+'</dd></div>').join('')+'</dl>'+
 (w.special?'<p class="sub">'+esc(w.special)+'</p>':'')+
 '<div class="barrow planetAction21">'+(action||'<span class="muted21">To settle here, bring a colony ship into orbit.</span>')+'</div></section></div>'+
 journalSignal25(sys)+'<section class="systemFlight21"><div><h3>Fleet activity</h3><p>'+orbit.length+' in orbit · '+incoming.length+' in transit</p></div><div class="barrow">'+
 (orbit.some(f=>f.type!=='base')?btn('Command local fleet','openSquad15('+sys+')','active'):'')+btn('Send ships here','systemDispatch21('+sys+',false,'+w.id+')')+'</div></section>'+
 (vesselRows?'<details class="compact21"><summary>Ship list</summary>'+vesselRows+'</details>':'')+
 (related||story?'<details class="compact21"'+(story?.turn===G.turn?' open':'')+'><summary>Local signals and reports</summary>'+(story?'<p>'+esc(story.text)+'</p>':'')+'<div class="barrow">'+related+'</div></details>':'')+
 '<div class="barrow">'+btn('Return to map','focusStar('+sys+')')+'</div>',z.spectral+' star · '+worlds.length+' '+(worlds.length===1?'world':'worlds'),true)
}
let list10;
function resetList10(){list10={by:'climate',up:false,farm:false,within:false,gravity:false,rich:false,bare:false,selected:null}}
resetList10();
function compare10(k){list10.up=list10.by===k?!list10.up:k==='name'||k==='reach';list10.by=k;openPlanets()}
function listSelect10(i){list10.selected=i;openPlanets()}
function openPlanets(){
 const o=list10,raw=G.worlds.filter(w=>w.owner===null&&(G.stars[w.sys].known||omni13(G)));
 const arr=raw.map(w=>({...w,...surveyYield13(G,w),reach:fleetNearest(G,w.sys).reach})).filter(w=>(!o.farm||w.farm>0)&&(!o.within||w.reach<=fuelRange(G))&&(!o.gravity||w.gravity===(G.worlds[0].gravity))&&(!o.rich||miners10[w.mineral]>=3)&&(!o.bare||!G.stars[w.sys].worlds.some(i=>Number.isInteger(G.worlds[i].owner))));
 const rating=w=>o.by==='climate'?['Toxic','Radiated','Barren','Tundra','Desert','Arid','Swamp','Ocean','Terran','Gaia'].indexOf(w.climate):o.by==='size'?['Tiny','Small','Medium','Large','Huge'].indexOf(w.size):o.by==='gravity'?(w.gravity===(G.worlds[0].gravity)?2:w.gravity==='Heavy'?0:1):w[o.by];
 arr.sort((a,b)=>(o.up?1:-1)*(o.by==='name'?a.name.localeCompare(b.name):rating(a)-rating(b))||b.max-a.max||b.ore-a.ore||a.id-b.id);
 const sel=arr.find(w=>w.id===o.selected)||arr[0],old=el10('table10')?.scrollTop??0;
 const controls=[['within','In range'],['gravity','Home gravity'],['farm','Can farm'],['rich','Abundant or better'],['bare','No foreign colonies']].map(([k,l])=>'<label><input type="checkbox" onchange="list10.'+k+'=this.checked;openPlanets()" '+(o[k]?'checked':'')+'> '+l+'</label>').join('');
 const cols=[['name','Planet'],['climate','Climate'],['food','Food'],['gravity','Gravity'],['ore','Minerals'],['size','Size'],['max','Max'],['reach','Range']];
 const head=cols.map(([k,label])=>{if(k==='food')k='farm';return '<th>'+btn(label+(k===o.by?o.up?' ↑':' ↓':''),"compare10('"+k+"')",o.by===k?'active':'')+'</th>'}).join('');
 const rows=arr.map(w=>'<tr class="'+(sel===w?'pick':'')+'" onclick="listSelect10('+w.id+')" ondblclick="openSystem('+w.sys+','+w.id+')"><td><button onclick="event.stopPropagation();openSystem('+w.sys+','+w.id+')" title="Open system">'+planetIcon(w,31)+' '+esc(w.name)+'</button></td><td>'+w.climate+'</td><td>'+w.farm+'</td><td>'+w.gravity+'</td><td>'+w.mineral+' <b>'+w.ore+'</b></td><td>'+w.size+'</td><td>'+w.max+' M</td><td>'+w.reach.toFixed(1)+' pc</td></tr>').join('');
 let detail='';
 if(sel){
    const mini=G.stars.map(z=>'<i style="'+at10(z)+';color:'+z.color+'" class="'+(z.id===sel.sys?'here10':hasPort(G,z.id)?'port10':'')+'"></i>').join('');
  detail='<div class="planetInfo10"><div class="mini10">'+mini+'</div><div class="miniSide10"><strong>'+esc(sel.name)+'</strong><small>'+esc(nearest10(sel.sys))+'</small>'+(sel.special?'<small class="credits">'+esc(sel.special)+'</small>':'')+btn('View system','openSystem('+sel.sys+','+sel.id+')')+landButtons10(sel)+btn('Send a colony ship','systemDispatch21('+sel.sys+',true,'+sel.id+')')+'</div></div>'
 }
 show('Planets','<div class="filters10">'+controls+btn('Reset','resetList10();openPlanets()')+'</div><div class="compareLayout10"><div id="table10"><table><thead><tr>'+head+'</tr></thead><tbody>'+rows+'</tbody></table>'+(!arr.length?'<p>'+(raw.length?'No planets satisfy these filters.':'All known planets are settled. Send a scout to another star.')+'</p>':'')+'</div>'+detail+'</div><div class="sub listFoot10">Food and production are base yields per person before gravity and pollution. Select a row for orders, or a planet name to see its system.</div><div class="barrow">'+btn('Star map','dismiss()')+btn('Colonies','openColonies()')+btn('Fleets','openFleets()')+'</div>','Survey office  /  '+arr.length+' of '+raw.length+' known uncolonised worlds',true);
 el10('table10').scrollTop=old;
}
function openGuardian11(){
 if(G.balance19&&!G.orionOpen){
  const q=orbit11(G,5),held=G.generation20&&G.relay20.quarantine>G.turn,locked=!!(G.over||G.council.pending||!q.ships.length||held);
  return show('The Nacre Quarantine Array',chapter25(2,'chapterWide25')+'<div class="rift11">'+racePortrait('Nacre',152)+'<div><h3>The Foundry Approach</h3><p>The Nacre Foundry is built into a submerged ridge. Its automated quarantine array traces every approach with a field strong enough to cut a freighter in half.</p><p>'+(G.orionEcho?'The spectral analysis confirms that the array operates on an isolated circuit. ':'')+'An independent survey ship waits in the radio shadow. Disable the quarantine array to recover the complete foundry catalogue. Bring a colony ship if you intend to establish a permanent port.</p><p>'+(held?'The approach reopens on turn '+G.relay20.quarantine+'. ':'')+'Fleet rating '+q.score+' · '+q.ships.length+' ships. Delegation requires 45. The outcome depends on the encounter.</p></div></div><div class="barrow">'+(G.tactical?btn('Take command',"begin12('orion')",'active',locked):'')+btn('Delegate',"resolveGuardian11('fleet')",'gold',locked||q.score<45)+btn('Review fleet','openFleets()')+btn('Withdraw','dismiss()')+'</div>','Nacre · Restricted orbit')
 }
 if(G.orionOpen)return openSystem(5);
 const a=orbit11(G,5),here=a.ships.length>0,canTalk=G.finds.length>=2||G.tech.includes('comm');
 const text=!here?'Bring a scout or another designed vessel into orbit to receive the transmission.':canTalk?'The intervals fit together. Your crew can answer in the language of the archive.':'Your crew can hear the beginning of a message. Search for other recordings in ruins and artifact worlds, or decipher it with Hyperspace Communications.';
 show('The Nacre Quarantine Array',chapter25(2,'chapterWide25')+'<div class="rift11">'+racePortrait('Nacre',152)+'<div><h3>The Foundry Approach</h3><p>An image appears on the bridge. A figure in a gold collar looks beyond you, as if expecting another ship.</p><p>“What year is it?”</p><p>'+text+'</p></div></div><div class="barrow">'+btn('Transmit the date',"resolveGuardian11('reply')",'gold',!canTalk||!here||!!G.over||!!G.council.pending)+(G.tactical?btn('Manual battle',"begin12('orion')",'active',!here||!!G.over||!!G.council.pending):'')+btn((G.horizon18?'Delegate · ':'Fleet passage · ')+a.score+' / 45',"resolveGuardian11('fleet')",'',a.score<45||!!G.over||!!G.council.pending)+btn('Return to Nacre','openSystem(5)')+'</div><p class="sub">'+(G.horizon18?'At a rating of 45 you can delegate a real encounter. Ships may be lost. A victory opens four ancient patterns and Captain Sen’s offer. The calendar answer leaves that archive sealed.':'Alternatively, a fleet rating of 45 can secure passage. This encounter uses the ships currently in orbit.')+'</p>','Nacre · Unknown transmission');
}
function resolveGuardian11(way){
 if(!orionChoice11(G,way))return;
 refreshMap();chime10('land');if(G.horizon18&&G.orionOpen&&way==='fleet')openRelic18();else journal10(true);
}
function openPortal(wid){
 const a=portalStats11(G,wid);if(!a)return;
 if(G.generation20)return openRelay20(wid,a);
 const sys=G.worlds[wid].sys;
 show('Containment expedition','<div class="rift11">'+racePortrait('Scatter',154)+'<div><h3>The Drift Relay</h3><p>The Drift Relay anchors a moving network of unattended reclamation craft. Keep the off-world links staffed while your crew reaches the relay.</p><p>'+esc(G.worlds[wid].name)+' · '+a.ships.length+' ships in orbit · Fleet rating '+a.score+' / '+a.required+'</p><p class="sub">'+(G.orionOpen?'Nacre’s charts lower the required rating by 20.':'The Nacre Quarantine Array may know a shorter route.')+(G.epoch17&&archivePortal17(G)?' The observatory bearing lowers it by another 10.':'')+(G.horizon18?' Delegating resolves a real encounter. The rating is a guide. Ships can be lost.':G.tactical?' Choose manual play or quick resolution by fleet rating.':' Automatic resolution uses fleet rating.')+' A victory ends the campaign.</p></div></div><div class="barrow">'+(G.tactical?btn('Manual battle',"begin12('rift',"+wid+")",'active',!a.ships.length||!!G.over||!!G.council.pending):'')+btn('Quick resolution','launch11('+wid+')','gold',!canTransit11(G,wid))+btn('Review fleet','openFleets()')+btn('Return to system','openSystem('+sys+')')+'</div>','Containment Link · '+G.difficulty)
}
function launch11(wid){
 if(!transit11(G,wid))return;
 refreshMap();chime10('land');if(G.horizon18&&!G.over)return journal10(true);doTurn10()
}
function openRelay20(wid,status){
 const w=G.worlds[wid],r=status.relay,field=relayWindow20(G,'rift',wid),flag=G.over||G.battle||G.council.pending;
 const links=r.links.map(sys=>G.stars[sys].name).join(', ');
 const intercept=r.intercept;
 const screening=!G.frontier21||r.screened?'':intercept?.target!=null?
  '<p class="arrivalCard21">Scatter interception at '+esc(G.worlds[intercept.target].name)+' · '+Math.max(0,intercept.due-G.turn)+' turns. Hold the station to finish calibration.</p>':
  intercept?'<p class="arrivalCard21">Waiting for a clear channel before the support test.</p>':'';
 const message=r.offline?'Two other systems need an unblocked laboratory, university or automated lab and at least three million residents. Each escort must be rated at least '+r.guardRequired+'. Both stations must lie within '+(G.tech.includes('comm')?18:12)+' parsecs of '+w.name+'. Keep the launch colony unblocked.':r.retry>G.turn?'The test instruments are offline until turn '+r.retry+'.':r.ready?'The connection is stable. Choose your expedition.':r.port===wid?'Calibration '+r.work+' of 6 turns. Hold the three systems.':'Begin calibration and keep the two station escorts in place.';
 const commitment=G.frontier22?'<p>'+(r.stationTargets.length?'Assigned stations · '+esc(r.stationTargets.map(sys=>G.stars[sys].name).join(', '))+' · ':'')+'Interceptions held '+r.held+' / '+r.requiredWins+'.</p>':'';
 const defenses=G.frontier22&&polLevel(G)>=2?' Phase amplifiers strengthen the shield network while they survive.' : ' The relay strengthens the patrol’s shields while it remains active.';
 show('Containment link','<div class="rift11">'+racePortrait('Scatter',154)+'<div><h3>'+esc(w.name)+'</h3><p>The relay is feeding commands back into the colonies. Establish a stable connection, cross to the relay and end the transmission at its source.</p><p>'+esc(message)+'</p>'+screening+'<p>Supporting systems · '+esc(links||'None')+'</p><p>Escorted stations · '+esc(r.guarded.map(sys=>G.stars[sys].name).join(', ')||'None')+'</p>'+commitment+'<p>'+status.ships.length+(G.frontier22?' armed expedition ships':' ships')+' · Rating '+status.score+' / '+status.required+' for delegation. At least two armed destroyers or larger ships must be in orbit.'+defenses+'</p></div></div><div class="barrow">'+btn('Begin calibration','orderRelay20('+wid+')','gold',!!flag||r.offline||r.retry>G.turn||r.port===wid)+(G.tactical?btn('Take command',"begin12('rift',"+wid+")",'active',!!flag||!field):'')+btn('Delegate','launch11('+wid+')','',!canTransit11(G,wid))+btn('Review fleet','openFleets()')+btn('Colony','openColony('+wid+')')+'</div>','Containment expedition')
}
function orderRelay20(wid){
 if(!prepareRelay20(G,wid))return;
 refreshMap();openPortal(wid)
}
