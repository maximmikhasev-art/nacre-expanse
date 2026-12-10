function validEpoch17(s){
 if(s.epoch17!==undefined&&(s.epoch17!==true||!s.realm16))return false;
 if(!s.epoch17&&Object.keys(s).some(k=>k.endsWith('17')))return false;
 return validIndustry17(s)&&validEnvoy17(s)&&validLeader17(s)&&validCareer17(s)&&validArchive17(s)
}
// A campaign board is rebuilt from the fleet records and the orders, including
// partially spent movement, transient effects and the round's animation data.
const pitch17=13,tiles17=104;
function cell17(i,wide){return wide?'ABCDEFGHIJKLM'[i%pitch17]+(1+Math.floor(i/pitch17)):coord14(i)}
function separation17(a,b){return Math.max(Math.abs(a%13-b%13),Math.abs((a/13|0)-(b/13|0)))}
function fieldKind17(key,profile){
 if(profile===2)return 'Prismatic';
 if(profile===1)return 'Echo';
 if(DOCK_COMPACT.has(key))return 'Swift';
 if(DOCK_ECONOMICAL.has(key))return 'Harmonic';
 if(DOCK_BRIGHT.has(key))return 'Flare';
 return 'Standard'
}
const fieldRules17={
 Standard:[4,'Available every round.'],Swift:[3,'Adds one movement point per turn, once per ship.'],
 Harmonic:[4,'Restores one point to the weakest shield facing when used.'],
 Flare:[5,'Goes dormant for the following round.'],
 Prismatic:[4,'Splits a pulse between two shield facings.'],
 Echo:[6,'Arrives at the end of the round. A lost contact breaks the echo.']
};
function fieldSchool17(s){
 const b={title:'The Vennor exercise',units:[],history:[],round:1,done:'',reserve:0,sys:null,deep:true,kind:'manoeuvres',strategic:false};
 for(const red of [false,true])for(let i=0;i<(red?7:8);i++){
  const n=(red?-1:1)*(i+1),small=i%3===0,power=small?5:7,hp=small?11:16;
  b.units.push({id:n,enemy:red,name:(red?'Mirage ':'Wayfarer ')+(i+1),hp,max:hp,power,pace:small?4:3,engines:small?4:3,plate:3,plateMax:3,heading:red?3:1,arcs:[3,3,3,3],maxShield:3,crew:4,used:false,moved:false,guard:false,bank:-1,
   design17:{hull:i%4,livery:red?1:i%3===0?0:2,specials:[['teleporter','repair','capacitor','damageControl'][i%4]],groups:[]},
   banks:[{name:'Aster',qty:1,points:power-2},{name:'Vega',qty:1,points:2}]})
 }
 return prepareTheatre17(s,b,'manoeuvres',0)
}
function prepareTheatre17(s,b,k,w){
 if(!s.epoch17||k==='drill'||k==='academy')return b;
 b.wide=true;b.pending17=[];b.traces16=[];b.sparks17=[];
 const colony=k==='surface'?worldScreen16({...s,battle:undefined},w):null;
 if(colony?.strong>1){
  const first=b.units.find(q=>q.enemy);
  first.hp=first.max=9;first.power=first.banks[0].points=3;
  for(let i=1;i<Math.min(3,colony.strong);i++){
   b.units.push({...first,banks:[{name:'Corona',qty:1,points:2}],arcs:[0,0,0,0],id:-1-i,name:'Orbital ring '+i,power:2,max:4,hp:4,satellite:true})
  }
 }
 const row=[3,5,1,7,2,4,0,6],index=[0,0];
 for(const u of b.units){
  const i=index[+u.enemy]++,col=i<8?0:1;
  u.wide=true;u.pos=(u.enemy?12-col:col)+13*row[i%8];
  const f=k!=='manoeuvres'&&!u.enemy?s.ships.find(f=>f.id===u.id):null,d=f?.design||u.design17;
  if(k==='rival'&&u.enemy){
   const r=s.rivals[w],level=polLevel(s),roll=surveyHash15(s.seed,r.home)%100,rank=Number(roll<(s.horizon18?[0,15,36,56,74]:[0,9,22,45,72])[level])+Number(s.horizon18?roll<[0,0,7,18,35][level]:level===4&&roll<25);
   const yard=courtWorlds14(s,r,b.sys).some(wid=>s.industry17.sites[wid]?.built.includes('starbase'));
   const drill=Math.max(rank,Number(['Cairren','Ivolan','Talve'].includes(r.race)));
   const extra=drill*2+Number(drill>1&&yard);
   u.rank17=['Recruit','Regular','Veteran','Elite'][Math.min(3,drill)];
   u.hp+=extra;u.max+=extra;u.plate+=drill;u.plateMax+=drill;u.crew+=drill;
   if(u.banks.length){u.banks[0].points+=extra;u.power+=extra}
  }
  u.gear17=d?.specials||[];u.ready17=1;u.jumps17=Number(u.gear17.includes('teleporter'));u.rerouted17=false;
  u.banks.forEach((g,j)=>{
   const part=d?.groups?.[j];
   g.mode17=k==='manoeuvres'?['Standard','Echo','Prismatic','Harmonic','Swift','Flare'][(i+2*j)%6]:fieldKind17(part?.key,part?.profile);
   g.reach17=fieldRules17[g.mode17][0]+Number(u.gear17.includes('focus'));g.available17=1
  });
  if(u.pace)u.pace+=Number(u.banks.some(g=>g.mode17==='Swift'))+Number(u.gear17.includes('augmented'));
  u.left17=u.pace;u.crack17=0
 }
 const seed=surveyHash15(s.seed,(b.sys??0)*17+s.turn*119+k.length);
 b.rocks17=[3,4,5,6,7,8,9].map((x,i)=>x+13*(surveyHash15(seed,i+3)%8));
 b.note=k==='manoeuvres'?'Training fleet · pick a ship. Move in stages, compare array profiles and practise the emergency systems.':b.cloud?'Nebula · standard shields are offline.':'Select a ship. Blue cells show reachable positions. Amber contacts are in reach of at least one selected group.';
 if(s.horizon18){codexField18(s,b,k);if(typeof relicField18==='function')relicField18(s,b,k,w)}
 return b
}
function costs17(b,u){
 const open=new Map(),blocked=new Set([...b.rocks17,...b.units.filter(q=>q.hp).map(q=>q.pos)]);
 if(!u.hp||u.used||b.done||u.left17<=0)return open;
 const queue=[u.pos];open.set(u.pos,0);
 for(let i=0;i<queue.length;i++){
  const p=queue[i],n=open.get(p)+1;if(n>u.left17)continue;
  for(const shift of [-14,-13,-12,-1,1,12,13,14]){
   const q=p+shift;if(q<0||q>=104||separation17(p,q)>1||blocked.has(q)||open.has(q))continue;
   open.set(q,n);queue.push(q)
  }
 }
 open.delete(u.pos);return open
}
function canPulse17(b,u,i){const g=u.banks[i];return !!g&&!g.spent&&g.available17<=b.round&&g.points>0}
function pulses17(b,u,v){
 const n=separation17(u.pos,v.pos);
 return u.banks.filter((g,i)=>(u.bank<0||i===u.bank)&&canPulse17(b,u,i)&&g.reach17>=n)
}
function recharge17(u,count){
 for(let i=0;i<count;i++){const n=Math.min(...u.arcs);if(n>=u.maxShield)break;u.arcs[u.arcs.indexOf(n)]++}
}
function fieldAux17(b,u,op){
 if(!u||u.used||!u.hp||u.enemy||b.done||b.strategic)return false;
 if(typeof op==='string'&&/^fold:(0|[1-9][0-9]{0,2})$/.test(op)){
  const dest=Number(op.slice(5));
  if(!u.jumps17||!u.left17||dest>=104||b.rocks17.includes(dest)||b.units.some(v=>v.hp&&v.pos===dest))return false;
  u.pos=dest;u.jumps17=0;u.moved=true;u.left17=0;noteBattle16(b,u.name+' folds to '+cell17(dest,true)+'.');return true
 }
 if(op==='divert'){
  if(!u.left17||u.rerouted17||!u.maxShield||u.arcs.every(x=>x===u.maxShield))return false;
  recharge17(u,u.left17);u.left17=0;u.rerouted17=u.moved=true;noteBattle16(b,u.name+' transfers remaining movement to the shields.');return true
 }
 if(op==='restore'){
  if(!u.gear17.includes('damageControl')||u.ready17>b.round||u.hp>=u.max)return false;
  u.hp=Math.min(u.max,u.hp+3);u.ready17=b.round+3;
  if(2*u.hp>u.max&&u.disabled){u.disabled=false;u.pace=u.engines}
  noteBattle16(b,u.name+' recovers structure. Damage control available in three rounds.');return true
 }
 return false
}
function fieldStrike17(b,u,v,g){
 if(!v?.hp)return;
 const power=g.points;
 if(g.mode17==='Prismatic'&&power>1){
  strike16(b,u,v,Math.ceil(power/2));if(v.hp)strike16(b,u,v,Math.floor(power/2),1)
 }else strike16(b,u,v,power);
 if(v.hp&&v.hp*3<=v.max*2&&!v.station&&!v.crack17){
  v.crack17=1;
  if(v.maxShield)v.arcs=v.arcs.map(n=>Math.max(0,n-1));
  noteBattle16(b,v.name+' · shield relay disrupted. Recharge pauses for one round.')
 }
}
function fieldFire17(b,u,v){
 const gs=pulses17(b,u,v);if(!gs.length)return false;
 for(const g of gs){
  if(!v.hp)break;
  g.spent=true;
  const cost=b.codex18?codexPoints18(b,u,v,g):g.points;
  if(g.mode17==='Flare')g.available17=b.round+(b.codex18&&u.gear17.includes('hyperX')?1:2);
  if(g.mode17==='Harmonic')recharge17(u,1);
  if(g.mode17==='Echo'){
   b.pending17.push([u.id,v.id,cost]);noteBattle16(b,u.name+' · Echo reaches '+v.name+' at the end of the round.')
  }else fieldStrike17(b,u,v,b.codex18?{...g,points:cost}:g)
 }
 u.bank=-1;u.switched=false;return true
}
function settleRound17(b){
 for(const [a,d,p] of b.pending17){
  const u=b.units.find(x=>x.id===a),v=b.units.find(x=>x.id===d);
  const n=b.codex18&&v?.gear17.includes('lightning')?Math.max(0,p-2):p;
  if(u?.hp&&v?.hp&&n)fieldStrike17(b,u,v,{points:n})
 }
 b.pending17=[];
 const relayCharge=b.relayDefense20&&b.units.some(unit=>unit.id===-1&&unit.hp)?
  2+b.units.filter(unit=>b.amplifiers22?.includes(unit.id)&&unit.hp).length:0;
 for(const v of b.units)if(v.hp){
  v.left17=v.pace;v.rerouted17=false;if(b.codex18)codexCycle18(v);
  if(v.gear17.includes('repair'))v.hp=Math.min(v.max,v.hp+1);
  if(v.disabled&&2*v.hp>v.max&&v.gear17.includes('repair')){v.disabled=false;v.pace=v.engines}
  if(v.gear17.includes('capacitor')&&!v.crack17)recharge17(v,2)
  if(v.enemy&&relayCharge&&!v.crack17)recharge17(v,relayCharge)
 }
}
function automatic17(b,u){
 const foes=b.units.filter(v=>v.enemy!==u.enemy&&v.hp).sort((x,y)=>separation17(u.pos,x.pos)-separation17(u.pos,y.pos)||x.hp-y.hp);
 const v=foes[0];if(!v)return 'pass';
 if(!u.enemy&&canBoard16(u,v)&&u.crew>=v.crew)return 'capture:'+v.id;
 if(pulses17(b,u,v).length)return v.pos;
 if(u.left17&&u.banks.some((g,i)=>canPulse17(b,u,i))){
  const positions=[...costs17(b,u).keys()].sort((x,y)=>separation17(x,v.pos)-separation17(y,v.pos)||Math.abs(x%13-v.pos%13)-Math.abs(y%13-v.pos%13));
  if(positions.length&&separation17(positions[0],v.pos)<separation17(u.pos,v.pos))return positions[0]
 }
 return 'guard'
}
function opponent17(b,u){
 let p=automatic17(b,u);
 if(!Number.isInteger(p))return;
 if(!b.units.some(v=>v.pos===p&&v.hp)){
  u.heading=bearing16(u.pos,p,13);u.pos=p;u.left17=0;if(b.codex18)u.moved=true;p=automatic17(b,u)
 }
 const v=b.units.find(v=>v.hp&&!v.enemy&&v.pos===p);if(v)fieldFire17(b,u,v)
}
// The assembly accepts one charter per occupation. Its terms are released
// when the resident population completes integration or the colony is lost.
const charters17={
 council:{name:'Local assembly',price:0,calm:12,description:'Local representatives run the transition. Unrest falls by an extra 12 each turn. Integration advances every other turn.'},
 college:{name:'Bilingual schools',price:45,calm:3,description:'Pay 45 BC for shared schools. Integration advances twice as fast and unrest falls by an extra 3 each turn.'},
 compact:{name:'Merchant compact',price:0,calm:0,description:'Receive 30 BC immediately from the port syndicate. Unrest rises by 12 now. Integration continues at the ordinary rate.'}
};
function charterOrder17(s,wid,choice){
 const p=s.realm16?.provinces.find(p=>p.wid===wid),c=colonyAt(s,wid);
 if(!s.epoch17||!p||p.charter17||!c||!squadFree15(s)||!pending16(s,c)||!Object.hasOwn(charters17,choice))return false;
 const v=charters17[choice];if(s.bc<v.price)return false;
 p.charter17=choice;p.signed17=s.turn;s.bc-=v.price;
 if(choice==='compact'){s.bc+=30;p.unrest=Math.min(95,p.unrest+12)}
 else p.unrest=Math.max(0,p.unrest-v.calm);
 const w=s.worlds[wid];logEvent(s,w.name+' · '+v.name,v.description,w.sys,'border');return true
}
function integrationStep17(s,c){
 const p=s.epoch17&&s.realm16.provinces.find(x=>x.wid===c.id);
 if(!p?.charter17)return 1;
 return p.charter17==='college'?2:p.charter17==='council'?(s.turn-p.signed17)%2:1
}
function landingGroup17(s,sys,ids){
 const all=troops16(s,sys);if(ids===null)return all;
 if(!s.epoch17||!Array.isArray(ids)||!ids.length||new Set(ids).size!==ids.length||ids.length>all.length||!ids.every(Number.isSafeInteger))return [];
 const picked=all.filter(f=>ids.includes(f.id));return picked.length===ids.length?picked:[]
}
