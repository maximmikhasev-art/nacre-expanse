const at10=z=>'left:'+(z.x/28*100)+'%;top:'+(z.y/18*100)+'%';
const sk10=z=>z.known||z.scanned?z.name:z.spectral+' star';
let dragged10=false;
function initMap10(){
 const sc=el10('skyscroll');let pan=null;
 sc.addEventListener('wheel',e=>{e.preventDefault();zoomMap10(e.deltaY<0?1:-1,e.clientX,e.clientY)},{passive:false});
 sc.addEventListener('pointerdown',e=>{if(e.button||e.target.closest('button')||e.pointerType==='touch')return;pan=[e.clientX,e.clientY,sc.scrollLeft,sc.scrollTop];sc.setPointerCapture(e.pointerId)});
 sc.addEventListener('pointermove',e=>{if(!pan)return;sc.scrollLeft=pan[2]+pan[0]-e.clientX;sc.scrollTop=pan[3]+pan[1]-e.clientY});
 sc.addEventListener('pointerup',()=>pan=null);sc.addEventListener('pointercancel',()=>pan=null);
 el10('viewport').oncontextmenu=e=>{e.preventDefault();const b=e.target.closest('[data-star]');if(target10!==null||squadTarget15){cancelMapCourse21()}else if(b){let sys=+b.dataset.star;const c=G.colonies.find(c=>G.worlds[c.id].sys===sys);if(c)openColony(c.id);else openSystem(sys)}else help10()};
}
function zoomMap10(delta,ax,ay){
 const sc=el10('skyscroll'),r=sc.getBoundingClientRect(),z0=zoom10;
 ax=ax===undefined?r.width/2:ax-r.left;ay=ay===undefined?r.height/2:ay-r.top;
 const ox=(sc.scrollLeft+ax)/z0,oy=(sc.scrollTop+ay)/z0;
 zoom10=delta===0?1:Math.max(1,Math.min(2.5,zoom10+delta*.5));
 const sky=el10('sky');sky.style.width=sky.style.height=(100*zoom10)+'%';
 sc.scrollLeft=ox*zoom10-ax;sc.scrollTop=oy*zoom10-ay;mapTools10();
}
function focusStar(sys){
 if(!G.stars[sys])return;sel10=sys;target10=null;squadTarget15=null;dismiss();
 const sc=el10('skyscroll'),z=G.stars[sys];sc.scrollTo({left:sc.scrollWidth*z.x/28-sc.clientWidth*.5,top:sc.scrollHeight*z.y/18-sc.clientHeight*.5,behavior:'smooth'});
}
function targetShip(id){
 squadTarget15=null;
 const f=G.ships.find(x=>x.id===id);if(!f)return;
 if(f.type==='base'||!fleetCanOrder(G,f)){openShip(id);return}
 sel10=f.sys;target10=id;dismiss();
}
function cancelMapCourse21(){
 target10=null;squadTarget15=null;refreshMap()
}
function plot10(id){
 const local=G.ships.find(f=>f.id===target10);
 const group=local?assignedSquad15(local)||[]:[];
 if(group.length&&typeof reviewFleetCourse21==='function'){reviewFleetCourse21(group,id);return}
 if(group.length&&plotSquad15(id))return;
 if(local&&typeof reviewFleetCourse21==='function'){reviewFleetCourse21([local.id],id);return}
 if(!G.stars[id])return;
 if(sel10===id){openSystem(id);return}
 sel10=id;refreshMap();el10('inside').scrollTop=0;
}
function mapStarKey21(event,id){
 const directions={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]};
 const direction=directions[event.key];if(!direction)return;
 event.preventDefault();event.stopPropagation();
 const star=G.stars[id];
 const score=z=>{
  const dx=z.x-star.x,dy=z.y-star.y,forward=dx*direction[0]+dy*direction[1];
  return forward<=0?Infinity:Math.hypot(dx,dy)*(1+Math.abs(dx*direction[1]-dy*direction[0])/forward)
 };
 const next=G.stars.filter(z=>Number.isFinite(score(z))).sort((a,b)=>score(a)-score(b))[0];
 if(!next)return;
 if(!target10&&!squadTarget15){sel10=next.id;refreshMap()}
 const node=document.querySelector('[data-star="'+next.id+'"]');if(node){node.tabIndex=0;node.focus()}
}
function hoverStar10(id,b){
 hoverSquad15(id);
 const h=el10('starHover'),z=G.stars[id],f=G.ships.find(x=>x.id===target10),near=fleetNearest(G,id);
 let info=z.known?z.worlds.map(i=>G.worlds[i].climate).join(' · '):z.scanned?z.worlds.length+' planets':'Unexplored';
 if(f){const r=mapLeg15(f,id);info=r.ok?(r.worm?'Wormhole':r.distance.toFixed(1)+' pc')+' · '+fxETA(r.turns)+' · SD '+fxDate(r.turns)+terrainHint16(r):r.reason}
 else if(!z.known)info+=' · '+near.reach.toFixed(1)+' pc from port';
 h.innerHTML='<b>'+esc(sk10(z))+'</b><span>'+esc(info)+'</span>';h.hidden=false;
 const r=b.getBoundingClientRect(),v=el10('viewport').getBoundingClientRect();h.style.left=Math.max(5,Math.min(v.width-h.offsetWidth-8,r.x+r.width/2-h.offsetWidth/2-v.x))+'px';h.style.top=(r.y-v.y>h.offsetHeight+20?r.y-v.y-h.offsetHeight-9:r.bottom-v.y+18)+'px'
}
function mapTools10(){
 el10('mapTools').innerHTML='<div class="chartLabel21"><span class="signalDot21"></span><div><b>Star chart</b><small>'+G.stars.filter(z=>z.known).length+' / '+G.stars.length+' surveyed</small></div></div>';
 el10('mapDate').innerHTML='<div class="mt10 mapZoom21">'+btn('−','zoomMap10(-1)','',zoom10===1,'Zoom out')+
 btn(Math.round(zoom10*100)+'%','zoomMap10(0)','',false,'Reset zoom')+btn('+','zoomMap10(1)','',zoom10===2.5,'Zoom in')+
 btn('Range','ranges10=!ranges10;refreshMap()',ranges10?'active':'',false,'Toggle fuel range')+'</div>';
}
function mapPayload10(){
 const sky=el10('sky'),f=G.ships.find(x=>x.id===target10),reach=f?squadRange15(f):fuelRange(G),focus=document.activeElement?.dataset?.star;
 sky.style.width=sky.style.height=zoom10*100+'%';let overlay='',stars='',fleets='',launches=new Map();
 const line=(p,q,color,style='7 5',width=1.7)=>'<line x1="'+p.x+'" x2="'+q.x+'" y1="'+p.y+'" y2="'+q.y+'" stroke="'+color+'" stroke-width="'+width+'" stroke-dasharray="'+style+'" vector-effect="non-scaling-stroke"/>';
 if((f||ranges10)&&reach<99&&canTravel13(G)&&G.tech.includes('fuel')){
  const ports=G.stars.filter(z=>hasPort(G,z.id)),circles=ports.map(z=>'<circle cx="'+z.x+'" cy="'+z.y+'" r="'+(reach/pc11(G))+'" stroke-width="1.1" vector-effect="non-scaling-stroke"/>').join('');
  overlay+='<g fill="#379ab1" fill-opacity=".055" stroke="'+(f?'#6be5edb5':'#77bcd665')+'" stroke-dasharray="5 5">'+circles+'</g>';
 }
 for(const z of G.stars){
  if(z.worm!==null&&z.known&&(z.id<z.worm||!G.stars[z.worm].known))overlay+=line(z,G.stars[z.worm],'#ce9edb','3 6',1.6);
  const w=z.worlds.map(i=>G.worlds[i]),own=w.filter(v=>v.owner==='me'),post=w.some(v=>G.outposts.includes(v.id));
  const foreign=z.known||omni13(G)?w.find(v=>Number.isInteger(v.owner)):null,rival=foreign?G.rivals[foreign.owner]:null;
  const r=f?mapLeg15(f,z.id):null;
  const caption=z.known||z.scanned?z.name:'',claim=own.length?flag15(G):post?'#bedadf':rival?.color||'#ffebb0';
  const title=sk10(z)+(z.known?' · '+z.worlds.length+' planets':' · unexplored')+(r&&r.ok?' · '+r.turns+' turns':'');
  let dim=f&&!r.ok&&z.id!==f.sys;
  const size=(z.id===0?26:Math.round((z.spectral==='Brown dwarf'?11:z.spectral==='White'?13:18)*z.mag));
  const arriving=G.rivals.find(x=>(x.met&&z.known||omni13(G))&&x.target!=null&&G.worlds[x.target].sys===z.id);
  const active=sel10===z.id;
  const badge=own.length?'<span class="claim10">'+own.map(()=>'<i></i>').join('')+'</span>':post?'<span class="claim10">◆</span>':rival?'<span class="claim10"><i></i></span>':'';
  stars+='<button class="sun10'+(dim?' dim':'')+(active?' selected':'')+(r?.ok?' legal':'')+(own.length?' home':'')+'" data-star="'+z.id+'" tabindex="'+(sel10===z.id?0:-1)+'"'+(active?' aria-current="location"':'')+' onkeydown="mapStarKey21(event,'+z.id+')" aria-label="'+esc(title)+'" onclick="plot10('+z.id+')" onmouseenter="hoverStar10('+z.id+',this)" onmouseleave="clearLine15();el10(\'starHover\').hidden=true" style="'+at10(z)+';--light:'+z.color+';--diameter:'+size+'px;--claim:'+claim+'"><span class="star10"><i></i></span>'+(z.known&&z.worm!==null?'<i class="whorl"></i>':'')+
  cycleMarker15(z)+(frontierMark13(G,z.id)?'<span class="bearing13" title="'+esc(frontierTitle13(G))+'">✧</span>':'')+(caption?'<span class="name10">'+esc(caption)+badge+'</span>':'')+(r?.ok?'<span class="hop10">'+r.turns+'t</span>':'')+(arriving?'<span class="inbound10" style="color:'+arriving.color+'">▼ '+(arriving.eta-G.turn)+'t</span>':'')+'</button>'
 }
 for(const ship of G.ships){
  if(ship.to===null){if(!launches.has(ship.sys))launches.set(ship.sys,[]);launches.get(ship.sys).push(ship);continue}
  const p=fleetPos(G,ship),q=G.stars[ship.to],col=ship.type==='scout'?'#74ebff':'#ffce79',dx=q.x-p.x,dy=q.y-p.y;
  overlay+=terrainTrack16(ship,p,q,col,line);if(ship.plan)overlay+=terrainQueued16(ship,q,line);
  const a=Math.atan2(dy,dx)*180/Math.PI,fac=Math.min(.28,.7/Math.max(.1,Math.hypot(dx,dy)));
  fleets+='<button class="route10" style="'+at10({x:p.x+dx*fac,y:p.y+dy*fac})+';--dir:'+a+'deg;color:'+col+'" title="'+esc(ship.name+' · '+ship.left+' turns to '+sk10(q))+'" onclick="openTransit15('+ship.id+')"><span>'+fxIcon11(ship,44)+'</span><small>'+ship.left+'</small></button>'
 }
 for(const [sys,ships] of launches){
  const z=G.stars[sys],sch=ships.find(f=>f.type==='ship')||ships[0];
  fleets+='<button class="orbiter10" title="'+esc(G.stars[sys].name+' · '+ships.map(f=>f.name).join(', '))+'" style="'+at10(z)+'" onclick="'+(ships.length===1?'openShip('+sch.id+')':'openSquad15('+sys+')')+'">'+fxIcon11(sch,47)+(ships.length>1?'<b>'+ships.length+'</b>':'')+'</button>'
 }
 const patrol=patrolMap14(line);overlay+=patrol.path;fleets+=patrol.html;
 sky.innerHTML=terrainMap16()+'<svg class="svg10" viewBox="0 0 28 18" preserveAspectRatio="none" aria-hidden="true">'+overlay+'</svg>'+stars+fleets+exploreMarkers16()+realmMarkers16()+(G.epoch17?archiveMarkUI17():'');
 el10('starHover').hidden=true;
 const chosen=squadTarget15?.ids?.length||0;
 el10('orderBar').innerHTML=f||chosen?
 '<div class="target10"><div><b>'+esc(chosen>1?chosen+' ships':f?.name||'Fleet order')+'</b><span>Choose a destination</span></div>'+btn('Cancel','cancelMapCourse21()')+'</div>':
 '<div class="chartLegend21"><span><i></i> Colony</span><span><i></i> Other government</span><span><i></i> Unsettled</span></div>';
 if(focus!==undefined){const star=sky.querySelector?.('[data-star="'+focus+'"]');if(star)star.focus({preventScroll:true})}
}
function mapPriorities21(b){
 const orders=[];
 if(G.over)return orders;
 if(G.council.pending)orders.push(['Council vote','A decision is pending','openCouncil()','vote']);
 if(raidReady15(G))orders.push(['Respond to the incursion','Fleet action is available','openNews15()','raid']);
 for(const e of G.log){
  if(e.turn!==G.turn)break;
  if(!isRefitReport27(e))continue;
  const ship=G.ships.find(f=>f.id===e.refitShip27),yard=G.worlds[e.refitYard27],action=refitArrivalButton27(e);
  if(ship&&yard&&action)orders.push([ship.name,'Refit · '+yard.name,null,'refit27',action])
 }
 const p=typeof rivalRelayPublic24==='function'?rivalRelayPublic24(G):G.frontier21?.rival;
 if(p){
  const w=G.worlds[p.wid];
  orders.push([p.due?'Rival expedition countdown':'Rival containment project',w.name+' · '+(p.due?Math.max(0,p.due-G.turn)+' turns':'Construction underway'),'openCampaignOutcomes21()','frontier'])
 }
 if(G.balance19?.warning){
  const w=G.balance19.warning;
  orders.push(['Frontier claim',G.worlds[w.wid].name+' · '+Math.max(0,w.due-G.turn)+' turns','openWatch19()','frontier'])
 }
 if(b.short){
  const shortages=G.colonies.filter(c=>{const row=b.rows[c.id];return row.need>row.food+row.imports});
  orders.push(['Food shortage',b.short+' units unmet at '+shortages.length+' '+(shortages.length===1?'colony':'colonies'),'openLogistics21()','food'])
 }
 if(G.budget20?.arrears||b.income<0&&G.bc+b.income<0)orders.push(['Treasury shortfall',G.budget20?.arrears?G.budget20.arrears+' credits overdue':Math.abs(b.income)+' credits per turn','treasury10()','budget']);
 for(const r of G.rivals.filter(r=>r.met&&!r.eliminated16)){
  if(r.request||r.invite)orders.push([r.name+' · '+(r.request?'Request':'Proposal'),'Reply within '+((r.request||r.invite).expires-G.turn)+' turns','openAudience('+r.id+')','contact']);
  else if(r.firstContact===G.turn)orders.push(['First contact · '+r.name,r.person+' is on the channel','openAudience('+r.id+')','contact'])
 }
 if(G.archive17&&['plate','witness'].includes(G.archive17.stage))orders.push([archiveTitle17(G.archive17),G.archive17.stage==='plate'?'Read the survey crew’s message':'Listen to the recovered recording','openArchive17()','signal']);
 if(!G.study&&researchOptions(G).length)orders.push(['Choose research','No active project','openResearch()','research']);
 if(G.ships.some(f=>f.type==='base'))orders.push(['Place a colony base','Select the new orbit','openShip('+G.ships.find(f=>f.type==='base').id+')','base']);
 const scout=G.ships.find(f=>f.type==='scout'&&f.to===null&&!f.plan);
 if(G.turn<=15&&scout&&!G.stars.some(z=>z.id!==0&&z.known)&&!G.ships.some(f=>f.to!==null))
  orders.push(['Plot a survey',scout.name+' is ready to depart','targetShip('+scout.id+')','survey']);
 if(G.turn<=15&&G.colonies.length===1&&G.ships.some(f=>f.type==='ship'&&f.to===null)&&G.stars.some(z=>z.id!==0&&z.known&&z.worlds.some(id=>G.worlds[id].owner===null)))
  orders.push(['Plan a settlement','Compare surveyed planets','openPlanets()','']);
 return orders
}
function mapActionRow21(label,desc,click,type,action){
 if(type==='refit27')return '<div class="actionRow21 refit27" role="group" aria-label="'+esc(label+' · '+desc)+'"><span><strong>'+esc(label)+'</strong><small>'+esc(desc)+'</small></span>'+action+'</div>';
 return '<button type="button" class="actionRow21 '+esc(type||'')+'" onclick="'+esc(click)+'"><span><strong>'+esc(label)+'</strong><small>'+esc(desc)+'</small></span><i aria-hidden="true">›</i></button>'
}
function mapColonySummary21(z,b){
 const at=G.colonies.filter(c=>G.worlds[c.id].sys===z.id);
 if(!at.length)return '';
 return '<ul class="localColonies21">'+at.map(c=>{
  const q=b.rows[c.id],name=G.worlds[c.id].name,short=Math.max(0,q.need-q.food-q.imports);
  return '<li>'+mapActionRow21(name,short?'Food shortage · '+short+' units':ecProject(G,c)?.name||'No construction','openColony('+c.id+')',short?'food':'')+'</li>'
 }).join('')+'</ul>';
}
function openBrief21(){
 const entries=mapPriorities21(economy(G));
 const thisTurn=G.log.filter(event=>event.turn===G.turn);
 show('Turn brief','<div class="briefDetail21">'+journalBrief25()+(entries.length?entries.map(e=>mapActionRow21(...e)).join(''):'<p>No decisions waiting.</p>')+
  '<div class="barrow">'+(thisTurn.length?btn('Read this turn’s reports','journal10(true)'):'')+
  btn('Campaign log','journal10()')+btn('Return to map','dismiss()')+'</div></div>','Turn '+G.turn)
}
function rail10(b){
 const z=G.stars[sel10],ships=G.ships.filter(f=>f.sys===sel10&&f.to===null),coming=G.ships.filter(f=>f.to===sel10);
 const known=z.known||omni13(G),worlds=known?z.worlds.map(id=>G.worlds[id]):[];
 const inhabited=worlds.filter(w=>Number.isInteger(w.owner));
 const foe=inhabited.find(w=>G.rivals[w.owner]?.war)||inhabited[0];
 const at=worlds.find(w=>w.owner==='me')||foe||worlds[0];
 const status=foe?G.rivals[foe.owner].name+(G.rivals[foe.owner].war?' · At war':''):(at?.owner==='me'?'Home territory':known?'Surveyed':z.scanned?'Scanned · Survey available':'Unsurveyed');
 const priorities=mapPriorities21(b),latest=G.log[0];
 const reports=G.log.filter(e=>e.turn===G.turn).length,info=studyInfo(G);
 const supplies=b.short?'<em class="alarm10">'+b.short+' short</em>':b.food>=0?'+'+b.food+' food':Math.abs(b.food)+' food short';
 const cue=arrivalNotice21?.sys===z.id?'<p class="arrivalCard21">'+esc(arrivalNotice21.text)+'</p>':'';
 const operations=foe&&(G.rivals[foe.owner].war||arrivalNotice21?.sys===z.id)&&typeof operationsEntry21==='function'?
  operationsEntry21(z.id,arrivalNotice21?.world??null):'';
 const primary=operations||btn(known?'Open system':'Survey options','openSystem('+z.id+')','gold');
 el10('rail').innerHTML='<section class="overview21"><div class="empireName21">'+racePortrait(G.race,47)+'<div><b>'+esc(empireName13(G))+'</b><small>Turn '+G.turn+' · '+sd10()+'</small></div></div>'+
 '<div class="meterRow21">'+btn(G.bc+' credits','treasury10()','meter21',false,'Treasury, income and expenses')+'<button type="button" class="meter21" onclick="openLogistics21()">'+supplies+'</button></div><div class="briefShort21">'+btn('Brief'+(priorities.length?' · '+priorities.length:''),'openBrief21()','meter21')+'</div></section>'+
 '<section class="systemCard21" aria-label="Selected star"><div class="systemTitle21">'+(at?.owner==='me'?colonyScene25(at.climate):'')+(at?planetIcon(at,63):'<span class="lit10" style="--light:'+z.color+'"></span>')+'<div><small>'+esc(status)+'</small><h2>'+esc(sk10(z))+'</h2><p>'+ (known?worlds.length+' '+(worlds.length===1?'world':'worlds')+' · ':'')+ships.length+' in orbit'+(coming.length?' · '+coming.length+' incoming':'')+'</p></div></div>'+cue+
 '<div class="systemPrimary21">'+primary+(operations?btn('Open system','openSystem('+z.id+','+(arrivalNotice21?.world??operationWorld21(z.id)??foe.id)+')'):'')+'</div>'+mapColonySummary21(z,b)+
 (ships.length||coming.length?'<div class="localFleet21">'+mapActionRow21('Ships in this system',ships.length+' in orbit'+(coming.length?' · '+coming.length+' in transit':''),'openFleets('+z.id+')')+'</div>':'')+'</section>'+
 '<section class="brief21"><h3><button class="briefOpen25" onclick="openBrief21()">Turn brief <span>'+priorities.length+' &nbsp; ›</span></button></h3>'+(priorities.length?priorities.slice(0,3).map(x=>mapActionRow21(...x)).join(''):'<p class="muted21">No decisions waiting.</p>')+
 (priorities.length>3?'<details class="compact21"><summary>'+ (priorities.length-3)+' more decisions</summary>'+priorities.slice(3).map(x=>mapActionRow21(...x)).join('')+'</details>':'')+
 (info?starCard25(info,b):'')+journalBrief25(true)+
 (latest?mapActionRow21(reports?reports+' '+(reports===1?'report':'reports')+' this turn':'Campaign log',latest.title,reports?'journal10(true)':'journal10()'):'')+'</section>';
 const base=G.ships.some(f=>f.type==='base');
 const action=G.over?'View result':G.council.pending?'Council vote':raidReady15(G)?'Respond':base?'Place colony':'End turn';
 el10('clock').innerHTML='<button class="advance10" onclick="doTurn10()"><b>'+action+'</b><span>'+G.turn+'</span><i aria-hidden="true"></i></button>'+
 '<button class="wait10" type="button" aria-label="Wait for next report" title="Wait up to 12 turns for the next decision" onclick="skipQuiet10()"><span aria-hidden="true">»</span></button>';
}
function empire10(){
 const b=economy(G);
 show('Empire overview','<div class="barrow">'+racePortrait(G.race,88)+'<div><h3>'+esc(empireName13(G))+' Empire</h3>'+(G.cycle15?'<span class="credits">Ruler · '+esc(G.cycle15.ruler)+'</span>':'')+'<p class="aqua">'+esc(G.custom?customTags13(G):baseGov13(G))+'</p><p>'+G.difficulty+' · '+G.opponents+' rival'+(G.opponents===1?'':'s')+' · '+G.age+' age · '+G.scale+' galaxy · '+G.stars.length+' stars · '+G.stars.filter(z=>z.known).length+' surveyed</p><span class="sub">'+G.colonies.length+' colonies · '+(b.pop/1000).toFixed(3)+' million · '+sign10(b.growth)+'k growth per turn</span></div></div><div class="panelLinks10">'+[['Design Dock','Five templates and the active shipyards','openDock(0)'],['Galactic history','Every survey, encounter and discovery','journal10()'],['Systems Assembly','Your delegation and the last election','openCouncil()'],['Treasury','Domestic revenue and treaty payments','treasury10()'],['Freight','Food routes and colonists in transit','openFreight()'],['Command reference','Controls and rules of play','help10()'],['Game menu','Campaign settings, save and load','openMenu()']].map(x=>'<button onclick="'+x[2]+'"><b>'+x[0]+'</b><small>'+x[1]+'</small></button>').join('')+'</div>','Imperial information')
}
function refreshMap(){
 if(!G)return;
 if(!G.stars[sel10])sel10=0;if(!G.ships.some(f=>f.id===target10))target10=null;
 document.documentElement.style.setProperty('--flag15',flag15(G));
 const b=economy(G);mapPayload10();mapTools10();rail10(b);
 const nav=[['colonies','Colonies','openColonies()'],['fleets','Fleets','openFleets()'],['science','Research','openResearch()'],['races','Diplomacy','openRaces()']];
 el10('dock').innerHTML='<button type="button" class="brand21" onclick="focusStar(0)" title="Centre on home system"><span class="brandMark21" aria-hidden="true"></span><b>NACRE</b></button>'+
 nav.map(([key,label,call])=>'<button type="button" onclick="'+call+'">'+bridgeIcon25(key)+'<b>'+label+'</b></button>').join('')+'<button class="journalNav25" onclick="openJournal25()">'+bridgeIcon25('journal')+'<b>Journal</b></button>'+btn('Menu','openCommand21()','commandMenu21');
 save10()
}
