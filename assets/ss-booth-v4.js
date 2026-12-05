/* Stella & Sage: booth-only, in-browser demonstration.
   Product data is a fixed read-only snapshot; it never calls Shopify Admin
   or the Railway backend and never uses a customer session. */
(function(){
'use strict';
/* A few older iPads lack replaceChildren; do not let that disable the tabs. */
if (typeof Element!=='undefined'&&!Element.prototype.replaceChildren){
  Element.prototype.replaceChildren=function(){
    while(this.firstChild)this.removeChild(this.firstChild);
    for(var i=0;i<arguments.length;i++){var item=arguments[i];this.appendChild(typeof item==='string'?document.createTextNode(item):item);}
  };
}
var root=document.querySelector('[data-booth4]');
if(!root)return;
var $=function(s){return root.querySelector(s);};
var $$=function(s){return Array.prototype.slice.call(root.querySelectorAll(s));};
var announceEl=$('[data-announcer]');
function announce(text){announceEl.textContent='';requestAnimationFrame(function(){announceEl.textContent=text;});}
var stores,models;
try{
  stores=JSON.parse($('[data-booth-store-data]').textContent);
  models=JSON.parse($('[data-booth-products]').textContent);
  if(!Array.isArray(stores)||stores.length!==5||!Array.isArray(models)||models.length!==5)throw Error('invalid demo content');
}catch(e){var fallback=$('[data-view="dashboard"]');fallback.innerHTML='<h1>Demo unavailable</h1><p>Refresh the page to load the sample stores.</p>';return;}
var screen='dashboard',storeIndex=0,modelIndex=0,colorIndex=0,side='front';
var mode={front:'logo',back:'name'},sizePct=65,positions={},fontKey='varsity_prime',fill='#ffffff',outline='#0d9488';
var appearance={},hiddenProducts={};
var logoImage=null,logoData='',logoName='',logoFormat='',created=[],currentAdmin='products',shopFilter='all';
var fontRegistry={
  varsity_prime:{family:'Graduate',weight:400,style:'normal',stroke:.045},
  courtside:{family:'Teko',weight:700,style:'normal',stroke:.040},
  afterburner:{family:'Barlow Condensed',weight:900,style:'italic',stroke:.042},
  battalion:{family:'Saira Stencil One',weight:400,style:'normal',stroke:.027},
  ironclad:{family:'Russo One',weight:400,style:'normal',stroke:.037},
  rally:{family:'Changa One',weight:400,style:'italic',stroke:.038}
};
var letterPalette=[
  {name:'White',hex:'#ffffff'},{name:'Black',hex:'#141414'},
  {name:'Gold',hex:'#b7a36a'},{name:'Teal',hex:'#0d9488'},
  {name:'Red',hex:'#c8102e'},{name:'Royal',hex:'#2456c4'}
];
var colorsByStore=['#112f4c','#102f4a','#203e6c','#254a39','#343434'];
var safeNum=function(n){return Number.isFinite(Number(n))?Number(n):0;};
function make(tag,className,text){var n=document.createElement(tag);if(className)n.className=className;if(text!==undefined)n.textContent=text;return n;}
function safeImage(url,width){try{
  var u=new URL(url,location.origin);
  if(u.protocol!=='https:'||(u.hostname!=='cdn.shopify.com'&&u.origin!==location.origin))return '';
  if(width&&u.hostname==='cdn.shopify.com'&&/\.(png|webp|jpe?g)$/i.test(u.pathname))u.searchParams.set('width',String(width));
  return u.href;
}catch(e){return '';}}
function formatStore(){return stores[storeIndex];}
function currentModel(){return models[modelIndex];}
function currentColor(){return currentModel().colors[colorIndex];}
function hasBack(){return !!(currentModel().back&&currentColor().back);}
function positionKey(){return currentModel().id+'-'+side;}
function currentPosition(){var key=positionKey();if(!positions[key])positions[key]={x:.5,y:.42,size:65};return positions[key];}
function setScreen(name){
  if(name==='builder'&&storeIndex!==0)storeIndex=0;
  if(name!=='product'&&demoProductId){
    try{var u=new URL(location.href);if(u.searchParams.has('demo_product')){
      u.searchParams.delete('demo_product');history.replaceState({},'',u.pathname+u.search);
    }}catch(_){}
  }
  screen=['dashboard','store','admin','builder','product'].indexOf(name)>=0?name:'dashboard';
  $$('[data-view]').forEach(function(v){v.hidden=v.dataset.view!==screen;});
  $$('[data-go]').forEach(function(b){if(b.closest('.b4-navigation')){if(b.dataset.go===screen)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current');}});
  if(screen==='dashboard')renderDashboard();
  if(screen==='store')renderStore();
  if(screen==='admin')renderAdmin();
  if(screen==='builder')renderBuilder();
  if(screen==='product')renderDemoProductPage();
  if(screen==='builder')requestAnimationFrame(drawLettering);
  window.scrollTo(0,0);
  announce(screen==='builder'?'Product designer':screen==='admin'?'Admin Powers demo':screen==='store'?'Example store':'Demo dashboard');
}
function selectStore(idx){storeIndex=Math.max(0,Math.min(stores.length-1,Number(idx)||0));if(screen==='store')renderStore();if(screen==='admin')renderAdmin();}
function renderDashboard(){
  var wrap=$('[data-store-tiles]');wrap.replaceChildren();
  var search=($('[data-dashboard-search]')&&$('[data-dashboard-search]').value||'').trim().toLowerCase();
  stores.forEach(function(store,index){
    if(search&&!(store.name+' '+store.category).toLowerCase().includes(search))return;
    var row=make('div','b4-portal-card'+(store.editable?' b4-portal-featured':''));
    var logo=make('span','b4-portal-logo'),pic=make('img');
    pic.src=safeImage(store.logo||(store.products[0]&&store.products[0].image),250);
    pic.alt=store.name+(store.logo?' event logo':' sample products');
    pic.width=75;pic.height=75;pic.loading=index<2?'eager':'lazy';logo.appendChild(pic);
    var identity=make('div','b4-portal-identity');
    identity.append(make('strong','',store.name),make('small','',store.category));
    var count=make('span','b4-portal-meta',store.products.length+' products · '+(store.editable?'VFW event demo':'Sample storefront'));
    var status=make('span','b4-portal-status',store.editable?'VFW EVENT · EDITABLE DEMO':'EXAMPLE · READ ONLY');
    var actions=make('div','b4-portal-actions');
    var view=make('button','b4-mini-button','View store');view.type='button';
    view.addEventListener('click',function(){storeIndex=index;shopFilter='all';setScreen('store');});
    var admin=make('button','b4-mini-button b4-outline-button',store.editable?'Admin Powers':'View admin');
    admin.type='button';
    admin.addEventListener('click',function(){storeIndex=index;currentAdmin='products';setScreen('admin');});
    actions.append(view,admin);
    row.append(logo,identity,count,status,actions);
    wrap.appendChild(row);
  });
}
function classifyProduct(name){
  var n=String(name||'').toLowerCase();
  if(/hoodie|crewneck|sweatshirt|fleece/.test(n))return 'fleece';
  if(/tee|t-shirt|shirt/.test(n)&&!/polo/.test(n))return 'tops';
  return 'other';
}
function renderStore(){
  var s=formatStore(),banner=$('[data-store-banner]');
  banner.style.setProperty('--store-color',(appearance[storeIndex]&&appearance[storeIndex].color)||colorsByStore[storeIndex]);
  var storeLogo=$('[data-store-logo]');storeLogo.hidden=!s.logo;if(s.logo){storeLogo.src=safeImage(s.logo,250);storeLogo.alt=s.name+' logo';}
  $('[data-shop-welcome]').textContent=((appearance[storeIndex]&&appearance[storeIndex].message)||'Made for the group. Ordered by you.');
  $('[data-shop-name]').textContent=s.name;
  var picker=$('[data-store-picker]');picker.replaceChildren();
  stores.forEach(function(store,index){var b=make('button','',store.name);b.type='button';b.setAttribute('aria-pressed',String(index===storeIndex));
    b.addEventListener('click',function(){storeIndex=index;shopFilter='all';renderStore();});picker.appendChild(b);});
  $$('[data-shop-filter]').forEach(function(b){b.setAttribute('aria-pressed',String(b.dataset.shopFilter===shopFilter));});
  var hides=hiddenProducts[s.id]||[];
  var data=s.products.filter(function(p,index){return hides.indexOf(index)<0&&(shopFilter==='all'||classifyProduct(p.name)===shopFilter);});
  var temporary=created.filter(function(p){return p.storeIndex===storeIndex&&(shopFilter==='all'||classifyProduct(p.name)===shopFilter);});
  $('[data-store-count]').textContent=(data.length+temporary.length)+' items shown';
  var grid=$('[data-shop-products]');grid.replaceChildren();
  data.forEach(function(p){
    var card=make('button','b4-shop-item b4-shop-card'),picture=make('img'),name=make('strong','',p.name);card.type='button';
    picture.src=safeImage(p.image,500);picture.alt=p.name;picture.width=300;picture.height=300;picture.loading='lazy';
    card.append(picture,name,make('span','',p.price),make('small','', 'Tap for details · Demo only'));
    card.addEventListener('click',function(){openProductDetails(p);});
    grid.appendChild(card);
  });

  temporary.forEach(function(p){
    var card=make('button','b4-shop-item b4-shop-card'),pic=make('img');card.type='button';
    pic.src=p.frontShot||safeImage(p.front,500);pic.alt=p.name;pic.width=300;pic.height=300;pic.loading='lazy';
    var wrap=make('div','b4-created-stack');wrap.appendChild(pic);
    if(!p.frontShot&&p.frontSpec&&p.frontSpec.content==='logo'&&p.frontSpec.logo){
      var l=make('img','b4-created-logo');l.src=p.frontSpec.logo;l.alt='';
      var pos=p.frontSpec.position,box=p.frontSpec.box;
      l.style.left=(box[0]+box[2]*pos.x)+'%';l.style.top=(box[1]+box[3]*pos.y)+'%';
      l.style.width=(box[2]*pos.size/100)+'%';wrap.appendChild(l);
    }
    card.append(wrap,make('strong','',p.name),make('span','','DEMO PRODUCT'),make('small','','View product details · Checkout disabled'));
    card.addEventListener('click',function(){openDemoProductPage(p.id);});
    grid.insertBefore(card,grid.firstChild);
  });
  if(!grid.children.length)grid.appendChild(make('p','b4-empty','No example items match this category.'));
}
function openProductDetails(p){
  var dialog=$('[data-product-dialog]'),body=$('[data-product-dialog-body]');body.replaceChildren();
  var img=make('img','b4-dialog-image');img.src=safeImage(p.image);img.alt=p.name;
  var copy=make('div','b4-dialog-copy');
  copy.append(make('span','b4-dialog-label','REAL PRODUCT · SAMPLE'),make('h2','',p.name),
    make('strong','b4-dialog-price',p.price),
    make('p','','In the live private store, each buyer selects their size and garment color, personalizes where available, and checks out independently.'),
    make('p','b4-safe-note','Browse-only preview. No ordering on this shared iPad.'));
  body.append(img,copy);
  if(typeof dialog.showModal==='function')dialog.showModal();else dialog.setAttribute('open','');
}
function renderAdmin(){
  var store=formatStore(),editable=!!store.editable,preview=appearance[storeIndex]||{};
  $('[data-admin-name]').textContent=store.name;
  $('[data-admin-avatar]').textContent=store.name.split(' ').slice(0,2).map(function(x){return x[0];}).join('').toUpperCase();
  $('[data-appearance-name]').textContent=store.name;
  $('[data-appearance-card]').style.background=preview.color||colorsByStore[storeIndex];
  $('[data-appearance-welcome]').textContent=preview.message||'Team gear. Made just for us.';
  $('[data-appearance-controls]').hidden=!editable;
  if(editable){
    $('[data-appearance-color]').value=preview.color||colorsByStore[storeIndex];
    $('[data-appearance-message]').value=preview.message||'Welcome to the VFW Christmas Vendor Market!';
  }
  $$('[data-admin-view]').forEach(function(b){b.setAttribute('aria-pressed',String(b.dataset.adminView===currentAdmin));});
  $$('[data-admin-panel]').forEach(function(p){p.hidden=p.dataset.adminPanel!==currentAdmin;});
  $('[data-admin-safety-note]').textContent=editable?'Changes to visibility and products affect only this booth demo. The real VFW store is unchanged.':'Read-only example. To design and edit temporary products, choose the VFW event store.';
  var grid=$('[data-admin-products]');grid.replaceChildren();
  var hides=hiddenProducts[store.id]||[];
  store.products.slice(0,editable?12:6).forEach(function(p,index){
    var card=make('div','b4-admin-product'),picture=make('img');
    picture.src=safeImage(p.image,300);picture.alt=p.name;picture.width=240;picture.height=180;picture.loading='lazy';
    var status=make('small','',p.price+(hides.indexOf(index)>=0?' · Hidden in demo':''));
    var action=make('button','',editable?(hides.indexOf(index)>=0?'Show in demo':'Hide in demo'):'Preview only');
    action.type='button';
    action.disabled=!editable;
    if(editable)action.addEventListener('click',function(){
      var slot=hiddenProducts[store.id]||(hiddenProducts[store.id]=[]);
      var position=slot.indexOf(index);
      if(position>=0)slot.splice(position,1);else slot.push(index);
      renderAdmin();announce('Updated product visibility in the demo only.');
    });
    card.append(picture,make('strong','',p.name),status,action);grid.appendChild(card);
  });

  created.filter(function(p){return p.storeIndex===storeIndex;}).forEach(function(p){
    var card=make('div','b4-admin-product'),pic=make('img');
    pic.src=p.frontShot||safeImage(p.front,300);pic.alt=p.name;pic.loading='lazy';
    card.append(pic,make('strong','',p.name),make('small','','Demo only · No checkout'));
    var view=make('button','','View product page');view.type='button';
    view.addEventListener('click',function(){openDemoProductPage(p.id);});
    var remove=make('button','','Remove demo product');remove.type='button';
    remove.addEventListener('click',function(){
      var i=created.indexOf(p);if(i>=0)created.splice(i,1);
      persistDemoProducts();renderAdmin();announce('Removed from booth preview.');
    });
    card.append(view,remove);grid.insertBefore(card,grid.firstChild);
  });
}
function updateColorOptions(){
  var wrap=$('[data-color-options]');wrap.replaceChildren();
  currentModel().colors.forEach(function(c,index){
    var b=make('button');b.type='button';b.setAttribute('aria-pressed',String(index===colorIndex));
    var dot=make('i','b4-color-dot');dot.style.backgroundColor=c.swatch;
    b.append(dot,document.createTextNode(c.name));
    b.addEventListener('click',function(){colorIndex=index;updateColorOptions();renderGarment();});
    wrap.appendChild(b);
  });
}
function applyMode(){
  var content=mode[side];
  $$('[data-content]').forEach(function(b){b.setAttribute('aria-pressed',String(b.dataset.content===content));});
  $('[data-logo-controls]').hidden=content!=='logo';
  $('[data-name-controls]').hidden=content!=='name';
  $('[data-blank-controls]').hidden=content!=='blank';
  $('[data-logo-drag]').hidden=content!=='logo';
  $('[data-letter-canvas]').hidden=content!=='name';
  $('[data-print-zone]').classList.toggle('b4-zone-quiet',content==='blank');
  $('[data-side-title]').textContent=(side==='front'?'Front':'Back')+(content==='name'?' lettering':content==='blank'?' · blank':' artwork');
  $$('[data-side]').forEach(function(b){b.setAttribute('aria-pressed',String(b.dataset.side===side));b.disabled=(b.dataset.side==='back'&&!hasBack());});
  updateSharedPreview();
}
function setSide(next){
  side=next==='back'&&hasBack()?'back':'front';
  renderGarment();
  applyMode();
}
function renderGarment(){
  var p=currentModel(),c=currentColor(),url=safeImage(c[side]);
  $('[data-product-title]').textContent=p.title;
  var img=$('[data-garment-image]');
  if(url){img.src=url;img.alt=p.title+' · '+c.name+' · '+side+' view';}
  var box=p[side],zone=$('[data-print-zone]');
  zone.style.left=box[0]+'%';zone.style.top=box[1]+'%';zone.style.width=box[2]+'%';zone.style.height=box[3]+'%';
  $('[data-color-label]').textContent=c.name;
  var pos=currentPosition();$('[data-art-size]').value=pos.size;$('[data-art-size-label]').textContent=pos.size+'%';
  renderPosition();
  updateColorOptions();
  updateSharedPreview();
}
function renderPosition(){
  var pos=currentPosition(),art=$('[data-logo-drag]');
  var bounds=$('[data-print-zone]').getBoundingClientRect();
  var aspect=(logoImage&&logoImage.width&&logoImage.height)?logoImage.width/logoImage.height:1;
  var ratio=bounds.height>0?(bounds.width/bounds.height):.75;
  var height=Math.min(98,pos.size*ratio/aspect);
  var halfx=pos.size/200,halfy=height/200;
  pos.size=Math.max(14,Math.min(98,pos.size));
  pos.x=Math.max(halfx,Math.min(1-halfx,pos.x));
  pos.y=Math.max(halfy,Math.min(1-halfy,pos.y));
  art.style.left=(pos.x*100)+'%';art.style.top=(pos.y*100)+'%';art.style.width=pos.size+'%';art.style.height=height+'%';
}
function renderBuilder(){
  $$('[data-product]').forEach(function(b){b.setAttribute('aria-pressed',String(b.dataset.product===currentModel().id));});
  renderGarment();applyMode();refreshLogoImage();
}
function chooseModel(id){
  var index=models.findIndex(function(p){return p.id===id;});
  if(index<0)return;
  modelIndex=index;colorIndex=0;
  side='front'; // immediately show the event logo on each new product
  renderBuilder();
}
function readLogo(file){
  if(!file)return;
  if(!/^image\/(png|jpeg|webp|heic|heif)$/.test(file.type)){ $('[data-file-status]').textContent='Select a PNG, JPG, HEIC or WebP image from Photos or Files.'; return;}
  if(file.size>12*1024*1024){$('[data-file-status]').textContent='Choose an image smaller than 12 MB.';return;}
  var reader=new FileReader();
  $('[data-file-status]').textContent='Opening '+file.name+'…';
  reader.onerror=function(){$('[data-file-status]').textContent='Cannot read that image. Try saving it as PNG.';};
  reader.onload=function(){var img=new Image();img.onload=function(){logoImage=img;logoName=file.name;logoFormat=file.type;$('[data-remove-white]').checked=false;processLogo();};
    img.onerror=function(){$('[data-file-status]').textContent='Cannot decode this image. Try sending a PNG instead.';};
    img.src=reader.result;};
  reader.readAsDataURL(file);
}
function processLogo(){
  if(!logoImage){logoData='';refreshLogoImage();return;}
  try{
    var img=logoImage,scale=Math.min(1,1200/Math.max(img.width,img.height)),w=Math.max(1,Math.round(img.width*scale)),h=Math.max(1,Math.round(img.height*scale));
    var canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;
    var ctx=canvas.getContext('2d',{willReadFrequently:true});ctx.drawImage(img,0,0,w,h);
    if($('[data-remove-white]').checked){
      var frame=ctx.getImageData(0,0,w,h),d=frame.data,n=w*h,seen=new Uint8Array(n),queue=new Int32Array(n),head=0,tail=0;
      function candidate(i){var a=i*4;return d[a+3]<5||(d[a]>241&&d[a+1]>241&&d[a+2]>241);}
      function add(i){if(i<0||i>=n||seen[i])return;seen[i]=1;if(candidate(i))queue[tail++]=i;}
      for(var x=0;x<w;x++){add(x);add((h-1)*w+x);}
      for(var y=0;y<h;y++){add(y*w);add(y*w+w-1);}
      while(head<tail){var k=queue[head++],offset=k*4;d[offset+3]=0;var col=k%w;
        if(col>0)add(k-1);if(col<w-1)add(k+1);if(k>=w)add(k-w);if(k<n-w)add(k+w);}
      ctx.putImageData(frame,0,0);
    }
    var out=ctx.getImageData(0,0,w,h).data,minX=w,maxX=-1,minY=h,maxY=-1;
    for(var yy=0;yy<h;yy++)for(var xx=0;xx<w;xx++){var a=out[(yy*w+xx)*4+3];if(a>7){if(xx<minX)minX=xx;if(xx>maxX)maxX=xx;if(yy<minY)minY=yy;if(yy>maxY)maxY=yy;}}
    if(maxX<minX||maxY<minY){$('[data-file-status]').textContent='Nothing left after removing white. Turn off the white-background option.';logoData='';refreshLogoImage();return;}
    var crop=document.createElement('canvas');crop.width=maxX-minX+1;crop.height=maxY-minY+1;crop.getContext('2d').drawImage(canvas,minX,minY,crop.width,crop.height,0,0,crop.width,crop.height);
    logoData=crop.toDataURL('image/png');refreshLogoImage();
    $('[data-file-status]').textContent=logoName+' · local preview ready. Drag it inside the dashed border.';
  }catch(e){$('[data-file-status]').textContent='Image processing failed. Try a smaller PNG or JPG.';}
}
function refreshLogoImage(){
  var image=$('[data-logo-image]'),fallback=$('[data-logo-fallback]');
  image.hidden=!logoData;fallback.hidden=!!logoData;
  if(logoData)image.src=logoData;else image.removeAttribute('src');
}
/* The same client-side personalization renderer used on the live Shopify
   product pages. Create a fresh isolated widget when product/ink/font changes.
   This never calls the server or publishes a product. */
function updateSharedPreview(){
  var preview=$('[data-name-preview]');if(!preview)return;
  var active=screen==='builder'&&side==='back'&&mode.back==='name';
  preview.hidden=!active;
  $('[data-garment-image]').hidden=active;
  if(!active)return;
  var model=currentModel(),c=currentColor(),bbox=model.back,preset=fontObject();
  var signature=[model.id,colorIndex,fontKey,fill,outline,c.back].join('~');
  var widget=preview.querySelector('[data-ss-pers]');
  if(widget&&widget.dataset.signature===signature){
    [['[data-ss-pers-name]','[data-name-input]'],['[data-ss-pers-number]','[data-number-input]']].forEach(function(pair){
      var proxy=widget.querySelector(pair[0]),actual=$(pair[1]);
      if(proxy&&actual&&proxy.value!==actual.value){proxy.value=actual.value;proxy.dispatchEvent(new Event('input',{bubbles:true}));}
    });
    return;
  }
  var rootWidget=make('div');rootWidget.setAttribute('data-ss-pers','');
  rootWidget.setAttribute('data-ss-pers-demo','true');
  rootWidget.dataset.signature=signature;
  var attribs={
    'data-font-family':preset.family,'data-font-weight':String(preset.weight),
    'data-font-style':preset.style,'data-ink-fit':'true',
    'data-ink-stroke-ratio':String(preset.stroke),
    'data-name-stroke-min':preset.min===undefined?'0.06':String(preset.min),
    'data-name-stroke-cap':preset.cap===undefined?'0.12':String(preset.cap),
    'data-color-hex':fill,'data-outline-color-hex':outline,
    'data-outline-ratio':outline?'0.035':'0',
    'data-max-name':'14','data-max-number':'3',
    'data-bbox-left':String(bbox[0]),'data-bbox-top':String(bbox[1]),
    'data-bbox-width':String(bbox[2]),'data-bbox-height':String(bbox[3]),
    'data-top-offset-pct':'0.10',
    'data-lift-pct':model.id==='hoodie'?String(1.4/16):'0',
    'data-center-alone':model.id==='tote'?'1':'0',
    'data-name-zone-pct':'0.28','data-name2-zone-pct':'0.21',
    'data-line-gap-pct':'0.02','data-gap-pct':'0.04',
    'data-number-min-share':'0.20','data-mockup-image-url':safeImage(c.back)
  };
  Object.keys(attribs).forEach(function(k){rootWidget.setAttribute(k,attribs[k]);});
  var canvas=make('canvas');canvas.width=1000;canvas.height=1000;canvas.setAttribute('data-ss-pers-canvas','');
  rootWidget.appendChild(canvas);
  [['data-ss-pers-name','data-name-input'],['data-ss-pers-number','data-number-input']].forEach(function(pair){
    var input=make('input');input.type='text';input.setAttribute(pair[0],'');input.value=$('['+pair[1]+']').value;rootWidget.appendChild(input);
  });
  preview.replaceChildren(rootWidget);
}
function fontObject(){return fontRegistry[fontKey]||fontRegistry.varsity_prime;}
var fontRevision=0;
function selectFont(name){
  if(!fontRegistry[name])return;
  fontKey=name;
  $$('[data-font]').forEach(function(b){b.setAttribute('aria-pressed',String(b.dataset.font===name));});
  drawLettering();
  var f=fontObject(),rev=++fontRevision;
  if(document.fonts&&document.fonts.load){
    var declaration=f.style+' '+f.weight+' 40px "'+f.family+'"';
    document.fonts.load(declaration).then(function(){if(rev===fontRevision)drawLettering();},function(){});
  }
}
function drawLettering(){
  updateSharedPreview();
  return;
  if(screen!=='builder'||mode[side]!=='name')return;
  var canvas=$('[data-letter-canvas]'),container=$('[data-print-zone]');
  var bounds=container.getBoundingClientRect();if(bounds.width<1||bounds.height<1)return;
  var ratio=Math.min(2,window.devicePixelRatio||1),w=Math.max(20,Math.round(bounds.width*ratio)),h=Math.max(20,Math.round(bounds.height*ratio));
  canvas.width=w;canvas.height=h;
  var ctx=canvas.getContext('2d');ctx.clearRect(0,0,w,h);
  var name=$('[data-name-input]').value.trim().replace(/[^A-Za-z '.-]/g,'').slice(0,14).toUpperCase();
  var number=$('[data-number-input]').value.trim().replace(/[^0-9\/-]/g,'').slice(0,3);
  if(!name&&!number)return;
  var f=fontObject();var stylePrefix=f.style+' '+f.weight+' ';
  function setFont(size){ctx.font=stylePrefix+size+'px "'+f.family+'",sans-serif';}
  function drawFitted(str,top,bandH,maxWidth){
    if(!str||bandH<=0)return;
    var size=bandH*1.65,margin=Math.max(2,w*.03),chosen=4;
    for(var j=0;j<40;j++){setFont(size);var m=ctx.measureText(str),inkH=(m.actualBoundingBoxAscent||size*.72)+(m.actualBoundingBoxDescent||0),inkW=m.width;
      if(inkW<=maxWidth-margin*2&&inkH<=bandH*.86){chosen=size;break;}size*=.88;chosen=size;}
    setFont(chosen);ctx.lineJoin='round';ctx.textAlign='center';ctx.textBaseline='middle';
    if(outline){ctx.strokeStyle=outline;ctx.lineWidth=Math.max(.6,Math.min(chosen*f.stroke*2,bandH*.14));ctx.strokeText(str,w/2,top+bandH*.5);}
    ctx.fillStyle=fill;ctx.fillText(str,w/2,top+bandH*.5);
  }
  var smallPad=h*.06;
  if(name&&number){drawFitted(name,smallPad,h*.23,w*.94);drawFitted(number,h*.32,h*.58,w*.92);}
  else if(name){drawFitted(name,smallPad,h*.30,w*.96);}
  else drawFitted(number,smallPad,h*.78,w*.95);
}
function renderInks(){
  ['fill','outline'].forEach(function(kind){
    var node=$('[data-ink="'+kind+'"]');node.replaceChildren();
    var opts=kind==='outline'?[{name:'None',hex:''}].concat(letterPalette):letterPalette;
    opts.forEach(function(c){
      var b=make('button');b.type='button';b.title=c.name;b.setAttribute('aria-label',c.name+' '+kind);b.setAttribute('aria-pressed',String((kind==='fill'?fill:outline)===c.hex));
      if(c.hex)b.style.setProperty('--ink-color',c.hex);else {b.style.setProperty('--ink-color','#ffffff');b.textContent='×';}
      b.addEventListener('click',function(){if(kind==='fill')fill=c.hex;else outline=c.hex;renderInks();drawLettering();});
      node.appendChild(b);
    });
  });
}

var demoProductId='',demoProductSide='front',editingDemoId='',demoStoreKey='ss_booth_demo_products_v5';
function persistDemoProducts(){try{sessionStorage.setItem(demoStoreKey,JSON.stringify(created.slice(-8)));}catch(_){}}
function restoreDemoProducts(){try{var a=JSON.parse(sessionStorage.getItem(demoStoreKey)||'[]');if(Array.isArray(a))created=a.filter(function(p){return p&&p.id&&p.storeIndex===0;}).slice(0,8);}catch(_){}}
function snapSpec(which){
  var model=currentModel(),pos=positions[model.id+'-'+which]||{x:.5,y:.42,size:65};
  return {content:mode[which],logo:logoData,box:model[which].slice(),
    position:{x:pos.x,y:pos.y,size:pos.size},fontKey:fontKey,name:$('[data-name-input]').value.trim(),
    number:$('[data-number-input]').value.trim(),font:fontObject().family,fill:fill,outline:outline};
}

function loadPhoto(url){
  return new Promise(function(resolve){
    if(!url)return resolve(null);
    var image=new Image(),finished=false;image.crossOrigin='anonymous';
    function done(ok){if(!finished){finished=true;resolve(ok?image:null);}}
    image.onload=function(){done(!!image.naturalWidth);};
    image.onerror=function(){done(false);};
    image.src=url;setTimeout(function(){done(false);},4000);
  });
}
function waitForSharedName(){
  return new Promise(function(resolve){
    var attempts=0;
    function check(){
      var c=$('[data-name-preview] [data-ss-pers-canvas]');
      if(c&&c.width){
        try{
          var x=c.getContext('2d').getImageData(Math.floor(c.width*.5),Math.floor(c.height*.45),1,1).data;
          if(x[3]&&!(x[0]===245&&x[1]===241&&x[2]===232))return resolve(c);
        }catch(_){}
      }
      if(attempts++>=12)return resolve(c||null);
      setTimeout(check,120);
    }
    check();
  });
}
async function makeSnapshot(which,spec,shared){
  var blank=await loadPhoto(safeImage(currentColor()[which])),w=900;
  if(!blank)return '';
  var canvas=document.createElement('canvas');canvas.width=w;canvas.height=w;
  var ctx=canvas.getContext('2d');
  try{ctx.drawImage(blank,0,0,w,w);}catch(_){return '';}
  var box=spec.box||currentModel()[which],bx=box[0]*9,by=box[1]*9,bw=box[2]*9,bh=box[3]*9;
  if(spec.content==='name'&&shared){
    try{ctx.clearRect(0,0,w,w);ctx.drawImage(shared,0,0,w,w);return canvas.toDataURL('image/jpeg',.86);}catch(_){
      ctx.clearRect(0,0,w,w);ctx.drawImage(blank,0,0,w,w);
    }
  }
  if(spec.content==='logo'&&spec.logo){
    var logo=await loadPhoto(spec.logo);
    if(logo){var p=spec.position||{x:.5,y:.5,size:65},width=bw*p.size/100,
      height=width*logo.naturalHeight/logo.naturalWidth;
      try{ctx.save();ctx.beginPath();ctx.rect(bx,by,bw,bh);ctx.clip();
        ctx.drawImage(logo,bx+bw*p.x-width/2,by+bh*p.y-height/2,width,height);ctx.restore();
      }catch(_){}}
  }else if(spec.content==='name'){
    var text=String(spec.name||'').toUpperCase(),num=String(spec.number||'');
    ctx.fillStyle=spec.fill||'#ffffff';ctx.strokeStyle=spec.outline||'transparent';
    ctx.textAlign='center';ctx.textBaseline='middle';ctx.lineJoin='round';ctx.lineWidth=3;
    function line(value,y,height){
      if(!value)return;var fontSize=height;
      for(var k=0;k<24;k++){ctx.font='900 '+fontSize+'px "'+(spec.font||'Graduate')+'",sans-serif';
        if(ctx.measureText(value).width<bw*.9)break;fontSize*=.87;}
      if(spec.outline)ctx.strokeText(value,bx+bw/2,y);
      ctx.fillText(value,bx+bw/2,y);
    }
    line(text,by+bh*.21,bh*.17);
    line(num,by+bh*.62,bh*.53);
  }
  try{return canvas.toDataURL('image/jpeg',.86);}catch(_){return '';}
}
async function addDemoProduct(){
  if(storeIndex!==0){storeIndex=0;setScreen('builder');return;}
  if(created.length>=8){announce('The demo has eight products. Reset for a fresh start.');return;}
  var button=$('[data-add-product]');if(button.disabled)return;
  button.disabled=true;var initialText=button.textContent;
  button.textContent='Rendering preview…';
  var initialSide=side,model=currentModel(),color=currentColor(),
    front=snapSpec('front'),back=hasBack()?snapSpec('back'):{content:'blank',box:model.back||model.front};
  try{
    var shared=null;
    if(back.content==='name'&&hasBack()){
      setSide('back');
      shared=await waitForSharedName();
    }
    var frontShot=await makeSnapshot('front',front,null);
    var backShot=hasBack()?await makeSnapshot('back',back,shared):'';
    var item={id:editingDemoId||('demo-'+Date.now().toString(36)+'-'+Math.floor(Math.random()*10000)),
      storeIndex:0,modelId:model.id,name:model.title+' · VFW Demo Product',color:color.name,
      front:safeImage(color.front),back:hasBack()?safeImage(color.back):'',
      frontSpec:front,backSpec:back,frontShot:frontShot,backShot:backShot,
      sizes:model.id==='tote'?['One size']:['S','M','L','XL'],
      details:color.name+' · Front '+front.content+' · Back '+back.content};
    if(editingDemoId){
      var index=created.findIndex(function(x){return x.id===editingDemoId;});
      if(index>=0)created[index]=item;else created.push(item);
    }else created.push(item);
    editingDemoId='';persistDemoProducts();shopFilter='all';
    openDemoProductPage(item.id);announce('Demo product built. No checkout is available.');
  }catch(_){announce('The preview could not be rendered. Your editor remains available.');}
  finally{button.disabled=false;button.textContent=initialText;if(screen==='builder')setSide(initialSide);}
}
function openDemoProductPage(id){
  if(!created.some(function(p){return p.id===id;}))return;
  demoProductId=id;demoProductSide='front';
  try{var u=new URL(location.href);u.searchParams.set('demo_product',id);history.pushState({},'',u.pathname+u.search);}catch(_){}
  setScreen('product');
}

function editDemoProduct(){
  var item=created.find(function(p){return p.id===demoProductId;});if(!item)return;
  editingDemoId=item.id;storeIndex=0;
  var i=models.findIndex(function(p){return p.id===item.modelId;});
  if(i<0)return;modelIndex=i;
  var col=models[i].colors.findIndex(function(c){return c.name===item.color;});colorIndex=Math.max(0,col);
  mode.front=item.frontSpec?item.frontSpec.content:'logo';
  mode.back=item.backSpec?item.backSpec.content:'blank';
  positions={};
  if(item.frontSpec&&item.frontSpec.position)positions[models[i].id+'-front']=Object.assign({},item.frontSpec.position);
  if(item.backSpec&&item.backSpec.position)positions[models[i].id+'-back']=Object.assign({},item.backSpec.position);
  logoData=(item.frontSpec&&item.frontSpec.logo)||(item.backSpec&&item.backSpec.logo)||'';
  logoImage=null;refreshLogoImage();
  var info=item.backSpec&&item.backSpec.content==='name'?item.backSpec:item.frontSpec;
  $('[data-name-input]').value=info&&info.name||'YOUR NAME';
  $('[data-number-input]').value=info&&info.number||'7';
  fill=info&&info.fill||'#ffffff';outline=info&&info.outline||'#0d9488';
  fontKey=info&&info.fontKey||'varsity_prime';
  renderInks();selectFont(fontKey);
  side='front';setScreen('builder');
  $('[data-add-product]').textContent='Update demo product →';
  if(logoData){
    var img=new Image();img.onload=function(){logoImage=img;renderPosition();};img.src=logoData;
  }
}
function renderDemoProductPage(){
  var item=created.find(function(p){return p.id===demoProductId;});
  if(!item){setScreen('store');return;}
  $('[data-created-title]').textContent=item.name;
  $('[data-created-description]').textContent=item.details;
  $('[data-created-color]').textContent=item.color;
  var sizes=$('[data-created-sizes]');sizes.replaceChildren();
  (item.sizes||[]).forEach(function(s){sizes.appendChild(make('span','',s));});
  showDemoSide(demoProductSide);
}
function showDemoSide(which){
  var item=created.find(function(p){return p.id===demoProductId;});if(!item)return;
  demoProductSide=which==='back'&&item.back?'back':'front';
  $$('[data-product-image-side]').forEach(function(button){
    button.setAttribute('aria-pressed',String(button.dataset.productImageSide===demoProductSide));
    button.disabled=button.dataset.productImageSide==='back'&&!item.back;
  });
  var data=item[demoProductSide+'Spec']||{content:'blank'},shot=item[demoProductSide+'Shot'];
  $('[data-created-image]').src=shot||item[demoProductSide]||'';
  $('[data-created-image]').alt=item.name+' '+demoProductSide+' demo product';
  var overlay=$('[data-created-overlay]'),logo=$('[data-created-overlay-logo]'),name=$('[data-created-overlay-name]');
  overlay.hidden=!!shot||data.content==='blank';logo.hidden=true;name.hidden=true;
  if(overlay.hidden)return;
  if(data.content==='logo'&&data.logo){
    var p=data.position||{x:.5,y:.5,size:65},b=data.box||[30,20,40,50];
    logo.hidden=false;logo.src=data.logo;
    logo.style.left=(b[0]+b[2]*p.x)+'%';
    logo.style.top=(b[1]+b[3]*p.y)+'%';
    logo.style.width=(b[2]*p.size/100)+'%';
  }else if(data.content==='name'){
    name.hidden=false;name.textContent=(data.name||'')+' '+(data.number||'');
    name.style.fontFamily='"'+data.font+'",sans-serif';
    name.style.color=data.fill||'#fff';
  }
}
var drag=null;
var artwork=$('[data-logo-drag]'),zone=$('[data-print-zone]');
function artRatio(){var img=logoImage;return img&&img.width&&img.height?img.width/img.height:1;}
function heightShare(widthShare,rect){return widthShare*(rect.width/Math.max(1,rect.height))/artRatio();}
function updateGuides(p){
  $('[data-guide-x]').hidden=Math.abs(p.x-.5)>.018;
  $('[data-guide-y]').hidden=Math.abs(p.y-.5)>.018;
}
artwork.addEventListener('pointerdown',function(e){
  if(mode[side]!=='logo'||(e.button!==undefined&&e.button!==0))return;
  e.preventDefault();
  var rect=zone.getBoundingClientRect(),p=currentPosition(),handle=e.target.closest('[data-handle]');
  drag={id:e.pointerId,x:e.clientX,y:e.clientY,px:p.x,py:p.y,size:p.size,
    handle:handle?handle.dataset.handle:'',rect:rect};
  try{artwork.setPointerCapture(e.pointerId);}catch(_){}
});
artwork.addEventListener('pointermove',function(e){
  if(!drag||drag.id!==e.pointerId)return;
  e.preventDefault();
  var p=currentPosition(),dx=(e.clientX-drag.x)/Math.max(1,drag.rect.width),
      dy=(e.clientY-drag.y)/Math.max(1,drag.rect.height);
  if(!drag.handle){
    p.x=drag.px+dx;p.y=drag.py+dy;
    if(Math.abs(p.x-.5)<.025)p.x=.5;
    if(Math.abs(p.y-.5)<.025)p.y=.5;
  }else{
    var h=drag.handle,sx=h.includes('r')?1:h.includes('l')?-1:0,
      sy=h.includes('b')?1:h.includes('t')?-1:0,
      dySize=dy*artRatio()/(drag.rect.width/Math.max(1,drag.rect.height))*100;
    var delta=sx&&sy?(sx*dx*100+sy*dySize)*.5:(sx? sx*dx*100:sy*dySize);
    var next=Math.max(14,Math.min(98,drag.size+delta));
    var w0=drag.size/100,w1=next/100;
    var h0=heightShare(drag.size,drag.rect)/100,h1=heightShare(next,drag.rect)/100;
    p.size=next;
    if(sx)p.x=drag.px+sx*(w1-w0)/2;
    if(sy)p.y=drag.py+sy*(h1-h0)/2;
  }
  renderPosition();updateGuides(p);
  $('[data-art-size]').value=Math.round(p.size);
  $('[data-art-size-label]').textContent=Math.round(p.size)+'%';
});
function stopDrag(){drag=null;$('[data-guide-x]').hidden=true;$('[data-guide-y]').hidden=true;}
artwork.addEventListener('pointerup',stopDrag);artwork.addEventListener('pointercancel',stopDrag);
$('[data-zoom]').addEventListener('click',function(e){
  var on=e.currentTarget.getAttribute('aria-pressed')!=='true';
  e.currentTarget.setAttribute('aria-pressed',String(on));
  e.currentTarget.textContent=on?'Exit zoom':'Zoom preview';
  $('[data-camera]').style.transform=on?'scale(1.55)':'';
});
/* Drag a photo from iPad Files or Photos in Split View straight onto the shirt. */
var stage=$('[data-garment-stage]');
stage.addEventListener('dragover',function(event){if(event.dataTransfer){event.preventDefault();}});
stage.addEventListener('drop',function(event){
  if(event.dataTransfer&&event.dataTransfer.files&&event.dataTransfer.files.length){
    event.preventDefault();mode[side]='logo';applyMode();readLogo(event.dataTransfer.files[0]);
  }
});
$('[data-dashboard-search]').addEventListener('input',function(){
  if(screen==='dashboard')renderDashboard();
});
root.addEventListener('click',function(event){
  var b=event.target.closest('button');if(!b||!root.contains(b))return;
  if(b.hasAttribute('data-go'))setScreen(b.dataset.go);
  else if(b.hasAttribute('data-scroll-to-qr'))$('[data-qr]').scrollIntoView({behavior:'smooth',block:'center'});
  else if(b.hasAttribute('data-reset'))resetAll();
  else if(b.hasAttribute('data-shop-filter')){shopFilter=b.dataset.shopFilter;renderStore();}
  else if(b.hasAttribute('data-admin-view')){currentAdmin=b.dataset.adminView;renderAdmin();}
  else if(b.hasAttribute('data-product'))chooseModel(b.dataset.product);
  else if(b.hasAttribute('data-side'))setSide(b.dataset.side);
  else if(b.hasAttribute('data-content')){
    if(b.dataset.content==='name'&&side==='front'&&hasBack()){mode.back='name';setSide('back');}
    else {mode[side]=b.dataset.content;applyMode();}
  }
  else if(b.hasAttribute('data-quick-name')){mode.back='name';setSide('back');}
  else if(b.hasAttribute('data-quick-logo')){mode[side]='logo';applyMode();}
  else if(b.hasAttribute('data-add-product'))addDemoProduct();
  else if(b.hasAttribute('data-vfw-logo'))applyVfwLogo();
  else if(b.hasAttribute('data-product-image-side'))showDemoSide(b.dataset.productImageSide);
  else if(b.hasAttribute('data-edit-created'))editDemoProduct();
});
$('[data-logo-upload]').addEventListener('change',function(e){readLogo(e.target.files&&e.target.files[0]);});
$('[data-remove-white]').addEventListener('change',function(){
  if(logoImage)processLogo();
  else if(logoData)$('[data-file-status]').textContent='Background removal is available for uploaded photos. The VFW event logo is already prepared.';
});
$('[data-appearance-save]').addEventListener('click',function(){
  if(!formatStore().editable)return;
  var color=$('[data-appearance-color]').value;
  if(!/^#[0-9a-f]{6}$/i.test(color))color='#112f4c';
  var message=$('[data-appearance-message]').value.trim().slice(0,90);
  appearance[storeIndex]={color:color,message:message||'Welcome to the VFW Christmas Vendor Market!'};
  renderAdmin();announce('VFW demo appearance updated. No live store was changed.');
});
$('[data-clear-logo]').addEventListener('click',function(){logoData='';logoImage=null;logoName='';$('[data-logo-upload]').value='';$('[data-file-status]').textContent='Logo cleared; ready for another visitor.';refreshLogoImage();});
$('[data-art-size]').addEventListener('input',function(e){currentPosition().size=safeNum(e.target.value);$('[data-art-size-label]').textContent=currentPosition().size+'%';renderPosition();});
$('[data-name-input]').addEventListener('input',drawLettering);
$('[data-number-input]').addEventListener('input',drawLettering);
$$('[data-font]').forEach(function(b){b.addEventListener('click',function(){selectFont(b.dataset.font);});});
$('[data-product-dialog-close]').addEventListener('click',function(){
  var d=$('[data-product-dialog]');if(typeof d.close==='function')d.close();else d.removeAttribute('open');
});
$('[data-product-dialog]').addEventListener('click',function(e){
  if(e.target===this){if(typeof this.close==='function')this.close();else this.removeAttribute('open');}
});
function applyVfwLogo(){
  var store=stores[0];
  if(!store||!store.logo)return;
  logoImage=null;logoData=safeImage(store.logo);logoName='VFW Christmas Vendor Market';
  $('[data-remove-white]').checked=false;
  $('[data-file-status]').textContent='VFW event logo loaded. AirDrop another image to replace it in this demo.';
  refreshLogoImage();
}
function resetAll(){
  var d=$('[data-product-dialog]');if(d.open){if(typeof d.close==='function')d.close();else d.removeAttribute('open');}
  try{sessionStorage.removeItem(demoStoreKey);}catch(_){}
  editingDemoId='';
  storeIndex=0;modelIndex=0;colorIndex=0;side='front';mode={front:'logo',back:'name'};positions={};created=[];demoProductId='';appearance={};hiddenProducts={};currentAdmin='products';shopFilter='all';
  logoData='';logoImage=null;logoName='';$('[data-remove-white]').checked=false;$('[data-logo-upload]').value='';
  applyVfwLogo();
  $('[data-name-input]').value='YOUR NAME';$('[data-number-input]').value='7';
  fill='#ffffff';outline='#0d9488';selectFont('varsity_prime');renderInks();setScreen('dashboard');
  announce('The demo has been reset and the uploaded logo cleared.');
}
var idleTimer,hiddenAt=0;
function idle(){clearTimeout(idleTimer);idleTimer=setTimeout(resetAll,180000);}
['pointerdown','keydown','input'].forEach(function(type){document.addEventListener(type,idle,{passive:true});});
document.addEventListener('visibilitychange',function(){if(document.hidden){hiddenAt=Date.now();clearTimeout(idleTimer);}else if(hiddenAt&&Date.now()-hiddenAt>180000)resetAll();else idle();});
window.addEventListener('resize',function(){requestAnimationFrame(drawLettering);});
var qr=$('[data-qr]');
try {
  var target=new URL(root.dataset.startUrl,location.origin);
  if(target.origin===location.origin&&typeof window.SSBoothQRCode==='function'){
    new window.SSBoothQRCode(qr,{text:target.href,width:100,height:100,useSVG:true,colorDark:'#142238',colorLight:'#ffffff'});
  } else qr.textContent='stellasageco.com';
} catch (_) { qr.textContent='stellasageco.com'; }
restoreDemoProducts();
applyVfwLogo();renderInks();selectFont('varsity_prime');
var queryId=new URL(location.href).searchParams.get('demo_product');
if(queryId&&created.some(function(p){return p.id===queryId;})){demoProductId=queryId;setScreen('product');}
else setScreen('dashboard');
window.addEventListener('popstate',function(){
  var key=new URL(location.href).searchParams.get('demo_product');
  if(key&&created.some(function(p){return p.id===key;})){demoProductId=key;setScreen('product');}
  else setScreen('store');
});
idle();
})();














