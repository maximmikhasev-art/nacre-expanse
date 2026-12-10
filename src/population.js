// Population is in thousands. A cohort records only whole, assignable millions.
// The home population is the remainder of the job totals, including in v13 saves.
function groups14(s,c){
 const home=c.jobs.slice(),groups=[];
 for(const v of c.residents14||[]){
  v.jobs.forEach((n,j)=>home[j]-=n);
  groups.push({...v,name:v.race,jobs:v.jobs.slice(),count:v.jobs.reduce((a,b)=>a+b,0)});
 }
 if(home.some(Boolean))groups.unshift({race:'me',name:empireName13(s),pending:false,jobs:home,count:home.reduce((a,b)=>a+b,0)});
 return groups;
}
function groupFor14(s,c,job,race=null,pending=false){
 return groups14(s,c).find(v=>v.jobs[job]&&(race===null||v.race===race&&v.pending===pending));
}
function knownRace14(race){return typeof race==='string'&&Object.hasOwn(peoples12,race)}
function instant14(s,race){
 if(!s.custom&&(race===s.race||s.race==='Valei'))return true;
 return ['Orvete','Valei'].includes(race)&&!s.rivals.find(r=>r.race===race)?.tech?.includes('government');
}
function integrationTurns14(s,c,baseline=false){
 const advanced=Number(!baseline&&s.tech.includes('government')),gov=baseGov13(s);
 const base=!baseline&&c.built.includes('alien')?2:({Democracy:[4,2],Feudal:[8,4],Dictatorship:[8,4],Unification:[20,15]})[gov][advanced];
 const charm=polCharm13(s);
 return !s.custom&&s.race==='Valei'?0:Math.ceil(base*(charm===50?.5:charm===-50?2:1));
}
function validPopulation14(s,c){
 const left=c.jobs.slice(),seen=new Set();
 if(c.residents14!==undefined&&(!Array.isArray(c.residents14)||c.residents14.length>26))return false;
 let pending=false;
 for(const v of c.residents14||[]){
  if(!v||!knownRace14(v.race)||!s.custom&&v.race===s.race||typeof v.pending!=='boolean'||v.pending&&instant14(s,v.race)||
     !Array.isArray(v.jobs)||v.jobs.length!==3||!v.jobs.some(Boolean))return false;
  const id=v.race+v.pending;if(seen.has(id))return false;
  seen.add(id);pending||=v.pending;
  for(let j=0;j<3;j++)if(!Number.isSafeInteger(v.jobs[j])||v.jobs[j]<0||(left[j]-=v.jobs[j])<0)return false;
 }
 // A new Center or government may have shortened the interval this turn.
 return c.clock14===undefined||c.clock14===0||pending&&Number.isSafeInteger(c.clock14)&&c.clock14>0&&c.clock14<integrationTurns14(s,c,true);
}
function validPassengers14(s,t){
 return t.race===undefined?t.pending===undefined:
  knownRace14(t.race)&&(!!s.custom||t.race!==s.race)&&typeof t.pending==='boolean'&&(!t.pending||!instant14(s,t.race));
}
// The caller changes the aggregate job and population totals.
function adjustGroup14(c,race,pending,job,n){
 if(!race||race==='me')return;
 const a=c.residents14??=[];
 let v=a.find(v=>v.race===race&&v.pending===pending);
 if(!v){v={race,pending,jobs:[0,0,0]};a.push(v)}
 v.jobs[job]+=n;
 if(!v.jobs.some(Boolean))a.splice(a.indexOf(v),1);
 if(!a.some(g=>g.pending))delete c.clock14;
 if(!a.length)delete c.residents14;
}
function assignResident14(s,c,from,to,race,pending){
 if(!c.residents14?.length)return race===null||race==='me'&&pending===false;
 const v=groupFor14(s,c,from,race,pending);if(!v)return false;
 adjustGroup14(c,v.race,v.pending,to,1);
 adjustGroup14(c,v.race,v.pending,from,-1);return true;
}
function receivePeople14(s,wid,race,count=1,integrated=false){
 const c=colonyAt(s,wid);
 if(!c||!knownRace14(race)||!Number.isSafeInteger(count)||count<1||typeof integrated!=='boolean'||
    ecBlocked14(s,s.worlds[wid].sys)||c.pop+1000*(count+ecDue(s,c))>1000*ecReservedRoom(s,c))return false;
 c.pop+=count*1000;c.jobs[1]+=count;
 if(s.custom||race!==s.race)adjustGroup14(c,race,!integrated&&!instant14(s,race),1,count);
 return true;
}
function receiveColony14(s,wid,race,pop,integrated=false){
 const w=s.worlds[wid];
 if(!Number.isInteger(wid)||!w||w.owner!==null||colonyAt(s,wid)||!knownRace14(race)||
   !Number.isSafeInteger(pop)||pop<1000||typeof integrated!=='boolean')return false;
 const count=Math.floor(pop/1000),c=ecCreate(wid,pop,[0,count,0],['housing']);
 if(pop>1000*ecReservedRoom(s,c))return false;
 if(s.custom||race!==s.race)adjustGroup14(c,race,!integrated&&!instant14(s,race),1,count);
 s.outposts=s.outposts.filter(i=>i!==wid);s.colonies.push(c);
 w.owner='me';s.stars[w.sys].known=true;
  if(s.horizon18&&s.ground18)syncGround18(s);
 while(c.jobs[1]&&ecArable(s,w)&&ecLocal(s,c).net<0)if(!moveJob(s,wid,1,0))break;
 return true;
}
function integrationTick14(s,c){
 const v=c.residents14?.find(g=>g.pending);if(!v)return;
 c.clock14=(c.clock14||0)+integrationStep17(s,c);
 if(c.clock14<integrationTurns14(s,c))return;
 delete c.clock14;
 const j=v.jobs.findIndex(Boolean),w=s.worlds[c.id];
 adjustGroup14(c,v.race,true,j,-1);adjustGroup14(c,v.race,false,j,1);
 const left=c.residents14.reduce((n,g)=>n+(g.pending?g.jobs.reduce((a,b)=>a+b,0):0),0);
 logEvent(s,w.name+' · Integration','One million '+v.race+' residents have reached full productivity. '+(left?left+' million still adapting.':'All residents are now integrated.'),w.sys,'growth');
}
// Use the same census projection for the forecast and the end-of-turn commit.
// The largest local population supplies new citizens. Hunger removes a resident
// from the affected profession, never a phantom member of the home species.
function largestGroup14(s,c){
 return groups14(s,c).reduce((a,b)=>a.count>=b.count?a:b);
}
function growthJob14(s,c,b,delta){
 if(!ecArable(s,s.worlds[c.id]))return 1;
 const race=c.residents14?.length?largestGroup14(s,c).race:'me';
 const eats=race==='me'?!ecLithovore(s):race!=='Virell';
 const row=b.rows[c.id];
 return eats&&(row.blockaded?row.net:c.residents14?.length&&row.short?-row.short:b.food)<delta?0:1;
}
function changedCensus14(s,c,jobs){
 const residents14=c.residents14.map(v=>({...v,jobs:v.jobs.slice()}));
 const next={jobs:c.jobs.slice(),residents14,clock14:c.clock14||0};
 const largest=largestGroup14(s,c);
 for(let j=0;j<3;j++){
  const delta=jobs[j]-c.jobs[j];
  if(delta>0)adjustGroup14(next,largest.race,largest.pending,j,delta);
  for(let n=delta;n<0;n++){
   const g=groupFor14(s,next,j);
   adjustGroup14(next,g.race,g.pending,j,-1);next.jobs[j]--;
  }
 }
 return {residents14:next.residents14||[],clock14:next.clock14||0};
}
// Only personal traits travel. Research choices, government and infrastructure
// come from the host empire. Sum fractional yields before rounding the colony.
function residentEffects14(s,c,w,x){
 const rows=groups14(s,c),t=s.custom?traits13(s):null;
 let food=0,raw=0,science=0,bc=0,growth=0,cyber=0,litho=0,immune=0;
 for(const v of rows){
  const home=v.race==='me',race=home?s.race:v.race,custom=home&&t;
  const planet=cradle13(race)[3],grav=home?x.gravity:c.built.includes('gravity')||planet===w.gravity||planet==='Heavy'&&w.gravity==='Normal'?0:w.gravity==='Heavy'?50:25;
  const rate=(n,bonus)=>n*Math.max(0,100+x.morale-grav+bonus)/100*(v.pending?.5:1);
  const farm=home?x.farm:x.land?Math.max(x.land,race==='Lutrine'?ecWater13(w):0)+Number(['Orvete','Senovar'].includes(race))+x.soil:0;
  const ore=home?x.ore:w.ore+(race==='Orris'?2:Number(race==='Senovar'))+x.factory;
  const research=home?x.science:3+2*Number(race==='Aeclan')+x.lab+Number(s.tech.includes('intelligence'))+2*Number(x.homeArtifact);
  v.gravity=grav;v.rates=[farm,ore,research];
  v.food=rate(v.jobs[0]*farm,x.foodBonus);v.raw=rate(v.jobs[1]*ore,x.ppBonus);
  v.science=rate(v.jobs[2]*research,x.rpBonus);
  v.bc=v.count*(custom?Math.max(0,1+t.money):race==='Marnic'?2:1)*(v.pending?.5:1);
  v.cyber=custom?t.cybernetic:race==='Orris';v.litho=custom?t.lithovore:race==='Virell';
  v.tolerant=custom?t.tolerant:race==='Virell';
  if(v.cyber)cyber+=v.count;if(v.litho)litho+=v.count;if(v.tolerant)immune+=v.raw;
  growth+=v.count*(custom?100+t.growth:race==='Orvete'?200:race==='Virell'?50:100);
  food+=v.food;raw+=v.raw;science+=v.science;bc+=v.bc;
 }
 const mech=Math.ceil(cyber/2);
 return {rows,food:Math.round(food),raw:Math.round(raw),science:Math.round(science),bc:Math.round(bc*2)/2,
  growth:growth/x.p,mech,demand:x.p-litho-cyber+mech,immune:Math.round(immune)};
}
