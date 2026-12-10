// Manual pp. 32–33, 42–43, 117. A formation is identified by actual location
// and current orders, so removing a ship or restoring a save needs no ID repair.
function sameCourse15(a,b){
 return !!(a&&b&&a.type!=='base'&&b.type!=='base'&&a.sys===b.sys&&a.to===b.to&&
  (a.to===null||a.underway===b.underway&&a.left===b.left&&a.total===b.total&&a.ax===b.ax&&a.ay===b.ay&&a.via===b.via&&a.recalled16===b.recalled16&&a.nav16?.policy===b.nav16?.policy&&a.nav16?.navigator===b.nav16?.navigator&&a.nav16?.speed===b.nav16?.speed))
}
function squadPeers15(s,id){
 const anchor=s.ships.find(f=>f.id===id);
 return anchor?s.ships.filter(f=>sameCourse15(anchor,f)):[]
}
function squadMembers15(s,ids){
 if(!Array.isArray(ids)||!ids.length||ids.length>s.ships.length||new Set(ids).size!==ids.length||!ids.every(Number.isSafeInteger))return [];
 const index=new Map(s.ships.map(f=>[f.id,f])),ships=ids.map(i=>index.get(i));
 return ships.every(f=>sameCourse15(ships[0],f))?ships:[]
}
function squadFree15(s){return !s.over&&!s.battle&&!s.council?.pending}
function squadLeg15(s,ids,to){
 const bad=reason=>({ok:false,reason,range:0,speed:0,distance:0,turns:0,reach:Infinity,port:null});
 if(!squadFree15(s))return bad('Fleet orders must wait for the current decision.');
 if(!Number.isInteger(to)||!s.stars[to])return bad('Choose a star.');
 const ships=squadMembers15(s,ids);
 if(!ships.length)return bad('Choose ships in the same orbit or on the same course.');
 const legs=ships.map(f=>route(s,f.id,to,ships.length===1)),range=Math.min(...legs.map(q=>q.range)),speed=Math.min(...legs.map(q=>q.speed));
 const turns=Math.max(...legs.map(q=>q.turns)),failed=legs.findIndex(q=>!q.ok);
 if(failed>=0)return {...legs[failed],range,speed,turns,reason:ships[failed].name+' · '+legs[failed].reason};
 return {...legs[0],range,speed,turns}
}
function sendSquad15(s,ids,to){
 const q=squadLeg15(s,ids,to);if(!q.ok)return false;
 // Each ship already uses the fastest strategic drive the empire has. A
 // common ETA is computed from the slowest valid individual route.
 for(const f of squadMembers15(s,ids)){
  const pos=fleetPos(s,f);
  delete f.plan;delete f.refit27;delete f.refitAt27;
  f.ax=pos.x;f.ay=pos.y;f.to=to;f.left=f.total=q.turns;
  f.via=q.worm?'Wormhole':q.instant?'Star gate':q.gate?'Jump gate':'Hyperspace';rememberCourse16(s,f,q)
 }
 return true
}
function cancelSquad15(s,ids){
 const ships=squadMembers15(s,ids);
 if(!squadFree15(s)||!ships.length||ships.some(f=>f.to===null||f.underway||f.retreat14===s.turn))return false;
 for(const f of ships)cancelCourse(s,f.id);
 return true
}
// Chapter 4 specifies a small scrap return. The 10% of standard hull cost
// used here is an estimate. Colony bases retain the documented half-cost rule.
function squadSalvage15(s,f){
 const cost=s.balance19&&f?.design?yardCost19(s,f.design):s.balance19&&['ship','outpost','transport','scout'].includes(f?.type)?({ship:285,outpost:65,transport:60,scout:18})[f.type]:f?.design?DOCK_HULLS[f.design.hull]?.price:PROJECTS[f?.type]?.cost;
 return Number.isFinite(cost)?Math.max(1,Math.floor(ecFeudalCost13(s,cost)/10)):0
}
function scrapQuote15(s,ids){
 const ships=squadMembers15(s,ids);
 if(!squadFree15(s)||!ships.length||ships.some(f=>f.to!==null))return null;
 const credit=ships.reduce((n,f)=>n+fleetScrapValue(s,f),0);
 if(s.bc+credit>5e13)return null;
 return {credit,command:ships.reduce((n,f)=>n+dockCP(f),0),count:ships.length}
}
function scrapSquad15(s,ids,key17=null){
 const q=scrapQuote15(s,ids);if(!q)return false;
 const sys=s.ships.find(f=>f.id===ids[0]).sys;
 if(s.epoch17&&!careerSalvage17(s,ids,key17))return false;
 for(const id of ids)fleetRetire(s,id);
 s.bc+=q.credit;logEvent(s,'Salvage at '+s.stars[sys].name,q.count+' '+(q.count===1?'ship':'ships')+' scrapped for '+q.credit+' BC. '+q.command+' command points released.',sys,'news');return true
}
function canRelocate15(s,id){return Number.isSafeInteger(id)&&!!s.stars[id]&&fleetOwnPort(s,id)}
function validSquads15(s){
 if(s.relocate15===undefined)return true;
 const a=s.relocate15;
 return Array.isArray(a)&&a.length<=s.stars.length&&a.every(p=>p&&typeof p==='object'&&!Array.isArray(p)&&Object.keys(p).length===2&&p.from!==p.to&&canRelocate15(s,p.from)&&canRelocate15(s,p.to))&&new Set(a.map(p=>p.from)).size===a.length
}
function setRelocation15(s,from,to){
 if(!squadFree15(s)||!canRelocate15(s,from)||from===to||to!==null&&!canRelocate15(s,to))return false;
 const list=s.relocate15||[],present=list.find(p=>p.from===from);
 if(to===null?!present:present?.to===to)return false;
 const fresh=list.filter(p=>p.from!==from);
 if(to!==null)fresh.push({from,to});
 if(fresh.length)s.relocate15=fresh;else delete s.relocate15;
 return true
}
function relocateNew15(s,firstNewId){
 if(!s.relocate15?.length)return 0;
 const orders=s.relocate15.filter(p=>canRelocate15(s,p.from)&&canRelocate15(s,p.to));
 if(orders.length)s.relocate15=orders;else delete s.relocate15;
 let sent=0;
 if(!Number.isInteger(firstNewId)||firstNewId<1||s.shipNext<=firstNewId||!squadFree15(s))return sent;
 for(const {from,to} of orders){
  const ids=s.ships.filter(f=>f.id>=firstNewId&&f.built===s.turn&&f.type!=='base'&&f.sys===from&&f.to===null).map(f=>f.id);
  if(!ids.length)continue;
  const q=squadLeg15(s,ids,to);
  if(!q.ok||!sendSquad15(s,ids,to))continue;
  sent+=ids.length;
  logEvent(s,'Relocation from '+s.stars[from].name,ids.length+' new '+(ids.length===1?'ship is':'ships are')+' bound for '+s.stars[to].name+'. Arrival in '+q.turns+' turn'+(q.turns===1?'':'s')+'.',to,'relocation')
 }
 return sent
}

// Manual pp. 36, 77 and 145. The resale value is an estimate.
// Five ships must stay with each travelling population unit.
function freightQuote15(s,fleets){
 if(!squadFree15(s)||!Number.isSafeInteger(fleets)||fleets<1||fleets>s.freight/5-s.transfers.length)return null;
 const count=5*fleets,credit=count,remaining=s.freight-count;
 if(s.bc+credit>5e13)return null;
 const after=economy({...s,freight:remaining}),before=economy(s);
 const affected=s.colonies.map(c=>c.id).filter(id=>after.rows[id].short>before.rows[id].short);
 return {count,credit,remaining,affected,short:after.short,change:after.income-before.income}
}
function scrapFreight15(s,fleets){
 const q=freightQuote15(s,fleets);if(!q)return false;
 s.freight=q.remaining;s.bc+=q.credit;
 logEvent(s,'Freighters sold',q.count+' freighters sold for '+q.credit+' BC. '+q.remaining+' remain in service.'+(q.affected.length?' Food deliveries have fallen at '+q.affected.map(i=>s.worlds[i].name).join(', ')+'.':''),null,'news');
 return true
}
