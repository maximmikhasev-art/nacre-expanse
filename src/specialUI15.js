// Survey reports are available only after our ship reaches the system.
function specialSignal15(){
 const e=pendingHero15(G);
 return e?btn(polLeaders[e.leader][0]+' · Free hire · '+(e.turn+30-G.turn)+'t','openSpecial15('+e.sys+')','gold'):''
}
function nativeLedger15(w,y){
 const n=y?.native;if(!n?.count)return '';
 return '<div class="localFarm15"><b>Native farmers · 1 M</b> Harvest '+n.food+' · Local needs '+n.need+' · Net '+sign10(n.food-n.need)+(n.loss?' · Blockade −'+n.loss:'')+'<small>This community farms its own land. Its harvest is included in the food balance.</small></div>'
}
function siteDetail15(s,w){
 if(!w||!s.stars[w.sys]?.known)return '';
 const own=w.owner==='me',kind=w.special;
 if(kind==='Gold'||kind==='Gems'){
  const value=kind==='Gold'?5:10;
  return (own?'The local treasury collects ':'A colony here will collect ')+value+' extra BC each turn from '+(kind==='Gold'?'gold':'gems')+'.'
 }
 if(kind==='Natives'){
  if(!s.cycle15)return 'Local cultivation supplies two additional food each turn.';
  const n=nativeFarm15(w,own&&ecBlocked14(s,w.sys));
  return 'One million native farmers stay on this world. They produce '+n.food+' food and consume 1 each turn.'+(n.loss?' The blockade reduces their harvest by '+n.loss+'.':' Their harvest includes a local farming bonus of 2.')+' They are counted separately from the workforce you can move.'
 }
 if(kind==='Artifacts'){
  if(!s.cycle15)return w.id===0?'The archive adds 2 research points per scientist before modifiers.':'The archive boosts local research by 100 percentage points.';
  const e=artifactClaim15(s,w.id);
  const desc='Each local scientist gains 2 research points before modifiers. ';
  if(!w.sys)return desc+'These archives were already open when our campaign began.';
  if(e?.claim==='me')return desc+(e.key?'Our first colony recovered '+sciName(s,e.key)+'.':'We had already catalogued every available discovery.');
  if(e||w.owner!==null)return desc+'The first settlers have already opened the archive.';
  return desc+'The first empire to settle this planet also gets an immediate breakthrough.'
 }
 return ''
}
function specialLink15(sys,wid){
 if(!G.stars[sys]?.known)return '';
 const w=G.worlds[wid],text=siteDetail15(G,w),e=surveyRecord15(G,sys);
 let action='';
 if(e){
  const label=e.kind==='Hero'?heroWaiting15(G,e)?'Rescued leader · Free hire':'Rescue record':e.kind+' · '+e.amount+' BC received';
  action=btn(label,'openSpecial15('+sys+')',heroWaiting15(G,e)?'gold':'active')
 }
 return text||action?'<div class="siteReport15">'+(text?'<span>'+esc(text)+'</span>':'')+action+'</div>':''
}
function hireSurvivor15(sys){
 const e=surveyRecord15(G,sys);
 if(G.battle||!heroWaiting15(G,e)||!hireLeader(G,e.leader))return toast('Check the offer and your four appointments.');
 refreshMap();openLeaders(e.leader);chime10('land')
}
function passSurvivor15(sys){
 if(!passHero15(G,sys))return toast('This offer has closed.');
 refreshMap();openSpecial15(sys)
}
function openSpecial15(sys){
 const z=G.stars[sys];if(!z?.known||G.battle)return;
 const e=surveyRecord15(G,sys);
 if(!e){
  const w=z.worlds.find(i=>G.worlds[i].special==='Artifacts'&&artifactClaim15(G,i));
  return openSystem(sys,w)
 }
 const site=surveySite15(G,sys),w=G.worlds[site.wid],nav=btn('View '+z.name,'openSystem('+sys+','+w.id+')')+btn('Star map','focusStar('+sys+')');
 let title='',content='',actions='';
 if(e.kind==='Hero'){
  const d=polLeaders[e.leader],l=G.leaders[e.leader],active=heroWaiting15(G,e),full=G.leaders.filter(q=>q.hired).length>=4,closed=!!(G.council.pending||G.over);
  const time=e.turn+30-G.turn;
  title='A survivor on '+w.name;
  const state=active?'A berth is reserved for '+time+' more '+(time===1?'turn':'turns')+'.':e.outcome==='passed'?'Your crew arranged onward passage. The offer is closed.':e.outcome==='joined'?d[0]+' accepted your commission.':'The last return ship has already sailed.';
  content='<div class="rescue15">'+racePortrait(d[1],108)+'<div><span class="aqua">'+esc(d[1]+' · '+d[2])+'</span><h3>'+esc(d[0])+'</h3><p>“'+esc(d[8])+'”</p><p>'+esc(state)+'</p></div></div>';
  if(active){
   content+='<div class="survivorTerms15"><b>Hiring fee · 0 BC</b><span>Salary · '+d[4]+' BC per turn</span><span>'+G.leaders.filter(q=>q.hired).length+' of 4 posts filled</span></div><p>'+esc(polLeaderEffect(d,l))+'</p>'+
   '<p class="sub">'+(full?'All four posts are filled. Release a leader to make room.':'A coded signal led your ship to the shelter. In gratitude for the rescue, '+d[0]+' waives the hiring fee. The salary starts on hiring. Assign a system to put this skill to work.')+'</p>';
   actions=btn('Hire for 0 BC','hireSurvivor15('+sys+')','gold',full||closed)+btn('Arrange passage · Decline','passSurvivor15('+sys+')','',closed)+btn('Decide later','dismiss()')
  }
  actions+=btn('Leaders','openLeaders('+e.leader+')')
 }else{
  title=e.kind==='Cache'?'The captain’s ledger':'The last cargo';
  const note=e.kind==='Cache'?'A pirate accountant hid a list of credits inside an old navigation buoy. Its final entry pointed to a sealed vault.':'A ship drifted in silence with a manifest still glowing on the bridge. The crew brought the surviving cargo to port.';
  content='<div class="rescue15">'+planetIcon(w,96)+'<div><span class="aqua">'+esc(w.name)+'</span><h3>'+e.amount+' BC received</h3><p>'+note+'</p><p class="sub">The payment was credited on turn '+e.turn+'. This site is empty.</p></div></div>';
  actions=btn('Treasury','treasury10()','gold')
 }
 show(title,content+'<div class="barrow">'+actions+nav+'</div>',z.name+'  /  Survey record  /  SD '+sd10(e.turn))
}
