// Campaign saves contain data only. Validate references before letting an imported
// identifier, colour or project name reach a button handler or style attribute.
// Cache only a privately generated chart. Never cache the user's mutable save.
const validSaveData=(()=>{
 let lastChart=null;
 const record=x=>!!x&&typeof x==='object'&&!Array.isArray(x)&&Object.getPrototypeOf(x)===Object.prototype;
 const num=(n,lo=0,hi=1e14)=>Number.isSafeInteger(n)&&n>=lo&&n<=hi;
 const bool=x=>typeof x==='boolean';
 const list=(a,max,min=0)=>Array.isArray(a)&&a.length>=min&&a.length<=max;
 const unique=a=>new Set(a).size===a.length;
 const match=(a,b,keys)=>keys.every(k=>a[k]===b[k]);
 const idIn=(id,arr)=>num(id,0,arr.length-1);
 const text=(x,n)=>typeof x==='string'&&x.length<=n&&!/[<>\u0000-\u001f\u007f]/.test(x);
 const tech=k=>typeof k==='string'&&Object.hasOwn(TECHS,k);
 const project=k=>typeof k==='string'&&Object.hasOwn(PROJECTS,k);
 const techList=a=>list(a,256)&&unique(a)&&a.every(tech);
 const keysSafe=(obj,d=0)=>{
  if(d>10)return false;
  if(typeof obj==='string')return text(obj,4095);
  if(obj===null||typeof obj==='boolean')return true;
  if(typeof obj==='number')return Number.isFinite(obj);
  if(Array.isArray(obj)){
   if(obj.length>50000)return false;
   for(let i=0;i<obj.length;i++)if(!Object.hasOwn(obj,i)||!keysSafe(obj[i],d+1))return false;
   return true;
  }
  if(!record(obj))return false;
  for(const k of Object.keys(obj)){
   if(k==='__proto__'||k==='prototype'||k==='constructor'||!/^[A-Za-z0-9_-]{1,64}$/.test(k)||!keysSafe(obj[k],d+1))return false;
  }
  return true;
 };
 function baseline(s){
  if(lastChart&&lastChart.signature===JSON.stringify(s.custom)&&!!lastChart.cycle15===!!s.cycle15&&lastChart.chart12===s.chart12&&match(lastChart,s,['seed','race','start','scale','age','opponents']))return lastChart;
  const p={cycle15:!!s.cycle15,chart12:s.chart12,custom:s.custom,signature:JSON.stringify(s.custom),seed:s.seed,rng:s.seed>>>0,race:s.race,start:s.start,scale:s.scale,age:s.age,opponents:s.opponents,stars:[],worlds:[]};
  generateMap(p);lastChart=p;
  return p;
 }
 function check(s){
  if(!record(s)||s.version!==18||!bool(s.chart12)||s.custom!==null&&(!validCustom13(s.custom)||s.chart12)||!num(s.rng,0,0xffffffff)||!num(s.seed,0,0xffffffff)||!num(s.turn,1)||
     typeof s.race!=='string'||!Object.hasOwn(peoples12,s.race)||!['Average','Pre-Warp','Advanced'].includes(s.start)||!Object.hasOwn(dimensions11,s.scale)||typeof s.scale!=='string'||!levels11.includes(s.difficulty)||!num(s.opponents,1,7)||!['Young','Average','Old'].includes(s.age)||!bool(s.tactical)||
     !num(2*s.bc)||!num(s.freight)||s.freight%5!==0||!num(s.tax,0,50)||s.tax%10!==0||!num(s.reports)||!bool(s.orionOpen)||!bool(s.orionEcho)||(s.orionOpen||s.orionEcho)&&!s.stars[5].known||
     !list(s.stars,72,20)||!list(s.worlds,360,20)||!list(s.rivals,s.opponents,s.opponents)||!list(s.colonies,s.worlds.length,s.realm16&&s.over?.title==='The last colony'?0:1)||
     !list(s.transfers,10000)||
     !list(s.ships,50000)||!list(s.outposts,s.worlds.length)||!unique(s.outposts)||!list(s.finds,s.stars.length)||!unique(s.finds)||
     !list(s.log,500)||!list(s.archive,500)||!techList(s.tech)||!list(s.scienceDone,SCI_FIELDS.length))return false;
  if(!keysSafe(s))return false;
  const ref=s.horizon18?codexChart18(s,baseline(s)):baseline(s),star=id=>idIn(id,s.stars),world=id=>idIn(id,s.worlds);
  if(ref.stars.length!==s.stars.length||ref.worlds.length!==s.worlds.length||!s.stars[0].known||!s.realm16&&s.worlds[0].owner!=='me')return false;
  for(const [i,z] of s.stars.entries()){
   const row=ref.stars[i];
   if(!record(z)||!match(z,row,['id','name','x','y','color','spectral','mag','worm'])||!bool(z.known)||!bool(z.scanned)||
      !list(z.worlds,row.worlds.length,row.worlds.length)||!z.worlds.every((id,j)=>id===row.worlds[j]))return false;
  }
  const own=new Map(),posts=new Set();
  for(const c of s.colonies){
   if(!record(c)||!world(c.id)||own.has(c.id)||s.worlds[c.id].owner!=='me'||!s.stars[s.worlds[c.id].sys].known||
      !num(c.pop,1000,100000))return false;
   own.set(c.id,c);
  }
  for(const [i,w] of s.worlds.entries()){
   const row=ref.worlds[i];
   if(!record(w)||!match(w,row,['id','sys','name','size','mineral','gravity','special','ore'])||
      typeof w.climate!=='string'||!Object.hasOwn(climate10,w.climate)||!num(w.farm,0,3)||!num(w.max,1,64)||
      w.owner!==null&&w.owner!=='me'&&!idIn(w.owner,s.rivals)||(w.owner==='me')!==own.has(i))return false;
   if(w.owner!=='me'&&!s.realm16?.lost.includes(i)&&!match(w,row,['climate','farm','max']))return false;
   if(idIn(w.owner,s.rivals)&&!Object.hasOwn(s.rivals[w.owner].pops,i))return false;
  }
  if(!s.finds.every(id=>star(id)&&s.stars[id].known)||s.outposts.some(id=>!world(id)||s.worlds[id].owner!==null||!s.stars[s.worlds[id].sys].known))return false;
  if(!num(s.shipNext,1)||!record(s.shipCounts)||!unique(s.ships.map(f=>f.id)))return false;
  const counts={scout:0,base:0,ship:0,outpost:0};
  let made=0;
  for(const k of Object.keys(counts)){
   if(!num(s.shipCounts[k]))return false;
   made+=s.shipCounts[k];
  }
  if(made+1!==s.shipNext)return false;
  for(const f of s.ships){
   if(!record(f)||!num(f.id,1,s.shipNext-1)||!star(f.sys)||!s.stars[f.sys].known||!Object.hasOwn(counts,f.type)||typeof f.type!=='string'||
      ++counts[f.type]>s.shipCounts[f.type]||typeof f.name!=='string'||!/^[A-Za-z0-9 -]{1,90}$/.test(f.name)||
      !num(f.built,1,s.turn)||!num(f.visited)||!bool(f.underway))return false;
   if(Object.hasOwn(f,'refit27')&&(!record(f.refit27)||Object.keys(f.refit27).length!==1||!world(f.refit27.wid)||
      !f.design||f.plan||f.recalled16||f.retreat14||s.worlds[f.refit27.wid].sys!==f.to))return false;
   if(Object.hasOwn(f,'refitAt27')&&(!num(f.refitAt27,1,s.turn)||!f.design||f.to!==null))return false;
   if(Object.hasOwn(f,"retreat14")&&(f.retreat14!==s.turn||!f.underway||!f.design||f.left!==f.total||!fleetOwnPort(s,f.to)))return false;
   if(f.to===null){
    if(f.ax!==null||f.ay!==null||f.left!==0||f.total!==0||f.underway||f.via!=='')return false;
   }else if(!star(f.to)||f.type==='base'||!num(f.total,1,64)||!num(f.left,1,f.total)||
      !Number.isFinite(f.ax)||!Number.isFinite(f.ay)||f.ax<0||f.ax>28||f.ay<0||f.ay>18||
      !['Wormhole','Jump gate','Star gate','Hyperspace'].includes(f.via))return false;
  }
  if(s.over!==null&&(!record(s.over)||!text(s.over.title,256)||!text(s.over.text,4095)))return false;
  return s.log.every(e=>record(e)&&num(e.turn,1,s.turn)&&text(e.title,512)&&text(e.text,4095)&&
    (!Object.hasOwn(e,'refitShip27')&&!Object.hasOwn(e,'refitYard27')||
     e.kind==='arrival'&&num(e.refitShip27,1,s.shipNext-1)&&world(e.refitYard27)&&s.worlds[e.refitYard27].sys===e.sys)&&
    typeof e.kind==='string'&&/^[a-zA-Z0-9_-]{1,36}$/.test(e.kind)&&(e.sys===null||star(e.sys)));
 }
 return function validSaveData(s){try{return check(s)}catch{return false}};
})();
