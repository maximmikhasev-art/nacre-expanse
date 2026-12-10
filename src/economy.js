// Current labour and arrivals are separate. ecTurnForecast projects growth before output.
// Population is tracked in thousands, only whole millions can hold assignments.
const PROJECTS=Object.fromEntries(Object.entries({
  planet:['Artificial Planet',750,0,'Reform a gas giant or asteroid belt into a vacant Barren planet. The system can support one project of this type. Settlement requires a separate colony base or ship.'],
  goods:['Trade Goods',0,0,'Sell two production points for one BC. Stored work is preserved.'],
  housing:['Housing',0,0,'Turn industry into additional growth. Most effective on young colonies. Stored work is preserved.'],
  scout:['Scout',30,0,'Survey distant stars. Extended Fuel Tanks increase reach when available.'],
  transport:['Transport',100,0,'Raise a transport carrying four Marine companies. Send it to an orbit you control through the Campaigns screen.'],
  capital16:['Imperial Capital',200,0,'Restore the seat of government here and end the penalty for losing your capital.'],
  freight:['Freighter Fleet',50,0,'Five ships. One carries one unit of food. All five can move a million residents together.'],
  outpost:['Outpost Ship',100,0,'Establish a refuelling station to push the frontier outward.'],
  base:['Colony Base',200,0,'Settle another vacant planet in this star system. Choose the orbit on completion.'],
  ship:['Colony Ship',500,0,'Establish a colony of one million at a star within range.'],
  dock:['Shipyard order',1,0,'A frozen copy of an individual ship design.'],
  spy:['Spy',100,0,'Train one agent for home security. Assign to a foreign empire under Races. Salary 1 BC per turn.'],
  starbase:['Star Base',400,2,'Provides one command point and the orbital yard for Cruiser and larger classes.'],
  battlestation:['Battlestation',1000,3,'Provides two command points and an orbital yard. Receives credit for the previous base.'],
  fortress:['Star Fortress',2500,4,'Provides three command points and an orbital yard. Replaces any previous base.'],
  robotic:['Robotic Factory',200,3,'Automatic production of 5 to 20 PP depending on mineral wealth. No workers needed. Production contributes to pollution.'],
  waste:['Core Waste Dump',200,8,'Eliminates industrial pollution at this colony.'],
  astro:['Astro University',200,4,'Adds one unit to the yield of each farmer, worker and scientist.'],
  marine:['Marine Barracks',60,1,'Prevents the 20% local morale penalty under a Dictatorship or Imperium. The effect is shared with Armor Barracks.'],
  alien:['Alien Management Center',60,1,'Removes the mixed-species morale penalty. Integrates one million every two turns before diplomatic traits.'],
  academy:['Space Academy',100,2,'Scouts and custom designs commissioned here start with a trained crew and gain one rating point. Refits retain their crew.'],
  barracks:['Armor Barracks',150,2,'Prevents the local morale penalty under a Dictatorship or Imperium.'],
  gaia:['Biosphere Reconstruction',500,0,'Transform a Terran world into Gaia to improve food and population capacity.'],
  replicator:['Food Replicators',200,10,'Use two PP per food to cover a local shortfall before drawing on interstellar imports.'],
  pleasure:['Pleasure Dome',250,3,'Raises morale by 30 percent. Unification societies have no use for this building.'],
  androidF:['Android Farmers',50,0,'Install one fixed farmer. Adds three above standard food output and uses 1 PP per turn.'],
  androidW:['Android Workers',50,0,'Install one fixed worker. Adds three above standard industry and uses 1 PP per turn.'],
  androidS:['Android Scientists',50,0,'Install one fixed scientist. Adds three above standard research and uses 1 PP per turn.'],
  flux:['Planetary Flux Shield',200,3,'Opens a Radiated world to terraforming and replaces any earlier planetary shield.'],
  barrier:['Planetary Barrier Shield',500,4,'Makes a Radiated surface suitable for terraforming and replaces any earlier planetary shield.'],
  portal:['Containment Link',500,2,'Open a route to Drift Relay. Inspect the completed portal on this colony to prepare an expedition.'],
  factory:['Automated Factory',60,1,'Adds 5 production and 1 per worker before pollution.'],
  lab:['Research Lab',60,1,'Adds 5 research points and 1 per scientist.'],
  farm:['Hydroponic Farm',60,2,'Grows 2 food even on a world with no arable land.'],
  biosphere:['Biospheres',60,1,'Raises organic capacity by two million.'],
  soil:['Soil Enrichment',120,0,'Adds 1 food per farmer.'],
  processor:['Pollution Processor',80,1,'Halves the industrial output assessed for pollution.'],
  university:['Planetary Supercomputer',150,2,'Adds 10 research and 2 per scientist.'],
  clone:['Cloning Center',100,2,'Adds up to 100,000 residents per turn, within capacity.'],
  recycler:['Recyclotron',200,3,'Adds 1 clean production per million residents in any occupation.'],
  autolab:['Autolab',200,3,'Produces 30 research points without scientists.'],
  subfarm:['Belowground Farms',150,4,'Adds 4 food even underground on hostile worlds.'],
  weather:['Weather Controller',200,3,'Adds 2 food per farmer on arable land.'],
  port:['Space Port',80,1,'Increases local population revenue by 50%.'],
  mine:['Automated Ore Works',150,2,'Adds 10 production and 2 per worker before cleanup.'],
  foundry:['Deep Core Mine',250,3,'Adds 15 production and 3 per worker before cleanup.'],
  cybernet:['Systems Learning Network',250,3,'Adds 15 research and 3 per scientist.'],
  gravity:['Gravity Generator',120,2,'Removes the production penalties from unfamiliar gravity.'],
  radiation:['Planetary Radiation Shield',80,1,'Converts a Radiated surface to Barren, making it eligible for terraforming.'],
  terraform:['Terraforming',250,0,'Improve the climate one stage. Successive projects cost 250, 500 and 750 PP.'],
  renewer:['Atmospheric Renewer',150,3,'Reduces worker output assessed for pollution to one quarter. Stacks with a Pollution Processor.'],
  holo:['Holo Simulator',120,1,'Raises morale by 20%, improving labour, science and revenue. Unification societies are unaffected.'],
  exchange:['Planetary Stock Exchange',150,2,'Adds 100% of local population revenue.']
}).map(([k,[name,cost,upkeep,desc]])=>[k,{name,cost,upkeep,desc}]));
const ecVessels=['scout','base','ship','outpost'];
const ecClimate={Barren:['Desert',1,.5],Desert:['Arid',1,.75],Tundra:['Swamp',1,.65],Swamp:['Terran',2,1],Arid:['Terran',2,1],Ocean:['Terran',2,1]};
const ecJob=['Farmers','Workers','Scientists'];
const ecBots=['androidF','androidW','androidS'];
const ecBases=['starbase','battlestation','fortress'],ecShields=['radiation','flux','barrier'];
const orbitalInvestment22={starbase:220,battlestation:760,fortress:1900};
const ecUpgrades=[ecBases,ecShields];
const ecBase=c=>c?ecBases.reduce((n,k,i)=>c.built.includes(k)?i+1:n,0):0;
const ecBotCount=c=>(c.androids||[0,0,0]).reduce((a,b)=>a+b,0);
const ecCapacity=w=>({Tiny:4,Small:8,Medium:12,Large:16,Huge:20}[w.size]||12);
const ecArable=(s,w)=>w.farm||Number(s.tech.includes('fungi'));
const ecMaintenance=w=>w.climate==='Toxic'?1.5:['Radiated','Desert'].includes(w.climate)?1.25:1;
// Custom races use their charter exclusively. The selected portrait confers no traits.
const ecTrader13=s=>(s.custom?traits13(s).trade:s.race==='Marnic')||!!(s.horizon18&&s.codex18?.trait==='trade');
const ecAquatic13=s=>s.custom?traits13(s).aquatic:s.race==='Lutrine';
const ecLithovore=s=>s.custom?traits13(s).lithovore:s.race==='Virell';
function ecFeudalCost13(s,cost){
  return baseGov13(s)==='Feudal'?Math.ceil(cost*(s.tech.includes('government')?1:2)/3):cost;
}
function ecGravity13(s,w){
  const home=s.custom?traits13(s).gravity:s.worlds[0].gravity;
  if(home===w.gravity||home==='Heavy'&&w.gravity==='Normal')return 0;
  return w.gravity==='Heavy'?50:25;
}
function ecFacilityCost22(s,k){
  return (s.frontier22&&Object.hasOwn(orbitalInvestment22,k))?orbitalInvestment22[k]:PROJECTS[k].cost;
}
function ecProject(s,c,k=c.queue[0]){
  if(isDock26(k))return dockProject(s,c,k);
  let p=Object.hasOwn(PROJECTS,k)?PROJECTS[k]:null;
  if(s.balance19&&['scout','ship','outpost','transport','base'].includes(k))p={...p,cost:({scout:18,ship:285,outpost:65,transport:60,base:145})[k]};
  if(!p)return null;
  if(s.frontier22&&Object.hasOwn(orbitalInvestment22,k))p={...p,cost:ecFacilityCost22(s,k)};
  if((ecVessels.includes(k)||k==='freight')&&baseGov13(s)==='Feudal'){
    // A purchase remains a fixed contract if Advanced Government arrives by treaty.
    const prior=s.chart12&&c.pp===p.cost?p.cost:Math.ceil(p.cost*2/3);
    return {...p,cost:c.paid&&k===c.queue[0]&&c.pp===prior?prior:ecFeudalCost13(s,p.cost)};
  }
  if(k==='goods'&&ecTrader13(s))return {...p,desc:'Fantastic Traders earn 3 BC per 4 production points. Stored work is preserved.'};
  if(k==='terraform')return {...p,cost:250*Math.min(3,1+(c.terra||0))};
  for(const family of ecUpgrades)if(family.includes(k)){
    const old=family.find(u=>c.built.includes(u));
    if(old&&family.indexOf(old)<family.indexOf(k))return {...p,cost:p.cost-ecFacilityCost22(s,old),upkeep:p.upkeep-PROJECTS[old].upkeep,desc:'Upgrade from '+PROJECTS[old].name+'. '+p.desc};
  }
  return p;
}
function ecCost(s,c,k=c.queue[0]){return ecProject(s,c,k)?.cost||0}
function ecCreate(id,pop,jobs,queue,built=[]){
  return {id,pop,jobs,built,queue,pp:0,paid:false,repeat:false,terra:0,androids:[0,0,0],dockJob:null};
}
function initEconomy(s){
  const early=s.start==='Pre-Warp',advanced=s.start==='Advanced';
  s.bc=advanced?100:50;s.freight=early?0:advanced?10:5;s.transfers=[];s.buildPlans=[];
  if(s.generation20)s.budget20={arrears:0,unpaidCommandTurns:0};
  const w=s.worlds[0];w.owner='me';if(!s.custom&&s.race==='Aeclan')w.gravity='Low';
  const built=early?['marine']:['starbase','marine'];
  if(advanced)for(const k of ['factory','lab','farm'])if(s.tech.includes(k))built.push(k);
  const jobs=s.custom||s.race==='Virell'?[0,5,3]:s.race==='Orris'||s.race==='Senovar'?[2,3,3]:[4,1,3];
  s.colonies=[ecCreate(0,8000,jobs,['goods'],built)];
  if(s.custom){
    const c=s.colonies[0];
    // Set aside enough farmers to feed the opening population. Keep as many scientists as possible.
    while(c.jobs[0]<8&&ecLocal(s,c).net<0){c.jobs[c.jobs[1]>1||!c.jobs[2]?1:2]--;c.jobs[0]++}
  }
}
function ecBalanceStart13(s){
  if(ecLithovore(s)){for(const c of s.colonies){c.jobs[1]+=c.jobs[0];c.jobs[0]=0}return}
  // A second colony may have a poor climate or unfamiliar gravity.
  for(const c of s.colonies)while(economy(s).short&&(c.jobs[1]||c.jobs[2])&&ecArable(s,s.worlds[c.id])){
    if(!moveJob(s,c.id,c.jobs[1]>1||!c.jobs[2]?1:2,0))break;
  }
}
function foundColony(s,wid){
  const w=s.worlds[wid];
  if(!Number.isInteger(wid)||!w||w.owner!==null||colonyAt(s,wid))return false;
  w.owner='me';s.stars[w.sys].known=true;
  s.colonies.push(ecCreate(wid,1000,!ecLithovore(s)&&ecArable(s,w)?[1,0,0]:[0,1,0],['housing']));
  if(s.horizon18&&s.ground18)syncGround18(s);
  return true;
}
function ecWater13(w){
  return ['Ocean','Terran'].includes(w.climate)?3:['Tundra','Swamp'].includes(w.climate)?2:0;
}
function ecExtra12(s,w){
  const t=s.custom?traits13(s):null,cap=ecCapacity(w),water=ecAquatic13(s)?ecWater13(w):0;
  const tolerant=t?t.tolerant:s.race==='Virell',underground=t?t.subterranean:s.race==='Orvete';
  if(!water&&!tolerant&&!underground)return 0;
  const pct=water===3?100:water===2?80:({Swamp:40,Arid:60,Terran:80,Gaia:100}[w.climate]||25);
  // Climate and tolerance share a ceiling. Underground space is added last.
  const adjusted=Math.min(100,pct+(tolerant?25:0))+(underground?40:0);
  const legacy=s.chart12?(underground?cap/2:tolerant?cap-w.max:0):0;
  return Math.max(0,legacy,Math.round(cap*1.25*adjusted/100)-w.max);
}
function ecRoom(s,c){return s.worlds[c.id].max+ecExtra12(s,s.worlds[c.id])+2*Number(c.built.includes('biosphere'))+5*Number(s.tech.includes('ecology'))}
function ecBotRoom(s,c){return Math.max(ecRoom(s,c),ecCapacity(s.worlds[c.id])+2*Number(c.built.includes('biosphere'))+5*Number(s.tech.includes('ecology')))}
function ecDue(s,c){return s.transfers.filter(t=>t.to===c.id).length}
function ecOrganicRoom(s,c){return Math.min(ecRoom(s,c),ecBotRoom(s,c)-ecBotCount(c))}
// Reserve a berth for the next fixed worker, even when a different project is in progress.
function ecReservedRoom(s,c){
  const berth=Number(c.queue.some(k=>ecBots.includes(k)));
  return Math.min(ecRoom(s,c),ecBotRoom(s,c)-ecBotCount(c)-berth);
}
function ecBlocked14(s,sys){return typeof isBlockaded14==='function'&&!!isBlockaded14(s,sys)}
function ecLocal(s,c){
  const w=s.worlds[c.id],B=k=>Number(c.built.includes(k)),T=k=>Number(s.tech.includes(k)),p=Math.floor(c.pop/1000),max=ecOrganicRoom(s,c),[f,i,r]=c.jobs;
  const t=s.custom?traits13(s):null,gov=baseGov13(s),bug=gov==='Unification',
    dict=gov==='Dictatorship',human=gov==='Democracy',feudal=gov==='Feudal',advanced=T('government');
  const gravity=B('gravity')?0:ecGravity13(s,w),g=governorBonus(s,w.sys);
  const mixed=!!c.residents14?.length,blockaded=ecBlocked14(s,w.sys);
  const native=nativeFarm15(w,blockaded,!!s.cycle15);
  const diversityPenalty=mixed&&!bug&&!B('alien')&&new Set(groups14(s,c).map(v=>v.race)).size>1?20:0;
  const adaptation=s.horizon18?s.codex18?.trait:null,seedbank=s.horizon18&&T('seeds')&&p<=3?2:0,commons=s.horizon18&&T('symbiosis')&&mixed?1:0;
  const morale=bug?0:20*B('holo')+30*B('pleasure')+20*T('virtual')+(dict?advanced*20+10*T('psionics'):s.horizon18&&feudal?10*T('psionics'):0)-
    ((dict||feudal)&&!B('marine')&&!B('barracks')?20:0)-diversityPenalty-capitalPenalty16(s);
  const boost=(v,bonus=0)=>Math.max(0,Math.round(v*(100-gravity+bonus+morale)/100));
  const land=ecArable(s,w),soil=B('soil')+2*B('weather')+B('astro')+Number(!!(s.horizon18&&T('fungi')&&w.farm)),
    factory=B('factory')+2*B('mine')+3*B('foundry')+B('astro')+T('micro'),
    lab=B('lab')+2*B('university')+3*B('cybernet')+B('astro');
  const farm=land?Math.max(1,Math.max(land,ecAquatic13(s)?ecWater13(w):0)+(t?t.farming:Number(bug)+Number(s.race==='Orvete')))+soil+Number(adaptation==='farming'):0;
  const ore=Math.max(1,w.ore+(t?t.industry:Number(bug)+2*Number(s.race==='Orris')))+factory+Number(adaptation==='industry');
  const homeArtifact=w.special==='Artifacts'&&(w.id===0||!!s.cycle15);
  const science=Math.max(1,3+(t?t.science:2*Number(s.race==='Aeclan')))+lab+T('intelligence')+2*Number(homeArtifact)+Number(adaptation==='science');
  const [af,ai,ar]=c.androids,robots=af+ai+ar;
  const unify=bug?(advanced?100:50):0,democracy=human?(advanced?75:50):0;
  // Androids use the environment and improvements without the custom organic bonuses.
  const botFarm=t?land+soil:farm-Number(bug),botOre=t?w.ore+factory:ore-Number(bug);
  const foodBonus=unify+(g.foodPct||0),ppBonus=unify+(g.ppPct||0),
    rpBonus=democracy+(g.rpPct||0)+(w.special==='Artifacts'&&!homeArtifact||w.special==='Nacre'?100:0);
  const residents=mixed?residentEffects14(s,c,w,{p,farm,ore,science,land,soil,factory,lab,homeArtifact,morale,gravity,foodBonus,ppBonus,rpBonus}):null;
  // Blockade cuts the output of citizens, leaving fixed farms, industry and labs intact.
  const harvest=residents?.food??boost(f*farm,foodBonus),workers=residents?.raw??boost(i*ore,ppBonus);
  const farmLoss=blockaded?Math.ceil(harvest/2):0,blockadeLoss=blockaded?Math.ceil(workers/2):0;
  let food=Math.max(0,harvest-farmLoss+seedbank+2*B('farm')+4*B('subfarm')+(g.food||0)+native.food+af*(botFarm+3));
  const raw=workers-blockadeLoss,autoPP=B('robotic')*({1:5,2:8,3:10,5:15,8:20}[w.ore]||10);
  const fixed=Number(!!(s.horizon18&&T('symbiosis')))*Math.min(3,robots)+5*B('factory')+10*B('mine')+15*B('foundry')+(p+robots)*B('recycler')+(g.pp||0)+autoPP+Math.round(ai*(botOre+3)*(100+morale)/100);
  const allowance=({Tiny:2,Small:4,Medium:6,Large:8,Huge:10}[w.size]||6)*(1+T('nano'));
  const polluting=residents?Math.max(0,raw-Math.round(residents.immune/(blockaded?2:1))):raw;
  const loss=(!mixed&&(t?t.tolerant:s.race==='Virell'))||B('waste')?0:Math.ceil(Math.max(0,(polluting+autoPP)/((1+B('processor'))*(1+3*B('renewer')))-allowance)/2);
  const mech=residents?.mech??((t?t.cybernetic:s.race==='Orris')?Math.ceil(p/2):0),demand=native.need+(residents?.demand??(ecLithovore(s)?0:mech||p));
  const available=Math.max(0,raw+fixed-loss-robots-mech);
  const replicated=B('replicator')?Math.min(Math.max(0,demand-food),Math.floor(available/2)):0;
  food+=replicated;
  const disruption=outage15(s,w.id)?Math.ceil((available-2*replicated)/2):0;
  const netIndustry=available-2*replicated-disruption,taxed=Math.floor(netIndustry*s.tax/100),pp=netIndustry-taxed;
  const scientists=residents?.science??boost(r*science,rpBonus);
  const rp=Math.max(0,(feudal?Math.floor(scientists/2):scientists)+5*B('lab')+10*B('university')+30*B('autolab')+15*B('cybernet')+(g.rp||0)+ar*(6+lab)+3*commons);
  const upkeepBase=c.built.reduce((n,k)=>n+PROJECTS[k].upkeep,0)+(c.id===0?3:0);
  const upkeep=Math.round(upkeepBase*ecMaintenance(w));
  // Apply each economic bonus once. Trade Goods, deposits and food sales are separate accounts.
  const goods=c.queue[0]==='goods'?Math.floor(pp*(ecTrader13(s) ? .75 : .5)):0,deposit=w.special==='Gold'?5:w.special==='Gems'?10:0;
  const bc=(residents?.bc??(p*(t?Math.max(0,1+t.money):s.race==='Marnic'?2:1)))+Math.floor(p*democracy/100)+Math.round(p*morale/100)+Math.floor(p*B('port')/2)+p*B('exchange')+Math.floor(p*T('currency')/2)+Math.round(p*(g.bcPct||0)/100)+goods+deposit-upkeep;
  const natural=Math.floor(Math.sqrt(Math.max(0,2000*p*(max-p)/max)));
  const housingPct=c.queue[0]==='housing'?Math.floor(40*pp/p):0;
  const medicine=T('antidote')?50:T('microbiotics')?25:0;
  const rate=Math.floor(natural*((residents?.growth??(t?100+t.growth:s.race==='Orvete'?200:s.race==='Virell'?50:100))+housingPct+medicine+50*Number(adaptation==='growth')+(g.growthPct||0))/100)+100*B('clone');
  return {id:c.id,p,max,disruption,native,blockaded,farmLoss,blockadeLoss,diversityPenalty,residents,farm,ore,science,gravity,morale,g,food,need:demand,net:food-demand,imports:0,exports:0,raw,fixed,loss,mech,taxed,pp,rp,goods,bc,upkeepBase,upkeep,natural,housing:Math.floor(natural*housingPct/100),rate,robots,replicated};
}
function economy(s){
  const rows={},routes=[],atSea=s.transfers.length*5;let free=s.freight-atSea;
  let pop=1000*s.transfers.length,need=0,totalFood=0,pp=0,rp=0,short=0,income=0,upkeep=0,growth=0;
  for(const c of s.colonies)rows[c.id]=ecLocal(s,c);
  const sources=Object.values(rows).filter(y=>!y.blockaded&&y.net>0);
  const first=s.colonies.find(c=>c.foodFirst21)?.id;
  const recipients=Object.values(rows).filter(y=>!y.blockaded&&y.net<0);
  if(first!==undefined)recipients.sort((a,b)=>Number(b.id===first)-Number(a.id===first)||a.id-b.id);
  for(const d of recipients){
    const ds=s.worlds[d.id].sys;
    if(!free)break;
    sources.sort((a,b)=>dist(s,ds,s.worlds[a.id].sys)-dist(s,ds,s.worlds[b.id].sys)||a.id-b.id);
    for(const src of sources){
      if(!free||d.imports>=-d.net)break;
      const qty=Math.min(free,src.net-src.exports,-d.net-d.imports);
      if(qty>0){free-=qty;src.exports+=qty;d.imports+=qty;routes.push({from:src.id,to:d.id,qty})}
    }
  }
  for(const c of s.colonies){
    const y=rows[c.id];y.short=Math.max(0,-y.net-y.imports);
    const cap=(ecReservedRoom(s,c)-ecDue(s,c))*1000;
    y.growth=Math.max(1000-c.pop,Math.min(cap-c.pop,y.rate-50*y.short));
    pop+=c.pop;need+=y.need;totalFood+=y.food;short+=y.short;pp+=y.pp;rp+=y.rp;income+=y.bc;upkeep+=y.upkeep;growth+=y.growth;
  }
  const commandFee=typeof fleetCommand==='function'?(fleetCommand(s)?.fee||0):0;
  const foreign=foreignBonus(s),food=totalFood-need,freight=s.freight-free-atSea,sales=Math.floor(Math.max(0,food+short)/(ecTrader13(s)?1:2));
  const freightFee=(freight+atSea)/2,labRP=typeof dockScience==='function'?dockScience(s):0;
  const taxPP=Object.values(rows).reduce((sum,y)=>sum+y.taxed,0),taxBC=Math.floor(taxPP/2);
  polApplyTribute15(s,foreign,income+foreign.bc+sales-commandFee+taxBC-freightFee);
  return {income:income+foreign.bc+sales-commandFee+taxBC-freightFee,freightFee,labRP,taxPP,taxBC,food,short,free,rp:Math.max(0,rp+foreign.rp+labRP),pp,pop,rows,routes,atSea,need,totalFood,freight,upkeep,foreign,sales,commandFee,growth};
}
// Plan whole-million profession changes once. Migrants arrive only after this turn's construction.
function ecTurnForecast(s){
  const b=economy(s),changes={};
  for(const c of s.colonies){
    const y=b.rows[c.id],delta=Math.floor((c.pop+y.growth)/1000)-y.p;if(!delta)continue;
    const jobs=c.jobs.slice(),role=growthJob14(s,c,b,delta);
    if(delta>0)jobs[role]+=delta;
    else{let cut=-delta;for(const i of [2,1,0]){const n=Math.min(cut,jobs[i]);jobs[i]-=n;cut-=n}}
    changes[c.id]={jobs,delta,role,people:c.residents14?.length?changedCensus14(s,c,jobs):{}};
  }
  if(!Object.keys(changes).length)return b;
  const colonies=s.colonies.map(c=>changes[c.id]?{...c,pop:c.pop+b.rows[c.id].growth,jobs:changes[c.id].jobs,...changes[c.id].people}:c);
  const forecast=economy({...s,colonies});
  for(const c of s.colonies)forecast.rows[c.id].growth=b.rows[c.id].growth;
  forecast.changes=changes;forecast.growth=b.growth;forecast.pop=b.pop;
  return forecast;
}
function ecKnown13(s,k){
  if(k==='capital16')return !!s.realm16;
  if(k==='transport')return !!s.realm16&&s.tech.includes('transport')&&canTravel13(s)&&s.tech.includes('fuel');
  if(k==='planet'&&!s.horizon18)return false;
  if(k==='portal'&&s.cycle15&&!s.cycle15.antarans)return false;
  if(typeof k!=='string'||!Object.hasOwn(PROJECTS,k))return false;
  const has=t=>s.tech.includes(t);
  if(k==='goods'||k==='housing'||k==='spy')return true;
  if(k==='base')return has('engineering');
  if(k==='freight')return has('fission');
  if(k==='scout')return canTravel13(s)&&has('fuel');
  if(k==='ship'||k==='outpost')return has(k==='ship'?'colony':'outpost')&&canTravel13(s)&&has('fuel');
  return has(k);
}
function ecPossible(s,c,k){
  if(!c||!Object.hasOwn(PROJECTS,k)||c.built.includes(k))return false;
  const w=s.worlds[c.id];
  if(k==='transport'&&!c.built.includes('marine'))return false;
  if(k==='capital16')return !!s.realm16&&s.realm16.capital===null;
  if(isDock26(k))return dockPossible(s,c,k);
  if(!ecKnown13(s,k))return false;
  if(k==='planet')return codexCanBuild18(s,c);
  if(k==='base')return s.stars[w.sys].worlds.some(i=>s.worlds[i].owner===null);
  if((k==='soil'||k==='weather'||k==='androidF')&&!ecArable(s,w))return false;
  if((k==='holo'||k==='pleasure')&&baseGov13(s)==='Unification')return false;
  for(const family of ecUpgrades)if(family.includes(k)&&family.slice(family.indexOf(k)).some(u=>c.built.includes(u)))return false;
  if(k==='radiation'&&w.climate!=='Radiated')return false;
  if(k==='terraform'&&!ecClimate[w.climate])return false;
  if(k==='gaia'&&w.climate!=='Terran')return false;
  if(k==='gravity'&&!(s.chart12?w.gravity!==s.worlds[0].gravity:ecGravity13(s,w)))return false;
  if(ecBots.includes(k)&&!ecBotSpace(s,c))return false;
  return true;
}
function ecBotSpace(s,c){return Math.max(0,ecBotRoom(s,c)-ecBotCount(c)-ecDue(s,c)-Math.ceil(c.pop/1000))}
function ecRepeatable(k){return k==='transport'||ecVessels.includes(k)||k==='freight'||k==='terraform'||k==='spy'||ecBots.includes(k)}
function ecQueueValid(s,c,q,saving=false){
  if(!Array.isArray(q)||!q.length||q.length>7||c.dockJob?.ship&&!q.includes('dock'))return false;
  if(ecUpgrades.some(family=>q.filter(k=>family.includes(k)).length>1))return false;
  return q.every((k,i)=>typeof k==='string'&&Object.hasOwn(PROJECTS,k)&&
    (saving&&k==='base'?s.tech.includes('engineering'):ecPossible(s,c,k))&&
    (PROJECTS[k].cost||i===q.length-1)&&(ecRepeatable(k)||q.indexOf(k)===i));
}
function setQueue(s,wid,q){return ecInstallQueue26(s,colonyAt(s,wid),q)}
function ecInstallQueue26(s,c,q){
  if(s.over||s.battle||!c||!ecQueueValid(s,c,q)||(c.paid&&q[0]!==c.queue[0]))return false;
  const old=c.queue;
  if(old[0]!==q[0]||q.length>1)c.repeat=false;
  c.queue=q.slice();
  if(old.some(isDock26))dockQueueChanged(s,c,old);
  governorManual16(s,c,q);return true;
}
// A build plan contains portable project keys only. The shipyard retains its own
// design, crew, paid status and progress. Plans never refer to the source world.
const EC_PLAN_LIMIT=8,EC_NAME_LIMIT=28;
function ecName13(name){
  return typeof name==='string'&&name.trim()===name&&name.length>0&&name.length<=EC_NAME_LIMIT&&!/[<>\u0000-\u001f\u007f-\u009f]/.test(name);
}
function ecPlanShape13(s,q){
  if(!Array.isArray(q)||!q.length||q.length>7||ecUpgrades.some(f=>q.filter(k=>f.includes(k)).length>1))return false;
  for(let i=0;i<q.length;i++){
    const k=q[i];
    if(!Object.hasOwn(q,i)||isDock26(k)||!ecKnown13(s,k)||(!PROJECTS[k].cost&&i!==q.length-1)||
      (!ecRepeatable(k)&&q.indexOf(k)!==i)||(['holo','pleasure'].includes(k)&&baseGov13(s)==='Unification'))return false;
  }
  return true;
}
function ecPlansValid13(s,plans){
  if(!Array.isArray(plans)||plans.length>EC_PLAN_LIMIT)return false;
  const names=new Set();
  for(const plan of plans){
    if(!plan||Object.getPrototypeOf(plan)!==Object.prototype||Object.keys(plan).length!==2||
      !Object.hasOwn(plan,'name')||!Object.hasOwn(plan,'queue')||!ecName13(plan.name)||
      names.has(plan.name.toLowerCase())||!ecPlanShape13(s,plan.queue))return false;
    names.add(plan.name.toLowerCase());
  }
  return true;
}
function ecSavePlan(s,wid,name){
  const c=colonyAt(s,wid);
  if(s.over||s.battle||!c||typeof name!=='string'||!ecQueueValid(s,c,c.queue,true))return false;
  const plans=[...(s.buildPlans||[]),{name:name.trim(),queue:c.queue.filter(k=>!isDock26(k))}];
  if(!ecPlansValid13(s,plans))return false;
  s.buildPlans=plans;return true;
}
function ecDeletePlan(s,slot){
  if(s.over||s.battle||!Number.isInteger(slot)||!s.buildPlans?.[slot])return false;
  s.buildPlans.splice(slot,1);return true;
}
function ecPlanReason13(s,c,k,q,requested){
  if(c.repeat)return 'Repeat is on';
  if(c.built.includes(k))return 'Already built';
  if(q.filter(v=>v===k).length>=requested)return 'Already queued';
  const family=ecUpgrades.find(f=>f.includes(k));
  if(family?.some(v=>q.includes(v)))return 'Another upgrade is queued';
  if(family?.slice(family.indexOf(k)).some(v=>c.built.includes(v)))return 'Better facility installed';
  if(!ecPossible(s,c,k)){
    if(k==='base')return 'No vacant orbit';
    if(['soil','weather','androidF'].includes(k))return 'No arable land';
    if(k==='gravity')return 'Gravity is suitable';
    if(k==='gaia')return 'Needs a Terran world';
    if(k==='radiation')return 'Needs a Radiated world';
    if(k==='terraform')return 'Climate cannot advance';
    if(ecBots.includes(k))return 'No room for an android';
    return 'Unavailable on this world';
  }
  if(ecBots.includes(k)&&q.filter(v=>ecBots.includes(v)).length>=ecBotSpace(s,c))return 'No spare android berth';
  if(k==='terraform'){
    let climate=s.worlds[c.id].climate;
    for(const v of q)if(v===k)climate=ecClimate[climate]?.[0];
    if(!ecClimate[climate])return 'Last climate step queued';
  }
  if(k==='base'){
    const z=s.stars[s.worlds[c.id].sys],vacant=z.worlds.filter(i=>s.worlds[i].owner===null).length;
    const others=s.colonies.filter(d=>d.id!==c.id&&s.worlds[d.id].sys===z.id)
      .reduce((n,d)=>n+d.queue.filter(v=>v===k).length,0);
    const pending=s.ships.filter(f=>f.type==='base'&&f.sys===z.id).length;
    if(q.filter(v=>v===k).length+others+pending>=vacant)return 'All vacant orbits covered';
  }
  if(!PROJECTS[k].cost&&q.length>1&&!PROJECTS[q.at(-1)].cost)return 'Ongoing order already set';
  if(q.length>=7)return 'All seven slots filled';
  return '';
}
function ecPlanPreview(s,wid,queue){
  const c=colonyAt(s,wid),out={queue:c?c.queue.slice():[],added:[],skipped:[]};
  if(!c||s.over||s.battle||!ecPlanShape13(s,queue))return out;
  const requested=new Map();
  for(const key of queue){
    const n=(requested.get(key)||0)+1;requested.set(key,n);
    const q=out.queue.slice();
    // A plan's fallback alone should not disrupt an idle colony that already
    // has every requested improvement. A direct Housing or Goods order can.
    const onlyFallback=!PROJECTS[key].cost&&queue.length>1&&!out.added.length&&!PROJECTS[c.queue[0]].cost;
    const reason=onlyFallback?'No new construction here':ecPlanReason13(s,c,key,q,n);
    if(reason){out.skipped.push({key,reason});continue}
    // Replace a sole ongoing assignment. Keep an explicitly queued fallback last.
    if(q.length===1&&!PROJECTS[q[0]].cost)q.pop();
    const beforeTail=q.length&&!PROJECTS[q.at(-1)].cost;
    q.splice(q.length-Number(!!beforeTail),0,key);
    if(!ecQueueValid(s,c,q)||(c.paid&&q[0]!==c.queue[0])){
      out.skipped.push({key,reason:'Existing orders take priority'});continue;
    }
    out.queue=q;out.added.push(key);
  }
  return out;
}
// Reserve vacant orbits in the same order the player sees in the ledger.
// A virtual queue lets the preview and later submission agree across yards.
function ecBatchPreview13(s,targets,queue){
  const view=queue.includes('base')?{...s,colonies:s.colonies.map(c=>({...c}))}:s;
  const plans=new Map();
  for(const c of targets){
    const p=ecPlanPreview(view,c.id,queue);
    plans.set(c.id,p);
    if(view!==s)colonyAt(view,c.id).queue=p.queue;
  }
  return plans;
}
function ecApplyPlan(s,wid,queue){
  const preview=ecPlanPreview(s,wid,queue);
  return !!preview.added.length&&setQueue(s,wid,preview.queue);
}
function moveJob(s,wid,from,to,race=null,pending=false){
  const c=colonyAt(s,wid);
  if(s.over||s.battle||!c||![0,1,2].includes(from)||![0,1,2].includes(to)||from===to||!c.jobs[from]||(!to&&!ecArable(s,s.worlds[wid])))return false;
  if(!assignResident14(s,c,from,to,race,pending))return false;
  c.jobs[from]--;c.jobs[to]++;return true;
}
function ecPrice(c,s){
  const cost=ecCost(s,c),p=c.pp;
  return Math.round(2*Math.max(0,cost-p)+3*Math.max(0,cost/2-p)+5*Math.max(0,cost/10-p));
}
function rush(s,wid){
  const c=colonyAt(s,wid);
  if(s.over||s.battle||!c||c.paid||!ecPossible(s,c,c.queue[0]))return false;
  const cost=ecPrice(c,s);
  if(!cost||s.bc-(s.budget20?.arrears||0)<cost)return false;
  s.bc-=cost;c.paid=true;c.pp=ecCost(s,c);
  return true;
}
function ecTransitTime(s,a,b){
  const x=s.worlds[a].sys,y=s.worlds[b].sys;
  if(x===y)return 0;
  if(s.stars[x].worm===y||s.tech.includes('stargate'))return 1;
  return Math.max(1,Math.ceil(dist(s,x,y)/(fleetSpeed(s)+(s.tech.includes('gate')?3:0))));
}
function ecTransferError(s,a,b,job){
  const c=colonyAt(s,a),d=colonyAt(s,b);
  if(!c||!d||a===b||![0,1,2].includes(job))return 'Select a different colony.';
  if(ecBlocked14(s,s.worlds[a].sys)||ecBlocked14(s,s.worlds[b].sys))return 'Blockade prevents transfers.';
  if(!c.jobs[job])return 'That occupation is empty.';
  if(c.pop<2000)return 'Keep one million residents at home.';
  if(d.pop+1000*(ecDue(s,d)+1)>1000*ecReservedRoom(s,d))return 'No room for another million.';
  if(s.worlds[a].sys===s.worlds[b].sys)return '';
  const n=economy(s).free;
  if(n<5)return 'Need '+(5-n)+' more free freighter'+(n===4?'':'s')+'.';
  return '';
}
function transfer(s,a,b,job,race=null,pending=false){
  if(s.over||s.battle||s.council?.pending||ecTransferError(s,a,b,job))return false;
  const c=colonyAt(s,a),v=groupFor14(s,c,job,race,pending);if(!v)return false;
  adjustGroup14(c,v.race,v.pending,job,-1);
  c.pop-=1000;c.jobs[job]--;
  const left=ecTransitTime(s,a,b);
  if(!left){
    const d=colonyAt(s,b);d.pop+=1000;d.jobs[1]++;adjustGroup14(d,v.race,v.pending,1,1);
    logEvent(s,'Arrivals at '+s.worlds[b].name,'One million residents moved from '+s.worlds[a].name+' and joined local industry. No freighters were used.',s.worlds[b].sys,'transfer');return true;
  }
  s.transfers.push({from:a,to:b,job,left,total:left,...(v.race==='me'?{}:{race:v.race,pending:v.pending})});
  logEvent(s,'Colonists in transit','One million people left '+s.worlds[a].name+' for '+s.worlds[b].name+'. Five freighters will return in '+left+' turn'+(left===1?'':'s')+'.',s.worlds[b].sys,'transfer');
  return true;
}
// Permanent projects and supporting facilities cannot be removed under existing contracts.
function ecSale(s,wid,key){
  const c=colonyAt(s,wid);
  if(s.over||!c||!c.built.includes(key)||!Object.hasOwn(PROJECTS,key)||c.soldTurn===s.turn||['soil','portal','gaia',...ecShields].includes(key))return 0;
  if(key==='marine'&&c.queue.includes('transport'))return 0;
  if(ecBases.includes(key)&&(c.queue.some(k=>dockJob26(c,k)?.design.hull>=2)||c.queue.some(k=>ecBases.includes(k))))return 0;
  if(key==='biosphere'&&c.pop+1000*ecDue(s,c)>1000*(ecReservedRoom(s,c)-2))return 0;
  return Math.floor(ecFacilityCost22(s,key)/2);
}
function ecSell(s,wid,key){
  const credits=ecSale(s,wid,key);
  if(!credits)return false;
  const c=colonyAt(s,wid);c.built.splice(c.built.indexOf(key),1);s.bc+=credits;c.soldTurn=s.turn;
  logEvent(s,s.worlds[wid].name+' · Salvage',PROJECTS[key].name+' sold for '+credits+' BC.',s.worlds[wid].sys,'news');return true;
}
function reduceFleetCosts20(s,unpaid){
  const candidates=s.ships.filter(ship=>ship.design).map(ship=>{
    const hasOfficer=s.officers.some(officer=>officer.ship===ship.id&&officer.arrival<=s.turn);
    return {ship,protectedHull:Number(!!ship.prize17||hasOfficer||s.relic18?.avenger?.id===ship.id)};
  }).sort((a,b)=>a.protectedHull-b.protectedHull||dockRating(a.ship)-dockRating(b.ship)||b.ship.id-a.ship.id);
  const removed=[];
  const transports=s.realm16?.boats.slice().sort((a,b)=>a.units-b.units||b.id-a.id)||[];
  const support=s.ships.filter(ship=>!ship.design&&ship.type!=='base').slice().reverse();
  const startingFee=fleetCommand(s).fee;
  const targetFee=Math.max(0,startingFee-unpaid);
  // Disband the cheapest ordinary combat hulls first. Troop transports and
  // civilian ships are liable for command fees as well.
  for(const ship of candidates.map(entry=>entry.ship).concat(transports,support)){
    if(fleetCommand(s).fee<=targetFee)break;
    if(s.realm16?.boats.includes(ship)){
      s.realm16.boats.splice(s.realm16.boats.indexOf(ship),1);
      removed.push('Transport '+ship.id);
    }else{
      s.ships.splice(s.ships.indexOf(ship),1);
      polReleaseOfficer(s,ship.id);
      removed.push(ship.name);
    }
  }
  return {count:removed.length,examples:removed.slice(0,4),saving:Math.max(0,startingFee-fleetCommand(s).fee)};
}
function settleArrears20(s,b,deficit){
  const ledger=s.budget20;
  const arrears=Math.max(0,-s.bc);
  const wasUnpaid=ledger.unpaidCommandTurns;
  s.bc=Math.max(0,s.bc);
  ledger.arrears=arrears;
  ledger.unpaidCommandTurns=arrears>0&&b.commandFee>0?Math.min(3,wasUnpaid+1):0;
  if(!arrears||!deficit)return;
  if(ledger.unpaidCommandTurns===1){
    logEvent(s,'Command payments overdue',arrears+' BC in arrears. Fleet decommissioning begins after two more consecutive unpaid turns with excess command fees. Review the treasury and fleet.',null,'news');
  }else if(ledger.unpaidCommandTurns===3){
    const retired=reduceFleetCosts20(s,arrears);
    if(retired.count){
      logEvent(s,'Fleet decommissioned',retired.count+' vessels removed from service, including '+retired.examples.join(', ')+'. Next turn’s command fees fall by '+retired.saving+' BC. '+arrears+' BC is still payable.',null,'news');
    }
  }else if(!wasUnpaid&&ledger.unpaidCommandTurns===0){
    logEvent(s,'Payments carried forward',arrears+' BC in arrears will be collected from future revenue.',null,'news');
  }
}
function ecEndTurnBalance(s,b){
  polSettleTribute15(s,b.foreign);
  s.bc+=b.income-(s.budget20?.arrears||0);
  if(s.bc>=0){
    if(s.budget20)settleArrears20(s,b,0);
    return;
  }
  // Prefer an idle facility to loss of a ship, a colony, a life-support dependency or a refit.
  const options=[];
  for(const c of s.colonies)for(const k of c.built){
    const credits=ecSale(s,c.id,k);
    if(credits&&PROJECTS[k].upkeep>0&&!['farm','subfarm','replicator','weather'].includes(k)&&!ecBases.includes(k))
      options.push([c.id,k,credits]);
  }
  options.sort((a,b)=>b[2]-a[2]||a[0]-b[0]);
  const deficit=-s.bc;
  let sold=0;
  for(const [id,k] of options){if(s.bc>=0)break;if(ecSell(s,id,k))sold++}
  if(s.budget20){
    settleArrears20(s,b,deficit);
    return;
  }
  const residual=Math.max(0,-s.bc);s.bc=Math.max(0,s.bc);
  logEvent(s,'Treasury shortfall','The budget ran short by '+deficit+' BC. '+(sold?sold+' facilities sold to recover cash. ':'No eligible facilities remained. ')+(residual?'Uncovered shortfall of '+residual+' BC written off. ':'')+'Review command capacity, active freight and industrial taxes.',0,'news');
}
function advanceEconomy(s,b){
  for(const c of s.colonies){
    const y=b.rows[c.id],w=s.worlds[c.id],k=c.queue[0],p=ecProject(s,c,k);
    const change=b.changes?.[c.id],oldPop=c.pop;c.pop+=y.growth;
    let delta=Math.floor(c.pop/1000)-Math.floor(oldPop/1000);
    const previous=delta&&!change&&c.residents14?.length?{...c,jobs:c.jobs.slice()}:null;
    if(change){c.jobs=change.jobs.slice();Object.assign(c,change.people)}
    if(delta>0){
      const role=change?.role??growthJob14(s,c,b,delta);
      if(!change)c.jobs[role]+=delta;
      logEvent(s,w.name+' grows',delta+' million new '+ecJob[role].toLowerCase()+' have joined the colony.',w.sys,'growth');
    }
    if(delta<0){
      if(!change)for(const j of [2,1,0]){const n=Math.min(c.jobs[j],-delta);c.jobs[j]-=n;delta+=n}
      logEvent(s,'Hunger on '+w.name,'Population is falling. Assign farmers or free more freighters.',w.sys,'food');
    }
    if(previous)Object.assign(c,changedCensus14(s,previous,c.jobs));
    if(c.residents14?.length)integrationTick14(s,c);
    if(!p.cost)continue;
    if(!ecPossible(s,c,k)){
      if(c.paid){s.bc+=Math.floor(p.cost/2);c.pp=0}
      c.queue.shift();if(!c.queue.length)c.queue=['goods'];c.paid=false;c.repeat=false;
      c.pp=Math.min(c.pp,p.cost-1);logEvent(s,w.name+' halts construction',p.name+' has no available site. Review the queue.',w.sys,'build');continue;
    }
    c.pp+=y.pp;if(c.pp<p.cost)continue;
    c.pp-=p.cost;c.paid=false;let detail=p.name+' completed.';
    if(ecVessels.includes(k)){
      const f=addShip(s,k,w.sys);
      if(k==='scout'&&typeof dockCommission==='function')dockCommission(s,f,c);
      detail=p.name+(k==='base'?' ready. Choose a vacant orbit in this system.':' ready for orders at '+s.stars[w.sys].name+'.');
    }else if(k==='transport'){raiseTransport16(s,c.id);detail='A transport is ready for orders at '+w.name+'. Open Campaigns to send it.'}
    else if(k==='planet'){detail=codexBuild18(s,c)}
    else if(k==='capital16'){restoreCapital16(s,c);detail='The government has moved to '+w.name+'.'}
    else if(k==='freight'){s.freight+=5;detail='Five freighters joined the transport pool.'}
    else if(isDock26(k)){detail=dockComplete(s,c,k)||detail}
    else if(k==='spy'){recruitSpy(s);detail='An agent joined home security. Review assignments in Races.'}
    else if(ecBots.includes(k)){
      c.androids[ecBots.indexOf(k)]++;detail='Automated labour installed. Each android consumes one production point per turn.';
    }else if(k==='terraform'||k==='gaia'){
      const [climate,farm,fraction]=k==='gaia'?['Gaia',3,1.25]:ecClimate[w.climate];
      if(k==='terraform')c.terra=Math.min(3,c.terra+1);
      w.climate=climate;w.farm=Math.max(w.farm,farm);
      w.max=Math.max(w.max,Math.round(ecCapacity(w)*fraction));
      detail='The new climate is '+climate+'. Base capacity is now '+w.max+' million.';
    }else{
      const family=ecUpgrades.find(a=>a.includes(k));
      if(family)c.built=c.built.filter(u=>!family.includes(u));
      c.built.push(k);
      if(ecShields.includes(k)&&w.climate==='Radiated'){w.climate='Barren';detail='The surface is now Barren and suitable for terraforming.'}
    }
    if(!c.repeat||!ecPossible(s,c,k)){c.queue.shift();c.repeat=false}
    c.queue=c.queue.filter(q=>ecPossible(s,c,q));if(!c.queue.length)c.queue=['goods'];
    logEvent(s,w.name+' · '+p.name,detail+' Now producing '+ecProject(s,c).name+'.',w.sys,'build');
  }
  s.transfers=s.transfers.filter(t=>{
    if(ecBlocked14(s,s.worlds[t.to].sys)||--t.left>0)return true;
    const c=colonyAt(s,t.to),w=s.worlds[t.to];
    if(c){c.pop+=1000;c.jobs[1]++;adjustGroup14(c,t.race,t.pending,1,1);logEvent(s,'Arrivals at '+w.name,'One million colonists from '+s.worlds[t.from].name+' joined industry. Five freighters are available again.',w.sys,'transfer')}
    return false;
  });
}
function validEconomy(s){
  try{
    const num=(v,min=0,max=1e9)=>Number.isSafeInteger(v)&&v>=min&&v<=max;
    if(s.generation20){
      const ledger=s.budget20;
      if(!ledger||Object.keys(ledger).length!==2||
         !num(2*ledger.arrears,0,Number.MAX_SAFE_INTEGER)||
         !num(ledger.unpaidCommandTurns,0,Math.min(3,s.turn-1))||
         !ledger.arrears&&ledger.unpaidCommandTurns)return false;
    }else if(s.budget20!==undefined)return false;
    const triple=a=>Array.isArray(a)&&a.length===3&&a.every(v=>num(v,0,100));
    if(!num(s.tax,0,50)||s.tax%10!==0||typeof s.bc!=='number'||!num(s.bc*2,0,Number.MAX_SAFE_INTEGER)||!num(s.freight)||s.freight%5!==0||
       !Array.isArray(s.transfers)||s.transfers.length>10000||5*s.transfers.length>s.freight||
       !Array.isArray(s.colonies)||!s.colonies.length&&s.over?.title!=='The last colony'||s.colonies.length>s.worlds.length)return false;
    if(s.buildPlans!==undefined&&!ecPlansValid13(s,s.buildPlans))return false;
    const ids=new Set();
    if(s.colonies.filter(c=>c?.foodFirst21!==undefined).length>1)return false;
    for(const c of s.colonies){
      if(!c||!num(c.id,0,s.worlds.length-1)||ids.has(c.id)||c.foodFirst21!==undefined&&c.foodFirst21!==true)return false;
      const w=s.worlds[c.id];
      if(w.owner!=='me'||!s.stars[w.sys].known||!num(c.pop,1000,100000)||!triple(c.jobs)||!validPopulation14(s,c)||
        c.jobs.reduce((a,b)=>a+b,0)!==Math.floor(c.pop/1000)||c.jobs[0]&&!ecArable(s,w)||
        !triple(c.androids)||!num(c.terra,0,3)||c.androids.some((n,j)=>n&&!s.tech.includes(ecBots[j]))||
        !Array.isArray(c.built)||c.built.length>128||new Set(c.built).size!==c.built.length||
        c.built.some(k=>typeof k!=='string'||!Object.hasOwn(PROJECTS,k)||!s.tech.includes(k)||!PROJECTS[k].cost||ecRepeatable(k)||k==='gaia'||k==='planet'||isDock26(k))||
        ecUpgrades.some(f=>c.built.filter(k=>f.includes(k)).length>1)||
        !ecQueueValid(s,c,c.queue,true)||c.queue.includes('dock')!==!!c.dockJob||
        !num(c.pp)||typeof c.paid!=='boolean'||typeof c.repeat!=='boolean'||
        c.paid&&(!ecCost(s,c)||c.pp!==ecCost(s,c))||c.repeat&&(c.queue.length!==1||!ecRepeatable(c.queue[0]))||
        c.soldTurn!==undefined&&!num(c.soldTurn,1,s.turn))return false;
      ids.add(c.id);
    }
    if(!s.realm16&&!ids.has(0)||s.worlds.some(w=>(w.owner==='me')!==ids.has(w.id)))return false;
    for(const t of s.transfers){
      if(!t||!validPassengers14(s,t)||!ids.has(t.to)||!num(t.job,0,2)||!num(t.total,1,64)||!num(t.left,1,t.total))return false;
      const departed=t.from;
      const capturedOrigin=s.frontier24&&num(departed,0,s.worlds.length-1)&&s.realm16?.lost.includes(departed)&&s.stars[s.worlds[departed].sys].known;
      if(!ids.has(departed)&&!capturedOrigin||s.worlds[departed].sys===s.worlds[t.to].sys)return false;
    }
    return s.colonies.every(c=>c.pop+ecDue(s,c)*1000<=ecReservedRoom(s,c)*1000);
  }catch{return false}
}

