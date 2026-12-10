// System specials, MicroProse manual, PDF pp. 53–54. Site frequency, eligible
// leader pool, the one-million indigenous group and BC amounts are adaptations.
// A separate hash preserves map geometry and the research random sequence.
function surveyHash15(seed,key){
 let x=(seed^Math.imul(key+1,0x9e3779b9))>>>0;
 x=Math.imul(x^(x>>>16),0x7feb352d);
 x=Math.imul(x^(x>>>15),0x846ca68b);
 return (x^(x>>>16))>>>0
}
function normalizeSites15(s){
 // Compatibility maps bypass this step at generation. The hand-authored
 // seed keeps the recording sites at the two ends of its archive corridor.
 const capitals=new Set(Array.from({length:s.opponents},(_,i)=>polHome(s,i)));
 const open=[];
 for(const z of s.stars){
  const story=s.seed===1996&&[2,10,11,16].includes(z.id);
  let taken=z.worm!==null&&!story;
  for(const id of z.worlds){
   const w=s.worlds[id];if(!w.special)continue;
   if(taken)w.special='';else taken=true
  }
  if(!taken&&z.id&&z.worm===null&&!capitals.has(z.id)&&!(z.id===1&&(s.seed===1996||s.start==='Advanced')))open.push(z)
 }
 // Keep at least one non-capital relic world on random charts. Hesper and
 // Pel carry the story's recordings even when their wormhole is the special.
 if(s.seed!==1996&&open.length&&!s.worlds.some(w=>w.special==='Artifacts'&&w.sys!==0&&!capitals.has(w.sys))){
  const z=open[surveyHash15(s.seed,571)%open.length];
  s.worlds[z.worlds[0]].special='Artifacts'
 }
}
function surveySite15(s,sys){
 if(!s.cycle15||!Number.isInteger(sys)||!s.stars[sys])return null;
 // No further special at a wormhole, an existing feature or a capital.
 const pool=s.stars.filter(z=>z.id>0&&!(z.id===1&&(s.seed===1996||s.start==='Advanced'))&&
  z.worm===null&&!s.rivals.some(r=>r.home===z.id)&&!z.worlds.some(i=>s.worlds[i].special));
 pool.sort((a,b)=>surveyHash15(s.seed,a.id)-surveyHash15(s.seed,b.id)||a.id-b.id);
 const index=pool.findIndex(z=>z.id===sys);
 if(index<0||index>=Math.max(3,Math.ceil(pool.length/5)))return null;
 const z=pool[index],n=surveyHash15(s.seed,sys+1000),kind=index===0?'Hero':index%2?'Cache':'Debris';
 return {kind,wid:s.horizon18?codexOriginal18(s,z)[n%codexOriginal18(s,z).length]:z.worlds[n%z.worlds.length],amount:kind==='Hero'?0:kind==='Cache'?50+10*(n%6):15+5*(n%5)}
}
function surveyRecord15(s,sys){
 return s.special15?.find(e=>e.sys===sys&&e.kind!=='Artifacts')||null
}
function heroWaiting15(s,e){
 if(!e||e.kind!=='Hero'||e.outcome!=='offered'||s.turn<e.turn||s.turn>=e.turn+30)return false;
 const l=s.leaders[e.leader];
 return !!l&&!l.hired&&l.available===e.turn&&l.until===e.turn+29
}
function pendingHero15(s){
 return s.special15?.find(e=>heroWaiting15(s,e))||null
}
function heroCost15(s,id){
 return pendingHero15(s)?.leader===id?0:polFee13(s,polLeaders[id][3])
}
function closeHero15(s,id){
 const e=s.special15?.find(e=>e.kind==='Hero'&&e.leader===id&&e.outcome==='offered'&&s.turn>=e.turn&&s.turn<e.turn+30);
 if(e&&s.leaders[id].hired)e.outcome='joined'
}
function passHero15(s,sys){
 const e=surveyRecord15(s,sys);
 if(s.over||s.battle||s.council?.pending||!heroWaiting15(s,e))return false;
 const l=s.leaders[e.leader];e.outcome='passed';
 l.available=s.turn+36+l.id*2;l.until=l.available+29;
 logEvent(s,'Passage arranged',polLeaders[l.id][0]+' has booked a berth aboard the next mail ship. The rescue offer is closed.',sys,'special');
 return true
}
function surveySpecial15(s,z){
 if(!z||s.stars[z.id]!==z||!z.known||!s.cycle15)return false;
 if([10,11].includes(z.id)&&!s.finds.includes(z.id))s.finds.push(z.id);
 if(surveyRecord15(s,z.id)||!s.ships.some(f=>f.sys===z.id&&f.to===null&&f.type!=='base'))return false;
 const site=surveySite15(s,z.id);
 if(!site)return false;
 const {kind,wid,amount}=site,w=s.worlds[wid],e={sys:z.id,kind,turn:s.turn};
 if(kind==='Hero'){
  const candidates=s.leaders.filter(l=>!l.hired),future=candidates.filter(l=>!polLeaderReady(s,l));
  const pool=future.length?future:candidates;
  if(!pool.length)return false;
  const l=pool[surveyHash15(s.seed,z.id+2000)%pool.length],d=polLeaders[l.id];
  e.leader=l.id;e.outcome='offered';l.available=s.turn;l.until=s.turn+29;
  logEvent(s,'A survivor on '+w.name,'A light flashes from a shelter below the cloud deck. '+d[0]+', a '+d[1]+' specialist, has waited years for a ship. The offer is open for 30 turns with no hiring fee. Salary is '+d[4]+' BC per turn.',z.id,'special')
 }else{
  e.amount=amount;s.bc+=amount;
  const message=kind==='Cache'?['A pirate ledger','A list of debts led the crew to a sealed vault near '+w.name+'. The treasury received '+amount+' BC.']:['The last cargo','Drifting cargo containers near '+w.name+' still carried valid shipping bonds. The port authority paid '+amount+' BC for the salvage.'];
  logEvent(s,message[0],message[1],z.id,'special')
 }
 (s.special15??=[]).push(e);return true
}
// The resident group farms its own land. Its diet, skills and assignment do
// not inherit the empire's race. It never occupies a mobile workforce slot.
function nativeFarm15(w,blocked=false,modern=true){
 if(w.special!=='Natives')return {count:0,food:0,need:0,loss:0};
 if(!modern)return {count:0,food:2,need:0,loss:0};
 const harvest=w.farm+2,loss=blocked?Math.ceil(harvest/2):0;
 return {count:1,food:harvest-loss,need:1,loss}
}
function artifactClaim15(s,wid){
 return s.special15?.find(e=>e.kind==='Artifacts'&&e.wid===wid)||null
}
function artifactKey15(s,w,r){
 const keys=r?r.tech:s.tech;
 const allowed=k=>Object.hasOwn(TECHS,k)&&!keys.includes(k)&&TECHS[k].slot!=='archive';
 const candidates=r?SCI_BY_AREA.flatMap(area=>{
  const field=area.find(f=>!r.studied.includes(f.id)&&!f.keys.every(k=>keys.includes(k)));
  return field?field.keys.filter(allowed):[]
 }):researchOptions(s).filter(allowed);
 const pool=candidates.length?candidates:Object.keys(TECHS).filter(allowed);
 return pool.length?pool[surveyHash15(s.seed,w.id+3000)%pool.length]:''
}
function settleSpecial15(s,wid){
 const w=s.worlds[wid];
 if(!s.cycle15||!Number.isInteger(wid)||!w||w.special!=='Artifacts'||!w.sys||w.owner!=='me'||!s.stars[w.sys].known||!colonyAt(s,wid)||artifactClaim15(s,wid))return false;
 const key=artifactKey15(s,w,null);
 if(key&&!grantTech(s,key))return false;
 const rec={kind:'Artifacts',turn:s.turn,sys:w.sys,wid,claim:'me',key};
 let text=key?'The first settlement recovered '+sciName(s,key)+'.':'Our archive already contains every usable discovery.';
 if(!key){
  const f=researchOptions(s).map(sciField).find(x=>x?.hyper&&s.hyper[x.area]<1000000);
  if(f){s.hyper[f.area]++;rec.key=f.keys[0];text='The archive supplied a new level of '+f.name+'.'}
 }
 (s.special15??=[]).push(rec);
 logEvent(s,'The buried archive of '+w.name,text+' Local scientists gain 2 research points each before modifiers.',w.sys,'special');
 return true
}
function rivalFind15(s,r,w){
 if(!s.cycle15||!r||s.rivals[r.id]!==r||!w||s.worlds[w.id]!==w||w.special!=='Artifacts'||w.owner!==r.id||artifactClaim15(s,w.id))return false;
 const key=artifactKey15(s,w,r);if(key)polLearn(r,key);
 (s.special15??=[]).push({kind:'Artifacts',turn:s.turn,sys:w.sys,wid:w.id,claim:r.id,key});
 if(s.stars[w.sys].known&&r.met)logEvent(s,'An archive claimed',r.name+' have established the first colony on '+w.name+'. The archive has been opened.',w.sys,'special');
 return true
}
function validSpecial15(s){
 if(s.special15===undefined)return true;
 if(!s.cycle15||!Array.isArray(s.special15)||s.special15.length>s.worlds.length)return false;
 const visited=new Set(),claims=new Set();
 for(const e of s.special15){
  if(!e||!Number.isInteger(e.sys)||!s.stars[e.sys]||!Number.isSafeInteger(e.turn)||e.turn<1||e.turn>s.turn)return false;
  const z=s.stars[e.sys];
  if(e.kind==='Artifacts'){
   if(Object.keys(e).length!==6||!Number.isInteger(e.wid)||!z.worlds.includes(e.wid)||s.worlds[e.wid].special!=='Artifacts'||claims.has(e.wid))return false;
   const r=e.claim==='me'?null:s.rivals[e.claim];
   if(e.claim==='me'?!z.known||!z.id:!Number.isInteger(e.claim)||!r)return false;
   if(typeof e.key!=='string'||e.key&&!(r?r.tech:s.tech).includes(e.key)&&!(e.claim==='me'&&sciField(e.key)?.hyper&&s.hyper[sciField(e.key).area]))return false;
   claims.add(e.wid);continue
  }
  if(!z.known||visited.has(z.id))return false;
  const site=surveySite15(s,z.id);
  if(!site||e.kind!==site.kind)return false;
  visited.add(z.id);
  if(e.kind==='Hero'){
   if(Object.keys(e).length!==5||!Number.isInteger(e.leader)||!s.leaders[e.leader]||!['offered','joined','passed'].includes(e.outcome))return false;
   if(e.outcome==='offered'&&s.turn<e.turn+30&&!heroWaiting15(s,e))return false
  }else if(Object.keys(e).length!==4||e.amount!==site.amount)return false
 }
 return true
}
