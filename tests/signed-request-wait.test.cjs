const {test} = require('node:test');
const assert = require('node:assert/strict');
const {JSDOM} = require('jsdom');
const fs = require('node:fs');
const script = fs.readFileSync('assets/ss-request-wait.js','utf8');
const summary = fs.readFileSync('snippets/ss-demo-wait-content.liquid','utf8')
  .split('{% if account_build %}')[1].split('{% else %}')[0].replaceAll('{{ portal_url | escape }}','/pages/portal');
const flush = () => new Promise(resolve => setImmediate(resolve));
function fixture(t, state) {
  const dom = new JSDOM(`<div data-storefront-request-form><form id="sf-request-form" data-signed-in="true">
    <input name="customer_id" value="1234"><input name="storefront_name" value="Test &amp; Club">
    <input name="storefront_handle" value="test-club-1234"><button id="sf-submit-btn"></button>
    </form></div><template id="sf-account-wait"><section><div data-demo-wait>${summary}</div></section></template>`,
    {url:'https://shop.test/pages/request-storefront-form',pretendToBeVisual:true,runScripts:'outside-only'});
  const w = dom.window;
  t.after(() => w.close());
  w.HTMLElement.prototype.scrollIntoView = () => {};
  w.SF_UPLOADER_BASE = 'https://example.test';
  w.SF_PORTAL_URL = '/pages/portal';
  const urls = [];
  w.fetch = async url => { urls.push(url); return {ok:true,json:async()=>state}; };
  w.eval(script);
  const $ = s => w.document.querySelector(s);
  w.localStorage.setItem('sf_pending_form_v2','stale');
  w.SSRequestWait.begin(new w.FormData($('form')));
  return {w,$,urls};
}
test('upload, accepted receipt and verified ready are different stages',async t => {
  const {w,$,urls} = fixture(t,{handle:'test-club-1234',ready:true,status:'active'});
  assert.equal($('[data-build-exit]').hidden,true);
  assert.equal($('[data-storefront-request-form]').hidden,true);
  assert.equal(urls.length,0);
  w.SSRequestWait.accepted();
  assert.equal(w.localStorage.getItem('sf_pending_form_v2'),null);
  assert.equal($('[data-receipt-name]').textContent,'Test & Club');
  assert.equal($('[data-build-exit]').pathname,'/pages/portal');
  assert.equal($('[data-build-exit]').hidden,false);
  assert.match(w.location.search,/^\?ss_build=\d+$/);
  assert.equal(w.history.length,2);
  assert.equal($('[data-open-built-store]').hidden,true);
  await flush();
  assert.equal($('[data-open-built-store]').pathname,'/collections/test-club-1234');
  assert.equal($('[data-open-built-store]').hidden,false);
  assert.deepEqual(urls,['https://example.test/store/test-club-1234/ready-status']);
  assert.equal(w.localStorage.getItem('ss_anonymous_demo_v1'),null);
});
test('a different handle cannot mark a signed build ready', async t => {
  const {w,$} = fixture(t,{handle:'different',ready:true,status:'active'});
  w.SSRequestWait.accepted();
  await flush();
  assert.equal($('[data-open-built-store]').hidden,true);
  assert.match($('[data-receipt-copy]').textContent,/No need to submit/);
});
test('only a rejected request returns to an editable form', t => {
  const {w,$} = fixture(t);
  w.SSRequestWait.cancel();
  assert.equal($('[data-storefront-request-form]').hidden,false);
  assert.equal(w.history.length,1);
  assert.equal($('[data-receipt-title]'),null);
});
test('unconfirmed upload directs people to check their dashboard first', t => {
  const {w,$,urls} = fixture(t);
  w.SSRequestWait.unconfirmed();
  assert.equal($('[data-storefront-request-form]').hidden,true);
  assert.match($('[data-receipt-copy]').textContent,/Check your dashboard/);
  assert.equal(urls.length,0);
  assert.equal(w.sessionStorage.length,0);
});
