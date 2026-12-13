// Exercise the TV web assets in two independent, offline Chromium profiles.
// To test the signed artefact, unzip its assets folder and pass that folder as argv[2].
'use strict';
const {chromium} = require('playwright');
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const assert = require('node:assert/strict');
const catalogue = require('./studio/catalog.json');
const assets = process.argv[2] ? path.resolve(process.argv[2]) : path.join(__dirname, 'dist');
const origin = 'https://maximmikhasev-art.github.io/nacre-expanse/';
const policySource = fs.readFileSync(path.join(__dirname,'android/src/PackagedGame.java'),'utf8');
const cloud = policySource.match(/String CLOUD = "([^"]+)"/)[1];
const policy = policySource.split('headers.put("Content-Security-Policy", ')[1].split(');')[0]
  .replace(/\s*\+\s*CLOUD\s*\+\s*/g,cloud).replace(/"\s*\+\s*"/g,'').replaceAll('"','');
assert(policy.includes('connect-src') && policy.includes(cloud));

function checkArt() {
  const hashes = new Set();
  for (const name of Object.keys(catalogue)) {
    for (const sub of ['hd','']) {
      const bytes = fs.readFileSync(path.join(assets,'plates',sub,name+'.webp'));
      const id = crypto.createHash('sha256').update(bytes).digest('hex');
      assert(!hashes.has(id), 'Duplicate artwork for '+name);
      hashes.add(id);
    }
  }
  return hashes.size;
}

async function run(browser, width) {
  const page = await browser.newPage({
    viewport:{width:1280,height:720},isMobile:true,hasTouch:false,
    deviceScaleFactor:width/1280,reducedMotion:'no-preference',serviceWorkers:'block'
  });
  const errors = [];
  page.on('dialog', d=>d.accept());
  page.on('pageerror', e=>errors.push(e.message));
  page.on('requestfailed', r=>errors.push(r.url()));
  page.setDefaultTimeout(10000);
  await page.route('**/*', async route=>{
    const url = route.request().url();
    if (!url.startsWith(origin)) return route.abort();
    const file = path.resolve(assets,url.slice(origin.length).split('?')[0]);
    if (!file.startsWith(assets+path.sep) || !fs.existsSync(file)) return route.abort();
    const headers = file.endsWith('.html') ? {'Content-Security-Policy':policy} : {};
    return route.fulfill({path:file,headers});
  });
  const act = name=>page.getByRole('button',{name,exact:true}).click();
  const dismiss = async()=>{
    if(await page.locator('#window10').isVisible()) await page.locator('#window10 .close10').click();
  };
  const slot = async action=>{
    await page.locator('#dock .commandMenu21').click();
    await page.getByRole('button',{name:/^Game and saves/}).click();
    await page.locator('.compact21 summary').filter({hasText:/^Save and load$/}).click();
    await page.locator('#window10 .slot10').first().getByRole('button',{name:action,exact:true}).click();
  };
  try {
    await page.goto(origin+'index.html?tv=1&width='+width+'&height='+width*9/16);
    const automatic = width===3840 ? 'uhd' : 'hd';
    assert.equal(await page.getAttribute('html','data-quality'),automatic);
    const count = await page.evaluate(async keys=>{
      let loaded = 0;
      for(const sub of ['hd/','']) {
        for(let i=0;i<keys.length;i+=8) {
          await Promise.all(keys.slice(i,i+8).map(async k=>{
            const image = new Image();
            image.src = 'plates/'+sub+k+'.webp';
            await image.decode();
            const expected = sub ? 256 : 512;
            if(image.naturalWidth!==expected || image.naturalHeight!==expected) throw Error(k);
            loaded++;
          }));
        }
      }
      return loaded;
    },Object.keys(catalogue));
    await act('Display & motion');
    const choose = key=>page.locator('#tvSettings [data-option="'+key+'"]').click();
    for(const mode of ['hd','uhd','auto']){
      await choose(mode);
      assert.equal(await page.getAttribute('html','data-quality'),mode==='auto'?automatic:mode);
    }
    await choose('reduced');
    await act('Done');
    await page.reload();
    assert.equal(await page.evaluate(()=>combatMotionMode23),'reduced');
    await act('Quick start');
    await act('Open star map');
    await act('Research');
    await page.locator('.tree25 .discipline25').first().click();
    const node = page.locator('.application25[data-status="Available"]:has(.tvObject)').first();
    await node.click();
    const key = await node.locator('.tvObject').getAttribute('data-object');
    await act('Enlarge');
    assert.equal(await page.locator('#tvViewer h2').innerText(),catalogue[key].name);
    assert.equal(await page.locator('#tvViewer .tvFullObject').getAttribute('data-object'),key);
    assert(await page.evaluate(()=>window.nacreTVBack()));
    await page.locator('#researchCommit25').click();
    await dismiss();
    await slot('Save');
    const snapshot = ()=>page.evaluate(()=>JSON.stringify(G));
    const saved = await snapshot();
    await dismiss();
    await page.locator('#clock .advance10').click();
    await dismiss();
    assert.equal(await page.evaluate(()=>G.turn),JSON.parse(saved).turn+1);
    await slot('Load');
    assert.equal(await snapshot(),saved);
    await page.reload();
    assert.equal(await snapshot(),saved);
    assert.deepEqual(errors,[]);
    console.log('PASS',width,automatic,count,'images decoded, selected',key,'and restored campaign.');
  } finally { await page.close(); }
}

(async()=>{
  console.log(checkArt(),'unique textures');
  const browser = await chromium.launch({executablePath:process.env.CHROME_PATH||undefined});
  try { for (const width of [1920,3840]) await run(browser,width); }
  finally { await browser.close(); }
})().catch(error=>{ console.error(error); process.exitCode=1; });
