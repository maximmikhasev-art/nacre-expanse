// Read-only browsing never commits an order. A single button on the selected
// application or field changes current research.
function sciMedal(i){
 const designs=[
 '<path d="M5 29V14l8 4v-6l7 5V6h5l2 23zM10 23h3m3 0h3m3 0h2"/><path d="M6 31h22"/>',
 '<path d="M20 3 7 19h8l-3 12 14-18h-8z" fill="currentColor" fill-opacity=".32"/>',
 '<path d="M12 5h9m-7 0v10L6 27q-1 3 3 3h16q4 0 2-4l-8-11V5M11 20h11"/><circle cx="16" cy="25" r="1"/><circle cx="20" cy="23" r=".8"/>',
 '<circle cx="17" cy="11" r="5"/><path d="M7 29v-3a10 9 0 0 1 20 0v3zM4 20Q0 7 10 9M30 20q4-13-6-11M6 15q-5 1-4 10h4M28 15q5 1 4 10h-4"/>',
 '<path d="M8 8h18v18H8zM13 13h8v8h-8zM12 4v4m5 0V4m5 0v4M12 26v4m5 0v-4m5 0v4M4 12h4m0 5H4m0 5h4m18-10h4m0 5h-4m0 5h4"/>',
 '<path d="M8 3c0 14 18 14 18 28M26 3c0 14-18 14-18 28M10 7h14m-12 5h10m-10 10h10M10 27h14"/>',
 '<ellipse cx="17" cy="17" rx="15" ry="5.5"/><ellipse cx="17" cy="17" rx="15" ry="5.5" transform="rotate(60 17 17)"/><ellipse cx="17" cy="17" rx="15" ry="5.5" transform="rotate(-60 17 17)"/><circle cx="17" cy="17" r="2" fill="currentColor"/>',
 '<path d="M4 23a13 13 0 0 1 26 0M7 23a10 10 0 0 1 20 0M2 26h30M12 26v-6l5-4 5 4v6"/>'
 ];
 return '<svg aria-hidden="true" viewBox="0 0 34 34" width="32" height="32" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linejoin="round" stroke-linecap="round">'+designs[i]+'</svg>';
}
function sciTime(cost,rate){
 const pct=Math.floor(sciProbability(G.rp+rate,cost)*100);
 if(pct)return pct+'% next turn';
 if(!rate)return 'No new RP this turn';
 const n=Math.max(1,Math.floor((cost-G.rp)/rate)+1);
 return 'First chance in '+n+' turn'+(n===1?'':'s');
}
function sciCommit(key){
 if(G.battle||G.council?.pending||!chooseStudy(G,key)){toast('Select an available application.');return}
 delete G.program16;
 const name=studyInfo(G).name;
 dismiss();toast('Research underway · '+name);
}
function researchPick21(s,ledger,options){
 const available=key=>options.includes(key);
 if(s.start==='Pre-Warp'){
  if(available('drive')&&!canTravel13(s))return 'drive';
  if(available('fuel'))return 'fuel';
 }
 const preferred=ledger.short>0?['farm','factory','lab']:['factory','lab','range','farm','colony'];
 return preferred.find(available)||options[0];
}
function sciProjectKey24(key){return ({engineering:'base',colony:'ship',fission:'freight'})[key]||key}
function sciProject(key,empire=null){
 if(key==='planet'&&(typeof G==='undefined'||!G?.horizon18))return null;
 const p=sciProjectKey24(key);
 return Object.hasOwn(PROJECTS,p)?(empire?ecProject(empire,{built:[]},p):PROJECTS[p]):null;
}
function sciApplicationStatus(s,f,key){
 if(s.tech.includes(key))return 'Known';
 if(sciDone(s,f)||!sciFeasible(s,f).includes(key))return 'By exchange';
 if(sciNext(s,f.area)!==f)return 'Locked';
 return sciField(s.study)===f&&(s.study===key||creative13(s)||f.general)?'In progress':'Available';
}
function sciPartners(s,key){return (s.rivals||[]).filter(r=>r.met&&!r.eliminated16&&r.tech.includes(key))}
function sciEquipmentNote(s,key){
 const t=TECHS[key],p=sciProject(key,s);
 if(p){
  const capital=colonyAt(s,s.realm16?.capital??0)||s.colonies[0],k=sciProjectKey24(key);
  const quote=capital?ecProject(s,capital,k):p;
  const place=capital?' · '+s.worlds[capital.id].name:'';
  return quote.cost+' PP · '+(quote.upkeep?quote.upkeep+' BC per turn':'No upkeep')+place;
 }
 if(t.slot==='archive'&&s.horizon18)return codexLabels18(s,key);
 if(t.slot==='archive')return 'Archive only · Exchange possible';
 if(['module','computer','shield','special'].includes(t.slot)&&typeof dockGear==='function'){
  const g=dockGear(s,{hull:0},key),stats=[g.space?g.space+' space':'',g.cost+' PP',g.guard?'+'+g.guard+' guard':'',g.power?'+'+g.power+' power':'',g.agility?'+'+g.agility+' agility':'',g.grade?'Miniaturization '+g.grade+'/5':''].filter(Boolean);
  return 'Frigate · '+stats.join(' · ');
 }
 return ['drive','fuel'].includes(t.slot)?'Fleet-wide':t.slot?'Design dock':'Empire-wide';
}
function researchNote25(s,key){
 const t=TECHS[key],p=sciProject(key);
 return key==='government'?({Unification:'Increases the food and production bonus of Unification.',Feudal:'Further reduces shipbuilding costs.',Dictatorship:'Increases command rating by 50% and raises colony morale.',Democracy:'Increases the research and income bonuses of Democracy.'})[baseGov13(s)]||'Advanced government record. Additional bonuses are limited for this race.':s.horizon18?codexEffect18(s,key):p?.desc||t.desc;
}
function openResearch(key){enterScience25(key)}
function scienceRows11(s,search='',filter=''){
 const q=search.toLowerCase().trim();
 const rows=[];
 for(const f of [SCI_BASIC,...SCI_FIELDS])for(const k of f.keys){
  const name=sciName(s,k),t=TECHS[k],status=sciApplicationStatus(s,f,k);
  if(filter==='available'&&!['Available','In progress'].includes(status)||filter==='known'&&status!=='Known'||filter==='exchange'&&status!=='By exchange'||filter==='contact'&&(status==='Known'||!sciPartners(s,k).length)||filter==='ship'&&(!t.slot||t.slot==='archive'))continue;
  if(q&&![name,f.category,f.name,t.slot,s.horizon18?codexEffect18(s,k):'',sciProject(k)?.desc,t.desc].some(x=>x&&x.toLowerCase().includes(q)))continue;
  rows.push('<button type="button" class="rsRow" onclick="openResearch(\''+k+'\')">'+plate25(k,'indexPlate25')+'<b>'+esc(name)+'</b><span>'+esc(f.category)+'</span><span>'+esc(f.name)+'</span><span class="'+(status==='Known'?'rsKnown':status==='Available'?'rsReady':'')+'">'+status+'</span></button>');
 }
 return '<p class="rsCount" role="status">'+rows.length+' matching application'+(rows.length===1?'':'s')+'</p>'+rows.join('');
}
function scienceFilter11(){
 document.getElementById('rsResults').innerHTML=scienceRows11(G,document.getElementById('rsQuery').value,document.getElementById('rsFilter').dataset.filter);
}
function filterIndex25(button){
 const group=el10('rsFilter');
 group.dataset.filter=button.dataset.filter;
 for(const b of group.querySelectorAll('button'))b.setAttribute('aria-pressed',b===button?'true':'false');
 scienceFilter11()
}
function openScienceIndex11(back){
 const title='Technology index';
 const controls='<div class="rsHead rsSearch">'+btn('Back to research',"openResearch('"+(sciField(back)?back:'')+"')")+
 '<input type="search" id="rsQuery" aria-label="Find technology" placeholder="Find an application, field or effect" oninput="scienceFilter11()">'+
 '<div role="group" aria-label="Filter technologies" id="rsFilter" data-filter="">'+[['','All'],['available','Available'],['known','Known'],['exchange','Exchange'],['contact','Known to a contact'],['ship','Ship design']].map(([v,l])=>'<button type="button" data-filter="'+v+'" onclick="filterIndex25(this)" aria-pressed="'+(!v)+'">'+l+'</button>').join('')+'</div></div>';
 show(title,'<div class="rsScience">'+controls+'<div id="rsResults">'+scienceRows11(G)+'</div></div>',G.tech.length+' known · '+SCI_FIELDS.length+' research fields',true);
}

