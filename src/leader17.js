// Leader pool and command council. The manual gives the skill families, return
// to pool and travel principle. Timers, prices, paths and ranks are local rules.
const talents17={
 medicine:['Medicine','+20% natural growth in the assigned system.',{growthPct:20}],
 instructor:['Instructor','All serving leaders and commissioned crews gain one extra experience point each turn. Multiple instructors share one programme.',{teaching:1}],
 engineer:['Engineer','Repairs structural wear on this vessel after a surviving encounter.',{}],
 navigator:['Navigator','Ignores the exclusion zone around black holes on a solo flight.',{}],
 logistics:['Operations','Adds two command points while serving aboard a ship.',{cp:2}],
 trader:['Trader','Adds 3 BC to each mature trade treaty.',{trade:3}],
 patron:['Patron','Contributes 5 BC per turn to the treasury while in office.',{bc:5}],
 famous:['Famous','Future candidates come forward earlier and charge less while this leader serves.',{fame:2}],
 diplomat:['Diplomat','Adds 8 to standing with foreign governments.',{standing:8}],
 science:['Science leader','+20% research from scientists in the assigned system.',{rpPct:20}],
 labour:['Labour leader','+20% production from workers in the assigned system.',{ppPct:20}],
 agriculture:['Farming leader','+20% output from farmers in the assigned system.',{foodPct:20}],
 administration:['Finance','+20% income from population in the assigned system.',{bcPct:20}],
 researcher:['Researcher','Provides 4 research points per turn while on duty.',{rp:4}],
 intelligence:['Spy master','Adds 8 to the effectiveness of foreign intelligence missions.',{intel:8}],
 telepath:['Telepath','Adds 8 to the strength of home counterintelligence.',{security:8}],
 knowledge:['Tech knowledge','Shares one previously unknown application on first hire, if any remain.',{}]
};

