function setupRules15(o,row){
 const toggle=(key,value,label)=>btn(label,'setup10.'+key+'='+value+';chartSetup25(true)',o[key]===value?'active':'');
 const choice=(key)=>toggle(key,true,'Enabled')+toggle(key,false,'Disabled');
 const flags=colors15.map((v,i)=>'<button type="button" class="flag15" style="--flag:'+v+'" onclick="setup10.flag='+i+';chartSetup25(true)" aria-label="'+['Ice','Copper','Jade','Gold','Rose','Lilac','Crimson','Silver'][i]+' flag" aria-pressed="'+(o.flag===i)+'"><i></i></button>').join('');
 return row('Random events',choice('events'),'News can change one empire’s fortunes or affect the entire galaxy.')+
 row('Scatter attacks',choice('antarans'),o.antarans?'Watch for incursions. A Containment Link can lead to victory.':'No incursions. The Drift Relay victory route is closed.')+
 row('Ruler','<input id="ruler15" maxlength="25" value="'+esc(o.ruler)+'" oninput="setup10.ruler=this.value" autocomplete="off" aria-label="Ruler name">','Used in your orders and the imperial record.')+row('Imperial flag','<div class="flags15">'+flags+'</div>','Your colour marks colonies and fleets on the map.')
}
function newsLink15(){return G.cycle15?btn('News','openNews15()','',false,'Port Bulletin [N]'):''}
function cycleLink15(sys){
 const c=G.cycle15;if(!c)return '';
 const a=c.raid,o=c.outage,w=a&&G.worlds[a.wid],here=wid=>sys===undefined||G.worlds[wid].sys===sys;
 let links='';
 if(a&&w.owner==='me'&&here(w.id))links+=btn('Rift · '+w.name+' · '+(a.due===G.turn?'Contact':(a.due-G.turn)+'t'),'openNews15()','gold');
 if(o&&here(o.wid))links+=btn('Repairs · '+G.worlds[o.wid].name+' · '+outage15(G,o.wid)+'t','openNews15()','active');
 return links&&sys!==undefined?'<div class="barrow">'+links+'</div>':links
}
function cycleMarker15(z){
 const a=G.cycle15?.raid,w=a&&G.worlds[a.wid];
 return w?.owner==='me'&&w.sys===z.id?'<span class="riftMarker15" aria-label="Dimensional contact">◎ '+(a.due===G.turn?'NOW':a.due-G.turn+'t')+'</span>':''
}
function showScore15(){
 const q=score15(G);if(!q)return;
 show('Final record','<h3>'+esc(G.over.title)+'</h3><p>'+esc(G.cycle15?.ruler||'Ruler')+' · '+esc(empireName13(G))+' · '+sd10()+'</p><div class="box">'+q.rows.map(([label,value])=>'<div class="slot10"><span>'+esc(label)+'</span><b>'+sign10(value)+'</b></div>').join('')+'<div class="slot10"><span>Base points × race multiplier</span><b>'+q.raw+' × '+q.pct+'%</b></div><div class="slot10"><span>Total</span><b class="credits">'+q.total+'</b></div></div><p class="sub">The manual specifies the race multiplier, population points and 5 points per Hyper-Advanced study. Other point weights are estimates. New campaigns include estimated premiums for eliminated empires and occupied population.</p><div class="barrow">'+btn('Empire history','openInfo15()')+btn('Result','doTurn10()')+'</div>','End of campaign')
}
function newsRepair15(){if(aid15(G)){refreshMap();openNews15()}else toast('Check your treasury and the repair schedule.')}
function reviewRaid15(take){
 if(!raidReady15(G))return openNews15();
 if(take&&G.tactical&&enter12(G,'raid',G.cycle15.raid.wid)){selected12=0;scan12=false;save10();draw12()}
 else if(autoRaid15(G)){refreshMap();openNews15()}
}
function openNews15(){
 const c=G.cycle15;if(!c)return journal10();
 if(G.battle)return draw12();
 const a=c.raid,w=a&&G.worlds[a.wid],o=c.outage;
 let lead='';
 if(a&&w.owner==='me'){
  const z=G.stars[w.sys],left=a.due-G.turn,local=orbit11(G,z.id).ships,arr=G.ships.filter(f=>f.design&&f.to===z.id);
  const reach=availableShips10(z.id).filter(([f])=>f.design);
  const inTime=arr.filter(f=>f.left<=left);
  const send=reach.map(([f,r])=>btn(f.name+' · '+fxETA(r.turns),'sendHere10('+f.id+','+z.id+')',r.turns<=left?'active':'',r.turns>left||G.council.pending,'From '+G.stars[f.sys].name+(r.turns>left?' · arrives too late':''))).join('');
  const view=btn('View colony','openColony('+w.id+')')+btn('Find '+z.name,'focusStar('+z.id+')');
  const commands=left===0&&raidReady15(G)?(G.tactical?btn('Take command','reviewRaid15(true)','gold'):'')+btn('Auto resolve','reviewRaid15(false)','active'):'';
  lead='<article class="gnnLead15">'+racePortrait('Scatter',110)+'<div><small>SCATTER CONTACT &nbsp; / &nbsp; '+esc(w.name)+'</small><h3>'+(left?'Arrival in '+fxETA(left)+' · Turn '+a.due:'The fleet has arrived')+'</h3><p>The port bulletin records the evacuation notice. Track the approaching reclamation craft and decide whether to intercept.</p><p class="aqua">'+a.strength+' approaching · '+local.length+' local · '+inTime.length+' arriving in time</p><p>Without protection, the colony will lose half its industrial output for four turns. Emergency repairs cost 30 BC.</p><div class="barrow">'+commands+view+'</div></div></article>'+
   (left?'<section class="gnnDispatch15"><b>Available ships</b><div class="barrow">'+(send||'<span class="sub">No additional ships in range.</span>')+'</div>'+arr.map(f=>'<small>'+esc(f.name)+' · '+fxETA(f.left)+(f.left>left?' · too late':' · on schedule')+'</small>').join('')+'</section>':'')
 }
 if(o){
  const v=G.worlds[o.wid],q=economy(G).rows[v.id];
  lead+='<article class="gnnLead15 restore15">'+planetIcon(v,88)+'<div><small>INDUSTRIAL INTERRUPTION</small><h3>'+esc(v.name)+' · '+outage15(G,v.id)+' turns remaining</h3><p>Production is down by '+q.disruption+' points before taxes. Local crews expect to restore power on turn '+o.until+'.</p><div class="barrow">'+btn('Repair now · 30 BC','newsRepair15()','gold',G.bc<30||G.over||G.council.pending)+btn('Colony','openColony('+v.id+')')+'</div></div></article>'
 }
 const lines=c.news.map(e=>'<div><time>'+sd10(e.turn)+'</time><div><strong>'+esc(e.title)+'</strong><p>'+esc(e.text)+'</p></div><div>'+(e.sys!==null?btn(G.stars[e.sys].name,'openSystem('+e.sys+')'):'')+'</div></div>').join('');
 show('Port Bulletin',(G.epoch17?archiveLink17():'')+lead+'<div class="gnnFlags15">Random events '+(c.events?'on':'off')+' · Scatter attacks '+(c.antarans?'on':'off')+' · Treasury '+G.bc+' BC</div><div class="log10">'+(lines||'<p class="sub">No bulletins yet. Survey and colony reports are in Galactic history.</p>')+'</div><div class="barrow">'+btn('Star map','dismiss()','active')+btn('Galactic history','journal10()')+btn('Empire reports','openInfo15()')+'</div>','BULLETINS  /  '+sd10()+'  /  '+c.ruler)
}
