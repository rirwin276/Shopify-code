/* Booth demo: all artwork stays local in Safari. No cart or backend writes. */
(function(){
'use strict';
var root=document.querySelector('[data-booth]');
if(!root)return;
var one=function(s){return root.querySelector(s);};
var all=function(s){return Array.prototype.slice.call(root.querySelectorAll(s));};
var safe=function(value){return String(value==null?'':value).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});};
var products=JSON.parse(one('[data-booth-products]').textContent);
var kiosk=new URLSearchParams(location.search).get('kiosk')==='1';
var currentProduct=0,currentColor=0,currentSide='front',currentStep=0;
var rawLogo=null,logoFilename='',logoSize=100,logoHeight=0,logoGeneration=0;
var catalog=[],catalogLoaded=false,catalogBusy=false;
var idleTimer=null,resetTimer=null,changeTimer=null,lastProductButton=null;
var dialog=one('[data-booth-product]'),idle=one('[data-booth-idle]');
function openDialog(el){if(typeof el.showModal==='function')el.showModal();else el.setAttribute('open','');}
function closeDialog(el){if(typeof el.close==='function')el.close();else el.removeAttribute('open');}
var front=one('[data-booth-front-preview]'),back=one('[data-booth-back-preview]');
var garment=one('[data-booth-garment]'),logoEl=one('[data-booth-logo]'),logoArea=one('[data-booth-logo-area]');
var logoPlaceholder=one('[data-booth-logo-placeholder]');
var fileInput=one('[data-booth-upload]'),fileStatus=one('[data-booth-file-status]');
var cleanup=one('[data-booth-white-remove]');
var grid=one('[data-booth-grid]'),live=one('.booth-live');
var phoneLink=one('[data-booth-phone-link]');
if(kiosk&&phoneLink){phoneLink.hidden=true;phoneLink.removeAttribute('href');}
if(kiosk)root.addEventListener('click',function(e){if(e.target.closest('a'))e.preventDefault();});
function announce(message){live.textContent='';requestAnimationFrame(function(){live.textContent=message;});}
function imageUrl(url){try{var u=new URL(url,location.href);if(u.protocol==='https:'&&(u.hostname==='cdn.shopify.com'||u.origin===location.origin))return u.href;}catch(_){}return '';}
function setStep(step){currentStep=Math.max(0,Math.min(2,Number(step)));all('[data-booth-screen]').forEach(function(s){s.hidden=Number(s.dataset.boothScreen)!==currentStep;});
all('[data-booth-go]').forEach(function(b){if(b.closest('.booth-steps')){if(Number(b.dataset.boothGo)===currentStep)b.setAttribute('aria-current','step');else b.removeAttribute('aria-current');}});
if(currentStep===1)loadCatalog();
var title=one('[data-booth-screen="'+currentStep+'"] h2');if(title)title.focus({preventScroll:true});
window.scrollTo({top:0,behavior:'auto'});armIdle();}
function selectProduct(index){if(!products[index])return;currentProduct=index;currentColor=0;
all('[data-booth-product-tabs] button').forEach(function(b){b.setAttribute('aria-pressed',String(b.dataset.product===products[index].id));});
renderColorButtons();renderGarment();selectSide('front',false);}
function selectSide(side,scroll){currentSide=side==='back'?'back':'front';
front.hidden=currentSide!=='front';back.hidden=currentSide!=='back';
one('[data-booth-front-controls]').hidden=currentSide!=='front';one('[data-booth-back-controls]').hidden=currentSide!=='back';
one('.booth-color-area').hidden=currentSide!=='front';
all('[data-booth-side]').forEach(function(b){b.setAttribute('aria-pressed',String(b.dataset.boothSide===currentSide));});
if(scroll&&window.innerWidth<=860)one('.booth-preview').scrollIntoView({block:'start',behavior:'auto'});
}
function renderColorButtons(){var colors=products[currentProduct].colors,wrap=one('[data-booth-colors]');
wrap.replaceChildren();colors.forEach(function(c,index){var b=document.createElement('button'),dot=document.createElement('i');
b.type='button';b.setAttribute('aria-pressed',String(index===currentColor));b.setAttribute('aria-label','Preview '+c.name);dot.style.setProperty('--sample-color',c.hex);
b.append(dot,document.createTextNode(c.name));b.addEventListener('click',function(){currentColor=index;renderColorButtons();renderGarment();});
wrap.appendChild(b);});}
function renderGarment(){var p=products[currentProduct],c=p.colors[currentColor];
var url=imageUrl(c.image);if(url)garment.src=url;
garment.alt='Illustrative '+p.title+' mockup in '+c.name;
one('[data-booth-color-name]').textContent=c.name+' · '+p.desc.replace(/&amp;/g,'&');
logoArea.style.setProperty('--logo-anchor',p.logoY+'%');
logoArea.style.left='50%';logoArea.style.top=(p.logoY+logoHeight)+'%';
logoArea.style.width=(p.logoWidth*logoSize/100)+'%';logoArea.style.height=(p.logoWidth*logoSize/100)+'%';
}
garment.addEventListener('error',function(){var p=products[currentProduct],c=p.colors[currentColor];
var fallback=p.colors[0]&&imageUrl(p.colors[0].image);
if(fallback&&garment.src!==fallback){garment.src=fallback;one('[data-booth-color-name]').textContent=c.name+' · example mockup';}
else{one('[data-booth-color-note]').textContent='That mockup could not load. Select another garment to continue.';}
});
function updateLogo(){var gen=++logoGeneration;
if(!rawLogo){logoEl.hidden=true;logoEl.removeAttribute('src');logoPlaceholder.hidden=false;return;}
var img=rawLogo,scale=Math.min(1,1300/Math.max(img.naturalWidth,img.naturalHeight));
var w=Math.max(1,Math.floor(img.naturalWidth*scale)),h=Math.max(1,Math.floor(img.naturalHeight*scale));
var canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;
var ctx=canvas.getContext('2d',{willReadFrequently:true});ctx.clearRect(0,0,w,h);ctx.drawImage(img,0,0,w,h);
var data=ctx.getImageData(0,0,w,h),pixels=data.data;
if(cleanup.checked){
  var total=w*h,visited=new Uint8Array(total),queue=new Int32Array(total),head=0,tail=0;
  var white=function(i){var k=i*4;return pixels[k+3]<8||(pixels[k]>=242&&pixels[k+1]>=242&&pixels[k+2]>=242);};
  var add=function(i){if(visited[i])return;visited[i]=1;if(white(i))queue[tail++]=i;};
  for(var x=0;x<w;x++){add(x);add((h-1)*w+x);}
  for(var y=0;y<h;y++){add(y*w);add(y*w+w-1);}
  while(head<tail){var i=queue[head++],offset=i*4;pixels[offset+3]=0;
    var col=i%w;if(col>0)add(i-1);if(col<w-1)add(i+1);if(i>=w)add(i-w);if(i<total-w)add(i+w);
  }
  ctx.putImageData(data,0,0);
}
var box=ctx.getImageData(0,0,w,h).data,minX=w,minY=h,maxX=-1,maxY=-1;
for(var yy=0;yy<h;yy++)for(var xx=0;xx<w;xx++){var a=box[(yy*w+xx)*4+3];if(a>9){if(xx<minX)minX=xx;if(xx>maxX)maxX=xx;if(yy<minY)minY=yy;if(yy>maxY)maxY=yy;}}
if(maxX<minX||maxY<minY){fileStatus.textContent='The cleanup removed the entire image. Turn off background removal.';logoEl.hidden=true;logoPlaceholder.hidden=false;return;}
var crop=document.createElement('canvas');crop.width=maxX-minX+1;crop.height=maxY-minY+1;
crop.getContext('2d').drawImage(canvas,minX,minY,crop.width,crop.height,0,0,crop.width,crop.height);
var url=crop.toDataURL('image/png');if(gen!==logoGeneration)return;
logoEl.src=url;logoEl.hidden=false;logoPlaceholder.hidden=true;
fileStatus.textContent=logoFilename+' · preview ready'+(cleanup.checked?' · plain white removed':'')+'. This file stays on this iPad.';
}
function readLogo(file){if(!file)return;
if(!/image\/(png|jpeg|webp)/.test(file.type)){fileStatus.textContent='Please select PNG, JPG or WebP. SVG files should be converted to PNG first.';return;}
if(file.size>12*1024*1024){fileStatus.textContent='This file is larger than 12 MB. Use a smaller photo or PNG for the preview.';return;}
fileStatus.textContent='Preparing '+file.name+' on this iPad…';
var reader=new FileReader();
reader.onerror=function(){fileStatus.textContent='Could not read that logo. Try another image.';};
reader.onload=function(){var img=new Image();
img.onerror=function(){fileStatus.textContent='This image could not be opened. Try a PNG or JPG.';};
img.onload=function(){rawLogo=img;logoFilename=file.name;cleanup.checked=false;selectSide('front',false);updateLogo();};
img.src=reader.result;};
reader.readAsDataURL(file);}
fileInput.addEventListener('change',function(){readLogo(fileInput.files&&fileInput.files[0]);});
cleanup.addEventListener('change',updateLogo);
one('[data-booth-remove-logo]').addEventListener('click',function(){rawLogo=null;logoFilename='';fileInput.value='';cleanup.checked=false;fileStatus.textContent='Cleared. AirDrop or select another logo to try it.';updateLogo();});
one('[data-booth-logo-size]').addEventListener('input',function(e){logoSize=Number(e.target.value);one('[data-booth-size-label]').textContent=logoSize+'%';renderGarment();});
one('[data-booth-logo-height]').addEventListener('input',function(e){logoHeight=Number(e.target.value);one('[data-booth-height-label]').textContent=logoHeight===0?'Center':(logoHeight>0?'Down ':'Up ')+Math.abs(logoHeight);renderGarment();});
all('[data-booth-product-tabs] button').forEach(function(button,index){button.addEventListener('click',function(){selectProduct(index);});});
all('[data-booth-side]').forEach(function(button){button.addEventListener('click',function(){selectSide(button.dataset.boothSide,true);});});
function clearAll(){
clearTimeout(idleTimer);clearTimeout(resetTimer);clearTimeout(changeTimer);if(dialog.open)closeDialog(dialog);if(idle.open)closeDialog(idle);
rawLogo=null;logoFilename='';logoSize=100;logoHeight=0;fileInput.value='';cleanup.checked=false;
one('[data-booth-logo-size]').value='100';one('[data-booth-size-label]').textContent='100%';
one('[data-booth-logo-height]').value='0';one('[data-booth-height-label]').textContent='Center';
fileStatus.textContent='AirDrop a file to your iPad or choose an existing image. Transparent PNG looks best.';
updateLogo();
var name=one('[data-ss-pers-name]'),number=one('[data-ss-pers-number]');name.value='YOUR NAME';number.value='7';
name.dispatchEvent(new Event('input',{bubbles:true}));number.dispatchEvent(new Event('input',{bubbles:true}));
['[data-ss-pers-demo-font="varsity_prime"]','[data-ss-pers-demo-fill][data-hex="#ffffff"]','[data-ss-pers-demo-outline][data-hex="#0d9488"]'].forEach(function(q){var button=one(q);if(button)button.click();});
selectProduct(0);setStep(0);announce('The demonstration is reset. Ready for the next visitor.');}
function keepExploring(){clearTimeout(resetTimer);if(idle.open)closeDialog(idle);armIdle();}
function armIdle(){clearTimeout(idleTimer);if(idle.open)return;
idleTimer=setTimeout(function(){if(dialog.open)closeDialog(dialog);openDialog(idle);resetTimer=setTimeout(clearAll,30000);},120000);}
all('[data-booth-reset]').forEach(function(b){b.addEventListener('click',clearAll);});
one('[data-booth-keep]').addEventListener('click',keepExploring);
idle.addEventListener('cancel',function(e){e.preventDefault();keepExploring();});
all('[data-booth-go]').forEach(function(b){b.addEventListener('click',function(){setStep(b.dataset.boothGo);});});
['pointerdown','keydown','input','scroll'].forEach(function(evt){document.addEventListener(evt,armIdle,{passive:true});});
var hiddenAt=0;
document.addEventListener('visibilitychange',function(){
  if(document.hidden){hiddenAt=Date.now();clearTimeout(idleTimer);clearTimeout(resetTimer);}
  else if(hiddenAt&&Date.now()-hiddenAt>180000)clearAll();
  else armIdle();
});
window.addEventListener('pageshow',function(e){if(e.persisted)clearAll();});

