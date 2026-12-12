// Draw on a reduced version of the approved artwork. Buyer text stays in this form.
(() => {
  if (customElements.get('ss-aop-preview')) return;
  const root = '/apps/ss/admin/product-lab/all-over-bag/';
  const fonts = new Map();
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
  function letter(ctx,t,name,number,tile) {
    const size=t.size, both=t.mode==='both';
    const [r,g,b]=t.color.slice(1).match(/../g).map(v=>parseInt(v,16));
    const edge=t.edge && t.edge!=='auto' ? t.edge : r*.299+g*.587+b*.114>145?'#101725':'#fff';
    ctx.save();
    ctx.translate(t.x,t.y);
    if(t.direction==='up'||t.direction==='down') ctx.rotate(t.direction==='up'?-Math.PI/2:Math.PI/2);
    function line(text,cy,w,h) {
      if (!text) return;
      const face='250px Panel_'+(t.font||'anton');
      ctx.font=face;
      const m=ctx.measureText(text);
      const width=m.actualBoundingBoxLeft+m.actualBoundingBoxRight;
      const height=m.actualBoundingBoxAscent+m.actualBoundingBoxDescent;
      const k=.91*Math.min(w/Math.max(1,width),h/Math.max(1,height));
      const x=m.actualBoundingBoxLeft-width/2, y=m.actualBoundingBoxAscent-height/2;
      ctx.save();
      ctx.translate(0,cy);
      ctx.scale(k,k);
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
        ctx.fillStyle=t.color;
        if(tile) {
          const pattern=ctx.createPattern(tile,'repeat');
          pattern.setTransform(new DOMMatrix().translate(-width/2-5.5,-height/2-5.5).scale(.4*size/k/tile.width));
          ctx.fillStyle=pattern;
        }
        ctx.fillText(text,x,y);
      }
      ctx.restore();
    }
    line(name,both?-size*.39:0,size,size*.18);
    if(both) line(number,size*.12,size*.94,size*.72);
    ctx.restore();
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
  class PanelPreview extends HTMLElement {
    connectedCallback() {
      if(this.mounted) return;
      // Also works when the theme inserts a new product form after page load.
      queueMicrotask(()=>{
        if(!this.isConnected || this.mounted) return;
        const box=this.closest('fieldset'), side=this.dataset.panel;
        if(!box?.dataset.previewBase || !Object.hasOwn(boxes,side)) return;
        const key=titles[side], field=box.querySelector('input[name="properties['+key+' name]"]');
        if(!field) return;
        this.mounted=true;
        const number=side==='back'?box.querySelector('input[name="properties[Back number]"]'):null;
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
          const name=field.value.trim(), digits=number?.value.trim()||'';
          const words=[name,digits].filter(Boolean).join(' ');
          for(const c of dialog.open?[mini,big]:[mini]) {
            paint(c,side,t,art,tile,name,digits,c===big);
            c.setAttribute('aria-label',key+' preview, '+(words||'no personalization'));
          }
        };
        const load=async()=>{
          button.disabled=true; button.textContent='Loading preview…';
          try {
            t=JSON.parse(this.dataset.letter);
            button.style.aspectRatio=t.mode==='both'?'60 / 72':
              ['down','up'].includes(t.direction)?'76 / 25':'1 / .48';
            const camo=t.fill==='duck'?1:t.fill==='woodland'?6:0;
            [art,tile]=await Promise.all([image(box.dataset.previewBase+side+'.jpg?v=1'),
              camo?image('/apps/ss/pro-builder-assets/designs/file/camo_duck_'+camo+'.png'):null,
              font(t.font||'anton')]);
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
        field.form?.addEventListener('reset',()=>requestAnimationFrame(redraw));
        load();
      });
    }
  }
  customElements.define('ss-aop-preview',PanelPreview);
})();
