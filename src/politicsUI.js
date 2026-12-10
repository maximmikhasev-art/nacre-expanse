// Foreign affairs windows. They read only the information held by the court.
function polSigned(n){return (n>0?'+':'')+n}
function polRelation(r){
 const n=polStatus(G,r),state=n>=60?'Harmony':n>=38?'Friendly':n>=15?'Warm':n>=-10?'Neutral':n>=-35?'Uneasy':'Hostile';
 return '<div class="polrel"><span>'+state+' &nbsp; '+polSigned(n)+'</span><div class="polmeter"><i style="left:'+((n+100)/2)+'%"></i></div></div>';
}
function polTags(r){
 if(r.war)return 'At war since '+sd10(r.warSince);
 const left=truceLeft14(G,r);
 const a=[left?'Ceasefire · '+left+' T':'',r.trade!==null?'Trade':'',r.research!==null?'Research':'',r.tribute15?(r.tribute15.rate>0?'Receive ':'Pay ')+Math.abs(r.tribute15.rate)+'%':'',r.ally?'Alliance':r.pact?'Non-aggression':''].filter(Boolean);
 return a.length?a.join(' · '):'No agreements';
}
function polReveal21(label,items,buttonRow=false,open=false,id=''){
 return items?'<details class="polReveal21"'+(id?' id="'+id+'"':'')+(open?' open':'')+'><summary>'+esc(label)+'</summary><div'+(buttonRow?' class="barrow"':'')+'>'+items+'</div></details>':'';
}
// These details are recollections from the first transmission. The later lines
// depend on the present relationship. None of them advance the simulation.
const polVoices25={
 Driftborn:[
  'A tug glides past the consulate glass. Someone has painted a family name on every berth.',
  'My mother spent four years on the waiting list for a cabin with a window. What does a crossing cost where you live?',
  'Our apprentices have started asking for the run to your ports. I used to have to draw lots.',
  'The departure board is blank. At least let the porters tell the families when to come back.'
 ],
 Ivolan:[
  'A wall of star positions slides out of focus. The surveyor is recording the sound of your ship.',
  'There is a gap in the oldest song our pilots learn. Our charts put your sun in it.',
  'I heard a trainee singing your name for that star. You can keep a chart safe for centuries in a tune.',
  'Our pilots remember your stars even with the charts put away. I want them to come home.'
 ],
 Talve:[
  'A low rumble passes through the room. A train runs beneath the council floor every nine minutes.',
  'Under our gravity an empty carriage weighs as much as a house. We built the railway together. Who built your first port?',
  'We put your timetable alongside ours at the central station. People still stop to read it.',
  'There is room on the night train for everyone we can bring back. Tell me when it is safe to run it.'
 ],
 Osseth:[
  'The translator offers six names for the same person. The seventh arrives in the director’s own voice.',
  'This is the name I give to strangers. If we meet again, ask me which one my sister uses.',
  'My sister has a name for you now. In our family that makes a person a guest.',
  'My sister has asked me to remove your name from our door. I have waited for this call.'
 ],
 Valei:[
  'Out of shot, a second voice finishes the representative’s sentence in perfect time.',
  'We heard the pause before your greeting in a thousand rooms. Were you as nervous as we were?',
  'When I call your people friends, I can feel whole towns answering me.',
  'Every room on the network is quiet tonight. I would like to give them some good news.'
 ],
 Marnic:[
  'A glass bead drifts across the desk. The broker catches it and slides it into a worn wooden ledger.',
  'One bead for every house that risked a ship on our first crossing. How many would you put on the table?',
  'My youngest partner has put a bead down on the route to your world. It was her entire savings.',
  'I have to tell the port houses what happened to their ships. They will ask about the crews first.'
 ],
 Senovar:[
  'Several hundred voices fall silent. A single microphone lights up in the assembly.',
  'The assembly has allotted me one question. When two colonies disagree, who speaks for the people in transit?',
  'The galleries have asked that your reply be heard in full. Even the night shift stayed.',
  'The galleries are full of parents. I will read your answer to them myself.'
 ],
 Orris:[
  'The director adjusts a finger joint with a small brass key and sets it carefully beside the microphone.',
  'I made this hand when I was young. Three of my neighbours have improved it since. Who owns an idea on your world?',
  'My new wrist has your unit marks beside ours. It saves the apprentices a little arithmetic.',
  'The workers chose me to speak for them. They want a roll of names before we discuss compensation.'
 ],
 Cairren:[
  'A flight recorder in a salt-stained case sits in the place of honour behind the admiral.',
  'My first convoy came home by following a radio beacon meant for someone else. What would your pilots have done?',
  'One of my crews asked to carry your flag beside ours. I signed the request this morning.',
  'I have a whole drawer of unfinished letters to families. Give me a reason to put the pen down.'
 ],
 Aeclan:[
  'An archivist steps aside. Two images of the same star, taken centuries apart, hang in the air.',
  'Look closely at the fainter star. A student says it moved. I would value a second observation.',
  'The student who found the discrepancy has reserved a chair for your observer. It is the one with the best view.',
  'The observatory has closed its shutters. I had hoped we would spend tonight watching the sky together.'
 ],
 Orvete:[
  'Drops of condensation ring against a metal bowl. Beyond it, the cavern walls are covered in children’s maps.',
  'Our children have drawn a blue circle around your sun. Shall I tell them there is water there?',
  'The children have begun naming the tunnels after your stars. You would recognise half the way home.',
  'The children sleep in the lower galleries now. I want to tell them when they can come up.'
 ],
 Virell:[
  'A fine dust rises as a ceramic seal closes behind the delegate. A row of lights shifts from red to green.',
  'We kept a garden alive for eighty years in a room with no door. What did your first travellers take with them?',
  'There is a new room in the garden. The keepers want to know what grows near your home.',
  'Our keepers are sealing the inner rooms. There is still time to leave a passage open.'
 ],
 Lutrine:[
  'Water laps against the steps of the chamber. The speaker sets a recorder just above the tide line.',
  'My first map was a knot in a length of cord. It told me where the water came back. What did yours show?',
  'Our youngest navigators tie your ports into their charts now. Some have never seen your sky.',
  'The tide has turned twice while I waited for this call. Will the next crossing be safe?'
 ]
};
function polVoice25(r){
 const lines=polVoices25[r.race],d=G.culture18?.[r.id];
 if(r.war)return lines[3];
 if(d?.visit||d?.pledge||d?.proof?.kind===households18[r.race][0])return cultureWord18(r);
 if(r.request)return 'Your scientists have already solved a problem that has kept ours at work for years. May we read their notes?';
 if(r.ally||r.pact||r.trade!==null||r.research!==null)return lines[2];
 if(polStatus(G,r)<-10)return r.greeting;
 return lines[1]
}
function polFirstScene25(r){
 if(!r?.firstContact)return '';
 return '<section class="polFirst25" style="--envoy:'+esc(r.color)+'">'+racePortrait(r.race,168)+'<div>'+
  '<small>First contact · '+esc(G.stars[r.home].name)+' · '+sd10(r.firstContact)+'</small><h3>'+esc(r.person)+' · '+esc(r.name)+'</h3>'+
  '<p>'+esc(polVoices25[r.race][0])+'</p><blockquote>“'+esc(r.greeting)+'”</blockquote>'+
  (r.met?btn('Open talks','openAudience('+r.id+')','gold'):'<small>Channel closed</small>')+'</div></section>'
}
function polNav(current=''){
 const more=btn('Leaders','openLeaders()')+btn('Officers','openOfficers()')+
  (G.realm16?btn('Scanner reports','openExplore16()')+btn('Planetary operations','openRealms16()'):'')+(G.horizon18?cultureLink18():'');
 const available=current==='diplomacy';
 return '<div class="polNav21"><div class="barrow polnav">'+(available?'':btn('Diplomacy','openRaces()'))+
  (current==='council'?'':btn(G.council.pending?'Council in session':'Council','openCouncil()',G.council.pending?'gold':''))+
  (available?btn('Intelligence','openIntelligence()')+(G.epoch17?envoyLink17():'')+(G.realm16?btn('Foreign relations','openCourts16()'):''):'')+
  '<span class="credits">'+G.bc+' BC</span></div>'+polReveal21('Other services',(available?'':btn('Intelligence','openIntelligence()')+(G.epoch17?envoyLink17():'')+(G.realm16?btn('Foreign relations','openCourts16()'):''))+more,true)+'</div>'
}
function openRaces(){
 const active=G.rivals.filter(r=>r.met&&!r.eliminated16),missing=G.rivals.filter(r=>!r.met&&!r.firstContact&&!r.eliminated16).length;
 const dormant=G.rivals.filter(r=>r.eliminated16||!r.met&&r.firstContact);
 const priority=r=>r.request||r.invite||G.envoy17?.[r.id]?.appeal?4:r.firstContact===G.turn?3:r.war?2:0;
 const contacts=active.sort((a,b)=>priority(b)-priority(a)).map(r=>{
  const appeal=G.envoy17?.[r.id]?.appeal,petition=r.request||r.invite,first=G.turn===r.firstContact&&!r.war&&!r.lastTalk;
  const pending=r.request?'Technology request':r.invite?(POL_KINDS13[r.invite.kind]||'Treaty')+' proposal':appeal?'Formal protest':'';
  const remaining=(petition?.expires??appeal)-G.turn;
  const left=pending?' · '+remaining+(remaining===1?' turn left':' turns left'):'';
  const action=r.request?'Review request':r.invite?'Review proposal':appeal?'Review protest':r.war?'Review peace terms':first?'Answer hail':'Open talks';
  const channel=appeal&&!petition?'openEnvoy17':r.war?'openTreaty14':'openAudience';
  const extra=active.length===1?'<blockquote>“'+esc(first?r.greeting:polVoice25(r))+'”</blockquote>':'';
  return '<article class="polContact21" style="--envoy:'+esc(r.color)+'">'+racePortrait(r.race,176)+
   '<div><small class="polLoc25">'+esc(first&&!pending?'First contact':G.stars[r.home].name)+'</small><strong>'+esc(r.name)+'</strong>'+
   '<span class="polName25">'+esc(r.person)+'</span><small class="'+(r.war?'alarm10':pending?'credits':'')+'">'+esc(pending?pending+left:polTags(r))+'</small>'+extra+
   '<div class="polCall25">'+btn(action,channel+'('+r.id+')',pending||first?'gold':'')+
   '<span class="polStanding21" title="Standing" aria-label="Standing '+polSigned(polStatus(G,r))+'">'+polSigned(polStatus(G,r))+'</span></div></div></article>'
 }).join('');
 const records=dormant.map(r=>'<div class="polstat"><div><b>'+esc(r.firstContact?r.name:'Unidentified government')+'</b><small>'+esc(r.eliminated16?'Last colony lost on turn '+r.eliminated16:'Contact lost. Establish a closer port to reopen talks.')+'</small></div>'+(!r.eliminated16?polFleetButton14(r):'')+'</div>').join('');
 const empty='<section class="polQuiet25"><small>'+esc(G.stars[0].name)+' · Listening watch</small><h3>No open channels</h3><p class="polStory25">'+(dormant.length?'The duty officer leaves the receiver tuned to the last frequency.':'The night operator plays the recording twice. Just the pulse of a distant star, regular as a clock.')+'</p><p>Send a scout towards another government’s ships or settlements. A nearby colony or outpost keeps the channel open.</p>'+btn('Plan a scout route','openRoutes13()','gold')+'</section>';
 const summary=(active.length===1?'1 open channel':active.length+' open channels')+(missing?' · '+missing+' uncontacted':'');
 show('Diplomacy','<div class="polwrap polWork21 polDirectory25">'+polNav('diplomacy')+(contacts?'<div class="polContacts21'+(active.length>4?' polCrowded25':'')+'">'+contacts+'</div>':empty)+
  polReveal21('Closed channels',records)+'</div>',summary,active.length>1);
}
function polStaff(id,delta){
 if(!assignSpy(G,id,delta)){toast('That assignment has changed.');return}
 refreshMap();openIntelligence(id);
}
function chooseMission15(id,mode){
 if(!setMission15(G,id,mode))return toast('Choose a new mission for an assigned agent.');
 refreshMap();openIntelligence(id)
}
function shiftAgent15(id){
 const dest=polChoice25('agentTo15_'+id);
 if(!dest||!transferAgent15(G,id,Number(dest)))return toast('That assignment is no longer available.');
 refreshMap();openIntelligence(Number(dest))
}
function openIntelligence(selected=null){
 const met=G.rivals.filter(r=>r.met),n=polSpyCount(G),home=G.spies.home;
 const info='<div class="polstat"><div><b>Home service &nbsp; <span class="aqua">'+home+'</span></b><small>'+n+' agents on payroll · '+n+' BC / turn</small></div>'+btn('Colony construction','openBuild('+G.colonies[0].id+')','active',!!G.over||!!G.council.pending)+'</div>';
 const controls=met.map(r=>{
  const id=r.id,k=G.spies.foreign[id],locked=!polAllow(G,id),missing=polMissing(G,r).length,mode=spyMission15(G,id);
  const names={espionage:'Espionage',sabotage:'Sabotage',hide:'Hide'};
  const caption=G.epoch17?envoyCaption17(G,r):!k?'Assign an agent to select a mission.':mode==='hide'?'No operations while hidden. The team remains on payroll.':mode==='sabotage'?'Success reduces stored production across their colonies and costs 12 relations.':missing?'Success copies a missing discovery and costs 8 relations.':'No missing discoveries. Choose Hide to protect the team.';
  const missions=Object.entries(names).map(([key,name])=>btn(name,"chooseMission15("+id+",'"+key+"')",k&&mode===key?'active':'',locked||!k||mode===key)).join('');
  const destinations=met.filter(o=>o!==r&&(!G.epoch17||!envoyHeld17(G,o.id))).map(o=>[o.id,o.name]);
  const move=k&&destinations.length?'<div class="polMove15">'+polPicker25('agentTo15_'+id,'Transfer one agent',destinations)+btn('Move','shiftAgent15('+id+')','',locked)+'</div>':'';
  return '<section id="polAgents15_'+id+'" class="polStation15"><div class="polintel">'+racePortrait(r.race,52)+'<div><b style="color:'+r.color+'">'+esc(r.name)+'</b><small>'+missing+' advances missing from our archives</small></div><div class="barrow">'+btn('Recall','polStaff('+id+',-1)','',locked||!k)+'<strong class="aqua">'+k+'</strong>'+btn('Assign','polStaff('+id+',1)','',locked||!home||G.epoch17&&envoyHeld17(G,id))+(G.epoch17?envoyLink17(id):'')+btn('Report','openAudience('+id+',true)')+'</div></div><div class="polDuty15"><div class="barrow">'+missions+'</div><small>'+esc(caption)+'</small>'+move+'</div></section>';
 }).join('');
 const training=G.colonies.filter(c=>c.queue.includes('spy')).map(c=>esc(G.worlds[c.id].name));
 show('Intelligence','<div class="polwrap">'+polNav()+'<div class="box polbrief">'+info+'<p>Train a Spy for 100 PP. Home agents protect our archives. Each foreign team follows one order until recalled or reassigned.</p><div class="polBonus15"><span>Foreign missions <b>'+polSigned(G.epoch17?agentSkill17(G):polAbility15(G))+'%</b></span><span>Home defence <b>'+polSigned(G.epoch17?agentSkill17(G,true):polAbility15(G,true))+'%</b></span><span>Includes research <b>+'+polIntelBonus(G.tech)+'%</b></span></div><p class="sub">Active teams risk losing an agent and 10 relations. Check turn reports for results.</p>'+(training.length?'<p class="credits">Training at '+training.join(' · ')+'</p>':'')+'<h4>Foreign assignments</h4>'+(controls||'<p class="sub">Establish diplomatic contact to begin foreign assignments.</p>')+'</div></div>',home+' at home · '+(n-home)+' abroad');
 if(selected!==null)el10('polAgents15_'+selected)?.scrollIntoView({block:'nearest'});
}
// Radio rows keep the options visible. Previewing an option is a local UI
// change only. No money, discoveries or agents move until a command is signed.
function polPicker25(id,label,options,selected=null){
 if(!options.length)return '<small>'+esc(label)+' · None available</small>';
 const index=Math.max(0,options.findIndex(([value])=>value===selected));
 return '<fieldset class="polPicker25"><legend>'+esc(label)+'</legend><div>'+options.map(([value,text],i)=>
  '<label><input type="radio" name="'+esc(id)+'" value="'+esc(value)+'"'+(i===index?' checked':'')+'><span>'+esc(text)+'</span></label>').join('')+'</div></fieldset>'
}
function polChoice25(id){return document.querySelector('input[name="'+id+'"]:checked')?.value}
function polNegotiate(id,key,offer=null,ask=null){
 const mode=el10('polDesk25')?.dataset?.mode||'terms';
 if(!foreignAct(G,id,key,offer,ask)){toast('This proposal is no longer available.');return}
 refreshMap();if(G.over){doTurn10();return}
 openAudience(id,false,G.log[0].text,0,mode)
}
function polAction(r,key,label,description,end=null,endLabel='End agreement'){
 const active=!!end,reason=active?null:polTerms(G,r,key),cmd=active?end:key;
 const command=active?endLabel:key==='gift'?'Give 25 BC':key==='divert'?'Offer 35 BC':'Propose '+label.toLowerCase();
 return '<div class="polaction"><div><b class="'+(active?'aqua':'')+'">'+esc(label)+'</b><div class="sub">'+esc(description)+'</div>'+
 (reason?'<small class="polBlock25">'+esc(reason)+'</small>':'')+'</div>'+
 (reason?'':btn(command,"polNegotiate("+r.id+",'"+cmd+"')",active?'':'active',!polAllow(G,r.id),active?endLabel+' · '+label:command))+'</div>';
}
function polArt25(key){
 return typeof techArt25==='function'?techArt25(key,'polTechArt25'):''
}
function polOfferMarkup(r,key){
 const want=polCounter(G,r,key);
 const slab=(label,k)=>'<div class="polSpec25">'+polArt25(k)+'<div><small>'+label+'</small><b>'+esc(sciName(G,k))+'</b></div></div>';
 return '<div class="polSwap25">'+slab('You receive',key)+(want?slab('You share',want):'')+'</div>'+
 (want?'<small>Both sides keep the original. Relations +'+polEffect13(G,5)+'.</small>'+btn('Accept exchange',"polNegotiate("+r.id+",'swap','"+want+"','"+key+"')",'gold',!polAllow(G,r.id)):
 '<p class="credits">They decline. Try a less costly discovery or improve relations.</p>')
}
function polQuote(id,key,source){
 const r=G.rivals[id],panel=el10('polquote');
 if(!panel||!r?.met||!polMissing(G,r).includes(key))return;
 for(const b of el10('polList25').querySelectorAll('button'))b.setAttribute('aria-pressed',String(b===source));
 panel.innerHTML=polOfferMarkup(r,key)
}
function reviewExchange21(id,key){openAudience(id,false,'',0,'exchange',key)}
function polTechDeal(r,requested=null){
 if(polClosed13(G))return '<p class="sub">The Repulsive trait closes technology exchanges.</p>';
 const get=polMissing(G,r).sort((a,b)=>TECHS[a].cost-TECHS[b].cost),give=polOffers(G,r),why=polFatigue(G,r)?'The ambassador needs time before a new proposal.':r.exchange>G.turn?'The delegation returns next turn.':polStatus(G,r)<-15?'Relations are strained.':!get.length?'We know all the advances they can offer.':!give.length?'They already know all our applications.':'';
 if(why)return '<p class="sub">'+esc(why)+'</p>';
 const take=get.includes(requested)?requested:get[0];
 const offers=get.map(k=>'<button type="button" aria-pressed="'+(k===take)+'" onclick="'+esc("polQuote("+r.id+",'"+k+"',this)")+'">'+esc(sciName(G,k))+'</button>').join('');
 return '<div class="polDeal25"><div><small>Choose a discovery</small><div id="polList25">'+offers+'</div></div><div id="polquote" aria-live="polite">'+polOfferMarkup(r,take)+'</div></div>'
}
function polInvitation13(r,duration){
 if(!r.invite)return '';
 const {kind,expires}=r.invite,left=expires-G.turn;
 const terms=kind==='ally'?'Their charts reveal their colonies. Both empires can refuel at friendly ports.':kind==='pact'?'They will avoid your home system. Relations improve over time.':duration(kind);
 const why=polTerms(G,r,kind),locked=!polAllow(G,r.id);
 return '<section class="polrequest polinvite13"><small>Incoming proposal · '+left+' turn'+(left===1?'':'s')+' left</small><b>'+esc(POL_KINDS13[kind])+'</b><p>“'+esc(polMotive13(G,r,kind))+'”</p><div class="sub">'+esc(terms)+'</div><div class="barrow">'+btn(why||'Accept proposal',"polNegotiate("+r.id+",'"+kind+"')",'gold',locked||!!why)+btn('Decline',"polNegotiate("+r.id+",'declineInvite')",'',locked)+'</div><small>Declining or allowing this offer to expire has no penalty.</small></section>';
}
function polDemand13(r){
 if(!r.request)return '';
 const k=r.request.key,take=polBarter13(G,r),turns=r.request.expires-G.turn,locked=!polAllow(G,r.id);
 const bargain=take?'<div class="polcounter13"><b>Counteroffer</b><div class="sub">Give '+esc(sciName(G,k))+' for '+esc(sciName(G,take))+'. Both empires keep their own discovery. Relations +'+polEffect13(G,5)+'.</div>'+btn('Make exchange',"polNegotiate("+r.id+",'barter','"+k+"','"+take+"')",'active',locked)+'</div>':'';
 return '<section class="polrequest polinvite13"><small>Technology request · '+turns+' turn'+(turns===1?'':'s')+' left</small><b>'+esc(r.person)+' requests '+esc(sciName(G,k))+'</b><div class="sub">Share for +'+polEffect13(G,14)+' relations, decline for '+polEffect13(G,-8)+' or leave unanswered for −4.</div><div class="barrow">'+btn('Share knowledge',"polNegotiate("+r.id+",'share')",'gold',locked)+btn('Decline',"polNegotiate("+r.id+",'refuse')",'',locked)+'</div>'+bargain+'</section>';
}
function polAudiencePanel(r,mode='terms',requested=null){
 if(r.war)return '<section class="polLead21"><h3>At war</h3><p>Trade and research agreements have ended. A peace treaty would begin a ten-turn ceasefire.</p>'+
  '<div class="barrow">'+btn('Review peace terms','openTreaty14('+r.id+')','gold')+polFleetButton14(r)+'</div></section>';
 if(mode==='exchange')return polTechDeal(r,requested);
 if(mode==='visits'){
  const visit=G.horizon18&&!polClosed13(G)?'<div class="polaction"><div><b>'+esc(stateVisits18[cultureDoctrine18(G,r)][0])+'</b><div class="sub">“'+esc(cultureWord18(r))+'”</div></div>'+cultureLink18(r.id)+'</div>':'';
  return visit+polAction(r,'gift','Quick gift','Give 25 BC for '+polSigned(polEffect13(G,10))+' relations.')+
   (polCanDivert(G,r)?polAction(r,'divert','Redirect their ship','Offer 35 BC to redirect their ship from '+polTargetName(G,r)+'.'):'')+
   '<div class="barrow">'+btn('Gifts & tribute','openGifts15('+r.id+')')+(G.epoch17?industryLink17(r.id):'')+'</div>'
 }
 const duration=k=>{
  const t=polTreaty(G,r,k),unit=k==='trade'?' BC':' RP';
  return (t.remains?'−'+t.startup+' BC / turn for '+t.remains+(t.remains===1?' turn, then ':' turns, then '):'')+'+'+t.output+unit+' / turn at current populations.';
 };
 const locked=polClosed13(G);
 const agreements=locked?[]:[
  ['trade','Trade treaty',duration('trade'),r.trade!==null?'endTrade':null],
  ['research','Research treaty',duration('research'),r.research!==null?'endResearch':null],
  ...(!r.ally?[['pact','Non-aggression pact','Their settlers avoid our home system. Shared borders no longer cause disputes.',r.pact?'endPact':null]]:[]),
  ['ally','Alliance','Share charts and refuelling rights. Other rulers take this commitment into account.',r.ally?'endAlliance':null],
  ...(!G.balance19&&G.opponents===1?[['union','Charter of Union','Unite both governments. Requires an alliance, mature agreements and +65 relations.',null]]:[])
 ];
 const incoming=polDemand13(r)+polInvitation13(r,duration);
 const rest=polFatigue(G,r);
 const note=locked?'Our traits limit negotiations to gifts, frontier claims and peace.':rest?'The ambassador returns in '+rest+(rest===1?' turn.':' turns.'):'';
 const terms=agreements.filter(([k])=>k!==r.invite?.kind).map(row=>polAction(r,...row)).join('');
 return incoming+(note?'<p class="credits">'+esc(note)+'</p>':'')+terms+
  (locked?btn('Gifts & tribute','openGifts15('+r.id+')'):'')
}
function polReport(r,tab=0){
 const labels=SCI_AREAS.map(([label])=>label);
 const nav=[0,1,2,3].map(i=>btn(labels[2*i]+' · '+labels[2*i+1],"openAudience("+r.id+",true,'',"+i+")",tab===i?'active':'')).join('');
 const fields=[2*tab,2*tab+1].map(a=>{
  const keys=r.tech.filter(k=>TECHS[k].area===a).sort((x,y)=>TECHS[x].tier-TECHS[y].tier);
  return '<div><h4>'+esc(labels[a])+'</h4>'+(keys.map(k=>'<div class="'+(G.tech.includes(k)?'sub':'aqua')+'">'+esc(sciName(r,k))+'</div>').join('')||'<div class="sub">No advances recorded.</div>')+'</div>';
 }).join('');
 const rows=Object.keys(r.pops).filter(i=>G.stars[G.worlds[i].sys].known).map(i=>btn(G.worlds[i].name,'openSystem('+G.worlds[i].sys+')'));
 const note=G.log.filter(e=>e.kind==='contact'&&e.title.startsWith(r.name+' · ')).slice(0,5);
 const b=polIncome(G,r),scope=r.target!==null&&G.stars[G.worlds[r.target].sys].known;
 return '<div class="polbrief"><h3>Intelligence report</h3>'+(G.epoch17?envoyBrief17(r.id)+industryLink17(r.id):'')+'<div class="polstat"><b>'+esc(polTags(r))+'</b><span class="aqua">'+polSigned(b.bc)+' BC &nbsp; '+polSigned(b.rp)+' RP / turn</span></div><p>Home system &nbsp; <b>'+esc(G.stars[r.home].name)+'</b> · '+Object.keys(r.pops).length+' colonies</p><b>Charted settlements</b><div class="barrow">'+(rows.join('')||'<span class="sub">No surveyed colonies.</span>')+'</div>'+(scope?'<p class="credits">Ship bound for '+esc(polTargetName(G,r))+' · '+(r.eta-G.turn)+' turns</p>':'')+'<h4>Known technology · '+r.tech.length+' advances</h4><p class="sub">Turquoise marks '+polMissing(G,r).length+' advances missing from our archives. Agents abroad &nbsp; '+G.spies.foreign[r.id]+(G.spies.foreign[r.id]?' · '+spyMission15(G,r.id):'')+'.</p><div class="barrow poltabs">'+nav+'</div><div class="polfields">'+fields+'</div><h4>Recent communications</h4>'+note.map(e=>'<p><b>'+(3500+(e.turn-1)/10).toFixed(1)+' &nbsp; '+esc(e.title.slice(r.name.length+3))+'</b><br>'+esc(e.text)+'</p>').join('')+'</div>';
}
function openAudience(id,report=false,reply='',tab=0,mode='terms',requested=null){
 const r=G.rivals[id];if(!r?.met){openRaces();return}
 const disposition=G.horizon18?dispositions18[cultureTemper18(G,r)][0]:r.temperament;
 if(report)mode='report';else if(r.war||!['terms','exchange','visits'].includes(mode))mode='terms';
 const first=G.turn===r.firstContact&&!r.war&&!r.lastTalk&&!reply;
 const lines=polVoices25[r.race];
 const signal=G.stars[r.home].name+'  ·  '+(first?'First contact':'Contact since '+sd10(r.firstContact));
 const face='<aside class="polFace25"><div class="polScreen25">'+racePortrait(r.race,320)+
  '<div><small>'+esc(signal)+'</small><h3>'+esc(r.person)+'</h3></div></div>'+
  '<div class="polFaceMeta25"><small>'+esc(disposition+' · '+baseGov13(r))+'</small>'+polRelation(r)+'<div>'+esc(polTags(r))+'</div></div></aside>';
 const intro='<div class="polVoice25">'+(first?'<p>'+esc(lines[0])+'</p>':'')+
  '<blockquote>“'+esc(first?r.greeting:polVoice25(r))+'”</blockquote></div>';
 const item=(key,label,cmd)=>'<button type="button" aria-pressed="'+(mode===key)+'" onclick="'+esc(cmd||"openAudience("+id+",false,'',0,'"+key+"')")+'">'+esc(label)+'</button>';
 const tabs='<nav class="polTabs25" aria-label="Audience topics">'+item('terms',r.war?'Peace':'Treaties')+
  (r.war?'':(polClosed13(G)?'':item('exchange','Exchange'))+item('visits','Visits & gifts')+item('borders','Borders','openTreaty14('+id+')'))+
  item('report','Intelligence','openAudience('+id+',true)')+'</nav>';
 const heading='<div class="barrow polTop25">'+btn('All contacts','openRaces()')+
  (G.epoch17?envoyLink17(id):'')+btn(G.council.pending?'Council in session':'Council','openCouncil()',G.council.pending?'gold':'')+
  '<span class="credits">'+G.bc+' BC</span></div>';
 const statement=reply?'<p class="polResult21" role="status">'+esc(reply)+'</p>':'';
 const content=report?polReport(r,tab):polAudiencePanel(r,mode,requested);
 show(r.name,'<div class="polwrap polWork21 polAudience25" style="--envoy:'+esc(r.color)+'">'+heading+
  '<div class="polTheatre25">'+face+'<div id="polDesk25" data-mode="'+mode+'">'+(report||r.invite&&mode==='terms'?'':intro)+tabs+statement+content+'</div></div></div>',report?'Intelligence':first?'First contact':'Diplomatic audience',true);
 if(mode==='exchange'&&requested){
  const target=el10('polList25')?.querySelector('button[aria-pressed=true]');
  if(target)target.parentElement.scrollTop=target.offsetTop-target.parentElement.offsetTop;
 }
}
function polLeaderAction(id,cmd,sys){
 const worked=cmd==='hire'?hireLeader(G,id):cmd==='assign'?assignLeader(G,id,sys):cmd==='dismiss'?polDismiss(G,id):false;
 if(!worked){toast('That appointment is unavailable.');return}
 refreshMap();openLeaders(id);
}
function polLeaderEffect(d,l){
 const k=d[5],n=d[6]+polPromotion(l,G);
 return k==='trade'?'+'+n+' BC per mature trade treaty.':k==='standing'?'+'+n+' standing with every empire.':'+'+n+'% '+({foodPct:'food from farmers',ppPct:'production from workers',rpPct:'research from scientists',growthPct:'natural growth',bcPct:'population taxes'})[k]+' in the assigned system.';
}
function openLeaders(selected=null,confirmId=null){
 if(G.epoch17)return openLeader17('c',selected);
 const roster=G.leaders.filter(l=>l.hired||polLeaderReady(G,l)).sort((a,b)=>Number(b.hired)-Number(a.hired));
 const count=G.leaders.filter(l=>l.hired).length,locked=!!(G.council.pending||G.over);
 const l=roster.find(z=>z.id===selected)||roster[0];
 const list=roster.map(row=>{
  const d=polLeaders[row.id],place=row.sys===null?'Available for orders':G.stars[row.sys].name+(row.arrival>G.turn?' · en route':'');
  return '<button class="polmember '+(l===row?'active':'')+'" onclick="openLeaders('+row.id+')">'+racePortrait(d[1],60)+'<span><b>'+d[0]+'</b><small>'+d[2]+'</small><small>'+(row.hired?esc(place):'Offer · '+(row.until+1-G.turn)+' turns')+'</small></span></button>';
 }).join('');
 let detail='<div class="box polbrief">No candidates are waiting. New arrivals will be announced in the turn report.</div>';
 if(l){
  const i=l.id,d=polLeaders[i],pay=d[4]+' BC / turn',price=(l.hired?0:heroCost15(G,l.id))+' BC',spots=[...new Set(G.colonies.map(c=>G.worlds[c.id].sys))];
  const status=l.sys===null?'Awaiting a post':(l.arrival>G.turn?'Travelling to ':'In office at ')+G.stars[l.sys].name+(l.arrival>G.turn?' · '+(l.arrival-G.turn)+' turns':'');
  const works=spots.map(sys=>{
   const n=G.colonies.filter(c=>G.worlds[c.id].sys===sys).length,other=G.leaders.find(a=>a.sys===sys&&a.hired);
   return '<div class="polaction"><span><b>'+esc(G.stars[sys].name)+'</b><small>'+n+(n===1?' colony':' colonies')+(other?' · '+polLeaders[other.id][0]:'')+'</small></span>'+btn(other?'Occupied':sys===0?'Assign now':'Assign · '+polTravel(G,l,sys)+' T',"polLeaderAction("+i+",'assign',"+sys+")",'',!!other||l.arrival>G.turn||locked)+'</div>';
  }).join('');
  const no=!l.hired&&G.bc<heroCost15(G,l.id)?'Insufficient funds':count>=4?'Roster full':'';
  const actions=l.hired?'<div class="polstat"><b>'+esc(status)+'</b>'+btn('Dismiss','openLeaders('+i+','+i+')','',locked)+'</div>'+(confirmId===i?'<div class="polrequest">Release '+d[0]+' and lose all benefits?<div class="barrow">'+btn('Release',"polLeaderAction("+i+",'dismiss')",'danger',locked)+btn('Keep','openLeaders('+i+')')+'</div></div>':'')+'<div class="sub">One governor per system. Bonuses start on arrival and end immediately on reassignment.</div>'+works:'<div class="barrow">'+btn(no||'Hire for '+price,"polLeaderAction("+i+",'hire')",'gold',!!no||locked)+'<span class="sub">Offer expires in '+(l.until+1-G.turn)+' turns.</span></div>';
  detail='<div class="box polbrief"><div class="polbio">'+racePortrait(d[1],118)+'<div><h3>'+d[0]+'</h3><span class="credits">'+d[2]+' · '+pay+'</span><p>“'+d[8]+'”</p></div></div><p class="aqua">'+polLeaderEffect(d,l)+'</p><p class="sub">'+l.xp+' turns in office · '+(l.xp>=200?'Highest rank':'Next promotion in '+(50-l.xp%50)+' turns of service')+'</p>'+actions+'</div>';
 }
 show('Colony leaders','<div class="polwrap">'+polNav()+'<div class="polleaders"><div class="polroster">'+list+'</div>'+detail+'</div></div>',count+' of 4 appointments');
}
function polDecision(action){
 const ok=typeof action==='boolean'?resolveCouncil(G,action):castVote(G,action);
 if(!ok){toast('This ballot has closed.');return}refreshMap();openCouncil();
}
function polDelegate(id){return id==='me'?empireName13(G):(G.rivals[id].met||G.council.pending||G.council.previous)?G.rivals[id].name:'Unknown empire'}
function polVoteName(id){return id===null?'Abstain':polDelegate(id)}
function councilForecast22(){
 const seats=polSeats(G),nominees=seats.slice(0,2).map(row=>row.id);
 const us=nominees.includes('me'),delegates=seats.filter(row=>row.id!=='me'&&G.rivals[row.id].met);
 const rows=delegates.map(({id})=>{
  const r=G.rivals[id],mandate=councilMandate22(G,r);
  let note=mandate.reason;
  if(nominees.includes(id))note='This delegation would stand for election.';
  else if(us&&!note){
   const vote=councilVote22(G,id,...nominees,mandate);
   note=vote==='me'?'Likely to support us.':vote===null?'Likely to abstain. Improve the partnership or finish a preferred state visit.':'Leaning toward the other candidate.';
  }
  return '<p><strong>'+esc(r.name)+'</strong> · '+esc(note||'Cooperation requirements met.')+'</p>';
 }).join('');
 return rows?polReveal21('Forecast the next ballot',
  '<p class="sub">'+(us?'Based on current nominees and agreements.':'Our population must place us among the two largest delegations.')+'</p>'+rows):'';
}
function openCouncil(){
 const c=G.council,p=c.pending||c.previous,rows=p?.ballot||polSeats(G),total=rows.reduce((n,row)=>n+row.votes,0),threshold=Math.ceil(total*2/3);
 const count=polSystems(G),needed=Math.ceil(G.stars.length*2/3);
 const delegatesLeft=1+G.rivals.filter(r=>!r.eliminated16).length;
 let note=G.balance19&&G.opponents===1&&!G.over?'Two governments remain. Win at Drift Relay or become the last surviving empire.':G.over?G.over.text:G.opponents===1&&polClosed13(G)?'The Council needs three empires and the Repulsive trait rules out a negotiated union. An expedition to Drift Relay can still end the campaign.':G.opponents===1?'The Council needs three empires. A bilateral Charter of Union is available in Races once both treaties mature, the two empires are allied and relations reach +65.':c.pending?c.pending.decided?'The other governments await your reply. Refusal ends all agreements with the winning bloc and costs 35 standing with each supporter.':'The ballot is open. Cast all your votes for a nominee, or abstain.':c.previous?'The last session is recorded below. Next meeting in '+(c.next-G.turn)+' turns.':'The Council convenes when '+needed+' of '+G.stars.length+' star systems are settled. '+count+' systems are currently occupied.';
 if(G.frontier22){
  if(!G.over&&delegatesLeft<3)note='Two governments remain. Council elections need three. See Empire for the remaining victory conditions.';
  else if(c.pending?.decided)note+=' The winning bloc also suspends new treaty talks for twelve turns.';
  else if(!G.over)note+=' Delegates consider mature joint treaties, a pact and either a completed state visit or credible allied protection. Delegates can abstain.';
 }else if(G.balance19&&G.opponents>1)note+=' Delegates can abstain. Long ties, recent visits and credible protection help. Alliances with their rivals can cost you support.';
 let actions='';
 if(c.pending&&!p.decided){
  actions=p.nominees.map(id=>'<div class="polCandidate25">'+racePortrait(id==='me'?G.race:G.rivals[id].race,76)+btn('Vote for '+polDelegate(id),'polDecision('+(id==='me'?"'me'":id)+')','gold')+'</div>').join('')+btn('Abstain','polDecision(null)');
 }else if(c.pending)actions=btn('Accept their rule','polDecision(true)','gold')+btn('Remain independent','polDecision(false)','danger');
 const visible=rows.filter(row=>row.id==='me'||p||G.rivals[row.id].met);
 const unknown=rows.length-visible.length;
 const delegates=visible.map(row=>{
  const id=row.id,profile=id==='me'?G.race:G.rivals[id].race;
  const pick=p?.decided?polVoteName(row.choice):p?.nominees.includes(id)?'Nominee':'';
  return '<div class="poldelegate">'+racePortrait(profile,56)+'<strong>'+esc(polDelegate(id))+'</strong><span class="sub">'+(row.pop/1000).toFixed(1)+' M</span><span class="credits">'+row.votes+'</span><span class="aqua">'+esc(pick)+'</span></div>';
 }).join('')+(unknown?'<p class="polUnknown25">'+unknown+' '+(unknown===1?'delegation has':'delegations have')+' no open channel. Their seats will be announced at the first ballot.</p>':'');
 const chamber=!p&&delegatesLeft>=3&&!G.over?'<div class="polQuorum25"><div><b>'+count+' / '+needed+'</b><small>Settled systems needed for the first ballot</small></div><progress aria-label="Progress towards the first ballot" max="'+needed+'" value="'+Math.min(count,needed)+'"></progress></div>':'';
 const tally=p?.decided?'<div class="polrequest"><b>'+(p.winner===null?'No majority':esc(polDelegate(p.winner))+' elected')+'</b> · '+esc(polDelegate(p.nominees[0]))+' '+p.votes[0]+' · '+esc(polDelegate(p.nominees[1]))+' '+p.votes[1]+' · Abstained '+p.votes[2]+'</div>':'';
 show('Systems Assembly','<div class="polwrap polWork21">'+polNav('council')+'<div class="polcouncil box">'+chamber+'<p>'+esc(note)+'</p>'+tally+
 (actions?'<div class="barrow polBallot21">'+actions+'</div>':'')+
 '<div class="poldelegate polheads"><span></span><span>Delegation</span><span>Population</span><span>Votes</span><span>'+(p?.decided?'Ballot':'')+'</span></div>'+delegates+
 '<p class="sub">'+(p?'Turn '+(3500+(p.turn-1)/10).toFixed(1)+' · '+total+' votes · '+threshold+' required for a two-thirds majority.':G.opponents===1?'Two empires are present.':'One vote per ten million whole residents, rounded up. The largest two delegations stand for election.')+'</p>'+
 (G.frontier22&&!c.pending&&!G.over&&delegatesLeft>=3?councilForecast22():'')+'</div></div>',c.pending?'Session in progress':c.previous?'Last ballot':'Delegations');
}
function polOfficerOrder(id,key,ship=null){
 if(!polOfficer(G,id,key,ship)){toast('That appointment is unavailable.');return}
 refreshMap();openOfficers(id);
}
function openOfficers(selected=0,confirmId=null){
 if(G.epoch17)return openLeader17('o',selected);
 const available=G.officers.filter(o=>polCaptains[o.id][4]<=G.turn),o=available.find(row=>row.id===selected)||available[0];
 const locked=!!(G.over||G.council.pending),count=G.officers.filter(o=>o.hired).length;
 const list=available.map(a=>{
  const d=polCaptains[a.id],f=a.ship===null?null:polBerth(G,a.ship);
  const status=!a.hired?'Available · '+polFee13(G,d[2])+' BC':!f?'Awaiting orders':f.name+(a.arrival>G.turn?' · en route':G.ships.includes(f)?'':' · refitting');
  return '<button class="polmember '+(a===o?'active':'')+'" onclick="openOfficers('+a.id+')">'+racePortrait(d[1],60)+'<span><b>'+esc(d[0])+'</b><small>'+esc(status)+'</small></span></button>';
 }).join('');
 const i=o.id,d=polCaptains[i],price=polFee13(G,d[2]),enroute=o.arrival>G.turn;
 const ships=G.ships.filter(f=>f.type==='scout').map(f=>{
  const current=G.officers.find(a=>a.ship===f.id);
  const where=f.underway?'In transit':G.stars[f.sys].name;
  const text=current?(current===o?'Assigned':polCaptains[current.id][0]):f.underway?'In transit':f.sys===0?'Assign now':'Assign · 5 T';
  return '<div class="polaction"><div><b>'+esc(f.name)+'</b><small>'+esc(dockShipLabel(f))+' · '+esc(where)+'</small></div>'+btn(text,"polOfficerOrder("+i+",'assign',"+f.id+")",'',!!current||f.underway||enroute||locked)+'</div>';
 }).join('');
 const hire=btn(G.bc<price?'Insufficient funds':'Hire for '+price+' BC',"polOfficerOrder("+i+",'hire')",'gold',locked||G.bc<price);
 const dismiss=confirmId===i?'<div class="barrow">'+btn('Release '+d[0],"polOfficerOrder("+i+",'dismiss')",'danger',locked)+btn('Keep','openOfficers('+i+')')+'</div>':btn('Dismiss','openOfficers('+i+','+i+')','',locked);
 const detail='<div class="box polbrief"><div class="polbio">'+racePortrait(d[1],108)+'<div><h3>'+esc(d[0])+'</h3><p class="credits">'+d[3]+' BC / turn · '+o.xp+' turns of service</p><p class="aqua">+'+(o.xp>=100?2:1)+' command point'+(o.xp>=100?'s':'')+' while on duty.</p></div></div><p class="sub">One officer per ship. Officers join immediately at the capital or after five turns elsewhere. At 100 turns of service their bonus doubles. A refit suspends the bonus.</p>'+(o.hired?dismiss+(enroute?'<p class="credits">Arrives in '+(o.arrival-G.turn)+' turns.</p>':'')+'<h4>Commissioned ships</h4>'+(ships||'<p class="sub">Build a scout or commission a design in a colony.</p>'):hire)+'</div>';
 show('Ship officers','<div class="polwrap">'+polNav()+'<div class="polleaders"><div class="polroster">'+list+'</div>'+detail+'</div></div>',count+' of 4 officers · +'+polOfficerCP(G)+' CP');
}

