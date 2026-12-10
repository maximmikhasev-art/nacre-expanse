// Race design. Manual ch. 3, CUSTOMIZING YOUR RACE; StrategyWiki Race_design_options.
// Costs are signed deductions from the starting ten picks. The portrait is cosmetic.
// Each group permits one choice. Unrelated booleans form groups of their own.
const picks13 = Object.create(null);
function pick13(id,group,title,cost,effect,hint){
 picks13[id]={group,title,cost,effect,hint}
}
for(const [group,unit,levels] of [
 ['growth','natural population growth',[['Penalty',-50,-4],['50',50,3],['100',100,6]]],
 ['farming','food per farmer',[['Penalty',-.5,-3],['1',1,4],['2',2,7]]],
 ['industry','production per worker',[['Penalty',-1,-3],['1',1,3],['2',2,6]]],
 ['science','research per scientist',[['Penalty',-1,-3],['1',1,3],['2',2,6]]],
 ['money','BC per million people',[['Penalty',-.5,-4],['Half',.5,5],['1',1,8]]]
]){
 for(const [key,value,cost] of levels){
  const n=(value>0?'+':'−')+(Math.abs(value)===.5?'½':Math.abs(value))+(group==='growth'?'%':'');
  pick13(group+key,group,n,cost,{[group]:value},n+' '+unit+' at every colony.')
 }
}
pick13('dictatorship','government','Dictatorship',0,{government:'Dictatorship'},'Colonies without barracks lose 20% morale.');
pick13('feudal','government','Feudal',-4,{government:'Feudal'},'Ships cost two thirds as much. Scientists produce half the usual research.');
pick13('democracy','government','Democracy',7,{government:'Democracy'},'Scientists and taxpayers produce 50% more.');
pick13('unification','government','Unification',6,{government:'Unification'},'Farmers and workers produce 50% more. Morale has no effect.');
pick13('low','gravity','Low-G',-5,{gravity:'Low'},'Low gravity at home. Normal and heavy gravity reduce output.');
pick13('high','gravity','High-G',6,{gravity:'Heavy'},'High gravity at home. No penalty on normal or heavy worlds.');
pick13('rich','minerals','Rich',2,{rich:true},'Homeworld workers have rich mineral deposits.');
pick13('poor','minerals','Poor',-1,{poor:true},'Homeworld workers have poor mineral deposits.');
pick13('large','large','Large',1,{large:true},'A larger homeworld gives the first colony more room to grow.');
pick13('artifacts','artifacts','Artifacts',3,{artifacts:true},'Ancient remains increase research on the homeworld.');
pick13('aquatic','aquatic','Hydrosphere',5,{aquatic:true},'Water-rich worlds can support more people.');
pick13('subterranean','subterranean','Belowground',6,{subterranean:true},'Underground settlements add capacity according to world size.');
pick13('tolerant','tolerant','Tolerant',10,{tolerant:true},'No pollution cleanup. More of each hostile world is habitable.');
pick13('cybernetic','diet','Cybernetic',4,{cybernetic:true},'Each million people consumes half a unit each of food and industry.');
pick13('lithovore','diet','Closed Habitats',10,{lithovore:true},'No food required. Excludes all farming modifiers.');
pick13('uncreative','invention','Uncreative',-4,{uncreative:true},'A single application is chosen for you in each research field.');
pick13('creative','invention','Creative',8,{creative:true},'Research a field once to acquire all its applications.');
pick13('charismatic','diplomacy','Public Diplomacy',3,{diplomacy:50},'Foreign courts are more receptive. Leaders charge lower fees.');
pick13('repulsive','diplomacy','Repulsive',-6,{diplomacy:-50},'Treaties and exchanges are unavailable. Leaders charge higher fees.');
pick13('trade','trade','Fantastic Traders',4,{trade:true},'Earn more from trade agreements, surplus food and Trade Goods.');
pick13('omniscient','omniscient','Sensor Network',3,{omniscient:true},'Start with every system scanned. Send scouts to investigate discoveries.');
pick13('transdimensional','transdimensional','Trans-Dimensional',5,{speed:2},'Travel at 1 pc per turn before drives. With drives, travel 2 pc farther per turn.');
function customBudget13(ids){
 let spent=0,credit=0,problem='';
 const groups=new Set();
 if(!Array.isArray(ids)||ids.length>Object.keys(picks13).length)return {problem:'Unknown traits.'};
 for(const id of ids){
  if(typeof id!=='string'||!Object.hasOwn(picks13,id))return {problem:'Unknown trait.'};
  const {group,cost}=picks13[id];
  if(groups.has(group))return {problem:'Choose one option in this group.'};
  groups.add(group);
  if(cost<0)credit-=cost;else spent+=cost
 }
 const remaining=10+credit-spent;
 if(groups.has('farming')&&ids.includes('lithovore'))problem='Lithovores cannot take farming modifiers.';
 else if(credit>10)problem='Disadvantages may return at most 10 picks.';
 else if(remaining<0)problem='Free '+(-remaining)+' more pick'+(remaining===-1?'':'s')+' first.';
 return {spent,credit,remaining,problem}
}
function customName13(name){
 return typeof name==='string'&&name.length<=20&&name===name.trim()&&/^[\p{L}\p{N}][\p{L}\p{M}\p{N} .’'\-]*$/u.test(name)
}
function validCustom13(c){
 return !!c&&typeof c==='object'&&!Array.isArray(c)&&Object.keys(c).length===2&&Object.hasOwn(c,'name')&&Object.hasOwn(c,'picks')&&customName13(c.name)&&!customBudget13(c.picks).problem
}
function empireName13(s){return s.custom?.name||s.race}
const baseline13=Object.freeze({government:'Dictatorship',gravity:'Normal',growth:0,farming:0,industry:0,science:0,money:0,speed:0,diplomacy:0,
 rich:false,poor:false,large:false,artifacts:false,aquatic:false,subterranean:false,tolerant:false,cybernetic:false,lithovore:false,creative:false,uncreative:false,trade:false,omniscient:false});
const traitCache13=new WeakMap();
function traits13(s){
 const c=s.custom;
 if(!c)return baseline13;
 const cached=traitCache13.get(c);
 if(cached&&cached.ids.length===c.picks.length&&cached.ids.every((x,i)=>x===c.picks[i]))return cached.traits;
 const traits=Object.freeze(Object.assign({},baseline13,...c.picks.map(id=>picks13[id].effect)));
 traitCache13.set(c,{ids:c.picks.slice(),traits});
 return traits
}
function customTags13(s){
 if(!s.custom)return '';
 return [traits13(s).government,...s.custom.picks.filter(id=>picks13[id].group!=='government').map(id=>{
  const {title,group}=picks13[id];
  return ['farming','growth','science','industry','money'].includes(group)?title+' '+group:title
 })].join(', ')
}
