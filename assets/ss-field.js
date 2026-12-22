if(!customElements.get('ss-field'))customElements.define('ss-field',class extends HTMLElement {
 connectedCallback(){
  if(this.dataset.loaded)return;
  this.dataset.loaded='true';
  const motion=window.matchMedia('(prefers-reduced-motion: reduce)');
  const film=this.querySelector("[data-team-film]");
  const fly=logo=>{
   if(motion.matches||!logo.animate)return;
   const hawk=logo.getAttribute('src').includes('hawks')||logo.closest('.hawks')||logo.closest('a')?.textContent.includes('Hawks');
   const frames=hawk?
    ['translate(12%,-9%) rotate(-8deg) scale(.89)','translate(-3%,2%) rotate(2deg) scale(1.04)','translate(0,0) rotate(0) scale(1)']:
    ['translateY(14%) rotate(6deg) scale(.89)','translateY(-5%) rotate(-3deg) scale(1.04)','translateY(0) rotate(0) scale(1)'];
   logo.getAnimations().forEach(a=>a.cancel());
   logo.animate(frames.map(transform=>({transform})),{duration:720,easing:'cubic-bezier(.24,.65,.32,1)'});
  };
  const marks=film?[]:[...this.querySelectorAll('.sd-brand .sd-mark,.sd-links img')];
  if(window.IntersectionObserver&&marks.length){
   const enter=new IntersectionObserver(items=>items.forEach(e=>{
    if(e.isIntersecting){fly(e.target);enter.unobserve(e.target)}
   }),{threshold:.35});
   marks.forEach(mark=>enter.observe(mark));
   this.stopWatching=()=>enter.disconnect();
  }
  marks.forEach(mark=>{
   const trigger=mark.closest('a')||mark;
   trigger.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse')fly(mark)});
   if(trigger===mark)trigger.addEventListener('click',()=>fly(mark));
  });
  const buttons=(root,key,apply)=>{
   const choices=[...root.querySelectorAll('[data-'+key+']')];
   choices.forEach(choice=>choice.onclick=()=>{
    choices.forEach(x=>x.setAttribute('aria-pressed',String(choice===x)));
    apply(choice.dataset[key],choice.textContent);
   });
  };
  const studio=this.querySelector('[data-studio]');
  if(studio){
   const print=studio.querySelector('.sf-print');
   buttons(studio,'mark',(src,title)=>{
    print.src=src;print.alt=title+' tee preview';
    if(!film&&!motion.matches&&print.animate)print.animate([{scale:'.78',opacity:.65},{scale:'1',opacity:1}],{duration:270,easing:'ease-out'});
   });
   buttons(studio,'tone',tone=>studio.dataset.shade=tone);
   buttons(studio,'position',pos=>studio.dataset.pos=pos);
  }
  const cards=[...this.querySelectorAll('[data-gear]')];
  const filters=[...this.querySelectorAll('[data-filter]')];
  const status=this.querySelector('[data-result]');
  const input=this.querySelector('input[type="search"]');
  const popup=this.querySelector('dialog');
  if(this.classList.contains('sd')){
   const find=s=>popup.querySelector(s);
   const name=find('[data-name]'),number=find('[data-num]');
   const sides=[...popup.querySelectorAll('[data-side]')];
   const price=find('[data-dollars]');
   let front,back;
   const show=which=>{
    front.hidden=which==='back';
    if(back)back.hidden=which==='front';
    sides.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.side===which)));
   };
   const personalize=()=>{
    if(!back)return;
    const label=back.querySelector('[data-last]');
    const value=name.value.trim().toUpperCase();
    label.textContent=value;
    label.setAttribute('font-size',String(Math.min(33,196/Math.max(1,Array.from(value).length))));
    number.value=number.value.replace(/[^0-9]/g,'').slice(0,2);
    back.querySelector('[data-digits]').textContent=number.value;
   };
   const tones=find('.sp-colors');
   buttons(tones,'tone',(tone,label)=>{
    popup.dataset.shade=tone;
    find('[data-brand]').textContent='Bella+Canvas · Adult · '+label;
    front.querySelector('.sf-print').alt=this.querySelector('h1').textContent+' tri-blend tee in '+label.toLowerCase();
   });
   const open=(tile,reverse=false)=>{
    const d=tile.dataset;
    const personal=['tee','hoodie'].includes(d.style);
    front=tile.querySelector('.sf-look').cloneNode(true);
    const area=find('[data-visual]');
    area.replaceChildren(front);
    back=null;
    if(personal){
     back=this.querySelector('template').content.firstElementChild.cloneNode(true);
     back.classList.add(d.style);
     area.append(back);
     personalize();
    }
    find('h2').textContent=d.label;
    find('[data-brand]').textContent=d.detail;
    find('.sd-views').hidden=find('.sd-options').hidden=!personal;
    tones.hidden=d.style!=='tee';
    delete popup.dataset.shade;
    if(!tones.hidden)tones.querySelector('[data-tone="gray"]').click();
    const sizes=find('.sd-sizes');
    sizes.replaceChildren();
    price.textContent='$'+d.price;
    d.sizes.split(' ').forEach(size=>{
     const b=document.createElement('button');
     b.type='button';b.textContent=size;
     b.setAttribute('aria-pressed','false');
     b.onclick=()=>{
      [...sizes.children].forEach(x=>x.setAttribute('aria-pressed',String(x===b)));
      price.textContent='$'+(Number(d.price)+(d.style==='hoodie'&&size==='2XL'?2:0));
     };
     sizes.append(b);
    });
    show(reverse?'back':'front');
    popup.showModal();popup.scrollTop=0;
    if(!reverse&&!motion.matches&&front.animate)front.querySelector('.sf-print').animate([{scale:'.8'},{scale:'1.04'},{scale:'1'}],{duration:420,easing:'ease-out'});
   };
   sides.forEach(b=>b.onclick=()=>show(b.dataset.side));
   [name,number].forEach(el=>{
    el.onfocus=()=>{show('back');el.select()};
    el.oninput=()=>{show('back');personalize()};
   });
   this.querySelectorAll('[data-style]').forEach(tile=>tile.querySelector('button').onclick=()=>open(tile));
   this.querySelector('[data-try]').onclick=()=>open(this.querySelector('[data-style="tee"]'),true);
   find('[data-end]').onclick=find('[data-done]').onclick=()=>popup.close();
   popup.onclick=e=>{if(e.target===popup)popup.close()};
   return;
  }
  const close=this.querySelector('[data-close]');
  const run=()=>{
   const value=filters.find(x=>x.getAttribute('aria-pressed')==='true').dataset.filter;
   const words=input.value.toLowerCase().trim().split(/\s+/);
   let total=0;
   cards.forEach(c=>{
    const tokens=(c.dataset.gear+' '+c.textContent).toLowerCase();
    c.hidden=!(value==='all'||value===c.dataset.sport)||!words.every(w=>tokens.includes(w));
    if(!c.hidden)total++;
   });
   status.textContent=total?total+(total===1?' design':' designs'):'No matches. Try “tee” or clear the filters.';
   this.querySelector('[data-clear]').hidden=total===cards.length;
  };
  filters.forEach(f=>f.onclick=()=>{
   filters.forEach(b=>b.setAttribute('aria-pressed',String(b===f)));
   run();
  });
  if(input){
   input.oninput=run;
   this.querySelector('[data-clear]').onclick=()=>{input.value='';filters[0].click();input.focus()};
   cards.forEach(c=>c.querySelector('button').onclick=()=>{
    popup.querySelector('[data-sample]').replaceChildren(c.querySelector('.sf-look').cloneNode(true));
    popup.querySelector('h2').textContent=c.querySelector('h3').textContent;
    popup.querySelector('p').textContent=c.dataset.note;
    const visit=popup.querySelector('[data-visit]');
    if(visit){visit.href=c.dataset.demo;visit.textContent='Explore '+c.dataset.team+' →';visit.onclick=()=>popup.close()}
    popup.showModal();close.focus();
   });
   close.onclick=()=>popup.close();
   popup.onclick=e=>{if(e.target===popup)popup.close()};
   run();
  }
 }
 disconnectedCallback(){this.stopWatching?.()}
});
