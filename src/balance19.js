// Edition 19. The pressure and confidence coefficients are local balance choices.
function armed20(ship){
 return !!ship?.design?.groups?.some(group=>group.qty>0);
}
function militaryRating20(ship){
 if(!armed20(ship))return 0;
 return Math.max(1,Math.round(dockRating(ship)*Math.max(.45,1-(ship.wear16||0)*.025)));
}
function armedOrbit20(s,sys){
 return orbit11(s,sys).ships.reduce((sum,ship)=>sum+militaryRating20(ship),0);
}
function defence19(s){
 if(s.generation20)return s.ships.reduce((sum,ship)=>sum+militaryRating20(ship),0);
 const ships=s.ships.filter(f=>f.design&&dockRating(f)>=3);
 return ships.reduce((n,f)=>n+dockRating(f),0)
}
function demand19(s,r){
 const colonies=new Set(s.colonies.map(c=>s.worlds[c.id].sys)).size;
 const other=fleets18(r).flatMap(p=>p.units).reduce((n,u)=>n+1+u.tier,0);
 return Math.max(6,Math.ceil(2*colonies+other*(.8+.18*polLevel(s))))
}
function confidence19(s,r){
 const strength=defence19(s),need=demand19(s,r);
 return {strength,need,ratio:Math.min(1,strength/need)}
}
function years19(s,r){
 return Math.max(0,s.turn-Math.max(r.trade??s.turn,r.research??s.turn))
}
function partner19(s,r,key){
 const age=years19(s,r),q=confidence19(s,r);
 if(key==='pact'&&s.colonies.length>=3&&q.ratio<.35&&cultureDoctrine18(s,r)!=='commerce'&&age<35)return 'Need stronger patrols or 35 turns of joint work';
 if(key==='pact'&&s.balance19.warning?.id===r.id&&q.ratio<.5&&polStatus(s,r)<65)return 'Frontier dispute · need +65 standing or more ships';
 if(key==='pact'&&age<16)return 'Maintain trade and research for 16 turns';
 if(key==='ally'){
  if(!r.pact||age<20)return 'Pact and 20 turns of both treaties needed';
  if(q.ratio<.75&&age<50)return 'Fleet rating '+q.strength+' / '+Math.ceil(q.need*.75)+' or 50 turns of both treaties';
  if(s.rivals.some(v=>v.id!==r.id&&v.ally&&courtPair16(s,v.id,r.id)?.war))return 'Your ally is at war with us'
 }
 return ''
}
function delegateScore19(s,id,k){
 const r=s.rivals[id],us=k==='me',t=us?r:courtPair16(s,id,k);
 if(!t||!t.met||t.war||!us&&!t.live)return -100;
 const age=us?years19(s,r):t.research&&t.trade?s.turn-Math.max(t.research,t.trade):0;
 const standing=us?polStatus(s,r):t.standing;
 const ties=us?s.rivals.filter(v=>v.ally).map(v=>v.id):s.rivals.filter(v=>courtPair16(s,k,v.id)?.ally).map(v=>v.id);
 const conflict=ties.some(v=>courtPair16(s,id,v)?.war);
 const recent=us?s.culture18[id].proof:null;
 const visit=recent&&s.turn-recent.turn<=24?9:0;
 const service=us?confidence19(s,r).ratio:Math.min(1,fleetSupply18(s,s.rivals[k]).used/Math.max(4,fleetSupply18(s,r).used));
 const competing=ties.filter(v=>v!==id&&!courtPair16(s,id,v)?.ally).length;
 const dilution=Math.min(22,competing*5);
 const score=Math.min(34,Math.floor(standing*.38))-dilution+(t.ally?23:t.pact?7:0)+Math.min(18,Math.floor(age/3))+visit+Math.round(20*service)-(conflict?55:0);
 return score
}
function vote19(s,id,a,b){
 const x=delegateScore19(s,id,a),y=delegateScore19(s,id,b);
 const bar=71+(s.rivals[id].race==='Osseth'?6:0)+(cultureDoctrine18(s,s.rivals[id])==='security'?5:0);
 return Math.max(x,y)<bar||Math.abs(x-y)<10?null:x>y?a:b
}
function exposed19(s,r,wid=null){
 if(!r.met||r.war||r.ally||r.pact||r.eliminated16||truceLeft14(s,r)||s.turn-r.firstContact<5)return null;
 const ports=courtSystems16(s,r),reach=courtReach16(r);
 if(!ports.length||!reach||!fleets18(r).some(p=>p.units.length))return null;
 const q=confidence19(s,r);
 if(q.ratio>=.65)return null;
 const c=s.colonies.filter(c=>{
  const z=s.worlds[c.id].sys;
  const localRating=s.generation20?armedOrbit20(s,z):orbit11(s,z).score;
  return (wid===null||wid===c.id)&&z!==0&&z!==5&&localRating<6&&surveyClosest16(s,ports,z).d<=reach
 }).sort((a,b)=>b.pop-a.pop)[0];
 return c?.id??null
}
function advanceFront19(s){
 if(s.over||s.council.pending)return;
 const v=s.balance19;
 if(v.warning){
  const {id,wid,due}=v.warning,r=s.rivals[id];
  if(exposed19(s,r,wid)!==wid){v.warning=null;logEvent(s,'The frontier cools',r.race+' has withdrawn its claim on '+s.worlds[wid].name+'.',s.worlds[wid].sys,'border');return}
  if(s.turn>=due&&declareWar14(s,r,false,true))v.warning=null;
  return
 }
 if(s.turn<38+Math.max(0,2-polLevel(s))*10||s.turn%8||s.rivals.some(r=>r.war))return;
 for(const r of s.rivals){
  const wid=exposed19(s,r);if(wid===null)continue;
  if(surveyHash15(s.seed,19901+r.id*71+s.turn)%100>=12+polLevel(s)*13+(cultureDoctrine18(s,r)==='frontier'?15:0))continue;
  v.warning={id:r.id,wid,due:s.turn+12};
  logEvent(s,'A claim on '+s.worlds[wid].name,r.race+' intends to contest the colony on turn '+v.warning.due+'. Station ships rated 6 or higher there, strengthen the fleet or secure a pact. See Empire.',s.worlds[wid].sys,'border');break
 }
}
function validFront19(s){
 if(s.balance19===undefined)return true;
 const w=s.balance19?.warning;
 return !!s.horizon18&&(!s.orionOpen||s.relic18?.orion?.way==='fleet')&&!s.culture18.some(d=>d.pledge)&&(w===null||!!(w&&Number.isInteger(w.id)&&s.rivals[w.id]&&Number.isInteger(w.wid)&&s.worlds[w.wid]&&Number.isInteger(w.due)&&w.due<=s.turn+12))
}
function expedition19(n){
 const s=newGame(203,'Driftborn','Advanced','Small','Average',3,'Average',true,null,false,{events:false,antarans:true,realm:true,epoch:true,horizon:true,renewal:true});
 while(moveJob(s,0,2,1)){}
 for(const id of [1,2,3,4,5])sendShip(s,id,5);
 let started=0;
 while(s.turn<68){
  const c=s.colonies[0];
  if(!c.dockJob&&started<n){setQueue(s,0,['housing']);if(dockQueue(s,0,4))started++}
  for(const f of s.ships)if(f.id>5&&f.sys===0&&f.to===null)sendShip(s,f.id,5);
  if(orbit11(s,5).ships.length>=4+n)break;
  if(!nextTurn(s))throw Error('Nacre expedition interrupted')
 }
 return s
}
