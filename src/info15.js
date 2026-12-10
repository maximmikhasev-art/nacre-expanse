// Manual, PDF p. 46. Store only observations made during diplomatic contact.
// Indices 1..4 represent population in thousands, local structures, fleet
// index and advances. Foreign holdings use the same order, with an absent
// structures figure wherever the economy has no per-colony building registry.
const INFO_CAP15=192;
function infoFleet15(s,r=null){
 // Common scale for the board's two ship models. This is a comparison of
 // initial integrity plus power, not an odds estimate or a combat modifier.
 if(!r)return s.ships.reduce((sum,f)=>{
  if(!f.design)return sum;
  const a=dockRating(f);
  return sum+10+2*dockCP(f)+Math.floor(a*.35)+Math.floor(a/4)+
    (s.custom?0:s.race==='Ivolan'?5:s.race==='Valei'?3:['Cairren','Talve'].includes(s.race)?2:0)
 },0);
 const level=polLevel(s);
 return (s.horizon18?fleets18(r).flatMap(p=>p.units):r.patrol?.units||[]).reduce((n,u)=>n+9+level+Math.floor(level/3)+5*u.tier,0)
}
function infoRow15(s){
 const row=[s.turn,s.colonies.reduce((n,c)=>n+c.pop,1000*s.transfers.length),
  s.colonies.reduce((n,c)=>n+c.built.length,0),infoFleet15(s),
  s.tech.length+s.hyper.reduce((n,v)=>n+v,0)];
 for(const r of s.rivals){
  if(!r.met){row.push(null,null,null,null);continue}
  row.push(Object.values(r.pops).reduce((n,v)=>n+v,0),null,infoFleet15(s,r),r.tech.length)
 }
 return row
}
function initInfo15(s){
 s.history15=[infoRow15(s)]
}
function recordInfo15(s){
 const past=s.history15,row=infoRow15(s);
 if(past.at(-1)?.[0]===s.turn){past[past.length-1]=row;return}
 past.push(row);
 // Thin older samples only. The opening and at least 96 recent turns
 // survive every compaction. The renderer plots actual dates, never array indices.
 if(past.length>INFO_CAP15)s.history15=past.filter((_,i)=>i>=96||i%2===0)
}
function validInfo15(s){
 const rows=s.history15;
 if(!Array.isArray(rows)||!rows.length||rows.length>INFO_CAP15)return false;
 let last=0;
 const num=(v,n)=>Number.isSafeInteger(v)&&v>=0&&v<=n;
 for(const row of rows){
  if(!Array.isArray(row)||row.length!==5+s.rivals.length*4||
    !num(row[0],s.turn)||row[0]<=last||!num(row[1],1e9)||!num(row[2],1e6)||!num(row[3],1e10)||!num(row[4],1e7))return false;
  last=row[0];
  for(let i=0;i<s.rivals.length;i++){
   const at=5+4*i,r=s.rivals[i];
   if(row[at+1]!==null)return false;
   if(row[at]===null){
    if(row[at+2]!==null||row[at+3]!==null)return false
   }else if(!r.firstContact||r.firstContact>last||!num(row[at],1e9)||!num(row[at+2],1e10)||!num(row[at+3],1e7))return false
  }
 }
 if(last!==s.turn)return false;
 // A historical finding can differ from this turn's live status after
 // a trade, a promotion, a migration, or a change in fleet composition.
 return true
}
