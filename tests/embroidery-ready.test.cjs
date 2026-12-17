const {test} = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const {webcrypto: crypto} = require('node:crypto');
const path = require('node:path');
const file = name => fs.readFileSync(path.join(__dirname, '..', name), 'utf8');
const source = file('assets/ss-embroidery-ready.js');
const endpoint = '/apps/ss/admin/product-lab/embroidery/ready?store=stella-sage-3978';
const ready = {ready:true, request_id:'private-job-one'};
const idle = {ready:false, request_id:''};

async function open({answers, account, url='/', storage=new Map(), hidden=false, reviewer=false}={}) {
  const dom = new EventTarget(), win = new EventTarget();
  const link = new EventTarget(), button = new EventTarget(), status = new EventTarget();
  const notice = {hidden:true, dataset:{status:endpoint}, querySelector:q=>q==='a'?link:q==='button'?button:status};
  if (reviewer) notice.dataset.review = endpoint.replace('/ready?', '/review?');
  const badge = {};
  Object.assign(dom, {hidden, getElementById:()=>notice, querySelector:q=>reviewer && q==='[data-emb-review-status]' ? badge : null});
  Object.assign(win, {self:win, top:win, SSAP:account, crypto});
  const timers = new Map(), calls = [];
  const run = vm.runInNewContext(source, {
    document:dom, window:win, crypto, location:new URL(url,'https://example.test'), URLSearchParams,
    TextEncoder, AbortController, navigator:{onLine:true},
    localStorage:{getItem:k=>storage.get(k), setItem:(k,v)=>storage.set(k,v)},
    setTimeout(fn,delay){timers.set(delay,fn); return delay;}, clearTimeout:ms=>timers.delete(ms),
    fetch: async (uri, opts) => {
      calls.push({uri,opts});
      const data = answers.shift();
      return data === 403 ? {ok:false,status:403} : {ok:true, json:async()=>data};
    }
  });
  await run;
  return {calls, button, link, notice, timers, dom, win, storage, status, badge};
}

test('reviewer sees a new store logo before submission and a separate queue event',async()=>{
  const summary={count:0,new_logo:true,logo_event:'a'.repeat(32)};
  const p=await open({answers:[idle,summary],reviewer:true});
  assert.equal(p.badge.textContent,'Prepare store logo');
  assert.equal(p.link.href,endpoint.replace('/ready?', '/review?')+'#prepare');
  assert.equal(p.notice.hidden,false);
  p.button.dispatchEvent(new Event('click'));
  assert.equal((await open({answers:[idle,summary],reviewer:true,storage:p.storage})).notice.hidden,true);
  const q=await open({answers:[idle,{...summary,count:2,queue_event:'b'.repeat(32)}],reviewer:true,storage:p.storage});
  assert.equal(q.badge.textContent,'2 to review');
  assert.equal(q.link.textContent,'Review artwork');
  const proof=await open({answers:[{...ready,manual:true},summary],reviewer:true});
  assert.equal(proof.link.textContent,'Review proof');
  assert.doesNotMatch(proof.status.textContent,/three/);
  assert.equal((await open({answers:[idle,summary]})).calls.length,1);
});

test('library and alert use the pilot handle and exact store admin tag', () => {
  const layout=file('layout/theme.liquid'), section=file('sections/admin-powers-page.liquid');
  assert.match(layout, /customer.tags contains 'storefront-admin--stella-sage-3978' and request.page_type != 'checkout'/);
  assert.ok(layout.includes('data-status="'+endpoint+'"'));
  assert.ok(layout.includes(endpoint.replace('/ready?', '/library?')));
  assert.match(section, /shop_handle == 'stella-sage-3978' and ap_customer.tags contains required_admin_tag/);
  assert.equal(section.split('href="{{ embroidery_library | escape }}"').length-1, 2);
});

test('only visible pending jobs poll, and the approval link requires a ready job', async () => {
  const p=await open({answers:[{...ready,ready:false},ready]});
  assert.equal(p.notice.hidden,true);
  assert.equal(p.calls[0].uri,endpoint);
  assert.equal(p.calls[0].opts.cache,'no-store');
  assert.equal(p.calls[0].opts.credentials,'same-origin');
  await p.timers.get(45000)();
  assert.equal(p.notice.hidden,false);
  assert.equal(p.timers.size,0);
  p.dom.hidden=true;
  p.dom.dispatchEvent(new Event('visibilitychange'));
  assert.equal(p.notice.hidden,true);
  for (const answer of [idle,403,{ready:true,request_id:''}]) {
    const other=await open({answers:[answer]});
    assert.equal(other.notice.hidden,true);
    assert.equal(other.timers.size,0);
  }
});

test('dismissal is per job, persists across navigation and stores no raw identifier', async () => {
  const p=await open({answers:[ready]});
  p.button.dispatchEvent(new Event('click'));
  assert.equal(p.notice.hidden,true);
  assert.equal(p.storage.size,1);
  assert.match([...p.storage.values()][0], /^\["[a-f0-9]{64}"\]$/);
  assert.equal((await open({answers:[ready],storage:p.storage})).notice.hidden,true);
  assert.equal((await open({answers:[{...ready,request_id:'private-job-two'}],storage:p.storage})).notice.hidden,false);
});

test('a held design prompts for feedback, with no approval or ready claim', async () => {
  for(const attention of ['review','delivery_failed','delayed']) {
    const p=await open({answers:[{...ready,ready:false,attention},ready]});
    assert.equal(p.notice.hidden,false);
    assert.equal(p.link.textContent,'Review request');
    assert.doesNotMatch(p.status.textContent,/ready|approve/);
    assert.equal(p.timers.has(45000),attention==='delayed');
    p.button.dispatchEvent(new Event('click'));
    if(attention==='delayed'){
      await p.timers.get(45000)();
      assert.equal(p.notice.hidden,false);
      assert.equal(p.link.textContent,'View designs');
      assert.match(p.status.textContent,/three embroidery designs are ready/);
    }
  }
});

test('no requests while hidden, in demos or during checkout',async () => {
  for (const opts of [{hidden:true},{account:{isProspectDemo:true}},{account:{isBoothDemo:true}},
                      {account:{isOutreachDemo:true}},{url:'/shop?view=outreach'},{url:'/checkouts/one'}]) {
    const p=await open({...opts,answers:[ready]});
    assert.equal(p.calls.length,0);
  }
});
