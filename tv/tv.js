// The research tree, codex, shipyard, colony and diplomacy panels share this renderer.
const baseTechArt = techArt25;
techArt25 = function(key, extraClass='') {
  if (!Object.hasOwn(TV_PLATES,key)) return baseTechArt(key,extraClass);
  const full = 'url("./plates/'+key+'.webp")';
  const thumb = 'url("./plates/hd/'+key+'.webp")';
  return '<span aria-hidden="true" data-object="'+key+'" class="atlasTile25 techArt25 tvObject '+
    esc(extraClass)+'" style="--tv-full:'+esc(full)+';--tv-small:'+esc(thumb)+'"></span>';
};

function tvDisplayButton() {
  return btn('Display & motion','tvSettings()','tvDisplayButton');
}

function tvSettings() {
  const display = TVDisplay;
  const dialog = el10('tvSettings');
  const screenSize = display.width+' × '+display.height;
  const buttons = (options, current, handler) => Object.entries(options).map(([mode, label]) =>
    '<button type="button" aria-pressed="'+(current===mode)+'" data-option="'+mode+'" onclick="'+handler+
    '(this.dataset.option)">'+esc(label)+'</button>').join('');
  const quality = document.documentElement.dataset.quality;
  const status = display.modes[quality] + ' detail · App surface '+screenSize;
  const detail = quality==='uhd' && display.detected==='hd'
    ? 'This TV is scaling the picture. Ultra HD uses higher detail textures within the available resolution.'
    : 'Automatic selects the detail level from the screen area Android provides.';
  dialog.innerHTML = '<header><h2>Display &amp; motion</h2>'+btn('Done',"el10(\'tvSettings\').close()",'gold')+
    '</header><section><h3>Picture detail</h3><div class="tvChoices">'+
    buttons(display.modes, display.choice, 'tvChooseDisplay')+
    '</div><p class="tvStatus">'+status+'</p><p>'+detail+'</p></section>'+
    '<section><h3>Motion</h3><div class="tvChoices">'+buttons(combatMotionOptions23, combatMotionMode23,'tvChooseMotion')+
    '</div><p>Reduced motion quiets the star map, cinematic scenes and battle effects.</p></section>';
  if (!dialog.open) dialog.showModal();
}

function tvChooseDisplay(mode) {
  TVDisplay.select(mode);
  tvSettings();
  document.querySelector('#tvSettings [data-option="'+mode+'"]').focus();
}
function tvChooseMotion(mode) {
  changeCombatMotion23(mode);
  tvSettings();
  document.querySelector('#tvSettings [data-option="'+mode+'"]').focus();
}

function tvInspect() {
  const key = tree16.goal;
  const field = sciField(key);
  if (!field || !Object.hasOwn(TV_PLATES,key)) return;
  const viewer = el10('tvViewer');
  const label = sciName(G,key);
  viewer.innerHTML = '<header><div><small>'+esc(field.category)+' · '+esc(field.name)+'</small>'+
    '<h2>'+esc(label)+'</h2></div>'+btn('Back to tree',"el10(\'tvViewer\').close()",'gold')+
    '</header><div class="tvStudy">'+techArt25(key,'tvFullObject')+'</div><p>'+
    esc(field.hyper ? 'Further advances refine the equipment in this discipline.' : researchNote25(G,key))+'</p>';
  viewer.showModal();
}

function installTV() {
  const inside = el10('inside');
  // All menus are rebuilt by the game when a campaign changes.
  const addControls = () => {
    const entry = inside.querySelector('.cover25, .menu21 > .barrow');
    if (entry && !entry.querySelector('.tvDisplayButton')) {
      entry.insertAdjacentHTML('beforeend', tvDisplayButton());
    }
    const hero = inside.querySelector('.hero25 .tvObject')?.closest('.hero25');
    if (hero && !hero.querySelector('.tvInspect')) {
      hero.insertAdjacentHTML('beforeend', btn('Enlarge','tvInspect()','tvInspect'));
    }
  };
  new MutationObserver(addControls).observe(inside,{childList:true,subtree:true});
  addControls();

  function modal() {
    return document.querySelector('#tvViewer[open], #tvSettings[open]');
  }
  window.nacreTVBack = () => {
    if (modal()) { modal().close(); return true; }
    if (G?.battle || el10('inside').querySelector('.cover25') && el10('window10').open) return false;
    if (el10('window10').open) {
      if (launchPreview25!==null) title25();
      else dismiss();
      return true;
    }
    if (target10!==null || squadTarget15) { cancelMapCourse21(); return true; }
    return false;
  };
  document.addEventListener('keydown', event => {
    if (event.altKey || event.metaKey || event.ctrlKey) return;
    if (modal() && event.key==='Escape') {
      event.preventDefault();
      event.stopImmediatePropagation();
      modal().close();
      return;
    }
    if (event.target.matches('input, textarea, select, [contenteditable="true"]')) return;
    if (!['ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(event.key)) return;
    const panel = modal() || (el10('window10').open ? el10('window10') : el10('game10'));
    const choices = [...panel.querySelectorAll('button:enabled, summary, select:enabled, input:enabled, a[href]')]
      .filter(el => el.offsetWidth && el.offsetHeight && getComputedStyle(el).visibility!=='hidden');
    const current = document.activeElement;
    let next = choices.find(el=>el.matches('.gold')) || choices[0];
    if (choices.includes(current)) {
      const box = current.getBoundingClientRect();
      const horizontal = event.key==='ArrowLeft' || event.key==='ArrowRight';
      const sign = ['ArrowDown','ArrowRight'].includes(event.key) ? 1 : -1;
      let best = Infinity;
      next = null;
      for (const el of choices) {
        if (el===current) continue;
        const b = el.getBoundingClientRect();
        const dx = b.left + b.width/2 - box.left - box.width/2;
        const dy = b.top + b.height/2 - box.top - box.height/2;
        const forward = sign*(horizontal ? dx : dy);
        const side = Math.abs(horizontal ? dy : dx);
        if (forward <= 3) continue;
        const score = forward + 2.8*side + side*side/forward;
        if (score < best) { next=el; best=score; }
      }
    }
    if (next) {
      event.preventDefault();
      event.stopImmediatePropagation();
      next.focus({preventScroll:true});
      next.scrollIntoView({block:'nearest',inline:'nearest'});
    }
  },true);
}
installTV();
