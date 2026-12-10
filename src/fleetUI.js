function fxIcon11(f,width){return f?.design?dockSprite(f.design,width):shipIcon(f.type,width)}
function displayRange11(d){return d>=99?'∞':d}
let fleetGlyphCounter=0;
function shipIcon(type,px=45){
 const kind=type==="scout"?"survey":type==="ship"?"ship":"cargo";
 if(type==="base")return `<svg viewBox="0 0 100 48" width="${px}" height="${Math.round(px*.48)}" aria-hidden="true"><path d="M11 37H88V43H11Z M16 36V26H27V22H40V13L46 7H55L61 14V24H83V36" fill="#7895af" stroke="#bce8e7"/><path d="M41 34V15L48 8H52V34M28 33V25H37V33M66 33V25H76V33" fill="#c8dce8"/><path d="M40 27H60M12 37H88" stroke="#364d64" stroke-width="5"/><path d="M42 26H57M20 37H83" stroke="#5efdfc" stroke-width="2" stroke-dasharray="4 2"/><path d="M21 26V11M76 22V15" stroke="#eeb457"/><path d="M21 13H22M76 16H77" stroke="#ff643d" stroke-width="3"/></svg>`;
 const pre='v10h'+(++fleetGlyphCounter), paint=k=>'url(#'+pre+'-'+k+')';
 const metal=paint('metal'),ice=paint('ice'),dark=paint('dark'),amber=paint('amber');
 const grad=(id,colors,h=false)=>'<linearGradient id="'+pre+'-'+id+'" x2="'+(h?1:0)+'" y2="'+(h?0:1)+'">'+colors.map((c,i)=>'<stop offset="'+i/(colors.length-1)+'" stop-color="'+c+'"/>').join('')+'</linearGradient>';
 const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
 const thruster=(x,y,s)=>`<g transform="translate(${x} ${y}) scale(${s})">
 <path d="M8 -6L-39 0L8 6Z" fill="${paint('trail')}"/><path d="M4 -2L-21 0L4 2Z" fill="#baffff"/>
 <path d="M1 -7H20L30 0L20 7H1L-1 4V-4Z" fill="${dark}" stroke="#7292a7"/>
 <path d="M1 -4V4" stroke="#8fffff" stroke-width="2"/><path d="M6 -7V7M11 -7V7M16 -7V7" stroke="#456175"/></g>`;
 const windows=(x,y,n)=>repeat(n,i=>`<rect x="${x+i*4}" y="${y}" width="2.3" height="1.8" rx=".4" fill="${i%3?'#d4faff':'#ffdf97'}"/>`);
 const hulls={
  ship:`<path d="M69 28L49 8L77 9L120 27L113 45L59 47Z" fill="${dark}" stroke="#7993ae"/>
  <path d="M55 10L72 13L87 22H71Z" fill="#f2ae54"/>${thruster(43,31,.86)}${thruster(38,45,1.06)}
  <path d="M52 26L72 23L135 26L165 38L148 49L66 54L49 48Z" fill="${metal}" stroke="#aad2df"/>
  <path d="M61 37H164L148 49L63 53Z" fill="${dark}"/>
  <path d="M103 27Q112 10 130 20L145 30Z" fill="${ice}" stroke="#a9f8ff"/>
  <path d="M81 34L107 25L138 28L160 35L127 34L121 37H84Z" fill="#d4e2e6"/>
  <path d="M142 29L164 37L144 35L136 30Z" fill="#1d5267"/>${windows(109,39,10)}
  <path d="M65 49L119 46L87 63L53 65Z" fill="${metal}" stroke="#93afc3"/>
  <path d="M64 54L99 50L81 59L59 62Z" fill="${amber}"/>
  ${repeat(2,i=>`<g transform="translate(${71+i*17} 36)"><ellipse rx="11" ry="23" fill="#1b3044" stroke="#678ea6"/><ellipse cx="2" rx="9" ry="21" fill="${metal}"/><ellipse cx="5" rx="6.7" ry="18" fill="${dark}"/><path d="M5 -16Q-3 0 5 16" fill="none" stroke="#8bffff" stroke-width="1.7"/></g>`)}`,
  survey:`<path d="M83 36L42 8L76 11L123 35L111 46Z" fill="${metal}"/>
  <path d="M46 9L78 14L94 24L70 20Z" fill="#2f8bac"/>${thruster(42,31,.72)}
  <path d="M50 30L91 26L111 23L160 37L120 45H57L48 40Z" fill="${metal}" stroke="#bae0e9"/>
  <path d="M47 36L92 34L153 38L121 45H56Z" fill="${dark}"/>
  <path d="M99 26Q107 13 132 29L109 28Z" fill="${ice}" stroke="#6feaff"/>
  <path d="M70 40L127 38L85 59L42 63Z" fill="${metal}" stroke="#9dc1d7"/>
  <path d="M54 59L76 45L107 42L81 56Z" fill="#226d93"/><path d="M54 59L76 45L105 42" stroke="#6df1fd" stroke-width="1.8" fill="none"/>
  ${thruster(43,43,.78)}<path d="M51 40L80 38L94 42L79 48H51Z" fill="${metal}"/>
  <path d="M61 43H83M143 35L168 31M143 40H172" stroke="#99c6de"/>
  <path d="M169 31H174M171 40H178" stroke="#ffcd6c" stroke-width="2"/>${windows(98,31,6)}`,
  cargo:`${thruster(42,30,.95)}${thruster(41,45,.95)}
  <path d="M53 22H134L158 33V46L135 53H50Z" fill="${dark}" stroke="#829bb2"/>
  <path d="M51 23L62 14H126L138 24Z" fill="${metal}" stroke="#9ab3c7"/>
  ${repeat(4,i=>`<g transform="translate(${58+i*17} 0)"><path d="M0 24L5 17H17L15 24Z" fill="#ffce7c"/><rect y="24" width="15" height="26" rx="2" fill="${amber}" stroke="#6c5237"/><path d="M3 27V45H12V27M7 27V45" stroke="#975c38" fill="none"/><path d="M1 48H14" stroke="#714136"/></g>`)}
  <path d="M127 20L140 21L161 32L164 42L157 48L130 51L125 47Z" fill="${metal}" stroke="#9fc2d9"/>
  <path d="M133 26L145 27L158 33L132 33Z" fill="#1a4456"/><path d="M134 28H145L152 31H134Z" fill="#7ee7fb"/>
  <path d="M128 40H162L156 48H129Z" fill="${dark}"/>${windows(135,42,5)}
  <path d="M48 51H134L128 56H56Z" fill="${metal}"/><path d="M50 17L55 19V53H48L45 45V25Z" fill="${metal}"/>`
 };
 return `<svg width="${px}" height="${Math.round(px*75/186)}" viewBox="0 0 186 75" aria-hidden="true"><defs>${grad('metal',['#fcf4db','#a8c4d9','#7389a5','#31445b','#7897bc'])}${grad('dark',['#7296b2','#122034','#33495c'])}${grad('amber',['#ffe397','#df9744','#a55f32','#ffc36e'])}${grad('ice',['#dcffff','#5de9f6','#1a5286'])}${grad('trail',['#14325500','#1cabd975','#74ffff'],true)}</defs><g transform="rotate(-6 95 36)">${hulls[kind]}${type==="outpost"?`<path d="M112 46L105 9M104 13L87 6L107 7L120 0Q120 12 104 13" fill="#b2e6e7" stroke="#b2d9ef" stroke-width="2"/><path d="M108 8V1" stroke="#ffb85f" stroke-width="3"/>`:""}</g></svg>`;
}
function fxLabel(id){
 const z=G.stars[id];
 return esc(navName25(z));
}
function fxETA(n){return n+' turn'+(n===1?'':'s')}
function fxDate(n){return (3500+(G.turn+n-1)/10).toFixed(1)}
function fxTrip(f){
 if(f.to===null){
  const status=f.type==='base'?'Awaiting a site in this system':f.plan?.paused?'Survey paused':'In orbit';
  return '<strong>'+fxLabel(f.sys)+'</strong><small>'+status+'</small>';
 }
 const status=f.underway||!f.type?'In transit':'Departure queued';
 const progress=f.total>0?Math.round((1-f.left/f.total)*100):0;
 return '<strong>'+fxLabel(f.sys)+' → '+fxLabel(f.to)+'</strong><small>'+status+' · Arrives on turn '+(G.turn+f.left)+' ('+fxETA(f.left)+')'+
  (f.recalled16?' · Returning to port':'')+'</small><div class="fx-track" role="progressbar" aria-label="Travel progress" aria-valuenow="'+progress+'" aria-valuemin="0" aria-valuemax="100"><i style="width:'+progress+'%"></i></div>';
}
function shipRole21(f){
 if(f.type==='base')return 'Local colony base';
 if(f.type==='ship')return 'Colony ship';
 if(f.type==='outpost')return 'Outpost ship';
 return f.design?.groups?.length?'Combat ship':f.design?.hull>0?'Unarmed ship':'Scout';
}
function fleetCount21(n){return n+' '+(n===1?'ship':'ships')}
function fleetFocus21(id){
 document.getElementById(id)?.focus?.({preventScroll:true});
}
function fleetOptions21(items,value,placeholder){
 return (placeholder?'<option value=""'+(value===null?' selected':'')+'>'+esc(placeholder)+'</option>':'')+
  items.map(([id,label])=>'<option value="'+id+'"'+(id===value?' selected':'')+'>'+esc(label)+'</option>').join('');
}
function hostileOrbit21(sys){
 if(!G.realm16||!Number.isInteger(sys))return [];
 return G.rivals.filter(r=>r.met&&r.war&&inOrbit14(r,sys));
}
function contactedColonies21(sys){
 const z=G.stars[sys];
 if(!z?.known)return [];
 const owners=new Set(z.worlds.map(wid=>G.worlds[wid].owner).filter(Number.isInteger));
 return [...owners].map(id=>G.rivals[id]).filter(r=>r?.met);
}
function operationButton21(sys,wid=null,label='Orbit and landing'){
 if(!G.realm16)return '';
 const foreign=G.stars[sys]?.worlds.filter(i=>Number.isInteger(G.worlds[i].owner))||[];
 if(!foreign.length&&!hostileOrbit21(sys).length)return '';
 const command=typeof openSystemOperations21==='function'?'openSystemOperations21('+sys+','+wid+')':'openSystem('+sys+','+(wid??'undefined')+')';
 return btn(label,command,hostileOrbit21(sys).length?'gold':'');
}
function budgetNotice20(s,b){
 const ledger=s.budget20;
 if(!ledger)return '';
 const projected=s.bc+b.income-ledger.arrears;
 if(!ledger.arrears&&projected>=0)return '';
 const debt=ledger.arrears?'Outstanding bills · '+ledger.arrears+' BC. ':'';
 let action='';
 if(projected<0){
   const turns=Math.max(1,3-ledger.unpaidCommandTurns);
   action='Projected shortfall · '+(-projected)+' BC. ';
   if(b.commandFee>0)action+='Resolve the shortfall or reduce excess command fees. Ships are decommissioned after '+turns+' more unpaid '+(turns===1?'turn':'turns')+'.';
 }else action='The current forecast covers these bills.';
 return '<p class="sub credits">'+esc(debt+action)+'</p>';
}
// A refit order belongs to one hull, even when several ships share a course.
function fleetRefitAction27(ship){
 if(!ship.design||ship.type==='base')return '';
 if(ship.refit27){
  const yard=G.worlds[ship.refit27.wid];
  return '<small class="fleetRefitTrip27">Refit trip'+(yard?' · '+esc(yard.name):'')+'</small>';
 }
 const plan=refitPlan27(G,ship.id);
 const detail=plan.ok?plan.name+' · '+(plan.local?'In orbit':fxETA(plan.eta)+' away'):plan.reason;
 const label=plan.ok?(plan.local?'Refit here':'Refit · '+fxETA(plan.eta)+' away'):'Refit…';
 const title='Refit '+ship.name+' · '+detail;
 return '<button type="button" class="fleetRefit27" data-refit-ship="'+ship.id+'" aria-label="'+esc(title)+'" title="'+esc(title)+'" onclick="orderRefit27('+ship.id+')"'+(G.over?' disabled':'')+'>'+esc(label)+'</button>';
}
function fleetGroupCard21(group){
 const {list,f}=group,local=f.to===null;
 const threat=local?hostileOrbit21(f.sys):[];
 const foreigners=local?contactedColonies21(f.sys):[];
 const contested=threat.length||foreigners.some(r=>r.war);
 const context=local?operationButton21(f.sys,null,threat.length?'Review encounter':'Orbit and landing'):'';
 const movement=btn(local?'Plan movement':'View journey',group.act,contested?'':'gold');
 const actions=(contested&&context?context+movement:movement+context)+(list.length===1&&!f.refit27?fleetRefitAction27(f):'');
 const roles=Object.entries(list.reduce((counts,ship)=>{
  const role=shipRole21(ship);
  counts[role]=(counts[role]||0)+1;
  return counts;
 },{})).map(([role,n])=>n+' '+role.toLowerCase()+(n===1?'':'s')).join(' · ');
 const names=list.map(ship=>ship.name);
 const refits=list.filter(ship=>ship.refit27);
 return '<section class="fleetCard21"><div class="fleetGlyph21">'+fxIcon11(f,88)+'</div><div class="fleetIdentity21">'+fxTrip(f)+
  '<small>'+esc(roles)+'</small><small class="fleetNames21">'+esc(names.slice(0,3).join(', '))+(names.length>3?' + '+(names.length-3)+' more':'')+'</small>'+
  (refits.length?'<small class="fleetRefitTrip27">Bound for refit · '+esc(refits.length===1?refits[0].name:fleetCount21(refits.length))+'</small>':'')+
  (threat.length?'<p class="fleetAlert21">Hostile ships in orbit · '+esc(threat.map(r=>r.name).join(', '))+'</p>':
   foreigners.length?'<small>'+esc(foreigners.map(r=>r.name+' · '+(r.war?'At war':'At peace')).join(' / '))+'</small>':'')+
  '</div><div class="fleetActions21">'+actions+'</div></section>';
}
function fleetYardLinks21(){
 return (G.colonies.length?btn('Design a ship','openDock('+G.colonies[0].id+')'):'')+
  (G.epoch17?btn('Service records','openCareer17()'):'')+btn('Route new ships','openRelocate15()','',new Set(G.colonies.map(c=>G.worlds[c.id].sys)).size<2)+
  btn('Food and freight','openFreight()')+(G.realm16?btn('Planetary campaigns','openRealms16()'):'');
}
function fleetTab21(label,key,sys,active){
 return `<button type="button" id="fleetTab21-${key}" aria-pressed="${active}" class="${active?'active':''}" onclick="openFleets(${sys},'${key}');fleetFocus21(this.id)">${esc(label)}</button>`;
}
function openFleets(sys=null,tab='ships'){
 if(G.battle)return draw12();
 tab=G.realm16&&tab==='transports'?'transports':'ships';
 const ledger=economy(G),cmd=fleetCommand(G);
 const all=fleetIndex15().filter(g=>!g.r);
 const bases=G.ships.filter(f=>f.type==='base');
 const boats=G.realm16?.boats||[];
 const source=tab==='ships'?[...all.map(g=>g.f),...bases]:boats;
 const available=new Set(source.flatMap(f=>[f.sys,...(f.to===null?[]:[f.to])]));
 const match=f=>sys===null||f.sys===sys||f.to===sys;
 if(sys!==null&&!G.stars[sys])sys=null;
 const opts=[...available].sort((a,b)=>sk10(G.stars[a]).localeCompare(sk10(G.stars[b]))).map(id=>[id,navName25(G.stars[id])]);
 if(sys!==null&&!available.has(sys))opts.unshift([sys,navName25(G.stars[sys])]);
 const selection=opts.length<=1&&sys===null?'':`<label class="fleetSelect21" for="fleetSystemFilter21">Location <select id="fleetSystemFilter21" onchange="openFleets(this.value===''?null:Number(this.value),'${tab}');fleetFocus21(this.id)">${fleetOptions21(opts,sys,'All systems')}</select></label>`;
 const tabs=G.realm16?'<div class="fleetTabs21" role="group" aria-label="Fleet register">'+fleetTab21('Ships','ships',sys,tab==='ships')+
  fleetTab21('Troop transports'+(boats.length?' · '+boats.length:''),'transports',sys,tab==='transports')+'</div>':'';
 const shown=all.filter(g=>match(g.f));
 const local=shown.filter(g=>g.f.to===null).map(fleetGroupCard21).join('');
 const moving=shown.filter(g=>g.f.to!==null).map(fleetGroupCard21).join('');
 const localBases=bases.filter(match).map(f=>'<section class="fleetCard21"><div class="fleetGlyph21">'+fxIcon11(f,88)+'</div><div>'+fxTrip(f)+'<small>'+esc(f.name)+'</small></div><div class="fleetActions21">'+btn('Choose landing site','openShip('+f.id+')','gold')+'</div></section>').join('');
 const transportCards=boats.filter(match).map(boat=>{
  const orders=typeof openTransportPlan21==='function'&&G.worlds.some(w=>w.sys===(boat.to??boat.sys)&&Number.isInteger(w.owner))?operationButton21(boat.to??boat.sys,null,'Plan landing'):'';
  return '<section class="fleetCard21"><div class="fleetGlyph21">'+shipIcon('cargo',88)+'</div><div>'+fxTrip(boat)+'<small>Transport '+boat.id+' · '+boat.units+' companies</small></div><div class="fleetActions21">'+
   (orders||btn('Transport orders','reviewLift16('+boat.id+')','gold'))+'</div></section>';
 }).join('');
 const noShips=sys===null?'Commission a ship at one of your colonies.':'No ships in or bound for this system.';
 const noTransports=sys===null?'A troop transport carries ground companies. Build one through Planetary campaigns at one of your colonies.':'No transports in or bound for this system.';
 const section=(label,html)=>html?'<section class="fleetRegisterSection21"><h3>'+label+'</h3>'+html+'</section>':'';
 const rows=tab==='ships'?section('In orbit',localBases+local)+section('Under orders',moving):section('Transport roster',transportCards);
 const summary='<div class="fleetLedger21"><span>Command<strong>'+cmd.used+' / '+cmd.total+'</strong>'+ (cmd.fee?' <small class="fleetAlert21">'+cmd.fee+' BC excess fee</small>':'')+'</span><span>Fuel range<strong>'+displayRange11(fuelRange(G))+' pc</strong></span><span>Travel speed<strong>'+fleetSpeed(G)+' pc / turn</strong></span></div>';
 const nav='<div class="fleetTools21">'+tabs+selection+'</div>';
 const extras='<details class="fleetDetails21"><summary>Fleet management</summary><div class="fleetActions21">'+fleetYardLinks21()+'</div></details>';
 show('Fleet operations','<div class="fx-panel fleetPage21">'+summary+budgetNotice20(G,ledger)+nav+
  (rows||'<p class="fleetEmpty21">'+(tab==='ships'?noShips:noTransports)+'</p>')+extras+'</div>','Fleet register');
}
function fxSetCourse(id,to,wing=[]){reviewFleetCourse21([id,...wing],to)}
function fxCancel(id){
 if(!cancelCourse(G,id))return toast('Cannot recall a ship after departure.');
 refreshMap();
 openShip(id);
}
function fxConfirmLand(id,wid){
 const f=G.ships.find(p=>p.id===id),w=G.worlds[wid],err=fleetLandingCheck(G,f,wid);
 if(err)return toast(err);
 const post=f.type==='outpost',existing=G.outposts.includes(wid);
 const yields=surveyYield13(G,w);
 const fact=post?'The ship will become a refuelling station. It extends range without residents or production.':'One million colonists will settle here. '+(ecLithovore(G)?'Your settlers need no food imports.':ecArable(G,w)?'Local farming can support the new colony.':'They must import food until local production is possible.')+(existing?' The outpost will be incorporated into the colony.':'');
 show((post?'Outpost at ':'Settle ')+w.name+'?','<div class="fx-panel"><div class="fx-landing">'+planetIcon(w,105)+'<div><strong>'+esc(w.size+' '+w.climate+' · '+w.mineral+' · '+w.gravity+' gravity')+'</strong><small>'+roomAt13(G,w)+' M capacity · '+yields.farm+' food per farmer · '+yields.ore+' production per worker</small><p>'+fact+'</p></div></div>'+landingReadout13(f,w)+'<div class="fx-footer">'+btn('Back','openShip('+id+')')+btn(post?'Deploy outpost':'Establish colony','fxSettle('+id+','+wid+')','gold')+'</div></div>',f.name);
}
function fxSettle(id,wid){
 const f=G.ships.find(x=>x.id===id);
 if(!settle(G,id,wid)){toast('This landing is no longer available.');openFleets();return}
 refreshMap();if(f.type==='outpost')openSystem(f.sys);else openColony(wid);
}
function fxScrap(id,confirmed=false){
 const f=G.ships.find(x=>x.id===id);if(!f||f.to!==null)return;
 const base=f.type==='base';
 if(!confirmed)return show('Scrap '+f.name+'?','<p>'+(base?'The base will be lost. Recover '+fleetScrapValue(G)+' BC in salvage.':'The vessel will be permanently withdrawn from service, releasing '+dockCP(f)+' CP. Recover '+fleetScrapValue(G,f)+' BC in salvage.')+'</p><div class="fx-footer">'+btn('Keep','openShip('+id+')')+btn('Scrap','fxScrap('+id+',true)','danger')+'</div>','Fleet command');
 if(base)scrapBase(G,id);else if(!scrapSquad15(G,[id]))return toast('Ship is no longer available.');
 refreshMap();openFleets();
}
function fxOrbit(f){
 if(f.to!==null||f.type==='scout')return '';
 const post=f.type==='outpost',sites=G.stars[f.sys].worlds.filter(wid=>!fleetLandingCheck(G,f,wid));
 const rows=sites.map(i=>{
  const w=G.worlds[i];
  return '<div class="fx-world">'+planetIcon(w,43)+'<div><strong>'+esc(w.name)+'</strong><small>'+esc(w.climate)+' · '+roomAt13(G,w)+' M</small></div><div>'+esc(w.mineral)+'<small>'+esc(w.gravity)+' gravity</small></div>'+btn(post?'Outpost':'Settle','fxConfirmLand('+f.id+','+i+')','gold')+'</div>';
 }).join('');
 return '<div class="fx-heading">'+(post?'Deploy an outpost':'Landing sites')+' · '+fxLabel(f.sys)+'</div>'+(rows||'<p class="sub">No available orbit for this vessel.</p>')+(f.type==='base'?'<p class="credits">Choose a landing site this turn or scrap the base for '+fleetScrapValue(G)+' BC.</p>':'');
}
function openShip(shipId,all=false,wing=[]){
 const f=G.ships.find(x=>x.id===shipId);
 if(!f)return openFleets();
 if(f.type!=='base'){
  const peers=squadPeers15(G,f.id),ids=[f.id,...wing.filter(id=>peers.some(v=>v.id===id)&&id!==f.id)];
  return startSquad15(f.id,ids);
 }
 const title=fxLabel(f.sys)+' · '+esc(shipRole21(f));
 show(f.name,'<div class="fx-panel fleetPage21"><div class="fleetCard21"><div class="fleetGlyph21">'+fxIcon11(f,110)+'</div><div>'+fxTrip(f)+
  '<p>Choose an unoccupied planet this turn. A colony base stays in this system.</p></div></div>'+fxOrbit(f)+
  '<div class="fx-footer">'+btn('Fleets','openFleets('+f.sys+')')+btn('Scrap base','fxScrap('+f.id+')')+'</div></div>',title);
}
function landingReadout13(f,w){
 const p=landingForecast13(G,f.id,w.id);if(!p)return '';
 const port=f.type==='outpost';
 const stats=[...(port?[]:[['Local growth',sign10(p.growth)+'k'],['Production',p.production+' PP'],['Food imports',p.imports]]),
  ['Empire income',sign10(p.bc)+' BC'],['Free freighters',p.free],['New stars in range','+'+p.added]];
 const alert=p.short?'This colony will lack '+p.short+' food. Check surplus food and free freighters before landing.':p.deficit?'Your empire will be short of '+p.deficit+' food.':'';
 return '<div class="manifest13"><strong>After landfall</strong><div>'+stats.map(([label,val])=>'<span><small>'+label+'</small><b>'+val+'</b></span>').join('')+'</div>'+(alert?'<p class="alarm10">'+alert+'</p>':'')+'<small>Growth and income change are per turn at current assignments. Range counts uncharted stars newly within ordinary fuel range.</small></div>'
}

