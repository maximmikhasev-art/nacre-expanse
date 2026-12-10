// One tree for the map, shipyard and encyclopaedia. Viewing a node is a
// local UI action. Only sciCommit on a currently available field can start it.
function enterScience25(key,fromDock=false){
 const active=sciField(key)?key:G.study||researchPick21(G,economy(G),researchOptions(G));
 tree16={game:G,goal:active,pick:fromDock?(dkShip()?'s'+dkShip().id:'p'+dkView.slot):'p0',
  origin:fromDock?dkView:null,colony:G.colonies[0]?.id,detail:!!sciField(key),offset:null};
 showTechnology16(active)
}
function plate25(key,cls){
 const f=sciField(key),item=f.hyper?SCI_BY_AREA[f.area].at(-1).id:key;
 return typeof techArt25==='function'?techArt25(key,cls):'<span aria-hidden="true" class="'+cls+'">'+sciDrawing(item)+'</span>'
}
function openKey25(f){
 return [G.study,...sciFeasible(G,f)].find(k=>f.keys.includes(k)&&!G.tech.includes(k))||f.id
}
function header25(rate){
 const info=studyInfo(G),old=G.program16;
 const amount=info?Math.min(2*info.cost,G.rp):0;
 const status=info?'<button type="button" class="now25" onclick="viewNode25(\''+G.study+'\')"><span class="pilot25"></span><strong>'+esc(info.name)+'</strong><span class="time25">'+esc(sciTime(info.cost,rate))+'</span></button>'+
 '<meter aria-label="Progress towards guaranteed discovery" min="0" max="'+(2*info.cost)+'" value="'+amount+'"></meter>':
 '<div class="now25"><span class="pilot25 idle25"></span><strong>No research assigned</strong><span class="time25">'+(rate?'Choose a project before the turn ends to keep this turn’s research.':'Assign scientists at a colony to begin.')+'</span></div>';
 const consoleLinks=(tree16.origin?btn('Return to draft','backToDock16()'):'')+
 btn('Find technology',"openScienceIndex11('"+tree16.goal+"')","index25")+
 (G.horizon18?btn('Applications','openCodex18()')+btn('Recovered tech','openRelic18()'):'');
 return '<div class="toolbar25"><div class="output25"><b>+'+rate+' RP</b><small>per turn</small></div><div class="progress25">'+status+'</div>'+
  '<div class="saved25"><b>'+G.rp+' RP</b><small>stored</small></div><div class="scienceLinks25">'+consoleLinks+'</div></div>'+
  (old?'<div class="orders25">Imported programme · '+esc(sciName(G,old.at(-1)))+' · '+old.length+' left'+btn('Review programme',"viewNode25('"+old.at(-1)+"')")+btn('End programme','endProgram16()','',!!G.over||!!G.council?.pending||!!G.battle)+'</div>':'')
}
function disciplines25(area){
 return '<nav class="disciplines25" aria-label="Research disciplines">'+SCI_AREAS.map(([name],i)=>{
  const group=SCI_BY_AREA[i],next=sciNext(G,i),learned=group.filter(q=>sciDone(G,q)).length,here=sciField(G.study)?.area===i;
  return '<button type="button" class="discipline25" data-area="'+i+'" onclick="viewArea25('+i+')" aria-pressed="'+(i===area)+'" title="'+esc(name+' · '+next.name)+'">'+sciMedal(i)+'<span><strong>'+name+'</strong><small>'+(here?'In progress':learned+' / '+group.length+' fields')+'</small></span>'+(here?'<i class="pilot25" aria-hidden="true"></i>':'')+'</button>'
 }).join('')+'</nav>'
}
function marker25(state){
 const glyph=state==='Locked'?'<rect x="3" y="7" width="10" height="7" rx="1.5"/><path d="M5 7V5a3 3 0 0 1 6 0v2"/>':
 state==='Known'?'<path d="m2 8 4 4 8-9"/>':state==='By exchange'?'<path d="M1 5h13l-3-3M15 11H2l3 3"/>':
 state==='In progress'?'<circle cx="8" cy="8" r="6"/><path d="M8 4v4l3 2"/>':'<path d="m8 2 6 6-6 6-6-6z" fill="currentColor" fill-opacity=".25"/>';
 return '<svg viewBox="0 0 16 16" width="13" height="13" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+glyph+'</svg>'
}
function branch25(f,key){
 const done=sciDone(G,f),current=sciNext(G,f.area)===f;
 const all=f.general||creative13(G),n=f.keys.length;
 const mode=f.hyper?'Level '+(G.hyper[f.area]+1):done?'Complete':n===1?'':all?'Learn all':uncreative13(G)?'Assigned':'Choose one';
 const heading='<div class="tierCaption25"><b>'+esc(f.name)+'</b><span>'+(f.basic?'Founding knowledge':f.cost+' RP')+(mode?' · '+mode:'')+'</span></div>';
 const nodes=f.keys.map(k=>{
  const s=sciApplicationStatus(G,f,k);
  return '<button type="button" class="application25" data-key="'+k+'" data-status="'+s+'" onclick="viewNode25(\''+k+'\')" aria-pressed="'+(key===k)+'">'+
   plate25(k,'tileArt25')+'<span class="nodeWords25"><b>'+esc(f.hyper?'Level '+(G.hyper[f.area]+1):sciName(G,k))+'</b>'+
   '<small>'+marker25(s)+s+'</small></span></button>'
 }).join('');
 // Equal tracks and a centred junction keep each branch attached to its
 // node even if a font, the viewport or a localised label changes size.
 return '<section class="tier25 '+(done?'past25':current?'open25':'future25')+'" data-tier="'+f.tier+'" style="--count25:'+n+';--stem25:'+(50/n)+'%">'+heading+'<div class="fork25">'+nodes+'</div></section>'
}
function treeBody25(f,key){
 const list=[...(f.area===0?[SCI_BASIC]:[]),...SCI_BY_AREA[f.area],SCI_HYPER[f.area]];
 return '<div class="path25"><div class="pathHead25"><h3>'+esc(f.category)+'</h3>'+btn('Current field','viewArea25('+f.area+')','jump25')+'</div>'+
 '<div class="branches25" id="branches25" tabindex="0" role="region" aria-label="'+esc(f.category)+' technology tree">'+list.map(q=>branch25(q,key)).join('')+'</div></div>'
}
function selectJob25(f,k,state,rate){
 const together=f.general||creative13(G),choices=sciFeasible(G,f).filter(x=>!G.tech.includes(x));
 const working=sciField(G.study)===f;
 const note=G.program16?'Switching cancels the imported programme. Stored RP carries over.':G.study?'Switching keeps your stored RP.':'';
 const noStaff=!rate&&G.colonies.length?btn('Assign scientists','openColony('+G.colonies[0].id+')'):'';
 const block=!!G.over||!!G.council?.pending||!!G.battle;
 if(state==='Known')return '<p class="acquired25">Already known to your empire.</p>';
 if(state==='By exchange'||state==='Locked'){
  const other=state==='By exchange';
  const missing=SCI_BY_AREA[f.area].filter(x=>x.tier<f.tier&&!sciDone(G,x));
  const next=sciNext(G,f.area);
  const partners=sciPartners(G,k).filter(r=>!r.eliminated16);
  const trade=partners.length?btn('Ask '+partners[0].race+' about exchange',"reviewExchange21("+partners[0].id+",'"+k+"')",'',block):'';
  if(other)return '<div class="gate25"><b>Outside your research path</b><p>'+(sciDone(G,f)?'Your scientists completed another application here.':'Your scientists cannot pursue this application.')+' Seek it through exchange or espionage.</p>'+trade+'</div>';
  const message=missing.length===1?'Complete '+missing[0].name+' first.':missing.length+' earlier fields remain in '+f.category+'.';
  return '<div class="gate25"><b>'+esc(message)+'</b>'+
   btn('View '+next.name,"viewNode25('"+openKey25(next)+"')",'firstOpen25')+
   (missing.length>1?'<ol class="requires25">'+missing.slice(1).map(x=>'<li>'+btn(x.name,"viewNode25('"+openKey25(x)+"')")+'</li>').join('')+'</ol>':'')+trade+'</div>'
 }
 const help=f.hyper||f.keys.length===1?'':together?'You gain all '+f.keys.length+' applications in this field together.':uncreative13(G)?'Your scientists have chosen this application. The others require an exchange or espionage.':'You can research one application here. The others will require an exchange or espionage.';
 const time='<div class="eta25"><b>'+f.cost+' RP</b><span>'+esc(sciTime(f.cost,rate))+'</span></div>';
 if(state==='In progress')return time+'<p class="acquired25">Your scientists are working on this project. Discovery is certain at '+(2*f.cost)+' RP.</p>'+noStaff+(help?'<p class="help25">'+help+'</p>':'');
 const project=together?choices[0]:k;
 if(!researchOptions(G).includes(project)||working&&together)return '';
 const name=f.hyper?f.name+' '+(G.hyper[f.area]+1):together&&choices.length>1?f.name:sciName(G,project);
 const action='<button type="button" class="gold" id="researchCommit25" onclick="'+esc("sciCommit('"+project+"')")+'"'+(block?' disabled':'')+'>'+(G.study?'Switch to '+esc(name):name.startsWith('Research ')?'Start project':'Research '+esc(name))+'</button>';
 return time+action+noStaff+((help||note)?'<p class="help25">'+esc([help,note].filter(Boolean).join(' '))+'</p>':'')
}
function projection25(k){
 const f=sciField(k),steps=technologyPath16(G,k);
 const t=technologyProjection16(G,k,f.hyper?[k]:steps);
 return (G.horizon18&&!f.hyper?codexDifference18(G,k):'')+technologyEffect16(t,k)+treeCompact16(t)
}
function benchSwitch25(rows,value,ship){
 const i=Math.max(0,rows.findIndex(x=>x.id===value)),n=rows.length,who=ship?'ship or plan':'colony';
 const step=(delta,direction,symbol)=>{
  const next=rows[(i+delta+n)%n],action=(ship?'techBench16':'treeYard16')+"('"+next.id+"')";
  return '<button type="button" data-step="'+direction+'" aria-label="'+direction+' '+who+'" onclick="'+esc(action)+'">'+symbol+'</button>'
 };
 return '<div class="chooseBench25">'+(n>1?step(-1,'Previous','‹'):'')+'<span><strong>'+esc(rows[i].label)+'</strong>'+(n>1?'<small>'+(i+1)+' / '+n+'</small>':'')+'</span>'+(n>1?step(1,'Next','›'):'')+'</div>'
}
function updateBench25(){
 const node=el10('projection25');
 if(!node||tree16?.game!==G)return;
 const previous=document.activeElement?.dataset?.step;
 node.innerHTML=projection25(tree16.goal);
 if(previous)for(const x of node.querySelectorAll('[data-step]'))if(x.dataset.step===previous)x.focus({preventScroll:true})
}
function detail25(f,k,rate){
 const state=sciApplicationStatus(G,f,k),status=marker25(state)+state,hyper=f.hyper;
 const detail=hyper?'Completing another level can reduce the cost and size of compatible fittings on future designs. Existing ships keep their installed fittings.':researchNote25(G,k);
 const headline=hyper?f.name+' '+(1+G.hyper[f.area]):sciName(G,k);
 const facts=hyper?'Repeatable research':sciEquipmentNote(G,k);
 const journal=fieldNote25[k]||fieldNote25[f.id]||'';
 const allowBench=state!=='Locked'&&state!=='By exchange';
 const preview=allowBench?projection25(k):'';
 const extra=G.horizon18&&!hyper?btn(k==='mutation'?'Review adaptations':k==='planet'?'Review orbital sites':'View application',"openCodex18('"+k+"')"):'';
 return '<aside class="blueprint25" id="blueprint25" aria-label="Technology details" tabindex="-1">'+
  '<div class="back25">'+btn('‹ Back to tree','returnTree25()')+'<span>'+esc(f.category)+'</span></div>'+
  '<div class="hero25">'+plate25(k,'detailArt25')+'<span class="state25" data-status="'+state+'">'+status+'</span>'+
  '<div class="name25"><small>'+esc(f.name)+'</small><h3>'+esc(headline)+'</h3></div></div>'+
  '<div class="copy25"><div class="fact25">'+esc(facts)+'</div><p>'+esc(detail)+'</p>'+
   selectJob25(f,k,state,rate)+
   (journal?'<blockquote>'+esc(journal)+'</blockquote>':'')+
   (preview?'<details class="comparison25"><summary>Compare effects</summary><div id="projection25">'+preview+'</div></details>':'')+
   '<div class="barrow">'+extra+btn('Fleet refits','openRefitRoster16()')+(tree16.origin?btn('Return to draft','backToDock16()'):'')+'</div></div></aside>'
}
function showTechnology16(key,keep=false){
 const v=tree16,f=sciField(key);if(!f||!v||v.game!==G)return;
 const old=el10('branches25'),offset=keep?old?.scrollTop:null;
 v.goal=key;
 const rate=economy(G).rp;
 show('Research','<section class="tree16 tree25'+(v.detail?' inspect25':'')+'">'+header25(rate)+
 '<div class="work25">'+disciplines25(f.area)+treeBody25(f,key)+detail25(f,key,rate)+'</div></section>','Technology tree',true);
 positionBranch25(offset)
}
function positionBranch25(offset=null){
 const box=el10('branches25'),active=box?.querySelector?.('[aria-pressed="true"]');
 if(!box||!active||!box.clientHeight)return;
 const row=active.closest('.tier25');
 if(offset!=null)box.scrollTop=offset;
 // A short tail of the previous tier makes earlier work discoverable.
 const top=row.getBoundingClientRect().top-box.getBoundingClientRect().top;
 const bottom=top+row.offsetHeight;
 if(offset==null||top<0||bottom>box.clientHeight+1)box.scrollTop+=top-(box.clientHeight>330?15:2)
}
function viewNode25(k){
 const v=tree16,f=sciField(k);if(!f||!v||v.game!==G)return;
 const same=sciField(v.goal).area===f.area;
 const box=el10('branches25');
 v.offset=same&&box?.clientHeight?box.scrollTop:null;
 v.detail=true;showTechnology16(k,same);
 const selected=el10('branches25')?.querySelector?.('[aria-pressed="true"]');
 if(selected?.offsetHeight)selected.focus({preventScroll:true});
 else el10('blueprint25')?.focus?.({preventScroll:true})
}
function viewArea25(area){
 if(tree16?.game!==G||!SCI_BY_AREA[area])return;
 tree16.detail=false;
 showTechnology16(openKey25(sciNext(G,area)));
 el10('inside').querySelector('.discipline25[aria-pressed="true"]')?.focus({preventScroll:true})
}
function returnTree25(){
 if(tree16?.game!==G)return;
 tree16.detail=false;
 el10('inside').querySelector('.tree25')?.classList.remove('inspect25');
 positionBranch25(tree16.offset);
 el10('branches25')?.querySelector?.('[aria-pressed="true"]')?.focus({preventScroll:true})
}