// The embassy quotes a whole system. Selection and quoted discounts remain
// local to this window. Only a signed proposal can change ownership.
function polFleetButton14(r){
 return r.war||r.met&&visiblePatrol14(G,r)?btn('Fleet','openBorder14('+r.id+')'):'';
}
function polFrontier14(r){
 const n=sharedSystems14(G,r).length,pressure=borderPressure14(G,r);
 const details=r.war?'Talks can lift blockades and set a ceasefire.':n?n+' shared system'+(n>1?'s':'')+(r.pact?' protected by treaty.':pressure?' · −'+pressure+' relations':' · Disputes are building.'):G.generation20?'Review borders and treaty terms.':'Discuss the transfer of a system or review war terms.';
 return '<div class="polstat"><div><b class="'+(r.war?'credits':'aqua')+'">'+esc(polTags(r))+'</b><small>'+details+'</small></div><div class="barrow">'+btn(r.war?'Peace terms':'Borders','openTreaty14('+r.id+')',r.war?'gold':'active')+polFleetButton14(r)+'</div></div>';
}
function signTreaty14(id,action,wid=null,tech=null){
 const r=G.rivals[id],ok=action==='war'?declareWar14(G,r):action==='peace'?acceptPeace14(G,r,wid):action==='gift'?foreignAct(G,id,'gift'):action==='buy'&&buyColony14(G,r,wid,tech);
 if(!ok){toast('The terms have changed. Review the current offer.');return}
 refreshMap();
 if(wid!==null){openSystem(G.worlds[wid].sys,wid);toast(G.log[0].text)}
 else if(action==='gift')openTreaty14(id);
 else openAudience(id,false,G.log[0].text);
}
function polSystemsForSale14(r){
 const result=new Map();
 for(const wid of Object.keys(r.pops).map(Number)){
  const sys=G.worlds[wid].sys;
  if(!result.has(sys)&&grantWorlds14(G,r,wid).length)result.set(sys,wid);
 }
 return result;
}
function polGrantPanel14(r,wid,tech){
 if(G.generation20&&!r.war){
  const known=flags14(G,r).filter(i=>G.stars[i].known);
  const holdings='<div class="barrow">'+known.map(i=>btn(G.stars[i].name,'openSystem('+i+')')).join('')+'</div>';
  return '<p>Populated systems change hands through occupation or a negotiated wartime settlement.</p><p>To request territory in a ceasefire, capture a colony first and then blockade the system you want to claim with an armed fleet.</p>'+
   (known.length?'<div class="polPorts25">'+holdings+'</div>':'');
 }
 const options=polSystemsForSale14(r),sel=options.get(G.worlds[wid]?.sys)??options.values().next().value;
 if(!options.size)return '<p class="sub">Only their capital or uncharted colonies remain. Survey their other settlements to negotiate a system transfer.</p>';
 const sys=G.worlds[sel].sys,star=G.stars[sys],worlds=grantWorlds14(G,r,sel);
 const picks='<div class="barrow">'+[...options].map(([k,i])=>btn(G.stars[k].name,'openTreaty14('+r.id+','+i+')',k===sys?'active':'')).join('')+'</div>';
 const residents=worlds.reduce((a,i)=>a+r.pops[i],0);
 let html=picks+'<div class="polstat"><div><b>'+esc(star.name)+' · '+worlds.length+' '+(worlds.length===1?'colony':'colonies')+'</b><small>'+(residents/1000).toFixed(3)+' million '+esc(r.name)+' in all</small></div>'+btn('View system','openSystem('+sys+','+sel+')')+'</div>';
 for(const i of worlds){
  const w=G.worlds[i];
  html+='<div class="polworld14">'+planetIcon(w,40)+'<div><b>'+esc(w.name)+'</b><small>'+esc(w.size)+' '+esc(w.climate)+' · '+esc(w.mineral)+' · '+esc(w.gravity)+' gravity'+(w.special?' · '+esc(w.special):'')+'</small></div><span>'+(r.pops[i]/1000).toFixed(3)+' M</span></div>';
 }
 html+='<small>All their colonies here change hands together. Other empires keep their worlds.</small>';
 if(r.war){
  const q=peaceQuote14(G,r,sel);
  return html+'<div class="polsettle14"><b>Request this system for peace</b><p>'+(q.reason?esc(q.reason)+'.':'Signing ends the war and places these colonies and their residents under your government.')+'</p>'+btn('Sign peace · Receive '+star.name,"signTreaty14("+r.id+",'peace',"+sel+")",'gold',!!q.reason)+'</div>';
 }
 const keys=polTrade13(G,r);
 if(!keys.includes(tech))tech=null;
 const q=colonyQuote14(G,r,sel,tech),short=q.cost-G.bc;
 const select=keys.length&&q.price?'<label>Include a copy of a discovery<select aria-label="Technology offered" onchange="openTreaty14('+r.id+','+sel+',this.value||null)"><option value="">BC only</option>'+keys.map(k=>'<option value="'+esc(k)+'"'+(k===tech?' selected':'')+'>'+esc(sciName(G,k))+' · −'+colonyQuote14(G,r,sel,k).credit+' BC</option>').join('')+'</select></label>':'';
 const offer=q.price?'<h4>'+(tech?'Counteroffer':'Asking price')+' · '+q.cost+' BC</h4>'+(tech?'<p>Share '+esc(sciName(G,tech))+' to reduce the '+q.price+' BC price by '+q.credit+' BC. You keep your copy.</p>':''):'';
 const reason=q.reason||(short>0?'Treasury short by '+short+' BC':'');
 const gift=polStatus(G,r)<0&&!polClosed13(G)&&!polTerms(G,r,'gift')?btn('Give 25 BC · +'+polEffect13(G,10),"signTreaty14("+r.id+",'gift')"):'';
 return html+'<div class="polsettle14">'+select+offer+(reason?'<p>'+esc(reason)+'.</p>':'')+'<div class="barrow">'+(q.price?btn('Accept · Pay '+q.cost+' BC',"signTreaty14("+r.id+",'buy',"+sel+","+JSON.stringify(tech)+")",'gold',!!reason):'')+gift+'</div></div>';
}
function openTreaty14(id,wid=null,tech=null,confirmWar=false){
 const r=G.rivals[id];if(!r?.met){openRaces();return}
 const shared=sharedSystems14(G,r),pressure=borderPressure14(G,r),left=truceLeft14(G,r);
 const links=shared.map(i=>btn(G.stars[i].name,'openSystem('+i+')')).join('');
 const desc=!shared.length?'Our colonies occupy separate systems.':r.war?'Our colonists share these systems.':r.pact?'Our pact prevents disputes in these systems.':'Shared borders cost '+pressure+' relations. Each shared system costs up to 5 over time, to a total of 15. A non-aggression pact clears this penalty.';
 const back=btn('Audience','openAudience('+id+')')+polFleetButton14(r);
 let panel='';
 if(r.war){
  const q=peaceQuote14(G,r),short=q.cost-G.bc;
  const offer=q.reason?q.reason+'.':q.cost?'They ask for '+q.cost+' BC. That sum falls by 5 BC per turn.'+(short>0?' You need '+short+' more BC.':''):'They are ready to make peace without payment.';
  panel='<h4>Peace treaty</h4><p>'+esc(offer)+'</p><small>Peace lifts our blockades and protects both sides for ten turns. Former agreements stay closed.</small><div class="barrow">'+btn(q.cost?'Sign peace · Pay '+q.cost+' BC':'Sign peace',"signTreaty14("+id+",'peace')",'gold',!!q.reason||short>0)+'</div>';
 }else if(left)panel='<h4>Ceasefire · '+left+' turn'+(left===1?'':'s')+' left</h4><p>Neither side can declare war before turn '+r.truceUntil+'. Peace continues after that unless someone declares war.</p>';
 else{
  const issue=warIssue14(G,r);
  panel=confirmWar?'<div class="polrequest"><b>Declare war on the '+esc(r.name)+'?</b><p>All agreements and refuelling rights will end.'+(r.pact?' Breaking our '+(r.ally?'alliance':'pact')+' will leave deeper resentment.':'')+' Peace talks will close for two turns.</p><div class="barrow">'+btn('Confirm war',"signTreaty14("+id+",'war')",'danger',!!issue)+btn('Cancel','openTreaty14('+id+')')+'</div></div>':'<h4>Declaration of war</h4><small>Ends treaties and allows blockades. You will review the declaration first.</small><div class="barrow">'+btn('Declare war…','openTreaty14('+id+',null,null,true)','danger',!!issue,issue)+'</div>';
 }
 const head='<div class="polstat">'+racePortrait(r.race,72)+'<div><b style="color:'+r.color+'">'+esc(r.person)+'</b><small>'+esc(polTags(r))+'</small></div><div class="barrow">'+back+'</div></div>';
 const info='<section class="polLead21">'+head+polRelation(r)+panel+'</section>';
 const terms=polReveal21(r.war?'Request a territory in the peace treaty':'Territorial terms',polGrantPanel14(r,wid,tech),false,wid!==null);
 show(r.name+' · Borders','<div class="polwrap polWork21">'+polNav()+info+
  polReveal21('Shared borders','<p>'+esc(desc)+'</p>'+(links?'<div class="barrow">'+links+'</div>':''))+terms+'</div>',r.war?'Peace negotiations':'Borders');
}

