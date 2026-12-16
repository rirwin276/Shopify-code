/** Render the actual Shopify categorization and cards in a local LiquidJS harness.
 *  node --test tests/private-shop-grid.test.cjs (requires liquidjs and jsdom) */
const fs=require('node:fs');
const {test}=require('node:test');
const assert=require('node:assert/strict');
const {Liquid}=require('liquidjs');
const {JSDOM}=require('jsdom');
const read=file=>fs.readFileSync(file,'utf8');
const liquid=new Liquid({root:'snippets',extname:'.liquid',globals:{request:{page_type:'collection'},template:{suffix:'private-store'}}});
liquid.registerTag('doc',{parse(token,tokens){while(tokens.length && tokens.shift().name!=='enddoc'){}},render(){return ''}});
liquid.registerFilter('image_url',media=>'/image/'+media.id+'.png');
liquid.registerFilter('money_without_trailing_zeros',price=>'$'+price/100);
const catalog=read('sections/private-store-collection-catalog.liquid');
const script=read('assets/ss-storefront-v3.js');
const markup=catalog.slice(catalog.indexOf('<results-list'),catalog.indexOf("{% content_for 'block',"))
  +'<ul class="product-grid" data-last-page="1">'
  +catalog.slice(catalog.indexOf("{% paginate collection.products by products_per_page %}")+"{% paginate collection.products by products_per_page %}".length,catalog.indexOf("{% render 'product-grid',"))
    .replace(/{% content_for 'block'.+?%}/,"{% render 'product-card', product: product %}")
  +'{{ children }}</ul></div></results-list>';
