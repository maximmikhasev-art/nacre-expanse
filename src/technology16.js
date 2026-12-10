// Player-directed research. PDF pp. 66–68 and 104. A programme repeats
// ordinary choices after each discovery and never grants knowledge itself.
// The preview is structurally isolated from the campaign (including RNG).
function technologyPath16(s,key,chosen={}){
 const target=sciField(key);
 if(!target||target.basic||target.hyper||sciDone(s,target)||s.tech.includes(key)||!sciFeasible(s,target).includes(key))return [];
 const steps=[];
 for(const f of SCI_BY_AREA[target.area]){
  if(f.tier>target.tier)break;
  if(sciDone(s,f))continue;
  const options=sciFeasible(s,f).filter(k=>!s.tech.includes(k));
  if(!options.length)return [];
  const pick=f===target?key:[chosen[f.id],s.study,...(s.program16||[]),...options.filter(k=>TECHS[k].slot!=='archive'),...options].find(k=>options.includes(k));
  steps.push(pick)
 }
 return steps
}
function technologyTime16(s,steps,rate){
 let nominal=0,early=0,late=0;
 for(const [i,k] of steps.entries()){
  const f=sciField(k),bank=i?0:s.rp;
  nominal+=f.cost;
  early+=rate?Math.max(1,Math.floor((f.cost-bank)/rate)+1):bank>f.cost?1:Infinity;
  late+=rate?Math.max(1,Math.ceil((2*f.cost-bank)/rate)):bank>=f.cost*2?1:Infinity
 }
 return {nominal,early,late}
}
function validTechnology16(s){
 const list=s.program16;if(list===undefined)return true;
 if(!Array.isArray(list)||list.length<1||list.length>Math.max(...SCI_BY_AREA.map(a=>a.length)))return false;
 const first=sciField(list[0]);
 return !!first&&list.every((k,i)=>{
  const f=sciField(k);
  if(!f||f.hyper||f.basic||f.area!==first.area||!sciFeasible(s,f).includes(k))return false;
  if(i&&f.tier<=sciField(list[i-1]).tier)return false;
  if(i&&SCI_BY_AREA[f.area].some(x=>x.tier>sciField(list[i-1]).tier&&x.tier<f.tier&&!sciDone(s,x)))return false;
  return true
 })&&SCI_BY_AREA[first.area].every(x=>x.tier>=first.tier||sciDone(s,x))
}
function setTechnology16(s,steps){
 if(!Array.isArray(steps)||s.over||s.battle||s.council?.pending||!validTechnology16({...s,program16:steps})||steps.some(k=>s.tech.includes(k)||sciDone(s,sciField(k))))return false;
 if(!researchOptions(s).includes(steps[0]))return false;
 if(s.study!==steps[0]&&!chooseStudy(s,steps[0]))return false;
 s.program16=steps.slice();return true
}
function stopTechnology16(s){
 if(!s.program16||s.over||s.battle||s.council?.pending)return false;
 delete s.program16;return true
}
function advanceTechnology16(s){
 const list=s.program16;if(!list||s.over)return;
 const goal=list.at(-1);
 while(list.length&&sciDone(s,sciField(list[0])))list.shift();
 if(!list.length||s.tech.includes(goal)){
  delete s.program16;
  logEvent(s,'Research programme complete',sciName(s,goal)+' is now known. '+(s.study?'The current study continues.':'The science directorate awaits new orders.'),null,'science');
  return
 }
 const f=sciField(list[0]);
 if(s.tech.includes(list[0])&&(creative13(s)||f.general))list[0]=f.keys.find(k=>!s.tech.includes(k));
 if(s.study===list[0])return;
 if(s.study||!list[0]||!chooseStudy(s,list[0])){
  delete s.program16;
  logEvent(s,'Research programme paused','The choices in '+f.name+' have changed. Review the technology tree to choose a new course.',null,'science');return
 }
 logEvent(s,'Research continues',sciName(s,list[0])+' is next in the programme for '+sciName(s,goal)+'.',null,'research')
}
function technologyProjection16(s,key,steps){
 const sim={...s,tech:s.tech.slice(),scienceDone:s.scienceDone.slice(),study:null,hyper:s.hyper.slice()};
 // A preview of one exchange deliberately omits credit for missed fields.
 if(!steps.length){if(!sim.tech.includes(key)&&Object.hasOwn(TECHS,key))sim.tech.push(key);return sim}
 for(const k of steps){
  const f=sciField(k);
  if(f.hyper){sim.hyper[f.area]++;continue}
  for(const a of f.general||creative13(sim)?f.keys:[k])if(!sim.tech.includes(a))sim.tech.push(a);
  if(!sim.scienceDone.includes(f.id))sim.scienceDone.push(f.id)
 }
 return sim
}
function technologyMini16(s,t){
 const list=[];
 for(const k of s.tech){
  if(!['shield','module','computer','special'].includes(TECHS[k]?.slot))continue;
  const from=dockGrade(s,k),to=dockGrade(t,k);
  if(to>from)list.push({k,from,to})
 }
 return list
}
function technologyChoices16(s,includePlans=true){
 const rows=includePlans?s.designs.map((_,slot)=>({id:'p'+slot,slot,design:dockTemplate(s,slot),label:'Plan '+(slot+1)+' · '+dockTemplate(s,slot).name})):[];
 for(const f of s.ships)if(f.design)rows.push({id:'s'+f.id,ship:f,design:f.design,label:f.name+' · '+(f.to===null?s.stars[f.sys].name:'In transit')});
 return rows
}
function technologyMetrics16(s,d){
 const m=dockStats(s,d);
 return {hull:d.hull,capacity:m.space,free:m.free,cost:m.cost,cp:m.cp,rating:m.rating,rp:m.rp,
  guard:m.guard,agility:m.agility,drive:canTravel13(s)?fleetSpeed(s):0,
  range:s.tech.includes('fuel')?dockRange(s,{design:d,type:'scout'}):0,
  shield:m.shield,computer:m.computer,armor:m.armor}
}
function technologyTrial16(s,t,choice,key){
 const source=choice.design,d=dockDraft(source),slot=TECHS[key]?.slot;
 let change='',issue='';
 if(slot==='hull'){
  const hull=DOCK_HULLS.findIndex(h=>h.need===key);
  if(hull>=0){d.hull=hull;change='Try a '+DOCK_HULLS[hull].name+' hull with the same equipment.'}
 }else if(slot==='shield'||slot==='computer'){
  d[slot]=key;change='Select '+sciName(s,key)+' in place of the current '+slot+'.'
 }else if(slot==='special'&&!d.specials.includes(key)){
  if(d.specials.length<8){d.specials.push(key);change='Add '+sciName(s,key)+'.'}
  else issue='All eight special slots are occupied. Remove one in the dock first.'
 }else if(slot==='module'&&!d.groups.some(g=>g.key===key)){
  if(d.groups.length<8){d.groups.push({key,profile:0,qty:1});change='Add one '+sciName(s,key)+' group.'}
  else issue='All eight group slots are occupied. Free a slot in the dock first.'
 }else if(['drive','fuel'].includes(slot))change='All ships use the best drive and fuel cells on their next course. No refit is required.';
 if(!change)change='Rebuild the same layout using the projected technology.';
 const before=technologyMetrics16(s,source),after=technologyMetrics16(t,d);
 if(!issue&&after.free<0)issue='Over capacity by '+(-after.free)+' space. Remove equipment or select another design.';
 if(!issue&&choice.ship&&d.hull!==source.hull)issue='Changing hull size requires a new ship. Choose a design slot to preview construction.';
 const quote=choice.ship&&d.hull!==source.hull?null:dockPrice(t,d,choice.ship);
 return {before,after,draft:d,change,issue,quote}
}
// Build a conservative modernisation option on the existing hull.
// Keep installed specials, names and group counts and leave a full layout alone.
function refitDraft27(s,f){
 const a=f.design,d=dockDraft(a);
 if(!dockEditable(s)||s.epoch17&&f.prize17&&!f.prize17.refit)return dockAuto(s,Math.min(4,1+d.hull),d.hull);
 d.computer='auto';
 const target=dockBest(s,'shield');
 if(target&&!d.specials.includes('damper')){
  d.shield=target;
  if(dockStats(s,d).free<0)d.shield=a.shield
 }
 return d
}
function technologyRefits16(s){
 const out=[];
 for(const q of technologyChoices16(s,false)){
  const f=q.ship,a=f.design,d=refitDraft27(s,f);
  const before=technologyMetrics16(s,a),after=technologyMetrics16(s,d);
  const cost=dockPrice(s,d,f),delta=after.rating-before.rating,space=after.free-before.free;
  const systems=[];
  if(before.armor!==after.armor)systems.push('Armor');
  if(before.shield!==after.shield)systems.push('Shield');
  if(before.computer!==after.computer)systems.push('Computer');
  if(space>0)systems.push('+'+space+' space');
  const yards=s.colonies.filter(c=>f.to===null&&s.worlds[c.id].sys===f.sys);
  const yard=yards.find(c=>!dockIssue(s,c,d,f))||yards[0];
  const issue=f.to!==null?'In transit':!yard?'No local yard':dockIssue(s,yard,d,f);
  out.push({...q,draft:d,before,after,delta,cost,systems,wid:yard?.id,issue,ready:!issue})
 }
 return out.sort((a,b)=>Number(b.ready)-Number(a.ready)||b.delta-a.delta||a.ship.id-b.ship.id)
}
// Compare two economies at the same date, labour distribution and projected
// state of science. Isolate the contribution of one new building.
function technologyBuilding16(t,id,k){
 const c=colonyAt(t,id);
 if(!c||k==='planet'||!Object.hasOwn(PROJECTS,k)||!ecPossible(t,c,k)||ecVessels.includes(k)||['dock','spy','transport','freight','housing','goods'].includes(k))return null;
 const v={...c,built:c.built.slice(),androids:c.androids.slice()},w={...t.worlds[id]};
 if(ecBots.includes(k))v.androids[ecBots.indexOf(k)]++;
 else if(['gaia','terraform'].includes(k)){
  const [climate,farm,fraction]=k==='gaia'?['Gaia',3,1.25]:ecClimate[w.climate];
  w.climate=climate;w.farm=Math.max(w.farm,farm);w.max=Math.max(w.max,Math.round(ecCapacity(w)*fraction))
 }else{
  const family=ecUpgrades.find(a=>a.includes(k));
  if(family)v.built=v.built.filter(x=>!family.includes(x));
  v.built.push(k);
  if(ecShields.includes(k)&&w.climate==='Radiated')w.climate='Barren'
 }
 const sim={...t,colonies:t.colonies.map(o=>o===c?v:o),worlds:t.worlds.slice()};sim.worlds[id]=w;
 const a=economy(t),b=economy(sim);
 const metrics=e=>({food:e.rows[id].net,pp:e.rows[id].pp,rp:e.rows[id].rp,
  growth:e.rows[id].growth,limit:e.rows[id].max,net:e.income});
 return {before:metrics(a),after:metrics(b),cost:ecCost(t,c,k),climate:w.climate,prior:t.worlds[id].climate}
}
// Same equipment manifest on every hull. This reads the actual yard price and
// command ledger and never replaces a draft or orders production.
function technologyHulls16(s,d,wid){
 const c=colonyAt(s,wid),command=fleetCommand(s),rate=c?economy(s).rows[wid].pp:0;
 return DOCK_HULLS.map((h,i)=>{
  const next=dockDraft(d);next.hull=i;
  const metrics=technologyMetrics16(s,next),cost=dockPrice(s,next,null);
  const missing=h.need&&!s.tech.includes(h.need)?h.need:'';
  const issue=missing?'Requires '+sciName(s,missing):metrics.free<0?'Over by '+(-metrics.free)+' space':!c||!dockCanFit(c,next)?'Requires an orbital yard':dockIssue(s,c,next);
  return {hull:i,name:h.name,draft:next,metrics,cost,missing,issue,
   turns:rate>0?Math.ceil(cost/rate):null,
   surcharge:10*Math.max(0,command.used+h.cp-command.total)-command.fee}
 })
}
