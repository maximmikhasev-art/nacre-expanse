// Imperial Information console, manual PDF p. 46. Reports read live state
// but cannot write history, pay upkeep or advance the simulation.
const infoPages15=[['history','History Graph'],['tech','Tech Review'],['races','Race Statistics'],['summary','Turn Summary'],['reference','Reference']];
const infoMetrics15=['Population','Buildings','Fleet strength','Tech progress'];
const infoSections15=['General Achievements','Colony Improvements','Weapons','Ship Equipment'];
const infoColours15=['#95f1ff','#ffc162','#df9af9','#93e57c','#fa839d','#c1c2ff','#e7eb9c','#6ec6a4'];
function infoSamples15(s){
 const rows=s.history15.slice();
 if(rows.at(-1)?.[0]===s.turn)rows.pop();
 rows.push(infoRow15(s));return rows
}
function infoNames15(s){
 const palette=typeof colors15==='undefined'?infoColours15:colors15;
 const home=s.cycle15?.flag||0,others=palette.filter((_,i)=>i!==home);
 const names=[{name:empireName13(s),number:0,colour:palette[home]}];
 for(const r of s.rivals)if(r.met||r.firstContact>0)names.push({name:r.race,number:r.id+1,colour:others[r.id]});
 return names
}
function infoBudget15(s){
 const b=economy(s),domestic=Object.values(b.rows).reduce((a,c)=>a+c.bc,0),
  salaries=b.foreign.salaries+b.foreign.spyCost;
 const foreign=b.foreign.bc+salaries;
 return {net:b.income,items:[['Colony revenue',domestic+b.upkeep],['Tax & sales',b.taxBC+b.sales],['Agreements',foreign-(b.foreign.tribute15||0)],['Tribute',b.foreign.tribute15||0],['Colony upkeep',-b.upkeep],['Leaders',-b.foreign.salaries],['Intelligence',-b.foreign.spyCost],['Freight',-b.freightFee],['Command',-b.commandFee]]}
}
function infoBudgetPanel15(){
 const b=infoBudget15(G);
 return '<section class="budget15"><h4>Budget <small>BC / turn</small></h4>'+b.items.concat([['Net income',b.net]]).map(([name,v])=>
  '<div><span>'+esc(name)+'</span><b class="'+(v<0?'alarm10':v?'aqua':'sub')+'">'+sign10(v)+'</b></div>').join('')+
  btn('Treasury · '+G.bc+' BC','treasury10()')+'</section>'
}
function infoTabs15(labels,page,index){
 return '<div class="tablist15">'+labels.map((v,i)=>btn(v,"openInfo15('"+page+"',"+i+")",i===index?'active':'')).join('')+'</div>'
}
function infoValue15(v,metric){
 if(v===null)return '—';
 return metric===0?(v/1000).toFixed(3).replace(/\.?0+$/,'')+' M':String(v)
}
function infoLegend15(s,row,metric){
 return infoNames15(s).map(who=>{
  const amount=row[1+4*who.number+metric],v=amount===null&&metric===1?'No inventory':infoValue15(amount,metric);
  return '<span style="--key15:'+who.colour+'"><i></i>'+esc(who.name)+'<b>'+esc(v)+'</b></span>'
 }).join('')
}
function infoPosition15(rows,row){
 const lo=rows[0][0],hi=rows.at(-1)[0];
 return hi===lo?620:66+554*(row[0]-lo)/(hi-lo)
}
function infoInspect15(metric,i){
 const rows=infoSamples15(G),row=rows[+i];if(!row)return;
 const x=infoPosition15(rows,row),mark=el10('infoMark15');
 mark.setAttribute('x1',x);mark.setAttribute('x2',x);
 el10('infoRead15').textContent='Turn '+row[0]+' · SD '+sd10(row[0]);
 el10('infoLegend15').innerHTML=infoLegend15(G,row,metric);
 el10('infoTime15').setAttribute('aria-valuetext','Turn '+row[0]);
}
function infoPointer15(e,metric){
 const box=e.currentTarget.getBoundingClientRect(),x=(e.clientX-box.left)*644/box.width;
 const rows=infoSamples15(G);let best=0;
 for(let i=1;i<rows.length;i++)if(Math.abs(x-infoPosition15(rows,rows[i]))<Math.abs(x-infoPosition15(rows,rows[best])))best=i;
 el10('infoTime15').value=best;infoInspect15(metric,best)
}
function infoGraph15(metric=0){
 const rows=infoSamples15(G),last=rows.at(-1),names=infoNames15(G);
 const dataset=names.map(who=>({...who,points:rows.map(row=>row[1+who.number*4+metric])}));
 const unit=metric===0?1000:1,peak=Math.max(1,...dataset.flatMap(d=>d.points.filter(v=>v!==null).map(v=>v/unit)));
 const factor=Math.pow(10,Math.floor(Math.log10(peak/4))),step=Math.max(metric===0?.01:1,Math.ceil(peak/(4*factor))*factor);
 const y=n=>212-187*n/(4*step*unit),x=i=>infoPosition15(rows,rows[i]);
 let grid='',paths='';
 for(let j=0;j<=4;j++){
  const pos=y(j*step*unit);
  grid+='<path d="M66 '+pos+'H620"/><text text-anchor="end" x="57" y="'+(pos+5)+'">'+Number((j*step).toFixed(2))+(metric===0?'M':'')+'</text>'
 }
 const ticks=Math.min(4,last[0]-rows[0][0]);
 for(let j=0;j<=ticks;j++){
  const turn=ticks?Math.round(rows[0][0]+(last[0]-rows[0][0])*j/ticks):last[0],pos=infoPosition15(rows,[turn]);
  grid+='<path d="M'+pos+' 25V212"/><text text-anchor="'+(j===ticks?'end':j?'middle':'start')+'" x="'+pos+'" y="236">T'+turn+'</text>'
 }
 for(const who of dataset.slice().reverse()){
  let line='',dots='',begin=true;
  who.points.forEach((v,i)=>{
   if(v===null){begin=true;return}
   const at=x(i),height=y(v);
   line+=(begin?'M':'L')+at.toFixed(2)+' '+height.toFixed(2);
   if(begin||who.points[i+1]==null)dots+='<circle cx="'+at+'" cy="'+height+'" r="4" fill="'+who.colour+'"/>';
   begin=false
  });
  if(line)paths+='<path d="'+line+'" stroke="'+who.colour+'" stroke-width="'+(who.number?2.5:3.5)+'" fill="none" stroke-linecap="round" stroke-linejoin="round"/>'+dots
 }
 const label=infoMetrics15[metric],note=[
  'Organic population in millions, including people in transit. Androids are excluded.',
  'Counts completed facilities at your colonies. Rival economies have no individual building inventories.',
  'Approximate fleet index. Each commissioned design or patrol ship contributes its starting integrity and power. Civilian vessels are excluded.',
  'Counts known applications, including discoveries from exchanges, and completed Hyper-Advanced levels.'
 ][metric];
 const range=rows.length===1?'Your first observation is on file. Advance a turn to see movement.':rows.length<last[0]-rows[0][0]+1?'Earlier turns are sampled. Move the date slider to compare records.':'Move the date slider or point at the graph to compare turns.';
 return '<div class="chartHead15"><h3>'+label+'</h3><output id="infoRead15">Turn '+last[0]+' · SD '+sd10(last[0])+'</output></div>'+
 '<svg class="plot15" viewBox="0 0 644 250" role="img" aria-label="'+label+' from turn '+rows[0][0]+' to '+last[0]+'" onpointermove="infoPointer15(event,'+metric+')" onclick="infoPointer15(event,'+metric+')"><g>'+grid+'</g><line id="infoMark15" x1="620" x2="620" y1="18" y2="214" stroke="#ebedf8" stroke-opacity=".6" stroke-dasharray="3,4"/>'+paths+'</svg>'+
 '<input id="infoTime15" type="range" aria-label="Historical turn" aria-valuetext="Turn '+last[0]+'" min="0" max="'+(rows.length-1)+'" value="'+(rows.length-1)+'" '+(rows.length===1?'disabled':'')+' oninput="infoInspect15('+metric+',this.value)">'+
 '<div id="infoLegend15" class="legend15" aria-live="polite">'+infoLegend15(G,last,metric)+'</div>'+
 infoTabs15(infoMetrics15,'history',metric)+'<p class="sub">'+esc(note)+'</p><p class="sub">'+esc(range)+' '+(names.length===1?'Other empires appear after first contact.':'Gaps indicate a break in contact. No rival data is recorded before first contact.')+'</p>'
}
function infoTechCategory15(k){
 const t=TECHS[k];
 if(t?.slot==='module')return 2;
 if(t?.slot&&t.slot!=='archive')return 3;
 if(Object.hasOwn(PROJECTS,k)&&!['ship','freight','base','spy','outpost','scout'].includes(k))return 1;
 return 0
}
function infoTechKeys15(s,cat){
 return s.tech.concat(s.hyper.flatMap((n,i)=>n?['hyper'+i]:[])).filter(k=>infoTechCategory15(k)===cat).sort((a,b)=>sciName(s,a).localeCompare(sciName(s,b)))
}
function infoTechDescription15(k){
 const f=sciField(k),t=TECHS[k],pr=sciProject(k);
 if(k==='government')return ({Democracy:'The Federation raises the income and research bonus from 50% to 75%.',Unification:'Assembly Charter raises the farming and industry bonus from 50% to 100%.',Dictatorship:'Imperium gives the central government a 20-point morale bonus.',Feudal:'Confederation lowers shipbuilding costs and shortens the integration interval.'})[baseGov13(G)];
 if(f.hyper)return 'Level '+G.hyper[f.area]+' completed. Further research in this area improves eligible designs.';
 return pr?.desc||t?.desc||(k==='government'?'Advances the government of every colony.':'Knowledge held by the empire.')
}
function infoDetail15(k){
 const f=sciField(k);
 return '<small>'+esc(f.category)+' · '+esc(f.name)+'</small><h3>'+esc(sciName(G,k))+'</h3><p>'+esc(infoTechDescription15(k))+'</p><p class="aqua">'+esc(f.hyper?'Hyper-Advanced · '+G.hyper[f.area]:sciEquipmentNote(G,k))+'</p>'+btn('View research', "openResearch('"+k+"')")
}
function inspectTech15(k){
 if(!sciField(k))return;
 const box=el10('infoDetail15');if(!box||box.dataset.entry===k)return;
 box.dataset.entry=k;box.innerHTML=infoDetail15(k);
 for(const v of document.querySelectorAll('.techList15 button'))v.classList.toggle('selected15',v.dataset.entry===k)
}
function infoReview15(cat){
 const keys=infoTechKeys15(G,cat);
 const buttons=keys.map((k,i)=>{
  const call=esc('inspectTech15('+JSON.stringify(k)+')');
  return '<button type="button" data-entry="'+esc(k)+'" onfocus="'+call+'" onmouseenter="'+call+'" onclick="'+call+'" class="'+(i?'':'selected15')+'">'+esc(sciName(G,k))+'</button>'
 }).join('');
 return '<div class="chartHead15"><h3>'+infoSections15[cat]+'</h3><span>'+keys.length+' known</span></div>'+
 (keys.length?'<div class="techPage15"><div class="techList15">'+buttons+'</div><section id="infoDetail15" class="box" aria-live="polite" data-entry="'+esc(keys[0])+'">'+infoDetail15(keys[0])+'</section></div>':'<div class="box">No known entries in this category. Choose a research field or arrange a technology exchange.</div>')+
 infoTabs15(infoSections15,'tech',cat)+'<div class="barrow">'+btn('Research','openResearch()')+btn('Full index','openScienceIndex11()')+btn('Design Dock','openDock(0)')+'</div>'
}
function infoRace15(){
 const deck=infoNames15(G).map(({number,colour})=>{
  const r=number?G.rivals[number-1]:null,s=r||G,stock=peoples12[s.race],bio=!r&&G.custom?customTags13(G):stock[2];
  const type=r&&!r.met?'Last contact · SD '+sd10(r.firstContact):s.tech.includes('government')?sciGovernment(s):baseGov13(s);
  const status=r?r.met?r.war?'At war':r.ally?'Allied':r.pact?'Non-aggression pact':'At peace':'Out of contact':'Your empire';
  const person=r?r.person+' · '+r.temperament:(G.cycle15?G.cycle15.ruler+' · ':'')+'Home · '+G.stars[0].name;
  return '<section class="raceProfile15" style="--key15:'+colour+'">'+racePortrait(s.race,67)+'<div><h3>'+esc(r?r.race:empireName13(s))+' <small>'+esc(status)+'</small></h3><strong>'+esc(type)+'</strong><p>'+esc(bio)+'</p><small>'+esc(person)+'</small></div>'+
   (r?r.met?btn('Audience','openAudience('+r.id+')'):'':btn('Overview','empire10()'))+'</section>'
 }).join('');
 return '<h3>Race Statistics</h3><p class="sub">Profiles describe each species. Rival economies use a simplified model.</p>'+deck+
  (G.rivals.some(r=>r.met||r.firstContact)?'':'<p class="sub">Establish contact from a nearby colony or outpost to add a foreign profile.</p>')+
  '<div class="barrow">'+btn('Races','openRaces()')+btn('Borders','openBorder14()')+'</div>'
}
function infoSummary15(){
 const rows=G.log.filter(e=>e.turn===G.turn);
 return '<div class="chartHead15"><h3>Turn Summary</h3><span>Turn '+G.turn+'</span></div><div class="summary15">'+
  (rows.map(e=>'<section><div><strong>'+esc(e.title)+'</strong><p>'+esc(e.text)+'</p></div><div>'+entryLink10(e)+'</div></section>').join('')||'<p>No new reports this turn. Earlier reports remain in Galactic history.</p>')+
  '</div><div class="barrow">'+btn('Galactic history','journal10()')+btn('Report settings','openMenu()')+'</div>'
}
function infoLibrary15(){
 return [
 ['Exploration',[
  ['Chart a route','Choose a scout in Explore. Add up to six destinations, inspect the estimated arrival dates, then launch. A discovery or first contact can place the route on hold. Reopen Explore to resume it.','Explore','openRoutes13()'],
  ['Read a survey','The Planets screen lists known unowned worlds. Check climate, gravity, mineral yield, food and capacity. Select a planet name for a system view and available orders.','Planets','openPlanets()'],
  ['Set a relocation order','Choose a shipyard system and a second colony system. Newly completed ships there will leave for the destination automatically. Refits and vessels already in service keep their orders.','Relocation','openRelocate15()'],
  ['Extend range','Colony ships and outpost ships can reach farther than standard designs. A new port extends the range of your entire fleet. Allied settlements also offer refuelling.','Fleets','openFleets()']
 ]],
 ['Colonies',[
  ['Move workers','In Colonies, open a world and select a job to reassign one million people. At a mixed colony, select a group in Residents. Watch food and production after each change.','Colonies','openColonies()'],
  ['Move settlers','Reserve five available freighters to move one million residents to another system. Verify room at the destination and leave a population behind. Travel can pause during a blockade.','Freight','openFreight()'],
  ['Balance the budget','Check net income and reserve before buying remaining work at a colony. Industrial taxes can raise cash but reduce the production available for construction.','Treasury','treasury10()'],
  ['Direct research','Pick an application to pursue. Other applications in the field may become available through contact with another empire. The full index distinguishes current research from future choices.','Research','openResearch()']
 ]],
 ['Government',[
  ['Negotiate a pact','Establish contact, then ask for an audience in Races. Agreements depend on relations. A non-aggression pact can prevent border disputes at shared stars.','Races','openRaces()'],
  ['Reopen a port','In Borders, locate the affected colony and check incoming ships. A friendly fleet can restore access to a contested orbit. A peace treaty ends a wartime blockade.','Borders','openBorder14()'],
  ['Appoint a leader','Leaders lists governors and officers. Check the fee and salary before hiring. Assign a post and allow time for travel to a distant system.','Leaders','openLeaders()'],
  ['Review the Council','Consult the voting record and the size of each delegation. Total population determines voting weight. A candidate needs two thirds of the votes to win.','Council','openCouncil()']
 ]],
 ['Records',[
  ['Compare empires','Use History Graph to select population, buildings, fleet strength or technology. Move the slider to inspect a saved turn. The first record is the start of your campaign or the date you imported a pre-v15 save.','History Graph','openInfo15()'],
  ['Follow a survey','Open the star that produced the report. Look for the special site or a signal from a visiting crew. Some discoveries offer an immediate choice. Others benefit the colony after settlement.','Galactic history','journal10()'],
  ['Review discoveries','Tech Review contains every application your empire knows. Hover, focus or tap a name to read its description. Full index also includes future fields.','Tech Review',"openInfo15('tech')"],
  ['Find a missed report','Turn Summary includes this turn’s events even when automatic reports are off. Galactic history stores up to 500 events.','Turn Summary',"openInfo15('summary')"],
  ['Save or resume','Open Game for local slots and JSON export. Keep an export when moving to a new computer or browser. Loading a saved campaign replaces the current autosave.','Game','openMenu()']
 ]]
 ]
}
function infoReference15(category=0){
 const lib=infoLibrary15(),items=lib[category][1];
 const entries=items.map(([title],i)=>'<button type="button" data-entry="'+i+'" onmouseenter="infoTopic15('+category+','+i+')" onfocus="infoTopic15('+category+','+i+')" onclick="infoTopic15('+category+','+i+')" class="'+(i?'':'selected15')+'">'+esc(title)+'</button>').join('');
 return '<h3>Reference</h3>'+infoTabs15(lib.map(a=>a[0]),'reference',category)+
  '<div class="techPage15"><div class="techList15">'+entries+'</div><section class="box" id="infoTopic15" aria-live="polite" data-entry="0">'+infoTopicBody15(items[0])+'</section></div><div class="barrow">'+btn('How to play','help10()')+btn('Full index','openScienceIndex11()')+btn('Empire overview','empire10()')+'</div>'
}
function infoTopicBody15([title,text,caption,click]){
 return '<h3>'+esc(title)+'</h3><p>'+esc(text)+'</p>'+btn(caption,click,'active')
}
function infoTopic15(category,i){
 const box=el10('infoTopic15');if(!box||box.dataset.entry===String(i))return;
 box.dataset.entry=i;box.innerHTML=infoTopicBody15(infoLibrary15()[category][1][i]);
 for(const v of document.querySelectorAll('.techList15 button'))v.classList.toggle('selected15',v.dataset.entry===String(i))
}
function openInfo15(page='history',index=0){
 if(!infoPages15.some(([k])=>k===page))page='history';
 if(!Number.isInteger(index)||index<0||index>3)index=0;
 const nav=infoPages15.map(([key,label])=>btn(label,"openInfo15('"+key+"')",key===page?'active':'')).join('');
 const body=({history:infoGraph15,tech:infoReview15,races:infoRace15,summary:infoSummary15,reference:infoReference15})[page](index);
 show('Information','<div class="console15"><aside><nav aria-label="Information reports">'+nav+'</nav>'+infoBudgetPanel15()+'</aside><div class="infoBody15">'+body+'</div></div><div class="barrow infoFoot15">'+btn('Star map','dismiss()','gold')+btn('Empire overview','empire10()')+btn('Galactic history','journal10()')+'</div>','Turn '+sd10()+'  /  '+empireName13(G)+' Empire',true)
}
