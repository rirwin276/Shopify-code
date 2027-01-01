'use strict';
// Independent browser regression: no Shopify / Printful requests or writes.
// Playwright uses real Canvas2D and mobile/desktop viewports. The builder
// serves its checked-in artwork & fonts; the theme uses offline fixture art,
// production glyph paths and layouts. SS_ART_ROOT can point at the app's
// pro_builders/common directory to use the real artwork on the theme too.
const fs=require('node:fs'), path=require('node:path'), assert=require('node:assert/strict');
const {chromium}=require('playwright');
const ROOT=process.cwd(), APP=fs.existsSync('pro_builders/common/design_browser.js');
const assetRoot=process.env.SS_ART_ROOT||(APP?path.join(ROOT,'pro_builders/common'):null);
const read=p=>fs.readFileSync(path.join(ROOT,p),'utf8');
const glyphs=assetRoot?JSON.parse(fs.readFileSync(path.join(assetRoot,'diamond.json'),'utf8')):JSON.parse(read('tests/js_harness/jersey_glyph_fixture.json'));
const font=assetRoot?path.join(assetRoot,'assets/BigShoulders-Bold.ttf'):'/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf';
const BASE='https://personalization.invalid/apps/ss/pro-builder-assets/designs/';
const domain='https://personalization.invalid/';
const palette='194cabf29b38';
const cases=[
 ['football','fb-1-v1'],['football','fb-2-v1'],['football','fb-3-v1'],['football','fb-4-v1'],['football','fb-5-v1'],['football','fb-6-v1'],['football','fb-9-v1'],['football','fb-s-v1'],['football','fb-b-v1'],
 ['baseball','flag-batter-v2'],['baseball','camo-diamond-v1'],['baseball','liberty-dip-v1'],['baseball','stars-plate-v1'],['baseball','stitch-base-v1'],
 ['softball','soft-freedom-v8'],['softball','soft-white-v1'],['softball','soft-dip-v1'],['softball','soft-plate-v1'],['softball','soft-diamond-v1'],['softball','stitch-soft-v1'],['softball','soft-mom-v1'],['softball','soft-dad-v1'],
 ['hockey','ice-rush-v1'],['hockey','ice-shadow-v1'],['hockey','ice-salute-v1'],['hockey','ice-camo-v1'],['hockey','ice-glory-v1'],
];
if(!APP)cases.push(['football','fb-f-v1'],...Array.from({length:7},(_,i)=>['softball','soft-freedom-v'+(i+1)]));
const masks='<svg xmlns="http://www.w3.org/2000/svg"><path id="team-1" d="M10 10H120V90H10Z"/><path id="team-2" d="M140 10H260V90H140Z"/></svg>';
const manifest={categories:['football','baseball','softball','hockey','america'].map(key=>({key,label:key})),designs:[]};
const customCamo=key=>['fb-1-v1','fb-4-v1','fb-9-v1','fb-b-v1','camo-diamond-v1','ice-camo-v1'].includes(key);
const originalFile=key=>key.startsWith('stitch-')?'stitch-seams-v1.png':key==='soft-freedom-v2'?'soft-freedom-v1.png':key+'.png';
function actualAsset(name){
 if(!assetRoot)return null;
 const p=path.join(assetRoot,'designs',name);
 if(fs.existsSync(p))return fs.readFileSync(p);
 if(name.endsWith('.png')&&fs.existsSync(p.replace(/\.png$/,'.b64')))return Buffer.from(fs.readFileSync(p.replace(/\.png$/,'.b64'),'utf8'),'base64');
 return null;
}
const html='<!doctype html><html><head><meta name="viewport" content="width=device-width, initial-scale=1"><style>*{box-sizing:border-box}body{margin:0;padding:8px;font:16px system-ui}main{max-width:540px;margin:auto}canvas{max-width:100%;height:auto}</style></head><body><main></main></body></html>';
async function setup(page){
 const png=await page.evaluate(()=>{const c=document.createElement('canvas');c.width=c.height=1254;const p=c.getContext('2d');p.fillStyle='#a32dd1';p.fillRect(20,20,120,80);p.fillStyle='#f06f06';p.fillRect(160,20,120,80);p.fillStyle='#ed001b';p.fillRect(300,20,120,80);return c.toDataURL().split(',')[1]});
 const fixture=Buffer.from(png,'base64'), used=new Set();
 await page.route('**/*',async r=>{
  const u=r.request().url();
  if(u===domain)return r.fulfill({contentType:'text/html',body:html});
  if(!u.startsWith(BASE))return r.abort();
  const name=u.slice(BASE.length).split('?')[0];
  if(name==='manifest.json')return r.fulfill({json:manifest});
  if(name==='diamond-v7.json')return r.fulfill({json:glyphs});
  if(name==='player-block.ttf')return r.fulfill({contentType:'font/ttf',body:fs.readFileSync(font)});
  if(name.startsWith('file/')){
   const filename=name.slice(5),real=actualAsset(filename);
   if(real)used.add(filename);
   return r.fulfill({contentType:filename.endsWith('.svg')?'image/svg+xml':'image/png',body:real||(filename.endsWith('.svg')?masks:fixture)});
  }
  return r.abort();
 });
 return used;
}
async function pixels(locator){return locator.evaluate(c=>c.toDataURL());}
async function fit(locator,page){const b=await locator.boundingBox();assert(b&&b.width>15&&b.height>15,'Preview is not visible');assert(b.x>=-1&&b.x+b.width<=page.viewportSize().width+1,'Preview overflows viewport');}
async function waitReady(page,selector){await page.waitForFunction(s=>{let b=document.querySelector(s);return b&&!b.disabled&&b.getBoundingClientRect().width>0;},selector,{timeout:10000});}
async function builder(page,key,sport){
 await page.evaluate(({BASE,sport})=>{window.saved=null;window.ssDesignBrowser({assets:BASE,save:async(file,unused,meta)=>{const bitmap=await createImageBitmap(file);window.saved={name:file.name,bytes:file.size,w:bitmap.width,h:bitmap.height,meta};bitmap.close()},action:'Save preview',full:()=>false,preferredCategory:sport})},{BASE,sport});
 const card=page.locator('.sb-grid button[data-file="file/'+originalFile(key)+'"]');
 if(key.startsWith('stitch-'))await card.filter({hasText:key==='stitch-base-v1'?'Baseball Stitches':'Softball Stitches'}).click();
 else await card.click();
 await waitReady(page,'.sb-save');
 const canvas=page.locator('.sb-jersey'),name=page.locator('.sb-name'),num=page.locator('.sb-number');
 await fit(canvas,page);assert.equal(await page.locator('.sb-error').textContent(),'');
 let before=await pixels(canvas);
 if(key==='soft-mom-v1'){await num.fill('123');}
 else await name.fill('WASHINGTON');
 assert.notEqual(await pixels(canvas),before,'Name/number update not rendered');
 if(key==='fb-b-v1')assert.equal(await num.isVisible(),false,'Name-only football showed number control');
 else {before=await pixels(canvas);await num.fill('98');assert.notEqual(await pixels(canvas),before,'Number edit not rendered')}
 if(key.startsWith('stitch-')){before=await pixels(canvas);await page.locator('.sb-fill').selectOption('Camo');assert.notEqual(await pixels(canvas),before,'Lettering fill unchanged');}
 if(customCamo(key)){before=await pixels(canvas);await page.locator('.sb-base-ink').fill('#194cab');await page.locator('.sb-accent-ink').fill('#f29b38');assert.notEqual(await pixels(canvas),before,'Custom palette unchanged');}
 if(['fb-b-v1','liberty-dip-v1','soft-freedom-v8','ice-camo-v1'].includes(key)){
  await page.locator('.sb-save').click();await page.waitForFunction(()=>window.saved!==null);
  const saved=await page.evaluate(()=>window.saved);assert(saved.w>=2000&&saved.h>=1900&&saved.bytes>1000,'Saved print did not decode');
  await page.locator('#ss-studio').waitFor({state:'detached'});
 }else {await page.locator('.sb-close').click();await page.locator('#ss-studio').waitFor({state:'detached'});}
}
const productScript=APP?null:(read('blocks/buy-buttons.liquid').match(/<script>\s*(if\(!customElements\.get\('ss-flag-player'\)\)[\s\S]*?)<\/script>/)||[])[1];
const productCss=APP?null:(read('blocks/buy-buttons.liquid').match(/<style>\s*(ss-flag-player\{[\s\S]*?)<\/style>/)||[])[1];
async function product(page,key){
 await page.evaluate(({key,palette})=>{
  const mom=key==='soft-mom-v1',ball=key==='fb-b-v1',stitch=key.startsWith('stitch-');
  const el=document.createElement('ss-flag-player');
  if(key!=='flag-batter-v2')el.dataset.diamond=key;
  el.dataset.camo=palette;
  el.innerHTML='<strong>Personalizable</strong><section>'+ (mom?'<input type="hidden" value="MOM">':'<label>Player name<input required maxlength="12" value="RIVERA"></label>')+(ball?'<input type="hidden" value="">':'<label>Number<input required pattern="[0-9]{1,3}" maxlength="3" value="07"></label>')+'</section>'+(stitch?'<select data-stitch><option>White</option><option>Camo</option></select>':'')+'<canvas aria-label="Player print preview" width="920" height="670"></canvas><button type="button">View full design</button><p role="status">Loading preview…</p>';
  document.querySelector('main').replaceChildren(el);
 },{key,palette:customCamo(key)?palette:''});
 const el=page.locator('ss-flag-player'),status=el.locator('[role=status]'),canvas=el.locator('canvas'),name=el.locator('input').nth(0),number=el.locator('input').nth(1);
 await page.waitForFunction(()=>document.querySelector('ss-flag-player [role=status]')?.textContent.includes('Check spelling'));
 await fit(canvas,page);
 let old=await pixels(canvas);
 if(key==='soft-mom-v1')await number.fill('123');else await name.fill('WASHINGTON');
 assert.notEqual(await pixels(canvas),old,'Product preview did not respond');
 if(key==='fb-b-v1'){assert.equal(await number.isVisible(),false);assert.match(await status.textContent(),/^WASHINGTON —/);}
 else {old=await pixels(canvas);await number.fill('98');assert.notEqual(await pixels(canvas),old,'Product number edit did not render');assert.match(await status.textContent(),/98 —/);}
 if(key.startsWith('stitch-')){old=await pixels(canvas);await el.locator('[data-stitch]').selectOption('Camo');assert.notEqual(await pixels(canvas),old,'Product fill did not render');}
}
async function cart(page,key){
 await page.evaluate(({key,palette})=>{
  const box=document.createElement('details');box.dataset.jerseyName='RIVERA';box.dataset.jerseyNumber='07';box.dataset.diamond=key==='flag-batter-v2'?'':key;box.dataset.fill='White';box.dataset.camo=palette;
  box.innerHTML='<summary>Preview personalizable print</summary><div></div>';
  document.querySelector('main').replaceChildren(box);
 },{key,palette:customCamo(key)?palette:''});
 await page.locator('summary').click();
 const c=page.locator('details canvas');await c.waitFor({state:'visible'});
 await fit(c,page);assert.equal(await c.getAttribute('aria-label'),key==='fb-b-v1'?'RIVERA print preview':'RIVERA 07 print preview');
 const updated=await page.evaluate(async({key,palette})=>{
  const p=window.ssJerseyProof,d=key==='flag-batter-v2'?false:key;
  const a=await p('RIVERA','7',d,'White',palette),b=await p('RIVERA','123',d,'White',palette);
  const c=await p('WASHINGTON','7',d,'White',palette);
  return {number:a.toDataURL()!==b.toDataURL(),name:a.toDataURL()!==c.toDataURL()};
 },{key,palette:customCamo(key)?palette:''});
 assert.equal(updated.number,key!=='fb-b-v1','Cart number behavior changed');
 if(key!=='soft-mom-v1')assert(updated.name,'Cart name did not change');
}
(async()=>{
 const browser=await chromium.launch({headless:true});
 let passed=0,failures=[];
 try{
  for(const [label,viewport] of [['desktop',{width:1440,height:900}],['mobile',{width:390,height:844}]]){
   const ctx=await browser.newContext({viewport,isMobile:label==='mobile',hasTouch:label==='mobile',deviceScaleFactor:1});
   const page=await ctx.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
   const used=await setup(page);await page.goto(domain);
   if(APP)await page.addScriptTag({content:read('pro_builders/common/design_browser.js')});
   else {assert(productScript&&productCss,'Missing inline personalization component');await page.addStyleTag({content:productCss});await page.addScriptTag({content:productScript});await page.addScriptTag({content:read('assets/ss-jersey-proof.js')});}
   for(const [sport,key] of cases){
    for(const [surface,fn] of APP?[['builder',builder]]:[['product',product],['cart',cart]]){
     try{
      errors.length=0;await fn(page,key,sport);assert.deepEqual(errors,[]);
      if(assetRoot)assert(used.has(originalFile(key)),'Actual artwork not served: '+key);
      passed++;console.log('PASS',label,sport,surface,key);
     }catch(e){failures.push(label+' '+surface+' '+key+': '+e.message);console.error('FAIL',failures.at(-1));if(APP)await page.evaluate(()=>document.querySelector('#ss-studio')?.remove());}
    }
   }
   await ctx.close();
  }
 }finally{await browser.close()}
 console.log('Browser results:',passed,'passed;',failures.length,'failed');
 assert.equal(failures.length,0,failures.join('\n'));
})().catch(e=>{console.error(e);process.exitCode=1});
