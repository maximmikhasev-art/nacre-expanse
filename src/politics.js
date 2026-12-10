// Foreign governments, colony leaders and the Systems Assembly.
// PDF pp. 43–44, 120–122, 149–151, 155. Individual valuations, timing,
// growth of the other governments and voting preferences are game tuning.
const polCourts=[
 ['Virell','Virell','Kestmar','#f09a60','Erratic industrialist','Pressure and time make a home of any rock. Will you leave room for us?','mine','processor',-4],
 ['Lutrines','Lutrine','Speaker Nar','#56dfd1','Peaceful diplomat','Our coastlines are growing crowded. Perhaps we can share more than a frontier.','factory','soil',10],
 ['Ivolan','Ivolan','Surveyor Daro','#c3a2ff','Honourable explorer','Our chartmakers traced your ship by the shadow it cast. Where do you fly next?','lab','range',6],
 ['Senovars','Senovar','Coordinator Vell','#f1ce57','Methodical expansionist','Many voices reach us on this frequency. Let one voice speak for all of you.','farm','biosphere',-9],
 ['Driftborn','Driftborn','Consul Neve','#72baff','Public Diplomacy merchant','The station unions have licensed more carriers than they can berth. Are your ports open to visitors?','farm','biosphere',6],
 ['Aeclans','Aeclan','Curator Ines','#c8d8f0','Inquisitive scientist','We identified your language from the intervals between transmissions. What have you discovered?','lab','neural',5],
 ['Cairren','Cairren','Admiral Adae','#eb96bb','Proud explorer','I know the names of every star in our territory. Tell me which you call yours.','speed','range',-3],
 ['Talve','Talve','Steward Pavan','#92ccb1','Steadfast builder','Our first railway still carries passengers. Let our first agreement last as long.','factory','farm',2]
,['Osseth','Osseth','Director Yso','#bc94d5','Secretive','Even names are traded here.','lab','farm',-8],
 ['Valei','Valei','Representative Leto','#71c4fc','Neural Mediation','We knew you would arrive.','range','shield1',-5],
 ['Marnics','Marnic','Broker Tam','#f5ab39','Mercantile','What will you offer for a share of the sky?','farm','lab',9],
 ['Orris','Orris','Director Oriel','#96a9b7','Industrial','The exchange can begin.','factory','mine',0],
 ['Orvete','Orvete','Spokesperson Ri','#84dd68','Expansionist','Our young need worlds.','soil','farm',-7]
];
const polLeaders=[
 ['Sovani','Lutrine','Agronomist',40,2,'foodPct',25,1,'The seed vaults on the tidal flats fed my people through three long winters.'],
 ['Walden','Ivolan','Industrialist',55,3,'ppPct',25,8,'Give me a shipyard and a season. I will give you a second shift.'],
 ['Bex','Aeclan','Scholar',70,3,'rpPct',25,18,'Somewhere beneath the observatory of Caul Light, a clock runs backwards.'],
 ['Ossa','Driftborn','Merchant',80,3,'trade',3,30,'An empty hold is a missed opportunity. I know a buyer at every port.'],
 ['Erde','Virell','Administrator',100,4,'ppPct',40,47,'I have watched empires rise in the time it takes one crystal to form.'],
 ['Hela','Senovar','Linguist',85,3,'standing',12,64,'I can teach your ambassadors to hear what the silences mean.'],
 ['Rue','Cairren','Physician',65,2,'growthPct',20,78,'When a planet changes its seasons, its people must learn to change with it.'],
 ['Holt','Talve','Treasurer',75,2,'bcPct',20,90,'I know every steward on the old trade routes. They will deal fairly with you.']
];
// Opponent resources are calculated independently from the player's. Ratios
// represent scenario tuning, not claimed constants of a particular game patch.
const polDifficulty=['Tutor','Easy','Average','Hard','Impossible'];
function polLevel(s){const i=polDifficulty.indexOf(s.difficulty);return i<0?2:i}
function polWho(s,id){return roster12(s)[id]}
function polHome(s,id){return [6,7,8,9,12,13,14][id]}
// Officers contribute command capacity only while serving on commissioned ships.
// A refit holds the appointment, but the ship and its officer are off duty.
const polCaptains=[
 ['Nadia','Driftborn',45,2,1],['Bren','Ivolan',60,2,12],['Ashu','Talve',75,3,27],['Perris','Cairren',85,3,42]
];
function polBerth(s,ship){return s.ships.find(f=>f.id===ship)||s.colonies.find(c=>c.dockJob?.ship?.id===ship)?.dockJob.ship}
function polOfficerCP(s){
 return (s.epoch17?leaderGeneral17(s,'cp'):0)+(s.officers||[]).reduce((n,o)=>n+(o.hired&&o.ship!==null&&o.arrival<=s.turn&&s.ships.some(f=>f.id===o.ship)?1+Number(o.xp>=100):0),0);
}
function polReleaseOfficer(s,ship){
 const o=s.officers?.find(l=>l.ship===ship);
 if(o){o.ship=null;o.arrival=0}
}
function polOfficer(s,id,action,ship=null){
 if(s.epoch17)return appointment17(s,'o',id,action,ship);
 const o=s.officers[id],d=polCaptains[id];
 if(!Number.isInteger(id)||!o||s.over||s.council.pending)return false;
 if(action==='hire'){
  if(o.hired||d[4]>s.turn||s.bc<polFee13(s,d[2]))return false;
  s.bc-=polFee13(s,d[2]);o.hired=true;logEvent(s,d[0]+' commissioned','Assign this officer to a scout or a commissioned design in Leaders.',null,'leader');return true;
 }
 if(!o.hired)return false;
 if(action==='dismiss'){
  o.hired=false;o.ship=null;o.arrival=0;logEvent(s,d[0]+' leaves the fleet','Salary payments and command bonuses have ended.',null,'leader');return true;
 }
 if(action!=='assign'||!Number.isInteger(ship)||o.arrival>s.turn||s.officers.some(a=>a.ship===ship))return false;
 const f=s.ships.find(a=>a.id===ship);
 if(!f||f.type!=='scout'||f.underway)return false;
 o.ship=ship;o.arrival=s.turn+(f.sys===0?0:5);
 logEvent(s,d[0]+' assigned to '+f.name,o.arrival===s.turn?'The new officer has taken command.':'The officer joins the crew in five turns.',f.sys,'leader');return true;
}
function initPolitics(s){
 s.officers=polCaptains.map((_,id)=>({id,hired:false,ship:null,arrival:0,xp:0}));
 s.council={pending:null,previous:null,next:0,meetings:0};
 s.leaders=polLeaders.map((d,id)=>({id,hired:false,sys:null,arrival:0,available:d[7],until:d[7]+29,xp:0}));
 s.spies={home:0,foreign:Array(s.opponents||4).fill(0)};
 s.rivals=Array.from({length:s.opponents||4},(_,id)=>{
  const [name,race,person,color,temperament,greeting,a,b,base]=polCourts[polWho(s,id)];
  const home=polHome(s,id),worlds=s.stars[home].worlds.map(i=>s.worlds[i]);
  const w=worlds[0];
  w.owner=id;
  // A rival receives its own era and scientific background. Creative players
  // must not donate their entire opening archive to each opposing government.
  const founding={race,seed:s.seed,start:s.start,custom:null};
  if(s.start==='Advanced'&&!s.chart12)initResearch(founding);
  const tech=[...new Set([...(founding.tech||s.tech),...(s.start==='Pre-Warp'?[]:[a,b])])].filter(k=>Object.hasOwn(TECHS,k));
  const lv=polLevel(s);
  return {id,name,race,person,color,home,temperament,greeting,met:false,ally:false,trade:null,research:null,pact:false,
   base:polBound(base+(2-lv)*3),tech,bc:50,rp:0,production:s.start==='Pre-Warp'?0:500,pops:{[w.id]:Math.min(8000,w.max*1000)},target:null,eta:0,departed:null,
   ready:5+id*2+(4-lv)*2,gift:0,request:null,nextAsk:0,skip:null,exchange:0,firstContact:0,
   spent:0,lastTalk:0,rest:0,studied:[],project:null,nextIntel:0};
 });
}
// Diplomacy rules model the manual's chapter 3 traits and chapter 11 audiences.
// The offer clock, leader fee adjustment and preference weights are specific to
// this campaign. Scheduling consumes no exploration or research random draws.
const POL_KINDS13={trade:'Trade treaty',research:'Research treaty',pact:'Non-aggression pact',ally:'Alliance'};
const POL_COURT13={
 Driftborn:['trade','Our merchants are willing to sail the first route. Will yours meet us halfway?',3],
 Marnic:['trade','Cargo holds are empty on the journey home. Our brokers think they can change that.',3],
 Virell:['trade','Our new quarries have found no buyers. We could open the outer ports to your merchants.',0],
 Orris:['trade','The assembly lines have spare capacity. Tell us what your colonies need.',0],
 Aeclan:['research','Two observatories watching the same sky could settle a very old argument.',4],
 Osseth:['research','We are willing to put our names on a joint paper. That should tell you how serious we are.',4],
 Valei:['research','We know where your scholars disagree with ours. Let them compare their findings.',6],
 Ivolan:['research','Our navigators have been mapping the gaps between the stars. Have yours seen what we have?',7],
 Talve:['pact','Our settlers want their children to grow old where they plant their first trees.',0],
 Lutrine:['pact','The tide carries our ships to the same shores. Let us agree on a boundary.',5],
 Cairren:['pact','Name the stars you hold dear. We will respect each other’s borders.',1],
 Senovar:['pact','One question troubles the hive. Will our young have room to settle?',0],
 Orvete:['pact','The next generation is ready to leave home. We need certainty along the frontier.',5]
};
function polCharm13(s){return s.custom?traits13(s).diplomacy:s.race==='Driftborn'?50:s.race==='Virell'?-50:s.race==='Valei'?25:0}
function polClosed13(s){return polCharm13(s)<0}
function polFee13(s,bc){return Math.round(bc*(polClosed13(s)?1.2:polCharm13(s)===50?.8:1))}
function polEffect13(s,n){return polCharm13(s)===50?(n>0?n*2:Math.ceil(n/2)):n}
function polChange13(s,r,n){r.base=polBound(r.base+polEffect13(s,n))}
function polTrade13(s,r){
 const priority=POL_COURT13[r.race][2];
 return polOffers(s,r).slice().sort((a,b)=>Number(TECHS[b].area===priority)-Number(TECHS[a].area===priority)||TECHS[b].cost-TECHS[a].cost||a.localeCompare(b));
}
function polMotive13(s,r,kind){
 const [preferred,line]=POL_COURT13[r.race];
 if(kind===preferred)return line;
 if(kind==='ally')return 'Our crews already know your colours. Open your ports to them and we will do the same.';
 if(kind==='pact')return 'Neither of us wants a dispute over the next landfall. Let us guarantee our borders.';
 if(kind==='research')return 'Your scientists on '+s.stars[0].name+' are studying the same questions as ours. Let them work together.';
 return 'There is room on the docks at '+s.stars[r.home].name+' for your merchant ships. Will you open your market?';
}
function polEmbassies13(s){
 for(const r of s.rivals){
  if(r.invite&&s.turn>=r.invite.expires)r.invite=null;
 }
 if(s.council.pending||polClosed13(s)||s.turn<(s.nextDispatch??0)||s.rivals.some(r=>r.invite||r.request))return;
 const agenda=[];
 for(const r of s.rivals){
  if(!r.met||r.war||polFatigue(s,r)||s.envoy17?.[r.id]?.ignore)continue;
  const next=r.nextInvite??r.firstContact+3;
  if(s.turn>=next)agenda.push({r,due:next,ask:false});
  if(s.turn>=r.nextAsk)agenda.push({r,due:r.nextAsk,ask:true});
 }
 agenda.sort((a,b)=>a.due-b.due||a.r.id-b.r.id);
 for(const {r,ask} of agenda){
  if(ask){
   const key=polTrade13(s,r)[0];
   if(!key){r.nextAsk=s.turn+12;continue}
   r.request={key,expires:s.turn+8};r.nextAsk=s.turn+40;
   polLog(s,r,'Request for '+sciName(s,key),r.person+' asks to study '+sciName(s,key)+'. You have eight turns to reply in Races.');
  }else{
   const first=s.horizon18?stateVisits18[cultureDoctrine18(s,r)][1]:POL_COURT13[r.race][0];
   const kinds=[...new Set(['ally',first,'trade','research','pact'])].filter(k=>!polTerms(s,r,k));
   const kind=kinds.find(k=>k!==r.lastInvite)||kinds[0];
   if(!kind){r.nextInvite=s.turn+12;continue}
   r.invite={kind,issued:s.turn,expires:s.turn+8};r.lastInvite=kind;r.nextInvite=s.turn+32;
   polLog(s,r,POL_KINDS13[kind]+' proposed','“'+polMotive13(s,r,kind)+'” '+r.person+' awaits an answer in Races for eight turns.');
  }
  s.nextDispatch=s.turn+10;return;
 }
}
// A request can be answered with a one-for-one counterproposal. Reprice at
// acceptance so a completed discovery or foreign research cannot be replayed.
function polBarter13(s,r){
 if(r.war||!r.request||r.request.expires<=s.turn||!polAllow(s,r.id)||polClosed13(s)||polFatigue(s,r)||s.turn<r.exchange||polStatus(s,r)<-15||!polOffers(s,r).includes(r.request.key))return null;
 const limit=TECHS[r.request.key].cost*(r.ally?1.25:1);
 return polMissing(s,r).filter(k=>TECHS[k].cost<=limit).sort((a,b)=>TECHS[b].cost-TECHS[a].cost||a.localeCompare(b))[0]||null;
}
function polBound(n){return Math.max(-100,Math.min(100,n))}
function polInfluence(s){
 const strength=s.ships.reduce((n,f)=>n+(f.type==='scout'?dockRating(f):0),0);
 return Math.min(6,Math.floor(strength/15));
}
function polStatus(s,r){
 if(r.war)return Math.min(-45,r.base);
 return polBound(r.base+polInfluence(s)+(polClosed13(s)?-20:Math.round(polCharm13(s)*.16))+(s.tech.includes('xeno')?30:0)+polOffices(s,'standing')+(r.ally?10:r.pact?4:0)-borderPressure14(s,r)+(s.horizon18?cultureMemory18(s,r):0));
}
function polOffices(s,type,sys=null){
 let amount=0;
 for(const l of s.leaders||[])if(l.hired&&l.sys!==null&&l.arrival<=s.turn&&(sys===null||l.sys===sys)&&polLeaders[l.id][5]===type)amount+=polLeaders[l.id][6]+polPromotion(l,s);
 return amount+(s.epoch17?leaderGeneral17(s,type):0);
}
function polPromotion(l,s=null){return (s?.epoch17?staffLevel17(s,l):Math.min(4,Math.floor((l.xp||0)/50)))*(polLeaders[l.id][5].endsWith('Pct')?5:1)}
function governorBonus(s,sys){
 const effects={pp:0,rp:0,food:0,ppPct:0,rpPct:0,foodPct:0,growthPct:0,bcPct:0};
 for(const l of s.leaders||[])if(l.hired&&l.sys===sys&&l.arrival<=s.turn){
  const d=polLeaders[l.id];if(Object.hasOwn(effects,d[5]))effects[d[5]]+=d[6]+polPromotion(l,s);
 }
 if(s.epoch17)leaderProduction17(s,sys,effects);
 return effects;
}
function polAllow(s,id){return Number.isInteger(id)&&s.rivals[id]?.met&&!s.battle&&!s.over&&!s.council.pending}
function polLog(s,r,title,text,sys=null){logEvent(s,r.name+' · '+title,text,sys,'contact')}
function polFirst(s,r,sys){
 if(r.met)return;
 const old=r.firstContact>0;
 r.met=true;if(!old)r.firstContact=s.turn;r.nextInvite=s.turn+2+r.id%3;r.nextAsk=s.turn+14+r.id;r.nextIntel=s.turn+12+r.id;
 polLog(s,r,old?'Contact restored':'First contact',r.person+' transmits from '+s.stars[r.home].name+'. “'+r.greeting+'”'+(s.horizon18&&!old&&!polClosed13(s)?' '+dispositions18[cultureTemper18(s,r)][0]+' · '+stateVisits18[cultureDoctrine18(s,r)][0]+' proposed in Races → State visits.':''),sys);
}
function polRange(tech,fold=false){if(!fold&&!tech.includes('drive')||!tech.includes('fuel'))return 0;return tech.includes('range4')?Infinity:tech.includes('range3')?12:tech.includes('range2')?9:tech.includes('range')?6:tech.includes('fuel')?4:0}
function polContacts(s,r,ports){
 // Extra tanks and allied refuelling are not diplomatic range.
 const reach=Math.max(polRange(s.tech,canTravel13(s)),polRange(r.tech,r.race==='Lutrine'));
 for(const wid of Object.keys(r.pops)){
  const sys=s.worlds[wid].sys;
  for(const origin of ports)if(dist(s,origin,sys)<=reach||reach>0&&s.stars[origin].worm===sys)return sys;
 }
 return exploreContact16(s,r);
}
function meetRivals(s){
 const ports=[...new Set([...s.colonies.map(c=>s.worlds[c.id].sys),...s.outposts.map(i=>s.worlds[i].sys)])];
 for(const r of s.rivals){
  if(r.eliminated16)continue;
  const sys=polContacts(s,r,ports);
  if(sys!==null||r.war&&militaryContact14(s,r)){
   if(!r.met)polFirst(s,r,sys!==null&&s.stars[sys].known?sys:null);
   const common=sharedSystems14(s,r);
   if(!common.length)delete r.sharedSince;
   else if(!r.sharedSince){
    r.sharedSince=s.turn;
    if(!r.pact&&!r.war)polLog(s,r,'A shared frontier','Both governments now have colonies at '+s.stars[common[0]].name+'. Without a non-aggression pact, continuing disputes will strain relations.',common[0]);
   }
   continue;
  }
  if(!r.met)continue;
  delete r.sharedSince;
  delete r.tribute15;delete r.mission15;
  r.met=false;r.pact=r.ally=false;r.trade=r.research=r.request=r.invite=null;r.rest=r.spent=0;
  s.spies.home+=s.spies.foreign[r.id];s.spies.foreign[r.id]=0;
  if(s.epoch17)forgetEnvoy17(s,r.id);
  polLog(s,r,'Contact lost','Our nearest ports are beyond ordinary fuel range. Agreements have lapsed and our agents returned home. A closer outpost or better fuel cells can reopen contact.');
 }
}
function polTreaty(s,r,key,theirs=false){
 const people=s.colonies.reduce((n,c)=>n+c.pop,0),other=Object.values(r.pops).reduce((n,p)=>n+p,0);
 const scale=Math.sqrt(people/1000)*Math.sqrt(other/1000);
 const democratic=baseGov13(theirs?r:s)==='Democracy';
 const traders=key==='trade'&&(theirs?r.race==='Marnic':s.custom?traits13(s).trade:s.race==='Marnic');
 const startup=1+Math.ceil(scale/16),raw=2+Math.floor(scale/5)+(key==='research'?1:0);
 const output=Math.round(Math.floor(raw*(democratic?1.5:1))*(traders?1.25:1))+(!theirs&&key==='trade'?polOffices(s,'trade'):0);
 const remains=r[key]===null?5:Math.max(0,5-(s.turn-r[key]));
 return {startup,output,remains};
}
function polIncome(s,r,theirs=false){
 let bc=0,rp=0;
 for(const k of ['trade','research'])if(r[k]!==null){
  const t=polTreaty(s,r,k,theirs);
  if(t.remains)bc-=t.startup;else if(k==='research')rp+=t.output;else bc+=t.output;
 }
 return {bc,rp};
}
function polSpyCount(s){return s.spies?s.spies.home+s.spies.foreign.reduce((a,b)=>a+b,0):0}
function foreignBonus(s){
 let bc=0,rp=0,salaries=0;const spyCost=polSpyCount(s);
 for(const r of s.rivals||[]){const b=polIncome(s,r);bc+=b.bc;rp+=b.rp}
 for(const l of s.leaders||[])if(l.hired)salaries+=polLeaders[l.id][4];
 for(const o of s.officers||[])if(o.hired)salaries+=polCaptains[o.id][3];
 if(s.epoch17){bc+=leaderGeneral17(s,'bc');rp+=leaderGeneral17(s,'rp')}
 return {bc:bc-salaries-spyCost,rp,salaries,spyCost};
}
function recruitSpy(s){
 if(!s.spies||s.over)return false;
 s.spies.home++;logEvent(s,'Intelligence graduate','One agent entered home service. Assign agents to known empires in Races. Salary is 1 BC per turn.',null,'contact');return true;
}
function assignSpy(s,id,delta){
 if(!polAllow(s,id)||![1,-1].includes(delta)||s.spies.home<delta||s.spies.foreign[id]+delta<0)return false;
 if(s.epoch17&&delta===1&&envoyHeld17(s,id))return false;
 s.spies.home-=delta;s.spies.foreign[id]+=delta;
 if(!s.spies.foreign[id]){delete s.rivals[id].mission15;if(s.epoch17)returnAgents17(s,id)}
 return true;
}
function polIntelBonus(tech){return 10*Number(tech.includes('neural'))+10*Number(tech.includes('cybersec'))+5*Number(tech.includes('telepathy'))+10*Number(tech.includes('psionics'))}
function polAbility15(empire,defence=false){
 const racial=empire.custom?0:({Osseth:20,Orvete:-10,Valei:10})[empire.race]||0;
 const gov=baseGov13(empire),bonus=({Democracy:-10,Dictatorship:empire.tech.includes('government')?20:10,Unification:15,Feudal:0})[gov];
 return polIntelBonus(empire.tech)+racial+(defence?bonus:0)
}
function polEspionage(s,r){
 if(!r.met)return;
 const n=s.spies.foreign[r.id],level=polLevel(s),mode=spyMission15(s,r.id);
 // A mission resolves for the team as a whole. The manual describes outcomes,
 // but its precise odds are unavailable. Hiding suspends offensive rolls while
 // salaries, home service and the other government's own turn continue.
 if(n&&mode!=='hide'){
  const adv=polAbility15(s)-polAbility15(r,true),candidates=polMissing(s,r);
  const roll=rnd(s),chance=Math.max(.015,Math.min(.42,.048*Math.sqrt(n)*(1+adv/100)-(level-2)*.006));
  const can=mode==='sabotage'?r.production>0:candidates.length>0;
  const success=can&&roll<chance;
  if(success){
   if(mode==='sabotage'){
    // Rival colonies use one pooled industrial reserve. Never create a
    // fictitious building, owner or planet to display a successful event.
    const loss=Math.min(r.production,15+5*Math.min(n,5));
    r.production-=loss;r.base=polBound(r.base-12);
    polLog(s,r,'Production disrupted','Their colonies lost '+loss+' banked production. Their court holds us responsible. Relations fell by 12.');
   }else{
    const k=candidates[Math.floor(rnd(s)*candidates.length)];
    if(grantTech(s,k)){
     r.base=polBound(r.base-8);
     polLog(s,r,'Intelligence discovery','Our agents recovered '+TECHS[k].name+'. Their government noticed the loss. Relations fell by 8.');
    }
   }
  }
  const attrition=Math.max(.003,.016+level*.003-adv*.00025);
  if(roll>1-attrition||success&&rnd(s)<attrition){
   if(!--s.spies.foreign[r.id])delete r.mission15;
   r.base=polBound(r.base-10);
   polLog(s,r,'Intelligence incident','The ambassador protests an unauthorised assignment. One agent has been lost and relations fell by 10.');
  }
 }
 if(s.turn<r.nextIntel)return;
 r.nextIntel=s.turn+Math.max(10,26-3*level+r.id);
 const theirOptions=polOffers(s,r);
 if(!theirOptions.length||r.ally||r.bc<15)return;
 const pressure=.08+.045*level+(r.base<0 ? .05 : 0);
 if(rnd(s)>=pressure)return;
 r.bc-=15;
 const adv=s.spies.home?polAbility15(s,true)-polAbility15(r):polIntelBonus(s.tech)-polIntelBonus(r.tech);
 if(rnd(s)<Math.max(.03,Math.min(.96,.06+(s.spies.home*.16)+adv*.008))){
  polLog(s,r,'Archives secure','Home service has prevented a breach of the imperial archives. No information was lost.');
 }else{
  const k=theirOptions[Math.floor(rnd(s)*theirOptions.length)];polLearn(r,k);
  polLog(s,r,'A copy in foreign hands','An inquiry confirms that their scientists obtained a copy of '+TECHS[k].name+'. Our records are intact. Agents assigned at home can help prevent a recurrence.');
 }
}
function polLeaderReady(s,l){return l&&!l.hired&&l.available<=s.turn&&l.until>=s.turn}
function hireLeader(s,id){
 if(s.epoch17)return appointment17(s,'c',id,'hire');
 const l=s.leaders[id],d=polLeaders[id];
 if(!Number.isInteger(id)||!polLeaderReady(s,l)||s.over||s.battle||s.council.pending||s.bc<heroCost15(s,id)||s.leaders.filter(a=>a.hired).length>=4)return false;
 s.bc-=heroCost15(s,id);l.hired=true;closeHero15(s,id);logEvent(s,d[0]+' joins your court','Assign this '+d[2].toLowerCase()+' to a star system in Leaders. Salary is '+d[4]+' BC per turn.',null,'leader');return true;
}
function polTravel(s,l,sys){return sys===0?0:5}
function assignLeader(s,id,sys){
 if(s.epoch17)return appointment17(s,'c',id,'assign',sys);
 const l=s.leaders[id];
 if(!Number.isInteger(id)||!l?.hired||s.over||s.council.pending||l.arrival>s.turn||l.sys===sys||!Number.isInteger(sys)||!s.colonies.some(c=>s.worlds[c.id].sys===sys)||s.leaders.some(a=>a.hired&&a.sys===sys))return false;
 l.arrival=s.turn+polTravel(s,l,sys);l.sys=sys;logEvent(s,polLeaders[id][0]+(sys===0?' takes office':' departs'),sys===0?'The new governor is already at the capital.':'Scheduled to reach '+s.stars[sys].name+' in five turns.',sys,'leader');return true;
}
function polDismiss(s,id){
 if(s.epoch17)return appointment17(s,'c',id,'dismiss');
 const l=s.leaders[id];
 if(!Number.isInteger(id)||!l?.hired||s.over||s.council.pending)return false;
 l.hired=false;l.sys=null;l.arrival=0;l.available=s.turn+28;l.until=l.available+29;logEvent(s,'A vacancy at court',polLeaders[id][0]+' leaves your service.',null,'leader');return true;
}
function polCanDivert(s,r){
 const w=r.target===null?null:s.worlds[r.target];
 return !!w&&s.stars[w.sys].known&&w.owner===null&&!s.outposts.includes(w.id);
}
function polFatigue(s,r){return Math.max(0,r.rest-s.turn)}
function polTalk(s,r){
 r.spent=(r.lastTalk===s.turn?r.spent:0)+1;r.lastTalk=s.turn;
 if(r.spent>=3)r.rest=s.turn+3;
}
function polTerms(s,r,key){
 if(s.balance19&&key==='union')return 'No bilateral victory under classic rules';
 if(s.frontier22&&Object.hasOwn(POL_KINDS13,key)){
  const recess=councilRecess22(s,r.id);
  if(recess)return 'The election dispute suspends new treaties for '+recess+' more turn'+(recess===1?'':'s');
 }
 if(s.balance19&&!r.war&&['pact','ally'].includes(key)){const problem=partner19(s,r,key);if(problem)return problem}
 if(r.war)return 'At war';
 if(polClosed13(s)&&key!=='gift'&&key!=='divert')return 'Repulsive trait';
 if(polFatigue(s,r))return 'Resting · '+polFatigue(s,r)+' T';
 const standing=polStatus(s,r);
 if(s.horizon18&&['trade','research','pact','ally'].includes(key)){
  if(key==='pact'?(r.pact||r.ally):key==='ally'?r.ally:r[key]!==null)return 'Already signed';
  const needed=cultureThreshold18(s,r,key);
  return standing<needed?'Needs '+(needed>0?'+':'')+needed+' relations':null
 }
 if(key==='trade'||key==='research'){
  if(r[key]!==null)return 'Already signed';
  return standing<(key==='trade'?-12:-5)?'Relations too cool':null;
 }
 if(key==='pact')return r.pact||r.ally?'Already at peace':standing<10?'Needs +10 relations':null;
 if(key==='ally')return r.ally?'Already allied':standing<42?'Needs +42 relations':null;
 if(key==='union'){
  if(s.rivals.length!==1)return 'Two empires only';
  if(!r.ally)return 'Alliance needed';
  if(r.trade===null||r.research===null)return 'Both treaties needed';
  if(s.turn-Math.max(r.trade,r.research)<5)return 'Treaties maturing';
  return standing<65?'Needs +65 relations':null;
 }
 if(key==='gift')return s.turn<r.gift?'Gifts resume in '+(r.gift-s.turn)+' turns':s.bc<25?'Need 25 BC':null;
 if(key==='divert')return !polCanDivert(s,r)?'No open claim':r.skip!==null?'Already redirected':standing<5?'Needs +5 relations':s.bc<35?'Need 35 BC':null;
 return 'Unavailable';
}
function polMissing(s,r){return r.tech.filter(k=>Object.hasOwn(TECHS,k)&&!s.tech.includes(k))}
function polOffers(s,r){return s.tech.filter(k=>Object.hasOwn(TECHS,k)&&!r.tech.includes(k))}
function polCounter(s,r,take){
 if(!r||r.war||polClosed13(s)||!polAllow(s,r.id)||polFatigue(s,r)||r.exchange>s.turn||polStatus(s,r)<-15||!polMissing(s,r).includes(take))return null;
 // A high-standing ally will accept closer parity, a demanding rival wants
 // a more expensive application. No offer can grant an unknown application.
 const wanted=TECHS[take],cost=wanted.cost||0;
 const ratio=(r.ally ? .72 : polStatus(s,r)>=35 ? .9 : 1.03+polLevel(s)*.055)+(s.horizon18?(shiftCulture18(s,r)+Number(cultureDoctrine18(s,r)==='science'&&wanted.area===POL_COURT13[r.race][2])*5-Number(cultureTemper18(s,r)==='pragmatic')*4)/100:0);
 const possible=polOffers(s,r).filter(k=>(TECHS[k].cost||0)>=cost*ratio);
 const rank=k=>(TECHS[k].cost||0)*(TECHS[k].area===POL_COURT13[r.race][2] ? .91 : 1);
 possible.sort((a,b)=>rank(a)-rank(b)||a.localeCompare(b));
 return possible[0]||null;
}
function polLearn(r,k){
 if(!r.tech.includes(k))r.tech.push(k);
 if(r.request?.key===k)r.request=null;
}
function polTargetName(s,r){return r.target===null?'':s.stars[s.worlds[r.target].sys].known?s.worlds[r.target].name:'an uncharted system'}
function foreignAct(s,id,key,give=null,take=null){
 if(!polAllow(s,id))return false;
 const r=s.rivals[id];
 if(['giftTech','giftCash','offerTribute','demandTribute','endTribute'].includes(key))return polOffer15(s,r,key,give);
 if(key==='war')return declareWar14(s,r);
 if(key==='peace')return acceptPeace14(s,r,take);
 if(key==='colony')return buyColony14(s,r,take,give);
 if(r.war)return false;
 if(key==='declineInvite'){
  if(!r.invite||r.invite.expires<=s.turn)return false;
  const kind=r.invite.kind;r.invite=null;
  polLog(s,r,'Invitation declined',r.person+' withdraws the proposed '+POL_KINDS13[kind].toLowerCase()+'. Existing agreements remain in force.');return true;
 }
 if(key==='barter'){
  if(!take||polBarter13(s,r)!==take||give!==r.request.key||!grantTech(s,take))return false;
  polLearn(r,give);r.exchange=s.turn+1;polChange13(s,r,5);polTalk(s,r);
  if(s.horizon18)cultureRecord18(s,r,'exchange');
  polLog(s,r,'Counterproposal accepted',r.person+' sent '+sciName(s,take)+' in exchange for '+sciName(s,give)+'.');return true;
 }
 if(key==='swap'){
  if(!give||polCounter(s,r,take)!==give)return false;
  if(!grantTech(s,take)&&!s.tech.includes(take))return false;
  polLearn(r,give);r.exchange=s.turn+1;polChange13(s,r,5);polTalk(s,r);
  if(s.horizon18)cultureRecord18(s,r,'exchange');
  polLog(s,r,'Technology exchange',TECHS[take].name+' obtained in return for '+TECHS[give].name+'.');return true;
 }
 if(key==='share'||key==='refuse'){
  if(!r.request||r.request.expires<=s.turn||!polOffers(s,r).includes(r.request.key))return false;
  const k=r.request.key;r.request=null;
  if(key==='share'){if(!r.tech.includes(k))r.tech.push(k);polChange13(s,r,14)}
  else polChange13(s,r,-8);
  if(s.horizon18)cultureRecord18(s,r,key==='share'?'gift':'rebuff');
  polLog(s,r,key==='share'?'Request accepted':'Request declined',r.person+(key==='share'?' is grateful for your gift of ':' has recorded your refusal to share ')+TECHS[k].name+'.');return true;
 }
 if(key==='endTrade'||key==='endResearch'||key==='endAlliance'||key==='endPact'){
  const k={endTrade:'trade',endResearch:'research',endAlliance:'ally',endPact:'pact'}[key];
  if(!r[k]||k==='pact'&&r.ally)return false;
  const pp16=portList16(s);r[k]=k==='ally'||k==='pact'?false:null;recallFleet16(s,pp16);polChange13(s,r,k==='ally'?-22:-8);if(s.horizon18){cultureRecord18(s,r,'broken');cultureCut18(s,r,true)}polLog(s,r,'Agreement ended',{trade:'The trade route is closed.',research:'The joint research office is closed.',ally:'Their ports are no longer open to our ships.',pact:'The non-aggression pact has ended.'}[k]);return true;
 }
 if(polTerms(s,r,key))return false;
 if(s.horizon18&&['trade','research','pact','ally'].includes(key))cultureRecord18(s,r,'accord');
 if(r.invite&&(key===r.invite.kind||key==='ally'&&r.invite.kind==='pact'))r.invite=null;
 if(key==='trade'||key==='research'){
  r[key]=s.turn;polChange13(s,r,3);
  const plan=polTreaty(s,r,key);
  polLog(s,r,key==='trade'?'Trade treaty':'Research treaty','Our initial cost is '+plan.startup+' BC per turn for five turns. We expect '+plan.output+(key==='trade'?' BC':' RP')+' per turn after that, adjusted for population.');
 }else if(key==='union'){
  s.over={title:'A union of two empires',text:r.person+' signs the Charter of Union. Your two empires agree to share a government, their trade routes and their research. '+s.colonies.length+' of your colonies enter the new union.'};
  polLog(s,r,s.over.title,s.over.text);
 }else if(key==='gift'){
  r.gift=s.turn+10;polChange13(s,r,10);s.bc-=25;r.bc+=25;polLog(s,r,'Gift received',r.person+' accepts 25 BC from our treasury.');
 }else if(key==='pact'){
  r.pact=true;polChange13(s,r,3);polLog(s,r,'Non-aggression pact','The two delegations agree to respect existing settlements. Relations will improve with time.');
 }else if(key==='ally'){
  r.ally=true;r.pact=true;polChange13(s,r,5);
  for(const wid of Object.keys(r.pops))s.stars[s.worlds[wid].sys].known=true;
  polLog(s,r,'Alliance signed','Our charts now include their colonies. Friendly ports extend our reach.',r.home);
 }else if(key==='divert'){
  if(s.explore16?.[r.id])s.explore16[r.id].convoy=null;
  const w=s.worlds[r.target];s.bc-=35;r.bc+=35;r.skip=r.target;r.target=null;r.eta=0;r.ready=s.turn+3;
  if(!s.frontier24)r.production=130;
  polLog(s,r,'Course changed','Their expedition leaves '+w.name+' to us until their next landing. It cost 35 BC.',w.sys);
 }else return false;
 polTalk(s,r);return true;
}
function convoyRaceLost24(s,r,wid){
 if(!s.frontier24)return false;
 const rivals=s.rivals.filter(other=>other.id!==r.id&&other.target===wid&&courtPair16(s,r.id,other.id)?.live);
 if(!rivals.length)return false;
 const sys=s.worlds[wid].sys,origin=surveyClosest16(s,surveyBases16(s,r),sys).sys??r.home;
 const arrival=s.turn+surveyLeg16(s,origin,sys,surveySpeed16(r)).total;
 return rivals.some(other=>other.eta<arrival||other.eta===arrival&&other.id<r.id)
}
function polNextSite(s,r){
 const origins=[...new Set(Object.keys(r.pops).map(id=>s.worlds[id].sys))].filter(sys=>!r.war||!blockadedRival14(s,r,sys));
 if(s.explore16)for(const id of explorePorts16(s,r))if(!origins.includes(id))origins.push(id);
 for(const id of courtPorts16(s,r))if(!origins.includes(id))origins.push(id);
 if(!origins.length)return null;
 const horizon=polRange(r.tech,r.race==='Lutrine')*1.5,canSail=r.tech.includes('colony')&&horizon>0;
 const level=polLevel(s);
 let best=null;
 for(const w of s.worlds){
  if(w.owner!==null||w.sys===5||w.id===r.skip||s.outposts.includes(w.id))continue;
  if((w.sys===0||w.sys===1)&&s.turn<(s.start==='Pre-Warp'?80:26)-4*level)continue;
  const star=s.stars[w.sys],occupied=star.worlds.some(k=>s.worlds[k].owner!==null);
  if(w.sys===0&&r.pact)continue;
  let d=Infinity;
  for(const i of origins)d=Math.min(d,s.stars[i].worm===w.sys?1:dist(s,i,w.sys));
  if(s.realm16&&!d&&!courtWorlds14(s,r,w.sys).length)d=1;
  if(!canSail&&d>0||d>horizon)continue;
  if(convoyRaceLost24(s,r,w.id))continue;
  const rock=r.race==='Virell',farm=r.race==='Orris'?1.5:r.race==='Orvete'?4:3;
  let score=(occupied?0:20)+w.max*.7+(rock?3:1.3)*w.ore+(rock?0:farm)*w.farm-(w.gravity==='Heavy'&&!rock&&r.race!=='Talve'?6:0)-d*1.5+(w.special?4:0)+(r.race==='Lutrine'&&['Ocean','Swamp'].includes(w.climate)?5:0);
  if(s.explore16?.[r.id]?.visited.includes(w.sys))score+=6;
  if(!best||score>best.score)best={id:w.id,d,score};
 }
 return best;
}
function rivalResearchPriorities24(s,r){
 const opening=['drive','fuel','colony','lab','factory'];
 const logistics=['range','speed','comm1','mine','university','range2','clone','soil','nano','neural','biosphere','range3'];
 const doctrine=cultureDoctrine18(s,r);
 const war=r.war||s.courts16.pairs.some(p=>p.war&&(p.a===r.id||p.b===r.id));
 const shortage=Object.keys(r.pops).some(wid=>{
  if(r.pops[wid]<2000)return false;
  const local=industryLocal17(s,r,+wid);
  return local.food<local.base.need
 });
 const security=['armor2','comm1','armor3','security','barracks','shield1','government'];
 const focus={
  security:['comm1','armor2','security'],
  science:['university','autolab','comm1'],
  commerce:['port','currency','comm1'],
  frontier:['range','outpost','speed'],
 }[doctrine]||[];
 return [...new Set([...opening,...(shortage?['farm','soil']:[]),...(war?security:[]),...focus,...logistics])]
}
function polResearch(s,r){
 const underway=r.project===null?null:sciField(r.project);
 if(underway&&r.rp<underway.cost&&!underway.keys.every(k=>r.tech.includes(k)))return;
 // Rivals follow the same ordered field catalogue. Their priorities are
 // tuned by race, with a shared basic route to travel, food and laboratories.
 const prefs=s.frontier24?rivalResearchPriorities24(s,r):
  ['drive','fuel','colony','lab','factory','range','speed','comm1','mine','university','range2','clone','soil','nano','neural','biosphere','range3'];
 const relay=rivalRelayResearch21(s,r)?sciField('portal'):null;
 if(relay)prefs.push('portal');
 const choices=[];
 const owned=new Set(r.tech),done=new Set(r.studied);
 for(const f of SCI_FIELDS){
  if(done.has(f.id)||f.keys.every(k=>owned.has(k))||choices[f.area])continue;
  choices[f.area]=f;
 }
 const available=choices.filter(Boolean);
 if(!available.length){r.project=null;r.rp=0;return}
 let project=available.find(f=>f.id===r.project);
 if(!project){
  const score=f=>{
   const i=prefs.findIndex(k=>f.keys.includes(k)&&!owned.has(k));
   const factor=(f.area===POL_COURT13[r.race][2] ? .66 : 1)*(1+((r.id*13+f.area*17+s.seed)%11)/45);
   return i>=0?i:relay&&f.area===relay.area&&f.tier<=relay.tier?20+f.tier:f.cost*factor+30;
  };
  project=available.reduce((a,b)=>score(a)<=score(b)?a:b);r.project=project.id;
 }
 if(r.rp<project.cost)return;
 const list=project.keys.filter(k=>!owned.has(k));
 const preferred=prefs.find(k=>list.includes(k));
 const chosen=r.race==='Senovar'?list[(s.seed+r.id+r.studied.length*13)%list.length]:preferred||list[(s.seed+project.tier+r.id)%list.length];
 const keys=r.race==='Aeclan'||project.general?list:[chosen];
 for(const k of keys)polLearn(r,k);
 r.studied.push(project.id);r.project=null;r.rp=0;
}
function polAdvanceRival(s,r){
 const owned=Object.keys(r.pops),level=polLevel(s);
 const pace=[.55,.78,1,1.25,1.55][level];
 let people=0,blocked=0;
 if(!s.epoch17){
 for(const id of owned){
  const limit=s.worlds[id].max*1000,p=r.pops[id];
  r.pops[id]=Math.min(limit,p+Math.floor(Math.sqrt(Math.max(0,1.7*p*(limit-p)/limit))*Math.sqrt(pace))+(r.tech.includes('clone')?20:0));
  people+=r.pops[id];
  if(r.war&&blockadedRival14(s,r,s.worlds[id].sys))blocked+=r.pops[id];
 }
 const bonus=polIncome(s,r,true);
 r.bc=Math.max(0,r.bc+Math.floor(people/2500)+bonus.bc);
 const rp=3+Math.floor(people/2000)+Number(r.tech.includes('lab'))*5+Number(r.tech.includes('university'))*10+Number(r.tech.includes('autolab'))*30;
 r.rp+=Math.max(1,Math.floor(rp*pace*(r.race==='Aeclan'?1.25:1)))+bonus.rp;
 }
 polResearch(s,r);
 if(r.met){
  if(s.turn===r.truceUntil)polLog(s,r,'Ceasefire expired','Peace continues. Either side may now end the peace by declaring war.');
  if(s.balance19&&s.turn>r.firstContact&&(s.turn-r.firstContact)%12===0&&r.pact&&!r.ally&&confidence19(s,r).ratio<.35&&years19(s,r)<35&&cultureDoctrine18(s,r)!=='commerce'&&s.colonies.length>=3&&surveyHash15(s.seed,r.id*27+s.turn)%100<23){
   r.pact=false;polLog(s,r,'Pact not renewed',r.person+' questions our ability to protect the frontier. Trade and research continue. A new pact requires stronger commitments.')
  }
  if((s.turn-r.firstContact)%5===0)r.base=polBound(r.base+Number(r.trade!==null)+Number(r.research!==null)+Number(r.pact)+Number(r.ally));
  if(r.request&&s.turn>=r.request.expires){
   r.base=polBound(r.base-4);polLog(s,r,'An unanswered message',r.person+' withdraws the request for '+TECHS[r.request.key].name+'.');r.request=null;
  }
  for(const k of ['trade','research'])if(r[k]!==null&&s.turn===r[k]+5)polLog(s,r,k==='trade'?'Ports open':'Research link established','Our initial costs are paid. The '+k+' treaty now contributes to both empires.');
 }
 const industrial=s.epoch17?0:6+Math.floor(people/1500)+Number(r.tech.includes('factory'))*5+Number(r.tech.includes('mine'))*10+Math.min(30,(owned.length-1)*3);
 if(!s.epoch17){
 // Older charts retain their pooled economy. Apportion output by population before
 // applying the 50% loss only to colonies under this empire's blockade.
 const output=industrial*pace*(r.race==='Senovar'?1.15:1)*(1-.5*blocked/people);
 r.production=Math.min(1000,r.production+Math.max(1,Math.floor(output)));
 }
 if(r.target!==null){
  const w=s.worlds[r.target],star=s.stars[w.sys];
  if(w.owner!==null||s.outposts?.includes(w.id)){
   if(star.known&&r.met)polLog(s,r,'Landfall cancelled','Their emigrants found '+w.name+' occupied and are seeking another world.',w.sys);
   if(w.owner==='me'&&r.met&&!r.ally)r.base=polBound(r.base-5);
   r.target=null;r.eta=0;r.ready=s.turn+2;
   if(!s.frontier24)r.production=125;
  }else if(s.turn>=r.eta){
   w.owner=r.id;r.pops[w.id]=1000;syncIndustry17(s);rivalFind15(s,r,w);r.target=null;r.eta=0;r.skip=null;r.ready=s.turn+6;
   if(r.ally)star.known=true;
   if(star.known&&(!s.realm16||r.met))polLog(s,r,'New colony',r.person+' confirms a landing on '+w.name+'.',w.sys)
  }
 }
 if(r.target===null&&s.turn>=r.ready&&r.production>=(s.epoch17?90:200)&&r.bc>=12&&(!s.epoch17||industryYard17(s,r)!==null)){
  let pick=polNextSite(s,r);
  if(!pick){r.ready=s.turn+4;return}
  if(s.epoch17){
   pick=industryExpedition17(s,r,pick);
   if(!pick.ready){r.ready=s.turn+(industryRate17(s,r)>12?1:3);return}
  }else if(r.production<(pick.d?500:200)){r.ready=s.turn+Math.min(4,Math.ceil((500-r.production)/(industrial*pace*1.15)));return}
  const speed=r.tech.includes('speed5')?7:r.tech.includes('speed4')?6:r.tech.includes('speed3')?5:r.tech.includes('speed2')?4:r.tech.includes('speed')?3:2;
  r.target=pick.id;r.departed=s.turn;r.eta=s.turn+(s.explore16?exploreEta16(s,r,pick.id,speed):Math.max(1,Math.ceil(pick.d/(r.race==='Lutrine'?(r.tech.includes('drive')?speed+2:1):speed))));r.production-=s.epoch17?pick.pp:pick.d?500:200;r.bc-=12+(s.epoch17?pick.buy:0);
  const w=s.worlds[pick.id];
  if(s.stars[w.sys].known)logEvent(s,r.met?r.name+' · Colony ship sighted':'An unknown vessel','An expedition is bound for '+w.name+'. Arrival in '+(r.eta-s.turn)+' turn(s).',w.sys,'contact')
 }
}
function polSystems(s){return s.stars.filter(st=>st.worlds.some(i=>s.worlds[i].owner!==null)).length}
function polSeatName(s,id){return id==='me'?(s.custom?empireName13(s):s.race)+' delegation':s.rivals[id].name}
function polSeats(s){
 const seat=(id,n)=>({id,pop:n,votes:Math.max(1,Math.ceil(Math.floor(n/1000)/10))});
 return [seat('me',s.colonies.reduce((n,c)=>n+c.pop,0)+(s.transfers?.length||0)*1000),...s.rivals.filter(r=>!r.eliminated16).map(r=>seat(r.id,Object.values(r.pops).reduce((a,b)=>a+b,0)))].sort((a,b)=>b.votes-a.votes||b.pop-a.pop);
}
function councilTally(ourVotes,otherVotes,abstainingVotes){
 const total=ourVotes+otherVotes+abstainingVotes,threshold=Math.ceil(total*2/3);
 return {total,threshold,winner:ourVotes>=threshold?'me':otherVotes>=threshold?'other':null};
}
function councilRecess22(s,id){
 const ballot=s.council.previous;
 if(ballot?.accepted!==false||!ballot.ballot.some(row=>row.id===id&&row.choice===ballot.winner))return 0;
 return Math.max(0,ballot.turn+12-s.turn);
}
function councilMandate22(s,r){
 const blocked=reason=>({score:-100,reason});
 if(!r.met||r.war)return blocked('Peaceful diplomatic contact is required.');
 if(councilRecess22(s,r.id))return blocked('This delegation is observing the election recess.');
 if(!r.pact)return blocked('Maintain a non-aggression pact.');
 const age=years19(s,r);
 if(age<18)return blocked('Maintain both trade and research for '+(18-age)+' more turn'+(age===17?'':'s')+'.');
 const standing=polStatus(s,r);
 if(standing<25)return blocked('Improve relations to at least +25.');
 const proof=s.culture18[r.id].proof;
 const programme=proof&&s.turn-proof.turn<=24&&cultureRequirements18(s,r,proof.kind)?proof.kind:null;
 const protection=confidence19(s,r).ratio;
 if(!programme&&!(r.ally&&protection>=.75))return blocked('Complete a state visit or back an alliance with sufficient fleet protection.');
 const rivals=s.rivals.filter(ally=>ally.id!==r.id&&ally.ally);
 if(rivals.some(ally=>courtPair16(s,r.id,ally.id)?.war))return blocked('One of our allies is at war with this delegation.');
 const competing=rivals.filter(ally=>!courtPair16(s,r.id,ally.id)?.ally).length;
 const trust=Math.min(34,Math.floor(standing*.38));
 const civic=programme?(programme===cultureDoctrine18(s,r)?13:9):0;
 const score=trust+(r.ally?23:7)+Math.min(18,Math.floor(age/3))+civic+Math.round(20*protection)-Math.min(22,competing*5);
 return {score,reason:''};
}
function councilVote22(s,id,a,b,mandate=null){
 const r=s.rivals[id];
 const score=k=>k==='me'?(mandate||councilMandate22(s,r)).score:delegateScore19(s,id,k);
 const x=score(a),y=score(b);
 const need=73+(r.race==='Osseth'?6:0)+(cultureDoctrine18(s,r)==='security'?5:0);
 return Math.max(x,y)<need||Math.abs(x-y)<10?null:x>y?a:b;
}
function polBallot(s){
 const seats=polSeats(s),nominees=seats.slice(0,2).map(x=>x.id);
 const ballot=seats.map(row=>{
  const id=row.id;
  if(id==='me')return {...row,choice:null};
  if(nominees.includes(id))return {...row,choice:id};
  if(s.frontier22)return {...row,choice:councilVote22(s,id,...nominees)};
  if(s.balance19)return {...row,choice:vote19(s,id,...nominees)};
  if(s.horizon18&&nominees.includes('me')&&cultureEndorsement18(s,s.rivals[id],true))return {...row,choice:'me'};
  const r=s.rivals[id],standing=r.met?polStatus(s,r):0;
  const score=k=>k==='me'?standing+(r.ally?25:0):12+((id*37+k*19+s.council.meetings*11+s.seed)%35)+courtVote16(s,id,k);
  const [a,b]=nominees,da=score(a),db=score(b);
  return {...row,choice:Math.max(da,db)<23||Math.abs(da-db)<6?null:da>db?a:b};
 });
 return {turn:s.turn,nominees,ballot,decided:false};
}
function castVote(s,choice){
 const p=s.council.pending;
 if(s.over||!p||p.decided||choice!==null&&!p.nominees.includes(choice))return false;
 p.ballot.find(x=>x.id==='me').choice=choice;p.decided=true;
 const sum=k=>p.ballot.reduce((n,x)=>n+(x.choice===k?x.votes:0),0);
 const [a,b]=p.nominees;
 const t=councilTally(sum(a),sum(b),sum(null));
 p.winner=t.winner==='me'?a:t.winner==='other'?b:null;
 p.votes=[sum(a),sum(b),sum(null)];p.threshold=t.threshold;p.total=t.total;
 if(p.winner!==null&&p.winner!=='me'){
  logEvent(s,'A rival wins the election',polSeatName(s,p.winner)+' received the required two-thirds majority. The Council awaits your response.',null,'council');return true;
 }
 if(p.winner==='me')s.over={title:'Elected ruler of the galaxy',text:'The Systems Assembly entrusts the galaxy to your people. Your delegation secured '+sum('me')+' of '+t.total+' votes. Across the settled stars, the old borders open.'};
 logEvent(s,s.over?.title||'No candidate elected',s.over?.text||'The Council adjourns for twenty turns. Population growth and relations may change the next ballot.',null,'council');
 s.council.previous=p;s.council.pending=null;s.council.next=s.turn+20;return true;
}
function resolveCouncil(s,accept){
 const pp16=portList16(s);
 const p=s.council.pending;
 if(!p?.decided||s.over||p.winner===null||p.winner==='me'||typeof accept!=='boolean')return false;
 const name=polSeatName(s,p.winner);
 if(accept)s.over={title:'A new galactic government',text:'You recognise the result. '+name+' will lead the new government. Your independent reign has ended.'};
 else for(const r of s.rivals)if(r.id===p.winner||p.ballot.some(row=>row.id===r.id&&row.choice===p.winner)){
  delete r.tribute15;r.ally=false;r.pact=false;r.trade=null;r.research=null;r.base=polBound(r.base-35);
  if(s.frontier22){
   r.invite=null;cultureCut18(s,r,false,true);
  }
 }
 recallFleet16(s,pp16);p.accepted=accept;s.council.previous=p;s.council.pending=null;s.council.next=s.turn+20;
 logEvent(s,accept?s.over.title:'Independence declared',accept?s.over.text:'The winning bloc ends its agreements with you.'+(s.frontier22?' It will resume treaty talks in twelve turns.':'')+' The Council will meet again in twenty turns.',null,'council');return true;
}
function advancePolitics(s){
 if(s.epoch17)advanceLeader17(s);else{
 for(const o of s.officers){
  const d=polCaptains[o.id];
  if(!o.hired&&s.turn===d[4])logEvent(s,'A new ship officer',d[0]+' is available in Leaders. Hiring costs '+polFee13(s,d[2])+' BC.',null,'leader');
  if(o.ship===null)continue;
  const ship=polBerth(s,o.ship);
  if(!ship){polReleaseOfficer(s,o.ship);continue}
  if(o.arrival===s.turn)logEvent(s,d[0]+' joins the crew','The officer is now serving on '+ship.name+'.',null,'leader');
  if(o.arrival<s.turn&&s.ships.includes(ship)&&++o.xp===100)logEvent(s,d[0]+' promoted','The officer now contributes two command points while on duty.',null,'leader');
 }
 for(const l of s.leaders){
  const d=polLeaders[l.id];
  if(l.hired){
   if(l.sys!==null&&l.arrival<s.turn){
    l.xp++;
    if(l.xp<=200&&l.xp%50===0)logEvent(s,d[0]+' promoted','The governor has completed '+l.xp+' turns in office. The '+d[2].toLowerCase()+' bonus has increased.',l.sys,'leader');
   }
   if(l.arrival===s.turn)logEvent(s,d[0]+' takes office','The '+d[2].toLowerCase()+' has arrived at '+s.stars[l.sys].name+'.',l.sys,'leader');
  }else{
   if(s.turn>l.until){l.available=s.turn+36+l.id*2;l.until=l.available+29}
   if(s.turn===l.available)logEvent(s,d[0]+' seeks a post',d[2]+' available for 30 turns. Hiring fee '+polFee13(s,d[3])+' BC.',null,'leader');
  }
 }
 }
 if(s.epoch17)advanceIndustry17(s);
 for(const r of s.rivals){if(r.eliminated16)continue;polAdvanceRival(s,r);if(!s.epoch17)polEspionage(s,r)}
 if(s.rivals.filter(r=>!r.eliminated16).length>=2&&!s.council.pending&&s.turn>=s.council.next&&polSystems(s)>=Math.ceil(s.stars.length*2/3)){
  s.council.meetings++;s.council.pending=polBallot(s);
  logEvent(s,'The Systems Assembly convenes','The two largest delegations have been nominated. Cast your votes or abstain in the Council chamber.',null,'council');
 }
 polEmbassies13(s);
}
function validPolitics(s){
 try{
  const int=Number.isSafeInteger, num=n=>int(n)&&n>=0, known=k=>typeof k==='string'&&Object.hasOwn(TECHS,k);
  const empire=id=>int(id)&&id>=0&&id<s.rivals.length, member=id=>id==='me'||empire(id);
  if(!s.council||!num(s.council.meetings)||!num(s.council.next)||!Array.isArray(s.leaders)||s.leaders.length!==polLeaders.length||s.rivals.length!==s.opponents||s.opponents<1||s.opponents>7||!polDifficulty.includes(s.difficulty))return false;
  if(!s.spies||!num(s.spies.home)||!Array.isArray(s.spies.foreign)||s.spies.foreign.length!==s.rivals.length||!s.spies.foreign.every(num)||polSpyCount(s)>10000000)return false;
  if(s.rivals.length<2&&(s.council.pending||s.council.previous||s.council.meetings))return false;
  if(s.nextDispatch!==undefined&&(!num(s.nextDispatch)||s.nextDispatch>s.turn+10)||s.rivals.filter(r=>r.invite).length>1)return false;
  const assigned=new Set();
  if(!Array.isArray(s.officers)||s.officers.length!==polCaptains.length||s.officers.some((o,id)=>{
   if(o.id!==id||typeof o.hired!=='boolean'||!num(o.xp)||o.xp>s.turn||!num(o.arrival)||o.arrival>s.turn+5)return true;
   if(o.ship===null)return o.arrival!==0;
   if(!o.hired||!num(o.ship)||assigned.has(o.ship)||polBerth(s,o.ship)?.type!=='scout')return true;
   assigned.add(o.ship);return false;
  }))return false;
  const posts=new Set();
  if(s.leaders.filter(l=>l.hired).length>4||s.leaders.some((l,id)=>{
   if(id!==l.id||typeof l.hired!=='boolean'||![l.available,l.until,l.arrival,l.xp].every(num)||l.xp>s.turn||l.until<l.available)return true;
   if(l.sys===null)return l.arrival!==0;
   if(!l.hired||!num(l.sys)||!s.stars[l.sys]||posts.has(l.sys)||!s.colonies.some(c=>s.worlds[c.id].sys===l.sys))return true;
   posts.add(l.sys);return false;
  }))return false;
  for(const [id,r] of s.rivals.entries()){
   const [name,race,person,color,temperament,greeting]=polCourts[polWho(s,id)];
   if(!validTerms15(s,r))return false;
   if(r.war!==undefined&&typeof r.war!=='boolean'||r.warSince!==undefined&&(!num(r.warSince)||r.warSince>s.turn)||r.truceUntil!==undefined&&(!num(r.truceUntil)||r.truceUntil>s.turn+10))return false;
   if(r.sharedSince!==undefined&&(!num(r.sharedSince)||!r.sharedSince||r.sharedSince>s.turn||!r.met))return false;
   if(r.war?(!r.warSince||!r.firstContact||r.warSince<r.firstContact||r.ally||r.pact||r.trade!==null||r.research!==null||r.invite||r.request||r.truceUntil):r.warSince)return false;
   if(r.truceUntil&&(!r.firstContact||r.truceUntil<r.firstContact+12))return false;
   if(r.temperament!==temperament||r.greeting!==greeting||![r.spent,r.lastTalk,r.rest,r.nextIntel].every(num)||r.spent>3||r.lastTalk>s.turn||r.rest>s.turn+3||r.firstContact>s.turn)return false;
   if(!r.met&&(s.spies.foreign[id]||r.ally||r.pact||r.request||r.trade!==null||r.research!==null)||r.ally&&!r.pact)return false;
   if(!Array.isArray(r.studied)||r.studied.length>SCI_FIELDS.length||!r.studied.every(k=>SCI_FIELDS.some(f=>f.id===k))||new Set(r.studied).size!==r.studied.length||r.project!==null&&!SCI_FIELDS.some(f=>f.id===r.project))return false;
   if(r.id!==id||r.name!==name||r.race!==race||r.person!==person||r.color!==color||r.home!==polHome(s,id)||!int(r.base)||Math.abs(r.base)>100)return false;
   if(![r.met,r.ally,r.pact].every(v=>typeof v==='boolean')||![r.bc,r.rp,r.production,r.ready,r.eta,r.gift,r.nextAsk,r.exchange,r.firstContact].every(num))return false;
   if([r.trade,r.research].some(t=>t!==null&&(!int(t)||t<1||t>s.turn))||!Array.isArray(r.tech)||!r.tech.every(known)||new Set(r.tech).size!==r.tech.length)return false;
   if(r.request!==null&&(!known(r.request.key)||!num(r.request.expires)||r.request.expires<=s.turn||r.request.expires>s.turn+8||!polOffers(s,r).includes(r.request.key)))return false;
   if(r.nextInvite!==undefined&&(!num(r.nextInvite)||r.nextInvite>s.turn+32))return false;
   if(r.lastInvite!==undefined&&(typeof r.lastInvite!=='string'||!Object.hasOwn(POL_KINDS13,r.lastInvite)))return false;
   if(r.invite!=null){
    const {kind,issued,expires}=r.invite;
    if(!r.met||r.request||polClosed13(s)||!num(issued)||issued<r.firstContact||issued>s.turn||expires!==issued+8||expires<=s.turn||typeof kind!=='string'||!Object.hasOwn(POL_KINDS13,kind)||r.lastInvite!==kind||r.nextInvite!==issued+32||r[kind]!==null&&r[kind]!==false)return false;
   }
   if([r.skip,r.target].some(i=>i!==null&&(!num(i)||!s.worlds[i]))||r.departed!==null&&(!num(r.departed)||r.departed>s.turn)||r.target!==null&&r.eta<=s.turn)return false;
   if(typeof r.pops!=='object'||(!Object.keys(r.pops).length)!==!!r.eliminated16||Object.entries(r.pops).some(([key,p])=>s.worlds[key]?.owner!==id||String(+key)!==key||!int(p)||p<1000||p>1000*s.worlds[key].max))return false;
  }
  if(s.worlds.some(w=>w.owner!==null&&w.owner!=='me'&&(!empire(w.owner)||!s.rivals[w.owner].pops[w.id])))return false;
  for(const p of [s.council.pending,s.council.previous]){
   if(p===null)continue;
   if(!num(p.turn)||p.turn>s.turn||typeof p.decided!=='boolean'||!Array.isArray(p.nominees)||p.nominees.length!==2||!p.nominees.every(member)||new Set(p.nominees).size!==2)return false;
   if(!Array.isArray(p.ballot)||p.ballot.length!==1+s.rivals.filter(r=>!r.eliminated16||r.eliminated16>=p.turn&&p!==s.council.pending).length||new Set(p.ballot.map(row=>row.id)).size!==p.ballot.length||p.ballot.some(row=>!member(row.id)||!num(row.pop)||!num(row.votes)||(row.choice!==null&&!p.nominees.includes(row.choice))))return false;
   if(p.decided&&(!Array.isArray(p.votes)||p.votes.length!==3||!p.votes.every(num)||p.winner!==null&&!p.nominees.includes(p.winner)))return false;
   if(p===s.council.pending&&p.decided&&!empire(p.winner))return false;
  }
  return true;
 }catch{return false}
}

