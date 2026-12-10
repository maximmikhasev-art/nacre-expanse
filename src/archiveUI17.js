function archiveLink17(sys=null){
 const a=G.archive17;if(!a)return '';
 if(sys!==null&&![a.origin,a.target,archiveTarget17(G),a.stage==='closed'?5:null].includes(sys))return '';
 return btn(a.stage==='quiet'?'Observatory':a.stage==='closed'?'Observatory record':'Observatory · '+archiveTitle17(a),'openArchive17()',archiveAction17(G)?'gold':'',false,'Read the surviving plate and follow its bearing')
}
function archiveMarkUI17(){
 const id=archiveTarget17(G);if(id===null)return '';
 return '<span aria-hidden="true" class="obsMark17'+(archiveAction17(G)?' ready17':'')+'" style="'+at10(G.stars[id])+'"></span>'
}
function archiveCodaUI17(){
 const text=archiveCoda17(G);
 return text?'<div class="obsCoda17"><small>OBSERVATORY &nbsp; / &nbsp; POSTSCRIPT</small><p>'+esc(text)+'</p></div>':''
}
function archiveTitle17(a){
 return ({quiet:'The old photograph',plate:'A star in the margin',flight:'A second sky',listen:'The listening post',witness:'The last passenger',orbit:'The return address',closed:a.ending==='museum'?'The darkroom on Nacre':'Postmark from Nacre'})[a.stage]
}
function archiveOrder17(key,id=null){
 if(!archiveAct17(G,key,id))return toast(archiveOffer17(G,key,id).why||'Check the observatory first.');
 refreshMap();save10();chime10('land');openArchive17()
}
function archiveSend17(id,to){
 const ship=G.ships.find(f=>f.id===id);
 if(!ship?.design||ship.to!==null||ship.plan||![archiveTarget17(G),G.archive17?.origin].includes(to)||!sendShip(G,id,to))return toast('Review the current course in Fleets.');
 save10();refreshMap();openArchive17()
}
function obsPlate17(a){
 // Project actual chart positions onto a glass plate. Decorative scratches and
 // reticles are separate from the plotted endpoints.
 const pt=i=>[12+G.stars[i].x*8.8,7+G.stars[i].y*7.6];
 const id=archiveTarget17(G)??(a.stage==='closed'?5:null);
 const points=[...new Set([0,a.origin,a.target,id].filter(Number.isInteger))];
 const trail=points.map(i=>pt(i).join(',')).join(' ');
 const dots=G.stars.map(z=>{const [x,y]=pt(z.id);return '<circle cx="'+x+'" cy="'+y+'" r="'+(z.known?1.55:1.05)+'" fill="'+(z.known?'#b3ecfe':'#708da9')+'"/>'}).join('');
 const marks=points.map(i=>{
  const [x,y]=pt(i);
  return '<g transform="translate('+x+' '+y+')" stroke="'+(i===id?'#ffcc79':'#74e2ed')+'" fill="none"><circle r="5.3"/>'+(i===id?'<path d="M-12 0h5M12 0h-5M0-12v5M0 12v-5"/>':'')+'</g>'
 }).join('');
 return '<figure><svg viewBox="0 0 272 153" role="img" aria-label="Observatory plate using current star positions"><path d="M7 16V7h9M256 7h9v9M7 137v9h9M265 137v9h-9" fill="none" stroke="#85a6ba"/>'+dots+'<polyline points="'+trail+'" stroke="#97e4ed" stroke-width="1.1" stroke-dasharray="3 3" fill="none"/>'+marks+'</svg><figcaption>'+points.map(i=>esc(i===5?'Nacre':G.stars[i].name)).join(' &nbsp;·&nbsp; ')+'</figcaption></figure>'
}
function obsFlights17(sys){
 const here=orbit11(G,sys).ships,coming=G.ships.filter(f=>f.design&&f.to===sys);
 const idle=availableShips10(sys).filter(([f])=>f.design&&!f.plan);
 const onSite=here.map(f=>btn(f.name+' · In orbit','openShip('+f.id+')','active')).join('');
 const incoming=coming.map(f=>btn(f.name+' · '+fxETA(f.left),'openShip('+f.id+')')).join('');
 const send=idle.map(([f,r])=>btn('Send '+f.name+' · '+fxETA(r.turns),'archiveSend17('+f.id+','+sys+')','',!!G.council?.pending||!!G.over||!!G.battle,'Depart from '+G.stars[f.sys].name)).join('');
 const noRoute=!(coming.length||here.length||idle.length);
 return '<div class="obsFlight17"><div class="obsLine17"><b>'+esc(sys===5?'Nacre':G.stars[sys].name)+'</b>'+btn('Locate','focusStar('+sys+')')+btn('System','openSystem('+sys+')')+'</div><div class="barrow">'+onSite+incoming+send+'</div>'+(noRoute?'<small>No idle scout can reach this bearing. Extend range, establish a nearer port or free a ship from its route.</small>':'')+'</div>'
}
function obsOffer17(key,label,body,id=null){
 const q=archiveOffer17(G,key,id),go="archiveOrder17('"+key+"'"+(id===null?'':','+id)+")";
 return '<article>'+btn(label,go,'active',!q.ok,q.why||'Confirm this choice')+'<p>'+esc(body)+'</p>'+(!q.ok?'<small>'+esc(q.why)+'</small>':'')+'</article>'
}
function openArchive17(){
 const a=G.archive17;if(!a)return;
 const origin=G.stars[a.origin]?.name||'',target=G.stars[a.target]?.name||'',names=a.path==='names';
 let story='',quote='',choices='',panel='',tail='';
 if(a.stage==='quiet'){
  story='The astronomer holds two photographs to the lamp. Both show the sky over '+G.worlds[0].name+'. In the older one there is an extra point of light.';
  quote='“A flaw in the glass, perhaps. I should like to see it from a second sun.”';
  panel='<p>Send a scout to survey another star. A visiting ship can carry one of our old plates for comparison.</p><div class="barrow">'+btn('Explore','openRoutes13()')+btn('Shipyard','openBuild(0)')+'</div>'
 }else if(a.stage==='plate'){
  story='Above '+origin+', a survey crew found a glass plate in the drawer of a deserted observatory. Our missing star shines at the edge. Someone has scratched a list of passengers into the silver beside it.';
  quote='“The last signature is in a child’s hand. There is only one plate.”';
  choices=obsOffer17('names','Save the names · 20 BC','Fix the glass. Three observations at a second star will recover two dated records, enough to read the last Nacre transmission. You lose the faint image underneath.')+
   obsOffer17('light','Expose the glass · 8 BC','Erase the names. Two observations can recover a single date or reveal a shorter passage to Drift Relay. The exposure cannot be undone.');
  if(!archiveHere17(G,a.origin))panel=obsFlights17(a.origin)
 }else if(a.stage==='flight'||a.stage==='listen'){
  story=a.stage==='flight'?(names?'One destination follows every name. An unnamed station in orbit at '+target+' exchanged messages with the observatory at '+origin+'.':'The names curl away like smoke. Two images of '+target+' appear in the same patch of silver, taken a century apart.'):'The hut above '+target+' is as small as a railway carriage. Its telescope has followed the same speck of darkness every night since the Nacre surveyors left.';
  quote=a.stage==='flight'?'“If we move the telescope far enough, the two skies will separate.”':'“It’s a passenger list. Listen between the names. Someone is trying to ask a question.”';
  const at=archiveHere17(G,a.target),twice=archiveHere17(G,a.origin),n=archiveNeeded17(a);
  panel='<div class="obsListen17"><b>'+a.work+' / '+n+' observations</b><span>'+(a.stage==='flight'?'Awaiting arrival':!at?'Paused · station unattended':twice?'Two per turn':'One per turn')+'</span></div><p>Leave a scout or another designed vessel at '+esc(target)+' after arrival. A second vessel at '+esc(origin)+' doubles the rate. You keep any observations already made if the ships leave.</p>'+obsFlights17(a.target)+(twice?'':'<details><summary>Second observing site · '+esc(origin)+'</summary>'+obsFlights17(a.origin)+'</details>')
 }else if(a.stage==='witness'){
  story=names?'The register lists two maintenance engineers on the same passage. The final entry reads “Admitted together”. From beneath the clock comes a small, indignant voice.':'The second exposure shows a ship entering the vanished sky. We have lost the names, but a few seconds of speech survive in the station clock.';
  quote='“Will the stars have the same names when we come out?”';
  const n=archiveDateSites17(a).filter(i=>!G.finds.includes(i)).length;
  choices=obsOffer17('calendar','Date the passage','Add '+n+' new site record'+(n===1?'':'s')+' to the foundry maintenance records. '+(G.finds.length+n>=2?'A ship above Nacre can decipher the last transmission.':'You need a second site or Hyperspace Communications.'))+
   (names?'':obsOffer17('bearing','Trace the crossing','Recover 40 RP.'+(G.cycle15.antarans?' Lower the fleet rating for quick passage to Drift Relay by 10.':' Scatter travel is disabled in this galaxy.')))+
   obsOffer17('home','Sell the plate · +35 BC','Let a private observatory keep the original. A copy of the child’s question remains on board.');
  const eligible=G.rivals.filter(r=>archivePartner17(G,r));
  if(eligible.length)choices+=eligible.map(r=>obsOffer17('pact','Share with '+r.name,'Up to +8 standing. For twelve turns of peaceful contact, our labs gain 3 RP per turn and theirs gain 2. A broken link pauses the exchange.',r.id)).join('');
  else panel='<small>'+esc(polClosed13(G)?'Our government cannot sign a joint study.':'A peaceful embassy would let you offer a joint study. The record can wait here until you make contact.')+'</small>'
 }else if(a.stage==='orbit'){
  const r=G.rivals[a.partner];
  story=({calendar:'The child’s departure date is the last one common to the old calendars.',bearing:'Our pilots now know where the sky went. The child’s voice survives on a spare reel.',pact:'Two teams of translators agree that the passenger addressed her question to the keeper of Nacre.',home:'The glass is in private hands, but someone has copied the ship’s return address.'})[a.choice];
  quote=G.orionOpen?'“We saved the reply. There was no one here to send it.”':'“The address on the envelope is the single green world beneath the Quarantine Array.”';
  if(r)tail='<div class="obsLine17"><b>'+esc(r.name)+' · '+a.paid+' / 12 exchanges</b><span>'+(a.paid===12?'Complete':r.eliminated16?'Embassy lost':archivePartner17(G,r)?'+3 RP next turn':'Paused')+'</span></div>';
  if(archivePortal17(G))tail+='<p>Rift bearing · −10 to the rating required for quick resolution at a completed Containment Link.</p>';
  panel=obsFlights17(5);
  if(!G.orionOpen)panel+='<div class="barrow">'+btn('Contact Quarantine Array','openGuardian11()','gold',!archiveHere17(G,5))+btn('Research','openResearch()')+'</div>';
  else choices=obsOffer17('return','Send the answer','Transmit across the old delay. Add 30 RP and up to 6 standing at each peaceful embassy.')+obsOffer17('museum','Found a museum · 25 BC','Settle Nacre and open the darkroom to the public. Earn 3 BC each turn while the colony and port are secure.')
 }else{
  story=a.ending==='museum'?'Children from the Nacre colony develop photographs in the old darkroom. Every picture has a blank corner in case somebody writes back.':'The answer goes out over the carrier that brought the question. At home a glass plate held under seal for centuries develops a new line of handwriting.';
  quote=a.ending==='museum'?'“Do you think they can see us from their side?”':'“I saw it too.”';
  if(a.ending==='museum')tail='<p>'+(!fleetOwnPort(G,5)||ecBlocked14(G,5)?'Museum closed · restore control of the port.':'Museum open · 3 BC at the end of each turn.')+'</p>';
  if(a.choice==='pact')tail+='<p>'+esc(G.rivals[a.partner].name)+' · '+a.paid+' / 12 exchanges delivered.</p>'
 }
 const log=G.log.filter(e=>e.kind==='observatory').map(e=>'<div><b>'+sd10(e.turn)+' · '+esc(e.title)+'</b><p>'+esc(e.text)+'</p></div>').join('');
 const section='<div class="obs17">'+chapter25(a.stage==='orbit'?2:0,'chapterWide25')+'<div class="obsHero17">'+obsPlate17(a)+'<div><p>'+esc(story)+'</p><blockquote>'+esc(quote)+'</blockquote></div></div>'+tail+(choices?'<div class="obsChoices17">'+choices+'</div><small>Choose one. You can leave the observatory and decide later.</small>':'')+panel+
 (log?'<details><summary>Observatory journal</summary>'+log+'</details>':'')+'<div class="barrow">'+btn('Star map','dismiss()')+btn('Fleets','openFleets()')+btn('News','openNews15()')+'</div></div>';
 show(archiveTitle17(a),section,'Observatory  /  '+sd10()+'  /  '+G.bc+' BC')
}
