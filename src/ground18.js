// The surface phase is an automatic contest of fictional counters, as in the
// English manual pp. 137–140. Barracks and gravity rules follow pp. 24 and
// 69–75. Distinct model choices are documented in design/ground18.md.
function initGround18(s){
 s.ground18={posts:{},councils:{},mandates:{}};
 syncGround18(s)
}
function groundFaculty18(s,id){
 const w=s.worlds[id],o=w.owner,c=o==='me'?colonyAt(s,id):s.industry17.sites[id];
 if(!c)return null;
 const pop=o==='me'?c.pop:s.rivals[o].pops[id];
 return {owner:o,built:c.built,base:Math.min(Math.floor(pop/1000),ecCapacity(w))}
}
function groundFresh18(s,id,empty=false){
 const m=groundFaculty18(s,id);if(!m)return null;
 const marine=m.built.includes('marine'),armor=m.built.includes('barracks');
 return {owner:m.owner,marines:marine&&!empty?4:0,armor:armor&&!empty?2:0,extra:0,heavy:0,marineDue:marine?s.turn+5:0,armorDue:armor?s.turn+10:0}
}
function groundPost18(s,id){
 const a=s.ground18.posts[id];return a&&a.owner===s.worlds[id]?.owner?a:groundFresh18(s,id)
}
function syncGround18(s){
 const e=s.ground18;
 for(const k of Object.keys(e.posts))if(e.posts[k].owner!==s.worlds[k].owner)delete e.posts[k];
 for(const k of Object.keys(e.councils))if(s.worlds[k].owner!=='me'&&!e.councils[k].choice)e.councils[k].choice='lost';
 for(const k of Object.keys(e.mandates))if(s.worlds[k].owner!=='me')delete e.mandates[k];
 for(const c of s.colonies)if(s.worlds[c.id].owner==='me'&&!e.posts[c.id])e.posts[c.id]=groundFresh18(s,c.id);
 for(const k in s.industry17.sites)if(!e.posts[k]&&Number.isInteger(s.worlds[k].owner))e.posts[k]=groundFresh18(s,+k)
}
function trainingBesieged22(s,id){
 const world=s.frontier22&&s.worlds[id];
 if(!world||world.owner===null)return false;
 if(world.owner==='me')return isBlockaded14(s,world.sys);
 const rival=s.rivals[world.owner];
 return blockadedRival14(s,rival,world.sys)&&armedOrbit20(s,world.sys)>=8;
}
function advanceGround18(s){
 syncGround18(s);
 for(const key in s.ground18.posts){
  const id=+key,p=s.ground18.posts[id],m=groundFaculty18(s,id);
  const besieged=trainingBesieged22(s,id);
  for(const [work,kind,due,initial,period,divisor] of [['marine','marines','marineDue',4,5,2],['barracks','armor','armorDue',2,10,4]]){
   if(!m.built.includes(work)){p[due]=0;continue}
   if(besieged){if(p[due])p[due]=Math.min(p[due]+1,s.turn+period);continue}
   if(!p[due]){p[kind]=Math.max(p[kind],initial);p[due]=s.turn+period}
   else if(p[due]<=s.turn){
    if(p[kind]<Math.floor(m.base/divisor))p[kind]++;
    p[due]=s.turn+period
   }
  }
 }
 for(const [k,m] of Object.entries(s.ground18.mandates)){
  const threat=s.realm16.threats.find(x=>x.wid===+k&&x.rid===m.rid);
  if(!threat)delete s.ground18.mandates[k];else m.due=threat.due
 }
 for(const [k,u] of Object.entries(s.ground18.councils)){
  if(!u.choice&&u.until<s.turn){u.choice='expired';logEvent(s,s.worlds[k].name+' · Temporary council adjourns','The recovery team has moved on. Any remaining reconstruction now falls to the ordinary production queue.',s.worlds[k].sys,'border')}
 }
}
// No military presence means one resident militia, not a replenished trained unit.
function groundCount18(p){return Math.max(1,p.marines+p.armor+p.extra+p.heavy)}
function groundDefense18(s,wid){
 const p=groundPost18(s,wid);return groundCount18(p)
}
function groundProfile18(e,defence=false){
 const has=k=>e.tech.includes(k),custom=e.custom?traits13(e):null;
 const gravity=custom?.gravity||(['Aeclan','Marnic'].includes(e.race)?'Low':e.race==='Talve'?'Heavy':'Normal');
 const low=gravity==='Low',high=gravity==='Heavy',burrow=defence&&(custom?custom.subterranean:e.race==='Orvete');
 const factors=[];
 function add(label,rating=0,heart=0){if(rating||heart)factors.push({label,rating,heart})}
 if(!custom&&e.race==='Talve')add('Talve',10);
 if(low)add('Low gravity',-10);
 if(high)add('High gravity',0,1);
 if(burrow)add('Underground homes',10);
 const k=['armor5','armor4','armor3','armor2','armor1'].find(has);
 if(k)add(TECHS[k].name,Number(k.slice(-1))*5);
 if(has('heavy'))add('Powered suits',10,1);
 if(defence&&has('security'))add('Security stations',5);
 const rating=factors.reduce((n,q)=>n+q.rating,0),life=1+Number(high)+Number(has('heavy')),battleoid=has('robotic')&&has('barracks');
 return {rating,life,battleoid,factors}
}
function groundSide18(e,m,a,defence=false,fort=0,revolt=false){
 const profile=groundProfile18(e,defence),rows=[];
 const add=(name,count,hearts,rating)=>{if(count)rows.push({name,count,hearts,rating})};
 if(revolt)add('Residents',m,1,0);
 else{
  add('Orbital support',fort,1,0);
  add(profile.battleoid?'Battleoids':'Armor',a,profile.battleoid?3:2,profile.rating+(profile.battleoid?20:10));
  add('Marines',m,profile.life,profile.rating);
  if(!a&&!m)add('Militia',1,1,profile.rating-10)
 }
 return {factors:revolt?[]:profile.factors,rows}
}
function groundDefenders18(s,id,fort=0){
 const p=groundPost18(s,id);
 return groundSide18(p.owner==='me'?s:s.rivals[p.owner],p.marines+p.extra,p.armor+p.heavy,true,fort)
}
function groundForces18(s,boats){
 const armor=boats.reduce((n,f)=>n+(f.armor18||0),0);
 return groundSide18(s,boats.reduce((n,f)=>n+f.units,0)-armor,armor)
}
function groundCountSide18(side){return side.rows.reduce((n,q)=>n+q.count,0)}
function groundContest18(seed,turn,wid,left,right){
 // Rows describe groups, and each step consumes one heart from the active group.
 // Nothing consumes the galaxy RNG. Reloads recompute exactly the same outcome.
 const order=[left,right].map(side=>side.rows.map(q=>({...q,hp:q.hearts})));
 const live=[groundCountSide18(left),groundCountSide18(right)],steps=[live.slice()],loss=[];
 while(live[0]&&live[1]){
  const u=order[0][0],v=order[1][0],chance=Math.max(10,Math.min(90,50+u.rating-v.rating));
  const side=surveyHash15(seed,wid*1193+turn*353+steps.length*53)%100<chance?1:0;
  const hit=order[side][0];
  if(!--hit.hp){live[side]--;if(--hit.count)hit.hp=hit.hearts;else order[side].shift()}
  loss.push(side);steps.push(live.slice())
 }
 const remaining=order.map(rows=>rows.map(q=>[q.name,q.count]));
 return {steps,won:!!live[0],left:live[0]||live[1],details18:{sides:[left,right],loss,remaining}}
}
function survivors18(ground,side,names){return ground.details18.remaining[side].reduce((n,x)=>n+(names.includes(x[0])?x[1]:0),0)}
function groundHold18(s,id,ground){
 const p=s.ground18.posts[id]??=groundFresh18(s,id);
 const m=survivors18(ground,1,['Marines']),a=survivors18(ground,1,['Armor','Battleoids']);
 p.marines=Math.min(m,p.marines);p.extra=m-p.marines;
 p.armor=Math.min(a,p.armor);p.heavy=a-p.armor
}
function groundDamage18(s,id){
 const p=s.ground18.posts[id]??=groundFresh18(s,id);
 for(const key of ['extra','marines','heavy','armor'])if(p[key]){p[key]--;break}
}
function groundDetach18(s,wid,boats,ground){
 let m=survivors18(ground,0,['Marines']),a=survivors18(ground,0,['Armor','Battleoids']);
 const p=s.ground18.posts[wid]=groundFresh18(s,wid,true);
 if(m){m--;p.extra=1}else if(a){a--;p.heavy=1}
 for(const f of boats){
  const takeA=Math.min(a,f.armor18||0),takeM=Math.min(m,f.units-(f.armor18||0));
  if(!takeA&&!takeM)continue;
  a-=takeA;m-=takeM;f.units=takeA+takeM;if(takeA)f.armor18=takeA;else delete f.armor18;
  s.realm16.boats.push(f)
 }
}
function groundCouncil18(s,wid,r,method){
 const e=s.ground18;if(e.councils[wid])return;
 const c=colonyAt(s,wid);
 // Keep one civilian facility damaged until a local choice is made.
 const works=method==='transfer'?null:['factory','lab','mine','university','autolab','port','recycler','robotic'].find(k=>c.built.includes(k))||null;
 if(works)c.built=c.built.filter(k=>k!==works);
 const keys=polMissing(s,r).filter(k=>!sciField(k)?.basic).sort((a,b)=>surveyHash15(s.seed,11*wid+Object.keys(TECHS).indexOf(a))-surveyHash15(s.seed,11*wid+Object.keys(TECHS).indexOf(b))).slice(0,3);
 e.councils[wid]={rid:r.id,since:s.turn,until:s.turn+6,works,keys,method,choice:null};
 logEvent(s,s.worlds[wid].name+' · A city in transition','The temporary council can oversee one local project through turn '+(s.turn+6)+'. '+(works?PROJECTS[works].name+' needs repairs. ':'')+(keys.length?'The former government left research records. ':'' )+'Open the colony garrison to decide.',s.worlds[wid].sys,'border')
}
function groundOptions18(s,id){
 const d=s.ground18?.councils[id],c=colonyAt(s,id);
 if(!Number.isInteger(id)||!d||d.choice||!c||d.until<s.turn)return null;
 return {keys:d.keys.filter(k=>!s.tech.includes(k)),works:d.works&&!c.built.includes(d.works)&&!c.queue.includes(d.works)?d.works:null,relief:pending16(s,c)>0,remaining:d.until-s.turn}
}
function groundDecision18(s,id,choice,key=null){
 const q=groundOptions18(s,id);if(!q||!squadFree15(s)||choice!=='records'&&key!==null)return false;
 const c=colonyAt(s,id),d=s.ground18.councils[id],p=s.realm16.provinces.find(x=>x.wid===id);
 if(!p)return false;
 let result;
 if(choice==='records'){
  if(!q.keys.includes(key)||!grantTech(s,key))return false;
  result='Researchers recovered '+sciName(s,key)+'.'
 }else if(choice==='repair'){
  if(!q.works||!s.tech.includes(q.works))return false;
  c.built.push(q.works);result=PROJECTS[q.works].name+' restored to service.'
 }else if(choice==='relief'){
  if(!q.relief)return false;
  const cohort=c.residents14.find(v=>v.pending),job=cohort.jobs.findIndex(Boolean);
  adjustGroup14(c,cohort.race,true,job,-1);adjustGroup14(c,cohort.race,false,job,1);
  if(!pending16(s,c))delete c.clock14;
  p.unrest=Math.max(0,p.unrest-25);result='Local interpreters helped one million people enter full employment. Unrest fell by up to 25.'
 }else if(choice==='trade'){
  s.bc+=20;result='The civil registry reopened trade accounts worth 20 BC.'
 }else return false;
 d.choice=choice;logEvent(s,s.worlds[id].name+' · Temporary council',result,s.worlds[id].sys,'border');return true
}
// A prepared colony may invest once in temporary civil protection during a blockade.
// Each mandate is attached to one world, one opponent and one assault deadline.
function groundMandate18(s,wid,choice){
 if(!s.horizon18||!squadFree15(s)||!['shelter','watch'].includes(choice)||s.bc<20)return false;
 const t=s.realm16.threats.find(t=>t.wid===wid);if(!t||s.ground18.mandates[wid])return false;
 s.bc-=20;s.ground18.mandates[wid]={choice,due:t.due,rid:t.rid};
 logEvent(s,s.worlds[wid].name+' · Emergency session',choice==='watch'?'A volunteer watch will join the garrison for the next contest.':'A civic shelter will preserve up to 35 BC from work in progress if the colony is lost.',s.worlds[wid].sys,'border');return true
}
function groundHome18(s,c,r,kind,n){
 const wid=c.id,m=s.ground18.mandates[wid],right=groundDefenders18(s,wid);
 if(kind==='defence'&&m?.choice==='watch'&&m.rid===r.id)right.rows.push({name:'Volunteers',count:2,hearts:1,rating:0});
 const armor=kind==='defence'&&r.tech.includes('barracks')?Math.floor(n/4):0;
 const left=groundSide18(r,n-armor,armor,false,0,kind==='revolt');
 return groundContest18(s.seed,s.turn,wid,left,right)
}
function groundAfterHome18(s,c,r,kind,ground){
 const id=c.id,m=s.ground18.mandates[id];
 if(kind==='defence'){
  if(m?.choice==='shelter'&&m.rid===r.id&&ground.won){
   const refund=Math.min(35,c.pp);s.bc+=refund;
   logEvent(s,s.worlds[id].name+' · The accounts survived','The archive has secured '+refund+' BC from work in progress before the change of government.',s.worlds[id].sys,'border')
  }
  delete s.ground18.mandates[id]
 }
 if(!ground.won)groundHold18(s,id,ground)
}
function groundBarrier18(s,wid){
 const w=s.worlds[wid];
 if(w.owner==='me')return colonyAt(s,wid)?.built.includes('barrier');
 const site=s.industry17.sites[wid],d=s.realm16.defences.find(x=>x.wid===wid&&x.rid===w.owner);
 return !!site?.built.includes('barrier')&&!d?.cleared
}
function canMind18(s,wid){
 const q=s.horizon18&&worldScreen16(s,wid);
 return !!q&&!q.reason&&!q.strong&&!q.barrier&&!s.custom&&s.race==='Valei'&&s.rivals[q.rid].race!=='Valei'&&
   orbit11(s,s.worlds[wid].sys).ships.some(f=>f.design?.hull>=2)
}
function mindControl18(s,wid){
 if(!canMind18(s,wid))return false;
 const q=worldScreen16(s,wid);
 return transferGround18(s,q,[],null,true)
}
function groundOpening18(){
 const s=newGame(8123,'Driftborn','Advanced','Small','Average',7,'Average',true,null,false,{realm:true,epoch:true,horizon:true,events:false,antarans:false});
 const ok=x=>{if(!x)throw Error('Caul Light II position failed at turn '+s.turn)};
 while(moveJob(s,0,2,1)){}
 ok(setQueue(s,0,['transport','transport']));ok(sendShip(s,4,7));ok(sendShip(s,5,7));
 while(s.turn<17){for(const f of s.realm16.boats)if(f.sys===0&&f.to===null)ok(sendLift16(s,f.id,7));ok(nextTurn(s))}
 ok(declareWar14(s,s.rivals[1]));
 if(inOrbit14(s.rivals[1],7)){
  ok(enter12(s,'rival',1,7));ok(auto12(s));ok(board12(s).done==='Victory');ok(close12(s))
 }
 ok(!worldScreen16(s,15).reason);ok(validGame(s));
 return s
}
function validGround18(s){
 const e=s.ground18,n=(x,max=1e6)=>Number.isSafeInteger(x)&&x>=0&&x<=max;
 const obj=x=>!!x&&typeof x==='object'&&!Array.isArray(x);
 const dict=x=>obj(x)&&Object.keys(x).length<=s.worlds.length&&Object.keys(x).every(k=>String(+k)===k&&n(+k,s.worlds.length-1));
 if(!obj(e)||Object.keys(e).length!==3||![e.posts,e.councils,e.mandates].every(dict))return false;
 if(s.worlds.some(w=>w.owner!==null&&!Object.hasOwn(e.posts,w.id)))return false;
 for(const k in e.posts){
  const p=e.posts[k],w=s.worlds[k];
  if(!obj(p)||Object.keys(p).length!==7||w.owner===null||p.owner!==w.owner||!n(p.marines,10)||!n(p.armor,5)||!n(p.extra,40000)||!n(p.heavy,10000)||!n(p.marineDue,s.turn+5)||!n(p.armorDue,s.turn+10))return false;
  if(p.marineDue&&p.marineDue<=s.turn||p.armorDue&&p.armorDue<=s.turn)return false
 }
 for(const k in e.mandates){
  const p=e.mandates[k];if(!obj(p)||Object.keys(p).length!==3||!['watch','shelter'].includes(p.choice)||!n(p.rid,s.rivals.length-1)||!n(p.due,s.turn+10)||s.worlds[k].owner!=='me'||p.due<=s.turn)return false
 }
 for(const k in e.councils){
  const d=e.councils[k];if(!obj(d)||Object.keys(d).length!==7||!n(d.rid,s.rivals.length-1)||!n(d.since,s.turn)||!d.since||d.until!==d.since+6||!['landing','transfer'].includes(d.method)||![null,'trade','records','repair','relief','lost','expired'].includes(d.choice))return false;
  if(!Array.isArray(d.keys)||d.keys.length>3||new Set(d.keys).size!==d.keys.length||d.keys.some(key=>typeof key!=='string'||!Object.hasOwn(TECHS,key)||!s.rivals[d.rid].tech.includes(key)))return false;
  if(d.works!==null&&(!['factory','lab','mine','university','autolab','port','recycler','robotic'].includes(d.works)||!s.tech.includes(d.works)))return false;
  if(d.choice===null&&(d.until<s.turn||s.worlds[k].owner!=='me')||d.choice==='expired'&&d.until>=s.turn||d.choice==='records'&&!d.keys.some(x=>s.tech.includes(x))||d.choice==='repair'&&!d.works)return false
 }
 if(s.realm16.boats.some(f=>f.armor18!==undefined&&(!n(f.armor18,1)||!f.armor18||f.armor18>f.units)))return false;
 const t=s.realm16.last;
 if(!t)return t===null;
 const a=t.details18;
 if(!obj(a)||!Array.isArray(a.sides)||a.sides.length!==2||!Array.isArray(a.loss)||a.loss.length>180000||t.steps.length!==a.loss.length+1)return false;
 for(const side of a.sides){
  if(!obj(side)||!Array.isArray(side.factors)||side.factors.length>8||!Array.isArray(side.rows)||!side.rows.length||side.rows.length>5)return false;
  if(side.factors.some(f=>!obj(f)||typeof f.label!=='string'||f.label.length>54||!n(f.rating+10,70)||!n(f.heart,1)))return false;
  if(side.rows.some(q=>!obj(q)||!['Marines','Armor','Battleoids','Orbital support','Volunteers','Militia','Residents'].includes(q.name)||!n(q.count,40000)||!q.count||!n(q.hearts,3)||!q.hearts||!n(q.rating+30,150)))return false
 }
 const q=groundContest18(s.seed,t.turn,t.wid,...a.sides);
 return t.won===q.won&&t.left===q.left&&JSON.stringify(t.steps)===JSON.stringify(q.steps)&&JSON.stringify(a.loss)===JSON.stringify(q.details18.loss)&&JSON.stringify(a.remaining)===JSON.stringify(q.details18.remaining)
}
