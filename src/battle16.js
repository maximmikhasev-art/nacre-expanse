// Chapter 10. All units are fictional board pieces. A saved encounter keeps
// orders and a starting roster signature. Every board is replayed on demand.
function surfaceGrid16(s,wid){
 // A pre-existing orbital engagement remains replayable even if an older
 // build let it start while a second rival shared the orbit.
 const replay=s.battle?.kind==='surface'&&s.battle.wid===wid;
 const v=worldScreen16({...s,battle:undefined},wid,replay);
 if(!v||v.reason||!v.strong||v.acted)return null;
 const w=s.worlds[wid];
 return {sys:w.sys,title:'Orbital defences · '+w.name,ships:[{name:w.name+' station',hp:6+v.strong*3,power:2+v.strong,pace:0}]}
}
const arcNames16=['Fore','Starboard','Aft','Port'];
function bearing16(from,to,width=9){
 const dx=to%width-from%width,dy=Math.floor(to/width)-Math.floor(from/width);
 return Math.abs(dx)>=Math.abs(dy)?dx>0?1:3:dy>0?2:0
}
function arc16(u,v){return (bearing16(u.pos,v.pos,u.wide?13:9)-u.heading+4)%4}
function prepareGrid16(s,b,kind,wid){
 b.deep=true;b.kind=kind;b.strategic=!s.tactical&&!['drill','academy'].includes(kind);b.roll=surveyHash15(s.seed,wid*971+s.turn*73+kind.length*17)%100;
 b.cloud=Number.isInteger(b.sys)&&terrainInCloud16(s,s.stars[b.sys]);
 for(const u of b.units){
  const f=!u.enemy&&kind!=='drill'&&kind!=='academy'?s.ships.find(v=>v.id===u.id):null;
  const d=f?.design,fit=d&&dockStats(null,d);
  u.station=kind==='surface'&&u.enemy;u.heading=u.enemy?3:1;
  u.crew=u.station?0:d?2+d.hull+Number(d.specials.includes('troopPods'))*2+Number(!!f.academy):u.enemy?2:4;
  u.transporter=!!d?.specials.includes('transporter');
  u.maxShield=u.station||b.cloud&&!d?.specials.includes('hard')?0:d?Math.min(12,Number(d.shield.replace('shield',''))||0):u.enemy?1:3;
  u.arcs=Array(4).fill(u.maxShield);
  u.plate=u.plateMax=u.station?0:Math.max(1,d?1+d.hull+Math.floor(fit.guard/4):u.enemy?2:3);
  u.hp=Math.max(1,u.hp-(f?.wear16||0));
  u.engines=u.pace;u.disabled=false;u.prize=false;u.bank=-1;
  u.banks=d?d.groups.map((g,i)=>({name:recoveredName20(g.key)||sciName(s,g.key),qty:g.qty,points:Math.max(1,Math.round((u.power+Math.min(7,Math.ceil(fit.power/15)))*g.qty*fit.groups[i].power/Math.max(1,fit.power)))})):
    u.enemy?[{name:'Pulse',qty:1,points:u.power}]:[{name:'Aster array',qty:2,points:Math.ceil(u.power*.6)},{name:'Vega array',qty:1,points:Math.ceil(u.power*.4)}];
  u.power=u.banks.reduce((n,x)=>n+x.points,0);
  if(u.hp*2<=u.max&&!u.station){u.disabled=true;u.pace=0}
 }
 if(kind==='academy'){
  const v=b.units.find(x=>x.id===-1);
  v.pos=28;v.disabled=true;v.hp=4;v.pace=0;v.arcs.fill(0);
  b.title='Boarding exercise · The empty watch';
  b.note='Echo has lost propulsion at B4. Kestrel can board it now. Try Capture or Raid, then finish the exercise.'
 }
 return s.epoch17?prepareCareer17(s,b,kind,wid):b
}
function noteBattle16(b,t){b.note=t;b.history.push({round:b.round,text:t});if(b.history.length>24)b.history.shift()}
function canBoard16(u,v){
 if(!u||!v||u.used||u.banks.some(g=>g.spent)||u.enemy||!v.enemy||v.station||v.guardian18||!v.hp||!u.hp||u.crew<=0)return false;
 return v.disabled&&(u.wide?separation17:gap12)(u.pos,v.pos)<=1||u.transporter&&v.arcs[arc16(v,u)]===0
}
function remaining16(u){return u.banks.reduce((sum,g)=>sum+(g.spent?0:g.points),0)}
function strike16(b,u,v,pulse=null,offset=0){
 const arc=(arc16(v,u)+offset)%4,strength=pulse??(u.bank<0?remaining16(u):u.banks[u.bank]?.points||0);
 if(!strength)return false;
 b.traces16.push([u.pos,v.pos,u.enemy]);
 const impact18=Math.max(1,Math.ceil((strength-(v.guard?4:0))/(v.exotic18?.includes('damper')?(b.generation20?2:4):1))),loss=b.codex18?codexGuard18(b,v,impact18):impact18,shield=Math.min(v.arcs[arc],loss);v.arcs[arc]-=shield;
 const plate=Math.min(v.plate,loss-shield);v.plate-=plate;
 const last18=v.ward18&&loss-shield-plate>=v.hp;
 const hull=Math.min(v.hp-Number(!!last18),loss-shield-plate);v.hp-=hull;
 if(last18){v.ward18=0;noteBattle16(b,v.name+' · the stasis field holds at one structure point.')}
 if(!v.hp&&v.enemy&&!v.station&&!u.enemy&&u.rank17)u.kills17=(u.kills17||0)+1;
 let note=u.name+' → '+v.name+' · '+arcNames16[arc]+' shield −'+shield+' · armour −'+plate+' · structure −'+hull;
 if(!v.hp)note+=v.station?' · defences offline':' · lost';
 else if(!v.station&&v.hp*2<=v.max&&!v.disabled){v.disabled=true;v.pace=0;if(b.wide)v.left17=0;note+=' · engines disabled'}
 noteBattle16(b,note);if(u.exotic18||v.exotic18)relicAfter18(b,u,v,shield,plate,hull);return true
}
function battleOrder16(b,id,op){
 if(b.done)return false;
 b.traces16=[];
 if(b.strategic)return id===0&&op==='resolve'&&strategicOutcome16(b);
 const u=b.units.find(x=>x.id===id&&!x.enemy&&x.hp&&!x.used);if(!u)return false;
 const friends=()=>b.units.filter(x=>!x.enemy&&x.hp),foes=()=>b.units.filter(x=>x.enemy&&x.hp);
 if(b.wide&&fieldAux17(b,u,op))return true;
 if(op==='retreat'){b.done='Withdrew';noteBattle16(b,'The surviving ships have disengaged.');return true}
 if(typeof op==='string'&&/^bank:(-1|[0-9])$/.test(op)){
  const i=Number(op.slice(5));if(i===u.bank||i>=u.banks.length||u.banks[i]?.spent||u.switched||b.wide&&i>=0&&!canPulse17(b,u,i))return false;
  u.bank=i;u.switched=true;noteBattle16(b,u.name+' · '+(i<0?'All groups':u.banks[i].name)+' selected for this round.');return true
 }
 if(op==='left'||op==='right'){
  if(b.wide?!u.left17:u.moved||!u.pace)return false;
  if(b.wide){if(u.costless18)u.costless18--;else u.left17--}
  u.moved=true;u.heading=(u.heading+(op==='right'?1:3))%4;
  noteBattle16(b,u.name+' turns '+op+'. Its shield facings rotate with the hull.');return true
 }
 if(typeof op==='string'&&/^(capture|raid):-([1-9]|1[0-2])$/.test(op)){
  const v=foes().find(q=>q.id===Number(op.split(':')[1]));if(!canBoard16(u,v))return false;
  if(op.startsWith('raid')){
   v.power=Math.max(0,v.power-3);v.banks[0].points=v.power;v.disabled=true;v.pace=0;if(b.wide)v.left17=0;u.crew--;
   noteBattle16(b,'A boarding raid reduces '+v.name+' to '+v.power+' power. One crew team is unavailable.')
  }else{
   const cost=v.crew,attack=u.crew;v.crew=Math.max(0,v.crew-attack);u.crew=Math.max(0,attack-cost);
   if(attack>=cost){if(u.rank17)u.captures17=(u.captures17||0)+1;v.prize=true;v.hp=0;noteBattle16(b,v.name+' captured. A prize crew will bring it into service after the encounter.')}
   else noteBattle16(b,'Boarding party repelled. '+v.name+' retains '+v.crew+' crew.')
  }
 }else if(op==='guard'){u.guard=true;noteBattle16(b,u.name+' is guarding.')}
 else if(op==='pass')noteBattle16(b,u.name+' finishes this round.');
 else if(Number.isInteger(op)){
  const v=foes().find(x=>x.pos===op);
  if(b.wide&&v){
   if(!fieldFire17(b,u,v))return false;
   if(foes().length&&u.banks.some((g,i)=>canPulse17(b,u,i))){b.note+=' · Other groups ready. Choose a new contact or finish.';return true}
  }else if(v&&gap12(u.pos,v.pos)<=3){
   if(!strike16(b,u,v))return false;
   if(u.bank>=0&&foes().length){
    u.banks[u.bank].spent=true;u.bank=-1;u.switched=false;
    if(remaining16(u)>0){
     b.note+=' · Choose a target for the remaining groups or select Done.';return true
    }
   }
  }
  else if(options12(b,u).includes(op)){
   if(b.wide)u.left17-=costs17(b,u).get(op);u.heading=bearing16(u.pos,op,b.wide?13:9);u.pos=op;u.moved=true;noteBattle16(b,u.name+' moves to '+cell17(op,b.wide)+'.');return true
  }else return false
 }else return false;
 u.used=true;
 if(!foes().length){b.done='Victory';return true}
 if(friends().some(q=>!q.used))return true;
 for(const v of foes()){
  if(b.wide){opponent17(b,v);continue}
  const a=friends().sort((l,r)=>gap12(v.pos,l.pos)-gap12(v.pos,r.pos)||l.hp-r.hp)[0];if(!a)break;
  if(gap12(v.pos,a.pos)>3&&v.pace){
   const next=options12(b,v).sort((x,y)=>gap12(x,a.pos)-gap12(y,a.pos))[0];
   if(next!=null){v.heading=bearing16(v.pos,next);v.pos=next}
  }
  if(gap12(v.pos,a.pos)<=3)strike16(b,v,a)
 }
 if(b.wide){settleRound17(b);if(b.units.some(v=>v.well18))relicEndRound18(b)}
 if(!friends().length)b.done='Defeat';
 else if(!foes().length)b.done='Victory';
 else if(b.round>=30)b.done='Stalemate';
 else{
  b.round++;
  for(const v of b.units)if(v.hp){
   v.used=v.guard=v.moved=v.switched=false;v.bank=-1;for(const g of v.banks)delete g.spent;
   if(v.crack17)v.crack17=0;else v.arcs=v.arcs.map(x=>Math.min(v.maxShield,x+Math.ceil(v.maxShield*.3)))
  }
 }
 return true
}
function commitBoard16(s,b,kind,wid){
 if(s.epoch17)commitCareer17(s,b,kind,wid);
 for(const u of b.units){
  if(!u.enemy&&u.hp){
   const f=s.ships.find(q=>q.id===u.id);
   if(f&&u.max>u.hp){if(s.epoch17&&typeof leaderEngineer17==='function'&&leaderEngineer17(s,f.id))delete f.wear16;else{const wear=u.max-u.hp-(b.codex18&&u.gear17.includes('survivalPods')?2:0);if(wear>0)f.wear16=wear;else delete f.wear16}}
  }
  if(u.prize&&!s.epoch17){
   const f=addShip(s,'scout',b.sys);f.design=dockSnapshot(s,dockAuto(s,1));f.name='Prize '+f.id;f.wear16=2;
   logEvent(s,'Captured · '+u.name,'The prize crew registered '+f.name+' at '+s.stars[b.sys].name+'. It uses a compatible local frigate design. Its structure needs repair.',b.sys,'border')
  }
 }
 if(kind==='surface'){
  const q=worldScreen16(s,wid,true);if(!q)return;
  const d=breach16(s,wid,true);if(!d)return;
  d.turn=s.turn;if(b.done==='Victory'){d.breach+=q.strong;d.cleared=true}
 }
}
// Strategic mode uses an independent, repeatable strength comparison.
function strategicChance16(b){
 const score=enemy=>b.units.filter(u=>u.enemy===enemy).reduce((n,u)=>n+Math.sqrt(u.power)*(u.hp+u.plate+u.maxShield*1.5),0);
 const a=score(false),d=score(true);return a?Math.max(3,Math.min(97,Math.round(100*a*a/(a*a+d*d)))):0
}
function strategicOutcome16(b){
 const odds=strategicChance16(b),won=b.roll<odds;
 for(const u of b.units){
  if(u.enemy===won)u.hp=0;
  else u.hp=Math.max(1,u.hp-Math.ceil(u.hp*(won?100-odds:odds)/120))
 }
 b.done=won?'Victory':'Defeat';noteBattle16(b,'Strategic resolution · projected chance '+odds+'% · '+b.done);return true
}
