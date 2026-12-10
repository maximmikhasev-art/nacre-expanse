// Design Dock. The editable plan, the colony's accepted work order and the
// launched vessel are three different records. Only drive speed and fuel
// range stay live after commissioning. Manual PDF pp. 109–116 and 146.
// Hull space, command, Scout Lab and miniaturization follow the reference
// study. The abstract array ratings, individual prices and refit prices
// below are balancing choices for this game, not a tactical combat model.
const DOCK_HULLS=[
 {name:'Frigate',space:25,price:20,cp:1,rp:1,value:2},
 {name:'Destroyer',space:60,price:70,cp:2,rp:2,value:4},
 {name:'Cruiser',space:120,price:250,cp:3,rp:4,value:8},
 {name:'Battleship',space:250,price:600,cp:4,rp:8,value:16},
 {name:'Titan',space:500,price:1500,cp:5,rp:16,value:30,need:'titan'},
 {name:'Citadel Hull',space:1200,price:4000,cp:6,rp:32,value:58,need:'doom'}
];
const DOCK_PROFILES=['Standard','Echo','Prismatic'];
const DOCK_SCALE={shield:[100,80,65,50,35,25],module:[100,80,65,50,35,25],special:[100,80,70,60,50,40],cost:[100,75,55,40,30,25]};
const DOCK_NAMES=['Pathfinder','Comet','Tempest','Argosy','Aurora'];
const DOCK_FIXED=['heavy','reinforced','pods','troopPods','survivalPods','tanks'];
// Four abstract families let two arrays in the same research tier offer
// different production, space and rating tradeoffs.
const DOCK_COMPACT=new Set('prism falcon swift harrier lunar iris crystal lyra medusa mantle temporal mirage gossamer arc'.split(' '));
const DOCK_ECONOMICAL=new Set('horizon oriel alba halo starlight aurora abacus quartz polaris pulsar anchor stellar ember tensor spectrum'.split(' '));
const DOCK_BRIGHT=new Set('beacon swarm zenith eclipse sunburst flare nova cinder lotus sirius atlas phoenix quasar vortex haloG shadow singularity'.split(' '));
const dockHas=(s,k)=>typeof k==='string'&&Object.hasOwn(TECHS,k)&&s.tech.includes(k);
function dockKeys(s,slot){
 const standard=s.tech.filter(k=>Object.hasOwn(TECHS,k)&&TECHS[k].slot===slot)
 .sort((a,b)=>(TECHS[a].tier??0)-(TECHS[b].tier??0)||TECHS[a].name.localeCompare(TECHS[b].name,'en'));
 if(!s.generation20)return standard;
 const recovered=(s.relic18?.known||[]).filter(k=>recoveredGear20[k]?.slot===slot);
 return standard.concat(recovered);
}
function dockEditable(s){return s.tactical!==false||s.generation20===true}
function dockBest(s,slot){return dockKeys(s,slot).at(-1)||''}
function dockGrade(s,key){
 if(!key||DOCK_FIXED.includes(key)||Object.hasOwn(recoveredGear20,key))return 0;
 return Math.max(0,Math.min(5,sciMini(s,key)|0));
}
function dockDraft(d){
 return {name:d.name,hull:d.hull,livery:d.livery,shield:d.shield,computer:d.computer,
  specials:d.specials.slice(),groups:d.groups.map(g=>({key:g.key,qty:g.qty,profile:g.profile??0}))};
}
function dockResolve(s,d){
 const v=dockDraft(d);
 if(v.shield==='auto')v.shield=dockBest(s,'shield');
 if(v.computer==='auto')v.computer=dockBest(s,'computer');
 return v;
}
function dockUsedKeys(d){return [d.shield,d.computer,...d.specials,...d.groups.map(g=>g.key)].filter(Boolean)}
function dockSnapshot(s,d){
 const v=dockResolve(s,d);
 v.seal={armor:dockBest(s,'armor'),mega:s.tech.includes('mega'),grades:Object.fromEntries(dockUsedKeys(v).map(k=>[k,dockGrade(s,k)]))};
 // A newly researched automatic shield must not invalidate a full design.
 // Explicit choices always stay in place so the editor can report overfill.
 if(d.shield==='auto'&&v.shield&&dockStats(s,v).free<0){
  delete v.seal.grades[v.shield];v.shield='';
  for(const k of dockKeys(s,'shield').reverse().slice(1)){
   v.shield=k;v.seal.grades[k]=dockGrade(s,k);
   if(dockStats(s,v).free>=0)break;
   delete v.seal.grades[k];v.shield='';
  }
 }
 return v;
}
function dockGear(s,d,k,profile=0){
 const h=DOCK_HULLS[d.hull],recovered=Object.hasOwn(recoveredGear20,k)?recoveredGear20[k]:null;
 if(recovered){
  const module=recovered.slot==='module';
  return {key:k,grade:0,space:module?recovered.space:Math.ceil(h.space*recovered.space),
   cost:recovered.cost*(module?1:h.cp),guard:0,power:recovered.power||0,agility:0};
 }
 const t=TECHS[k],a=t.slot,grade=d.seal?d.seal.grades[k]:dockGrade(s,k),tier=(t.tier??0)+1;
 let size=0,price=0,power=0,guard=0,agility=0;
 if(a==='module'){
  size=3+Math.ceil(tier/2);price=3+tier*2;power=2+tier;
  if(DOCK_COMPACT.has(k)){size--;price+=2}
  if(DOCK_ECONOMICAL.has(k)){price-=2;size++}
  if(DOCK_BRIGHT.has(k)){size++;price+=3;power+=2}
  size*= [1,1.25,1.5][profile];price*= [1,1.2,1.5][profile];power*= [1,1.4,1.85][profile];
 }else if(a==='shield'){
  size=h.space*.15;price=5*h.cp*(1+Math.ceil(tier/2));guard=(Number(k.slice(6))||1)*h.cp*2;
 }else if(a==='computer'){
  price=h.cp*3*(1+Math.ceil(tier/2));agility=(Number(k.slice(8))||1)*h.cp;
 }else if(a==='special'){
  size=h.space*(k==='pods'?0:k==='tanks'?.2:k==='scoutlab'?.12:.1);
  price=(k==='pods'?[20,60,175,400,800,2500][d.hull]:h.cp*(4+tier));
  if(['heavy','reinforced','capacitor','damageControl','repair','hard','multiphase','absorber','security','phase','lightning'].includes(k))guard=(4+tier)*h.cp;
  else if(['augmented','stabilizer','teleporter','nullifier','cloak','stealth','displacement','warp'].includes(k))agility=(k==='augmented'?5:3+Math.floor(tier/2))*h.cp;
  else if(!['tanks','scoutlab','pods'].includes(k))power=(2+tier)*h.cp;
 }
 return {key:k,grade,space:Math.ceil(Math.ceil(size)*(DOCK_SCALE[a]?.[grade]??100)/100),cost:Math.ceil(Math.ceil(price)*DOCK_SCALE.cost[grade]/100),guard,power:Math.round(power),agility};
}
function dockStats(s,design){
 const d=design.seal?design:dockSnapshot(s,design),h=DOCK_HULLS[d.hull],has=k=>d.specials.includes(k);
 const space=Math.floor(h.space*(100+(has('pods')?50:0)+(d.seal.mega?25:0))/100);
 const standard=[d.shield,d.computer].filter(Boolean).map(k=>dockGear(s,d,k));
 const special=d.specials.map(k=>dockGear(s,d,k)),groups=d.groups.map(g=>dockGear(s,d,g.key,g.profile||0));
 let used=0,cost=h.price,power=0,guard=h.cp*Math.max(0,(Number(d.seal.armor.slice(5))||1)-1),agility=0;
 function plus(p,n){used+=n*p.space;cost+=n*p.cost;power+=n*p.power;guard+=n*p.guard;agility+=n*p.agility}
 for(const p of [...standard,...special])plus(p,1);
 groups.forEach((p,i)=>plus(p,d.groups[i].qty));
 const rp=has('scoutlab')?h.rp:0;
 const base=h.value,quality=(power+guard+agility)/(h.space+10),rating=Math.round(base*(1+2*quality/(quality+.95)))+Math.min(h.cp*2,d.specials.filter(k=>Object.hasOwn(recoveredGear20,k)).length*h.cp);
 return {space,free:space-used,used,cost,cp:h.cp,rp,guard,power,agility,rating,standard,special,groups,armor:d.seal.armor,shield:d.shield,computer:d.computer,mega:d.seal.mega};
}
function dockCP(f){return f.type==='base'?0:f.design?DOCK_HULLS[f.design.hull].cp:1}
function dockCommission(s,f,c){
 if(f?.type==='scout'&&c.built.includes('academy')&&s.tech.includes('academy'))f.academy=true;
 return f;
}
function dockCrewValid(s,f){return f.academy===undefined||f.type==='scout'&&f.academy===true&&s.tech.includes('academy')}
function dockRating(f){return f?.design?.seal?dockStats(null,f.design).rating+(f.academy?1:0):f?.type==='scout'?2:0}
function dockRange(s,f){
 if(f.type==='base')return 0;
 const long=f.type==='ship'||f.type==='outpost'||(f.design?f.design.specials.includes('tanks'):f.type==='scout'&&s.tech.includes('tanks'));
 return fuelRange(s)*(long?1.5:1);
}
function dockScience(s){return (s.ships||[]).reduce((n,f)=>n+(f.design?.specials.includes('scoutlab')?DOCK_HULLS[f.design.hull].rp:0),0)}
function dockShipLabel(f){return f.design?DOCK_HULLS[f.design.hull].name+' · '+f.design.name+(f.academy?' · Academy crew':''):(fleetClasses[f.type]||'Vessel')}
function dockAuto(s,slot,hull=[0,0,1,2,3][slot]){
 const d={name:DOCK_NAMES[slot],hull,livery:slot,shield:slot?'auto':'',computer:slot?'auto':'',specials:[],groups:[]};
 const options=slot===0?['tanks','scoutlab']:['pods','reinforced','augmented','scoutlab','hard','repair'];
 for(const k of options)if(dockHas(s,k)&&TECHS[k].slot==='special'){
  d.specials.push(k);if(dockStats(s,d).free<0)d.specials.pop();
 }
 const key=slot?dockKeys(s,'module').filter(k=>!Object.hasOwn(recoveredGear20,k)).at(-1)||'':'';
 if(key){
  const qty=Math.min(256,Math.floor(dockStats(s,d).free/dockGear(s,d,key).space));
  if(qty>0)d.groups.push({key,qty,profile:0});
 }
 return d;
}
function dockTemplate(s,slot){
 if(dockEditable(s))return dockDraft(s.designs[slot]);
 const large=[2,3,...(s.tech.includes('titan')?[4]:[]),...(s.tech.includes('doom')?[5]:[])];
 return dockAuto(s,slot,slot<3?[0,0,1][slot]:large.at(slot-5));
}
function dockScout(s){return dockSnapshot(s,dockAuto(s,0))}
function initDock(s){
 s.designs=DOCK_NAMES.map((_,i)=>dockAuto(s,i));
 for(const f of s.ships)if(f.type==='scout'&&!f.design)f.design=dockScout(s);
}
function dockKnown(s,k,slot){
 return dockHas(s,k)&&TECHS[k].slot===slot||
 typeof k==='string'&&s.generation20&&Object.hasOwn(recoveredGear20,k)&&recoveredGear20[k].slot===slot&&s.relic18?.known.includes(k);
}
function dockConflict20(d){
 if(d.specials.includes('damper')&&d.shield!=='')return 'A Fold Matrix replaces conventional shields. Set shields to None.';
 return ''
}
function dockShape(s,d,frozen=false){
 if(!d||typeof d!=='object'||Array.isArray(d)||typeof d.name!=='string'||!/^[A-Za-z0-9][A-Za-z0-9 -]{0,19}$/.test(d.name)||d.name.trim()!==d.name||
 !Number.isInteger(d.hull)||!DOCK_HULLS[d.hull]||!Number.isInteger(d.livery)||d.livery<0||d.livery>5||
 !Array.isArray(d.specials)||d.specials.length>8||new Set(d.specials).size!==d.specials.length||
 !Array.isArray(d.groups)||d.groups.length>8||
 !d.specials.every(k=>dockKnown(s,k,'special'))||
 !['shield','computer'].every(k=>d[k]===''||(!frozen&&d[k]==='auto')||dockKnown(s,d[k],k)))return false;
 const need=DOCK_HULLS[d.hull].need;
 if(need&&!s.tech.includes(need)||s.generation20&&dockConflict20(d))return false;
 if(!d.groups.every(g=>g&&dockKnown(s,g.key,'module')&&Number.isInteger(g.qty)&&g.qty>=1&&g.qty<=999&&Number.isInteger(g.profile??0)&&(g.profile??0)>=0&&(g.profile??0)<=2))return false;
 if(frozen){
  const z=d.seal;
  if(!z||typeof z!=='object'||Array.isArray(z)||!(z.armor===''||dockKnown(s,z.armor,'armor'))||typeof z.mega!=='boolean'||z.mega&&!s.tech.includes('mega')||!z.grades||typeof z.grades!=='object'||Array.isArray(z.grades))return false;
  const used=new Set(dockUsedKeys(d));
  if(Object.keys(z.grades).length!==used.size||![...used].every(k=>Object.hasOwn(z.grades,k)&&Number.isInteger(z.grades[k])&&z.grades[k]>=0&&z.grades[k]<=dockGrade(s,k)))return false;
 }else if(d.seal!==undefined)return false;
 return d.groups.every(g=>(g.profile??0)<=(frozen?d.seal.grades[g.key]:dockGrade(s,g.key)))&&dockStats(s,d).free>=0;
}
function dockUpdate(s,slot,d){
 if(s.over||!dockEditable(s)||!Number.isInteger(slot)||!s.designs[slot]||!dockShape(s,d))return false;
 s.designs[slot]=dockDraft(d);return true;
}
function dockCanFit(c,d){return d.hull<2||ecBase(c)>0}
function yardCost19(s,d){
 const quote=dockStats(s,d).cost;
 return s.balance19?Math.ceil(quote*[.55,.43,.37,.34,.37,.44][d.hull]):quote
}
function dockPrice(s,d,ship){
 const amount=yardCost19(s,d);
 if(!ship)return ecFeudalCost13(s,amount);
 const earlier=yardCost19(s,ship.design);
 return Math.max(1,Math.ceil(.15*amount)+Math.max(0,amount-earlier));
}
function dockIdentical(s,d,f){return JSON.stringify(dockSnapshot(s,d))===JSON.stringify(f.design)}
function dockIssue(s,c,d,ship=null){
 if(s.over)return 'The campaign has ended.';
 if(!c)return 'Choose one of your colonies.';
 if(ship&&c.queue.some(isDock26))return 'Finish existing ship orders before starting a refit here.';
 if(s.generation20&&ecBlocked14(s,s.worlds[c.id].sys))return 'The yard is under blockade.';
 if(s.generation20&&dockConflict20(d))return dockConflict20(d);
 if(!canTravel13(s)||!s.tech.includes('fuel'))return fold13(s)?'Research Chemistry for fuel cells.':'Research Nuclear Fission and Chemistry first.';
 if(!dockShape(s,d))return 'Check the name, hull space and equipment selections.';
 if(!dockCanFit(c,d))return 'A Star Base or better is required at this colony.';
 if(ship){
  if(!ship.design||ship.to!==null||ship.sys!==s.worlds[c.id].sys)return 'The ship must be in orbit in this system.';
  if(d.hull!==ship.design.hull)return 'A refit must keep its original hull.';
  if(dockIdentical(s,d,ship))return 'No changes to install.';
 }
 if(c.queue.length>=7&&ecCost(s,c,c.queue.at(-1))>0)return 'All seven construction slots are full.';
 return '';
}
// Each ship occupies one ordinary queue slot. Keys move with jobs, independent
// of their position. The first berth retains the original save format, including
// the sole possible refit. Extra berths contain build orders only.
const dockKeys26=['dock','dock1','dock2','dock3','dock4','dock5','dock6'];
for(const k of dockKeys26.slice(1))Object.defineProperty(PROJECTS,k,{value:PROJECTS.dock,enumerable:false});
function isDock26(k){return dockKeys26.includes(k)}
function dockJob26(c,k='dock'){
 if(!c)return null;
 return k==='dock'?c.dockJob||null:isDock26(k)&&Object.hasOwn(c.dockJobs26||{},k)?c.dockJobs26[k]:null
}
function dockCapacity26(s,c){return c?Math.max(0,7-c.queue.length+Number(!ecCost(s,c,c.queue.at(-1)))):0}
function dockCost(c,k='dock'){return dockJob26(c,k)?.cost??0}
function dockName(c,k='dock'){
 const j=dockJob26(c,k);return j?(j.ship?'Refit · ':'')+j.design.name:'Design Dock'
}
function dockProject(s,c,k='dock'){
 const j=dockJob26(c,k);
 return j?{name:dockName(c,k),cost:j.cost,upkeep:0,desc:DOCK_HULLS[j.design.hull].name+' · '+(j.ship?'Refitting '+j.ship.name+' in this yard.':'Building from a saved copy of the design.')}:null
}
function dockPossible(s,c,k='dock'){const j=dockJob26(c,k);return !!j&&dockCanFit(c,j.design)}
function dockOrders(s,c){return c.queue.filter(isDock26)}
function dockStore26(c,k,job){
 if(k==='dock'){c.dockJob=job;return}
 // Copy-on-write also keeps Construction's cancel snapshot intact.
 const next={...c.dockJobs26};
 if(job)next[k]=job;else delete next[k];
 if(Object.keys(next).length)c.dockJobs26=next;else delete c.dockJobs26
}
function dockQueueChanged(s,c,oldQueue){
 for(const k of oldQueue)if(isDock26(k)&&!c.queue.includes(k)&&!dockJob26(c,k)?.ship)dockStore26(c,k,null)
}
function dockStart(s,wid,d,f,count=1){
 const c=colonyAt(s,wid);
 if(!Number.isSafeInteger(count)||count<1||count>dockCapacity26(s,c)||f&&count!==1||dockIssue(s,c,d,f))return false;
 const q=c.queue.slice();
 if(!ecCost(s,c,q.at(-1)))q.pop();
 const keys=dockKeys26.filter(k=>!dockJob26(c,k)).slice(0,count);
 if(keys.length!==count)return false;
 // Preflight all copies on a temporary colony before changing live production.
 const work={...c};
 if(c.governor16)work.governor16={...c.governor16};
 for(const k of keys){
  const design=dockSnapshot(s,d);
  dockStore26(work,k,{design,cost:dockPrice(s,design,f),ship:f});
  q.push(k)
 }
 // Reuse the ordinary queue transition on the temporary colony. No partial
 // installation on a failed request, including a paid first slot.
 if(!ecInstallQueue26(s,work,q))return false;
 c.dockJob=work.dockJob;
 if(work.dockJobs26)c.dockJobs26=work.dockJobs26;
 c.queue=work.queue;c.repeat=work.repeat;
 if(work.governor16)c.governor16=work.governor16;
 if(f){delete f.plan;delete f.refitAt27;s.ships.splice(s.ships.indexOf(f),1)}
 return true
}
function dockQueue(s,wid,slot,count=1){
 if(!Number.isInteger(slot)||!s.designs[slot])return false;
 return dockStart(s,wid,dockTemplate(s,slot),null,count)
}
function dockRefit(s,wid,id,d){
 const f=s.ships.find(x=>x.id===id);
 if(!f?.design)return false;
 if(!dockEditable(s))d=dockAuto(s,Math.min(4,1+f.design.hull),f.design.hull);
 return dockStart(s,wid,d,f);
}
function dockFinish(s,c,k='dock'){
 const j=dockJob26(c,k);if(!j)return '';
 const f=j.ship||addShip(s,'scout',s.worlds[c.id].sys);
 if(j.ship){delete f.wear16;if(s.epoch17)careerRefit17(f);s.ships.push(f)}else{f.name=j.design.name+' '+f.id;dockCommission(s,f,c)}
 f.design=j.design;dockStore26(c,k,null);
 return f.name+(j.ship?' has returned to orbit.':' has left the yard.')+' '+DOCK_HULLS[f.design.hull].name+' · '+dockCP(f)+' CP.';
}
function dockComplete(s,c,k='dock'){return isDock26(k)?dockFinish(s,c,k):''}
function validDockJob(s,c){
 const more=c.dockJobs26;
 if(more!==undefined&&(!more||typeof more!=='object'||Array.isArray(more)||Object.getPrototypeOf(more)!==Object.prototype||
    !Object.keys(more).length||Object.keys(more).some(k=>k==='dock'||!isDock26(k)||!more[k]||more[k].ship!==null)))return false;
 if(c.dockJob!=null&&!c.dockJob)return false;
 return dockKeys26.every(k=>{
  const j=dockJob26(c,k);
  return j?c.queue.filter(v=>v===k).length===1&&validContract26(s,c,j):!c.queue.includes(k)
 })
}
function validContract26(s,c,j){
 if(!dockShape(s,j.design,true)||!dockCanFit(c,j.design)||!Number.isSafeInteger(j.cost)||j.cost<=0)return false;
 if(j.ship!==null){
  const f=j.ship;
  if(!f||f.refit27!==undefined||f.refitAt27!==undefined||f.type!=='scout'||!dockCrewValid(s,f)||f.wear16!==undefined&&(!s.realm16||!Number.isSafeInteger(f.wear16)||f.wear16<0||f.wear16>5000)||f.sys!==s.worlds[c.id].sys||!Number.isSafeInteger(f.id)||f.id<1||f.id>=s.shipNext||
   !Number.isSafeInteger(f.built)||f.built<1||f.built>s.turn||!Number.isSafeInteger(f.visited)||f.visited<0||
   f.to!==null||f.ax!==null||f.ay!==null||f.left!==0||f.total!==0||f.via!==''||f.underway!==false||
   typeof f.name!=='string'||!/^[A-Za-z0-9 -]{1,90}$/.test(f.name)||!(s.epoch17?careerShape17(s,f):dockShape(s,f.design,true))||f.design.hull!==j.design.hull)return false;
 }
 // A yard retains its signed price across a government transition.
 if(s.chart12&&!j.ship&&baseGov13(s)==='Feudal'&&yardCost19(s,j.design)===j.cost)return true;
 if(!j.ship&&baseGov13(s)==='Feudal'&&s.tech.includes('government')&&Math.ceil(2*yardCost19(s,j.design)/3)===j.cost)return true;
 return dockPrice(s,j.design,j.ship)===j.cost;
}
function validDock(s){
 if(!Array.isArray(s.designs)||s.designs.length!==5||!s.designs.every(d=>dockShape(s,d)))return false;
 const ids=new Set(s.ships.map(f=>f.id));
 if(!s.ships.every(f=>dockCrewValid(s,f)&&(f.type==='scout'?(s.epoch17?careerShape17(s,f):dockShape(s,f.design,true)):f.design==null)))return false;
 let active=s.ships.filter(f=>f.type==='scout').length;
 for(const c of s.colonies){
  if(!validDockJob(s,c))return false;
  const f=c.dockJob?.ship;
  if(f){if(ids.has(f.id)||++active>s.shipCounts.scout)return false;ids.add(f.id)}
 }
 return true;
}
