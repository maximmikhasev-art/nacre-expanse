// Cosmetic space effects use the accepted board snapshot and actual combat traces.
let spaceMotion23=null;

function spaceDamage23(before,after){
 const events=[];
 const sum=list=>(list||[]).reduce((total,value)=>total+value,0);
 for(const unit of after.units){
  const old=before.units.find(other=>other.id===unit.id);
  if(!old?.hp)continue;
  const shields=old.arcs?.map((value,index)=>value-(unit.arcs?.[index]||0))||[];
  const shield=sum(shields.filter(value=>value>0));
  const armour=(old.plate||0)-(unit.plate||0),captured=!!unit.prize&&!old.prize,hull=captured?0:old.hp-unit.hp;
  if(shield>0||armour>0||hull>0||captured||unit.disabled&&!old.disabled){
   events.push({id:unit.id,pos:unit.pos,shield,armour,hull,
    arc:((unit.heading||0)+shields.indexOf(Math.max(0,...shields)))%4,
    disabled:unit.hp>0&&unit.disabled&&!old.disabled,destroyed:!unit.hp&&!captured,captured});
  }
 }
 return events;
}

function spaceCancel23(){
 if(!spaceMotion23)return;
 const {frame,timer,canvas,animations,tiles}=spaceMotion23;
 cancelAnimationFrame(frame);
 clearTimeout(timer);
 canvas.remove();
 for(const animation of animations)animation.cancel();
 for(const tile of tiles)tile.classList.remove('spaceCurrent23');
 spaceMotion23=null;
}

function spaceCentre23(grid,pos,rect){
 const cell=grid.querySelector('[data-space-cell23="'+pos+'"]');
 if(!cell)return null;
 const box=cell.getBoundingClientRect();
 return {x:box.left+box.width/2-rect.left,y:box.top+box.height/2-rect.top,
  size:Math.min(box.width,box.height)};
}

