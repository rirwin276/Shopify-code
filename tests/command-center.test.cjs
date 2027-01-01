/* Run with `node --test tests/command-center.test.cjs` after installing jsdom. */
const {test} = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const {JSDOM, VirtualConsole} = require('jsdom');
const root = path.resolve(__dirname, '..');
const pause = ms => new Promise(resolve => setTimeout(resolve, ms));

function fixture() {
  let html = fs.readFileSync(path.join(root,'templates/page.super-admin.liquid'),'utf8');
  html = html.replace(/{% unless is_super %}[\s\S]*?{% endunless %}/g,'');
  html = html.replace(/<script src="{{ 'ss-build-feed.js' \| asset_url }}" defer><\/script>/,
    () => '<script>window.scrollTo = () => {};\n' + fs.readFileSync(path.join(root,'assets/ss-build-feed.js'),'utf8') + '</script>');
  html = html.replace(/<script src="{{ 'ss-command-center.js' \| asset_url }}" defer><\/script>/,
    '<script>' + fs.readFileSync(path.join(root,'assets/ss-command-center.js'),'utf8') + '</script>');
  return html.replace(/{%[\s\S]*?%}/g,'').replace(/{{[\s\S]*?}}/g,'0');
}

const store = (handle, time) => ({handle,name:handle,collection_handle:handle,status:'active',created_at:time,last_engagement_at:time,
  observability:{sessions:true,products:true,sales:true,customers:true},decision:{age_days:1,traction:'engaged'},
  sales:{order_count:1,gross_sales:'20.00'},customers:{total:1},products:{total:1},
  activity:{tracking_started_at:time,last_authenticated_customer_activity:{at:time}}});

