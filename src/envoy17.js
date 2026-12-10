// Race Relations, PDF 43–44, 147–152. Individual contest odds, promises,
// petition thresholds and target choice are local adaptations.
function initEnvoy17(s){
 s.envoy17=s.rivals.map(r=>({home:1+Number(r.race==='Osseth'),away:0,report:0,proof:0,focus:null,ignore:false,halt:0,mutual:false,petition:0,appeal:0,review:0}))
}
function envoyAccess17(s,id){
 const d=s.envoy17?.[id];
 return !!(d&&s.rivals[id]?.met&&s.spies.foreign[id]&&d.report&&d.report===s.turn)
}
function envoyHeld17(s,id){
 const d=s.envoy17?.[id];return !!(d?.mutual&&d.halt>=s.turn)
}
function forgetEnvoy17(s,id){
 if(s.horizon18)cultureCut18(s,s.rivals[id],false,true);
 const d=s.envoy17?.[id];if(!d)return;
 d.home+=d.away;d.report=d.away=d.proof=d.appeal=0;d.focus=null;
 if(d.halt<s.turn||s.rivals[id].eliminated16){d.halt=0;d.mutual=false}
}
function agentSkill17(s,defence=false){
 return polAbility15(s,defence)+(typeof leaderGeneral17==='function'?leaderGeneral17(s,defence?'security':'intel'):0)
}
function envoyOdds17(s,id,foreign=false){
 const d=s.envoy17[id],r=s.rivals[id],def=foreign?s.spies.home:d.home;
 const margin=foreign?polAbility15(r)-agentSkill17(s,true):agentSkill17(s)-polAbility15(r,true);
 const edge=(foreign?1:-1)*(polLevel(s)-2),cap=(n,low,high)=>Math.max(low,Math.min(high,n));
 // Percentages are per active agent. Success and attrition use different draws.
 return {success:cap(5+Math.round(margin/14)+edge-Math.min(5,def)-(foreign?2:Number(d.focus!==null)),1,11),
  loss:cap(1+Math.round(1.5*def-margin/20)-edge,1,24),counter:def?cap(1+Math.round(margin/25)+edge,1,5):0}
}
function agentSites17(s,r){
 return typeof industryTargets17==='function'?industryTargets17(s,r):[]
}
function setFocus17(s,id,mode,key=null){
 if(!s.epoch17||!polAllow(s,id)||!s.spies.foreign[id]||!['espionage','sabotage','hide'].includes(mode))return false;
 const d=s.envoy17[id],r=s.rivals[id];
 if(key!==null&&!(mode==='espionage'&&polMissing(s,r).includes(key)||mode==='sabotage'&&agentSites17(s,r).some(x=>x.wid===key)))return false;
 if(spyMission15(s,id)===mode&&d.focus===key)return false;
 if(mode==='espionage')delete r.mission15;else r.mission15=mode;
 d.focus=key;return true
}
function envoySilence17(s,id){
 if(!s.epoch17||!polAllow(s,id))return false;
 const d=s.envoy17[id],r=s.rivals[id];d.ignore=!d.ignore;
 if(d.ignore){r.request=r.invite=null}
 polLog(s,r,d.ignore?'Routine messages suspended':'Audience channel reopened',d.ignore?'Pending invitations have been set aside. Border incidents and declarations of war will still reach you.':'The embassy can bring treaty offers and requests to your attention again.');
 return true
}
function returnAgents17(s,id){
 const d=s.envoy17[id];s.spies.home+=s.spies.foreign[id];s.spies.foreign[id]=0;
 d.focus=null;d.report=d.appeal=0;delete s.rivals[id].mission15
}
function envoySystems17(s,r){
 if(s.generation20)return [];
 const list=Object.keys(r.pops).map(Number).filter(w=>canAccept14(s,r,w));
 return list.filter((w,j)=>list.findIndex(t=>s.worlds[t].sys===s.worlds[w].sys)===j)
}
function envoyTerms17(s,id,kind,value=null,mutual=false){
 const no=reason=>({ok:false,accepted:false,score:0,target:0,reason});
 if(!s.epoch17||!polAllow(s,id))return no('No audience is available.');
 const d=s.envoy17[id],r=s.rivals[id];
 if(typeof mutual!=='boolean'||!['tech','system','recall'].includes(kind)||mutual&&kind!=='recall')return no('Choose one request.');
 if(s.generation20&&kind==='system')return no('Occupied systems are negotiated only as part of a peace settlement.');
 if(polClosed13(s))return no('Repulsive governments cannot use this audience.');
 if(r.war)return no('Negotiate peace before asking for concessions.');
 if(polFatigue(s,r))return no('The delegation is in recess for '+polFatigue(s,r)+' turns.');
 if(d.petition>s.turn)return no('The next request can be made on turn '+d.petition+'.');
 const seen=d.proof&&s.turn-d.proof<=10;
 const strength=polInfluence(s)+Math.min(12,Math.max(-8,(s.colonies.length-Object.keys(r.pops).length)*3));
 const score=polStatus(s,r)+strength+(kind==='recall'?(mutual?24:0)+(seen?16:0):0);
 let subject='',target=0;
 if(kind==='recall'){
  if(value!==null)return no('Recall applies to the entire delegation.');
  if(d.halt>=s.turn)return no('The current recall runs through turn '+d.halt+'.');
  target=18+(r.race==='Osseth'?14:0);subject=mutual?'a mutual recall':'the recall of their agents'
 }else if(kind==='tech'){
  if(!polMissing(s,r).includes(value))return no('Choose a discovery missing from our archive.');
  target=24+Math.min(53,Math.ceil(TECHS[value].cost/60))+8*Number(TECHS[value].area===POL_COURT13[r.race][2]);
  subject=sciName(s,value)
 }else{
  if(!envoySystems17(s,r).includes(value))return no('Select a charted system outside their capital.');
  const w=s.worlds[value],worlds=grantWorlds14(s,r,value);
  target=55+Math.min(30,worlds.reduce((n,i)=>n+Math.ceil(r.pops[i]/1000)*2,0));
  subject='all '+worlds.length+' of their colonies at '+s.stars[w.sys].name
 }
 target+=2*(polLevel(s)-2)+(s.horizon18?cultureDemand18(s,r,kind):0);
 return {ok:true,accepted:score>=target,score,target,reason:'',subject}
}
function petition17(s,id,kind,value=null,mutual=false){
 const q=envoyTerms17(s,id,kind,value,mutual);if(!q.ok)return false;
 const d=s.envoy17[id],r=s.rivals[id];
 if(q.accepted){
  if(kind==='recall'){
   d.home+=d.away;d.away=0;d.halt=s.turn+12;d.mutual=mutual;d.appeal=0;
   if(mutual)returnAgents17(s,id);
   polChange13(s,r,mutual?2:-2);
   polLog(s,r,'Recall verified',r.person+' agreed to '+q.subject+' through turn '+d.halt+'. Review the intelligence report to verify compliance.')
  }else if(kind==='tech'){
   if(!grantTech(s,value))return false;
   polChange13(s,r,-6);r.exchange=s.turn+1;
   polLog(s,r,'Discovery released','The delegation released '+q.subject+' without a reciprocal exchange. Their court resents the demand.')
  }else{
   if(!acceptColony14(s,r,value))return false;
   polChange13(s,r,-20);polLog(s,r,'System conceded','Our government received '+q.subject+'. Their population remains in place.')
  }
 }else{polChange13(s,r,-8);polLog(s,r,'Request refused',r.person+' refused our request for '+q.subject+'. Relations have cooled.')}
 if(s.horizon18)cultureRecord18(s,r,mutual&&q.accepted?'recall':'demand');
 d.petition=s.turn+8;polTalk(s,r);return true
}
function envoyAnswer17(s,id,yes){
 if(!s.epoch17||!polAllow(s,id)||typeof yes!=='boolean'||s.envoy17[id].appeal<=s.turn)return false;
 const d=s.envoy17[id],r=s.rivals[id];d.appeal=0;
 if(yes){returnAgents17(s,id);d.home+=d.away;d.away=0;d.halt=s.turn+12;d.mutual=true;polChange13(s,r,4)}
 else polChange13(s,r,-8);
 polLog(s,r,yes?'Both teams recalled':'Protest rejected',yes?'The two governments will keep agents at home through turn '+d.halt+'.':'Our team retains its orders. Relations deteriorated.');
 return true
}
function envoyRoll17(s,id,channel,i=0){
 return surveyHash15(s.seed,9100001+Math.imul(s.turn,131071)+Math.imul(id,12347)+channel*1171+i*31)
}
function fieldTurn17(s,r,foreign){
 const id=r.id,d=s.envoy17[id],mode=foreign?'espionage':spyMission15(s,id);
 const count=foreign?d.away:s.spies.foreign[id];
 if(!count||mode==='hide')return;
 const sabotage=mode==='sabotage',target=foreign?null:d.focus;
 const start=sabotage?agentSites17(s,r):foreign?polOffers(s,r):polMissing(s,r);
 if(target!==null&&!(sabotage?start.some(a=>a.wid===target):start.includes(target))){
  d.focus=null;r.mission15='hide';polLog(s,r,'Assignment closed','The chosen objective is no longer available. The team went into hiding.');return
 }
 let losses=0,caught=0,gain='',observed=false;
 // Reserve independent rolls per agent. A team can obtain one result per
 // turn. The remaining agents still risk a loss or removing a counter-agent.
 for(let i=0;i<Math.min(count,1000);i++){
  const roll=n=>envoyRoll17(s,id,(foreign?10:0)+n,i),odds=envoyOdds17(s,id,foreign);
  if(!gain&&roll(1)%100<odds.success){
   if(foreign){
    // A foreign government seeks an undiscovered advance or delays an
    // unpaid local queue. Purchased construction is always protected.
    const options=s.colonies.filter(c=>c.pp>0&&!c.paid&&!c.queue.some(isDock26));
    if(options.length&&(!start.length||r.war&&roll(2)%2)){
     const c=options[roll(3)%options.length],loss=Math.min(c.pp,8+polLevel(s)*2);c.pp-=loss;
     gain='Work at '+s.worlds[c.id].name+' was delayed by '+loss+' production.'
    }else if(start.length){
     const k=start[roll(3)%start.length];polLearn(r,k);gain='Their scientists obtained a copy of '+sciName(s,k)+'. Our archive is intact.'
    }
   }else if(sabotage){
    if(start.length){const wid=target??start[roll(2)%start.length].wid;gain=industryLoss17(s,r,wid)||''}
    else if(r.production>0){const cost=Math.min(20,r.production);r.production-=cost;gain='The central shipyard lost '+cost+' production.'}
   }else if(start.length){
    const k=target??start[roll(2)%start.length];if(grantTech(s,k))gain='Our researchers received a copy of '+sciName(s,k)+'.'
   }
  }
  if(roll(4)%100<odds.loss){losses++;if(foreign)d.away--;else s.spies.foreign[id]--}
  if(roll(5)%100<odds.counter){caught++;if(foreign)s.spies.home--;else d.home--}
 }
 if(foreign){
  if(gain||losses||caught){
   d.proof=s.turn;
   polLog(s,r,'Home service report',(gain||'Our archives are intact.')+' Foreign agents removed · '+losses+'. Home agents lost · '+caught+'.');
   if(gain)r.base=polBound(r.base-5)
  }
 }else{
  if(gain){
   r.base=polBound(r.base-(sabotage?12:8));
   if(target!==null){d.focus=null;r.mission15='hide'}
   polLog(s,r,sabotage?'Production disrupted':'Intelligence discovery',gain+' Their government noticed. Relations fell by '+(sabotage?12:8)+'.'+(target!==null?' The assignment is closed.':''))
  }
  if(losses||caught){
   if(losses)r.base=polBound(r.base-10);
   polLog(s,r,'Field report','Agents lost · '+losses+'. Foreign counter-agents removed · '+caught+'.'+(losses?' Relations fell by 10.':''))
  }
  if(!s.spies.foreign[id]){delete r.mission15;d.focus=null;d.report=0}
  observed=!!(gain||losses||caught);
  if(observed&&s.spies.foreign[id]&&!d.ignore&&!r.war&&!d.appeal&&!d.halt&&d.review<=s.turn&&!polClosed13(s)){
   d.appeal=s.turn+6;d.review=s.turn+25;
   polLog(s,r,'A formal protest',r.person+' asks both sides to recall their agents. Reply in Races → Embassy before turn '+d.appeal+' or relations will deteriorate.')
  }
 }
}
function advanceEnvoy17(s){
 if(!s.epoch17||s.over)return;
 for(const r of s.rivals){
  const id=r.id,d=s.envoy17[id];
  if(!r.met||r.eliminated16){forgetEnvoy17(s,id);continue}
  if(d.halt&&d.halt<s.turn){d.halt=0;d.mutual=false;polLog(s,r,'Recall expired','Foreign assignments can resume.')}
  if(!s.spies.foreign[id]){d.focus=null;d.report=0}
  else d.report=s.turn;
  if(d.appeal&&(r.war||!s.spies.foreign[id]))d.appeal=0;
  if(d.appeal&&d.appeal<=s.turn){d.appeal=0;polChange13(s,r,-5);polLog(s,r,'Protest unanswered','Their delegation withdrew the proposed mutual recall. Relations have cooled.')}
  // A rival pays to recruit, stations a defence and reviews foreign postings.
  const age=s.turn-r.firstContact;
  if(r.ally&&d.away){d.home+=d.away;d.away=0}
  if(age>=2&&(age-2)%9===0){
   const cap=Math.min(6,2+Number(r.race==='Osseth')+Math.floor(polLevel(s)/2)+Math.floor(Object.keys(r.pops).length/3));
   if(r.bc>=25&&d.home+d.away<cap){d.home++;r.bc-=20}
   const goal=d.halt||r.ally?0:r.war?3:1+Number(r.base<0||r.race==='Osseth');
   const staff=d.home+d.away;d.away=Math.min(goal,Math.max(0,staff-1));d.home=staff-d.away;
  }
  fieldTurn17(s,r,false);fieldTurn17(s,r,true)
 }
}
function validEnvoy17(s){
 if(!s.epoch17)return s.envoy17===undefined;
 const n=(x,max)=>Number.isSafeInteger(x)&&x>=0&&x<=max;
 if(!Array.isArray(s.envoy17)||s.envoy17.length!==s.rivals.length)return false;
 return s.envoy17.every((d,id)=>{
  const r=s.rivals[id],abroad=s.spies.foreign[id],t=s.turn;
  if(!d||Object.keys(d).length!==11||!n(d.home,6)||!n(d.away,3)||d.home+d.away>6||typeof d.ignore!=='boolean'||typeof d.mutual!=='boolean')return false;
  if(!n(d.report,t)||!n(d.proof,t)||!n(d.halt,t+12)||!n(d.petition,t+8)||!n(d.appeal,t+6)||!n(d.review,t+25))return false;
  if(d.halt&&(d.halt<t||d.away)||d.mutual&&(!d.halt||abroad)||d.appeal&&(d.appeal<=t||d.review!==d.appeal+19))return false;
  if(!r.firstContact&&(d.away||d.proof||d.report||d.halt||d.petition||d.appeal||d.review||d.ignore||d.focus!==null))return false;
  if(!r.eliminated16&&(!abroad&&(d.report||d.focus!==null)||!r.met&&d.away))return false;
  if(d.focus!==null){
   const mode=spyMission15(s,id);
   if(!r.eliminated16&&!(mode==='espionage'&&typeof d.focus==='string'&&Object.hasOwn(TECHS,d.focus)&&r.tech.includes(d.focus)||mode==='sabotage'&&n(d.focus,s.worlds.length-1)&&(s.stars[s.worlds[d.focus].sys].known||omni13(s))))return false;
   if(r.eliminated16&&!(typeof d.focus==='string'&&Object.hasOwn(TECHS,d.focus)||n(d.focus,s.worlds.length-1)))return false
  }
  return true
 })
}
function envoyOpening17(){
 const s=newGame(8123,'Driftborn','Advanced','Small','Average',7,'Average',true,null,false,{realm:true,epoch:true,events:false,antarans:false});
 const check=ok=>{if(!ok)throw Error('Embassy setup interrupted on turn '+s.turn)};
 while(moveJob(s,0,2,1)){}
 check(setQueue(s,0,['spy','spy','spy']));
 while(s.turn<15)check(nextTurn(s));
 check(assignSpy(s,2,1));check(setFocus17(s,2,'hide'));check(nextTurn(s));check(validGame(s));
 return s
}
