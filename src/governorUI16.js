// Orders are previewed on a copy. A click on a policy never edits the campaign.
function governorButton16(c){
 return btn(c.governor16?'Auto Build · '+governorModes16[c.governor16.mode][0]:'Auto Build','openGovernor16('+c.id+')',c.governor16?'active':'',false,'Set a continuing policy for this colony')
}
function openGovernor16(id=null,mode='',staff=null){
 const all=id===null,c=all?null:colonyAt(G,id);
 if(!all&&!c)return openColonies();
 const sites=all?G.colonies:[c],same=sites.every(v=>v.governor16?.mode===sites[0]?.governor16?.mode);
 const selected=same?sites[0]?.governor16?.mode:null;
 if(!mode)mode=selected||'balanced';
 if(staff===null)staff=sites.every(v=>v.governor16?.staff===true);
 const title=all?'All colonies':G.worlds[id].name;
 const view=governorPreview16(G,id,mode,staff);
 if(!view){toast('Resolve pending decisions before changing Auto Build.');return}
 const count=sites.filter(v=>v.governor16).length;
 const args=(m=mode,workers=staff)=>id+",'"+m+"',"+workers;
 const focus=(m,workers)=>'openGovernor16('+args(m,workers)+')';
 const choices=Object.entries(governorModes16).map(([k,o])=>btn(o[0],focus(k,staff),mode===k?'active':'',false,o[1])).join('')+
   btn('Off',focus('off',false),mode==='off'?'active':'');
 const on=mode!=='off';
 const note=on?governorModes16[mode][1]:'Retake control. Keep current work, stored production and assignments.';
 const options='<div class="govOptions16">'+choices+'</div><div class="govStaff16"><span>'+esc(note)+'</span>'+
  (on?btn(staff?'Jobs · Automatic':'Jobs · Manual',focus(mode,!staff),staff?'active':'',false,'Toggle workforce delegation for the selected colonies'):'')+'</div>';
 const compare=(label,k,unit)=>{const old=view.before[k],next=view.after[k],diff=next-old;
  const good=k==='short'?diff<0:diff>0;
  return '<div><small>'+label+'</small><strong>'+next+' '+unit+'</strong><small class="'+(diff?good?'credits':'ecRed':'')+'">'+(diff?'Δ '+ecSign(diff):'Unchanged')+'</small></div>'};
 const budget='<div class="govBudget16">'+compare('Empire production','pp','PP')+compare('Research','rp','RP')+compare('Net income','income','BC')+compare('Unmet food','short','')+'</div>';
 const cards=view.rows.map(item=>{
  const v=colonyAt(G,item.id),w=G.worlds[item.id],p=ecProject(G,v,item.key),y=view.after.rows[v.id],sameJobs=item.jobs.every((n,j)=>n===v.jobs[j]);
  const timing=p.cost?item.turns?item.turns+' turn'+(item.turns===1?'':'s'):'No industry':item.key==='housing'?'Housing · '+ecSign(y.growth)+'k per turn':y.goods+' BC per turn';
  const previous=v.governor16?governorModes16[v.governor16.mode][0]:'Off';
  const jobs='<small class="'+(!sameJobs?'aqua':'')+'">Farm · Industry · Science &nbsp; '+(sameJobs?'':v.jobs.join(' / ')+' → ')+item.jobs.join(' / ')+'</small>';
  const info=staff&&on&&v.residents14?.length?' Mixed residents keep their assignments.':'';
  return '<article class="govRow16" data-governor-colony="'+v.id+'"><div class="govWorld16">'+planetIcon(w,40)+'<div><b>'+esc(w.name)+'</b><small>Current policy · '+previous+'</small></div></div>'+
   '<div class="govProject16"><b>'+esc(p.name)+'</b><small>'+(p.cost?v.pp+' / '+p.cost+' PP · ':'')+timing+'</small>'+jobs+'</div>'+
   '<div><span class="'+(item.locked?'credits':'')+'">'+esc(item.reason+info)+'</span>'+
   (y.short?'<small class="ecRed">'+y.short+' food still needed each turn.</small>':'')+'</div>'+
   (all?btn('Individual','openGovernor16('+v.id+')'):'')+'</article>'
 }).join('');
 const description=on?'Auto Build chooses one project at a time. It can replace Housing or Trade Goods now. Paid work, refits, repeating orders and existing projects finish first. It never spends cash or orders colony ships.':'No new work will be chosen automatically.';
 const labour=on&&staff?' Automatic jobs adjust single-species colonies and check deliveries before moving farmers.':'';
 const hint=on?' A manual Housing or Trade Goods order switches Auto Build off.':'';
 const nav='<div class="ecTools">'+btn('Cancel',all?'openColonies()':'openBuild('+id+')')+
  (all?'':btn('All colonies','openGovernor16()')+btn('View colony','openColony('+id+')'))+
  btn((on?'Apply':'Turn off')+(all?' at '+sites.length+(sites.length===1?' colony':' colonies'):' here'),'enactGovernor16('+args()+')','gold',!on&&!count)+'</div>';
 show('Auto Build','<div class="ecShell govPanel16"><div class="govTitle16"><b>'+esc(title)+'</b><small>'+count+' of '+sites.length+' automated</small></div>'+
  options+budget+'<div class="ecHint">Projected per turn at current population. Changes include assignments and the loss of any Trade Goods income. New buildings contribute after completion.</div>'+
  '<div class="govRows16'+(all?'':' one16')+'">'+cards+'</div><div class="ecHint">'+description+labour+hint+'</div>'+nav+'</div>','Construction policy  /  '+title,true)
}
function enactGovernor16(id,mode,staff){
 if(!setGovernor16(G,id,mode,staff))return toast('Cannot change this order now.');
 refreshMap();
 if(id===null)openColonies();else openBuild(id);
 toast(mode==='off'?'Manual production restored.':'Auto Build · '+governorModes16[mode][0]+(staff?' with automatic jobs.':'.'))
}

