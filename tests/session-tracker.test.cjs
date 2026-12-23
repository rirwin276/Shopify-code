const {test}=require('node:test');
const assert=require('node:assert/strict');
const {JSDOM}=require('jsdom');
const fs=require('node:fs');
const path=require('node:path');
const code=fs.readFileSync(path.join(__dirname,'../assets/ss-session-tracker.js'),'utf8');
const pause=ms=>new Promise(r=>setTimeout(r,ms));

async function run(options={}) {
  const sent=[];
  const html=options.html ?? '<div data-storefront-request-form><form id="sf-request-form"><input id="field"></form></div><span hidden data-storefront-activity-tracker="team-one"></span>';
  const dom=new JSDOM(html+'<script>'+code+'</script>',{
    url:'https://fixture.example/pages/private-storefronts?email=private@example.com',runScripts:'dangerously',pretendToBeVisual:true,
    beforeParse(w){
      w.SS_SESSION_OWNER=!!options.owner;
      if(options.storage) Object.entries(options.storage).forEach(([k,v])=>w.localStorage.setItem(k,v));
      w.requestIdleCallback=cb=>w.setTimeout(cb,0);
      if(!options.pending) w.Shopify={customerPrivacy:{analyticsProcessingAllowed:()=>!options.noConsent}};
      options.setup?.(w);
      w.fetch=async(url,init)=>{sent.push(JSON.parse(init.body));return {ok:true};};
    }
  });
  await pause(20);
  return {dom,sent,storage:Object.fromEntries(Object.keys(dom.window.localStorage).map(k=>[k,dom.window.localStorage.getItem(k)]))};
}

test('tracks creation page without query strings or typed field contents',async()=>{
  const {dom,sent}=await run();
  try {
    assert.equal(sent.length,1);
    assert.equal(sent[0].pages[0].path,'/pages/private-storefronts');
    assert(sent[0].pages[0].events.includes('create_opened'));
    assert.equal(sent[0].pages[0].store_handle,'team-one');
    const input=dom.window.document.getElementById('field');input.value='private text';input.dispatchEvent(new dom.window.Event('input',{bubbles:true}));
    dom.window.dispatchEvent(new dom.window.Event('pagehide'));
    await pause(10);
    assert(sent.at(-1).pages[0].events.includes('create_started'));
    assert(!JSON.stringify(sent).includes('private text'));
    assert(!JSON.stringify(sent).includes('private@example.com'));
  } finally {dom.window.close();}
});

test('owner exclusion persists after sign-out on the same browser',async()=>{
  const first=await run({owner:true});
  try {assert.equal(first.sent[0].exclude,true);assert.deepEqual(first.sent[0].pages,[]);}finally{first.dom.window.close();}
  const second=await run({storage:first.storage});
  try {assert.equal(second.sent[0].exclude,true);assert.equal(second.sent[0].session_id,first.sent[0].session_id);}finally{second.dom.window.close();}
});

test('does not send when analytics consent is denied',async()=>{
  const {dom,sent}=await run({noConsent:true});
  try{assert.deepEqual(sent,[]);}finally{dom.window.close();}
});

test('waits for Shopify permissions, honors revocation, and discards pre-consent actions',async()=>{
  let load, consent=true;
  const {dom,sent,storage}=await run({pending:true,setup(w){
    w.Shopify={loadFeatures(features, callback){assert.equal(features[0].name,'consent-tracking-api'); load=callback;}};
  }});
  const w=dom.window;
  try {
    assert.deepEqual(sent,[]);assert.deepEqual(storage,{});
    w.ssJourneyEvent('create_submitted');
    w.Shopify.customerPrivacy={analyticsProcessingAllowed:()=>consent};
    load(null); await pause(15);
    assert.equal(sent.length,1);
    assert(!sent[0].pages[0].events.includes('create_submitted'));
    consent=false;w.document.dispatchEvent(new w.Event('visitorConsentCollected'));
    w.ssJourneyEvent('create_accepted');w.dispatchEvent(new w.Event('pagehide'));await pause(10);
    assert.equal(sent.length,1);
    assert.equal(w.localStorage.getItem('ss-site-session-v2'),null);
  } finally { w.close(); }
});

test('missing privacy API and privacy signals produce no analytics storage or traffic',async()=>{
  for(const options of [{pending:true},{noConsent:true},
    {setup:w=>Object.defineProperty(w.navigator,'globalPrivacyControl',{value:true})},
    {setup:w=>Object.defineProperty(w.navigator,'doNotTrack',{value:'1'})}]) {
    const {dom,sent,storage}=await run(options);
    try {assert.deepEqual(sent,[]);assert.deepEqual(storage,{});} finally {dom.window.close();}
  }
});

