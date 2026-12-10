// A review is transient. Only the flight order and its resulting report are
// part of a campaign. No design choice or production is committed in transit.
let refitReview27=null;
function refitProposal27(f,draft){
 const a=f.design,d=dockSnapshot(G,draft);
 if(dockIdentical(G,draft,f))return 'No changes proposed';
 if(f.prize17&&!f.prize17.refit)return 'Captured ship · Review a replacement layout using your own technology.';
 const parts=[];
 if(a.computer!==d.computer)parts.push(dkName(d.computer));
 if(a.shield!==d.shield)parts.push(dkName(d.shield));
 if(a.seal?.armor!==d.seal.armor)parts.push(dkName(d.seal.armor));
 if(!parts.length&&dockStats(G,d).free>dockStats(G,a).free)parts.push('More space from miniaturization');
 return parts.length?'Proposed · '+parts.join(' · '):'Review the new layout before queuing work.'
}
function refitOpen27(f,wid){
 const c=colonyAt(G,wid);
 if(!f?.design||f.to!==null||!squadFree15(G)||!c||G.worlds[wid].sys!==f.sys||refitYardIssue27(G,c,f))return toast('The ship or yard is no longer available.');
 refitReview27=null;
 openDock(wid,0,f.id,refitDraft27(G,f));
}
function refitArrivalButton27(e){
 const id=e.refitShip27,wid=e.refitYard27,f=G.ships.find(v=>v.id===id);
 if(!f?.design||f.refitAt27!==e.turn||f.to!==null||f.sys!==e.sys||G.worlds[wid]?.sys!==e.sys||G.over)return '';
 const reason=refitYardIssue27(G,colonyAt(G,wid),f);
 return btn(reason?'Review options':'Open shipyard','visitRefit27('+id+','+wid+','+e.turn+')',reason?'':'gold',false,f.name+' · '+(reason||G.worlds[wid].name))
}
function visitRefit27(id,wid,turn){
 const f=G.ships.find(v=>v.id===id);
 if(!f?.design||f.refitAt27!==turn||f.to!==null||G.worlds[wid]?.sys!==f.sys)return toast('This ship has already left the yard.');
 const issue=refitYardIssue27(G,colonyAt(G,wid),f);
 if(issue)return orderRefit27(id,issue);
 refitOpen27(f,wid)
}
function orderRefit27(id,previousIssue=''){
 const f=G.ships.find(v=>v.id===id);
 if(!f?.design)return toast('This hull is no longer in service.');
 const q=refitPlan27(G,id);
 if(q.ok&&q.local&&f.to===null&&!previousIssue)return refitOpen27(f,q.wid);
 const origin=lastWindow10;
 const d=origin==='Fleet orders'||origin==='Fleet in transit'?liveFleetDraft21():null;
 refitReview27={game:G,turn:G.turn,id,origin,d,q,from:f.sys,to:f.to};
 const back=btn('Back','backRefit27()');
 const hull=DOCK_HULLS[f.design.hull].name;
 const panel='<div class="fx-panel fleetPage21 refitPanel27"><section class="fleetReview21">'+
   '<div class="refitShip27">'+dockSprite(f.design,90)+'<div><strong>'+esc(f.name)+'</strong><small>'+esc(hull)+' · '+esc(f.underway?'In transit':G.stars[f.sys].name)+'</small></div></div>';
 const alert=previousIssue?'<p class="fleetAlert21">'+esc(previousIssue)+'</p>':'';
 if(!q.ok){
  const explanation=q.reason===previousIssue?'':q.reason;
  return show('Refit unavailable',panel+alert+(explanation?'<p>'+esc(explanation)+'</p>':'')+'</section><div class="fleetActions21 fleetReviewActions21">'+back+'</div></div>','Ship orders')
 }
 const c=colonyAt(G,q.wid),w=G.worlds[q.wid],fac=ecBase(c)?PROJECTS[ecBases[ecBase(c)-1]].name:'Colony yard';
 const draft=refitDraft27(G,f),changed=!dockIdentical(G,draft,f);
 const estimate=changed&&dockShape(G,draft)?'Estimated refit · '+dockPrice(G,draft,f)+' PP':'';
 const when=q.local?'In orbit':fxETA(q.eta)+' · Turn '+(G.turn+q.eta);
 const location='<div class="refitStop27">'+planetIcon(w,52)+'<div><strong>'+esc(w.name)+'</strong><small>'+esc(fac)+' · '+esc(G.stars[q.sys].name)+'</small></div>'+
  '<div class="refitTime27">'+when+'<small>'+esc(q.local?'Ready for review':q.via+' · '+q.distance.toFixed(1)+' pc')+'</small></div></div>';
 const replace=[f.plan?'the remaining survey route':'',f.to!==null&&!q.same?'the current course':''].filter(Boolean);
 const notice=replace.length?'<p class="fleetAlert21">This replaces '+replace.join(' and ')+'.</p>':'';
 const label=q.local?(f.to===null?'Open shipyard':'Cancel departure & refit'):q.same?'Refit on arrival':'Send for refit';
 const explanation=q.local?'Review changes at this yard before committing production.':
  'Only '+esc(f.name)+' will go. On arrival, choose Open shipyard in the turn report. Production waits for your approval.';
 show('Refit orders',panel+alert+location+notice+'</section>'+
  '<section class="refitEstimate27">'+(estimate?'<b>'+estimate+'</b>':'')+'<p>'+esc(refitProposal27(f,draft))+'</p></section>'+
  '<p class="refitNote27">'+explanation+'</p><div class="fleetActions21 fleetReviewActions21">'+back+btn(label,'confirmRefit27()','gold')+'</div></div>',q.local?'Local shipyard':'Nearest available yard')
}
function backRefit27(){
 const r=refitReview27;refitReview27=null;
 if(!r||r.game!==G||r.turn!==G.turn)return dismiss();
 if(r.d)return startSquad15(r.d.anchor,r.d.ids,r.d.dest);
 if(r.origin==='Service records')return openCareer17(r.id);
 if(r.origin==='Fleet refits')return openRefitRoster16();
 if(r.origin==='Fleet operations')return openFleets();
 if(r.origin==='Turn summary')return journal10(true);
 if(r.origin==='Galactic history')return journal10();
 if(r.origin==='Turn brief')return openBrief21();
 if(!r.origin)return dismiss();
 openShip(r.id)
}
function confirmRefit27(){
 const r=refitReview27;
 if(!r||r.game!==G||r.turn!==G.turn||!r.q.ok)return toast('Review the ship’s current orders first.');
 const f=G.ships.find(v=>v.id===r.id),q=refitPlan27(G,r.id);
 if(!q.ok||q.wid!==r.q.wid||q.eta!==r.q.eta||f.sys!==r.from||f.to!==r.to)return toast('Conditions have changed. Review the route again.');
 if(q.local){
  if(f.to!==null&&!cancelCourse(G,f.id))return toast('Departure can no longer be cancelled.');
  refreshMap();return refitOpen27(f,q.wid)
 }
 if(!dispatchRefit27(G,f.id,q.wid))return toast('This ship cannot take a new course.');
 refitReview27=null;target10=null;squadTarget15=null;fleetReview21=null;
 dismiss();toast(f.name+' → '+q.name+' · Refit review on turn '+(G.turn+q.eta)+'.')
}
