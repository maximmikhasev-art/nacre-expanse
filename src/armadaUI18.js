// One row per sighting, and one encounter per orbit, irrespective of how many
// independently travelling commands have arrived there.
function armadaPins18(){
 const pins=[];
 for(const r of G.rivals)for(const p of fleets18(r)){
  if(!fleetVisible18(G,r,p))continue;
  const a=G.stars[p.sys],b=G.stars[p.to],known=a.known||omni13(G)||r.ally;
  let pos=a,route=[];
  if(b){
   if(!known)pos=b;
   else if(a.worm===b.id){pos=a;route=[b]}
   else{
    const trip=terrainTravel16(G,a,b,p.speed18);
    const sample=terrainSample16(G,trip,trip.time*(1-p.left/p.total));
    pos=sample.p;route=trip.points.slice(sample.next)
   }
  }
  const text=r.race+' '+fleetWord18(p)+' · '+sk10(b||a)+(b?' · '+p.left+'t':'')+' · '+p.units.length+' ship'+(p.units.length===1?'':'s');
  pins.push({r,p,pos,route,text,act:'openArmada18('+r.id+','+p.id18+')'})
 }
 return pins
}
function armadaMarkers18(line){
 let path='',html='';const stacks=new Map();
 for(const pin of armadaPins18()){
  const {p,r,pos}=pin,key=pos.x+':'+pos.y,stack=stacks.get(key)||0;stacks.set(key,stack+1);
  let prev=pos;
  for(const dest of pin.route){path+=line(prev,dest,r.war?'#ff8564':'#cfacff','3 4',1.5);prev=dest}
  html+='<button class="patrol14 pin18'+(r.war?' hostile14':'')+'" style="'+at10(pos)+';--raise:'+Math.min(stack,3)*19+'px;--offset:'+Math.floor(stack/4)*47+'px" title="'+esc(pin.text)+'" aria-label="'+esc(pin.text)+'" onclick="'+pin.act+'"><svg viewBox="0 0 28 20" width="20" height="15" aria-hidden="true"><path fill="currentColor" d="M1 4 12 7 14 1 16 7 27 4 22 13 14 19 6 13Z"/><text x="14" y="13.3" text-anchor="middle" font-weight="bold" fill="#11192e" font-size="10">'+(p.id18+1)+'</text></svg><b>'+(p.to!==null?p.left+'t':p.units.length)+'</b></button>'
 }
 return {path,html}
}
function armadaBattles18(){
 let html='';
 for(const r of G.rivals)if(r.met&&r.war)for(const sys of new Set(fleets18(r).map(p=>p.sys))){
  const contact=rivalInfo14(G,r.id,sys);if(contact)html+=btn('Engage · '+G.stars[sys].name+' · '+r.race,'prospect14('+r.id+','+sys+')','gold')
 }
 return html
}
function armadaSignals18(){
 let html=G.rivals.map(demandButton14).join('');
 for(const r of G.rivals.filter(r=>r.met&&r.war)){
  const seen=new Set();
  for(const p of fleets18(r)){
   if(!fleetVisible18(G,r,p))continue;
   const sys=p.to??p.sys;if(seen.has(sys))continue;
   const a='openArmada18('+r.id+','+p.id18+')';
   if(rivalInfo14(G,r.id,sys))html+=btn(G.stars[sys].name+' · Fleets face off',a,'gold');
   else if(blockadeSource14(G,sys)===r)html+=btn(G.stars[sys].name+' · Blockaded',a,'gold');
   else if(p.to!==null&&fleetOwnPort(G,p.to))html+=btn(r.race+' inbound · '+p.left+'t',a);
   seen.add(sys)
  }
 }
 return html+legacyLink14()
}
function askFleet18(id,slot){
 if(!requestDeparture14(G,G.rivals[id],slot))return toast('The fleet no longer qualifies for a departure request.');
 refreshMap();openArmada18(id,slot);toast(G.log[0].text)
}
function openArmada18(id=null,slot=null){
 if(G.battle)return draw12();
 if(!G.horizon18)return openBorder14(id);
 const courts=G.rivals.filter(r=>!r.eliminated16&&(r.met||visiblePatrol14(G,r)));
 const priority=r=>rivalInfo14(G,r.id)?6:demandButton14(r)?5:r.war?4:visiblePatrol14(G,r)?3:1;
 const r=courts.find(o=>o.id===id)||[...courts].sort((a,b)=>priority(b)-priority(a))[0];
 const footer='<div class="barrow">'+btn('Star map','dismiss()')+btn('Fleets','openFleets()')+btn('Races','openRaces()')+btn('Freight','openFreight()')+'</div>';
 if(!r)return show('Foreign fleets','<div class="watchHead14">'+racePortrait(G.race,76)+'<div><h3>No sightings yet</h3><p>Send a scout to open contact. Each numbered pennant on the map identifies a separate fleet.</p>'+btn('Chart a course','openRoutes13()','gold')+'</div></div>'+footer,'Borders  /  '+sd10());
 const tabs=courts.map(q=>btn(q.race+(q.war?' · War':''),'openArmada18('+q.id+')',q===r?'active':'')).join('');
 const seen=fleets18(r).filter(p=>fleetVisible18(G,r,p)).sort((a,b)=>Number(b.id18===slot)-Number(a.id18===slot));
 const full=r.met&&(r.ally||envoyAccess17(G,r.id)),supply=full?fleetSupply18(G,r):null;
 const left=truceLeft14(G,r),status=!r.met?'No formal contact':r.war?'At war':left?'Ceasefire · '+left+'t':r.ally?'Allied':r.pact?'Non-aggression pact':'At peace';
 const head='<div class="watchHead14">'+racePortrait(r.race,76)+'<div><span class="'+(r.war?'credits':'aqua')+'">'+esc(r.name)+' · '+status+'</span><h3>'+seen.length+' visible fleet'+(seen.length===1?'':'s')+'</h3><small>'+(full?'Command points '+supply.used+' of '+supply.cap+' · '+supply.fee+' BC excess per turn · '+r.yard18.built+' ships commissioned':'An alliance or current agent report reveals orders and command costs.')+'</small></div></div>';
 const tools=demandButton14(r)+(r.met?btn(r.war?'Peace terms':'Negotiate borders','openTreaty14('+r.id+')','active')+btn('Audience','openAudience('+r.id+')')+industryLink17(r.id):'');
 const used=new Set();
 const rows=seen.map(p=>{
  const sys=p.to??p.sys,z=G.stars[sys],moving=p.to!==null,foe=r.war&&fleetOwnPort(G,sys);
  const battle=!moving&&rivalInfo14(G,r.id,sys),cut=!moving&&blockadeSource14(G,sys)===r;
  const all=shipsAt18(r,sys),local=G.ships.filter(f=>f.design&&f.sys===sys&&f.to===null),note=moving?'Arrives in '+fxETA(p.left):cut?'Blockade · freight suspended':battle?'Contested orbit':p.lock>G.turn?'Regrouping until next turn':foe?'Hostile fleet in orbit':'In orbit';
  const name=sk10(z),origin=moving&&(G.stars[p.sys].known||r.ally||omni13(G))?sk10(G.stars[p.sys])+' → ':'';
  const ids=p.units.map(x=>['Voyager','Envoy','Mariner','Wayfarer'][(x.id-1)%4]+' '+x.id).join(' · ');
  let acts=btn('Locate','focusStar('+sys+')')+btn('System','openSystem('+sys+')');
  if(battle&&!used.has(sys)){acts=btn('Review encounter · '+name,'prospect14('+r.id+','+sys+')','gold')+acts;used.add(sys)}
  if(!moving&&r.met&&!r.war&&fleetOwnPort(G,sys)&&sys!==fleetBerth18(G,r,p.sys))acts+=btn(p.recall>G.turn?'Reply in '+(p.recall-G.turn)+'t':'Request departure','askFleet18('+r.id+','+p.id18+')','',p.recall>G.turn||G.over||G.council.pending);
  const pilots=local.map(f=>btn(f.name,'openShip('+f.id+')')).join('');
  const arrivals=G.ships.filter(f=>f.design&&f.to===sys).map(f=>btn(f.name+' · '+fxETA(f.left),'openShip('+f.id+')')).join('');
  const help=r.war?availableShips10(sys).filter(([f])=>f.design).map(([f,q])=>btn('Send '+f.name+' · '+fxETA(q.turns),'sendHere10('+f.id+','+sys+')','',false,'From '+G.stars[f.sys].name)).join(''):'';
  const mine=pilots+arrivals+help;
  return '<section class="watch18 '+(p.id18===slot?'chosen18':'')+'"><div class="flag18">'+(p.id18+1)+'</div><div><div class="meta18">'+fleetWord18(p)+' · '+p.units.length+' ship'+(p.units.length===1?'':'s')+(full?' · '+mission18[p.task18]:'')+'</div><h3>'+esc(origin+name)+'</h3><strong class="'+(cut||battle?'credits':'aqua')+'">'+note+'</strong><p>'+esc(ids)+'</p>'+(all.length>p.units.length&&!moving?'<small>'+all.length+' ships share this orbit. They enter a single encounter.</small>':'')+'<div class="barrow">'+acts+'</div>'+(mine?'<details class="support18"><summary>Your ships and relief routes</summary><div class="barrow">'+mine+'</div></details>':'')+'</div></section>'
 }).join('');
 const worlds=flags14(G,r).filter(i=>G.stars[i].known||omni13(G)).map(i=>{
  const k=courtWorlds14(G,r,i)[0];
  return '<div class="watchRow14"><span>'+esc(G.stars[i].name)+'<small>'+(fleetOwnPort(G,i)?'Shared · ':'')+(blockadedRival14(G,r,i)?'Blockaded':i===r.home?'Home system':courtWorlds14(G,r,i).length+' settled')+'</small></span>'+btn('View','openSystem('+i+','+k+')')+(r.met&&i!==r.home&&G.stars[i].known?btn('Terms','openTreaty14('+r.id+','+k+')'):'')+'</div>'
 }).join('');
 const desc=rows?'<div class="armadas18">'+rows+'</div>':'<p class="sub">No current sighting. Survey known colonies or establish an alliance to track fleet movements.</p>';
 show('Foreign fleets','<div class="barrow courtTabs14">'+tabs+'</div>'+head+'<div class="barrow">'+tools+'</div>'+desc+(worlds?'<section class="watchLine14"><b>Known colonies</b>'+worlds+'</section>':'')+footer,'Borders  /  '+sd10())
}