function openProduct(index,trigger){var p=catalog[index];if(!p)return;var colors=(p.colors||[]).filter(function(c){return imageUrl(c.front);});if(!colors.length)return;lastProductButton=trigger;
var detail=one('[data-booth-detail]');var starting=p.price||'Price varies by selection';var sizes=(p.sizes||[]);
detail.innerHTML='<div class="booth-detail"><img data-example-image src="'+safe(imageUrl(colors[0].front))+'" alt="'+safe(p.title)+' team apparel"><div><p>REAL TEAM STORE EXAMPLE · RAPTORS</p><h3>'+safe(p.title)+'</h3><p>'+safe(p.brandTitle||'')+'</p><p class="booth-detail-price">'+safe(starting)+' example starting price</p><fieldset><legend>Change garment color</legend><div class="booth-options" data-example-colors></div></fieldset><fieldset><legend>Explore sizes</legend><div class="booth-options" data-example-sizes></div></fieldset><p>In a real store each person chooses options and checks out on their own. This is a browse-only example.</p></div></div>';
colors.forEach(function(c,i){var b=document.createElement('button');b.type='button';b.textContent=c.name;b.setAttribute('aria-pressed',String(i===0));b.addEventListener('click',function(){one('[data-example-image]').src=imageUrl(c.front);one('[data-example-image]').alt=p.title+' · '+c.name;all('[data-example-colors] button').forEach(function(x){x.setAttribute('aria-pressed',String(x===b));});});one('[data-example-colors]').appendChild(b);});
sizes.forEach(function(size){var b=document.createElement('button');b.type='button';b.textContent=size;b.setAttribute('aria-pressed','false');b.addEventListener('click',function(){all('[data-example-sizes] button').forEach(function(x){x.setAttribute('aria-pressed',String(x===b));});});one('[data-example-sizes]').appendChild(b);});
openDialog(dialog);}
function renderCatalog(){grid.replaceChildren();catalog.slice(0,8).forEach(function(p,index){if(!p.colors||!p.colors.length||!imageUrl(p.colors[0].front))return;
var button=document.createElement('button'),photo=document.createElement('img'),name=document.createElement('strong'),price=document.createElement('small');
button.className='booth-card';button.type='button';photo.src=imageUrl(p.colors[0].front);photo.alt=p.title;photo.width=500;photo.height=380;photo.loading='lazy';
name.textContent=p.title;price.textContent=(p.price||'')+' · '+p.colors.length+' color'+(p.colors.length===1?'':'s');
button.append(photo,name,price);button.addEventListener('click',function(){openProduct(index,button);});grid.appendChild(button);});
grid.setAttribute('aria-busy','false');}
async function loadCatalog(){if(catalogLoaded||catalogBusy)return;catalogBusy=true;
var controller=new AbortController(),timeout=setTimeout(function(){controller.abort();},10000);
try{var response=await fetch(root.dataset.catalogUrl,{signal:controller.signal});if(!response.ok)throw new Error('catalog');var data=await response.json();if(!Array.isArray(data)||!data.length)throw new Error('empty');
catalog=data;catalogLoaded=true;renderCatalog();
}catch(_){grid.innerHTML='<div><p>Example store unavailable. Your logo preview above still works.</p><button type="button" class="booth-quiet" data-booth-retry>Retry example store</button></div>';
one('[data-booth-retry]').addEventListener('click',loadCatalog);grid.setAttribute('aria-busy','false');}
finally{clearTimeout(timeout);catalogBusy=false;}}
one('[data-booth-close]').addEventListener('click',function(){closeDialog(dialog);});
dialog.addEventListener('click',function(e){if(e.target===dialog)closeDialog(dialog);});
dialog.addEventListener('close',function(){if(lastProductButton&&lastProductButton.isConnected)lastProductButton.focus();});
var qr=one('[data-booth-qr]');
import(root.dataset.qrModule).then(function(mod){var dest=new URL(root.dataset.startUrl,location.origin);
if(dest.origin!==location.origin&&dest.hostname!=='stellasageco.com')throw new Error('destination');
new mod.QRCode(qr,{text:dest.href,width:225,height:225,useSVG:true,colorDark:'#142238',colorLight:'#ffffff'});
}).catch(function(){qr.textContent='Open stellasageco.com on your phone and choose Build my free team store.';});
selectProduct(0);setStep(0);
})();
