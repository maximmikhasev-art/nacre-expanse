function codexLabels18(s,k){
 const t=TECHS[k],ref=s.colonies.find(c=>c.id===0)||s.colonies[0],project=ref?ecProject(s,ref,codexProject18(k)):PROJECTS[codexProject18(k)];
 if(!t)return '';
 if(t.slot==='archive')return k==='mutation'?'Permanent decision':k==='planet'?'Orbital construction':'Empire-wide';
 if(project)return project.cost+' PP · '+project.upkeep+' BC upkeep'+(ref?' at '+s.worlds[ref.id].name:'');
 return codexGroup18(k)
}
function codexDifference18(s,k,trait=null){
 const x=codexProjection18(s,k,trait);if(!x)return '';
 const changed=['food','pp','rp','income','growth','capacity'].filter(field=>x.before[field]!==x.after[field]);
 if(!changed.length)return '<p class="sub">The current jobs and population show no immediate output change.</p>';
 const names={food:'Food',pp:'Industry',rp:'RP',income:'Net BC',growth:'Growth · k',capacity:'Capacity · M'};
 return '<div class="delta18">'+changed.map(field=>'<span>'+names[field]+' <b>'+x.before[field]+' → '+x.after[field]+'</b></span>').join('')+'</div><small>Without → with this effect alone. Jobs and the current date stay fixed.</small>'
}
function codexChooseUI18(k){
 if(!codexChoose18(G,k))return toast('This adaptation is unavailable.');
 save10();refreshMap();openCodex18('mutation');toast(adaptations18[k][0]+' adopted.')
}
function codexOrderUI18(id){
 if(!codexOrder18(G,id))return toast('Review the construction queue at this world.');
 save10();refreshMap();openCodex18('planet');toast('Artificial planet added at '+G.worlds[id].name+'.')
}
function codexSitesUI18(){
 const rows=G.colonies.map(c=>{
  const w=G.worlds[c.id],z=G.stars[w.sys],site=codexOrbit18(G,z.id);
  const record=G.codex18.orbits.find(v=>v.sys===z.id),made=record&&G.worlds[record.wid];
  const q=G.colonies.find(d=>G.worlds[d.id].sys===w.sys&&d.queue.includes('planet'));
  if(!site&&!made)return '';
  if(made)return record.origin===c.id||!G.colonies.some(x=>x.id===record.origin)&&c===G.colonies.find(d=>G.worlds[d.id].sys===w.sys)?'<div class="world18">'+planetIcon(made,44)+'<div><b>'+esc(made.name)+'</b><small>Formed on turn '+record.turn+' · '+made.size+' · '+made.climate+' · '+(made.owner===null?'Vacant':'Settled')+'</small></div>'+btn('View system','dismiss();focusStar('+z.id+');openSystem('+z.id+','+made.id+')')+'</div>':'';
  const y=economy(G).rows[c.id],price=PROJECTS.planet.cost;
  const status=q?'In queue at '+esc(G.worlds[q.id].name):!G.tech.includes('planet')?'Discovery required':c.queue.length>=7?'Queue full':y.pp?'About '+Math.ceil(price/y.pp)+' turns before existing work or earlier orders':'Assign workers to begin production';
  return '<div class="world18">'+planetIcon({climate:'Barren'},44)+'<div><b>'+esc(w.name)+' · '+site.label+'</b><small>'+site.size+' · '+site.capacity+' million initial capacity · '+price+' PP</small><small>'+status+'</small></div><div class="barrow">'+(!q&&G.tech.includes('planet')?btn('Queue world','codexOrderUI18('+c.id+')','gold',c.queue.length>=7||!!G.over||!!G.council.pending||!!G.battle):'')+btn('Build','openBuild('+c.id+')')+'</div></div>'
 }).join('');
 return '<div class="sites18"><h4>Orbital construction</h4><p>One belt or giant can be converted in each system with a spare orbit. Any colony there can assemble it. The completed world has normal gravity and abundant minerals. It begins uninhabited.</p>'+(rows||'<p>Your colonised systems have no vacant construction sites.</p>')+'</div>'
}
function codexMutationUI18(trial){
 if(!G.tech.includes('mutation'))return '<p>Research or acquire the application first. Each positive adaptation costs three or four of the available picks.</p>';
 const chosen=G.codex18.trait;
 if(chosen)return '<div class="world18"><div><b>'+adaptations18[chosen][0]+' adopted</b><small>'+adaptations18[chosen][2]+'</small>'+codexDifference18(G,'mutation',chosen)+'</div></div>';
 const choices=Object.keys(adaptations18).filter(k=>codexCan18(G,k));
 if(!choices.includes(trial))trial=choices[0];
 const v=adaptations18[trial];
 return '<h4>Choose one permanent adaptation</h4><p>Four picks are available. Unspent picks expire. The preview leaves your founding traits and elected government unchanged.</p><div class="barrow">'+choices.map(k=>btn(adaptations18[k][0],"codexDetail18('mutation','"+k+"')",k===trial?'active':'')).join('')+'</div><p><b>'+v[0]+' · '+v[1]+' picks</b><br>'+v[2]+'</p>'+codexDifference18(G,'mutation',trial)+'<div class="barrow">'+btn('Adopt permanently',"codexChooseUI18('"+trial+"')",'gold',!!G.over||!!G.council.pending||!!G.battle)+'</div>'
}
function codexDetail18(k,trial=null){
 const f=sciField(k),node=el10('cxBody18');if(!node||!f||f.hyper)return;
 const status=sciApplicationStatus(G,f,k),known=G.tech.includes(k);
 const p=PROJECTS[codexProject18(k)],gear=!!TECHS[k].slot&&!['archive','drive','fuel'].includes(TECHS[k].slot);
 const orders=btn('View in research tree',"openTechnology16('"+k+"')",'active')+(gear&&known?btn('Design dock','openDock(0)'):'')+(p&&known&&k!=='planet'&&G.colonies.length?btn('Colony queue','openBuild('+G.colonies[0].id+')'):'');
 const group=f.keys.filter(x=>x!==k);
 node.innerHTML='<div class="cxTitle18">'+techArt25(k,'cxHero25')+'<div><small>'+esc(f.category)+' · '+esc(f.name)+' · '+f.cost+' RP</small><h3>'+esc(sciName(G,k))+'</h3></div></div><b class="cxLabel18">'+status+' · '+esc(codexLabels18(G,k))+'</b><p>'+esc(codexEffect18(G,k))+'</p>'+codexDifference18(G,k)+(k==='planet'?codexSitesUI18():k==='mutation'?codexMutationUI18(trial):'')+'<div class="barrow">'+orders+'</div>'+(group.length?'<hr><small>'+(f.general||creative13(G)?'Other applications in the same discovery':'Other choices in this field')+'</small><div class="barrow">'+group.map(key=>btn(sciName(G,key),"codexDetail18('"+key+"')")).join('')+'</div>':'');
 for(const button of document.querySelectorAll('#cxList18 [data-tech]'))button.classList.toggle('selected',button.dataset.tech===k);
 node.scrollTop=0
}
function codexFilter18(pick=null){
 const q=el10('cxSearch18').value.toLowerCase().trim(),kind=el10('cxKind18').value,owned=el10('cxKnown18').checked;
 const list=Object.keys(TECHS).filter(k=>!owned||G.tech.includes(k)).filter(k=>!kind||codexGroup18(k)===kind).filter(k=>!q||[sciName(G,k),sciField(k).category,sciField(k).name,codexEffect18(G,k)].some(t=>t.toLowerCase().includes(q)));
 el10('cxCount18').textContent=list.length+' of '+Object.keys(TECHS).length+' applications';
 el10('cxList18').innerHTML=list.map(k=>'<button data-tech="'+k+'" onclick="codexDetail18(\''+k+'\')">'+techArt25(k,'cxTile25')+'<span>'+esc(sciName(G,k))+'<small>'+esc(sciApplicationStatus(G,sciField(k),k))+'</small></span></button>').join('');
 if(!list.length){el10('cxBody18').innerHTML='<p>No matches. Try a shorter search or choose a different group.</p>';return}
 const selected=list.includes(pick)?pick:list[0];codexDetail18(selected);
 const active=el10('cxList18').querySelector('.selected');el10('cxList18').scrollTop=active?.offsetTop||0
}
function openCodex18(k=null){
 if(!G.horizon18)return openResearch();
 const groups=[...new Set(Object.keys(TECHS).map(codexGroup18))];
 const top='<div class="barrow">'+btn('Research','openResearch()')+btn('Artificial planets',"openCodex18('planet')")+btn('New traits',"openCodex18('mutation')",G.tech.includes('mutation')&&!G.codex18.trait?'gold':'')+btn('Ancient technology','openRelic18()')+'</div>';
 const tools='<div class="cxTools18"><input id="cxSearch18" type="search" aria-label="Search applications" placeholder="Search by name, effect or field" oninput="codexFilter18()"><select id="cxKind18" aria-label="Application type" onchange="codexFilter18()"><option value="">All applications</option>'+groups.map(x=>'<option>'+esc(x)+'</option>').join('')+'</select><label><input type="checkbox" id="cxKnown18" onchange="codexFilter18()"> Known only</label><small id="cxCount18" aria-live="polite"></small></div>';
 show('Applications','<div class="codex18">'+top+tools+'<div class="cxGrid18"><div id="cxList18"></div><div id="cxBody18"></div></div></div>',G.tech.length+' known · '+G.scienceDone.length+' research fields completed',true);
 codexFilter18(k||(G.tech.includes('mutation')&&!G.codex18.trait?'mutation':G.tech.includes('planet')?'planet':G.study||'seeds'))
}
function codexKit18(d){
 const keys=[...d.groups.map(g=>g.key),...d.specials];
 return keys.length?'<details class="arrayNotes17"><summary>Installed effects</summary>'+keys.map(k=>'<p><b>'+esc(recoveredName20(k)||sciName(G,k))+'</b> '+esc(recoveredRule20(k)||codexEffect18(G,k))+'</p>').join('')+'</details>':''
}
