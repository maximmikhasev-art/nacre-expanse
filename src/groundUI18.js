// The strategic choices come before and after the automatic contest. Its
// review reconstructs the counters from the original, immutable loss list.
function openGround18(id=null){
 if(!G.horizon18)return openRealms16(id);
 const target=G.realm16.threats[0]?.wid??Object.keys(G.ground18.councils).map(Number).find(i=>groundOptions18(G,i))??G.worlds.find(w=>{
  if(!Number.isInteger(w.owner))return false;
  const q=worldScreen16(G,w.id);return q&&!q.reason&&q.units&&!q.cap
 })?.id;
 return openRealms16(id??target??null)
}
function groundUnitsUI18(q,hits=0){
 const rows=q.rows.map(row=>{
  const lost=Math.min(hits,row.count*row.hearts);
  hits-=lost;
  const ready=row.count-Math.floor(lost/row.hearts),life=ready?row.hearts-lost%row.hearts:0;
  return '<div class="groundLine18'+(!ready?' empty18':'')+'"><strong>'+ready+' × '+esc(row.name)+'</strong><span title="Current health of the first unit. Each full unit has '+row.hearts+' hearts." aria-label="'+life+' of '+row.hearts+' hearts">'+'♥'.repeat(life)+'♡'.repeat(row.hearts-life)+'</span><b>'+ (row.rating>0?'+':'')+row.rating+'</b></div>'
 }).join('');
 const factors=q.factors.map(x=>esc(x.label)+(x.rating?' '+(x.rating>0?'+':'')+x.rating:'')+(x.heart?' +♥':'')).join(' · ');
 return '<div class="groundGroup18">'+rows+'<small>'+(factors||'Base values')+'</small></div>'
}
function groundDuel18(left,right,hits=[0,0]){
 const side=(title,team,i)=>'<section><small>'+title+' · Health · Rating</small>'+groundUnitsUI18(team,hits[i])+'</section>';
 return '<div class="groundVersus18">'+side('Arrivals',left,0)+side('Garrison',right,1)+'</div>'
}
function groundPlayback18(t,i,hits=null){
 const q=t.details18;
 if(!hits){
  const n=q.loss.slice(0,i).reduce((a,b)=>a+b,0);
  hits=[i-n,n];
 }
 return groundDuel18(...q.sides,hits)
}
function groundDecisionUI18(wid,choice,key=null){
 if(!groundDecision18(G,wid,choice,key))return toast('The council can no longer authorize this project.');
 refreshMap();openRealms16(wid);toast('The council has signed its final order.')
}
function councilPanel18(wid){
 const d=G.ground18.councils[wid];if(!d)return '';
 const q=groundOptions18(G,wid),blocked=!squadFree15(G);
 if(!q)return '<p class="groundNote18">Temporary council · '+({trade:'20 BC recovered',records:'Foreign research recovered',relief:'Interpreters appointed',repair:'Facility restored',expired:'Term ended',lost:'Former council dissolved'})[d.choice]+'</p>';
 const order=(name,choice,key=null)=>btn(name,"groundDecisionUI18("+wid+",'"+choice+"'"+(key?",'"+key+"'":'')+")",'active',blocked);
 const repair=q.works?order('Restore '+PROJECTS[q.works].name,'repair'):'';
 return '<article class="groundCouncil18"><small>TRANSITION OFFICE &nbsp; / &nbsp; T'+d.since+'–'+d.until+'</small><h4>A city in transition</h4><p>One project can be completed before the temporary council closes. '+(q.remaining?q.remaining+' more turns remain.':'This is the final turn.')+'</p>'+
  (q.keys.length?'<small>Recover one foreign discovery from the former administration.</small><div class="barrow">'+q.keys.map(k=>order(sciName(G,k),'records',k)).join('')+'</div>':'')+
  '<small>Or reopen civic services. '+(q.works?'The '+esc(PROJECTS[q.works].name)+' was damaged in the transition. ':'')+(q.relief?'Interpreters integrate one million residents and ease unrest by up to 25.':'')+'</small><div class="barrow">'+repair+(q.relief?order('Employ interpreters','relief'):'')+order('Recover 20 BC','trade')+'</div></article>'
}
function enactMandate18(wid,choice){
 realmDone16(groundMandate18(G,wid,choice),wid,'The emergency appropriation has been approved.')
}
function groundMandateUI18(c){
 const wid=c.id,m=G.ground18.mandates[wid],t=G.realm16.threats.find(x=>x.wid===wid);
 if(!t)return '';
 const disabled=G.bc<20||!squadFree15(G);
 if(m)return '<p class="groundNote18">Emergency programme · '+(m.choice==='watch'?'Two temporary volunteers will join the garrison.':'A reserve fund can recover some local work if this colony is lost.')+'</p>';
 const value=Math.min(35,c.pp);
 return '<article class="groundCouncil18"><h4>Emergency session</h4><p>Spend 20 BC on one response to the current landing warning. The watch supplies two volunteer counters for this contest. The reserve converts up to 35 stored PP to BC if the colony falls. It would recover '+value+' BC at present.</p><div class="barrow">'+btn('Volunteer watch · 20 BC',"enactMandate18("+wid+",'watch')",'active',disabled)+btn('Secure accounts · 20 BC',"enactMandate18("+wid+",'shelter')",'',disabled)+'</div></article>'
}
function groundHomeUI18(c){
 const id=c.id,p=groundPost18(G,id),m=groundFaculty18(G,id),besieged=trainingBesieged22(G,id);
 const schedule=(label,n,due,d)=>'<div class="groundLine18"><strong>'+label+'</strong><span>'+n+' / '+Math.floor(m.base/d)+'</span><small>'+(besieged?'Suspended by blockade':due?(n>=Math.floor(m.base/d)?'At capacity':'Next T'+due):'No barracks')+'</small></div>';
 return councilPanel18(id)+groundMandateUI18(c)+'<article class="groundPanel18"><h4>Local forces</h4>'+groundUnitsUI18(groundDefenders18(G,id))+
  (groundBarrier18(G,id)?'<p class="groundNote18">The planetary barrier prevents incoming landings.</p>':'')+
  '<details><summary>Training and reinforcements</summary>'+schedule('Marines',p.marines,p.marineDue,2)+schedule('Armor',p.armor,p.armorDue,4)+
  '<small>Initial complements are four Marines or two Armor. Barracks can train one more every five or ten turns respectively, subject to population and planet size. A new transport built here carries '+(c.built.includes('barracks')?'three Marines and one Armor':'four Marines')+'.</small><p>Permanent reinforcements · '+p.extra+' Marines and '+p.heavy+' Armor</p></details></article>'
}
function groundEnemyUI18(q){
 const id=q.wid;
 const control=!G.custom&&G.race==='Valei';
 const mental=control?'<p>Mind control requires a cruiser or larger vessel in uncontested orbit, no intact orbital defences and a non-telepathic government.</p><div class="barrow">'+btn('Mind control','confirmTransfer18('+id+')','gold',!canMind18(G,id))+'</div>':'';
 return '<article class="groundPanel18"><h4>Garrison report</h4>'+groundUnitsUI18(groundDefenders18(G,id,q.strong))+(q.barrier?'<p class="alarm10">A planetary barrier prevents physical landings while orbital defences remain active.</p>':'')+mental+'</article>'
}
function confirmTransfer18(id){
 if(!canMind18(G,id))return openRealms16(id);
 show('Mind control · '+G.worlds[id].name,'<div class="realm16"><p>The Valei delegation can take over this colony without a landing. Its population will immediately become full members of your empire. The previous government will lose the colony and all of its local projects.</p><div class="barrow">'+btn('Back','openRealms16('+id+')')+btn('Transfer control','takeControl18('+id+')','gold')+'</div></div>','Neural Mediation delegation  /  '+sd10())
}
function takeControl18(id){realmDone16(mindControl18(G,id),id,'The delegation has taken office.')}
function landingRoster18(wid,ids=null){
 const q=worldScreen16(G,wid);
 if(!q||q.reason||q.barrier||!q.units)return openRealms16(wid);
 const w=G.worlds[wid],all=troops16(G,w.sys),boats=landingGroup17(G,w.sys,ids),chosen=boats.map(f=>f.id);
 const manifest=all.map(f=>{
  const active=chosen.includes(f.id),next=active?chosen.filter(n=>n!==f.id):[...chosen,f.id];
  const decision='<label class="landingPick21"><input type="checkbox" '+(active?'checked ':'')+' onchange="landingRoster18('+wid+',['+next+'])" aria-label="Commit transport '+f.id+'">Commit</label>';
  return '<div class="realmRow16"><div><b>Transport '+f.id+'</b><small>'+(f.units-(f.armor18||0))+' Marines'+(f.armor18?' · 1 Armor':'')+'</small></div>'+decision+'</div>'
 }).join('');
 const left=boats.length?groundForces18(G,boats):null,right=groundDefenders18(G,wid,q.strong);
 const attack=left?groundCountSide18(left):0,defence=groundCountSide18(right);
 const panel=left?'<details><summary>Compare unit strength and armour</summary>'+groundDuel18(left,right)+'<p>Unit ratings and armour affect the contest. The counts above are a starting comparison.</p></details>':'';
 const numbers='<div class="realmMetrics16">'+realmMetric16('Landing companies',attack)+realmMetric16('Defending units',defence)+realmMetric16('Reserve transports',all.length-boats.length)+realmMetric16('Orbital defences',q.strong)+'</div>';
 const controls=btn('Commit landing','commitGroup17('+wid+',['+chosen+'])','gold',!left)+btn('Cancel','openRealms16('+wid+')')+(chosen.length<all.length?btn('Commit all transports','landingRoster18('+wid+')'):'');
 show('Land troops at '+w.name,'<div class="realm16 ops21">'+numbers+(q.strong?'<p class="alarm10">Active orbital defences reinforce the garrison.</p>':'')+'<p>Unselected transports stay in orbit. If the landing fails, the committed transports are lost.</p><section class="opsTable21"><h3>Transports in orbit</h3>'+manifest+'</section>'+panel+'<div class="barrow">'+controls+'</div></div>','Landing confirmation · Turn '+G.turn)
}
