function legacyLink14(sys){
 const l=G.legacy;
 if(!l||sys===undefined&&l.ending||sys!==undefined&&sys!==G.worlds[l.ours].sys)return '';
 const hold=legacyPause14(G);
 const number=l.stage==='work'?3-l.work:l.stage==='season'?8-l.season:0;
 const hint=l.ending?'Record':hold?'Paused':number?number+' turn'+(number===1?'':'s'):l.stage==='offer'?'Invitation':l.stage==='vigil'?'Anniversary':'Reply';
 return btn('Second Sunrise · '+hint,'openLegacy14()',!l.ending&&!hold&&!number?'gold':'',false,G.worlds[l.ours].name+' and '+G.worlds[l.theirs].name)
}
function legacyChoose14(key){
 if(!legacyAct14(G,key))return toast(legacyOrder14(G,key).why||'The embassy cannot answer.');
 sel10=G.worlds[G.legacy.ours].sys;target10=null;refreshMap();chime10('survey');
 if(key==='decline'||key==='withdraw')dismiss();else openLegacy14()
}
function openLegacy14(){
 const l=G.legacy;if(!l||G.battle)return;
 const a=G.worlds[l.ours],b=G.worlds[l.theirs],r=G.rivals[l.court],star=G.stars[a.sys],boats=l.path==='boats',stop=legacyPause14(G);
 const choice=(key,title,detail)=>{
  const o=legacyOrder14(G,key);
  return '<section class="box">'+btn(title+(o.cost?' · '+o.cost+' BC':''),"legacyChoose14('"+key+"')",'active',!o.ok,o.why)+'<div>'+esc(detail)+'</div>'+(!o.ok&&o.why!==stop?'<small>'+esc(o.why)+'</small>':'')+'</section>'
 };
 const f=frontierTale13(G);
 const echo=G.frontier.outcome==='decline'?'The first picture arrived on the survey frequency we left open at '+G.worlds[G.frontier.source].name+'.':
  f.key==='night'?'The picture opens with the thirteen bells of the Night Ferry.':f.key==='moon'?'At the foot of the picture someone has copied the lost moon’s tide table.':'Someone has signed the picture with the ore carrier’s old cargo stamp.';
 const record={settlers:'One million '+r.race+' settlers came from '+b.name+' to '+a.name+'.',market:'The two treasuries received 40 BC each from the dawn market.',partners:'The two observatories produced 56 RP for each empire.'};
 const currency=boats?'BC':'RP';
 let title,story,quote,actions='',nav='',note='',forecast='';
 if(l.ending){
  const endings={
   decline:['A photograph kept','Both pictures hang in the embassy. The children have filled the gap with blue pencil.','“We thought the space between us would be darker.”'],
   withdraw:['The crossing falls silent','The two schools keep the photographs. The crossing has closed and the work already paid for stands.','“We still look for you in the morning.”'],
   patent:['A single signature','Our observatory deposited its plate under seal. The other plate came back in a plain envelope. We banked 36 RP and lost up to 6 points of diplomatic standing.','“You can have the star. Please send the picture back.”'],
   holiday:['A day in common','Both calendars mark the first sunrise together. The embassy reports a gain of up to 12 points in relations.','“Tomorrow we can sleep in. It’s our holiday too.”'],
   endow:['The children take the keys',boats?'The first two students to make the crossing now keep the timetable. Both treasuries receive 2 BC each peaceful turn.':'The schools now share an observatory. Both empires receive 2 RP each peaceful turn.','“On a clear day you can see the light from the other classroom.”']
  };
  [title,story,quote]=endings[l.ending];
  if(['holiday','endow'].includes(l.ending))story=record[l.branch]+' '+story;
  if(l.ending==='endow')note=stop||'The endowment continues while both colonies share the system and the crossing is open.';
 }else if(l.stage==='offer'){
  title='A letter from '+b.name;
  story='A class on '+b.name+' has sent a picture of sunrise. Right on the horizon, a bright dot is labelled “you”. '+echo+' The teachers want to put the two dawns side by side.';
  quote='“When we see you go dark, can you still see us?”';
  actions=choice('boats','Build the landing','Send a school ferry. In three peaceful turns, decide whether to welcome families or open a market.')+
   choice('lenses','Grind a pair of lenses','Send two telescopes. After three peaceful turns, decide who gets to publish the observations.');
  nav=btn('Decline the invitation',"legacyChoose14('decline')",'',!legacyOrder14(G,'decline').ok,'Close this story without spending credits.')
 }else if(l.stage==='work'){
  title=boats?'The school ferry':'Two lenses, one sky';
  story=boats?'The landing rises above '+a.name+'. Across the system a class is lining up for the first trip. A few parents have brought all their luggage.':'The glassworkers cut both lenses out of a single blank. Each school will photograph the star at the very instant it clears the horizon.';
  quote=boats?'“Do we need a ticket to come home?”':'“There’s a speck on ours. Is it on yours too?”';
  note=(3-l.work)+' of 3 peaceful turns remaining. The embassy will send word when the first pictures arrive.'
 }else if(l.stage==='reply'&&boats){
  title='A second passenger list';
  story='The first crossing was meant to last one morning. Now the landing is full of families from '+b.name+' carrying books, seedlings and folded beds. The merchants want those berths for cargo.';
  quote='“If we stay, can my teacher come too?”';
  actions=choice('settlers','Welcome the families','Move one million '+r.race+' residents to '+a.name+' now. They need housing, supplies and jobs. Their original colony loses one million.')+
   choice('market','Open the dawn market','Reserve the crossing for cargo. Both empires receive 5 BC per peaceful turn for eight turns.');
  const trial=legacyForecast14(G);
  if(trial){
   const {before,after}=trial;
   const stat=(key,label,suffix='')=>'<div><small>'+esc(label)+'</small><b>'+before[key]+suffix+' → '+after[key]+suffix+'</b></div>';
   forecast='<div class="sunTrial14"><span>If the families join the workforce at '+esc(a.name)+'</span>'+
    stat('industry','Industry',' PP')+stat('morale','Morale','%')+stat('freight','Free freighters')+stat('short','Food shortage')+
    stat('votes','Our votes')+stat('other',r.race+' votes')+'</div>'
   if(after.short)forecast+='<div class="sunWarning14">Your empire would be short of '+after.short+' food. Check farmers and freight before the next turn. '+btn('Review colonies','openColonies()')+'</div>';
  }
 }else if(l.stage==='reply'){
  title='The speck on the glass';
  story='In both pictures a pale companion rises just after '+star.name+'. Its position changes between the two exposures. The teachers have measured its orbit using the distance between their classrooms.';
  quote='“There’s room for two names on the plate.”';
  actions=choice('partners','Publish together','Both empires gain 7 RP per peaceful turn for eight turns. The schools continue their exchange.')+
   choice('patent','Claim the discovery','Bank 36 RP immediately. Relations fall by up to 6 and the exchange ends.');
 }else if(l.stage==='season'){
  [title,story,quote]={
   settlers:['The first roll call',record.settlers+' At dawn the teachers open a channel so the children can still answer to their names in both classrooms.','“Please put my desk by the window.”'],
   market:['A market at sunrise','The first shipment of fruit sold before sunrise. Now the children are comparing prices and swapping seeds. Each treasury receives 5 BC per peaceful turn.','“The labels are different. The fruit tastes the same.”'],
   partners:['Under a double sun','The schools are plotting the companion’s orbit. A fresh pair of observations brings 7 RP to each empire per peaceful turn.','“We’ve put tomorrow’s sunrise on the timetable twice.”']
  }[l.branch];
  note='The anniversary falls in '+(8-l.season)+' peaceful turn'+(l.season===7?'':'s')+'.'+(l.branch==='settlers'?'':' Each empire has earned '+l.season*(boats?5:7)+' '+currency+' so far.')
 }else{
  title='The first anniversary';
  story=record[l.branch]+' At dawn, two classes read the same poem in different languages. The teachers ask which part of the exchange the children should inherit.';
  quote='“Next year, will anyone still be listening?”';
  actions=choice('holiday','Declare a common holiday','Improve relations with the '+r.name+' by up to 12. The exchange ends on the anniversary.')+
   choice('endow',boats?'Endow the ferry':'Endow the observatories','Starting next turn, each empire gains 2 '+currency+' per peaceful turn while both colonies share the system and the crossing is open.');
 }
 if(!l.ending&&stop){
  note=stop+' Progress is saved.'+(note?' '+note:'');
  if(l.path)nav=btn('End the exchange',"legacyChoose14('withdraw')",'',!legacyOrder14(G,'withdraw').ok,'Keep past results and stop all future activity. No refund.')
 }
 if(r.met)nav+=btn('Audience','openAudience('+r.id+')');
 if(a.owner==='me')nav+=btn(l.branch==='settlers'?'Residents':'Colony',l.branch==='settlers'?'openPopulation14('+a.id+')':'openColony('+a.id+')');
 const art='<div class="sunPair14" aria-hidden="true"><div>'+planetIcon(b,76)+'<span>'+esc(b.name)+'</span></div><i></i><div>'+planetIcon(a,59)+'<span>'+esc(a.name)+'</span></div></div>';
 const intro='<div class="ferryScene13 dawn14">'+art+'<div><h3>'+esc(title)+'</h3><p>'+esc(story)+'</p><q>'+esc(quote)+'</q></div></div>';
 const speaker='<div class="sunEnvoy14">'+racePortrait(r.race,38)+'<span>'+esc(r.person)+' · '+esc(r.name)+'</span><small>'+esc(star.name)+' system · SD '+sd10()+'</small></div>';
 show('The Second Sunrise',speaker+intro+(note?'<p class="box '+(stop?'':'aqua')+'">'+esc(note)+'</p>':'')+
  (actions?'<div class="ferryChoices13">'+actions+'</div>':'')+forecast+'<div class="barrow ferryNav13">'+btn('Star map','focusStar('+a.sys+')')+btn(star.name+' system','openSystem('+a.sys+','+a.id+')')+nav+
  (!l.ending&&actions?btn('Decide later','dismiss()'):'')+'</div>',a.name+'  /  '+b.name+'  /  Treasury '+G.bc+' BC')
}