function spaceVisual23(grid,before,after,action){
 spaceCancel23();
 if(!grid||before?.sys!==after?.sys||!before?.units||!after?.units)return;
 const rect=grid.getBoundingClientRect();
 if(!rect.width||!rect.height)return;
 const centres=new Map();
 const centre=pos=>{
  if(!centres.has(pos))centres.set(pos,spaceCentre23(grid,pos,rect));
  return centres.get(pos);
 };
 const impacts=spaceDamage23(before,after).filter(e=>centre(e.pos));
 const traces=(after.traces16||[]).flatMap(([a,z,enemy])=>{
  const start=centre(a),end=centre(z);
  if(!start||!end)return [];
  const first=before.units.find(u=>u.id===action?.id);
  const source=first?.pos===a?first:after.units.find(u=>u.pos===a&&u.enemy===enemy);
  const mode=source?.banks?.[source.bank>=0?source.bank:0]?.mode17||'Standard';
  return [{start,end,enemy,mode,arrival:['Standard','Prismatic','Harmonic'].includes(mode)?0.21:0.47,pos:z}];
 });
 const moves=[],turns=[];
 for(const unit of after.units){
  const prev=before.units.find(u=>u.id===unit.id);
  if(!unit.hp||!prev?.hp)continue;
  const icon=grid.querySelector('[data-space-unit23="'+unit.id+'"]');
  const start=centre(prev.pos),end=centre(unit.pos);
  if(prev.pos!==unit.pos&&start&&end)moves.push({icon,start,end,enemy:unit.enemy});
  else if(prev.heading!==unit.heading&&icon?.querySelector('.piece16'))turns.push({icon:icon.querySelector('.piece16'),from:prev.heading,to:unit.heading});
 }
 if(!impacts.length&&!traces.length&&!moves.length&&!turns.length)return;
 const reduce=typeof combatReducedMotion23==='function'?combatReducedMotion23():matchMedia('(prefers-reduced-motion: reduce)').matches;
 const canvas=document.createElement('canvas'),pixelRatio=Math.min(2,devicePixelRatio||1);
 canvas.className='spaceCgi23';
 canvas.setAttribute('aria-hidden','true');
 canvas.dataset.motion=reduce?'reduced':'full';
 canvas.dataset.effects=[moves.length?'flight':'',turns.length?'turn':'',traces.length?'shot':'',
  impacts.some(v=>v.shield)?'shield':'',impacts.some(v=>v.armour)?'armour':'',
  impacts.some(v=>v.hull)?'hull':'',impacts.some(v=>v.disabled)?'disabled':'',
  impacts.some(v=>v.destroyed)?'destroyed':'',impacts.some(v=>v.captured)?'captured':''].filter(Boolean).join(' ');
 canvas.width=Math.ceil(rect.width*pixelRatio);
 canvas.height=Math.ceil(rect.height*pixelRatio);
 grid.append(canvas);
 const ctx=canvas.getContext('2d');
 if(!ctx){canvas.remove();return}
 ctx.scale(pixelRatio,pixelRatio);
 const duration=reduce?480:780,animations=[],tiles=[];
 spaceMotion23={canvas,frame:0,timer:0,animations,tiles};
 if(!reduce){
  for(const move of moves){
   if(!move.icon)continue;
   const dx=move.start.x-move.end.x,dy=move.start.y-move.end.y;
   const tile=move.icon.parentElement;
   tile.classList.add('spaceCurrent23');tiles.push(tile);
   animations.push(move.icon.animate([{transform:'translate('+dx+'px,'+dy+'px)'},{transform:'translate(0,0)'}],
    {duration:610,easing:'cubic-bezier(.42,0,.58,1)'}));
  }
  for(const {icon,from,to} of turns){
   const end=(to-1)*90,start=end+90*((from-to+6)%4-2);
   animations.push(icon.animate([{transform:'rotate('+start+'deg)'},{transform:'rotate('+end+'deg)'}],
    {duration:290,easing:'ease-out'}));
  }
 }
 const begin=performance.now();
 function render(progress){
  ctx.clearRect(0,0,rect.width,rect.height);
  for(const move of moves){
   if(reduce)spaceStaticMove23(ctx,move);
   else spacePlume23(ctx,move,progress);
  }
  for(const trace of traces)spaceShot23(ctx,trace,progress,reduce);
  for(const impact of impacts){
   const delay=reduce?0:traces.find(t=>t.pos===impact.pos)?.arrival||0;
   spaceImpact23(ctx,centre(impact.pos),impact,progress,reduce,delay);
  }
 }
 function frame(now){
  if(!canvas.isConnected||now-begin>=duration){spaceCancel23();return}
  render(Math.min(1,(now-begin)/duration));
  spaceMotion23.frame=requestAnimationFrame(frame);
 }
 if(reduce){
  // Keep static markers briefly to carry order information without travel or flashes.
  render(0);
  spaceMotion23.timer=setTimeout(spaceCancel23,duration);
 }else frame(begin+10);
}
function spaceStaticMove23(ctx,{start,end,enemy}){
 ctx.save();ctx.strokeStyle=enemy?'#ffb18f':'#a2f2fc';ctx.lineWidth=1.25;ctx.globalAlpha=0.8;
 const radius=Math.max(4,end.size*.25);
 ctx.setLineDash([3,4]);ctx.beginPath();ctx.moveTo(start.x,start.y);ctx.lineTo(end.x,end.y);ctx.stroke();
 ctx.setLineDash([]);ctx.beginPath();ctx.arc(end.x,end.y,radius,0,Math.PI*2);ctx.stroke();ctx.restore();
}
function spacePlume23(ctx,{start,end,enemy},progress){
 if(progress>.8)return;
 const deltaX=end.x-start.x,deltaY=end.y-start.y;
 const distance=Math.max(1,Math.hypot(deltaX,deltaY));
 const ratio=Math.min(1,progress/.78), eased=ratio*ratio*(3-2*ratio);
 const x=start.x+deltaX*eased,y=start.y+deltaY*eased;
 const unitX=deltaX/distance,unitY=deltaY/distance, offset=end.size*.2;
 const opacity=Math.sin(ratio*Math.PI)*.94;
 const length=Math.min(28,Math.max(9,distance*.23));
 const tip={x:x-unitX*offset,y:y-unitY*offset};
 ctx.save();
 ctx.globalAlpha=opacity;
 const exhaust=ctx.createLinearGradient(tip.x,tip.y,tip.x-unitX*length,tip.y-unitY*length);
 exhaust.addColorStop(0,'#faffff');
 exhaust.addColorStop(.18,enemy?'#ffa577':'#8af6ff');
 exhaust.addColorStop(1,'transparent');
 ctx.fillStyle=exhaust;
 ctx.beginPath();
 ctx.moveTo(tip.x+unitY*3,tip.y-unitX*3);
 ctx.lineTo(tip.x-unitX*length,tip.y-unitY*length);
 ctx.lineTo(tip.x-unitY*3,tip.y+unitX*3);
 ctx.closePath();ctx.fill();ctx.restore();
}
function spaceShot23(ctx,{start,end,enemy,mode,arrival},progress,reduce){
 const colour=enemy?'#ff906a':mode==='Echo'?'#b79bff':mode==='Flare'?'#ffd99e':mode==='Harmonic'?'#84ffe1':'#96e7ff';
 const beam=mode==='Standard'||mode==='Prismatic'||mode==='Harmonic';
 const timing=arrival;
 const glide=Math.min(1,progress/timing);
 const width=mode==='Flare'?4:2;
 ctx.save();ctx.strokeStyle=colour;ctx.lineWidth=width;ctx.lineCap='round';
 if(reduce){
  ctx.globalAlpha=.8;ctx.setLineDash([4,5]);ctx.beginPath();ctx.moveTo(start.x,start.y);ctx.lineTo(end.x,end.y);ctx.stroke();ctx.restore();return;
 }
 const dx=end.x-start.x,dy=end.y-start.y;
 if(beam&&progress<timing*1.85){
  ctx.globalAlpha=.8*(1-Math.max(0,progress-timing)/(timing*.85));
  ctx.shadowColor=colour;ctx.shadowBlur=12;
  ctx.beginPath();ctx.moveTo(start.x,start.y);ctx.lineTo(start.x+dx*glide,start.y+dy*glide);ctx.stroke();
  ctx.shadowBlur=0;ctx.strokeStyle='#f5fbff';ctx.lineWidth=.9;ctx.stroke();
 }else if(!beam&&progress<timing*1.1){
  const tail=Math.max(0,glide-.13),noseX=start.x+dx*glide,noseY=start.y+dy*glide;
  const fade=ctx.createLinearGradient(start.x+dx*tail,start.y+dy*tail,noseX+.01,noseY);
  fade.addColorStop(0,'transparent');fade.addColorStop(1,colour);
  ctx.strokeStyle=fade;ctx.shadowColor=colour;ctx.shadowBlur=7;
  ctx.beginPath();ctx.moveTo(start.x+dx*tail,start.y+dy*tail);ctx.lineTo(noseX,noseY);ctx.stroke();
  ctx.fillStyle='#fafcff';ctx.beginPath();ctx.arc(noseX,noseY,1.8,0,Math.PI*2);ctx.fill();
 }
 ctx.restore();
}
function spaceImpact23(ctx,point,{id,shield,armour,hull,disabled,destroyed,captured,arc},progress,reduce,delay){
 const time=Math.max(0,(progress-delay)/(1-delay));
 if(progress<delay)return;
 const scatter=destroyed?20:armour||hull?9:4;
 const {x,y,size}=point,radius=Math.max(7,size*(destroyed?0.37:0.29)),angle=arc<0?0:arc*Math.PI/2-Math.PI/2;
 ctx.save();ctx.translate(x,y);
 const alpha=reduce?0.84:Math.pow(1-time,1.4);
 if(shield){
  ctx.globalAlpha=alpha;
  ctx.strokeStyle='#94dfff';ctx.lineWidth=reduce?2:1.1;ctx.shadowColor='#3cb3ee';ctx.shadowBlur=reduce?0:9;
  ctx.beginPath();ctx.ellipse(0,0,radius+time*9,radius*.71+time*5,angle,-Math.PI*.78,Math.PI*.78);ctx.stroke();
  ctx.shadowBlur=0;
 }
 if(hull||armour||destroyed){
  ctx.globalAlpha=alpha;
  const intensity=destroyed?1:.52;
  const bloom=ctx.createRadialGradient(0,0,0,0,0,radius*(.6+time));
  bloom.addColorStop(0,destroyed?'#fff7dd':'#ffebce');bloom.addColorStop(.32,'#fba05b');bloom.addColorStop(1,'transparent');
  if(!reduce){ctx.globalAlpha=alpha*intensity;ctx.fillStyle=bloom;ctx.fillRect(-2*radius,-2*radius,4*radius,4*radius)}
  for(let i=0;i<scatter;i++){
   const a=((i*831+Math.abs(id)*11)%409)/409*Math.PI*2;
   const r=radius*(.39+(i%5)*.09+time*(destroyed?1.68:.69));
   const dx=Math.cos(a)*r,dy=Math.sin(a)*r;
   ctx.globalAlpha=alpha*(1-(i%4)*.14);
   ctx.strokeStyle=i%3===0?'#effaff':'#ffbd7b';ctx.lineWidth=i%4===0?2:1;
   ctx.beginPath();ctx.moveTo(dx,dy);ctx.lineTo(dx+Math.cos(a)*3.3,dy+Math.sin(a)*3.3);ctx.stroke();
  }
 }
 if(disabled||captured){
  ctx.globalAlpha=alpha;ctx.strokeStyle=captured?'#9af3df':'#ffc88b';ctx.lineWidth=1.5;ctx.setLineDash([3,3]);
  ctx.beginPath();ctx.arc(0,0,radius+3,0,Math.PI*2);ctx.stroke();
 }
 ctx.restore();
}
