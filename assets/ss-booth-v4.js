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
  if(!Array.isArray(stores)||stores.length!==4||!Array.isArray(models)||models.length!==5)throw Error('invalid demo content');
}catch(e){var fallback=$('[data-view="dashboard"]');fallback.innerHTML='<h1>Demo unavailable</h1><p>Refresh the page to load the sample stores.</p>';return;}
var screen='dashboard',storeIndex=0,modelIndex=0,colorIndex=0,side='back';
var mode={front:'logo',back:'name'},sizePct=65,positions={},fontKey='varsity_prime',fill='#ffffff',outline='#0d9488';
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
var colorsByStore=['#102f4a','#203e6c','#254a39','#343434'];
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
  screen=['dashboard','store','admin','builder'].indexOf(name)>=0?name:'dashboard';
  $$('[data-view]').forEach(function(v){v.hidden=v.dataset.view!==screen;});
  $$('[data-go]').forEach(function(b){if(b.closest('.b4-navigation')){if(b.dataset.go===screen)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current');}});
  if(screen==='dashboard')renderDashboard();
  if(screen==='store')renderStore();
  if(screen==='admin')renderAdmin();
  if(screen==='builder')renderBuilder();
  if(screen==='builder')requestAnimationFrame(drawLettering);
  window.scrollTo(0,0);
  announce(screen==='builder'?'Product designer':screen==='admin'?'Admin Powers demo':screen==='store'?'Example store':'Demo dashboard');
}
function selectStore(idx){storeIndex=Math.max(0,Math.min(stores.length-1,Number(idx)||0));if(screen==='store')renderStore();if(screen==='admin')renderAdmin();}
function renderDashboard(){
  var wrap=$('[data-store-tiles]');wrap.replaceChildren();
  stores.forEach(function(store,index){
    var card=make('button','b4-store-tile');card.type='button';card.setAttribute('aria-label','View '+store.name+' sample storefront');
    var pic=make('img');pic.src=safeImage(store.products[0]&&store.products[0].image,500);pic.alt=store.name+' apparel example';pic.width=460;pic.height=360;pic.loading='lazy';
    var content=make('span','b4-tile-content');
    content.append(make('strong','b4-tile-title',store.name),make('span','b4-tile-sub',store.category),
      make('span','b4-tile-open',store.products.length+' sample items · Explore →'));
    card.append(pic,content);
    card.addEventListener('click',function(){selectStore(index);setScreen('store');});
    wrap.appendChild(card);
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
  banner.style.setProperty('--store-color',colorsByStore[storeIndex]);
  $('[data-shop-name]').textContent=s.name;
  var picker=$('[data-store-picker]');picker.replaceChildren();
  stores.forEach(function(store,index){var b=make('button','',store.name);b.type='button';b.setAttribute('aria-pressed',String(index===storeIndex));
    b.addEventListener('click',function(){storeIndex=index;shopFilter='all';renderStore();});picker.appendChild(b);});
  $$('[data-shop-filter]').forEach(function(b){b.setAttribute('aria-pressed',String(b.dataset.shopFilter===shopFilter));});
  var data=s.products.filter(function(p){return shopFilter==='all'||classifyProduct(p.name)===shopFilter;});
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
    var card=make('div','b4-shop-item'),picture=make('img'),name=make('strong','',p.name);
    picture.src=safeImage(p.image,500);picture.alt=p.name;picture.width=300;picture.height=300;picture.loading='lazy';
    var stack=make('div','b4-created-stack');stack.appendChild(picture);
    if(p.logo&&/^data:image\/png;base64,/.test(p.logo)){
      var logoOverlay=make('img','b4-created-logo');logoOverlay.src=p.logo;logoOverlay.alt='';
      logoOverlay.style.left=(p.box[0]+p.box[2]*p.position.x)+'%';
      logoOverlay.style.top=(p.box[1]+p.box[3]*p.position.y)+'%';
      logoOverlay.style.width=(p.box[2]*p.position.size/100)+'%';stack.appendChild(logoOverlay);
    } else if(p.nameText||p.numberText) {
      var nameOverlay=make('span','b4-created-name',(p.nameText||'')+' '+(p.numberText||''));
      nameOverlay.style.left=(p.box[0]+p.box[2]*.5)+'%';
      nameOverlay.style.top=(p.box[1]+p.box[3]*.40)+'%';
      nameOverlay.style.maxWidth=(p.box[2]*.95)+'%';
      nameOverlay.style.fontFamily='"'+p.fontFamily+'",sans-serif';stack.appendChild(nameOverlay);
    }
    card.append(stack,name,make('span','','NEW · DEMO ONLY'),make('small','',p.details));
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
  var s=formatStore();
  $('[data-admin-name]').textContent=s.name;
  $('[data-admin-avatar]').textContent=s.name.split(' ').slice(0,2).map(function(x){return x[0];}).join('').toUpperCase();
  $('[data-appearance-name]').textContent=s.name;
  $('[data-appearance-card]').style.background=colorsByStore[storeIndex];
  $$('[data-admin-view]').forEach(function(b){b.setAttribute('aria-pressed',String(b.dataset.adminView===currentAdmin));});
  $$('[data-admin-panel]').forEach(function(p){p.hidden=p.dataset.adminPanel!==currentAdmin;});
  var grid=$('[data-admin-products]');grid.replaceChildren();
  s.products.slice(0,6).forEach(function(p){
    var card=make('div','b4-admin-product'),picture=make('img');
    picture.src=safeImage(p.image);picture.alt=p.name;picture.width=240;picture.height=180;
    var disabled=make('button','','Edit design · Demo only');disabled.disabled=true;disabled.title='Existing product editing is disabled on the shared iPad';
    card.append(picture,make('strong','',p.name),make('small','',p.price),disabled);grid.appendChild(card);
  });
  created.filter(function(p){return p.storeIndex===storeIndex;}).forEach(function(p){
    var card=make('div','b4-admin-product'),pic=make('img');pic.src=safeImage(p.image);pic.alt=p.name;
    card.append(pic,make('strong','',p.name),make('small','','Just created · demo only'));
    var edit=make('button','','Try another design');edit.type='button';edit.addEventListener('click',function(){setScreen('builder');});card.appendChild(edit);grid.insertBefore(card,grid.firstChild);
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
  if(content==='name')requestAnimationFrame(drawLettering);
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
  requestAnimationFrame(drawLettering);
}
function renderPosition(){
  var pos=currentPosition(),art=$('[data-logo-drag]');
  var height=Math.min(90,pos.size*.8),halfx=pos.size/200,halfy=height/200;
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
  side=hasBack()?'back':'front';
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
function addDemoProduct(){
  if(created.length>=2){announce('Two demo products is the maximum. Reset for a fresh start.');alert('This shared iPad allows two demo products. Tap Reset demo to start again.');return;}
  var content=mode[side];
  var s=formatStore(),p=currentModel(),c=currentColor();
  var details=side+' · '+c.name+' · '+(content==='name'?'Name & number':content==='logo'?'Logo preview':'Blank');
  var pos=currentPosition();
  created.push({storeIndex:storeIndex,name:p.short+' · Demo design',image:safeImage(c[side]),details:details,
    logo:content==='logo'?logoData:'',nameText:content==='name'?$('[data-name-input]').value.trim():'',
    numberText:content==='name'?$('[data-number-input]').value.trim():'',
    fontFamily:fontObject().family,position:{x:pos.x,y:pos.y,size:pos.size},box:p[side].slice()});
  announce('Demo product added to '+s.name+'. It was not saved to Shopify.');
  shopFilter='all';setScreen('store');
}
var drag=null;
var artwork=$('[data-logo-drag]'),zone=$('[data-print-zone]');
artwork.addEventListener('pointerdown',function(e){
  if(mode[side]!=='logo')return;
  if(e.button!==undefined&&e.button!==0)return;
  e.preventDefault();
  drag={id:e.pointerId};
  try{artwork.setPointerCapture(e.pointerId);}catch(_){}
});
artwork.addEventListener('pointermove',function(e){
  if(!drag||drag.id!==e.pointerId)return;
  e.preventDefault();
  var bounds=zone.getBoundingClientRect(),pos=currentPosition();
  pos.x=(e.clientX-bounds.left)/bounds.width;
  pos.y=(e.clientY-bounds.top)/bounds.height;
  renderPosition();
});
function stopDrag(){drag=null;}
artwork.addEventListener('pointerup',stopDrag);artwork.addEventListener('pointercancel',stopDrag);
/* Drag a photo from iPad Files or Photos in Split View straight onto the shirt. */
var stage=$('[data-garment-stage]');
stage.addEventListener('dragover',function(event){if(event.dataTransfer){event.preventDefault();}});
stage.addEventListener('drop',function(event){
  if(event.dataTransfer&&event.dataTransfer.files&&event.dataTransfer.files.length){
    event.preventDefault();mode[side]='logo';applyMode();readLogo(event.dataTransfer.files[0]);
  }
});
root.addEventListener('click',function(event){
  var b=event.target.closest('button');if(!b||!root.contains(b))return;
  if(b.hasAttribute('data-go'))setScreen(b.dataset.go);
  else if(b.hasAttribute('data-reset'))resetAll();
  else if(b.hasAttribute('data-shop-filter')){shopFilter=b.dataset.shopFilter;renderStore();}
  else if(b.hasAttribute('data-admin-view')){currentAdmin=b.dataset.adminView;renderAdmin();}
  else if(b.hasAttribute('data-product'))chooseModel(b.dataset.product);
  else if(b.hasAttribute('data-side'))setSide(b.dataset.side);
  else if(b.hasAttribute('data-content')){mode[side]=b.dataset.content;applyMode();}
  else if(b.hasAttribute('data-add-product'))addDemoProduct();
});
$('[data-logo-upload]').addEventListener('change',function(e){readLogo(e.target.files&&e.target.files[0]);});
$('[data-remove-white]').addEventListener('change',processLogo);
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
function resetAll(){
  var d=$('[data-product-dialog]');if(d.open){if(typeof d.close==='function')d.close();else d.removeAttribute('open');}
  storeIndex=0;modelIndex=0;colorIndex=0;side='back';mode={front:'logo',back:'name'};positions={};created=[];currentAdmin='products';shopFilter='all';
  logoData='';logoImage=null;logoName='';$('[data-remove-white]').checked=false;$('[data-logo-upload]').value='';
  $('[data-file-status]').textContent='AirDrop a logo, then choose it here. PNG, JPG or WebP.';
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
renderInks();selectFont('varsity_prime');setScreen('dashboard');idle();
})();



