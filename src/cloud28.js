// Cloud slots are explicit checkpoints. Local turn autosaves remain usable offline.
const cloudKeyStorage28 = slotKey10 + 'cloud-account';
const cloudMaxBytes28 = 2500000;
let cloudSession28 = '';
let cloudView28 = null;

function cloudBase64url28(bytes) {
  return btoa(String.fromCharCode(...bytes)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

async function cloudDigest28(value) {
  const bytes = new TextEncoder().encode(value);
  return cloudBase64url28(new Uint8Array(await crypto.subtle.digest('SHA-256', bytes)));
}

async function makeCloudCode28() {
  const seed = cloudBase64url28(crypto.getRandomValues(new Uint8Array(32)));
  const checksum = (await cloudDigest28('nacre-code-v1.' + seed)).slice(0, 4);
  return 'NACRE1.' + seed + '.' + checksum;
}

async function cloudBearer28(code) {
  if (!globalThis.crypto?.subtle) throw Error('Open the published HTTPS game to use cloud saves.');
  const match = /^NACRE1\.([A-Za-z0-9_-]{43})\.([A-Za-z0-9_-]{4})$/.exec(code);
  if (!match || !(await cloudDigest28('nacre-code-v1.' + match[1])).startsWith(match[2])) {
    throw Error('That sync code is incomplete or mistyped. Copy the whole code from your other device.');
  }
  return cloudDigest28('nacre-cloud-v1.' + match[1]);
}

function activeCloud28(view) {
  return cloudView28 === view && !!el10('cloudPanel28');
}

function cloudProblem28(code) {
  const errors = {
    401: 'The sync code was refused. Reconnect with the code from your other device.',
    403: 'Cloud access was refused. Open the published game and try again.',
    404: 'This cloud slot is empty or has been removed. Refresh the list.',
    412: 'This slot changed on another device. Refresh to review its latest turn before continuing.',
    413: 'This campaign exceeds the cloud save size limit. Use Export save to keep a copy.',
    429: 'The service is busy. Wait a moment, then refresh the list.'
  };
  return errors[code] || 'The cloud service could not complete the request. Refresh the list and try again.';
}

async function cloudRequest28(view, suffix = '', options = {}) {
  const endpoint = window.NACRE_CLOUD_ENDPOINT;
  if (!endpoint) throw Error('Open the published game to use cloud saves.');
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 20000);
  try {
    let response;
    try {
      response = await fetch(new URL('/api/saves' + suffix, endpoint), {
        method: options.method || 'GET', body: options.body,
        headers: {Authorization: 'Bearer ' + view.bearer, ...options.headers},
        cache: 'no-store', credentials: 'omit', redirect: 'error',
        referrerPolicy: 'no-referrer', signal: controller.signal
      });
    } catch {
      throw Error('The cloud service could not be reached. Check your connection and try again.');
    }
    if (!response.ok) throw Error(cloudProblem28(response.status));
    return await response.json();
  } finally {
    clearTimeout(timer);
  }
}

function cloudDate28(iso) {
  const time = new Date(iso);
  return Number.isFinite(time.getTime()) ? time.toLocaleString(undefined, {
    month:'short', day:'numeric', year:'numeric', hour:'numeric', minute:'2-digit'
  }) : '';
}

function cloudMetadata28(row) {
  return Number.isInteger(row?.slot) && row.slot >= 0 && row.slot <= 3 &&
    Number.isSafeInteger(row.revision) && row.revision > 0 && Number.isSafeInteger(row.turn) &&
    row.turn > 0 && typeof row.updatedAt === 'string';
}

function cloudRow28(view, slot) {
  const meta = view.slots.get(slot);
  const description = meta ? (meta.race ? meta.race + ' · ' : '') + 'Turn ' + meta.turn : (view.fresh ? 'Empty' : 'Awaiting refresh');
  const date = meta ? '<small>' + esc(cloudDate28(meta.updatedAt)) + '</small>' : '';
  const locked = view.busy || !view.fresh;
  const saveDisabled = locked || launchPreview25 !== null;
  return '<section class="cloudRow28" data-cloud-slot="' + slot + '" aria-label="Cloud slot ' + slot + '">' +
    '<div><small>Cloud slot ' + slot + '</small><strong>' + esc(description) + '</strong>' + date + '</div><div class="barrow">' +
    '<button type="button" data-cloud-save="' + slot + '" onclick="saveCloud28(' + slot + ')"' + (saveDisabled ? ' disabled' : '') + '>Save to cloud</button>' +
    '<button type="button" data-cloud-load="' + slot + '" onclick="loadCloud28(' + slot + ')"' + (locked || !meta ? ' disabled' : '') + '>Load from cloud</button></div></section>';
}

function cloudPairing28(view) {
  if (!view.code) {
    return '<div class="cloudPair28"><p>Create a private sync code on the device with your campaign. Use the same code on your iPad.</p>' +
      btn('Create sync code', 'connectCloud28(true)', 'gold', view.busy) +
      '<div class="cloudConnect28"><label for="cloud28-input">Use an existing sync code</label>' +
      '<input id="cloud28-input" type="password" maxlength="160" autocomplete="off" autocorrect="off" autocapitalize="none" spellcheck="false" ' +
      'placeholder="Paste sync code" value="' + esc(view.entry || '') + '" oninput="cloudView28.entry=this.value" ' +
      'onkeydown="if(event.key===\'Enter\'){event.preventDefault();connectCloud28(false)}">' +
      btn('Connect', 'connectCloud28(false)', '', view.busy) + '</div></div>';
  }
  if (!view.revealed) return btn('Show sync code', 'showCloudCode28(true)', '', view.busy, 'Connect another device');
  return '<div class="cloudKey28"><label for="cloud28-code">Private sync code</label>' +
    '<input id="cloud28-code" type="text" readonly autocapitalize="none" spellcheck="false" value="' + esc(view.code) + '">' +
    '<p>Keep this code somewhere private. Anyone with it can access these cloud saves.</p><div class="barrow">' +
    btn('Copy code', 'copyCloud28()') + btn('Hide code', 'showCloudCode28(false)') + '</div></div>';
}

function renderCloud28(view) {
  const connected = !!view.code;
  const status = '<p id="cloud28-status" role="status" aria-live="polite" class="cloudStatus28' + (view.error ? ' cloudError28' : '') + '">' +
    esc(view.message) + '</p>';
  const current = launchPreview25 === null ? 'On this device · ' + G.race + ' · Turn ' + G.turn : 'Choose a saved campaign to start on this device.';
  const instructions = connected ? '<p>Save your current turn here before switching devices. On the other device, load the same slot.</p>' : '';
  const slots = connected ? '<div class="cloudSlots28">' + [1,2,3].map(slot => cloudRow28(view,slot)).join('') + '</div>' : '';
  const pairing = cloudPairing28(view);
  const actions = connected ? btn('Refresh', 'refreshCloud28()', '', view.busy) + btn('Disconnect device', 'disconnectCloud28()', '', view.busy) : '';
  show('Cloud saves', '<div id="cloudPanel28"><small class="cloudCurrent28">' + esc(current) + '</small>' +
    instructions + status + slots + pairing + '<div class="cloudActions28 barrow">' + actions +
    btn('Back', 'backCloud28()') + '</div></div>', connected ? 'Connected device' : 'Play across devices');
}

function openCloud28() {
  let remembered = cloudSession28;
  try { remembered = localStorage.getItem(cloudKeyStorage28) || remembered; } catch {}
  const view = {code:remembered, bearer:'', slots:new Map(), entry:'', busy:false, fresh:false,
    revealed:false, message:'', error:false, back:lastWindow10};
  cloudView28 = view;
  renderCloud28(view);
  if (remembered) refreshCloud28();
}

function backCloud28() {
  const previous = cloudView28?.back;
  cloudView28 = null;
  if (previous === 'The Nacre Expanse' && launchPreview25 !== null) return title25();
  openMenu('save');
}

function startCloudWork28(view, message) {
  view.busy = true;
  view.error = false;
  view.message = message;
  renderCloud28(view);
}

function finishCloud28(view, error) {
  if (!activeCloud28(view)) return;
  if (error) {
    view.error = true;
    view.message = error.message || 'The cloud request could not be completed.';
  }
  view.busy = false;
  renderCloud28(view);
}

async function fetchCloudList28(view) {
  const data = await cloudRequest28(view);
  if (!Array.isArray(data.slots) || !data.slots.every(cloudMetadata28)) {
    throw Error('The cloud service returned an unreadable slot list.');
  }
  view.slots = new Map(data.slots.map(row => [row.slot,row]));
  view.fresh = true;
}

async function refreshCloud28() {
  const view = cloudView28;
  if (!view?.code || view.busy) return;
  view.fresh = false;
  startCloudWork28(view, 'Checking cloud slots…');
  try {
    view.bearer = await cloudBearer28(view.code);
    await fetchCloudList28(view);
    view.message = 'Cloud slots are up to date.';
    finishCloud28(view);
  } catch (error) { finishCloud28(view,error); }
}

async function connectCloud28(create) {
  const view = cloudView28;
  if (!view || view.busy || view.code) return;
  startCloudWork28(view, create ? 'Creating your sync code…' : 'Connecting this device…');
  try {
    const code = create ? await makeCloudCode28() : view.entry.replace(/\s+/g, '');
    view.bearer = await cloudBearer28(code);
    await fetchCloudList28(view);
    if (!activeCloud28(view)) return;
    cloudSession28 = code;
    view.code = code;
    view.entry = '';
    view.revealed = create;
    view.message = create ? 'Sync code ready. Copy it for your other device.' : 'Device connected.';
    try { localStorage.setItem(cloudKeyStorage28, code); }
    catch { view.revealed = true; view.message = 'Connected for this session. Copy the code before closing the game.'; }
    finishCloud28(view);
  } catch (error) { finishCloud28(view,error); }
}

function showCloudCode28(showCode) {
  if (!cloudView28?.code) return;
  cloudView28.revealed = showCode;
  renderCloud28(cloudView28);
}

async function copyCloud28() {
  const view = cloudView28;
  const field = el10('cloud28-code');
  if (!field || !view?.code) return;
  function selectCode() { field.focus(); field.select(); field.setSelectionRange(0, field.value.length); }
  try {
    if (navigator.clipboard?.writeText) await navigator.clipboard.writeText(view.code);
    else { selectCode(); if (!document.execCommand('copy')) throw Error(); }
    if (activeCloud28(view)) el10('cloud28-status').textContent = 'Sync code copied.';
  } catch {
    if (!activeCloud28(view)) return;
    selectCode();
    el10('cloud28-status').textContent = 'The code is selected. Use Copy to put it on your clipboard.';
  }
}

function disconnectCloud28() {
  const view = cloudView28;
  if (!view?.code || view.busy || !confirm('Disconnect this device? Keep your sync code to reconnect to your cloud slots.')) return;
  try { localStorage.removeItem(cloudKeyStorage28); } catch {}
  cloudSession28 = '';
  Object.assign(view, {code:'', bearer:'', slots:new Map(), fresh:false, revealed:false, message:'Device disconnected.', error:false});
  renderCloud28(view);
}

async function saveCloud28(slot) {
  const view = cloudView28;
  if (!view?.fresh || view.busy || launchPreview25 !== null || ![1,2,3].includes(slot)) return;
  const previous = view.slots.get(slot);
  if (previous && !confirm('Replace cloud slot ' + slot + ' (' + (previous.race || 'campaign') + ', turn ' + previous.turn +
      ') with ' + G.race + ', turn ' + G.turn + ' from this device?')) return;
  startCloudWork28(view, 'Saving cloud slot ' + slot + '…');
  try {
    const raw = JSON.stringify(G);
    if (!validGame(G)) throw Error('The current campaign could not be validated for saving.');
    if (new Blob([raw]).size > cloudMaxBytes28) throw Error('This campaign exceeds the cloud size limit. Use Export save to keep a copy.');
    const condition = previous ? {'If-Match':'"' + previous.revision + '"'} : {'If-None-Match':'*'};
    const meta = await cloudRequest28(view, '/' + slot, {method:'PUT', body:raw, headers:{'Content-Type':'application/json', ...condition}});
    if (!cloudMetadata28(meta) || meta.slot !== slot) throw Error('The upload acknowledgment was incomplete. Refresh the slot to check it.');
    view.slots.set(slot, meta);
    view.message = 'Cloud slot ' + slot + ' saved · Turn ' + meta.turn + '.';
    finishCloud28(view);
  } catch (error) {
    // A lost response might follow a committed write. Refresh before any retry.
    view.fresh = false;
    finishCloud28(view, error);
  }
}

async function loadCloud28(slot) {
  const view = cloudView28;
  const meta = view?.slots.get(slot);
  if (!view?.fresh || view.busy || !meta || ![1,2,3].includes(slot)) return;
  if (launchPreview25 === null && !confirm('Load cloud slot ' + slot + ' (' + (meta.race || 'campaign') + ', turn ' + meta.turn +
      ')? This will replace the current autosave on this device (' + G.race + ', turn ' + G.turn + ').')) return;
  startCloudWork28(view, 'Loading cloud slot ' + slot + '…');
  try {
    const data = await cloudRequest28(view, '/' + slot);
    if (!cloudMetadata28(data) || data.slot !== slot || data.revision !== meta.revision) throw Error(cloudProblem28(412));
    const campaign = checkedImport28(data.save);
    if (campaign.turn !== data.turn) throw Error('The cloud save and its slot details do not agree. The current campaign is still open.');
    if (!activeCloud28(view)) return;
    cloudView28 = null;
    restore10(campaign);
    toast('Loaded cloud slot ' + slot + ' · ' + campaign.race + ' · Turn ' + campaign.turn + '.');
  } catch (error) {
    view.fresh = false;
    finishCloud28(view,error);
  }
}
