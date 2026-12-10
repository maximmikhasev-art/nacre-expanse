// These optional encounters are original fiction. Thotimx 4–7, 22–23 and
// 52 inform the tradeoff between a local port, a survey and a crowded border.
// The normal survey script owns ruins, Vennor and the Quarantine Array. This event
// never draws a random number or reveals another star without consent.
// Immutable survey fields keep a chapter stable across settlement, terraforming,
// save/reload and log eviction. A named reference world may differ from the
// unoccupied anchorage chosen for an outpost. The original chart is fixed.
const frontierTales13={
 night:{key:'night',title:'The Night Ferry',reply:'The thirteenth bell',port:35,clock:15},
 wreck:{
  key:'wreck',title:'The Empty Hold',reply:'The last consignment',port:30,clock:20,
  survey:'An ore carrier lies open above @. Its hull is cold. All thirty escape berths are empty, but someone has signed the cargo receipt tomorrow.',
  quote:'“We shipped a hundred thousand tonnes of stone. What came back weighs nothing.”',
  portTitle:'Refit the carrier',portHelp:'The intact tanks can serve as a fuel depot and pick up the convoy’s transponders.',
  clockTitle:'Read the cargo seal',clockHelp:'Recover the dated seal and follow the ore signature to its source. The sample may carry an Nacre date.',
  trace:'The cargo seal gives us a mineral signature.',bearing:'A freight manifest',portTrace:'A tug answers the carrier’s old call sign.',
  flightQuote:'“Look for a ship that casts two shadows.”',call:'The crew’s logs point to a convoy shelter. A ship must enter orbit to read its register.',
  find:'An empty smelter circles the star. Under its floor lies an Nacre assay stamp. A ship must enter orbit to recover it.',
  portReply:'Inside a derelict cargo drum, the crew left a register of thirty safe arrivals. The last entry gives shelter coordinates for any ship stranded along this route.',
  clockReply:'A wafer of metal bears an Nacre customs stamp under the carrier’s own seal. Melting it down would explain the strange alloy and destroy the date.',
  quotePort:'“All thirty signed in. The cargo can wait.”',quoteClock:'“The earliest stamp comes from a port that vanished before our species first sailed.”',
  send:'Share the shelter chart',cargo:'the shelter chart',study:'Analyse the alloy',preserve:'Keep the stamp',
  silent:'Our pilot seals the cargo log and leaves the wreck untouched.',relay:'The salvagers reopen the old freight crossing.',
  reward:'A test ingot reveals how the carrier shed its mass.',evidence:'An Nacre customs stamp survives on the last ingot.',
  end:'“Mark the hold empty. The people got home.”'
 },
 moon:{
  key:'moon',title:'The Missing Moon',reply:'A tide out of time',port:40,clock:10,
  survey:'A ring of buoys over @ rises and falls to the pull of an absent moon. Its last tide table runs for another thousand years.',
  quote:'“On the eighth night, every buoy points to the same empty patch of sky.”',
  portTitle:'Anchor the buoys',portHelp:'A station can keep the instruments aligned, refuel ships and trace the old pilot channel.',
  clockTitle:'Copy the tide table',clockHelp:'Follow the drift of the missing moon towards a distortion in space. The old timetable could date the Nacre evacuation.',
  trace:'The navigator reconstructs an orbit from the tide table.',bearing:'The eighth night',portTrace:'The anchored buoys pick up a pilot channel.',
  flightQuote:'“The tide is coming in from another sun.”',call:'An old rescue channel is repeating a pilot’s call. A ship must enter orbit to hear the whole message.',
  find:'A tide gauge is responding across the gap. A ship must enter orbit to read its dial.',
  portReply:'A little pilot house drifts past our bow. Inside, generations of pilots have charted safe crossings by the light of the missing moon. Their last chart still works.',
  clockReply:'The second gauge records a single immense tide on the day the Nacre fleet vanished. Opening the glass to study its workings will disturb the final reading.',
  quotePort:'“Their pilots knew how to cross on a dark night.”',quoteClock:'“The moon is still there. We are looking at it from the wrong end of time.”',
  send:'Share the pilots’ chart',cargo:'the pilots’ chart',study:'Open the gauge',preserve:'Keep the reading',
  silent:'The navigator leaves the buoys to count the tides alone.',relay:'A pilot house once again keeps watch at each end of the crossing.',
  reward:'The team reproduces the mechanism of the tide gauge.',evidence:'The last tidal reading fixes the day of the Nacre evacuation.',
  end:'“The buoys have gone quiet. The tide has turned.”'
 }
};
function frontierTale13(s){
 if(!s.frontier||s.seed===1996)return frontierTales13.night;
 const sys=s.worlds[s.frontier.source].sys,worlds=s.stars[sys].worlds.map(i=>s.worlds[i]);
 const rich=worlds.find(w=>w.ore>=5),large=worlds.find(w=>w.size==='Large'||w.size==='Huge');
 if(!rich&&!large)return frontierTales13.night;
 const ref=rich||large,tale=rich?frontierTales13.wreck:frontierTales13.moon;
 return {...tale,ref,opening:tale.survey.replace('@',ref.name)}
}
function frontierTitle13(s){return s.frontier?frontierTale13(s).title:''}
function ferryBerth13(s,sys){
 const worlds=s.stars[sys].worlds.map(i=>s.worlds[i]);
 return worlds.filter(w=>w.owner===null&&!s.outposts.includes(w.id)&&!['Natives','Splinter colony','Nacre'].includes(w.special))
  .sort((a,b)=>Number(!!a.special)-Number(!!b.special)||a.farm-b.farm||a.max-b.max||b.id-a.id)[0]||null
}
function ferryPort13(s,sys){
 return fleetOwnPort(s,sys)||s.stars[sys].worlds.some(i=>s.outposts.includes(i))
}
function ferryHere13(s,sys){
 return s.ships.some(f=>f.sys===sys&&f.to===null&&f.type!=='base')
}
function frontierSurvey13(s,z){
 if(s.frontier||s.over||!z.known||z.id===0||z.id===5||!ferryHere13(s,z.id))return;
 const w=ferryBerth13(s,z.id);if(!w)return;
 s.frontier={stage:'offer',source:w.id,target:null,path:null,outcome:null,opened:s.turn,accepted:null,arrived:null,decided:null,site:null,court:null};
 const tale=frontierTale13(s);
 logEvent(s,tale.title,tale.opening||'A generation ship circles '+w.name+'. Its keeper has a question. “What do you call the star you came from?”',z.id,'frontier')
}
// Select a bearing on the actual chart. Prefer a reachable, unexplored,
// unoccupied system. A relay should extend our existing radius towards an
// inhabited region. A chronometer should lead to a fresh astronomical site.
function ferryHeading13(s,path){
 const from=s.worlds[s.frontier.source].sys,port=path==='port',tale=frontierTale13(s);
 const idle=s.ships.filter(f=>f.type!=='base'&&f.to===null);
 const reach=idle.reduce((n,f)=>Math.max(n,shipRange(s,f)),fuelRange(s));
 const holes=new Set(idle.map(f=>s.stars[f.sys].worm));
 const others=s.rivals.flatMap(r=>Object.keys(r.pops).map(i=>s.worlds[i].sys));
 const ranked=[];
 for(const z of s.stars){
  if(!z.id||z.id===5||z.id===from)continue;
  const d=dist(s,from,z.id),current=fleetNearest(s,z.id).reach;
  const near=port?Math.min(current,d):current;
  const can=near<=reach+1e-8||holes.has(z.id)||s.ships.some(f=>f.to===z.id);
  const occupied=z.worlds.some(i=>s.worlds[i].owner!==null);
  const relic=z.worlds.some(i=>['Artifacts','Ruins'].includes(s.worlds[i].special));
  const signal=port&&s.rivals.some(r=>!r.met&&polContacts(s,r,[z.id])!==null);
  const match=tale.key==='wreck'?z.worlds.some(i=>s.worlds[i].ore>=5):tale.key==='moon'&&z.worm!==null;
  const score=(z.known?10000:0)+(can?0:1000)+(occupied?120:0)+
   (port?(!ferryBerth13(s,z.id)?80:0)+(current<=reach?12:0)-(signal?40:0)+
    Math.min(...others.map(i=>dist(s,i,z.id)))*2:(relic?90:0)-(match?18:0))+
   (holes.has(z.id)?0:d);
  ranked.push({z,score})
 }
 return ranked.sort((a,b)=>a.score-b.score||a.z.id-b.z.id)[0].z
}
function ferryCourt13(s){
 return s.rivals.filter(r=>r.met).sort((a,b)=>a.firstContact-b.firstContact||a.id-b.id)[0]||null
}
function ferryDeliver13(s){
 const f=s.frontier,r=ferryCourt13(s);
 if(!r||f?.stage!=='waiting')return false;
 r.base=polBound(r.base+12);f.court=r.id;f.stage='closed';
 const tale=frontierTale13(s);
 if(tale.cargo)logEvent(s,'A chart returned',r.person+' thanks our pilots for '+tale.cargo+'. The '+r.name+' send back a chart of their own. Relations improve by up to 12.',f.target,'frontier');
 else logEvent(s,'An answer in two voices',r.person+' returns the ferry’s greeting in both languages. The '+r.name+' have added the names of their own missing ships to the broadcast. Relations improve by up to 12.',f.target,'frontier');
 return true
}
function frontierTurn13(s){
 const f=s.frontier;if(!f||s.over)return;
 if(f.stage==='waiting'){meetRivals(s);ferryDeliver13(s);return}
 if(f.stage!=='travel'||s.turn<=f.accepted||!s.stars[f.target].known||!ferryHere13(s,f.target))return;
 f.stage='reply';f.arrived=s.turn;
 const tale=frontierTale13(s);
 if(tale.opening)logEvent(s,tale.reply,s.stars[f.target].name+' · '+(f.path==='port'?tale.portReply:tale.clockReply),f.target,'frontier');
 else logEvent(s,'The thirteenth bell',s.stars[f.target].name+' answers. '+(f.path==='port'?'The ferry’s sister ship has been dismantled. A small transmitter still reads out the names of the vessels that took the families on.':'An old clock is ringing inside a hollow stone. Between the strokes our pilot hears the three notes from the Nacre archives.'),f.target,'frontier')
}
function frontierMark13(s,sys){
 const f=s.frontier;
 return !!f&&(f.stage==='offer'?s.worlds[f.source].sys===sys:['travel','reply'].includes(f.stage)&&f.target===sys)
}
// One set of guards and prices serves the UI, tests and order handlers.
// A charter uses an existing player port if the player settled in the interim.
function ferryOrder13(s,key){
 const f=s.frontier;
 const no=why=>({ok:false,why,cost:0});
 if(!f||s.over||s.battle||s.council?.pending)return no('Orders are suspended.');
 let cost=0,site=null;
 if(f.stage==='offer'){
  const home=s.worlds[f.source];
  if(key==='port'){
   if(ferryPort13(s,home.sys))cost=15;
   else{
    if(home.owner!==null)return no('Another empire settled the anchorage.');
    cost=frontierTale13(s).port;site=home.id
   }
  }else if(key==='clock')cost=frontierTale13(s).clock;
  else if(key!=='decline')return no('No such offer.')
 }else if(f.stage==='reply'&&f.path==='port'){
  if(key==='relay'){
   const w=ferryBerth13(s,f.target);
   if(ferryPort13(s,f.target))return no('Your ships already refuel here.');
   if(!w)return no('No free anchorage remains.');
   cost=45;site=w.id
  }else if(key!=='welcome')return no('No such transmission.')
 }else if(f.stage==='reply'&&f.path==='clock'){
  if(key==='date'){
   if(s.orionOpen||s.orionEcho)return no('The Quarantine Array’s calendar is already understood.');
   if(s.finds.includes(f.target))return no('This system is already in the Nacre archive.')
  }else if(key==='study'){
   if(s.rp>1e14-100)return no('The research bank is full.')
  }else return no('No such recording.')
 }else return no('No expedition orders are outstanding.');
 const ok=s.bc>=cost;
 return {ok,cost,site,why:ok?'':'The treasury is short by '+(cost-s.bc)+' BC.'}
}
function frontierAct13(s,key){
 const order=ferryOrder13(s,key);if(!order.ok)return false;
 const f=s.frontier,home=s.worlds[f.source],tale=frontierTale13(s);
 s.bc-=order.cost;
 if(f.stage==='offer'){
  if(key==='decline'){
   f.outcome=key;f.stage='closed';f.decided=s.turn;
   logEvent(s,tale.silent?'A quiet departure':'A private crossing',tale.silent||'The keeper asks that the ferry stay off the public charts. Our pilot closes the channel and records only the name of '+home.name+'.',home.sys,'frontier');
   return true
  }
  const target=ferryHeading13(s,key);
  f.path=key;f.target=target.id;f.stage='travel';f.accepted=s.turn;
  target.scanned=true;
  if(order.site!==null)s.outposts.push(order.site);
  const task=tale.opening?(key==='clock'?tale.trace:(order.site!==null?'An outpost opens at '+home.name+'. ':'')+tale.portTrace):key==='clock'?'The keeper lends us the sister clocks’ tuning key.':order.site!==null?'The ferry opens a refuelling outpost at '+home.name+'.':'The ferry now works from our existing port at '+s.stars[home.sys].name+'.';
  logEvent(s,tale.bearing||'A bearing from the ferry',task+' The reply comes from '+target.name+'. A close survey can pinpoint the signal. The charter cost '+order.cost+' BC.',home.sys,'frontier');
  if(key==='port')meetRivals(s);
  return true
 }
 f.outcome=key;f.decided=s.turn;f.stage='closed';
 const name=s.stars[f.target].name;
 if(key==='welcome'){
  f.stage='waiting';
  if(!ferryDeliver13(s))logEvent(s,'An open frequency',(tale.cargo?'Our pilots are broadcasting '+tale.cargo+' from ':'The names are being broadcast from ')+name+'. The first embassy within ordinary diplomatic range will receive the greeting.',f.target,'frontier')
 }else if(key==='relay'){
  f.site=order.site;s.outposts.push(f.site);meetRivals(s);
  logEvent(s,'Both lamps lit','The first ship refuels at '+s.worlds[f.site].name+'. '+(tale.relay||'The keeper’s grandchild now reads the names at the opposite end of the crossing.')+' The new outpost cost 45 BC.',f.target,'frontier')
 }else if(key==='study'){
  s.rp+=100;
  logEvent(s,tale.reward?'A discovery at '+name:'A borrowed second',tale.reward?tale.reward+' The laboratory banks 100 RP.':'The two clocks run at the same rate on opposite sides of the rift. The laboratory banks 100 RP from the comparison. The keeper takes the little clock home.',f.target,'frontier')
 }else{
  s.finds.push(f.target);
  logEvent(s,tale.evidence?'A date from Nacre':'The date on the bell',(tale.evidence||'The last departure from Nacre is engraved under the clapper.')+' The signal at '+name+' now counts as one ancient site for the Quarantine Array’s calendar.',f.target,'frontier');
  orionCheck10(s)
 }
 return true
}
function validFrontier13(s){
 if(!Object.hasOwn(s,'frontier'))return true;
 const f=s.frontier,int=Number.isSafeInteger;
 if(!f||typeof f!=='object'||Array.isArray(f)||Object.keys(f).length!==11||
  !['stage','source','target','path','outcome','opened','accepted','arrived','decided','site','court'].every(k=>Object.hasOwn(f,k)))return false;
 const w=int(f.source)&&s.worlds[f.source],time=(t,min)=>int(t)&&t>=min&&t<=s.turn;
 if(!w||!w.sys||w.sys===5||!s.stars[w.sys].known||['Natives','Splinter colony','Nacre'].includes(w.special)||!time(f.opened,2))return false;
 if(f.path===null){
  return f.target===null&&f.accepted===null&&f.arrived===null&&f.site===null&&f.court===null&&
   (f.stage==='offer'&&f.outcome===null&&f.decided===null||
    f.stage==='closed'&&f.outcome==='decline'&&time(f.decided,f.opened))
 }
 const z=int(f.target)&&s.stars[f.target];
 if(!z||!z.scanned||!z.id||z.id===w.sys||z.id===5||!['port','clock'].includes(f.path)||!time(f.accepted,f.opened))return false;
 if(f.path==='port'&&!ferryPort13(s,w.sys))return false;
 if(f.stage==='travel'||f.stage==='reply'){
  return f.outcome===null&&f.site===null&&f.court===null&&f.decided===null&&
   (f.stage==='travel'?f.arrived===null:z.known&&time(f.arrived,f.accepted+1))
 }
 if(!z.known||!time(f.arrived,f.accepted+1)||!time(f.decided,f.arrived))return false;
 if(f.path==='clock')return f.stage==='closed'&&f.site===null&&f.court===null&&
  (f.outcome==='study'||f.outcome==='date'&&s.finds.includes(z.id));
 if(f.outcome==='welcome'){
  if(f.site!==null)return false;
  return f.stage==='waiting'&&f.court===null||f.stage==='closed'&&int(f.court)&&!!s.rivals[f.court]?.firstContact
 }
 return f.stage==='closed'&&f.outcome==='relay'&&f.court===null&&int(f.site)&&z.worlds.includes(f.site)&&
  (s.outposts.includes(f.site)||s.worlds[f.site].owner==='me')
}
