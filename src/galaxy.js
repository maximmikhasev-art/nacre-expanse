// Galaxy coordinates use parsecs. Planet and star ids stay stable throughout a save.
const tones10={
 Yellow:'#ffcc58',Orange:'#ff9546',Red:'#ff5542',Blue:'#449bff',White:'#d8eaff','Blue-white':'#92caff','Brown dwarf':'#cf7855'
};
const orbits10=['I','II','III','IV','V'];
const climate10={Terran:[2,1],Gaia:[3,1.3],Ocean:[2,.85],Swamp:[2,.75],Desert:[1,.52],Arid:[1,.75],Tundra:[1,.52],Barren:[0,.35],Toxic:[0,.25],Radiated:[0,.32]};
const miners10={'Ultra Poor':1,Poor:2,Abundant:3,Rich:5,'Ultra Rich':8};
function rnd(s){s.rng=(Math.imul(s.rng,1664525)+1013904223)>>>0;return s.rng/4294967296}
function pick10(s,a){return a[Math.floor(rnd(s)*a.length)]}
function colonyAt(s,wid){return s.colonies.find(c=>c.id===wid)}
const dimensions11={Small:20,Medium:36,Large:54,Huge:72};
const factors11={Small:.75,Medium:1,Large:1.22,Huge:1.4};
const levels11=['Tutor','Easy','Average','Hard','Impossible'];
function pc11(s){return factors11[s.scale]}
function dist(s,a,b){const u=s.stars[a],v=s.stars[b];return pc11(s)*Math.hypot(u.x-v.x,u.y-v.y)}
function logEvent(s,title,text,sys=null,kind='news'){
 s.log.unshift({turn:s.turn,title,text,sys,kind});if(s.log.length>500)s.log.length=500;
}
function generateMap(s){
 const preset=s.seed===1996,h=home12(s);
 const a=[[h,10.4,9.7,'Yellow'],['Vennor',13.5,7.5,'Yellow'],['Dereven',16.6,6.1,'Orange'],['Praxis',7.1,8.7,'Red'],['Vela',10.8,13.3,'Blue-white'],['Nacre',19.3,10.6,'Yellow'],['Kestmar',21.7,3.8,'Orange'],['Poolreach',22.3,14.9,'Blue'],['Hangfire',4.6,3.6,'White'],[h==='Helwick'?'Neris':'Helwick',5.2,15.3,'Red'],['Hesper',8.7,5.2,'White'],['Pel',24.8,9.5,'Blue-white'],[s.opponents>=5?(h==='Caul Light'?'Neris':'Caul Light'):'Nir',19.3,15.6,'Orange'],[s.opponents>=6?'Cors Ward':'Bogina',14.6,2.6,'Blue'],[s.opponents>=7?'Kobhel':'Alaozar',2.4,10.3,'Yellow']];
 if((!preset&&!s.chart12)||!['Driftborn','Senovar','Aeclan'].includes(s.race))for(let i=0;i<7;i++){
  a[polHome(s,i)][0]=i<s.opponents?peoples12[polCourts[polWho(s,i)][1]][0]:s.chart12?'Frontier '+(i+1):['Nodus Minor','Enif','Castor','Asellus','Nir','Bogina','Alaozar'][i]
 }
 const names=['Rill','Zin','Sagan','Ecu','Irra','Pegasus','Calyx','Pund','Bethmoora','Dorado','Polaris','Varda','Arcturus','Deneb','Aquila','Merak','Kronos','Capella','Argo','Nysa','Kyra','Kuma','Nashira','Taran','Rigel','Keid','Mira','Hadar','Diphda','Zosma','Nodus','Bellatrix','Kaus','Talos','Borea','Cress','Talitha','Vega','Mirach','Aster','Hamal','Tauri','Delphi','Castra','Pavo','Antila','Alcor','Mizar','Ankaa','Nash','Wezen','Kochab','Suhail','Dubhe','Albali','Avior','Alnair','Naos','Aldebaran','Maia','Spica'];
 const spectrum=['Yellow','Yellow','Orange','Orange','Red','Red','Blue','White','Blue-white','Brown dwarf'];
 const push=(name,x,y,spectral)=>{
  const id=s.stars.length;s.stars.push({id,name,x,y,color:tones10[spectral],spectral,known:id===0,scanned:false,worlds:[],worm:null,mag:0.76+rnd(s)*.48})
 };
 const flipX=!preset&&rnd(s)<.5,flipY=!preset&&rnd(s)<.5;
 const spacing={Small:2.6,Medium:2.48,Large:2.11,Huge:1.87}[s.scale];
 for(const [name,x,y,k] of a){
  let u=x,v=y;
  if(!preset){
   for(let n=0;n<48;n++){
    const span=n>36?.35:s.stars.length<5?1.85:3.5;
    const xx=Math.max(1.45,Math.min(26.55,x+span*(rnd(s)-.5))),yy=Math.max(1.55,Math.min(16.45,y+span*(rnd(s)-.5)));
    if(s.stars.some(t=>Math.hypot(t.x-(flipX?28-xx:xx),t.y-(flipY?18-yy:yy))<2.32))continue;
    if(s.stars.length===1&&Math.hypot(s.stars[0].x-(flipX?28-xx:xx),s.stars[0].y-(flipY?18-yy:yy))*pc11(s)>5.96)continue;
    u=xx;v=yy;break
   }
  }
  if(!preset&&!s.chart12&&s.stars.length===1){
   const x0=flipX?28-s.stars[0].x:s.stars[0].x,y0=flipY?18-s.stars[0].y:s.stars[0].y;
   const d=Math.hypot(u-x0,v-y0);
   if(d*pc11(s)>5.945){u=x0+3.8*(u-x0)/d;v=y0+3.8*(v-y0)/d}
  }
  push(name,+(flipX?28-u:u).toFixed(2),+(flipY?18-v:v).toFixed(2),k)
 }
 // Shuffle only candidate home positions. The distribution of stars is
 // unchanged, but one-opponent galaxies no longer require the far corner.
 if(!preset&&!s.chart12){
  const homes=[6,7,8,9,12,13,14].map(i=>s.stars[i]),bag=homes.map(z=>[z.x,z.y,z.spectral,z.color]);
  const stream={rng:(Math.imul(s.seed,0x9e3779b1)^0x13e5a6f9)>>>0};
  for(const z of homes)[z.x,z.y,z.spectral,z.color]=bag.splice(Math.floor(rnd(stream)*bag.length),1)[0];
 }
 const count=dimensions11[s.scale];
 for(let n=0;n<3000&&s.stars.length<count;n++){
  const x=+(1.1+rnd(s)*25.7).toFixed(2),y=+(1.3+rnd(s)*15.2).toFixed(2);
  if(y<2.5&&x<5.5||x<6.6&&y>14.2||x>23&&y<2)continue;
  if(s.stars.some(v=>Math.hypot(v.x-x,v.y-y)<spacing))continue;
  push(names[s.stars.length-a.length],x,y,pick10(s,spectrum));
 }
 for(let y=1.4;s.stars.length<count&&y<16.6;y+=.25)for(let x=1.25;s.stars.length<count&&x<26.85;x+=.25){
  if(y<2.5&&x<5.5||x<6.6&&y>14.2||x>23&&y<2||s.stars.some(z=>Math.hypot(z.x-x,z.y-y)<1.68))continue;
  push(names[s.stars.length-a.length],x,y,pick10(s,spectrum))
 }
 const planet=(z,climate,size,mineral,gravity,max,special='',name=null)=>{
  const id=s.worlds.length;
  s.worlds.push({id,sys:z.id,name:name||z.name+' '+orbits10[z.worlds.length],climate,size,mineral,gravity,farm:climate10[climate][0],ore:miners10[mineral],max,owner:null,special});z.worlds.push(id)
 };
 for(const z of s.stars){
  if(!z.id){
   if(s.chart12)planet(z,s.race==='Lutrine'?'Ocean':'Terran',s.race==='Orvete'?'Large':'Medium',s.race==='Cairren'?'Rich':'Abundant',['Aeclan','Marnic'].includes(s.race)?'Low':s.race==='Talve'?'Heavy':'Normal',s.race==='Orvete'?16:12,s.race==='Ivolan'?'Artifacts':'',h+' Prime');
   else planet(z,...cradle13(s.race,s.custom?traits13(s):null),h+' Prime');
   if(preset)planet(z,'Radiated','Large','Poor','Normal',5);
   else planet(z,pick10(s,['Tundra','Arid','Barren','Desert','Radiated']),'Large',pick10(s,['Abundant','Rich','Poor']),'Normal',pick10(s,[5,8,10]));
   continue
  }
  if(z.id===1&&preset){
   planet(z,'Radiated','Large','Abundant','Normal',5);planet(z,'Radiated','Large','Ultra Rich','Heavy',5);planet(z,'Arid','Large','Abundant','Normal',12);planet(z,'Terran','Medium','Abundant','Normal',12);planet(z,'Barren','Small','Poor','Low',3);continue
  }
  if(z.id===2&&preset){planet(z,'Desert','Small','Abundant','Normal',4,'Ruins');continue}
  if(z.id===5){planet(z,'Gaia','Huge','Ultra Rich','Normal',24,'Nacre','Nacre');continue}
  if(z.id===10){planet(z,'Barren','Tiny','Poor','Low',2,'Ruins');continue}
  if(z.id===11){planet(z,'Ocean','Large','Rich','Normal',12,'Artifacts');continue}
  if(z.id===4&&preset){planet(z,'Tundra','Medium','Rich','Low',6,'Natives');planet(z,'Barren','Small','Ultra Rich','Normal',3);continue}
  if(z.id===3&&preset){planet(z,'Arid','Large','Poor','Normal',11,'Gems');planet(z,'Radiated','Small','Abundant','Low',3);continue}
  if(z.id===1)planet(z,pick10(s,['Arid','Terran','Ocean']),'Medium',pick10(s,['Poor','Abundant','Rich']),'Normal',10);
  const rival=[6,7,8,9,12,13,14].indexOf(z.id);
  if(!s.chart12&&rival>=0&&rival<s.opponents)planet(z,...cradle13(polCourts[polWho(s,rival)][1]));
  else if(z.id>=6&&z.id<=9||z.id>=12&&z.id<=14)planet(z,s.chart12?(z.id===7?'Ocean':z.id===6?'Barren':'Terran'):'Terran','Medium',z.id===6?'Rich':'Abundant','Normal',12);
  const nn=Math.min(5,Math.max(z.worlds.length+1,1+Math.floor(rnd(s)*4.35)));
  while(z.worlds.length<nn){
   const c=pick10(s,['Arid','Desert','Tundra','Barren','Barren','Toxic','Radiated','Swamp',...(s.age==='Old'?['Terran','Ocean','Gaia']:s.age==='Young'?['Radiated','Barren','Toxic']:[]),...(z.spectral==='Yellow'||z.spectral==='Orange'?['Terran','Ocean','Terran','Arid']:['Radiated','Desert','Tundra','Ocean'])]);
   const sz=pick10(s,['Tiny','Small','Medium','Medium','Large','Large','Huge']),g=sz==='Tiny'?'Low':sz==='Huge'?'Heavy':pick10(s,['Normal','Normal','Normal','Normal','Heavy','Low']);
   const m=pick10(s,['Ultra Poor','Poor','Abundant','Abundant','Abundant','Rich','Ultra Rich',...(s.age==='Young'?['Rich','Ultra Rich']:s.age==='Old'?['Poor','Ultra Poor']:[])]);
   const cap=Math.round(({Tiny:4,Small:8,Medium:12,Large:16,Huge:20})[sz]*climate10[c][1]);
   const feature=rnd(s)<.17?pick10(s,['Gold','Gems','Natives','Artifacts','Ruins']):'';
   planet(z,c,sz,m,g,Math.max(2,cap),feature==='Natives'&&!climate10[c][0]?'Gold':feature)
  }
 }
 const pair=(a,b)=>{s.stars[a].worm=b;s.stars[b].worm=a};
 if(preset||s.chart12){pair(2,17);pair(10,11);if(count>22)pair(16,22)}
 else{
  // The paired archives keep their story. Other corridors have new landfalls.
  const deck=s.stars.slice(17).map(z=>z.id),stream={rng:s.seed^0x6852c0de};
  const far=from=>{const sorted=deck.slice().sort((a,b)=>dist(s,from,b)-dist(s,from,a));
   const id=sorted[Math.floor(rnd(stream)*Math.ceil(sorted.length*.6))];deck.splice(deck.indexOf(id),1);return id};
  pair(2,far(2));pair(10,11);if(count>22)pair(16,far(16));
 }
 s.worlds[s.stars[15].worlds[0]].special='Splinter colony';s.worlds[s.stars[16].worlds[0]].special='Ruins';
 if(s.cycle15)normalizeSites15(s);
}
// Approximate the established economies and local prior exploration of Advanced play.
function settledStart11(s){
 const wid=s.stars[1].worlds.find(i=>s.worlds[i].climate==='Terran')??s.stars[1].worlds[0];
 foundColony(s,wid);
 const c=colonyAt(s,wid);c.pop=3000;c.jobs=ecLithovore(s)?[0,3,0]:[2,1,0];c.queue=['goods'];
 for(const k of ['farm','factory'])if(s.tech.includes(k))c.built.push(k);
 if(economy(s).short)moveJob(s,wid,1,0);
 if(economy(s).short)moveJob(s,0,1,0);
 for(const r of s.rivals){
  const w=s.worlds[s.stars[r.home].worlds[1]];
  if(w){w.owner=r.id;r.pops[w.id]=Math.min(w.max,3)*1000}
 }
 for(let v=1;v<=2;v++){
  const f=addShip(s,'scout',v===1?1:0);
  f.design=dockSnapshot(s,dockAuto(s,v));f.name=f.design.name+' '+f.id;
 }
 for(const z of s.stars)if(!z.known&&dist(s,0,z.id)<=5)z.scanned=true;
 ecBalanceStart13(s);meetRivals(s);
}
function newGame(seed=1996,race='Driftborn',start='Average',scale='Medium',difficulty='Average',opponents=4,age='Average',tactical=true,custom=null,chart12=false,settings=null){
 if(custom!=null&&!validCustom13(custom))throw Error('Invalid race design');
 const s={version:18,custom:custom?{name:custom.name,picks:[...custom.picks]}:null,chart12,difficulty,opponents,age,tactical,seed,rng:seed>>>0,race,start,scale,turn:1,bc:50,freight:start==='Pre-Warp'?0:start==='Advanced'?10:5,stars:[],worlds:[],colonies:[],ships:[],transfers:[],tech:[],study:null,rp:0,rivals:[],log:[],over:null,orionEcho:false,orionOpen:false,finds:[],tax:0,archive:[],reports:0};
 if(settings?.generation===true&&settings.horizon&&settings.epoch&&settings.realm){
  s.generation20=true;
  if(settings.frontier21||settings.frontier22||settings.frontier24)s.frontier21={intercept:null};
  if(settings.frontier22||settings.frontier24)s.frontier22={relay:null};
  if(settings.frontier24)s.frontier24=true;
  s.relay20={port:null,work:0,retry:0,quarantine:0};
 }
 if((settings?.renewal||s.generation20)&&settings.horizon)s.balance19={warning:null};if(settings)initCycle15(s,settings);
 generateMap(s);initResearch(s);initEconomy(s);initFleets(s);initDock(s);initPolitics(s);initBorder14(s);if(omni13(s))for(const z of s.stars)z.scanned=true;if(s.start==='Advanced')settledStart11(s);
 if(s.balance19)logEvent(s,'The Reclamation Order','The Scatter Fleet still follows a decommissioning order issued before the ports had governments. The only copy of its recall codes may lie in a flooded foundry. An observatory plate from '+s.worlds[0].name+' still shows the star.',0,'legend');else logEvent(s,'An unmarked survey station','For a century the port assemblies have kept the trade lanes lit. The disused Nacre charts show a node whose access beacon went dark. It appears at the edge of an exposure from the observatory on '+s.worlds[0].name+'. It is missing from the modern sky.',0,'legend');
 logEvent(s,s.race==='Driftborn'?'First light over Neris':'First light over '+s.stars[0].name,s.start==='Advanced'?'The second colony at '+s.worlds[s.colonies[1].id].name+' reports a clear sky. A ship is stationed there. At home, the shipyard awaits its next commission.':s.start!=='Pre-Warp'?'Two scouts and a colony ship await orders. '+(s.seed===1996?'A yellow sun lies to the northeast. A red star burns west of home.':'One nearby sun has an oxygen line in its spectrum. A second shows signs of extinct industry.'):'The stars have been catalogued from the ground. Our first journey depends on research and a shipyard.',0,'news');
 if(settings?.realm){initRealm16(s);initTerrain16(s);initExplore16(s);initCourts16(s)}
 if(settings?.epoch&&s.realm16){s.epoch17=true;initIndustry17(s);initEnvoy17(s);initCareer17(s);initLeader17(s);initArchive17(s)}
 if(settings?.horizon&&s.epoch17){s.horizon18=true;initStrategy18(s);initCodex18(s);initCulture18(s);initGround18(s);initRelic18(s);initArmada18(s)}
 initInfo15(s);return s;
}
function reveal10(s,z){
 const worlds=z.worlds.map(i=>s.worlds[i]);
 const stock=worlds.filter(w=>w.owner===null).sort((a,b)=>b.max-a.max||b.farm-a.farm);
 if(z.id===5){
  if(s.balance19)logEvent(s,'Nacre · the last watch','A dark ocean fills the screen. Foundry lights are visible below the cloud base. An autonomous array is cutting across approach lanes. The colony ships must hold outside the array field.',5,'legend');else logEvent(s,'The Nacre Quarantine Array','A silent ship circles a clouded ocean world. Every transmission returns in the language we used, followed by three unfamiliar notes. Our scientists recognise the intervals on fragments of Nacre writing. An uncrewed survey can remain in orbit. A colony ship will need clearance.',5,'legend');
 }else if(z.id===10||z.id===11){
  logEvent(s,z.id===10?'The tenth second':'The west stair',z.id===10?'The tide recording is nine seconds long. Here, above a world without an ocean, a tenth second comes through. Someone is drawing a breath. An opening in space leads to a blue star.':'At low water a stone stair emerges from the bay. There are marks for two tides on it. One belongs to a moon in this system. The other belongs to a moon that is no longer here.',z.id,'legend');
 }else if(z.id===1&&s.seed===1996){
  logEvent(s,'Five worlds at Vennor','A flare of nickel in the second orbit drew the survey team inward. The fourth planet answered with a band of oxygen and the glint of deep oceans. Across the third, dry riverbeds lead all the way to the poles.',1,'discovery')
 }else if(z.id===2){logEvent(s,'The far shore','The stars inside the distortion are in the wrong places. A probe passes through and answers from the other end of the galaxy. The passage at Dereven is open.',2,'discovery')}
 else if(stock[0]&&worlds.some(w=>w.special==='Natives')){
  logEvent(s,'Fields in the valley','There are irrigation channels below the cloud deck. This is an inhabited world. The local population cultivates its own fields.',z.id,'discovery')
 }
 for(const w of worlds){
  if(w.special==='Splinter colony'&&w.owner===null){
   foundColony(s,w.id);logEvent(s,'A colony without a flag','The old generation ship is half buried in the hills of '+w.name+'. Three centuries after leaving home, its descendants have asked to join the empire.',z.id,'discovery')
  }
  if(w.special==='Ruins'&&z.id!==10){
   const k=researchOptions(s).filter(k=>Object.hasOwn(TECHS,k)&&!['fuel','drive','engineering','fission'].includes(k));
   const key=k.length?pick10(s,k):null;
   if(key){grantTech(s,key);logEvent(s,'The buried observatory','A windstorm exposed the original stone floor on '+w.name+'. Our surveyors have reconstructed a working diagram of '+TECHS[key].name+'.',z.id,'discovery')}
   else{s.bc+=75;logEvent(s,'The buried observatory','Salvage from the ruins of '+w.name+' brought in 75 BC.',z.id,'discovery')}
  }
 }
 const relic=worlds.some(w=>w.special==='Ruins'||w.special==='Artifacts');
 if(relic&&!s.finds.includes(z.id))s.finds.push(z.id);
 surveySpecial15(s,z);
}
function orbit11(s,sys){
 const ships=s.ships.filter(f=>f.to===null&&f.sys===sys&&f.design);
 return {ships,score:ships.reduce((n,f)=>n+dockRating(f)+(s.horizon18?relicRating18(s,f):0),0)}
}
function orionCheck10(s){
 if(s.orionOpen||!s.stars[5].known||s.orionEcho||!(s.finds.length>=2||s.tech.includes('comm')))return;
 s.orionEcho=true;
 if(s.balance19)logEvent(s,'The last transmission','Two survey records agree. The quarantine network has no remaining service channel. It must be physically disconnected before we approach the foundry.',5,'legend');else logEvent(s,'The missing note','The two recordings fit. The last note is a request for a date. A ship at Nacre can now answer the Quarantine Array in its own calendar.',5,'legend');
}
function orionChoice11(s,way,won=false){
 if(s.balance19&&way!=='fleet')return false;
 const p=orbit11(s,5);
 if(!relayWindow20(s,'orion',0)||s.over||s.council.pending||s.orionOpen||!s.stars[5].known||!p.ships.length)return false;
 if(way==='reply'?(s.finds.length<2&&!s.tech.includes('comm')):way!=='fleet'||!won&&p.score<45)return false;
 if(s.horizon18&&way==='fleet'&&!won)return delegate18(s,'orion',0);
 s.orionOpen=true;
 if(way==='fleet'&&s.horizon18){
  logEvent(s,'The end of the watch','The quarantine circuit is idle. Foundry transmissions are clear and the survey ship requests a channel.',5,'legend');
  relicOrion18(s,way);return true
 }
 const keys=way==='reply'?['comm2','sensors','stargate']:['armor4','shield5','speed4'];
 const key=keys.find(k=>!s.tech.includes(k));
 if(key)grantTech(s,key);else s.bc+=250;
 logEvent(s,'The Foundry Approach', (way==='reply'?'You transmit the date. For thirteen minutes the Quarantine Array counts the years it has been alone.':'The expedition holds its course. The array loses power when our crews disconnect its feed.')+' A voice from the surface gives your captain clearance. Maintenance records include traffic to the terminal relay and a survey account of the port. '+(key?'The archive reveals '+TECHS[key].name+'.':'The archive contains 250 BC.'),5,'legend');
 if(s.horizon18)relicOrion18(s,way);
 return true;
}
function portalStats11(s,wid){
 if(s.cycle15&&!s.cycle15.antarans)return null;
 const c=colonyAt(s,wid);
 if(!c||!Number.isInteger(wid)||!c.built.includes('portal'))return null;
 const p=orbit11(s,s.worlds[wid].sys);
 if(s.generation20){
  const required=[80,108,136,164,198][polLevel(s)]-(s.orionOpen?18:0)-(archivePortal17(s)?8:0);
  const relay=relayStatus20(s,wid);
  const flight=relay?.flight;
  return {...p,ships:flight?.ships??p.ships,score:flight?.score??armedOrbit20(s,s.worlds[wid].sys),required,relay};
 }
 return {...p,required:[75,95,120,145,170][levels11.indexOf(s.difficulty)]-(s.orionOpen?20:0)-(s.epoch17?archivePortal17(s):0)};
}
function canTransit11(s,wid){
 const a=portalStats11(s,wid);
 return !!a&&!s.over&&!s.council.pending&&a.score>=a.required&&relayWindow20(s,'rift',wid);
}
function transit11(s,wid,won=false){
 if(!won&&!canTransit11(s,wid))return false;
 if(s.horizon18&&!won)return delegate18(s,'rift',wid);
 const a=portalStats11(s,wid),z=s.worlds[wid];if(!a||!a.ships.length)return false;
 if(s.generation20){
  s.over={title:'Network isolated',text:'At '+z.name+' the engineers cut the last connection to the drift network. The settlements on both sides can choose their own courses again. The fleet brings home the final signal so every colony can hear it.'};
  logEvent(s,s.over.title,s.over.text,z.sys,'legend');return true
 }
 s.over={title:'Relay disconnected',text:'The last transmission from '+z.name+' takes a generation to reach its destination. The answer arrives that same evening. '+a.ships[0].name+' has returned from the Drift Relay with the missing Nacre charts. The recall signal propagates through the old network. For the first time, every star on the old plate is accounted for.'};
 logEvent(s,s.over.title,s.over.text,z.sys,'legend');return true;
}
function nextTurn(s){
 if(s.battle||s.over||s.council?.pending||s.ships.some(f=>f.type==='base'))return false;
 if(s.cycle15?.raid?.due===s.turn){
  if(raidReady15(s)){if(!autoRaid15(s))return false}
  else finishRaid15(s,false)
 }
 const originalPorts16=portList16(s);advanceGovernors16(s);
 const firstNewId=s.shipNext,b=ecTurnForecast(s),before=s.stars.map(z=>z.known);s.turn++;
 ecEndTurnBalance(s,b);advanceEconomy(s,b);advanceFleets(s);relocateNew15(s,firstNewId);advanceResearch(s,b.rp);advancePolitics(s);if(s.epoch17)advanceEnvoy17(s);
 for(const z of s.stars)if(!before[z.id]&&z.known){reveal10(s,z);frontierSurvey13(s,z)}
 frontierTurn13(s);
 advanceExplore16(s);advanceCourts16(s);advanceBorder14(s);meetRivals(s);advanceClaims14(s);orionCheck10(s);advancePlans13(s);legacyTurn14(s);
 if(s.turn%20===0){
  let news=s.rivals.filter(r=>r.met).sort((a,b)=>s.worlds.filter(w=>w.owner===b.id).length-s.worlds.filter(w=>w.owner===a.id).length);
  if(news[0]){const r=news[0];logEvent(s,'Port Bulletin','Our correspondents now place '+s.worlds.filter(w=>w.owner===r.id).length+' colonies under '+r.name+' rule. Your empire spans '+s.colonies.length+' '+(s.colonies.length===1?'world':'worlds')+' in '+new Set(s.colonies.map(c=>s.worlds[c.id].sys)).size+' systems.',null,'gnn')}
 }
 advanceRealm16(s);advanceCycle15(s);advanceTechnology16(s);advanceGovernors16(s);recallFleet16(s,originalPorts16);
 if(s.epoch17){advanceCareer17(s);advanceArchive17(s)}
 if(s.horizon18){advanceCodex18(s);advanceCulture18(s);advanceGround18(s);advanceRelic18(s);advanceArmada18(s);advanceStrategy18(s)}
 if(s.generation20)advanceRelay20(s);
 recordInfo15(s);return true
}
function validFrontier24(s){
 return s.frontier24===undefined||s.frontier24===true&&!!s.frontier22&&!!s.frontier21;
}
function validGame(s){
 try{
  if((typeof validFrontier21==='function'&&!validFrontier21(s))||!validFrontier22(s)||!validFrontier24(s)||!validRelay20(s)||!validFront19(s)||!validSaveData(s)||!validHorizon18(s)||!validEpoch17(s)||!validRealm16(s)||!validTerrain16(s)||!validExplore16(s)||!validCourts16(s)||!validGovernors16(s)||!validTechnology16(s)||!validInfo15(s)||!validSpecial15(s)||!validSquads15(s)||!validCycle15(s)||!validBorder14(s)||!validLegacy14(s)||!validFrontier13(s)||!validPlans13(s)||!validEncounter12(s)||!validResearch11(s)||!validEconomy(s)||!validDock(s)||!validPolitics(s))return false;
  const b=economy(s);return [b.income,b.free,b.rp,b.pp,b.pop].every(Number.isFinite)
 }catch{return false}
}
function validHorizon18(s){
 if(s.horizon18===undefined)return !Object.keys(s).some(k=>k.endsWith('18'))&&!s.rivals.some(r=>Object.keys(r).some(k=>k.endsWith('18')));
 return s.horizon18===true&&s.epoch17===true&&validStrategy18(s)&&validCodex18(s)&&validCulture18(s)&&validGround18(s)&&validRelic18(s)&&validArmada18(s)
}
