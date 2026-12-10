// Each position starts with newGame and uses only ordinary orders.
function oldCampaign10(which){
 if(which==='callisto19')return importCampaign13(JSON.parse(JSON.stringify(callisto19)));
 if(which==='guardian19'||which==='yards19')return expedition19(which==='guardian19'?2:0);
 if(['ballot18','gate18','accord18'].includes(which))return strategyOpening18(which);
 if(which==='prize18')return relicPrizeOpening18();
 if(which==='pledge18')return cultureBallot18();
 if(which==='armada18')return armadaOpening18();
 if(which==='culture18')return cultureOpening18();
 if(which==='codex18')return codexOpening18();
 if(which==='ground18')return groundOpening18();
 if(which==='relic18')return relicOpening18();
 if(['plate17','witness17','orion17'].includes(which))return archiveOpening17(which);
 if(which==='prize17')return careerOpening17();
 if(which==='vacancy17')return staffVacancy17();
 if(which==='staff17')return staffOpening17();
 if(which==='embassy17')return envoyOpening17();
 if(which==='cross17'||which==='reserve17')return campaign17(which);
 if(['orbit16','strategic16','landing16','occupation16','siege16','petition16','depot16','passage16'].includes(which))return chapterOpening16(which);
 if(['survivor','signal','blackout'].includes(which))return newsOpening15(which);
 if(['crossing','char','cutoff','praxis','warning'].includes(which))return frontierOpening14(which);
 const s=which==='wreck'?newGame(700):which==='moon'?newGame(702):which==='workshop'?newGame(24107,'Aeclan','Advanced','Large','Average',5,'Old'):which==='vela'?newGame(1996,'Driftborn','Average','Small','Hard',7):newGame();
 function ok(v){if(!v)throw Error('Campaign replay failed')}
 function until(fn){while(!fn()){ok(s.turn<85);ok(nextTurn(s))}}
 if(['ferry','moon','wreck'].includes(which)){
  ok(chooseStudy(s,'lab'));ok(sendShip(s,1,1));until(()=>s.stars[1].known);ok(s.frontier?.stage==='offer');
 }else if(which==='callisto'){
  ok(chooseStudy(s,'lab'));ok(sendShip(s,1,1));
  until(()=>s.stars[1].known);ok(sendShip(s,3,1));until(()=>s.ships.find(f=>f.id===3).sys===1);
 }else if(which==='vela'){
  ok(moveJob(s,0,1,2));ok(chooseStudy(s,'lab'));ok(sendShip(s,1,4));ok(sendShip(s,3,4));
  until(()=>s.ships.find(f=>f.id===3).sys===4);ok(settle(s,3,10));
  until(()=>s.rivals[3].met);ok(moveJob(s,0,2,1));ok(polCounter(s,s.rivals[3],'biosphere'));
 }else if(which!=='workshop')throw Error('Unknown campaign');
 ok(validGame(s));return s;
}

function frontierOpening14(which){
 const s=which==='praxis'?oldCampaign10('vela'):newGame(1996,'Driftborn','Average','Small','Average',7);
 const r=s.rivals[3],check=v=>{if(!v)throw Error('Opening failed at turn '+s.turn+' of '+which)};
 if(which==='praxis'){
  check(sendShip(s,1,3));
  while(s.turn<19){if(s.council.pending)check(castVote(s,null));check(nextTurn(s))}
  check(foreignAct(s,3,'gift'));check(!colonyQuote14(s,r,8,'lab').reason)
 }else{
  if(which==='cutoff')check(moveJob(s,0,2,0));
  check(chooseStudy(s,'lab'));
  if(which!=='cutoff'){check(sendShip(s,1,9));check(sendShip(s,2,9))}
  check(sendShip(s,3,9));
  while(s.turn<4)check(nextTurn(s));
  check(frontierAct13(s,'decline'));check(settle(s,3,s.stars[9].worlds[1]));
  if(which==='cutoff'){check(moveJob(s,24,0,1));check(economy(s).rows[24].imports===1)}
  check(nextTurn(s));
  check(s.legacy?.stage==='offer');
  if(which==='warning'){
   while(s.turn<17)check(nextTurn(s));
   check(r.patrol.notice?.sys===9)
  }else if(which!=='crossing')check(declareWar14(s,r));
  if(which==='char')check(rivalInfo14(s,3));
  if(which==='cutoff')check(isBlockaded14(s,9))
 }
 check(validGame(s));return s
}

