// Refit orders move a single commissioned hull. Only a planet ID travels with
// the ship. Recompute the proposal at the destination using current research.
function refitYardIssue27(s,c,f){
 if(!c||s.worlds[c.id]?.owner!=='me')return 'This colony is no longer under your control.';
 if(!dockCanFit(c,f.design))return 'This hull needs a Star Base or better.';
 if(s.generation20&&ecBlocked14(s,s.worlds[c.id].sys))return 'The yard is under blockade.';
 if(c.queue.some(isDock26))return 'Finish existing ship orders before starting a refit here.';
 if(!dockCapacity26(s,c))return 'All seven construction slots are full.';
 return ''
}
function refitPlan27(s,id){
 const fail=reason=>({ok:false,local:false,wid:null,name:'',eta:null,reason});
 const f=s.ships.find(x=>x.id===id);
 if(!f?.design)return fail('Only commissioned hulls can be refitted.');
 if(!squadFree15(s))return fail(s.over?'The campaign has ended.':'Resolve the current decision before ordering a refit.');
 if(!fleetCanOrder(s,f))return fail(f.recalled16?'Fuel access lost. Return to port is compulsory.':f.retreat14===s.turn?'The ship is withdrawing. Await departure.':'Out of communications range. Await arrival.');
 if(!canTravel13(s)||!s.tech.includes('fuel'))return fail(fold13(s)?'Research Chemistry for fuel cells.':'Research Nuclear Fission and Chemistry first.');
 const hull=DOCK_HULLS[f.design.hull];
 if(hull.need&&!s.tech.includes(hull.need))return fail('Research '+TECHS[hull.need].name+' before refitting this hull.');
 const choices=[],skipped=new Set(),legs=new Map();
 for(const c of s.colonies){
  const w=s.worlds[c.id];
  if(w?.owner!=='me'||!dockCanFit(c,f.design))continue;
  const issue=refitYardIssue27(s,c,f);
  if(issue){skipped.add(issue);continue}
  const local=!f.underway&&w.sys===f.sys,same=w.sys===f.to;
  let eta=0,distance=0,via='';
  if(same){
   const p=fleetPos(s,f),star=s.stars[w.sys];
   distance=pc11(s)*Math.hypot(p.x-star.x,p.y-star.y);eta=f.left;via=f.via
  }else if(!local){
   if(!legs.has(w.sys))legs.set(w.sys,route(s,id,w.sys));
   const leg=legs.get(w.sys);
   if(!leg.ok){skipped.add(leg.reason);continue}
   eta=leg.turns;distance=leg.distance;
   via=leg.worm?'Wormhole':leg.instant?'Star gate':leg.gate?'Jump gate':'Hyperspace'
  }
  choices.push({ok:true,reason:'',wid:c.id,sys:w.sys,name:w.name,eta,local,via,distance,same});
  if(local)break
 }
 // A local yard wins. Remaining ties use route distance, then stable planet ID.
 choices.sort((a,b)=>a.eta-b.eta||a.distance-b.distance||a.wid-b.wid);
 return choices[0]||fail(skipped.size?[...skipped].join(' '):f.design.hull>=2?'No suitable yard. Build a Star Base or better at one of your colonies.':'A colony under your control is required.')
}
function dispatchRefit27(s,id,expectedWid=null){
 const q=refitPlan27(s,id);
 if(!q.ok||q.local||expectedWid!==null&&q.wid!==expectedWid)return false;
 const f=s.ships.find(x=>x.id===id);
 if(f.refit27?.wid===q.wid)return false;
 if(!q.same&&!sendShip(s,id,q.sys))return false;
 delete f.plan;delete f.refitAt27;
 f.refit27={wid:q.wid};
 return true
}
function refitArrival27(s,f){
 const wid=f.refit27?.wid,w=s.worlds[wid];
 delete f.refit27;
 if(!w||w.sys!==f.sys)return false;
 const issue=refitYardIssue27(s,colonyAt(s,wid),f);
 const text=issue?issue+' The ship is holding in orbit.':DOCK_HULLS[f.design.hull].name+' in orbit. Review upgrades and production cost before starting work.';
 logEvent(s,f.name+' · Refit at '+w.name,text,f.sys,'arrival');
 f.refitAt27=s.turn;
 Object.assign(s.log[0],{refitShip27:f.id,refitYard27:wid});
 return true
}