// Chapter 11 audiences. A grant covers the conceding empire's entire holding
// in one star system. Prices, friction, delays and duration are game tuning.
function sharedSystems14(s,r){
 const sys=new Set(Object.keys(r.pops).map(wid=>s.worlds[wid].sys));
 return [...new Set(s.colonies.map(c=>s.worlds[c.id].sys).filter(i=>sys.has(i)))];
}
function borderPressure14(s,r){
 if(!r.met||r.war||r.pact||!r.sharedSince)return 0;
 return Math.min(15,sharedSystems14(s,r).length*Math.min(5,Math.floor((s.turn-r.sharedSince)/4)));
}
function truceLeft14(s,r){return Math.max(0,(r.truceUntil||0)-s.turn)}
function diplomaticIssue14(s,r){
 if(!r||s.rivals[r.id]!==r||!r.met)return 'Diplomatic contact required';
 if(!polAllow(s,r.id))return 'Finish the current session first';
 return '';
}
function warIssue14(s,r){
 return diplomaticIssue14(s,r)||(r.war?'Already at war':truceLeft14(s,r)?'Ceasefire · '+truceLeft14(s,r)+' turns left':'');
}
function declareWar14(s,r,byRival=false,front=false){
 if(warIssue14(s,r))return false;
 const pp16=portList16(s);
 const broken=r.ally?'alliance':r.pact?'non-aggression pact':'';
 if(byRival&&(!r.patrol.notice||demandReason14(s,r,r.patrol.notice.sys)))return false;
 r.base=Math.min(r.base,r.ally?-95:r.pact?-80:-60);
 const claim=byRival?r.patrol.notice.sys:null;
 delete r.patrol.notice;r.patrol.nextClaim=s.turn+24;
 delete r.tribute15;r.war=true;r.warSince=s.turn;r.truceUntil=0;
 r.ally=r.pact=false;r.trade=r.research=r.invite=r.request=null;
 r.spent=r.rest=0;
 if(s.epoch17){const d=s.envoy17[r.id];d.appeal=d.halt=0;d.mutual=false}
 if(s.horizon18){cultureCut18(s,r,!byRival,true);if(!byRival&&broken)cultureRecord18(s,r,'betrayal')}
 borderWar14(s,r);courtWar16(s,r);recallFleet16(s,pp16);
 if(front)logEvent(s,r.race+' declares war','The frontier claim has become an open conflict. Trade and research have stopped.',s.worlds[s.balance19.warning.wid].sys,'border');
 else if(byRival)logEvent(s,r.race+' declares war','The dispute at '+s.stars[claim].name+' has ended in war. Our agreements are void. Their ambassador will reopen peace talks in two turns.',claim,'border');
 else polLog(s,r,'War declared',(broken?'Breaking our '+broken+' has deepened their hostility. ':'')+'Treaties and refuelling rights have ended. Their delegation will hear peace terms in two turns.');
 return true;
}
function grantWorlds14(s,r,wid){
 if(!Number.isInteger(wid)||s.worlds[wid]?.owner!==r.id)return [];
 const sys=s.worlds[wid].sys;
 if(sys===5||sys===r.home||!s.stars[sys].known)return [];
 return s.stars[sys].worlds.filter(i=>s.worlds[i].owner===r.id&&r.pops[i]);
}
function grantIssue14(s,r,wid){
 if(!grantWorlds14(s,r,wid).length)return 'Select a charted system outside their capital';
 if(!canAccept14(s,r,wid))return 'Your empire cannot accommodate every colony here';
 return '';
}
function peaceConcessionIssue20(s,r,wid){
 if(s.turn-r.warSince<6)return 'Territorial terms open six turns into the war';
 const system=s.worlds[wid].sys;
 const fleet=orbit11(s,system).ships.filter(f=>f.design.groups.some(g=>g.qty>0));
 const holdings=grantWorlds14(s,r,wid);
 const rating=fleet.reduce((n,f)=>n+dockRating(f),0);
 const required=8+2*polLevel(s)+2*(holdings.length-1);
 if(rating<required)return 'Keep an armed fleet rated at least '+required+' in this orbit';
 const occupied=(s.realm16?.provinces||[])
  .filter(p=>p.former===r.id&&p.since>=r.warSince&&s.worlds[p.wid]?.owner==='me')
  .map(p=>colonyAt(s,p.wid));
 if(!occupied.length)return 'Capture and hold a colony from this government during the current war';
 const residents=holdings.reduce((n,id)=>n+r.pops[id],0);
 const occupiedResidents=occupied.reduce((n,c)=>n+c.pop,0);
 return residents>occupiedResidents?'Their holding has more residents than the colonies you have taken in this war':'';
}
function peaceQuote14(s,r,wid=null){
 const issue=diplomaticIssue14(s,r);
 if(issue||!r.war)return {cost:0,reason:issue||'Already at peace'};
 const age=s.turn-r.warSince;
 if(age<2)return {cost:0,reason:'Peace talks open in '+(2-age)+(age===1?' turn':' turns')};
 if(wid!==null){
  const reason=grantIssue14(s,r,wid);
  if(reason)return {cost:0,reason};
  if(!blockadedRival14(s,r,s.worlds[wid].sys))return {cost:0,reason:'They will only cede a blockaded system'};
  if(s.generation20){
   const terms=peaceConcessionIssue20(s,r,wid);
   if(terms)return {cost:0,reason:terms};
  }
  return {cost:0,reason:''};
 }
 return {cost:Math.max(0,(12-age)*5),reason:''};
}
function acceptPeace14(s,r,wid=null){
 const {cost,reason}=peaceQuote14(s,r,wid);
 if(reason||s.bc<cost)return false;
 const sys=wid===null?null:s.worlds[wid].sys;
 if(wid!==null&&!acceptColony14(s,r,wid))return false;
 s.bc-=cost;r.bc+=cost;
 r.war=false;r.warSince=0;r.truceUntil=s.turn+10;
 r.base=Math.max(-45,r.base+45);r.nextInvite=s.turn+8;r.nextAsk=s.turn+15;
 if(s.horizon18)cultureRecord18(s,r,'peace');
 borderPeace14(s,r);
 const terms=sys!==null?'They cede their colonies at '+s.stars[sys].name+'. ':cost?'We paid '+cost+' BC. ':'No payment changed hands. ';
 polLog(s,r,'Peace signed',terms+'Blockades are lifted. The ceasefire holds for ten turns. Former treaties must be renegotiated.',sys);
 return true;
}
function colonyQuote14(s,r,wid,tech=null){
 const no=reason=>({cost:0,price:0,credit:0,reason});
 const reason=diplomaticIssue14(s,r);
 if(reason)return no(reason);
 if(s.generation20)return no('Populated systems require a settlement backed by the outcome of a war');
 if(r.war)return no('Negotiate peace first');
 if(polClosed13(s))return no('The Repulsive trait prevents a purchase');
 const unavailable=grantIssue14(s,r,wid);
 if(unavailable)return no(unavailable);
 if(tech!==null&&!polOffers(s,r).includes(tech))return no('They no longer need that advance');
 const worlds=grantWorlds14(s,r,wid);
 const standing=polStatus(s,r);
 const value=worlds.reduce((a,i)=>a+35+Math.ceil(r.pops[i]/1000)*12+3*s.worlds[i].max+5*s.worlds[i].ore,0);
 const price=Math.ceil(value*(1+.04*(polLevel(s)-2)-Math.max(0,standing)/400));
 const credit=tech===null?0:Math.min(Math.floor(.75*price),Math.ceil(TECHS[tech].cost*(TECHS[tech].area===POL_COURT13[r.race][2]?.7:.5)));
 const wait=polFatigue(s,r);
 const hold=standing<0?'Reach neutral relations (0) with a gift or treaty':wait?'Delegation returns in '+wait+' turns':s.turn<r.exchange?'Return next turn for another exchange':'';
 return {price,credit,cost:price-credit,reason:hold};
}
function buyColony14(s,r,wid,tech=null){
 const {cost,reason}=colonyQuote14(s,r,wid,tech);
 if(reason||s.bc<cost||!acceptColony14(s,r,wid))return false;
 s.bc-=cost;r.bc+=cost;
 if(tech!==null)polLearn(r,tech);
 r.exchange=s.turn+1;polChange13(s,r,2);polTalk(s,r);
 const sys=s.worlds[wid].sys;
 polLog(s,r,'System ceded',r.person+' has transferred all their colonies at '+s.stars[sys].name+' for '+cost+' BC'+(tech!==null?' and a copy of '+sciName(s,tech):'')+'.',sys);
 return true;
}

