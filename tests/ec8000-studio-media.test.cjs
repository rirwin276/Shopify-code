/** Render the actual card and gallery selection code. Run with liquidjs and jsdom. */
const fs = require('node:fs');
const {test} = require('node:test');
const assert = require('node:assert/strict');
const {Liquid} = require('liquidjs');
const {JSDOM} = require('jsdom');
const read = file => fs.readFileSync(file,'utf8');
const liquid = new Liquid({root:'snippets',extname:'.liquid',globals:{request:{page_type:'collection'},template:{suffix:'private-store'}}});
liquid.registerTag('doc',{parse(token,tokens){while(tokens.length && tokens.shift().name!=='enddoc'){}},render(){return ''}});
liquid.registerFilter('image_url',media=>media.src);
liquid.registerFilter('money_without_trailing_zeros',price=>'$'+price/100);
const gallery = read('blocks/_product-media-gallery.liquid');
const select = gallery.slice(gallery.indexOf('  assign selected_product ='),gallery.indexOf('  assign has_image_drop'));
const markup = '{%- liquid\n'+select+'-%}{{ sorted_media | map: "id" | join: "," }}';
async function ids(product, photo, name='product'){
  const html=await liquid.parseAndRender(markup,{closest:{product:{...product,selected_or_first_available_variant:{featured_media:photo}}},template:{name},block_settings:{hide_variants:false}});
  return html.split(',').map(Number);
}
const image=(id,name)=>({id,media_type:'image',alt:'',aspect_ratio:1,width:1000,height:1000,
  src:'/'+name+'.jpg',preview_image:{id,src:'/'+name+'.jpg'}});
const base={title:'Eco Tote Bag',id:98,tags:['model--EC8000'],available:true,price:2200,url:'/products/eco-tote',metafields:{custom:{}}};
const example=(media,variants)=>({...base,media,variants,featured_media:media[0],
  options_with_values:[{name:'Color',position:1,values:variants.map(v=>v.options[0])}]});
async function card(product){
  const html=await liquid.renderFile('product-card',{product});
  return new JSDOM(html).window.document;
}
const stem='mockup_club_1acde235_front_';
const black=image(1,stem+'black'), blackExtra=image(2,stem+'black-extra-front');
const white=image(3,stem+'oyster_abcd'), whiteExtra=image(4,stem+'oyster-extra-front_4567');
const rear=image(5,'mockup_club_1acde235_back_oyster_1234');
const rearExtra=image(6,'mockup_club_1acde235_back_oyster-extra-back_8901');
test('PDP starts on the matching studio shot, preserving the gallery and chosen side', async()=>{
  const product=example([black,blackExtra,white,whiteExtra,rear,rearExtra],[]);
  for(const [source,target] of [[blackExtra,black],[whiteExtra,white],[rearExtra,rear],[white,white]]){
    const visible=await ids(product,source);
    assert.equal(visible[0],target.id);
    assert.deepEqual(visible.toSorted(),[1,2,3,4,5,6]);
  }
});
test('No remapping across colors or designs, ambiguous media, other products or non-product contexts',async()=>{
  const other=image(7,'mockup_club_11111111_front_black');
  for(const images of [[other,white],[black,image(8,stem+'black_UUID')]]) {
    assert.equal((await ids(example([...images,blackExtra],[]),blackExtra))[0],blackExtra.id);
  }
  const p=example([black,blackExtra],[]);
  assert.equal((await ids({...p,tags:['model--OTHER']},blackExtra))[0],blackExtra.id);
  assert.equal((await ids(p,blackExtra,'collection'))[0],blackExtra.id);
});
test('Collection cover, alternate and swatches stay product-only without changing variant IDs', async()=>{
  const variants=[{id:123,options:['Black'],available:true,featured_media:blackExtra},
    {id:124,options:['Oyster'],available:true,featured_media:whiteExtra}];
  const p=example([blackExtra,black,whiteExtra,white,rearExtra,rear],variants);
  const doc=await card(p);
  assert.equal(doc.querySelector('.ss-img-primary').getAttribute('src'),black.src);
  assert.doesNotMatch(doc.body.innerHTML,/-extra-/);
  assert.deepEqual(Array.from(doc.querySelectorAll('[data-ss-swatch-image]'),e=>[e.dataset.ssColorVariant,e.dataset.ssSwatchImage]),
    [['123',black.src],['124',white.src]]);
});
test('Worn captions use the photo suffix, ignoring lookalike text in the store name',async()=>{
  const start=gallery.lastIndexOf('{% liquid',gallery.indexOf('assign ss_caption = media.alt'));
  const captions=liquid.parse(gallery.slice(start,gallery.indexOf('%}',start)+2));
  const name='mockup_team-extra-front-club_1acde235_front_black';
  const flat=image(7,name+'_0000'), worn=image(8,name+'-extra-front_5566');
  const product=example([worn,flat],[]);
  assert.deepEqual(await ids(product,worn),[7,8]);
  for(const [media,label] of [[worn,'On model'],[flat,'Front']]){
    const html=await liquid.render(captions,{selected_product:product,media:{...media,alt:'Front view: Black'}});
    assert.equal(html.trim(),'<span class="ss-photo-side">'+label+'</span>');
  }
  const doc=await card(product);
  assert.equal(doc.querySelector('.ss-img-primary').getAttribute('src'),flat.src);
  assert.doesNotMatch(doc.body.innerHTML,/black-extra-front/);
});
