#!/usr/bin/env node
// Validate local slots, exported files and cross-device cloud saves in WebKit and Chromium.
// Usage: IPAD_CLOUD=1 node qa/ipad28.cjs https://example.org/game/
// The cloud round trip creates a fresh sync code and deletes its own slots in finally.
// Actions use the player controls. The harness reads game state to assert exact restoration.
'use strict';
const assert=require('node:assert/strict'),crypto=require('node:crypto'),fs=require('node:fs'),http=require('node:http'),path=require('node:path'),os=require('node:os');
const {webkit,chromium,devices}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const src=process.argv[2],network=src&&/^https?:/.test(src);
assert(src,'Pass the playable HTML file or published URL.');
const result={runs:[],cloud:[],errors:[],status:'running'};
if(!network)result.sha256=crypto.createHash('sha256').update(fs.readFileSync(src)).digest('hex');
const root=fs.mkdtempSync(path.join(os.tmpdir(),'nacre-ipad-'));
async function run(browser,engine,url){
 const a=await browser.newContext({viewport:{width:1366,height:768},acceptDownloads:true,reducedMotion:'reduce'});
 const {defaultBrowserType,...device}=devices['iPad Pro 11'];
 const b=await browser.newContext({...device,acceptDownloads:true,reducedMotion:'reduce'});
 const phase=s=>{if(process.env.IPAD_DEBUG)console.error(engine,s)};
 const state=page=>page.evaluate(()=>JSON.stringify(G));
 const menu=async(page,touch)=>{
  const action=l=>touch?l.tap():l.click();
  const modal=page.locator('#window10');
  await action(page.locator('#dock .commandMenu21'));
  await action(modal.getByRole('button',{name:/^Game and saves/}));
  await action(modal.locator('summary').filter({hasText:/^Save and load$/}));
 };
 const act=(page,label,scope=page.locator('#window10'),touch=false)=>scope.getByRole('button',{name:label,exact:true})[touch?'tap':'click']();
 const go=async(page)=>{page.setDefaultTimeout(20000);page.on('pageerror',e=>result.errors.push({engine,message:e.message}));page.on('dialog',d=>d.accept());await page.goto(url,{timeout:90000});};
 const first=await a.newPage(),ipad=await b.newPage();
 const record={engine,version:browser.version(),orientationChecks:[]};result.runs.push(record);
 try{
  phase('opening desktop');await go(first);phase('desktop ready');await act(first,'Quick start');await act(first,'Open star map');
  // Keep a genuine pending ship order to distinguish this from a default or regenerated campaign.
  await act(first,'Fleets',first.locator('#dock'));await act(first,'Plan movement');await act(first,'Clear selection');
  await first.locator('#fleetPick21-2').check();await first.locator('[data-order-star="1"]').click();
  await act(first,'Review route');await act(first,'Confirm departure');await first.keyboard.press('Escape');
  await first.locator('#clock .advance10').click();
  if(await first.locator('#window10').isVisible())await first.keyboard.press('Escape');
  phase('desktop menu');await menu(first,false);await act(first,'Save',first.locator('.slot10').first());
  const expected=await state(first);assert.equal(JSON.parse(expected).turn,2);
  const downloadPromise=first.waitForEvent('download');
  await act(first,'Export save');const download=await downloadPromise,file=path.join(root,engine+'.json');
  await download.saveAs(file);
  assert.deepEqual(JSON.parse(fs.readFileSync(file,'utf8')),JSON.parse(expected));record.exportSize=fs.statSync(file).size;
  // Independent device starts without a local slot or autosave.
  await ipad.addInitScript(()=>{window.__qa28Touches=0;document.addEventListener('touchstart',e=>{if(e.isTrusted)window.__qa28Touches++},{capture:true,passive:true})});
  phase('open tablet');await go(ipad);
  assert(await ipad.getByRole('button',{name:'Quick start',exact:true}).isVisible());
  await act(ipad,'Load campaign',undefined,true);
  assert.match(await ipad.locator('.slot10').first().innerText(),/Empty/);
  phase('tablet file import');const picker=ipad.waitForEvent('filechooser');
  await act(ipad,'Import save',undefined,true);await (await picker).setFiles(file);
  await ipad.waitForFunction(t=>G.turn===t,2);
  assert.equal(await state(ipad),expected);
  assert(await ipad.evaluate(()=>validGame(G)&&JSON.stringify(G)===JSON.stringify(read10())));
  await ipad.reload({timeout:90000});await ipad.waitForFunction(()=>window.document.getElementById('clock')?.querySelector('.advance10'));
  assert.equal(await state(ipad),expected);record.restoredTurn=2;phase('initial tablet restore');
  for(const rect of [device.viewport,{width:device.viewport.height,height:device.viewport.width}]){
   await ipad.setViewportSize(rect);await menu(ipad,true);
   const fit=await ipad.evaluate(()=>{const e=el10('inside'),b=el10('window10').getBoundingClientRect(),v=window.visualViewport;return {menu:e.scrollWidth-e.clientWidth,modal:b.width,viewport:v.width,trustedTouches:window.__qa28Touches}});
   assert(fit.menu<=2&&fit.modal<=fit.viewport+2&&fit.trustedTouches>0,'Save menu overflows '+JSON.stringify(fit));
   await act(ipad,'Save',ipad.locator('.slot10').nth(1),true);
   assert.equal(await ipad.evaluate(()=>JSON.stringify(read10(2))),expected);
   record.orientationChecks.push({...rect,...fit});
   await act(ipad,'Resume',undefined,true);
  }
  await ipad.locator('#clock .advance10').tap();if(await ipad.locator('#window10').isVisible())await ipad.locator('#window10 .close10,#window10 [aria-label="Close"]').first().tap();
  assert.equal(await ipad.evaluate(()=>G.turn),3);await menu(ipad,true);
  await act(ipad,'Load',ipad.locator('.slot10').nth(1),true);
  assert.equal(await state(ipad),expected);
  await ipad.reload({timeout:90000});assert.equal(await state(ipad),expected);
  record.loadedSlotOnTablet=2;
  // The already-open game must still checkpoint locally during a connection loss.
  await b.setOffline(true);
  try{
   await ipad.locator('#clock .advance10').tap();
   if(await ipad.locator('#window10').isVisible())await ipad.locator('.close10').tap();
   assert.equal(await ipad.evaluate(()=>G.turn),3);
   await menu(ipad,true);
   await act(ipad,'Save',ipad.locator('.slot10').nth(2),true);
   assert(await ipad.evaluate(()=>read10(3).turn===3&&validGame(read10(3))));
   await act(ipad,'Load',ipad.locator('.slot10').nth(1),true);
   assert.equal(await state(ipad),expected);
   record.offlineSaveAndLoad=true
  }finally{await b.setOffline(false)}
  phase('complete');
 }finally{await a.close();await b.close()}
}
async function testCloud(browser,engine,url,tabletBrowser=browser){
 const {defaultBrowserType,...ipad}=devices['iPad Pro 11'];
 const desktop=await browser.newContext({viewport:{width:1366,height:768},reducedMotion:'reduce'});
 const tablet=await tabletBrowser.newContext({...ipad,reducedMotion:'reduce'});
 const first=await desktop.newPage(),second=await tablet.newPage();
 const audit={engine,status:'started',screens:[]};
 let code=null;
 const endpoint=process.env.IPAD_QA_ENDPOINT;
 const waitSlot=async(page,text)=>{
  if(process.env.IPAD_DEBUG)console.error(engine,'awaiting',text);
  await page.locator('#cloud28-status').filter({hasText:text}).waitFor();
 };
 const activate=async(page,locator)=>{
  await page.bringToFront();
  if(page===second)await locator.tap({noWaitAfter:true});else await locator.click({noWaitAfter:true});
 };
 const button=(page,name)=>page.locator('#window10').getByRole('button',{name,exact:true});
 const dismissIfOpen=async page=>{if(await page.locator('#window10').isVisible())await activate(page,page.locator('.close10'))};
 const pending=async(page,job)=>{
  await activate(page,page.locator('#dock .commandMenu21'));
  await activate(page,page.locator('#window10').getByRole('button',{name:/^Game and saves/}));
  await activate(page,button(page,'Cloud saves'));
  if(job==='existing')await waitSlot(page,'Cloud slots are up to date');
 };
 const fit=async(page,label)=>{
  const m=await page.evaluate(()=>{const content=el10('inside'),slot=document.querySelector('[data-cloud-slot="1"]');return {error:content.scrollWidth-content.clientWidth,width:window.visualViewport.width,visible:slot?.getBoundingClientRect().height>0}});
  assert(m.error<=1&&m.visible,'Cloud slot layout '+label+' '+JSON.stringify(m));
  audit.screens.push({label,width:m.width,overflow:m.error})
 };
 const advance=async(page)=>{await dismissIfOpen(page);await activate(page,page.locator('#clock .advance10'));await dismissIfOpen(page)};
 const game=page=>page.evaluate(()=>JSON.stringify(G));
 const init=async(page)=>{
  page.setDefaultTimeout(30000);page.on('dialog',d=>d.accept());page.on('pageerror',e=>result.errors.push({engine,message:e.message}));
  await page.goto(url,{timeout:120000});
  if(endpoint){
   assert(new URL(url).hostname==='127.0.0.1','The API override is only allowed on a local test page');
   await page.evaluate(v=>{window.NACRE_CLOUD_ENDPOINT=v},endpoint)
  }
 };
 try{
  await init(first);await activate(first,button(first,'Quick start'));await activate(first,button(first,'Open star map'));
  await advance(first);await pending(first,'new');await activate(first,button(first,'Create sync code'));
  await waitSlot(first,'Sync code ready');code=await first.locator('#cloud28-code').inputValue();assert(code.startsWith('NACRE1.'));
  await activate(first,first.locator('[data-cloud-save="1"]'));await waitSlot(first,'saved · Turn 2');
  const stored=await game(first);assert.equal(JSON.parse(stored).turn,2);
  await init(second);await activate(second,button(second,'Cloud saves'));await second.locator('#cloud28-input').fill(code);
  await activate(second,button(second,'Connect'));await waitSlot(second,'Device connected');await fit(second,'portrait');
  assert.match(await second.locator('[data-cloud-slot="1"]').innerText(),/Turn 2/);
  assert(await second.locator('[data-cloud-save="1"]').isDisabled());
  await activate(second,second.locator('[data-cloud-load="1"]'));await second.locator('#cloudPanel28').waitFor({state:'hidden'});
  assert.equal(await game(second),stored);audit.firstLoad=2;
  await second.reload({timeout:120000});if(endpoint)await second.evaluate(v=>{window.NACRE_CLOUD_ENDPOINT=v},endpoint);
  assert.equal(await game(second),stored);await advance(second);const newer=await game(second);assert.equal(JSON.parse(newer).turn,3);
  await second.setViewportSize({width:1194,height:834});await pending(second,'existing');await fit(second,'landscape');
  await activate(second,second.locator('[data-cloud-save="1"]'));await waitSlot(second,'saved · Turn 3');
  // The earlier device still displays its previous revision. Activate its
  // focused button with the keyboard to cover genuine desktop input as well.
  await first.bringToFront();
  await first.locator('[data-cloud-save="1"]').focus();
  await first.keyboard.press('Enter');
  await waitSlot(first,'changed on another device');
  assert(await first.locator('[data-cloud-save="1"]').isDisabled());assert.equal(await game(first),stored);audit.conflictPreserved=true;
  await activate(first,button(first,'Refresh'));await waitSlot(first,'Cloud slots are up to date');
  assert.match(await first.locator('[data-cloud-slot="1"]').innerText(),/Turn 3/);
  await activate(first,first.locator('[data-cloud-load="1"]'));await first.locator('#cloudPanel28').waitFor({state:'hidden'});
  assert.equal(await game(first),newer);assert(await first.evaluate(()=>validGame(G)&&JSON.stringify(read10())===JSON.stringify(G)));
  audit.returnLoad=3;audit.status='passed';
 }catch(error){console.error('Cloud UI',engine,await first.locator('#cloud28-status').allTextContents(),await second.locator('#cloud28-status').allTextContents());throw error}
 finally{
  try{
   if(code){
    const cleared=await first.evaluate(async code=>{
     const base=new URL('/api/saves',window.NACRE_CLOUD_ENDPOINT);
     const headers={Authorization:'Bearer '+await cloudBearer28(code)};
     const list=await fetch(base,{headers,cache:'no-store'});if(!list.ok)return false;
     const slots=(await list.json()).slots;
     for(const row of slots){
      const res=await fetch(base+'/'+row.slot,{method:'DELETE',headers:{...headers,'If-Match':'"'+row.revision+'"'}});
      if(!res.ok)return false
     }
     const final=await fetch(base,{headers,cache:'no-store'});return final.ok&&(await final.json()).slots.length===0
    },code);
    assert(cleared,'QA slots could not be cleared');audit.cleaned=true
   }
  }finally{result.cloud.push(audit);await desktop.close();await tablet.close()}
 }
}