test('overview loads recent visits and builds; store cards, controls, details and reports wait',async()=>{
  const requests=[], errors=[];
  const a=store('older-team','2026-09-09T00:00:00Z'), b=store('recent-team','2026-09-10T00:00:00Z');
  a.ownership="Demo"; a.collection_handle="sample-collection";
  const vc=new VirtualConsole(); vc.on('jsdomError',e=>errors.push(e.message));
  const dom=new JSDOM(fixture(),{url:'https://fixture.example/pages/super-admin',runScripts:'dangerously',pretendToBeVisual:true,virtualConsole:vc,beforeParse(w){
    w.fetch=async url=>{
      requests.push(url);
      let data={ok:true,state:'ok',message:''};
      if(url.includes('/index')) data={ok:true,stores:[a,b],metrics_ready:true,generated_at:'2026-09-11T00:00:00Z'};
      else if(url.includes('/store/')) { await pause(url.endsWith('older-team')?80:10); data={ok:true,store:url.endsWith('older-team')?a:b}; }
      else if(url.includes('/sessions/')) data={ok:true,session:{pages:[{path:'/pages/private-storefronts',events:['create_started']}],active_seconds:20}};
      else if(url.includes('/sessions')) data={ok:true,sessions:[{id:'a'.repeat(64),page_count:2,events:[],status:'ended',entry_page:'/',exit_page:'/pages/private-storefronts'}],funnel:{},exit_pages:[],sample_size:1};
      else if(url.includes('/report')) data={ok:true,totals:{stores:2},data_quality:{}};
      else if(url.includes('/outreach')) data={ok:true,pending:[]};
      return {ok:true,json:async()=>data};
    };
  }});
  try {
    await pause(30);
    const d=dom.window.document;
    assert.deepEqual(errors,[]);
    assert.equal(requests.filter(u=>u.includes('/command-center/')).length,2);
    assert(requests.some(u=>u.endsWith('/index')));
    assert(!requests.some(u=>u.endsWith('/admin/service-status')));
    assert.equal(d.querySelectorAll('.gm-store-card').length,0);
    assert.equal(d.querySelector('#ccVisits').textContent,'1');
    d.querySelector('[data-cc-view="operations"]').click();
    assert(requests.some(u=>u.endsWith('/admin/service-status')));
    d.querySelector('[data-cc-view="stores"]').click();
    assert.equal(d.querySelectorAll('.gm-store-card').length,2);
    assert.equal(d.querySelector('#activeStoreGrid .gm-store-card').dataset.handle,'recent-team');
    d.querySelector('[data-handle="older-team"] [data-open-manage]').click();
    const visit=d.querySelector('#manageSheet .gm-sheet-head #infoVisitBtn');
    const admin=d.querySelector('#manageSheet .gm-sheet-head #openFullAdminBtn');
    assert.equal(visit.href,'https://fixture.example/collections/sample-collection?preview=1');
    assert.equal(admin.getAttribute('href'),'/pages/admin-powers?shop=older-team');
    d.querySelector('[data-manage-tab="products"]').click();
    assert(!visit.closest('.gm-tab-pane') && !admin.closest('.gm-tab-pane'));
    d.querySelector('[data-handle="recent-team"] [data-open-manage]').click();
    await pause(100);
    assert.equal(d.getElementById('manageTitle').textContent,'recent-team');
    assert.equal(visit.getAttribute('href'),'/collections/recent-team');
    assert.equal(admin.getAttribute('href'),'/pages/admin-powers?shop=recent-team');
    assert.equal(d.getElementById('manageSheet').getAttribute('aria-hidden'),'false');
    assert.equal(d.getElementById('manageLastCustomer').textContent,'Customer · ' + dom.window.formatDate(b.activity.last_authenticated_customer_activity.at));
    d.getElementById('closeManage').click();
    assert.equal(d.getElementById('manageSheet').getAttribute('aria-hidden'),'true');
    assert(requests.some(u=>u.includes('/sessions?days=1')));
    d.querySelector('[data-cc-view="sessions"]').click();
    await pause(20);
    assert.equal(requests.filter(u=>u.includes('/sessions')).length,2);
    assert(!requests.some(u=>/\/sessions\//.test(u)));
    d.querySelector('[data-session-id]').click();
    await pause(20);
    assert(requests.some(u=>/\/sessions\//.test(u)));
    assert.match(d.getElementById('ccSessionDetail').textContent,/private-storefronts/);
    d.getElementById('ccCloseSession').click();
    d.querySelector('[data-cc-view="performance"]').click();
    await pause(20);
    assert.equal(requests.filter(u=>u.endsWith('/report')).length,1);
    d.querySelector('[data-cc-view="outreach"]').click();
    await pause(20);
    assert.equal(requests.filter(u=>u.endsWith('/outreach/queue')).length,1);
    assert.deepEqual(errors,[]);
  } finally { dom.window.close(); }
});

test('directory failure leaves navigation and retry available',async()=>{
  const errors=[]; const vc=new VirtualConsole();vc.on('jsdomError',e=>errors.push(e.message));
  const dom=new JSDOM(fixture(),{url:'https://fixture.example',runScripts:'dangerously',virtualConsole:vc,beforeParse(w){w.fetch=async()=>{throw Error('offline')};}});
  try {
    await pause(20);
    assert.match(dom.window.document.getElementById('ccStatus').textContent,/retry/);
    assert.equal(dom.window.document.getElementById('ccRefresh').disabled,false);
    assert.deepEqual(errors,[]);
  } finally {dom.window.close();}
});

test('session report distinguishes preview, signed-in, and shopping activity and labels thin samples', async()=>{
  const form={create_opened:12,create_started:8,create_submitted:6,create_accepted:5,create_ready:3,no_start:2,no_submit:1,no_receipt:1};
  const totals={observed:14,inconclusive:5,home:{guest_home:7,sample_clicked:2,build_clicked:4},
    preview_form:form,account_form:{...form,create_opened:13},
    shopping:{product_viewed:17,cart_added:4,checkout_clicked:2,no_cart:5,no_checkout_click:1},
    exit_pages:[['/pages/<img src=private>',1]]};
  const requests=[];
  const dom=new JSDOM(fixture(),{url:'https://fixture.example/pages/super-admin',runScripts:'dangerously',
    beforeParse(w){ w.fetch=async url=>{
      requests.push(url);
      return {ok:true,json:async()=>url.includes('/sessions') ? {ok:true,sessions:[],sample_size:22,conversions:totals,demo_paths:{browse:{visits:4,median:52,stores:1},guided:{visits:0,stores:0},direct:2,pending:3},
        truncated:true,coverage:'Latest 1,000 recorded sessions.'} : {ok:true,stores:[],metrics_ready:true}};
    }; }
  });
  const d=dom.window.document;
  try {
    await pause(25);
    d.querySelector('[data-cc-view="sessions"]').click();await pause(15);
    assert.match(d.querySelector('#ccSessionStatus').textContent,/partial sample/);
    const text=d.getElementById('ccFunnel').textContent;
    assert.match(text,/25.0%/);assert.match(text,/52s/);assert.match(text,/Guided dashboard tour/);assert.match(text,/14 visits measured/);assert.match(text,/5 single-page/);
    assert.match(text,/Opened1213/);assert.match(text,/Clicked Checkout2/);
    assert.match(text,/Shopify Analytics/);assert.match(text,/inactive for 30 minutes/);
    assert(!d.getElementById('ccExits').querySelector('img'));
    totals.observed=0;
    d.getElementById('ccDays').value='30';
    d.getElementById('ccDays').dispatchEvent(new dom.window.Event('change'));
    await pause(20);
    assert(requests.some(url=>url.includes('/sessions?days=30')));
    assert(!d.getElementById('ccFunnel').textContent.includes('Clicked Checkout'));
  } finally { dom.window.close(); }
});

test('only a recent, ready, active build is new and review survives a reload',async()=>{
 const dom=new JSDOM('<header data-build-scope="operator"></header>',{url:'https://fixture.example/pages/portal',runScripts:'outside-only'});
 try{
  const w=dom.window;
  w.eval(fs.readFileSync(path.join(root,'assets/ss-build-feed.js'),'utf8'));
  const feed=w.SSBuildFeed;
  const s={handle:'a',name:'Alpha',is_ready:true,status:'active',created_at:'2027-01-04T01:00:00Z',build_at:'2027-01-04T01:12:00Z'};
  const data={server_time:'2027-01-04T02:00:00Z',stores:[s,{...s,created_at:'2026-08-20T01:00:00Z'},{...s,status:'deleted'},{...s,is_ready:false},{...s,expires_at:'2027-01-04T01:59:00Z'},{...s,build_at:null}]};
  assert.equal(feed.unread(data).length,1);
  feed.mark([s]);
  w.eval(fs.readFileSync(path.join(root,'assets/ss-build-feed.js'),'utf8'));
  assert.equal(w.SSBuildFeed.unread(data).length,0);
  assert.equal(w.SSBuildFeed.recent(data).length,1);
 } finally{dom.window.close()}
});
