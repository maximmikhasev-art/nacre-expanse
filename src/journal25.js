// The expedition journal is a read-only view of the campaign. The bounded
// turn log supplies dated entries. Active expeditions live independently in
// the saved campaign and stay accessible even when older reports age out.
function journalPrologue25(s=G){
 const home=s.worlds[0].name;
 return {title:'A star in the glass',text:'At the observatory on '+home+', two photographs of the same sky lie side by side. Hold them to the light. A star shines through the older plate alone. What would the sky look like from another sun?'}
}
function journalLaunch25(s){
 const intro=journalPrologue25(s);
 const order=s.cycle15?.antarans&&s.balance19;
 const note=order?'The Scatter Fleet still follows an ancient order to dismantle the ports. Its recall codes may lie in a flooded foundry, under the missing sun.':'The old Nacre charts record a survey station whose beacon has gone dark.';
 return {...intro,kind:'launch',turn:1,sys:0,scene:'horizon25',tag:'Departure',note,rank:0}
}
function journalClimate25(w){
 return ({Gaia:'terran',Terran:'terran',Swamp:'terran',Ocean:'tundra',Tundra:'tundra'})[w?.climate]||'barren'
}
function journalScience25(s,e){
 const title=e.title.replace(/ discovered$/,'');
 const field=SCI_FIELDS.find(f=>f.name===title&&e.text.startsWith('Acquired '));
 const tech=field?field.keys.find(k=>s.tech.includes(k)&&e.text.includes(sciName(s,k))):s.tech.find(k=>sciName(s,k)===title);
 if(!tech)return null;
 return {title,tech,tag:'Breakthrough · '+TECHS[tech].category,text:journalFieldNote25(tech),note:e.text.replace(/ Choose the next research project\.$/,'')}
}
// These notes are tied to the material or idea being studied. A discovery
// seldom repeats a field, so the journal need never reuse a stock paragraph.
const journalApplications25={
  drive:'A star chart becomes a timetable the moment a ship can make the crossing.',
  speed:'A faster ship brings away more than survey data. It can carry a reply while the question is still fresh at home.',
  fuel:'An empty tank is a precise measure of distance. The captains can put the first honest circle around a port on the chart.',
  range:'The first thing a survey crew asks about a new fuel cell is which stars have just come within reach.',
  lab:'An ice core can thaw on the flight home. With a lab beside the drill, the first bubbles of trapped gas can be measured as they escape.',
  farm:'There is a long way between landing a ship and sitting down to the first meal grown under a new sun.',
  factory:'The difficult part of building a factory on another world is deciding which parts it must be able to make for itself.',
  processor:'The test of an industrial system is what happens to the air when every shift is working.',
  terraform:'When the first rain falls in a dry valley, the next question is where the river will run.',
  colony:'Every kilogram of the habitat must make the crossing. The settlement begins in the shipyard.',
  xeno:'How much of a pause can a translator remove before a courteous hesitation starts to sound like a refusal?',
  portal:'The two ends of a link have to agree on where they are. From the deck of a ship the size of a speck of dust on that chart, it matters enormously.',
  planet:'A world built from the material already in orbit would have a birthday its inhabitants could look up.',
  biosphere:'Where the atmosphere ends at a wall, the useful size of a planet is measured in enclosed hectares.',
  university:'A result that takes a lifetime to check at one desk can fit into the working day of a planetary computer.',
  mine:'The richest seam on a world can lie a very long way below the nearest settlement.',
  gravity:'A pendulum is a remarkably good witness. Hang one in the field and its changing rhythm tells you how close you are to home gravity.',
  weather:'Knowing where it will rain is one thing. Choosing where the rain should fall is a question for a whole colony.'
 };