// Short field notes, kept separate from the measured game effects.
const fieldNote25={
 engineering:'The first permanent structures went up around the landing gear. By winter, the ship was a street address.',
 reinforced:'Walk the long spine of a ship under thrust and you can hear every joint take the load.',
 factory:'The lights in the assembly hall go out after the last shift. The line keeps moving.',
 pods:'A pod has to fit through the same service ring on a dozen yards built decades apart.',
 port:'From the night side of a busy port, arrivals look like a slow shower of sparks.',
 mine:'The first machines down the shaft carry their own foundry in pieces.',
 damageControl:'A pressure door has one chance to close. The hinge has to work after years in vacuum.',
 titan:'At this scale the first construction crew may retire before the hull leaves its cradle.',
 recycler:'On a long crossing, the contents of a waste locker are tomorrow’s spare parts.',
 planet:'A whole generation might grow up watching a thin crescent of rock turn into a world.',
 robotic:'A new factory begins as a few crates of tools that can make the rest.',
 foundry:'At the bottom of the bore, rock moves like slow water.',
 ecology:'A city that grows under glass has to find room for the air as well as its citizens.',
 doom:'On a hull this large, a crew member can spend a whole career in one district.',
 drive:'At the edge of the yard the umbilicals fall away. For the first time, the ship carries its own sun.',
 colony:'The heaviest crates on a colony ship hold pieces of home. Soil, spare pumps, seed and stone.',
 fission:'The first regular freighter brings a colony its first letters in familiar handwriting.',
 speed:'Beyond the last tracking buoy, the drive’s blue wake is the only sign of the ship.',
 speed2:'A faint blue plume can keep pushing long after the launch crew have gone home.',
 speed3:'Every watch begins by checking the empty space between the fuel and its container.',
 replicator:'The first test meal was a pear. Its skin took longer to get right than the flesh.',
 mega:'A ship can carry a small star and still lose half its power getting it across the hull.',
 speed4:'Two clocks leave the yard together. After the first crossing the crews compare what they remember.',
 speed5:'Under the new drive the stars hang still. Only the changing parallax gives the voyage away.',
 fuel:'The earliest charts end where the reserve tanks run dry.',
 range:'Cold fuel eats at the seams of an ordinary tank. A better alloy moves the edge of the chart.',
 processor:'A year after the stacks go quiet, snow gathers white on the roof of the mill.',
 range2:'In the sample vault, a sliver of porous metal holds a startling volume of gas.',
 nano:'The work is too small to see. A new sheen creeps across the test plate overnight.',
 range3:'The folds in a sample the size of a coin would cover the floor of the laboratory.',
 range4:'The navigator erases the last pencil circle on the old chart.',
 academy:'On the first day cadets learn to find home without a beacon.',
 xeno:'The translators have found four words for a guest. Only one of them can leave freely.',
 exchange:'A price quoted on one world can be years out of date when a ship arrives.',
 astro:'The lecture begins at dawn on one world and well after midnight on another.',
 government:'In a state spread across the stars, the hardest question is how long a promise should stand.',
 currency:'A common ledger gives distant ports a way to settle debts without waiting for a courier.',
 computer1:'A colony’s first computer has to remember everything from orbit tables to birth records.',
 lab:'A laboratory on the colony saves a round trip across the stars for every specimen the survey crew brings back.',
 neural:'The hardest signal to recognise is an idea no one thought to ask about.',
 university:'The warm water leaving the computing halls heats homes across three districts.',
 cybersec:'The first question on the machine’s transcript is a request for privacy.',
 autolab:'While the day team sleeps, a hundred small chambers test the ideas it left behind.',
 androidF:'The first shift arrives with the sunrise. The second can work in a vacuum.',
 cybernet:'An observation made at a frontier outpost can change the work of a thousand distant labs.',
 pleasure:'In a machine the size of a grain of sand, an entire city wakes at dawn.',
 farm:'The smell of wet leaves is often the first thing a visitor notices after months aboard ship.',
 biosphere:'Inside the pressure dome, rain is scheduled for the quiet hours before dawn.',
 clone:'In the cold room, a hundred growing seasons fit on one shelf.',
 microbiotics:'A sealed habitat has an invisible population. The colony depends on it.',
 terraform:'To the surveyors who first mapped the basin, the sound of rain here would be extraordinary.',
 subfarm:'Below the frost line the harvest follows the station clock.',
 intelligence:'A second voice in a quiet room can be a startling thing when the door is locked.',
 antidote:'The first living tools need a place in the colony’s ecology, just like their makers.',
 fungi:'Some of the first settlers of a harsh world fit inside a sealed glass vial.',
 scanner:'Far from the ports, the radio sky is anything but silent.',
 lyra:'The light from the test chamber leaves a pale ghost on the observation glass.',
 navigator:'The beacon registers a reply while the old receivers are still waiting for the call.',
 neutron:'A star can hide behind dust. The particles streaming from its core give it away.',
 gravity:'The test crew drops a pencil and watches it come to rest on the wall.',
 gate:'On the first crossing, a courier carries a sealed letter and a second clock.',
 multiphase:'Two waves pass through the same point without ever meeting at their peaks.',
 phoenix:'For a moment the chamber is as bright as the limb of a star.',
 portal:'The lab falls quiet when the last reflected pulse comes back with something extra in it.',
 comm:'The first live conversation across the gulf begins with a long, disbelieving silence.',
 stargate:'The receiving station sounds the arrival bell while the departure bell is still ringing.',
 shield1:'In the test bay, a thin curtain of light bends around the hull.',
 stabilizer:'During the trial the horizon tips sharply. The water in a glass stays level.',
 radiation:'Under a new artificial aurora, the first surface team steps out at noon.',
 stealth:'A star behind the test rig stays visible as the rig moves across it.',
 lightning:'The field leaves a faint blue corona around every exposed edge.',
 shield5:'For an instant the field casts a shadow where there is nothing to block the light.',
 cloak:'The test rig is still on the scale. The empty platform weighs forty tonnes.',
 shield7:'The image from the field camera resolves into a fine rain of individual points.',
 displacement:'The tracking station logs the same ship twice, a fraction of a second apart.',
 shield10:'A single drop of water hangs motionless in the space between two clocks.'
};
