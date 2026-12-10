let G,sel10=0,target10=null,zoom10=1,ranges10=false,notes10=false,beeps10=true,saved10=true,noticeTimer10,ctx10,lastWindow10='',lastCol10=null;
let arrivalNotice21=null, returnFocus21=null,storyScenes25=true,launchPreview25=null;
const el10=id=>document.getElementById(id),slotKey10='nacre-expanse-20-'+(/^#qa-[a-f0-9]{16}$/.test(location.hash)?location.hash.slice(1)+'-':'');
const combatMotionOptions23={system:'System default',full:'Full motion',reduced:'Reduced motion'};
const combatMotionKey23=slotKey10+'combat-motion';
let combatMotionMode23='system';
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function btn(label,onClickString,variant='',disabled=false,title=''){
 return '<button type="button" class="'+esc(variant)+'" onclick="'+esc(onClickString)+'"'+(disabled?' disabled':'')+(title?' title="'+esc(title)+'"':'')+'>'+esc(label)+'</button>'
}
function sd10(t=G.turn){return (3500+(t-1)/10).toFixed(1)}
function sign10(n){return (n>0?'+':'')+n}
function planetIcon(w,px=56){
 if(!w)return '';
 const i=({Terran:0,Gaia:1,Ocean:2,Arid:3,Desert:3,Barren:4,Tundra:5,Toxic:6,Radiated:7,Swamp:8})[w.climate]??4;
 const x=[.8,49.3,98][i%3],y=[1.1,49,97.1][Math.floor(i/3)];
 const size=Math.max(1,Math.min(512,Math.round(+px||56)));
 return '<img class="globe10 orbit25" src="data:image/gif;base64,R0lGODlhAQABAIAAAP///wAAACH5BAEAAAAALAAAAAABAAEAAAICRAEAOw==" alt="'+esc(w.climate)+'" style="width:'+size+'px;height:'+size+'px;--world25:'+x+'% '+y+'%">';
}
function personIcon(role,px=26){
 const c=['#e7b844','#66b9ed','#ddd4fd'][role]||'#90beed';
 return '<svg width="'+px+'" height="'+px+'" viewBox="0 0 24 26" aria-hidden="true" style="vertical-align:middle;flex:none"><path d="M2 25V15L8 12H16L22 15V25" fill="'+c+'" stroke="#0a1030"/><path d="M13 13L21 16V25H15Z" fill="#080f30" opacity=".5"/><path d="M9 11V16L12 19L15 16V11" fill="#9d614e"/><path d="M7 6L9 3H16L17 9L14 14H10L7 10Z" fill="#f2b284"/><path d="M14 4L17 6L16 11L13 14L13 10L11 9Z" fill="#a25e4d"/><path d="M9 8H11M14 8H16M11 12H14" stroke="#3a2034"/><path d="M4 17H6V25H4Z" fill="white" opacity=".4"/>'+['<path d="M2 6L7 4L9 1H15L18 4L22 6L16 7H7Z" fill="#eac256"/><path d="M7 4H17" stroke="#7d4b24"/>','<path d="M6 5Q7 0 12 0T18 5L20 7H5Z" fill="#ffb532"/><path d="M12 1V5M6 6H18" stroke="#fff196"/>','<path d="M7 7V3L10 1H16L18 5L15 4L12 5H9L8 9Z" fill="#fff"/><path d="M7 7H17V10H7Z" fill="#67c6ec" stroke="#183951"/><path d="M11 7V10" stroke="#21376a"/>'][role]+'</svg>'
}
function show(title,html,code='',wide=false){
 const d=el10('window10');lastWindow10=title;el10('windowTitle').textContent=title;el10('windowCode').textContent=code;d.classList.toggle('wide10',!!wide);
 const body=el10('inside');body.innerHTML=html;body.scrollTop=0;el10('starHover').hidden=true;
 if(!d.open){
  const active=document.activeElement;
  const panel=active?.closest?.('#dock,#clock,#rail,#mapTools,#orderBar');
  returnFocus21=active?.dataset?.star!==undefined?{star:active.dataset.star}:
   panel&&active.tagName==='BUTTON'?{panel:panel.id,action:active.getAttribute('onclick'),label:active.textContent.trim()}:null;
  d.showModal()
 }
 el10('windowTitle').focus?.({preventScroll:true});el10('flash10').classList.remove('visible');
}
function dismiss(){
 if(G?.battle)return draw12();
 const d=el10('window10'),wasOpen=d.open;
 if(wasOpen){launchPreview25=null;d.close()}
 lastWindow10='';refreshMap();
 if(wasOpen){
  const focus=returnFocus21;returnFocus21=null;
  const actions=focus?.panel?[...el10(focus.panel).querySelectorAll('button:not(:disabled)')]:[];
  const target=focus?.star!==undefined?document.querySelector('[data-star="'+focus.star+'"]'):
   actions.find(b=>focus?.action&&b.getAttribute('onclick')===focus.action)||
   actions.find(b=>b.textContent.trim()===focus?.label);
  (target||el10('dock').querySelector('.commandMenu21'))?.focus({preventScroll:true})
 }
}
function restoreBattleFocus23(previous,container){
 if(previous?.tagName!=='BUTTON')return;
 const command=button=>button.getAttribute('onclick')?.replace(/^act12\(\d+,/,'act12(,');
 const cell=previous.dataset.spaceCell23,operation=command(previous);
 const enabled=[...container.querySelectorAll('button:not(:disabled)')];
 const target=enabled.find(button=>cell!==undefined&&button.dataset.spaceCell23===cell)||
  enabled.find(button=>operation&&command(button)===operation)||
  container.querySelector('.orders14 button:not(:disabled)');
 target?.focus({preventScroll:true})
}
function toast(m){
 let t=el10('flash10'),d=el10('window10');if(d.open){t=el10('message10');if(!t){t=document.createElement('div');t.id='message10';d.append(t)}}
 clearTimeout(noticeTimer10);for(const a of document.querySelectorAll('#flash10,#message10'))a.classList.remove('visible');
 t.textContent=m;t.classList.add('visible');noticeTimer10=setTimeout(()=>t.classList.remove('visible'),3400)
}
function chime10(key){
 if(!beeps10)return;
 try{
  ctx10=ctx10||new (window.AudioContext||window.webkitAudioContext)();if(ctx10.state==='suspended')ctx10.resume();
  let seq=key==='land'?[220,330,440,659]:key==='science'?[523,659,784]:key==='survey'?[329,493,622]:key==='turn'?[147,220]:[350];
  seq.forEach((hz,i)=>{let a=ctx10.createOscillator(),v=ctx10.createGain(),t=ctx10.currentTime+.105*i;a.type='sine';a.frequency.value=hz;v.gain.setValueAtTime(0,t);v.gain.linearRampToValueAtTime(.047,t+.012);v.gain.exponentialRampToValueAtTime(.0001,t+.3);a.connect(v);v.connect(ctx10.destination);a.start(t);a.stop(t+.33)})
 }catch{}
}
function combatReducedMotion23(){
 return combatMotionMode23==='reduced'||(combatMotionMode23==='system'&&globalThis.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches===true);
}
function changeCombatMotion23(mode){
 if(!Object.hasOwn(combatMotionOptions23,mode))return;
 combatMotionMode23=mode;
 try{localStorage.setItem(combatMotionKey23,mode)}catch{toast('Battle motion changed for this session only.')}
}
function status10(s){return empireName13(s)+' · '+sd10(s.turn)+' · '+s.colonies.length+' '+(s.colonies.length===1?'colony':'colonies')}
function save10(slot=0){
 // The chart behind the title screen is a preview. A reload must never
 // quietly create a campaign or replace an unreadable autosave.
 if(slot===0&&launchPreview25!==null){
  if(JSON.stringify(G)===launchPreview25)return true;
  launchPreview25=null
 }
 try{localStorage.setItem(slotKey10+slot,JSON.stringify(G));saved10=true;return true}catch{saved10=false;return false}
}
function read10(slot=0){
 try{const s=JSON.parse(localStorage.getItem(slotKey10+slot));return validGame(s)?s:null}catch{return null}
}
function restore10(s){
 if(!validGame(s)){toast('This campaign could not be opened.');return}
 launchPreview25=null;G=s;arrivalNotice21=null;squadTarget15=null;sel10=0;target10=null;zoom10=1;lastCol10=null;resetList10();dismiss();save10();toast('Turn '+sd10()+' · '+G.stars[0].name)
}
function archiveSave10(n){
 if(read10(n)&&!confirm('Replace the saved campaign in slot '+n+'?'))return;
 if(save10(n)){openMenu('save');toast('Campaign saved in slot '+n+'.')}else toast('Storage unavailable. Use Export save.')
}
function loadSlot10(n){
 const s=read10(n);if(!s)return;
 if(confirm('Load '+status10(s)+'? This will replace your current autosave.'))restore10(s)
}
function export10(){
 const a=document.createElement('a');a.download='Nacre-Expanse-'+G.race+'-'+sd10()+'.json';
 const url=URL.createObjectURL(new Blob([JSON.stringify(G)],{type:'application/json'}));a.href=url;a.click();setTimeout(()=>URL.revokeObjectURL(url),2500)
}
function safeRead10(value,level=0){
 if(level>12)return false;
 if(typeof value==='string')return value.length<4096&&!/[<>\x00-\x08\x0e-\x1f]/.test(value);
 if(value&&typeof value==='object')return Object.entries(value).every(([k,v])=>!['__proto__','prototype','constructor'].includes(k)&&/^[a-zA-Z0-9_-]+$/.test(k)&&safeRead10(v,level+1));
 return typeof value!=='number'||Number.isFinite(value)
}
function checkedImport28(data){
 const invalid=()=>new Error('This save could not be validated. The current campaign is still open.');
 const val=importCampaign13(data);
 if(!val?.generation20||!safeRead10(val)||!validGame(val))throw invalid();
 const init=newGame(val.seed,val.race,val.start,val.scale,val.difficulty,val.opponents,val.age,val.tactical,val.custom,val.chart12,val.cycle15||null);
 if(val.horizon18)Object.assign(init,codexChart18(val,init));
 if(val.stars.length!==init.stars.length||val.worlds.length!==init.worlds.length||val.stars.some((z,i)=>z.name!==init.stars[i].name||z.color!==init.stars[i].color)||val.worlds.some((w,i)=>w.name!==init.worlds[i].name||!Object.hasOwn(climate10,w.climate)))throw invalid();
 return val;
}
async function import10(file){
 try{
  if(!file||file.size>2500000)throw Error();
  const val=checkedImport28(JSON.parse(await file.text()));
  if(confirm('Open '+status10(val)+'? Your current autosave will be replaced.'))restore10(val);
 }catch{toast('Select an exported Nacre Expanse campaign.')}
}
function openCommand21(){
 const sections=[
  ['Manage',[
   ['Logistics','Food balance and freight routes','openLogistics21()'],
   ['Ship design','Build and refit hulls','openDock(0)'],
   ['Empire','Budget and victory conditions','openEmpire21()'],
   ['Standing orders','Governors, scout routes and ship rally points','openAutomation21()']
  ]],
  ['Navigate',[
   ['Explore','Survey routes and standing orders','openRoutes13()'],
   ['Planets','Compare settlement sites','openPlanets()'],
   ['Operations','Fleet encounters and planetary operations','openCombat16()'],
   ['Borders','Known fleets and territorial claims','openBorder14()']
  ]],
  ['Campaign',[
   ['Game and saves','Start, load or export a campaign','openMenu()'],
   ['How to play','Food, fleet movement and landing','help10()'],
   ['Expedition journal','Discoveries and open decisions','openJournal25()'],
   ['Turn reports','Review campaign events','journal10()'],
   ['Dispatches','Incursions and colony emergencies','openNews15()']
  ]]
 ];
 show('Command menu','<div class="commandGrid21">'+sections.map(([title,entries])=>'<section><h3>'+title+'</h3>'+
 entries.map(e=>mapActionRow21(...e)).join('')+'</section>').join('')+'</div>','',true)
}
function openMenu(open=''){
 const slots=[1,2,3].map(i=>{
  const val=read10(i);
  return '<div class="slot10"><span>Slot '+i+' · '+(val?esc(status10(val)):'Empty')+'</span>'+
   btn('Save','archiveSave10('+i+')')+btn('Load','loadSlot10('+i+')','',!val)+'</div>'
 }).join('');
 const motionOptions=Object.entries(combatMotionOptions23).map(([mode,label])=>'<option value="'+mode+'"'+(combatMotionMode23===mode?' selected':'')+'>'+label+'</option>').join('');
 show('Game and saves','<div class="menu21"><div class="menuIntro21"><span class="brandMark21" aria-hidden="true"></span><div><h3>The Nacre Expanse</h3><p>'+esc(status10(G))+' · '+G.difficulty+' difficulty</p></div></div>'+
 '<div class="barrow">'+btn('Resume','dismiss()','gold')+btn('New game','newScreen10()')+btn('Cloud saves','openCloud28()')+btn('Saved campaigns','openRecords10()')+'</div>'+
 '<details class="compact21"'+(open==='save'?' open':'')+'><summary>Save and load</summary>'+slots+'<p class="sub">'+(saved10?'Orders and turns are autosaved on this device.':'Browser storage is unavailable. Export before closing.')+'</p><div class="barrow">'+btn('Export save','export10()')+btn('Import save',"el10('file10').click()")+'</div></details>'+
 '<details class="compact21"'+(open==='preferences'?' open':'')+'><summary>Preferences and practice</summary><p><label>Battle motion <select onchange="changeCombatMotion23(this.value)">'+motionOptions+'</select></label></p><div class="barrow">'+btn('Sound '+(beeps10?'on':'off'),"beeps10=!beeps10;openMenu('preferences');chime10()")+
 btn('Story scenes '+(storyScenes25?'on':'off'),'changeStories25()')+btn('Routine reports '+(notes10?'on':'off'),"notes10=!notes10;openMenu('preferences')")+btn('Battle practice','practice12()')+(G.realm16?btn('Boarding exercise','training16()'):'')+'</div><p class="sub">Routine reports are always available in the Turn brief.</p></details>'+
 '<div class="barrow">'+btn('Command menu','openCommand21()')+btn('How to play','help10()')+'</div></div>')
}
let setup10={events:true,antarans:true,flag:0,ruler:'Nacre',custom:null,race:'Driftborn',start:'Average',size:'Medium',difficulty:'Average',opponents:4,age:'Average',tactical:true,seed:1996};
function begin10(){
 const o=setup10,n=Math.max(1,Math.min(99999999,Math.floor(+el10('seed10').value||1996)));
 o.ruler=o.ruler.trim();
 if(!validRuler15(o.ruler)){toast('Enter a ruler name using letters, numbers, spaces, dots, apostrophes or hyphens.');return}
 if(o.custom&&['Tutor','Easy'].includes(o.difficulty))return;
 if(launchPreview25===null&&!confirm('Start a new campaign and replace the autosave?'))return;
 restore10(newGame(n,o.race,o.start,o.size,o.difficulty,o.opponents,o.age,o.tactical,o.custom??null,false,{events:o.events,antarans:o.antarans,ruler:o.ruler,flag:o.flag,realm:true,epoch:true,horizon:true,renewal:true,generation:true,frontier21:true,frontier22:true,frontier24:true}));chime10('land');startStory25()
}
function help10(){
 show('How to play','<div class="help21">'+[
  ['Read the map','Select a star to inspect it. Open its system to compare worlds and make an order. The Turn brief lists shortages, threats and decisions. Ordinary reports live there.'],
  ['Move ships','Open Fleets, choose a group and select the vessels to move. Pick a destination and review the route and arrival time. Confirm to send them. Scouts survey the system on arrival.'],
  ['Feed colonies','Open Logistics from Menu or click the food total. Surplus food travels automatically using the shared pool of freighters. Each unit moved uses one freighter. Assign workers to farming, build more freighters or set a priority colony when capacity is tight.'],
  ['Take a planet','Select a foreign colony and open Operations. At peace you can speak to its government. After war is declared, secure orbit and deal with its installations. Bring troop transports, choose the companies you want to land and review the ground report.'],
  ['Use standing orders','In Explore, plan scout stops. The colony governor can manage a colony using a chosen priority. Fleets can rally new ships at a destination. Review forecasts when conditions change.'],
  ['Explore the research tree','Choose a discipline, follow the connected fields and inspect an application. Only the first unfinished field can begin. Look for Learn all or Choose one before you commit.'],
  ['Follow an expedition','Open Journal to revisit a survey, follow an unresolved signal or return to its star. Use Turn reports to read the full log.'],
  ['Keyboard','Use arrows to move between stars, Enter to select or open one, Space to end a turn and Escape to close a window or cancel a course selection. F opens Fleets, R opens Research, C opens Colonies, J opens the journal and M opens the command menu.']
 ].map(([head,body])=>'<section><h3>'+head+'</h3><p>'+body+'</p></section>').join('')+'</div><div class="barrow">'+btn('Command menu','openCommand21()','gold')+btn('Return to map','dismiss()')+'</div>','',true)
}
function treasury10(){
 const b=economy(G),sum=G.colonies.reduce((n,c)=>n+b.rows[c.id].bc,0);
 show('Imperial treasury','<div class="finance10"><div class="box"><strong class="credits">'+G.bc+' BC</strong> in reserve &nbsp; · &nbsp; <span class="aqua">'+sign10(b.income)+' BC per turn</span></div>'+budgetNotice20(G,b)+[['Colonies after upkeep',sum],['Industrial taxes',b.taxBC],['Food sales',b.sales],['Trade agreements',b.foreign.bc+b.foreign.salaries+b.foreign.spyCost-(b.foreign.tribute15||0)],['Tribute',b.foreign.tribute15||0],['Leader salaries',-b.foreign.salaries],['Intelligence salaries',-b.foreign.spyCost],['Active freighters',-b.freightFee],['Excess command',-b.commandFee]].map(([k,v])=>'<div class="slot10"><span>'+k+'</span><b>'+sign10(v)+' BC</b></div>').join('')+'<div class="barrow" style="margin:14px 0"><strong>Tax</strong>'+[0,10,20,30,40,50].map(n=>btn(n+'%','tax10('+n+')',n===G.tax?'active':'',!!G.over)).join('')+'</div><p class="sub">Taxes divert '+b.taxPP+' production points into '+b.taxBC+' BC each turn. Remaining industrial output is '+b.pp+' PP. Buildings and administration cost '+b.upkeep+' BC each turn. A colony on Trade Goods sells two production points for one BC. Buy remaining work from its construction screen.</p><div class="barrow">'+btn('Colonies','openColonies()')+btn('Races','openRaces()')+btn('Leaders','openLeaders()')+'</div></div>','Turn '+sd10())
}
function isRefitReport27(e){
 return e.kind==='arrival'&&Number.isInteger(e.refitShip27)&&Number.isInteger(e.refitYard27)
}
function entryLink10(e){
 if(isRefitReport27(e)){
  const action=refitArrivalButton27(e);
  if(action)return action
 }
 if(e.kind==='special'&&G.stars[e.sys]?.known)return btn('Survey','openSpecial15('+e.sys+')');
 if(e.kind==='cycle')return btn('BULLETINS','openNews15()');
 if(e.kind==='legacy'&&G.legacy)return btn('Second Sunrise','openLegacy14()');
 if(e.kind==='border'){const demand=G.rivals.find(o=>o.patrol.notice?.sys===e.sys&&demandButton14(o));if(demand)return demandButton14(demand);const r=G.rivals.find(r=>r.met&&Number.isInteger(e.sys)&&courtHere14(r,e.sys));return btn('Borders','openBorder14('+(r?.id??'')+')')}
 if(e.kind==='science'||e.kind==='research')return btn('Research','openResearch()','gold');
 if(e.kind==='route')return btn('Explore','openRoutes13()');
 if(e.kind==='frontier'&&frontierLink13())return frontierLink13();
 if(e.kind==='contact')return btn('Races','openRaces()');
 if(e.kind==='leader'||e.kind==='leaders')return btn('Leaders','openLeaders()');
 if(e.kind==='council')return btn('Council','openCouncil()');
 if(e.kind==='build'&&Number.isInteger(e.sys)){const c=G.colonies.find(c=>G.worlds[c.id].sys===e.sys&&e.title.startsWith(G.worlds[c.id].name+' ·'));if(c)return btn('Colony','openColony('+c.id+')')}
 if(Number.isInteger(e.sys)&&G.stars[e.sys]?.known)return btn(G.stars[e.sys].name,'openSystem('+e.sys+')',e.kind==='survey'||e.kind==='arrival'?'gold':'');
 return ''
}
function journal10(only=false,page=0){
 const list=only?G.log.filter(x=>x.turn===G.turn):G.log;
 // Pin requested refits in this turn's summary without reordering the campaign log.
 if(only)list.sort((a,b)=>Number(isRefitReport27(b))-Number(isRefitReport27(a)));
 const view=list.slice(page*16,(page+1)*16);
 const legend=view.some(e=>e.kind==='legend');
 show(only?'Turn summary':'Galactic history',(legend?'<div class="historyArt" style="background-image:linear-gradient(0deg,#060c18a0,transparent),var(--harbour)"></div>':'')+(view.some(e=>e.kind==='frontier')?'':frontierLink13())+'<div class="log10">'+view.map(e=>'<div><time>'+sd10(e.turn)+'</time><div><strong>'+esc(e.title)+'</strong><p>'+esc(e.text)+'</p></div><div>'+entryLink10(e)+'</div></div>').join('')+'</div><div class="barrow">'+btn('Return to map','dismiss()','gold')+btn('Expedition journal','openJournal25()')+(only?btn('All reports','journal10()'):'')+(page>0?btn('Newer','journal10('+only+','+(page-1)+')'):'')+((page+1)*16<list.length?btn('Older','journal10('+only+','+(page+1)+')'):'')+(!G.study&&researchOptions(G).length?btn('Choose research','openResearch()'):'')+'</div>','Turn '+sd10())
}
function doTurn10(){
 if(G.over){show(G.over.title,'<p>'+esc(G.over.text)+'</p>'+(G.epoch17?archiveCodaUI17():'')+'<div class="barrow">'+btn('Final record','showScore15()','gold')+btn('New campaign','newScreen10()')+btn('Game menu','openMenu()')+(G.council.previous?btn('Final ballot','openCouncil()'):btn('History','journal10()'))+'</div>','Campaign outcome');return}
 if(G.council.pending){openCouncil();return}
 if(raidReady15(G)){openNews15();return}
 const base=G.ships.find(f=>f.type==='base');if(base){openShip(base.id);return}
 const oldStudy=G.study;
 target10=null;squadTarget15=null;arrivalNotice21=null;
 if(!nextTurn(G))return;
 const events=G.log.filter(e=>e.turn===G.turn),refit=events.find(isRefitReport27);
 // A yard visit in a shared system must not be turned into an invasion prompt.
 const visits=refit?events.filter(e=>!isRefitReport27(e)):events;
 const survey=visits.find(e=>e.kind==='survey'),arrived=visits.find(e=>e.kind==='arrival'),base2=G.ships.find(f=>f.type==='base');
 const dest=survey||arrived;
 const operation=typeof arrivalOperations21==='function'?arrivalOperations21(visits):null;
 if(Number.isInteger(operation)&&G.worlds[operation]){
  const w=G.worlds[operation];sel10=w.sys;
  arrivalNotice21={sys:w.sys,world:w.id,text:'Fleet has arrived. Review local forces and choose an operation.'};
 }else if(dest){
  sel10=dest.sys;
  arrivalNotice21={sys:dest.sys,text:dest.title};
 }else if(refit&&G.stars[refit.sys])sel10=refit.sys;
 refreshMap();chime10(dest?'survey':oldStudy&&!G.study?'science':'turn');
 if(G.council.pending){openCouncil();return}
 if(G.over){doTurn10();return}
 if(G.balance19?.warning&&[12,3,1].includes(G.balance19.warning.due-G.turn)){openWatch19();return}
 if(events.some(event=>event.title==='Command payments overdue')){treasury10();return}
 if(G.realm16?.last?.turn===G.turn){openGround16();return}
 if(G.realm16?.threats.some(t=>[1,5].includes(t.due-G.turn))){openRealms16(G.realm16.threats.find(t=>[1,5].includes(t.due-G.turn)).wid);return}
 if(raidReady15(G)||G.cycle15?.raid?.due===G.turn+5&&G.worlds[G.cycle15.raid.wid].owner==='me'){openNews15();return}
 if(base2){openShip(base2.id);return}
 const urgent=G.rivals.find(r=>r.patrol.notice&&[4,1].includes(r.patrol.notice.deadline-G.turn)&&demandButton14(r));
 if(urgent){openDemand14(urgent.id);return}
 if(storyScenes25&&!Number.isInteger(operation)&&storyEvent25(events))return;
 if(refit&&!Number.isInteger(operation)){journal10(true);return}
 if(dest&&notes10){openSystem(dest.sys,undefined,true);return}
 if(events.length&&notes10){journal10(true);return}
 if(events.length)toast(events[0].title+(events.length>1?'  ·  '+(events.length-1)+' more':''))
}
function boot(){
 try{
  storyScenes25=localStorage.getItem(slotKey10+'story25')!=='off';
  const preference=localStorage.getItem(combatMotionKey23);
  if(Object.hasOwn(combatMotionOptions23,preference))combatMotionMode23=preference;
 }catch{}
 // Large portrait and background sheets exceed the CSS variable size limit
 // in some desktop browsers. Keep their bytes local and use short blob URLs.
 for(const [k,url] of Object.entries(scenes)){
  if(!url.startsWith('data:'))continue;
  try{
   const raw=atob(url.slice(url.indexOf(',')+1)),data=new Uint8Array(raw.length);
   for(let i=0;i<raw.length;i++)data[i]=raw.charCodeAt(i);
   scenes[k]=URL.createObjectURL(new Blob([data],{type:url.slice(5,url.indexOf(';'))}));
  }catch{}
 }

 installArt25();
 document.documentElement.style.setProperty('--nebula','url("'+scenes.nebula+'")');
 document.documentElement.style.setProperty('--harbour','url("'+scenes.harbour+'")');
 const resumed25=read10();
 G=resumed25||newGame(1996,'Driftborn','Average','Medium','Average',4,'Average',true,null,false,{events:true,antarans:true,realm:true,epoch:true,horizon:true,renewal:true,generation:true,frontier21:true,frontier22:true,frontier24:true});el10('file10').onchange=e=>{if(e.target.files.length)import10(e.target.files[0]);e.target.value=''};
 const d=el10('window10');d.oncancel=e=>{e.preventDefault();dismiss()};
 d.onclick=e=>{if(e.target===d){const r=d.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dismiss()}};
 document.addEventListener('keydown',e=>{
  if(squadKeys15(e))return;
  if(e.ctrlKey||e.altKey||e.metaKey||d.open||e.repeat||/INPUT|TEXTAREA|SELECT/.test(e.target.tagName))return;
  const key=e.key.toLowerCase();
  if(key===' '&&e.target.closest?.('button,a[href],summary,[role="button"]'))return;
  const action=({' ':doTurn10,n:()=>openNews15(),i:()=>openInfo15(),b:()=>openDock(0),v:()=>openBorder14(),e:()=>openRoutes13(),c:openColonies,p:openPlanets,f:openFleets,r:openResearch,l:openLeaders,d:openRaces,j:()=>openJournal25(),m:openCommand21,home:()=>focusStar(0),escape:cancelMapCourse21,'?':help10})[key];
  if(action){e.preventDefault();action()}
 });
 if(!resumed25)launchPreview25=JSON.stringify(G);
 initMap10();refreshMap();if(G.battle)draw12();else if(!resumed25)title25();
}
function openRecords10(){
 const entries=[
  ['supply','Food across the system','Vennor I · Logistics exercise','Food is available at Neris, but passengers have taken the freighters. Compare a local staffing change with building more freight capacity.'],
  ['operations','Break the blockade','Hangfire II · Fleet and landing exercise','An armed fleet is already in orbit. Review relations, secure orbit, build and dispatch a transport, and land troops.'],
  ['foundry','The two reinforcements','Seed 203 · Reinforced expedition','The colony ship waits outside the approach. Two commissioned ships have arrived. Break the quarantine and take what the foundry has saved.'],
  ['keel','The first keel','Seed 203 · Early expedition','The scouts have been retired to free command capacity. Bring industry and science into balance, then build an expedition.']
 ];
 show('Saved campaigns','<p class="sub">Each position begins with a record of ordinary orders. Loading replaces the autosave.</p>'+entries.map(([key,title,place,desc])=>
 '<div class="savedScene10">'+racePortrait(key==='foundry'?'Nacre':'Driftborn',56)+'<div><small>'+esc(place)+'</small><h3>'+esc(title)+'</h3><p>'+esc(desc)+'</p></div>'+btn('Load '+title,"loadRecord10('"+key+"')",'gold')+'</div>').join('')+btn('Back','openMenu()'),'Campaign selections')
}
function loadRecord10(key){
 if(!['supply','operations','foundry','keel'].includes(key))return;
 if(launchPreview25===null&&!confirm('Replace the current autosave with this campaign?'))return;
 if(key==='supply'){
  restore10(foodShortageOpening21());openLogistics21(G.colonies[1].id);return
 }
 if(key==='operations'){
  restore10(operationOpening21());focusStar(13);openRealms16(27);return
 }
 restore10(expedition20(key==='foundry'?2:0));
 if(key==='foundry'){focusStar(5);openGuardian11()}
 else openWatch19();
}
function skipQuiet10(){
 if(G.over||G.council.pending||raidReady15(G)||G.ships.some(f=>f.type==='base')){doTurn10();return}
 if(!G.study&&researchOptions(G).length){openResearch();return}
 if(economy(G).short){openFreight();return}
 const t0=G.turn;
 while(G.turn-t0<12){
  const b=economy(G);
  if(b.short||b.income<0&&G.bc+b.income<0||G.rivals.some(r=>r.request&&r.request.expires<=G.turn+1||r.invite&&r.invite.expires<=G.turn+1)){if(G.turn===t0){toast('Check food, treasury and pending requests before waiting.');return}break}
  const trial=JSON.parse(JSON.stringify(G));if(!nextTurn(trial))break;
  if(trial.balance19?.warning||trial.log[0]?.turn===trial.turn||trial.ships.some(f=>f.type==='base')||trial.council.pending||trial.over||economy(trial).short){
   doTurn10();return
  }
  G=trial;
 }
 target10=null;refreshMap();toast('Turn '+sd10()+' · '+(G.turn-t0)+' quiet turns elapsed.')
}
function tax10(rate){
 if(!Number.isInteger(rate)||rate<0||rate>50||rate%10||G.over)return;
 G.tax=rate;refreshMap();treasury10()
}
function openAutomation21(){
 const s=G,governors=s.colonies.filter(c=>c.governor16).length;
 const surveyors=s.ships.filter(f=>f.plan?.queue.length).length;
 const rally=s.relocate15?.length||0;
 const programme=s.program16?.at(-1);
 show('Standing orders','<div class="commandGrid21"><section><h3>Colony governors</h3><p>Choose a construction priority and optionally delegate staffing. Review projected food, production and research before assigning a policy.</p>'+
 btn('Review colony policies','openGovernor16()','gold',!s.realm16||!s.colonies.length)+'<small>'+governors+' colonies delegated</small></section>'+
 '<section><h3>Scout routes</h3><p>Queue survey stops and let the selected scout travel between them. Check fuel and hostile borders before resuming a route.</p>'+
 btn('Plan surveys','openRoutes13()','active')+(surveyors?'<small>'+surveyors+' '+(surveyors===1?'ship has':'ships have')+' a planned route</small>':'')+'</section>'+
 '<section><h3>Research programme</h3><p>'+(programme?esc(sciName(s,programme))+' · '+s.program16.length+' fields left.':'New projects begin at the first unfinished field in a discipline. Inspect a locked application to see its prerequisites.')+'</p>'+
 btn(programme?'Review programme':'Open technology tree',programme?"openTechnology16('"+programme+"')":'openTechnology16()')+'</section>'+
 '<section><h3>New ship rally points</h3><p>Newly commissioned ships leave a chosen yard for the destination you specify. You can cancel the standing order and keep current voyages.</p>'+
 btn('Review rally points','openRelocate15()','active')+'<small>'+rally+' standing routes</small></section></div>'+
 '<div class="barrow">'+btn('Logistics','openLogistics21()')+btn('Command menu','openCommand21()')+'</div>','',true)
}
function openEmpire21(){
 const count=G.colonies.length,cmd=fleetCommand(G);
 show('Empire','<div class="commandGrid21"><section><h3>Administration</h3>'+
 mapActionRow21('Treasury',G.bc+' credits in reserve','treasury10()')+
 mapActionRow21('Colonies',count+' worlds under your government','openColonies()')+
 mapActionRow21('Leaders','Governor and officer assignments','openLeaders()')+'</section><section><h3>Readiness</h3>'+
 mapActionRow21('Fleet readiness',cmd.used+' of '+cmd.total+' command points used','openWatch19()')+
 mapActionRow21('Standing orders','Governor policies and fleet automation','openAutomation21()')+
 mapActionRow21('Ancient technology','Discovered shipbuilding plans','openRelic18()')+'</section><section><h3>Campaign</h3>'+
 mapActionRow21('Victory conditions','Council, territory and the Drift Relay','openCampaignOutcomes21()')+
 mapActionRow21('Diplomacy','Treaties, relations and current requests','openRaces()')+
 mapActionRow21('Full strategic review','Delegations, listening stations and charter terms','openStrategy18()')+'</section></div>','Turn '+G.turn,true)
}
function openCampaignOutcomes21(){
 const s=G,q=politicalForecast18(s),t=typeof territorialStatus21==='function'?territorialStatus21(s):null;
 const r=typeof rivalRelayPublic24==='function'?rivalRelayPublic24(s):s.frontier21?.rival;
 const w=r&&s.worlds[r.wid],c=s.colonies.find(c=>c.built.includes('portal'));
 const rival=r?'<p class="arrivalCard21">'+esc(s.rivals[r.id].name+' is preparing an expedition from '+w.name+'. '+(r.due?'Departure in '+Math.max(0,r.due-s.turn)+' turns.':r.work+' / '+PROJECTS.portal.cost+' production invested.'))+'</p>'+
 '<p>Securing a blockade at their launch system or cutting off supporting science stations interrupts the project.</p>'+btn('View rival launch system','openSystem('+w.sys+','+w.id+')','gold'):'';
 show('Victory conditions','<div class="help21"><section><h3>Galactic Council</h3><p>'+q.own+' votes in your delegation · '+q.needed+' needed at current population.</p>'+
 '<p>The two largest delegations stand once the Council convenes. A coalition needs two thirds of all votes.</p>'+btn('Council chamber','openCouncil()')+'</section>'+
 '<section><h3>Territorial control</h3><p>Eliminate the remaining governments to secure control.</p>'+
 (t?'<p>To end through territorial recognition, maintain 60% of population, 60% of settled systems and three securely occupied systems for six turns.</p><dl class="planetFacts21"><div><dt>Population</dt><dd>'+ecPop(t.ownPopulation)+' / '+ecPop(t.populationGoal)+'</dd></div><div><dt>Systems</dt><dd>'+t.controlled+' / '+t.systemsGoal+'</dd></div><div><dt>Occupations</dt><dd>'+t.established+' / 3</dd></div></dl>'+
 (t.began!==null?'<p class="arrivalCard21">Recognition in '+t.remaining+' turns if conditions hold.</p>':''):'')+
 btn('Planetary operations','openRealms16()')+'</section>'+
 '<section><h3>Containment expedition</h3>'+(s.cycle15?.antarans?
 '<p>Commission a Containment Link, protect two supporting science systems, and send a separate fleet to isolate the Drift Relay.</p>'+rival+
 (c?btn('Review our expedition','openPortal('+c.id+')','active'):btn('View link prerequisites','openTechnology16(\'portal\')')):'<p>Scatter contact is disabled in this campaign.</p>')+
 '</section></div><div class="barrow">'+btn('Back to Empire','openEmpire21()')+'</div>','',true)
}
