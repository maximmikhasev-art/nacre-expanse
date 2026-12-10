// Only charted or allied patrol movements are drawn. An inbound contact
// emerging from unexplored space is marked at its port of arrival.
function patrolMap14(line){
 if(G.horizon18)return armadaMarkers18(line);
 let html='',path='';
 const stacked=new Map();
 for(const r of G.rivals){
  if(!visiblePatrol14(G,r))continue;
  const p=r.patrol,a=G.stars[p.sys],b=G.stars[p.to],war=r.war;
  let pos=a;
  if(b){
   if(a.known||r.ally||omni13(G)){
    const t=p.left/p.total;
    pos={x:a.x*t+b.x*(1-t),y:a.y*t+b.y*(1-t)};
    path+=line(pos,b,war?'#ff8564':'#cfacff','3 4',1.5)
   }else pos=b
  }
  const key=pos.x+','+pos.y,stack=stacked.get(key)||0;stacked.set(key,stack+1);
  const label=r.race+' · '+p.units.length+' in fleet · '+(b?sk10(b)+' in '+fxETA(p.left):sk10(a))+(war?' · At war':'');
  html+='<button class="patrol14'+(war?' hostile14':'')+'" style="'+at10(pos)+';--raise:'+stack*19+'px" aria-label="'+esc(label)+'" title="'+esc(label)+'" onclick="openBorder14('+r.id+')"><svg viewBox="0 0 28 20" width="22" height="16" aria-hidden="true"><path fill="currentColor" d="M1 4 12 7 14 1 16 7 27 4 22 13 14 19 6 13Z"/><path fill="#11192e" d="m6 8 8 3 8-3-8 8Z"/></svg><b>'+(b?p.left+'t':p.units.length)+'</b></button>'
 }
 return {html,path}
}
function courtHere14(r,sys){
 if(G.horizon18)return courtWorlds14(G,r,sys).length||fleets18(r).some(p=>fleetVisible18(G,r,p)&&(p.to??p.sys)===sys);
 return courtWorlds14(G,r,sys).length||visiblePatrol14(G,r)&&(inOrbit14(r,sys)||r.patrol.to===sys)
}
function borderSystem14(sys){
 let links=legacyLink14(sys);
 for(const r of G.rivals.filter(r=>r.met&&courtHere14(r,sys))){
  const p=G.horizon18?fleets18(r).find(p=>fleetVisible18(G,r,p)&&(p.to??p.sys)===sys)||r.patrol:r.patrol,w=courtWorlds14(G,r,sys)[0],attack=inOrbit14(r,sys)&&rivalInfo14(G,r.id,sys);
  const status=attack?'Contested orbit':blockadeSource14(G,sys)===r?'Blockade':blockadedRival14(G,r,sys)?'Under pressure':inOrbit14(r,sys)?'Patrol in orbit':p.to===sys&&visiblePatrol14(G,r)?'Patrol in '+fxETA(p.left):'Colony';
  if(r.patrol.notice?.sys===sys)links+=demandButton14(r);
  links+=btn(r.race+' · '+status,G.horizon18?'openArmada18('+r.id+','+p.id18+')':'openBorder14('+r.id+')',attack||r.war?'gold':'active');
  if(w!==undefined&&canAccept14(G,r,w))links+=btn(r.war?'Seek terms':'Negotiate system','openTreaty14('+r.id+','+w+')')
 }
 for(const c of G.colonies)if(G.worlds[c.id].sys===sys&&groups14(G,c).some(g=>g.race!=='me'))links+=btn(G.worlds[c.id].name+' residents','openPopulation14('+c.id+')');
 return links?'<div class="barrow borderLinks14">'+links+'</div>':''
}
function borderSignals14(){
 if(G.horizon18)return armadaSignals18();
 let html=G.rivals.map(demandButton14).join('');
 for(const r of G.rivals.filter(r=>r.met&&r.war)){
  const p=r.patrol;
  if(rivalInfo14(G,r.id))html+=btn(G.stars[p.sys].name+' · Fleets face off','openBorder14('+r.id+')','gold');
  else if(blockadeSource14(G,p.sys)===r)html+=btn(G.stars[p.sys].name+' · Blockaded','openBorder14('+r.id+')','gold');
  else if(p.to!==null&&fleetOwnPort(G,p.to))html+=btn(r.race+' inbound · '+p.left+'t','openBorder14('+r.id+')')
 }
 return html+legacyLink14()
}
function askLeave14(id){
 const r=G.rivals[id];if(!requestDeparture14(G,r))return toast('The patrol has already received orders.');
 refreshMap();openBorder14(id);toast(G.log[0].text)
}
function openBorder14(id=null){
 if(G.horizon18)return openArmada18(id);
 if(G.battle)return draw12();
 const courts=G.rivals.filter(r=>r.met||omni13(G)&&visiblePatrol14(G,r));
 const score=r=>demandButton14(r)?6:rivalInfo14(G,r.id)?5:r.war?4:sharedSystems14(G,r).length?3:visiblePatrol14(G,r)?2:1;
 const r=courts.find(q=>q.id===id)||courts.sort((a,b)=>score(b)-score(a))[0];
 const bar='<div class="barrow">'+btn('Star map','dismiss()')+btn('Fleets','openFleets()')+btn('Races','openRaces()')+btn('Freight','openFreight()')+'</div>';
 if(!r)return show('Borders','<div class="watchHead14">'+racePortrait(G.race,85)+'<div><h3>No foreign patrols in sight</h3><p>Scout new stars to meet neighbouring empires. Their fleets will appear on the map as coloured pennants.</p>'+btn('Chart a course','openRoutes13()','gold')+'</div></div>'+bar,'Fleet reports  /  '+sd10());
 const p=r.patrol,seen=visiblePatrol14(G,r),moving=p.to!==null,sys=seen?p.to??p.sys:null,z=G.stars[sys],b=seen&&!moving&&blockadeSource14(G,sys)===r,both=rivalInfo14(G,r.id),local=seen&&fleetOwnPort(G,sys),left=truceLeft14(G,r);
 const pick=courts.map(q=>btn(q.race+(q.war?' · War':''),'openBorder14('+q.id+')',q===r?'active':'')).join('');
 const title=!seen?'No current sighting':moving?'Bound for '+sk10(z)+' · '+fxETA(p.left):'Orbiting '+sk10(z);
 const presence=seen?p.units.length+' '+(p.units.length===1?'ship':'ships')+' · '+title:title;
 const here=seen?G.ships.filter(f=>f.design&&f.sys===sys&&f.to===null):[];
 const blockade=flags14(G,r).filter(i=>blockadedRival14(G,r,i)&&G.stars[i].known);
 const explain=b?'No friendly fleet holds this orbit. Farmers and industrial workers produce half their usual output. Freighters cannot reach the colony.':both?'Both fleets hold this orbit. Leaving may expose local colonies to a blockade.':moving?'Their orders are already under way. Check the arrival date before dispatching your ships.':r.war&&blockade.length?'Your ships have cut off '+blockade.map(i=>G.stars[i].name).join(', ')+'. Their government may cede a colony to end the war.':r.war?'Meet a hostile patrol with a fleet or seek peace through the embassy.':local?'The visiting patrol is at peace. Freighters are still moving.':'A shared system can sustain two governments. A non-aggression pact can keep the peace.';
 const head='<div class="watchHead14">'+racePortrait(r.race,92)+'<div><span class="'+(r.war?'credits':'aqua')+'">'+esc(r.name)+' · '+(r.war?'At war':left?'Ceasefire · '+left+'t':r.ally?'Allied':r.pact?'Non-aggression pact':'At peace')+'</span><h3>'+esc(presence)+'</h3><p>'+esc(explain)+'</p></div></div>';
 let actions=both?btn('Review encounter',"begin12('rival',"+r.id+")",'gold'):'';
 actions+=demandButton14(r);
 if(!r.war&&r.met&&local&&!moving&&sys!==r.home)actions+=btn(p.recall>G.turn?'Reply in '+(p.recall-G.turn)+'t':'Request departure','askLeave14('+r.id+')','',p.recall>G.turn||G.over||G.council.pending,'They may refuse. You can ask once every ten turns.');
 if(r.met)actions+=btn(r.war?'Peace terms':'Negotiate borders','openTreaty14('+r.id+')','active')+btn('Audience','openAudience('+r.id+')');
 if(seen)actions+=btn('Locate','focusStar('+sys+')')+btn('System','openSystem('+sys+')');
 const pilots=here.map(f=>btn(f.name,'openShip('+f.id+')')).join('');
 const reinforcements=seen&&r.war?availableShips10(sys).filter(([f])=>f.design).map(([f,q])=>btn('Send '+f.name+' · '+fxETA(q.turns),'sendHere10('+f.id+','+sys+')','',false,'From '+G.stars[f.sys].name)).join(''):'';
 const incoming=seen?G.ships.filter(f=>f.design&&f.to===sys).map(f=>btn(f.name+' · '+fxETA(f.left),'openShip('+f.id+')')).join(''):'';
 const own=seen?'<section class="watchLine14"><b>Your fleet at '+esc(sk10(z))+'</b><div class="barrow">'+(pilots||'<span class="sub">No ships in orbit</span>')+incoming+'</div>'+(reinforcements?'<div class="barrow">'+reinforcements+'</div>':'')+'</section>':'';
 const worlds=flags14(G,r).filter(i=>G.stars[i].known||omni13(G)).map(i=>{
  const k=courtWorlds14(G,r,i)[0],mine=fleetOwnPort(G,i);
  return '<div class="watchRow14"><span>'+esc(G.stars[i].name)+'<small>'+(mine?'Shared system · ':'')+(r.home===i?'Capital':blockade.includes(i)?'Blockaded':courtWorlds14(G,r,i).length+' settled')+'</small></span>'+btn('View','openSystem('+i+','+k+')')+(r.met&&i!==r.home&&G.stars[i].known?btn(r.war?'Terms':'Negotiate','openTreaty14('+r.id+','+k+')'):'')+'</div>'
 }).join('');
 const holdings=worlds?'<section class="watchLine14"><b>Known colonies</b>'+worlds+'</section>':'';
 const last=G.log.find(e=>e.kind==='border'&&(e.text.includes(r.race)||e.title.includes(r.race)||seen&&e.sys===sys));
 show('Borders','<div class="barrow courtTabs14">'+pick+'</div>'+head+'<div class="barrow">'+actions+'</div><div class="watchGrid14">'+own+holdings+'</div>'+(last?'<p class="sub">SD '+sd10(last.turn)+' · '+esc(last.title)+' · '+esc(last.text)+'</p>':'')+bar,'Fleet reports  /  '+sd10())
}
function demandButton14(r){
 const a=r?.patrol?.notice;
 if(!a||demandReason14(G,r,a.sys))return '';
 return btn(r.race+' demand · '+(a.deadline-G.turn)+'t','openDemand14('+r.id+')','gold')
}
function openDemand14(id,confirm=false){
 const r=G.rivals[id],a=r?.patrol?.notice;if(!a||demandReason14(G,r,a.sys))return openBorder14(id);
 const z=G.stars[a.sys],route=demandRoute14(G,a.sys),waiting=!polAllow(G,id);
 const yours=G.ships.filter(f=>f.design&&f.to===null&&f.sys===a.sys),due=a.deadline-G.turn;
 const head='<div class="watchHead14">'+racePortrait(r.race,104)+'<div><span class="credits">'+esc(r.person)+' · '+esc(r.name)+'</span><h3>“Our skies are getting crowded.”</h3><p>“Your ships still circle our world. Take them home or contribute to the cost of keeping these lanes open. You have until stardate '+sd10(a.deadline)+'.”</p></div></div>';
 const sides='<div class="watchGrid14"><section class="watchLine14"><b>Our ships over '+esc(z.name)+'</b><div class="barrow">'+yours.map(f=>btn(f.name,'openShip('+f.id+')')).join('')+'</div><p class="sub">Withdraw all local ships to the nearest available port. We keep our colonies and our freight routes.</p>'+btn(route?'Withdraw to '+G.stars[route.dest].name:'No safe port',"replyClaim14("+id+",'withdraw')",'active',waiting||!route)+'</section><section class="watchLine14"><b>Relations · '+sign10(polStatus(G,r))+'</b><p class="sub">Pay the port dues to keep your ships in orbit. Alternatively, negotiate a pact or bring relations to zero or above before the deadline.</p><div class="barrow">'+btn('Pay 25 BC',"replyClaim14("+id+",'pay')",'gold',waiting||G.bc<25)+btn('Audience','openAudience('+id+')')+'</div></section></div>';
 const foot=confirm?'<p class="credits">A refusal starts a war immediately. Both sides will lose treaty rights. Peace talks open two turns later.</p><div class="barrow">'+btn('Refuse and enter war',"replyClaim14("+id+",'refuse')",'gold',waiting)+btn('Reconsider','openDemand14('+id+')')+'</div>':'<p class="credits">If this demand is still open on turn '+a.deadline+', the '+esc(r.name)+' will declare war.</p><div class="barrow">'+btn('Consider refusal','openDemand14('+id+',true)','',waiting)+btn('View system','openSystem('+a.sys+')')+btn('Decide later','dismiss()')+'</div>';
 show('The '+z.name+' ultimatum',head+sides+foot,due+' turns left  /  Treasury '+G.bc+' BC  /  SD '+sd10())
}
function replyClaim14(id,answer){
 if(!answerDemand14(G,G.rivals[id],answer))return toast('The situation has changed. Check your fleet and relations.');
 refreshMap();openBorder14(id);toast(G.log[0].text)
}