const products=[
 ['AOP388','Club All-Over Print Recycled Unisex Hoodie',4900],
 ['AOP458','Club All-Over Print Beanie',2100],
 ['BC3413','Bella+Canvas Unisex Tri-Blend Tee',2500],
 ['BC3001','Bella Canvas Staple T-Shirt',2300],
 ['CC1467Y','Comfort Colors Youth Garment-Dyed Hoodie',3700],
 ['BC3001Y','Bella+Canvas Youth Staple Tee',2000],
 ['CC1717','Comfort Colors Heavyweight T-Shirt',2900,['personalized-names']],
 ['AOP385','Youth All-Over T-Shirt',2500,['personalized-back']],
 ['AOP384','Kids’ All-Over T-Shirt',2200],
 ['ABC','My <custom> Pullover',4100,['pinned--team']],
].map(([id,title,price,tags=[]])=>{
 const featured_media={id:id+'-front',alt:'Front view: Navy',aspect_ratio:1,width:600,height:600,media_type:'image'};
 const media=[featured_media,{...featured_media,id:id+'-on',alt:'Hoodie on models, front and back'},{...featured_media,id:id+'-back',alt:'Back view: Navy'}];
 let custom={};
 if(id==='AOP388')custom.aop_design={value:{pattern:'camomini',back:{letter:{mode:'both'}}}};
 if(id==='AOP458')custom.aop_design={value:{pattern:'fade'}};
 return {title,price,id,tags:['model--'+id,...tags],available:true,url:'/products/'+id,media,featured_media,metafields:{custom},options_with_values:[{name:'Size',values:['S','M','L','XL']} ]};
});
async function render({suffix='private-store',items=products,sort,kind='swimming',page=1}={}){
 const html=await liquid.parseAndRender(markup.replace(/{% render 'skip-to-content-link'.*?%}/,''),{
  request:{page_type:'collection'},template:{suffix},section:{id:'team',settings:{layout_type:'grid'}},
  collection:{products:items,handle:'team',default_sort_by:sort},paginate:{current_page:page},
  private_handle:'team',shop:{metaobjects:{custom_shop:{team:{type_of_store:{value:kind}}}}}
 });
 return '<main id="MainContent"><div id="ss-private-store-state" data-v3="true" data-theme-v3="stadium" data-layout="v3" hidden></div>'+html+'</main>';
}
function preview(html){
 const {window}=new JSDOM(html,{runScripts:'outside-only',url:'https://example.test/'});
 const doc=window.document;
 window.eval(script.slice(0,script.indexOf(' if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",boot'))+'})();');
 window.SSStorefrontV3.catalogControls(doc);
 const cards=()=>Array.from(doc.querySelectorAll('.product-grid__item:not([hidden])')).map(x=>x.dataset.productId);
 return {doc,cards,click:k=>doc.querySelector('[data-ss-category="'+k+'"]').click(),window};
}
test('a single top row, real pattern names, no model alternates, escaped titles and tags',async()=>{
 const {doc,cards}=preview(await render());
 assert.deepEqual(cards().slice(0,4),['BC3001Y','AOP388','BC3001','CC1717']);
 assert.equal(new Set(cards()).size,products.length);
 assert.equal(cards().length,products.length);
 assert.equal(doc.querySelector('.ss-title').textContent,'Youth Team Tee');
 assert.match(doc.body.textContent,/Camo Drip Hoodie/);
 assert.match(doc.body.textContent,/Team Gradient Beanie/);
 assert.match(doc.body.textContent,/My <custom> Pullover/);
 assert.ok(doc.querySelector('[data-product-id="BC3001Y"] .ss-shirt-img[src$="BC3001Y-front.png"]'));
 assert.equal(doc.querySelector('[data-ss-pinned]').dataset.productId,'ABC');
 assert.equal(doc.querySelector('[src$="-on.png"]'),null);
});
test('youth tees use the original mockups on cards and product pages',()=>{
 for(const template of [catalog,read('snippets/product-card.liquid'),read('sections/product-information.liquid')]){
  assert.doesNotMatch(template,/ss-youth-photo\.js|data-ss-youth-tee|ss-youth-studio-light/);
 }
});
test('the lower-priced in-stock youth tee leads once, with real sizes and no back print',async()=>{
 const front={...products[5].featured_media,id:'gildan-front'};
 const classic={...products[5],id:'G5000B',title:'Gildan Youth Classic Tee',price:1700,
  tags:['model--G5000B','G5000B_front','custom-build','pro-builder-g5000b','design--front-only'],
  featured_media:front,media:[front],url:'/products/classic',
  options_with_values:[{name:'Size',values:['S','XS','M','L','XL'].map(name=>({name}))}]};
 const items=[...products,classic];
 const {doc,cards,click,window}=preview(await render({items}));
 assert.equal(cards()[0],'G5000B');
 assert.equal(cards().length,items.length);
 const tile=doc.querySelector('[data-page][data-product-id="G5000B"]');
 assert.equal(tile.querySelector('.ss-title').textContent,'Youth Classic Tee');
 assert.equal(tile.querySelector('.ss-price').textContent,'$17');
 assert.equal(tile.querySelector('.ss-sizes').textContent,'XS–XL');
 assert.match(tile.querySelector('.ss-img-primary').src,/gildan-front/);
 assert.equal(tile.querySelector('.ss-img-secondary,.ss-includes-badge'),null);
 click('youth');click('shirts');
 assert.deepEqual(cards(),['G5000B','BC3001Y','AOP385','AOP384']);
 click('personalized');assert.deepEqual(cards(),['AOP385']);
 window.close();
 for(const change of [{price:2300},{available:false}]){
  const other=preview(await render({items:[{...classic,...change},...products]}));
  assert.equal(other.cards()[0],'BC3001Y');
  other.window.close();
 }
 const custom=preview(await render({items,sort:'manual'}));
 assert.deepEqual(custom.cards(),items.map(p=>p.id));
 custom.window.close();
});
test('Clearwater tour tri-blend first row and youth hoodie fallback',async()=>{
 const items=products.slice(1);
 assert.deepEqual(preview(await render({items,suffix:'outreach'})).cards().slice(0,4),['BC3001Y','CC1467Y','BC3413','CC1717']);
});
test('explicit sorts, pages and business storefronts preserve order',async()=>{
 for(const options of [{sort:'manual'},{sort:'price-ascending'},{page:2},{kind:'Small Business'}]){
  assert.deepEqual(preview(await render(options)).cards(),products.map(x=>x.id));
 }
});
test('combined filters, empty state, price sort, reset, late additions',async()=>{
 const {doc,cards,click,window}=preview(await render());
 click('youth');click('shirts');
 assert.deepEqual(cards(),['BC3001Y','AOP385','AOP384']);
 click('personalized');
 assert.deepEqual(cards(),['AOP385']);
 click('hoodies');
 assert.equal(doc.querySelector('.ss-filter-empty').hidden,false);
 doc.querySelector('[data-ss-reset]').click();
 assert.equal(cards().length,products.length);
 click('personalized');
 assert.deepEqual(cards(),['AOP388','CC1717','AOP385']);
 click('all');
 const sort=doc.querySelector('[data-ss-sort]');
 const select=value=>{sort.value=value;sort.dispatchEvent(new window.Event('change'))};
 select('low');assert.equal(cards()[0],'BC3001Y');
 select('high');assert.equal(cards()[0],'AOP388');
 const extra=doc.querySelector('.product-grid__item').cloneNode(true);
 extra.dataset.productId='new';extra.dataset.ssPrice='800';
 doc.querySelector('.product-grid').prepend(extra);
 await new Promise(resolve=>setImmediate(resolve));
 assert.equal(cards().at(-1),'new');
 select('featured');assert.deepEqual(cards().slice(0,2),['new','BC3001Y']);
});

