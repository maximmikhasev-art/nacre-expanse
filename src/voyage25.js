// Narrative and navigation are pure views. Returning to the bridge never
// advances time, chooses a technology or dispatches a ship.
const voices25={
 Driftborn:'We built the first airlock wide enough for a piano. Nobody wanted to be the one to tell the children what to leave behind.',
 Ivolan:'The survey guild keeps two maps. One records where we have been. The other records every place our pilots promised to return to.',
 Talve:'At home you can feel the whole weight of a hand on your shoulder. In orbit we have learned to squeeze twice.',
 Osseth:'You may read the first page of any archive in Serae. The price of the second is a page of your own.',
 Valei:'On the day the network reached the last village, we heard the rain coming from the other side of the mountains.',
 Marnic:'The first spaceport was a market with a roof. The first ship carried the roof away.',
 Senovar:'It took three generations to finish the canal. We chose its last stone before we laid the first.',
 Orris:'My grandmother used this hand to weld the spine of our first ship. The fingers are new. The palm is still hers.',
 Cairren:'A convoy out of Cors Ward travels at the speed of the oldest ship. That is written into every contract.',
 Aeclan:'The laboratory has a second door. It opens onto a garden where anyone can ask what we are doing.',
 Orvete:'We took a piece of the night sky underground. It has lit the ceiling of our meeting hall for nine hundred years.',
 Virell:'The farm ships of other peoples carry seeds. We carry a sample of the mountain where we grew.',
 Lutrine:'We learned to cross the dark by listening for the return of a sound. Between stars the wait is much longer.'
};
function title25(){
 show('The Nacre Expanse','<section class="cover25"><div class="coverText25"><div class="lead25"><i></i> An interstellar expedition</div>'+
 '<h1><span>The</span>Nacre<br>Expanse</h1><p>On an old photographic plate, a star shines where the sky is now dark. Somewhere beyond our charts, a station is still transmitting.</p>'+
 '<nav aria-label="Start playing">'+btn('New game','newScreen10()','gold')+btn('Quick start','startStory25()','glass25',false,'Explore as the Driftborn on a medium chart')+
 btn('Load campaign',"openMenu('save')",'glass25')+btn('Cloud saves','openCloud28()','glass25')+'</nav></div><small class="caption25">Neris Prime &nbsp; / &nbsp; Orbital observatory</small></section>','',true)
}
function startStory25(){
 launchPreview25=null;save10();
 const intro=journalPrologue25(),home=G.worlds[0].name,scout=G.ships.find(f=>f.type==='scout'&&f.to===null);
 const prompt=scout?scout.name+' is ready. Choose Plot a survey, then select a star to see how long the crossing would take.':'Before the first crossing, your people need a way to travel, enough fuel and a ship. Your laboratories are waiting.';
 const record=journalLaunch25(G);
 show('Departure','<article class="prologue25"><div class="departure25">'+colonyScene25(G.worlds[0].climate)+'</div><div class="prose25"><div class="mission25">'+racePortrait(G.race,124)+'<span><small>'+esc(empireName13(G))+' &nbsp; / &nbsp; '+sd10()+'</small><strong>'+esc(home)+'</strong></span></div>'+
 '<div><h3>'+esc(intro.title)+'</h3><p>'+esc(intro.text)+'</p><p>'+esc(record.note)+'</p>'+
 '<p class="task25">'+esc(prompt)+'</p><div class="barrow">'+btn('Open star map','dismiss()','gold')+
 (scout?btn('Plot a survey','targetShip('+scout.id+')'):btn('Visit laboratories','openResearch()'))+btn('Read journal','openJournal25()')+'</div></div></div></article>','First light',true)
}
function selectPeople25(name){
 if(!Object.hasOwn(peoples12,name))return;
 setup10.race=name;setup10.custom=null;
 const custom=el10('custom25');
 custom.setAttribute('aria-pressed','false');custom.querySelector('b').textContent='Custom';
 el10('portraitLead25').innerHTML=peopleLead25();
 for(const b of document.querySelectorAll('[data-people]'))b.setAttribute('aria-pressed',String(b.dataset.people===name))
}
function peopleLead25(){
 const o=setup10,[home,trait,desc]=peoples12[o.race],custom=o.custom;
 return racePortrait(o.race,250)+'<section><small>'+esc(home)+' &nbsp; / &nbsp; '+esc(custom?'Custom faction':trait)+'</small><h3>'+esc(custom?.name||o.race)+'</h3><p>'+esc(custom?customTags13(o):desc)+'</p>'+
 '<blockquote>“'+esc(voices25[o.race])+'”</blockquote></section>'
}
function newScreen10(advanced=false){
 if(advanced)return chartSetup25(true);
 const o=setup10;
 const tiles=Object.keys(peoples12).map(name=>'<button type="button" data-people="'+name+'" aria-pressed="'+(!o.custom&&name===o.race)+'" onclick="selectPeople25(this.dataset.people)">'+racePortrait(name,108)+'<b>'+name+'</b></button>').join('');
 const custom='<button type="button" id="custom25" onclick="openCustom13()" aria-pressed="'+!!o.custom+'"'+(['Tutor','Easy'].includes(o.difficulty)?' disabled title="Choose Average difficulty or higher to create a custom faction"':'')+'><span aria-hidden="true">＋</span><b>'+(o.custom?'Edit custom':'Custom')+'</b></button>';
 show('Choose your people','<div class="peoples25"><div class="gallery25">'+tiles+custom+'</div><div id="portraitLead25" aria-live="polite">'+peopleLead25()+'</div></div>'+
 '<div class="setupBar25">'+btn('Game and saves','openMenu()')+'<span>1 &nbsp; / &nbsp; 2</span>'+btn('Choose galaxy →','chartSetup25()','gold')+'</div>','New game',true)
}
function chooseChart25(key,value,el){
 const o=setup10;
 if(key==='difficulty'&&o.custom&&['Tutor','Easy'].includes(value))return;
 o[key]=value;
 for(const b of el.parentElement.querySelectorAll('button'))b.setAttribute('aria-pressed',String(b===el));
 el10('chartNotes25').innerHTML=chartNotes25()
}
function chartNotes25(){
 const o=setup10;
 return '<b>'+dimensions11[o.size]+' stars · '+o.opponents+' rival'+(o.opponents===1?'':'s')+'</b><span>'+({
  'Pre-Warp':'Begin on one world with only the founding designs. Discover how to cross the gap between stars.',
  'Average':'Five fields already discovered. Two scouts and a colony ship are ready to depart.',
  'Advanced':'Two settled worlds and 21 fields already discovered. Your neighbours have a head start too.'
 })[o.start]+'</span>'
}
function chartSetup25(advanced=false){
 const o=setup10;
 const row=(key,title,options,labels=options)=>'<div class="setting25" id="setup-'+key+'"><b>'+title+'</b><div role="group" aria-label="'+title+'">'+options.map((v,i)=>
  '<button type="button" data-choice="'+esc(v)+'" onclick="'+esc('chooseChart25('+JSON.stringify(key)+','+JSON.stringify(v)+',this)')+'" aria-pressed="'+(o[key]===v)+'"'+(key==='difficulty'&&o.custom&&['Tutor','Easy'].includes(v)?' disabled title="Custom factions require Average difficulty or higher"':'')+'>'+labels[i]+'</button>').join('')+'</div></div>';
 const advancedRows=setupRules15(o,(title,buttons,tip)=>'<div class="setupRule21"><b>'+title+'</b><div class="barrow">'+buttons+'</div><small>'+tip+'</small></div>');
 show('Chart a galaxy','<div class="chartSetup25"><div class="galaxyPreview25">'+racePortrait(o.race,76)+'<div><small>Home system &nbsp; / &nbsp; '+esc(peoples12[o.race][0])+'</small><h3>'+esc(o.custom?.name||o.race)+'</h3>'+btn('Change people','newScreen10()','link25')+'</div><div id="chartNotes25" aria-live="polite">'+chartNotes25()+'</div></div>'+
 row('difficulty','Difficulty',levels11)+row('size','Galaxy size',Object.keys(dimensions11))+row('opponents','Rival empires',[1,2,3,4,5,6,7])+row('start','Starting technology',['Pre-Warp','Average','Advanced'])+
 '<details class="compact21"'+(advanced?' open':'')+'><summary>More options</summary>'+row('age','Galaxy age',['Young','Average','Old'])+row('tactical','Ships and battles',[true,false],['Player controlled','Automatic'])+
 '<div class="seedChoice25"><label>Galaxy seed <input id="seed10" type="number" min="1" max="99999999" value="'+o.seed+'" oninput="setup10.seed=Math.max(1,Math.min(99999999,Math.floor(+this.value||1996)))"></label>'+
 btn('Randomise','setup10.seed=1+Math.floor(Math.random()*9999998);el10("seed10").value=setup10.seed')+'</div>'+advancedRows+'</details></div>'+
 '<div class="setupBar25">'+btn('← People','newScreen10()')+'<span>2 &nbsp; / &nbsp; 2</span>'+btn('Begin campaign','begin10()','gold')+'</div>','New game',true)
}
function starCard25(info,b){
 const limit=2*info.cost;
 return '<button class="researchBrief21" onclick="openResearch()" title="Discovery becomes certain at '+limit+' RP">'+techArt25(info.key,'railTech25')+'<span><b>'+esc(info.name)+'</b><small>'+esc(sciTime(info.cost,b.rp))+' · +'+b.rp+' RP</small>'+
 '<progress aria-label="Progress toward guaranteed discovery" value="'+Math.min(limit,G.rp)+'" max="'+limit+'"></progress></span></button>'
}
function changeStories25(){
 storyScenes25=!storyScenes25;
 try{localStorage.setItem(slotKey10+'story25',storyScenes25?'on':'off')}catch{}
 openMenu('preferences')
}
function storyEvent25(events){
 // One scene per turn, after urgent orders. A string of ordinary survey reports
 // never interrupts play. All entries can be revisited from the star chart.
 const hail=G.rivals.find(r=>r.firstContact===G.turn&&r.met&&!r.eliminated16);
 if(hail){
  show('First contact','<div class="hail25">'+polFirstScene25(hail)+'<div class="barrow">'+btn('Read journal','openJournal25()')+btn('Return to map','dismiss()')+'</div></div>','Incoming transmission',true);return true
 }
 if(events.some(e=>e.kind==='observatory')&&['plate','witness'].includes(G.archive17?.stage)){
  const rows=journalEntries25(),i=rows.findIndex(e=>e.kind==='observatory'&&e.turn===G.turn);
  if(i>=0){openJournal25(i);return true}
 }
 if(events.some(e=>e.kind==='legend'&&e.sys===5||e.kind==='science'&&e.title.endsWith(' discovered'))){
  const rows=journalEntries25(),i=rows.findIndex(e=>e.turn===G.turn&&(e.kind==='legend'&&e.sys===5||e.kind==='science'));
  if(i>=0){openJournal25(i);return true}
 }
 return false
}
function bridgeIcon25(key){
 const signs={
  colonies:'<circle cx="12" cy="12" r="8.5"/><path d="M4 10h16M5 16h14M12 3C6 8 6 16 12 21M12 3c6 5 6 13 0 18"/>',
  fleets:'<path d="m12 2 9 18-9-4-9 4zM12 16V8"/>',
  science:'<ellipse rx="10" ry="4" cx="12" cy="12" transform="rotate(-40 12 12)"/><ellipse rx="10" ry="4" cx="12" cy="12" transform="rotate(40 12 12)"/><circle cx="12" cy="12" r="1" fill="currentColor"/>',
  races:'<path d="M4 19V8l8-5 8 5v11M2 21h20M8 18v-7m4 7v-7m4 7v-7M3 9h18"/>',
  journal:'<path d="M5 5a2 2 0 0 1 2-2h12v18H7a2 2 0 0 1-2-2zM5 19a2 2 0 0 1 2-2h12M9 7h6M9 10h4"/>'
 };
 return '<svg aria-hidden="true" width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.45" stroke-linecap="round" stroke-linejoin="round">'+signs[key]+'</svg>'
}
