// Rival settlements use the shared colony production rules (PDF pp. 42–43,
// 56–68, 143–146). Priority scores, budget shares and difficulty are local
// simulation choices. The empire reserve pays for interstellar work only.
const industryWorks17=['farm','factory','lab','port','soil','processor','mine','university','marine','starbase','subfarm','weather','gravity','autolab','recycler','foundry','flux','astro','clone','robotic','barrier','barracks'];
function initIndustry17(s){
 if(!s.epoch17)return;
 const fleet=s.start==='Pre-Warp'?0:s.start==='Advanced'?10:5;
 s.industry17={sites:{},freight:s.rivals.map(()=>fleet)};
 syncIndustry17(s,true)
}
function industryOrigin17(s,r){return s.stars[r.home].worlds[0]}
function industryCompatible17(r,built){return built.filter(k=>industryWorks17.includes(k)&&r.tech.includes(k)&&(!['barrier','barracks'].includes(k)||r.armada18||r.horizon18))}
function syncIndustry17(s,opening=false){
 if(!s.epoch17||!s.industry17)return;
 const sites=s.industry17.sites;
 // Occupation or a gift transfers installed, maintainable works. A partly
 // financed project belongs to the old government and cannot be copied.
 for(const k of Object.keys(sites)){
  const old=sites[k],w=s.worlds[k];
  if(old.owner===w.owner)continue;
  if(w.owner==='me'){
   const c=colonyAt(s,w.id);
   if(c)for(const key of industryCompatible17(s,old.built)){
    if(!c.built.includes(key)&&!c.queue.includes(key)&&!ecUpgrades.some(f=>f.includes(key)&&f.some(v=>c.built.includes(v)||c.queue.includes(v))))c.built.push(key)
   }
  }
  if(!Number.isInteger(w.owner))delete sites[k]
 }
 for(const r of s.rivals)for(const key in r.pops){
  const wid=+key,old=sites[key];if(old?.owner===r.id)continue;
  let inherited=old?.built||colonyAt(s,wid)?.built||[];
  if(opening){
   const home=wid===industryOrigin17(s,r);
   inherited=home?(s.start==='Pre-Warp'?['marine']:['marine','starbase']):[];
   if(s.start==='Advanced')inherited.push('farm','factory',...(home?['lab']:[]))
  }
  sites[key]={owner:r.id,since:s.turn,built:industryCompatible17(r,inherited),pp:0,project:null,hold:0}
 }
 if(s.horizon18&&s.ground18)syncGround18(s)
}
function industryDefence17(s,wid){
 const b=s.industry17?.sites[wid]?.built||[];
 return Number(b.includes('starbase'))+Number(b.includes('flux')||b.includes('barrier'))
}
function industryYard17(s,r,sys=null,station=false){
 if(!s.epoch17)return r.home;
 let best=null,rank=-1;
 for(const k of Object.keys(r.pops)){
  const w=s.worlds[k],site=s.industry17.sites[k];
  if(!site||site.owner!==r.id||sys!==null&&sys!==w.sys||site.hold>=s.turn||blockadedRival14(s,r,w.sys))continue;
  const base=site.built.includes('starbase');
  if(station&&!base)continue;
  const score=100*Number(base)+20*Number(site.built.includes('factory'))+w.ore+Math.floor(r.pops[k]/1000);
  if(score>rank){best=w.sys;rank=score}
 }
 return best
}
function industryCost17(s,project){
 return s.frontier24?ecFacilityCost22(s,project):PROJECTS[project].cost
}
function industryTargets17(s,r){
 if(!s.epoch17||!r?.met||r.eliminated16)return [];
 return Object.keys(r.pops).map(Number).filter(wid=>{
  const site=s.industry17.sites[wid],w=s.worlds[wid];
  return site?.owner===r.id&&site.hold<s.turn&&s.stars[w.sys].known
 }).map(wid=>({wid,name:s.worlds[wid].name}))
}
function industryLoss17(s,r,wid){
 if(!industryTargets17(s,r).some(k=>k.wid===wid))return null;
 const site=s.industry17.sites[wid],lost=Math.min(40,Math.ceil(site.pp/2));
 site.pp-=lost;site.hold=s.turn+2;
 return s.worlds[wid].name+' lost '+lost+' PP of stored work. Local industrial output is halved for two turns and new departures are suspended.'
}
function industryOrder17(s,r,x,freight){
 const {site,w,n,base,blocked}=x;
 if(site.project)return site.project;
 const main=w.id===industryOrigin17(s,r),poor=base.farm<2,rock=ecLithovore(r),choices=[];
 function weigh(k,score){
  if(main&&Object.keys(r.pops).length===1&&!r.war&&!['lab','factory','farm','soil'].includes(k))return;
  if(score>0&&!site.built.includes(k)&&r.tech.includes(k)&&
     (r.bc>=18||['factory','port','marine','farm','lab'].includes(k)))choices.push([k,score])
 }
 if(freight&&r.tech.includes('fission')&&!blocked)choices.push(['freight',142]);
 if(!rock&&base.need>base.food){
  weigh('farm',poor?130:67);weigh('subfarm',poor?115:46);
  if(base.farm){weigh('soil',poor?121:83);weigh('weather',poor?95:45)}
 }
 weigh('factory',125+Math.min(8,w.ore));weigh('lab',r.race==='Aeclan'?128:105);
 weigh('port',n>=3?(r.bc<45?135:68):0);
 weigh('marine',s.horizon18&&n>=2&&(r.war||blocked)?116:base.morale<0?101:r.war?85:0);
 if(s.horizon18)weigh('barracks',n>=2&&(r.war||blocked)?111:n>=4?65:0);
 weigh('gravity',base.gravity>=25?108:0);
 weigh('processor',base.loss>2?100:0);
 weigh('mine',n>1?89+w.ore:55);weigh('university',n>1?83:48);
 weigh('robotic',w.ore>=3?82:39);weigh('autolab',92);
 weigh('recycler',n>=4?76:0);weigh('foundry',n>2?72:0);
 weigh('clone',n>=2&&n<=w.max-3?74:0);weigh('astro',n>=4?79:0);
 const systemThreat=s.frontier24&&(blocked||r.war&&onWatch14(s,w.sys)||s.courts16.pairs.some(p=>
   p.war&&(p.a===r.id||p.b===r.id)&&inOrbit14(s.rivals[p.a===r.id?p.b:p.a],w.sys)));
 weigh('starbase',systemThreat&&n>=3?109:main||r.war&&n>=2?78:n>=6?53:0);
 if(!site.built.includes('barrier'))weigh('flux',r.war&&n>=3?81:0);
 if(s.horizon18)weigh('barrier',n>=3?(r.war?115:64):0);
 choices.sort((a,b)=>b[1]-a[1]);
 return choices[0]?.[0]||null
}
// Isolate the planet and the empire's native gravity. The player governor,
// fleets, collected artifacts and tax policy never enter a rival's ledger.
function industryLocal17(s,r,wid){
 const w=s.worlds[wid],site=s.industry17.sites[wid],n=Math.floor(r.pops[wid]/1000);
 const blocked=blockadedRival14(s,r,w.sys);
 const home=s.worlds[industryOrigin17(s,r)],stars=[];
 stars[w.sys]={worlds:[1]};
 const sim={race:r.race,tech:r.tech,worlds:[home,{...w,owner:'me'}],stars,turn:s.turn,tax:0,ships:[],
  rivals:blocked?[{war:true,patrol:{units:[1],to:null,sys:w.sys}}]:[],
  cycle15:site.hold>=s.turn?{outage:{wid,until:site.hold+1}}:{}};
 const c=ecCreate(1,r.pops[wid],[0,n,0],['goods'],site.built);
 const base=ecLocal(sim,c);
 const scale=Math.max(0,100-base.gravity+base.morale+(baseGov13(r)==='Unification'?(r.tech.includes('government')?100:50):0));
 function yieldFor(f){
  const raw=Math.round(f*base.farm*scale/100);
  return base.food+(blocked?Math.floor(raw/2):raw)
 }
 function farmers(target,max){
  let i=0;
  if(base.farm)while(i<max&&yieldFor(i)<target)i++;
  return i
 }
 const f=farmers(base.need,n),food=yieldFor(f);
 return {wid,site,w,sim,c,base,n,blocked,f,food,imports:0,exports:0,yieldFor,farmers}
}
function industryForecast17(s,r){
 const e=s.industry17,freight=e.freight[r.id],sites=Object.keys(r.pops).map(k=>industryLocal17(s,r,+k));
 const result={rows:[],pp:0,rp:0,bc:0,launch:0,freight,short:0,used:0,routes:[],upkeep:0};
 const pace=[.78,.9,1,1.17,1.35][polLevel(s)];
 // Dispatch the nearest available surplus. Extra cultivation for another
 // planet costs the source a job. Never empty the main planet's last workshop.
 const sources=sites.filter(a=>!a.blocked&&(a.base.farm||a.food>a.base.need));
 for(const d of sites.filter(x=>!x.blocked&&x.food<x.base.need)){
  if(result.used>=freight)break;
  sources.sort((a,b)=>dist(s,a.w.sys,d.w.sys)-dist(s,b.w.sys,d.w.sys)||a.wid-b.wid);
  for(const x of sources){
   if(x===d||x.imports)continue;
   const demand=d.base.need-d.food-d.imports;
   if(!demand||result.used>=freight)break;
   const limit=Math.max(x.f,x.n-(x.wid===industryOrigin17(s,r)?2:1));
   const quota=Math.min(demand,freight-result.used,x.yieldFor(limit)-x.base.need-x.exports);
   if(quota<1)continue;
   x.exports+=quota;d.imports+=quota;result.used+=quota;
   x.f=x.farmers(x.base.need+x.exports,limit);x.food=x.yieldFor(x.f);
   result.routes.push({from:x.wid,to:d.wid,qty:quota})
  }
 }
 const needsCargo=sites.some(a=>!a.blocked&&a.food+a.imports<a.base.need)&&result.used>=freight;
 const freightOrdered=sites.some(a=>a.site.project==='freight');
 const yard=!freightOrdered&&needsCargo&&freight<5*sites.length?sites.filter(x=>!x.blocked&&!x.site.project&&x.n>x.f).sort((a,b)=>b.base.pp-a.base.pp)[0]:null;
 let foodSale=0;
 for(const x of sites){
  const {site,base,n,w,wid,blocked,sim,c,f}=x;
  const project=industryOrder17(s,r,x,x===yard),free=n-f;
  const share=r.war?.24:!polRange(r.tech,r.race==='Lutrine')?.68:r.race==='Aeclan'||base.science>=base.ore+2?.54:.39;
  const scientists=free?Math.min(free-1,Math.round(free*share)):0;
  c.jobs=[f,free-scientists,scientists];
  const y=ecLocal(sim,c);
  const pp=y.pp?Math.max(1,Math.floor(y.pp*pace)):0,rp=y.rp?Math.max(1,Math.floor(y.rp*pace)):0;
  const short=Math.max(0,y.need-y.food-x.imports),upkeep=y.upkeep+3*Number(wid===industryOrigin17(s,r));
  const bare=y.bc-y.goods-(upkeep-y.upkeep);
  const cashNeed=r.bc<24||r.bc<60&&bare<-1;
  const sold=Math.min(pp,Math.max(0,2*(cashNeed?Math.min(Math.ceil(pp/4),Math.max(1,2-bare)):0)));
  const available=pp-sold;
  const priority=project==='freight'||project==='farm'&&short||project==='factory'&&!r.war;
  const portion=blocked?1:priority?.8:r.war?.3:.57;
  const local=project?Math.min(industryCost17(s,project)-site.pp,Math.ceil(available*portion)):0;
  const launch=blocked?0:available-local,goods=pp-local-launch;
  const bc=bare+Math.floor(goods*(ecTrader13(r)?.75:.5));
  const p=r.pops[wid],growth=Math.max(1000-p,Math.min(w.max*1000-p,Math.floor(y.rate*Math.sqrt(pace)*(s.balance19?1.35:1))-50*short));
  if(!blocked)foodSale+=Math.max(0,y.net-x.exports);
  result.rows.push({wid,owner:r.id,jobs:c.jobs,project,pp,rp,bc,food:y.food,need:y.need,imports:x.imports,exports:x.exports,short,blocked,local,launch,sold:goods,growth,upkeep,loss:y.loss,disruption:y.disruption});
  result.pp+=pp;result.rp+=rp;result.bc+=bc;result.short+=short;result.launch+=launch;result.upkeep+=upkeep
 }
 const bonus=polIncome(s,r,true);
 result.sales=Math.floor(foodSale/(ecTrader13(r)?1:2));result.fee=Math.ceil(result.used/2);
 if(s.horizon18){result.fleetFee=fleetSupply18(s,r).fee;result.bc-=result.fleetFee}
 result.bc+=bonus.bc+result.sales-result.fee;result.rp+=bonus.rp;
 return result
}
function industryRate17(s,r){
 return s.epoch17?industryForecast17(s,r).launch:0
}
function advanceIndustry17(s){
 if(!s.epoch17)return;
 const e=s.industry17;
 for(const r of s.rivals){
  if(r.eliminated16)continue;
  const y=industryForecast17(s,r);
  for(const row of y.rows){
   const site=e.sites[row.wid];r.pops[row.wid]+=row.growth;
   if(site.hold&&site.hold<=s.turn)site.hold=0;
   if(!row.project||!row.local)continue;
   site.project=row.project;site.pp+=row.local;
   if(site.pp>=industryCost17(s,site.project)){
    if(site.project==='freight')e.freight[r.id]+=5;
    else{
     if(site.project==='barrier')site.built=site.built.filter(k=>k!=='flux');
     site.built.push(site.project)
    }
    site.pp=0;site.project=null
   }
  }
  r.bc=Math.max(0,r.bc+y.bc);r.rp+=y.rp;r.production=Math.min(1000,r.production+y.launch)
 }
}
function validIndustry17(s){
 if(!s.epoch17)return !Object.hasOwn(s,'industry17');
 const e=s.industry17,num=(x,max)=>Number.isSafeInteger(x)&&x>=0&&x<=max;
 if(!e||Object.keys(e).length!==2||!e.sites||Array.isArray(e.sites)||typeof e.sites!=='object'||
  !Array.isArray(e.freight)||e.freight.length!==s.rivals.length||!e.freight.every(q=>num(q,5*s.worlds.length+10)&&!(q%5)))return false;
 let count=0;
 for(const r of s.rivals)for(const k in r.pops){
  const q=e.sites[k];count++;
  if(!q||q.owner!==r.id||Object.keys(q).length!==6||!num(q.since,s.turn)||!q.since||!num(q.hold,s.turn+2)||q.hold&&q.hold<=s.turn||
   !Array.isArray(q.built)||q.built.length>industryWorks17.length||new Set(q.built).size!==q.built.length||
   q.built.some(t=>!industryWorks17.includes(t)||!r.tech.includes(t))||!num(q.pp,s.horizon18?500:400)||(!s.horizon18&&['barrier','barracks'].some(k=>q.built.includes(k)||q.project===k))||(q.built.includes('barrier')&&(q.built.includes('flux')||q.project==='flux')))return false;
  if(q.project===null){if(q.pp)return false}
  else if(q.built.includes(q.project)||!q.pp||
    (q.project==='freight'?!r.tech.includes('fission'):!industryWorks17.includes(q.project)||!r.tech.includes(q.project))||
    q.pp>=industryCost17(s,q.project))return false
 }
 return count===Object.keys(e.sites).length
}
// If the best remote world would tie up the yard for many turns, compare
// affordable local settlements. Purchase unfinished PP at the player price.
function industryExpedition17(s,r,pick){
 const quote=(q)=>{
  const c={queue:[q.d?'ship':'base'],pp:r.production,built:[]},cost=ecCost(r,c);
  const pp=Math.min(cost,r.production),buy=ecPrice(c,r);
  return {...q,pp,buy,ready:!buy||pp>=cost*.45&&r.bc>=buy+37}
 };
 const main=quote(pick);
 if(main.ready||!pick.d||Object.keys(r.pops).length>=3)return main;
 let backup=null,score=-Infinity;
 for(const sys of flags14(s,r)){
  if(sys===5||sys===0&&r.pact||blockadedRival14(s,r,sys)||industryYard17(s,r,sys)===null)continue;
  for(const wid of s.stars[sys].worlds){
   const w=s.worlds[wid];
   if(w.owner!==null||s.outposts.includes(wid)||wid===r.skip||convoyRaceLost24(s,r,wid))continue;
   const rating=w.max+w.ore*2+(ecLithovore(r)?0:w.farm*4)+Number(!!w.special)*3;
   if(rating>score){score=rating;backup=quote({id:wid,d:0,score:rating})}
  }
 }
 return backup?.ready?backup:main
}
// No confidential values are included in the public part of a survey.
// Aggregate projections are withheld until the whole economy is observable.
function industryView17(s,id){
 const r=Number.isInteger(id)&&s.rivals[id];
 if(!s.epoch17||!r?.met||r.eliminated16)return null;
 const full=r.ally||envoyAccess17(s,id),omni=omni13(s);
 const forecast=full?industryForecast17(s,r):null;
 const rows=[];
 for(const key in r.pops){
  const wid=+key,w=s.worlds[wid],known=s.stars[w.sys].known;
  if(!known&&!omni)continue;
  const entry={wid,known,name:w.name,sys:w.sys,climate:w.climate};
  if(full){
   const site=s.industry17.sites[wid],q=forecast.rows.find(x=>x.wid===wid);
   Object.assign(entry,q,{pop:r.pops[wid],built:site.built.slice(),stored:site.pp,hold:Math.max(0,site.hold-s.turn)})
  }
  rows.push(entry)
 }
 const all=full&&rows.length===forecast.rows.length;
 const totals=all?{pp:forecast.pp,bc:forecast.bc,rp:forecast.rp,launch:forecast.launch,short:forecast.short,used:forecast.used,freight:forecast.freight}:null;
 return {full,all,rows,totals}
}
