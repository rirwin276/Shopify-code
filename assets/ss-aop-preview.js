// Draw on a reduced version of the approved artwork. Buyer text stays in this form.
(() => {
  if (customElements.get('ss-aop-preview')) return;
  const root = '/apps/ss/admin/product-lab/all-over-bag/';
  const fonts = new Map();
  let designs,loading;
  async function loadDesign(t){
    if(!t.finish)return;
    loading ||= fetch(root+'lettering-v1.json').then(r=>r.json()).catch(e=>{loading=null;throw e;});
    designs=await loading;
    if(!designs[t.finish])throw Error('Unavailable lettering design');
  }
  // Use the same 1000-unit polygons as the print renderer. One repeat per ink height.
  function jerseyInk(ctx,t,edge,w,h,spec){
    const ink={base:t.color,trim:t.detail,edge:edge==='none'?t.detail:edge};
    const draw=(g,items)=>{
      for(const [color,points] of items){
        g.beginPath();
        for(const [x,y] of points)g.lineTo(x,y);
        g.closePath();g.fillStyle=ink[color]||color;g.fill();
      }
    };
    if(!w){
      ctx.save();ctx.translate(-h/2,-h*.09);ctx.scale(h/1000,h/1000);
      draw(ctx,spec.marks);ctx.restore();return;
    }
    const m=ctx.getTransform();
    const px=Math.min(6000,Math.max(256,Math.ceil(h*Math.hypot(m.c,m.d))));
    const c=document.createElement('canvas');c.width=c.height=px;
    const g=c.getContext('2d');g.scale(px/1000,px/1000);
    if(spec.stops.length){
      const gradient=g.createLinearGradient(0,0,0,1000);
      for(const [y,key] of spec.stops)gradient.addColorStop(y/1000,ink[key]||key);
      g.fillStyle=gradient;
    }else g.fillStyle=t.color;
    g.fillRect(0,0,1000,1000);draw(g,spec.shapes);
    const tile=ctx.createPattern(c,'repeat');
    tile.setTransform(new DOMMatrix().translate(-w/2,-h/2).scale(h/px));
    return tile;
  }

  const boxes = { front:[20,10,60,58], back:[20,10,60,72], left:[36,8,28,70], right:[36,8,28,70] };
  const titles = { front:'Front', back:'Back', left:'Left sleeve', right:'Right sleeve' };
  function font(key) {
    if (!/^[a-z_]+$/.test(key)) throw Error();
    if (!fonts.has(key)) {
      const face = new FontFace('Panel_' + key, 'url(' + root + 'face-' + key + '.ttf)');
      fonts.set(key, face.load().then(f => document.fonts.add(f)).catch(e => { fonts.delete(key); throw e; }));
    }
    return fonts.get(key);
  }
  function image(url) {
    const img = new Image();
    img.src = url;
    return img.decode().then(() => img);
  }
  function canvas(w,h) {
    const c = document.createElement('canvas');
    c.width = w; c.height = h;
    return c;
  }
  // Same visible glyph bounds, stroke, direction, and name/number slots as lettering.py.
  // Layout coordinates are fractions of the approved square print area.
  function jerseyLayout(ctx,t,name,number,size,line){
    if(t.mode!=='both'||!t.layout)return false;
    if(!name||!number){
      line(name||number,0,size,size*(name?.20:.90),!!name);
    }else if(t.layout==='arch'){
      const scale=ctx.getTransform();
      const px=Math.min(2048,Math.max(256,Math.ceil(size*Math.hypot(scale.a,scale.b))));
      const surface=canvas(px,Math.ceil(.24*px)),g=surface.getContext('2d');
      g.translate(px/2,surface.height/2);g.scale(px/size,px/size);
      line(name,0,size,size*.15,true,g);
      const arch=canvas(px,surface.height+Math.ceil(.11*px)),d=arch.getContext('2d');
      for(let i=0;i<px;i++){
        const u=2*(i+.5)/px-1;
        d.drawImage(surface,i,0,1,surface.height,i,Math.round(.10*px*u*u+.005*px),1,surface.height);
      }
      const h=arch.height*size/px;
      ctx.drawImage(arch,-size/2,-size*.35-h/2,size,h);
      line(number,size*.14,size*.94,size*.66);
    }else if(t.layout==='big'){
      line(name,-size*.405,size,size*.105,true);
      line(number,size*.088,size,size*.805,false,ctx,.775);
    }else if(t.layout==='rail'){
      ctx.save();ctx.translate(-size*.39,0);ctx.rotate(-Math.PI/2);
      line(name,0,size*.94,size*.17);ctx.restore();
      ctx.save();ctx.translate(size*.11,0);line(number,0,size*.74,size*.94,false,ctx,.82);ctx.restore();
    }else if(t.layout==='split'){
      ctx.save();ctx.beginPath();
      for(const y of [-.5,.115])ctx.rect(-size/2,y*size,size,size*.385);
      ctx.clip();line(number,0,size,size*.94,false,ctx,.79);ctx.restore();
      line(name,0,size,size*.17,true);
    }else return false;
    return true;
  }
  function letter(ctx,t,name,number,tile) {
    const size=t.size, both=t.mode==='both';
    const [r,g,b]=t.color.slice(1).match(/../g).map(v=>parseInt(v,16));
    const edge=t.edge && t.edge!=='auto' ? t.edge : r*.299+g*.587+b*.114>145?'#101725':'#fff';
    ctx.save();
    ctx.translate(t.x,t.y);
    if(t.badge){
      SSPlayerBadge.draw(ctx,t.badge,size,SSPlayerBadge.label(name,number),tile,t.color,
        edge==='none'?null:edge,'250px Panel_'+(t.font||'anton'));
      ctx.restore();return;
    }
    if(t.direction==='up'||t.direction==='down') ctx.rotate(t.direction==='up'?-Math.PI/2:Math.PI/2);
    const target=ctx;
    function line(text,cy,w,h,header=false,ctx=target,minHeight=0) {
      if (!text) return;
      const art=designs?.[t.finish],framed=header&&art?.marks.length;
      if(framed)w*=.65;
      const face='250px Panel_'+(t.font||'anton');
      ctx.font=face;
      const m=ctx.measureText(text);
      const width=m.actualBoundingBoxLeft+m.actualBoundingBoxRight;
      const height=m.actualBoundingBoxAscent+m.actualBoundingBoxDescent;
      const k=.91*Math.min(w/Math.max(1,width),h/Math.max(1,height));
      const x=m.actualBoundingBoxLeft-width/2, y=m.actualBoundingBoxAscent-height/2;
      ctx.save();
      ctx.translate(0,cy);
      if(framed)jerseyInk(ctx,t,edge,0,size,art);
      if(t.height10 && (t.direction==='up'||t.direction==='down')){
        const stroke=edge==='none'?0:11;
        const high=t.height10/4/Math.max(1,height+stroke);
        ctx.scale(Math.min(w/Math.max(1,width+stroke),high*(t.widthPct||100)/100),high);
      }else if(minHeight){
        const [iw,ih,maximum]=[width,height,w];
        const scale=Math.max(k,minHeight*size/Math.max(1,ih));
        ctx.scale(Math.min(scale,.96*maximum/Math.max(1,iw+(edge==='none'?0:11))),scale);
      }else ctx.scale(k,k);
      ctx.lineJoin='round'; ctx.lineWidth=11;
      if(t.fill==='none') {
        const mask=canvas(Math.ceil(width)+32,Math.ceil(height)+32), d=mask.getContext('2d');
        d.font=face; d.lineJoin='round'; d.lineWidth=11; d.strokeStyle=edge;
        d.translate(mask.width/2,mask.height/2);
        d.strokeText(text,x,y);
        d.globalCompositeOperation='destination-out';
        d.fillText(text,x,y);
        ctx.drawImage(mask,-mask.width/2,-mask.height/2);
      } else {
        if(edge!=='none') {ctx.strokeStyle=edge; ctx.strokeText(text,x,y);}
        ctx.fillStyle=art&&!framed?jerseyInk(ctx,t,edge,width,height,art):t.color;
        if(tile) {
          const pattern=ctx.createPattern(tile,'repeat');
          pattern.setTransform(new DOMMatrix().translate(-width/2-5.5,-height/2-5.5).scale(.4*size/k/tile.width));
          ctx.fillStyle=pattern;
        }
        ctx.fillText(text,x,y);
      }
      ctx.restore();
    }
    if(jerseyLayout(ctx,t,name,number,size,line)){ctx.restore();return;}
    if(t.mode==='number'){line(number,0,size,size*.8);ctx.restore();return;}
    line(name,both?-size*.39:0,size,size*.18,both);
    if(both) line(number,size*.12,size*.94,size*.72);
    ctx.restore();
  }
  // A thumbnail is the approved physical panel, rotated upright by the server.
  // Use a single scale for glyphs even on tall legs and wide short sleeves.
  function panelDetail(c,art,t,tile,name,digits,large,model){
    const ratio=art.naturalHeight/art.naturalWidth;
    const layer={...t,y:t.y*ratio};
    const tall=t.mode!=='name';
    // The bottom half of 458 folds inside. Keep the selected location visible, including the rear join.
    const beanie=model==='AOP458';
    const w=beanie?(large?32:26):large?100:Math.min(100,Math.max(22,t.size*(tall?1.64:1.5)));
    const h=beanie?(large?24:20):large?100*ratio:Math.min(100*ratio,w*(tall?.83:.42));
    const center=(v,span,range)=>Math.max(span/2,Math.min(range-span/2,v));
    const k=(large?1300:720)/Math.max(w,h);
    c.width=Math.round(w*k);c.height=Math.round(h*k);
    const d=c.getContext('2d');
    d.scale(k,k);
    if(beanie){
      const x=layer.x<19?10:layer.x>81?90:layer.x;
      d.translate(w/2-x,h/2-(large?37:38));
      for(const shift of x===10?[0,-90]:x===90?[0,90]:[0]){
        d.save();d.translate(shift,0);d.beginPath();d.rect(5,0,90,50);d.clip();
        d.drawImage(art,0,0,100,100);d.restore();
      }
      if(x===10||x===90){
        d.fillStyle='#17203160';d.fillRect(x===10?5:95,0,.16,50);
      }
    }else{
      d.translate(w/2-center(layer.x,w,100),h/2-center(layer.y,h,100*ratio));
      d.drawImage(art,0,0,100,100*ratio);
    }
    letter(d,layer,name,digits,tile);
  }
  function panelSamples(box,inputs){
    const redraw=()=>box.querySelectorAll('ss-aop-preview').forEach(p=>p.redraw?.());
    const row=document.createElement('div');row.className='ss-hoodie-tabs';
    const sample=control('Sample text',()=>refresh(true));
    const base=control('No sample',()=>refresh(false));
    row.append(sample,base);box.querySelector('ss-hoodie-review').prepend(row);
    function refresh(show){
      const typed=inputs.some(i=>i.value.trim());
      row.hidden=typed;
      box.toggleAttribute('data-examples',show&&!typed);
      sample.setAttribute('aria-pressed',String(show));
      base.setAttribute('aria-pressed',String(!show));
      redraw();
    }
    refresh(true);
    return ()=>refresh(false);
  }
  function paint(c,side,t,art,tile,name,number,large) {
    const d=c.getContext('2d'), [x,y,w,h]=boxes[side];
    const sleeve=side==='left'||side==='right';
    const sideways=sleeve && !large && ['down','up'].includes(t.direction);
    const close=!large && !sideways && t.mode==='name';
    // Single-line chest and cross-arm lettering gets a closer view in the form.
    const width=sideways?76:close?Math.min(w,Math.max(18,t.size*1.6)):w;
    const height=sideways?25:close?width*.48:h;
    c.width=Math.round(width*16); c.height=Math.round(height*16);
    d.translate(c.width/2,c.height/2); d.scale(16,16);
    if(sideways) {d.translate(-3,0); d.rotate(t.direction==='up'?Math.PI/2:-Math.PI/2);}
    const center=(v,start,span,view)=>Math.max(start+view/2,Math.min(start+span-view/2,v));
    d.translate(close?-center(t.x,x,w,width):-(x+w/2),close?-center(t.y,y,h,height):-(y+h/2));
    if(sleeve) {
      const outline=new Path2D('M38.5 16 Q40 9 50 9 Q60 9 61.5 16 L57.8 70 L57.6 76 Q50 77 42.4 76 L42.2 70Z');
      d.save(); d.shadowColor='#09142942'; d.shadowBlur=14; d.shadowOffsetY=6;
      d.fillStyle='#222'; d.fill(outline); d.restore();
      d.clip(outline);
    }
    d.drawImage(art,x,y,w,h);
    letter(d,t,name,number,tile);
    if(sleeve) {
      const wash=d.createLinearGradient(39,0,61,0);
      for(const [at,shade] of [[0,'#0006'],[.24,'#fff1'],[.6,'#0000'],[1,'#0006']]) wash.addColorStop(at,shade);
      d.fillStyle=wash; d.fillRect(x,y,w,h);
      d.fillStyle='#0003'; d.fillRect(41,70,18,.4);
      for(let i=42;i<58;i+=.45) d.fillRect(i,70,.1,7);
    }
  }
  // Coordinates for the four square Printful 388 ghost views. The files under
  // these transparent overlays always remain the original, unpersonalized photos.
  const views = {
    'Hoodie, front view': {front:[230,189,5.05,4.8,0],left:[366,245,3.65,4.52,-.025],right:[98,245,3.65,4.52,.025]},
    // Rear artwork registration measured on the 1200 px camera at (50%, 37%).
    'Hoodie, back view': {back:[232.6,203.7,4.89,4.94,0],left:[97,245,3.6,4.52,.025],right:[368,245,3.6,4.52,-.025]},
    'Hoodie, left sleeve profile': {left:[346,231,4.45,4.55,-.045]},
    'Hoodie, right sleeve profile': {right:[344,232,4.45,4.55,-.035]}
  };
  const control=(label,fn)=>{
    const b=document.createElement('button');
    b.type='button'; b.textContent=label; b.onclick=fn;
    return b;
  };
  function hoodiePhotos(box,inputs,signal) {
    const section=box.closest('.shopify-section, dialog')||box.closest('main');
    if(!section) return ()=>{};
    const layers=Array.from(box.querySelectorAll('ss-aop-preview'),el=>{
      const side=el.dataset.panel,t=JSON.parse(el.dataset.letter);
      const input=inputs.find(i=>i.name==='properties['+titles[side]+' name]');
      const num=side==='back'?inputs.find(i=>i.name==='properties[Back number]'):null;
      return {side,t,input,num};
    }).filter(l=>l.input);
    if(!layers.length) return ()=>{};
    let gallery,photos=[],mode='sample',lastField,inkReady=false,focusView=false;
    const hasEntry=()=>inputs.some(i=>i.value.trim());
    const row=document.createElement('div');
    row.className='ss-hoodie-tabs';row.role='group';row.setAttribute('aria-label','Hoodie preview');
    const sample=control('Sample names',()=>{
      mode=hasEntry()?'typed':'sample';draw();
      const active=gallery?.slideshow?.current;
      if(Number.isInteger(active)&&!gallery.querySelectorAll('slideshow-slide')[active]?.querySelector('.ss-aop-ink:not([hidden])')) selectView(lastField);
    });
    const plain=control(layers.some(l=>l.num)?'Base hoodie':'Without names',()=>{mode='plain';draw();});
    row.append(sample,plain);
    const jump=control('View on hoodie',()=>{
      mode=hasEntry()?'typed':'sample';
      draw();
      selectView(lastField);
      gallery?.scrollIntoView({block:'center',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
    });
    jump.className='ss-hoodie-view';
    function selectView(input){
      let side=layers.find(l=>input && (l.input===input||l.num===input))?.side;
      if(mode==='typed'){
        const filled=layers.filter(l=>l.input.value.trim()||l.num?.value.trim());
        if(!filled.some(l=>l.side===side))side=filled[0]?.side;
        if(['left','right'].includes(side)&&filled.filter(l=>['left','right'].includes(l.side)).length===2)side='front';
      }
      const photo=photos.find(p=>side?(p.map[side] && (!['left','right'].includes(side)||Object.keys(p.map).length===1)):layers.some(l=>p.map[l.side]));
      if(!photo) return;
      const slide=photo.img.closest('slideshow-slide');
      const index=Array.from(gallery.querySelectorAll('slideshow-slide')).indexOf(slide);
      if(index>=0) gallery.slideshow?.select?.(index,undefined,{animate:false});
    }
    function draw(){
      const typed=hasEntry();
      sample.textContent=typed?'Your preview':layers.some(l=>l.num)?'Sample lettering':'Sample names';
      sample.setAttribute('aria-pressed',String(mode!=='plain'));
      plain.setAttribute('aria-pressed',String(mode==='plain'));
      photos.forEach(({c,map,img})=>{
        const ctx=c.getContext('2d');
        ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,c.width,c.height);
        const shown=[];
        for(const l of layers){
          const pose=map[l.side];
          if(!pose||!l.ready||mode==='plain') continue;
          // Example strings are drawn only, never stored in inputs or order data.
          const name=mode==='sample'?'SMITH':l.input.value.trim();
          const number=mode==='sample'&&l.num?'07':l.num?.value.trim()||'';
          if(!name&&!number) continue;
          const [x,y,sx,sy,a]=pose;
          ctx.save();ctx.scale(c.width/460,c.height/460);
          if(l.side==='back'){
            // Occlude high lettering under the folded hood on the rear photo.
            ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(149,0);ctx.lineTo(149,62);
            ctx.bezierCurveTo(183,81,210,113,230,113);
            ctx.bezierCurveTo(253,113,278,81,314,62);
            ctx.lineTo(314,0);ctx.lineTo(460,0);ctx.lineTo(460,460);ctx.lineTo(0,460);ctx.clip();
          }
          ctx.translate(x,y);ctx.rotate(a);ctx.scale(sx,sy);
          ctx.translate(-50,['front','back'].includes(l.side)?-37:-41);
          ctx.globalAlpha=.97;
          letter(ctx,l.t,name,number,l.tile);
          ctx.restore();shown.push(titles[l.side]+' '+[name,number].join(' ').trim());
        }
        c.hidden=!shown.length;
        if(shown.length) c.setAttribute('aria-label',(mode==='sample'?'Sample. ':'')+shown.join(', '));
      });
    }
    function syncGallery(){
      const next=section.querySelector('media-gallery');
      if(next===gallery)return;
      gallery=next;
      photos=[];
      if(!gallery)return;
      gallery.querySelectorAll('.product-media > img.product-media__image').forEach(img=>{
        const map=views[img.alt];
        if(!map||!layers.some(l=>map[l.side]))return;
        const c=canvas(1080,1080);c.className='ss-aop-ink';c.role='img';
        const fit=getComputedStyle(img);
        c.style.objectFit=fit.objectFit;c.style.objectPosition=fit.objectPosition;
        img.parentElement.classList.add('ss-aop-photo');
        img.after(c);photos.push({img,c,map});
      });
      if(!photos.length)return;
      gallery.prepend(row);
      box.querySelector('ss-hoodie-review').prepend(jump);
      row.hidden=jump.hidden=!inkReady;
      draw();
      if(!focusView&&layers.length===1&&layers[0].side==='back'){
        focusView=true;
        customElements.whenDefined('media-gallery').then(()=>requestAnimationFrame(()=>selectView()));
      }
    }
    syncGallery();
    const changes=new MutationObserver(syncGallery);
    changes.observe(section,{childList:true,subtree:true});
    signal.addEventListener('abort',()=>{
      changes.disconnect();row.remove();jump.remove();photos.forEach(({c})=>c.remove());
    },{once:true});
    layers.forEach(async l=>{
      try{
        const camo=l.t.badgeTile||(l.t.fill==='duck'?1:l.t.fill==='woodland'?6:0);
        [l.tile]=await Promise.all([camo?image('/apps/ss/pro-builder-assets/designs/file/camo_duck_'+camo+'.png'):null,font(l.t.font||'anton'),loadDesign(l.t)]);
        if(signal.aborted)return;
        l.ready=inkReady=true;
        row.hidden=jump.hidden=false;draw();
      } catch { /* Leave the original photo if the approved font is unavailable. */ }
    });
    mode=hasEntry()?'typed':'sample';
    return input=>{
      lastField=input;
      mode=hasEntry()?'typed':'plain';
      draw();
    };
  }

  class HoodieReview extends HTMLElement {
    connectedCallback(){
      queueMicrotask(()=>{
        if(!this.isConnected||this.controller)return;
        const box=this.closest('fieldset'), form=this.closest('form');
        if(!box||!form)return;
        this.controller=new AbortController();
        const signal=this.controller.signal;
        const inputs=Array.from(box.querySelectorAll('input[name^="properties["]'));
        const modal=document.createElement('dialog');
        modal.className='ss-aop-choice';modal.setAttribute('aria-label','Confirm personalization');
        const title=document.createElement('strong'),body=document.createElement('p');
        let resume=null,missing=[],approved='';
        const fingerprint=()=>JSON.stringify(inputs.map(i=>i.value.trim()));
        const fill=control('Add personalization',()=>{
          modal.close();missing[0]?.focus();
        });
        fill.className='ss-fill';
        const skip=control('Continue without',()=>{
          modal.close();
          if(missing.some(i=>i.required))return;
          approved=fingerprint();
          gate();
          if(resume)resume();
        });
        modal.append(title,body,fill,skip);
        this.replaceChildren(modal);
        const missingFields=()=>inputs.filter(i=>!i.value.trim());
        function gate(){
          for(const i of inputs) i.setCustomValidity(i.required&&!i.value.trim()?'Please fill in this required field.':'');
          const held=(missingFields().length>0 && approved!==fingerprint()) || inputs.some(i=>!i.validity.valid);
          box.toggleAttribute('data-review-needed',held);
        }
        function review(next){
          gate();
          const bad=inputs.find(i=>!i.validity.valid);
          if(bad){bad.focus();bad.reportValidity();return false;}
          missing=missingFields();
          if(!missing.length||approved===fingerprint())return true;
          if(modal.open)return false;
          const names=missing.map(i=>i.name.slice(11,-1).toLowerCase());
          const everything=missing.length===inputs.length;
          title.textContent=everything?'Skip personalization?':missing.length===1?'Leave the '+names[0]+' blank?':'Leave these fields blank?';
          body.textContent=everything?(box.dataset.panelModel?'Your item':'Your hoodie')+' will have the original artwork. Sample names and numbers won’t print.':
            (missing.length===1?'':'Blank fields include '+names.join(', ')+'. ')+'Only the details you entered will print with the original artwork.';
          fill.textContent=missing.length===1?'Add '+names[0]:'Add personalization';
          skip.textContent=everything?'Continue without personalization':'Keep blank and continue';
          resume=next;modal.showModal();return false;
        }
        function stop(e){e.preventDefault();e.stopImmediatePropagation();}
        const inForm=e=>e.target===form||form.contains(e.target);
        // Capture before the theme's delegated Add to cart and accelerated actions.
        window.addEventListener('submit',e=>{
          if(e.target!==form)return;
          const submitter=e.submitter;
          if(!review(()=>form.requestSubmit(submitter?.form===form?submitter:undefined)))stop(e);
          else {approved='';queueMicrotask(gate);}
        },{capture:true,signal});
        window.addEventListener('click',e=>{
          if(!inForm(e))return;
          const submitter=e.target.closest('button[type=submit],input[type=submit]');
          if(submitter&&!submitter.disabled&&!review(()=>submitter.isConnected?submitter.click():form.requestSubmit()))stop(e);
        },{capture:true,signal});
        function payments(){
          const pay=form.querySelector('.accelerated-checkout-block');
          if(!pay||pay.querySelector('.ss-check-pay')||!pay.querySelector('.shopify-payment-button, shopify-accelerated-checkout'))return;
          const b=control('Buy it now',()=>{
            const reveal=()=>{
              gate();pay.scrollIntoView({block:'nearest'});
              pay.querySelector('button:not(.ss-check-pay),shopify-accelerated-checkout')?.focus();
            };
            if(review(reveal))reveal();
          });
          b.className='button ss-check-pay';
          pay.append(b);
        }
        const watch=new MutationObserver(payments);
        watch.observe(form,{childList:true,subtree:true});
        signal.addEventListener('abort',()=>watch.disconnect(),{once:true});
        gate();payments();
        const update=box.dataset.panelModel?panelSamples(box,inputs):hoodiePhotos(box,inputs,signal);
        for(const i of inputs){
          const changed=()=>{approved='';gate();update(i);};
          i.addEventListener('input',changed,{signal});
          i.addEventListener('change',changed,{signal});
        }
        form.addEventListener('reset',()=>requestAnimationFrame(()=>{approved='';gate();update();}),{signal});
        window.addEventListener('pageshow',()=>{gate();if(inputs.some(i=>i.value))update();},{signal});
      });
    }
    disconnectedCallback(){this.controller?.abort();this.controller=null;}
  }
  customElements.define('ss-hoodie-review',HoodieReview);

  class PanelPreview extends HTMLElement {
    connectedCallback() {
      if(this.mounted) return;
      // Also works when the theme inserts a new product form after page load.
      queueMicrotask(()=>{
        if(!this.isConnected || this.mounted) return;
        const box=this.closest('fieldset'), side=this.dataset.panel;
        const panel=!!box?.dataset.panelModel;
        if(!box?.dataset.previewBase || (!panel&&!Object.hasOwn(boxes,side))) return;
        const key=panel?this.dataset.title:titles[side];
        const field=box.querySelector('input[name="properties['+key+' name]"]');
        const number=panel||side==='back'?box.querySelector('input[name="properties['+key+' number]"]'):null;
        if(!field&&!number) return;
        this.mounted=true;
        const button=document.createElement('button');
        button.className='ss-panel-open'; button.type='button';
        button.setAttribute('aria-label','Enlarge '+key.toLowerCase()+' preview');
        button.setAttribute('aria-haspopup','dialog');
        const mini=canvas(1,1), big=canvas(1,1);
        const dialog=document.createElement('dialog');
        dialog.setAttribute('aria-label',key+' preview');
        dialog.innerHTML='<header><strong></strong><button type="button">Done</button></header><p>Approximate placement · Check spelling before ordering.</p>';
        dialog.querySelector('strong').textContent=key+' preview';
        dialog.querySelector('button').onclick=()=>dialog.close();
        dialog.onclick=e=>{if(e.target===dialog) dialog.close();};
        dialog.querySelector('p').before(big);
        this.replaceChildren(button,dialog);
        let art,tile,t;
        const redraw=()=>{
          if(!art) return;
          const example=panel&&box.hasAttribute('data-examples');
          const name=example&&field?'SMITH':field?.value.trim()||'';
          const digits=example&&number?'07':number?.value.trim()||'';
          const words=[name,digits].filter(Boolean).join(' ');
          for(const c of dialog.open?[mini,big]:[mini]) {
            if(panel)panelDetail(c,art,t,tile,name,digits,c===big,box.dataset.panelModel);
            else paint(c,side,t,art,tile,name,digits,c===big);
            c.setAttribute('aria-label',key+' preview, '+(words||'no personalization'));
          }
        };
        const load=async()=>{
          button.disabled=true; button.textContent='Loading preview…';
          try {
            t=JSON.parse(this.dataset.letter);
            button.style.aspectRatio=box.dataset.panelModel==='AOP458'?'26 / 20':t.mode==='both'?'60 / 72':
              ['down','up'].includes(t.direction)?'76 / 25':'1 / .48';
            const camo=t.badgeTile||(t.fill==='duck'?1:t.fill==='woodland'?6:0);
            [art,tile]=await Promise.all([image(box.dataset.previewBase+side+'.jpg?v=1'),
              camo?image('/apps/ss/pro-builder-assets/designs/file/camo_duck_'+camo+'.png'):null,
              font(t.font||'anton'),loadDesign(t)]);
            if(panel)button.style.aspectRatio='auto';
            redraw();
            button.innerHTML='<span aria-hidden="true"><svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="10" cy="10" r="7"/><path d="m15 15 6 6M6 10h8M10 6v8"/></svg></span>';
            button.setAttribute('aria-label','Enlarge '+key.toLowerCase()+' preview');
            button.prepend(mini);
            button.onclick=()=>{dialog.showModal(); redraw();};
          } catch {
            button.style.aspectRatio='auto';
            art=null;
            button.textContent='Preview unavailable · Tap to retry';
            button.setAttribute('aria-label','Retry '+key.toLowerCase()+' preview');
            button.onclick=load;
          }
          button.disabled=false;
        };
        for(const input of [field,number].filter(Boolean)) {
          input.addEventListener('input',redraw);
          input.addEventListener('change',redraw);
        }
        this.redraw=redraw;
        (field||number).form?.addEventListener('reset',()=>requestAnimationFrame(redraw));
        load();
      });
    }
  }
  customElements.define('ss-aop-preview',PanelPreview);
})();
