// Terrain chart. A display layer never intercepts a star or ship selection.
function terrainMap16(){
 if(!G.terrain16)return '';
 return '<div class="terrain16" aria-hidden="true">'+G.terrain16.zones.map((o,i)=>{
  const size=2*o.r/pc11(G),style=at10(o)+';width:'+size/28*100+'%;height:'+size/18*100+'%;--angle:'+((i*71+17)%95-37)+'deg';
  return '<span class="'+(o.kind==='well'?'void16':'cloud16')+'" style="'+style+'"><i></i><b></b><em></em></span>'
 }).join('')+'</div>'
}
function terrainHint16(q){
 if(!q||!q.ok||!q.points)return '';
 const notes=[];
 if(q.through)notes.push('Navigator');
 else if(q.detour)notes.push('Black hole bypass');
 else if(q.avoided>.15&&q.extra>.01)notes.push('Cloud bypass');
 if(q.cloud>.005)notes.push(q.cloud.toFixed(1)+' pc in nebula');
 return notes.length?' · '+notes.join(' · '):''
}
function terrainRemaining16(ship,p,q){
 const trip=terrainCourse16(G,ship);
 if(!trip||trip.blocked)return [p,q];
 const next=terrainSample16(G,trip,ship.total-ship.left).next;
 return [p,...trip.points.slice(next)]
}
function terrainTrack16(ship,p,q,col,line){
 const path=terrainRemaining16(ship,p,q);
 return path.slice(1).map((v,i)=>line(path[i],v,col,'6 4')).join('')
}
function terrainFuture16(ship,z,rest){
 if(!G.terrain16||!rest.length)return [z,...rest];
 const points=[z];
 for(const dest of rest){
  const through=z.known&&z.worm===dest.id,gate=fleetOwnPort(G,z.id)&&fleetOwnPort(G,dest.id);
  if(through||gate&&G.tech.includes('stargate'))points.push(dest);
  else{
   const speed=fleetSpeed(G)+(gate&&G.tech.includes('gate')?3:0),trip=terrainTravel16(G,z,dest,speed,G.terrain16.policy,hasNavigator16(G,ship));
   points.push(...trip.points.slice(1))
  }
  z=dest
 }
 return points
}
function terrainQueued16(ship,q,line){
 const path=terrainFuture16(ship,q,ship.plan.queue.map(id=>G.stars[id]));
 return path.slice(1).map((v,i)=>line(path[i],v,'#76b4c3','2 5',1.1)).join('')
}
function terrainChartPoint16(p){return p.x+','+p.y}
function terrainPreview16(f,legs,preview,flying){
 if(!G.terrain16)return legs;
 if(flying)return [...terrainRemaining16(f,legs[0],legs[1]),...terrainFuture16(f,legs[1],legs.slice(2)).slice(1)];
 if(!preview)return legs;
 return [legs[0],...preview.flatMap((q,i)=>q.points?.slice(1)||[legs[i+1]])]
}
function terrainSwitch16(mode,id,to){
 if(!setPolicy16(G,mode))return;
 save10();openTerrain16(id,to)
}
function terrainPolicyUI16(f,to){
 return ['fast','short'].map(key=>btn(key==='fast'?'Fastest':'Shortest','terrainSwitch16(\''+key+'\','+(f?.id||0)+','+to+')',key===G.terrain16.policy?'active':'',!!G.over||!!G.battle||!!G.council.pending)).join('')
}
function openTerrain16(id=0,to=null){
 if(!G.terrain16)return show('Interstellar terrain','<p>This chart predates the terrain survey. Start a new game to see black holes and nebulae.</p>'+btn('Star map','dismiss()'),'Astrography');
 const ships=G.ships.filter(f=>f.type!=='base'&&!f.underway),f=ships.find(x=>x.id===id)||ships.find(x=>x.to===null)||ships[0];
 const home=G.stars[f?.sys??0],speed=fleetSpeed(G),navigator=f?hasNavigator16(G,f):false;
 function course(z,key){
  if(f&&z.id!==f.to){
   const direct=route(G,f.id,z.id);
   if(direct.ok&&(direct.worm||direct.instant))return {...direct,points:[home,z],cloud:0,extra:0};
   if(direct.ok&&direct.policy===key)return direct
  }
  const ports=f&&fleetOwnPort(G,home.id)&&fleetOwnPort(G,z.id),worm=home.worm===z.id;
  if(worm||ports&&G.tech.includes('stargate'))return {ok:true,points:[home,z],turns:1,worm,instant:!worm,cloud:0,extra:0};
  const gate=ports&&G.tech.includes('gate');
  return {...terrainTravel16(G,home,z,speed+(gate?3:0),key,navigator),ok:true}
 }
 if(!Number.isInteger(to)||to===home.id||!G.stars[to]){
  const candidates=G.stars.filter(z=>z!==home).map(z=>{
   const q=course(z,'fast'),d=course(z,'short'),reachable=f&&route(G,f.id,z.id).ok;
   return {to:z.id,rank:(q.through||q.detour||q.extra>.01||d.cloud>.01?200:0)+(reachable?100:0)+(d.turns-q.turns)*12+q.extra+d.cloud-.04*q.distance}
  });
  to=candidates.sort((a,b)=>b.rank-a.rank||a.to-b.to)[0].to
 }
 const z=G.stars[to],legal=f&&route(G,f.id,to),fast=course(z,'fast'),short=course(z,'short');
 const name=sk10(z),picked=G.terrain16.policy,choice=picked==='fast'?fast:short;
 const path=(key,q)=>'<polyline points="'+q.points.map(terrainChartPoint16).join(' ')+'" fill="none" stroke="'+(key==='fast'?'#a3f0f6':'#ffcd86')+'" stroke-width="'+(picked===key?2.5:1.5)+'" stroke-dasharray="'+(picked===key?'none':'4 5')+'" vector-effect="non-scaling-stroke"/>';
 const graph='<div class="plot13 atlasMap16">'+terrainMap16()+'<svg viewBox="0 0 28 18" preserveAspectRatio="none" aria-hidden="true">'+(picked==='fast'?path('short',short)+path('fast',fast):path('fast',fast)+path('short',short))+'</svg>'+
 G.stars.map(a=>'<button class="pin13 '+(a===home?'start13':a===z?'stop13':'possible13')+'" style="'+at10(a)+';--glow:'+a.color+'" aria-label="'+esc(sk10(a))+'" title="'+esc(sk10(a))+'" onclick="openTerrain16('+(f?.id||0)+','+a.id+')" '+(a===home?'disabled':'')+'><i></i>'+(a===z?'<b>◆</b>':'')+'</button>').join('')+'</div>';
 const cards=ships.map(ship=>btn(ship.name,'openTerrain16('+ship.id+','+z.id+')',ship===f?'active':'')).join('');
 const line=(k,label,q)=>'<div class="course16 '+(k===picked?'chosen16':'')+'"><div><b>'+label+'</b><strong>'+fxETA(q.turns)+'</strong></div><small>'+(q.worm?'Wormhole':q.instant?'Star gate':q.distance.toFixed(2)+' pc'+(q.extra>.01?' · +'+q.extra.toFixed(2)+' pc':'')+terrainHint16(q))+'</small></div>';
 const warning=f?legal.ok?'':legal.reason:'No ships in orbit. The chart uses the current imperial drive speed.';
 const action=f&&legal.ok?btn('Send '+f.name+' · '+fxETA(choice.turns),'sendHere10('+f.id+','+z.id+')','gold',!!G.over||!!G.battle||!!G.council.pending):'';
 show('Interstellar terrain','<div class="barrow surveyors13">'+cards+'</div><div class="atlas13 compare16"><div>'+graph+
 '<div class="key16"><span>● &nbsp;Nebula · 1 pc/turn</span><span>◎ &nbsp;Black hole · 2 pc clearance</span></div><p class="sub">Select any star to compare paths. The dashed line shows the alternative where they differ. Wormholes and star gates bypass normal space.</p></div>'+
 '<div class="sheet13"><h3>'+esc(home.name)+' → '+esc(name)+'</h3><p class="sub">'+(f?esc(f.name)+' · ':'')+speed+' pc/turn'+(terrainInCloud16(G,z)?' · Destination inside nebula':'')+(navigator?' · Navigator aboard':'')+'</p>'+line('fast','Fastest',fast)+line('short','Shortest',short)+
 '<div class="barrow">'+terrainPolicyUI16(f,to)+'</div><p class="sub">The selected rule applies to future departures. Ships already in flight keep their courses.</p>'+(warning?'<p class="credits">'+esc(warning)+'</p>':'')+'<div class="barrow">'+action+'</div></div></div>'+
 '<p class="sub">Ordinary courses bend around gravity wells. Assign Bren as Navigator to take a single ship through the exclusion zone. A group follows the route safe for all its members.</p><div class="barrow">'+btn('Explore','openRoutes13('+(f?.id||'null')+')')+btn('Ship officers','openOfficers()')+btn('Star map','dismiss()')+'</div>','Astrography  /  '+G.terrain16.zones.filter(o=>o.kind==='well').length+' black holes · '+G.terrain16.zones.filter(o=>o.kind==='cloud').length+' nebulae',true)
}
