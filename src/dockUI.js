// Dock drafts live only for the duration of the dialog. The fleet uses the
// same silhouettes as the shipyard, including the colours of the actual ship.
let dkView=null,dkArtId=0;
function dockSprite(design,width=110){
 const hull=design?.hull||0,col=design?.livery||0,id='dkHull'+(++dkArtId),h=DOCK_HULLS[hull];
 const [accent,light]=[['#38a4c9','#affaff'],['#b45532','#ffbf64'],['#7a6ed0','#dfbbff'],['#b03660','#ffadcc'],['#278878','#b6ffe7'],['#c18d3e','#ffeab4']][col];
 const defs='<defs><linearGradient id="'+id+'" x1="0" x2="0" y1="0" y2="1"><stop stop-color="#53627b"/><stop offset=".21" stop-color="#c1d4e8"/><stop offset=".44" stop-color="#798eae"/><stop offset=".52" stop-color="#384866"/><stop offset=".92" stop-color="#17253d"/><stop offset="1" stop-color="#8096b9"/></linearGradient></defs>';
 const metal='url(#'+id+')',path=(d,fill,stroke='#111d35',sw=1)=>'<path d="'+d+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="'+sw+'"/>';
 const [tail,nose,beam,tip,root,sweep,span]=[[49,198,10,30,88,67,34],[42,206,13,76,120,40,40],[47,203,17,33,143,103,44],[43,209,20,81,160,123,47],[33,210,23,49,173,143,51],[38,196,32,74,170,139,51]][hull];
 const engine=(x,y,w,n)=>'<g transform="translate('+x+' '+y+')">'+
  path('M1 -'+n+'L-20 0L1 '+n,'#50abff80','none')+path('M1 -'+n*.57+'L-11 0L1 '+n*.57,'#c7fdff','none')+
  path('M0 -'+n+'H'+w+'L'+(w+9)+' 0L'+w+' '+n+'H0Z',metal)+
  path('M3 -'+n+'V'+n,'none',light,3)+path('M9 -'+n+'V'+n+'M13 -'+n+'V'+n,'none','#263d5b',1.8)+'</g>';
 const fin=path('M'+tail+' -4 L'+tip+' -'+span+' L'+sweep+' -'+span+' L'+root+' -13 L'+(root+18)+' -6Z',metal)+
  path('M'+(tail+7)+' -7 L'+(tip+6)+' -'+(span-4)+' L'+(sweep-3)+' -'+(span-4)+' L'+(root-9)+' -12Z',accent,'#48617f')+
  path('M'+tip+' -'+span+' H'+sweep+' L'+root+' -13','none','#d9e6ed',1.8)+
  engine(Math.min(tip,sweep)-1,-span+4,Math.abs(tip-sweep)+9,4)+
  (hull>1?engine(tail-4,-beam-3,root-tail-19,6):'');
 const body=hull===5?'<ellipse cx="114" cy="0" rx="70" ry="51" fill="'+metal+'" stroke="#a3aecb" stroke-width="2"/><ellipse cx="114" cy="0" rx="49" ry="45" fill="none" stroke="'+accent+'" stroke-width="7"/>':'';
 let spine=path('M'+tail+' -'+beam+' L'+(tail+52)+' -'+beam+' L'+(nose-21)+' -'+Math.ceil(beam*.47)+' L'+nose+' 0 L'+(nose-21)+' '+Math.ceil(beam*.47)+' L'+(tail+52)+' '+beam+' H'+tail+'Z',metal)+
  path('M'+(tail+23)+' -'+(beam*.6)+' L'+(nose-35)+' -4 L'+(nose-7)+' 0 L'+(nose-35)+' 4 L'+(tail+23)+' '+(beam*.6)+'Z',accent)+
  path('M'+(tail+32)+' -1 H'+(nose-12)+' L'+(nose-31)+' 2 H'+(tail+32)+'Z',light,'none')+
  path('M'+(nose-67)+' -8 H'+(nose-46)+' L'+(nose-30)+' 0 L'+(nose-46)+' 8 H'+(nose-67)+' L'+(nose-55)+' 0Z',metal)+
  path('M'+(nose-49)+' -4 L'+(nose-36)+' 0 L'+(nose-49)+' 3Z','#a2fcff','#224166');
 for(let i=0;i<4+hull;i++)spine+='<rect x="'+(tail+22+6*i)+'" y="'+(-beam+3)+'" width="3.2" height="2.1" fill="'+(i%3?'#d0f2ff':'#ffe794')+'"/>';
 // Include shallow seams, lit ports and heat fins on the large display only.
 let detail='';
 if(width>=250){
  const panel=(x,y,w,h,c)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx=".6" fill="'+c+'"/>';
  for(let i=0;i<7;i++){
   const x=tail+11+i*12,edge=beam*(1-i*.034);
   detail+=panel(x,-edge+1,10,1.15,'#effaff60')+panel(x,edge-2,10,1.15,'#050f2b90');
   if(i<4)detail+=panel(x,-edge+1,1,edge*1.7,'#1521395c');
  }
  for(let i=0;i<6;i++){
   detail+=panel(tail-7+2.6*i,-beam*.58,1.6,beam*1.16,'#071b36bf')+panel(tail-7+2.6*i,-beam*.57,1.3,beam*.25,'#b6ddf890');
   detail+=panel(tail+40+7*i,beam*.38,3.6,1.2,i%3?'#fff0ba':'#c6f7ff');
  }
  detail+=panel(tail+15,-beam*.55,13,beam*1.1,'#26335287')+panel(tail+16,-beam*.48,10,beam*.94,'#97adbf9c');
  for(let i=0;i<3;i++)detail+=panel(tail+17+i*3,-beam*.4,1.5,beam*.8,'#102434b8');
 }
 const inner=fin+'<g transform="scale(1 -1)">'+fin+'</g>'+body+engine(tail-12,0,46,beam*.73)+spine+detail;
 return '<svg role="img" aria-label="'+h.name+'" class="dkShip" width="'+Number(width)+'" viewBox="0 0 222 120" xmlns="http://www.w3.org/2000/svg">'+defs+'<g transform="translate(0 60) rotate(-5 111 0)">'+inner+'</g></svg>';
}
function yardTime19(c,charge){
 const pp=economy(G).rows[c.id]?.pp||0;
 if(c.queue.some(k=>ecCost(G,c,k)>0))return 'Queue ahead · '+pp+' PP/T';
 return pp?'About '+Math.max(1,Math.ceil((charge-c.pp)/pp))+' T at '+pp+' PP/T':'No industry'
}
function dkOption(value,name,current,locked=false){
 return '<option value="'+esc(value)+'"'+(current===value?' selected':'')+(locked?' disabled':'')+'>'+esc(name)+'</option>';
}
function dkName(k){return TECHS[k]?.name||recoveredName20(k)||'None'}
function dkShip(){return dkView.shipId===null?null:G.ships.find(f=>f.id===dkView.shipId)}
function dkDesign(){return dkView.refit||dkView.plans[dkView.slot]}
function dkLocal(c,f){return f?.design&&f.to===null&&f.sys===G.worlds[c.id].sys}
function dkYards(){
 const ship=dkShip();
 return G.colonies.filter(c=>!ship||dkLocal(c,ship)).sort((a,b)=>Number(a.queue.some(isDock26))-Number(b.queue.some(isDock26))||ecBase(b)-ecBase(a));
}
function openDock(wid=0,slot=0,shipId=null,proposal=null){
 const ship=shipId===null?null:G.ships.find(f=>f.id===shipId);
 if(shipId!==null&&!ship?.design)return toast('Only commissioned hulls can be refitted.');
 dkView={wid,slot:G.designs[slot]?slot:0,shipId,plans:G.designs.map((_,i)=>dockTemplate(G,i)),refit:null,pickModule:'',pickSpecial:'',pane:'hull'};
 const yards=dkYards();
 if(!yards.length)return toast(ship?'Return the ship to a colony first.':'The dock requires a colony.');
 if(!yards.some(c=>c.id===wid))dkView.wid=yards[0].id;
 if(ship)dkView.refit=proposal?dockDraft(proposal):!dockEditable(G)||G.epoch17&&ship.prize17&&!ship.prize17.refit?dockAuto(G,Math.min(4,ship.design.hull+1),ship.design.hull):dockDraft(ship.design);
 dkRender(true);
}
function openRefit(shipId,wid=null){openDock(wid,0,shipId)}
function dkDirty(i){return dockEditable(G)&&JSON.stringify(dkView.plans[i])!==JSON.stringify(G.designs[i])}
function dkSwitch(i){
 if(dkShip()){
  if(!dockEditable(G)||dkShip().design.hull!==dkView.plans[i].hull)return;
  dkView.refit=dockDraft(dkView.plans[i]);
 }
 dkView.slot=i;dkRender();
}
function dkNewName(value){
 if(!dockEditable(G))return;
 dkDesign().name=value;
 const target=dkShip()?null:el10('dkSelectedName');
 if(target){
  target.textContent=value||'Unnamed';
  target.parentElement.querySelector('small').textContent=DOCK_HULLS[dkDesign().hull].name+(dkDirty(dkView.slot)?' · Edited':'');
  target.closest('button').setAttribute('aria-label','Design '+(dkView.slot+1)+' '+target.textContent+' · '+DOCK_HULLS[dkDesign().hull].name);
 }
 dkFooter();
}
function dkChange(op,value,index){
 const v=dkView,d=dkDesign(),ship=dkShip();
 if(op==='yard'){if(dkYards().some(c=>c.id===+value)){v.wid=+value;dkRender(true)}return}
 if(!dockEditable(G))return;
 switch(op){
  case 'hull':if(!ship&&DOCK_HULLS[+value]&&(!DOCK_HULLS[+value].need||G.tech.includes(DOCK_HULLS[+value].need)))d.hull=+value;break;
  case 'livery':d.livery=(d.livery+value+6)%6;break;
  case 'shield':case 'computer':d[op]=value;break;
  case 'special':v.pickSpecial=value;break;
  case 'module':v.pickModule=value;break;
  case 'install':
   if(d.specials.length<8&&v.pickSpecial&&!d.specials.includes(v.pickSpecial)){
    d.specials.push(v.pickSpecial);
    if(v.pickSpecial==='damper')d.shield='';
   }
   v.pickSpecial='';break;
  case 'uninstall':d.specials.splice(value,1);break;
  case 'add':if(v.pickModule&&d.groups.length<8)d.groups.push({key:v.pickModule,qty:1,profile:0});break;
  case 'drop':d.groups.splice(value,1);break;
  case 'profile':d.groups[index].profile=+value;break;
  case 'count':d.groups[index].qty=Math.max(1,Math.min(999,Math.floor(+value||1)));break;
  case 'fill':{
   const gs=dockStats(G,d);
   d.groups[value].qty=Math.max(1,Math.min(999,d.groups[value].qty+Math.floor(gs.free/gs.groups[value].space)));break;
  }
  case 'clear':d.groups=[];d.specials=[];d.shield='';d.computer='';break;
  case 'auto':{
   const auto=dockAuto(G,Math.min(4,1+d.hull),d.hull);
   Object.assign(d,{groups:auto.groups,specials:auto.specials,shield:auto.shield,computer:auto.computer});break;
  }
  case 'reset':if(ship)v.refit=dockDraft(ship.design);else v.plans[v.slot]=dockTemplate(G,v.slot);break;
 }
 dkRender();
}
function dkAccept(build){
 const v=dkView,d=dkDesign(),ship=dkShip(),prev=G.designs[v.slot];
 if(!ship&&dockEditable(G)&&!dockUpdate(G,v.slot,d))return toast('Review the design before saving.');
 if(build){
  const ok=ship?dockRefit(G,v.wid,ship.id,d):dockQueue(G,v.wid,v.slot);
  if(!ok){G.designs[v.slot]=prev;return toast('This yard cannot accept the order. Review its queue.')}
  refreshMap();if(ship)openBuild(v.wid);else openBuild(v.wid,'Shipyard',v.slot);toast((ship?ship.name+' entered the yard.':d.name+' added to construction.')+' The order keeps this configuration.');return;
 }
 refreshMap();dkRender();
 const note=el10('dkFooter').querySelector('.dkComment');
 note.textContent=d.name+' saved in slot '+(v.slot+1)+'. '+(note.classList.contains('dkAlert')?note.textContent:'Choose Shipyard to queue several copies.');
}
function dkButton25(label,action,body,active=false,disabled=false,kind='',tip=''){
 return '<button type="button" class="dkChoice25 '+kind+'" onclick="'+esc(action)+'" aria-label="'+esc(label)+'"'+(active===null?'':' aria-pressed="'+!!active+'"')+(disabled?' disabled':'')+(tip?' title="'+esc(tip)+'"':'')+'>'+body+'</button>'
}
function dkPlanBar(){
 const v=dkView,ship=dkShip();
 const plans=v.plans.map((plan,i)=>{
  const match=!ship||dockEditable(G)&&plan.hull===ship.design.hull;
  const name=plan.name||'Unnamed',h=DOCK_HULLS[plan.hull],changed=dkDirty(i);
  return dkButton25((ship?'Copy ':'Design '+(i+1)+' ')+name+' · '+h.name,'dkSwitch('+i+')',
    '<span aria-hidden="true">'+dockSprite(plan,77)+'</span><span><b '+(!ship&&v.slot===i?'id="dkSelectedName"':'')+'>'+esc(name)+'</b><small>'+h.name+(changed?' · Edited':'')+'</small></span>',
    ship?null:i===v.slot,!match,'dkPlan25',match?name+' · '+h.name:'Refits must keep the original hull')
 }).join('');
 return (ship?'<div class="dkHint">'+esc(refitProposal27(ship,v.refit))+' · Choose a matching design to copy it.</div>':'')+'<div class="dkPlans25" role="group" aria-label="Ship designs">'+plans+'</div>'
}
function dkHulls(d,readOnly){
 const rows=technologyHulls16(G,d,dkView.wid);
 return '<section class="dkPanel dkHullPanel25"><h3>Hull class '+btn('Compare hulls','compareHulls16()')+'</h3><div class="dkHullGrid25">'+rows.map(r=>{
  const held=!!r.missing,selected=r.hull===d.hull,h=DOCK_HULLS[r.hull];
  const note=held?'See research':r.metrics.capacity+' space · '+h.cp+' CP';
  const hint=held?r.issue:r.name+' · '+r.metrics.capacity+' space · '+r.cost+' PP'+(r.issue?' · '+r.issue:'');
  const action=held?"openTechnology16('"+r.missing+"',true)":"dkChange('hull',"+r.hull+")";
  return dkButton25(r.name+' · '+(held?r.issue:note),action,hullPortrait25(r.hull,'hullPreview25')+'<span><b>'+r.name+'</b><small>'+note+'</small></span>',
    held?null:selected,readOnly&&!held,'dkHull25'+(held?' dkLocked25':''),hint)
 }).join('')+'</div><div class="dkHint">'+(dkShip()?'A refit keeps its original hull.':readOnly?'The shipyard chooses equipment automatically.':'Capacity includes fitted pods and known construction improvements.')+'</div></section>'
}
function dkPane21(pane){
 if(!['hull','weapon','systems'].includes(pane))return;
 dkView.pane=pane;dkRender(true);el10('dock-pane-'+pane)?.focus?.()
}
// A disposable, single-ship preview. The ordinary encounter builder supplies
// the numbers, including trained crew, special equipment and recovered designs.
// No campaign orders, RNG calls, discovery flags or save writes are issued.
function dkProfile26(s,c,d,ship=null){
 const design=d.seal?d:dockSnapshot(s,d);
 const f=ship?{...ship,design,wear16:0}:{id:s.shipNext,type:'scout',name:d.name,design};
 if(!ship){
  if(s.epoch17)initCrew17(s,f);
  dockCommission(s,f,c);
 }
 f.sys=5;f.to=null;
 const view={...s,ships:[f],terrain16:null,stars:s.stars.slice(),orionOpen:false,
  relay20:{...s.relay20,quarantine:0},council:{pending:false},over:null};
 view.stars[5]={...s.stars[5],known:true};
 const u=startGrid12(view,'orion',0).units[0],fit=dockStats(s,design);
 return {damage:u.banks?u.banks.reduce((n,g)=>n+g.points,0):u.power,shield:u.maxShield??0,
  armor:u.plateMax??0,hull:u.max,move:u.pace,rating:dockRating(f),power:fit.power,guard:fit.guard,agility:fit.agility}
}
const dkScales26=[
 ['damage','Volley damage',24,'#ffb56f','Full volley before target effects. Range, profiles and special effects can change the result.'],
 ['shield','Shield / face',15,'#63c8f6','Strength on each of four faces in open space.'],
 ['armor','Armor',12,'#b4a5fc','Armor points protecting the hull.'],
 ['hull','Hull HP',40,'#65d5be','Hull points at full integrity.'],
 ['move','Movement',6,'#a6d68e','Movement in cells per round, before terrain effects.']
];
function dkMeters26(d){
 const s=dkShip(),c=colonyAt(G,dkView.wid),original=s?s.design:dockTemplate(G,dkView.slot);
 const now=dkProfile26(G,c,d,s),was=dkProfile26(G,c,original,s);
 const totals=dockStats(G,d);
 const rows=dkScales26.filter(([k])=>G.realm16||!['shield','armor'].includes(k)).map(([k,label,range,color,tip])=>{
  const n=now[k],base=was[k],delta=n-base;
  while(range<Math.max(n,base))range*=2;
  const shift=delta?(delta>0?'+':'−')+Math.abs(delta):'';
  const detail=label+' '+n+(shift?' ('+shift+' from '+base+')':'')+'. '+tip;
  return '<div class="dkRow26" data-stat="'+k+'" data-value="'+n+'" data-base="'+base+'" style="--ink26:'+color+'" title="'+esc(detail)+'">'+
   '<span>'+label+'</span><span aria-hidden="true" class="dkScale26"><i style="width:'+(100*n/range)+'%"></i>'+
   (delta?'<em style="left:clamp(0px,'+(100*base/range)+'%,calc(100% - 2px))"></em>':'')+'</span><b>'+n+'</b><small class="'+(delta<0?'less26':'')+'">'+shift+'</small></div>'
 }).join('');
 const change=dkScales26.some(([key])=>now[key]!==was[key]);
 return '<div class="dkLegend26"><strong>Performance</strong><span>'+(change?'Change vs '+(s?'current ship':'saved design'):'In open space')+'</span></div>'+rows+
 '<div class="dkQuick26"><b class="'+(totals.free<0?'dkAlert':'')+'">'+totals.free+' / '+totals.space+' space free</b><b>'+dockPrice(G,d,s)+' PP</b><b>'+totals.cp+' CP</b></div>'+
 '<div class="dkFit26">'+[['Rating','rating'],['Arrays','power'],['Guard','guard'],['Agility','agility']].map(([name,k])=>'<span>'+name+' <b>'+now[k]+'</b></span>').join('')+'</div>'
}
function dkLive26(input,i,commit=false){
 const d=dkDesign(),row=d.groups[i];
 if(!row||!dockEditable(G))return;
 // A blur can follow pointerdown on Save. Keep that button in the DOM
 // until the click lands, even when a quantity was pasted or cleared.
 const quantity=Math.max(1,Math.min(999,Math.floor(+input.value||1)));
 if(commit)input.value=quantity;
 if(row.qty===quantity)return;
 row.qty=quantity;
 const g=dockStats(G,d).groups[i];
 const plan=el10('dkSelectedName')?.parentElement?.querySelector('small');
 if(plan)plan.textContent=DOCK_HULLS[d.hull].name+(dkDirty(dkView.slot)?' · Edited':'');
 const brief=input.closest('.dkGroup').querySelector('.dkAmount26');
 if(brief)brief.textContent=(g.space*row.qty)+' space · '+(g.cost*row.qty)+' base PP';
 el10('dkMeters26').innerHTML=dkMeters26(d);
 dkFooter();
}
function dkOpenYard26(){
 const v=dkView;
 if(dkShip())return;
 if(dkDirty(v.slot)){
  if(!dockUpdate(G,v.slot,dkDesign()))return toast('Check your design before opening the shipyard.');
  refreshMap()
 }
 openBuild(v.wid,'Shipyard',v.slot)
}
function dkPreview(d,z,ro){
 const s=dkShip(),disabled=ro?' disabled':'';
 const colors=['blue','copper','violet','rose','jade','gold'];
 return '<section class="dkPanel dkPreview"><div class="dkStage" style="--paint25:'+['#80d3fe','#f69553','#aa8ff3','#ed8dad','#76dcb7','#f7c95f'][d.livery]+'">'+
  '<div class="dkClass">'+DOCK_HULLS[d.hull].name+'</div><div class="dkFrame">'+
  dkButton25('Previous livery',"dkChange('livery',-1)",'‹',null,ro,'dkTiny','Previous livery')+hullPortrait25(d.hull,'largeHull25')+dkButton25('Next livery',"dkChange('livery',1)",'›',null,ro,'dkTiny','Next livery')+'</div><small class="dkPaint25">'+dockSprite(d,49)+' Livery · '+colors[d.livery]+'</small></div>'+
  '<label class="dkNaming"><span>'+(s?'Refit as':'Design')+'</span><input type="text" maxlength="20" value="'+esc(d.name)+'" oninput="dkNewName(this.value)" aria-label="Design name" autocomplete="off" spellcheck="false"'+disabled+'></label>'+
  '</section>';
}
function dkCatalog25(list,kind,selected,ro){
 const v=dkView,d=dkDesign(),ship=dkShip(),base=dockPrice(G,d,ship),slot=kind==='shield'||kind==='computer';
 const card=(k)=>{
  const trial=dockDraft(d);
  if(slot)trial[kind]=k;
  else if(kind==='module')trial.groups.push({key:k,qty:1,profile:0});
  else {trial.specials.push(k);if(k==='damper')trial.shield=''}
  const stats=dockStats(G,trial),resolved=k==='auto'?stats[kind]:k;
  const eq=resolved?dockGear(G,trial,resolved):null;
  const name=k==='auto'?'Auto · '+dkName(resolved):dkName(k);
  const delta=dockPrice(G,trial,ship)-base,unit=delta>0?'+'+delta:String(delta);
  const meta=(eq?eq.space:0)+' space · '+(slot&&selected===k?'Fitted':unit+' PP');
  const art=resolved?techArt25(resolved,'dkArt25'):'<span class="dkNull25" aria-hidden="true">'+(k==='auto'?'A':'−')+'</span>';
  return dkButton25(name+' · '+meta,"dkChange('"+kind+"','"+k+"')",art+'<span><b>'+esc(name)+'</b><small>'+meta+'</small></span>',
    selected===k,ro,'dkGear25',name+' · '+meta+(eq?' · '+eq.cost+' base PP':''))
 };
 return '<div role="group" aria-label="'+({module:'Choose array',special:'Choose special system',shield:'Choose shield',computer:'Choose computer'})[kind]+'" data-bay="'+kind+'" class="dkCatalog25">'+list.map(card).join('')+'</div>'
}
function dkSystems(d,z,ro){
 let rows='';
 for(const [title,slot,info] of [['Drive','drive',fleetSpeed(G)+' pc/turn'],['Fuel','fuel',G.tech.includes('range4')?'Unlimited':dockRange(G,{type:'scout',design:d})+' pc'],['Armor','armor','Automatic']]){
  const key=dockBest(G,slot);
  rows+='<div class="dkRun">'+(key?techArt25(key,'dkArt25'):'')+'<span>'+title+'</span><b>'+esc(!key&&slot==='drive'&&fold13(G)?'Trans-Dimensional':dkName(key))+'</b><small>'+((key||slot==='drive'&&fold13(G))?info:'Research')+'</small></div>';
 }
 for(const slot of ['shield','computer']){
  rows+='<div class="dkSlot25"><h4>'+(slot==='shield'?'Shield':'Computer')+'</h4>'+dkCatalog25(['auto','',...dockKeys(G,slot)],slot,d[slot],ro)+'</div>';
 }
 return '<section class="dkPanel dkSystems"><h3>Ship systems <small>'+z.cp+' command point'+(z.cp>1?'s':'')+'</small></h3>'+rows+
 '<div class="dkHint">Drive and fuel improve fleetwide. Other equipment changes on launch or refit. PP values show the change in the yard price.</div></section>';
}
function dkPicker(list,kind,disabled){
 const v=dkView,d=dkDesign(),mod=kind==='module',prop=mod?'pickModule':'pickSpecial';
 if(!list.includes(v[prop]))v[prop]=list[0]||'';
 const key=v[prop],gear=key?dockGear(G,d,key):null;
 const empty=mod?'New array groups become available through research.':'Discover a new special system or remove one to change its slot.';
 const reason=!gear?empty:Object.hasOwn(recoveredGear20,key)?recoveredRule20(key):key==='scoutlab'?'Adds '+DOCK_HULLS[d.hull].rp+' RP per turn to your empire.':key==='pods'?'Adds half the hull’s base space.':key==='tanks'?'Extends this ship’s range by 50%.':
  [gear.power?'+'+gear.power+' arrays':'',gear.guard?'+'+gear.guard+' guard':'',gear.agility?'+'+gear.agility+' agility':'',gear.grade?'Miniaturization '+gear.grade+'/5':''].filter(Boolean).join(' · ');
 let consequence='';
 if(key&&!disabled){
  const preview=dockDraft(d),before=dockStats(G,d);
  if(mod)preview.groups.push({key,qty:1,profile:0});
  else {preview.specials.push(key);if(key==='damper')preview.shield=''}
  const after=dockStats(G,preview);
  const changes=[];
  if(before.shield!==after.shield)changes.push('Shield changes from '+dkName(before.shield)+' to '+dkName(after.shield)+'.');
  if(after.free<0)changes.push('Needs '+(-after.free)+' more space.');
  if(changes.length)consequence='<div class="dkAlert">'+esc(changes.join(' '))+'</div>';
 }
 return (key?dkCatalog25(list,kind,key,disabled):'')+'<div class="dkPicker"><div class="dkHint" aria-live="polite">'+(key?'<b>'+esc(dkName(key))+'</b> ':'')+esc(reason)+consequence+'</div>'+
  (gear?btn(mod?'Add group':'Install',mod?"dkChange('add')":"dkChange('install')",'active',disabled):'')+'</div>';
}
function dkGroups(d,z,ro){
 const rows=d.groups.map((g,i)=>{
  const m=z.groups[i],p=DOCK_PROFILES.map((name,n)=>dkButton25(name+' profile for group '+(i+1),"dkChange('profile',"+n+","+i+")",name+(m.grade<n?' · M'+n:''),(g.profile||0)===n,ro||n>m.grade,'',n>m.grade?'Requires miniaturization level '+n:name)).join('');
  return '<div class="dkGroup"><strong title="'+esc(TECHS[g.key]?.desc||recoveredRule20(g.key))+'">'+esc(dkName(g.key))+'<small><span class="dkAmount26">'+m.space*g.qty+' space · '+m.cost*g.qty+' base PP</span> · M'+m.grade+(Object.hasOwn(recoveredGear20,g.key)?' · Recovered pattern':G.epoch17?' · '+fieldKind17(g.key,g.profile)+' · '+fieldRules17[fieldKind17(g.key,g.profile)][0]+' cells':'')+'</small></strong>'+
   '<div class="dkProfiles25" role="group" aria-label="Profile for group '+(i+1)+'">'+p+'</div>'+
   '<input aria-label="Quantity in group '+(i+1)+'" type="number" min="1" max="999" oninput="dkLive26(this,'+i+')" value="'+g.qty+'" onchange="dkLive26(this,'+i+',true)"'+(ro?' disabled':'')+'>'+
   btn('Fill',"dkChange('fill',"+i+")",'dkTiny',ro,'Use the available space')+dkButton25('Remove group '+(i+1),"dkChange('drop',"+i+")",'×',null,ro,'dkTiny','Remove group '+(i+1))+'</div>';
 }).join('');
 return '<section class="dkPanel dkGroups25"><h3>Array groups <small>'+d.groups.length+' / 8</small></h3>'+dkPicker(dockKeys(G,'module'),'module',ro||d.groups.length>=8)+
  (rows||'<div class="dkEmpty">No arrays fitted. Add a group to choose its quantity and profile.</div>')+
  '<div class="dkHint">Each card shows the change in the yard price. M1 and M2 unlock profiles. Later research reduces size and cost.</div>'+(G.epoch17?'<details class="compact21"><summary>Array profiles and effects</summary>'+gearGuide17(d)+'</details>':'')+'</section>';
}
function dkSpecials(d,z,ro){
 const options=dockKeys(G,'special').filter(k=>!d.specials.includes(k));
 const groups=d.specials.map((k,i)=>{
  const p=z.special[i];
  return dkButton25('Remove '+dkName(k),"dkChange('uninstall',"+i+")",techArt25(k,'dkArt25')+'<span>'+esc(dkName(k))+'</span><small>'+p.space+' sp ×</small>',null,ro,'','Remove '+dkName(k)+' · '+(TECHS[k]?.desc||recoveredRule20(k)));
 }).join('');
 return '<section class="dkPanel"><h3>Special systems <small>'+d.specials.length+' / 8</small></h3>'+dkPicker(options,'special',ro||d.specials.length>=8)+'<h4>Fitted systems</h4>'+(groups?'<div class="dkSlots">'+groups+'</div><div class="dkHint">Select a fitted system to remove it.</div>':'<div class="dkEmpty">Eight free slots. Choose a system above to inspect it.</div>')+'</section>';
}
function dkFooter(){
 const v=dkView,c=colonyAt(G,v.wid),d=dkDesign(),s=dkShip(),z=dockStats(G,d),ro=!dockEditable(G);
 const shape=dockShape(G,d),issue=z.free<0?'Remove '+(-z.free)+' space to fit this hull.':!shape?(G.generation20&&dockConflict20(d)||'Use 1–20 letters, digits, spaces or hyphens. Begin with a letter or digit.'):dockIssue(G,c,d,s);
 const charge=dockPrice(G,d,s),cost=(s?'Queue refit':'Build 1')+' · '+charge+' PP';
 const trained=s?s.academy:c.built.includes('academy');
 const desc=(trained?'Academy crew +1. ':'')+(s?'Rating '+dockRating(s)+' → '+(z.rating+(trained?1:0))+' · The ship leaves orbit until work finishes. Refit orders cannot be cancelled.':
  ro?'Automatic designs are active. New orders use current research.':'Build queues one ship. Use Shipyard to choose a quantity.');
 const fallback=d.shield==='auto'&&dockBest(G,'shield')!==z.shield?'Automatic shield adjusted to fit · '+dkName(z.shield)+'. ':'';
 const controls=btn(cost,'dkAccept(true)','gold',!!issue)+(!ro&&!s?btn('Save design','dkAccept(false)','',!shape||G.over):'')+
  (!s?btn(dkDirty(v.slot)?'Save & open Shipyard':'Shipyard','dkOpenYard26()','dkToYard26',dkDirty(v.slot)&&(!shape||G.over),'Choose a quantity from saved ship designs'):'')+
  btn('Close designer','dismiss()');
 el10('dkFooter').innerHTML='<div class="dkTotals" role="status"><div><b class="'+(z.free<0?'dkAlert':'')+'">'+z.free+' / '+z.space+' space free</b><div class="dkGauge"><i style="width:'+Math.min(100,100*z.used/z.space)+'%"></i></div></div>'+
 '<div><b>'+(G.balance19?charge:z.cost)+' PP</b><small>'+(G.balance19?yardTime19(c,charge):'Design cost')+'</small></div><div><b>'+z.cp+' CP'+(z.rp?' · +'+z.rp+' RP':'')+'</b><small>Fleet service</small></div><div class="dkComment'+(issue?' dkAlert':'')+'">'+esc(issue||fallback+desc)+'</div></div>'+
 '<div class="dkButtons">'+controls+'</div>';
}
function dkLocation25(c){
 const w=G.worlds[c.id],yards=dkYards(),caption=ecBase(c)?'Orbital yard':'Small hulls only';
 const current='<b>'+esc(w.name)+'</b><small>'+caption+'</small>';
 return '<div class="dkPort25">'+planetIcon(w,36)+'<span>'+current+'</span>'+
  (yards.length>1?btn('Change yard','dkChooseYard25()'):'')+'</div>'
}
function dkChooseYard25(){
 const yards=dkYards(),v=dkView,b=economy(G);
 const order=dockPrice(G,dkDesign(),dkShip());
 const options=yards.map(c=>{
  const w=G.worlds[c.id],issue=dockIssue(G,c,dkDesign(),dkShip());
  return dkButton25(w.name+' · '+b.rows[c.id].pp+' PP per turn',"dkChange('yard',"+c.id+")",planetIcon(w,42)+'<span><b>'+esc(w.name)+'</b><small>'+esc(ecBase(c)?'Orbital yard':'Small hulls only')+' · '+b.rows[c.id].pp+' PP per turn</small><small>'+esc(issue||yardTime19(c,order))+'</small></span>',v.wid===c.id,false,'dkGear25')
 }).join('');
 show('Choose shipyard','<div class="dk11">'+btn('Back to draft','dkRender(true)')+'<div class="dkPorts25">'+options+'</div></div>','Select a colony to review its quote',true)
}
function dkRender(reset=false){
 const v=dkView,d=dkDesign(),s=dkShip(),c=colonyAt(G,v.wid),z=dockStats(G,d),ro=!dockEditable(G),host=el10('inside'),scroll=reset?0:host.scrollTop;
 const was=reset?null:document.activeElement,action=was?.getAttribute?.('onclick'),inputName=was?.getAttribute?.('aria-label');
 const offsets=reset?[]:Array.from(host.querySelectorAll('.dkCatalog25,.dkPlans25'),n=>[n.scrollTop,n.scrollLeft]);
 const expand=!reset&&host.querySelector('.dkTools25')?.open;
 const local=G.ships.filter(f=>dkLocal(c,f));
 const refits=s?btn('Return to new designs','openDock('+v.wid+')'):
  local.map(f=>dkButton25('Refit '+f.name,'openRefit('+f.id+','+v.wid+')',dockSprite(f.design,60)+'<span>Refit '+esc(f.name)+'<small>'+DOCK_HULLS[f.design.hull].name+'</small></span>',null,false,'dkGear25')).join('');
 const tabs=[['hull','Hull and performance'],['weapon','Weapons'],['systems','Systems']].map(([id,label])=>
  '<button id="dock-pane-'+id+'" type="button" aria-pressed="'+(v.pane===id)+'" class="'+(v.pane===id?'active':'')+'" onclick="dkPane21(\''+id+'\')">'+label+'</button>').join('');
 const top=dkPlanBar()+'<div class="dkNav25"><div class="dockTabs21">'+tabs+'</div>'+dkLocation25(c)+'</div>';
 const extra='<details class="compact21 dkTools25"'+(expand?' open':'')+'><summary>Refits and design tools</summary><div class="barrow">'+btn('Fleet refits','openRefitRoster16()')+
  btn('Compare research',"openTechnology16('"+(G.program16?.at(-1)||G.study||sciNext(G,7).id)+"',true)")+
  (!ro?btn('Empty design',"dkChange('clear')")+btn('Use automatic loadout',"dkChange('auto')")+btn('Reset draft',"dkChange('reset')"):'')+'</div>'+
  (refits?'<div class="dkPorts25">'+refits+'</div>':'<div class="dkHint">No local ships to refit.</div>')+'</details>';
 const tools=v.pane==='weapon'?dkGroups(d,z,ro):v.pane==='systems'?'<div class="dockSystems21">'+dkSystems(d,z,ro)+dkSpecials(d,z,ro)+'</div>':
  dkHulls(d,ro||!!s)+(G.relic18?.known.length?'<p class="dkHint">Recovered equipment is available in Weapons and Systems.</p>':'');
 const content='<div class="dkWork26 dkMode26-'+v.pane+'"><div class="dkConsole26">'+dkPreview(d,z,ro)+
  '<div id="dkMeters26" role="status" aria-label="Ship performance" aria-atomic="true">'+dkMeters26(d)+'</div></div>'+
  '<div class="dkEditor26">'+tools+'</div></div>';
 const html='<div class="dk11">'+top+'<div class="dockContent21">'+content+'</div><div id="dkFooter"></div>'+extra+'</div>';
 show(s?'Refit · '+s.name:'Design Dock',html,ro?'Automatic designs':s?'Same hull only':'Five ship designs',true);
 dkFooter();host.scrollTop=scroll;
 const shelves=Array.from(host.querySelectorAll('.dkCatalog25,.dkPlans25'));
 shelves.forEach((n,i)=>{n.scrollTop=offsets[i]?.[0]||0;n.scrollLeft=offsets[i]?.[1]||0});
 for(const shelf of shelves){
  const choice=shelf.querySelector('[aria-pressed=true]');
  if(!choice)continue;
  const tile=choice.getBoundingClientRect(),bounds=shelf.getBoundingClientRect();
  if(tile.right>bounds.right)shelf.scrollLeft+=tile.right-bounds.right+3;
  if(tile.left<bounds.left)shelf.scrollLeft-=bounds.left-tile.left+3;
  if(tile.bottom>bounds.bottom)shelf.scrollTop+=tile.bottom-bounds.bottom+3;
  if(tile.top<bounds.top)shelf.scrollTop-=bounds.top-tile.top+3;
 }
 if(reset||!action&&!inputName)return;
 const focus=Array.from(host.querySelectorAll('button:not(:disabled),input')).find(n=>action?n.getAttribute('onclick')===action:n.getAttribute('aria-label')===inputName)||
  host.querySelector('#dock-pane-'+v.pane);
 focus?.focus({preventScroll:true});
}
