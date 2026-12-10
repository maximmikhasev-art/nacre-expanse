let selected12=0,scan12=false;
function practice12(){begin12('drill')}
function begin12(kind,wid=0){
 if(kind==='rival')return prospect14(wid);
 if(kind!=='drill'&&!G.tactical)return;
 if(kind!=='drill'&&!confirm('Enter the encounter? Up to '+(G.epoch17?'twelve':'six')+' of your strongest local ships will participate. Lost ships are permanently removed. You can withdraw survivors.'))return;
 if(enter12(G,kind,wid)){selected12=0;scan12=false;save10();draw12()}
}
function prospect14(id,sys18=null,objective=null){
 const b=startGrid12(G,'rival',id,sys18),r=G.rivals[id];
 if(!b||G.battle)return toast('Both fleets must still be in this system.');
 const column=opponent=>{
  const team=b.units.filter(q=>q.enemy===opponent);
  const list=team.map(q=>'<div class="flightRow14"><strong>'+esc(q.name)+'</strong><small>'+q.hp+' integrity · '+q.power+' power · '+q.pace+' move</small></div>').join('');
  return '<section><div class="flightWho14">'+racePortrait(opponent?r.race:G.race,50)+'<div><h3>'+esc(opponent?r.name:empireName13(G))+'</h3><small>'+team.length+(team.length===1?' ship':' ships')+'</small></div></div>'+list+'</section>'
 };
 const selectedPlanet=battleObjective24(G,id,b.sys,objective)?objective:null;
 const selector=G.horizon18?','+b.sys+','+selectedPlanet:'';
 const note=b.reserve?' The '+(G.epoch17?'twelve':'six')+' highest-rated ships will enter. Another '+b.reserve+(b.reserve===1?' remains':' remain')+' in reserve.':'';
 show(b.title,'<div class="flightRoster14">'+column(false)+column(true)+'</div>'+(b.strategic?'<p>Strategic resolution · projected chance '+strategicChance16(b)+'%</p>':'')+
  '<p class="sub">These are the ships now in orbit. Lost ships are permanently removed when you accept the result. You can withdraw the survivors during manual play.'+note+'</p>'+
  '<div class="barrow">'+(G.tactical?btn('Take command','commitRival14('+id+',false'+selector+')','gold'):'')+btn('Auto resolve','commitRival14('+id+',true'+selector+')',G.tactical?'':'gold')+btn('Back',selectedPlanet!==null?'openRealms16('+selectedPlanet+')':'openBorder14('+id+')')+'</div>',G.stars[b.sys].name+'  /  Local fleets')
}

