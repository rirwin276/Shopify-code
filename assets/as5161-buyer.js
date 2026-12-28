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
  function lettering(s,text,tile,sleeve){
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
    // Only the personalized sleeve uses a uniform fit. The print renderer
    // scales the rise by the same factor as the visible outlined glyphs.
    const fit=sleeve?Math.min(1,960*c.height/(s.height*10*c.width)):1;
    const h=Math.max(1,Math.round(s.height*10*fit));
    const w=Math.max(1,Math.round(Math.min(960,s.height*10*fit*c.width/c.height)));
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
    const rise=Math.round(120*fit), curved=canvas(w,h+rise), b=curved.getContext('2d');
    for(let i=0;i<w;i++)b.drawImage(art,i,0,1,h,i,Math.round(rise*(2*i/w-1)**2),1,h);
    return curved;
  }
  function matchesArea(src,area,color){
    const slug=color.toLowerCase().replace(/[^a-z0-9]+/g,'_');
    return src.toLowerCase().replace(/%20/g,'_').replace(/[- .]/g,'_').includes('_'+area+'_'+slug+'_');
  }
  // Calibrated for the black Cultivator profile pair. Restrict projection
  // to these specific garment photos. Other media keep the usual layout.
  function modelInk(ctx,ink,left){
    if(!ink)return;
    const size=ctx.canvas.width;
    // Follow the sleeve's overall angle with a single rigid transform.
    // The print stays straight, including at thumbnail sizes.
    const dx=size*(left ? .017 : -.040),dy=size*.464;
    const length=Math.hypot(dx,dy),width=length*87/406;
    ctx.save();
    ctx.globalAlpha=.94;
    ctx.translate(size*(left ? .45225 : .54375),size*.475);
    ctx.rotate(-Math.atan2(dx,dy));
    ctx.imageSmoothingQuality='high';
    ctx.drawImage(ink,456.5,287,87,406,-width/2,-length/2,width,length);
    ctx.restore();
  }
  function sidePhoto(gallery,area,color){
    return [...gallery.querySelectorAll('img')].filter(img=>matchesArea(img.getAttribute('src')||'',area,color));
  }
  async function render(layer,text,color){
    const s=layer.style, url=letteringTile(s.fill);
    const sleeve=layer.area.startsWith('sleeve_');
    const [blank,tile]=await Promise.all([photo(layer.photos[color]),url?photo(url):null,font(s.font)]);
    const ink=canvas(1000,1000),ctx=ink.getContext('2d');
    const [x,y,w,h]=layer.bounds.map(p=>p*10);
    let fitInfo=null;
    if(text){
      const art=lettering(s,text,tile,sleeve), angle=s.angle+layer.turn, swap=angle%180!==0;
      // Read the actual sample width and remaining sleeve length in print
      // coordinates. Extend downward without moving the approved top edge.
      let length=layer.box?.[1], height=h;
      if(sleeve&&swap&&layer.sleeveFit&&text!==layer.example){
        const [target,available]=layer.sleeveFit;
        length=Math.max(length,Math.min(available,Math.round(target*art.width/art.height)));
        height=h*length/layer.box[1];
      }
      ctx.translate(x+w/2,y+height/2);ctx.rotate(-angle*Math.PI/180);
      let scale=Math.min((swap?h:w)/art.width,(swap?w:h)/art.height);
      if(sleeve&&layer.box){
        const bw=layer.box[0],bh=length;
        const ax=swap?art.height:art.width,ay=swap?art.width:art.height;
        const factor=Math.min(bw/ax,bh/ay);
        const iw=Math.max(1,Math.round(ax*factor)),ih=Math.max(1,Math.round(ay*factor));
        if(!swap){
          const sample=lettering(s,layer.example,tile,true);
          const target=Math.min(bh,Math.round(sample.height*bw/sample.width));
          fitInfo={limit:bw,used:iw,height:ih,reduced:text!==layer.example&&ih<target-1};
        }
        if(swap&&layer.sleeveFit){
          const [target,limit]=layer.sleeveFit;
          const reduced=text!==layer.example&&Math.round(target*ay/ax)>limit&&iw<target;
          fitInfo={limit,used:ih,height:iw,reduced};
        }
        ctx.rotate(angle*Math.PI/180);
        ctx.translate(((bw-iw)%2)*-.5*w/bw,((bh-ih)%2)*-.5*height/bh);
        ctx.rotate(-angle*Math.PI/180);
        scale=Math.min(iw*w/bw/ax,ih*height/bh/ay);
      }
      ctx.scale(scale,scale);ctx.drawImage(art,-art.width/2,-art.height/2);
    }
    const c=canvas(1000,1000),flat=c.getContext('2d');
    flat.drawImage(blank,0,0,1000,1000);flat.drawImage(ink,0,0);
    if(sleeve)return {full:c,ink,view:layer.photos[color].includes('/arm1661/')?[360,210,280,560]:[250,0,500,1000],fitInfo};
    const crop=780;
    const left=Math.max(0,Math.min(1000-crop*34/44,x+w/2-crop*17/44));
    const top=Math.max(0,Math.min(1000-crop,y+h/2-crop/2));
    return {full:c,ink,view:[left,top,crop*34/44,crop]};
  }
  function node(tag,value,cls){
    const el=document.createElement(tag);
    el.textContent=value;
    if(cls)el.className=cls;
    return el;
  }
  // Sleeve placement coordinates use 150 units per inch, even on 300 DPI files.
  const inches=units=>(units/150).toFixed(2)+'″';
  function fitNotice(f,info,typed){
    const el=f.notice;
    if(!el)return;
    el.hidden=!info;
    f.caption='';
    if(!info)return;
    const limit=inches(info.limit);
    const short=typed&&info.reduced;
    const title=!typed?'Sleeve print limit · '+limit:short?'Smaller letters to fit '+limit:'Full height · '+inches(info.used)+' of '+limit;
    const message=short?'Letter height reduced to about '+inches(info.height)+'. Shorten the text for taller letters.':'Letters shrink only when the text exceeds this limit.';
    el.classList.toggle('reduced',short);
    el.style.setProperty('--used',(typed?Math.min(100,100*info.used/info.limit):0)+'%');
    el.replaceChildren(node('b',title),document.createTextNode(message));
    f.caption=title+(typed?' · Approx. '+inches(info.height)+' tall':'');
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
        notice:row.querySelector('[data-fit-note]'),label:row.dataset.label,input:row.querySelector('input'),button:row.querySelector('button'),thumb:row.querySelector('canvas')
      }));
      const status=this.querySelector('fieldset > [role=status]');
      const tri=this.hasAttribute('data-tri'), tee=this.dataset.tee;
      const section=this.closest('.shopify-section')||document;
      const gallery=()=>section.querySelector('media-gallery');
      const areas=tee==='arm766'?['front','sleeve_left','sleeve_right']:['front','back','sleeve_left','sleeve_right'].slice(0,tee==='tee732'?1:['tee307','tee489'].includes(tee)?2:4);
      const assets=JSON.parse(this.querySelector('[data-views]')?.textContent||'[]');
      const back=form.querySelector('[data-ss-pers-canvas]');
      const overlays=new Map();
      let bases,baseColor,version=0,frame,views,backInk=back?.relaxInk,chosen;
      const clear=()=>{
        for(const [img,{overlay,opacity,host,position}] of overlays){
          overlay.remove();img.style.opacity=opacity;host.style.position=position;
        }
        overlays.clear();
      };
      signal.addEventListener('abort',()=>{clear();cancelAnimationFrame(frame)});
      function syncGallery(){
        const g=gallery();
        if(!g||!views||!baseColor)return;
        for(const [img,item] of overlays){
          if(!g.contains(img)){item.overlay.remove();overlays.delete(img)}
        }
        areas.forEach((area,i)=>{
          const matches=sidePhoto(g,area,baseColor);
          const models=tee==='arm1661'&&baseColor==='Black'&&area.startsWith('sleeve_')
            ? [...g.querySelectorAll('img')].filter(img=>(img.getAttribute('src')||'').includes('cultivator-model-v1-'+area.slice(7)+'-black'))
            : [];
          const field=models.length&&fields.find(f=>f.layer?.area===area);
          for(const img of [...matches,...models]){
            const onModel=models.includes(img);
            let item=overlays.get(img);
            if(!item){
              const host=img.parentElement,small=!img.closest('.product-media');
              const overlay=canvas(small?184:1000,small?184:1000);
              overlay.setAttribute('aria-hidden','true');
              item={overlay,host,opacity:img.style.opacity,position:host.style.position};
              if(getComputedStyle(host).position==='static')host.style.position='relative';
              overlay.style.cssText='position:absolute;inset:0;width:100%;height:100%;pointer-events:none;object-fit:'+getComputedStyle(img).objectFit;
              overlay.dataset.relaxView=area;
              if(!onModel)img.style.opacity='0';
              host.append(overlay);overlays.set(img,item);
            }
            const c=item.overlay,ctx=c.getContext('2d');
            ctx.clearRect(0,0,c.width,c.height);
            if(onModel){modelInk(ctx,field?.ink,area==='sleeve_left');continue}
            ctx.drawImage(views[i],0,0,c.width,c.height);
          }
          if(chosen===area){
            const targets=models.length?models:matches;
            const index=[...g.querySelectorAll('slideshow-slide')].findIndex(slide=>targets.some(img=>slide.contains(img)));
            if(index>=0&&g.slideshow?.current!==index&&typeof g.slideshow?.select==='function')g.slideshow.select(index,undefined,{animate:false});
          }
        });
        chosen=null;
      }
      function compose(){
        if(signal.aborted||!bases||!window.ss5161Compose)return;
        const layers=areas.map(area=>fields.find(f=>f.layer?.area===area)?.ink);
        if(backInk)layers[1]=backInk;
        try{views=window.ss5161Compose(bases,layers,views,tri,tee)}
        catch{
          clear();
          if(status)status.textContent='Combined preview unavailable. Check each print below.';
          return;
        }
        for(const f of fields){
          if(!f.ink)continue;
          f.full=views[areas.indexOf(f.layer.area)];
          const ctx=f.thumb.getContext('2d');
          ctx.clearRect(0,0,f.thumb.width,f.thumb.height);
          ctx.drawImage(f.full,...f.view,0,0,f.thumb.width,f.thumb.height);
        }
        if(back){
          const ctx=back.getContext('2d');
          ctx.clearRect(0,0,back.width,back.height);ctx.drawImage(views[1],0,0,back.width,back.height);
        }
        syncGallery();
      }
      const queue=()=>{cancelAnimationFrame(frame);frame=requestAnimationFrame(compose)};
      function message(){
        if(status)status.textContent=fields.some(r=>r.failed)?'Preview unavailable. Check your text before ordering.':
          !bases?'Loading previews…':'Your preview updates as you type.';
      }
      const mapURL='https://printfulautomation-production.up.railway.app/editor/pro-shirt/'+(tee||(tri?'tri3413':'as5161'))+'/mockups-public';
      // The back lettering widget also needs this public color map.
      // Share only an identical URL on the same form, in either script order.
      function getMap(){
        const cache=form.ssPublicMockups??=new Map();
        if(!cache.has(mapURL))cache.set(mapURL,fetch(mapURL).then(r=>{
          if(!r.ok)throw Error();
          return r.json();
        }).catch(error=>{cache.delete(mapURL);throw error}));
        return cache.get(mapURL);
      }
      async function prepare(){
        const color=variant()?.color;
        if(signal.aborted)return;
        if(!color){version++;baseColor=null;clear();views=bases=null;return}
        if(baseColor===color){queue();return}
        baseColor=color;const current=++version;
        clear();views=bases=null;message();
        try{
          const map=await getMap();
          if(current!==version||signal.aborted)return;
          const ready=await Promise.all(areas.map(async area=>{
            const img=gallery()&&sidePhoto(gallery(),area,color)[0];
            const original=assets.find(u=>matchesArea(u,area,color))||img?.src;
            const src=original?new URL(original,location.href):null;
            if(src)src.searchParams.set('width','1000');
            const [bg,base]=await Promise.all([photo(map[area][color]),src?photo(src.href):null]);
            const blank=canvas(1000,1000);
            blank.getContext('2d').drawImage(bg,0,0,1000,1000);
            return {photo:base,blank};
          }));
          if(current!==version||signal.aborted)return;
          bases=ready;message();queue();
        }catch{
          if(current!==version||signal.aborted)return;
          baseColor=null;
          if(status)status.textContent='Full preview unavailable. Check each entry before ordering.';
        }
      }
      if(back)back.addEventListener('relax-ink',()=>{
        backInk=back.relaxInk;
        if(document.activeElement?.matches('[data-ss-pers-name],[data-ss-pers-name2],[data-ss-pers-number]'))chosen='back';
        queue();
      },{signal});
      const changes=new MutationObserver(records=>{
        if(records.some(record=>[...record.addedNodes].some(n=>n.matches?.('media-gallery,img')||n.querySelector?.('media-gallery'))))syncGallery();
      });
      changes.observe(section,{childList:true,subtree:true});
      signal.addEventListener('abort',()=>changes.disconnect());
      prepare();
      for(const f of fields)f.input.ssProof=async(value,color)=>{
        const {full,view}=await render(f.layer,value(f.input),color||variant()?.color);
        const proof=canvas(view[2],view[3]);
        proof.getContext('2d').drawImage(full,...view,0,0,proof.width,proof.height);
        return proof;
      };
      const update=async (f,select=false)=>{
        const ticket=f.ticket=Symbol();
        const color=variant()?.color, value=f.input.value.trim();
        f.full=null;f.ink=null;
        if(!f.layer||!color){fitNotice(f,null);f.button.hidden=true;return}
        try{
          const sleeve=f.layer.area.startsWith('sleeve_');
          const sample=sleeve?(f.layer.example||'NAME'):'';
          const {full,view,fitInfo,ink}=await render(f.layer,value||(!f.input.required&&f.edited?'':sample),color);
          if(signal.aborted||f.ticket!==ticket)return;
          const ctx=f.thumb.getContext('2d');
          f.thumb.width=sleeve?500:340;f.thumb.height=sleeve?1000:440;
          ctx.drawImage(full,...view,0,0,f.thumb.width,f.thumb.height);
          fitNotice(f,fitInfo,!!value);
          f.full=full;f.button.hidden=false;f.failed=false;
          f.ink=ink;f.view=view;
          if(select||document.activeElement===f.input)chosen=f.layer.area;
          queue();
        }catch{
          if(signal.aborted||f.ticket!==ticket)return;
          f.ink=null;queue();fitNotice(f,null);f.failed=true;f.button.hidden=true;
        }
        message();
      };
      function action(label,fn){
        const b=node('button',label);
        b.type='button';b.onclick=fn;return b;
      }
      for(const f of fields){
        f.input.addEventListener('input',e=>{f.edited=true;update(f,e.isTrusted)},{signal});
        f.button.addEventListener('click',()=>{
          if(!f.full)return;
          const actions=node('div','','relax-actions');
          actions.append(action('Done',()=>dialog.close()));
          const sleeve=f.layer.area.startsWith('sleeve_');
          const large=canvas(f.thumb.width,f.thumb.height);
          large.getContext('2d').drawImage(f.thumb,0,0);
          dialog.replaceChildren(node('strong',f.label),node('p',f.input.value.trim()||(sleeve?'Example · '+(f.layer.example||'NAME'):'No print')),sleeve?large:f.full,actions);
          if(f.caption)actions.before(node("small",f.caption,"relax-caption"));
          dialog.showModal();
        },{signal});
      }
      {
        let id=variant()?.id;
        const check=()=>{
          if(id===variant()?.id)return;
          id=variant()?.id;
          if(baseColor&&baseColor===variant()?.color)return;
          prepare();fields.forEach(f=>{f.button.hidden=true;update(f)});
        };
        const observer=new MutationObserver(check);
        observer.observe(form,{subtree:true,attributeFilter:['value']});
        form.addEventListener('change',()=>requestAnimationFrame(check),{signal});
        signal.addEventListener('abort',()=>observer.disconnect());
        if(fields.length)fetch(this.dataset.source,{signal}).then(r=>r.json()).then(data=>{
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
        compose();
        const state=snapshot(),{v,qty,rows}=state;
        if(!v){
          dialog.replaceChildren(node('strong','Choose a color and size'),action('Edit',()=>dialog.close()));
          dialog.showModal();return;
        }
        dialog.replaceChildren(node('strong','Review your design'),node('p',v.color+' · Size '+v.size+' · Qty '+qty+' · '+v.price+(Number(qty)>1?' each':'')));
        rows.forEach(([label,value],i)=>{
          const row=node('div','','relax-row'),detail=node('div','');
          detail.append(node('small',label),document.createTextNode('\n'+value));row.append(detail);
          if(fields[i]?.full&&fields[i].caption&&fields[i].input.value.trim()){
            detail.append(node('small',fields[i].caption,'relax-caption'));
          }
          const source=i<fields.length?(fields[i].input.value.trim()&&fields[i].full&&fields[i].thumb):find('canvas');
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
