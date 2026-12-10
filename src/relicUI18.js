function relicIssue18(op,id=null,key=null){
 if(!relicOrder18(G,op,id,key))return toast('Orders changed. Review the current ship and its port.');
 refreshMap();save10();chime10('land');
 if(op==='study'){
  const x=G.relic18.last,ok=G.relic18.known.includes(key);
  const learned=G.generation20?'The complete design is now available in every shipyard.':'The yard has preserved the design. Any eligible ship at a friendly colony or cleared Nacre can receive it.';
  return show(ok?'Pattern recovered':'An incomplete pattern','<div class="relic18"><div class="rlIntro18">'+racePortrait('Scatter',108)+'<div><small>'+esc(G.stars[x.port].name)+' · Turn '+G.turn+'</small><h3>'+esc(relicName18(key))+'</h3><p>'+(ok?learned:'The research team could not restore a full design. The yard recovered only the scrap value.')+'</p><p>The captured vessel has left service.</p></div></div><div class="barrow">'+btn('Ancient technology','openRelic18()','gold')+btn('Fleet orders','openFleets()')+'</div></div>','Scatter study')
 }
 openRelic18(op==='commission'?G.relic18.avenger.id:id)
}
function relicReview18(op,id,key){
 const f=G.ships.find(x=>x.id===id),study=op==='study',q=study?relicStudy18(G,f):relicFitQuote18(G,f,key);
 if(!f||!q||q.reason||study&&!q.options.includes(key))return openRelic18(id);
 const title=study?'Dismantle '+f.name+'?':'Install '+relicName18(key)+'?';
 const text=study?'You give up the entire vessel, including its ordinary systems. The yard will pay '+q.quote+' BC. There is a '+q.chance+'% chance of recovering this one design. Keeping the ship lets you study it later. A standard refit removes this option.':'The work costs '+q.price+' BC now.'+(f.relicFit18?' The yard will remove '+relicName18(f.relicFit18)+' without a refund.':'')+' The record remains available for other ships.';
 show(title,'<div class="relic18"><div class="rlIntro18">'+dockSprite(f.design,125)+'<div><small>'+esc(G.stars[f.sys].name)+' · '+esc(f.name)+'</small><h3>'+esc(relicName18(key))+'</h3><p>'+esc(G.generation20?recoveredRule20(key):relicTable18[key][3])+'</p></div></div><p>'+esc(text)+'</p><div class="barrow">'+btn(study?'Keep ship':'Cancel','openRelic18('+id+')')+btn(study?'Dismantle and study':'Install · '+q.price+' BC',"relicIssue18('"+op+"',"+id+",'"+key+"')",'gold')+'</div></div>','Research yard')
}
function relicLink18(id=null){return G.horizon18?btn('Ancient technology','openRelic18('+(id??'')+')','active'):''}
function openRelic18(id=null){
 if(!G.horizon18||!G.relic18)return;
 if(G.battle)return draw12();
 const r=G.relic18,ships=G.ships.filter(f=>f.design),a=relicAvenger18(G),current=G.generation20===true;
 const active=ships.find(f=>f.id===id)||ships.find(f=>relicStudy18(G,f)?.options.length)||ships.find(f=>f.id===a?.id)||ships.slice().sort((x,y)=>dockRating(y)-dockRating(x))[0];
 const q=active&&relicStudy18(G,active),known=r.known;
 let heading='The lost shipyards',story=current?'The foundry archive contains four complementary manufacturing plans. Fleet wrecks may yield four other discoveries.':'Some patterns survive outside the eight fields of science. The Quarantine Array protects four at Nacre. An intact ship recovered during a Scatter incursion can yield another design.',act='';
 if(!r.orion){
  if(G.stars[5].known){
   const orbit=orbit11(G,5);
   heading='The Foundry Approach';story=current?'The archive is sealed. Defeat its defender to recover the complete manufacturing plans.':G.balance19?'The ancient archive is sealed. Defeat the Quarantine Array to recover four patterns. Further discoveries may be recovered from captured Scatter ships.':'A signal repeats over Nacre. A victory can open the archive. Answering the calendar instead preserves the Quarantine Array and leaves the four patterns sealed.';
   act=btn('Contact Quarantine Array','openGuardian11()','gold',!orbit.ships.length)+btn('Nacre · '+orbit.ships.length+' in orbit','openSystem(5)')
  }else act=btn('Survey routes','openRoutes13()')+btn('Observatory','openArchive17()')
 }else if(r.orion.way==='reply'){
  heading='The Quarantine Array remains';story='Your reply opened Nacre to settlement. The Quarantine Array’s vault stays sealed. Recovered Scatter ships offer a second route into the old technology.';act=btn('Nacre','openSystem(5)')
 }else if(!r.avenger){
  const why=relicCommission18(G);
  heading='Captain Sen of Nacre';story='“My survey mission ends when the evacuation route opens.” Captain Sen offers to bring the battleship Surveyor Helix into your fleet. He needs one ship officer berth and no salary. Surveyor Helix uses four command points.';
  act=btn('Commission Surveyor Helix',"relicIssue18('commission')",'gold',!!why,why)+btn('Officers',"openLeader17('o')")+btn('Nacre','openSystem(5)')+(why?'<small>'+esc(why)+'</small>':'')
 }else{
  heading=a?'Captain Sen aboard Surveyor Helix':'The last flight of Surveyor Helix';
  story=a?(current?'The ship retains the archive’s integrated defensive systems. The captain adds three crew points.':'Captain Sen commands the survey flotilla’s lead ship. It retains Cinder Lance and Woven Ceramic alongside one interchangeable pattern. The captain adds three crew points.'):'The vessel is gone. The designs already deciphered remain in the research archive.';
  act=btn('Nacre','openSystem(5)')+(a&&ships.includes(a)?btn('Surveyor Helix','openShip('+a.id+')','gold'):'')
 }
 if(current&&known.length){
  const yard=G.colonies.find(c=>!ecBlocked14(G,G.worlds[c.id].sys))||G.colonies[0];
  story+=' The unlocked applications are available in each shipyard. Add them under Array groups or Special systems when you design or refit a ship.';
  if(yard)act+=btn('Open Design Dock','openDock('+yard.id+')','active');
 }
 let main='<section class="rlIntro18">'+(a?dockSprite(a.design,122):racePortrait(r.orion?.way==='fleet'||!q?'Nacre':'Scatter',104))+'<div><small>Nacre archive · '+known.length+' / 8 recovered</small><h3>'+esc(heading)+'</h3><p>'+esc(story)+'</p><div class="barrow">'+act+'</div></div></section>';
 if(active){
  const f=active;
  if(!current||q)main+='<div class="rlChoose18"><label>Commissioned ship<select aria-label="Commissioned ship" onchange="openRelic18(Number(this.value))">'+ships.map(z=>'<option value="'+z.id+'"'+(z===f?' selected':'')+'>'+esc(z.name+' · '+(z.to===null?G.stars[z.sys].name:'To '+G.stars[z.to].name)+(relicStudy18(G,z)?.options.length?' · Study available':'')+(!current&&z.relicFit18?' · '+relicName18(z.relicFit18):''))+'</option>').join('')+'</select></label>'+(!current?'<span>'+esc(f.relicFit18?relicName18(f.relicFit18):'Slot empty')+'<small>'+Math.floor(G.bc)+' BC available</small></span>':'')+''+btn('Orders','openShip('+f.id+')')+'</div>';
  if(q){
   main+='<section class="rlStudy18"><small>Intact Scatter vessel · '+q.chance+'% study chance</small><h3>'+esc(f.name)+'</h3><p>Studying one pattern costs the ship. The base chance is 55%. A local lab, a local university or automated lab, and an unblocked artifact colony each add 15 percentage points.</p><p class="rlFlag18">'+(q.lab?'Lab present':'No lab')+' · '+(q.university?'Advanced centre present':'No advanced centre')+' · '+(q.context?'Artifact colony online':'No artifact colony')+'</p><div class="barrow">'+q.options.map(k=>btn('Study '+relicName18(k),"relicReview18('study',"+f.id+",'"+k+"')",'gold',!!q.reason,q.reason)).join('')+btn('Ordinary systems','openCareer17('+f.id+')')+'</div>'+(q.reason?'<p>'+esc(q.reason)+'</p>':'')+'</section>'
  }
 }
 const records=(G.special15||[]).filter(x=>x.kind==='Artifacts'&&x.claim==='me');
 const label=current?'Recovered applications':'Exotic designs';
 const help=current?'Permanent knowledge · space and production charged on the ship order':'One yard slot per ship · pay once per installation';
 const keys=current?known:[...known,...Object.keys(relicTable18).filter(k=>!known.includes(k))];
 main+='<div class="rlHeading18"><b>'+label+'</b><small>'+help+'</small></div><div class="rlCards18">'+keys.map(k=>{
  const [title,price,bonus,text]=relicTable18[k],have=known.includes(k),y=have&&active&&relicFitQuote18(G,active,k),x=r.recoveries.find(x=>x.key===k);
  const where=x?'Recovered · T'+x.turn:have?'Archive · T'+r.orion.turn:q?.options.includes(k)?'Aboard '+active.name:'Undiscovered';
  return '<article class="'+(have?'rlHave18':'')+'">'+(have?techArt25(k,'relicPlate25'):'')+'<small>'+esc(where)+'</small><h3>'+esc(title)+'</h3><p>'+esc(current?recoveredRule20(k):text)+'</p>'+(y?'<div class="rlLine18">'+btn(y.reason==='Already installed.'?'Installed':y.reason==='Built into Surveyor Helix.'?'Integrated':'Fit · '+price+' BC',"relicReview18('fit',"+active.id+",'"+k+"')",'active',!!y.reason,y.reason)+'<small>+'+bonus+' rating</small></div>'+(y.reason?'<small>'+esc(y.reason)+'</small>':''):'')+'</article>'
 }).join('')+'</div>';
 if(current&&!known.length)main+='<p>No recovered applications in the manufacturing catalogue.</p>';
 if(records.length)main+='<section><h3>Artifact worlds</h3>'+records.map(x=>'<p>T'+x.turn+' · '+esc(G.worlds[x.wid].name)+' · '+esc(x.key?sciName(G,x.key):'No new application')+'</p>').join('')+'</section>';
 show('Ancient technology','<div class="relic18">'+main+'</div>','Research · Exotic discoveries',true)
}
