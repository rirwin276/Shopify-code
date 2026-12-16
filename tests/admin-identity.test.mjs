// Offline Settings smoke tests. No browser, network, real user data or live writes.
// With LinkeDOM installed, run node --test tests/admin-identity.test.mjs
import fs from 'node:fs';
import vm from 'node:vm';
import test from 'node:test';
import assert from 'node:assert/strict';
import {parseHTML} from 'linkedom';

const read = path => fs.readFileSync(new URL('../'+path, import.meta.url),'utf8');
const raw = read('sections/admin-powers-page.liquid');
const source = read('assets/ss-admin-powers-core.js');
const start = source.indexOf('// ── SETTINGS TAB');
assert(start>=0, 'Settings script marker missing');
const script = new vm.Script(source.slice(start),{filename:'settings-tab.js'});
const NAME = 'Test Team';
const HANDLE = 'sample-team';
const PHOTO = 'https://cdn.example.invalid/current.png';
const SID = '9089a9f4-181a-4ff2-b7da-2467e9fe90ec';
const NEW = 'c77a522e-1d2e-4981-8ea7-c249d13ebdb8';
const JOB = 'fe0635f6-d0ad-4f02-8f15-ad0b4e3db3ce';
const ROOT = '/apps/ss/relay/store/'+HANDLE;
const READY = {status:'done'};
const nextTurn = ()=>new Promise(resolve=>setImmediate(resolve));