// The migration only writes a new state. No browser slot from a previous edition is changed.
function importCampaign13(data){
 try{
  if(!data||typeof data!=='object')return null;
  if(data.version===18)return validGame(data)?data:null;
  if(Object.keys(data).some(k=>k.endsWith('18')))return null;
  if(data.version===17){const x=JSON.parse(JSON.stringify(data));x.version=18;return validGame(x)?x:null}
  if('epoch17' in data||Object.keys(data).some(k=>k.endsWith('17')))return null;
  if(data.version===16){const x=JSON.parse(JSON.stringify(data));x.version=18;return validGame(x)?x:null}
  if(['realm16','courts16','terrain16','explore16','program16'].some(k=>k in data)||data.colonies?.some(c=>c&&'governor16' in c))return null;
  if(data.version===15){const x=JSON.parse(JSON.stringify(data));x.version=18;return validGame(x)?x:null}
  if('cycle15' in data||'history15' in data||'formation15' in data||'special15' in data||'relocate15' in data||data.rivals?.some(r=>r&&('mission15' in r||'tribute15' in r||'tributeAfter15' in r)))return null;
  if(data.version===14){
   const incoming=JSON.parse(JSON.stringify(data));incoming.version=18;
   initInfo15(incoming);return validGame(incoming)?incoming:null
  }
  if(![12,13].includes(data.version)||!Array.isArray(data.rivals)||data.rivals.length>7||data.rivals.some(r=>!r||'patrol' in r||'war' in r)||'legacy' in data||'xeno13' in data)return null;
  const s=JSON.parse(JSON.stringify(data));
  if(s.version===12){
   if(!Array.isArray(s.ships)||s.ships.some(f=>!f||Object.hasOwn(f,'plan'))||Object.hasOwn(s,'frontier'))return null;
   Object.assign(s,{custom:null,chart12:true,buildPlans:[]});
  }
  s.version=18;if(uncreative13(s))s.xeno13=true;initBorder14(s);initInfo15(s);
  return validGame(s)?s:null;
 }catch{return null}
}

function newsOpening15(which){
 const rescue=which==='survivor',s=newGame(rescue?7:1996,'Driftborn','Average','Medium','Average',4,'Average',true,null,false,{events:rescue,antarans:true});
 const ok=x=>{if(!x)throw Error('Could not replay '+which+' on turn '+s.turn)};
 const until=t=>{while(s.turn<t)ok(nextTurn(s))};
 if(rescue){
  ok(sendShip(s,1,1));until(4);ok(pendingHero15(s))
 }else{
  ok(sendSquad15(s,[1,2,3],1));ok(chooseStudy(s,'lab'));until(3);ok(settle(s,3,5));
  ok(frontierAct13(s,'decline'));ok(sendSquad15(s,[1,2],0));ok(setQueue(s,0,['scout']));
  until(30);ok(moveJob(s,5,0,1));ok(moveJob(s,0,2,0));ok(s.cycle15.raid?.wid===5);
  if(which==='blackout'){until(35);ok(outage15(s,5)===4)}
 }
 ok(validGame(s));return s
}
function chapterOpening16(which){
 const make=(seed,era='Advanced',level='Average',n=7,size='Small',tactical=true)=>newGame(seed,'Driftborn',era,size,level,n,'Average',tactical,null,false,{realm:true,events:false,antarans:false});
 const s=which==='petition16'?make(12):which==='depot16'?make(1,'Average'):which==='passage16'?make(1,'Average','Average',4,'Medium'):which==='siege16'?make(1996,'Average','Hard'):make(8123,'Advanced','Average',7,'Small',which!=='strategic16');
 const ok=b=>{if(!b)throw Error(which+' · turn '+s.turn+' · invalid order')};
 function step(){if(s.council.pending){if(!s.council.pending.decided)ok(castVote(s,null));if(s.council.pending)ok(resolveCouncil(s,false))}ok(nextTurn(s))}
 function until(t){while(s.turn<t)step()}
 if(which==='petition16')until(13);
 else if(which==='depot16'){ok(sendShip(s,1,1));ok(sendShip(s,2,3));until(7)}
 else if(which==='siege16'){ok(sendSquad15(s,[1,2],1));until(5);ok(declareWar14(s,s.rivals[3]));until(9)}
 else if(which!=='passage16'){
  const contested=['orbit16','strategic16'].includes(which),dest=contested?13:7;
  while(moveJob(s,0,2,1)){}
  ok(setQueue(s,0,['transport','transport']));ok(sendShip(s,4,dest));ok(sendShip(s,5,dest));
  while(s.turn<17){for(const f of s.realm16.boats)if(f.to===null&&f.sys===0)ok(sendLift16(s,f.id,dest));step()}
  ok(declareWar14(s,s.rivals[contested?5:1]));
  if(which==='occupation16'){ok(land16(s,15));until(20)}
 }
 ok(validGame(s));return s
}
function campaign17(key){
 const s=newGame(8123,'Driftborn','Advanced','Small','Average',7,'Average',true,null,false,{realm:true,epoch:true,events:false,antarans:false});
 const battle=key==='cross17',sys=battle?13:7;
 const ok=v=>{if(!v)throw Error('Campaign at '+s.stars[sys].name+' · turn '+s.turn)};
 while(moveJob(s,0,2,1)){}
 ok(setQueue(s,0,['transport','transport']));ok(sendShip(s,4,sys));ok(sendShip(s,5,sys));
 while(s.turn<17){for(const f of s.realm16.boats)if(f.to===null&&f.sys===0)ok(sendLift16(s,f.id,sys));ok(nextTurn(s))}
 ok(declareWar14(s,s.rivals[battle?5:1]));
 if(battle)ok(rivalInfo14(s,5));
 else{ok(land16(s,15));ok(s.worlds[15].owner==='me')}
 ok(validGame(s));return s
}