// The audience shows a fresh financial forecast each time an offer changes.
// Only a clicked acceptance reaches the simulation.
function sendGift15(id,action,value=null){
 if(!foreignAct(G,id,action,value))return toast('These terms are no longer available. Check the embassy and treasury.');
 refreshMap();openGifts15(id,G.log[0].text)
}
function giftDiscovery15(id){
 const key=polChoice25('giftTech15');
 if(key)sendGift15(id,'giftTech',key)
}
function openGifts15(id,reply=''){
 const r=G.rivals[id];if(!r?.met)return openRaces();if(r.war)return openTreaty14(id);
 const tech=polTrade13(G,r),b=ecTurnForecast(G),net=b.income-(b.foreign.tribute15||0);
 const cash=[25,50,100].map(n=>{
  const issue=polGiftIssue15(G,r,'giftCash',n);
  return btn('Give '+n+' BC',"sendGift15("+id+",'giftCash',"+n+")",'',!!issue,issue||'Relations +'+polGiftEffect15(G,'giftCash',n))
 }).join('');
 const giftLock=polGiftIssue15(G,r,'giftCash',25),why=giftLock&&giftLock!=='Insufficient funds'?giftLock:'';
 const discovery=tech.length?'<div class="polMove15">'+polPicker25('giftTech15','Give a discovery',tech.map(k=>[k,sciName(G,k)+' · +'+polGiftEffect15(G,'giftTech',k)]))+btn('Give a copy','giftDiscovery15('+id+')','active',!!why)+'</div><small>You keep the original. The number beside each discovery is its diplomatic value.</small>':'<p class="sub">They already know all our discoveries.</p>';
 const gifts='<section class="box polbrief"><h3>One-time gift</h3><div class="barrow">'+cash+'</div>'+discovery+'<p class="'+(why?'credits':'sub')+'">'+esc(why||'Either gift starts a ten-turn wait before the next one.')+'</p></section>';
 const header='<div class="polOfferHead15">'+racePortrait(r.race,72)+'<div><h3>'+esc(r.name)+'</h3>'+polRelation(r)+'</div><div><b class="credits">'+G.bc+' BC</b><small>'+polSigned(b.income)+' BC / turn</small></div></div>';
 let terms='';
 if(r.tribute15){
  const t=r.tribute15,row=b.foreign.payments15.find(o=>o.id===id);
  const accrued=t.remainder/200;
  terms='<b class="aqua">'+(t.rate>0?'They pay us ':'We pay them ')+Math.abs(t.rate)+'% each turn</b><small>Signed on turn '+t.since+'</small>'+
   '<div class="polLedger15">'+[['Income used',row.base],['Next transfer',polSigned(row.amount)],['Fraction carried',accrued],['Paid to date',t.paid]].map(([label,value])=>'<div><small>'+label+'</small><b>'+value+' BC</b></div>').join('')+'</div>'+
   '<p class="sub">'+(t.rate<0?'Regular payments improve relations. Ending our promise costs '+Math.abs(polEffect13(G,-8))+' relations.':'You may release their government from this obligation.')+' A new agreement must wait five turns after cancellation.</p>'+btn('End tribute',"sendGift15("+id+",'endTribute')",'',!polAllow(G,id))
 }else{
  terms=[-5,-10,5,10].map(rate=>{
   const q=polTributeQuote15(G,r,rate),row=polDue15(G,r,rate,0,net);
   const label=(rate>0?'Demand ':'Offer ')+Math.abs(rate)+'%';
   const hint=q.reason||(rate>0?'Receipts come at a diplomatic cost.':'Payments gradually improve relations.');
   const amount=(row.base*Math.abs(rate)/100).toFixed(3).replace(/\.?0+$/,'');
   return '<div class="polaction"><div><b>'+esc(label)+' · '+amount+' BC / turn</b><small>'+esc(hint)+(q.need?' · Leverage '+q.score+' / '+q.need:'')+'</small></div>'+btn(label,"sendGift15("+id+",'"+(rate>0?'demandTribute':'offerTribute')+"',"+Math.abs(rate)+")",q.reason?'':'active',!!q.reason,q.reason)+'</div>'
  }).join('');
 }
 const tribute='<section class="box polbrief"><h3>Annual tribute</h3>'+terms+'<p class="sub">Calculated from positive income before tribute. Fractions accumulate until a whole BC changes hands. Payments end with war or loss of contact.</p></section>';
 show('Gifts & tribute','<div class="polwrap">'+header+(reply?'<p class="polrequest" role="status">'+esc(reply)+'</p>':'')+'<div class="polOffers15">'+gifts+tribute+'</div><div class="barrow">'+btn('Audience','openAudience('+id+')')+btn('Treasury','treasury10()')+btn('Races','openRaces()')+btn('Star map','dismiss()')+'</div></div>','Embassy  /  '+sd10())
}
