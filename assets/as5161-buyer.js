(() => {
  if(customElements.get('ss-relax-review')) return;
  const root = '/apps/ss/admin/product-lab/all-over-bag/';
  const fonts = new Map();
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
  function letteringPeriod(fill){
    if(fill?.startsWith('camo_tile_'))return .62;
    if(fill?.endsWith('@large'))return 2.5/4.5;
    return fill?.startsWith('camo_')?(fill.includes('@')?.5:1/4.5):.4;
  }
  function letteringTile(fill){
    if(/^camo_tile_[a-z]+$/.test(fill))return '/apps/ss/admin/product-lab/all-over-bag/fill-'+fill.slice(10)+'.webp';
    fill=fill?.replace(/@large$/,'');
    if(fill==='camo_brushwood'||fill==='camo_nightwood')
      return '/apps/ss/admin/product-lab/all-over-bag/'+fill.slice(5)+'.png';
    const root='/apps/ss/pro-builder-assets/';
    if(fill==='duck'||fill==='woodland')return root+'designs/file/camo_duck_'+(fill==='duck'?1:6)+'.png';
    const match=/^camo_(regular|blue|pink|snow|duck_[1-8]|frozen_tree)(?:@(bold|drip|double))?$/.exec(fill);
    if(!match)return null;
    const [,name,style]=match;
    if(style==='drip'||style==='double')return root+'common/camo/'+style+'/'+name+'.png';
    if(name==='frozen_tree')return root+'common/camo/plain/frozen_tree.png';
    return root+'designs/file/camo_'+name+'.png';
  }
  const photos = new Map();
  function photo(url){
    if(!url)throw Error();
    if(!photos.has(url)) photos.set(url,image(url).catch(e=>{photos.delete(url);throw e}));
    return photos.get(url);
  }

  // Match text_print.order_png: fit the trimmed, rotated lettering inside the approved box.
  function lettering(s,text,tile){
    const c=canvas(1,1), ctx=c.getContext('2d'), face='250px Panel_'+s.font;
    ctx.font=face;
    const m=ctx.measureText(text), pad=s.edge==='none'?0:6;
    c.width=Math.max(1,Math.ceil(m.actualBoundingBoxLeft+m.actualBoundingBoxRight+2*pad));
    c.height=Math.max(1,Math.ceil(m.actualBoundingBoxAscent+m.actualBoundingBoxDescent+2*pad));
    const x=m.actualBoundingBoxLeft+pad,y=m.actualBoundingBoxAscent+pad;
    ctx.font=face;
    if(pad){
      const [r,g,b]=s.color.slice(1).match(/../g).map(v=>parseInt(v,16));
      ctx.strokeStyle=s.edge==='auto'?(r*.299+g*.587+b*.114>145?'#101725':'#fff'):s.edge;
      ctx.lineJoin='round';ctx.lineWidth=11;ctx.strokeText(text,x,y);
    }
    const h=s.height*10,w=Math.max(1,Math.round(Math.min(960,h*c.width/c.height)));
    ctx.fillStyle=s.color;
    if(tile){
      const paint=ctx.createPattern(tile,'repeat'), period=letteringPeriod(s.fill)*1000;
      paint.setTransform(new DOMMatrix().scale(period*c.width/w/tile.width,period*c.height/h/tile.height));
      ctx.fillStyle=paint;
    }else if(s.fill==='none')ctx.globalCompositeOperation='destination-out';
    ctx.fillText(text,x,y);
    const art=canvas(w,h), a=art.getContext('2d');
    a.drawImage(c,0,0,w,h);
    if(!s.arch)return art;
    const curved=canvas(w,h+120), b=curved.getContext('2d');
    for(let i=0;i<w;i++)b.drawImage(art,i,0,1,h,i,Math.round(120*(2*i/w-1)**2),1,h);
    return curved;
  }
  async function render(layer,text,color){
    const s=layer.style, url=letteringTile(s.fill);
    const [blank,tile]=await Promise.all([photo(layer.photos[color]),url?photo(url):null,font(s.font)]);
    const c=canvas(1000,1000), ctx=c.getContext('2d');
    ctx.drawImage(blank,0,0,1000,1000);
    const [x,y,w,h]=layer.bounds.map(p=>p*10);
    if(text){
      const art=lettering(s,text,tile), angle=s.angle+layer.turn, swap=angle%180!==0;
      ctx.translate(x+w/2,y+h/2);ctx.rotate(-angle*Math.PI/180);
      const scale=Math.min((swap?h:w)/art.width,(swap?w:h)/art.height);
      ctx.scale(scale,scale);ctx.drawImage(art,-art.width/2,-art.height/2);
    }
    const crop=layer.area.startsWith('sleeve')?Math.max(190,h*1.45):780;
    const left=Math.max(0,Math.min(1000-crop*34/44,x+w/2-crop*17/44));
    const top=Math.max(0,Math.min(1000-crop,y+h/2-crop/2));
    return {full:c,view:[left,top,crop*34/44,crop]};
  }
  function node(tag,value,cls){
    const el=document.createElement(tag);
    el.textContent=value;
    if(cls)el.className=cls;
    return el;
  }
  customElements.define('ss-relax-review',class extends HTMLElement{
    disconnectedCallback(){this.controller?.abort();this.querySelector('dialog')?.close()}
    connectedCallback(){
      this.controller?.abort();
      this.controller=new AbortController();
      const {signal}=this.controller;
      const form=this.closest('form'), dialog=this.querySelector('dialog');
      if(!form||!dialog)return;
      const variants=JSON.parse(this.querySelector('[data-options]').textContent);
      const variant=()=>variants.find(v=>v.id===form.elements.namedItem('id')?.value);
      const fields=Array.from(this.querySelectorAll('[data-label]'),row=>({
        label:row.dataset.label,input:row.querySelector('input'),button:row.querySelector('button'),thumb:row.querySelector('canvas')
      }));
      const status=this.querySelector('[role=status]');
      const update=async f=>{
        const ticket=f.ticket=Symbol();
        const color=variant()?.color, value=f.input.value.trim();
        f.full=null;
        if(!f.layer||!color){f.button.hidden=true;return}
        try{
          const {full,view}=await render(f.layer,value,color);
          if(signal.aborted||f.ticket!==ticket)return;
          const ctx=f.thumb.getContext('2d');
          ctx.clearRect(0,0,340,440);ctx.drawImage(full,...view,0,0,340,440);
          f.full=full;f.button.hidden=false;f.failed=false;
        }catch{
          if(signal.aborted||f.ticket!==ticket)return;
          f.failed=true;f.button.hidden=true;
        }
        status.textContent=fields.some(r=>r.failed)?'Preview unavailable. Check your text before adding to cart.':'Your text replaces the example in the photos.';
      };
      function action(label,fn){
        const b=node('button',label);
        b.type='button';b.onclick=fn;return b;
      }
      for(const f of fields){
        f.input.addEventListener('input',()=>update(f),{signal});
        f.button.addEventListener('click',()=>{
          if(!f.full)return;
          const actions=node('div','','relax-actions');
          actions.append(action('Done',()=>dialog.close()));
          dialog.replaceChildren(node('strong',f.label),node('p',f.input.value.trim()||'No print'),f.full,actions);
          dialog.showModal();
        },{signal});
      }
      if(fields.length){
        let color=variant()?.color;
        const check=()=>{
          if(color===variant()?.color)return;
          color=variant()?.color;
          fields.forEach(f=>{f.button.hidden=true;update(f)});
        };
        const observer=new MutationObserver(check);
        observer.observe(form,{subtree:true,attributeFilter:['value']});
        form.addEventListener('change',()=>requestAnimationFrame(check),{signal});
        signal.addEventListener('abort',()=>observer.disconnect());
        fetch(this.dataset.source,{signal}).then(r=>r.json()).then(data=>{
          if(signal.aborted)return;
          for(const f of fields){
            f.layer=data[f.label];
            if(!f.layer)throw Error();
            update(f);
          }
        }).catch(()=>{if(!signal.aborted)status.textContent='Preview unavailable. Check your text before adding to cart.'});
      }
      const find=key=>form.querySelector('[data-ss-pers-'+key+']');
      function snapshot(){
        const v=variant(), qty=form.elements.namedItem('quantity')?.value||'1';
        const rows=fields.map(f=>[f.label,f.input.value.trim()||'No print']);
        if(find('name')){
          const names=[find('name'),find('name2')].map(i=>i?.value.trim()).filter(Boolean);
          const number=find('number');
          rows.push(['Back',(names.join('\n')||'No name')+(number?' · '+(number.value.trim()?'#'+number.value.trim():'No number'):'')]);
        }
        return {v,qty,rows};
      }
      const review=submitter=>{
        if(!form.reportValidity()||dialog.open)return;
        const state=snapshot(),{v,qty,rows}=state;
        if(!v){
          dialog.replaceChildren(node('strong','Choose a color and size'),action('Edit',()=>dialog.close()));
          dialog.showModal();return;
        }
        dialog.replaceChildren(node('strong','Review your hoodie'),node('p',v.color+' · Size '+v.size+' · Qty '+qty+' · '+v.price+(Number(qty)>1?' each':'')));
        rows.forEach(([label,value],i)=>{
          const row=node('div','','relax-row'),detail=node('div','');
          detail.append(node('small',label),document.createTextNode('\n'+value));row.append(detail);
          const source=i<fields.length?(fields[i].full&&fields[i].thumb):find('canvas');
          if(source){
            const copy=canvas(source.width,source.height);
            copy.getContext('2d').drawImage(source,0,0);row.append(copy);
          }
          dialog.append(row);
        });
        const actions=node('div','','relax-actions');
        actions.append(action('Edit',()=>{dialog.close();(fields[0]?.input||find('name'))?.focus()}),
          action('Add to cart',()=>{
            if(!dialog.open)return;
            dialog.close();
            if(JSON.stringify(snapshot())!==JSON.stringify(state)){review(submitter);return}
            if(submitter?.disabled||!form.reportValidity())return;
            this.dataset.confirming='';
            try{form.requestSubmit(submitter?.form===form?submitter:undefined)}
            finally{delete this.dataset.confirming}
          }));
        dialog.append(actions);dialog.showModal();
      }
      const intercept=e=>{
        if(this.hasAttribute('data-confirming'))return;
        const click=e.type==='click', btn=click?e.target.closest?.('[type="submit"]'):e.submitter;
        if(click?btn?.form!==form:e.target!==form)return;
        e.preventDefault();e.stopImmediatePropagation();review(btn);
      };
      for(const type of ['click','submit'])window.addEventListener(type,intercept,{capture:true,signal});
    }
  });
})();
