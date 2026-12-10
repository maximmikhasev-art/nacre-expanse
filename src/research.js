// Classic field order and nominal RP from StrategyWiki's Summary of techs by level.
// Each application is knowledge, each field is a step, and each installed component
// is a separate record. The fictitious array names below are the prototype's
// abstract alternatives. They are not the original game's full equipment list.
const SCI_START=[['engineering','Colony Base','', 'Build a base to settle another world in the same system.','construction'],['starbase','Star Base','','An orbital yard adds command capacity and supports larger hulls.','construction'],['marine','Marine Barracks','','Helps maintain morale under a Dictatorship or Imperium.','construction']];
const SCI_BOOK=[
 ['Construction',[
  ['Advanced Engineering',80,[
   ['reinforced','Reinforced Hull','special'],['prism','Prism Array','module'],['beacon','Beacon Array','module']]],
  ['Advanced Construction',150,[['factory','Automated Factory'],['heavy','Heavy Armor','special'],['horizon','Horizon Array','module']]],
  ['Capsule Construction',250,[['pods','Battle Pods','special','Expand the available interior space aboard a design.'],['troopPods','Crew Pods','special'],['survivalPods','Survival Pods','special']]],
  ['Astro Engineering',400,[['port','Space Port'],['barracks','Armor Barracks'],['falcon','Falcon Array','module']]],
  ['Robotics',650,[['mine','Automated Ore Works'],['battlestation','Battlestation'],['oriel','Oriel Array','module']]],
  ['Servo Mechanics',900,[['damageControl','Advanced Damage Control','special'],['swarm','Swarm Array','module'],['swift','Swift Array','module']]],
  ['Astro Construction',1150,[['titan','Titan Construction','hull','Adds Titan designs to the shipyard. A suitable orbital base is required.'],['alba','Alba Array','module'],['zenith','Zenith Array','module']]],
  ['Advanced Manufacturing',1500,[['recycler','Recyclotron'],['repair','Automated Repair Unit','special'],['planet','Artificial Planet Construction','archive','The original makes a new world in a belt or gas giant orbit. These orbit types are outside this galaxy model.']]],
  ['Advanced Robotics',2000,[['robotic','Robotic Factory'],['halo','Halo Array','module']]],
  ['Tectonic Engineering',3500,[['foundry','Deep Core Mine'],['waste','Core Waste Dump']]],
  ['Superscalar Construction',6000,[['ecology','Advanced City Planning','','Every current and future colony gains room for five million additional residents.','construction'],['fortress','Star Fortress'],['harrier','Harrier Array','module']]],
  ['Planetoid Construction',7500,[['doom','Citadel Hull Engineering','hull','Adds the largest size class to the shipyard. Requires an orbital dock.'],['eclipse','Eclipse Array','module']]]
 ]],
 ['Power',[
  ['Nuclear Fission',50,[['drive','Nuclear Drive','drive','Fleet travel at 2 pc per turn.'],['fission','Freighter Fleet','','Build groups of five freighters for food and interstellar migration.','ship'],['starlight','Starlight Array','module']],true],
  ['Cold Fusion',80,[['colony','Colony Ship','','Build a ship to settle a planet in another system.','ship'],['outpost','Outpost Ship','','A distant refuelling post extends the frontier.','ship'],['transport','Transport','','Carry troops between worlds for planetary campaigns. Available in new campaigns.','ship']],true],
  ['Advanced Fusion',250,[['speed','Fusion Drive','drive','New routes can cover 3 pc per turn.'],['augmented','Augmented Engines','special','Affects the chosen design. Strategic travel uses the empire’s current drive.'],['sunburst','Sunburst Array','module']]],
  ['Ion Fission',900,[['speed2','Ion Drive','drive','New routes can cover 4 pc per turn.'],['capacitor','Shield Capacitor','special'],['corona','Coronal Array','module']]],
  ['Anti-Matter Fission',2000,[['speed3','Anti-Matter Drive','drive','New routes can cover 5 pc per turn.'],['aurora','Aurora Array','module'],['flare','Flare Array','module']]],
  ['Matter-Energy Conversion',2750,[['replicator','Food Replicators'],['transporter','Transporters','special']]],
  ['High Energy Distribution',3500,[['mega','Compact Conduits','space','Expands the space available on ship designs.'],['focus','High Energy Focus','special'],['absorber','Energy Absorber','special']]],
  ['Hyper-Dimensional Fission',4500,[['speed4','Hyper Drive','drive','New routes can cover 6 pc per turn.'],['hyperX','Cascade Capacitors','special'],['abacus','Abacus Array','module']]],
  ['Interphased Fission',10000,[['speed5','Interphased Drive','drive','New routes can cover 7 pc per turn.'],['phasewheel','Phasewheel Array','module'],['nova','Nova Array','module']]]
 ]],
 ['Chemistry',[
  ['Chemistry',50,[['fuel','Standard Fuel Cells','fuel','Ordinary range extends 4 pc from a friendly port.'],['tanks','Extended Fuel Tanks','special','Increase a fitted ship’s range by half. Colony and outpost ships have extended reach.'],['armor1','Titanium Armor','armor'],['lunar','Lunar Array','module']],true],
  ['Advanced Metallurgy',250,[['range','Deuterium Fuel Cells','fuel','Ordinary range extends to 6 pc.'],['armor2','Laminated Composite','armor']]],
  ['Advanced Chemistry',650,[['processor','Pollution Processor'],['cinder','Cinder Array','module']]],
  ['Molecular Compression',1150,[['range2','Iridium Fuel Cells','fuel','Ordinary range extends to 9 pc.'],['renewer','Atmospheric Renewer'],['iris','Iris Array','module']]],
  ['Nano Technology',2000,[['nano','Nano Disassemblers','','Doubles the pollution allowance on industrial worlds.','processor'],['micro','Microlite Construction','','Adds one unit of industry per worker across the empire.','factory'],['armor3','Boron Mesh','armor']]],
  ['Molecular Manipulation',4500,[['range3','Uridium Fuel Cells','fuel','Ordinary range extends to 12 pc.'],['armor4','Dense Foil','armor'],['quartz','Quartz Array','module']]],
  ['Molecular Control',10000,[['range4','Thorium Fuel Cells','fuel','Eliminates the fuel-distance limit. Travel time still applies.'],['armor5','Carbide Plate','armor']]]
 ]],
 ['Sociology',[
  ['Military Tactics',150,[['academy','Space Academy','','A local academy improves the crews of newly commissioned vessels.','ship']]],
  ['Xeno Relations',650,[['xeno','Xeno Psychology','','Improves relations during negotiations and Council elections.','goods'],['alien','Alien Management Center','','Removes the local mixed-species morale penalty. Integrate one million every two turns before diplomatic traits.','biosphere']]],
  ['Macro Economics',1150,[['exchange','Stock Exchange']]],
  ['Teaching Methods',2000,[['astro','Astro University']]],
  ['Advanced Government',4500,[['government','Advanced Government','','The current form of government determines the successor.','goods']]],
  ['Galactic Economics',6000,[['currency','Galactic Currency Exchange','','Increases tax income across the empire without a separate building.','goods']]]
 ]],
 ['Computers',[
  ['Electronics',50,[['computer1','Electronic Computer','computer']],true],
  ['Optronics',150,[['lab','Research Lab'],['computer2','Optronic Computer','computer'],['guidance','Tracking Coordinator','special']]],
  ['Artificial Intelligence',400,[['neural','Neural Scanner','','Improves intelligence staff ratings.','lab'],['scoutlab','Scout Lab','special','A fitted laboratory produces research points each turn. Larger hulls support larger labs.'],['security','Security Stations','special']]],
  ['Positronics',900,[['university','Planetary Supercomputer'],['holo','Holo Simulator'],['computer3','Positronic Computer','computer']]],
  ['Artificial Consciousness',1500,[['cybersec','Cyber Security Link','','Improves intelligence staff ratings.','lab'],['accuracy','Range Finder','special'],['crystal','Crystal Array','module']]],
  ['Cybertronics',2750,[['autolab','Autolab'],['computer4','Cybertronic Computer','computer'],['analyzer','Structural Analyzer','special']]],
  ['Cybertechnics',3500,[['androidF','Android Farmers'],['androidW','Android Workers'],['androidS','Android Scientists']]],
  ['Galactic Networking',4500,[['cybernet','Systems Learning Network'],['virtual','Virtual Reality Network','','Increases morale throughout governments that use it.','university']]],
  ['Moleculartronics',6000,[['pleasure','Pleasure Dome'],['computer5','Moleculartronic Computer','computer'],['lotus','Lotus Array','module']]]
 ]],
 ['Biology',[
  ['Astro Biology',80,[['farm','Hydroponic Farm'],['biosphere','Biospheres']]],
  ['Advanced Biology',400,[['clone','Cloning Center'],['soil','Soil Enrichment'],['seeds','Seedbank Charter','archive','A collectible research charter in this edition. It is available for exchange.']]],
  ['Genetic Engineering',900,[['microbiotics','Microbiotics','','Increases natural population growth by 25%.','farm'],['telepathy','Negotiation Simulations','','Increases intelligence ratings across the empire.','university']]],
  ['Genetic Mutations',1150,[['terraform','Terraforming']]],
  ['Macro Genetics',1500,[['subfarm','Belowground Farms'],['weather','Weather Controller']]],
  ['Evolutionary Genetics',2750,[['intelligence','Heightened Intelligence','','Scientists contribute one more RP each turn.','lab'],['psionics','Psionics','','Improves intelligence and morale under eligible governments.','university']]],
  ['Artificial Life',4500,[['antidote','Universal Antidote','','Increases natural growth by 50%, replacing the earlier Microbiotics bonus.','farm'],['symbiosis','Symbiosis Charter','archive','A collectible research charter in this edition. It is available for exchange.']]],
  ['Trans Genetics',7500,[['fungi','Sealed Cultures','','Enables farming on worlds without arable land.','farm'],['gaia','Biosphere Reconstruction'],['mutation','Evolutionary Mutation','archive','The classic application modifies racial traits. Here it can be acquired and exchanged.']]]
 ]],
 ['Physics',[
  ['Physics',50,[['scanner','Space Scanner','','Basic scientific instruments support a survey on arrival.','lab'],['array1','Auriga Array','module'],['polaris','Polaris Array','module']],true],
  ['Fusion Physics',150,[['lyra','Perris Array','module'],['sirius','Sirius Array','module']]],
  ['Tachyon Physics',250,[['navigator','Tachyon Scanner','','A visiting scout identifies nearby systems and their planet counts.','lab'],['comm1','Tachyon Communications','','Issue fresh orders within 3 pc of a port. Each orbital base grants one extra command point.','lab'],['orionEye','Nacre Array','module']]],
  ['Neutrino Physics',900,[['neutron','Neutron Scanner','','Extends astronomical survey coverage from a visiting scout.','lab'],['pulsar','Pulsar Array','module']]],
  ['Artificial Gravity',1150,[['gravity','Gravity Generator'],['atlas','Atlas Array','module'],['anchor','Anchor Array','module']]],
  ['Subspace Physics',1500,[['gate','Jump Gate','','Travel between colony systems gains three parsecs per turn.','ship'],['comm2','Subspace Communications','','Issue fresh orders within 6 pc of a port. Each orbital base grants two extra command points.','lab']]],
  ['Multi-Phased Physics',2000,[['multiphase','Multi-Phased Shields','special'],['medusa','Medusa Array','module'],['stellar','Stellar Array','module']]],
  ['Plasma Physics',3500,[['phoenix','Phoenix Array','module'],['mantle','Mantle Array','module'],['cobalt','Cobalt Array','module']]],
  ['Multi-Dimensional Physics',4500,[['portal','Containment Link'],['comet','Comet Array','module']]],
  ['Hyper-Dimensional Physics',6000,[['comm','Hyperspace Communications','','Issue orders anywhere. Each orbital base grants three extra command points.','lab'],['sensors','Sensors','','Extends astronomical survey coverage from a visiting scout.','lab'],['quasar','Quasar Array','module']]],
  ['Temporal Physics',15000,[['stargate','Star Gate','','Reach another connected port in a single turn.','ship'],['temporal','Temporal Array','module'],['vortex','Vortex Array','module']]]
 ]],
 ['Force Fields',[
  ['Advanced Magnetism',250,[['shield1','Class I Shield','shield'],['ember','Ember Array','module'],['mirage','Mirage Array','module']]],
  ['Gravitic Fields',650,[['stabilizer','Inertial Stabilizer','special'],['tensor','Tensor Array','module'],['haloG','Helix Array','module']]],
  ['Magneto Gravitics',900,[['radiation','Planetary Radiation Shield'],['shield3','Class III Shield','shield'],['warp','Warp Dissipater','special']]],
  ['Electromagnetic Refraction',1500,[['stealth','Stealth Field','special'],['gossamer','Gossamer Array','module'],['shadow','Shadow Array','module']]],
  ['Warp Fields',2000,[['lightning','Lightning Field','special'],['spectrum','Spectrum Array','module'],['tempest','Tempest Array','module']]],
  ['Subspace Fields',2750,[['shield5','Class V Shield','shield'],['singularity','Singularity Array','module'],['equinox','Equinox Array','module']]],
  ['Distortion Fields',3500,[['cloak','Cloaking Device','special'],['stasis','Stasis Field','special'],['hard','Hard Shields','special']]],
  ['Quantum Fields',4500,[['shield7','Class VII Shield','shield'],['flux','Planetary Flux Shield'],['arc','Arc Array','module']]],
  ['Transwarp Fields',7500,[['displacement','Displacement Device','special'],['teleporter','Subspace Teleporter','special'],['nullifier','Inertial Nullifier','special']]],
  ['Temporal Fields',15000,[['shield10','Class X Shield','shield'],['barrier','Planetary Barrier Shield'],['phase','Phasing Cloak','special']]]
 ]]
];
const SCI_AREAS=SCI_BOOK.map(([name,fields])=>[name,fields.map(([title,cost,apps,general])=>[title,cost,apps.map(row=>row[0]),!!general])]);
const SCI_DETAILS=Object.fromEntries([...SCI_START,...SCI_BOOK.flatMap(([,group])=>group.flatMap(f=>f[2]))].map(row=>[row[0],row]));
const SCI_BY_AREA=SCI_AREAS.map(([category,rows],area)=>rows.map(([name,cost,keys,general],tier)=>({category,area,tier,name,cost,keys,general,id:keys[0]})));
const SCI_FIELDS=SCI_BY_AREA.flat();
const SCI_BASIC={category:'Construction',area:0,tier:-1,name:'Engineering',cost:0,keys:SCI_START.map(r=>r[0]),general:true,id:'engineering',basic:true};
const SCI_HYPER=SCI_AREAS.map(([category,list],area)=>({category,area,tier:list.length,name:'Hyper-Advanced '+category,cost:25000,keys:['hyper'+area],general:true,id:'hyper'+area,hyper:true}));
const SCI_BY_KEY=Object.fromEntries([SCI_BASIC,...SCI_FIELDS,...SCI_HYPER].flatMap(f=>f.keys.map(k=>[k,f])));
const SCI_SLOT_DESC={
 armor:'The best known armor is included when building or refitting a hull.',
 computer:'Select in the design dock. A lower grade can reduce production cost.',
 shield:'Sets the shield class on a new blueprint or refit. Existing hulls keep their installed class.',
 module:'A fictional array group for the design dock. Compare space and production before choosing a fitting.',
 special:'Optional system for a blueprint or refit. Uses part of the available hull space.'
};
const TECHS=Object.fromEntries(Object.values(SCI_DETAILS).map(([key,name,slot,desc,art])=>{
 const f=SCI_BY_KEY[key],icon=art||(slot&&slot!=='archive'?'ship':({exchange:'goods',portal:'cybernet',gaia:'soil',holo:'university',processor:'processor',gravity:'processor',radiation:'biosphere',clone:'lab',port:'goods',terraform:'soil',weather:'soil',subfarm:'farm',micro:'factory',currency:'goods'})[key]||key);
 return [key,{key,name,cost:f.cost,field:f.id,area:f.area,tier:f.tier,category:f.category,art:icon,slot:slot||'',desc:desc||SCI_SLOT_DESC[slot]||''}];
}));
function sciField(key){return typeof key==='string'&&Object.hasOwn(SCI_BY_KEY,key)?SCI_BY_KEY[key]:null}
function sciGovernment(s){return ({Democracy:'Federation',Dictatorship:'Imperium',Unification:'Assembly Charter',Feudal:'Confederation'})[baseGov13(s)]}
function sciName(s,key){return key==='government'?sciGovernment(s):TECHS[key]?.name||sciField(key)?.name||''}
function sciRoll(s,f){
 let t=s.seed>>>0;for(const ch of f.id)t=Math.imul(t^ch.charCodeAt(0),16777619)>>>0;
 return Math.imul(t^(t>>>16),0x45d9f3b)>>>0;
}
function sciFeasible(s,f){
 if(!uncreative13(s)||f.general||f.keys.length===1)return f.keys;
 // Old Uncreative charts only included Xeno Psychology in this roll.
 // Preserve pending research and the chain of previously completed fields.
 if(s.xeno13&&f.keys.includes('xeno'))return ['xeno'];
 // Unification doesn't benefit from morale buildings. Exclude items that have
 // no independent simulation here so an Uncreative roll never consumes a choice on one.
 const pool=f.keys.filter(k=>(baseGov13(s)!=='Unification'||!['holo','virtual','pleasure'].includes(k))&&TECHS[k]?.slot!=='archive');
 return [pool.length?pool[sciRoll(s,f)%pool.length]:f.keys[0]];
}
function sciDone(s,f){
 if(!f||f.hyper)return false;
 return !!s.scienceDone?.includes(f.id)||sciFeasible(s,f).every(k=>s.tech.includes(k));
}
function sciNext(s,area){return SCI_BY_AREA[area]?.find(f=>!sciDone(s,f))||SCI_HYPER[area]||null}
function researchOptions(s){
 return SCI_AREAS.flatMap((_,i)=>{const f=sciNext(s,i);return f.hyper?f.keys:sciFeasible(s,f).filter(k=>!s.tech.includes(k))});
}
function sciMini(s,key){
 const f=sciField(key);
 if(!f||f.basic||f.hyper||!s.tech.includes(key)||key==='heavy')return 0;
 // Completing a full tier by exchange counts. A single imported item from
 // a future field does not grant credit for the intervening fields.
 let levels=s.hyper?.[f.area]||0;
 for(const t of SCI_BY_AREA[f.area])if(t.tier>f.tier&&sciDone(s,t))levels++;
 return Math.min(5,levels);
}
function initResearch(s){
 s.tech=[...SCI_BASIC.keys];s.study=null;s.rp=0;s.scienceDone=[];s.hyper=Array(8).fill(0);
 if(s.start==='Pre-Warp')return;
 for(const group of SCI_BY_AREA){
  let n=0;
  for(const f of group){
   if(!f.general&&(s.start!=='Advanced'||n++>=2))break;
   let choices=sciFeasible(s,f);
   if(!f.general&&!creative13(s)){
    const pool=choices.filter(k=>TECHS[k].slot!=='archive');if(pool.length)choices=pool;
    choices=[choices[sciRoll(s,f)%choices.length]];
   }
   s.tech.push(...choices);s.scienceDone.push(f.id);
  }
 }
}
function validResearch11(s){
 if(Object.hasOwn(s,'xeno13')&&(s.xeno13!==true||!uncreative13(s)))return false;
 const int=Number.isSafeInteger;
 if(!Array.isArray(s.tech)||s.tech.length>Object.keys(TECHS).length||new Set(s.tech).size!==s.tech.length||
   !s.tech.every(k=>typeof k==='string'&&Object.hasOwn(TECHS,k))||!SCI_BASIC.keys.every(k=>s.tech.includes(k))||
   !Array.isArray(s.scienceDone)||s.scienceDone.length>SCI_FIELDS.length||new Set(s.scienceDone).size!==s.scienceDone.length||
   !Array.isArray(s.hyper)||s.hyper.length!==8||!s.hyper.every(x=>int(x)&&x>=0&&x<=1000000)||
   !int(s.rp)||s.rp<0||s.rp>1e14)return false;
 for(const k of s.scienceDone){
  const f=sciField(k);
  if(!f||f.id!==k||f.hyper||f.basic)return false;
  if(f.general||creative13(s)){if(!f.keys.every(a=>s.tech.includes(a)))return false}
  else if(!sciFeasible(s,f).some(a=>s.tech.includes(a)))return false;
 }
 for(const [i,group] of SCI_BY_AREA.entries()){
  let gap=false;
  for(const f of group){
   if(gap&&s.scienceDone.includes(f.id))return false;
   if(!gap&&!sciDone(s,f))gap=true;
  }
  if(gap&&s.hyper[i])return false;
 }
 return s.study===null||(typeof s.study==='string'&&researchOptions(s).includes(s.study));
}
function validResearch10(s){return validResearch11(s)}
function chooseStudy(s,key){
 if(s.over||s.study===key||!researchOptions(s).includes(key))return false;
 s.study=key;return true;
}
function grantTech(s,key){
 if(typeof key!=='string'||!Object.hasOwn(TECHS,key)||s.tech.includes(key))return false;
 s.tech.push(key);
 if(s.study&&!researchOptions(s).includes(s.study)){
  const f=sciField(s.study);
  // The rest of a package can still be studied if one item arrives by trade.
  s.study=f&&(f.general||creative13(s))&&!sciDone(s,f)?f.keys.find(k=>!s.tech.includes(k))||null:null;
 }
 return true;
}
function studyInfo(s){
 const f=sciField(s.study);if(!f)return null;
 const all=f.general||creative13(s);
 const keys=f.hyper?[]:(all?f.keys:[s.study]).filter(k=>!s.tech.includes(k));
 const name=f.hyper?f.name+' '+(1+s.hyper[f.area]):keys.length>1?f.name:sciName(s,s.study);
 return {key:s.study,name,cost:f.cost,field:f.name,keys,category:f.category,hyper:!!f.hyper};
}
// The manual specifies the threshold and twice-base cap. Use a linear
// interpolation in between. This is a transparent approximation of the roll.
function sciProbability(total,cost){return cost>0?Math.max(0,Math.min(1,(total-cost)/cost)):1}
function advanceResearch(s,rp){
 const effort=Number.isFinite(rp)?Math.max(0,Math.floor(rp)):0,info=studyInfo(s);
 if(!info){
  if(s.turn===2)logEvent(s,'Research director','The laboratories have no assigned project. Select a field before the next turn.',null,'research');
  return false;
 }
 s.rp+=effort;
 const chance=sciProbability(s.rp,info.cost);
 if(chance===0||chance<1&&rnd(s)>=chance)return false;
 const f=sciField(s.study);s.rp=0;s.study=null;
 if(f.hyper){
  s.hyper[f.area]++;
  logEvent(s,info.name,'A further level of '+f.category+' research has been completed. Eligible equipment can shrink for five levels beyond its discovery.',null,'science');
  return true;
 }
 s.scienceDone.push(f.id);
 for(const key of info.keys)if(!s.tech.includes(key))s.tech.push(key);
 const missed=f.keys.filter(k=>!s.tech.includes(k)),names=info.keys.map(k=>sciName(s,k));
 const title=names.length>1?f.name:names[0];
 const notes=names.length>1?'Acquired '+names.join(', ')+'.':s.horizon18?codexEffect18(s,info.keys[0]):TECHS[info.keys[0]].desc||'This project is now available in colony construction.';
 logEvent(s,title+' discovered',notes+(missed.length?' Seek '+missed.map(k=>sciName(s,k)).join(' or ')+' through other empires.':'')+' Choose the next research project.',null,'science');
 return true;
}