// A grid reference uses only plot coordinates. Unsurveyed systems keep their
// spectral label until a scan or visit reveals their names.
function chartRef25(z){
 const cell=n=>String(Math.floor(n)+1).padStart(2,'0');
 return cell(z.x)+'·'+cell(z.y)
}
function navName25(z){return sk10(z)+(!z.known&&!z.scanned?' ['+chartRef25(z)+']':'')}
function orderList25(kind,items,selected=null){
 if(!items.length)return '';
 const fleet=kind==='fleet',scout=kind==='scout',count=scout?4:3;
 const label=scout?'Survey ship':fleet?'Destination system':'Next stop';
 const page=Math.floor(Math.max(0,items.findIndex(([id])=>id===selected))/count);
 const cards=items.map(([id,detail,off],index)=>{
  const z=scout?null:G.stars[id],f=scout?G.ships.find(ship=>ship.id===id):null;
  const title=scout?f.name:sk10(z),ref=z?chartRef25(z):'';
  const image=scout?'<span class="miniVessel25">'+fxIcon11(f,46)+'</span>':'<i style="--star-color:'+z.color+'"></i>';
  const action=scout?'openRoutes13('+id+',null,this.id)':fleet?'changeFleetDestination21('+id+')':'addStop13('+id+')';
  const readable=title+(ref?' · '+ref:'')+' · '+detail;
  return '<button type="button" id="nav-'+kind+'-'+id+'" data-nav-item="'+id+'" '+(scout?'':'onmouseenter="lightPin25('+id+')" onmouseleave="lightPin25(null)" onfocus="lightPin25('+id+')" onblur="lightPin25(null)" ')+'data-match="'+esc((readable+' '+ref.replace('·',' ')).toLowerCase())+'" aria-label="'+esc(readable)+'"'+(Math.floor(index/count)!==page?' hidden':'')+(kind!=='survey'?' aria-pressed="'+(selected===id)+'"':'')+(off?' disabled':'')+' onclick="'+esc(action)+'">'+image+
   '<span><b>'+esc(title)+'</b>'+(ref?'<small>'+ref+'</small>':'')+'</span><small>'+esc(detail)+'</small></button>'
 }).join('');
 const name=scout?'Search survey ships':'Search by star or coordinates';
 const tools=items.length<=count?'':'<div class="chartFilter25"><input type="search" aria-label="'+name+'" placeholder="'+(scout?'Find a ship':'Star or grid')+'" oninput="pageOrder25(this,0)">'+
  '<button type="button" aria-label="Previous '+label.toLowerCase()+' choices" onclick="pageOrder25(this,-1)"'+(page?'':' disabled')+'>‹</button>'+
  '<output>'+(page+1)+' / '+Math.ceil(items.length/count)+'</output>'+
  '<button type="button" aria-label="More '+label.toLowerCase()+' choices" onclick="pageOrder25(this,1)"'+((page+1)*count>=items.length?' disabled':'')+'>›</button></div>';
 return '<div role="group" aria-label="'+label+'" class="chartShelf25 '+kind+'Shelf25" data-page="'+page+'" data-size="'+count+'">'+tools+'<div class="chartChoices25">'+cards+'</div><small hidden>No matches. Try another name or grid.</small></div>'
}
function pageOrder25(el,move){
 const root=el.closest('.chartShelf25'),q=root.querySelector('input').value.trim().toLowerCase().replace(/[.,·/ -]+/g,' ');
 const cards=[...root.querySelectorAll('[data-nav-item]')],match=cards.filter(b=>b.dataset.match.replace(/[.,·/ -]+/g,' ').includes(q));
 const count=+root.dataset.size,pages=Math.ceil(match.length/count),page=move?Math.max(0,Math.min(pages-1,+root.dataset.page+move)):0;
 root.dataset.page=page;
 const show=new Set(match.slice(page*count,page*count+count));
 for(const b of cards)b.hidden=!show.has(b);
 const [back,next]=root.querySelectorAll('.chartFilter25 button');
 back.disabled=!page;next.disabled=page+1>=pages;
 root.querySelector('output').textContent=(pages?page+1:0)+' / '+pages;
 root.lastElementChild.hidden=!!match.length;
 if(move&&el.disabled)(move>0?back:next).focus({preventScroll:true})
}

function lightPin25(id){
 const panel=el10('inside');
 panel.querySelector('.chartLight25')?.classList.remove('chartLight25');
 if(id!==null)panel.querySelector('[data-waypoint="'+id+'"],[data-order-star="'+id+'"]')?.classList.add('chartLight25')
}