// The studio’s six existing industrial and scientific illustrations.
function sciDrawing(key){
 const subject=({range:'navigation',range2:'navigation',tanks:'navigation',gate:'cybernet',comm:'cybernet',speed2:'navigation',xeno:'port'})[key]||key;
 return ['port','mine','foundry','cybernet','navigation','ecology'].includes(subject)?sciLegacyArt(subject):projectArt(TECHS[key]?.art||key);
}
function sciLegacyArt(building){
 const shell='<svg viewBox="0 0 96 66" preserveAspectRatio="xMidYMid slice" shape-rendering="crispEdges" aria-hidden="true" style="width:100%;height:100%;display:block">';
 const repeat=(n,x,y,gap,c)=>Array.from({length:n},(_,i)=>'<rect x="'+(x+i*gap)+'" y="'+y+'" width="2" height="1.3" fill="'+c+'"/>').join('');
 const sky='<path fill="#111534" d="M0 0h96v66H0z"/><path fill="#23265a" d="M0 18h96v48H0z"/><path fill="#4b4281" d="M0 28h96v38H0z"/><path fill="#926094" d="M0 35h96v31H0z"/><path fill="#e9908b" d="M0 42h96v24H0z"/><circle r="6" cx="75" cy="14" fill="#ffdcaf"/><circle r="5.5" cx="77" cy="13" fill="#35356a"/>'+Array.from({length:26},(_,i)=>'<rect x="'+(i*37%94)+'" y="'+(i*47%26)+'" width="1" height="1" fill="#cedcff"/>').join('');
 const land='<path d="M0 50l12-12 6 6 17-14 20 15 7-5 7 6 16-13 11 7v26H0z" fill="#352452"/><path fill="#181732" d="M0 49h96v17H0z"/>';
 const city='<path fill="#181732" d="M13 50V30h7V12h9v19h5v19zm58 1V32h6V22h8v29z"/><path fill="#838eb8" d="M22 13h5v35h-5zm57 10h3v24h-3z"/><path stroke="#d3edff" stroke-width="2" d="M22 13v25m57-15v11"/><path fill="#bdcde1" d="M14 18h22l-5 5H18z"/><path fill="#56e5ff" d="M14 18h22v2H14zm57 7h18v2H71z"/><path d="M10 42h73l6 12H4z" fill="#6974a1"/><path d="M9 46h74l3 7H6z" fill="#22234b"/>'+repeat(15,11,48,5,'#ffc76f')+'<path d="M19 37l25-6 9-11h6l-3 10 13 3 4 4-29 2z" fill="#1b1936"/><path fill="#e9f2ff" d="M23 36l21-4 10-11h3l-3 10 13 2 4 2z"/><path fill="#8eeeff" d="M21 36h24v2H21z"/><path d="M31 66l9-12h12l12 12" fill="#45466b"/><path stroke="#ffda90" d="M26 66l11-12m18 0 14 12"/>';
 const mine='<path d="M0 53h96v5H0z" fill="#795161"/><path d="M8 54l10-19h49l9 19" fill="#151730"/><path d="M12 49l8-12h43l9 12" fill="#7f4955"/><path d="M14 49h56v4H14z" fill="#232545"/>'+repeat(10,19,50,5,'#ffc665')+'<path d="M27 34L44 9l28 8 9 20" stroke="#11152e" stroke-width="9" fill="none"/><path d="M27 34L44 9l28 8 9 20" stroke="#ff9c4e" stroke-width="5" fill="none"/><path d="M28 31L43 7l31 9 7 18" stroke="#ffe49d" stroke-width="1" fill="none"/><circle r="5" cx="44" cy="9" fill="#332b47"/><circle r="2" cx="44" cy="9" fill="#9cfaff"/><path d="M71 39l8-6 8 2-4 14H71z" fill="#22203e"/><path d="M73 41l8-5h4l-3 10h-9z" fill="#e58045"/><path d="M25 26h18l5 4v11H24z" fill="#16132e"/><path d="M27 28h14l4 3v3H27z" fill="#a6f9ff"/><path d="M27 36h18v3H27z" fill="#ff9b4a"/><path fill="#b46d55" d="M0 63l12-8 19 8 23-4 9 5 22-12 11 6v8H0z"/>';
 const fuel='<path d="M4 51 33 34 56 29 89 10 72 37 48 44 9 60Z" fill="#163051"/><path d="M20 47 59 27 92 13 71 34 45 42Z" fill="#d7e9fa"/><path d="M46 40 48 30 59 27 55 40 40 51Z" fill="#8eb1ce"/><path d="M17 44 39 38 35 43 4 53Z" fill="#6ff5f7"/><path d="M69 24 76 22 71 28 65 29Z" fill="#22566d"/><path fill="#bdfaff" d="M19 45 41 35 37 40 23 46Z"/>';
 const nodes=[[16,27],[32,17],[42,34],[63,15],[78,35],[50,53],[20,48]];
 const network='<path d="M16 27 32 17 63 15 78 35 50 53 20 48Z M16 27 42 34 32 17 M63 15 42 34 78 35 M20 48 42 34 50 53" fill="none" stroke="#66f4f9" stroke-width="1.7"/>'+nodes.map(([x,y])=>'<circle cx="'+x+'" cy="'+y+'" r="5" fill="#122a4c" stroke="#7ddae4" stroke-width="1.3"/><circle cx="'+x+'" cy="'+y+'" r="2.5" fill="#bbffff"/>').join('');
 const deep='<path d="M0 38h96v28H0z" fill="#271528"/><path d="M0 40h96v3H0zm0 12h96v3H0z" fill="#8a453e"/><path d="M42 36h12v27H42z" fill="#fa7c46"/><path d="M46 33h4v30h-4z" fill="#ffda71"/><path d="M17 38 44 8h7l27 30H68L48 15 27 38Z" fill="#d4bdd0"/><path d="M34 25h28v5H34zm-13 8h54v4H21z" fill="#6c84a5"/><path fill="#f1e9d6" d="M40 5h16v6H40z"/><path d="M40 57 48 65 56 57Z" fill="#ffdf9c"/>';
 const habitat=Array.from({length:8},(_,i)=>{const h=[17,26,34,20,27,42,33,17][i],x=4+11*i;return '<rect x="'+x+'" y="'+(54-h)+'" width="10" height="'+h+'" fill="#1b2641"/><rect x="'+x+'" y="'+(54-h)+'" width="10" height="2" fill="#7dcef6"/>'+Array.from({length:Math.floor((h-3)/5)},(_,j)=>repeat(2,x+2,58-h+j*5,4,j%2?'#ffcf86':'#8bcbef')).join('')}).join('')+'<path d="M0 56h96" stroke="#e7c497" stroke-width="2"/>';
 const subject={port:city,mine,foundry:deep,cybernet:network,navigation:fuel,ecology:habitat}[building];
 return shell+sky+land+subject+'</svg>';
}
