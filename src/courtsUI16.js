// Foreign relations are visible only for governments with open player embassies.
function courtLabel16(p){
 if(!p.met)return 'No link';
 if(!p.live)return 'Out of range';
 if(p.claim)return 'Disputed colony';
 if(p.war)return 'At war';
 if(p.ally)return 'Alliance';
 if(p.pact)return 'Non-aggression';
 if(p.truce>G.turn)return 'Ceasefire';
 if(p.trade&&p.research)return 'Trade & research';
 return p.trade?'Trade':p.research?'Research':'In contact'
}
function courtRank16(p){return p.live?p.claim?0:p.war?1:p.ally?2:p.pact?3:4:5}
function courtSeat16(r){
 return '<div class="courtSeat16" style="--tint:'+r.color+'">'+racePortrait(r.race,122)+'<div><strong>'+esc(r.name)+'</strong><span>'+esc(r.person)+'</span><small>With us &nbsp; '+polSigned(polStatus(G,r))+(r.war?' · War':r.ally?' · Ally':'')+'</small></div></div>'
}
function courtTreatiesUI16(p){
 const clocks=[];
 for(const k of ['trade','research']){
  if(!p[k])continue;
  const age=G.turn-p[k];
  clocks.push('<div><b>'+(k==='trade'?'Trade':'Research')+'</b><small>From turn '+p[k]+'</small><span>'+(age<5?'Start-up · 1 BC per turn through turn '+(p[k]+5):k==='trade'?'+3 BC each per turn':'+4 RP each per turn')+'</span></div>')
 }
 if(p.ally||p.pact)clocks.push('<div><b>'+(p.ally?'Alliance':'Non-aggression pact')+'</b><small>From turn '+(p.ally||p.pact)+'</small><span>'+(p.ally?'Shared ports and voting support':'Their relations improve over time')+'</span></div>');
 if(p.war)clocks.push('<div><b>War</b><small>From turn '+p.war+'</small><span>Each loses 1 BC and 2 industry per turn while in contact.</span></div>');
 if(p.truce>G.turn)clocks.push('<div><b>Ceasefire</b><small>Until turn '+p.truce+'</small><span>Neither can declare war on the other.</span></div>');
 return clocks.length?'<div class="courtTerms16">'+clocks.join('')+'</div>':'<p class="sub">No active treaties between these governments.</p>'
}
function courtDetail16(a,b,proposal,guarantee){
 const p=courtPair16(G,a,b),r=G.rivals[a],other=G.rivals[b];
 const summary='<div class="courtFaces16">'+courtSeat16(r)+courtSeat16(other)+'</div><div class="courtRating16"><strong>'+courtLabel16(p)+'</strong>'+(p.live?'<span>Mutual relations &nbsp; <b>'+polSigned(p.standing)+'</b></span>':'')+'</div>';
 const view='<div class="barrow">'+btn('Visit '+r.name,'openAudience('+a+')')+btn('Visit '+other.name,'openAudience('+b+')')+'</div>';
 if(!p.live)return summary+'<p>These delegations have no direct channel. They can meet when either government’s fuel range reaches the other’s colonies.</p>'+view;
 let dispute='';
 if(p.claim){
  const w=G.worlds[p.claim.wid],who=G.rivals[p.claim.by],def=G.rivals[p.claim.by===a?b:a],known=G.stars[w.sys].known;
  dispute='<article class="courtClaim16"><b>Decision on turn '+p.claim.due+' · '+(p.claim.due-G.turn)+' turns left</b><p>'+esc(who.name)+' claim '+(known?esc(w.name):'a colony beyond our charts')+' held by '+esc(def.name)+'. A ceasefire will suspend the claim and leave its residents under the current flag.</p>'+(known?btn('Find '+G.stars[w.sys].name,'focusStar('+w.sys+')'):'')+'</article>'
 }
 const actions=p.war?['peace']:p.ally?['break']:['conference',...(other.war?['war']:[])];
 const effects={
  peace:'Both delegations stop fighting. Pending claims are withdrawn and a ten-turn ceasefire begins. Our standing improves with friendly signatories.',
  break:'Their alliance and non-aggression pact end. Access to each other’s ports stops. Both governments will resent our intervention.',
  war:'This government joins our war against '+other.name+'. All agreements between these two governments will lapse. The enemy will resent our interference.',
  conference:'Pay 20 BC to host both delegations. Their mutual standing rises by 18. It may prevent a quarrel or bring an alliance closer.'
 };
 const controls='<div class="courtSpeaker16"><div><small>Send our envoy to</small><b>'+esc(r.name)+'</b></div>'+btn('Change side','openCourts16('+b+','+a+')')+'</div>';
 let order='';
 if(!actions.includes(proposal)){
  order=actions.map(k=>{
   const q=courtQuote16(G,a,b,k),extra=k==='conference'?null:courtQuote16(G,a,b,k,true);
   const viable=q.ok||extra?.ok;
   return '<div class="courtLine16"><div><b>'+courtRequests16[k]+'</b><small>'+esc(viable?effects[k]:q.reason)+'</small></div>'+btn('Review',"openCourts16("+a+","+b+",'"+k+"',"+(!q.ok&&!!extra?.ok)+")",viable?'active':'',!viable)+'</div>'
  }).join('')
 }else{
  const k=proposal,q=courtQuote16(G,a,b,k,guarantee),params=a+","+b+",'"+k+"',";
  const toggle=k==='conference'?'':btn(guarantee?'Remove guarantee':'Guarantee · 50 BC','openCourts16('+params+(!guarantee)+')',guarantee?'active':'');
  order='<div class="courtConfirm16"><b>'+courtRequests16[k]+'</b><p>'+esc(effects[k])+'</p><small>'+(guarantee?'The host receives 50 BC from us. This adds 30 to our negotiating score. ':'')+(q.score!==undefined?'Our score is '+q.score+'. They require '+q.threshold+'. ':'')+'Further requests to this pair must wait eight turns.</small><p class="'+(q.ok?'credits':'alarm10')+'">'+esc(q.ok?'Our cost is '+q.cost+' BC. Both sides will accept.':q.reason)+'</p><div class="barrow">'+toggle+btn('Back','openCourts16('+a+','+b+')')+btn('Confirm','askCourts16('+params+guarantee+')','gold',!q.ok)+'</div></div>'
 }
 return summary+dispute+courtTreatiesUI16(p)+controls+order+view
}
function askCourts16(a,b,kind,guarantee){
 if(!courtPetition16(G,a,b,kind,guarantee))return toast('The diplomatic position has changed.');
 refreshMap();openCourts16(a,b);toast('The delegations agreed. Review the new terms in Foreign relations.')
}
function openCourts16(a=null,b=null,proposal='',guarantee=false){
 if(!G.courts16)return openRaces();
 const pairs=G.courts16.pairs.filter(p=>courtKnown16(G,p)).sort((p,q)=>courtRank16(p)-courtRank16(q)||p.a-q.a||p.b-q.b);
 const met=G.rivals.filter(r=>r.met&&!r.eliminated16);
 const current=courtPair16(G,a,b);
 if(!courtKnown16(G,current)&&pairs.length){
  const pick=pairs.find(p=>p.a===a||p.b===a)||pairs[0];
  if(a===pick.b||a!==pick.a&&G.rivals[pick.a].war){a=pick.b;b=pick.a}else{a=pick.a;b=pick.b}
 }
 const selected=courtPair16(G,a,b);
 const directory=pairs.map(p=>{
  const x=G.rivals[p.a],y=G.rivals[p.b],id=x.war&&!y.war?[p.b,p.a]:[p.a,p.b];
  return '<button type="button" class="courtPair16 '+(p===selected?'active':'')+'" aria-pressed="'+(p===selected)+'" onclick="openCourts16('+id.join(',')+')"><span class="courtDuo25" aria-hidden="true">'+racePortrait(x.race,31)+racePortrait(y.race,31)+'</span><span>'+esc(x.name)+' &amp; '+esc(y.name)+'<small class="'+(p.war?'alarm10':p.ally?'credits':'')+'">'+esc(courtLabel16(p))+(p.claim?' · T'+p.claim.due:'')+'</small></span></button>'
 }).join('');
 const news=G.log.filter(e=>e.kind==='courts').slice(0,10);
 const log=news.length?'<details class="courtNews16"><summary>Diplomatic dispatches · '+news.length+'</summary>'+news.map(e=>'<div><b>Turn '+e.turn+' · '+esc(e.title)+'</b><p>'+esc(e.text)+'</p></div>').join('')+'</details>':'';
 const empty=G.rivals.filter(r=>!r.eliminated16).length<2?'A third party is needed for mediation. Only one other empire remains.':'Establish contact with two governments to compare their relations. Any agreements, disputes and alliances they form before then stay private.';
 const directoryHead='<div class="courtHeading16"><b>Embassies in contact · '+met.length+'</b><span>'+G.bc+' BC</span></div>';
 const body=directory?'<div class="courtGrid16"><nav aria-label="Foreign delegations">'+directory+'</nav><section>'+courtDetail16(a,b,proposal,guarantee)+'</section></div>':'<p class="box">'+empty+'</p>';
 show('Foreign relations','<div class="polwrap courtWrap16">'+directoryHead+body+log+'<div class="barrow">'+btn('Races','openRaces()')+btn('Council','openCouncil()')+btn('Star map','dismiss()')+'</div></div>','Diplomatic service / '+sd10(),true)
}
