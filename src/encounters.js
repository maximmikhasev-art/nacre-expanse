// A board is reconstructed from the campaign and the player's commands.
// The journal and piece positions are derived. They are never loaded as state.
function startGrid12(s,k,w,sys18=null){
 if(k==='manoeuvres'&&s.epoch17&&!s.over&&!s.council.pending&&w===0)return fieldSchool17(s);
 if(s.over||s.council.pending||!['drill','orion','rift','rival','raid','surface','academy'].includes(k)||!Number.isInteger(w))return null;
 if(!relayWindow20(s,k,w))return null;
 if(k==='orion'&&(s.orionOpen||!s.stars[5].known||w!==0)||k==='rift'&&!portalStats11(s,w)||k==='drill'&&w!==0)return null;
 if(k==='academy'&&(!s.realm16||w!==0))return null;
 const training=k==='drill'||k==='academy';
 const contact=k==='surface'?surfaceGrid16(s,w):k==='rival'?rivalInfo14(s,w,sys18):k==='raid'?raidContact15(s):null;
 if(k==='surface'&&!contact)return null;
 if(k==='raid'&&(!contact||s.cycle15.raid.wid!==w))return null;
 if(k==='rival'&&(!contact||!s.rivals[w]||!Number.isInteger(contact.sys)||!s.stars[contact.sys]||
    !Array.isArray(contact.ships)||contact.ships.length<1||contact.ships.length>(s.horizon18?9:6)||
    contact.ships.some(x=>!x||typeof x.name!=='string'||![x.hp,x.power,x.pace].every(Number.isSafeInteger)||x.hp<=0||x.power<=0||x.pace<0)))return null;
 const sys=contact?contact.sys:k==='orion'?5:k==='rift'?s.worlds[w].sys:null;
 const local=training?[null,null,null]:s.frontier22&&k==='rift'?relayFlight22(s,sys).ships:
  orbit11(s,sys).ships.slice().sort((a,b)=>dockRating(b)-dockRating(a));
 const ships=local.slice(0,s.epoch17?12:6);
 if(!ships.length)return null;
 const b={units:[],round:1,note:'Select a blue square to move or a highlighted opponent to act.',done:'',sys,
  title:contact?contact.title:k==='drill'?'Battle practice':k==='rift'?'Drift Relay':'Nacre Quarantine Array',reserve:local.length-ships.length,history:[]};
 function put(id,name,pos,hp,power,pace,enemy){
  b.units.push({id,name,pos,hp,max:hp,power,pace,enemy,used:false,moved:false,guard:false})
 }
 ships.forEach((f,i)=>{
  const a=f?dockRating(f):[9,15,22][i],h=f?dockCP(f):i+1;
  put(f?.id||i+1,f?.name||['Kestrel','Comet','Tempest'][i],[27,9,45,18,36,0][i],8+2*h+Math.floor(a*.35)+(s.custom?0:s.race==='Ivolan'?5:s.race==='Valei'?3:0),2+Math.floor(a/4)+(!s.custom&&['Cairren','Talve'].includes(s.race)?2:0),2+Number(h<3)+Number(!!fold13(s)||!s.custom&&s.race==='Valei'),false)
 });
 const p=levels11.indexOf(s.difficulty),rift=k==='rift';
 if(contact)contact.ships.forEach((q,i)=>put(-1-i,q.name,[35,17,53,26,44,8][i],q.hp,q.power,q.pace,true));
 else if(training){put(-1,'Echo',17,14,4,2,true);put(-2,'Mirror',44,16,5,2,true)}
 else if(rift&&s.generation20){
  const charted=s.orionOpen?8:0;
  put(-1,'Drift Relay',26,65+14*p-charted,11+3*p,0,true);
  put(-2,'Fallow',8,32+8*p,7+2*p,3,true);
  put(-3,'Lattice',53,28+8*p,7+2*p,4,true);
  if(p>=2)put(-4,'Reckoner',44,20+6*p,6+p,3,true);
  if(p>=3)put(-5,'Lantern',35,21+5*p,7+p,3,true);
  if(s.frontier22&&p>=2){
   put(-6,'Phase amplifier',17,18+6*p,4+p,0,true);
   if(p>=3&&(!s.orionOpen||s.frontier24))put(-7,'Reserve amplifier',47,14+6*p,4+p,0,true);
  }
 }else if(rift)for(let i=0;i<3;i++)put(-1-i,['Drift Relay','Shade','Warden'][i],[26,8,53][i],24+4*p-(s.orionOpen?5:0),6+p,2,true);
 else put(-1,'Quarantine Array',35,s.balance19?76+9*p:34+5*p,s.balance19?11+p:8+p,2,true);
 if(!s.realm16)return b;
 const board=prepareTheatre17(s,prepareGrid16(s,b,k,w),k,w);
 if(s.generation20&&rift)fortifyRelay20(board,p);
 return board
}
const gap12=(x,y)=>Math.max(Math.abs(x%9-y%9),Math.abs(Math.floor(x/9)-Math.floor(y/9)));
const coord14=pos=>'ABCDEFGHI'[pos%9]+(1+Math.floor(pos/9));
function options12(b,u){
 if(b.wide)return [...costs17(b,u).keys()];
 const open=[];
 if(!u.moved&&!u.used&&u.hp&&!b.done)for(let i=0;i<54;i++)if(gap12(u.pos,i)<=u.pace&&!b.units.some(q=>q.hp&&q.pos===i))open.push(i);
 return open
}
function apply12(b,id,op){
 if(b.deep)return battleOrder16(b,id,op);
 if(b.done)return false;
 const u=b.units.find(x=>x.id===id&&x.hp&&!x.used&&!x.enemy);
 if(!u)return false;
 const live=enemy=>b.units.filter(x=>x.hp&&x.enemy===enemy);
 function report(t){b.note=t;b.history.push({round:b.round,text:t});if(b.history.length>24)b.history.shift()}
 function hit(a,z){
  const loss=Math.min(z.hp,Math.max(1,a.power-(z.guard?4:0)));z.hp-=loss;
  report(a.name+' → '+z.name+' · −'+loss+' integrity'+(z.hp?'':' · removed'))
 }
 if(op==='retreat'){b.done='Withdrew';report('All surviving ships leave the encounter.');return true}
 if(op==='guard'){u.guard=true;u.used=true;report(u.name+' is guarding for the rest of this round.')}
 else if(op==='pass'){u.used=true;report(u.name+' has finished this round.')}
 else if(Number.isInteger(op)){
  const v=live(true).find(x=>x.pos===op);
  if(v&&gap12(u.pos,v.pos)<=3){hit(u,v);u.used=true}
  else if(options12(b,u).includes(op)){u.pos=op;u.moved=true;report(u.name+' moved to '+coord14(op)+'. Choose a highlighted opponent, guard or finish.');return true}
  else return false
 }else return false;
 if(!live(true).length){b.done='Victory';return true}
 if(live(false).every(x=>x.used)){
  for(const v of live(true)){
   const a=live(false).sort((a,c)=>gap12(v.pos,a.pos)-gap12(v.pos,c.pos)||a.hp-c.hp)[0];if(!a)break;
   if(gap12(v.pos,a.pos)>3){
    const q=options12(b,v).sort((x,y)=>gap12(x,a.pos)-gap12(y,a.pos))[0];
    if(q!=null){v.pos=q;report(v.name+' moved to '+coord14(q)+'.')}
   }
   if(gap12(v.pos,a.pos)<=3)hit(v,a)
  }
  if(!live(false).length)b.done='Defeat';
  else if(b.round>=30)b.done='Stalemate';
  else {b.round++;for(const z of live(false))z.used=z.moved=z.guard=false}
 }
 return true
}
// Bind a rival replay to the original place, time and two specific rosters.
// Replaying orders against a different patrol is an invalid save.
function gridKey14(s,id,b){
 return JSON.stringify([s.turn,id,b.sys,...b.units.map(u=>[u.id,u.name,u.max,u.power,u.pace])])
}
function battleObjective24(s,rid,sys,wid){
 const w=Number.isSafeInteger(wid)?s.worlds[wid]:null;
 if(!w||w.sys!==sys||!s.stars[sys]?.known||!Number.isSafeInteger(w.owner))return false;
 const owner=s.rivals[w.owner];
 return !!owner?.met&&(w.owner===rid||owner.war);
}
function board12(s){
 const j=s.battle;if(!j||!Array.isArray(j.moves)||j.moves.length>(s.epoch17?9000:s.realm16?3400:360))return null;
 if(s.horizon18&&j.kind==='rival'?!Number.isInteger(j.sys18):j.sys18!==undefined)return null;
 if(j.objective24!==undefined&&(!s.horizon18||j.kind!=='rival'||!battleObjective24(s,j.wid,j.sys18,j.objective24)))return null;
 const b=startGrid12(s,j.kind,j.wid,j.sys18);if(!b)return null;
 if(['raid','rival','surface'].includes(j.kind)&&j.roster!==gridKey14(s,j.wid,b))return null;
 for(const m of j.moves)if(!Array.isArray(m)||m.length!==2||!apply12(b,...m))return null;
 return b
}
function validEncounter12(s){return s.battle===undefined||!!board12(s)}
function enter12(s,kind,wid=0,sys18=null,objective24=null){
 if(s.battle)return false;
 const b=startGrid12(s,kind,wid,sys18);if(!b)return false;
 if(objective24!==null&&(!s.horizon18||kind!=='rival'||!battleObjective24(s,wid,b.sys,objective24)))return false;
 s.battle={kind,wid,moves:[]};
 if(s.horizon18&&kind==='rival')s.battle.sys18=b.sys;
 if(objective24!==null)s.battle.objective24=objective24;
 if(['raid','rival','surface'].includes(kind))s.battle.roster=gridKey14(s,wid,b);
 return true
}
function order12(s,id,op){
 const b=board12(s);if(!b||!apply12(b,id,op))return false;
 s.battle.moves.push([id,op]);return true
}
function auto12(s,oneRound=false){
 const b=board12(s);if(!b||b.done)return false;
 if(b.strategic)return order12(s,0,'resolve');
 const initial=b.round;
 while(!b.done&&(!oneRound||b.round===initial)){
  const u=b.units.find(x=>x.hp&&!x.enemy&&!x.used),v=b.units.filter(x=>x.hp&&x.enemy).sort((a,c)=>gap12(a.pos,u.pos)-gap12(c.pos,u.pos)||a.hp-c.hp)[0];
  const op=b.wide?automatic17(b,u):b.deep&&canBoard16(u,v)&&u.crew>=v.crew?'capture:'+v.id:b.deep&&!u.power?'pass':gap12(u.pos,v.pos)<=3?v.pos:(options12(b,u).sort((x,y)=>gap12(x,v.pos)-gap12(y,v.pos))[0]??'guard');
  if(!apply12(b,u.id,op))throw Error('Illegal automatic turn');
  s.battle.moves.push([u.id,op])
 }
 return true
}
function close12(s){
 const b=board12(s);if(!b?.done)return false;
 const {kind,wid}=s.battle;delete s.battle;
 if(kind==='drill'||kind==='academy'||kind==='manoeuvres')return true;
 if(b.deep)commitBoard16(s,b,kind,wid);
 const lost=b.units.filter(u=>!u.enemy&&!u.hp);
 for(const u of lost){s.ships=s.ships.filter(f=>f.id!==u.id);polReleaseOfficer(s,u.id)}
 const casualties=lost.length?'Ships lost · '+lost.map(u=>u.name).join(', ')+'.':'All your ships survived.';
 const summary=b.done+' after '+b.round+(b.round===1?' round. ':' rounds. ')+casualties;
 if(kind==='surface'){logEvent(s,b.title,summary+' '+(b.done==='Victory'?'The surface positions are offline. Ground control is undecided.':'The colony retains its defences.'),b.sys,'border');return true}
 if(kind==='raid'){
  logEvent(s,b.title,summary,b.sys,'cycle');
  return finishRaid15(s,b.done==='Victory')
 }
 if(kind==='rival'){
  const foes=b.units.filter(q=>q.enemy);
  logEvent(s,b.title,summary+' '+s.rivals[wid].name+' lost '+foes.filter(q=>!q.hp).length+' of '+foes.length+' ships.',b.sys,'border');
  finishRival14(s,wid,b);
  return true
 }
 recoverExpedition20(s,kind,b.done);
 logEvent(s,kind==='rift'?'Scatter expedition':'Nacre encounter',summary,b.sys,'legend');
 if(b.done==='Victory'){if(kind==='orion')return orionChoice11(s,'fleet',true);return transit11(s,wid,true)}
 return true
}
