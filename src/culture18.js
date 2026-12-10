// Manual pp. 43–44 and 147–155. The projects, prices, character rolls,
// policy weights, memories and commitments are rules of this reconstruction.
const stateVisits18={
 commerce:['Port exchange','trade',14,'Each government earns 36 BC when the exchange opens.'],
 science:['Visiting scholars','research',12,'Each government receives 50 RP for its current or next field.'],
 frontier:['Survey commission','pact',8,'Receive scans of up to three nearby stars and 18 RP. A survey still requires a visit.'],
 security:['Open embassies','pact',10,'Recall both sides’ agents now. A successful visit renews the standstill for twelve more turns.']
};
// A priority is shared across campaigns. The individual ruler changes with the chart.
const households18={
 Driftborn:['commerce','science','Home ports have refused six families passage this week. I can put them on a ship if you will keep the far quay open.','The first families have sent letters home. Their crossings paid for the new dock.'],
 Lutrine:['security','frontier','We settle our disputes at low tide, when no one can leave the hall. Send a delegation willing to stay.','Our delegates crossed the exposed seabed together when the tide went out.'],
 Marnic:['commerce','security','The last time a merchant trusted your charts, she came home with an empty hold. Let us buy space on the return voyage.','The exchange posted its first dividend. Even the dockhands own a share.'],
 Osseth:['security','science','One of our envoys has been wearing a borrowed face. Send your observers home and we will do the same.','The delegation showed us their faces on the last night. We agreed to keep the photographs sealed.'],
 Orris:['commerce','science','Our outer foundry has finished a million hinges. Your surveyors say the new cities have no doors. Give the work a destination.','The last hinge fitted. We have kept its serial number.'],
 Orvete:['frontier','commerce','The next brood will hatch before our cartographers finish. Our children need to know where the wetlands are.','Our children drew the first maps in wet clay. The stars in your language are on the reverse.'],
 Valei:['security','science','Your ambassador thinks of the same valley every night. Shall our envoys see it without an escort of observers?','We planted a tree in the valley. Your ambassador sleeps better now.'],
 Talve:['security','commerce','A promise on paper weighs nothing. Let your delegates live among us for a season.','The delegates have left. Our station still sets a place for them.'],
 Senovar:['frontier','commerce','Three chambers have submitted identical settlement plans. They have all chosen the same river. We need a second opinion.','Two chambers have moved their boundary stones. The river is open to everyone.'],
 Virell:['frontier','science','We remember the night a moon broke apart over Kestmar. A nearby star stirs in the same way. Lend us your charts.','We have cut our observations into a single stone. You may keep one half.'],
 Cairren:['frontier','security','The first pilot to name the missing constellations will be remembered at Cors Ward. I would hear a name from your side as well.','Both pilots returned at dawn. Their names are engraved above the flight hall.'],
 Aeclan:['science','frontier','My youngest archivist found a different sky in the margin of an old paper. Let her work with your astronomers.','The archivist corrected the date. Three generations of calculations now agree.'],
 Ivolan:['science','security','An old navigation song names a star absent from our maps. Your observatory may have heard its light.','Our youngest navigators sing a new verse. It names the star in your language.']
};
const dispositions18={
 pragmatic:['Pragmatic','Values reciprocal exchanges. Prices concessions carefully.'],
 honourable:['Honourable','Respects lasting agreements and remembers a broken promise longer.'],
 suspicious:['Suspicious','Asks for stronger guarantees, particularly when sharing a system.'],
 conciliatory:['Conciliatory','Offers easier terms and tends to support mediation.'],
 erratic:['Erratic','Reconsiders terms every six turns. A signed agreement remains in force.']
};
function cultureDoctrine18(s,r){return households18[r.race][0]}
function cultureTemper18(s,r){return Object.keys(dispositions18)[surveyHash15(s.seed,104303+polWho(s,r.id)*53)%5]}
function shiftCulture18(s,r){return [0,1,5,-4,((surveyHash15(s.seed,16081+r.id*197+Math.floor((s.turn-1)/6))%3)-1)*5][Object.keys(dispositions18).indexOf(cultureTemper18(s,r))]}
function cultureChoices18(s,r){return households18[r.race].slice(0,2)}
function initCulture18(s){
 s.culture18=s.rivals.map(r=>({calendar:0,visit:null,proof:null,pledge:null,events:[]}))
}
const recalls18={
 began:['Visit arranged',0],accord:['Treaty signed',2],exchange:['Discovery exchanged',3],gift:['Gift of knowledge',4],rebuff:['Request refused',-2],demand:['A formal demand',-4],recall:['Agents recalled',3],peace:['Armistice signed',4],broken:['Agreement cancelled',-5],betrayal:['An ally betrayed',-12],honoured:['Delegation welcomed home',9],abandoned:['Delegation recalled early',-10],withdrawn:['A programme declined',-2],promise:['Council support pledged',0],ended:['Joint visit interrupted',0],released:['Pledge released',0]
};
function cultureRecord18(s,r,key){
 const d=s.culture18?.[r.id];if(!d||!r.firstContact)return;
 if(!d.events.some(x=>x[0]===s.turn&&x[1]===key))d.events.unshift([s.turn,key]);
 d.events.length=Math.min(d.events.length,12)
}
function cultureVal18(s,r,e){
 const [when,key]=e,raw=recalls18[key][1],temper=cultureTemper18(s,r);
 const value=key==='exchange'&&temper==='pragmatic'?5:key==='honoured'&&temper==='honourable'?12:raw;
 const age=s.turn-when,duration=temper==='honourable'&&value<0?40:temper==='conciliatory'&&value<0?12:24;
 return Math.sign(value)*Math.max(0,Math.ceil(Math.abs(value)*(duration-age)/duration))
}
function cultureMemory18(s,r){
 const d=s.culture18?.[r.id];if(!d)return 0;
 return Math.max(-18,Math.min(14,d.events.reduce((n,e)=>n+cultureVal18(s,r,e),0)))
}
function cultureThreshold18(s,r,kind){
 const base={trade:-12,research:-5,pact:10,ally:42}[kind];if(!s.horizon18)return base;
 const primary=stateVisits18[cultureDoctrine18(s,r)][1],gov=baseGov13(r);
 const pref=kind===primary?5:0;
 const policy=kind==='ally'?(gov==='Feudal'?4:gov==='Democracy'?-2:0):kind==='pact'&&gov==='Unification'?-3:0;
 return base+shiftCulture18(s,r)+policy-pref
}
function cultureCourt18(s,p,shared){
 const a=s.rivals[p.a],b=s.rivals[p.b];
 const mood=r=>cultureTemper18(s,r)==='honourable'&&p.pact?2:Math.round(-shiftCulture18(s,r)/3);
 const overlap=cultureDoctrine18(s,a)===cultureDoctrine18(s,b),dispute=shared&&!p.pact&&(cultureDoctrine18(s,a)==='frontier'||cultureDoctrine18(s,b)==='frontier');
 return mood(a)+mood(b)+(overlap?1:0)-(dispute?3:0)
}
function cultureDemand18(s,r,kind){
 const habit=cultureDoctrine18(s,r);
 return shiftCulture18(s,r)+Number(habit==='science'&&kind==='tech'||habit==='frontier'&&kind==='system'||habit==='security'&&kind==='recall')*6
}
function cultureRequirements18(s,r,kind){
 return kind==='security'?r.pact&&envoyHeld17(s,r.id):kind==='frontier'?r.pact:r[stateVisits18[kind][1]]!==null
}
function cultureQuote18(s,id,kind){
 const no=reason=>({ok:false,reason});
 if(!s.horizon18||!polAllow(s,id))return no('An open audience is required.');
 const r=s.rivals[id],d=s.culture18[id];
 if(!cultureChoices18(s,r).includes(kind))return no('That programme is not on this delegation’s agenda.');
 if(d.visit)return no('A visit is already under way.');
 if(s.turn<d.calendar)return no('The next delegation is available on turn '+d.calendar+'.');
 if(r.war)return no('Settle the war first.');
 if(polClosed13(s))return no('The Repulsive trait blocks state visits.');
 if(polFatigue(s,r))return no('Recess ends on turn '+r.rest+'.');
 const spec=stateVisits18[kind],key=spec[1],sign=key==='pact'?!r.pact:r[key]===null;
 const cost=spec[2]+Number(kind!==cultureDoctrine18(s,r))*4;
 const reason=sign?polTerms(s,r,key):'';
 if(reason)return no(reason+'. Consider a gift or another programme.');
 if(s.bc<cost)return no('You need '+cost+' BC for the visit.');
 return {ok:true,reason:'',kind,cost,key,sign,end:s.turn+8}
}
function cultureRecall18(s,r,through){
 const d=s.envoy17[r.id];returnAgents17(s,r.id);d.home+=d.away;d.away=0;d.halt=Math.max(through,d.halt);d.mutual=true;d.appeal=0
}
function cultureAccept18(s,id,kind){
 const q=cultureQuote18(s,id,kind);if(!q.ok)return false;
 const r=s.rivals[id],d=s.culture18[id];
 if(q.sign){if(!foreignAct(s,id,q.key))return false}else polTalk(s,r);
 if(kind==='security')cultureRecall18(s,r,q.end);
 d.visit={kind,start:s.turn};d.calendar=s.turn+24;s.bc-=q.cost;cultureRecord18(s,r,'began');
 polLog(s,r,stateVisits18[kind][0],r.person+' sends a delegation. Keep the '+POL_KINDS13[q.key].toLowerCase()+' until turn '+q.end+'. The visit costs '+q.cost+' BC in addition to normal treaty costs.');return true
}
function cultureDecline18(s,id){
 if(!s.horizon18||!polAllow(s,id))return false;
 const r=s.rivals[id],d=s.culture18[id];
 if(d.visit||r.war||polClosed13(s)||d.calendar>s.turn||polFatigue(s,r))return false;
 d.calendar=s.turn+12;cultureRecord18(s,r,'withdrawn');polTalk(s,r);
 polLog(s,r,'Visit declined',r.person+' withdraws both proposals until turn '+d.calendar+'. Existing treaties continue.');return true
}
function cultureEndorsement18(s,r,ballot=false){
 const p=s.culture18?.[r.id]?.pledge;
 return !!(p&&r.met&&!r.war&&!r.eliminated16&&s.turn<=p.start+40&&s.council.meetings===p.meeting+Number(ballot)&&polStatus(s,r)>=10)
}
function cultureSeekIssue18(s,id){
 if(s.balance19)return 'Delegates decide at the meeting.';
 if(!s.horizon18||!polAllow(s,id))return 'An open audience is required.';
 const r=s.rivals[id],d=s.culture18[id];
 if(s.rivals.filter(x=>!x.eliminated16).length<2)return 'The Council needs at least three empires.';
 if(polClosed13(s)||r.war)return 'A peaceful exchange is required.';
 if(d.pledge)return 'A commitment has already been made.';
 if(!d.proof||s.turn-d.proof.turn>24)return 'Complete a state visit within the previous 24 turns.';
 if(polFatigue(s,r))return 'Recess ends on turn '+r.rest+'.';
 if(polStatus(s,r)<25)return 'Requires at least +25 standing.';
 return ''
}
function cultureSeek18(s,id){
 if(cultureSeekIssue18(s,id))return false;
 const r=s.rivals[id],d=s.culture18[id];
 d.pledge={start:s.turn,meeting:s.council.meetings,proof:d.proof.turn};d.proof=null;
 cultureRecord18(s,r,'promise');polTalk(s,r);
 polLog(s,r,'A promise in the Council',r.person+' will vote for us at the next election through turn '+(s.turn+40)+' if we are nominated and they are not. Keep standing at +10 or better and maintain peace and contact.');return true
}
function cultureCut18(s,r,fault=false,all=false){
 const d=s.culture18?.[r.id];if(!d)return;
 if(d.visit&&(all||!cultureRequirements18(s,r,d.visit.kind))){
  const name=stateVisits18[d.visit.kind][0];
  d.visit=null;cultureRecord18(s,r,fault?'abandoned':'ended');
  if(r.met)polLog(s,r,name+' ended','The delegations have left. The programme will pay no dividend.')
 }
 if(all||fault){
  if(d.pledge) cultureRecord18(s,r,'released');
  d.proof=d.pledge=null
 }
}
function advanceCulture18(s){
 for(const r of s.rivals){
  const d=s.culture18[r.id];
  if(!r.met||r.war||r.eliminated16){cultureCut18(s,r,false,true);continue}
  if(d.pledge&&!cultureEndorsement18(s,r)){
   const met=s.council.meetings!==d.pledge.meeting;d.pledge=null;
   if(!met){cultureRecord18(s,r,'released');polLog(s,r,'Endorsement withdrawn','The conditions for a Council pledge no longer hold.')}
  }
  if(d.proof&&s.turn-d.proof.turn>24)d.proof=null;
  if(!d.visit)continue;
  if(!cultureRequirements18(s,r,d.visit.kind)){cultureCut18(s,r,true);continue}
  if(s.turn<d.visit.start+8)continue;
  const k=d.visit.kind;d.visit=null;
  let account='';
  if(k==='commerce'){s.bc+=36;r.bc+=36;account='Our treasury and theirs each receive 36 BC.'}
  if(k==='science'){s.rp+=50;r.rp+=50;account='Both research teams receive 50 RP.'}
  if(k==='security'){cultureRecall18(s,r,s.turn+12);account='Mutual recall now runs through turn '+(s.turn+12)+'.'}
  if(k==='frontier'){
   const z=s.stars.filter(x=>!x.scanned&&!x.known).sort((a,b)=>dist(s,r.home,a.id)-dist(s,r.home,b.id)||a.id-b.id).slice(0,3);
   for(const star of z)star.scanned=true;
   s.rp+=18;account='Our survey office receives 18 RP and '+z.length+' new scans. A visit is required for a planetary survey.'
  }
  d.proof={kind:k,turn:s.turn};cultureRecord18(s,r,'honoured');
  polLog(s,r,'The visitors return', (k===cultureDoctrine18(s,r)?'“'+households18[r.race][3]+'” ':'')+account+(s.rivals.filter(x=>!x.eliminated16).length>=2?(s.balance19?' The goodwill of this visit can influence a vote for 24 turns.':' We can seek an endorsement in State visits.'):''))
 }
}
function validCulture18(s){
 try{
  if(!s.horizon18)return s.culture18===undefined;
  if(!Array.isArray(s.culture18)||s.culture18.length!==s.rivals.length)return false;
  const n=(x,cap)=>Number.isSafeInteger(x)&&x>=0&&x<=cap;
  return s.culture18.every((d,id)=>{
   const r=s.rivals[id],t=s.turn,active=r.met&&!r.war&&!r.eliminated16;
   if(!d||Object.keys(d).length!==5||!n(d.calendar,t+24)||!Array.isArray(d.events)||d.events.length>12)return false;
   if(!r.firstContact&&(d.calendar||d.visit||d.pledge||d.proof||d.events.length))return false;
   if(!d.events.every((e,i)=>Array.isArray(e)&&e.length===2&&n(e[0],t)&&e[0]>=Math.max(1,r.firstContact)&&(!i||e[0]<=d.events[i-1][0])&&typeof e[1]==='string'&&Object.hasOwn(recalls18,e[1]))||new Set(d.events.map(e=>e.join('/'))).size!==d.events.length)return false;
   // A recently issued promise needs a matching diplomatic event. Older
   // records can be displaced only by a completely full history.
   const witnessed=(t,key)=>d.events.some(e=>e[0]===t&&e[1]===key)||d.events.length===12&&t<=d.events.at(-1)[0];
   if(d.visit!==null){
    const v=d.visit;if(!v||!active||Object.keys(v).length!==2||!cultureChoices18(s,r).includes(v.kind)||!n(v.start,t)||v.start<r.firstContact||v.start+8<=t||d.calendar!==v.start+24||!cultureRequirements18(s,r,v.kind)||!witnessed(v.start,'began'))return false;
    const k=stateVisits18[v.kind][1];if(k!=='pact'&&r[k]>v.start)return false
   }
   if(d.proof!==null){
    const p=d.proof;if(!p||!active||Object.keys(p).length!==2||!cultureChoices18(s,r).includes(p.kind)||!n(p.turn,t)||p.turn<r.firstContact+8||p.turn+24<t||d.calendar<p.turn+16||!witnessed(p.turn,'honoured')||!witnessed(p.turn-8,'began'))return false
   }
   if(d.pledge!==null){
    const p=d.pledge;if(!p||!active||Object.keys(p).length!==3||!n(p.start,t)||p.start+40<t||!n(p.proof,p.start)||p.proof<r.firstContact+8||p.start-p.proof>24||p.meeting!==s.council.meetings||!witnessed(p.start,'promise')||!witnessed(p.proof,'honoured')||!witnessed(p.proof-8,'began')||d.proof&&d.proof.turn<=p.proof)return false
   }
   return true
  })
 }catch{return false}
}
function cultureOpening18(){
 const s=newGame(8123,'Driftborn','Advanced','Small','Average',7,'Average',true,null,false,{realm:true,epoch:true,horizon:true,events:false,antarans:false});
 while(s.turn<7)if(!nextTurn(s))throw Error('Interrupted journey to Caul Light');
 if(s.rivals[1].race!=='Aeclan'||!cultureChoices18(s,s.rivals[1]).every(k=>cultureQuote18(s,1,k).ok)||!validGame(s))throw Error('Caul Light has not opened the archives');
 return s
}
// Each request is an ordinary audience action. Leaving the seven requests
// unsigned makes the opening a control for the first election.
function cultureBallot18(){
 const s=newGame(8,'Orvete','Advanced','Small','Average',7,'Average',true,null,false,{realm:true,epoch:true,horizon:true,events:false,antarans:false});
 while(s.turn<14){
  if(s.turn===6)for(const r of s.rivals){
   const kind=cultureChoices18(s,r).find(k=>cultureQuote18(s,r.id,k).ok);
   if(!kind||!cultureAccept18(s,r.id,kind))throw Error('Unable to receive the delegation from '+r.name)
  }
  if(!nextTurn(s))throw Error('The Darsen delegation has been delayed')
 }
 if(!validGame(s)||s.rivals.some(r=>cultureSeekIssue18(s,r.id)))throw Error('The seven petitions are unavailable');
 return s
}
