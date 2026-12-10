// Renders an existing ground report. Animation observes its results and consumes no game state.
const groundWidth23=1000,groundHeight23=344;
const groundColours23=[
 {plate:'#597a7c',top:'#9bb8b4',dark:'#233e43',light:'#a8fcf1',spark:'#99e7e7'},
 {plate:'#86684f',top:'#be9a71',dark:'#493727',light:'#ffd59b',spark:'#f6bb83'}
];
function groundBackdrop23(climate){
 const key=['Tundra','Ocean'].includes(climate)?'tundra':['Terran','Gaia','Swamp'].includes(climate)?'terran':'barren';
 const soil=key==='tundra'?['#60717a','#152735']:key==='terran'?['#545d47','#202c26']:['#644a3c','#261c1c'];
 return {art:scenes[key],soil};
}
function groundShape23(ctx,color,points){
 ctx.fillStyle=color;
 ctx.beginPath();
 ctx.moveTo(points[0],points[1]);
 for(let i=2;i<points.length;i+=2)ctx.lineTo(points[i],points[i+1]);
 ctx.closePath();
 ctx.fill();
}
function groundTerrain23(climate,seed){
 const layer=document.createElement('canvas');
 layer.width=groundWidth23;layer.height=groundHeight23;
 const ctx=layer.getContext('2d');
 if(!ctx)return layer;
 const {soil}=groundBackdrop23(climate);
 const sand=ctx.createLinearGradient(0,132,0,groundHeight23);
 sand.addColorStop(0,soil[0]+'12');sand.addColorStop(.27,soil[0]+'f0');sand.addColorStop(1,soil[1]);
 groundShape23(ctx,sand,[0,185,93,180,217,162,316,150,428,151,539,156,638,149,726,155,846,175,1000,169,1000,344,0,344]);
 const random=offset=>surveyHash15(seed,offset)%10000/10000;
 for(let i=0;i<310;i++){
  const x=random(i*4+1)*1000,y=177+random(i*4+2)*167;
  const deep=(y-147)/200;
  const w=(.5+random(i*4+3)*7)*deep,h=(.5+random(i*4+4)*3)*deep;
  groundShape23(ctx,i%3?soil[1]+'78':soil[0]+'e0',[x-w,y,x-w*.7,y-h,x+w*.27,y-h*1.4,x+w,y-.5,x+w*.45,y+h*.28]);
 }
 // Low breaks in the soil and track lines hold the virtual horizon still.
 groundShape23(ctx,soil[0]+'32',[71,344,225,270,361,219,451,185,534,173,407,204,266,292,193,344]);
 groundShape23(ctx,soil[1]+'74',[807,344,701,270,643,220,570,199,664,229,751,297,868,344]);
 const edge=ctx.createRadialGradient(500,175,112,480,168,578);
 edge.addColorStop(0,'#0000');edge.addColorStop(1,'#020911d9');
 ctx.fillStyle=edge;ctx.fillRect(0,0,groundWidth23,groundHeight23);
 return layer;
}
function groundTokens23(t,side,hits,current){
 const rows=t.details18?.sides[side].rows??[{name:'Marines',count:t.steps[0][side],hearts:1}];
 const size=Math.max(1,t.steps[0][side]),tokens=[];
 let slot=0;
 for(const row of rows){
  const spent=Math.min(hits,row.count*row.hearts);
  hits-=spent;
  const living=row.count-Math.floor(spent/row.hearts);
  const samples=Math.min(row.count,Math.max(1,Math.floor(8*row.count/size)));
  const active=Math.ceil(samples*living/row.count);
  const kind=row.name==='Armor'?'armor':row.name==='Battleoids'?'walker':row.name==='Orbital support'?'orbital':'company';
  for(let k=0;k<samples;k++,slot++){
   if(k>=active||!current)continue;
   tokens.push({slot,kind,fraction:k||!living?1:(row.hearts-spent%row.hearts)/row.hearts});
  }
 }
 return tokens;
}
function groundPosition23(side,slot,progress){
 const rank=Math.floor(slot/4),lane=slot%4;
 const x=385-lane*73-rank*29+Math.min(1,progress)*42;
 return {x:side?1000-x:x,y:210+rank*61+(lane%2)*19-lane*8,k:.89+rank*.26+lane*.028};
}
function groundVehicle23(ctx,kind,p){
 if(kind==='armor'){
  groundShape23(ctx,'#111b20',[-28,-1,-24,-11,21,-11,29,-2,26,6,-26,6]);
  groundShape23(ctx,p.dark,[-26,-6,4,-6,11,3,-26,3]);
  groundShape23(ctx,p.plate,[-28,-12,-18,-22,11,-20,28,-12,24,-4,-25,-4]);
  groundShape23(ctx,p.top,[-28,-12,-10,-17,14,-16,28,-12,13,-9,-23,-9]);
  groundShape23(ctx,p.dark,[-14,-25,-9,-30,5,-31,13,-24,8,-18,-12,-20]);
  groundShape23(ctx,p.plate,[-12,-25,-7,-29,6,-28,12,-24,5,-21]);
  groundShape23(ctx,p.top,[4,-26,32,-27,35,-24,5,-23]);
  ctx.fillStyle=p.light;ctx.fillRect(16,-13,6,2);
  ctx.fillStyle='#adc2bb52';
  for(let j=-22;j<22;j+=7)ctx.fillRect(j,0,4,2);
  return;
 }
 if(kind==='walker'){
  groundShape23(ctx,p.dark,[-11,-27,-9,-12,-16,0,-6,1,0,-10,-1,-25]);
  groundShape23(ctx,p.plate,[5,-28,11,-16,19,-11,19,0,10,0,10,-9,-2,-14,-1,-27]);
  groundShape23(ctx,p.dark,[-17,-39,-8,-52,5,-52,15,-39,12,-20,-15,-20]);
  groundShape23(ctx,p.plate,[-13,-39,-8,-48,6,-47,12,-36,8,-28,-12,-27]);
  groundShape23(ctx,p.top,[-12,-41,-7,-46,7,-45,10,-40,3,-36]);
  groundShape23(ctx,p.dark,[9,-36,28,-29,28,-22,7,-25]);
  groundShape23(ctx,p.plate,[11,-36,29,-29,28,-25,10,-29]);
  ctx.fillStyle=p.light;ctx.fillRect(1,-42,8,2);
  return;
 }
 if(kind==='orbital'){
  groundShape23(ctx,p.dark,[-36,-20,-16,-25,1,-17,24,-41,33,-41,15,-18,37,-19,34,-15,4,-11,-31,-13]);
  groundShape23(ctx,p.plate,[-38,-20,-26,-23,-9,-21,4,-27,21,-26,34,-22,40,-18,15,-17,2,-14,-24,-15]);
  groundShape23(ctx,p.top,[-10,-21,4,-27,21,-25,31,-22,9,-20]);
  ctx.fillStyle=p.light;ctx.fillRect(22,-21,6,2);
  return;
 }
 // One silhouette denotes a company. Counter totals remain in the report above.
 for(const dx of [-10,5]){
  ctx.save();ctx.translate(dx,dx<0?-2:2);
  groundShape23(ctx,p.dark,[-5,-19,5,-20,5,-7,10,0,4,2,0,-5,-3,-5,-8,0,-11,0,-6,-11]);
  groundShape23(ctx,p.plate,[-7,-22,-2,-28,5,-27,8,-23,7,-16,-2,-15,-7,-19]);
  groundShape23(ctx,p.top,[-6,-23,-2,-26,4,-25,6,-22,1,-20]);
  groundShape23(ctx,p.dark,[-2,-30,-3,-34,1,-37,7,-36,9,-33,7,-29,1,-28]);
  groundShape23(ctx,p.plate,[0,-35,3,-37,8,-35,9,-32,2,-32]);
  groundShape23(ctx,p.dark,[6,-24,12,-21,16,-23,18,-21,10,-18,3,-19]);
  ctx.fillStyle=p.light;ctx.fillRect(5,-33,3.5,1.5);
  ctx.restore();
 }
}
function groundActor23(ctx,side,unit,pos,recoil){
 const colour=groundColours23[side],scale=pos.k;
 ctx.save();ctx.translate(pos.x,pos.y);ctx.scale(side?-scale:scale,scale);
 ctx.fillStyle='#0914198f';
 ctx.beginPath();ctx.ellipse(-2,2,unit.kind==='armor'?30:unit.kind==='orbital'?33:19,6,0,0,Math.PI*2);ctx.fill();
 ctx.translate(-recoil,0);
 groundVehicle23(ctx,unit.kind,colour);
 if(unit.fraction<1){
  // A steady hull cue marks a surviving group that took a wound.
  ctx.fillStyle='#ffb77c';ctx.fillRect(7,-5,3,2);
 }
 ctx.restore();
}
function groundEffect23(ctx,hit,from,to,phase,removed){
 const strength=Math.sin(Math.PI*Math.min(1,phase));
 const sparks=groundColours23[1-hit].spark;
 const mx=from.x+(hit?-18:18),my=from.y-23,tx=to.x,ty=to.y-13;
 if(phase<.39){
  const head=Math.min(1,phase/.31),tail=Math.max(0,head-.46);
  ctx.save();ctx.strokeStyle=sparks;ctx.globalAlpha=.64*strength;ctx.shadowColor=sparks;ctx.shadowBlur=8;
  ctx.beginPath();ctx.lineWidth=2;ctx.moveTo(mx+(tx-mx)*tail,my+(ty-my)*tail);
  ctx.lineTo(mx+(tx-mx)*head,my+(ty-my)*head);ctx.stroke();
  ctx.restore();
 }
 if(phase>.23){
  const life=(phase-.23)/.77,radius=(removed?58:34)*life+6;
  const dust=ctx.createRadialGradient(tx,ty-4,1,tx,ty-2,radius);
  dust.addColorStop(0,'#efb48d81');dust.addColorStop(.53,'#a694754c');dust.addColorStop(1,'#a6947500');
  ctx.save();ctx.globalAlpha=.84*(1-life);ctx.fillStyle=dust;
  ctx.translate(tx,ty);ctx.scale(1,.54);ctx.translate(-tx,-ty);ctx.fillRect(tx-radius,ty-radius,radius*2,radius*2);
  ctx.restore();
  ctx.save();ctx.globalAlpha=(1-life)*.76;ctx.fillStyle='#ffe0a5';
  for(let j=0;j<5;j++)ctx.fillRect(tx+Math.cos(j*2.4)*life*35,ty-3+Math.sin(j*2.4)*life*29,2,2);
  ctx.restore();
 }
}
function groundLanding23(ctx,phase){
 const y=171-(1-phase)**2*122,x=249-phase*23;
 ctx.save();ctx.translate(x,y);
 ctx.globalAlpha=Math.min(1,(1-phase)*5);
 const downwash=ctx.createRadialGradient(1,22,2,0,31,47);
 downwash.addColorStop(0,'#8eebe9b0');downwash.addColorStop(1,'#90e1de00');
 ctx.fillStyle=downwash;ctx.fillRect(-50,4,100,75);
 groundShape23(ctx,'#202d37',[-51,0,-27,-15,14,-12,38,-6,54,4,33,16,-41,11]);
 groundShape23(ctx,'#5e7478',[-51,0,-27,-15,13,-12,37,-6,15,1,-32,5]);
 groundShape23(ctx,'#34494e',[-43,5,-19,0,11,4,17,13,-34,12]);
 groundShape23(ctx,'#99cff0',[22,-5,38,-4,47,2,31,2]);
 groundShape23(ctx,'#80c9c4',[-30,10,-12,11,-13,14,-32,13]);
 groundShape23(ctx,'#80c9c4',[16,12,37,8,36,12,19,16]);
 ctx.restore();
}
function drawGroundScene23(view,animate){
 const {scene,t,index,hitsRight,terrain,motion}=view;
 const ctx=scene.getContext('2d');if(!ctx)return;
 if(view.frame)cancelAnimationFrame(view.frame);
 view.frame=0;
 const now=t.steps[index],end=t.steps.length-1,previous=t.steps[Math.max(0,index-1)];
 const hits=[index-hitsRight[index],hitsRight[index]];
 const hit=index?(t.details18?.loss[index-1]??Number(previous[1]>now[1])):null;
 const teams=hits.map((n,side)=>groundTokens23(t,side,n,now[side]));
 const removed=index&&previous[hit]>now[hit];
 const beforeHits=hits.map((h,side)=>h-Number(side===hit&&index>0));
 const before=index?groundTokens23(t,hit,beforeHits[hit],previous[hit]):[];
 const target=before.find(unit=>removed&&!teams[hit].some(s=>s.slot===unit.slot))??before[0];
 const shooter=hit===null?null:teams[1-hit][0];
 const moving=Boolean(animate&&!motion&&index>0&&target&&shooter);
 const arrival=animate&&!motion&&index===0&&t.kind==='landing';
 let start=null;
 function draw(timestamp){
  if(!groundReplayActive23(view))return;
  if(start===null)start=timestamp;
  const phase=moving||arrival?Math.min(1,(timestamp-start)/(arrival?660:430)):1;
  const forward=Math.max(0,index-1+phase)/Math.max(1,end);
  ctx.clearRect(0,0,groundWidth23,groundHeight23);
  ctx.drawImage(terrain,0,0);
  if(arrival&&phase<1)groundLanding23(ctx,phase);
  teams.forEach((team,side)=>{
   for(const unit of team)groundActor23(ctx,side,unit,groundPosition23(side,unit.slot,forward),moving&&side!==hit&&unit===shooter?4*Math.sin(Math.PI*phase):0);
  });
  if(moving&&removed&&phase<.56&&!teams[hit].some(unit=>unit.slot===target.slot)){
   ctx.save();ctx.globalAlpha=Math.min(1,(.56-phase)/.25);
   groundActor23(ctx,hit,target,groundPosition23(hit,target.slot,forward),0);ctx.restore();
  }
  if(moving&&phase<1)groundEffect23(ctx,hit,groundPosition23(1-hit,shooter.slot,forward),groundPosition23(hit,target.slot,forward),phase,removed);
  view.frame=phase<1?requestAnimationFrame(draw):0;
 }
 draw(performance.now());
}
