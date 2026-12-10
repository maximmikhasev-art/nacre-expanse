function leaderLink17(id=null){
 return G.epoch17?btn('Leader pool',"openLeader17('c',"+id+")"):''
}
function staffAct17(k,id,action,place=null){
 if(!appointment17(G,k,id,action,place))return toast('This appointment is no longer available.');
 refreshMap();openLeader17(k,id)
}
function staffStudy17(k,id,key){
 if(!commission17(G,k,id,key))return toast('Review this career choice.');
 refreshMap();openLeader17(k,id)
}
function staffStatus17(k,row){
 if(!row.hired)return (row.declined17!==null?'Reconsider':'Offer')+' · through T'+row.until;
 const post=k==='o'?polBerth(G,row.ship)?.name:G.stars[row.sys]?.name;
 if(!post)return 'In the pool';
 return post+(row.arrival>G.turn?' · '+(row.arrival-G.turn)+' T away':staffServing17(G,k,row)?'':' · refitting')
}
function staffReviewSkill17(k,id,key){
 const row=staff17(G,k,id);
 if(!row?.hired||!staffChoices17(k,row).includes(key))return openLeader17(k,id);
 const alt=staffChoices17(k,row).find(x=>x!==key);
 show(staffName17(k,row)+' · '+talents17[key][0],'<div class="polwrap staff17"><div class="box"><h3>'+talents17[key][0]+'</h3><p>'+talents17[key][1]+'</p><p>This permanent choice gives up '+talents17[alt][0]+'. The skill works only on active duty.</p><div class="barrow">'+btn('Compare again',"openLeader17('"+k+"',"+id+")")+btn('Confirm '+talents17[key][0],"staffStudy17('"+k+"',"+id+",'"+key+"')",'gold')+'</div></div></div>','Career council · '+staffXP17(row)+' XP')
}
function staffReview17(k,id,place){
 const row=staff17(G,k,id),v=postingForecast17(G,k,id,place);
 if(!v)return openLeader17(k,id);
 const origin=G.stars[v.origin],target=G.stars[v.sys];
 const points=G.stars.map(z=>'<circle cx="'+z.x+'" cy="'+z.y+'" r="'+(z===target?.34:z===origin?.27:.115)+'" fill="'+(z===target?'#ffce67':z===origin?'#76e5ff':z.known?'#bed4ea':'#495e75')+'"/>').join('');
 const route='<svg viewBox="0 0 28 18" role="img" aria-label="Posting route from '+esc(origin.name)+' to '+esc(target.name)+'"><path d="M'+origin.x+' '+origin.y+' L'+target.x+' '+target.y+'" fill="none" stroke="#9cd9e8" stroke-dasharray=".38 .16" stroke-width=".09"/>'+points+'<circle cx="'+target.x+'" cy="'+target.y+'" r=".72" stroke="#ffcb7a" stroke-width=".08" fill="none"/></svg>';
 const stats=[['Food',v.food],['Production',v.pp],['Research',v.rp],['BC / turn',v.bc],['Growth · k',v.growth],['Command',v.command]].map(([n,y])=>'<span>'+n+'<b class="'+(y<0?'alarm10':y>0?'aqua':'sub')+'">'+sign10(y)+'</b></span>').join('');
 show('Review appointment','<div class="polwrap staff17"><div class="staffPosting17">'+route+'<div><h3>'+esc(staffName17(k,row))+' · '+esc(v.post)+'</h3><p>'+esc(origin.name)+' → '+esc(target.name)+' · '+v.distance.toFixed(1)+' pc</p><p class="credits">'+(v.eta?'Takes office on turn '+(G.turn+v.eta)+' · '+v.eta+' turns away':'Takes office immediately')+'</p><p>Orders leave from the seat of government. Reassignment ends any previous benefits straight away.</p></div></div><h4>Empire change after arrival</h4><div class="staffMetrics17">'+stats+'</div><p class="sub">Based on current production and staffing. The comparison excludes travel time and future changes.</p><div class="barrow">'+btn('Back',"openLeader17('"+k+"',"+id+")")+btn('Confirm assignment',"staffAct17('"+k+"',"+id+",'assign',"+place+")",'gold')+'</div></div>','Leader pool · '+sd10())
}
function staffSpecial17(k,row,locked){
 const xp=staffXP17(row),due=[10,35][row.skills17.length],choices=staffChoices17(k,row);
 const level=['Recruit','Experienced','Veteran','Elite','Legend'][staffLevel17(G,row)];
 const status='<h4>'+level+' · '+xp+' XP</h4><small>'+row.xp+' turns served · '+row.training17+' instruction bonus'+(!G.custom&&G.race==='Cairren'?' · Warlord rank +1':'')+'</small>';
 if(!due)return status+'<small>Both career choices are complete.</small>';
 if(!choices.length)return status+'<div class="staffBar17"><i style="width:'+100*xp/due+'%"></i></div><small>New specialisation at '+due+' XP. Only active service earns experience.</small>';
 const tiles=choices.map(key=>'<section><b>'+talents17[key][0]+'</b><small>'+talents17[key][1]+'</small>'+btn('Review '+talents17[key][0],"staffReviewSkill17('"+k+"',"+row.id+",'"+key+"')",'active',locked)+'</section>').join('');
 return status+'<h4>Choose one permanent specialisation</h4><div class="staffChoice17">'+tiles+'</div>'
}
function staffActions17(k,row,locked,dismiss){
 const id=row.id,arg="'"+k+"',"+id,action="staffAct17("+arg+",'",gov=k==='c',travel=row.arrival>G.turn;
 if(!row.hired){
  const fee=offerPrice17(G,k,row),full=(gov?G.leaders:G.officers).filter(x=>x.hired).length+(!gov&&G.horizon18?relicSeat18(G):0)>=4;
  const hero=gov&&pendingHero15(G)?.leader===id;
  const gift=gov&&staffKnowledge17(G,row);
  return (gift?'<p>First signing includes <b>'+esc(sciName(G,gift))+'</b>.</p>':'')+'<div class="barrow">'+btn(full?'Roster full':(row.declined17!==null?'Reconsider · ':'Hire · ')+fee+' BC',action+"hire')",'gold',locked||full||G.bc<fee)+(row.declined17!==null||hero?'':btn('Reject',action+"reject')",'',locked))+'</div><small>'+(hero?'Rescue offer · fee waived. ':row.declined17!==null?'Reconsider before departure. ':'Rejected candidates remain for up to three more turns. ')+'Available through turn '+row.until+'.'+(G.bc<fee?' Need '+(fee-G.bc)+' more BC.':'')+'</small>'+(full?staffCompare17(k):'')
 }
 const status='<div class="barrow">'+btn('Return to pool',action+"pool')",'',locked||(gov?row.sys:row.ship)===null)+btn('Dismiss',"openLeader17("+arg+",true)",'',locked)+'</div>';
 const confirm=dismiss?'<div class="polrequest">End this appointment and stop the salary? Returning applicants ask for a premium.<p>'+staffReleaseText17(k,id)+'</p><div class="barrow">'+btn('Keep',"openLeader17("+arg+")")+btn('Release '+staffName17(k,row),action+"dismiss')",'danger',locked)+'</div></div>':'';
 const places=gov?[...new Set(G.colonies.map(c=>G.worlds[c.id].sys))]:G.ships.filter(f=>f.type==='scout').map(f=>f.id);
 const jobs=places.map(place=>{
  const f=!gov&&G.ships.find(f=>f.id===place),t=gov?G.stars[place].name:f.name;
  const current=gov?G.leaders.find(r=>r.sys===place):G.officers.find(r=>r.ship===place);
  const q=posting17(G,k,id,place);
  const note=gov?G.colonies.filter(c=>G.worlds[c.id].sys===place).length+(G.colonies.filter(c=>G.worlds[c.id].sys===place).length===1?' settled world':' settled worlds'):f.to!==null?'Departure ordered':G.stars[f.sys].name;
  const label=current?current===row?'Assigned':staffName17(k,current):travel?'En route':!q?'Unavailable':q.eta?'Review · '+q.eta+' T':'Review · Now';
  return '<div class="polaction"><div><b>'+esc(t)+'</b><small>'+esc(note)+'</small></div>'+btn(label,'staffReview17('+arg+','+place+')','',locked||!q)+'</div>'
 }).join('');
 return staffSpecial17(k,row,locked)+status+confirm+'<small>Salary continues in the pool. Post benefits pause during travel and refits.</small><h4>'+(gov?'Settled systems':'Commissioned ships')+'</h4>'+(jobs||'<small>No post available. Commission a scout or a ship design.</small>')
}
function openLeader17(k='c',selected=null,dismiss=false){
 if(!G.epoch17)return k==='o'?openOfficers(selected):openLeaders(selected);
 const gov=k==='c',rows=gov?G.leaders:G.officers,profile=gov?polLeaders:polCaptains;
 const visible=rows.filter(r=>r.hired||polLeaderReady(G,r)).sort((a,b)=>Number(b.hired)-Number(a.hired));
 const r=visible.find(a=>a.id===selected)||visible.find(a=>a.hired&&staffChoices17(k,a).length)||visible[0];
 const count=visible.filter(a=>a.hired).length+(!gov&&G.horizon18?relicSeat18(G):0),locked=!!(G.battle||G.over||G.council.pending);
 const list=(!gov&&G.horizon18&&relicSeat18(G)?btn('Captain Sen · Surveyor Helix','openRelic18()','gold'):'')+visible.map(a=>'<button class="polmember '+(a===r?'active':'')+'" onclick="openLeader17(\''+k+'\','+a.id+')">'+racePortrait(profile[a.id][1],60)+'<span><b>'+esc(profile[a.id][0])+'</b><small>'+esc(gov?profile[a.id][2]:talents17[staffProfiles17.o[a.id][0]][0])+'</small><small>'+esc(staffStatus17(k,a))+'</small>'+(a.hired&&staffChoices17(k,a).length?'<small class="credits">Career choice ready</small>':'')+'</span></button>').join('');
 let body='<p>No current applications. New applicants announce themselves in the turn report.</p>';
 if(r){
  const d=profile[r.id],name=d[0],rank=staffLevel17(G,r),effect=gov?polLeaderEffect(d,r):'+'+(rank>=2?2:1)+' command while on active duty.';
  const skills=staffTalents17(k,r).map(key=>'<div><b>'+talents17[key][0]+'</b> · '+talents17[key][1]+'</div>').join('');
  body='<div class="polbio">'+racePortrait(d[1],94)+'<div><h3>'+esc(name)+'</h3><span class="credits">'+(gov?d[2]:'Ship officer')+' · '+d[gov?4:3]+' BC / turn</span><p>“'+esc(gov?d[8]:officerNotes17[r.id])+'”</p></div></div><div class="staffTalent17"><b>'+esc(staffStatus17(k,r))+'</b><div>'+esc(effect)+'</div>'+skills+'</div>'+staffActions17(k,r,locked,dismiss)
 }
 const fame=renown17(G);
 show(gov?'Colony leaders':'Ship officers','<div class="polwrap staff17">'+polNav()+'<div class="polleaders"><div class="polroster">'+list+'<div class="staffRepute17">Reputation · '+fame+' / 8<small>New offers cost '+(3*fame)+'% less before any rehire premium. Settled systems, experienced staff and fame improve recruitment.</small></div></div><div class="box polbrief">'+body+'</div></div></div>',count+' of 4 appointments · '+G.bc+' BC')
}
function staffReleaseText17(k,id){
 const v=staffReleaseForecast17(G,k,id);
 return [['BC / turn',v.bc],['production',v.pp],['food',v.food],['growth in thousands',v.growth],['research',v.rp],['command',v.command],['reputation',v.fame],['training XP / turn',v.teaching]].filter(([,delta])=>delta).map(([name,delta])=>'<span class="'+(delta>0?'aqua':'alarm10')+'">'+sign10(delta)+' '+name+'</span>').join(' · ')||'No immediate change in the listed figures.'
}
function staffCompare17(k){
 const active=(k==='c'?G.leaders:G.officers).filter(r=>r.hired);
 return '<h4>Who would leave?</h4><small>Net changes at current staffing if you dismiss one appointee. Includes the salary saving. Additional diplomatic and operational benefits can also end.</small>'+active.map(r=>'<div class="polaction"><div><b>'+esc(staffName17(k,r))+' · '+esc(staffStatus17(k,r))+'</b><small>'+staffReleaseText17(k,r.id)+'</small></div>'+btn('Review',"openLeader17('"+k+"',"+r.id+",true)")+'</div>').join('')
}