const staffProfiles17={
 c:[
  [null,['instructor','medicine'],['famous','science']],
  [null,['administration','agriculture'],['instructor','patron']],
  ['knowledge',['researcher','intelligence'],['diplomat','instructor']],
  ['famous',['administration','patron'],['diplomat','intelligence']],
  [null,['instructor','medicine'],['administration','science']],
  ['telepath',['famous','intelligence'],['researcher','trader']],
  [null,['science','instructor'],['agriculture','famous']],
  ['patron',['trader','famous'],['diplomat','instructor']]
 ],
 o:[
  ['engineer',['logistics','researcher'],['famous','instructor']],
  ['navigator',['diplomat','trader'],['researcher','logistics']],
  ['logistics',['instructor','engineer'],['telepath','patron']],
  ['intelligence',['telepath','researcher'],['diplomat','engineer']]
 ]
};
const officerNotes17=[
 'We came back from the Veil with daylight visible through the hull. By dawn the crew had her ready for the return flight.',
 'I learnt navigation on a courier that carried eggs across the darkest part of the galaxy. We never lost a nest.',
 'The stranded crews did not need speeches. They needed someone who knew which yards still had open berths.',
 'A hundred traders can see the same empty harbour. A good listener can tell you why the ships left.'
];
function initLeader17(s){
 for(const [k,rows] of [['c',s.leaders],['o',s.officers]])for(const row of rows){
  if(k==='o'){row.available=polCaptains[row.id][4];row.until=row.available+29}
  if(row.available>1){
   const change=polClosed13(s)?4:polCharm13(s)===50?-2:0;
   row.available+=change;row.until+=change
  }
  row.skills17=[];row.training17=0;row.declined17=null;row.releases17=0
 }
}
function staff17(s,k,id){return Number.isInteger(id)?(k==='o'?s.officers:k==='c'?s.leaders:null)?.[id]:null}
function staffName17(k,row){return (k==='o'?polCaptains:polLeaders)[row.id][0]}
function staffServing17(s,k,row){return !!(row?.hired&&row.arrival<=s.turn&&(k==='o'?row.ship!==null&&s.ships.some(f=>f.id===row.ship):row.sys!==null))}
function staffXP17(row){return row.xp+row.training17}
function staffLevel17(s,row){return Math.min(4,Math.floor(staffXP17(row)/50)+Number(!s.custom&&s.race==='Cairren'))}
function staffChoices17(k,row){
 const n=row.skills17.length;if(n>=2||staffXP17(row)<[10,35][n])return [];
 return staffProfiles17[k][row.id][1+n]
}
function staffTalents17(k,row){return [staffProfiles17[k][row.id][0],...row.skills17].filter(Boolean)}
function leaderGeneral17(s,type){
 if(!s?.epoch17)return 0;
 let n=0;
 for(const k of ['c','o'])for(const r of k==='c'?s.leaders:s.officers){
  if(!staffServing17(s,k,r))continue;
  for(const key of staffTalents17(k,r))n+=talents17[key][2][type]||0;
  if(type==='cp'&&k==='o')n+=Number(staffLevel17(s,r)>=2)-Number(r.xp>=100)
 }
 return type==='teaching'?Math.min(n,1):n
}
function leaderEngineer17(s,shipId){
 if(!s.epoch17)return false;
 const o=s.officers.find(r=>r.ship===shipId);
 return staffServing17(s,'o',o)&&staffTalents17('o',o).includes('engineer')
}
function leaderProduction17(s,sys,effects){
 const l=s.leaders.find(r=>r.sys===sys&&staffServing17(s,'c',r));
 if(!l)return;
 for(const key of l.skills17)for(const [type,amount] of Object.entries(talents17[key][2]))if(Object.hasOwn(effects,type))effects[type]+=amount
}
function renown17(s){
 const service=[...s.leaders,...s.officers].filter(r=>r.hired&&staffXP17(r)>=10).length;
 const size=Math.min(3,new Set(s.colonies.map(c=>s.worlds[c.id].sys)).size-1);
 return Math.min(8,Math.max(0,size)+Math.min(3,service)+leaderGeneral17(s,'fame'))
}
function offerPrice17(s,k,r){
 if(k==='c'&&pendingHero15(s)?.leader===r.id)return 0;
 const d=(k==='o'?polCaptains:polLeaders)[r.id];
 return Math.max(1,Math.round(polFee13(s,d[k==='o'?2:3])*(100-3*renown17(s)+15*r.releases17)/100))
}
function staffOrigin17(s){
 const home=s.realm16?.capital??s.colonies[0]?.id;
 return s.worlds[home]?.sys??0
}
function posting17(s,k,id,place){
 const r=staff17(s,k,id);
 if(!r?.hired||r.arrival>s.turn||!Number.isInteger(place))return null;
 let sys,post;
 if(k==='c'){
  if(!s.colonies.some(c=>s.worlds[c.id].sys===place)||s.leaders.some(l=>l.sys===place))return null;
  sys=place;post=s.stars[sys].name
 }else{
  const f=s.ships.find(f=>f.id===place);
  if(!f||s.horizon18&&s.relic18?.avenger?.id===f.id||f.type!=='scout'||f.underway||f.to!==null||s.officers.some(o=>o.ship===place))return null;
  sys=f.sys;post=f.name
 }
 const origin=staffOrigin17(s),distance=dist(s,origin,sys),eta=origin===sys?0:Math.min(5,Math.max(1,Math.ceil(distance/Math.max(1,fleetSpeed(s)))));
 return {sys,post,origin,distance,eta}
}
function staffKnowledge17(s,r){
 if(r.id!==2||r.releases17||r.hired)return null;
 const pool=Object.keys(TECHS).filter(k=>!s.tech.includes(k)&&!sciField(k)?.hyper&&TECHS[k].slot!=='archive'&&k!==s.study);
 return pool.sort((a,b)=>TECHS[a].cost-TECHS[b].cost)[0]||null
}
function commission17(s,k,id,key){
 const r=staff17(s,k,id);
 if(!s.epoch17||s.battle||s.over||s.council?.pending||!r?.hired||!staffChoices17(k,r).includes(key))return false;
 r.skills17.push(key);logEvent(s,staffName17(k,r)+' · '+talents17[key][0],talents17[key][1]+' This choice remains with the leader.',null,'leader');return true
}
function appointment17(s,k,id,action,place=null){
 const r=staff17(s,k,id);if(!s.epoch17||s.battle||s.over||s.council?.pending||!r)return false;
 const office=k==='c'?'sys':'ship',name=staffName17(k,r),pool=k==='c'?s.leaders:s.officers;
 if(!r.hired){
  if(!polLeaderReady(s,r))return false;
  if(action==='reject'){
   if(r.declined17!==null||k==='c'&&pendingHero15(s)?.leader===id)return false;
   r.declined17=s.turn;r.until=Math.min(r.until,s.turn+3);
   logEvent(s,name+' is leaving','The offer can still be accepted through turn '+r.until+'.',null,'leader');return true
  }
  const price=offerPrice17(s,k,r);
  if(action!=='hire'||s.bc<price||pool.filter(x=>x.hired).length+(s.horizon18&&k==='o'?relicSeat18(s):0)>=4)return false;
  const gift=k==='c'?staffKnowledge17(s,r):null;
  s.bc-=price;r.hired=true;r.declined17=null;
  if(k==='c')closeHero15(s,id);
  if(gift){grantTech(s,gift);advanceTechnology16(s)}
  logEvent(s,name+' joins your service','Hiring fee '+price+' BC. Assign a post in Leaders.'+(gift?' The archive now includes '+sciName(s,gift)+'.':''),null,'leader');return true
 }
 if(action==='pool'||action==='dismiss'){
  if(action==='pool'&&r[office]===null)return false;
  r[office]=null;r.arrival=0;
  if(action==='dismiss'){
   r.hired=false;r.releases17=Math.min(6,r.releases17+1);r.available=s.turn+28;r.until=r.available+29
  }
  logEvent(s,name+(r.hired?' returns to the pool':' leaves your service'),r.hired?'The appointment is vacant. Salary continues, while post benefits and training cease.':'Salary payments have ended. A returning applicant will charge a premium.',null,'leader');return true
 }
 if(action!=='assign')return false;
 const q=posting17(s,k,id,place);if(!q)return false;
 r[office]=place;r.arrival=s.turn+q.eta;
 logEvent(s,name+' · '+q.post,q.eta?'The assignment begins in '+q.eta+' turns.':'The assignment begins immediately.',q.sys,'leader');return true
}
function advanceLeader17(s){
 const teaching=leaderGeneral17(s,'teaching'),fame=leaderGeneral17(s,'fame');
 for(const k of ['c','o'])for(const r of k==='c'?s.leaders:s.officers){
  const name=staffName17(k,r);
  if(!r.hired){
   if(r.declined17!==null&&r.declined17<r.available)r.declined17=null;
   if(s.turn>r.until){
    r.available=s.turn+Math.max(12,36+r.id*2-renown17(s)*2);r.until=r.available+29;r.declined17=null
   }
   if(fame&&r.available>s.turn&&s.turn%4===0){r.available--;r.until--}
   if(r.available===s.turn)logEvent(s,name+' seeks a post',(k==='o'?'Ship officer':'Colony leader')+' available for 30 turns. Hiring fee '+offerPrice17(s,k,r)+' BC.',null,'leader');
   continue
  }
  if(k==='o'&&r.ship!==null&&!polBerth(s,r.ship)){polReleaseOfficer(s,r.ship);continue}
  if(!staffServing17(s,k,r))continue;
  if(r.arrival===s.turn){logEvent(s,name+' arrives','The appointment has taken effect.',k==='c'?r.sys:null,'leader');continue}
  const before=staffXP17(r),level=staffLevel17(s,r);
  r.xp++;r.training17+=teaching;
  if(staffLevel17(s,r)>level)logEvent(s,name+' promoted','Service experience reached '+staffXP17(r)+' points.',null,'leader');
  if([10,35].some(n=>before<n&&staffXP17(r)>=n))logEvent(s,name+' · new specialisation','Select one of two permanent abilities in Leaders.',null,'leader')
 }
}
function validLeader17(s){
 try{
  if(!s.epoch17)return [...s.leaders,...s.officers].every(r=>r.skills17===undefined&&r.training17===undefined&&r.declined17===undefined&&r.releases17===undefined);
  const whole=(x,max)=>Number.isSafeInteger(x)&&x>=0&&x<=max;
  for(const k of ['c','o'])for(const r of k==='c'?s.leaders:s.officers){
   if(!whole(r.training17,r.xp)||!whole(r.releases17,6)||!whole(r.available,s.turn+128)||r.available<1||!whole(r.until,r.available+29)||r.until<r.available)return false;
   if(!Array.isArray(r.skills17)||r.skills17.length>2||r.skills17.some((key,i)=>staffXP17(r)<[10,35][i]||!staffProfiles17[k][r.id][1+i].includes(key)))return false;
   if(r.declined17!==null&&(!whole(r.declined17,s.turn)||r.hired||r.declined17<r.available||r.until!==Math.min(r.available+29,r.declined17+3)))return false;
   if(r.hired&&r.available>s.turn)return false
  }
  return true
 }catch{return false}
}
function staffOpening17(){
 const s=newGame(1996,'Driftborn','Average','Medium','Average',4,'Average',true,null,false,{events:false,antarans:false,realm:true,epoch:true});
 if(!hireLeader(s,0)||!assignLeader(s,0,0)||!chooseStudy(s,'lab'))throw Error('Cannot establish the Neris appointment');
 while(s.turn<11)if(!nextTurn(s))throw Error('Interrupted leadership opening');
 return s
}
function postingForecast17(s,k,id,place){
 const v=posting17(s,k,id,place);if(!v)return null;
 const field=k==='c'?'leaders':'officers',post=k==='c'?'sys':'ship';
 // Compare equivalent present-day empires with only this appointment changed.
 // Do not run any turns or consume any random events during a preview.
 const after={...s,[field]:s[field].map(r=>r.id===id?{...r,[post]:place,arrival:s.turn}:r)};
 const a=economy(s),b=economy(after);
 return {...v,food:b.food-a.food,pp:b.pp-a.pp,rp:b.rp-a.rp,bc:b.income-a.income,growth:b.growth-a.growth,command:polOfficerCP(after)-polOfficerCP(s)}
}
// A normal replay of the roster dilemma in the Thotimx index, update 26.
// This Driftborn chart is an original scenario, not a copy of the Aeclan save.
function staffVacancy17(){
 const s=newGame(1996,'Driftborn','Advanced','Medium','Average',4,'Average',true,null,false,{realm:true,epoch:true,events:false,antarans:false});
 const must=ok=>{if(!ok)throw Error('Roster opening interrupted on turn '+s.turn)};
 while(moveJob(s,0,2,1)){}
 must(setQueue(s,0,['ship']));must(sendShip(s,3,3));
 while(s.turn<42){
  if(s.council.pending){if(!s.council.pending.decided)must(castVote(s,null));if(s.council.pending)must(resolveCouncil(s,false))}
  if(s.frontier?.stage==='offer')must(frontierAct13(s,'decline'));
  if(s.turn===17)must(commission17(s,'c',0,'instructor'));
  if(s.turn===28)must(commission17(s,'c',0,'famous'));
  if(s.turn>=25&&s.colonies[0].queue[0]==='ship')rush(s,0);
  for(const f of [...s.ships])if(f.type==='ship'&&f.to===null){
   if(f.sys===0)must(sendShip(s,f.id,4));
   else if(f.sys===3||f.sys===4){
    const site=s.stars[f.sys].worlds.find(i=>!fleetLandingCheck(s,f,i));
    if(site!==undefined)must(settle(s,f.id,site))
   }
  }
  for(const l of s.leaders.slice(0,4)){
   if(!l.hired&&polLeaderReady(s,l)&&s.bc>=offerPrice17(s,'c',l))must(hireLeader(s,l.id));
   if(l.hired&&l.sys===null&&posting17(s,'c',l.id,[1,0,3,4][l.id]))must(assignLeader(s,l.id,[1,0,3,4][l.id]))
  }
  must(nextTurn(s))
 }
 must(s.leaders.slice(0,4).every(l=>staffServing17(s,'c',l))&&polLeaderReady(s,s.leaders[4]));
 return s
}
function staffReleaseForecast17(s,k,id){
 const r=staff17(s,k,id);if(!s.epoch17||!r?.hired)return null;
 const list=k==='c'?'leaders':'officers',key=k==='c'?'sys':'ship';
 const after={...s,[list]:s[list].map(l=>l===r?{...l,hired:false,[key]:null,arrival:0}:l)};
 const a=economy(s),b=economy(after);
 return {bc:b.income-a.income,pp:b.pp-a.pp,rp:b.rp-a.rp,growth:b.growth-a.growth,food:b.food-a.food,
  command:polOfficerCP(after)-polOfficerCP(s),fame:renown17(after)-renown17(s),teaching:leaderGeneral17(after,'teaching')-leaderGeneral17(s,'teaching')}
}
