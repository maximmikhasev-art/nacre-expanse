// A public view of detected civilian vessels. Unknown traffic never supplies
// a hidden race, homeworld, target or an interactive link to a hidden star.
function traceLabel16(q){
 return {survey:'Survey ship',convoy:'Colony ship',depot:'Fuel depot',works:'Depot under construction'}[q.kind]
}
function traceColor16(q){return q.id===null?'#b9c8db':G.rivals[q.id].color}
function traceStatus16(q){
 if(q.flying)return q.to!==null?'Bound for '+sk10(G.stars[q.to])+' · '+fxETA(q.left):'In transit · destination unknown';
 const where=q.sys!==null?sk10(G.stars[q.sys]):'Uncharted system';
 return where+(q.kind==='works'?' · '+fxETA(Math.max(0,q.ready-G.turn)):'')
}
function traceName16(q){return q.id===null?'Unidentified':G.rivals[q.id].name}
function traceIcon16(kind){
 const path=kind==='survey'?'M2 3 20 10 2 17 6 10ZM6 7 9 10 6 13 15 10Z':kind==='convoy'?'M0 7H4V4H15V7H19V13H15V16H4V13H0ZM7 7V13H12V7Z':'M10 0 20 10 10 20 0 10ZM10 4 4 10 10 16 16 10ZM10 7 13 10 10 13 7 10Z';
 return '<svg aria-hidden="true" viewBox="0 0 21 20" width="20" height="18"><path fill-rule="evenodd" fill="currentColor" d="'+path+'"/></svg>'
}
function exploreMarkers16(){
 const levels=new Map();
 return exploreTraffic16(G).map((q,i)=>{
  const key=Math.round(q.pos.x*2)+'/'+Math.round(q.pos.y*2),n=levels.get(key)||0;levels.set(key,n+1);
  const note=traceName16(q)+' · '+traceLabel16(q)+' · '+traceStatus16(q);
  return '<button class="trace16" style="'+at10(q.pos)+';--c16:'+traceColor16(q)+';--t16:'+(n*19)+'px" aria-label="'+esc(note)+'" title="'+esc(note)+'" onclick="openExplore16('+i+')">'+traceIcon16(q.kind)+'</button>'
 }).join('')
}
function exploreSystem16(sys){
 if(!G.explore16)return '';
 const rows=exploreTraffic16(G),list=rows.filter(q=>q.sys===sys||q.to===sys);
 if(!list.length)return '';
 return '<div class="barrow">'+list.map(q=>btn(traceLabel16(q)+' · '+traceName16(q),'openExplore16('+rows.indexOf(q)+')','active')).join('')+'</div>'
}
function surveyPlot16(rows,sel,radius){
 const project=p=>[14+20*p.x,14+20*p.y],rings=[];
 const ports=new Set([...G.colonies.map(c=>G.worlds[c.id].sys),...G.outposts.map(i=>G.worlds[i].sys)]);
 for(const i of ports)rings.push(G.stars[i]);
 for(const f of G.ships)if(f.type!=='base'&&(f.to!==null||!ports.has(f.sys)))rings.push(fleetPos(G,f));
 const coverage=rings.map(p=>{const [x,y]=project(p);return '<circle cx="'+x+'" cy="'+y+'" r="'+20*radius/pc11(G)+'"/>'}).join('');
 const stars=G.stars.map(z=>{
  const [x,y]=project(z);
  return '<circle cx="'+x+'" cy="'+y+'" r="'+(ports.has(z.id)?5:z.known?3:2)+'" fill="'+(ports.has(z.id)?flag15(G):z.known?z.color:'#687994')+'">'+(z.known?'<title>'+esc(z.name)+'</title>':'')+'</circle>'
 }).join('');
 const points=rows.map((q,i)=>{
  const [x,y]=project(q.pos),color=traceColor16(q);
  return '<g transform="translate('+x+' '+y+')" fill="'+color+'">'+(sel===i?'<circle fill="none" stroke="#ffdd86" stroke-width="2.5" r="19"/>':'')+'<circle stroke="'+color+'" fill="#101f33" stroke-width="1.5" r="11"/><text text-anchor="middle" y="5" font-size="14" font-weight="bold">'+(i+1)+'</text></g>'
 }).join('');
 return '<svg class="surveyPlot16" role="img" aria-label="Detected traffic and local scanner coverage" viewBox="0 0 588 388"><g stroke="#4dc6d966" stroke-width="1.4" fill="#2d96ba16">'+coverage+'</g>'+stars+points+'</svg>'
}
function paySurvey16(id,sys=null){
 if(!buySurvey16(G,id,sys))return toast('The offer or your treasury has changed.');
 refreshMap();openExplore16(-1,G.log[0].text)
}
function openExplore16(selected=-1,reply=''){
 if(!G.explore16)return openFleets();
 const rows=exploreTraffic16(G),radius=surveyRadius16(G);
 const active=rows[selected],qname=q=>esc(traceName16(q));
 let table=rows.map((q,i)=>{
  const label=qname(q)+' · '+traceLabel16(q);
  return '<button class="sensorRow16'+(i===selected?' active':'')+'" onclick="openExplore16('+i+')" style="--c16:'+traceColor16(q)+'"><b>'+(i+1)+'</b><span>'+traceIcon16(q.kind)+'</span><span><strong>'+label+'</strong><small>'+esc(traceStatus16(q))+' · '+q.distance.toFixed(1)+' pc from observer</small></span></button>'
 }).join('');
 if(!table)table='<div class="sensorQuiet16"><strong>No foreign traffic in range</strong><p>Send a scout beyond your ports to extend coverage. A passing vessel may appear on the scanner before you make diplomatic contact.</p></div>';
 const chart=G.rivals.filter(r=>r.met&&!r.eliminated16).map(r=>{
  const x=G.explore16[r.id],offer=fieldOffer16(G,r.id),left=x.ready-G.turn,contact=x.link?.until-G.turn;
  const status=offer?offer.ids.length+' new star '+(offer.ids.length===1?'position':'positions'):r.war?'Exchange suspended during war':left>0?'New reports in '+fxETA(left):'No new offer';
  const buy=offer?btn('Buy charts · '+offer.cost+' BC','paySurvey16('+r.id+')','gold',!polAllow(G,r.id)||offer.cost>G.bc):'';
  return '<div class="surveyOffer16">'+racePortrait(r.race,46)+'<div><b style="color:'+r.color+'">'+esc(r.name)+'</b><small>'+status+(contact>0?' · relay '+fxETA(contact):'')+'</small></div><div class="barrow">'+buy+btn('Audience','openAudience('+r.id+')')+'</div></div>'
 }).join('');
 let panel='';
 if(active){
  const q=active,r=q.id===null?null:G.rivals[q.id],sys=q.sys??q.to;
  const offer=q.kind==='depot'&&r&&q.sys!==null?fieldOffer16(G,q.id,q.sys):null;
  const controls=(sys!==null?btn('Find star','focusStar('+sys+')'):'')+(r?.met?btn('Audience','openAudience('+q.id+')'):'')+(offer?btn('Buy depot · '+offer.cost+' BC','paySurvey16('+q.id+','+q.sys+')','gold',!polAllow(G,q.id)||G.bc<offer.cost):'');
  const hint=q.kind==='depot'?offer?'Ownership transfers immediately. Your ships can refuel here. The seller loses this port.':'Survey the system in person and establish peaceful contact to negotiate a transfer. A colony ship already on its way may prevent a sale.':q.kind==='works'?'A settlement here before completion takes precedence.':'This position comes from a local observation, an allied report or empire-wide vision.';
  panel='<div class="surveyDetail16"><b>'+qname(q)+' · '+traceLabel16(q)+'</b><p>'+esc(traceStatus16(q))+'. '+hint+'</p><div class="barrow">'+controls+'</div></div>'
 }
 show('Civilian traffic','<div class="surveyPage16">'+(reply?'<p class="credits">'+esc(reply)+'</p>':'')+'<div class="surveyGroup16"><div>'+surveyPlot16(rows,selected,radius)+'<p class="sub">Local coverage · '+radius+' pc from your ships and ports. Numbers identify reports. More advanced scanners extend coverage.</p></div><div><h3>Scanner reports · '+rows.length+'</h3>'+panel+'<div class="surveyList16">'+table+'</div></div></div><h3>Chart exchange · '+G.bc+' BC</h3><p class="sub">Buy the positions and planet counts of up to three stars per report. Your own survey ships still need to visit the worlds.</p>'+(chart||'<p>Chart offers appear after first contact. A ship meeting can keep a channel open for five turns after departure.</p>')+'<div class="barrow">'+btn('Fleets','openFleets()')+btn('Races','openRaces()')+btn('Star map','dismiss()','active')+'</div></div>','Survey service / '+sd10(),true)
}
