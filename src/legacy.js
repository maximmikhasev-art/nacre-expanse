// Original episode, not a recovered MOO II event. Shared systems and mixed
// populations draw on Thotimx 12, 47 and 57. Costs, timings and dialogue are
// adaptations. Colonists use the population simulation and real jobs (manual
// pp. 60, 84, 139–144), not an independent story bonus.
function legacyPair14(s){
 if(!s.frontier?.decided||polClosed13(s))return null;
 // Choose the oldest embassy with an eligible neighbour. A system may have
 // several colonies on either side. Prefer room and an inhabited donor world.
 const candidates=[];
 for(const c of s.colonies){
  const a=s.worlds[c.id];
  if(ecBlocked14(s,a.sys))continue;
  for(const id of s.stars[a.sys].worlds){
   const b=s.worlds[id],r=Number.isInteger(b.owner)&&s.rivals[b.owner];
   if(!r||!r.met||!r.firstContact||r.war||!r.pops[id])continue;
   const room=1000*(ecReservedRoom(s,c)-ecDue(s,c))-c.pop;
   candidates.push({ours:c.id,theirs:id,court:r.id,first:r.firstContact,ready:room>=1000&&r.pops[id]>=2000})
  }
 }
 return candidates.sort((a,b)=>a.first-b.first||Number(b.ready)-Number(a.ready)||a.court-b.court||a.ours-b.ours||a.theirs-b.theirs)[0]
}
function legacyPause14(s){
 const l=s.legacy,a=s.worlds[l.ours],b=s.worlds[l.theirs],r=s.rivals[l.court];
 if(a.owner!=='me'||b.owner!==r.id||!r.pops[b.id])return 'The two colonies no longer share this system under the original flags.';
 if(r.war)return 'The crossing is suspended until peace returns.';
 if(!r.met)return 'The embassy is out of contact.';
 if(ecBlocked14(s,a.sys))return 'The blockade has closed the crossing.';
 return ''
}
function legacyLog14(s,title,body){
 logEvent(s,title,body,s.worlds[s.legacy.ours].sys,'legacy')
}
function legacyTurn14(s){
 if(s.over)return;
 const l=s.legacy;
 if(!l){
  const pair=legacyPair14(s);if(!pair)return;
  const {ours,theirs,court}=pair;
  s.legacy={ours,theirs,court,opened:s.turn,last:s.turn,stage:'offer',path:null,started:null,work:0,branch:null,voted:null,season:0,ending:null,finished:null};
  legacyLog14(s,'The Second Sunrise','A school on '+s.worlds[theirs].name+' has sent a picture of dawn to '+s.worlds[ours].name+'. The children want to see the other half. Their embassy invites a reply.');
  return
 }
 if(l.last>=s.turn||l.ending&&l.ending!=='endow')return;
 l.last=s.turn;
 if(legacyPause14(s))return;
 const r=s.rivals[l.court];
 const credit=(key,n)=>{
  s[key]=Math.min(key==='bc'?5e13:1e14,s[key]+n);
  r[key]=Math.min(1e14,r[key]+n)
 };
 if(l.ending==='endow'){credit(l.path==='boats'?'bc':'rp',2);return}
 if(l.stage==='work'&&++l.work===3){
  l.stage='reply';
  legacyLog14(s,'A picture in two halves',l.path==='boats'?'The first ferry has docked. Families on the other world have signed a petition for passage.':'The plates from both observatories reveal a faint companion to the sun. The astronomers ask whose name belongs on the discovery.');
 }else if(l.stage==='season'){
  if(l.branch==='market')credit('bc',5);
  if(l.branch==='partners')credit('rp',7);
  if(++l.season===8){
   l.stage='vigil';
   legacyLog14(s,'The first anniversary','A class from each world reads out the same poem at dawn. Their teachers ask how to keep the crossing open.');
  }
 }
}
function legacyOrder14(s,key){
 const l=s.legacy,no=why=>({ok:false,why,cost:0});
 if(!l||l.ending||s.over||s.battle||s.council?.pending)return no('Orders are suspended.');
 if(key==='decline'&&l.stage==='offer'||key==='withdraw'&&l.path&&legacyPause14(s))return {ok:true,why:'',cost:0};
 const allowed=l.stage==='offer'?['boats','lenses']:l.stage==='reply'?(l.path==='boats'?['settlers','market']:['partners','patent']):l.stage==='vigil'?['holiday','endow']:[];
 if(!allowed.includes(key))return no('No such decision is pending.');
 const cost=({boats:35,lenses:20,endow:25})[key]||0;
 let why=legacyPause14(s);
 if(!why&&s.bc<cost)why='The treasury needs '+(cost-s.bc)+' more BC.';
 if(!why&&key==='settlers'){
  const c=colonyAt(s,l.ours),r=s.rivals[l.court];
  if(r.pops[l.theirs]<2000)why='Our neighbours need at least two million residents before anyone can leave.';
  else if(!c||c.pop+1000*(ecDue(s,c)+1)>1000*ecReservedRoom(s,c))why='Make room for one million residents after incoming transports.';
 }
 return {ok:!why,why,cost}
}
// Preview the decision against current food routes and both delegations.
// Use the order itself on a copy so the proposed new job and the actual
// settlement always agree. Never dispatch a turn or draw a random number.
function legacyForecast14(s){
 if(!legacyOrder14(s,'settlers').ok)return null;
 const proposed=JSON.parse(JSON.stringify(s));
 if(!legacyAct14(proposed,'settlers'))return null;
 const l=s.legacy,census=g=>{
  const seats=polSeats(g),budget=economy(g),row=budget.rows[l.ours];
  return {industry:row.pp,morale:row.morale,short:budget.short,freight:budget.free,
   votes:seats.find(v=>v.id==='me').votes,other:seats.find(v=>v.id===l.court).votes}
 };
 return {before:census(s),after:census(proposed)}
}
function legacyAct14(s,key){
 const o=legacyOrder14(s,key);if(!o.ok)return false;
 const l=s.legacy,r=s.rivals[l.court],a=s.worlds[l.ours],b=s.worlds[l.theirs];
 const finish=()=>{l.ending=key;l.finished=s.turn};
 if(key==='settlers'){
  if(!receivePeople14(s,l.ours,r.race,1,false))return false;
  r.pops[l.theirs]-=1000
 }
 s.bc-=o.cost;
 if(key==='decline'||key==='withdraw'){
  finish();legacyLog14(s,'The last photograph','The teachers have put both pictures in a single frame. No more crossings are planned.')
 }else if(l.stage==='offer'){
  l.stage='work';l.path=key;l.started=s.turn;
  legacyLog14(s,'Two mornings',key==='boats'?'Work begins on the landing at '+a.name+'. The first ferry is due in three peaceful turns.':'The glassworkers have accepted the commission. The first exposure is due in three peaceful turns.')
 }else if(l.stage==='reply'){
  l.branch=key;l.voted=s.turn;
  if(key==='patent'){
   s.rp=Math.min(1e14,s.rp+36);r.base=polBound(r.base-6);finish();
   legacyLog14(s,'A single signature','Our observatory files the discovery alone. We gain 36 RP. Relations with the '+r.name+' fall by up to 6.')
  }else{
   l.stage='season';
   if(key==='settlers')legacyLog14(s,'A million crossings','One million '+r.race+' residents move from '+b.name+' to '+a.name+'. The first class meets at dawn.');
   else legacyLog14(s,key==='market'?'The dawn market':'A shared discovery','For eight peaceful turns the two empires each receive '+(key==='market'?'5 BC in customs revenue.':'7 RP from the observatories.'))
  }
 }else{
  finish();
  if(key==='holiday'){
   r.base=polBound(r.base+12);
   legacyLog14(s,'A day in common','Both calendars now mark the same holiday. Relations with the '+r.name+' improve by up to 12.')
  }else legacyLog14(s,'The second sunrise','The schools now run the '+(l.path==='boats'?'ferry. Each empire receives 2 BC':'observatories. Each empire receives 2 RP')+' each peaceful turn while the crossing stays open.')
 }
 return true
}
function validLegacy14(s){
 if(!Object.hasOwn(s,'legacy'))return true;
 const l=s.legacy,keys='ours theirs court opened last stage path started work branch voted season ending finished'.split(' ');
 if(!l||typeof l!=='object'||Array.isArray(l)||Object.keys(l).length!==keys.length||!keys.every(k=>Object.hasOwn(l,k)))return false;
 const int=Number.isSafeInteger,a=int(l.ours)&&s.worlds[l.ours],b=int(l.theirs)&&s.worlds[l.theirs],r=int(l.court)&&s.rivals[l.court];
 if(!a||!b||a.id===b.id||a.sys!==b.sys||!s.stars[a.sys]?.known||!r?.firstContact||!s.frontier?.decided||polClosed13(s))return false;
 const time=(t,min)=>int(t)&&t>=min&&t<=s.turn;
 if(!time(l.opened,Math.max(r.firstContact,s.frontier.decided))||!time(l.last,l.opened)||
    !int(l.work)||l.work<0||l.work>3||!int(l.season)||l.season<0||l.season>8)return false;
 const closed=l.ending!==null;
 if(closed?!time(l.finished,l.opened)||l.finished>l.last:l.finished!==null)return false;
 const end=l.finished??l.last;
 if(l.path===null)return l.stage==='offer'&&!l.work&&!l.season&&l.started===null&&l.branch===null&&l.voted===null&&(!closed||l.ending==='decline');
 if(!['boats','lenses'].includes(l.path)||!time(l.started,l.opened)||l.started+l.work>end)return false;
 if(l.branch===null)return l.stage===(l.work<3?'work':'reply')&&!l.season&&l.voted===null&&(!closed||l.ending==='withdraw');
 if(!(l.path==='boats'?['settlers','market']:['partners','patent']).includes(l.branch)||l.work!==3||!time(l.voted,l.started+3)||l.voted+l.season>end)return false;
 if(l.branch==='patent')return l.ending==='patent'&&l.stage==='reply'&&!l.season&&l.finished===l.voted;
 return l.season<8?l.stage==='season'&&(!closed||l.ending==='withdraw'):l.stage==='vigil'&&(!closed||['withdraw','endow','holiday'].includes(l.ending))
}
