// The same channel can be reopened from History, either end of the crossing
// or the arrival window. There is no turn lock and no countdown.
function frontierLink13(sys){
 const f=G.frontier;if(!f)return '';
 const local=Number.isInteger(sys);
 if(local&&(!frontierMark13(G,sys)&&!(G.worlds[f.source].sys===sys&&['travel','reply','waiting'].includes(f.stage))))return '';
 const tale=frontierTale13(G),label={offer:tale.title,travel:tale.bearing||'Ferry signal',reply:tale.reply,waiting:'Open frequency',closed:tale.opening?tale.title:'Ferry record'}[f.stage];
 return btn(label,'openFrontier13()',f.stage==='offer'||f.stage==='reply'?'ferryLink13 gold':'ferryLink13',false,'Open '+tale.title)
}
function ferryVessel13(){
 // Lit habitat rings, engine baffles and the registry lamp.
 const rings=[56,79,102].map(x=>'<g transform="translate('+x+' 47)"><ellipse rx="12" ry="29" fill="none" stroke="#0c192a" stroke-width="9"/><ellipse rx="12" ry="29" fill="none" stroke="#718a9c" stroke-width="5"/><path d="M-12 0A12 29 0 0 1 12 0" fill="none" stroke="#dcc8a1" stroke-width="3"/><path d="M-10 -13Q-7 -32 4 -27" stroke="#f9edc8" stroke-width="2" fill="none"/><path d="M0 -26V25" stroke="#b1bec0" stroke-width="2"/></g>').join('');
 return '<svg viewBox="0 0 190 95" aria-hidden="true"><g transform="rotate(-11 92 46)">'+rings+
 '<path fill="#567c96" stroke="#0c1726" stroke-width="2" d="M19 31L43 36 45 42 116 40 134 31 158 35 175 46 162 54 131 57 115 52 48 53 39 59 19 63 23 50 14 47 23 44Z"/>'+
 '<path fill="#ccbb92" d="M19 31L43 36 45 42 116 40 134 31 158 35 164 39 141 36 117 45 41 46 29 41Z"/>'+
 '<path fill="#1d334b" d="M22 53L111 49 164 49 158 54 129 56 114 52 46 53 40 59 20 62Z"/>'+
 '<path d="M28 34L24 43M20 53L17 61M18 45V49" stroke="#80f4fb" stroke-width="4"/>'+
 '<path d="M49 46H116M130 42H158" stroke="#ffdf88" stroke-width="2.4" stroke-dasharray="3 4"/>'+
 '<path d="M136 32L132 21M157 42L184 41" stroke="#b5bac7" stroke-width="1.5"/><circle cx="132" cy="21" r="2.3" fill="#ff977b"/></g></svg>'
}
function ferryExpansion13(sys){
 const fuel=fuelRange(G);
 return G.stars.filter(z=>!z.known&&dist(G,z.id,sys)<=fuel+1e-8&&fleetNearest(G,z.id).reach>fuel+1e-8).length
}
function ferryDispatch13(sys){
 const z=G.stars[sys],incoming=G.ships.filter(f=>f.to===sys);
 const ships=availableShips10(sys).sort(([a,x],[b,y])=>Number(a.type!=='scout')-Number(b.type!=='scout')||x.turns-y.turns);
 const hdr=esc(z.spectral)+' star · '+esc(nearest10(sys))+' · '+esc(displayRange11(fuelRange(G)))+' pc ordinary range';
 const record=incoming.map(f=>btn(f.name+' · '+fxETA(f.left)+' remaining','openShip('+f.id+')')).join('');
 const orders=ships.slice(0,3).map(([f,r])=>btn('Send '+f.name+' · '+fxETA(r.turns),'sendHere10('+f.id+','+sys+')',f.type==='scout'?'gold':'',false,dockShipLabel(f)+' from '+G.stars[f.sys].name+(r.worm?' by wormhole':''))).join('');
 const explain=ferryHere13(G,sys)?'Our crew is already in orbit. The next watch will check the signal.':'A closer colony, an outpost or better fuel cells can extend your reach. Check current ship orders in Fleets.';
 return '<div class="ferryCourse13 box"><strong>'+esc(z.name)+'</strong><span class="aqua">'+hdr+'</span><div class="barrow">'+(record+orders||'<span class="sub">'+esc(explain)+'</span>')+btn('Fleets','openFleets()')+'</div></div>'
}
function ferryChoose13(key){
 if(!frontierAct13(G,key))return toast(ferryOrder13(G,key).why||'Transmission unavailable.');
 const f=G.frontier;
 sel10=f.target??G.worlds[f.source].sys;target10=null;refreshMap();chime10('survey');
 if(f.outcome==='decline')dismiss();else openFrontier13()
}
function openFrontier13(){
 const f=G.frontier;if(!f||G.battle)return;
 const w=G.worlds[f.source],z=G.stars[f.target],port=f.path==='port',tale=frontierTale13(G);
 const choice=(key,title,details)=>{
  const t=ferryOrder13(G,key);
  return '<section class="box">'+btn(title+(t.cost?' · '+t.cost+' BC':''),"ferryChoose13('"+key+"')",'active',!t.ok,t.why)+'<div>'+esc(details)+'</div>'+(!t.ok?'<small>'+esc(t.why)+'</small>':'')+'</section>'
 };
 const range=sys=>{const n=ferryExpansion13(sys);return n?' Adds '+n+' uncharted '+(n===1?'star':'stars')+' to ordinary range.':' Extends the network for refuelling and diplomatic contact.'};
 let heading,quote,story,content='',nav='';
 if(f.stage==='offer'){
  const existing=ferryPort13(G,w.sys);
  if(tale.opening){
   heading=tale.ref.name+' · '+(tale.key==='wreck'?tale.ref.mineral+' minerals':tale.ref.size+' world');
   quote=tale.quote;story=tale.opening;
   content='<div class="ferryChoices13">'+
    choice('port',existing?'Use the local port':tale.portTitle,tale.portHelp+(existing?' Your existing port is sufficient.':' Establish an outpost on '+w.name+'.'+range(w.sys)))+
    choice('clock',tale.clockTitle,tale.clockHelp)+'</div>';
   nav=btn('Leave it untouched',"ferryChoose13('decline')",'',!ferryOrder13(G,'decline').ok,'Close this story permanently without spending credits.')
  }else{
  heading='A light over '+w.name;quote='“We set both clocks before we lost sight of '+G.stars[0].name+'. This morning ours struck thirteen.”';
  story='Two ships left home under sail centuries ago. Eleven families still live aboard the Night Ferry. Their keeper, Ina, thinks her sister ship is calling. The ferry has one working receiver.';
  content='<div class="ferryChoices13">'+
   choice('port',existing?'Hire the ferry crew':'Charter a port',existing?'Connect the receiver to your local port and follow the sister ship’s signal. No second outpost is built.':'Let the families build a refuelling outpost on '+w.name+' and trace the call. No ship is consumed.'+range(w.sys))+
   choice('clock','Borrow the clock','Take a bearing from the missing hour. Your scientists can follow the signal and examine its connection to Nacre. The ferry stays independent.')+'</div>';
  nav=btn('Keep the ferry secret',"ferryChoose13('decline')",'',!ferryOrder13(G,'decline').ok,'Close this story permanently without spending credits.');
  }
 }else if(f.stage==='travel'){
  heading='A bearing for '+z.name;quote=port?'“When they answer, ask if the orchard took.”':'“We had twelve bells. Where did the other one come from?”';
  story=(port?'The keeper’s watch is open at '+G.stars[w.sys].name+'.':'The tuning key is aboard the survey fleet.')+' A signal from '+z.name+' matches the clock. A ship must enter orbit to find its source.';
  if(tale.opening){quote=tale.flightQuote;story=(port?tale.portTrace:tale.trace)+' '+(port?tale.call:tale.find)}
  content=ferryDispatch13(z.id)
 }else if(f.stage==='reply'){
  heading='The thirteenth bell';quote=port?'“Tell Ina the first harvest was small. We kept the seeds.”':'“That bell is older than either ship.”';
  story=port?'Our pilot finds an orchard growing inside a drifting glasshouse at '+z.name+'. The other families moved on. A transmitter reads out the names of the ships that carried them.':'A bell sealed in a stone at '+z.name+' answers the borrowed clock. A date is engraved inside in the script of Nacre. Removing the clapper for study will erase the inscription.';
  if(tale.opening){heading=tale.reply+' · '+z.name;quote=port?tale.quotePort:tale.quoteClock;story=port?tale.portReply:tale.clockReply}
  if(port){
   const r=ferryCourt13(G),berth=ferryBerth13(G,z.id);
   content='<div class="ferryChoices13">'+choice('welcome',tale.send||'Broadcast the names',r?'Include a greeting for the '+r.name+'. Their attitude improves by up to 12.':'Send the recording to the first embassy in range. Its attitude will improve by up to 12. No contact is forced.')+
    choice('relay','Light a second port',berth?'Fund another ordinary outpost at '+berth.name+'.'+range(z.id):'The second port needs an unoccupied world.')+'</div>'
  }else{
   content='<div class="ferryChoices13">'+choice('date',tale.preserve||'Preserve the inscription','Count this system as one of the two ancient sites needed to decipher the last transmission. You still need a ship at Nacre.')+
    choice('study',tale.study||'Examine the mechanism','Bank 100 RP for your current or next research project. Breakthroughs are checked on the next research turn.')+'</div>'
  }
 }else{
  const last=G.log.find(e=>e.kind==='frontier');
  const outcome={welcome:f.stage==='waiting'?'The greeting will pass to the first embassy within diplomatic range. A port or better fuel cells can bring it closer.':'The '+(G.rivals[f.court]?.name||'first embassy')+' received the names.',relay:'A second refuelling point opened at '+(G.worlds[f.site]?.name||z?.name)+'.',date:'An ancient site was recorded at '+z?.name+'.',study:'A comparison of the clocks yielded 100 RP.',decline:'By agreement the ferry stays off public charts.'};
  heading=last?.title||'The keeper’s log';quote=f.outcome==='decline'?'“Safe passage.”':f.stage==='waiting'?'“Leave the channel open.”':'“We can wind our own clock from here.”';
  if(tale.opening){
   heading=last?.title||tale.title;
   if(f.stage==='closed'&&f.outcome!=='decline')quote=tale.end;
   outcome.decline=tale.silent;outcome.study=tale.reward+' The laboratory banked 100 RP.';
   if(f.court!==null)outcome.welcome='The '+G.rivals[f.court].name+' received '+tale.cargo+'.'
  }
  story=last?.text||outcome[f.outcome];
  if(f.stage==='waiting')content='<p class="sub">Diplomatic contact requires a colony or an outpost within ordinary fuel range of a foreign settlement. Extra tanks on a ship only extend its voyage.</p>';
  if(f.outcome==='welcome'&&f.court!==null&&G.rivals[f.court].met)nav=btn('Audience','openAudience('+f.court+')','gold');
  if(f.outcome==='study')nav=btn('Research','openResearch()','gold');
  if(f.outcome==='date'&&G.stars[5].known)nav=btn('Nacre','openSystem(5)','gold')
 }
 const sys=z?.id??w.sys;
 const badge=tale.key==='moon'?'<svg viewBox="0 0 190 95" aria-hidden="true"><g transform="rotate(-16 95 45)"><ellipse cx="95" cy="42" rx="86" ry="21" fill="none" stroke="#85e2ef" stroke-width="1.2" stroke-dasharray="5 4"/><circle cx="22" cy="31" r="10" fill="#31475c" stroke="#f3e5b1"/><path d="M21 22Q10 33 22 41A10 10 0 0 1 21 22" fill="#ffda80"/><path d="M34 57h9m-4 -5v10m91 -1h8m-4 -4v8" stroke="#fff3a3" stroke-width="2.8"/></g></svg>':ferryVessel13();
 const art=tale.key==='night'?chapter25(1,'ferryPicture25'):'<div class="ferryArt13 '+tale.key+'13">'+planetIcon(tale.ref||w,110)+badge+'</div>';
 show(tale.title,'<div class="ferryScene13">'+art+'<div><h3>'+esc(heading)+'</h3><p>'+esc(story)+'</p><q>'+esc(quote)+'</q></div></div>'+
  content+'<div class="barrow ferryNav13">'+btn('Star map','focusStar('+sys+')')+
  btn(G.stars[w.sys].name,'openSystem('+w.sys+','+w.id+')')+(z?btn(z.name+' system','openSystem('+sys+')'):'')+nav+
  (f.stage==='offer'||f.stage==='reply'?btn('Decide later','dismiss()'):'')+'</div>',
  w.name+'  /  SD '+sd10()+'  /  Treasury '+G.bc+' BC')
}