function environment({poll=[READY],demo=false,rejectPost=false,storage=new Map()}={}){
  // The real admin template, with just the authenticated store branch retained.
  const panel = raw.slice(raw.indexOf('<div id="apPanelSettings"'),raw.indexOf('<button id="apCheckUpdate"'))+
    raw.match(/<button id="apCheckUpdate"[^>]*>[^<]*<\/button>/)[0]+'</div>';
  const modals = raw.slice(raw.indexOf('<div class="ap-editor-overlay"'),raw.indexOf('</div><!-- /.ap-wrap -->'));
  const markup = (panel+modals).replace(/\{% else %\}\s*<span>No logo<\/span>/g,'')
      .replace(/\{%[\s\S]*?%\}/g,'').replaceAll('{{ store_name | escape }}',NAME)
      .replaceAll('{{ ap_shop_logo_src | escape }}',PHOTO);
  const {document,Event,HTMLElement,EventTarget}=parseHTML('<!doctype html><html><body><div class="ap-workspace"><button id="apTabBtnSettings">Settings</button>'+markup+'</div></body></html>');
  const by = id=>document.getElementById(id);
  const radio = value=>document.querySelector('input[name=apLogoMode][value="'+value+'"]');
  // linkedom does not reflect the checked property or radio group exclusion.
  const inputs=[radio('storefront_only'),radio('rebuild')];
  for(const el of inputs)Object.defineProperty(el,'checked',{
    get(){return el.hasAttribute('checked')},
    set(value){
      if(value)for(const other of inputs)other.removeAttribute('checked');
      if(value)el.setAttribute('checked','');else el.removeAttribute('checked');
    }
  });
  HTMLElement.prototype.scrollIntoView=function(){};
  HTMLElement.prototype.focus=function(){this.ownerDocument.activeElement=this};
  const events = new EventTarget(), writes=[], checks=[], editors=[], redirects=[], timers=new Map();
  const location = {origin:'https://example.invalid',pathname:'/pages/admin-powers',search:'?shop='+HANDLE,
    href:'https://example.invalid/pages/admin-powers?shop='+HANDLE,
    assign:url=>redirects.push(String(url)),replace:url=>redirects.push(String(url)),reload:()=>redirects.push('reload')};
  const SSAP={shopHandle:HANDLE,storeName:NAME,railwayUrl:'https://images.example.invalid',shopLogoSrc:PHOTO,
    dashboardUrl:'/pages/portal',isProspectDemo:demo,isBoothDemo:false,isOutreachDemo:false};
  const sessionStorage={setItem:(k,v)=>storage.set(k,v),getItem:k=>storage.get(k)??null,removeItem:k=>storage.delete(k)};
  let timerId=0;
  const enqueue=(fn,when=0)=>{timers.set(++timerId,{fn,when});return timerId};
  const fetch = async (url,options={})=>{
    const path = new URL(url,location.origin).pathname;
    if(options.method==='POST'){
      writes.push({path,body:options.body});
      if(rejectPost)return {ok:false,status:422,json:async()=>({error:'Upload expired. Choose the logo again.'})};
      return {ok:true,status:200,json:async()=>({status:'ok',job_id:JOB,needs_rebuild:options.body.get('logo_mode')==='rebuild'})};
    }
    checks.push(path);
    const state=poll.length?poll.shift():READY;
    if(state instanceof Error)throw state;
    return {ok:!state.http,status:state.http||200,json:async()=>state};
  };
  const ctx = {document,location,SSAP,sessionStorage,console,URL,URLSearchParams,FormData,AbortController,AbortSignal,Event,fetch,
    setTimeout:enqueue,clearTimeout:id=>timers.delete(id),requestAnimationFrame:fn=>enqueue(fn),cancelAnimationFrame:id=>timers.delete(id),
    apOpenEditorModal:url=>{editors.push(url);by('apEditorIframe').src=url},
    apCloseEditorModal:()=>{by('apEditorIframe').src='about:blank'},
    addEventListener:events.addEventListener.bind(events),removeEventListener:events.removeEventListener.bind(events),
    Image:function(){return document.createElement('img')},
  };
  ctx.window=ctx;
  script.runInNewContext(ctx);
  async function drain(){
    // Settle promises between timer callbacks, including delayed job checks.
    for(let i=0;i<250;i++){
      await nextTurn();
      if(!timers.size)return;
      const [id,{fn}]=Array.from(timers.entries()).sort((a,b)=>a[1].when-b[1].when)[0];
      timers.delete(id);
      fn();
    }
    throw new Error('Settings did not settle within 250 timer callbacks');
  }
  function emit(el,type){el.dispatchEvent(new Event(type,{bubbles:true}))}
  function fill(id,value){const el=by(id);el.value=value;emit(el,'input');emit(el,'change')}
  function choose(value){const el=radio(value);el.checked=true;emit(el,'input');emit(el,'change')}
  function select(sid=SID){ctx.apSettingsHandleLogoDone({session_id:sid})}
  function preview(ok=true){
    const img=by('apLogoDraftPreview');
    Object.defineProperties(img,{complete:{value:true,configurable:true},naturalWidth:{value:ok?500:0,configurable:true}});
    emit(img,ok?'load':'error');
  }
  function submit(id='apApplyLogo'){
    assert(!by(id).hidden&&!by(id).disabled,id+' should be enabled');
    by(id).click();
  }
  function payload(expected){
    assert.equal(writes.length,1,'Only one form should have been submitted');
    assert.equal(writes[0].path,ROOT+'/update-identity');
    assert(writes[0].body instanceof FormData,'Expected multipart FormData');
    assert.deepEqual([...writes[0].body].sort(),Object.entries(expected).sort());
    for(const path of checks)assert.equal(path,ROOT+'/identity-job/'+JOB);
  }
  return {by,radio,select,choose,fill,preview,submit,drain,payload,writes,checks,editors,redirects,location,SSAP,ctx,storage};
}

