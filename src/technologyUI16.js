// New research orders are issued directly at a currently open field.
// The original programme format remains readable for imported campaigns.
let tree16=null;
function openTechnology16(key=null,fromDock=false){enterScience25(key,fromDock)}
function endProgram16(){
 if(!stopTechnology16(G))return;
 refreshMap();showTechnology16(tree16.goal,true);toast('The current study continues. No later choices are scheduled.')
}
function metricTable16(x,defs){
 return '<div class="summaryTech16">'+defs.map(([key,name])=>{
  const a=x.before[key],b=x.after[key];
  return '<span><small>'+esc(name)+'</small><b class="'+(a===b?'':'aqua')+'">'+esc(a)+(a===b?'':' → '+esc(b))+'</b></span>'
 }).join('')+'</div>'
}
function techBench16(choice){tree16.pick=choice;updateBench25()}
function treeYard16(id){tree16.colony=+id;updateBench25()}
function treeSlots16(){
 const list=technologyChoices16(G),d=tree16.origin;
 if(d&&dkView===d){
  const q=list.find(c=>c.id===(d.shipId===null?'p'+d.slot:'s'+d.shipId));
  if(q){q.design=dkDesign();q.label+=' · Current draft'}
 }
 return list
}
function technologyEffect16(t,key){
 const list=treeSlots16(),v=tree16,known=G.tech.includes(key);
 const slot=TECHS[key]?.slot;
 if(slot&&slot!=='archive'||sciField(key).hyper){
  const q=list.find(x=>x.id===v.pick)||list[0],m=technologyTrial16(G,t,q,key),x=m.before,y=m.after;
  const menu=benchSwitch25(list,q.id,true);
  const details=['armor','shield','computer'].map(k=>esc(dkName(x[k]))+(x[k]===y[k]?'':' → '+esc(dkName(y[k])))).join(' · ');
  const note=m.issue||m.change;
  const editable=known&&dockEditable(G)&&!G.over&&!m.issue&&(!q.ship||q.ship.to===null&&G.colonies.some(c=>G.worlds[c.id].sys===q.ship.sys));
  const action=editable?btn(q.ship?'Review refit':'Try in dock','applyTrial16()','active'):btn('Fleet refits','openRefitRoster16()');
  return '<section class="treeBench16"><div class="treeTools16"><h4>Ship comparison</h4>'+menu+'</div><div class="treeModels16"><div>'+dockSprite(m.draft,121)+'<small>'+DOCK_HULLS[y.hull].name+'</small></div>'+
   metricTable16(m,[['free','Free space'],['cost','Design PP'],['cp','Command'],['rp','Lab RP'],['guard','Guard'],['agility','Agility'],['drive','pc / turn'],['range','Range · pc']])+'</div><small>'+details+'</small>'+
   '<p class="'+(m.issue?'alarm10':'')+'">'+esc(note)+'</p><div class="treeTools16"><small>'+(known?'Known systems':'Projection only')+(m.quote!==null?' · '+(q.ship?'Refit':'New hull')+' estimate '+m.quote+' PP':'')+'</small>'+action+'</div></section>'
 }
 const k=sciProjectKey24(key),p=sciProject(key);
 if(!p)return '';
 const id=v.colony,c=colonyAt(t,id);if(!c)return '';
 const menu=benchSwitch25(G.colonies.map(col=>({id:col.id,label:G.worlds[col.id].name})),id,false);
 const b=technologyBuilding16(t,id,k),status=c.built.includes(k)?'Already installed':ecPossible(t,c,k)?ecCost(t,c,k)+' PP · '+ecProject(t,c,k).upkeep+' BC upkeep':'Unavailable at this colony';
 const result=b?metricTable16(b,[['food','Food balance'],['pp','Industry'],['rp','Research'],['net','Empire BC'],['growth','Growth · k'],['limit','Capacity · M']])+'<small>After construction with current jobs and the projected research. '+(b.climate!==b.prior?esc(b.prior)+' → '+esc(b.climate):'')+'</small>':'';
 return '<section class="treeBench16"><div class="treeTools16"><h4>Colony forecast</h4>'+menu+'</div>'+result+'<div class="treeTools16"><span>'+status+'</span>'+btn('Construction','openBuild('+id+')')+(key==='transport'&&G.realm16&&known?btn('Territories','openRealms16()'):'')+'</div></section>'
}
function treeCompact16(s){
 const gains=technologyMini16(G,s);
 if(!gains.length)return '';
 const choice=treeSlots16().find(x=>x.id===tree16.pick),hull=choice?.design.hull||0;
 return '<details class="mini16"><summary>'+gains.length+' miniaturization changes · '+DOCK_HULLS[hull].name+'</summary><div class="stepList16">'+gains.map(({k,from,to})=>{
  const a=dockGear(G,{hull},k),b=dockGear(s,{hull},k);
  return '<div><b>'+esc(sciName(G,k))+'</b><span>'+a.space+' → '+b.space+' space · '+a.cost+' → '+b.cost+' PP</span><small>M'+from+' → M'+to+'</small></div>'
 }).join('')+'</div><small>Per item. Ships already in service retain their installed equipment until refitted.</small></details>'
}
function backToDock16(){
 if(tree16?.game!==G||!tree16.origin)return openDock();
 dkView=tree16.origin;dkRender(true)
}
function applyTrial16(){
 const v=tree16;
 if(v?.game!==G||!dockEditable(G)||G.over||!G.tech.includes(v.goal))return;
 const q=treeSlots16().find(x=>x.id===v.pick);if(!q)return;
 const m=technologyTrial16(G,G,q,v.goal);if(m.issue||!dockShape(G,m.draft))return toast(m.issue||'Review the design name first.');
 if(q.ship&&!G.colonies.some(c=>q.ship.to===null&&G.worlds[c.id].sys===q.ship.sys))return;
 if(v.origin&&v.origin===dkView&&((q.ship&&q.ship.id===dkView.shipId)||(!q.ship&&dkView.shipId===null&&q.slot===dkView.slot)))dkRender(true);
 else if(q.ship)openRefit(q.ship.id);else openDock(v.colony,q.slot);
 if(q.ship)dkView.refit=m.draft;else dkView.plans[q.slot]=m.draft;
 dkRender(true);toast('Draft only. Review the changes before committing.')
}
function openRefitRoster16(){
 const rows=technologyRefits16(G),ready=rows.filter(q=>q.ready);
 const notes=!dockEditable(G)?'Each yard applies the automatic design for that hull.':'Each proposal preserves the hull, special systems and array groups. It tries the best available computer and the strongest shield that fits the existing layout.';
 const header='<div class="treeTools16"><h4>'+ready.length+' available now · '+rows.length+' commissioned</h4><div class="barrow">'+btn('Design Dock','openDock()')+btn('Technology tree','openTechnology16()')+btn('Fleets','openFleets()')+'</div></div><p>'+notes+' Selecting a proposal opens the dock for review.</p>';
 const items=rows.map(q=>{
  const f=q.ship,start=q.before.rating+Number(!!f.academy),place=f.to===null?G.stars[f.sys].name:'To '+G.stars[f.to].name;
  const improvements=[...q.systems,...(f.wear16?['Repairs '+f.wear16]:[])].join(' · ')||'Current layout';
  const next=q.issue||G.worlds[q.wid].name+' · '+q.cost+' PP';
  return '<section class="refitCard16">'+dockSprite(q.design,88)+'<div><b>'+esc(f.name)+'</b><small>'+esc(place)+' · '+esc(DOCK_HULLS[q.design.hull].name)+'</small></div><div><b>'+esc(improvements)+'</b><small>Rating '+start+' → '+(start+q.delta)+' · '+esc(next)+'</small></div><div class="barrow">'+btn('Inspect','openShip('+f.id+')')+(q.ready?btn('Review refit','tryRefit16('+f.id+')','active'):fleetRefitAction27(f))+'</div></section>'
 }).join('');
 show('Fleet refits','<div class="tree16">'+header+(items||'<p>No commissioned hulls are available. Build a ship in the Design Dock first.</p>')+'</div>','Shipyard review',true)
}
function tryRefit16(id){
 const q=technologyRefits16(G).find(a=>a.ship.id===id&&a.ready);
 if(!q)return openRefitRoster16();
 openRefit(id,q.wid);dkView.refit=q.draft;dkRender(true)
}
function compareHulls16(){
 const d=dkDesign(),wid=dkView.wid,rows=technologyHulls16(G,d,wid),locked=!dockEditable(G)||!!dkShip()||!!G.over;
 const deck=rows.map(r=>{
  const m=r.metrics;
  const action=r.missing?btn('See research',"openTechnology16('"+r.missing+"',true)"):r.hull===d.hull?'<span class="aqua">Current hull</span>':btn('Try hull',"dkChange('hull',"+r.hull+")",'active',locked);
  return '<section class="hullCard16 '+(r.hull===d.hull?'currentHull16':'')+'"><div class="treeTools16"><h4>'+esc(r.name)+'</h4><b>'+r.cost+' PP</b></div>'+dockSprite(r.draft,165)+'<div class="hullNumbers16">'+
   [['Free space',m.free+' / '+m.capacity],['Guard',m.guard],['Rating',m.rating],['Lab RP','+'+m.rp],['Command',m.cp+' CP'],['Extra upkeep',r.surcharge+' BC']].map(([title,value])=>'<div><small>'+title+'</small><b>'+value+'</b></div>').join('')+
   '</div><div class="treeTools16"><small class="'+(r.issue?'hullWarning16':'')+'">'+esc(r.issue||(r.turns?r.turns+' turns of output':'No industry'))+'</small>'+action+'</div></section>'
 }).join('');
 const tip=dkShip()?'Refits keep the original hull. These figures compare new construction.':!dockEditable(G)?'Automatic design is enabled. The comparison keeps equipment constant.':'Try a different hull to modify only the working draft.';
 show('Compare hulls','<div class="tree16"><div class="treeTools16"><b>'+esc(d.name)+' · '+esc(G.worlds[wid].name)+'</b>'+btn('Back to draft','dkRender(true)','gold')+'</div><p>'+tip+' Each hull carries the same groups and special systems. Automatic fittings may change to fit. The estimates exclude banked work and earlier orders. Upkeep shows the extra command charge for one new ship.</p><div class="hullDeck16">'+deck+'</div></div>','Same equipment · Six hull sizes',true)
}