const journalFields25={
  reinforced:'Every time a ship passes from sunlight into shadow, its seams move a little. The first sign of trouble can be a change in the pitch of a panel under a gloved hand.',
  factory:'The proving ground for a new assembly is a cold workshop a dozen light-years from the people who designed it.',
  pods:'In a shipyard a cubic metre is a small space. To someone who spends a year sharing a cabin, it is a luxury.',
  port:'Down on a planet, a heavy load rests on the floor. In free fall, a careless push can send it through a wall.',
  mine:'A machine that can work a whole shift without supervision still needs to know when to stop and ask for help.',
  damageControl:'A good servo can hold a thread of wire steady while the whole room shakes around it.',
  titan:'Build a structure large enough in orbit and the far end wants to follow a slightly different path around the planet.',
  recycler:'At the end of a long crossing the ship is a warehouse of useful material. Even a worn bearing is worth keeping.',
  robotic:'One way to tell a machine has learned the job is to give it a part that arrived upside down.',
  foundry:'At great depth even solid rock can flow. A shaft that will stay open for a year may close again in a generation.',
  ecology:'The larger a settlement grows, the more of its volume must be given over to the unglamorous business of moving air and water.',
  doom:'Stand at the centre of a structure this large and the sound of a distant docking clamp can take seconds to reach you through the frame.',
  drive:'The ordinary freight route depends on a very small power plant, a long way from the nearest engineer.',
  colony:'A port, a settlement and a company of travellers have much the same needs on the way out. The cargo decides what happens when they arrive.',
  speed:'A momentary flash is easy to record. The difficult experiment is the one that stays lit through a change of watch.',
  speed2:'It takes an instrument to feel the push of a stream of ions. Given enough empty space, the difference shows up on a star chart.',
  speed3:'The instruments can see an exchange of matter and energy long before the eye can make sense of the flash.',
  replicator:'The harder question comes after the first perfect copy. Would anyone volunteer to be the original?',
  mega:'A conduit passing through a crowded deck has to leave room for a technician in a pressure suit to get past it.',
  speed4:'What looks like a short route to the navigator can be a very different distance to the clock in the engine room.',
  speed5:'There are charts on which the shortest crossing between two ports takes a ship briefly out of the space they share.',
  fuel:'A material that looks smooth in a workshop can be full of cracks by the end of its first long night in space.',
  range:'Look at a polished cross-section under magnification and you can read the history of every layer.',
  processor:'The composition of an atmosphere changes a molecule at a time. The evidence can fit on a strip of glass.',
  range2:'The most revealing part of a pressure test comes when the load is taken away. What has changed shape for good?',
  nano:'When a film is only a few atoms thick almost every atom is on the surface.',
  range3:'Two samples with the same elements can behave very differently. What matters is where the neighbours of each atom sit.',
  range4:'A single misplaced atom leaves a trace in a perfect lattice. The question is whether it belongs there.',
  academy:'In the simulation hall every student gets to make the same mistake twice. On a real crossing, that is an expensive privilege.',
  xeno:'The words on a sign can be translated in an hour. Learning which doorway a visitor would feel welcome to use takes longer.',
  exchange:'For someone on a frontier world, a share in a freighter is a way to own a small part of the route home.',
  astro:'The sky above a lecture hall can be entirely unfamiliar to a student from another system. Astronomy begins by agreeing which way to look.',
  government:'A constitution written under one sun must now make sense to people who have never seen it.',
  currency:'A day’s wages on one world can be a week’s rent on another. A common exchange gives travellers a way to compare the two.',
  computer1:'A navigator can check the calculation by hand. It is the thousand corrections between here and the next star that call for a machine.',
  lab:'Two beams of light can cross in a hair’s breadth of glass without either having to wait for the other.',
  neural:'The useful question to ask a machine is how sure it is. The answer decides when a person must take a second look.',
  university:'A machine that can keep track of a whole city can also model a single room down to the dust in the sunlight.',
  cybersec:'The most difficult instruction to give a thinking machine is where its authority ends.',
  autolab:'Leave the apparatus alone through the long night and it can check its own results before the morning shift arrives.',
  androidF:'A machine built to use familiar stairs, doorways and benches can take a shift almost anywhere on a colony.',
  cybernet:'Two children can now stand beside the same model of a star while the real one shines in the sky of only one of them.',
  pleasure:'A room can be larger on the inside to the people using it than it appears on the architect’s plan.',
  farm:'A few metres of glass separate two climates. Only one of them has to be suitable for a harvest.',
  clone:'The difficult part of moving a garden to another world is remembering how much of it lives below the surface.',
  microbiotics:'A traveller can leave a world for good and carry the memory of it in every cell.',
  terraform:'The useful unit of time for an engineer changing the weather of a planet is a growing season.',
  subfarm:'A farm can follow the seasons of a distant home even when the world above it has no seasons at all.',
  intelligence:'A thought can arrive whole, yet take a page of writing to explain to someone else.',
  antidote:'Life in a sealed settlement raises a question the people who built it never had to ask. Which other living things must come along?',
  fungi:'On some worlds the only patch of familiar ground will be the one the first settlers make for themselves.',
  scanner:'A star bright enough to hide a planet can still give it away. Watch the small changes in the light as the planet passes in front.',
  lyra:'The light of a distant sun carries a record of what its surface is made of, written in narrow dark lines.',
  navigator:'Reading a signal is the easy part. Put a clock at each end of the crossing and try to agree on when it arrived.',
  neutron:'Some of the most revealing messengers from the heart of a star can pass through a whole planet without leaving a mark.',
  gravity:'A compass can tell you which way is north. In a moving ship, down is a more difficult direction to agree on.',
  gate:'The first question a navigator asks of a shortcut is where the other end will be when the ship arrives.',
  multiphase:'A pattern almost invisible in one exposure stands out when two slightly different images are laid over each other.',
  phoenix:'A cloud of luminous gas can hold a shape that changes faster than the eye can follow.',
  portal:'Giving a point in space an extra coordinate turns a dead end on an ordinary chart into a possible crossing.',
  comm:'The age of a star’s light and the age of the last message from a vessel beside it can be startlingly different.',
  stargate:'A clock that makes a crossing and one that stays in port may have different answers to the simplest question. How long have we been away?',
  shield1:'A field has no colour of its own. Watch the fine dust in a test chamber and its shape becomes plain.',
  stabilizer:'In an accelerating cabin a cup left on a table is an excellent witness to the quality of the ride.',
  radiation:'A planet’s natural magnetic field can turn a stream of charged particles into a curtain of light above the poles.',
  stealth:'A star near the edge of a curved pane appears to move when the observer takes a step. Now imagine the pane has no edges.',
  lightning:'A change in the fabric of space is easiest to see in the way a line of distant stars bends out of shape.',
  shield5:'Two points that seem to be neighbours can lie a long way apart when measured through the field.',
  cloak:'Watch the movement of a star just behind a distortion. For an instant it can seem to stand still.',
  shield7:'At very small scales an empty region can keep a whole bank of instruments busy.',
  displacement:'A vessel has a position on a chart and a position in the view through the glass. Pilots would like those to agree.',
  shield10:'Two clocks on opposite sides of the field can mark a different number of seconds between the same pair of signals.'
 };
