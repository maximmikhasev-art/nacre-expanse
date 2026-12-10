function careerLink17(id=null){
 if(!G.epoch17)return '';
 const f=id===null?null:G.ships.find(x=>x.id===id);
 if(id!==null&&!f?.crew17)return '';
 const n=G.ships.filter(v=>v.prize17).length;
 const name=f?crewRank17(G,f).name+' · Crew':'Service records'+(n?' · '+n+' prize'+(n===1?'':'s'):'');
 return btn(name,'openCareer17('+(id??'')+')',f?.prize17||!f&&n?'gold':'active',false,'Crew experience, training and captured designs')
}
function studyPanel17(f){
 const p=f.prize17;if(!p)return '';
 const q=careerStudy17(G,f),origin=p.kind==='rival'?G.rivals[p.rid].name:p.kind==='orion'?'Nacre':'Drift Relay';
 const recoverable=q.options.map(k=>btn(sciName(G,k),"reviewStudy17("+f.id+",'"+k+"')",'',!q.chance||!squadFree15(G))).join('');
 const desc=p.refit?'The ship now uses a local refit. Its original systems are no longer available for study.':!q.options.length?'Our laboratories recognise every system on this ship.':q.port?'The yard can study one unfamiliar system when it breaks up the hull. Choose a discovery to review the offer. A refit removes the original equipment.':'To study this hull, take it to a colony you own. An outpost cannot examine the equipment. Scrapping here only returns credits.';
 return '<section class="prize17">'+(G.horizon18&&p.kind==='raid'&&!p.refit?btn('Study exotic patterns','openRelic18('+f.id+')','gold'):'')+'<small>Captured from '+esc(origin)+' · '+esc(G.stars[p.sys].name)+' · Turn '+p.turn+'</small><h3>'+esc(f.name)+'</h3><p>'+desc+'</p>'+(recoverable?'<div class="barrow">'+recoverable+'</div>':'')+'<p class="sub">'+q.credit+' BC salvage'+(q.chance?' · '+q.chance+'% study chance':'')+'</p></section>'
}
function reviewStudy17(id,key){
 const f=G.ships.find(q=>q.id===id),q=careerStudy17(G,f);
 if(!squadFree15(G)||!q?.chance||!q.options.includes(key))return openCareer17(id);
 show('Examine the prize','<div class="crew17"><div class="record17">'+dockSprite(f.design,130)+'<div><small>'+esc(G.stars[f.sys].name)+' · Research yard</small><h3>'+esc(sciName(G,key))+'</h3><p>'+q.chance+'% chance of recovery</p></div></div><p>The yard will dismantle '+esc(f.name)+' and return '+q.credit+' BC. The discovery may fail. Either outcome removes the vessel and returns its officer to the assignment pool.</p><p class="sub">The base chance is 70%. A Research Lab adds 15 points. A Planetary Supercomputer or Autolab adds another 15. Facilities anywhere in this system count.</p><div class="barrow">'+btn('Keep ship','openCareer17('+id+')','active')+btn('Scrap and study',"applyStudy17("+id+",'"+key+"')",'danger')+'</div></div>','Fleet operations')
}
function applyStudy17(id,key){
 const f=G.ships.find(q=>q.id===id),q=careerStudy17(G,f);
 if(!q?.chance||!q.options.includes(key)||!scrapSquad15(G,[id],key))return toast('The ship or yard has changed. Review the service record.');
 refreshMap();const success=G.tech.includes(key);
 show(success?'Discovery recovered':'Study inconclusive','<div class="crew17"><h3>'+esc(sciName(G,key))+'</h3><p>'+esc(f.name)+' has left service. The treasury received '+q.credit+' BC. '+(success?'Your scientists can now use this discovery.':'The recovered equipment could not be reproduced.')+'</p><div class="barrow">'+btn('Service records','openCareer17()')+btn('Technology tree',"openTechnology16('"+key+"')",'active')+btn('Fleets','openFleets()')+'</div></div>','Research yard')
}
function trainingPanel17(f){
 const local=crewAcademy17(G,f),teacher=crewTeacher17(G);
 const systems=[...new Set(G.colonies.filter(c=>c.built.includes('academy')).map(c=>G.worlds[c.id].sys))];
 const courses=f.to!==null?'':systems.filter(i=>i!==f.sys).map(i=>{
  const q=squadLeg15(G,[f.id],i);
  return btn('Send to '+G.stars[i].name+' · '+(q.ok?fxETA(q.turns):'Out of range'),'fxSetCourse('+f.id+','+i+',[])','',!q.ok,q.reason||'Order this ship to a Space Academy')
 }).join('');
 const text=local?'Training in orbit adds one point each turn.':f.to!==null?'No academy training while underway.':systems.length?'Station the ship in an academy system to earn an extra point each turn.':'Build a Space Academy for faster training in orbit. Ships commissioned there start with 50 XP.';
 return '<div class="training17"><b>Current training · +'+(1+Number(local)+Number(teacher))+' XP per active turn</b><p>'+text+(teacher?' A serving Instructor adds one point each turn.':'')+'</p>'+(courses?'<div class="barrow">'+courses+'</div>':'')+'</div>'
}
function openCareer17(id=null){
 if(!G.epoch17)return openFleets();
 const ships=G.ships.filter(f=>f.crew17).sort((a,b)=>Number(!!b.prize17)-Number(!!a.prize17)||a.id-b.id);
 const f=ships.find(v=>v.id===id)||ships[0];
 const bar='<div class="barrow">'+btn('Fleets','openFleets()')+btn('Officers','openLeaders()')+btn('Star map','dismiss()')+'</div>';
 if(!f)return show('Service records','<p>No crewed ships are on active duty. Complete construction or a refit to place a ship in service.</p>'+bar,'Fleet operations');
 const c=f.crew17,z=crewRank17(G,f),active=f.to===null?G.stars[f.sys].name:'To '+G.stars[f.to].name;
 const list=ships.map(v=>{const r=crewRank17(G,v);return '<button type="button" class="serviceRow17 '+(v.id===f.id?'active':'')+'" onclick="openCareer17('+v.id+')" aria-pressed="'+(v.id===f.id)+'"><b>'+esc(v.name)+'</b><small>'+(v.prize17?'Prize · ':'')+r.name+' · '+r.xp+' XP</small></button>'}).join('');
 const ledger=[['Service',c.service],['Academy',c.academy+(f.academy?50:0)],['Instructor',c.instructor],['Encounters',2*(c.captures+c.kills)]];
 const next=z.next===null?'Highest rank':(z.next-z.xp)+' XP to '+CREW17[z.level+1].name;
 const rankline='<div class="crewRank17"><strong>'+z.name+' · '+z.xp+' XP</strong><span>'+next+'</span></div><div class="crewTrack17"><i style="width:'+Math.min(100,z.next===null?100:z.xp*100/z.next)+'%"></i></div>';
 const info='<div class="record17">'+dockSprite(f.design,130)+'<div><small>'+esc(active)+' · '+esc(DOCK_HULLS[f.design.hull].name)+'</small><h3>'+esc(f.name)+'</h3><span>In service since '+sd10(f.built)+' · '+c.battles+' engagements</span></div></div>'+rankline+
 '<div class="crewLedger17">'+ledger.map(([label,n])=>'<div><small>'+label+'</small><b>'+n+'</b></div>').join('')+'</div><p>'+c.kills+' opposing ships lost · '+c.captures+' captured · '+(f.wear16?'Structural wear '+f.wear16:'Hull intact')+'</p>'+
 '<p class="sub">Crew bonuses · Attack +'+z.attack+' · Defence +'+z.defence+' · Boarding +'+z.boarding+(z.warlord?' · Warlord rank advantage':'')+'</p>';
 const details='<details><summary>Experience and promotions</summary><p>Promotion thresholds are 50, 150 and 500 XP. Warlord crews serve one rank higher and can reach Ultra-Elite. Each opposing ship destroyed or captured adds 2 XP to the credited crew. Exercises do not award experience.</p><p>Attack and defence bonuses scale equipment points and armour on the battle map. Each five boarding points adds a crew team. Refits preserve crew history.</p></details>';
 show('Service records','<div class="crew17"><div class="serviceGrid17"><div class="serviceList17">'+list+'</div><div>'+info+studyPanel17(f)+trainingPanel17(f)+details+'<div class="barrow">'+btn('Ship orders','openShip('+f.id+')','gold')+fleetRefitAction27(f)+'</div></div></div>'+bar+'</div>','Fleets  /  '+ships.length+' active crews')
}