test('selected color carries to the product page without losing shop or demo context',async()=>{
 const items=[structuredClone(products[5])];
 const p=items[0];
 p.url+='?sh=team&view=outreach';
 p.options_with_values.push({name:'Color',position:2,values:['Navy','White']});
 p.variants=['Navy','White'].map((name,i)=>({id:180+i,options:['S',name],available:true,featured_media:{preview_image:{id:'variant-'+i},alt:'Front view: '+name}}));
 const {doc,window}=preview(await render({items}));
 window.SSStorefrontV3.swatches(doc);
 const link=doc.querySelector('.ss-link-wrapper');
 doc.querySelector('[data-ss-swatch-color="White"]').closest('button').click();
 const target=new URL(link.href);
 assert.equal(target.searchParams.get('variant'),'181');
 assert.equal(target.searchParams.get('view'),'outreach');
 assert.equal(target.searchParams.get('sh'),'team');
 assert.match(doc.querySelector('.ss-img-primary').src,/variant-1/);
});
test('a model image before the two product angles stays off the card',async()=>{
 const p=structuredClone(products[0]);
 const [front,model,back]=p.media;
 p.media=[model,front,back];p.featured_media=model;
 front.alt='Hoodie, front view';back.alt='Hoodie, back view';
 for(const photo of p.media)photo.preview_image={id:photo.id};
 const {doc,window}=preview(await render({items:[p]}));
 window.SSStorefrontV3.swatches(doc);
 assert.equal(doc.querySelector('.ss-side-toggle').hidden,false);
 assert.match(doc.querySelector('.ss-img-secondary').src,/back/);
 assert.match(doc.querySelector('.ss-img-primary').src,/front/);
});

test('athletic shorts pair the left-angle hero with the ghost back, never the other angle or model',async()=>{
 const p=structuredClone(products[0]);
 p.id='AOP332';p.title='Athletic long shorts';p.tags=['model--AOP332'];
 const shots=['left three-quarter view','right three-quarter view','ghost back','worn by a model in the gym']
  .map((name,index)=>({ ...p.featured_media, id:'shorts-'+index, preview_image:{id:'shorts-'+index},
   alt:index===3?'Athletic long shorts '+name:'Athletic long shorts, '+name }));
 const [left,right,back,model]=shots;
 for(const [media,paired] of [[[left,right,model,back],true],[[left,model,right],false],[[right,model,back],false]]){
  p.media=media;p.featured_media=media[0];
  const {doc,window}=preview(await render({items:[p]}));
  window.SSStorefrontV3.swatches(doc);
  assert.equal(doc.querySelector('.ss-side-toggle:not([hidden])')!==null,paired);
  if(paired){
   assert.match(doc.querySelector('.ss-img-primary').src,/shorts-0/);
   assert.match(doc.querySelector('.ss-img-secondary').src,/shorts-2/);
   assert.equal(doc.querySelector('[src$="shorts-3.png"]'),null);
  }
  window.close();
 }
});

test('gallery labels identify the actual view without guessing from position or a model pose',async()=>{
 const block=read('blocks/_product-media-gallery.liquid');
 const start=block.lastIndexOf('{% liquid',block.indexOf('assign ss_caption = media.alt'));
 const end=block.indexOf('%}',start);
 assert.ok(start>=0 && end>start);
 const captions=liquid.parse(block.slice(start,end+2));
 const cases={
  Front:['Front view: Navy','Drawstring bag, front view','All-over T-shirt, front view',
   "Women's all-over T-shirt, front view",'Kids’ all-over tee, front view','Youth all-over tee, front view',
   'Swim trunks, front view','Hoodie, front view','Kids leggings, front view','Leggings, front view',
   'All-over beanie, front view','Headband, front view'],
  Back:['Back mockup: White','Athletic long shorts, ghost back','Youth all-over tee, back view','Hoodie, back view'],
  'Left angle':['Athletic long shorts, left three-quarter view'],
  'Right angle':['Athletic long shorts, right three-quarter view'],
  'Front angle':['Beanie, angled front view','Angled front view: Clearwater Sharks tri-blend tee in Athletic Grey Triblend'],
  Folded:['Folded detail: Grey Clearwater Sharks youth hoodie with the sleeve over the front print'],
  'Left sleeve':['Hoodie, left sleeve profile'],
  'Right sleeve':["Women's all-over T-shirt, right sleeve profile"],
  'Left side':['Beanie on a model, left side'],
  'Right side':['Leggings on a model, right side'],
  'On model':['All-over T-shirt on a male model, front view','Hoodie on models, woman showing the front and man showing the back','Swim trunks worn by a model'],
  'Printed side':['Sherpa blanket, printed face'],
  Pocket:['Hoodie, front pocket detail','Swim trunks, inside pocket artwork detail'],
  '':['','Lifestyle mockup: front view','Unknown','Front logo detail','<i>Back</i>']
 };
 for(const [expected,alts] of Object.entries(cases)){
  for(const alt of alts){
   const html=await liquid.render(captions,{media:{alt}});
   assert.equal(html.trim(),expected?'<span class="ss-photo-side">'+expected+'</span>':'',alt);
  }
 }
});