test('The real settings panel starts with no pending save, uploader/library open in the correct context',async()=>{
  const t=environment();
  assert(t.by('apBtnSaveSettings').disabled);
  assert(t.by('apLogoDraft').hidden);
  assert.equal(t.by('apSettingsLogoPreview').querySelector('img').src,PHOTO);
  t.select('bogus');
  assert(t.by('apLogoDraft').hidden);
  t.submit('apBtnChangeLogo');
  assert.equal(new URL(t.editors[0]).searchParams.get('slot'),'settings-logo');
  t.ctx.apCloseEditorModal();
  t.submit('apBtnOpenLibrary');
  assert.equal(new URL(t.editors[1],t.location.origin).searchParams.get('store'),HANDLE);
  assert.equal(t.writes.length,0);
});
test('Native preview load is required, a failed preview cannot be applied',async()=>{
  const t=environment();
  t.select();
  assert(!t.by('apLogoDraft').hidden);
  assert(t.by('apLogoDraftPreview').src.includes('/final-file/'+SID));
  assert(t.by('apApplyLogo').disabled);
  assert(t.radio('storefront_only').checked);
  assert(!t.radio('rebuild').checked);
  assert(t.by('apSettingsRebuildWarning').hidden);
  t.preview(false);
  assert(t.by('apApplyLogo').disabled);
  assert(t.by('apSettingsLogoStatus').textContent.trim().length>0);
  assert.equal(t.writes.length,0);
});
test('Discard and reselect clear the destructive choice and its confirmation',async()=>{
  const t=environment();
  t.select();t.preview();t.choose('rebuild');t.fill('apConfirmRebuild',NAME);
  assert(!t.by('apApplyLogo').disabled);
  t.select(NEW);
  assert.equal(t.by('apConfirmRebuild').value,'');
  assert(t.radio('storefront_only').checked);
  assert(t.by('apSettingsRebuildWarning').hidden);
  assert(t.by('apApplyLogo').disabled);
  t.preview();t.choose('rebuild');t.fill('apConfirmRebuild',NAME);
  t.submit('apCancelLogo');
  assert(t.by('apLogoDraft').hidden);
  assert.equal(t.by('apConfirmRebuild').value,'');
  assert(t.radio('storefront_only').checked);
  assert.equal(t.by('apSettingsLogoPreview').querySelector('img').src,PHOTO);
  assert.equal(t.writes.length,0);
});
test('Name save sends only the trimmed name',async()=>{
  const t=environment();
  t.fill('apSettingsName',' ');
  assert(t.by('apBtnSaveSettings').disabled);
  t.fill('apSettingsName','  '+NAME+'  ');
  assert(t.by('apBtnSaveSettings').disabled);
  t.fill('apSettingsName','  New Team  ');t.submit('apBtnSaveSettings');await t.drain();
  t.payload({store_name:'New Team'});
  assert(t.checks.length);
});
test('Storefront-only logo saves never send a rebuild confirmation',async()=>{
  const t=environment({poll:[{status:'queued'},{status:'running'},READY]});
  t.select();t.preview();t.submit();
  assert(t.by('apApplyLogo').disabled);
  await t.drain();
  t.payload({main_session_id:SID,logo_mode:'storefront_only'});
  assert.equal(t.checks.length,3);
});
test('Replacing products requires the current name and posts both confirmations',async()=>{
  const t=environment();
  t.select();t.preview();t.choose('rebuild');
  assert(!t.by('apSettingsRebuildWarning').hidden);
  assert(t.by('apApplyLogo').disabled);
  t.fill('apConfirmRebuild','Wrong store');
  assert(t.by('apApplyLogo').disabled);
  const typed='tEST tEAM';
  t.fill('apConfirmRebuild',typed);
  t.submit();await t.drain();
  t.payload({main_session_id:SID,logo_mode:'rebuild',confirm_rebuild:HANDLE,confirm_name:typed});
  assert(t.checks.length);
  assert(t.by('apRebuildOverlay').classList.contains('open') || t.location.href==='/pages/portal' || t.redirects.some(url=>url.endsWith('/pages/portal')));
});
test('A failed polling request can be retried without resubmitting the logo',async()=>{
  const t=environment({poll:[new Error('Status temporarily unavailable'),READY]});
  t.select();t.preview();t.submit();await t.drain();
  assert(!t.by('apCheckUpdate').hidden);
  assert(t.by('apApplyLogo').disabled);
  t.submit('apCheckUpdate');await t.drain();
  t.payload({main_session_id:SID,logo_mode:'storefront_only'});
  assert.equal(t.checks.length,2);
  assert(t.by('apCheckUpdate').hidden);
});
test('Saving a name and applying a new logo cannot be conflated',async()=>{
  const t=environment();
  t.fill('apSettingsName','Different team');
  assert(t.by('apBtnChangeLogo').disabled);
  t.submit('apResetName');
  assert.equal(t.by('apSettingsName').value,NAME);
  assert(!t.by('apBtnChangeLogo').disabled);
  t.select();t.preview();
  assert(t.by('apSettingsName').disabled);
  assert(t.by('apBtnSaveSettings').disabled);
  t.choose('rebuild');t.fill('apConfirmRebuild',NAME);
  t.choose('storefront_only');
  assert.equal(t.by('apConfirmRebuild').value,'');
  t.submit();
  // A second event is ignored by the saving guard, even if dispatched manually.
  t.by('apApplyLogo').click();
  await t.drain();
  t.payload({main_session_id:SID,logo_mode:'storefront_only'});
});
test('An interrupted rebuild resumes by store on reload with a GET only',async()=>{
  const t=environment({poll:[{http:503}]});
  t.select();t.preview();t.choose('rebuild');t.fill('apConfirmRebuild','   '+NAME+'  ');
  t.submit();await t.drain();
  t.payload({main_session_id:SID,logo_mode:'rebuild',confirm_name:NAME,confirm_rebuild:HANDLE});
  const key='ss-identity-job:'+HANDLE;
  assert.deepEqual(JSON.parse(t.storage.get(key)),{id:JOB,replace:true});
  const again=environment({storage:t.storage});
  await again.drain();
  assert.equal(again.writes.length,0);
  assert.deepEqual(again.checks,[ROOT+'/identity-job/'+JOB]);
  assert.equal(again.storage.has(key),false);
  assert.deepEqual(again.redirects,['/pages/portal']);
});
test('An explicit rebuild error clears the confirmed draft and never redirects as success',async()=>{
  const t=environment({poll:[{status:'error'}]});
  t.select();t.preview();t.choose('rebuild');t.fill('apConfirmRebuild',NAME);
  t.submit();await t.drain();
  assert.equal(t.writes.length,1);
  assert.equal(t.by('apConfirmRebuild').value,'');
  assert(t.by('apLogoDraft').hidden);
  assert(t.by('apStatusSettings').classList.contains('err'));
  assert(!t.by('apRebuildOverlay').classList.contains('open'));
  assert.equal(t.redirects.length,0);
  assert.equal(t.storage.size,0);
});
test('A rejected POST requires reconfirmation before another rebuild attempt',async()=>{
  const t=environment({rejectPost:true});
  t.select();t.preview();t.choose('rebuild');t.fill('apConfirmRebuild',NAME);
  t.submit();await t.drain();
  assert.equal(t.writes.length,1);
  assert.equal(t.checks.length,0);
  assert.equal(t.by('apConfirmRebuild').value,'');
  assert(t.by('apApplyLogo').disabled);
  assert(t.by('apStatusSettings').classList.contains('err'));
  assert(!t.by('apCancelLogo').disabled);
});
test('A demo cannot submit a name, accept an upload or open a private library',async()=>{
  const t=environment({demo:true});
  t.select();
  t.by('apBtnChangeLogo').click();
  t.by('apBtnOpenLibrary').click();
  t.fill('apSettingsName','Different team');
  t.by('apBtnSaveSettings').click();
  await t.drain();
  assert(t.by('apLogoDraft').hidden);
  assert.equal(t.writes.length,0);
  assert.equal(t.editors.length,0);
});

test('An expired update never redirects or leaves a destructive draft with stale confirmation', async()=>{
  const t=environment({poll:[{http:404,error:'Update not found.'}]});
  t.select(); t.preview(); t.choose('rebuild'); t.fill('apConfirmRebuild',NAME);
  t.submit(); await t.drain();
  assert.equal(t.writes.length,1);
  assert.equal(t.redirects.length,0);
  assert.equal(t.storage.size,0);
  assert.ok(t.by('apLogoDraft').hidden);
  assert.equal(t.by('apConfirmRebuild').value,'');
  assert.ok(t.by('apStatusSettings').classList.contains('err'));
  assert.equal(t.by('apBtnChangeLogo').disabled,false);
});