// Food orders share the existing logistics and production model. Route previews
// use copies of colony staffing so reading the screen never changes the empire.
function foodPriority21(s,id){
  if(!squadFree15(s)||(id!==null&&(!Number.isSafeInteger(id)||!colonyAt(s,id))))return false;
  for(const colony of s.colonies){
    if(colony.id===id)colony.foodFirst21=true;
    else delete colony.foodFirst21;
  }
  return true;
}
function copyFoodColony21(c){
  return {...c,jobs:c.jobs.slice(),...(c.residents14?{residents14:c.residents14.map(g=>({...g,jobs:g.jobs.slice()}))}:{})};
}
function foodStaffPlan21(s,before=economy(s),focus=null){
  const out={orders:[],before,after:before};
  if(!before.short||!squadFree15(s))return out;
  const sample={...s,colonies:s.colonies.map(copyFoodColony21)};
  // Evaluate one extra farmer at a time. Some immigrants and planets grow less
  // food than the headline rate, and a surplus may lack a free route.
  for(let step=0;step<8&&out.after.short;step++){
    let best=null;
    for(let i=0;i<sample.colonies.length;i++){
      const world=sample.colonies[i],id=world.id;
      if(!ecArable(sample,s.worlds[id])||!world.jobs[1]&&!world.jobs[2])continue;
      for(const from of [2,1]){
        if(!world.jobs[from])continue;
        sample.colonies[i]=copyFoodColony21(world);
        const accepted=moveJob(sample,id,from,0);
        const colony=sample.colonies[i];
        const after=accepted?economy(sample):null;
        sample.colonies[i]=world;
        if(!after||after.short>=out.after.short||sample.colonies.some(c=>after.rows[c.id].short>out.after.rows[c.id].short))continue;
        const gain=out.after.short-after.short;
        const need=focus===null?0:(out.after.rows[focus]?.short||0)-(after.rows[focus]?.short||0);
        const cost=out.after.pp+out.after.rp-after.pp-after.rp;
        if(!best||need>best.need||need===best.need&&(gain>best.gain||gain===best.gain&&cost<best.cost))
          best={i,id,from,colony,after,gain,need,cost};
      }
    }
    if(!best)break;
    sample.colonies[best.i]=best.colony;
    out.after=best.after;
    out.orders.push({id:best.id,from:best.from});
  }
  return out;
}
function applyFoodStaff21(s,focus=null){
  const plan=foodStaffPlan21(s,economy(s),focus);
  for(const {id,from} of plan.orders)if(!moveJob(s,id,from,0))throw new Error('Food plan no longer matches its staffing preview');
  return plan.orders.length;
}
function supplyOrder21(s,c,key,b=economy(s)){
  const preview=ecPlanPreview(s,c.id,[key]);
  if(!preview.added.includes(key)||!b.rows[c.id].pp)return null;
  // Preserve an idle colony's existing fallback. A governor always resumes
  // after a manual finite order, so it keeps its own policy.
  let queue=preview.queue;
  if(c.queue.length===1&&c.queue[0]==='housing'&&!c.governor16)queue=[...queue,'housing'];
  const work=queue.slice(0,queue.indexOf(key)+1).reduce((total,k)=>total+ecCost(s,c,k),0);
  const rate=b.rows[c.id].pp;
  const estimate=Math.max(1,Math.ceil(Math.max(0,work-c.pp)/rate));
  return {yard:c.id,key,queue,estimate,cost:ecCost(s,c,key),rate};
}
function freightAdvice21(s,before=economy(s)){
  const after=economy({...s,freight:s.freight+5});
  const gain=before.short-after.short;
  const queued=s.colonies.filter(c=>c.queue.includes('freight')).map(c=>c.id);
  const options=gain&&!queued.length?s.colonies.filter(c=>!before.rows[c.id].blockaded)
    .map(c=>supplyOrder21(s,c,'freight',before)).filter(Boolean):[];
  options.sort((a,b)=>a.estimate-b.estimate||b.rate-a.rate||a.yard-b.yard);
  return {after,gain,queued,order:options[0]||null};
}
function queueMealFreight21(s){
  if(!squadFree15(s))return false;
  const {order}=freightAdvice21(s);
  return !!order&&setQueue(s,order.yard,order.queue);
}
function foodFarmAdvice21(s,id,b=economy(s)){
  const c=colonyAt(s,id);
  if(!c||!b.rows[id].short||!squadFree15(s))return null;
  const options=['farm','subfarm'].filter(k=>!c.built.includes(k)&&!c.queue.includes(k))
    .map(k=>supplyOrder21(s,c,k,b)).filter(Boolean);
  for(const opt of options){
    const expanded={...c,built:[...c.built,opt.key]};
    const review=economy({...s,colonies:s.colonies.map(col=>col.id===id?expanded:col)});
    opt.gain=b.rows[id].short-review.rows[id].short;
    opt.remaining=review.rows[id].short;
  }
  return options.filter(x=>x.gain>0).sort((a,b)=>a.estimate-b.estimate||b.gain-a.gain)[0]||null;
}
function queueFoodFarm21(s,id){
  const advice=foodFarmAdvice21(s,id);
  return !!advice&&setQueue(s,advice.yard,advice.queue);
}
function logisticsModel21(s,id=null){
  const before=economy(s);
  const colonies=s.colonies.slice().sort((a,b)=>before.rows[b.id].short-before.rows[a.id].short||a.id-b.id);
  const focus=colonies.find(c=>c.id===id)||colonies[0]||null;
  const row=focus?before.rows[focus.id]:null;
  const freight=freightAdvice21(s,before);
  const staff=foodStaffPlan21(s,before,focus?.id??null);
  const farm=focus?foodFarmAdvice21(s,focus.id,before):null;
  const priority=s.colonies.find(c=>c.foodFirst21)?.id??null;
  const spare=Object.values(before.rows).reduce((total,y)=>total+(y.blockaded?0:Math.max(0,y.net-y.exports)),0);
  return {before,colonies,focus,row,staff,freight,farm,priority,spare};
}

// Guided supply exercise. The positions are reached using ordinary staffing
// and passenger orders, so the player can keep playing this campaign.
function foodShortageOpening21(){
  const s=newGame(5,undefined,'Advanced','Medium','Average',2,'Average',true,null,false,
    {generation:true,horizon:true,realm:true,epoch:true,renewal:true,events:false,antarans:false});
  const id=s.colonies[1].id;
  if(!transfer(s,0,id,2)||!transfer(s,0,id,2))throw new Error('Could not prepare passenger transfers');
  while(moveJob(s,id,0,1)){}
  if(!economy(s).rows[id].short||!validGame(s))throw new Error('Could not prepare the supply exercise');
  return s;
}
