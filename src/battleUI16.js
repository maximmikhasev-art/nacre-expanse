function beginSurface16(wid,auto){
 if(!enter12(G,'surface',wid))return toast('Check control of this orbit and the current turn.');
 selected12=0;scan12=false;if(auto||!G.tactical)auto12(G);save10();draw12()
}
function training16(){
 if(!enter12(G,'academy'))return;
 selected12=1;scan12=false;save10();draw12()
}
function battlePanel16(b,u){
 if(!b.deep)return '';
 if(b.done){
  const captures=b.units.filter(x=>x.prize);
  const line=b.strategic?'Strategic result · '+b.note:captures.length?captures.map(x=>x.name).join(', ')+' captured. '+(b.kind==='academy'||b.kind==='drill'||b.kind==='manoeuvres'?'The exercise makes no permanent changes.':G.epoch17&&b.done!=='Victory'?'Control of the field was lost. The prizes could not be recovered.':'A prize crew will return each ship to the fleet.'):'';
  return line?'<div class="systems16">'+esc(line)+'</div>':''
 }
 if(b.wide)return fieldPanel17(b,u);
 const controls=(label,cmd,cls='',disabled=false)=>btn(label,"act12("+u.id+",'"+cmd+"')",cls,disabled);
 const orientation=['↑','→','↓','←'][u.heading];
 const arcs=u.arcs.map((v,i)=>'<span><small>'+arcNames16[i]+'</small><b>'+v+' / '+u.maxShield+'</b><i style="--value:'+Math.round(100*v/Math.max(1,u.maxShield))+'%"></i></span>').join('');
 const kit=u.banks.map((g,i)=>controls(g.qty+' × '+g.name+' · '+(g.spent?'Spent':g.points),'bank:'+i,u.bank===i?'active':'',!!g.spent||u.switched||u.bank===i)).join('');
 const foes=b.units.filter(v=>v.enemy&&v.hp);
 const boarding=foes.filter(v=>canBoard16(u,v)).map(v=>controls('Capture '+v.name,'capture:'+v.id,'gold')+controls('Raid '+v.name,'raid:'+v.id)).join('');
 const note=b.cloud?'Nebula · standard shields are offline. ':'';
 return '<div class="systems16"><div class="systemsHead16"><b>'+esc(u.name)+' '+orientation+'</b><span>Armour '+u.plate+' / '+u.plateMax+'</span><span>Structure '+u.hp+' / '+u.max+'</span><span>Crew '+u.crew+'</span><span>'+(u.disabled?'Drive offline':'Movement '+(u.moved?0:u.pace))+'</span></div><div class="arcs16">'+arcs+'</div>'+
 '<div class="barrow">'+controls('↶ Left','left','',!u.pace||u.moved)+controls('Right ↷','right','',!u.pace||u.moved)+(kit?controls((u.banks.some(g=>g.spent)?'Remaining · ':'All groups · ')+remaining16(u),'bank:-1',u.bank<0?'active':'',u.switched||u.bank<0)+kit:'<span class="sub">No offensive groups fitted. This vessel can still move, guard or board.</span>')+'</div>'+
 '<div class="barrow">'+boarding+'<small>'+note+(kit&&u.banks.length>1?'Select one group to split attacks across contacts. ':'')+(boarding?'Capture claims the hull. Raid reduces its power.':'Board an adjacent immobilised ship. A transporter can cross an open shield facing.')+'</small></div></div>'
}
function detailScan16(q){
 return q.arcs?'<br>Armour '+q.plate+' · Crew '+q.crew+' · '+(q.station?'Planetary station':q.disabled?'Immobilised':'Drive online')+'<br>Shields · '+q.arcs.join(' / '):''
}
const chapterScenes16=[
 ['orbit16','The battle for Hangfire II','Hangfire · Turn 17 · Tactical','Eight companies wait in orbit. The Ivolan patrol has arrived first. Contest the orbit, face the planetary station and decide whether to commit your transports.'],
 ['strategic16','Hangfire by the numbers','Hangfire · Turn 17 · Strategic','The same forces meet at Hangfire. Review the fleet estimate and let the admirals resolve the engagement. You still decide the fate of the landing.'],
 ['landing16','The empty sky','Caul Light II · Turn 17','The Aeclan patrol is elsewhere. The garrison has stayed behind. Land immediately or spend time reducing the planetary defences.'],
 ['occupation16','A fragile peace','Caul Light II · Turn 20','Three turns after the landing, the new government is in trouble. Fund civil relief, reinforce the colony or risk losing it to a revolt.'],
 ['siege16','The road back to Neris','Neris · Turn 9 · Hard','The fleet is away at Vennor. Five turns remain before the enemy can land at the capital. Bring the ships home or put your faith in the garrison.'],
 ['petition16','The price of peace','Foreign affairs · Turn 13','The Osseth and the Orvete are at war. Stake your own treasury on a settlement or let the contest for territory play out.'],
 ['depot16','A port at Vennor','Scanner · Turn 7','A foreign survey expedition has left a supply depot at Vennor. Its owners will sell the site. Consider where your fleet could reach from here.'],
 ['passage16','Across the nebula','Navigation · Turn 1','The straight route cuts through slow space. Compare the expected arrival on the two courses and choose which your scout will follow.']
];
function sceneArt16(key){
 const race={orbit16:'Ivolan',strategic16:'Ivolan',landing16:'Aeclan',occupation16:'Aeclan',petition16:'Osseth',siege16:'Driftborn'}[key];
 return race?racePortrait(race,82):planetIcon({climate:key==='passage16'?'Ocean':'Terran'},82)
}
function showChapter16(key){
 if(key==='petition16')return openCourts16(0,5);
 if(key==='depot16'){focusStar(1);return openExplore16(exploreTraffic16(G).findIndex(q=>q.kind==='depot'&&q.sys===1))}
 if(key==='passage16')return openTerrain16(1,3);
 if(key==='siege16'){focusStar(0);return openRealms16(0)}
 if(key==='occupation16'||key==='landing16'){focusStar(7);return openRealms16(15)}
 focusStar(13);prospect14(5)
}
function openCombat16(){
 const e=G.realm16;
 if(G.battle)return draw12();
 const alerts=e?.threats||[],targets=new Map(),seen=new Set();
 if(e)for(const w of G.worlds){
  const q=worldScreen16(G,w.id);
  if(!q||!G.rivals[q.rid].war||targets.has(w.sys)||!q.ships&&!q.units)continue;
  targets.set(w.sys,w)
 }
 const row=(location,detail,action)=>'<div class="realmRow16"><div><strong>'+esc(location)+'</strong><small>'+esc(detail)+'</small></div>'+action+'</div>';
 const defence=alerts.map(t=>{
  const w=G.worlds[t.wid];
  seen.add(w.sys);
  return row(w.name,'Landing expected on turn '+t.due,btn('Review colony defence','openRealms16('+w.id+')','gold'))
 }).join('');
 const objectives=[...targets.values()].sort((a,b)=>Number(b.sys===sel10)-Number(a.sys===sel10)||a.id-b.id).map(w=>{
  const q=worldScreen16(G,w.id);
  seen.add(w.sys);
  return row(G.stars[w.sys].name,q.reason||q.units+' companies in orbit · '+q.strong+' orbital defences',btn('Open operations','openRealms16('+w.id+')','active'))
 });
 const contacts=G.rivals.flatMap(r=>{
  const fleets=G.horizon18?fleets18(r):[r.patrol],systems=new Set(fleets.filter(f=>f.to===null).map(f=>f.sys));
  return [...systems].flatMap(sys=>{
   if(seen.has(sys)||!rivalInfo14(G,r.id,sys))return [];
   seen.add(sys);
   return [row(G.stars[sys].name,r.name+' in orbit',btn('Review fleet encounter','prospect14('+r.id+','+sys+')','active'))]
  })
 });
 const routes=objectives.concat(contacts);
 const action=(defence||routes.length)?'<section class="opsTable21"><h3>Active operations</h3>'+defence+routes.slice(0,5).join('')+(routes.length>5?'<details><summary>More active systems</summary>'+routes.slice(5).join('')+'</details>':'')+'</section>':
  opsNext21('No active combat orders','Select a known foreign colony on the star map and open Planetary operations. An armed fleet can contest a patrol during a war.',btn('Review fleets','openFleets()','active'));
 const report=e?.last?btn('Last ground report','openGround16()'):'';
 const exercise=btn('Battle practice','practice12()')+(e?btn('Boarding practice','training16()'):'')+(G.epoch17?btn('Advanced fleet practice','school17()'):'');
 show('Combat','<div class="ops21 realm16">'+action+'<div class="barrow">'+report+(e?btn('Colony garrisons','openRealms16('+(e.capital??G.colonies[0]?.id??null)+')'):'')+btn('Star map','dismiss()')+'</div><details><summary>Training exercises</summary><p>Training leaves the campaign unchanged.</p><div class="barrow">'+exercise+'</div></details></div>',G.tactical?'Tactical command':'Strategic command')
}
// The four segments are anchored to the heading. Gaps show exposed facings.
function marker16(q,icon){
 if(!q?.arcs||q.station)return icon;
 const angle=(q.heading-1)*90;
 const ring=q.maxShield?'<svg class="shieldRing16" viewBox="0 0 100 100" aria-hidden="true">'+q.arcs.map((x,i)=>'<path d="M21 17 A44 44 0 0 1 79 17" transform="rotate('+90*((q.heading+i)%4)+' 50 50)" stroke="'+(x?q.enemy?'#ff9774':'#58e0ff':'#939aaa')+'" stroke-opacity="'+(x?.36+.64*x/q.maxShield:.36)+'" '+(x?'':'stroke-dasharray="3 6"')+'/>').join('')+'</svg>':'';
 return '<span class="piece16" style="--yaw:'+angle+'deg">'+icon+'</span>'+ring
}
function stationMarker23(unit,kind,wid){
 if(kind==='rift')return '<span class="relayModel23 '+(unit.id===-1?'relayCore23':'relayAmplifier23')+'" aria-hidden="true"><i></i></span>';
 if(kind==='surface')return '<span class="stationOrbit23" aria-hidden="true">'+planetIcon(G.worlds[wid],48)+'<i></i></span>';
 return '<span class="relayModel23 relayCore23" aria-hidden="true"><i></i></span>';
}