// Construction pp. 63–64. Keep a small undo record for this visit only. Other
// screens (including the purchase and refit dialogs) end the editing session.
let queueVisit16=null;
function startQueueVisit16(c){
 const v=queueVisit16;
 if(v&&v.game===G&&v.id===c.id&&v.turn===G.turn&&lastWindow10==='Construction'&&v.pp===c.pp&&v.paid===c.paid)return v;
 return queueVisit16={game:G,id:c.id,turn:G.turn,paid:c.paid,pp:c.pp,queue:c.queue.slice(),repeat:c.repeat,
  dockJob:c.dockJob,more:c.dockJobs26,auto:c.governor16?{...c.governor16}:null,slot:-1}
}
function queueChanged16(c){
 const v=queueVisit16;
 return v&&(v.dockJob!==c.dockJob||v.more!==c.dockJobs26||c.repeat!==v.repeat||c.queue.join('/')!==v.queue.join('/')||!c.governor16!==!v.auto||c.governor16?.pick!==(v.auto?.pick))
}
function undoQueue16(id){
 const c=colonyAt(G,id),v=queueVisit16;
 if(!governorFree16(G)||!c||!v||v.game!==G||v.turn!==G.turn||id!==v.id||v.paid!==c.paid||v.pp!==c.pp||lastWindow10!=='Construction')return;
 if(!ecQueueValid(G,{...c,dockJob:v.dockJob,dockJobs26:v.more},v.queue,true))return toast('That production order is no longer available.');
 c.queue=v.queue.slice();c.dockJob=v.dockJob;c.repeat=v.repeat;
 if(v.more)c.dockJobs26=v.more;else delete c.dockJobs26;
 if(v.auto)c.governor16={...v.auto};else delete c.governor16;
 queueVisit16=null;refreshMap();openColony(id)
}
function queueSlots16(c){
 const selected=queueVisit16?.slot??-1;
 return '<div class="govSlots16" aria-label="Seven production slots">'+Array.from({length:7},(_,i)=>{
  const k=c.queue[i],name=k?ecProject(G,c,k).name:'Empty';
  return btn(String(i+1),'chooseSlot16('+c.id+','+i+')',selected===i?'active':k?'filled16':'',
    (!k&&selected<0)||(!i&&c.paid),'Slot '+(i+1)+' · '+name)
 }).join('')+'</div>'
}
function chooseSlot16(id,i){
 const c=colonyAt(G,id),v=queueVisit16;
 if(!governorFree16(G)||!c||!v||v.game!==G||v.id!==id||v.turn!==G.turn||lastWindow10!=='Construction'||!Number.isInteger(i)||i<0||i>=7||!i&&c.paid)return;
 if(v.slot===-1){
  if(!c.queue[i])return;
  v.slot=i;openBuild(id,ecGroup);return
 }
 const from=v.slot;v.slot=-1;
 if(from===i){
  if(c.queue[i]==='dock'&&c.dockJob?.ship){openBuild(id,ecGroup);toast('The current refit must finish first.');return}
  return ecModify(id,i,'drop')
 }
 const q=c.queue.slice(),k=q.splice(from,1)[0];q.splice(Math.min(i,q.length),0,k);
 const ok=setQueue(G,id,q);
 if(ok)refreshMap();
 openBuild(id,ecGroup);
 if(!ok)toast('Keep funded orders first and recurring assignments last.')
}