(async()=>{
 let server=null, url=src;
 if(!network){
  server=http.createServer((req,res)=>{
   const url=new URL(req.url,'http://localhost'),filename=url.pathname==='/'?src:path.join(path.dirname(src),url.pathname.slice(1));
   if(!fs.existsSync(filename)||!fs.statSync(filename).isFile()){res.writeHead(404).end();return}
   const type={'.html':'text/html; charset=utf-8','.png':'image/png','.webp':'image/webp'}[path.extname(filename)]||'application/octet-stream';
   res.writeHead(200,{'content-type':type,'content-length':fs.statSync(filename).size});fs.createReadStream(filename).pipe(res)
  });
  await new Promise(r=>server.listen(Number(process.env.IPAD_QA_PORT||0),'127.0.0.1',r));url='http://127.0.0.1:'+server.address().port+'/';
 }
 try{
  const engine=(process.env.IPAD_ENGINES||'webkit,chromium').split(',');
  async function launchEngine(type){
   const options={headless:true};
   if(process.env.IPAD_PROXY)options.proxy={server:process.env.IPAD_PROXY,bypass:'127.0.0.1,localhost'};
   if(type==='webkit'&&process.env.WEBKIT_PATH)options.executablePath=process.env.WEBKIT_PATH;
   if(type==='chromium'&&process.env.CHROMIUM_MODULE){
    const installed=require(process.env.CHROMIUM_MODULE),pkg=installed.default||installed;
    options.executablePath=await pkg.executablePath();
    options.args=pkg.args.filter(flag=>!['--single-process','--disable-web-security','--allow-running-insecure-content'].includes(flag));
   }
   const proxyCa=process.env.IPAD_PROXY_CA||process.env.CODEX_PROXY_CERT;
   if(type==='chromium'&&process.env.IPAD_PROXY&&proxyCa){
    const ca=new crypto.X509Certificate(fs.readFileSync(proxyCa));
    const publicKey=ca.publicKey.export({type:'spki',format:'der'});
    const pin=crypto.createHash('sha256').update(publicKey).digest('base64');
    options.args=[...(options.args||[]),'--ignore-certificate-errors-spki-list='+pin];
   }
   return (type==='webkit'?webkit:chromium).launch(options);
  }
  for(const type of engine){
   const browser=await launchEngine(type);
   try{
    if(!process.env.IPAD_CLOUD_ONLY)await run(browser,type,url);
    if(process.env.IPAD_CLOUD){
     if(type==='webkit'){
      // Use independent desktop and iPad browser engines, as on separate devices.
      const other=await launchEngine('chromium');
      try{await testCloud(other,'Chromium desktop / WebKit iPad',url,browser)}
      finally{await other.close()}
     }else await testCloud(browser,type,url);
    }
   }finally{await browser.close()}
  }
  assert.deepEqual(result.errors,[]);result.status='passed';console.log(JSON.stringify(result,null,2));
 }catch(e){console.error(JSON.stringify(result),e);process.exitCode=1}finally{if(server)server.close();fs.rmSync(root,{recursive:true,force:true})}
})();
