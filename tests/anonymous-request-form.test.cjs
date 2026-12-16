const {test} = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const {JSDOM} = require('jsdom');
const script = fs.readFileSync('assets/ss-anonymous-request-form.js','utf8');
const roomScript=fs.readFileSync('assets/ss-anonymous-demo-start.js','utf8');
const roomMarkup=fs.readFileSync('snippets/ss-demo-wait-content.liquid','utf8').replace(/{%[\s\S]*?%}/g,'').replace(/{{[\s\S]*?}}/g,'');

function page() {
  return `<!doctype html><div class="sf-header"></div><div data-storefront-request-form>
  <div id="sf-error-inline" class="sf-hidden"></div><form id="sf-request-form" data-signed-in="false" data-anonymous-api="https://preview.example">
  <select id="OrgType"><option value="Sports Team" selected>Sports Team</option></select><input id="SF_TYPE_OF_STORE"><input id="StoreName" value="Raptors"><span id="HandlePreview"></span><input id="HiddenHandle">
  <label><input type="radio" name="primary_color" value="Navy" checked></label>
  <div id="MainLogoDrop"><span id="MainLogoText"></span></div><input id="MainLogo" type="file"><div id="MainLogoPreviewRow" class="sf-hidden"><img id="MainLogoPreview"><span id="MainLogoBadge"></span><span id="MainLogoQualitySub"></span><div id="MainLogoActions" class="sf-hidden"></div></div>
  <button id="sf-submit-btn"></button></form><div id="sf-provision" class="sf-hidden"><div id="sf-progress-bar"></div></div></div>
  <section data-ss-demo-start data-enabled="true" data-embedded="true" data-api-base="https://preview.example" hidden>${roomMarkup}</section>`;
}

test('the live-looking guest form starts a private build and saves its browser session', async () => {
  const dom = new JSDOM(page(), {url:'https://stellasageco.com/pages/request-storefront-form',runScripts:'outside-only'});
  const w = dom.window; let request, acceptRequest; let submissions=0;
  w.HTMLElement.prototype.scrollIntoView=()=>{}; w.URL.createObjectURL=()=> 'blob:test'; w.URL.revokeObjectURL=()=>{};
  w.Image = class { set src(_) { this.width=100; this.height=100; setImmediate(()=>this.onload()); } };
  w.HTMLCanvasElement.prototype.getContext=()=>({drawImage(){}}); w.HTMLCanvasElement.prototype.toDataURL=()=> 'data:image/png;base64,dGVzdA==';
  w.fetch=async(url,options)=>{if(url.endsWith('/status'))return {ok:true,json:async()=>({phase:'building',build_stage:'products'})};submissions++;request={url,options};return new Promise(resolve=>{acceptRequest=()=>resolve({ok:true,json:async()=>({resume_token:'private-token',storefront_handle:'raptors-demo-a1b2c3'})});});};
  const milestones=[]; w.ssJourneyEvent=(event)=>milestones.push(event);
  let destination=''; w.__ssAnonymousNavigate=(url)=>{destination=url};
  w.eval(roomScript); w.eval(script);
  const file=new w.File(['logo'],'raptors.png',{type:'image/png'}); Object.defineProperty(w.document.getElementById('MainLogo'),'files',{value:[file]});
  w.document.getElementById('MainLogo').dispatchEvent(new w.Event('change')); await new Promise(r=>setImmediate(r));
  const submitting=w.submitAnonymousPreview(new w.Event('submit'));
  assert.equal(w.document.querySelector('[data-ss-demo-start]').hidden,false);
  assert.equal(w.document.querySelector('[data-demo-wait]').hidden,false);
  assert.equal(w.document.getElementById('sf-provision').classList.contains('sf-hidden'),true);
  assert.match(w.document.querySelector('[data-demo-save-label]').textContent,/Saving/);
  await w.submitAnonymousPreview(new w.Event('submit'));
  assert.equal(submissions,1);
  assert.deepEqual(milestones, ['create_submitted']);
  acceptRequest(); await submitting;
  assert.deepEqual(milestones, ['create_submitted','create_accepted']);
  const saved=JSON.parse(w.localStorage.getItem('ss_anonymous_demo_v1'));
  assert.equal(request.url,'https://preview.example/api/demo/storefront-request');
  assert.equal(destination,''); // Keep this very same waiting room on screen.
  assert.equal(w.location.search,'?view=start-team-store');
  assert.equal(saved.startUrl,'/pages/request-storefront-form?view=start-team-store');
  assert.equal(saved.handle,'raptors-demo-a1b2c3'); assert.equal(saved.token,'private-token');
  assert.equal(request.options.body.get('type_of_store'),'Sports Team'); assert.equal(request.options.body.get('primary_color'),'Navy');
  assert.equal(w.document.getElementById('sf-provision').classList.contains('sf-hidden'),true);
  assert.equal(w.document.querySelector('[data-storefront-request-form]').hidden,true);
  assert.equal(w.document.querySelector('[data-ss-demo-start]').hidden,false);
  dom.window.close();
});

