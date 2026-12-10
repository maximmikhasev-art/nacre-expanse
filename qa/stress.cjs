#!/usr/bin/env node
/*
 * Deterministic campaign and settings audit. Run ONLY on a trusted game build.
 * node qa/stress.cjs [release.html] [--out evidence] [--workers 4] [--quick]
 * No flags writes no files. --case M001 reproduces an individual case.
 * Agents call the shipped simulation through ordinary orders. No patched state.
 */
'use strict';
const fs=require('node:fs'),path=require('node:path'),os=require('node:os');
const {isMainThread,Worker,workerData,parentPort}=require('node:worker_threads');
const sha=x=>require('node:crypto').createHash('sha256').update(x).digest('hex');
const difficulties=['Tutor','Easy','Average','Hard','Impossible'];
const size={Small:20,Medium:36,Large:54,Huge:72}, sizes=Object.keys(size);
const races=['Driftborn','Aeclan','Senovar'], starts=['Average','Pre-Warp','Advanced'], ages=['Average','Young','Old'];
const seeds=[1996,73,8531,67003,417237,1802149,56001239,99999999];
const playstyles=['Industry','Science','Expansion'];
const sum=(arr,fn=x=>x)=>arr.reduce((acc,x)=>acc+fn(x),0);
const mean=(arr,fn)=>arr.length?+(sum(arr,fn)/arr.length).toFixed(2):null;
const fmt=n=>n===null?'—':n.toLocaleString('en-US');
function insist(cond,message){if(!cond)throw Error(message)}
function schedule(){
 const all=[],counts={O:0,M:0,L:0,P:0,U:0,X:0};
 function add(type,d,g,n,r,e,a,seed,tactical,policy,cap){
  all.push({id:type+String(++counts[type]).padStart(type==='O'?4:3,'0'),difficulty:difficulties[d],scale:sizes[g],
   opponents:n,race:races[r],start:starts[e],age:ages[a],seed,tactical,style:type==='P'?'Passive':playstyles[policy],cap});
 }
 for(let d=0;d<5;d++)for(let g=0;g<4;g++){
  for(let n=1;n<=7;n++){
   for(let r=0;r<3;r++)for(let e=0;e<3;e++){
    add('O',d,g,n,r,e,(r+e+d+g+n)%3,seeds[(n+e+3*r+g+5*d)%8],(g+d+Math.floor(n/2)+r+e)%2===1,(r+2*e+d)%3,3);
   }
   add('M',d,g,n,(g+d+n)%3,(g+2*d+n*2)%3,(g+2*n+d)%3,seeds[(d*3+n+5*g)%8],(g+Math.floor(n/2)+d)%2===1,(d+n+2*g+Math.floor(n/2))%3,100);
  }
  add('L',d,g,4,0,0,0,1996,true,2,220);
  add('P',d,g,4,0,0,0,1996,true,2,60);
 }
 for(let d=0;d<5;d++){
  add('U',d,d%4,1,0,2,0,1996,true,2,260);
  add('X',d,(3*d+1)%4,1,1,2,0,1996,true,1,400);
 }
 return all;
}
function loadEngine(code){
 const names=['newGame','nextTurn','validGame','economy','ecPossible','ecCost','ecPrice','moveJob','setQueue','rush','transfer',
  'settle','scrapBase','route','sendShip','dist','fleetCommand','chooseStudy','researchOptions','TECHS','SCI_FIELDS','PROJECTS',
  'castVote','resolveCouncil','foreignAct','polTerms','polCounter','assignSpy','hireLeader','assignLeader','dockQueue','polMissing',
  'validSaveData','validFrontier21','validFrontier22','validFrontier24','validPolitics','validDock','validResearch11','validEconomy','ecTurnForecast','prepareRelay20','polOfficer','transit11','canTransit11','orionChoice11','dockAuto','dockUpdate','dockRefit','dockRating','portalStats11'];
 return Function('"use strict";\n'+code+'\nreturn {'+names.map(k=>k+':typeof '+k+'==="undefined"?undefined:'+k).join(',')+'};')();
}
const ranking=[
 ['factory','farm','lab','clone','range','speed','mine','port','soil','comm1','university','biosphere','exchange','starbase','range2','micro','processor','gravity','terraform','subfarm','autolab','holo','xeno','speed2'],
 ['lab','farm','factory','university','microbiotics','clone','soil','range','biosphere','speed','xeno','port','autolab','holo','mine','comm1','exchange','range2','neural','gravity','terraform','scoutlab'],
 ['factory','lab','range','farm','speed','soil','clone','mine','port','university','comm1','range2','processor','xeno','biosphere','speed2','comm2','exchange','terraform','robotic','gravity','scoutlab']
];
function makePlayer(A){
 const fields=A.SCI_FIELDS;
 const keyWeight=[...ranking,['lab','factory','farm','university','mine','clone','autolab','portal','shield5','armor4','computer4','titan','speed3','nano']].map(list=>{
  const map=new Map();
  for(const f of fields)for(const key of f.keys){
   const priorities=[];
   for(let i=0;i<list.length;i++){
    const target=fields.find(t=>t.keys.includes(list[i]));
    if(target&&f.area===target.area&&f.tier<=target.tier)
     priorities.push(100*i+(f.tier===target.tier&&key===list[i]?0:1));
   }
   map.set(key,Math.min(1e5+(A.TECHS[key]?.cost??0),...priorities));
  }
  return map;
 });
 const priorities=['drive','fuel','fission','colony','outpost','tanks'];
 function orders(s,cfg,log){
  const style=playstyles.indexOf(cfg.style),expedition=cfg.id[0]==='X';
  function use(k,fn,...args){
   if(!fn(s,...args))return false;
   log[k]=(log[k]||0)+1;return true;
  }
  if(s.council.pending){
   const p=s.council.pending;
   if(!p.decided)insist(use('ballots',A.castVote,p.nominees.includes('me')?'me':null),'Council refused a valid ballot');
   if(s.council.pending)insist(use('rivalBallots',A.resolveCouncil,style!==1),'Council failed to register response');
   if(s.over)return;
  }
  if(!s.study){
   const opts=A.researchOptions(s),weights=keyWeight[expedition?3:style];
   const study=priorities.find(x=>opts.includes(x))??opts.sort((a,b)=>(weights.get(a)??1e6)-(weights.get(b)??1e6))[0];
   if(study)insist(use('studies',A.chooseStudy,study),'Selectable research refused '+study);
  }
  if(!s.orionOpen&&s.stars[5].known&&A.orionChoice11){
   if(!use('orionReplies',A.orionChoice11,'reply'))use('orionExpeditions',A.orionChoice11,'fleet');
  }
  if(expedition&&A.transit11){
   for(const c of s.colonies)if(c.built.includes('portal')){
    if(A.prepareRelay20)use('calibrations',A.prepareRelay20,c.id);
    if(use('portalPassages',A.transit11,c.id))return;
   }
  }
  if(A.polOfficer&&s.officers?.length&&s.bc>155&&s.turn>20&&s.turn%7===0){
   const scout=s.ships.find(f=>f.type==='scout'&&f.to===null&&!s.officers.some(o=>o.ship===f.id));
   const hired=s.officers.find(o=>o.hired&&o.ship===null);
   if(scout&&(hired||s.officers.every(o=>!o.hired)&&use('captainsHired',A.polOfficer,0,'hire')))
    use('captainsAssigned',A.polOfficer,hired?.id||0,'assign',scout.id);
  }
  // Only examined destinations contribute their planets to the site score.
  const quality=w=>w.farm*8+w.max+w.ore*1.8+(w.special==='Artifacts'?5:0)+(w.special==='Natives'?6:0)-(w.gravity==='Heavy'?5:0);
  const byValue=(a,b)=>quality(b)-quality(a)||a.id-b.id;
  const sites=z=>z.known&&(z.id!==5||s.orionOpen)?z.worlds.map(id=>s.worlds[id]).filter(w=>w.owner===null).sort(byValue):[];
  const reserved=new Set(s.ships.filter(f=>f.to!==null).map(f=>f.to));
  for(const f of s.ships.slice().sort((a,b)=>(a.type==='base'?0:1)-(b.type==='base'?0:1))){
   if(f.to!==null)continue;
   if(cfg.holdAtOrion&&!s.orionOpen&&f.sys===5)continue;
   if(f.design?.hull>=1&&cfg.protectRelay?.includes(f.sys))continue;
   if(expedition&&f.design?.hull>=2&&f.sys===0)continue;
   if(f.type==='scout'&&!s.orionOpen&&s.stars[5].known&&s.orionEcho&&!reserved.has(5)&&f.sys!==5&&A.route(s,f.id,5).ok){
    insist(use('orionReturn',A.sendShip,f.id,5),'Nacre route refused');reserved.add(5);continue;
   }
   if(f.type==='base'||f.type==='ship'||f.type==='outpost'){
    const here=sites(s.stars[f.sys]);
    if(f.type==='base'||!s.stars[f.sys].worlds.some(i=>s.worlds[i].owner==='me')){
     if(here.some(w=>use(f.type==='outpost'?'outposts':'settlements',A.settle,f.id,w.id)))continue;
    }
    if(f.type==='base'){insist(use('baseSalvage',A.scrapBase,f.id),'Colony Base deadlock');continue}
    const candidates=s.stars.filter(z=>z.known&&!reserved.has(z.id)&&z.id!==f.sys)
     .map(z=>({z,w:sites(z)[0]})).filter(o=>o.w)
     .map(o=>({...o,score:quality(o.w)-A.dist(s,f.sys,o.z.id)*1.9})).sort((a,b)=>b.score-a.score);
    const dst=candidates.find(o=>A.route(s,f.id,o.z.id).ok);
    if(dst){
     insist(use('civilianTrips',A.sendShip,f.id,dst.z.id),'Colony route refused');
     reserved.add(dst.z.id); continue;
    }
    if(s.turn<4||s.turn%5)continue;
   }
   const unknown=s.stars.filter(z=>!z.known&&!reserved.has(z.id))
     .sort((a,b)=>A.dist(s,f.sys,a.id)-A.dist(s,f.sys,b.id)||a.id-b.id);
   for(const z of unknown){
    if(!A.route(s,f.id,z.id).ok)continue;
    insist(use('surveys',A.sendShip,f.id,z.id),'Known good exploration route refused');reserved.add(z.id);break;
   }
  }
  // Work with the standard production, budget and diplomacy interfaces.
  const b=A.economy(s);
  const shipCount=k=>s.ships.filter(f=>f.type===k).length+s.colonies.filter(c=>c.queue.includes(k)).length;
  const deficit=b.short>0;
  // Meet local needs first, then find farmers for colonies lacking arable land.
  const harvestPlan=s.colonies.map(c=>{
   const w=s.worlds[c.id],y=b.rows[c.id],n=y.p;
   const fixed=(c.built.includes('farm')?2:0)+(c.built.includes('subfarm')?4:0)+(w.special==='Natives'?2:0)+(y.g.food||0);
   const rate=y.farm*Math.max(0,1+((s.race==='Senovar'?50:0)-y.gravity+y.morale+(y.g.foodPct||0))/100);
   const slots=Math.max(1,n-1),farmers=rate?Math.max(0,Math.min(slots,Math.ceil((n-fixed-.49)/rate))):0;
   return {id:c.id,farmers,rate,fixed,n,slots};
  });
  let gap=sum(harvestPlan,f=>f.n-f.fixed-Math.round(f.farmers*f.rate));
  for(const f of harvestPlan.slice().sort((a,b)=>b.rate-a.rate||a.id-b.id)){
   if(gap<=0)break;
   if(f.rate<=0)continue;
   const extra=Math.max(0,Math.min(f.slots-f.farmers,Math.ceil(gap/f.rate)));
   gap-=Math.round((f.farmers+extra)*f.rate)-Math.round(f.farmers*f.rate);f.farmers+=extra;
  }
  for(const c of s.colonies){
   const w=s.worlds[c.id],n=c.jobs.reduce((a,b)=>a+b,0),y=b.rows[c.id],home=c.id===0;
   const work=Math.max(0,n-1);
   const foodTarget=harvestPlan.find(f=>f.id===c.id).farmers;
   const researchTarget=Math.max(0,Math.min(work-foodTarget,home?(style===1?3:2):Math.floor(n/4)));
   const want=[foodTarget,n-foodTarget-researchTarget,researchTarget];
   for(let j=0;j<3;j++)for(let k=0;k<3;k++){
    for(let tries=0;c.jobs[j]>want[j]&&c.jobs[k]<want[k]&&tries<n;tries++)if(!use('jobMoves',A.moveJob,c.id,j,k))break;
   }
   const run=c.queue[0];
   if(c.paid)continue;
   if(c.dockJob){
    if(s.bc>2*A.ecPrice(c,s)+100)use('yardRushes',A.rush,c.id);
    continue;
   }
   if(!['housing','goods'].includes(run)&&!(run==='base'&&!A.ecPossible(s,c,'base'))){
    const price=A.ecPrice(c,s);
    if(price>0&&price<s.bc-60&&(c.pp>=A.ecCost(s,c,run)*.45||n===1||s.bc>=price*2+180))use('rushes',A.rush,c.id);
    continue;
   }
   const wishes=[];
   if(expedition&&home){
    if(c.built.includes('portal')&&A.dockAuto){
     const slot=4;
     if(s.tactical)use('planUpdates',A.dockUpdate,slot,A.dockAuto(s,slot));
     if(use('expeditionShips',A.dockQueue,c.id,slot))continue;
    }
    wishes.push('portal');
   }
   if(home&&shipCount('scout')===0)wishes.push('scout');
   if(home&&s.freight<5)wishes.push('freight');
   if(deficit&&s.freight<=s.transfers.length*5+b.freight&&home)wishes.push('freight');
   if(!n||n===1&&y.pp===0)wishes.push('farm');
   wishes.push(...(style===1?['lab','factory','farm']:['factory','farm','lab']));
   if(home&&s.colonies.length===1&&s.freight>=5&&shipCount('base')===0)wishes.push('base');
   const met=s.rivals.some(r=>r.met);
   if(home&&met&&s.turn>=18&&s.bc>120&&s.spies&&sum(s.spies.foreign)+s.spies.home<1)wishes.push('spy');
   if(home&&s.turn>35&&s.bc>120&&s.tactical&&s.ships.filter(f=>f.type==='scout').length<2
      &&s.designs?.[0]&&A.dockQueue&&use('customBuilds',A.dockQueue,c.id,0))continue;
   if(home&&s.freight<10&&s.colonies.length>=2)wishes.push('freight');
   if(b.commandFee>0||s.turn>80&&home)wishes.push('starbase');
   wishes.push('mine','port','clone');
   if(n>=2&&s.freight&&s.colonies.length<12&&shipCount('base')<2)wishes.push('base');
   if(home&&s.colonies.length<12&&shipCount('ship')<(style===2?2:1))wishes.push('ship');
   if(home&&style===2&&s.turn>65&&shipCount('outpost')===0&&s.outposts.length<1)wishes.push('outpost');
   wishes.push('university','holo','biosphere','processor','exchange','soil','autolab','gravity','radiation','terraform','goods');
   const pick=wishes.find(k=>A.PROJECTS[k]&&A.ecPossible(s,c,k));
   if(pick&&run!==pick)insist(use('queues',A.setQueue,c.id,[pick]),'Buildable project refused '+pick);
   if(pick==='spy'&&run!==pick)log.agentsOrdered=(log.agentsOrdered||0)+1;
  }
  if(s.turn%13===0&&s.colonies.length>1){
   const home=s.colonies[0];
   if(home.pop>=6500){
    const other=s.colonies.slice(1).sort((a,b)=>a.pop-b.pop);
    for(const c of other)if(c.pop<3500&&use(s.worlds[c.id].sys===0?'localMoves':'transfers',A.transfer,0,c.id,home.jobs[1]?1:2))break;
   }
  }
  if(s.turn%15===0&&s.bc>160&&b.income>4&&s.leaders.filter(l=>l.hired).length<2){
   const site=s.colonies.map(c=>s.worlds[c.id].sys).find(i=>!s.leaders.some(l=>l.sys===i));
   if(site!==undefined)for(const l of s.leaders)if(!l.hired&&use('hires',A.hireLeader,l.id)){use('appointments',A.assignLeader,l.id,site);break}
  }
  for(const r of s.rivals.filter(x=>x.met)){
   if(r.request)use('answers',A.foreignAct,r.id,style===0?'refuse':'share');
   if(s.spies?.home>0&&style!==0&&!s.spies.foreign[r.id]&&s.turn%11===0)use('assignments',A.assignSpy,r.id,1);
   if((s.turn+r.id)%5!==0)continue;
   if(A.polCounter&&style!==0&&s.turn%2===0){
    for(const take of r.tech){
     if(s.tech.includes(take))continue;
     const give=A.polCounter(s,r,take);
     if(give&&use('swaps',A.foreignAct,r.id,'swap',give,take))break;
    }
   }
   for(const k of [...(expedition?[]:['union']),'trade','research','pact','ally','gift']){
    if(k==='gift'&&(r.base>=(s.rivals.length===1?68:40)||style===0||s.bc<130))continue;
    if((k==='trade'||k==='research')&&s.bc<30)continue;
    if(!A.polTerms(s,r,k)&&use(k,A.foreignAct,r.id,k))break;
   }
  }
 }
 return orders;
}

