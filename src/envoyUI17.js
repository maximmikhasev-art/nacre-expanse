function envoyLink17(id=null){
 if(!G.epoch17)return '';
 const n=G.envoy17.filter((d,i)=>G.rivals[i].met&&d.appeal).length;
 return btn(id===null?'Embassy'+(n?' · '+n:''):'Briefing','openEnvoy17('+(id??'')+')',id===null?n?'gold':'active':'active')
}
function envoyCaption17(s,r){
 const id=r.id,d=s.envoy17[id],key=d.focus;
 if(envoyHeld17(s,id))return 'Mutual recall through turn '+d.halt+'. No postings until the agreement expires.';
 if(!s.spies.foreign[id])return 'Assign an agent to receive current reports on the following turn.';
 if(spyMission15(s,id)==='hide')return 'Gathering reports. Operations and losses are suspended for this team.';
 if(spyMission15(s,id)==='sabotage')return key!==null?'Selected industry · '+s.worlds[key].name+'. The team hides after completion.':'Local industry, or the central reserve if no colony is visible.';
 return key!==null?'Selected discovery · '+sciName(s,key)+'. The team hides after completion.':'Seeking any discovery missing from our archive.'
}
function envoyBrief17(id){
 const d=G.envoy17[id],visible=envoyAccess17(G,id);
 const news=d.halt?'Recall verified · zero agents assigned against us through turn '+d.halt+'.'+(d.mutual?' Both governments are bound.':' Only their government is bound.'):visible?'Turn '+d.report+' · '+d.away+' agents assigned against us · '+d.home+' defending their archives.':d.proof?'Last confirmed foreign activity on turn '+d.proof+'. Current strength unknown.':'Foreign agent strength unknown. A posted agent can refresh this report.';
 return '<p class="embReport17">'+esc(news)+'</p>'
}
function envoyPick17(id,mode){
 const v=polChoice25('envoy'+mode+'17');
 const key=!v?null:mode==='sabotage'?Number(v):v;
 envoyApply17(id,setFocus17(G,id,mode,key))
}
function envoyApply17(id,ok){
 if(!ok){openEnvoy17(id);toast('Orders have changed. Check the active assignment.');return}
 refreshMap();openEnvoy17(id)
}
function envoyReviewPick17(id,kind){
 const key=polChoice25('envoy'+kind+'17');
 if(key)envoyReview17(id,kind,kind==='system'?Number(key):key,false)
}
function envoyReview17(id,kind,value=null,mutual=false){
 const q=envoyTerms17(G,id,kind,value,mutual);
 if(!q.ok){openEnvoy17(id);toast(q.reason);return}
 const r=G.rivals[id],v=typeof value==='string'?"'"+value+"'":String(value);
 const result=q.accepted?'The delegation is prepared to accept.':'The delegation will refuse. Sending the demand will still cost standing and use this audience.';
 const title=kind==='recall'?mutual?'Propose a mutual recall':'Demand an end to spying':kind==='tech'?'Demand a technology':'Demand a system';
 const effect=kind==='recall'?(mutual?'All agents on both sides return home immediately. Neither side may post replacements for twelve turns.':'Their agents return home for twelve turns. Our team keeps its orders.'):kind==='tech'?'The discovery enters our archive without payment or exchange. The demand strains relations.':'Every colony they own in this system comes under our government with its residents. An accepted demand causes a substantial loss of standing.';
 const order="envoySend17("+id+",'"+kind+"',"+v+","+mutual+")";
 show(title,'<div class="polwrap"><div class="embHead17">'+racePortrait(r.race,130)+'<div><h3>'+esc(r.person)+'</h3><b>'+esc(q.subject)+'</b><p>'+esc(effect)+'</p></div></div><div class="box polbrief"><h4 class="'+(q.accepted?'aqua':'credits')+'">'+result+'</h4><p>Standing and influence give us '+q.score+' points. They require '+q.target+'. '+(kind==='recall'?'Recent evidence and a mutual pledge can improve our terms.':'The value of the request affects the threshold.')+'</p><small>Sending any demand starts an eight-turn wait before this court will consider another one.</small><div class="barrow">'+btn('Back','openEnvoy17('+id+')')+btn('Send request',order,q.accepted?'gold':'')+'</div></div></div>','Audience  /  '+r.name)
}
function envoySend17(id,kind,value,mutual){
 const ok=petition17(G,id,kind,value,mutual);envoyApply17(id,ok);
 if(ok)toast(G.log[0].title)
}
function openEnvoy17(id=null){
 if(!G.epoch17)return openRaces();
 const known=G.rivals.filter(r=>r.met&&!r.eliminated16);
 if(!known.length)return show('Embassy','<div class="polwrap">'+polNav()+'<h3>No open diplomatic channel</h3><p>Explore beyond your home system. Diplomatic contact opens when ships can reach a foreign settlement or a survey vessel visits your territory.</p><div class="barrow">'+btn('Explore','openRoutes13()')+btn('Scanner','openExplore16()')+'</div></div>','Race relations');
 const r=known.find(r=>r.id===id)||known.find(r=>G.envoy17[r.id].appeal)||known[0];id=r.id;
 const d=G.envoy17[id],n=G.spies.foreign[id],mode=spyMission15(G,id),hold=envoyHeld17(G,id),locked=!polAllow(G,id);
 const nav=known.map(a=>'<button class="embPeer25" aria-pressed="'+(a===r)+'" onclick="openEnvoy17('+a.id+')">'+racePortrait(a.race,32)+'<span>'+esc(a.name)+(G.envoy17[a.id].appeal?' · Reply':'')+'</span></button>').join('');
 const inc=d.appeal?'<section class="embReply17"><h4>Formal protest · Reply before turn '+d.appeal+'</h4><p>'+esc(r.person)+' asks both governments to recall all agents for twelve turns. Accepting improves relations. Ignoring the request or refusing it reduces your standing.</p><div class="barrow">'+[true,false].map(y=>btn(y?'Agree to recall':'Refuse','envoyApply17('+id+',envoyAnswer17(G,'+id+','+y+'))',y?'gold':'',locked)).join('')+'</div></section>':'';
 const head='<div class="embHead17">'+racePortrait(r.race,122)+'<div><h3>'+esc(r.person)+'</h3><small>'+esc(r.temperament)+' · '+esc(polTags(r))+'</small>'+polRelation(r)+'</div><div class="barrow">'+btn('Audience','openAudience('+id+')')+btn('Report','openAudience('+id+',true)')+industryLink17(id)+'</div></div>';
 const odds=envoyOdds17(G,id),missing=polMissing(G,r).map(k=>[k,sciName(G,k)]),sites=agentSites17(G,r).map(w=>[w.wid,w.name]);
 const grants=envoySystems17(G,r).map(wid=>[wid,G.stars[G.worlds[wid].sys].name+' · '+grantWorlds14(G,r,wid).length+' colonies']);
 const pick=(key,label,options,any=null)=>{
  const choices=any===null?options:[['',any],...options];
  const gallery=polPicker25('envoy'+key+'17',label,choices,key===mode?d.focus:null);
  return '<div class="embLine17">'+gallery+btn(any===null?'Review':'Assign',(any===null?'envoyReviewPick17':'envoyPick17')+"("+id+",'"+key+"')",any===null?'':'active',locked||!choices.length||(any!==null&&!n))+'</div>'
 };
 const team=!n?'<section><h4>Foreign service</h4><b>'+G.spies.home+' at home</b><p>'+esc(envoyCaption17(G,r))+'</p><small>Train agents at a colony for 100 PP each. Each one costs 1 BC per turn.</small><div class="barrow">'+(G.spies.home?btn('Post agent','envoyApply17('+id+',assignSpy(G,'+id+',1))','active',locked||hold):G.colonies.length?btn('Colony construction','openBuild('+G.colonies[0].id+')','active',locked):'')+btn('Intelligence','openIntelligence('+id+')')+'</div></section>':'<section><h4>Foreign service</h4><div class="barrow"><b>'+n+' posted · '+G.spies.home+' at home</b>'+[-1,1].map(k=>btn(k<0?'Recall':'Post agent','envoyApply17('+id+',assignSpy(G,'+id+','+k+'))','',locked||(k<0?!n:!G.spies.home||hold))).join('')+'</div><p class="aqua">'+esc(envoyCaption17(G,r))+'</p>'+pick('espionage','Espionage',missing,'Any missing discovery')+pick('sabotage','Sabotage',sites,'Any eligible industry')+'<div class="barrow">'+btn('Hide',"envoyApply17("+id+",setFocus17(G,"+id+",'hide'))",'',locked||!n||mode==='hide')+btn('Intelligence','openIntelligence('+id+')')+'</div><small>'+(n&&mode!=='hide'?(envoyAccess17(G,id)?'Current chance per agent · '+odds.success+'% success if eligible, '+odds.loss+'% loss. Both can occur together.':'Await the next field report for a risk estimate.'):'Train spies in a colony. Hidden agents still report on positions. Each agent costs 1 BC per turn.')+'</small></section>';
 const veto=envoyTerms17(G,id,'recall').reason;
 const request='<section><h4>Requests to the ruler</h4>'+envoyBrief17(id)+'<div class="barrow">'+btn('Stop spying',"envoyReview17("+id+",'recall',null,false)",'',!!veto)+btn('Mutual recall',"envoyReview17("+id+",'recall',null,true)",'active',!!veto)+'</div>'+(veto?'<small>'+esc(veto)+'</small>':'')+pick('tech','Demand technology',missing)+(G.generation20?'':pick('system','Demand a system',grants))+'<div class="barrow">'+btn(d.ignore?'Resume messages':'Ignore messages','envoyApply17('+id+',envoySilence17(G,'+id+'))','',locked)+btn('Foreign affairs','openCourts16('+id+')')+'</div><small>Ignore sets current invitations aside and pauses routine requests. Border warnings and declarations of war still arrive.</small></section>';
 const history=G.log.filter(e=>e.kind==='contact'&&e.title.startsWith(r.name+' · ')).slice(0,4).map(e=>'<p><b>Turn '+e.turn+' · '+esc(e.title.slice(r.name.length+3))+'</b> '+esc(e.text)+'</p>').join('');
 show('Embassy','<div class="polwrap emb17"><div class="barrow">'+btn('Races','openRaces()')+nav+'</div>'+head+inc+'<div class="embGrid17">'+team+request+'</div><div class="embHistory17"><h4>Dispatches</h4>'+history+'</div></div>',r.name+'  /  '+sd10(),true)
}
