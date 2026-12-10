const chapterScenes18=[
 ['relic18','At the Foundry','Nacre · Turn 54','Your fleet has reached the Quarantine Array. The colony ship is waiting. Win passage to recover the ancient designs and decide whether to make room for Captain Sen.'],
 ['prize18','A ship from the rift','Neris · Turn 21','A Scatter ship lies in the repair dock. Keep a working vessel or give the laboratory one chance to learn its secrets.'],
 ['armada18','The divided watch','Foylight and Serae · Turn 9','Two Osseth fleets have separated. Your homeworld and their capital are both contested. Decide which report to answer first.'],
 ['culture18','The archivist’s petition','Caul Light · Turn 7','The Aeclan archivists ask to visit. Choose a research exchange or commission a survey. Your promise will matter at the next audience.'],
 ['pledge18','Seven empty chairs','Darsen · Turn 14','Seven delegations have returned home. Ask them for votes while your state visits are still fresh in their memories.'],
 ['ballot18','The deciding session','Systems Assembly · Turn 41','The nominees have been announced. Find out which delegations kept the promises made on Darsen and decide how to cast your votes.'],
 ['ground18','Two worlds at Caul Light','Caul Light · Turn 17','Your transports have arrived. The two worlds share an orbit but their garrisons are different. Consider which community to approach.'],
 ['accord18','The last signature','Vennor I · Turn '+dispatches18.accord18.turn,'The Orris hold one inhabited world. You can accept a transfer of government with its population intact or continue the war.'],
 ['codex18','A world of our own','Caul Light · Turn 96','The engineers can turn a gas giant into a habitable planet. Inspect the orbit, construction time and competing uses for the yard.'],
 ['gate18','The far shore','Caul Light Prime · Turn '+dispatches18.gate18.turn,'A generation after the early voyages, your fleet carries the inheritance of Nacre. Inspect the ancient systems or take command of the expedition to Drift Relay.']
];
function sceneArt18(k){return racePortrait(({relic18:'Nacre',prize18:'Scatter',armada18:'Osseth',culture18:'Aeclan',pledge18:'Orvete',ballot18:'Orvete',ground18:'Talve',accord18:'Orris',codex18:'Aeclan',gate18:'Scatter'})[k],82)}
function showChapter18(k){
 switch(k){
  case 'armada18':focusStar(8);return openArmada18(2);
  case 'relic18':focusStar(5);return openRelic18();
  case 'prize18':focusStar(0);return openRelic18();
  case 'culture18':return openCulture18(1);
  case 'pledge18':return openCulture18(0);
  case 'ballot18':return openCouncil();
  case 'codex18':return openCodex18('planet');
  case 'ground18':focusStar(7);return openGround18(15);
  case 'gate18':focusStar(0);return openPortal(0);
  case 'accord18':focusStar(1);return reviewAccord18(0)
 }
}
function reviewAccord18(id){
 const q=capitulation18(G,id);if(!q||q.reason)return openStrategy18();
 const w=G.worlds[q.wid],r=G.rivals[id],last=G.rivals.filter(v=>!v.eliminated16).length===1;
 const terms=q.worlds?'The remaining governors accept a coordinated transfer of civil authority.':
  '“Our last governor will sign if the people can stay on their world.”';
 const place=q.worlds?'their '+q.worlds.length+' colonies':esc(w.name);
 const territory=q.worlds?'<details><summary>Colonies covered by the surrender</summary><ul>'+q.worlds.map(wid=>'<li>'+esc(G.worlds[wid].name)+' · '+ecPop(r.pops[wid])+'</li>').join('')+'</ul></details>':'';
 show('Terms of surrender','<div class="strategy18"><div class="dais18">'+racePortrait(r.race,116)+'<div><small>'+esc(r.person)+' · '+esc(w.name)+'</small><h3>“Let our people stay.”</h3><p>'+terms+'</p></div></div><div class="dispatch18"><h3>Transfer civil authority</h3><p>All '+(q.pop/1000).toFixed(3)+' million residents remain on '+place+'. The empire leaves the Council, and surviving industries change hands.</p>'+territory+'<p>'+(last?'This is the last independent government. Acceptance ends the campaign.':'Other governments retain their independence.')+'</p><div class="barrow">'+btn('Accept surrender','ratify18('+id+')','gold')+btn('Review colony','openSystem('+w.sys+','+w.id+')')+btn('Return to map','dismiss()')+'</div></div></div>','Council of ministers');
}
function ratify18(id){
 if(!signAccord18(G,id))return toast('The terms have changed. Review the latest report.');
 refreshMap();if(G.over)return doTurn10();openStrategy18()
}
function activateSignal18(id){
 if(!relayOrder18(G,id))return toast('This station cannot begin a watch.');
 refreshMap();openStrategy18()
}
function openStrategy18(){
 if(!G.horizon18)return openMenu();
 const s=G,q=politicalForecast18(s),rivals=s.rivals.filter(r=>!r.eliminated16),known=rivals.filter(r=>r.met),live=s.strategy18.signal;
 const p=s.colonies.find(c=>c.built.includes('portal')),fleet=p&&portalStats11(s,p.id);
 const seats=q.seats.map((v,i)=>{
  const r=v.id==='me'?null:s.rivals[v.id],visible=!r||r.met||s.council.pending||s.council.previous;
  const state=!r?'Our delegation':!visible?'Unidentified':r.war?'At war':cultureEndorsement18(s,r)?'Pledged':r.ally?'Allied':r.pact?'Non-aggression':r.met?'In contact':'Out of range';
  return '<div class="delegation18">'+(visible?racePortrait(r?r.race:s.race,40):'<i>?</i>')+'<div><b>'+esc(!visible?'Unknown government':r?r.name:empireName13(s))+'</b><small>'+state+'</small></div><strong>'+(visible?v.votes:'—')+'</strong>'+(r?.met?btn('Audience','openAudience('+r.id+')'):btn('Council','openCouncil()'))+'</div>'
 }).join('');
 const charter=known.filter(r=>r.war).map(r=>{
   const a=capitulation18(s,r.id);if(!a)return '';
   const proposal=a.worlds?'The remaining governors offer to transfer '+a.worlds.length+' colonies.':'The remaining governor is prepared to surrender the last colony.';
   return '<div class="dispatch18"><b>'+esc(r.name)+'</b><p>'+esc(a.reason||proposal)+'</p>'+(!a.reason?btn('Review terms','reviewAccord18('+r.id+')','gold'):'')+'</div>'
 }).join('');
 const contact='<div class="dispatch18"><h3>Listening stations</h3>'+(live?'<p>'+esc(s.worlds[live.wid].name)+' is receiving on an open frequency through turn '+live.until+'.</p>':'<p>A nearby survey vessel can answer a hail. For 20 BC a colony can extend reception by four parsecs for eight turns. Contact lapses when the ship leaves unless ports are in range.</p>'+(s.tech.includes('scanner')?'<div class="barrow"><select aria-label="Colony for listening watch" id="station18">'+s.colonies.map(c=>'<option value="'+c.id+'">'+esc(s.worlds[c.id].name)+'</option>').join('')+'</select>'+btn('Begin watch · 20 BC',"activateSignal18(+el10('station18').value)",'',s.bc<20||!squadFree15(s))+'</div>':'<small>Research the Space Scanner to open a watch.</small>'))+'</div>';
 const council=s.council.pending?'The Council is waiting for your vote.':rivals.length<2?'At least three governments are required to convene the Council.':q.settled<q.threshold?'The Council first convenes when '+q.threshold+' systems are settled. '+q.settled+' are inhabited now.':s.council.next>s.turn?'The Council can reconvene on turn '+s.council.next+'.':'Delegates are gathering for the next session.';
 const corridor=!s.cycle15.antarans?'Scatter contact was disabled at the foundation of this empire.':p?'The Containment Link at '+esc(s.worlds[p.id].name)+' has '+fleet.ships.length+' ships in orbit. A successful expedition at the Drift Relay can end the campaign.':s.tech.includes('portal')?'The Containment Link is available for construction. Its expedition departs from that colony.':'The engineers still need the Containment Link. Follow its field in the technology tree.';
 const legend=s.balance19&&!s.orionOpen?'The Quarantine Array still guards the Nacre Foundry. Its defeat opens the ancient archive.':!s.stars[5].known?'Fragments in survey records describe an old guardian. A new expedition may put Nacre on the chart.':s.orionOpen?(s.relic18.orion?.way==='fleet'?'The Quarantine Array fell. '+s.relic18.known.length+' exotic patterns are held in the archive.':'The Quarantine Array recognised our message. A peaceful passage left its ancient ship intact.'):'A silent vessel still guards Nacre. An answer to its signal and a fleet encounter lead to different discoveries.';
 show('Strategic review','<div class="strategy18"><div class="dais18">'+racePortrait(s.race,84)+'<div><small>Imperial audience &nbsp; / &nbsp; Turn '+s.turn+'</small><h3>'+esc(s.cycle15.ruler)+' · '+esc(s.stars[0].name)+'</h3><p>'+known.length+' of '+rivals.length+' other governments in contact. '+s.colonies.length+' colonies report to the capital.</p></div></div><div class="barrow">'+(s.balance19?btn(s.balance19.warning?'Frontier claim':'Fleet readiness','openWatch19()','gold'):'')+btn('Foreign fleets','openArmada18()','active')+btn('State visits','openCulture18()')+btn('Ground forces','openGround18()')+btn('Applications','openCodex18()')+btn('Ancient technology','openRelic18()')+'</div><div class="strategyCols18"><div><div class="dispatch18"><small>Systems Assembly</small>'+(s.balance19?'<p class="aqua">'+(s.balance19.warning?esc(s.rivals[s.balance19.warning.id].race+' claims '+s.worlds[s.balance19.warning.wid].name+' on turn '+s.balance19.warning.due+'. Station ships totalling 6 rating there or secure a pact. '):'')+'Fleet rating '+defence19(s)+' · Delegations weigh long-standing ties, visits, rival alliances and security. No vote is guaranteed.</p>':'')+'<h3>'+q.own+' votes in our delegation</h3><p>'+council+'</p><p>'+(!s.council.pending&&rivals.length>1?'The two largest delegations stand. A vote today would require '+q.needed+' of '+q.total+' votes. '+(q.nominee?'We are among the current nominees.':'Our population is too small for nomination.'):'A nominee needs two thirds of all votes, including abstentions.')+'</p>'+seats+'<div class="barrow">'+btn('Council chamber','openCouncil()','gold')+btn('Negotiate','openRaces()')+'</div></div>'+contact+'</div><div><div class="dispatch18"><small>Nacre and Drift Relay</small><h3>The other side of the rift</h3><p>'+legend+'</p><div class="barrow">'+btn('Observatory','openArchive17()')+btn('Nacre archive','openRelic18()')+'</div><p>'+corridor+'</p>'+(p?btn('Review expedition','openPortal('+p.id+')','gold'):s.cycle15.antarans?btn('Technology tree','openTechnology16(\'portal\')'):'')+'</div><div class="dispatch18"><small>Sovereignty</small><h3>'+rivals.length+' independent rival'+(rivals.length===1?'':'s')+'</h3><p>The last government standing rules the galaxy. A weakened government can transfer its last colony if you already govern a former holding, have at least twice its population and command its orbit.</p>'+(s.opponents===1?'<p>In this adaptation two allied founding empires may also sign a Charter of Union.</p>':'')+'<div class="barrow">'+btn('Planetary campaigns','openRealms16()')+btn('Borders','openBorder14()')+'</div></div>'+charter+'</div></div></div>','Empire · '+s.difficulty,true)
}
function openWatch19(slot=2){
 const s=G,warning=s.balance19?.warning,ledger=economy(s),d=dockTemplate(s,slot);
 const shelter=s.colonies.map(c=>({c,y:ledger.rows[c.id],w:s.worlds[c.id]})).sort((a,b)=>b.y.pp-a.y.pp);
 let issue='';
 if(warning){
  const r=s.rivals[warning.id],w=s.worlds[warning.wid],z=w.sys;
  const ways=s.ships.filter(f=>f.design&&f.to===null&&f.sys!==z).map(f=>({f,q:route(s,f.id,z)})).filter(x=>x.q.ok).sort((a,b)=>a.q.turns-b.q.turns);
  issue='<div class="dispatch18"><small>Border dispute · Turn '+warning.due+'</small><h3>'+esc(r.race+' claims '+w.name)+'</h3><p>Their envoy gives us '+Math.max(0,warning.due-s.turn)+' turns. Reach a local rating of 6, secure a pact or raise total readiness to '+Math.ceil(demand19(s,r)*.65)+'. They may declare war if the claim remains unresolved.</p><p>In orbit · '+(s.generation20?armedOrbit20(s,z):orbit11(s,z).score)+' / 6</p><div class="barrow">'+btn('Audience','openAudience('+r.id+')','active',!r.met)+btn('View colony','openSystem('+z+','+w.id+')')+'</div><div class="barrow">'+ways.map(({f,q})=>btn('Send '+f.name+' · '+dockRating(f)+' rating · '+q.turns+' T','dispatchWatch19('+f.id+')',s.turn+q.turns<=warning.due?'gold':'')).join('')+'</div></div>'
 }
 const yards=shelter.map(({c,y,w})=>{
  const err=dockIssue(s,c,d),cost=dockPrice(s,d),ahead=c.queue.reduce((n,k)=>n+ecCost(s,c,k),0),turns=y.pp?Math.max(1,Math.ceil((ahead+cost-c.pp)/y.pp)):null;
  return '<div class="dispatch18"><small>'+y.pp+' PP / turn · '+c.pp+' invested</small><h3>'+esc(w.name)+'</h3><p>'+esc(err||(!turns?'No industrial output':cost+' PP · ~'+turns+' turns'+(ahead?' including '+ahead+' PP queued':'')))+'</p><div class="barrow">'+btn('Review design','openDock('+c.id+','+slot+')','gold',!!err)+btn('Colony','openColony('+c.id+')')+'</div></div>'
 }).join('');
 const rivals=s.rivals.filter(r=>r.met&&!r.eliminated16).map(r=>'<div class="dispatch18"><b>'+esc(r.race)+'</b><p>'+esc(r.war?'At war':r.ally?'Allied':r.pact?'Non-aggression pact':partner19(s,r,'pact')||'Pact subject to standing')+' · '+years19(s,r)+' turns of joint trade and research.</p><div class="barrow">'+btn('State visits','openCulture18('+r.id+')')+btn('Relations','openAudience('+r.id+')')+'</div></div>').join('');
 show(warning?'Frontier claim':'Fleet readiness','<div class="strategy18">'+issue+'<div class="dais18">'+dockSprite(d,116)+'<div><small>Imperial shipyards · Turn '+s.turn+'</small><h3>'+esc(d.name)+' · '+dockPrice(s,d)+' PP</h3><p>Design rating '+dockStats(s,d).rating+' · '+dockStats(s,d).cp+' command points. Estimated time uses current output. Select a design to compare all yards.</p></div></div><div class="barrow">'+s.designs.map((_,i)=>btn(dockTemplate(s,i).name,'openWatch19('+i+')',i===slot?'gold':'')).join('')+'</div><div class="strategyCols18"><div>'+yards+'</div><div><div class="dispatch18"><small>Fleet rating · '+defence19(s)+'</small><h3>Who protects the frontier?</h3><p>Armed vessels contribute to fleet readiness. Battle damage reduces their contribution. Distant colonies without a local patrol can attract a claim. Long trade relations can secure a pact even with a small fleet. Commitments to rival governments may weaken support in the Council.</p><div class="barrow">'+btn('Fleets','openFleets()')+btn('Empire','openStrategy18()')+'</div></div>'+rivals+'</div></div></div>','Production and frontier security')
}
function dispatchWatch19(id){
 const w=G.balance19?.warning;
 if(!w||!sendShip(G,id,G.worlds[w.wid].sys))return toast('This order is no longer available.');
 refreshMap();save10();openWatch19()
}
