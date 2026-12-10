let foldTarget17=null;
function school17(){
 if(!enter12(G,'manoeuvres'))return toast('Resolve the current campaign decision first.');
 selected12=1;scan12=false;foldTarget17=null;save10();draw12()
}
function rockTile17(i){
 return '<button class="tile12 rock17" disabled aria-label="'+cell17(i,true)+' · Asteroids" title="Asteroids · travel around this cell"><svg viewBox="0 0 70 60"><path fill="#655b59" stroke="#aa9382" d="M6 30L18 12 35 16 43 34 23 42 13 40Z M39 8L53 5 62 14 53 22 42 18Z M43 47L53 33 66 42 55 56Z"/><path fill="#bdad94" d="M6 30L18 12 35 16 18 21Z M39 8L53 5 62 14 48 10Z M43 47L53 33 66 42 54 39Z"/><path fill="#403d46" d="M22 42L35 16 43 34Z M53 22L62 14 49 16Z M43 47L66 42 55 56Z"/></svg></button>'
}
function ringBase17(){return '<svg viewBox="0 0 60 60"><g fill="#937863" stroke="#ffd29c" stroke-width="2"><circle cx="30" cy="30" r="17" fill="none" stroke-width="5"/><path d="M5 26H55V34H5ZM26 5H34V55H26Z"/><circle cx="30" cy="30" r="9" fill="#7c3026"/></g></svg>'}
function foldCell17(i,u){return btn(cell17(i,true),"act12("+u.id+",'fold:"+i+"')",'tile12 jump17',false,'Fold here')}
function gearGuide17(d){
 const names=[...new Set(d.groups.map(g=>fieldKind17(g.key,g.profile)))];
 return '<details class="arrayNotes17"><summary>Array behaviour on the battle map</summary>'+names.map(n=>'<p><b>'+n+' · '+fieldRules17[n][0]+' cells</b> '+fieldRules17[n][1]+'</p>').join('')+'<p>Echo and Prismatic override the base family. High Energy Focus adds one cell.</p></details>'+(G.horizon18?codexKit18(d):'')
}
function scanField17(q){
 return '<br>'+q.banks.map(g=>esc(g.mode17)+' · '+g.reach17+' cells').join(' / ')+(q.rank17?'<br>'+esc(q.rank17):'')+(q.crack17?'<br>Shield relay disrupted':'')
}
function fieldPanel17(b,u){
 const order=(label,cmd,cls='',disabled=false,title='')=>btn(label,"act12("+u.id+",'"+cmd+"')",cls,disabled,title);
 const arcs=u.arcs.map((v,i)=>'<span><small>'+arcNames16[i]+'</small><b>'+v+' / '+u.maxShield+'</b><i style="--value:'+Math.round(100*v/Math.max(1,u.maxShield))+'%"></i></span>').join('');
 const kit=u.banks.map((g,i)=>order(g.name+' · '+g.mode17+' · '+(g.spent?'Spent':g.available17>b.round?'Ready R'+g.available17:g.points+' pts / '+g.reach17+' cells'),'bank:'+i,u.bank===i?'active':'',u.switched||u.bank===i||!canPulse17(b,u,i),fieldRules17[g.mode17][1])).join('');
 const boarding=b.units.filter(v=>canBoard16(u,v)).map(v=>order('Capture '+v.name,'capture:'+v.id,'gold')+order('Raid '+v.name,'raid:'+v.id)).join('');
 const notes=[u.rank17,u.reserve18?'Reserve '+u.reserve18:'',u.costless18?'Free turns '+u.costless18:'',u.exotic18?.map(relicName18).join(' · '),u.well18?'Gravity well':'',u.crack17?'Shield relay offline':'',b.cloud?'Nebula':'',b.pending17.length?b.pending17.length+' echoes pending':''].filter(Boolean);
 const total=u.banks.reduce((n,g,i)=>n+(canPulse17(b,u,i)?g.points:0),0);
 return '<div class="systems16 tactics17"><div class="systemsHead16"><b>'+esc(u.name)+'</b><span>Move '+u.left17+' / '+u.pace+'</span><span>Armour '+u.plate+' / '+u.plateMax+'</span><span>Structure '+u.hp+' / '+u.max+'</span><span>Crew '+u.crew+'</span><small>'+esc(notes.join(' · '))+'</small></div><div class="arcs16">'+arcs+'</div><div class="barrow">'+order('↶ Left','left','',!u.left17)+order('Right ↷','right','',!u.left17)+order('Divert to shields','divert','',!u.left17||u.rerouted17||u.arcs.every(v=>v===u.maxShield),'Use remaining movement to restore depleted facings')+
 (u.jumps17?order(foldTarget17===u.id?'Cancel fold':'Fold space','jump','active',!u.left17,'One jump to any open cell per encounter'):'')+
 (u.gear17.includes('damageControl')?order('Damage control','restore','active',u.ready17>b.round||u.hp>=u.max):'')+boarding+'</div><div class="barrow">'+(kit?order('All ready · '+total,'bank:-1',u.bank<0?'active':'',u.bank<0||u.switched)+kit:'No groups fitted.')+'</div>'+
 (foldTarget17===u.id?'<p>Select a highlighted cell to fold. This uses the remaining movement.</p>':'')+
 '<details class="fieldHelp17"><summary>How this ship works</summary>'+(b.codex18?[...new Set([...u.gear17,...u.banks.map(g=>g.key18).filter(Boolean)])].map(k=>'<p><b>'+esc(recoveredName20(k)||sciName(G,k))+'</b> '+esc(recoveredRule20(k)||codexEffect18(G,k))+'</p>').join(''):'')+[...new Set(u.banks.map(g=>g.mode17))].map(n=>'<p><b>'+n+'</b> '+fieldRules17[n][1]+'</p>').join('')+'<p>Choose an individual group to keep others ready. Use Guard or Done to end the ship’s activation. Blue cells show movement around asteroids. Transfer unused movement to depleted shields with Divert. A disabled adjacent ship can be boarded.</p></details></div>'
}
const chapterScenes17=[
 ['plate17','A star in the margin','Vennor · Turn 3','The survey plate shows an unmarked star. Follow the names scratched into its edge or trust the observatory’s reconstruction.'],
 ['cross17','The outer ring','Hangfire · Turn 17','Two captains have arrived at the Ivolan frontier. The station guards a separate colony. Decide how much of the landing force you can spare.'],
 ['prize17','The captured cruiser','Neris · Turn 7','A captured Aeclan cruiser has reached port with unfamiliar systems intact. Keep it in service or dismantle it to study one discovery.'],
 ['orion17','The return address','Nacre · Turn 33','A scout and a colony ship wait beneath the Quarantine Array. You have the missing dates. The signal from Neris gives you another reason to act.'],
 ['vacancy17','No vacancies','Neris · Turn 42','Erde offers to expand industry at the yards, but all four posts are filled. Compare the impact of releasing a governor before making room.'],
 ['reserve17','The cost of staying','Caul Light II · Turn 17','A new government, a treasury under strain and Aeclan residents who still remember their own flag. Choose the terms under which they will live.'],
 ['staff17','The first class','Neris · Turn 11','Sovani can train a generation of officers or expand medical care across Neris. Compare the two careers and choose who should command the scouts.'],
 ['embassy17','Director Yso’s terms','Serae · Turn 16','An agent in Osseth territory reports a foreign presence at home. Demand a withdrawal, offer a mutual recall or pursue a missing discovery.'],
 ['witness17','The last passenger','Kyra · Turn 10','A passenger remembers an old calendar. Decide what the recording means and who should share it.']
];
function sceneArt17(key){return key==='plate17'?planetIcon({climate:'Ocean'},82):racePortrait(({cross17:'Ivolan',reserve17:'Aeclan',prize17:'Aeclan',vacancy17:'Virell',orion17:'Scatter',staff17:'Lutrine',embassy17:'Osseth',witness17:'Ivolan'})[key],82)}
function showChapter17(key){
 if(key==='prize17')return openCareer17(G.ships.find(f=>f.prize17).id);
 if(key==='vacancy17')return openLeader17('c',4);
 if(key==='orion17'){focusStar(5);return openArchive17()}
 if(key==='staff17')return openLeader17('c',0);
 if(key==='embassy17')return openEnvoy17(2);
 if(key==='plate17'||key==='witness17')return openArchive17();
 if(key==='cross17'){focusStar(13);return prospect14(5)}
 focusStar(7);openRealms16(15)
}
function landingRoster17(wid,ids=null){
 const v=worldScreen16(G,wid);if(!G.epoch17||!v||v.reason)return openRealms16(wid);
 const w=G.worlds[wid],boats=troops16(G,w.sys),selected=landingGroup17(G,w.sys,ids),used=selected.map(q=>q.id),count=selected.reduce((n,f)=>n+f.units,0);
 const list=boats.map(f=>{
  const yes=used.includes(f.id),next=yes?used.filter(n=>n!==f.id):[...used,f.id];
  return '<div class="barrow"><b>Transport '+f.id+'</b><span>'+f.units+' companies</span>'+btn(yes?'Committed':'In reserve','landingRoster17('+wid+',['+next+'])',yes?'active':'')+'</div>'
 }).join('');
 show('Landing at '+w.name,'<div class="realm16"><div class="realmHead16">'+planetIcon(w,92)+'<div><small>Fleet manifest</small><h3>'+count+' companies against '+(v.marines+v.strong)+'</h3><p>Leave ships in orbit by setting them to reserve. Only committed transports take part. One surviving company stays with a captured colony.</p></div></div><div class="landing17">'+list+'</div><p>'+selected.length+' committed · '+(boats.length-selected.length)+' held in reserve</p><div class="barrow">'+btn('Back','openRealms16('+wid+')')+btn('Select all','landingRoster17('+wid+')')+btn('Commit landing','commitGroup17('+wid+',['+used+'])','gold',count===0)+'</div></div>','Planetary campaign  /  '+sd10())
}
function commitGroup17(wid,ids){
 if(!land16(G,wid,ids))return toast('Review the landing manifest.');
 refreshMap();openGround16()
}
function charterPanel17(p,pending){
 if(!G.epoch17||!p)return '';
 if(p.charter17)return '<div class="realmNote16"><b>'+charters17[p.charter17].name+' · T'+p.signed17+'</b><p>'+(pending?charters17[p.charter17].description:'The transition is complete.')+'</p></div>';
 return pending?'<div class="barrow">'+btn('Choose a charter','reviewCharter17('+p.wid+')','gold')+'</div>':''
}
function reviewCharter17(wid){
 const c=colonyAt(G,wid),w=G.worlds[wid];
 if(!c)return openRealms16();
 const list=Object.entries(charters17).map(([k,q])=>'<article class="realmNote16"><h3>'+q.name+'</h3><p>'+q.description+'</p>'+btn('Choose '+q.name,"signCharter17("+wid+",'"+k+"')",'active',G.bc<q.price)+'</article>').join('');
 show('A charter for '+w.name,'<div class="realm16"><div class="realmHead16">'+planetIcon(w,94)+'<div><h3>'+pending16(G,c)+' million residents await integration</h3><p>These terms last for the transition. Keep the standard administration by closing this meeting without signing.</p><b>Treasury · '+G.bc+' BC</b></div></div>'+list+'<div class="barrow">'+btn('Decide later','openRealms16('+wid+')')+'</div></div>','Civil government')
}
function signCharter17(wid,choice){if(!charterOrder17(G,wid,choice))return toast('The offer has changed.');refreshMap();openRealms16(wid)}
