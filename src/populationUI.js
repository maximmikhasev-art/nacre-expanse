// Individual species keep their job, personal abilities and integration status.
function residentArgs14(v){return JSON.stringify(v.race)+','+v.pending}
function populationSummary14(c,y){
 const pending=groups14(G,c).filter(v=>v.pending).reduce((n,v)=>n+v.count,0);
 const eta=Math.max(1,integrationTurns14(G,c)-(c.clock14||0));
 return (pending?pending+' M adapting · Next million in '+eta+' turn'+(eta===1?'':'s')+' · Half productivity. ':'')+
   (y.diversityPenalty?'Mixed population −20% morale. An Alien Management Center removes this penalty.':
    c.built.includes('alien')?'Alien Management Center operating.':'');
}
function openPopulation14(id,selected=-1,job=-1){
 const c=colonyAt(G,id);if(!c)return openColonies();
 const w=G.worlds[id],y=economy(G).rows[id],groups=y.residents?.rows||groups14(G,c),a=groups[selected];
 const amount=n=>String(Math.round(n*100)/100);
 const visible=!!a?.jobs[job],eta=Math.max(1,integrationTurns14(G,c)),clock=c.clock14||0;
 const adapting=groups.some(v=>v.pending);
 const summary='<div class="ecStrip">'+ecMini('Residents',ecPop(c.pop))+ecMini('Food',y.food+' / '+y.need)+ecMini('Industry',y.pp+' PP')+ecMini('Research',y.rp+' RP')+ecMini('Morale',ecSign(y.morale)+'%')+'</div>';
 const rows=groups.map((v,i)=>{
  const rates=v.rates||[y.farm,y.ore,y.science],gravity=v.gravity??y.gravity;
  const origin=v.race==='me'?G.race:v.race;
  const detail=[v.litho?'No food':v.cyber?'Half food + industrial upkeep':'',v.tolerant?'No worker pollution':'',gravity?('Gravity −'+gravity+'%'):''].filter(Boolean).join(' · ');
  const jobs=v.jobs.map((n,j)=>btn(n+' M '+ecJob[j].toLowerCase(),'openPopulation14('+id+','+i+','+j+')',visible&&selected===i&&job===j?'active':'',!n,'Select one million '+v.name+' '+ecJob[j].toLowerCase())).join('');
  const contribution=y.residents?'<small class="popUnits14">Contribution · '+amount(v.food)+' food · '+amount(v.raw)+' PP · '+amount(v.science)+' RP · '+amount(v.bc)+' BC</small>':'';
  return '<section class="popGroup14">'+racePortrait(origin,64)+'<div><b>'+esc(v.name)+' · '+v.count+' M</b><small class="'+(v.pending?'popWaiting14':'')+'">'+(v.pending?'Adapting · 50% productivity':'Integrated')+'</small><small>'+detail+'</small></div>'+
   '<div><small>Base output per million · '+rates[0]+' food · '+rates[1]+' PP · '+rates[2]+' RP</small><div class="popJobs14">'+jobs+'</div>'+contribution+'</div></section>';
 }).join('');
 const controls=visible?'<div class="popOrder14"><b>Move 1 M '+esc(a.name)+' '+ecJob[job].toLowerCase()+'</b><div class="ecTools">'+
  ecJob.map((label,j)=>j===job?'':btn('To '+label,'changeResident14('+id+','+job+','+j+','+residentArgs14(a)+')','gold',!j&&!ecArable(G,w))).join('')+
  btn('To another colony','ecTransferMenu('+id+','+job+','+residentArgs14(a)+')','',G.colonies.length<2||c.pop<2000||y.blockaded)+btn('Cancel','openPopulation14('+id+')')+'</div></div>':
  '<div class="ecHint">Select an occupation to reassign one million residents or send them to another colony.</div>';
 const status=populationSummary14(c,y);
 const progress=adapting?'<div class="ecTrack"><i style="width:'+Math.min(100,100*clock/eta)+'%"></i></div><small>'+esc(baseGov13(G))+' · '+eta+' turn'+(eta===1?'':'s')+' per million · '+clock+' turns completed here</small>':'';
 show('Population of '+w.name,'<div class="ecShell">'+summary+
  (status?'<div class="popIntegration14">'+status+progress+'</div>':'')+rows+controls+
  '<div class="ecHint">'+(c.pop%1000?c.pop%1000+' thousand residents are below the next whole million. ':'')+
  (y.residents?'Contributions include gravity, morale and integration. The colony then applies rounding, blockades, government research cuts, facilities and upkeep. ':'')+
  (y.blockaded?'<b class="ecRed">Blockade halves farmer and worker output and stops freight.</b>':'')+'</div>'+
  '<div class="ecTools">'+btn('Colony','openColony('+id+')','gold')+btn('Accounts','ecReport('+id+')')+btn('Construction','openBuild('+id+')')+btn('Freighters','openFreight()')+'</div></div>',
  G.stars[w.sys].name+'  /  Census and occupations',true);
}
function changeResident14(id,from,to,race,pending){
 if(moveJob(G,id,from,to,race,pending)){ecCarry=null;refreshMap()}
 else toast('That occupation is no longer available.');
 openPopulation14(id);
}
