// An original observatory story. The legend, Quarantine Array and possible endings
// come from the supplied manual, PDF pp. 2, 154–156. Costs and narrative are
// local choices. The expedition neither rolls campaign dice nor forces a turn.
function initArchive17(s){
 if(!s.epoch17)return;
 s.archive17={stage:'quiet',origin:null,target:null,opened:null,path:null,departed:null,arrived:null,work:0,heard:null,choice:null,decided:null,partner:null,paid:0,ending:null,closed:null,last:s.turn}
}
function archiveHere17(s,id){return s.ships.some(f=>f.design&&f.to===null&&f.sys===id)}
function archiveNeeded17(a){return a.path==='names'?3:2}
function archivePortal17(s){
 const a=s.archive17;return a&&s.cycle15?.antarans&&a.choice==='bearing'?10:0
}
function archiveTarget17(s){
 const a=s.archive17;
 if(!a)return null;
 return ({plate:a.origin,flight:a.target,listen:a.target,witness:a.target,orbit:5})[a.stage]??null
}
function archiveAction17(s){
 const a=s.archive17;if(!a||s.battle||s.over||s.council?.pending)return false;
 return a.stage==='plate'||a.stage==='witness'||a.stage==='listen'&&!archiveHere17(s,a.target)||a.stage==='orbit'&&archiveHere17(s,5)
}
function archiveBearing17(s,path){
 const a=s.archive17;
 if(a?.stage!=='plate'||!['light','names'].includes(path))return null;
 const ships=s.ships.filter(f=>f.sys===a.origin&&f.to===null&&f.design);
 if(!ships.length)return null;
 // Do not use ownership, treasures or any unobserved planet characteristic.
 // A forecast can use the visible chart, existing surveys and actual routes.
 const sites=[];
 for(const z of s.stars){
  if(!z.id||z.id===5||z.id===a.origin)continue;
  const d=dist(s,a.origin,z.id),r=ships.map(f=>route(s,f.id,z.id)).filter(q=>q.ok).sort((x,y)=>x.turns-y.turns)[0];
  const key=(r?0:10000)+(z.known?500:0)+(s.finds.includes(z.id)?600:0)+(path==='names'?d:Math.abs(4-d));
  sites.push({sys:z.id,key,turns:r?.turns??null,distance:d})
 }
 sites.sort((x,y)=>x.key-y.key||x.sys-y.sys);
 return sites[0]||null
}
function archivePartner17(s,r){return !!r&&r.met&&!r.war&&!r.eliminated16&&!polClosed13(s)}
function archiveDateSites17(a){return a.path==='names'?[a.origin,a.target]:[a.target]}
function archiveOffer17(s,key,id=null){
 const a=s.archive17,fail=why=>({ok:false,why});
 if(!a||s.over||s.battle||s.council?.pending)return fail('Orders are suspended.');
 if(key!=='pact'&&id!==null)return fail('Choose the order again.');
 let price=0,site=null;
 if(a.stage==='plate'&&['names','light'].includes(key)){
  site=archiveBearing17(s,key);price=key==='names'?20:8;
  if(!site)return fail('Return a scout or another designed vessel to the original observatory.');
  if(site.turns===null)return fail('Extend fuel range or connect a nearer port first.')
 }else if(a.stage==='witness'&&['calendar','bearing','pact'].includes(key)){
  if(key==='calendar'&&(!archiveDateSites17(a).some(i=>!s.finds.includes(i))||s.orionOpen))return fail('The dating evidence would add nothing to our charts.');
  if(key==='pact'&&(!Number.isInteger(id)||!archivePartner17(s,s.rivals[id])))return fail('A peaceful embassy must agree to read the register with us.');
  if(key==='bearing'&&a.path!=='light')return fail('The plate has been fixed. A second exposure is impossible.')
 }else if(a.stage==='orbit'&&['museum','return'].includes(key)){
  if(!s.orionOpen)return fail('Obtain clearance from the Quarantine Array first.');
  if(!archiveHere17(s,5))return fail('Bring a scout or another designed vessel to Nacre.');
  if(key==='museum'){price=25;if(!fleetOwnPort(s,5)||ecBlocked14(s,5))return fail('Settle Nacre and secure the port before founding a museum.')}
 }else if(a.stage==='witness'&&key==='home'){
  // Available even after a diplomatic collapse, date discovery or early Nacre.
 }else return fail('The observatory has moved on.');
 if(s.bc<price)return fail('The treasury needs '+price+' BC.');
 return {ok:true,price,site}
}
function archiveLog17(s,title,text,sys){logEvent(s,title,text,sys,'observatory')}
function archiveAct17(s,key,id=null){
 const q=archiveOffer17(s,key,id);if(!q.ok)return false;
 const a=s.archive17;s.bc-=q.price;
 if(a.stage==='plate'){
  a.stage='flight';a.path=key;a.target=q.site.sys;a.departed=s.turn;
  const z=s.stars[a.target];z.scanned=true;
  archiveLog17(s,key==='names'?'Spoken for':'A hollow in the light',key==='names'?'The restorer lifts the names from the edge of the plate. Each is followed by the same destination. A fresh bearing appears on the chart.':'The heat takes the lettering. A much fainter star emerges under the silver. Our navigation team marks a place to measure its parallax.',a.target)
 }else if(a.stage==='witness'){
  a.stage='orbit';a.choice=key;a.decided=s.turn;
  let text='';
  if(key==='calendar'){
   for(const i of archiveDateSites17(a))if(!s.finds.includes(i))s.finds.push(i);
   text='The boarding dates match the old foundry maintenance records. Our archive now has '+s.finds.length+' independent site records. '+(s.finds.length>=2?'A ship at Nacre can decipher the last transmission.':'We need a second site or Hyperspace Communications to decipher the last transmission.');
   orionCheck10(s)
  }else if(key==='pact'){
   const r=s.rivals[id];a.partner=id;r.base=polBound(r.base+8);
   text=r.person+' signs for the '+r.name+'. We each keep a copy. The laboratories will exchange observations for twelve turns of peaceful contact.'
  }else if(key==='bearing'){
   s.rp=Math.min(1e14,s.rp+40);
   text='A second exposure captures the displaced sky. The navigators gain 40 RP.'+(archivePortal17(s)?' A course through the rift reduces the rating required for automatic passage by 10.':' The far side of the rift is sealed in this galaxy.')
  }else{
   s.bc=Math.min(5e13,s.bc+35);
   text='A private observatory buys the glass for 35 BC. The girl’s final unanswered question survives on a copy aboard our ship.'
  }
  archiveLog17(s,'The price of a memory',text,a.target)
 }else{
  a.stage='closed';a.ending=key;a.closed=s.turn;
  if(key==='return'){
   for(const r of s.rivals)if(archivePartner17(s,r))r.base=polBound(r.base+6);
   s.rp=Math.min(1e14,s.rp+30);
   archiveLog17(s,'Postmark from Nacre','The reply leaves on the same carrier as the little girl’s question. On our homeworld a glass plate, sealed for centuries, develops one new line. “I saw it too.” The observatory gains 30 RP. Peaceful embassies gain up to 6 standing.',5)
  }else archiveLog17(s,'The darkroom on Nacre','Under red lamps, children from the new colony develop their first photographs. One keeps a corner clear in case someone answers. The museum earns 3 BC each turn that Nacre remains ours and its port is open.',5)
 }
 return true
}
function advanceArchive17(s){
 const a=s.archive17;if(!a||a.last>=s.turn||s.over)return;
 a.last=s.turn;
 if(a.choice==='pact'&&a.paid<12){
  const r=s.rivals[a.partner];
  if(archivePartner17(s,r)){
   a.paid++;s.rp=Math.min(1e14,s.rp+3);r.rp=Math.min(1e14,r.rp+2);
   if(a.paid===12)archiveLog17(s,'The twelfth envelope','The last annotations arrive from the '+r.name+'. In the margin someone has drawn the night sky from their own homeworld.',a.target)
  }
 }
 if(a.ending==='museum'&&fleetOwnPort(s,5)&&!ecBlocked14(s,5))s.bc=Math.min(5e13,s.bc+3);
 if(a.stage==='quiet'){
  const f=s.ships.find(f=>f.design&&f.to===null&&f.sys!==0&&f.sys!==5&&s.stars[f.sys]?.known&&(s.start!=='Advanced'||f.sys!==1||f.visited>0));
  if(!f)return;
  a.origin=f.sys;a.opened=s.turn;a.stage='plate';
  archiveLog17(s,'A star in the margin','Above '+s.stars[f.sys].name+', '+f.name+' has recovered a glass negative. The star missing from our oldest photograph shines in its margin. Under magnification we can make out a row of tiny signatures.',a.origin)
 }else if(a.stage==='flight'&&s.stars[a.target].known&&archiveHere17(s,a.target)){
  a.stage='listen';a.arrived=s.turn;
  archiveLog17(s,'The listening post','An empty observation hut turns slowly above '+s.stars[a.target].name+'. Leave a vessel here for '+archiveNeeded17(a)+' observations. A second vessel at '+s.stars[a.origin].name+' doubles the rate.',a.target)
 }else if(a.stage==='listen'&&archiveHere17(s,a.target)){
  a.work=Math.min(archiveNeeded17(a),a.work+1+Number(archiveHere17(s,a.origin)));
  if(a.work===archiveNeeded17(a)){
   a.stage='witness';a.heard=s.turn;
   archiveLog17(s,'The last passenger','A child is speaking over the observatory clock. “Will the stars have the same names when we come out?” The voice that answers has been cut from the record.',a.target)
  }
 }
}
function validArchive17(s){
 if(!s.epoch17)return !Object.hasOwn(s,'archive17');
 const a=s.archive17,day=n=>Number.isSafeInteger(n)&&n>=1&&n<=s.turn;
 if(!a||typeof a!=='object'||Array.isArray(a)||Object.keys(a).length!==16||!day(a.last)||(!s.over&&a.last!==s.turn))return false;
 const mutable=['origin','target','opened','path','departed','arrived','heard','choice','decided','partner','ending','closed'];
 if(!mutable.every(k=>Object.hasOwn(a,k))||!Number.isSafeInteger(a.paid)||a.paid<0||a.paid>12||!Number.isSafeInteger(a.work)||a.work<0)return false;
 const index=['quiet','plate','flight','listen','witness','orbit','closed'].indexOf(a.stage);
 if(index<0)return false;
 const sys=i=>Number.isSafeInteger(i)&&i>0&&i!==5&&!!s.stars[i];
 const timeline=[a.opened,a.departed,a.arrived,a.heard,a.decided,a.closed];
 if(timeline.some((t,i)=>i<index?!day(t)||t>a.last||t<(timeline[i-1]||2):t!==null))return false;
 if(index<1)return !a.work&&!a.paid&&mutable.every(k=>a[k]===null);
 if(!sys(a.origin)||!s.stars[a.origin].known)return false;
 if(index<2){if(a.path!==null||a.target!==null)return false}
 else if(!['names','light'].includes(a.path)||!sys(a.target)||a.origin===a.target||!s.stars[a.target].scanned&&!s.stars[a.target].known)return false;
 if(index>=3&&(!s.stars[a.target].known||a.arrived<=a.departed))return false;
 if(index<3&&a.work||index===3&&(a.work>=archiveNeeded17(a)||a.work>2*(a.last-a.arrived))||index>=4&&(a.work!==archiveNeeded17(a)||2*(a.heard-a.arrived)<a.work))return false;
 if(index<5)return a.choice===null&&a.partner===null&&!a.paid&&a.ending===null;
 if(!['pact','calendar','home','bearing'].includes(a.choice)||a.choice==='bearing'&&a.path!=='light'||a.choice==='calendar'&&!archiveDateSites17(a).every(i=>s.finds.includes(i)))return false;
 if(a.choice==='pact'){
  const r=s.rivals[a.partner];
  if(!Number.isInteger(a.partner)||!r?.firstContact||r.firstContact>a.decided||a.paid>a.last-a.decided||polClosed13(s))return false
 }else if(a.partner!==null||a.paid)return false;
 return index===5?a.ending===null:s.orionOpen&&['museum','return'].includes(a.ending)
}
function archiveCoda17(s){
 const a=s.archive17;if(!a||!s.over||a.stage==='quiet')return '';
 const antar=s.over.title==='Relay disconnected',lost=s.over.title==='The last colony';
 if(a.ending==='museum')return lost?'The colony’s last freighter carried the observatory glass out in a case marked SCHOOL SUPPLIES.':'At the museum on Nacre, the first photograph taken after the change of government includes a row of children. They sign it in the margin.';
 if(a.ending==='return')return antar?'On the far side of the rift, the expedition finds an envelope addressed to the observatory. A child has drawn our own sky from memory.':'Years later, people still write messages on glass and leave them in the windows overnight. Occasionally a word appears on the other side.';
 if(a.choice==='pact')return 'The two observatories received '+a.paid+' of twelve envelopes before the war records closed. Each catalogue still lists the other library as a second home.';
 if(a.choice==='bearing'&&antar)return 'Against the light of Drift Relay a lost star reappears. The last exposure was accurate down to the grain of the glass.';
 if(a.choice==='calendar')return 'The first day of the new calendar bears no ruler’s name. In both columns, the date is the one a child once scratched into the edge of a photograph.';
 if(a.choice==='home')return 'The observatory glass turns up at an auction a century later, wrapped in today’s newspaper. A buyer recognises the sky.';
 return a.path==='light'?'The coordinates are precise, but the signatures have gone. The ship that took the photograph is still listed as missing.':'The oldest photograph in the collection still has a second star at its edge. The next keeper inherits the question.'
}
function archiveOpening17(key){
 if(!['plate17','witness17','orion17'].includes(key))return null;
 const s=newGame(1996,'Driftborn','Average','Medium','Average',4,'Average',true,null,false,{events:false,antarans:true,realm:true,epoch:true});
 const ok=b=>{if(!b)throw Error('Observatory opening, turn '+s.turn)};
 ok(sendShip(s,1,1));while(s.turn<12&&s.archive17.stage==='quiet')ok(nextTurn(s));ok(s.archive17.stage==='plate');
 if(key!=='plate17'){
  ok(chooseStudy(s,'range'));ok(archiveAct17(s,'names'));ok(sendShip(s,2,s.archive17.target))
 }
 if(key==='witness17'){
  ok(sendShip(s,3,1));
  while(s.turn<10){if(s.ships.find(f=>f.id===3)?.sys===1)ok(settle(s,3,5));ok(nextTurn(s))}
  ok(s.archive17.stage==='witness')
 }else if(key==='orion17'){
  while(s.turn<48&&!route(s,1,5).ok){if(s.archive17.stage==='witness')ok(archiveAct17(s,'calendar'));ok(nextTurn(s))}
  ok(sendShip(s,1,5));ok(sendShip(s,3,5));
  while(s.ships.some(f=>f.to===5)&&s.turn<60)ok(nextTurn(s));
  ok(s.orionEcho&&archiveHere17(s,5)&&s.ships.some(f=>f.type==='ship'&&f.sys===5))
 }
 ok(validGame(s));return s
}
