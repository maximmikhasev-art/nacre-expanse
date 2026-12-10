function cultureLink18(id=null){
 if(!G.horizon18)return '';
 const d=id==null?null:G.culture18[id];
 const label=d?.visit?'Visit · '+(d.visit.start+8-G.turn)+' T':d?.pledge?'Pledged vote':d?.proof?(G.balance19?'Visit report':'Seek support'):'State visits';
 return btn(label,'openCulture18('+(id??'')+')',d?.proof||d?.visit?'gold':'active')
}
function cultureIssue18(id,action,kind=null){
 const ok=action==='visit'?cultureAccept18(G,id,kind):action==='decline'?cultureDecline18(G,id):action==='seek'?cultureSeek18(G,id):false;
 if(ok)refreshMap();openCulture18(id);
 toast(ok?G.log[0].title:'The terms have changed. Review the current proposal.')
}
function cultureCard18(r,k,order){
 const spec=stateVisits18[k],q=cultureQuote18(G,r.id,k),d=G.culture18[r.id],key=spec[1];
 const sign=key==='pact'?!r.pact:r[key]===null,price=spec[2]+4*order;
 let terms=(sign?'Sign ':'Maintain the ')+POL_KINDS13[key].toLowerCase()+' for eight turns.';
 if(sign&&key!=='pact')terms+=' The treaty also costs '+polTreaty(G,r,key).startup+' BC per turn for five turns.';
 const command="cultureIssue18("+r.id+",'visit','"+k+"')";
 const text=d.visit?'':'<div class="visBottom18">'+(!q.ok?'<small class="credits">'+esc(q.reason)+'</small>':'')+btn((sign?'Sign and begin':'Begin visit')+' · '+price+' BC',command,order?'active':'gold',!q.ok)+'</div>';
 return '<section class="box visCard18"><small>'+(order?'COUNTEROFFER':'THEIR PROPOSAL')+'</small><h4>'+esc(spec[0])+'</h4><p>'+esc(terms)+'</p><p class="aqua">'+esc(spec[3])+'</p>'+text+'</section>'
}
function cultureWord18(r){
 const d=G.culture18[r.id];
 if(r.war)return 'The ambassadors have left. A ceasefire can reopen the embassy.';
 if(d.visit)return 'Our delegates are still at your court. They write home every evening.';
 if(d.pledge)return 'Your name is on my instructions to the Council. We shall see whose names are on the ballot.';
 if(d.proof&&d.proof.kind===cultureDoctrine18(G,r))return households18[r.race][3];
 if(d.calendar>G.turn)return 'The last delegation has gone home. Our offices will arrange the next exchange.';
 return households18[r.race][2]
}
function openCulture18(id=null){
 if(!G.horizon18)return openRaces();
 const open=G.rivals.filter(r=>r.met&&!r.eliminated16);
 if(!open.length)return show('State visits','<div class="polwrap"><h3>Waiting for first contact</h3><p>Send a scout or establish a port within range of an inhabited system. Each ruler has a different reason to meet you.</p><div class="barrow">'+btn('Races','openRaces()')+btn('Explore','openRoutes13()')+'</div></div>','Diplomacy');
 const r=open.find(x=>x.id===id)||open.find(x=>G.culture18[x.id].visit)||open.find(x=>G.culture18[x.id].proof)||open.find(x=>!x.war)||open[0];
 id=r.id;
 const d=G.culture18[id],temper=cultureTemper18(G,r),traits=dispositions18[temper],choices=cultureChoices18(G,r);
 const tabs=open.map(x=>btn(x.name+(G.culture18[x.id].pledge?' · Vote':G.culture18[x.id].visit?' · Visit':G.culture18[x.id].proof?' · Ready':''),'openCulture18('+x.id+')',x===r?'active':'')).join('');
 const top='<div class="barrow">'+tabs+'<b class="credits">'+G.bc+' BC</b></div>';
 const portrait='<div class="visHead18" style="--host:'+r.color+'">'+racePortrait(r.race,106)+'<div><h3>'+esc(r.person)+'</h3><small>'+esc(r.name)+' · '+esc(baseGov13(r))+' · '+esc(traits[0])+'</small>'+polRelation(r)+'</div><blockquote>“'+esc(cultureWord18(r))+'”</blockquote></div>';
 let action='';
 if(d.visit){
  const v=d.visit,spec=stateVisits18[v.kind];
  action='<section class="box visRun18"><small>STATE VISIT &nbsp; · &nbsp; TURN '+v.start+' – '+(v.start+8)+'</small><h4>'+esc(spec[0])+' · '+(v.start+8-G.turn)+' turns left</h4><progress max="8" value="'+(G.turn-v.start)+'"></progress><p>Keep the '+esc(POL_KINDS13[spec[1]].toLowerCase())+' and stay in contact. A broken commitment forfeits the proceeds and damages relations.</p><p class="aqua">'+esc(spec[3])+'</p></section>'
 }else if(r.war||polClosed13(G)||d.calendar>G.turn){
  action='<section class="box"><h4>'+(r.war?'Visit suspended':polClosed13(G)?'State visits unavailable':'Diplomatic calendar')+'</h4><p>'+(r.war?'Settle the war before arranging a visit.':polClosed13(G)?'The Repulsive trait prevents treaty visits. Gifts and peace terms remain available.':'Talks can resume on turn '+d.calendar+'. The original treaty remains in effect until either government ends it.')+'</p></section>'
 }else{
  action='<div class="visGrid18">'+choices.map((k,i)=>cultureCard18(r,k,i)).join('')+'</div><div class="barrow">'+btn('Decline both',"cultureIssue18("+id+",'decline')",'',!!polFatigue(G,r)||!polAllow(G,id))+'<small>Declining costs standing and delays new visits for 12 turns. You may also leave the proposal open.</small></div>'
 }
 const issue=cultureSeekIssue18(G,id);
 const council=G.balance19?'<section class="box visVote18"><h4>Independent delegation</h4><p>Our standing, shared history, rival alliances and fleet commitments all matter. A successful visit helps for 24 turns. Delegates can abstain.</p><p>Both treaties active for '+years19(G,r)+' turns · Fleet rating '+defence19(G)+' / '+demand19(G,r)+' for full confidence.</p><p>'+esc(partner19(G,r,'ally')||'Security terms met. Standing and audience rules still apply.')+'</p></section>':'<section class="box visVote18"><h4>Systems Assembly</h4>'+(d.pledge?'<strong class="credits">Support pledged through turn '+(d.pledge.start+40)+'</strong><p>Applies at the next election if we are nominated and they are not. Keep standing at +10 or better. Losing contact, breaking an agreement or going to war releases the pledge.</p>':'<p>After a successful visit, ask this government to vote for you. It takes +25 standing. A nominee always votes for its own ruler.</p>'+(d.proof?'<p class="aqua">A request can be made through turn '+(d.proof.turn+24)+'.</p>':'')+btn('Seek endorsement',"cultureIssue18("+id+",'seek')",'gold',!!issue)+(issue?'<p class="sub">'+esc(issue)+'</p>':''))+'</section>';
 const track=d.events.map(e=>'<li><span>T'+e[0]+'</span><span>'+esc(recalls18[e[1]][0])+'</span><b>'+polSigned(cultureVal18(G,r,e))+'</b></li>').join('');
 const memory='<section class="box"><h4>What they remember <b class="aqua">'+polSigned(cultureMemory18(G,r))+'</b></h4><p>'+esc(traits[1])+'</p>'+(track?'<ul class="visEvents18">'+track+'</ul><small>Memories fade. Their combined effect on peacetime standing stays between −18 and +14.</small>':'<small>No decisions recorded yet.</small>')+'</section>';
 const terms=Object.entries(POL_KINDS13).map(([k,name])=>'<span>'+esc(name)+' <b>'+polSigned(cultureThreshold18(G,r,k))+'</b></span>').join('');
 const notes=r.war||polClosed13(G)?'':'<div class="visTerms18"><small>Minimum standing</small>'+terms+'</div>';
 const nav='<div class="barrow">'+btn('Races','openRaces()')+btn('Audience','openAudience('+id+')','active')+btn('Gifts & tribute','openGifts15('+id+')','',!!r.war)+btn('Embassy','openEnvoy17('+id+')')+btn('Council','openCouncil()')+'</div>';
 show('State visits','<div class="polwrap visits18">'+top+portrait+notes+action+'<div class="visGrid18">'+council+memory+'</div>'+nav+'</div>','Turn '+G.turn+'  /  '+r.name,true)
}
