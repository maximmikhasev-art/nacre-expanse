let draft13=null;
function customSetup13(){
 const o=setup10,c=o.custom;
 if(['Tutor','Easy'].includes(o.difficulty))return '<button type="button" class="race10 design13" disabled><div><b>Custom race</b><small>Available from Average difficulty</small></div></button>';
 return '<button type="button" class="race10 design13 '+(c?'active':'')+'" onclick="openCustom13()">'+racePortrait(o.race,78)+'<div><b>'+esc(c?c.name:'Custom race')+'</b><small>'+esc(c?'Edit design · '+peoples12[o.race][0]:'Design your people')+'</small><span>'+esc(c?customTags13(o):'Choose a portrait, government and traits with 10 picks.')+'</span></div></button>'
}
function lastRace13(){
 try{const x=JSON.parse(localStorage.getItem(slotKey10+'race'));if(x&&typeof x.race==='string'&&Object.hasOwn(peoples12,x.race)&&validCustom13(x.custom))return x}catch{}
 return null
}
function openCustom13(last=false){
 if(['Tutor','Easy'].includes(setup10.difficulty))return;
 const saved=last&&lastRace13(),o=saved||setup10;
 draft13={race:o.race,name:o.custom?.name||'Asteri',picks:o.custom?.picks.slice()||[]};
 const portraits=Object.keys(peoples12).map(id=>'<button type="button" title="'+esc(id+' · '+peoples12[id][0])+'" aria-label="'+id+' portrait" data-portrait="'+id+'" onclick="draft13.race=this.dataset.portrait;refreshCustom13()">'+racePortrait(id,43)+'</button>').join('');
 const row=(...ids)=>'<div class="options13">'+ids.map(id=>{
  const p=picks13[id],price=p.cost<0?'−'+(-p.cost):p.cost;
  return '<button type="button" data-trait="'+id+'" onclick="chooseCustom13(this)" onfocus="describeCustom13(this)" onmouseenter="describeCustom13(this)"><span>'+p.title+'</span><b class="'+(p.cost<0?'refund13':'')+'">'+price+'</b></button>'
 }).join('')+'</div>';
 const panel=(name,...rows)=>'<section><h4>'+name+'</h4>'+rows.join('')+'</section>';
 const body='<div class="charter13"><div class="people13"><label>Race name <input id="peopleName13" value="'+esc(draft13.name)+'" oninput="draft13.name=this.value;checkName13()" maxlength="20" autocomplete="off" spellcheck="false"></label><div class="faces13">'+portraits+'</div></div>'+
 '<div class="first13" id="first13"></div><div class="columns13">'+
 '<div>'+panel('Population growth',row('growthPenalty','growth50','growth100'))+panel('Food per farmer',row('farmingPenalty','farming1','farming2'))+panel('Industry per worker',row('industryPenalty','industry1','industry2'))+panel('Research per scientist',row('sciencePenalty','science1','science2'))+panel('BC per million',row('moneyPenalty','moneyHalf','money1'))+'</div>'+
 '<div>'+panel('Homeworld',row('low','high'),row('poor','rich'),row('large','artifacts'))+panel('Habitat',row('aquatic','tolerant'),row('subterranean'))+panel('Diet',row('cybernetic','lithovore'))+'</div>'+
 '<div>'+panel('Government',row('dictatorship','feudal'),row('democracy','unification'))+panel('Research',row('uncreative','creative'))+panel('Diplomacy & trade',row('repulsive','charismatic'),row('trade'))+panel('Exploration',row('omniscient','transdimensional'))+'</div></div>'+
 '<div class="customBase13"><div class="hint13" id="hint13" aria-live="polite"></div><div class="actions13"><div id="count13" role="status"></div>'+
 btn('Clear','draft13.picks=[];refreshCustom13()')+btn('Last race','openCustom13(true)','',!lastRace13())+btn('Cancel','newScreen10()')+
 '<button type="button" class="gold" id="accept13" onclick="acceptCustom13()">Accept</button></div></div></div>';
 show('Race customization',body,'New game · 10 starting picks',true);refreshCustom13()
}
function checkName13(){
 const ok=customName13(draft13.name.trim());
 el10('accept13').disabled=!ok||!!customBudget13(draft13.picks).problem;
 el10('peopleName13').setAttribute('aria-invalid',String(!ok));
 el10('hint13').textContent=ok?'Your portrait sets your home system. Only the selected traits apply. Green costs return picks.':'Enter a name beginning with a letter or number. Use letters, numbers, spaces, dots, apostrophes or hyphens.';
 return ok
}
function nextCustom13(id){
 const group=picks13[id].group;
 const result=draft13.picks.filter(x=>picks13[x].group!==group);
 if(!draft13.picks.includes(id)&&id!=='dictatorship')result.push(id);
 return result
}
function describeCustom13(b){
 if(!checkName13())return;
 el10('hint13').textContent=b.title
}
function chooseCustom13(b){
 const id=b.dataset.trait,next=nextCustom13(id);
 if(!customBudget13(next).problem){draft13.picks=next;refreshCustom13()}
 describeCustom13(b)
}
function refreshCustom13(){
 const d=draft13,o=setup10,budget=customBudget13(d.picks);
 for(const b of el10('inside').querySelectorAll('[data-portrait]'))b.setAttribute('aria-pressed',String(b.dataset.portrait===d.race));
 for(const b of el10('inside').querySelectorAll('[data-trait]')){
  const id=b.dataset.trait,p=picks13[id],reason=customBudget13(nextCustom13(id)).problem;
  const selected=id==='dictatorship'?traits13({custom:d}).government==='Dictatorship':d.picks.includes(id);
  b.setAttribute('aria-pressed',String(selected));b.setAttribute('aria-disabled',String(!!reason));
  b.title=(reason?reason+' ':'')+p.hint;
  b.setAttribute('aria-label',b.closest('section').querySelector('h4').textContent+' '+p.title+', '+(p.cost<0?'returns ':'costs ')+Math.abs(p.cost)+' picks')
 }
 el10('count13').innerHTML='<b>'+budget.remaining+(budget.remaining===1?' pick':' picks')+' left</b> &nbsp; '+budget.credit+' / 10 from disadvantages · Final score '+(100+10*budget.remaining)+'%';
 // Run a fresh, isolated opening with exactly these setup choices. Do not touch G or its RNG.
 const s=newGame(o.seed,d.race,o.start,o.size,o.difficulty,o.opponents,o.age,o.tactical,{name:'Preview',picks:d.picks.slice()});
 const a=economy(s).rows[0],w=s.worlds[0];
 el10('first13').innerHTML='<b>'+esc(w.name)+'</b><span>'+esc(w.size+' · '+w.mineral)+'</span><span>'+a.p+' / '+a.max+' M</span><span>Food '+a.food+' / '+a.need+'</span><span>'+a.pp+' PP</span><span>'+a.rp+' RP</span><span>'+sign10(a.bc)+' BC</span><span>Growth +'+a.rate+' K</span>';
 checkName13()
}
function acceptCustom13(){
 const d=draft13,c={name:d.name.trim(),picks:d.picks.slice()};
 if(!validCustom13(c)){checkName13();return}
 setup10.race=d.race;setup10.custom=c;
 try{localStorage.setItem(slotKey10+'race',JSON.stringify({race:d.race,custom:c}))}catch{}
 newScreen10()
}
