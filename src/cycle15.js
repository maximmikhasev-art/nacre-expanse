// Galaxy setup and BULLETINS, manual pp. 10–14, 154–156. The manual establishes
// the two switches, not the cadence, event scripts, outcome table or weights.
// These use a separate deterministic stream. Looking at a forecast never
// consumes a research, star-generation or diplomatic draw.
const colors15=['#8deaff','#ffaf71','#bbf988','#f9ce67','#f38ed0','#bfadff','#ff8580','#beccd9'];
function validRuler15(name){return typeof name==='string'&&name.length<=25&&/^[\p{L}\p{M}\p{N}][\p{L}\p{M}\p{N} .’'-]*$/u.test(name)}
function initCycle15(s,o){
 if(typeof o.events!=='boolean'||typeof o.antarans!=='boolean')throw Error('Select both galaxy rules.');
 const ruler=o.ruler||'Nacre',flag=o.flag??0;
 if(!validRuler15(ruler)||!Number.isInteger(flag)||!colors15[flag])throw Error('Invalid ruler or flag');
 s.cycle15={events:o.events,antarans:o.antarans,ruler,flag,news:[],raid:null,outage:null,
   nextEvent:o.events?8+surveyHash15(s.seed,330)%7:0,
   nextRaid:o.antarans?(s.start==='Advanced'?16:s.start==='Pre-Warp'?47:27)+surveyHash15(s.seed,441)%10:0,
   serial:0,repelled:0}
}
function flag15(s){return colors15[s.cycle15?.flag||0]}
function broadcast15(s,title,text,sys=null){
 const list=s.cycle15.news;list.unshift({turn:s.turn,title,text,sys});if(list.length>32)list.pop();
 logEvent(s,title,text,sys,'cycle')
}
function outage15(s,wid){
 const o=s.cycle15?.outage;return o?.wid===wid?Math.max(0,o.until-s.turn):0
}
function aid15(s){
 const o=s.cycle15?.outage;
 if(!o||s.bc<30||s.over||s.council.pending||s.battle||!outage15(s,o.wid))return false;
 s.bc-=30;s.cycle15.outage=null;
 const w=s.worlds[o.wid];broadcast15(s,'The lights return','The emergency crews at '+w.name+' have restored the power grid. Full industrial output resumes immediately. The treasury paid 30 BC.',w.sys);return true
}
function flare15(s,wid,why){
 const w=s.worlds[wid],cycle=s.cycle15;
 if(cycle.outage&&cycle.outage.wid!==wid){
  const debit=Math.min(25,s.bc);s.bc-=debit;
  broadcast15(s,why+' at '+w.name,'With repair crews already occupied, the treasury paid '+debit+' BC for emergency power. The existing repair schedule is unchanged.',w.sys);return
 }
 cycle.outage={wid,until:s.turn+4};
 broadcast15(s,why+' at '+w.name,'The colony is running on reserve power. Industrial output falls by half for the next four production cycles. Pay 30 BC for immediate repairs or wait for local crews.',w.sys)
}
function newsEvent15(s){
 const c=s.cycle15,dice=k=>surveyHash15(s.seed,s.turn*37+k),who=dice(1)%(s.rivals.length+1),r=s.rivals[who]?.eliminated16?undefined:s.rivals[who],target=r||s;
 const label=r?r.met?r.name:'An unidentified empire':empireName13(s),amount=20+5*(dice(3)%6),type=dice(2)%6;
 if(type===0||type===1){
  const add=type===0?amount:-Math.min(amount,target.bc);target.bc+=add;
  broadcast15(s,type===0?'Salvage auction':'Interstellar credit squeeze',label+(type===0?' recovered a lost convoy and sold its cargo for '+add+' BC.':' lost '+(-add)+' BC as a commercial bank closed.'))
 }else if(type===2){
  target.rp=Math.min(1e14,target.rp+amount);
  broadcast15(s,'A new pulsar clock',label+' earned '+amount+' RP from observations of an unusually regular pulsar. The points count toward the next discovery.')
 }else if(type===3){
  for(const p of [s,...s.rivals])p.bc+=15;
  broadcast15(s,'Galactic trade fair','Merchants opened a neutral exchange at the edge of charted space. Each government received 15 BC in customs revenue.')
 }else if(type===4){
  for(const p of [s,...s.rivals])p.rp=Math.min(1e14,p.rp+12);
  broadcast15(s,'A shared ephemeris','Observatories throughout the galaxy compared their measurements of the same comet. All empires gained 12 RP.')
 }else if(r){
  const amount=Math.min(55,r.production);r.production-=amount;broadcast15(s,'Stellar flare',label+' lost '+amount+' points of stored production when a magnetic storm interrupted its industrial network.')
 }else flare15(s,s.colonies[dice(4)%s.colonies.length].id,'Stellar flare')
 c.nextEvent=s.turn+10+dice(5)%12
}
function raidContact15(s){
 const a=s.cycle15?.raid;
 if(!a||a.due!==s.turn||s.worlds[a.wid]?.owner!=='me')return null;
 const w=s.worlds[a.wid],q=a.strength;
 const level=polLevel(s),intercept=relayRaid21(s,a.wid,a.due);
 return {sys:w.sys,title:(intercept?'Interception · ':'The Scatter incursion · ')+w.name,ships:Array.from({length:q},(_,i)=>({
  name:(intercept?['Disruptor','Breaker','Repeater']:['The Visitor','The Shadow','The Echo'])[i],
  hp:10+level*2+q+(intercept?6+level*2:0),
  power:3+Math.floor(level/2)+q+Number(intercept)*2,
  pace:2+Number(intercept)
 }))}
}
function raidReady15(s){
 const a=raidContact15(s);
 return !!a&&!!orbit11(s,a.sys).ships.length&&!s.over&&!s.council.pending
}
function finishRaid15(s,won){
 const c=s.cycle15,a=c?.raid;if(!a||a.due!==s.turn)return false;
 const w=s.worlds[a.wid];c.raid=null;
 endRelayInterception21(s,a.wid,a.due,won&&w.owner==='me');
 if(w.owner==='me'){
  if(won){c.repelled++;broadcast15(s,'The rift closes over '+w.name,'The colony is safe. An intact timing crystal retrieved by the observatory contributes 25 RP.',w.sys);s.rp+=25}
  else flare15(s,w.id,'Scatter incursion')
 }else if(Number.isInteger(w.owner)){
  const r=s.rivals[w.owner],name=r.met?r.name:'A distant empire',located=r.met&&s.stars[w.sys].known;
  const held=inOrbit14(r,w.sys)&&r.patrol.units.length>=a.strength;
  if(!held){r.production=Math.max(0,r.production-80*a.strength);r.bc=Math.max(0,r.bc-25*a.strength)}
  broadcast15(s,held?'A Scatter fleet withdraws':'A Scatter raid',name+(held?' protected its colony.':' reports damage to its industrial reserves and trade accounts.')+(located?' Traffic control recorded the signal at '+w.name+'.':''),located?w.sys:null)
 }
 return true
}
function autoRaid15(s){
 if(!raidReady15(s)||s.battle)return false;
 if(!enter12(s,'raid',s.cycle15.raid.wid))return false;
 return auto12(s)&&close12(s)
}
function advanceCycle15(s){
 const c=s.cycle15;if(!c)return;
 if(s.over){if(c.outage?.until<=s.turn)c.outage=null;if(c.raid?.due<s.turn)c.raid=null;return}
 if(c.outage&&c.outage.until<=s.turn){
  const w=s.worlds[c.outage.wid];c.outage=null;
  broadcast15(s,'Industrial service restored','Crews at '+w.name+' have reconnected the last district. The colony is producing at full capacity again.',w.sys)
 }
 if(c.events&&s.turn>=c.nextEvent)newsEvent15(s);
 if(!c.antarans)return;
 if(!c.raid&&s.turn>=c.nextRaid){
  const serial=++c.serial,roll=k=>surveyHash15(s.seed,serial*43+7700+k);
  // First contact alternates between our empire and the wider galaxy as
  // the game continues. Rival reports do not reveal an undiscovered port.
  const living=s.rivals.filter(r=>!r.eliminated16),other=serial%2===0?living[roll(1)%living.length]:null;
  const pool=other?Object.keys(other.pops).map(Number):s.colonies.map(o=>o.id);
  // The first expedition sometimes has an escort. Fleet size remains
  // reproducible for a given map and no longer doubles at a fixed threshold.
  const escort=s.horizon18&&serial===1?roll(12+s.stars.length)%100<[0,0,0,20,60][polLevel(s)]:polLevel(s)===4;
  const wid=pool[roll(2)%pool.length],w=s.worlds[wid],strength=Math.min(3,1+Math.floor((serial-1)/3)+Number(escort));
  c.raid={wid,due:s.turn+5,strength};c.nextRaid=s.turn+25+roll(3)%13;
  if(!other)broadcast15(s,'A tear in the sky at '+w.name,'Five turns until contact. The signal matches the interval on the old Nacre charts. Ships in the system on turn '+c.raid.due+' can protect the colony. Check the routes or reserve 30 BC for repairs.',w.sys);
  else broadcast15(s,'Five turns to contact','An observatory reports a dimensional disturbance near '+(other.met?other.name+' territory':'an unidentified colony')+'.')
 }
 const a=c.raid;if(!a)return;
 const w=s.worlds[a.wid];
 if(w.owner==='me'&&s.turn===a.due-1)broadcast15(s,'One turn to '+w.name,'The sky over the port has turned white. The ships due in the system next turn will be in time.',w.sys);
 if(a.due!==s.turn)return;
 if(w.owner!=='me'||!onWatch14(s,w.sys)){finishRaid15(s,false);return}
 if(!s.tactical&&!s.council.pending)autoRaid15(s);
 else broadcast15(s,'Scatter Fleet above '+w.name,'The local fleet has made contact. Review the encounter before ending the turn.',w.sys)
}
function validCycle15(s){
 const c=s.cycle15;if(c===undefined)return true;
 const nat=(x,max=1e9)=>Number.isSafeInteger(x)&&x>=0&&x<=max;
 if(!c||!validRuler15(c.ruler)||!nat(c.flag,7)||typeof c.events!=='boolean'||typeof c.antarans!=='boolean'||!nat(c.serial,s.turn)||!nat(c.repelled,c.serial)||!Array.isArray(c.news)||c.news.length>32)return false;
 if(!c.news.every((e,i)=>e&&nat(e.turn,s.turn)&&e.turn>0&&(!i||e.turn<=c.news[i-1].turn)&&typeof e.title==='string'&&e.title.length<=150&&typeof e.text==='string'&&e.text.length<=1200&&(e.sys===null||nat(e.sys,s.stars.length-1)&&s.stars[e.sys].known)))return false;
 if(!nat(c.nextRaid,s.turn+60)||!nat(c.nextEvent,s.turn+25)||c.events!==(c.nextEvent>0)||c.antarans!==(c.nextRaid>0))return false;
 if(!c.antarans&&(c.raid!==null||c.serial||s.colonies.some(col=>col.built.includes('portal')||col.queue.includes('portal'))||s.over?.title==='Relay disconnected'))return false;
 if(!c.antarans&&!c.events&&(c.outage!==null||c.news.length))return false;
 if(c.outage!==null){const o=c.outage;if(!o||!nat(o.wid,s.worlds.length-1)||s.worlds[o.wid].owner!=='me'||!nat(o.until,s.turn+4)||o.until<=s.turn)return false}
 if(c.raid!==null){const a=c.raid;if(!a||!c.serial||!nat(a.wid,s.worlds.length-1)||s.worlds[a.wid].owner===null||!nat(a.due,s.turn+5)||a.due<s.turn||!nat(a.strength,3)||!a.strength)return false}
 return true
}
// Postgame only. Manual pp. 18–19 gives the exact pick multiplier.
// Page 156 lists factors, but does not supply the original point weights.
function score15(s){
 if(!s.over)return null;
 const count=s.colonies.reduce((n,c)=>n+Math.floor(c.pop/1000)+c.androids.reduce((a,b)=>a+b,0),0);
 const size=['Small','Medium','Large','Huge'].indexOf(s.scale);
 const rows=[['Galaxy size',100*(1+size)],['Opponents',s.opponents*30],['Population',count],['Fields completed',s.scienceDone.length*2],['Hyper-Advanced studies',s.hyper.reduce((a,b)=>a+b,0)*5],['Nacre settled',s.worlds.some(w=>w.special==='Nacre'&&w.owner==='me')?250:0],['Council election',s.over.title==='Elected ruler of the galaxy'?500:0],['Drift Relay',['Relay disconnected','Network isolated'].includes(s.over.title)?1000:0],['Time elapsed',1-s.turn]];
 if(s.realm16)rows.push(['Empires eliminated',s.rivals.filter(r=>r.eliminated16).length*100],['Occupied population',s.realm16.provinces.reduce((n,p)=>n+Math.floor(colonyAt(s,p.wid).pop/1000),0)*(4-size)]);
 const pct=s.custom?100+10*customBudget13(s.custom.picks).remaining:100;
 const raw=Math.max(0,rows.reduce((n,x)=>n+x[1],0));
 return {rows,pct,raw,total:Math.round(raw*pct/100)}
}
