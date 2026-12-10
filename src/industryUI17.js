function industryLink17(id){
 return G.epoch17&&G.rivals[id]?.met?btn('Colony economy','industryPanel17('+id+')'):''
}
function industryPanel17(id,wid=null){
 const view=industryView17(G,id);
 if(!view)return openRaces();
 const r=G.rivals[id],q=view.rows.find(x=>x.wid===wid)||view.rows[0];
 const summary=view.all?'<div class="worksTotals17">'+[
  [view.totals.pp+' PP','Production'],[view.totals.launch+' PP','Fleet reserve'],[view.totals.rp+' RP','Research'],[polSigned(view.totals.bc)+' BC','Net income'],[view.totals.used+' / '+view.totals.freight,'Freighters in use']
 ].map(([value,label])=>'<span><b>'+value+'</b>'+label+'</span>').join('')+'</div>':'';
 const top='<div class="worksBanner17">'+racePortrait(r.race,68)+'<div><h3>'+esc(r.name)+'</h3><small>'+(r.ally?'Allied economic exchange':view.full?'Current agent report':'Survey records')+' · Turn '+G.turn+'</small></div></div>';
 const text=!view.full?'A survey identifies a settlement. To see its economy, secure an alliance or maintain an agent with a current report.':view.all?'Current estimates per turn. Treaty receipts, food sales and freight costs affect empire totals.':"These reports cover only charted settlements. Complete the survey to compare empire totals.";
 const buttons=view.rows.map(a=>{
  const desc=view.full?((a.blocked?'Blockade · ':a.hold?'Disrupted · ':'')+a.pp+' PP · '+a.rp+' RP'+(a.short?' · Food −'+a.short:'')):a.climate;
  return '<button type="button" aria-pressed="'+(q===a)+'" class="'+(q===a?'active':'')+'" onclick="industryPanel17('+id+','+a.wid+')"><strong>'+esc(a.name)+'</strong><small>'+esc(desc)+'</small></button>'
 }).join('');
 let panel='';
 if(q){
  const w=G.worlds[q.wid];
  const marker='<div class="worksBanner17">'+planetIcon(w,64)+'<div><h3>'+esc(q.name)+'</h3><small>'+esc(w.climate)+' · '+esc(w.mineral)+' · '+esc(w.gravity)+' gravity</small></div></div>';
  const open=q.known?btn('System','openSystem('+w.sys+','+w.id+')')+btn('Campaign','openRealms16('+w.id+')'):'';
  const item=(a,b)=>'<div><span>'+a+'</span><b>'+b+'</b></div>';
  let detail='';
  if(view.full){
   const project=q.project&&PROJECTS[q.project],cost=project?industryCost17(G,q.project):0;
   const progress=cost?Math.floor(100*q.stored/cost):0;
   const risk=q.blocked?'Blockade interrupts exports and fleet production.':q.hold?'Grid disruption · '+q.hold+' turns remaining.':q.short?'Food shortages are reducing growth.':'';
   const buildings=q.built.map(k=>esc(PROJECTS[k].name)).join(' · ')||'None';
   const forecast=project&&q.local?Math.ceil((cost-q.stored)/q.local):null;
   const build=project?'<h4>'+esc(project.name)+'</h4><div class="worksProgress17"><i style="width:'+progress+'%"></i></div><small>'+q.stored+' / '+cost+' PP · '+(forecast?forecast+' turns at current output':'Waiting for production')+'</small>':'<small>No facility under construction. Uncommitted output funds fleet work or trade.</small>';
   detail=(risk?'<p class="alarm10">'+esc(risk)+'</p>':'')+'<div class="worksLedger17">'+
   item('Population · change',+(q.pop/1000).toFixed(3)+' M · '+polSigned(q.growth)+' k')+item('Farms · industry · science',q.jobs.join(' · '))+
   item('Food · need',q.food+' / '+q.need)+item('Imports · exports · shortage',[q.imports,q.exports,q.short].join(' · '))+
   item('Production · research',q.pp+' PP · '+q.rp+' RP')+item('Local work · fleet · trade',[q.local,q.launch,q.sold].join(' · ')+' PP')+
   item('Net income · upkeep',polSigned(q.bc)+' BC · '+q.upkeep+' BC')+'</div>'+build+'<h4>Installed facilities</h4><p>'+buildings+'</p>'
  }else detail='<p>The local production ledger is unavailable. Additional surveys reveal other settlements.</p>';
  panel=marker+detail+'<div class="barrow">'+open+'</div>'
 }else panel='<h3>No charted settlements</h3><p>Contact can come from a passing survey ship. Visit the rival’s systems or exchange charts to learn where its people live.</p>';
 const actions=btn('Audience','openAudience('+id+')')+btn('Intelligence','openIntelligence('+id+')','active',!G.colonies.length)+btn('Scanner','openExplore16()')+btn('Races','openRaces()');
 show('Colony economy','<div class="works17">'+top+summary+'<p class="sub">'+text+'</p><div class="worksSplit17"><nav aria-label="Surveyed colonies">'+(buttons||'<small>No locations recorded</small>')+'</nav><section>'+panel+'</section></div><div class="barrow">'+actions+'</div></div>','Foreign intelligence  /  '+sd10(G.turn))
}