function commitRival14(id,automatic=false,sys18=null,objective=null){
 if(!enter12(G,'rival',id,sys18,objective))return toast('This encounter is no longer available.');
 selected12=0;scan12=false;
 if(automatic||!G.tactical)auto12(G);
 save10();draw12()
}
function act12(id,op){
 if(!G.battle)return;
 if(op==='jump'){foldTarget17=foldTarget17===id?null:id;draw12();return}
 foldTarget17=null;
 const willAct=Number.isInteger(op)||['auto','round','guard','pass','retreat','left','right','divert','restore'].includes(op)||typeof op==='string'&&/^(capture|raid|fold):/.test(op);
 const before=willAct?board12(G):null;
 let accepted=false;
 if(op==='select')selected12=id;
 else if(op==='scan')scan12=!scan12;
 else if(op==='wait'){
  const a=board12(G).units.filter(q=>!q.enemy&&!q.used&&q.hp);
  if(a.length)selected12=a[(1+a.findIndex(q=>q.id===id))%a.length].id
 }
 else if(op==='auto'||op==='round')accepted=auto12(G,op==='round');
 else if(op==='leave'){
  const {kind,wid,sys18,objective24}=G.battle;
  const system=kind==='rival'?sys18??board12(G).sys:null;
  if(close12(G)){
   spaceCancel23();
   selected12=0;scan12=false;dismiss();
   if(G.over)doTurn10();else if(G.balance19&&kind==='orion'&&G.orionOpen)openRelic18();else if(kind==='surface')openRealms16(wid);else if(kind==='rival'){
    const id=operationWorld21(system,objective24);
    if(id!==null)openRealms16(id);else openBorder14(wid)
   }else if(kind==='raid')openNews15();else if(!['drill','academy','manoeuvres'].includes(kind)&&G.log[0]?.kind==='legend')journal10(true);
   return
  }
 }
 else accepted=order12(G,id,op);
 save10();draw12(accepted&&before?{before,id,op}:null)
}
function frameBattleAction24(scroller,theatre,grid,b,action){
 const traces=b.traces16;
 if(!grid||action.op==='auto')return;
 const attacker=action.before.units.find(u=>u.id===action.id);
 const direct=Number.isInteger(action.op)&&attacker?traces?.find(([from,to])=>from===attacker.pos&&to===action.op):null;
 let interval=direct||traces?.at(-1);
 if(!interval){
  const movers=action.before.units.flatMap(old=>{
   const next=b.units.find(q=>q.id===old.id);
   return next?.hp&&old.pos!==next.pos?[{old,next}]:[]
  });
  const moved=movers.find(m=>m.old.id===action.id)||movers.find(m=>!m.old.enemy)||movers[0];
  if(!moved)return;
  interval=[moved.old.pos,moved.next.pos]
 }
 const [from,to]=interval;
 const tile=pos=>grid.querySelector('[data-space-cell23="'+pos+'"]')?.getBoundingClientRect();
 const origin=tile(from),target=tile(to);
 if(!origin)return;
 const delta=(a,z,lo,hi)=>{
  const start=Math.min(a[0],z[0]),end=Math.max(a[1],z[1]);
  if(end-start<=hi-lo)return start<lo?start-lo:Math.max(0,end-hi);
  return a[0]<lo?a[0]-lo:Math.max(0,a[1]-hi);
 };
 const margin=6,body=scroller.getBoundingClientRect(),board=theatre.getBoundingClientRect(),impact=target||origin;
 scroller.scrollTop+=delta([origin.top,origin.bottom],[impact.top,impact.bottom],body.top+margin,body.top+scroller.clientHeight-margin);
 if(theatre.scrollWidth>theatre.clientWidth)theatre.scrollLeft+=delta([origin.left,origin.right],[impact.left,impact.right],board.left+margin,board.left+theatre.clientWidth-margin);
}
function draw12(animation=null){
 spaceCancel23();
 const b=board12(G),k=G.battle.kind,last=G.battle.moves.at(-1),container=el10('inside');
 const previous=container.querySelector('.battle12');
 const scroll=previous?container.scrollTop:0,pan=previous?.scrollLeft||0;
 const active=previous&&container.contains?.(document.activeElement)?document.activeElement:null;
 const ready=b.units.filter(a=>!a.enemy&&a.hp&&!a.used);
 const u=b.done?null:ready.find(q=>q.id===selected12)||ready.find(q=>q.id===last?.[0]&&(q.moved||q.banks?.some(g=>g.spent)))||ready[0];
 if(u)selected12=u.id;
 const moves=u?options12(b,u):[],us=b.units.filter(q=>!q.enemy),foes=b.units.filter(q=>q.enemy);
 const con=G.rivals[G.battle.wid],theirName=k==='rival'?con.name:k==='surface'?G.rivals[G.worlds[G.battle.wid].owner].name:k==='drill'||k==='academy'||k==='manoeuvres'?'Simulation':k==='rift'||k==='raid'?'Scatter Fleet':'Quarantine Array';
 const teamName=(ours)=>ours?empireName13(G):theirName;
 const roster=(list,ours)=>{
  const top='<div class="flightLabel14"><span>'+esc(teamName(ours))+'</span> <b>'+list.filter(q=>q.hp).length+'/'+list.length+'</b></div>';
  return top+list.map(q=>{
   const active=q.hp&&!q.used&&!b.done&&ours;
   const mark=q.hp?cell17(q.pos,b.wide)+(q.guard?' · Guarding':q.used?' · Done':q.moved?' · Moved':' · P'+q.power+' · M'+q.pace):q.prize?'Captured':'Lost';
   return '<button class="crew12 '+(q===u?'chosen12':'')+'" '+(active?'onclick="act12('+q.id+',\'select\')"':'disabled')+'><span>'+esc(q.name)+'</span><b>'+q.hp+' / '+q.max+'</b><i style="width:'+100*q.hp/q.max+'%"></i><small>'+mark+(q.rank17?' · '+esc(q.rank17):'')+'</small></button>'
  }).join('')
 };
 const tiles=Array.from({length:b.wide?104:54},(_,i)=>{
  const q=b.units.find(a=>a.hp&&a.pos===i),target=u&&(!b.deep||u.power>0)&&q?.enemy&&(b.wide?pulses17(b,u,q).length>0:gap12(i,u.pos)<=3),own=q&&!q.enemy&&!q.used&&u;
  if(b.wide&&b.rocks17.includes(i))return rockTile17(i).replace('<button','<button data-space-cell23="'+i+'"');
  if(b.wide&&u&&u.id===foldTarget17&&u.jumps17&&!q)return foldCell17(i,u).replace('<button','<button data-space-cell23="'+i+'"');
  const label=cell17(i,b.wide)+' · '+(q?q.name+' · '+q.hp+' integrity'+(target?' · Choose opponent':''):moves.includes(i)?'Move here':'Empty');
  const f=q&&!q.enemy&&k!=='drill'&&k!=='academy'?G.ships.find(f=>f.id===q.id):null;
  const icon=!q?'':q.satellite?ringBase17():q.station?stationMarker23(q,k,G.battle.wid):q.design17?dockSprite(q.design17,75):q.enemy?k==='rival'?dockSprite({hull:Math.min(5,Math.floor(q.max/10)),livery:1},75):'<svg viewBox="0 0 80 50"><path fill="#ff9468" stroke="#ffd9a1" stroke-width="2" d="M72 4L55 25 72 46 33 38 5 25 33 12Z"/><path fill="#8b2542" d="M53 14L43 25 53 36 19 25Z"/></svg>':dockSprite(f?.design||G.designs[us.indexOf(q)+1],75);
  const marker=q?'<span class="spaceShip23" data-space-unit23="'+q.id+'">'+marker16(q,icon)+'</span>':'';
  return '<button data-space-cell23="'+i+'" aria-label="'+esc(label)+'" title="'+esc(label)+'" class="tile12 '+(q===u?'chosen12':target?'foe12':moves.includes(i)?'move12':'')+(q?.enemy?' opposing14':'')+(q?.disabled?' crippled16':'')+'" '+(own?'onclick="act12('+q.id+',\'select\')"':target||moves.includes(i)?'onclick="act12('+u.id+','+i+')"':'disabled')+'>' +marker+(q?.arcs&&!q.station?'<span class="dir16">'+(q.disabled?'×':['↑','→','↓','←'][q.heading])+'</span>':'')+(q?'<b>'+q.hp+'</b><em>'+cell17(i,b.wide)+'</em>':'')+'</button>'
 }).join('');
 const id=u?.id||0;
 const brief=b.done?[us,foes].map((list,i)=>{
  const lost=list.filter(q=>!q.hp&&!q.prize);
  return esc(teamName(!i))+' losses · '+(lost.length?esc(lost.map(q=>q.name).join(', ')):'none')
 }).join('<br>'):esc(b.note);
 const scan=scan12&&!b.done?'<div class="inspect14">'+b.units.filter(q=>q.hp).map(q=>'<div><strong>'+cell17(q.pos,b.wide)+' · '+esc(q.name)+'</strong><br>'+q.hp+' integrity · '+q.power+' power · '+q.pace+' move'+detailScan16(q)+(b.wide?scanField17(q):'')+'</div>').join('')+'</div>':'';
 const record=b.history.length?'<details class="flightLog14"><summary>Round log · '+b.history.length+' recent actions</summary>'+b.history.slice().reverse().map(e=>'<div><b>R'+e.round+'</b> '+esc(e.text)+'</div>').join('')+'</details>':'';
 const controls=b.done?btn('Return to campaign',"act12(0,'leave')",'gold'):
  btn('Scan',"act12(0,'scan')",scan12?'active':'')+btn('Wait',"act12("+id+",'wait')",'',ready.length<2,'Select another ready ship')+
  btn('Guard',"act12("+id+",'guard')",'active',false,'Reduce each hit by 4 this round')+btn('Done',"act12("+id+",'pass')")+
  btn('Auto round',"act12(0,'round')",'',false,'Complete this round and give orders again')+btn('Auto finish',"act12(0,'auto')")+
  btn(k==='drill'||k==='academy'||k==='manoeuvres'?'End exercise':'Withdraw',"act12("+id+",'retreat')")+btn('Export save','export10()');
 const help=(k==='drill'||k==='academy'||k==='manoeuvres'?'Practice leaves the campaign unchanged. ':'Lost ships are permanent. ')+
  (b.done?'Review the result and return to the map to commit it.':b.wide?'Move in steps. Amber contacts are in reach of the selected groups. A turn costs one movement point. Use Scan for profiles and damage.':'Select a ready ship. Blue squares allow a move. Choose an orange contact within three squares, guard or finish. Opponents move after your last ship. A draw ends round 30.');
 show(b.title,'<div class="battle12'+(b.wide?' theatre17':'')+'"><div class="fleets12">'+roster(us,true)+'</div><div class="grid12 spaceBoard23">'+tiles+'</div><div class="fleets12 red12">'+roster(foes,false)+'</div></div>'+
  '<div class="report12" role="status"><b>'+esc(b.done||u.name)+'</b> &nbsp; '+brief+'</div>'+battlePanel16(b,u)+'<div class="barrow orders14">'+controls+'</div>'+scan+
  '<p class="sub">'+help+'</p>'+record,
  'Round '+b.round+' / 30 · '+(k==='rival'?G.stars[b.sys].name:empireName13(G))+(b.done?'':' · '+ready.length+' ready'),true);
 container.scrollTop=scroll;
 const theatre=container.querySelector('.battle12');
 if(!theatre)return;
 theatre.scrollLeft=pan;
 if(active&&typeof restoreBattleFocus23==='function')restoreBattleFocus23(active,container);
 if(animation?.before){
  const grid=theatre.querySelector('.spaceBoard23');
  frameBattleAction24(container,theatre,grid,b,animation);
  spaceVisual23(grid,animation.before,b,animation);
 }
}