test('records only approved milestones and distinguishes signed-in builds from guest previews',async()=>{
  for (const account of [true,false]) {
    const {dom,sent}=await run({html:'<div data-storefront-request-form><form id="sf-request-form" data-signed-in="'+account+'"><input type="file"></form></div>'});
    const w=dom.window;
    try {
      w.document.querySelector('input').dispatchEvent(new w.Event('change',{bubbles:true}));
      w.ssJourneyEvent('create_submitted');
      w.ssJourneyEvent('create_accepted');
      w.ssJourneyEvent('private contact details');
      w.ssJourneyEvent('create_ready');
      await pause(10);
      assert.deepEqual(sent.at(-1).pages[0].events,['page_view','conversion_v1',account?'account_form':'preview_form',
        'create_opened','create_started','create_submitted','create_accepted','create_ready']);
    } finally { w.close(); }
  }
});

test('resuming an existing waiting room does not count as opening a new form',async()=>{
  const {dom,sent}=await run({html:'<div hidden data-storefront-request-form><form id="sf-request-form" data-signed-in="true"></form></div>'});
  try {assert(!sent[0].pages[0].events.includes('create_opened'));} finally {dom.window.close();}
});

test('captures build and sample store links without retaining query strings',async()=>{
  const {dom,sent}=await run({html:'<div id="ss-guest-home"><a href="/collections/demo?view=outreach&private=never">Explore</a><a href="/pages/request-storefront-form">Build</a></div>'});
  const w=dom.window;
  try {
    w.document.querySelectorAll('a').forEach(link=>{link.onclick=e=>e.preventDefault();link.click();});
    w.dispatchEvent(new w.Event('pagehide'));
    assert.deepEqual(sent.at(-1).pages[0].events,['page_view','conversion_v1','guest_home','sample_clicked','build_clicked']);
    assert(!JSON.stringify(sent).includes('never'));
  } finally { w.close(); }
});

test('only successful product adds count once, checkout clicks stay distinct from purchases',async()=>{
  const markup='<main id="MainContent" data-template="product"><div class="product-information__grid"><form data-type="add-to-cart-form"></form></div></main><button name="checkout">Checkout</button>';
  const {dom,sent}=await run({html:markup});
  const w=dom.window;
  try {
    const add=data=>w.document.dispatchEvent(new w.CustomEvent('cart:update',{detail:{data}}));
    add({source:'product-form-component',didError:true});
    add({source:'cart-items-component'});
    w.dispatchEvent(new w.Event('pagehide'));
    assert.deepEqual(sent.at(-1).pages[0].events,['page_view','conversion_v1','product_viewed']);
    add({source:'product-form-component',productId:'never'});
    add({source:'product-form-component'});
    w.document.querySelector('button').click();
    w.dispatchEvent(new w.Event('pagehide'));
    assert.deepEqual(sent.at(-1).pages[0].events,['page_view','conversion_v1','product_viewed','cart_added','checkout_clicked']);
    assert(!JSON.stringify(sent).includes('never'));
  } finally { w.close(); }
  const locked=await run({html:markup.replace('</main>','<div class="ss-demo-checkout-lock"></div></main>')});
  try {assert(!locked.sent[0].pages[0].events.includes('product_viewed'));} finally {locked.dom.window.close();}
});

test('browse and guided views are distinct and hide store and product data',async()=>{
 for(const mode of ['browse','guided']){
  const {dom,sent}=await run({html:'<html data-ss-demo="'+mode+'"><span data-storefront-activity-tracker="team-one"></span>'});
  const p=sent[0].pages[0];assert(p.events.includes('demo_'+mode));assert(!p.store_handle);assert(p.path.startsWith('/demo/'+mode));dom.window.close();
 }
});
test('a later guest claim uses the original page without transmitting the local timestamp',async()=>{
 const first=await run(),w=first.dom.window,t=Date.now();
 w.ssJourneyEvent('create_accepted');w.ssPreviewOutcome('accepted',t);
 const value=w.localStorage.getItem('ss-site-session-v2-preview');w.close();
 const {dom,sent}=await run({storage:{'ss-site-session-v2-preview':value}});
 const win=dom.window;
 win.ssPreviewOutcome('claimed',t-1);assert.equal(sent.length,1);
 win.ssPreviewOutcome('claimed',t);await pause(5);win.ssPreviewOutcome('claimed',t);
 assert.equal(sent.length,2);assert.equal(sent[1].session_id,first.sent[0].session_id);assert.equal(sent[1].receipt_page,first.sent[0].pages[0].id);
 assert(!JSON.stringify(sent[1]).includes(String(t)));assert.equal(sent[1].outcome,'preview_claimed');win.close();
});

test('status listener confirms a later claim only for the matching accepted preview',async()=>{
  const stamp=Date.now()-40000;
  for(const handle of ['team','other']){
    const {dom,sent}=await run({storage:{
      'ss-site-session-v2-preview':JSON.stringify({stamp,sid:'original-session',pid:'original-page'}),
      ss_anonymous_demo_v1:JSON.stringify({journeyAt:stamp,handle:'team',claimedAt:stamp+1000,token:'never-transmit'}),
      ss_anonymous_demo_claimed_v1:JSON.stringify({handle,claimedAt:stamp+1000})
    }});
    const claims=sent.filter(v=>v.outcome==='preview_claimed');
    assert.equal(claims.length,handle==='team'?1:0);
    assert(!JSON.stringify(sent).includes('never-transmit'));
    dom.window.close();
  }
});
