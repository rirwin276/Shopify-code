// Enhance the existing upload and submit controls. The unenhanced form remains functional.
(() => {
 const get=id=>document.getElementById(id);
 function setup(){
  const form=get('sf-request-form');
  if(!form)return;
  if(form.classList.contains('studio-steps')||!form.dataset.ssRequestV2Ready)return;
  const shell=form.closest('.sf-container'), type=get('OrgType'), name=get('StoreName'), color=form.querySelector('.sf-field--color');
  const photo=get('MainLogoPreview'), submit=get('sf-submit-btn'), logo=get('MainLogoDrop')?.closest('.sf-block'), basics=name?.closest('.sf-block');
  if(!shell||!type||!color||!photo||!submit||!logo||!basics||!get('HiddenHandle'))return;
  const sport=get('SportInput');
  const signed=form.dataset.signedIn==='true', picked=()=>form.querySelector('[name=primary_color]:checked');
  const key='ss:setup:1:'+(get('SF_CUST_ID')?.value||'guest');
  const make=(tag,cls,html)=>{const e=document.createElement(tag);e.className=cls;e.innerHTML=html;return e};
  const bar=make('div','studio-track','<div><span></span><small></small></div><progress max="4" value="1" aria-label="Store setup"></progress><h2 tabindex="-1"></h2>');
  const buttons=make('div','studio-next','<button type="button" data-back>Back</button><button type="button" data-next>Continue →</button>');
  const error=make('p','studio-warning','');error.setAttribute('role','alert');
  const review=make('section','studio-review','<strong></strong><p style="display:flex;align-items:center;gap:8px;flex-wrap:wrap"><span></span><select aria-label="Change shirt color" style="margin-left:auto;min-height:44px;max-width:100%;font:inherit;font-size:16px;padding:6px 10px;border:1px solid #95a4b1;border-radius:10px;background:white;color:#102541;appearance:auto"></select></p><div class="studio-looks"><div><img alt="Navy tee"><img alt="Your logo"></div><div><img alt="Latte hoodie"><img alt="Your logo"></div></div><small>Preview only. Shades and availability vary by style.</small><button type="button" data-restart>Edit details</button>');
  const pages=[basics,logo,color,review];
  const names=['Tell us about your group','Add your logo','Choose a shirt color','Review your store'];
  const nav=buttons.querySelector('[data-next]'),back=buttons.querySelector('[data-back]');
  const grid=basics.querySelector('.sf-grid');
  if(!grid || !name.labels?.length || !color.querySelector('.sf-help') || !shell.querySelector('.sf-h1') || !submit.closest('.sf-submit-row') || !form.querySelector('.sf-fineprint'))return;
  if(!get('HandlePreview')||!get('MainLogoPreviewRow')||!color.querySelector('.sf-label')||!shell.querySelector('.sf-sub'))return;
  photo.loading='eager';
  grid.prepend(name.closest('.sf-field'));
  name.labels[0].textContent='Store name';
  get('HandlePreview').parentElement.hidden=true;
  color.querySelector('.sf-help').textContent='We’ll use the closest available shade for each style.';
  color.querySelector('.sf-label').textContent='Preferred shirt color';
  shell.querySelector('.sf-h1').textContent='Build your free store';
  shell.querySelector('.sf-sub').textContent=signed?'Setup takes about two minutes. Follow the build from your dashboard.':'Add up to 10 products without signing in. Once your store is ready, you have 48 hours to claim it.';
  const callout=shell.querySelector('.sf-entry-choice');
  if(callout?.querySelector("strong")&&callout.querySelector("span")&&callout.querySelector("a")){callout.querySelector('strong').textContent='Already have an account?';callout.querySelector('span').textContent='';callout.querySelector('a').textContent='Sign in'}
  if(signed&&!submit.dataset.busy&&get('sf-limit-msg')?.classList.contains('sf-hidden'))submit.textContent='Build my free store';
  const limit=get('sf-limit-msg');
  form.prepend(bar);
  form.append(color,review,error,buttons);
  if(limit)form.append(limit);
  review.append(submit.closest('.sf-submit-row'),form.querySelector('.sf-fineprint'));
  const tip=make('p','studio-save','');
  form.append(tip);
  form.classList.add('studio-steps');
  let step=0;
  let accepted=false;
  const save=()=>{
   if(accepted||submit.dataset.busy)return;
   try{sessionStorage.setItem(key,JSON.stringify({name:name.value,type:type.value,sport:type.value==='Sports Team'?sport?.value:'',color:picked()?.value,at:Date.now()}));
    if(tip.textContent!=='Details saved in this tab. Reloading clears your logo.')tip.textContent='Details saved in this tab. Reloading clears your logo.'}catch(_){}
  };
  try{
   const raw=JSON.parse(sessionStorage.getItem(key));
   if(raw&&Date.now()-raw.at<7200000&&!name.value){
    name.value=raw.name||'';
    if(Array.from(type.options).some(o=>o.value===raw.type))type.value=raw.type;
    if(sport && type.value==='Sports Team' && Array.from(sport.options).some(o=>o.value===raw.sport))sport.value=raw.sport;
    const swatch=Array.from(form.querySelectorAll('[name=primary_color]')).find(i=>i.value===raw.color);
    if(swatch)swatch.checked=true;
    type.dispatchEvent(new Event('change',{bubbles:true}));name.dispatchEvent(new Event('input',{bubbles:true}));
    tip.textContent='Details restored. Check your logo before continuing.';
   }
  }catch(_){}
  function valid(index=step){
   const fail=(msg,field)=>{
    if(index!==step)show(index);
    error.textContent=msg;
    field?.focus();
    return false;
   };
   if(index===0){
    window.generateHandle?.();
    if(!name.value.trim()||!get('HiddenHandle').value)return fail('Enter a store name with a letter or number.',name);
    if(!type.value)return fail('Choose a store type.',type);
    const required=Array.from(basics.querySelectorAll('[required]')).find(e=>e.willValidate&&!e.validity.valid);
    if(required)return fail(required===sport?'Choose your sport or select Other sport.':'Complete the highlighted field.',required);
   }
   if(index===1){
    if(!photo.getAttribute('src')||get('MainLogoPreviewRow').classList.contains('sf-hidden'))return fail('Choose a logo to continue.');
    if(!photo.complete)return fail('Your logo is still loading. Try again in a moment.');
    if(!photo.naturalWidth)return fail('This logo could not be opened. Choose another image.');
    if(typeof sfQualityState!=='undefined'&&(signed||sfQualityState.main.hasFile)&&(!sfQualityState.main.okToSubmit||sfQualityState.main.pending))return fail(sfQualityState.main.tier==='bad'?'Replace your logo to continue.':'Wait for the logo check to finish.');
   }
   if(index===2&&!picked())return fail('Choose a color or select No preference.');
   return true;
  }
  const picker=review.querySelector('select');
  const swatches=Array.from(color.querySelectorAll('[name=primary_color]'));
  swatches.forEach(input=>picker.add(new Option(input.value,input.value)));
  const filters=document.createElementNS('http://www.w3.org/2000/svg','svg');
  filters.setAttribute('aria-hidden','true');
  filters.style.cssText='position:absolute;width:0;height:0;pointer-events:none';
  review.append(filters);
  // Map fabric luminance to the chosen shade, keeping folds and the white background.
  function renderColor(){
   const input=picked();
   if(!input)return;
   picker.value=input.value;
   const hex=input.closest('label')?.querySelector('.sf-sw-dot')?.style.getPropertyValue('--sw').trim();
   const shade=input.value==='Earthy / Neutral tones'?'#b5a180':hex;
   const rgb=/^#[0-9a-f]{6}$/i.test(shade)?shade.slice(1).match(/../g).map(x=>parseInt(x,16)) : null;
   let defs='';
   review.querySelectorAll('.studio-looks div img:first-child').forEach((img,i)=>{
    const id='sf-fabric-'+i;
    img.alt=(rgb?input.value:i?'Latte':'Navy')+(i?' hoodie':' tee');
    img.style.filter=rgb?'url(#'+id+')':'';
    if(!rgb)return;
    const base=i?145:66;
    const curves=rgb.map((channel,j)=>{
     const values=Array.from({length:65},(_,k)=>{
      const v=k*255/64, diff=v-base;
      const tone=diff<=0?channel*Math.pow(v/base,1.25):channel+diff*(i?0.78:1.3)*(1-channel/270);
      return ((tone+(255-tone)*Math.max(0,Math.min(1,(v-215)/34)))/255).toFixed(4);
     });
     return '<feFunc'+'RGB'[j]+' type="table" tableValues="'+values.join(' ')+'"/>';
    }).join('');
    defs+='<filter id="'+id+'" color-interpolation-filters="sRGB"><feColorMatrix type="saturate" values="0"/><feComponentTransfer>'+curves+'</feComponentTransfer></filter>';
   });
   filters.innerHTML=defs;
  }
  picker.onchange=()=>{
   const input=swatches.find(x=>x.value===picker.value);
   if(!input||submit.dataset.busy){renderColor();return}
   input.checked=true;
   input.dispatchEvent(new Event('change',{bubbles:true}));
   renderColor();
  };
  // Start the garment photos during color selection. Keep each logo
  // hidden until its garment has loaded, including on slow connections.
  const loadLooks=Array.from(review.querySelectorAll('.studio-looks div'),(tile,index)=>{
   const [shirt,art]=tile.querySelectorAll('img');
   const src=index?form.dataset.hoodie:form.dataset.tee;
   const status=make('span','','Loading preview…');
   status.style.cssText='position:absolute;inset:0;display:grid;place-items:center;font-size:13px;text-align:center';
   const retry=make('button','','Retry preview');
   retry.type='button';
   retry.style.cssText='position:absolute;inset:0;margin:auto;height:44px;width:100%;font:inherit';
   tile.append(status,retry);
   function display(mode){
    const ready=mode==='ready';
    shirt.style.visibility=art.style.visibility=ready?'visible':'hidden';
    status.style.display=mode==='loading'?'grid':'none';
    retry.style.display=mode==='error'?'block':'none';
   }
   function load(){
    display('loading');
    if(src)shirt.src=src;
    else display('error');
   }
   shirt.onload=()=>display('ready');
   shirt.onerror=()=>display('error');
   retry.onclick=()=>{
    if(!src)return;
    const fresh=new URL(src,document.baseURI);
    fresh.searchParams.set('preview_retry',Date.now());
    display('loading');
    shirt.src=fresh.href;
   };
   display('loading');
   return ()=>{if(!shirt.getAttribute('src'))load()};
  });
  function show(index,focus=true){
   step=index;form.dataset.setupStep=String(index+1);tip.hidden=index!==0;
   error.textContent='';
   pages.forEach((p,i)=>{p.hidden=i!==step});
   bar.querySelector('span').textContent='Step '+(step+1)+' of 4';
   bar.querySelector('small').textContent=['Store','Artwork','Color','Preview'][step];
   bar.querySelector('progress').value=step+1;
   const h=bar.querySelector('h2');h.textContent=names[step];
   back.hidden=!step;nav.hidden=step===3;
   nav.textContent=['Add logo →','Choose color →','Review store →',''][step];
   if(step>=2)loadLooks.forEach(load=>load());
   if(step===3){
    review.querySelector('strong').textContent=name.value.trim();
    review.querySelector('p span').textContent=type.value==='Sports Team' && sport?sport.selectedOptions[0].textContent:type.value;
    renderColor();
    review.querySelectorAll('.studio-looks img+img').forEach(img=>{
     if(img.getAttribute('src')!==photo.src)img.src=photo.src;
    });
    window.generateHandle?.();
   }
   if(focus){h.focus({preventScroll:true});bar.scrollIntoView({block:'start',behavior:'instant'})}
  }
  function next(){if(step<3&&valid()){save();show(step+1)}}
  nav.onclick=next;back.onclick=()=>{if(!submit.dataset.busy)show(Math.max(0,step-1))};
  review.querySelector('button').onclick=()=>{if(!submit.dataset.busy)show(0)};
  form.addEventListener('input',save);form.addEventListener('change',()=>{error.textContent='';save()});
  form.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target===name&&!e.isComposing){e.preventDefault();next()}});
  form.addEventListener('submit',e=>{
   if(step!==3){e.preventDefault();e.stopImmediatePropagation();next();return}
   if(submit.dataset.busy||!valid(0)||!valid(1)||!valid(2)){e.preventDefault();e.stopImmediatePropagation()}
  },true);
  // Hiding the form starts an upload. Clear the draft only on acceptance.
  form.addEventListener('ss:setup-accepted',()=>{accepted=true;try{sessionStorage.removeItem(key)}catch(_){}},{once:true});
  new MutationObserver(()=>{if(step===1)error.textContent=''}).observe(photo,{attributes:true,attributeFilter:['src']});
  show(0,false);
 }
 document.addEventListener('ss:request-ready',setup,{once:true});setup();
})();