// Manual pp. 45, 148–152. The agreement rate is signed from our treasury's
// point of view. A half BC times an integer percentage is a multiple of 1/200
// BC. Keep that fraction until a whole credit can change hands. Nothing is
// transferred by looking at the forecast or entering an audience.
function polTributeIncome15(s,r){
 return Math.max(0,Math.floor(Object.values(r.pops).reduce((n,p)=>n+p,0)/2500)+polIncome(s,r,true).bc)
}
function polDue15(s,r,rate,remainder,net){
 const incoming=rate>0,base=incoming?polTributeIncome15(s,r):Math.max(0,net);
 const units=remainder+Math.round(2*base)*Math.abs(rate);
 const amount=Math.floor(units/200);
 return {id:r.id,base,amount:incoming?Math.min(amount,r.bc):amount?-amount:0,remainder:units%200}
}
function polApplyTribute15(s,foreign,net){
 if(!s.rivals?.some(r=>r.tribute15))return;
 const rows=[];
 for(const r of s.rivals){
  if(!r.met||r.war||!r.tribute15)continue;
  const t=r.tribute15;
  rows.push(polDue15(s,r,t.rate,t.remainder,net))
 }
 foreign.payments15=rows;
 foreign.tribute15=rows.reduce((sum,row)=>sum+row.amount,0);
 foreign.bc+=foreign.tribute15
}
function polSettleTribute15(s,foreign){
 if(!foreign?.payments15)return;
 for(const row of foreign.payments15){
  const r=s.rivals[row.id],t=r.tribute15;
  if(!t)continue;
  r.bc-=row.amount;t.remainder=row.remainder;
  // Record the first payment and thereafter only the running total, so small
  // recurring transfers never fill the player's turn report.
  if(!t.paid&&row.amount)polLog(s,r,'First tribute payment',(row.amount>0?'Their treasury paid us ':'We paid them ')+Math.abs(row.amount)+' BC. Future transfers appear in the treasury and the embassy.');
  const prev=t.paid;t.paid+=Math.abs(row.amount);
  if(row.amount<0&&Math.floor(t.paid/5)>Math.floor(prev/5))polChange13(s,r,1)
 }
}
function polTributeQuote15(s,r,rate){
 const bad=reason=>({reason,score:0,need:0});
 if(!r||s.rivals[r.id]!==r||!polAllow(s,r.id))return bad('No audience available');
 if(![-10,-5,5,10].includes(rate))return bad('Choose 5% or 10%');
 if(r.war)return bad('At war');
 if(r.tribute15)return bad('One tribute agreement per empire');
 if(s.turn<(r.tributeAfter15||0))return bad('New agreement available on turn '+r.tributeAfter15);
 if(polFatigue(s,r))return bad('The ambassador is resting');
 if(rate<0)return bad('');
 if(polClosed13(s))return bad('The Repulsive trait prevents demands');
 // Leverage is an adaptation. Population, commissioned ships, relations and
 // difficulty influence the offer. An unfavourable quote is free to inspect.
 const ours=s.colonies.reduce((n,c)=>n+c.pop,0),theirs=Object.values(r.pops).reduce((n,p)=>n+p,0);
 const size=Math.max(-24,Math.min(30,Math.floor(18*Math.log2(ours/theirs))));
 const weight=polInfluence(s)*3+size;
 const score=polStatus(s,r)+weight,need=(rate===5?25:60)+4*(polLevel(s)-2);
 return {reason:score<need?'Their ruler declines this rate':'',score,need}
}
function polGiftIssue15(s,r,kind,value){
 if(!r||s.rivals[r.id]!==r||!polAllow(s,r.id))return 'No audience available';
 if(r.war)return 'At war';
 if(polFatigue(s,r))return 'The ambassador is resting';
 if(s.turn<r.gift)return 'Gifts resume on turn '+r.gift;
 if(kind==='giftCash')return ![25,50,100].includes(value)?'Choose an amount':s.bc<value?'Insufficient funds':'';
 if(kind==='giftTech')return polOffers(s,r).includes(value)?'':'Choose a discovery they lack';
 return 'Unknown gift'
}
function polGiftEffect15(s,kind,value){
 const base=kind==='giftCash'?(value===25?10:value===50?15:22):Math.min(24,8+Math.floor((TECHS[value]?.cost||0)/100));
 return polEffect13(s,base)
}
function polOffer15(s,r,kind,value){
 if(!r||s.rivals[r.id]!==r||!polAllow(s,r.id)||r.war)return false;
 if(kind==='endTribute'){
  if(!r.tribute15)return false;
  const rate=r.tribute15.rate;
  delete r.tribute15;r.tributeAfter15=s.turn+5;
  if(rate<0)polChange13(s,r,-8);
  polLog(s,r,'Tribute ended','The '+Math.abs(rate)+'% agreement has ended. No further credits are due. Other treaties remain in force.');
  return true
 }
 if(kind==='offerTribute'||kind==='demandTribute'){
  if(![5,10].includes(value))return false;
  const rate=kind==='offerTribute'?-value:value;
  if(polTributeQuote15(s,r,rate).reason)return false;
  r.tribute15={rate,since:s.turn,paid:0,remainder:0};
  // A promise alone earns no standing. Only settled payments improve the
  // recipient's opinion, so signing and cancelling cannot create influence.
  if(rate>0)polChange13(s,r,rate===10?-12:-6);
  polTalk(s,r);
  polLog(s,r,'Tribute agreed',(rate>0?'Their government will pay us ':'Our government will pay them ')+value+'% of positive income each turn. Fractional credits carry forward.');
  return true
 }
 if(polGiftIssue15(s,r,kind,value))return false;
 if(kind==='giftCash'){s.bc-=value;r.bc+=value}
 else {polLearn(r,value);if(s.horizon18)cultureRecord18(s,r,'gift')}
 r.gift=s.turn+10;
 const gain=polGiftEffect15(s,kind,value),before=r.base;
 r.base=polBound(r.base+gain);polTalk(s,r);
 polLog(s,r,'Gift received',r.person+' accepts '+(kind==='giftCash'?value+' BC':'a copy of '+sciName(s,value))+'. Relations rise by '+(r.base-before)+'.');
 return true
}
function validTerms15(s,r){
 const n=Number.isSafeInteger,t=r.tribute15;
 if(r.tributeAfter15!==undefined&&(!n(r.tributeAfter15)||r.tributeAfter15<1||r.tributeAfter15>s.turn+5))return false;
 if(t!==undefined&&(!r.met||r.war||!t||Array.isArray(t)||typeof t!=='object'||Object.keys(t).length!==4||![-10,-5,5,10].includes(t.rate)||
    !n(t.since)||t.since<Math.max(1,r.firstContact,r.tributeAfter15||0)||t.since>s.turn||!n(t.paid)||t.paid<0||
    !n(t.remainder)||t.remainder<0||t.remainder>=200||t.remainder%Math.abs(t.rate)||t.since===s.turn&&(t.paid||t.remainder)))return false;
 if(r.mission15!==undefined&&(!r.met||!s.spies.foreign[r.id]||!['espionage','sabotage','hide'].includes(r.mission15)))return false;
 return true
}
function spyMission15(s,id){return s.rivals[id]?.mission15||'espionage'}
function setMission15(s,id,mode){
 if(!polAllow(s,id)||!s.spies.foreign[id]||!['espionage','sabotage','hide'].includes(mode)||spyMission15(s,id)===mode)return false;
 if(s.epoch17)s.envoy17[id].focus=null;
 if(mode==='espionage')delete s.rivals[id].mission15;else s.rivals[id].mission15=mode;
 return true
}
function transferAgent15(s,from,to){
 if(!polAllow(s,from)||!polAllow(s,to)||from===to||s.spies.foreign[from]<1)return false;
 if(s.epoch17&&envoyHeld17(s,to))return false;
 if(!--s.spies.foreign[from]){delete s.rivals[from].mission15;if(s.epoch17)returnAgents17(s,from)}
 s.spies.foreign[to]++;
 return true
}
