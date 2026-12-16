/**
 * Render the catalog tile, native photo preview and editor launch separately.
 * Run with node --test tests/youth-classic-catalog.test.cjs (liquidjs and jsdom).
 */
const fs = require('node:fs');
const assert = require('node:assert/strict');
const {test} = require('node:test');
const {JSDOM} = require('jsdom');
const {Liquid} = require('liquidjs');

const native = 'https://cdn.shopify.com/navy-front.jpg';
const art = 'https://cdn.shopify.com/example-ghost.webp';
const tee = {
  id: 'g5000b', name: 'Gildan Youth Classic Tee', badge: 'Youth Classic Tee',
  sizes: 'XS · S · M · L · XL', categories: ['shirts', 'youth'], from: '$17',
  route: '/editor/pro-shirt/g5000b', gallery: [native], style_preview: art,
  pricing: [{label:'Front print', price:'$17'}], price_keys: {front:'G5000B_front'}
};
const fixture = {
  admin: tee,
  public: {products: [
    {...tee, image: 'https://example.com/editor/pro-shirt/g5000b/card-image'},
    {id:'bc3001y', name:'Youth Team Tee', personalizable:true, image:'https://example.com/bella.png'},
    {id:'st357', name:'Performance Quarter-Zip', image:'https://example.com/quarter.png'}
  ]}
};
const read = path => fs.readFileSync(path,'utf8');
const url = 'https://example.com/pages/admin-powers?shop=swim';
const catalog = process.env.SS_TEST_CATALOG_JSON ? JSON.parse(read(process.env.SS_TEST_CATALOG_JSON)) : fixture;

test('Add Products puts the installed Gildan next to Bella and opens its own front-only editor', async()=>{
  const {window:w} = new JSDOM('<div id="apCatalogFilters"><input id="apBuilderSearch"><select id="apCatalogCategory"></select></div><div id="apCustomBuildersContainer"></div>',{url,runScripts:'outside-only'});
  const d=w.document, observers=[], Observer=w.MutationObserver;
  w.MutationObserver=class extends Observer{constructor(callback){super(callback);observers.push(this);}};
  const card=id=>d.querySelector('[data-ss-builder-id="'+id+'"]');
  const g=catalog.admin;
  let opened;
  try {
    w.SSAP={shopHandle:'swim',editorSecret:'test-only'};
    w.apOpenEditorModal=link=>{opened=new URL(link);};
    w.fetch=async link=>({ok:true,json:async()=>link.endsWith('/api/pricing')
      ? {prices:{G5000B_front:18}} : {products:[g,g]}});
    w.eval(read('assets/ss-admin-pro-builder-cards.js'));
    assert.equal(card('g5000b'),null);
    await new Promise((resolve,reject)=>{
      const timeout=setTimeout(()=>reject(new Error('Missing dynamic Gildan card')),5000);
      new w.MutationObserver(()=>{if(card('g5000b')){clearTimeout(timeout);resolve();}})
        .observe(d.getElementById('apCustomBuildersContainer'),{childList:true});
    });
    const classic=card('g5000b'), team=card('bc3001y');
    assert.ok(classic);
    assert.equal(classic.nextElementSibling,team);
    assert.equal(d.querySelectorAll('[data-ss-builder-id="g5000b"]').length,1);
    assert.match(classic.textContent,/\$18/);
    assert.match(team.textContent,/\$20/);
    assert.ok(team.querySelector('.ss-cat__pers'));
    assert.equal(classic.querySelector('.ss-cat__pers'),null);
    const search=d.querySelector('#apBuilderSearch');
    search.value='budget Gildan 5000B youth';
    search.dispatchEvent(new w.Event('input'));
    assert.equal(classic.hidden,false);
    assert.equal(team.hidden,true);
    const category=d.querySelector('#apCatalogCategory');
    for(const value of ['personalized','shirts','youth']){
      category.value=value;
      category.dispatchEvent(new w.Event('change'));
      assert.equal(classic.hidden,value==='personalized');
    }
    const img=classic.querySelector('img');
    assert.ok(g.style_preview);
    assert.equal(img.src,g.style_preview);
    assert.notEqual(img.src,g.gallery[0]);
    classic.click();
    assert.equal(d.querySelector('.ss-modal__hero').src,g.gallery[0]);
    assert.match(d.querySelector('.ss-modal').textContent,/XS · S · M · L · XL/);
    assert.equal(d.querySelectorAll('.ss-modal__price-row').length,1);
    assert.equal(d.querySelector('.ss-modal__pv').textContent,'$18');
    d.querySelector('.ss-modal__cta').click();
    assert.equal(opened.pathname,'/editor/pro-shirt/g5000b');
    assert.equal(opened.searchParams.get('shop_handle'),'swim');
    assert.equal(opened.searchParams.get('return_url'),url);
    img.dispatchEvent(new w.Event('error'));
    assert.equal(img.src,g.gallery[0]);
    assert.equal(img.hidden,false);
  } finally {
    observers.forEach(observer=>observer.disconnect());
    w.close();
  }
});

test('public catalog separates the illustration from the actual tee and filters both youth options',async()=>{
  const liquid=new Liquid();
  const html=await liquid.parseAndRender(read('sections/ss-public-product-catalog.liquid').split('{% schema %}')[0],{
    section:{id:'test',settings:{catalog_endpoint:'https://example.com/public/catalog'}}
  });
  const {window:w}=new JSDOM(html,{url,runScripts:'outside-only'});
  const d=w.document, get=selector=>d.querySelector(selector);
  try {
    w.fetch=async()=>({ok:true,json:async()=>catalog.public});
    w.eval(get('script').textContent);
    await new Promise(resolve=>setImmediate(resolve));
    get('[data-ss-filter="tee"]').click();
    const classic=get('[data-product-id="g5000b"]');
    const g=catalog.public.products.find(item=>item.id==='g5000b');
    assert.equal(classic.nextElementSibling.dataset.productId,'bc3001y');
    assert.equal(classic.querySelector('img').src,g.style_preview);
    assert.match(classic.textContent,/\$17/);
    classic.click();
    const dialog=get('[data-ss-dialog]');
    assert.equal(dialog.querySelector('img').src,g.image);
    assert.notEqual(g.style_preview,g.image);
    assert.match(dialog.textContent,/XS · S · M · L · XL/);
    assert.equal(dialog.querySelectorAll('.ss-public-catalog__price-row').length,1);
    const img=classic.querySelector('img');
    img.dispatchEvent(new w.Event('error'));
    assert.equal(img.src,g.image);
    get('[data-ss-filter="hoodie"]').click();
    assert.ok(get('[data-product-id="st357"]'));
    assert.equal(get('[data-product-id="g5000b"]'),null);
  } finally {w.close();}
});
