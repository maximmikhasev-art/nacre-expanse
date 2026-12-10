// The colony screen, the sortable ledger and the transport manifest share
// one live economic snapshot. Selecting a portrait never consumes a turn.
let ecOrder='name',ecAsc=true,ecCarry=null,ecKeepScroll=0;
const ecSign=x=>(x>0?'+':'')+x;
const ecPop=x=>(x/1000).toFixed(3).replace(/\.?0+$/,'')+' M';
const ecMini=(title,value)=>'<span><small>'+title+'</small><strong>'+value+'</strong></span>';
// A filmstrip is framed at the actual aspect of the panel, preserving the skyline.
function colonyScene25(climate){
  const row=['Ocean','Swamp'].includes(climate)?3:climate==='Tundra'?2:['Terran','Gaia'].includes(climate)?0:1;
  return '<span class="colonyScene25" aria-hidden="true" style="--horizon-row25:'+(-12.5-25*row)+'%;--panorama25:var(--colony25)"></span>'
}
function ecVisual25(k){
  return ({capital16:'government',housing:'ecology',goods:'fission',spy:'neural',outpost:'engineering',base:'lab',transport:'troopPods',scout:'scout',planet:'terraform'})[k]||k
}
function ecPaint(k,c){
  if(isDock26(k)&&c&&dockJob26(c,k))return '<span class="ecArt ecHull">'+dockSprite(dockJob26(c,k).design,96)+'</span>';
  return '<span class="ecArt">'+techArt25(ecVisual25(k),'ecPlate25')+'</span>'
}
function ecDay25(c,y,w){
  if(y.blockaded)return 'The last cargo berth stands empty. No supplies can reach this port.';
  if(y.short)return 'The ration office is short of '+y.short+' food this turn. Check the freight schedule.';
  if(ecDue(G,c))return 'The arrival hall is open for '+ecDue(G,c)+' million new residents.';
  if(y.imports)return 'Freighters are bringing in '+y.imports+' food this turn to keep the settlement supplied.';
  if(y.exports)return 'The loading crews have set aside '+y.exports+' food for other colonies this turn.';
  if(c.queue[0]==='housing')return 'The newest streets still have numbers in place of names.';
  if(c.queue[0]==='ship')return 'At the shipyard, families are packing for a world they have never seen.';
  if(c.queue[0]==='lab')return 'The science teams have already reserved their first nights in the new lab.';
  if(c.built.includes('portal'))return 'Beyond the harbour, the Containment Link draws a second horizon.';
  if(['Ocean','Swamp'].includes(w.climate))return 'Every morning the harbour reports the swell before it reads the flight times.';
  if(w.climate==='Tundra')return 'In the blue hour, the lights inside the airlocks look almost warm.';
  if(!['Gaia','Terran','Swamp'].includes(w.climate))return 'After every shift, the crew brushes dust from the airlock seals.';
  if(c.id===(G.realm16?G.realm16.capital:0))return 'The first train to the spaceport crosses the river before sunrise.';
  return 'The river still has its survey number. The people here have begun to give it names.'
}
function ecETA(c,y,k=c.queue[0]){
  const cost=ecCost(G,c,k);
  if(!cost)return k==='goods'?Math.floor(y.pp*(ecTrader13(G) ? .75 : .5))+' BC / turn':'Continuous';
  if(c.pp>=cost)return '1 turn';
  if(!y.pp)return 'No industry';
  const n=Math.max(1,Math.ceil((cost-c.pp)/y.pp));return n+' turn'+(n===1?'':'s');
}
function ecAdvance(id,ledger){
  refreshMap();if(ledger)openColonies();else openColony(id);
}
function ecAdjust(id,j,dir,ledger){
  const c=colonyAt(G,id),w=G.worlds[id],y=economy(G).rows[id];
  const from=dir<0?j:(j?((ecArable(G,w)&&c.jobs[0]&&y.net>=y.farm)||!c.jobs[3-j]?0:3-j):(c.jobs[2]?2:1));
  const to=dir>0?j:((j!==0&&ecArable(G,w)&&y.short)?0:j===1?2:1);
  ecCarry=null;
  if(moveJob(G,id,from,to))ecAdvance(id,ledger);else toast('Select an occupied job, then choose a destination.');
}
function ecPick(id,j,ledger){
  const c=colonyAt(G,id);
  if(!ecCarry||ecCarry.id!==id){
    if(!c.jobs[j]){toast('Choose a person first, then a different job.');return}
    ecCarry={id,j};
  }else{
    const old=ecCarry;ecCarry=null;
    if(j!==old.j&&!moveJob(G,id,old.j,j))toast('This world cannot support that occupation.');
  }
  if(ledger)openColonies(false);else openColony(id,false);
  refreshMap();
}
function ecJobs(c,y,j,ledger=false){
  const w=G.worlds[c.id],n=c.jobs[j],lock=!j&&!ecArable(G,w),held=ecCarry?.id===c.id&&ecCarry.j===j;
  const a=[c.id,j],icons=Array.from({length:n},()=>'<i aria-hidden="true"></i>').join('');
  const evt='ecPick('+a+','+ledger+')';
  const tip=lock?'No arable land':held?'Select a different occupation, or click again to cancel':'Select one million '+ecJob[j].toLowerCase()+' or place a selected group here.';
  return '<div class="ecJobs ecJ'+j+(held?' ecHeld':'')+'">'+
    btn('−','ecAdjust('+a+',-1,'+ledger+')','ecBtn',!n,'Move one million out of '+ecJob[j].toLowerCase())+
    '<button class="ecPeople" title="'+tip+'" aria-label="'+n+' '+ecJob[j]+'" aria-pressed="'+held+'" onclick="'+evt+'" '+(lock?'disabled':'')+'><span style="gap:'+(n>12?1:n>5?2:3)+'px">'+icons+'</span><b>'+n+'</b></button>'+
    btn('+','ecAdjust('+a+',1,'+ledger+')','ecBtn',lock||n===y.p,'Move one million into '+ecJob[j].toLowerCase())+'</div>';
}
function ecStatus(c,y,b){
  const w=G.worlds[c.id],f=b.routes.filter(r=>r.from===c.id||r.to===c.id);
  const links=f.map(r=>r.from===c.id?r.qty+' to '+esc(G.worlds[r.to].name):r.qty+' from '+esc(G.worlds[r.from].name));
  return (y.blockaded?'<b class="ecRed">Blockade · Farmer and worker output halved. Freight halted. </b>':'')+
   (y.residents?populationSummary14(c,y)+' ':'')+
   (y.short?'<b class="ecRed">Short by '+y.short+' food. '+(y.blockaded?'Assign farmers.':'Assign farmers or free more freighters.')+' </b>':'')+
   (links.length?'Food routes · '+links.join(', '):y.short?'':ecArable(G,w)?'Local harvest covers demand.':'Food is produced in sealed farms.')+
   (ecDue(G,c)?' · '+ecDue(G,c)+' M arriving':'');
}
function openColony(id,clear=true){
  const c=colonyAt(G,id),w=G.worlds[id];if(!c)return openColonies();
  if(clear)ecCarry=null;
  const b=economy(G),y=b.rows[id],key=c.queue[0],p=ecProject(G,c,key),price=ecPrice(c,G);
  const yields=[y.food+' / '+y.need+' food',y.pp+' PP',y.rp+' RP'];
  const values=['food per farmer','PP per worker','RP per scientist'];
  const labels=['Farmers','Workers','Scientists'];
  const hints=[y.farm,y.ore,y.science].map((base,j)=>{
    if(!y.residents)return base;
    const rates=y.residents.rows.map(v=>v.rates[j]),lo=Math.min(...rates),hi=Math.max(...rates);
    return lo===hi?lo:lo+'–'+hi;
  });
  const people=c.jobs.map((n,j)=>'<div class="ecJobRow"><div>'+techArt25(['farm','factory','lab'][j],'ecTrade25')+'<strong>'+labels[j]+'</strong><small>'+hints[j]+' '+values[j]+'</small></div>'+ecJobs(c,y,j)+'<div class="ecYield"><b>'+yields[j]+'</b><small>'+[y.short?'Shortage':y.imports?y.imports+' imported':y.exports?y.exports+' exported':'Local food',y.loss?y.loss+' cleanup':'No pollution','Research'][j]+'</small></div></div>').join('');
  const planets=G.stars[w.sys].worlds.map(i=>{
    const a=G.worlds[i],local=a.owner==='me'&&i!==id&&ecCarry?.id===id;
    const select=local?'ecLaunch('+id+','+i+','+ecCarry.j+')':a.owner==='me'?'openColony('+i+')':'openSystem('+w.sys+','+i+')';
    return '<button title="'+esc(local?'Move one million here immediately':a.name+' · '+a.climate)+'" class="ecMoon '+(i===id?'active':local?'ecReceiving':'')+'" onclick="'+select+'">'+planetIcon(a,32)+'<span>'+esc(a.name)+'</span></button>';
  }).join('');
  const infra=c.built.map(k=>'<button type="button" class="ecBuilding" title="'+esc(PROJECTS[k].desc)+'" onclick="ecBuildingInfo('+id+',&quot;'+k+'&quot;)">'+techArt25(ecVisual25(k),'ecInfra25')+'<span>'+esc(PROJECTS[k].name)+'</span></button>').join('');
  const govLines=[['foodPct','food'],['ppPct','industry'],['rpPct','research'],['bcPct','income'],['growthPct','growth']].filter(([k])=>y.g[k]).map(([k,label])=>ecSign(y.g[k])+'% '+label);
  const gov=govLines.length?' · Governor '+govLines.join(', '):'';
  const metric=(name,value,onclick)=>'<button class="ecMetric25" onclick="'+onclick+'"><small>'+name+' ›</small><strong>'+value+'</strong></button>';
  const summary='<div class="ecStrip">'+metric('Residents',ecPop(c.pop)+' / '+y.max+' M','openPopulation14('+id+')')+ecMini('Growth',ecSign(y.growth)+'k')+metric('Accounts',ecSign(y.bc)+' BC','ecReport('+id+')')+ecMini('Morale',ecSign(y.morale)+'%')+ecMini('Gravity',w.gravity+(y.gravity?' −'+y.gravity+'%':''))+metric('Treasury',G.bc+' BC','treasury10()')+'</div>';
  const summary2='<div class="ecHint">'+(ecCarry?'One million '+ecJob[ecCarry.j].toLowerCase()+' selected. Choose a job or another inhabited planet here.':'Choose a group and a new job, or use − and + to move 1 million people.')+'</div>';
  const order='<div class="ecOrder"><button class="ecPreview" onclick="openBuild('+id+')" title="Change production">'+ecPaint(key,c)+'</button><div><small>Production</small><b>'+esc(p.name)+'</b><small>'+(p.cost?c.pp+' / '+p.cost+' PP · ':'')+ecETA(c,y)+'</small>'+
    (p.cost?'<div class="ecTrack"><i style="width:'+Math.min(100,100*c.pp/p.cost)+'%"></i></div>':'')+'</div></div>'+
    '<div class="ecTools">'+btn('Build','openBuild('+id+')','gold')+btn('Shipyard','openBuild('+id+',"Shipyard")')+governorButton16(c)+(p.cost?btn(c.paid?'Funded':price?'Buy · '+price+' BC':'Ready','ecBuy('+id+')','',c.paid||!price||price>G.bc,'Pay for delivery next turn.'):btn('Research','openResearch()'))+'</div>'+
    '<div class="ecHint">'+(c.repeat?'Repeat production':c.queue.length>1?'Next · '+c.queue.slice(1).map(k=>esc(ecProject(G,c,k).name)).join(' · '):esc(p.desc))+'</div>';
  const capital=id===(G.realm16?G.realm16.capital:0);
  const scene='<div class="ecVista ecVista'+w.climate+'">'+colonyScene25(w.climate)+'<div class="ecLocale"><small>'+esc([capital?'Imperial capital':'Settlement',w.climate].join(' · '))+'</small><b>'+esc(w.name)+'</b><span>'+esc(ecDay25(c,y,w))+'</span></div></div>';
  const facilities=infra?'<div class="ecStructures" aria-label="Facilities">'+infra+'</div>':'';
  const colonyNav='<div class="ecTools ecNav25">'+btn(y.short?'Resolve food shortage':'Food and freight','openLogistics21('+id+')',y.short?'gold':'')+btn('Design Dock','openDock('+id+')')+(c.built.includes('portal')?btn('Drift Relay expedition','openPortal('+id+')','gold'):'')+(G.colonies.length>=2&&y.p>=2?btn('Move residents','ecTransferMenu('+id+')'):'')+btn('Leaders','openLeaders()')+btn('System','openSystem('+w.sys+','+id+')')+btn('All colonies','openColonies()')+'</div>';
  show('Colony management','<div class="ecShell ecHome25">'+scene+summary+nativeLedger15(w,y)+(y.disruption?'<div class="barrow">'+btn('Reserve power · −'+y.disruption+' PP · Repairs','openNews15()','gold')+'</div>':'')+'<div class="ecDesktop"><div class="ecSiblings">'+planets+'</div><div class="ecLabor">'+people+summary2+'</div><div class="ecYard">'+order+'</div></div>'+
    '<div class="ecHint ecStatus25">'+ecStatus(c,y,b)+gov+'</div>'+facilities+colonyNav+'</div>',
    G.stars[w.sys].name+' system · '+w.size+' · '+w.mineral+' minerals'+(w.special?' · '+w.special:''),true)
}
function ecBuildingInfo(id,k){
  const c=colonyAt(G,id),p=PROJECTS[k],n=ecSale(G,id,k);
  const msg=n?'Salvage this structure for '+n+' BC. One structure can be sold each turn at this colony.':c.soldTurn===G.turn?'A structure has already been sold here this turn.':k==='biosphere'?'The colony needs these biospheres for current or incoming residents.':ecBases.includes(k)?'A yard order or upgrade needs this base.':'This planet-wide improvement is permanent.';
  show(p.name,'<div class="ecShell"><div class="ecOrder">'+ecPaint(k)+'<div><b>'+p.desc+'</b><p>Base upkeep · '+p.upkeep+' BC per turn</p></div></div><p>'+msg+'</p><div class="ecTools">'+btn('Keep','openColony('+id+')')+(k==='portal'?btn('Drift Relay expedition','openPortal('+id+')','gold'):'')+btn('Sell for '+n+' BC','ecDoSell('+id+',\"'+k+'\")','danger',!n)+'</div></div>',G.worlds[id].name+'  /  Facilities');
}
function ecDoSell(id,k){if(!ecSell(G,id,k))toast('Sale unavailable.');ecAdvance(id,false)}
function ecBuy(id,ledger=false){
  const c=colonyAt(G,id),k=c.queue[0],price=ecPrice(c,G);
  show('Buy '+ecProject(G,c,k).name,'<div class="ecShell"><div class="ecOrder">'+ecPaint(k,c)+'<div><p>Complete the project on '+esc(G.worlds[id].name)+' next turn for <b class="credits">'+price+' BC</b>?</p><p>Remaining treasury · '+(G.bc-price)+' BC</p></div></div><div class="ecTools">'+btn('Cancel',ledger?'openColonies()':'openColony('+id+')')+btn('Confirm purchase','ecDoBuy('+id+','+ledger+')','gold',price>G.bc)+'</div></div>','Treasury  /  '+G.bc+' BC');
}
function ecDoBuy(id,ledger){if(!rush(G,id))toast('Purchase unavailable.');ecAdvance(id,ledger)}
function ecModify(id,k,how){
  if(G.over||G.battle)return;
  const c=colonyAt(G,id),q=c.queue.slice();
  if(queueVisit16)queueVisit16.slot=-1;
  if(how==='replace'){if(q.length>1&&q.slice(1).includes(k)&&!ecRepeatable(k))q.splice(q.indexOf(k,1),1);q[0]=k;if(!PROJECTS[k].cost)q.splice(1)}
  if(how==='append'){if(!PROJECTS[q.at(-1)].cost)q.pop();q.push(k)}
  if(how==='drop'){q.splice(k,1);if(!q.length)q.push('goods')}
  if(how==='up'&&k>0)[q[k],q[k-1]]=[q[k-1],q[k]];
  if(how==='repeat'&&q.length===1&&ecRepeatable(q[0])&&ecQueueValid(G,c,q))c.repeat=!c.repeat;
  if(!setQueue(G,id,q)){toast('That order conflicts with the current production queue.');return}
  refreshMap();openBuild(id,ecGroup);
}
let ecGroup='All';
// Selection and quantity belong to this visit. Only a confirmed order changes the colony.
function ecShipyard26(c,y,visit,preferred){
  const free=dockCapacity26(G,c);
  if(Number.isInteger(preferred)&&G.designs[preferred]){visit.yardSlot26=preferred;visit.yardQty26=1}
  const slot=visit.yardSlot26??0;
  const qty=visit.yardQty26=Math.max(1,Math.min(free,visit.yardQty26||1));
  const plans=G.designs.map((_,i)=>{
    const draft=dockTemplate(G,i),design=dockSnapshot(G,draft),hull=DOCK_HULLS[design.hull];
    const cost=dockPrice(G,design,null),issue=dockIssue(G,c,draft,null);
    return {design,hull,cost,issue};
  });
  const cards=plans.map(({design,hull,cost,issue},i)=>{
    const time=y.pp?Math.max(1,Math.ceil(cost/y.pp)):0;
    const status=!dockCanFit(c,design)?'Needs Star Base':!time?'No industry':'~'+time+' turn'+(time===1?'':'s');
    const paint=['#80d3fe','#f69553','#aa8ff3','#ed8dad','#76dcb7','#f7c95f'][design.livery];
    return '<button type="button" data-plan="'+i+'" aria-pressed="'+(i===slot)+'" class="ecDesign26" onclick="ecSelect26('+i+')" title="'+esc(issue||'Select design '+(i+1)+' · '+design.name)+'">'+
      '<span class="ecPort26" style="--paint26:'+paint+'">'+hullPortrait25(design.hull)+'</span>'+
      '<span><b>'+esc(design.name)+'</b><small>'+esc(hull.name)+' · '+hull.cp+' CP</small></span>'+
      '<span class="ecUnit26"><b>'+cost+' PP</b><small>'+status+'</small></span></button>';
  }).join('');
  const {design,cost,issue}=plans[slot];
  const reason=issue||(G.battle||G.council?.pending?'Finish the pending decision first.':'');
  // At most one finished order per turn. Stored work and any carry-over
  // pay down the actual queue before they reach the selected design.
  const ahead=c.queue.reduce((sum,k)=>sum+ecCost(G,c,k),0);
  const ppNeeded=ahead+qty*cost-c.pp;
  const turns=Math.max(7-free+qty,ppNeeded<=0?0:y.pp?Math.ceil(ppNeeded/y.pp):Infinity);
  const eta=Number.isFinite(turns)?(qty>1?'Final launch':'Launch')+' in ~'+turns+' turn'+(turns===1?'':'s'):'Waiting for industry';
  const last=c.queue.at(-1),notice=c.repeat?'Adding ships ends Repeat.':!ecCost(G,c,last)?'Replaces '+ecProject(G,c,last).name+'.':'';
  const step=(inc,label)=>'<button type="button" class="ecStep26" aria-label="'+(inc<0?'Decrease':'Increase')+' quantity" onclick="ecQuantity26('+inc+')"'+(reason||qty+inc<1||qty+inc>free?' disabled':'')+'>'+label+'</button>';
  return '<div class="ecShipyard26"><div class="ecYardHead26"><b>'+(dockEditable(G)?'Saved designs':'Automatic designs')+'</b><span>'+free+' of 7 slots free</span></div>'+
    '<div class="ecDesignList26" role="group" aria-label="Ship designs">'+cards+'</div>'+
    '<div class="ecBatch26"><div class="ecBatchHead26"><strong>'+esc(design.name)+'</strong>'+btn(dockEditable(G)?'Edit design':'View design','openDock('+c.id+','+slot+')')+'</div>'+
    '<div class="ecBatchControls26"><div class="ecCount26" role="group" aria-label="Ship quantity">'+step(-1,'−')+'<output aria-label="Quantity">'+qty+'</output>'+step(1,'+')+'</div>'+
    btn('Add '+qty+' to queue','ecBuildShips26('+c.id+','+slot+','+qty+')','gold ecAdd26',!!reason,reason)+'</div>'+
    '<div class="ecQuote26" role="status" title="Launch estimates include stored work and earlier orders at current output.">'+(reason?'<span class="ecRed">'+esc(reason)+'</span>':'<b>'+cost*qty+' PP total</b> · '+eta+(notice?' · '+esc(notice):''))+'</div></div></div>';
}
function ecDraft26(){
  const v=queueVisit16;
  return v&&v.game===G&&v.turn===G.turn&&lastWindow10==='Construction'&&ecGroup==='Shipyard'?v:null
}
function ecSelect26(slot,quantity=1){
  const v=ecDraft26();if(!v||!G.designs[slot])return;
  const c=colonyAt(G,v.id),root=document.querySelector('.ecShipyard26');
  if(!c||!root)return;
  const action=document.activeElement?.getAttribute('onclick');
  v.yardSlot26=slot;v.yardQty26=quantity;
  root.outerHTML=ecShipyard26(c,economy(G).rows[c.id],v);
  const target=[...document.querySelectorAll('.ecShipyard26 button:not(:disabled)')].find(b=>b.getAttribute('onclick')===action);
  (target||document.querySelector('.ecAdd26:not(:disabled)')||document.querySelector('.ecDesign26[aria-pressed=true]'))?.focus({preventScroll:true});
}
function ecQuantity26(delta){
  const v=ecDraft26();if(v)ecSelect26(v.yardSlot26??0,v.yardQty26+delta)
}
function ecBuildShips26(id,slot,qty){
  const v=ecDraft26();if(!v||id!==v.id||slot!==(v.yardSlot26??0)||qty!==v.yardQty26||!governorFree16(G))return;
  const c=colonyAt(G,id);
  if(!c||!dockQueue(G,id,slot,qty))return toast(c&&dockIssue(G,c,dockTemplate(G,slot),null)||'Check the available queue slots.');
  v.slot=-1;v.yardQty26=1;
  refreshMap();openBuild(id,'Shipyard');
  (document.querySelector('.ecAdd26:not(:disabled)')||document.querySelector('.ecDesign26[aria-pressed=true]'))?.focus({preventScroll:true});
  toast(qty+' × '+dockTemplate(G,slot).name+' queued at '+G.worlds[id].name+'.');
}
function openBuild(id,group='All',preferred){
  const reset=group!==ecGroup;
  ecGroup=group;
  const c=colonyAt(G,id);if(!c)return openColonies();
  const b=economy(G),y=b.rows[id],active=c.queue[0],price=ecPrice(c,G);
  const visit=startQueueVisit16(c),yard=group==='Shipyard';
  const order=c.queue.map((k,i)=>'<div class="ecQueue"><span>'+(i+1)+'</span>'+
    btn(ecProject(G,c,k).name,'chooseSlot16('+id+','+i+')','govQueueName16'+(visit.slot===i?' active':''),!i&&c.paid,'Select this project, then choose a new slot or click again to remove it.')+
    btn('↑','ecModify('+id+','+i+',\'up\')','ecBtn',!i||!PROJECTS[k].cost||(i===1&&c.paid),'Move up')+
    btn('×','ecModify('+id+','+i+',\'drop\')','ecBtn',(!i&&c.paid)||(k==='dock'&&!!c.dockJob?.ship),k==='dock'&&c.dockJob?.ship?'A refit must be completed':'Remove from queue')+'</div>').join('');
  const scroll=typeof document!=='undefined'?document.querySelector('.ecCatalogue')?.scrollTop:0;
  const available=Object.keys(PROJECTS).filter(k=>!isDock26(k)&&ecPossible(G,c,k));
  const groups={
    All:available,Shipyard:[],
    Space:['scout','base','ship','outpost','freight','transport','starbase','battlestation','fortress','portal','academy'],
    Industry:['capital16','factory','robotic','mine','foundry','recycler','processor','renewer','waste','androidW','gravity','port','exchange','goods'],
    Research:['lab','astro','university','cybernet','autolab','androidS','spy']
  };
  groups.Colony=available.filter(k=>!groups.Space.includes(k)&&!groups.Industry.includes(k)&&!groups.Research.includes(k));
  const filter='<div class="ecTools ecFilters">'+Object.keys(groups).filter(g=>g==='Shipyard'||g==='All'||groups[g].some(k=>available.includes(k))).map(g=>btn(g,'openBuild('+id+','+JSON.stringify(g)+')',g===group?'active':'')).join('')+'</div>';
  const keys=available.filter(k=>groups[group]?.includes(k));
  const rows=keys.map(k=>{
    const p=ecProject(G,c,k),now=active===k,restricted=(!ecRepeatable(k)&&c.queue.includes(k));
    const arg=id+',\''+k+'\',';
    return '<div class="ecChoice '+(now?'ecCurrent':'')+'"><button class="ecChoose" '+(now||c.paid||c.dockJob?.ship&&(active==='dock'||!p.cost)?'disabled':'')+' title="Make current project" onclick="ecModify('+arg+'\'replace\')">'+ecPaint(k)+'<span><b>'+esc(p.name)+'</b><small>'+esc(p.desc)+'</small></span><span class="ecFigure"><b>'+(p.cost?p.cost+' PP':'Ongoing')+'</b><small>'+ecETA(c,y,k)+(p.upkeep?' · '+p.upkeep+' BC upkeep':'')+'</small></span></button>'+
      btn('+','ecModify('+arg+'\'append\')','ecBtn',restricted||(c.queue.length>=7&&!!PROJECTS[c.queue.at(-1)].cost),'Add to production queue')+'</div>';
  }).join('');
  const catalogue=yard?ecShipyard26(c,y,visit,preferred):'<div class="ecHint ecBuildHint25">Choose a project to start it now. Use + to add it after current work.</div>'+'<div class="ecCatalogue">'+(rows||'<div class="ecHint">No more projects here. Select All for other options.</div>')+'</div>';
  show('Construction','<div class="ecShell ecBuild25"><div class="ecBuild"><div class="ecBrowse">'+filter+catalogue+'</div><div class="ecSide"><div class="ecStrip">'+ecMini('Stored',c.pp+' PP')+ecMini('Per turn',y.pp+' PP')+ecMini('Funds',G.bc+' BC')+'</div>'+
    '<div class="ecTools">'+btn('Design Dock','openDock('+id+')',yard?'':'gold',false,'Design and commission a ship, or refit one in orbit.')+btn('Build plans','openPlans13('+id+')','',false,'Save this queue or copy orders from another colony.')+governorButton16(c)+'</div><h3>Production queue</h3>'+queueSlots16(c)+order+'<div class="ecHint">'+(visit.slot<0?(yard?'Each ship has its own slot. Select an order and a slot to move it. Editing a design leaves queued ships unchanged.':'Use + to add a project. Select a queued order, then a slot to move it. Stored work carries over.'):'Slot '+(visit.slot+1)+' selected. Choose another slot to move this order or select it again to remove it.')+'</div>'+
    '<div class="ecTools">'+(yard&&(!ecRepeatable(active)||c.queue.length>1)?'':btn(c.repeat?'Repeating':'Repeat','ecModify('+id+',0,\'repeat\')',c.repeat?'active':'',!ecRepeatable(active)||c.queue.length>1))+
    (PROJECTS[active].cost?btn(c.paid?'Funded':'Buy · '+price+' BC','ecBuy('+id+')','',price>G.bc||!price||c.paid):'')+'</div>'+
    '<div class="ecTools">'+btn('Colonies','openColonies()')+btn('Cancel edits','undoQueue16('+id+')','',!queueChanged16(c))+btn('Done','openColony('+id+')','gold')+'</div></div></div></div>',G.worlds[id].name+(yard?'  /  Shipyard':'  /  Shipyard and industry'),true);
  if(scroll&&!reset){const el=document.querySelector('.ecCatalogue');if(el)el.scrollTop=scroll}
}
// Remember each ledger's place while the player visits a colony or its shipyard.
// A new campaign or restored position gets a clean selection and fresh counts.
let ecSession13=null,ecMode13='jobs',ecFilter13='all',ecChoice13='',ecScroll13=0;
function ecSessionStart13(){
  if(ecSession13===G)return;
  ecSession13=G;ecMode13='jobs';ecFilter13='all';ecChoice13='';ecScroll13=ecKeepScroll=0;
  ecCarry=null;ecOrder='name';ecAsc=true;
}
function ecModeSelect13(mode,task=''){
  ecSessionStart13();ecMode13=mode;
  if(task){ecChoice13=task;ecFilter13='all';ecScroll13=0}
  openColonies();
}
function ecProjectSort13(a,b,rows){
  const group=k=>isDock26(k)||ecVessels.includes(k)?0:k==='freight'?1:k==='spy'||ecBots.includes(k)?3:k==='housing'?4:k==='goods'?5:2;
  const score=c=>group(c.queue[0]),pa=ecProject(G,a),pb=ecProject(G,b);
  const turns=(c,p)=>p.cost<=c.pp?0:rows[c.id].pp?Math.ceil((p.cost-c.pp)/rows[c.id].pp):Infinity;
  return score(a)-score(b)||(score(a)===0?(dockJob26(b,b.queue[0])?.design.hull??1)-(dockJob26(a,a.queue[0])?.design.hull??1):0)||
    (score(a)===3?0:pb.cost-pa.cost)||pa.name.localeCompare(pb.name)||turns(b,pb)-turns(a,pa)||0;
}
function ecSort(key){
  ecAsc=ecOrder===key?!ecAsc:key==='name'||key==='project';ecOrder=key;
  ecKeepScroll=ecScroll13=0;openColonies();
}
function ecOrderedColonies13(b){
  const v=c=>{const y=b.rows[c.id];return {name:G.worlds[c.id].name,pop:c.pop,food:y.net,pp:y.pp,rp:y.rp,bc:y.bc}[ecOrder]};
  return G.colonies.slice().sort((c,d)=>(ecAsc?1:-1)*(ecOrder==='project'?ecProjectSort13(c,d,b.rows):typeof v(c)==='string'?v(c).localeCompare(v(d)):v(c)-v(d))||c.id-d.id);
}
function ecSpotlight25(list,b){
  const c=list.find(v=>b.rows[v.id].short)||list.find(v=>v.id===(G.realm16?G.realm16.capital:0))||list[0];
  if(!c)return '';
  const w=G.worlds[c.id],y=b.rows[c.id];
  return '<button class="ecFront25" onclick="openColony('+c.id+')" aria-label="Manage '+esc(w.name)+'">'+colonyScene25(w.climate)+'<span class="ecFrontLabel25"><small>'+(y.short?'Food shortage':c.id===(G.realm16?G.realm16.capital:0)?'Imperial capital':'Settlement')+'</small><strong>'+esc(w.name)+'</strong><span>'+esc(w.climate)+' · '+ecPop(c.pop)+' residents</span></span><span class="ecEnter25">View colony ›</span></button>'
}
function openColonies(clear=true){
  ecSessionStart13();
  if(clear)ecCarry=null;
  const b=economy(G),list=ecOrderedColonies13(b);
  const sort=(label,key)=>btn(label+(ecOrder===key?(ecAsc?' ▲':' ▼'):''),'ecSort(\''+key+'\')',ecOrder===key?'active':'');
  const top='<div class="ecStrip">'+ecMini('Population',ecPop(b.pop))+ecMini('Food',ecSign(b.food)+(b.short?' · '+b.short+' short':''))+ecMini('Free freighters',b.free+' / '+G.freight)+ecMini('Industry',b.pp+' PP')+ecMini('Research',b.rp+' RP')+ecMini('Treasury',G.bc+' BC')+'</div>';
  const busy=ecMode13==='build',idle=G.colonies.filter(c=>!ecCost(G,c)).length;
  const tabs='<div class="ecTabs13">'+btn('Workforce',"ecModeSelect13('jobs')",busy?'':'active')+btn('Production',"ecModeSelect13('build')",busy?'active':'')+
    btn('Auto Build'+(G.colonies.some(c=>c.governor16)?' · '+G.colonies.filter(c=>c.governor16).length:''),'openGovernor16()','',false,'Set construction policies for one colony or the entire empire')+
    '<span>'+idle+' idle · '+G.colonies.filter(c=>b.rows[c.id].net<0).length+' food deficits'+(b.short?' · <b class="ecRed">'+b.short+' food missing</b>':'')+'</span></div>';
  if(busy)return ecProduction13(b,list,sort,top+tabs);
  const head='<div class="ecTable ecHead">'+sort('Colony','name')+sort('Population','pop')+sort('Food','food')+sort('Industry','pp')+sort('Science','rp')+sort('Production','project')+sort('Net BC','bc')+'</div>';
  const entries=list.map(c=>{
    const w=G.worlds[c.id],y=b.rows[c.id],k=c.queue[0],cost=ecPrice(c,G);
    const cells=[0,1,2].map(j=>'<div>'+ecJobs(c,y,j,true)+'<small class="'+(j===0&&y.short?'ecRed':'')+'">'+[ecSign(y.net)+' food'+(y.short?' · '+y.short+' short':''),y.pp+' PP',y.rp+' RP'][j]+'</small></div>').join('');
    return '<div class="ecTable ecWorkRow25"><button class="ecColName" onclick="openColony('+c.id+')">'+colonyScene25(w.climate)+'<span><b>'+esc(w.name)+'</b><small>'+(y.blockaded?'Blockade':y.residents?'Census · '+w.climate:w.climate)+'</small></span></button>'+
      '<button class="ecColPop" title="Transfer residents" onclick="ecTransferMenu('+c.id+')">'+ecPop(c.pop)+'<small>'+ecSign(y.growth)+'k / turn</small></button>'+cells+
      '<div class="ecColProd"><button title="Change production" onclick="openBuild('+c.id+')">'+esc(ecProject(G,c,k).name)+'<small>'+(c.governor16?'Auto · ':'')+ecETA(c,y)+'</small></button>'+
      (cost&&!c.paid?btn('Buy','ecBuy('+c.id+',true)','ecBtn',cost>G.bc,cost+' BC'):'')+'</div><strong class="'+(y.bc<0?'ecRed':'credits')+'">'+ecSign(y.bc)+'</strong></div>';
  }).join('');
  show('Colonies','<div class="ecShell ecRoster25">'+ecSpotlight25(list,b)+top+tabs+
    '<div class="ecLedger ecWork25" onscroll="ecKeepScroll=this.scrollTop">'+head+entries+'</div><div class="ecHint">'+(ecCarry?'Choose the destination job on the same row.':'Select a name for the colony, population for transfers, or production to edit the queue. Choose a group and a new job to move 1 million people.')+'</div>'+
    '<div class="ecTools">'+btn('Logistics','openLogistics21()')+btn('Planets','openPlanets()')+btn('Return','dismiss()','gold')+'</div></div>',list.length+' '+(list.length===1?'settlement':'settlements')+'  /  '+ecSign(b.income)+' BC per turn',true);
  if(ecKeepScroll&&typeof document!=='undefined'){const el=document.querySelector('.ecLedger');if(el)el.scrollTop=ecKeepScroll}
}
function ecNames13(q){return q.map(k=>esc(PROJECTS[k].name)).join(' → ')}
function ecPlanResult13(p){
  const added=p.added.length?'<span class="aqua">+ '+ecNames13(p.added)+'</span>':'';
  if(!p.skipped.length)return added||'<small>No changes</small>';
  const reasons=p.skipped.map(x=>esc(PROJECTS[x.key].name)+' · '+esc(x.reason)).join('<br>');
  if(p.skipped.length===1)return added+'<small>'+reasons+'</small>';
  return added+'<details><summary>'+p.skipped.length+' skipped</summary><small>'+reasons+'</small></details>';
}
function openPlans13(id,remove=-1){
  ecSessionStart13();
  const c=colonyAt(G,id);if(!c)return openColonies();
  const q=c.queue.filter(k=>!isDock26(k)),plans=G.buildPlans||[],full=plans.length>=EC_PLAN_LIMIT;
  const rows=plans.map((plan,i)=>{
    const p=ecPlanPreview(G,id,plan.queue);
    const removeButtons=remove===i?btn('Keep','openPlans13('+id+')')+btn('Delete plan','ecDropPlan13('+id+','+i+')','danger'):btn('Remove','openPlans13('+id+','+i+')');
    return '<section class="ecPlanLine13"><div><b>'+esc(plan.name)+'</b><small>'+ecNames13(plan.queue)+'</small><div class="ecResult13">'+ecPlanResult13(p)+'</div></div>'+
      '<div class="ecTools">'+btn('Queue here','ecUsePlan13('+id+','+i+')','gold',!p.added.length)+btn('Across colonies',"ecModeSelect13('build','p"+i+"')")+removeButtons+'</div></section>';
  }).join('');
  const note=!q.length?'Add a regular project to save this queue.':full?'All eight plans are in use. Remove a plan to free a slot.':'Name this queue to use it on other colonies.';
  const form='<form class="ecSavePlan13" onsubmit="event.preventDefault();ecStorePlan13('+id+',this.elements.planName.value)"><label for="ecPlanName13">Plan name</label>'+
    '<input id="ecPlanName13" name="planName" placeholder="e.g. Frontier industry" maxlength="'+EC_NAME_LIMIT+'" required autocomplete="off" '+(full||!q.length?'disabled':'')+'>'+
    '<button type="submit" class="gold" '+(full||!q.length?'disabled':'')+'>Save queue</button></form>';
  show('Build plans','<div class="ecShell"><div class="ecPlanSource13"><strong>Current queue · '+esc(G.worlds[id].name)+'</strong><div>'+(ecNames13(q)||'Yard order only')+'</div>'+
    '<small>'+note+(q.length!==c.queue.length?' Design Dock contracts stay at this yard.':'')+(c.repeat?' Repeat stays local.':'')+'</small>'+form+'</div>'+
    '<h3>Saved plans · '+plans.length+' / '+EC_PLAN_LIMIT+'</h3>'+
    '<div class="ecHint">Plans fill missing projects in order, up to seven slots. Funded work stays first. Stop Repeat before adding orders.</div>'+
    (rows||'<div class="ecHint">Use + in Construction to line up several projects, then save the queue here.</div>')+
    '<div class="ecTools">'+btn('Construction','openBuild('+id+')','gold')+btn('Production overview',"ecModeSelect13('build')")+btn('Colony','openColony('+id+')')+'</div></div>',G.worlds[id].name+'  /  Imperial production');
}
function ecStorePlan13(id,name){
  if(!ecSavePlan(G,id,name)){toast('Choose an unused name of 1–28 characters without angle brackets.');return}
  ecChoice13='p'+(G.buildPlans.length-1);refreshMap();openPlans13(id);toast('Build plan saved.');
}
function ecDropPlan13(id,i){
  if(ecDeletePlan(G,i)){ecChoice13='';refreshMap()}
  openPlans13(id);
}
function ecUsePlan13(id,i){
  const plan=G.buildPlans?.[i];
  if(!plan||!ecApplyPlan(G,id,plan.queue)){toast('No projects can be added here.');return}
  refreshMap();openBuild(id);toast('Queued at '+G.worlds[id].name+'.');
}
const ecViews13=[
  ['all','All',()=>true],
  ['idle','Idle',c=>!ecCost(G,c)],
  ['stalled','Stalled',(c,y)=>!!ecPrice(c,G)&&!y.pp],
  ['surplus','Surplus',(c,y)=>y.net>0],
  ['deficit','Deficit',(c,y)=>y.net<0],
  ['short','Unfed',(c,y)=>!!y.short]
];
function ecActions13(){
  const plans=(G.buildPlans||[]).map((p,i)=>({id:'p'+i,name:p.name,queue:p.queue,plan:true}));
  const keys=['factory','lab','farm','biosphere','marine','freight','scout','ship','outpost','base','spy',...Object.keys(PROJECTS)];
  const projects=[...new Set(keys)].filter(k=>ecPlanShape13(G,[k])).map(k=>({id:'k'+k,name:PROJECTS[k].name,queue:[k]}));
  return [...plans,...projects];
}
function ecDispatch13(id=null){
  if(ecSession13!==G||ecMode13!=='build')return;
  const choice=ecActions13().find(x=>x.id===ecChoice13),view=ecViews13.find(v=>v[0]===ecFilter13);
  if(!choice||!view)return;
  // Snapshot the filter before any colony can change its production or income.
  const b=economy(G),targets=ecOrderedColonies13(b).filter(c=>(id===null||c.id===id)&&view[2](c,b.rows[c.id]));
  let n=0;
  for(const c of targets)if(ecApplyPlan(G,c.id,choice.queue))n++;
  if(n)refreshMap();
  openColonies();toast(n?'Orders added at '+n+(n===1?' colony.':' colonies.'):'No eligible orders.');
}
function ecBrowseOrders25(){
  const options=ecActions13();
  const rows=options.map(o=>'<button type="button" class="ecPickPlan25'+(o.id===ecChoice13?' active':'')+'" data-order="'+esc(o.id)+'" onclick="ecChoice13=this.dataset.order;openColonies()">'+ecPaint(o.queue[0])+'<span>'+esc(o.name)+'<small>'+(o.plan?ecNames13(o.queue):esc(PROJECTS[o.queue[0]].desc))+'</small></span></button>').join('');
  show('Choose a project','<div class="ecShell">'+btn('Return to production','openColonies()')+'<p class="ecHint">Select a project to preview where it can be queued. Your colonies keep their current orders until you confirm.</p><div class="ecOrderGrid25">'+rows+'</div></div>','Empire production',true)
}
function ecProduction13(b,list,sort,header){
  const options=ecActions13(),choice=options.find(x=>x.id===ecChoice13)||
    options.find(x=>list.some(c=>ecPlanPreview(G,c.id,x.queue).added.length))||options[0];
  ecChoice13=choice.id;
  const select='<button class="ecPickPlan25" id="ecOrder13" onclick="ecBrowseOrders25()">'+ecPaint(choice.queue[0])+'<span><small>'+(choice.plan?'Build plan':'Project')+'</small>'+esc(choice.name)+'</span><b aria-hidden="true">›</b></button>';
  let visible=[];
  const filters=ecViews13.map(([k,label,accept])=>{
    const rows=list.filter(c=>accept(c,b.rows[c.id]));
    if(k===ecFilter13)visible=rows;
    return btn(label+' '+rows.length,"ecFilter13='"+k+"';ecScroll13=0;openColonies()",k===ecFilter13?'active':'');
  }).join('');
  const orderTitle=choice.plan?ecNames13(choice.queue):esc(choice.queue[0]==='goods'?ecProject(G,G.colonies[0],'goods').desc:PROJECTS[choice.queue[0]].desc);
  const head='<div class="ecProdRow13 ecHead">'+sort('Colony','name')+sort('Food','food')+sort('Industry','pp')+sort('Current order','project')+'<b>Queue preview</b><b>Order</b></div>';
  const previews=ecBatchPreview13(G,visible,choice.queue);let eligible=0;
  const entries=visible.map(c=>{
    const w=G.worlds[c.id],y=b.rows[c.id],p=previews.get(c.id),k=c.queue[0],idle=!ecCost(G,c);
    if(p.added.length)eligible++;
    const route=y.short?y.short+' unfed':y.imports?y.imports+' in':y.exports?y.exports+' out':'Local';
    const status=(c.governor16?'Auto · ':'')+[c.paid?'Funded':c.repeat?'Repeat':idle?'Idle':c.queue.length+' / 7',ecETA(c,y)].join(' · ');
    const queue=c.queue.map(k=>ecProject(G,c,k).name).join(' → ');
    return '<div class="ecProdRow13" data-production-id="'+c.id+'"><button class="ecWho13" onclick="openColony('+c.id+')">'+planetIcon(w,31)+'<span>'+esc(w.name)+'<small>'+ecPop(c.pop)+'</small></span></button>'+
      '<div class="ecFood13 '+(y.short?'ecRed':y.net>0?'aqua':'')+'"><b>'+ecSign(y.net)+'</b><small>'+route+'</small></div>'+
      '<div class="ecWork13"><b>'+y.pp+' PP</b><small>'+ecSign(y.bc)+' BC</small></div>'+
      '<button class="ecNow13" onclick="openBuild('+c.id+')" title="'+esc(queue)+'">'+esc(ecProject(G,c,k).name)+'<small class="'+(idle?'credits':'')+'">'+status+'</small></button>'+
      '<div class="ecResult13">'+ecPlanResult13(p)+'</div>'+
      btn('Queue','ecDispatch13('+c.id+')','ecAdd13',!p.added.length,'Queue '+choice.name+' at '+w.name)+'</div>';
  }).join('');
  const controls='<div class="ecTools ecFilters ecViews13">'+filters+'</div><div class="ecQuick13">'+select+
    '<small>'+orderTitle+'</small>'+btn('Queue at '+eligible+(eligible===1?' colony':' colonies'),'ecDispatch13()','gold',!eligible,'Queue at every eligible colony in the current filter')+'</div>';
  const bar='<div class="ecTools">'+btn('Build plans','openPlans13('+(visible[0]?.id??0)+')')+btn('Logistics','openLogistics21()')+btn('Return','dismiss()','gold')+'</div>';
  show('Colonies','<div class="ecShell">'+header+controls+'<div class="ecLedger ecOverview13" onscroll="ecScroll13=this.scrollTop">'+head+
    (entries||'<div class="ecEmpty13">No colonies match this filter.</div>')+'</div>'+
    '<div class="ecHint">Idle includes Housing and Trade Goods. Food shows the local balance before shipments. Orders follow existing work and replace a lone ongoing assignment.</div>'+bar+'</div>',
    visible.length+' of '+G.colonies.length+' colonies  /  '+ecSign(b.income)+' BC per turn',true);
  if(ecScroll13&&typeof document!=='undefined'){const el=document.querySelector('.ecOverview13');if(el)el.scrollTop=ecScroll13}
}
function ecTransferMenu(id,role=-1,race=null,pending=false){
  const c=colonyAt(G,id);if(!c)return openColonies();
  const b=economy(G);if(role<0)role=c.jobs[1]?1:c.jobs[2]?2:0;
  const pick='<div class="ecHint">Choose the residents’ current occupation</div><div class="ecTools ecOrigin25">'+c.jobs.map((v,j)=>btn(ecJob[j]+' · '+v+' M','ecTransferMenu('+id+','+j+')',j===role?'active':'',!v)).join('')+'</div>';
  const eligible=groups14(G,c).filter(v=>v.jobs[role]);
  const chosen=eligible.find(v=>v.race===race&&v.pending===pending)||eligible[0];
  const selection=chosen?','+residentArgs14(chosen):'';
  const species=c.residents14?.length?'<div class="ecTools">'+eligible.map(v=>btn(v.name+' · '+v.jobs[role]+' M'+(v.pending?' · Adapting':' · Integrated'),'ecTransferMenu('+id+','+role+','+residentArgs14(v)+')',v===chosen?'active':'')).join('')+'</div>':'';
  const targets=G.colonies.filter(d=>d.id!==id).map(d=>{
    const w=G.worlds[d.id],y=b.rows[d.id],err=ecTransferError(G,id,d.id,role),time=ecTransitTime(G,id,d.id);
    let risk='';
    if(!err){
      const test={...G,log:[],transfers:G.transfers.slice(),colonies:G.colonies.map(copyFoodColony21)};
      if(transfer(test,id,d.id,role,chosen?.race??null,chosen?.pending??false)){
        const after=economy(test);
        const hit=G.colonies.filter(col=>after.rows[col.id].short>b.rows[col.id].short);
        if(hit.length)risk='<small class="ecRed">New food shortage at '+hit.map(col=>esc(G.worlds[col.id].name)).join(', ')+'.</small>';
      }
    }
    return '<div class="ecRoute">'+planetIcon(w,40)+'<div><b>'+esc(w.name)+'</b><small>'+ecPop(d.pop)+' / '+y.max+' M · '+(time?time+' turn'+(time===1?'':'s'):'Immediate')+'</small>'+risk+'</div><div class="sub">'+(err||(time?'5 freighters · 2.5 BC / turn':'Same system · Free'))+'</div>'+btn('Move 1 M residents','ecLaunch('+id+','+d.id+','+role+selection+')','gold',!!err)+'</div>';
  }).join('');
  show('Transfer colonists','<div class="ecShell"><div class="ecHint">Moving residents is separate from automatic food shipments. Interstellar transfers use five ships until arrival. Arrivals join industry.</div>'+pick+species+
    (targets||'<div class="ecHint">There is no second settlement to receive passengers.</div>')+
    '<div class="ecTools">'+btn('Colony','openColony('+id+')')+btn('Colonies','openColonies()')+btn('Logistics','openLogistics21()')+'</div></div>',G.worlds[id].name+'  /  '+b.free+' freighters available');
}
function ecLaunch(id,d,job,race=null,pending=false){
  if(!transfer(G,id,d,job,race,pending)){toast('Transfer could not be scheduled.');return}
  ecCarry=null;refreshMap();if(G.worlds[id].sys===G.worlds[d].sys)openColony(d);else openFreight();
}
function openFreight(){openLogistics21()}
function logisticsShipments21(s,rows,passengers=false){
  if(!rows.length)return '<p class="lgSub">'+(passengers?'No passengers in transit.':'No food shipments needed or available.')+'</p>';
  return '<ul class="lgRoutes">'+rows.map(route=>{
    const from=s.worlds[route.from],to=s.worlds[route.to];
    const value=passengers?'1 M residents · '+(ecBlocked14(s,to.sys)?'held by blockade':route.left+' turns left'):route.qty+' food / turn';
    return '<li><span>'+esc(from.name)+' <span class="lgArrow">→</span> '+esc(to.name)+'</span><strong>'+value+'</strong></li>'
  }).join('')+'</ul>';
}
function logisticsStaff21(plan){
  if(!plan.orders.length)return '';
  const rows=new Map();
  for(const {id,from} of plan.orders){
    const key=id+'-'+from;
    rows.set(key,{id,from,count:(rows.get(key)?.count||0)+1});
  }
  const names=[...rows.values()].map(({id,from,count})=>esc(G.worlds[id].name)+' · '+count+' M from '+ecJob[from].toLowerCase()+' to farming');
  const change=[['industry',plan.after.pp-plan.before.pp,'PP'],['research',plan.after.rp-plan.before.rp,'RP'],['net credits',plan.after.income-plan.before.income,'BC']]
    .filter(([,difference])=>difference).map(([k,difference,unit])=>ecSign(difference)+' '+unit+' '+k).join(' · ');
  return '<p>Reassign '+plan.orders.length+' M residents. Unmet food falls from '+plan.before.short+' to '+plan.after.short+' per turn at current rates.</p><ul class="lgPlan">'+
    names.map(line=>'<li>'+line+'</li>').join('')+'</ul>'+(change?'<p class="lgSub">'+change+' per turn.</p>':'');
}
function logisticsFood21(model){
  const {before:b,focus,row,colonies,staff,freight,farm,priority,spare}=model;
  const names=id=>esc(G.worlds[id].name);
  const id=focus?.id;
  const buttons=[];
  const staffDetail=logisticsStaff21(staff);
  if(staffDetail)buttons.push({label:'Reassign to farming',action:'runLogistics21(\'staff\','+id+')',detail:staffDetail});
  if(freight.order){
    const order=freight.order;
    buttons.push({label:'Queue 5 freighters',action:'runLogistics21(\'freight\','+id+')',detail:
      '<p>'+names(order.yard)+' can build them in about '+order.estimate+' '+(order.estimate===1?'turn':'turns')+' at current output. '+order.cost+' PP. Existing finite orders run first.</p><p class="lgSub">With those ships available, unmet food falls from '+b.short+' to '+freight.after.short+' per turn at current supply levels.</p>'});
  }
  if(farm)buttons.push({label:'Queue '+esc(PROJECTS[farm.key].name),action:'runLogistics21(\'farm\','+id+')',detail:
    '<p>'+names(id)+' needs about '+farm.estimate+' '+(farm.estimate===1?'turn':'turns')+' at current output. '+farm.cost+' PP. Existing finite orders run first.</p><p class="lgSub">At current staffing, local shortage falls from '+row.short+' to '+farm.remaining+' per turn once complete.</p>'});
  const chosen=buttons.shift();
  let issue='';
  if(b.short&&row?.short){
    if(row.blockaded)issue='A blockade cuts shipping to this colony. Restore access or increase local food.';
    else if(freight.gain)issue='Other colonies can spare food. The freight pool is fully committed.';
    else if(!spare)issue='The network has no unallocated food. Grow more food locally or at a connected colony.';
    else issue='This colony needs a usable route. Check the affected colonies and available shipping.';
  }
  const inQueue=freight.queued.length?'<p class="lgSub">Freighters already in production at '+freight.queued.map(names).join(', ')+'.</p>':'';
  const support=chosen?'<div class="lgAction">'+chosen.detail+btn(chosen.label,chosen.action,'gold',!squadFree15(G))+'</div>':
    b.short?'<p class="lgSub">No staffing change or ready yard can reduce the forecast shortage'+(row?.blockaded?' while this system is blockaded':' at current rates')+'. Inspect local farming and construction.</p>':'';
  const other=buttons.length?'<details class="lgMore"><summary>Other supply options</summary>'+buttons.map(x=>'<div class="lgAction">'+x.detail+btn(x.label,x.action,'active',!squadFree15(G))+'</div>').join('')+'</details>':'';
  const rows=colonies.map(c=>{
    const y=b.rows[c.id],net=y.net+y.imports-y.exports;
    return '<tr><th scope="row">'+names(c.id)+(y.blockaded?' <small>Blockaded</small>':'')+(c.foodFirst21?' <small>Priority</small>':'')+'</th><td>'+y.food+'</td><td>'+y.need+'</td><td>'+y.imports+'</td><td>'+y.exports+'</td><td class="'+(net<0?'ecRed':'')+'">'+ecSign(net)+'</td></tr>';
  }).join('');
  let priorityImpact='';
  if(focus&&priority!==id&&row.net<0&&!row.blockaded){
    const sample={...G,colonies:G.colonies.map(c=>({...c}))};
    if(foodPriority21(sample,id)){
      const preview=economy(sample),benefit=preview.rows[id].imports-row.imports;
      const other=colonies.filter(c=>preview.rows[c.id].short>b.rows[c.id].short);
      priorityImpact='<p>'+(benefit?names(id)+' would receive '+benefit+' more food per turn.' : 'This changes future allocation and leaves today’s routes unchanged.')+
        (other.length?' Current shortages would increase at '+other.map(c=>names(c.id)).join(', ')+'.':'')+'</p>';
    }
  }
  const priorityToggle=focus?'<details class="lgMore"><summary>Allocation priority</summary>'+
    '<p>'+(priority===null?'Food routes go to eligible colonies in need.':names(priority)+' receives available food first.')+' When shipping is scarce you can change the order. Other routes use the capacity that remains.</p>'+
    (priority===id?btn('Clear priority',"runLogistics21('clear',"+id+')','',!squadFree15(G)):priorityImpact+btn('Supply '+G.worlds[id].name+' first',"runLogistics21('priority',"+id+')','',!squadFree15(G)))+'</details>':'';
  const chooser=focus&&colonies.length>1?'<nav class="lgWorlds25" aria-label="Inspect colony">'+colonies.map(c=>'<button type="button" aria-pressed="'+(c.id===id)+'" onclick="openLogistics21('+c.id+')" class="'+(c.id===id?'active':'')+'">'+planetIcon(G.worlds[c.id],28)+'<span>'+names(c.id)+(b.rows[c.id].short?'<small class="ecRed">'+b.rows[c.id].short+' short</small>':'')+'</span></button>').join('')+'</nav>':'';
  return '<section class="lgReadout"><div class="lgStatus '+(b.short?'lgAlert':'')+'">'+techArt25('fission','lgCargo25')+'<div><small>Food each turn</small><h3>'+(b.short?b.short+' short across '+colonies.filter(c=>b.rows[c.id].short).length+(colonies.filter(c=>b.rows[c.id].short).length===1?' colony':' colonies'):'All colonies supplied')+'</h3></div><p>Surplus food ships automatically between your colonies. Each unit uses one freighter for the turn.</p></div>'+
    chooser+(row?'<p class="lgBalance">'+names(id)+' · '+row.food+' grown + '+row.imports+' incoming − '+row.exports+' outgoing − '+row.need+' used = <b class="'+(row.short?'ecRed':'')+'">'+ecSign(row.net+row.imports-row.exports)+'</b></p>':'')+
    (issue?'<p class="lgSub">'+issue+(row.blockaded?' '+btn('Review blockade','openSystem('+G.worlds[id].sys+','+id+')'):'')+'</p>':'')+support+inQueue+other+
    '<h3>Automatic food routes</h3>'+logisticsShipments21(G,b.routes)+
    '<div class="lgScroll"><table class="lgTable"><caption>Food each turn by colony</caption><thead><tr><th scope="col">Colony</th><th scope="col">Grown</th><th scope="col">Used</th><th scope="col">In</th><th scope="col">Out</th><th scope="col">Balance</th></tr></thead><tbody>'+rows+'</tbody></table></div>'+
    priorityToggle+'</section>';
}
function logisticsPassengers21(model){
  const {before:b,colonies}=model;
  const options=colonies.filter(c=>c.pop>=2000).map(c=>'<button type="button" onclick="ecTransferMenu('+c.id+')">'+planetIcon(G.worlds[c.id],28)+'<span>'+esc(G.worlds[c.id].name)+'<small>'+ecPop(c.pop)+'</small></span></button>').join('');
  return '<section class="lgReadout"><h3>Passenger transfers</h3><p>Move one million residents with a separate order. Transfers between systems reserve five free freighters until arrival. Moving between colonies in one system uses no freighters. Arrivals join industry.</p>'+
    logisticsShipments21(G,G.transfers,true)+(colonies.length>=2&&options?'<h3>Move residents from</h3><nav class="lgWorlds25" aria-label="Passenger origin">'+options+'</nav>':'<p class="lgSub">A transfer needs a source with at least two million residents and a second colony with room.</p>')+
    '<p class="lgSub">'+b.free+' freighters free. Food routes automatically reserve the ships they use.</p></section>';
}
function openLogistics21(id=null,tab='food'){
  const model=logisticsModel21(G,id),{before:b}=model;
  const choice=model.focus?.id??'null';
  const stats='<div class="lgFleet"><span><b>'+b.free+'</b> free</span><span><b>'+b.freight+'</b> carry food</span><span><b>'+b.atSea+'</b> carry passengers</span><span><b>'+b.freightFee+' BC</b> upkeep / turn</span></div>';
  const extra='<details class="lgMore"><summary>Fleet and shipping rules</summary><p>The shared pool has '+G.freight+' freighters. Active freighters cost 0.5 BC each per turn. Construction materials stay with their colony. Credits enter the common treasury. Combat fleets and troop transports use separate orders.</p>'+
    btn('Review freighter sale','reviewFreight15()','',G.freight-b.atSea<5||!squadFree15(G))+'</details>';
  show('Logistics','<div class="ecShell lgShell">'+stats+'<nav class="lgTabs" aria-label="Logistics views">'+
    btn('Food supply','openLogistics21('+choice+')',tab==='food'?'active':'')+btn('Passenger transfers',"openLogistics21("+choice+",'people')",tab==='people'?'active':'')+'</nav>'+
    (tab==='people'?logisticsPassengers21(model):logisticsFood21(model))+extra+'</div>','Empire supply',true);
}
function runLogistics21(action,id){
  if(!squadFree15(G))return;
  let ok=false,message='';
  if(action==='staff'){ok=applyFoodStaff21(G,id)>0;message='Farming assignments updated.'}
  if(action==='freight'){ok=queueMealFreight21(G);message='Five freighters queued. Shipments use them automatically after construction.'}
  if(action==='farm'){ok=queueFoodFarm21(G,id);message='Food production queued.'}
  if(action==='priority'||action==='clear'){ok=foodPriority21(G,action==='clear'?null:id);message='Allocation priority updated.'}
  if(ok){refreshMap();openLogistics21(id);toast(message)}
  else{openLogistics21(id);toast('The forecast has changed. Review the available options.')}
}
// Reconcile a colony's own account with shared imperial transport and taxes.
function ecReport(id){
  const c=colonyAt(G,id);if(!c)return openColonies();
  const b=economy(G),y=b.rows[id],w=G.worlds[id],mult=Math.round(100*ecMaintenance(w));
  const entry=(label,value)=>'<div><span>'+esc(label)+'</span><b>'+esc(value)+'</b></div>';
  const group=(name,rows)=>'<section><h3>'+esc(name)+'</h3>'+rows.map(r=>entry(...r)).join('')+'</section>';
  const food=group('Population and food',[
    ['Organic capacity',y.max+' M'],['Incoming settlers',ecDue(G,c)+' M'],
    ['Natural growth',y.natural+'k'],['Net growth',ecSign(y.growth)+'k'],
    ...(y.blockaded?[['Blockade loss (included)','−'+y.farmLoss+' food']]:[]),
    ['Harvest',y.food-y.replicated],['Replicated',y.replicated],
    ['Imports / exports',y.imports+' / '+y.exports],['Consumption',y.need],['Unmet demand',y.short]
  ]);
  const work=group('Production and research',[
    ...(y.blockaded?[['Blockade loss (included)','−'+y.blockadeLoss+' PP']]:[]),
    ['Worker output',y.raw+' PP'],['Facilities and fixed labour',y.fixed+' PP'],
    ['Pollution cleanup','−'+y.loss+' PP'],['Android support','−'+y.robots+' PP'],
    ...(y.mech?[['Cybernetic consumption','−'+y.mech+' PP']]:[]),['Food replication','−'+2*y.replicated+' PP'],['Tax diversion','−'+y.taxed+' PP'],
    ['Industry available',y.pp+' PP'],['Research',y.rp+' RP'],['Androids by occupation',c.androids.join(' / ')]
  ]);
  const cash=group('Colony finances',[
    ['Local revenue',y.bc+y.upkeep-y.goods+' BC'],['Trade Goods',y.goods+' BC'],
    ['Base upkeep',y.upkeepBase+' BC'],[w.climate+' upkeep rate',mult+'%'],
    ['Adjusted upkeep','−'+y.upkeep+' BC'],['Net revenue',ecSign(y.bc)+' BC'],
    ['Empire freight bill',b.freightFee+' BC'],['Empire taxes',b.taxBC+' BC'],['Empire food sales',b.sales+' BC']
  ]);
  show('Colony accounts','<div class="ecShell"><div class="ecAccounts">'+food+work+cash+'</div>'+
    '<div class="ecHint">Androids are listed in the same order as colonists. They stay in their assigned occupation. The imperial treasury settles freight, taxes and food sales once for the whole empire.</div>'+
    '<div class="ecTools">'+btn('Colony','openColony('+id+')','gold')+btn('Population','openPopulation14('+id+')')+btn('Logistics','openLogistics21()')+btn('Colonies','openColonies()')+'</div></div>',w.name+'  /  Current production',true);
}
function reviewFreight15(n=1){
 const q=freightQuote15(G,n);if(!q)return openFreight();
 const lim=G.freight/5-G.transfers.length;
 const warn=q.affected.length?'<p class="alarm10">Food deliveries will fall at '+q.affected.map(id=>esc(G.worlds[id].name)).join(', ')+'. Your empire will be short by '+q.short+' food each turn.</p>':'<p>Current food deliveries and passenger routes can continue.</p>';
 show('Sell freighters','<div class="box"><h3>'+n+' '+(n===1?'fleet':'fleets')+' · '+q.count+' ships</h3><div class="barrow">'+btn('−','reviewFreight15('+(n-1)+')','',n<=1)+btn('+','reviewFreight15('+(n+1)+')','',n>=lim)+btn('All available','reviewFreight15('+lim+')','',n===lim)+'</div><p>Salvage value <b class="credits">+'+q.credit+' BC</b> · '+q.remaining+' ships left · net income change '+ecSign(q.change)+' BC per turn</p>'+warn+'<div class="barrow">'+btn('Cancel','openFreight()')+btn('Sell for '+q.credit+' BC','sellFreight15('+n+')',q.affected.length?'danger':'gold')+'</div></div>','Transport manifest')
}
function sellFreight15(n){
 if(scrapFreight15(G,n))refreshMap();
 openFreight()
}