function journalFieldNote25(tech){
 const field=sciField(tech);
 return field?(journalApplications25[tech]||journalFields25[field.id]||''):''
}
function journalEntries25(s=G,leadOnly=false){
 const rows=[];
 for(const e of s.log){
  // Reports are newest first. The lead ranks major stories over routine
  // survey reports on the same date, without changing the campaign order.
  if(leadOnly&&rows.length&&e.turn<rows[0].turn)break;
  const {kind,turn,sys}=e,z=Number.isInteger(sys)&&s.stars[sys]?.known?s.stars[sys]:null;
  const row={kind,turn,sys:z?sys:null,title:e.title,text:e.text,rank:2,scene:'nebula',tag:'Expedition'};
  if(kind==='contact'){
   const r=s.rivals.find(r=>r.firstContact===e.turn&&e.title===r.name+' · First contact');
   if(!r)continue;
   Object.assign(row,{title:r.name,tag:'First contact',text:'“'+r.greeting+'”',note:r.person+' · '+s.stars[r.home].name,person:r.id,rank:9})
  }else if(kind==='science'){
   if(!e.title.endsWith(' discovered'))continue;
   const detail=journalScience25(s,e);
   if(!detail)continue;
   Object.assign(row,detail,{rank:7})
  }else if(kind==='colony'||kind==='arrival'&&e.title.endsWith(' outpost established')){
   if(!z)continue;
   const world=z.worlds.map(id=>s.worlds[id]).find(w=>e.title===w.name+(kind==='colony'?' settled':' outpost established'));
   if(!world)continue;
   const gravity=world.gravity==='Heavy'?'Every tonne of cargo is just as massive here as on a freighter. Down on the surface, though, each crane has a much harder job.':'A stride here can carry a traveller well past the end of a familiar step.';
   const distance=dist(s,0,sys);
   const place=kind==='arrival'?'A line on the chart now has somewhere to end. A survey ship can make the next crossing on fresh tanks.':
    world.sys===0?'The home sun still rises here. It is the familiar worlds that have changed places in the sky.':
    e.text.includes('needs food')?'For a family here, the next harvest may be light-years away. The freight schedule matters as much as the weather.':
    world.gravity!=='Normal'?gravity:
    'From the surface, the daylight belongs to '+z.name+'. '+s.stars[0].name+' is a point in the night sky, '+distance.toFixed(1)+' parsecs away.';
   Object.assign(row,{tag:kind==='arrival'?'New outpost':'Landfall',wid:world.id,scene:kind==='arrival'?'harbour':journalClimate25(world),rank:8,text:place,note:e.text})
  }else if(kind==='observatory'&&s.archive17){
   const target=sys===s.archive17.target&&s.stars[sys]?.scanned?sys:null;
   Object.assign(row,{tag:'The observatory',rank:6,plate:true,bearing:target})
  }else if(kind==='frontier'&&s.frontier){
   Object.assign(row,{tag:'Deep space signal',rank:5,scene:'nebula',plateKey:frontierTale13(s).key==='moon'?'gravity':'freight'})
  }else if(kind==='legacy'&&s.legacy){
   Object.assign(row,{tag:'Shared skies',rank:6,scene:'terran'})
  }else if(kind==='discovery'||kind==='survey'||kind==='special'){
   if(!z)continue;
   const key=e.title==='The buried observatory'?s.tech.find(k=>e.text.endsWith('diagram of '+TECHS[k].name+'.')):
    e.title.startsWith('The buried archive of ')?s.special15?.find(x=>x.kind==='Artifacts'&&x.claim==='me'&&x.sys===sys&&x.turn===turn&&e.title==='The buried archive of '+s.worlds[x.wid].name)?.key:null;
   Object.assign(row,{tag:kind==='survey'?'Orbital survey':key?'Recovered knowledge':'Field discovery',rank:kind==='survey'?1:key?8:4,chart:!key,tech:key&&Object.hasOwn(TECHS,key)?key:null});
   if(kind==='survey'){
    const d=dist(s,0,sys).toFixed(1);
    row.text='From '+z.name+', our own sun lies '+d+' parsecs away. '+(z.worm!==null?'A second route cuts across the distance on the chart.':'Look back along that line and the light reaching us now left home about '+(dist(s,0,sys)*3.26156).toFixed(1)+' years ago.');
    row.note=e.text
   }
  }else if(kind==='council'){
   if(e.title==='The Systems Assembly convenes'&&s.log.some(q=>q.turn===turn&&q.kind==='council'&&q!==e))continue;
   Object.assign(row,{tag:'Council record',plateKey:'government',rank:3})
  }else if(kind==='legend'){
   if(turn===1&&sys===0&&['The Reclamation Order','An unmarked survey station'].includes(e.title))continue;
   const relic=/^Scatter archive · |^Survey team accounted for$/.test(e.title);
   Object.assign(row,{tag:relic?'Recovered knowledge':s.over?.title===e.title?'Epilogue':z?.id===5?'The Nacre foundry':'Deep space',rank:relic||s.over?.title===e.title?10:5,plateKey:relic||z?.id===5?'relic':/relay|containment/i.test(e.title)?'portal':null,scene:/relay|containment/i.test(e.title)||z?.id===5||relic?'nebula':'horizon25',relic})
  }else continue;
  rows.push(row)
 }
 // Embassy records retain the first exchange beyond the 500-report limit.
 for(const r of s.rivals)if(r.firstContact&&!rows.some(q=>q.person===r.id)&&(!leadOnly||!rows.length||r.firstContact>=rows[0].turn)){
  rows.push({turn:r.firstContact,sys:null,kind:'contact',title:r.name,tag:'First contact',text:'“'+r.greeting+'”',note:r.person+' · '+s.stars[r.home].name,person:r.id,scene:'nebula',rank:9})
 }
 rows.push(journalLaunch25(s));
 return rows.sort((a,b)=>b.turn-a.turn||b.rank-a.rank)
}
function journalPanorama25(row){
 if(row.kind==='observatory'&&row.bearing==null)return 0;
 if(row.kind==='frontier'&&G.frontier&&frontierTale13(G).key==='night')return 1;
 if(row.kind==='legend'&&row.sys===5&&!row.relic)return 2;
 return null
}
function journalPicture25(row,small=false){
 const z=G.stars[row.sys],r=G.rivals[row.person],world=G.worlds[row.wid];
 let content='',scene=row.scene,mode='';
 const chapter=small?null:journalPanorama25(row);
 if(chapter!=null)return chapter25(chapter,'journalArt25');
 if(world&&row.kind==='colony'&&typeof colonyScene25==='function'){
  return '<span aria-hidden="true" class="journalArt25 terrainScene25'+(small?' mini25':'')+'">'+colonyScene25(world.climate)+'</span>'
 }else if(r){
  content=racePortrait(r.race,small?62:320);mode='face25'
 }else if((row.tech||row.plateKey)&&typeof techArt25==='function'){
  content=(row.kind==='science'&&!small?chapter25(3,'labPhoto25'):'')+techArt25(row.tech||row.plateKey,'journalTech25');mode='object25'
 }else if(row.plate){
  // An exposure of the actual chart. The extra reticle only appears when
  // the observatory has already issued a bearing or a survey is complete.
  const points=G.stars.map(v=>[15+v.x*22,14+v.y*10.5]);
  const dots=points.map(([x,y],i)=>'<circle cx="'+x+'" cy="'+y+'" r="'+(G.stars[i].known?1.9:1.1)+'" fill="'+(G.stars[i].known?'#fff3c4':'#afd9f2')+'"/>').join('');
  const origin=G.archive17?.origin;
  const marks=[...new Set([row.bearing!=null?origin:0,row.bearing??z?.id].filter(Number.isInteger))];
  content='<svg viewBox="0 0 646 215" class="journalPlate25" aria-hidden="true"><g stroke="#d1e6ec" fill="none" opacity=".37"><path d="M32 31V16H50M596 16H614V31M614 184V199H596M50 199H32V184"/><path d="M100 108H546M323 45V171" stroke-dasharray="2 7"/></g>'+dots+
   (marks.length>1?'<polyline points="'+marks.map(i=>points[i].join(',')).join(' ')+'" stroke="#e5c68a" fill="none" stroke-width="1" stroke-dasharray="5 5"/>':'')+
   marks.map(i=>'<g transform="translate('+points[i].join(' ')+')" stroke="#fae3b4" fill="none"><circle r="10"/><circle r="17" opacity=".6"/><path d="M-23 0h9M14 0h9M0-23v9M0 14v9"/></g>').join('')+'</svg>';mode='plate25'
 }else if(row.chart&&z?.known){
  const worlds=codexOriginal18(G,z).map(i=>G.worlds[i]);
  content='<span class="journalSun25" style="--jsun:'+z.color+'"></span><span class="journalOrbits25">'+worlds.map(w=>'<span style="--planet:'+({Tiny:48,Small:60,Medium:80,Large:94,Huge:104})[w.size]+'px">'+planetIcon(w,106)+'</span>').join('')+'</span>';mode='systems25'
 }
 return '<span class="journalArt25 '+mode+(small?' mini25':'')+'" aria-hidden="true" style="background-image:var(--'+scene+')">'+content+'</span>'
}
function journalLinks25(row){
 const r=G.rivals[row.person],w=G.worlds[row.wid],z=G.stars[row.sys];
 const links=[];
 const add=(label,fn)=>links.push(btn(label,fn,links.length?'':'gold'));
 if(row.kind==='launch'){
  if(G.archive17)add(G.archive17.stage==='quiet'?'Examine the photograph':'Visit the observatory','openArchive17()');
  if(!G.ships.some(f=>f.design))add('Open research','openResearch()');
  else add('Plan a survey','openRoutes13()')
 }else if(r){
  if(r.met&&!r.eliminated16)add('Speak with '+r.person,'openAudience('+r.id+')');
  else add('View contacts','openRaces()')
 }else if(row.kind==='observatory')add('Visit the observatory','openArchive17()');
 else if(row.kind==='frontier')add('Follow the signal','openFrontier13()');
 else if(row.kind==='legacy')add('Visit the crossing','openLegacy14()');
 else if(row.kind==='council')add('Council chamber','openCouncil()');
 else if(row.relic&&G.horizon18)add('Examine the archive','openRelic18()');
 else if(row.tech)add('View discovery',"openTechnology16('"+row.tech+"')");
 else if(w?.owner==='me'){
  add('Visit '+w.name,'openColony('+w.id+')');
  if(row.note?.includes('needs food'))add('Check food routes','openLogistics21('+w.id+')')
 }else if(row.kind==='special'&&z?.known)add('Survey record','openSpecial15('+z.id+')');
 else if(z?.id===5&&!G.orionOpen&&z.known)add('Quarantine Array','openGuardian11()');
 if(row.bearing!=null&&!z)add('Locate bearing','focusStar('+row.bearing+')');
 if(z?.known&&row.kind!=='launch'&&row.kind!=='contact'&&links.length<2)add('View '+z.name,'openSystem('+z.id+(w?','+w.id:'')+')');
 if(row.kind==='science'&&!G.study)add('Choose research','openResearch()');
 if(!links.length)add('View campaign','openEmpire21()');
 return links.join('')
}
function journalThreads25(){
 const a=G.archive17,f=G.frontier,l=G.legacy,threads=[];
 if(a&&a.stage!=='closed'&&a.stage!=='quiet'){
  const detail={plate:'Save the names or expose the plate',flight:'Follow the bearing',listen:'Check the listening post',witness:'Answer the last passenger',orbit:'Carry the record to Nacre'};
  threads.push({kind:'observatory',sys:archiveTarget17(G),title:archiveTitle17(a),desc:detail[a.stage],go:'openArchive17()'})
 }
 if(f&&f.stage!=='closed'){
  const detail={offer:'Respond to the signal',travel:'Trace the transmission',waiting:'Check for an answer',reply:'Decide what to keep'};
  threads.push({kind:'frontier',sys:f.stage==='offer'?G.worlds[f.source].sys:f.target,title:frontierTitle13(G),desc:detail[f.stage],go:'openFrontier13()'})
 }
 if(l&&!l.ending)threads.push({kind:'legacy',sys:G.worlds[l.ours].sys,title:'The Second Sunrise',desc:'Visit the neighbouring colony',go:'openLegacy14()'});
 return threads
}
function journalSignal25(sys){
 const leads=journalThreads25().filter(o=>o.sys===sys);
 if(!leads.length)return '';
 return '<div class="journalThreads25 local25">'+leads.map(o=>'<button type="button" onclick="'+o.go+'"><span>'+esc(o.title)+'</span><small>'+esc(o.desc)+' ›</small></button>').join('')+'</div>'
}
function journalBrief25(compact=false){
 const row=journalEntries25(G,true)[0],r=G.rivals[row.person];
 if(!compact&&r?.met&&!r.eliminated16&&row.turn===G.turn&&typeof polFirstScene25==='function'){
  return polFirstScene25(r)+'<div class="barrow">'+btn('Expedition journal','openJournal25()')+'</div>'
 }
 return '<button type="button" class="journalBrief25'+(compact?' briefMini25':'')+'" onclick="openJournal25()">'+journalPicture25(row,true)+'<span><small>Expedition journal · '+sd10(row.turn)+'</small><strong>'+esc(row.title)+'</strong>'+(compact?'':'<span>'+esc(row.text)+'</span>')+'</span><i aria-hidden="true">›</i></button>'
}
function journalHomeland25(){
 const lines={
  Driftborn:'The pilots on the quay call a place home if there is a berth for you when you come back.',
  Ivolan:'The survey guilds teach a child to find the way home before they teach the names of the stars.',
  Talve:'Under a heavy sky, the first railway taught us what a load we could move together.',
  Osseth:'Every captain knows the price of a chart. Ask instead what was left off it.',
  Valei:'For a people accustomed to sharing a thought in an instant, the silence between stars is a long one.',
  Marnic:'A crossing begins with a tally of the families prepared to risk a share in it.',
  Senovar:'In the assembly hall, the question of where to go next belongs to everyone.',
  Orris:'An expedition carries the work of many hands. Some of us remember making our own.',
  Cairren:'The first lesson of a convoy pilot is to count the lights behind you.',
  Aeclan:'In the laboratory cities, a failed prediction is a fine reason to keep the instrument running.',
  Orvete:'The dark between the stars looks a little like the unlit caverns beyond the last houses.',
  Virell:'Our oldest gardens have never known the open air. That part of a crossing, at least, is familiar.',
  Lutrine:'A navigator at Poolreach learns to read a return current long before taking a vessel beyond the tide line.'
 };
 return '<aside class="journalHome25">'+racePortrait(G.race,86)+'<div><strong>'+esc(empireName13(G))+'</strong><small>'+esc(G.worlds[0].name)+'</small></div><p>'+esc(G.custom?customTags13(G):lines[G.race])+'</p></aside>'
}
function openJournal25(index=0,section='all'){
 if(G.battle)return draw12();
 const all=journalEntries25(),sections={
  all:['All',all],
  leads:['Stories',all.filter(r=>['launch','observatory','legacy','frontier','legend','special','discovery'].includes(r.kind))],
  people:['People',all.filter(r=>r.kind==='contact'||r.kind==='council')],
  worlds:['Worlds',all.filter(r=>['colony','arrival','survey'].includes(r.kind))],
  science:['Science',all.filter(r=>r.tech||r.relic)]
 };
 if(!Object.hasOwn(sections,section)||!sections[section][1].length)section='all';
 const rows=sections[section][1],last=rows.length-1;
 const filters=all.length>7?'<div class="journalFilter25" role="group" aria-label="Filter journal">'+
  Object.entries(sections).filter(([,x])=>x[1].length).map(([key,x])=>'<button type="button" aria-pressed="'+(key===section)+'" onclick="openJournal25(0,\''+key+'\')">'+x[0]+'</button>').join('')+'</div>':'';
 index=Number.isInteger(index)?Math.max(0,Math.min(last,index)):0;
 const row=rows[index],z=G.stars[row.sys],threads=journalThreads25().filter(o=>o.kind!==row.kind);
 const go=i=>"openJournal25("+i+",'"+section+"')";
 const jump=(i,label,disabled=false)=>btn(label,go(i),'journalTurn25',disabled);
 const entry=(rec,i)=>'<button type="button"'+(i===index?' aria-current="true"':'')+' onclick="'+esc(go(i))+'"><time>'+sd10(rec.turn)+'</time><span>'+esc(rec.title)+'</span></button>';
 const start=Math.max(0,Math.min(index-2,last-5));
 const contents=rows.slice(start,start+6).map((rec,i)=>entry(rec,start+i)).join('');
 const side='<nav aria-label="Journal entries" class="journalIndex25">'+
  '<div><b>Field notes</b><span>'+ (index+1)+' / '+rows.length+'</span></div>'+filters+contents+
  (last>5?'<footer>'+jump(0,'Latest',index===0)+jump(last,'Earliest',index===last)+'</footer>':'')+
  '<footer>'+btn('All turn reports','journal10()')+'</footer>'+(all.length<=3?journalHomeland25():'')+'</nav>';
 const labels=[row.tag,row.kind==='contact'?null:z?.name].filter(Boolean).map(esc).join(' &nbsp; · &nbsp; ');
 const encounter=row.person!=null&&typeof polVoices25!=='undefined'?'<p class="journalNote25">'+esc(polVoices25[G.rivals[row.person].race][0])+'</p>':'';
 const hero='<article class="journalPage25'+(journalPanorama25(row)==null&&(row.person!=null||row.tech||row.plateKey)?' journalDiptych25':'')+'">'+journalPicture25(row)+
  '<div class="journalCopy25"><div class="journalStamp25"><span>'+labels+'</span><time>'+sd10(row.turn)+'</time></div>'+
  '<h3>'+esc(row.title)+'</h3>'+encounter+'<p>'+esc(row.text)+'</p>'+(row.note?'<p class="journalNote25">'+esc(row.note)+'</p>':'')+
  '<div class="barrow">'+journalLinks25(row)+'</div></div></article>';
 const onward=threads.length?'<div class="journalThreads25">'+threads.map(o=>'<button type="button" onclick="'+o.go+'"><span>'+esc(o.title)+'</span><small>'+esc(o.desc)+' ›</small></button>').join('')+'</div>':'';
 const pager=last?'<div class="journalPager25">'+jump(index-1,'‹ Newer',index<=0)+btn('Star map','dismiss()')+jump(index+1,'Older ›',index>=last)+'</div>':'<div class="journalPager25 single25">'+btn('Star map','dismiss()')+'</div>';
 show('Expedition journal','<div class="journal25"><div class="journalBody25">'+hero+pager+onward+'</div>'+side+'</div>',empireName13(G)+' · '+sd10(),true)
}