test('the customer form remains the single shared form in Liquid', () => {
  const liquid=fs.readFileSync('sections/request-storefront-form.liquid','utf8');
  assert.equal((liquid.match(/id="sf-request-form"/g)||[]).length,1);
  assert.match(liquid,/submitToStudioUploader\(event\)/);
  assert.match(liquid,/submitAnonymousPreview\(event\)/);
  assert.match(liquid,/Sign in or create account/);
  assert.match(liquid,/account_build: true/);
  assert.doesNotMatch(liquid,/sfCancelProvisioning|startProvisioning90s/);
});

test('the legacy auth bridge does not intercept the explicit guest trial form', () => {
  const layout=fs.readFileSync('layout/theme.liquid','utf8');
  const marker=layout.indexOf("form.dataset && form.dataset.signedIn === 'false'");
  const redirect=layout.indexOf("window.location.href = loginBase", marker);
  assert.ok(marker > -1);
  assert.ok(redirect > marker);
});

test('an existing guest build resumes in the public waiting room', () => {
  const dom = new JSDOM(page(), {url:'https://stellasageco.com/pages/request-storefront-form',runScripts:'outside-only'});
  const w = dom.window; let destination='';
  w.localStorage.setItem('ss_anonymous_demo_v1', JSON.stringify({token:'saved-private-token',startUrl:'/pages/storefront?view=start-team-store'}));
  w.__ssAnonymousNavigate=(url)=>{destination=url};
  w.eval(script);
  assert.equal(destination,'/pages/request-storefront-form?view=start-team-store');
  assert.equal(w.document.getElementById('sf-request-form').dataset.resuming,'true');
  dom.window.close();
});

test('blocked, unavailable or broken analytics never blocks the guest request',async()=>{
  const tracker=fs.readFileSync('assets/ss-session-tracker.js','utf8');
  for(const mode of ['denied','missing','broken']) {
    const dom=new JSDOM(page(),{url:'https://stellasageco.com/pages/request-storefront-form',runScripts:'outside-only'});
    const w=dom.window;
    try {
      if(mode==='denied') w.Shopify={customerPrivacy:{analyticsProcessingAllowed:()=>false}};
      w.eval(tracker);
      if(mode==='broken') w.ssJourneyEvent=()=>{throw Error('unavailable');};
      let accepted=0;
      w.SSPreviewWaitingRoom={begin(){},accepted(){accepted++;},cancel(){throw Error('unexpected handoff failure');}};
      w.URL.createObjectURL=()=> 'blob:test';
      Object.defineProperty(w.document.getElementById('MainLogo'),'files',{value:[new w.File(['logo'],'untracked.png',{type:'image/png'})]});
      const routes=[];
      w.fetch=async url=>{
        routes.push(url);
        return {ok:true,json:async()=>({resume_token:'receipt',storefront_handle:'team'})};
      };
      w.eval(script);
      await w.submitAnonymousPreview(new w.Event('submit'));
      w.dispatchEvent(new w.Event('pagehide'));
      assert.equal(accepted,1);
      assert.deepEqual(routes,['https://preview.example/api/demo/storefront-request']);
      assert.equal(w.localStorage.getItem('ss-site-session-v2'),null);
    } finally {w.close();}
  }
});
