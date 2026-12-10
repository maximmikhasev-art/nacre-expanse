// Empire relations independent of the human seat. Manual PDF pp. 147–151, 155.
// Timers, goodwill thresholds, votes and pooled colony disputes are adaptations.
// All variation is local to the two rulers, preserving the galaxy's RNG stream.
function initCourts16(s){
 if(!s.realm16||s.courts16)return;
 const pairs=[];
 for(let a=0;a<s.rivals.length;a++)for(let b=a+1;b<s.rivals.length;b++)pairs.push(courtNew16(a,b));
 s.courts16={last:0,pairs};advanceCourts16(s)
}
function courtNew16(a,b){
 return {a,b,met:0,live:false,standing:0,trade:0,research:0,pact:0,ally:0,war:0,truce:0,review:0,petition:0,claim:null,changes:0}
}
function courtPair16(s,a,b){
 if(!Number.isInteger(a)||!Number.isInteger(b)||a===b||s.rivals[a]?.eliminated16||s.rivals[b]?.eliminated16)return null;
 return s.courts16?.pairs.find(p=>p.a===Math.min(a,b)&&p.b===Math.max(a,b))||null
}
function eliminateCourt16(s,r){
 if(s.horizon18)cultureCut18(s,r,false,true);
 if(s.courts16)for(const p of s.courts16.pairs)if(p.a===r.id||p.b===r.id)Object.assign(p,courtNew16(p.a,p.b))
}
function courtRoll16(s,p,stream,turn=s.turn){
 return surveyHash15(s.seed,670000+(p.a*8+p.b)*1237+Math.imul(211,turn)+stream*7919)
}
function courtKnown16(s,p){
 return !!(p&&[p.a,p.b].every(i=>s.rivals[i].met&&!s.rivals[i].eliminated16))
}
function courtNote16(s,p,title,body,sys=null){
 if(!courtKnown16(s,p))return;
 logEvent(s,title,s.rivals[p.a].name+' and '+s.rivals[p.b].name+' · '+body,sys!==null&&s.stars[sys].known?sys:null,'courts')
}
function courtVote16(s,id,nominee){
 const p=courtPair16(s,id,nominee);
 if(!p?.met)return 0;
 if(p.war)return -90;
 return (p.ally?32:p.pact?12:0)+Math.trunc(p.standing/5)
}
function courtSystems16(s,r){return [...new Set(Object.keys(r.pops).map(k=>s.worlds[k].sys))]}
function courtPorts16(s,r){
 if(!s.courts16||r.eliminated16)return [];
 const ids=new Set();
 for(const p of s.courts16.pairs){
  if(!p.ally||!p.live||p.a!==r.id&&p.b!==r.id)continue;
  const other=s.rivals[p.a===r.id?p.b:p.a];
  if(!other.eliminated16)for(const sys of courtSystems16(s,other))ids.add(sys)
 }
 return [...ids]
}
function courtReach16(r){return polRange(r.tech,r.race==='Lutrine')}
function courtDist16(s,a,b){return s.stars[a].worm===b?1:dist(s,a,b)}
function courtTie16(s,p,origins){
 const reach=Math.max(courtReach16(s.rivals[p.a]),courtReach16(s.rivals[p.b]));
 let closest=Infinity,shared=0;
 for(const i of origins[p.a])for(const j of origins[p.b]){
  closest=Math.min(closest,courtDist16(s,i,j));if(i===j)shared++
 }
 return {connected:closest<=reach,shared}
}
function courtTreaty16(p,t){
 let bc=0,rp=0;
 if(p.trade)bc+=t-p.trade<=5?-1:3;
 if(p.research){if(t-p.research<=5)bc--;else rp+=4}
 return {bc,rp}
}
function courtWar16(s,r){
 // A declaration costs the player standing with the other court. Allies may
 // finance their partner, but declaring war on one ruler cannot erase a truce.
 if(!s.courts16||!r.war)return;
 for(const p of s.courts16.pairs){
  if(!p.ally||!p.live||p.a!==r.id&&p.b!==r.id)continue;
  const ally=s.rivals[p.a===r.id?p.b:p.a];
  if(ally.eliminated16||ally.ally||ally.pact)continue;
  const amount=Math.min(25,ally.bc);ally.bc-=amount;r.bc+=amount;
  if(ally.met)polChange13(s,ally,-9);
  courtNote16(s,p,'An ally intervenes',ally.name+' sent '+amount+' BC to their ally. Our standing with '+ally.name+' has fallen.')
 }
}
function courtBeginWar16(s,p,why){
 p.ally=p.pact=p.trade=p.research=p.truce=0;p.claim=null;
 p.war=s.turn;p.standing=Math.min(-35,p.standing);p.review=s.turn+3;
 courtNote16(s,p,'War between foreign powers',why+' All agreements have ended. Their delegations will vote against one another.')
}
function courtPeace16(s,p,why){
 p.war=0;p.truce=s.turn+10;p.review=p.truce;p.claim=null;p.standing=0;
 courtNote16(s,p,'A ceasefire is signed',why+' Their borders are guaranteed for ten turns.')
}
function courtClaimable16(s,by,wid,owner){
 const w=s.worlds[wid],r=s.rivals[owner],a=s.rivals[by];
 if(!w||w.owner!==owner||!r||!a||r.eliminated16||a.eliminated16||w.sys===r.home||Object.keys(r.pops).length<2||w.sys===5)return false;
 if(r.patrol?.notice?.sys===w.sys||s.legacy?.theirs===wid||s.cycle15?.raid?.wid===wid)return false;
 if(s.stars[w.sys].worlds.some(i=>s.worlds[i].owner==='me')||onWatch14(s,w.sys))return false;
 return courtSystems16(s,a).some(z=>courtDist16(s,z,w.sys)<=courtReach16(a))
}
function courtTerritory16(s,p){
 const a=s.rivals[p.a],b=s.rivals[p.b],them=id=>id===p.a?b:a;
 if(p.claim){
  const {by,wid,due}=p.claim,def=them(by),lead=s.rivals[by];
  if(!courtClaimable16(s,by,wid,def.id)){
   p.claim=null;p.review=s.turn+4;courtNote16(s,p,'A disputed claim lapses','The frontier has changed and the expedition has turned back.');return
  }
  if(s.turn<due)return;
  const w=s.worlds[wid],place=s.stars[w.sys].known?w.name:'a frontier colony',n=def.pops[wid];
  const influence=r=>Math.min(20,Math.floor(r.production/25))+Math.min(12,Math.floor(r.bc/100))+r.tech.length/4;
  const award=influence(lead)+courtRoll16(s,p,14)%24>=influence(def)+Math.floor(n/1000)+(inOrbit14(def,w.sys)?12:0);
  p.claim=null;p.review=s.turn+6;
  if(award){
   delete def.pops[wid];lead.pops[wid]=n;w.owner=by;p.changes++;syncIndustry17(s);
   courtNote16(s,p,'The frontier changes hands',lead.name+' have taken control of '+place+'. The residents now count toward their Council delegation.',w.sys)
  }else courtNote16(s,p,'The frontier holds',def.name+' retained control of '+place+'.',w.sys);
  return
 }
 if(s.turn<p.review)return;
 const age=s.turn-p.war;
 if(age>=28||age>=12&&(p.changes>0||a.bc<10||b.bc<10||courtRoll16(s,p,9)%5===0)){
  courtPeace16(s,p,'The delegations negotiated an end to hostilities.');return
 }
 const order=courtRoll16(s,p,4)%2?[a,b]:[b,a];
 for(const lead of order){
  if(lead.production<25||lead.bc<10)continue;
  const def=them(lead.id);
  const targets=Object.keys(def.pops).map(Number).filter(id=>courtClaimable16(s,lead.id,id,def.id)&&!s.courts16.pairs.some(o=>o.claim?.wid===id));
  if(!targets.length)continue;
  const wid=targets[courtRoll16(s,p,5)%targets.length],w=s.worlds[wid];
  lead.production-=25;lead.bc-=10;p.claim={by:lead.id,wid,due:s.turn+5};
  courtNote16(s,p,'Five turns to a decision',lead.name+' contest '+(s.stars[w.sys].known?w.name:'a frontier colony held by '+def.name)+'. Mediation can still prevent a transfer. Open Races and select Foreign affairs.',w.sys);
  return
 }
 p.review=s.turn+4
}
function courtReview16(s,p,shared){
 const a=s.rivals[p.a],b=s.rivals[p.b],roll=k=>courtRoll16(s,p,k);
 const rivalries=Number(a.war!==b.war&&(a.ally||b.ally));
 const bonus=p.ally?7:p.pact?5:Number(!!p.trade)+Number(!!p.research);
 const strain=(p.pact?0:Math.min(19,shared*10))+rivalries*5+(a.target!==null&&a.target===b.target?12:0);
 const affinity=Number(a.pact&&b.pact)*2+Number(!!a.war&&!!b.war)*3;
 p.standing=polBound(p.standing+bonus+affinity-strain+(roll(1)%9)-3+(s.horizon18?cultureCourt18(s,p,shared):0));
 p.review=s.turn+5+roll(2)%4;
 if(p.standing<=-17&&!p.pact&&s.turn>=p.truce){courtBeginWar16(s,p,shared?'The dispute over a shared system has spread.':'The last delegation has gone home.');return}
 if(p.ally&&p.standing<18){p.ally=0;courtNote16(s,p,'Allied ports close','Port rights have ended. The non-aggression pact remains.');return}
 if(p.standing>=34&&!p.ally){p.ally=s.turn;p.pact=p.pact||s.turn;courtNote16(s,p,'A new alliance','Their colonies can refuel each other’s expeditions. They are more likely to vote together in the Council.');return}
 if(p.standing>=12&&!p.pact){p.pact=s.turn;courtNote16(s,p,'A border agreement','The two governments signed a non-aggression pact.');return}
 if(p.standing>=-7&&(!p.trade||!p.research)&&Math.min(a.bc,b.bc)>=5){
  const kind=!p.trade&&(!p.research?roll(3)%2:true)?'trade':'research';
  p[kind]=s.turn;
  courtNote16(s,p,kind==='trade'?'Foreign trade opens':'Foreign research pact','Each government pays 1 BC for five turns, then gains '+(kind==='trade'?'3 BC':'4 RP')+' per turn.')
 }
}
function advanceCourts16(s){
 const c=s.courts16;if(!c||s.over||c.last===s.turn)return;
 c.last=s.turn;
 const origins=s.rivals.map(r=>courtSystems16(s,r));
 for(const p of c.pairs){
  const a=s.rivals[p.a],b=s.rivals[p.b];
  if(a.eliminated16||b.eliminated16){if(p.met)Object.assign(p,courtNew16(p.a,p.b));continue}
  const tie=courtTie16(s,p,origins);
  if(!tie.connected){
   if(p.live){
    p.live=false;p.ally=p.pact=p.trade=p.research=0;p.claim=null;
    courtNote16(s,p,'A diplomatic channel closes','The two governments are out of range. Agreements have lapsed.')
   }
   continue
  }
  if(!p.live){
   p.live=true;
   if(!p.met){p.met=s.turn;p.standing=polBound(polCourts[polWho(s,p.a)][8]+polCourts[polWho(s,p.b)][8]+courtRoll16(s,p,8,0)%49-24)}
   p.review=s.turn+2+courtRoll16(s,p,0)%4;
   courtNote16(s,p,'Ambassadors exchange credentials','A direct channel now links these two governments.');continue
  }
  const payment=courtTreaty16(p,s.turn);
  for(const r of [a,b]){
   r.bc=Math.max(0,r.bc+payment.bc-Number(!!p.war));
   r.rp+=payment.rp;
   if(p.war)r.production=Math.max(0,r.production-2)
  }
  if(p.war){
   const prior=p.changes;courtTerritory16(s,p);
   if(prior!==p.changes){origins[p.a]=courtSystems16(s,a);origins[p.b]=courtSystems16(s,b)}
  }else if(s.turn>=p.review)courtReview16(s,p,tie.shared)
 }
}
// PDF p. 148. A third-party request consumes an audience item, including
// the optional guarantee. Quotes and previews do not mutate either court.
const courtRequests16={peace:'Make peace',war:'Join our war',break:'Break alliance',conference:'Host a conference'};
function courtQuote16(s,a,b,kind,subsidize=false){
 const p=courtPair16(s,a,b),r=s.rivals[a],other=s.rivals[b],no=reason=>({ok:false,reason});
 if(!p||!courtKnown16(s,p)||!p.live||typeof kind!=='string'||!Object.hasOwn(courtRequests16,kind)||typeof subsidize!=='boolean')return no('Two open diplomatic channels required');
 if(!polAllow(s,a)||!polAllow(s,b))return no('Finish the current decision first');
 if(polClosed13(s))return no('Repulsive empires cannot broker agreements');
 if(r.war)return no('Make peace with your envoy’s host first');
 if(polFatigue(s,r))return no('Audience available in '+polFatigue(s,r)+' turns');
 if(s.turn<p.petition)return no('Talks resume in '+(p.petition-s.turn)+' turns');
 if(kind==='peace'&&!p.war)return no('Already at peace');
 if(kind==='war'&&(!other.war||p.war||p.ally||s.turn<p.truce))return no(!other.war?'No common enemy':p.war?'Already at war':p.ally?'End their alliance first':'A ceasefire still applies');
 if(kind==='break'&&!p.ally)return no('No alliance to end');
 if(kind==='conference'&&(p.war||p.ally||subsidize))return no('An open and neutral forum is required');
 const cost=kind==='conference'?20:subsidize?50:0,boost=subsidize?30:0;
 const score=polStatus(s,r)+boost+(s.horizon18?(kind==='peace'&&cultureTemper18(s,r)==='conciliatory'?7:kind==='break'&&cultureTemper18(s,r)==='honourable'?-8:-shiftCulture18(s,r)):0),threshold=kind==='peace'?Math.max(-5,15-Math.floor((s.turn-p.war)/2)):kind==='war'?35+Math.round(p.standing/4)+(p.pact?10:0):kind==='break'?35+Math.floor(p.standing/5):-10;
 const reason=s.bc<cost?'Need '+cost+' BC':score<threshold?'Need '+(threshold-score)+' more relations with '+r.name:'';
 return {ok:!reason,reason,cost,score,threshold}
}
function courtPetition16(s,a,b,kind,subsidize=false){
 const q=courtQuote16(s,a,b,kind,subsidize);if(!q.ok)return false;
 const p=courtPair16(s,a,b),r=s.rivals[a],other=s.rivals[b];
 s.bc-=q.cost;
 if(subsidize)r.bc+=q.cost;
 polTalk(s,r);p.petition=s.turn+8;
 if(kind==='peace'){
  courtPeace16(s,p,'Your envoy secured an agreement with '+r.person+'.');polChange13(s,r,3);if(!other.war)polChange13(s,other,3)
 }else if(kind==='war'){
  courtBeginWar16(s,p,r.person+' accepted your appeal against '+other.name+'.');polChange13(s,other,-8);polChange13(s,r,3)
 }else if(kind==='break'){
  p.ally=p.pact=0;p.standing=-10;p.review=s.turn+8;polChange13(s,r,-4);polChange13(s,other,-10);
  courtNote16(s,p,'An alliance dissolves',r.person+' has ended the alliance and non-aggression pact at your request. Their commercial agreements are unchanged.')
 }else{
  p.standing=polBound(p.standing+18);polChange13(s,r,2);if(!other.war)polChange13(s,other,2);
  courtNote16(s,p,'A conference at your capital','Your government hosted a joint session for 20 BC. Relations between the visiting delegations rose by 18.')
 }
 return true
}
function validCourts16(s){
 if(!s.realm16)return s.courts16===undefined;
 const c=s.courts16,n=(v,hi=s.turn)=>Number.isSafeInteger(v)&&v>=0&&v<=hi;
 if(!c||!n(c.last)||c.last<1||!Array.isArray(c.pairs)||c.pairs.length!==s.rivals.length*(s.rivals.length-1)/2)return false;
 let i=0;const pending=new Set();
 for(let a=0;a<s.rivals.length;a++)for(let b=a+1;b<s.rivals.length;b++){
  const p=c.pairs[i++];if(!p||p.a!==a||p.b!==b||typeof p.live!=='boolean'||!Number.isSafeInteger(p.standing)||Math.abs(p.standing)>100||!n(p.changes))return false;
  if(!n(p.met)||!n(p.truce,s.turn+10)||!n(p.review,s.turn+10)||!n(p.petition,s.turn+8))return false;
  if(['trade','research','pact','ally','war'].some(k=>!n(p[k])||p[k]&&p[k]<p.met))return false;
  if(!p.met&&(p.live||p.standing||p.review||p.war||p.truce||p.petition||p.changes))return false;
  if((p.war||!p.live)&&(p.pact||p.ally||p.trade||p.research)||p.ally&&(!p.pact||p.ally<p.pact)||p.war&&p.truce)return false;
  if(p.claim!==null){
   const q=p.claim;
   if(!q||!p.war||!p.live||(q.by!==p.a&&q.by!==p.b)||!n(q.wid,s.worlds.length-1)||!n(q.due,s.turn+5)||q.due<=s.turn||pending.has(q.wid))return false;
   pending.add(q.wid)
  }
 }
 return true
}