function geometry(A,s,cfg){
 for(const prop of ['seed','race','start','scale','difficulty','opponents','age','tactical'])
  insist(s[prop]===cfg[prop],'Settings mismatch '+prop+' '+s[prop]+' vs '+cfg[prop]);
 insist(s.realm16&&s.cycle15?.events&&s.cycle15.antarans&&s.version===18&&s.turn===1,'Version or initial turn mismatch');
 insist(s.stars.length===size[s.scale],'Wrong star count '+s.stars.length);
 insist(s.rivals.length===s.opponents,'Wrong rival count');
 const advanced=cfg.start==='Advanced',established=advanced?2:1;
 insist(s.colonies.length===established&&s.rivals.every(r=>Object.keys(r.pops).length===established),'Wrong opening colony count');
 insist(s.ships.length===(advanced?5:cfg.start==='Average'?3:0),'Wrong opening fleet');
 if(advanced){
  insist(s.colonies.every(c=>s.stars[s.worlds[c.id].sys].known),'Established colony hidden from player');
  insist(s.stars.every(z=>z.known||A.dist(s,0,z.id)>5||z.scanned),'Missing local scan in Advanced opening');
 }
 const homes=[0,...s.rivals.map(r=>r.home)];
 insist(new Set(homes).size===s.opponents+1,'Duplicated home');
 insist(new Set([s.race,...s.rivals.map(r=>r.race)]).size===s.opponents+1,'Duplicated race');
 insist(s.worlds[0].owner==='me'&&s.rivals.every(r=>s.stars[r.home].worlds.some(id=>s.worlds[id].owner===r.id)),'Mismatched home');
 insist(s.stars[5].name==='Nacre'&&!homes.includes(5),'Nacre unavailable');
 let min=Infinity;
 const seen=new Set(),names=new Set();
 for(const [i,z] of s.stars.entries()){
  insist(z.id===i&&z.name&&z.x>=0&&z.x<=28&&z.y>=0&&z.y<=18,'Invalid star '+i);
  insist(!names.has(z.name),'Duplicate star name '+z.name);names.add(z.name);
  insist(z.worm===null||z.worm!==i&&s.stars[z.worm]?.worm===i,'Broken wormhole at '+i);
  insist(z.worlds.length<=5,'Invalid orbit count '+i);
  for(const w of z.worlds){
   insist(s.worlds[w]?.id===w&&s.worlds[w].sys===i&&!seen.has(w),'Invalid orbit link '+i+' → '+w);seen.add(w);
  }
  for(let j=0;j<i;j++)min=Math.min(min,Math.hypot(z.x-s.stars[j].x,z.y-s.stars[j].y));
 }
 insist(seen.size===s.worlds.length,'Unassigned worlds');
 insist(min>0,'Overlapping coordinates');
 const scout=s.ships.find(f=>f.type==='scout');
 if(s.start!=='Pre-Warp')insist(scout&&s.stars.some(z=>!z.known&&A.route(s,scout.id,z.id).ok),'No scout route on opening');
 return +min.toFixed(4);
}
// Probe generator boundaries separately from played games. The multiplier
// is odd so its 32-bit products cover different residues on every iteration.
function chartSweep(code){
 const A=loadEngine(code),failures=[],ids=new Set(),fingerprint=[];
 let tested=0,minDistance=Infinity,closest=null;
 const boundaries=[0,1,2,3,4294967295,2147483648,12041996,246813579];
 for(let i=0;i<256;i++){
  const seed=boundaries[i]??(Math.imul(0x9e3779b1,i)>>>0);
  ids.add(seed);
  for(let j=0;j<4;j++){
   const cfg={seed,scale:sizes[j],race:races[(i+j)%3],start:starts[(i+2*j)%3],age:ages[(i*2+j)%3],
    opponents:1+(i+j)%7,difficulty:difficulties[(i+j)%5],tactical:(i+j)%2===0};
   tested++;
   try{
    const s=A.newGame(seed,cfg.race,cfg.start,cfg.scale,cfg.difficulty,cfg.opponents,cfg.age,cfg.tactical,null,false,{events:true,antarans:true,realm:true,epoch:true,horizon:true,renewal:true,generation:true,frontier21:!!A.validFrontier21,frontier22:!!A.validFrontier22,frontier24:!!A.validFrontier24});
    const d=geometry(A,s,cfg);verifySave(A,s);
    if(d<minDistance){minDistance=d;closest=cfg}
    fingerprint.push(sha(JSON.stringify(s)));
   }catch(e){failures.push({...cfg,error:e.message})}
  }
 }
 insist(ids.size===256,'Repeated sweep seeds');
 return {tested,passed:tested-failures.length,seedCount:ids.size,firstSeeds:boundaries,
  minDistance,closest,outputHash:sha(JSON.stringify(fingerprint)),failures};
}
function verifySave(A,s){
 if(A.validGame(s))return;
 const bad=[];
 for(const k of ['validSaveData','validFrontier21','validFrontier22','validFrontier24','validPolitics','validDock','validResearch11','validEconomy']){
  if(!A[k])continue;
  try{if(!A[k](s))bad.push(k)}catch(e){bad.push(k+' '+e.message)}
 }
 throw Error('Shipped validator rejected live save '+bad.join(', '));
}
function balance(A,s){
 const b=A.economy(s),rows=Object.values(b.rows),cmd=A.fleetCommand(s);
 insist([s.bc,s.rp,b.income,b.pop,b.free,b.pp,b.rp,b.food,b.short,b.atSea,b.foreign.bc,b.foreign.rp].every(Number.isFinite),'Non-finite economy');
 insist(s.bc>=0&&s.rp>=0&&b.short>=0&&b.pp>=0&&b.rp>=0,'Negative balance or production');
 insist(rows.length===s.colonies.length&&s.colonies.length===s.worlds.filter(w=>w.owner==='me').length,'Colony count');
 for(const c of s.colonies){
  insist(s.worlds[c.id].owner==='me'&&c.pop>=1000&&c.jobs.every(n=>Number.isInteger(n)&&n>=0)&&sum(c.jobs)===Math.floor(c.pop/1000),'Colony owner or jobs '+c.id);
  insist(c.queue.length>=1&&c.queue.length<=7&&c.queue.every(k=>Object.hasOwn(A.PROJECTS,k))&&Number.isFinite(c.pp)&&c.pp>=0,'Queue or stored production '+c.id);
 }
 const freight=sum(b.routes,p=>p.qty);
 insist(freight===sum(rows,y=>y.exports)&&freight===sum(rows,y=>y.imports)&&freight===b.freight,'Food routes disagree');
 insist(b.free>=0&&b.atSea===s.transfers.length*5&&b.free+freight+b.atSea===s.freight&&b.freightFee===(freight+b.atSea)*.5,'Freight ledger');
 insist(b.food===sum(rows,y=>y.food-y.need)&&b.short===sum(rows,y=>Math.max(0,y.need-y.food-y.imports)),'Food balance');
 insist(b.pop===sum(s.colonies,c=>c.pop)+s.transfers.length*1000,'Population in transit');
 insist(b.commandFee===cmd.fee&&cmd.fee===10*Math.max(0,cmd.used-cmd.total),'Command fee');
 insist(b.pp===sum(rows,y=>y.pp)&&b.rp===Math.max(0,sum(rows,y=>y.rp)+b.foreign.rp+b.labRP),'Production or research');
 insist(b.income===sum(rows,y=>y.bc)+b.foreign.bc+Math.floor(Math.max(0,b.food+b.short)/2)-cmd.fee+Math.floor(sum(rows,y=>y.taxed)/2)-b.freightFee,'Cashflow');
 insist(new Set(s.ships.map(f=>f.id)).size===s.ships.length,'Ship ID collision');
 insist(new Set(s.tech).size===s.tech.length,'Technology duplication');
 for(const r of s.rivals)for(const k of Object.keys(r.pops))insist(s.worlds[k].owner===r.id&&r.pops[k]>=1000,'Rival colony '+k);
 return b;
}
function run(A,orders,cfg){
 const a={...cfg,turns:0,ledgers:0,saves:0,replays:0,actions:{},firstContact:null,firstExpansion:null,
  firstBreakthrough:null,shortageTurns:0,emptyTreasuryTurns:0,contacts:0,comparison:null};
 const init=()=>A.newGame(cfg.seed,cfg.race,cfg.start,cfg.scale,cfg.difficulty,cfg.opponents,cfg.age,cfg.tactical,null,false,{events:true,antarans:true,realm:true,epoch:true,horizon:true,renewal:true,generation:true,frontier21:!!A.validFrontier21,frontier22:!!A.validFrontier22,frontier24:!!A.validFrontier24});
 let s,stage='setup';
 const savecheck=t=>{verifySave(A,t);a.saves++};
 const rivalWorlds=()=>sum(s.rivals,r=>Object.keys(r.pops).length);
 function observe(){
  const n=s.rivals.filter(r=>r.met).length;
  if(n>a.contacts)a.contacts=n;
  if(a.firstContact===null&&n>0)a.firstContact=s.turn;
  if(a.firstExpansion===null&&s.colonies.length>a.initialColonies)a.firstExpansion=s.turn;
  if(a.firstBreakthrough===null&&s.tech.length>a.initialTech)a.firstBreakthrough=s.turn;
  if(s.turn===26||s.turn===61)a[s.turn===26?'early':'comparison']={rivalWorlds:rivalWorlds(),rivalTech:sum(s.rivals,r=>r.tech.length),colonies:s.colonies.length,gained:s.tech.length-a.initialTech,known:s.stars.filter(z=>z.known).length,contacts:n};
 }
 function play(t,log){
  if(cfg.style!=='Passive')orders(t,cfg,log);
  if(t.over)return false;
  const before=t.turn;
  insist(A.nextTurn(t)&&t.turn===before+1,'End turn failed with council='+!!t.council.pending+' base='+t.ships.some(f=>f.type==='base'));
  return true;
 }
 try{
  s=init();stage='geometry';a.minDistance=geometry(A,s,cfg);
  stage='seed repeat';insist(JSON.stringify(s)===JSON.stringify(init()),'Initial state is not repeatable');
  a.worlds=s.worlds.length;a.initialTech=s.tech.length;a.initialColonies=s.colonies.length;
  stage='initial save';savecheck(s);observe();
  while(a.turns<a.cap&&!s.over){
   if(cfg.style==='Passive'&&(s.council.pending||s.ships.some(f=>f.type==='base'))){
    insist(A.nextTurn(s)===false,'Pending decision was skipped');a.blocked=s.council.pending?'Council':'Colony Base';break;
   }
   const replay=s.turn===2||(cfg.cap>3&&(s.turn===10||s.turn%25===0));
   stage='checkpoint';let copy;
   if(replay){copy=JSON.parse(JSON.stringify(s));savecheck(copy)}
   stage='player or turn';
   const advanced=play(s,a.actions);if(advanced)a.turns++;
   if(replay){
    stage='save restoration';
    insist(play(copy,{})===advanced&&JSON.stringify(copy)===JSON.stringify(s),'Divergent state after save restoration');
    a.replays++;
   }
   stage='end-of-turn audit';const b=balance(A,s);a.ledgers++;
   if(advanced&&b.short>0)a.shortageTurns++;
   if(advanced&&s.bc===0)a.emptyTreasuryTurns++;
   observe();
  }
  if(cfg.id[0]==='X'){
   const portal=A.portalStats11?.(s,0);
   a.portal={tech:s.tech.includes('portal'),built:!!portal,required:portal?.required??null,score:portal?.score??null};
  }
  stage='scenario outcome';
  if(cfg.id[0]==='X')insist(!a.actions.portalPassages||a.actions.calibrations&&(!s.over||s.over.title==='Network isolated'),'Expedition bypassed calibration');
  if(cfg.id[0]==='U')insist(!a.actions.union,'Bilateral victory bypass');
  if(cfg.style==='Passive')insist(!s.over&&!Object.keys(a.actions).length,'No-order control ended unprompted or issued orders');
  stage='final save';savecheck(JSON.parse(JSON.stringify(s)));
  if(s.over)insist(!A.nextTurn(s),'Final state allowed another turn');
  insist(s.turn===a.turns+1&&s.tech.length>=a.initialTech,'Turn or research regressed');
  if(a.cap>3&&cfg.style!=='Passive')insist(a.firstBreakthrough!==null,'No new technology in campaign');
  const end=JSON.stringify(s);
  Object.assign(a,{pass:true,finalTurn:s.turn,ending:s.over?.title||null,colonies:s.colonies.length,rivalWorlds:rivalWorlds(),
   explored:s.stars.filter(z=>z.known).length,gained:s.tech.length-a.initialTech,treasury:s.bc,meetings:s.council.meetings,finalHash:sha(end)});
 }catch(e){
  Object.assign(a,{pass:false,stage,at:s?.turn||0,error:e.message,trace:String(e.stack).split('\n').slice(1,5).map(x=>x.trim())});
 }
 return a;
}
function batch(code,jobs){
 const engine=loadEngine(code),orders=makePlayer(engine);
 return jobs.map(j=>run(engine,orders,j));
}
function counts(rows,select){
 const fields={};
 for(const r of rows){
  const k=select(r);fields[k]=(fields[k]||0)+1;
 }
 return fields;
}
function totals(rows){
 const ok=rows.filter(r=>r.pass),actions={};
 for(const row of rows)for(const [name,n] of Object.entries(row.actions))actions[name]=(actions[name]||0)+n;
 const contact=ok.filter(r=>r.firstContact!==null),expansion=ok.filter(r=>r.firstExpansion!==null);
 return {cases:rows.length,passed:ok.length,failed:rows.length-ok.length,turns:sum(rows,r=>r.turns),
  ledgers:sum(rows,r=>r.ledgers),validatedSaves:sum(rows,r=>r.saves),replayedSteps:sum(rows,r=>r.replays),
  orderedActions:sum(Object.values(actions)),actions,
  settings:Object.fromEntries(['difficulty','scale','opponents','race','start','age','tactical','seed','style'].map(k=>[k,counts(rows,r=>r[k])])),
  minDistance:ok.length?Math.min(...ok.map(r=>r.minDistance)):null,firstContact:contact.length,
  meanFirstContactTurn:mean(contact,r=>r.firstContact),expanded:expansion.length,meanFirstExpansionTurn:mean(expansion,r=>r.firstExpansion),
  techProgress:ok.filter(r=>r.firstBreakthrough!==null).length,meanColonies:mean(ok,r=>r.colonies),meanKnown:mean(ok,r=>r.explored),
  meanGained:mean(ok,r=>r.gained),emptyTreasuryTurns:sum(ok,r=>r.emptyTreasuryTurns),shortageTurns:sum(ok,r=>r.shortageTurns),
  councilMeetings:sum(ok,r=>r.meetings),outcomes:counts(ok,r=>r.ending||(r.blocked?'Waiting for '+r.blocked:'At turn limit'))};
}
function coverage(rows){
 const columns=['difficulty','scale','opponents','race','start','age','tactical','seed','style'];
 const lengths=[5,4,7,3,3,3,2,8,3];
 const levels=keys=>new Set(rows.map(r=>keys.map(k=>r[k]).join('|'))).size;
 const pairs=[];
 for(let i=0;i<columns.length;i++)for(let j=i+1;j<columns.length;j++)
  pairs.push({settings:[columns[i],columns[j]],present:levels([columns[i],columns[j]]),possible:lengths[i]*lengths[j]});
 return {coreTriples:levels(columns.slice(0,3)),coreQuintuples:levels(columns.slice(0,5)),
  pairsPresent:sum(pairs,p=>p.present),pairsPossible:sum(pairs,p=>p.possible),pairs};
}
function report(rows,meta){
 const group=g=>rows.filter(r=>r.id.startsWith(g)),medium=group('M'),long=group('L'),passive=group('P'),active=medium.concat(long),union=group('U'),expedition=group('X');
 function matchedAt(field,atTurn){
 const compared=long.filter(r=>r.pass&&r[field]).map(r=>[r,passive.find(o=>o.id.slice(1)===r.id.slice(1)&&o.pass&&o[field])]).filter(pair=>pair[1]);
 function compare(which,k){return mean(compared,x=>x[which][field][k])}
 const matched={atTurn,paired:compared.length};
 for(const k of ['colonies','known','gained','contacts'])matched[k]={active:compare(0,k),passive:compare(1,k)};
 return matched;
 }
 const matched=matchedAt('comparison',61),early=matchedAt('early',26);
 const pressure=difficulties.map(difficulty=>{
  const subset=long.filter(r=>r.pass&&r.difficulty===difficulty&&r.early);
  return {difficulty,n:subset.length,meanRivalWorlds:mean(subset,r=>r.early.rivalWorlds),
   meanRivalTech:mean(subset,r=>r.early.rivalTech),meanColonies:mean(subset,r=>r.early.colonies)};
 });
 const failures=rows.filter(r=>!r.pass),cover={openings:coverage(group('O')),medium:coverage(medium)};
 if(rows.length===schedule().length){
  insist(cover.openings.coreQuintuples===1260&&cover.medium.coreTriples===140,'Incomplete full settings coverage');
  for(const c of Object.values(cover))insist(c.pairsPresent===c.pairsPossible,'Missing setting pairs');
 }
 const isolation=active.filter(r=>r.pass&&r.firstContact===null);
 const noContact={cases:isolation.length,byStart:counts(isolation,r=>r.start),bySize:counts(isolation,r=>r.scale),byOpponents:counts(isolation,r=>r.opponents),
  byDifficulty:counts(isolation,r=>r.difficulty),sampleCases:isolation.map(r=>r.id)};
 const endings=difficulties.map(difficulty=>{
  const u=union.find(r=>r.difficulty===difficulty),x=expedition.find(r=>r.difficulty===difficulty);
  return {difficulty,unionTurn:u?.ending?u.finalTurn:null,portalTurn:x?.ending?x.finalTurn:null,portalScore:x?.portal?.score??null,required:x?.portal?.required??null};
 });
 const s={...meta,coverage:cover,noContact,endings,outcomeHash:sha(JSON.stringify(rows)),status:failures.length||meta.charts?.failures.length?'FAIL':'PASS',all:totals(rows),openings:totals(group('O')),
  medium:totals(medium),long:totals(long),active:totals(active),passive:totals(passive),union:totals(union),expedition:totals(expedition),early,matched,pressure,
  failureGroups:counts(failures,r=>r.stage+' · '+r.error),failures,rows};
 return s;
}
function markdown(r){
 const m=r.matched,a=r.active,b=r.all;
 const parts=['# Campaign stress test','',
  '**'+r.status+'** · '+fmt(b.passed)+' of '+fmt(b.cases)+' cases passed. The game advanced '+fmt(b.turns)+' turns. We checked '+fmt(b.ledgers)+' economic ledgers, validated '+fmt(b.validatedSaves)+' save states and replayed '+fmt(b.replayedSteps)+' decisions after JSON restoration. Replays are excluded from the turn total.','',
  '| Run | Cases | Turn limit | Turns played | Passed |','|---|---:|---:|---:|---:|',
  ...[['Openings',r.openings,3],['Campaigns',r.medium,100],['Matched long games',r.long,220],['No orders',r.passive,60],['One opponent · union disabled',r.union,260],['One opponent · portal',r.expedition,400]]
   .map(([name,v,cap])=>'| '+name+' | '+fmt(v.cases)+' | '+cap+' | '+fmt(v.turns)+' | '+fmt(v.passed)+' |'),'',
  'The full opening matrix crosses five difficulty settings, four galaxy sizes (20, 36, 54 or 72 stars), one through seven opponents, three playable races and three starting eras. Galaxy age, design mode, eight seeds and three player strategies rotate across this matrix. The 140 campaigns cover every combination of difficulty, size and opponent count. They also exercise all '+fmt(r.coverage.medium.pairsPresent)+' setting pairs across the nine variables, including the player strategy and seed. Games end early on a final result. Passive runs also stop at a required decision.','',
  'A separate map sweep passed '+fmt(r.charts.passed)+' of '+fmt(r.charts.tested)+' initial-state checks. It combined '+r.charts.seedCount+' seeds, including 0 and 4,294,967,295, with each of the four sizes. This sweep checked geometry, starting colonies and fleets, local scans, home systems and save acceptance. It contributes no turns to the campaign counts.','',
  '### Does giving orders matter?','',
  'At turn 26, '+r.early.paired+' matched pairs averaged '+fmt(r.early.known.active)+' known systems with orders and '+fmt(r.early.known.passive)+' without them. Active governments gained '+fmt(r.early.gained.active)+' technologies on average, compared with '+fmt(r.early.gained.passive)+' in the controls.','',
  'After 60 turns, '+m.paired+' pairs were still available for comparison. Other runs had ended or paused for a required decision. Known systems include the home system and allied charts. Technology gains include discoveries outside the laboratory.','',
  '| Mean after 60 turns | Active player | No orders |','|---|---:|---:|',
  ...[['Known systems','known'],['Colonies','colonies'],['Technologies gained','gained'],['Contacts','contacts']].map(([name,key])=>'| '+name+' | '+fmt(m[key].active)+' | '+fmt(m[key].passive)+' |'),'',
  '### Campaign outcomes','',
  'Among '+fmt(a.passed)+' regular and long campaigns, '+fmt(a.firstContact)+' made first contact, '+fmt(a.expanded)+' expanded and '+fmt(a.techProgress)+' gained technology. The players signed '+fmt(a.actions.trade||0)+' trade treaties and completed '+fmt(a.actions.swaps||0)+' technology exchanges. The Council met '+fmt(a.councilMeetings)+' times.','',
  '**Playtesting priorities** · Of the '+fmt(r.noContact.cases)+' campaigns without contact by the end of the run, '+fmt(r.noContact.byStart['Pre-Warp']||0)+' began in Pre-Warp. At least one colony had a food shortage at the end of '+fmt(a.shortageTurns)+' of '+fmt(a.turns)+' played turns. The treasury was empty on '+fmt(a.emptyTreasuryTurns)+(a.emptyTreasuryTurns===1?' turn.':' turns.')+' These observations depend on the scripted choices.','',
  '| Last recorded result in active campaigns | Games |','|---|---:|',...Object.entries(a.outcomes).map(([k,v])=>'| '+k+' | '+fmt(v)+' |'),'',
  'Separate single-opponent trials produced '+fmt(r.union.actions.union||0)+' negotiated unions in '+r.union.cases+' attempts and '+fmt(r.expedition.actions.portalPassages||0)+' portal passages in '+r.expedition.cases+' attempts. Each route uses an Advanced start on seed 1996 once per difficulty. Driftborn seek a union and Aeclans pursue the portal. Map size rotates, so the turns below measure reachability across settings.','',
  '| Difficulty | Union turn | Portal turn | Fleet rating | Required |','|---|---:|---:|---:|---:|',
  ...r.endings.map(x=>'| '+x.difficulty+' | '+fmt(x.unionTurn)+' | '+fmt(x.portalTurn)+' | '+fmt(x.portalScore)+' | '+fmt(x.required)+' |'),'',
  '### Difficulty in matched games','',
  'The turn 26 averages use Driftborn, Average era and age, tactical design, seed 1996, four opponents and the expansion policy. Each available size contributes one run. Rival totals combine the four governments. Technology totals count each government separately, including starting knowledge.','',
  '| Difficulty | Reached turn 26 | Rival colonies | Rival technologies | Player colonies |','|---|---:|---:|---:|---:|',
  ...r.pressure.map(x=>'| '+x.difficulty+' | '+x.n+' | '+fmt(x.meanRivalWorlds)+' | '+fmt(x.meanRivalTech)+' | '+fmt(x.meanColonies)+' |'),'',
  '### Method and limitations','',
  'Three scripted players emphasize industry, science or exploration. They select research, assign citizens, buy production, survey, settle, negotiate and vote through regular game functions. The no-order controls only advance time. Checks cover reproducible generation, star and planet links, home ownership, freight, food, production, income, command fees, technology progression and restoration through the shipped save validator. A checkpoint replays one decision step and compares the full resulting JSON.','',
  'These are engine tests. Browser controls, long-term save storage and human enjoyment require separate checks. A single matched seed cannot establish strategic balance or equivalence to the original game. Turn limits leave unfinished games open.','',
  'Elapsed time was '+fmt(r.elapsedSeconds)+' seconds using '+r.workers+' Node.js workers on '+r.node+' ('+r.platform+'). This includes player decisions, validation, setup and replays.','',
  'Run `node qa/stress.cjs --out evidence` from the game project. Reproduce a single case with `node qa/stress.cjs --case M001`. Detailed results and the release checksum are in `stress.json`.','',
  'Build SHA-256 `'+r.buildHash+'`','',
  'Simulation SHA-256 `'+r.engineHash+'`','',
  'Result SHA-256 `'+r.outcomeHash+'`',''];
 if(r.charts.failures.length)parts.push('### Map failures','',...r.charts.failures.slice(0,12).map(f=>'- Seed '+f.seed+' · '+f.scale+' · '+f.error),'');
 if(b.failed)parts.push('### Failures','',...Object.entries(r.failureGroups).map(([k,v])=>'- '+v+' × '+k),'');
 return parts.join('\n');
}
async function main(){
 const args=process.argv.slice(2),opt=k=>args.includes(k)?args[args.indexOf(k)+1]:undefined;
 const file=args[0]&&!args[0].startsWith('--')?args[0]:path.resolve(__dirname,'../index.html');
 const source=fs.readFileSync(file,'utf8'),code=source.split('/*SIM_START*/')[1]?.split('/*SIM_END*/')[0];
 insist(code&&source.includes('/*SIM_END*/'),'Missing simulation markers');
 const start=performance.now();
 let jobs=schedule();
 if(args.includes('--quick'))jobs=jobs.filter(j=>j.id[0]==='O'?Number(j.id.slice(1))%79===0:['M001','M007','M010','M066','M099','M136','M140','L001','L020','P001','P020','U001','X001'].includes(j.id));
 if(opt('--case'))jobs=jobs.filter(j=>j.id===opt('--case'));
 insist(jobs.length,'Unknown case');
 const nw=Math.min(jobs.length,Math.max(1,Number(opt('--workers')||Math.min(4,os.availableParallelism?.()||os.cpus().length))));
 insist(Number.isSafeInteger(nw),'Bad worker count');
 const chunks=Array.from({length:nw},()=>[]);
 // Give every worker a mix of short and long runs.
 for(const type of ['O','M','L','P','U','X'])jobs.filter(j=>j.id[0]===type).forEach((j,i)=>chunks[i%nw].push(j));
 const runChunk=chunk=>new Promise((resolve,reject)=>{
  const w=new Worker(__filename,{workerData:{code,jobs:chunk}});
  w.once('message',resolve);w.once('error',reject);w.once('exit',n=>{if(n)reject(Error('Worker exit '+n))});
 });
 const rows=(nw===1?batch(code,jobs):(await Promise.all(chunks.map(runChunk))).flat()).sort((x,y)=>x.id.localeCompare(y.id,'en'));
 insist(rows.length===jobs.length&&new Set(rows.map(r=>r.id)).size===jobs.length,'Missing or repeated results');
 const charts=jobs.length===schedule().length?chartSweep(code):null;
 const elapsedSeconds=+((performance.now()-start)/1000).toFixed(3);
 const result=report(rows,{charts,build:path.basename(file),buildHash:sha(source),engineHash:sha(code),runnerHash:sha(fs.readFileSync(__filename)),
  elapsedSeconds,workers:nw,node:process.version,platform:process.platform+' '+process.arch});
 if(opt('--out')){
  insist(rows.length===schedule().length,'Evidence requires the full matrix');
  const out=path.resolve(opt('--out'));fs.mkdirSync(out,{recursive:true});
  fs.writeFileSync(path.join(out,'stress.json'),JSON.stringify(result,null,2)+'\n');
  fs.writeFileSync(path.join(out,'stress.md'),markdown(result));
 }
 if(opt('--case'))console.log(JSON.stringify(rows[0],null,2));
 else{
  console.log(result.status,rows.length,'cases',result.all.turns,'turns',elapsedSeconds,'s',result.outcomeHash);
  console.log(JSON.stringify({failed:result.all.failed,failures:result.failureGroups,active:result.active,early:result.early,matched:result.matched,pressure:result.pressure,union:result.union.outcomes,expedition:result.expedition.outcomes},null,2));
  if(result.failures.length)console.log('First failure',result.failures[0]);
  if(charts)console.log('Map checks',charts.passed,'/',charts.tested,charts.failures[0]||'');
 }
 if(result.status==='FAIL')process.exitCode=1;
}
if(require.main!==module)module.exports={makePlayer};else if(!isMainThread)parentPort.postMessage(batch(workerData.code,workerData.jobs));
else main().catch(e=>{console.error(e);process.exitCode=1});
