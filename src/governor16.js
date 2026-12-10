// Auto Build (manual pp. 61–64). The manual gives the switch and the right to
// take back control. Priorities and optional workforce delegation are local rules.
const governorModes16={
 balanced:['Balanced','Build a productive base, then develop research, growth and income.'],
 industry:['Industry','Prioritise production and recover work lost to pollution.'],
 research:['Research','Prefer laboratories and put more free citizens into science.'],
 growth:['Growth','Prefer more living space, food security and faster settlement.'],
 revenue:['Revenue','Develop commerce and sell spare production as Trade Goods.']
};
function governorFree16(s){return !s.over&&!s.battle&&!s.council?.pending}
function validGovernors16(s){
 return Array.isArray(s.colonies)&&s.colonies.every(c=>{
  const p=c?.governor16;if(p===undefined)return true;
  return p!==null&&typeof p==='object'&&!Array.isArray(p)&&Object.keys(p).length===3&&
   typeof p.mode==='string'&&Object.hasOwn(governorModes16,p.mode)&&typeof p.staff==='boolean'&&
   (p.pick===null||typeof p.pick==='string'&&Object.hasOwn(PROJECTS,p.pick)&&!isDock26(p.pick)&&!['ship','outpost','base','spy','scout','portal'].includes(p.pick))
 })
}
// Manual finite orders run to completion. An explicit ongoing order returns
// control to the player, including a plan ending in Housing or Trade Goods.
function governorManual16(s,c,q){
 if(!c.governor16)return;
 if(!PROJECTS[q.at(-1)].cost)delete c.governor16;
 else c.governor16.pick=null
}
function governorLock16(s,c){
 if(c.queue.some(isDock26))return 'The yard will finish its signed orders first.';
 if(c.paid)return 'The funded order will be delivered next turn.';
 if(c.repeat)return 'Repeat is active. Stop repeating to resume Auto Build.';
 if(c.queue.length>1)return 'The existing queue runs first.';
 if(ecCost(s,c)&&c.governor16?.pick!==c.queue[0])return 'Your current order will finish first.';
 return ''
}
function governorStaff16(s,colonyList){
 // Keep the native and mixed-species ledgers untouched. Test every proposed
 // reallocation against food routes, blockades and other colonies' needs.
 const eligible=colonyList.filter(c=>c.governor16.staff&&!c.residents14?.length&&!governorLock16(s,c));
 if(!eligible.length)return;
 let b=economy(s);
 function accept(c,jobs,improve=false){
  const old=c.jobs;c.jobs=jobs;
  const v=economy(s);
  if((improve&&v.short>=b.short)||s.colonies.some(x=>v.rows[x.id].short>b.rows[x.id].short)){c.jobs=old;return false}
  b=v;return true
 }
 const producers=eligible.filter(c=>ecArable(s,s.worlds[c.id])&&!ecLithovore(s)).sort((a,d)=>
  b.rows[d.id].short-b.rows[a.id].short||b.rows[d.id].farm-b.rows[a.id].farm||a.id-d.id);
 for(const c of producers){
  while(b.short&&c.jobs[1]+c.jobs[2]){
   const j=c.jobs.slice();j[0]++;j[j[2]?2:1]--;
   if(!accept(c,j,true))break
  }
 }
 // Free surplus farmers while keeping a food-producing colony self-sufficient.
 // A one-million outpost may use spare freight for its only worker.
 for(const c of eligible){
  const mode=c.governor16.mode;
  while(c.jobs[0]&&!b.short){
   const j=c.jobs.slice();j[0]--;j[1]++;
   const y=ecLocal(s,{...c,jobs:j});
   if(y.net<Math.min(0,b.rows[c.id].net)&&y.p>1||!accept(c,j))break
  }
  const n=c.jobs[1]+c.jobs[2];if(!n)continue;
  const workers=mode==='research'?(b.rows[c.id].fixed>=12?0:Math.min(2,Math.max(1,n-1))):
   mode==='balanced'?Math.ceil(n/2):mode==='growth'?Math.ceil(.75*n):Math.max(1,n-1);
  const jobs=[c.jobs[0],workers,n-workers];
  // Preserve a source of construction if maintenance consumes all output.
  while(!ecLocal(s,{...c,jobs}).pp&&jobs[2]){jobs[1]++;jobs[2]--}
  accept(c,jobs)
 }
}
function governorChoice16(s,c,b){
 const y=b.rows[c.id],mode=c.governor16.mode,active=c.queue[0],locked=governorLock16(s,c);
 const keep=(reason,lock=false)=>({key:active,reason,locked:lock});
 if(locked)return keep(locked,true);
 if(ecCost(s,c))return keep('Finish this project before reviewing the next order.');
 const rows=Object.values(b.rows),short=rows.some(r=>r.short&&!r.blockaded);
 const missingShip=short&&!b.free&&rows.some(r=>!r.blockaded&&r.net>r.exports)&&
   !s.colonies.some(v=>v.queue.includes('freight'));
 const result=(key,reason)=>({key,reason,locked:false});
 if(!y.pp&&!c.pp)return result('housing','No production available. Assign a worker or let the colony grow.');
 if(s.realm16?.capital===null&&!s.colonies.some(v=>v.queue.includes('capital16'))&&ecPossible(s,c,'capital16'))return result('capital16','Restore the government to lift the empire-wide morale penalty.');
 if(missingShip&&!y.blockaded&&ecPossible(s,c,'freight'))return result('freight','Food is available but transport capacity is exhausted. Supply five more freighters.');
 const w=s.worlds[c.id],debt=b.income-y.goods<0&&s.bc<Math.max(35,(y.goods-b.income)*6);
 const weights={balanced:[1.7,1,1.5],industry:[4,.45,1],research:[.8,3.4,.6],growth:[1,.6,.8],revenue:[.3,.12,4]}[mode];
 const base=ecLocal(s,{...c,queue:['housing']}),space=y.max-y.p-ecDue(s,c);
 const candidates=[];
 for(const key of ['factory','lab','mine','robotic','foundry','recycler','processor','renewer','waste','gravity','farm','subfarm','soil','weather','replicator','university','autolab','cybernet','astro','marine','holo','pleasure','alien','port','exchange','clone','biosphere','radiation','terraform','gaia','starbase','battlestation','fortress']){
  if(!ecPossible(s,c,key))continue;
  const p=ecProject(s,c,key),family=ecUpgrades.find(f=>f.includes(key));
  const built=c.built.filter(k=>!family?.includes(k));built.push(key);
  const after=ecLocal(s,{...c,queue:['housing'],built});
  const pp=after.pp-base.pp,rp=after.rp-base.rp,food=after.net-base.net,bc=after.bc-base.bc;
  const feeds=food>0&&(y.short||(!y.blockaded&&short&&b.free&&rows.some(v=>v.short&&v.id!==c.id&&!v.blockaded)));
  const green=['terraform','gaia','radiation'].includes(key);
  const resolve=key==='alien'&&c.residents14?.some(v=>v.pending);
  const command=ecBases.includes(key)&&b.commandFee>0;
  let score=weights[0]*pp+weights[1]*rp+weights[2]*bc;
  let reason=pp>0?'Gain '+pp+' PP per turn at current staffing.':rp>0?'Add '+rp+' RP per turn at current staffing.':
   bc>0?'Raise net local income by '+bc+' BC per turn before trade goods.':'Improve local working conditions.';
  if(y.loss>after.loss){score+=Math.min(10,y.loss-after.loss)*2;reason='Recover '+(y.loss-after.loss)+' PP per turn from pollution cleanup.'}
  if(food>0){
    score+=food*(y.imports?1.6:mode==='growth'?2:.55);
    reason='Grow '+food+' additional food per turn.'+(y.imports?' The colony currently imports '+y.imports+'.':'');
  }
  if(key==='clone'&&space>0){score+=mode==='growth'?40:6;reason='Increase population growth by up to 100,000 per turn.'}
  if(key==='biosphere'&&space<=1){score+=mode==='growth'?45:18;reason='Open space for two million more residents.'}
  if(green){
   score=space<=1||mode==='growth'||!w.farm?mode==='growth'?38:14:2;
   reason=key==='radiation'?'Prepare the radiated surface for terraforming.':'Improve the climate and expand the living area.';
  }
  if(resolve){score+=14;reason='Speed up integration of new residents.'}
  if(command){score+=35;reason='Add orbital capacity to reduce the command surcharge.'}
  if(key==='factory'&&mode!=='revenue')score+=mode==='balanced'?6:2;
  if(mode==='revenue'&&!['port','exchange','processor'].includes(key)&&!feeds&&!command)continue;
  if(p.upkeep&&after.upkeep>base.upkeep&&b.income-y.goods+bc<0&&s.bc<50&&!feeds&&!command&&!resolve)continue;
  if(debt&&bc<=0&&!feeds&&!command)continue;
  if(score<=0&&!feeds)continue;
  const turns=Math.max(1,Math.ceil((p.cost-c.pp)/Math.max(1,y.pp)));
  score=score/(1+.08*turns)+(feeds?1000:0)+(bc>0&&debt?200:0);
  if(feeds)reason='Relieve a current food shortage. '+reason;
  candidates.push({key,score,reason,turns,pp,cost:p.cost})
 }
 if(candidates.length){
  candidates.sort((a,d)=>d.score-a.score);
  const best=candidates[0],first=candidates.find(o=>o.key==='factory');
  if(first&&best.key!=='factory'&&first.pp>0&&best.score<200&&y.pp){
   const completion=first.turns+Math.ceil(best.cost/(y.pp+first.pp));
   if(completion+2<=best.turns)return result('factory','A factory first could deliver '+PROJECTS[best.key].name+' in '+completion+' turns instead of '+best.turns+' at current staffing.')
  }
  return result(best.key,best.reason)
 }
 if(mode==='revenue'||debt||space<1||y.short)return result('goods',debt?'Protect the treasury until income recovers.':'Sell surplus production while watching for new projects.');
 return result('housing','Grow the population while waiting for new projects.')
}
function governSites16(s,sites){
 governorStaff16(s,sites);
 const decisions=[];
 // Select one yard for shared shipping needs. Recompute income after each order.
 const view=economy(s);
 const ordered=sites.slice().sort((a,b)=>view.rows[b.id].pp-view.rows[a.id].pp||a.id-b.id);
 for(const c of ordered){
  const d=governorChoice16(s,c,economy(s));
  if(!d.locked&&d.key!==c.queue[0]&&ecQueueValid(s,c,[d.key]))c.queue=[d.key];
  if(!d.locked)c.governor16.pick=c.queue[0];
  decisions.push({id:c.id,key:c.queue[0],reason:d.reason,locked:d.locked})
 }
 return decisions
}
function advanceGovernors16(s){
 if(!governorFree16(s))return [];
 const sites=s.colonies.filter(c=>c.governor16);
 if(!sites.length)return [];
 const before=sites.map(c=>c.queue[0]),decisions=governSites16(s,sites);
 for(const d of decisions){
  const i=sites.findIndex(c=>c.id===d.id);
  if(before[i]===d.key||!PROJECTS[d.key].cost)continue;
  const w=s.worlds[d.id];logEvent(s,'Auto Build · '+w.name,PROJECTS[d.key].name+' selected. '+d.reason,w.sys,'build')
 }
 return decisions
}
function governorPreview16(s,wid,mode,staff=false){
 if(!governorFree16(s)||typeof staff!=='boolean'||typeof mode!=='string'||mode!=='off'&&!Object.hasOwn(governorModes16,mode)||
   wid!==null&&(!Number.isSafeInteger(wid)||!colonyAt(s,wid)))return null;
 const sites=s.colonies.filter(c=>wid===null||c.id===wid);
 if(!sites.length)return null;
 const view={...s,colonies:s.colonies.map(c=>({...c,queue:c.queue.slice(),jobs:c.jobs.slice(),governor16:c.governor16?{...c.governor16}:undefined}))};
 const local=view.colonies.filter(c=>wid===null||c.id===wid);
 for(const c of local){
  if(mode==='off')delete c.governor16;
  else c.governor16={mode,staff,pick:c.governor16?.pick??null}
 }
 const decisions=mode==='off'?local.map(c=>({id:c.id,key:c.queue[0],reason:'Current work and assignments stay in place.',locked:false})):governSites16(view,local);
 const before=economy(s),after=economy(view);
 const rows=decisions.map(d=>{
  const c=colonyAt(view,d.id),y=after.rows[d.id],cost=ecCost(view,c);
  const turns=!cost?null:c.pp>=cost?1:y.pp?Math.max(1,Math.ceil((cost-c.pp)/y.pp)):null;
  return {...d,jobs:c.jobs.slice(),turns,delta:Object.fromEntries(['pp','rp','net','bc'].map(k=>[k,y[k]-before.rows[d.id][k]]))}
 });
 return {before,after,rows}
}
function setGovernor16(s,wid,mode,staff=false){
 const plan=governorPreview16(s,wid,mode,staff);if(!plan)return false;
 for(const d of plan.rows){
  const c=colonyAt(s,d.id);
  if(mode==='off'){delete c.governor16;continue}
  c.governor16={mode,staff,pick:d.locked?null:d.key};
  if(!d.locked){
   c.jobs=d.jobs.slice();
   if(c.queue[0]!==d.key)c.queue=[d.key]
  }
 }
 return true
}
