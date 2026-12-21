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
  // Curve the finished glyphs, including their edges and any patterned fill.
  // Render vertically displaced columns to a single texture before scaling it
  // onto the thumbnail or the angled product photo, avoiding gaps at zoom.
  function curvedName(ctx,line,name,size,y,high,bend) {
    if(!name)return;
    const m=ctx.getTransform();
    const px=Math.min(2048,Math.max(480,Math.ceil(2*size*Math.hypot(m.a,m.b))));
    const h=Math.ceil((high+.04)*px), rise=bend*px;
    const flat=canvas(px,h),g=flat.getContext('2d');
    g.translate(px/2,h/2);g.scale(px/size,px/size);
    const span=Math.max(1,line(name,0,size*.96,size*high,false,g,0,true)*px/size);
    const arch=canvas(px,h+Math.ceil(rise)),out=arch.getContext('2d');
    for(let i=0;i<px;i++){
      const u=Math.min(1,Math.abs(2*(i+.5)-px)/span);
      out.drawImage(flat,i,0,1,h,i,Math.round(rise*u*u),1,h);
    }
    const height=arch.height*size/px;
    ctx.drawImage(arch,-size/2,y-height/2,size,height);
    arch.width=flat.width=1;
  }
  // Prior curved pairs used Bold Block by default. Save an explicit font on
  // newly edited arcs so the buyer preview and printer honor later choices.
  function jerseyArcFace(t){
    const face=t.font||'anton';
    return t.mode==='both' && t.curve==='arch' && t.linePct && !t.teamArc && !t.teamDigits && face==='anton'?'sport_tech':face;
  }

  // Keep this geometry in sync with _jersey_arc in lettering.py. Rotate each
  // letter on a circular baseline and fill the whole mark with one fabric swatch.
  function jerseyArc(ctx,t,name,number,size,edge,tile,prefix){
    if(!name&&!number)return;
    const tx=ctx.getTransform(),px=Math.min(2048,Math.max(512,Math.ceil(2*size*Math.hypot(tx.a,tx.b))));
    const art=canvas(px,px),mask=canvas(px,px),rim=art.getContext('2d'),ink=mask.getContext('2d');
    const high=(t.linePct||21)*.0085,stroke=edge==='none'?0:13;
    rim.fillStyle=rim.strokeStyle=edge==='none'?'transparent':edge;
    ink.fillStyle='#fff';
    if(name){
      ink.font=rim.font='512px '+prefix+jerseyArcFace(t);
      const glyphs=Array.from(name.trim(),ch=>({ch,m:ink.measureText(ch)}));
      const top=Math.max(ink.measureText('H').actualBoundingBoxAscent,...glyphs.map(({m})=>m.actualBoundingBoxAscent))+stroke;
      const bottom=Math.max(0,...glyphs.map(({m})=>m.actualBoundingBoxDescent))+stroke;
      const height=Math.max(1,top+bottom),gap=Math.max(.014,.077-.005*glyphs.length);
      const widths=glyphs.map(({ch,m})=>ch===' '?.31:(m.actualBoundingBoxLeft+m.actualBoundingBoxRight+2*stroke)/height);
      const span=widths.reduce((a,b)=>a+b,0),spaces=gap*(widths.length-1);
      const scale=Math.min(high*1.16,(.895-spaces)/Math.max(.001,span));
      let cursor=-(span*scale+spaces)/2;
      rim.lineJoin='round';rim.lineWidth=2*stroke;
      glyphs.forEach(({ch,m},i)=>{
        const width=widths[i]*scale,angle=(cursor+width/2)/.84;
        cursor+=width+gap;
        if(ch===' ')return;
        for(const d of stroke?[ink,rim]:[ink]){
          d.save();
          d.translate(px*(.5+.84*Math.sin(angle)),px*(.02+(t.teamDigits?(.238-high)*.75:0)+high/2+.84*(1-Math.cos(angle))));
          d.rotate(angle);d.scale(px*scale/height,px*high/height);
          const x=(m.actualBoundingBoxLeft-m.actualBoundingBoxRight)/2,y=(top-bottom)/2;
          if(d===rim)d.strokeText(ch,x,y);
          d.fillText(ch,x,y);d.restore();
        }
      });
    }
    if(t.teamDigits&&number){
      // Tight outer ink bounds keep the font's actual 1, 7 and 0 aligned.
      // Reserve an independent number row across all name heights.
      ink.font=rim.font='512px '+prefix+jerseyArcFace(t);
      const gap=.045,cap=.58,max=number.length===3?.27:t.teamTall?.425:.335;
      const digits=Array.from(number,ch=>{
        const m=ink.measureText(ch);
        const w=m.actualBoundingBoxLeft+m.actualBoundingBoxRight+2*stroke;
        const h=m.actualBoundingBoxAscent+m.actualBoundingBoxDescent+2*stroke;
        return {ch,m,w,h,width:Math.min(max,Math.max(.16,(t.teamTall?.928:cap)*w/h))};
      });
      let left=(1-digits.reduce((n,d)=>n+d.width,0)-gap*(digits.length-1))/2;
      rim.lineJoin='round';rim.lineWidth=2*stroke;
      for(const {ch,m,w,h,width} of digits){
        for(const d of stroke?[ink,rim]:[ink]){
          d.save();
          d.translate(px*(left+width/2),px*(.395+cap/2));
          d.scale(px*width/w,px*cap/h);
          const x=(m.actualBoundingBoxLeft-m.actualBoundingBoxRight)/2;
          const y=(m.actualBoundingBoxAscent-m.actualBoundingBoxDescent)/2;
          if(d===rim)d.strokeText(ch,x,y);
          d.fillText(ch,x,y);d.restore();
        }
        left+=width+gap;
      }
    }else if(number){
      const segments=[[0,0,100,32],[0,0,32,110],[68,0,100,110],[0,79,100,111],[0,79,32,190],
        [68,79,100,190],[0,158,100,190],[15,0,66,32],[34,0,66,190],[6,158,94,190]];
      const forms=['012456','789','02346','02356','1235','01356','013456','','0123456','012356'];
      const dh=Math.min(.58,.765-high),dw=number.length<=2?Math.min(.28,dh*.48):.255,gap=.074;
      const total=number.length*(dw+gap)-gap;
      Array.from(number).forEach((digit,i)=>{
        const left=.5-total/2+i*(dw+gap);
        if(digit==='7'){
          for(const d of stroke?[ink,rim]:[ink]){
            d.beginPath();
            for(const [u,v] of [[0,0],[1,0],[1,32],[.47,190],[.13,190],[.66,32],[0,32]])
              d.lineTo(px*(left+dw*u),px*(.964-dh+dh*v/190));
            d.closePath();
            if(d===rim){d.lineWidth=px*.032;d.lineJoin='round';d.stroke();}
            d.fill();
          }
        }
        for(const part of forms[digit]||''){
          const [a,b,r,z]=segments[part];
          for(const d of stroke?[ink,rim]:[ink]){
            const border=d===rim?.016:0;
            d.fillRect(px*(left+dw*a/100-border),px*(.964-dh+dh*b/190-border),
              px*(dw*(r-a)/100+2*border),px*(dh*(z-b)/190+2*border));
          }
        }
      });
    }
    if(t.fill==='none')rim.globalCompositeOperation='destination-out';
    else{
      ink.globalCompositeOperation='source-in';
      ink.fillStyle=t.color;
      if(tile){
        const pattern=ink.createPattern(tile,'repeat');
        const period=letteringPeriod(t.fill);
        pattern.setTransform(new DOMMatrix().scale(period*px/tile.width,period*px/tile.width/(t.teamTall?1.6:1)));
        ink.fillStyle=pattern;
      }
      ink.fillRect(0,0,px,px);
    }
    rim.drawImage(mask,0,0);
    const span=t.teamTall?size*1.6:size;
    ctx.drawImage(art,-size/2,-span/2,size,span);
    art.width=mask.width=1;
  }
  function letter(ctx,t,name,number,tile) {
    const size=t.size, both=t.mode==='both';
    const [r,g,b]=t.color.slice(1).match(/../g).map(v=>parseInt(v,16));
    const edge=t.edge && t.edge!=='auto' ? t.edge : r*.299+g*.587+b*.114>145?'#101725':'#fff';
    ctx.save();
    ctx.translate(t.x,t.y);
    if(t.direction==='up'||t.direction==='down') ctx.rotate(t.direction==='up'?-Math.PI/2:Math.PI/2);
    const target=ctx;
    function line(text,cy,w,h,header=false,ctx=target,minHeight=0,curved=false) {
      if (!text) return;
      const art=designs?.[t.finish],framed=header&&art?.marks.length;
      if(framed)w*=.65;
      const face='250px Panel_'+(t.font||'anton');
      ctx.font=face;
      const m=ctx.measureText(text);
      const width=m.actualBoundingBoxLeft+m.actualBoundingBoxRight;
      const height=m.actualBoundingBoxAscent+m.actualBoundingBoxDescent;
      const extra=edge==='none'?0:11;
      const k=curved?h/Math.max(1,height+extra):.91*Math.min(w/Math.max(1,width),h/Math.max(1,height));
      const fit=curved?Math.min(k,w/Math.max(1,width+extra)):k;
      const x=m.actualBoundingBoxLeft-width/2, y=m.actualBoundingBoxAscent-height/2;
      ctx.save();
      ctx.translate(0,cy);
      if(framed)jerseyInk(ctx,t,edge,0,size,art);
      if(t.height10 && (t.direction==='up'||t.direction==='down')){
        const stroke=edge==='none'?0:11;
        const high=t.height10/4/Math.max(1,height+stroke);
        const scale=Math.min(w/Math.max(1,width+stroke),high*(t.widthPct||100)/100);
        if(t.top10!=null)ctx.translate((t.direction==='down'?1:-1)*(t.top10/10+(width+stroke)*scale/2-t.y),0);
        ctx.scale(scale,high);
      }else if(minHeight){
        const [iw,ih,maximum]=[width,height,w];
        const scale=Math.max(k,minHeight*size/Math.max(1,ih));
        ctx.scale(Math.min(scale,.96*maximum/Math.max(1,iw+(edge==='none'?0:11))),scale);
      }else ctx.scale(fit,k);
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
          const repeat=(letteringPeriod(t.fill))*size/tile.width;
          pattern.setTransform(new DOMMatrix().translate(-width/2-5.5,-height/2-5.5).scale(repeat/fit,repeat/k));
          ctx.fillStyle=pattern;
        }
        ctx.fillText(text,x,y);
      }
      ctx.restore();
      return (width+extra)*fit;
    }
    if(t.sleeveSpan){
      // Match physical height on both sleeves and keep the two rows inside
      // the agreed print slot, even when only one arm has a player number.
      const cap=t.sleeveSpan*(t.sleeveStyle ? .165 : t.sleevePairNumber ? .087 : .145);
      const dy=number?t.sleeveSpan*(t.sleeveStyle ? .100 : .054):0;
      line(name,-dy,size*.96,cap,false,ctx,0,true);
      if(number&&name)line(number,dy,size*.96,cap,false,ctx,0,true);
      ctx.restore();return;
    }
    if(both&&t.curve==='arch'&&t.linePct){
      jerseyArc(ctx,t,name,number,size,edge,tile,'Panel_');
      ctx.restore();return;
    }
    if(t.linePct||t.curve==='arch'){
      const high=t.linePct?t.linePct/100:(both?.28:.50);
      const bend=t.curve==='arch' ? (both ? .09 : t.secondLine ? .08 : .12) : 0;
      const height=high+bend;
      function row(text,y){
        if(bend)curvedName(ctx,line,text,size,y,high,bend);
        else line(text,y,size*.96,size*high,false,ctx,0,true);
      }
      if(t.teamDigits&&both){
        if(t.teamTall)line(name,size*1.6*(-.185-high/2),size*.96,size*high*1.6,false,ctx,0,true);
        else row(name,size*(-.185-high/2));
        jerseyArc(ctx,t,'',number,size,edge,tile,'Panel_');
        ctx.restore();return;
      }
      if(t.secondName&&name){
        const gap=size*(height+.045)/2;
        row(name,-gap);row(t.secondName,gap);
      }else row(name,both?size*(t.linePct?-.48+height/2:-.30):0);
      if(both)line(number,size*.20,size*.88,size*.56);
      ctx.restore();return;
    }
    if(jerseyLayout(ctx,t,name,number,size,line)){ctx.restore();return;}
    if(t.mode==='number'){line(number,0,size,size*.8);ctx.restore();return;}
    line(name,both?-size*.39:0,size,size*.18,both);
    if(both) line(number,size*.12,size*.94,size*.72);
    ctx.restore();
  }
  // A thumbnail is the approved physical panel, rotated upright by the server.
  // Use a single scale for glyphs even on tall legs and wide short sleeves.
  // The gallery is the master blanket. The panel endpoint returns the
  // first variant. Mirror blanket_print.project_letter on that crop only.
  function blanketDetail(t,ratio){
    const [w,h]=Math.abs(ratio-1.5)<.005?[6000,9000]:
      Math.abs(ratio-9450/7950)<.005?[7950,9450]:[9376,12451];
    const s=Math.min((w-600)/(9376-600),(h-600)/(12451-600));
    const sx=s*9376/w,sy=s*12451/h;
    return {...t,x:50+(t.x-50)*sx,y:50+(t.y-50)*sy,size:t.size*sx};
  }
  function panelDetail(c,art,t,tile,name,digits,large,model){
    const ratio=art.naturalHeight/art.naturalWidth;
    if(model==='AOP711'&&t.linkedBlanket)t=blanketDetail(t,ratio);
    const layer={...t,y:t.y*ratio};
    // Leave breathing room for the tallest two-line name at full rise.
    const tall=t.mode!=='name'||t.secondLine;
    // The bottom half of 458 folds inside. Keep the selected location visible, including the rear join.
    const beanie=model==='AOP458';
    const w=beanie?(large?32:26):large?100:Math.min(100,Math.max(22,t.size*(tall?1.64:1.5)));
    const ratioY=t.teamTall?1.1:t.secondLine ? .9 : tall ? .83 : (t.linePct||t.curve) ? .53 : .42;
    const h=beanie?(large?24:20):large?100*ratio:Math.min(100*ratio,w*ratioY);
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
  // Each entry describes a supplier camera on a 400px square: center of
  // the reference point, pixels per percent of the panel and rotation.
  // X/Y travel differ on a rectangular sheet. Glyphs always use one scale.
  // Match the studio's 600px junior tee grid on the 400px supplier views.
  // Position follows the full sheet. Glyphs use its horizontal pitch.
  function juniorView(alt,mid,pitch,ratio){
    const step=pitch/15;
    return [alt,200,mid*2/3,step*ratio,step,50,50,0];
  }
  const cameraMap={
    AOP384:{
      front:juniorView('Kids’ all-over tee, front view',286,67,2400/3600),
      back:juniorView('Kids’ all-over tee, back view',278,65.5,2400/3600)
    },
    AOP385:{
      front:juniorView('Youth all-over tee, front view',294,63.5,3150/4350),
      back:juniorView('Youth all-over tee, back view',286,60.5,3150/4350)
    },
    AOP261:{
      // Projected panel centers and local axes from the four 261 ghost cameras.
      front:["Women's all-over T-shirt, front view",195,193,3.42,4.10,50,50,0],
      back:["Women's all-over T-shirt, back view",200,193,3.28,4.10,50,50,0],
      left:["Women's all-over T-shirt, left sleeve profile",243,92,1.77,1.15,50,50,-.16],
      right:["Women's all-over T-shirt, right sleeve profile",157,92,1.79,1.15,50,50,.16]
    },
    AOP257:{
      front:['All-over T-shirt, front view',200,120,3.29,4.22,50,40,0],
      back:['All-over T-shirt, back view',199,104,3.10,4.04,50,30,0],
      left:['All-over T-shirt, left sleeve profile',267,122,1.49,1.47,50,57,-.17],
      right:['All-over T-shirt, right sleeve profile',145,122,1.49,1.47,50,57,.17]
    },
    AOP332:{
      frontLeft:['Athletic long shorts, left three-quarter view',201,260,3.46,4.45,53,66,.045],
      frontRight:['Athletic long shorts, right three-quarter view',199,260,3.46,4.45,47,66,-.045],
      backLeft:['Athletic long shorts, ghost back',111,205,3.33,4.5,54,52,0],
      backRight:['Athletic long shorts, ghost back',289,205,3.33,4.5,46,52,0]
    },
    AOP571:{
      frontRight:['Swim trunks, front view',111,210,3.25,3.89,42,55,0],
      frontLeft:['Swim trunks, front view',289,210,3.25,3.89,58,55,0],
      backLeft:['Swim trunks, back view',111,210,3.25,3.89,42,55,0],
      backRight:['Swim trunks, back view',289,210,3.25,3.89,58,55,0]
    },
    AOP262:{front:['Drawstring bag, front view',200,204,2.8,3.4,50,50,0],
            back:['Drawstring bag, back view',200,204,2.8,3.4,50,50,0]},
    AOP711:{front:['Sherpa blanket, printed face',200,200,2.73,3.62,50,50,0]},
    AOP458:{front:['All-over beanie, front view',200,232,9.65,9.65,50,36,0],
            back:['Beanie, back view',200,232,9.65,9.65,5,36,0]}
  };
  function cameraFor(model,side,t){
    if(model==='AOP189'||model==='AOP322'){
      // Measured on 400px Printful front/back views with a grid on both
      // production wraps. Normalize to the leg at the left of each photo.
      const kids=model==='AOP322',left=side==='left';
      const frontX=left?100-t.x:t.x;
      const rear=frontX<54;
      const mirrored=left!==rear;
      const u=rear?100-frontX:frontX;
      const rows=[20,33,45,60,75,86];
      const reference=rear?50:66;
      const xs=rear?(kids?[122.7,119.7,115.8,110.4,107.7,106.3]:[144.9,137.7,134.8,134.8,134.8,134.8])
        :(kids?[149.2,146,142.4,139.5,137.3,136.3]:[149.8,149.5,148.2,149.7,152.5,154.7]);
      const ys=rear?(kids?[57,117,170.2,235.6,301.6,349.9]:[59.5,116.9,169.8,234.2,298.8,346.2])
        :(kids?[56,113.7,167.5,234.2,301,349.8]:[56.2,112.3,165.2,231.4,297.7,346.5]);
      let i=0;
      while(i<rows.length-2&&t.y>rows[i+1])i++;
      const lerp=a=>a[i]+(a[i+1]-a[i])*(t.y-rows[i])/(rows[i+1]-rows[i]);
      const k=kids?2.61:2.5;
      const x=lerp(xs)+(u-reference)*k;
      // This is the projection on the 400-unit ghost photo only. The
      // flat preview and the order must retain the original coordinates.
      // Conservative outer and inner edges across both leg silhouettes
      // at waist, hip, thigh, knee, calf and hem, including the outline.
      const rowsPx=[20,60,125,155,210,270,330,375];
      const outer=kids?[130,124,119,118,114,113,110,109]:[136,130,126,126,126,126,129,131];
      const inner=kids?[197,197,197,197,190,178,170,165]:[197,197,197,194,182,171,162,158];
      const edgeAt=(edge,py)=>{
        let n=0;
        while(n<rowsPx.length-2&&py>rowsPx[n+1])n++;
        const f=(py-rowsPx[n])/(rowsPx[n+1]-rowsPx[n]);
        return edge[n]+f*(edge[n+1]-edge[n]);
      };
      // Bound the complete ink box, not only its center. Both edges of
      // a tapered leg can move within a single name-and-number block.
      const height=t.mode==='name'?.22:t.mode==='number'?.84:1.1;
      const half=Math.min(40,t.size*k*.5)*height;
      const y=Math.max(20+half,Math.min(375-half,lerp(ys)));
      const lo=Math.max(edgeAt(outer,y-half),edgeAt(outer,y+half));
      const hi=edgeAt(inner,y+half);
      const scale=Math.min(k,(hi-lo)/t.size);
      const radius=t.size*scale/2;
      const shown=Math.max(lo+radius,Math.min(hi-radius,x));
      return [(kids?'Kids leggings':'Leggings')+(rear?', back view':', front view'),
        mirrored?400-shown:shown,y,scale,4.4,t.x,t.y,0];
    }
    const pose=cameraMap[model]?.[side];
    if(model==='AOP257'&&side==='back'){
      // Match the upper back registration in the 3D viewer, easing back
      // to the original hem position between panel rows 44.5% and 85.5%.
      const [label,x,y,k,h,ox,oy,a]=pose;
      const f=Math.max(0,Math.min(1,(t.y-44.5)/41));
      const upper=y+(t.y-oy)*h,lower=216+(t.y-50)*h;
      return [label,x,upper+(lower-upper)*f*f*(3-2*f),k,h,ox,t.y,a];
    }
    if(spinTees.includes(model)&&(side==='left'||side==='right')){
      // Angled views: the outside of the arm is foreshortened.
      // Position in the cuff's local axes; keep the name readable on both sides.
      const [label,x,y,k,h,ox,oy,a]=pose;
      const dy=(t.y-oy)*h,dx=(t.x-ox)*k;
      const center=x-dy*Math.sin(a),half=Math.min(26,t.size*k/2);
      const offset=Math.max(half-27,Math.min(27-half,dx));
      return [label,center+offset,y+dy+offset*Math.sin(a),2*half/t.size,h,t.x,t.y,a,'tee-sleeve',model==='AOP261'?2475/1500:3000/1800];
    }
    if(model==='AOP458'&&side==='back'&&t.x>50)return [...pose.slice(0,5),95,36,0];
    return pose;
  }
  function drawOnProduct(ctx,layer){
    const {pose,t,tile,name,digits}=layer;
    if(!pose||(!name&&!digits))return;
    const [,x,y,k,h,ox,oy,angle]=pose;
    ctx.save();
    ctx.translate(x+(t.x-ox)*k,y+(t.y-oy)*h);
    ctx.rotate(angle);
    // Keep the vertical print scale while
    // projecting the width onto the narrower visible part of the sleeve.
    ctx.scale(k,pose[8]==='tee-sleeve'?h*pose[9]:k);
    letter(ctx,{...t,x:0,y:0},name,digits,tile);
    ctx.restore();
  }
  // Use the same calibrated projection for the gallery, form and enlarged view.
  // The hood covers the top of the back print in the supplier's rear photo.
  function drawHoodie(ctx,layer,pose){
    const [x,y,sx,sy,a]=pose;
    const {side,t,name,digits,tile}=layer;
    ctx.save();ctx.scale(400/460,400/460);
    if(side==='back'){
      ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(149,0);ctx.lineTo(149,62);
      ctx.bezierCurveTo(183,81,210,113,230,113);
      ctx.bezierCurveTo(253,113,278,81,314,62);
      ctx.lineTo(314,0);ctx.lineTo(460,0);ctx.lineTo(460,460);ctx.lineTo(0,460);ctx.clip();
    }
    ctx.translate(x,y);ctx.rotate(a);ctx.scale(sx,sy);
    ctx.translate(-50,['front','back'].includes(side)?-37:-41);
    ctx.globalAlpha=.97;
    letter(ctx,t,name,digits,tile);ctx.restore();
  }
  function galleryLayers(box,alt){
    return Array.from(box.querySelectorAll('ss-aop-preview'),p=>p.photoLayer)
      .filter(l=>l&&(l.name||l.digits)&&(l.hoodie?views[alt]?.[l.side]:l.pose?.[0]===alt));
  }
  function drawLayers(ctx,alt,layers){
    for(const l of layers){
      if(l.hoodie)drawHoodie(ctx,l,views[alt][l.side]);
      else drawOnProduct(ctx,l);
    }
  }
  function productGallery(box,signal){
    const section=box.closest('.shopify-section, dialog')||box.closest('main');
    if(!section)return;
    const photos=new Map(), cached=new WeakMap();
    const render=()=>{
      const gallery=section.querySelector('media-gallery');
      for(const [img,c] of photos)if(!gallery?.contains(img)){c.remove();photos.delete(img);}
      if(!gallery)return;
      const selector='.product-media > img.product-media__image';
      const targets=spinTees.includes(box.dataset.panelModel)
        ?selector+', .slideshow-controls__thumbnail img, .dialog-thumbnails-list__thumbnail img':selector;
      for(const img of gallery.querySelectorAll(targets)){
        const layers=galleryLayers(box,img.alt);
        let c=photos.get(img);
        if(!layers.length){
          if(c){c.hidden=true;c.removeAttribute('aria-label');}
          continue;
        }
        const label=layers.map(l=>l.label).join(', ');
        // When one name gets longer the opposite sleeve can resize too.
        const signature=JSON.stringify(layers.map(l=>[l.label,l.t.sleeveSpan,l.t.sleevePairNumber]));
        if(c&&!c.hidden&&cached.get(c)===signature)continue;
        if(!c){
          const size=layers[0].hoodie?1080:1000;
          c=canvas(size,size);c.className='ss-aop-ink';c.role='img';
          const fit=getComputedStyle(img);
          c.style.objectFit=fit.objectFit;c.style.objectPosition=fit.objectPosition;
          img.parentElement.classList.add('ss-aop-photo');img.after(c);photos.set(img,c);
        }
        const ctx=c.getContext('2d'),scale=c.width/400;
        ctx.setTransform(scale,0,0,scale,0,0);ctx.clearRect(0,0,400,400);
        drawLayers(ctx,img.alt,layers);
        c.hidden=false;c.setAttribute('aria-label',label);cached.set(c,signature);
      }
    };
    // Redraw in the input event, before the next paint. Restrict the observer
    // to replaced photos so changing labels cannot cause another drawing pass.
    const watch=new MutationObserver(changes=>{
      if(changes.some(m=>[...m.addedNodes,...m.removedNodes].some(n=>
          n.matches?.('media-gallery,img')||n.querySelector?.('media-gallery,img'))))render();
    });
    watch.observe(section,{childList:true,subtree:true});
    signal.addEventListener('abort',()=>{watch.disconnect();photos.forEach(c=>c.remove());},{once:true});
    return render;
  }
  // Side photos of a beanie include a model. Use the actual wrap on the
  // folded outline instead of projecting a name onto a person.
  function foldedSide(ctx,side,art,layer){
    ctx.save();
    ctx.fillStyle='#f4f4f2';ctx.fillRect(0,0,400,400);
    ctx.clip(new Path2D('M200 24C90 24 50 100 50 208L44 342Q54 386 356 342L350 208C350 100 310 24 200 24Z'));
    const axis=side==='leftSide'?72:28;
    ctx.translate(200,230);ctx.scale(9.7,9.7);ctx.translate(-axis,-36);
    ctx.drawImage(art,0,0,100,100);
    letter(ctx,layer.t,layer.name,layer.digits,layer.tile);
    ctx.restore();
  }
  // Some Printful galleries (notably kids' and youth tees) only include
  // front and back. Wrap the approved sheet and text together, so a name
  // moved in the builder stays registered to the fabric at every zoom.
  // A flat print sheet and buyer lettering travel through the same sleeve
  // projection. Keep the result independent of the angle of a catalog photo.
  const spinTees=['AOP257','AOP261'];
  const teeModels=['AOP257','AOP261','AOP384','AOP385'];
  const sleeveArt=new WeakMap();
  function panelArt(section,url){
    if(!section)return image(url);
    if(!sleeveArt.has(section))sleeveArt.set(section,new Map());
    const cache=sleeveArt.get(section);
    if(!cache.has(url))cache.set(url,image(url).catch(err=>{cache.delete(url);throw err}));
    return cache.get(url);
  }
  function sleeveEntry(name,number){
    const pair=!number&&name.match(/^(.+?)[ ]+#?([0-9]{1,3})$/);
    return pair?[pair[1].trim(),pair[2]]:[name,number];
  }
  class TeeSides extends HTMLElement {
    connectedCallback(){
      this.controller?.abort();
      const {signal}=this.controller=new AbortController();
      const section=this.closest('.shopify-section, dialog')||this.closest('main');
      if(!section)return;
      const source=this.dataset.source,model=this.dataset.model;
      this.edges=null;
      const images={},results={},originals=new Map();
      const gallery=()=>section.querySelector('media-gallery');
      const find=side=>section.querySelector('ss-aop-preview[data-panel="'+side+'"]');
      if(spinTees.includes(model))return; // Preserve the supplier photos, including thumbnails and zoom.
      let chosen='',frame,bar;
      const slides=()=>Array.from(gallery()?.querySelectorAll('slideshow-slide')||[]);
      const choose=side=>{
        const alt=cameraMap[model]?.[side]?.[0];
        const index=slides().findIndex(s=>Array.from(s.querySelectorAll('img')).some(i=>i.alt===alt));
        chosen=index<0?side:'';
        const current=gallery()?.slideshow;
        if(current&&current.current!==Math.max(0,index))current.select?.(Math.max(0,index),undefined,{animate:false});
        schedule();
      };
      this.choose=choose;
      const restore=img=>{
        const attrs=originals.get(img);
        if(!attrs)return;
        for(const [k,v] of Object.entries(attrs))v==null?img.removeAttribute(k):img.setAttribute(k,v);
        originals.delete(img);
      };
      const replace=(img,url)=>{
        if(!originals.has(img))originals.set(img,{src:img.getAttribute('src'),srcset:img.getAttribute('srcset'),data_max_resolution:img.getAttribute('data_max_resolution')});
        if(img.getAttribute('src')===url)return;
        img.removeAttribute('srcset');img.removeAttribute('data_max_resolution');img.src=url;
      };
      const render=()=>{
        frame=0;
        const media=gallery();if(!media||signal.aborted)return;
        const all=Array.from(media.querySelectorAll('img'));
        const missing=[];
        for(const side of ['left','right']){
          const art=images[side];if(!art)continue;
          const layer=find(side)?.photoLayer||{side,t:{},name:'',digits:''};
          const sig=JSON.stringify([layer.name,layer.digits,layer.t.sleeveSpan,layer.t.sleevePairNumber,!!layer.tile,!!this.edges]);
          if(results[side]?.sig!==sig){
            const c=canvas(900,900),ctx=c.getContext('2d');
            ctx.scale(2.25,2.25);
            sleeveProfile(ctx,art,layer,this.dataset.fabric,this.edges);
            results[side]={sig,url:c.toDataURL('image/jpeg',.94)};
            c.width=c.height=1;
          }
          const alt=cameraMap[model]?.[side]?.[0];
          const views=all.filter(i=>i.alt===alt);
          if(!views.length){missing.push(side);continue;}
          // Thumbnail alt text may be blank. Match by original filename too.
          const path=i=>(originals.get(i)?.src||i.getAttribute('src')||'').split('?')[0].split('/').pop();
          const files=views.map(path).filter(Boolean);
          for(const img of all)if(views.includes(img)||files.includes(path(img)))replace(img,results[side].url);
        }
        if(missing.length){
          if(!bar?.isConnected){
            bar=document.createElement('div');
            bar.style.cssText='display:flex;gap:6px;justify-content:center;margin:8px auto;flex-wrap:wrap';
            media.after(bar);
          }
          if(bar.dataset.list!==missing.join()){
            bar.dataset.list=missing.join();bar.replaceChildren();
            for(const s of ['',...missing]){
              const b=control(s?s==='left'?'Left sleeve':'Right sleeve':'Shirt',()=>choose(s));
              b.value=s;b.style.cssText='border-radius:24px;min-height:44px;font-size:14px;padding:8px 14px;border:1px solid #c3c9cd';
              bar.append(b);
            }
          }
          for(const b of bar.children){
            b.setAttribute('aria-pressed',String(chosen===b.value));
            b.style.background=chosen===b.value?'#13263d':'#fff';
            b.style.color=chosen===b.value?'#fff':'#13263d';
          }
        }
        for(const img of all.filter(i=>i.alt===cameraMap[model]?.front[0]&&i.closest('.product-media'))){
          if(chosen&&results[chosen])replace(img,results[chosen].url);
          else restore(img);
          const ink=img.parentElement.querySelector('.ss-aop-ink');
          if(ink)ink.style.visibility=chosen?'hidden':'';
        }
      };
      const schedule=()=>{if(!frame&&!signal.aborted)frame=requestAnimationFrame(render)};
      this.refresh=schedule;
      const observer=new MutationObserver(mutations=>{
        if(mutations.some(m=>[...m.addedNodes].some(n=>n.matches?.('media-gallery,img')||n.querySelector?.('img'))))schedule();
      });
      observer.observe(section,{subtree:true,childList:true});
      signal.addEventListener('abort',()=>{
        observer.disconnect();cancelAnimationFrame(frame);bar?.remove();
        for(const img of originals.keys())restore(img);
      },{once:true});
      panelArt(section,source+'tee-edges.jpg?v=1').then(edges=>{
        if(signal.aborted)return;
        this.edges=edges;
        for(const side of ['left','right'])find(side)?.redraw?.();
        schedule();
      }).catch(()=>{});
      for(const side of ['left','right']){
        panelArt(section,source+side+'.jpg?v=1').then(art=>{images[side]=art;schedule()}).catch(()=>{});
      }
    }
    disconnectedCallback(){this.controller?.abort()}
  }

  function sleeveProfile(ctx,art,layer,base,sheets) {
    const {side,t,name,digits,tile,hoodie}=layer;
    const mirror=side==='right'?-1:1;
    const fabric=/^#[\da-f]{6}$/i.test(base)?base:'#c2c3c1';
    const shade=(from,to,stops)=>{
      const g=ctx.createLinearGradient(from,0,to,0);
      for(const [n,color] of stops)g.addColorStop(n,color);
      ctx.fillStyle=g;
      ctx.fillRect(0,0,400,400);
    };
    const seam=(path,color,width=1)=>{
      ctx.lineWidth=width;ctx.strokeStyle=color;ctx.stroke(new Path2D(path));
    };
    ctx.save();
    ctx.fillStyle='#f4f3ef';ctx.fillRect(0,0,400,400);
    ctx.save();
    if(mirror<0){ctx.translate(400,0);ctx.scale(-1,1);}
    const body=new Path2D(hoodie?
      'M79 405Q88 330 80 178Q82 100 102 79L151 52L170 22Q203 5 290 21Q315 27 320 66L299 100Q323 159 311 400Z':
      'M52 405C65 348 48 305 46 268C44 221 64 193 69 145C77 87 105 66 136 45L151 26Q159 21 185 21Q218 21 236 16Q248 13 251 20L253 28C322 62 335 107 338 155C344 231 336 295 352 405Z');
    ctx.fillStyle=fabric;ctx.fill(body);ctx.clip(body);
    // Where both approved torso previews are available, use the fabric
    // near the side seams. Keep artwork upright even on the opposite arm.
    if(!hoodie&&sheets){
      ctx.save();
      if(mirror<0){ctx.translate(400,0);ctx.scale(-1,1);}
      const seamX=mirror<0?209:191;
      ctx.drawImage(sheets,mirror<0?480:160,0,160,400,seamX-160,0,161,400);
      ctx.drawImage(sheets,mirror<0?0:320,0,160,400,seamX,0,160,400);
      ctx.restore();
    }
    shade(36,352,[[0,'#0003'],[.12,'#ffffff11'],[.35,'#070b1955'],[.7,'#040b1860'],[.92,'#ffffff13'],[1,'#0004']]);
    if(hoodie)seam('M151 52Q215 59 299 100','#0003',2);
    else {
      seam('M136 42Q193 47 257 29','#06132355',3);
      seam('M134 44Q193 49 259 31','#fff2');
      seam('M146 29Q201 35 253 18','#fff2',1.5);
      seam('M251 29Q263 45 263 96','#0002',2);
    }
    seam('M197 220Q187 338 190 402','#0002',2);
    seam('M199 220Q189 338 192 402','#fff1');
    ctx.restore();
    ctx.save();
    if(hoodie){
      ctx.translate(200,215);ctx.scale(4.72,4.72);ctx.translate(-50,-41);
      const arm=new Path2D('M38.5 16 Q40 9 50 9 Q60 9 61.5 16 L57.8 73.43 L57.6 78 Q50 78 42.4 78 L42.2 73.43Z');
      ctx.clip(arm);
      ctx.drawImage(art,...boxes[side]);
      letter(ctx,t,name,digits,tile);
      shade(39,61,[[0,'#0007'],[.20,'#0001'],[.45,'#fff1'],[.76,'#0000'],[1,'#0007']]);
      ctx.fillStyle='#0003';ctx.fillRect(41,73.43,18,.4);
      for(let i=42;i<58;i+=.45)ctx.fillRect(i,73.43,.1,4.57);
    }else{
      const ratio=art.naturalHeight/art.naturalWidth;
      // A short sleeve is viewed from the outside. Show the wide outer panel across
      // the shoulder, with the far edges foreshortened. The torso faces the
      // other way for the right sleeve but artwork never flips.
      const density=ctx.canvas.width/400;
      const radius=115;
      const half=Math.round(radius*density);
      const strip=canvas(Math.round(2.25*half),Math.round(320*density));
      const d=strip.getContext('2d',{willReadFrequently:true});
      d.scale(strip.width/70,strip.height/(100*ratio));d.translate(-15,0);
      d.drawImage(art,0,0,100,100*ratio);
      if(name||digits)letter(d,{...t,y:t.y*ratio},name,digits,tile);
      const path=new Path2D('M-106 0Q-104 -33 -105 -66Q-101 -114 -99 -160C-96 -224 -62 -263 -12 -265C52 -270 89 -241 96 -176Q102 -124 103 -100L108 0Q9 15 -106 0Z');
      ctx.save();ctx.translate(200,317);ctx.scale(radius/108,1);
      ctx.shadowColor='#09132380';ctx.shadowBlur=9*density;ctx.shadowOffsetY=9*density;
      ctx.fillStyle='#111';ctx.fill(path);ctx.restore();
      ctx.translate(200,317);ctx.scale(radius/108,1);ctx.clip(path);
      ctx.save();ctx.setTransform(1,0,0,1,0,0);
      const u=i=>strip.width*(.5+.5*Math.asin(.82*i/half)/Math.asin(.82));
      // Narrow strips at the curved edges, broad ones in the middle.
      // Keep the projected boundaries on whole pixels to avoid fine gaps.
      for(let i=-half,j;i<half;i=j){
        j=Math.min(half,i+Math.max(1,Math.round(density*(4-3*Math.abs(i)/half))));
        const a=u(i),b=u(j);
        const y=326-8*((i+j)/(2*half))**2;
        ctx.drawImage(strip,a,0,b-a,strip.height,ctx.canvas.width/2+i,y*density-.9*strip.height,j-i,strip.height);
      }
      ctx.restore();
      strip.width=strip.height=1;
      ctx.translate(-200,-317);
      shade(92,308,[[0,'#0009'],[.10,'#090a1628'],[.26,'#fff1'],[.52,'#ffffff08'],[.84,'#090a1618'],[1,'#0008']]);
      const cap=ctx.createLinearGradient(0,50,0,174);
      cap.addColorStop(0,'#090a1644');cap.addColorStop(.38,'#ffffff23');cap.addColorStop(1,'#fff0');
      ctx.fillStyle=cap;ctx.fillRect(90,50,220,126);
      seam('M90 299Q200 314 310 299','#0004',1.6);
      seam('M90 301Q200 316 310 301','#fff5');
      seam('M90 305Q200 320 310 305','#0003');
    }
    ctx.restore();ctx.restore();
  }
  function previewControls(box,inputs,signal){
    const items=Array.from(box.querySelectorAll('ss-aop-preview'));
    if(!items.length)return ()=>{};
    const gallery=productGallery(box,signal);
    const sides=()=>box.closest('.shopify-section, dialog, main')?.querySelector('ss-tee-sides');
    const row=document.createElement('div');
    row.className='ss-hoodie-tabs';row.role='group';row.setAttribute('aria-label','Personalization preview');
    const sample=control('Sample text',()=>refresh(true));
    const base=control('No sample',()=>refresh(false));
    row.append(sample,base);
    items[0].before(row);
    let last,focused=false;
    function redraw(){
      items.forEach(p=>p.readFields?.());
      gallery?.();sides()?.refresh?.();
      items.forEach(p=>p.redraw?.());
    }
    function refresh(show){
      const typed=inputs.some(i=>i.value.trim());
      row.hidden=typed;row.style.display=typed?'none':'';
      box.toggleAttribute('data-examples',show&&!typed);
      sample.setAttribute('aria-pressed',String(show));
      base.setAttribute('aria-pressed',String(!show));
      redraw();
    }
    box.addEventListener('ss-show-photo',e=>{
      select(e.target);
      e.target.productImage?.()?.closest('media-gallery')?.scrollIntoView({
        block:'center',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'
      });
    },{signal});
    function select(p){
      if(teeModels.includes(box.dataset.panelModel)){
        if(['left','right'].includes(p.dataset.panel)&&sides()?.choose){sides().choose(p.dataset.panel);return;}
        sides()?.choose?.('');
      }
      const media=p?.productImage?.()?.closest('media-gallery');
      const slide=p?.productImage?.()?.closest('slideshow-slide');
      if(!media||!slide)return;
      const index=Array.from(media.querySelectorAll('slideshow-slide')).indexOf(slide);
      if(index>=0&&media.slideshow?.current!==index)media.slideshow?.select?.(index,undefined,{animate:false});
    }
    box.addEventListener('ss-preview-ready',()=>{
      redraw();
      // The personalized back becomes active on input or explicit gallery navigation.
      if(!focused&&items.length===1&&box.dataset.panelModel!=='AOP261'){
        focused=true;
        customElements.whenDefined('media-gallery').then(()=>requestAnimationFrame(()=>{
          if(!signal.aborted&&!last)select(items[0]);
        }));
      }
    },{signal});
    signal.addEventListener('abort',()=>row.remove(),{once:true});
    refresh(!inputs.some(i=>i.value.trim()));
    return input=>{
      const next=items.find(p=>p.owns?.(input));
      if(next&&next!==last)select(next);
      last=next;refresh(false);
    };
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
      const outline=new Path2D('M38.5 16 Q40 9 50 9 Q60 9 61.5 16 L57.8 73.43 L57.6 78 Q50 78 42.4 78 L42.2 73.43Z');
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
      d.fillStyle='#0003'; d.fillRect(41,73.43,18,.4);
      for(let i=42;i<58;i+=.45) d.fillRect(i,73.43,.1,4.57);
    }
  }
  // Coordinates for the four square Printful 388 ghost views. The files under
  // these transparent overlays always remain the original, unpersonalized photos.
  // Register the outer sleeve cut (64..514 on the 700px template)
  // to shoulder and cuff seam in each 460px camera. The anchor is row 41%.
  function sleevePose(x,shoulder,cuff,sx,angle){
    const sy=(cuff-shoulder)*7/450;
    return [x,shoulder+(41-64/7)*sy,sx,sy,angle];
  }
  const views = {
    'Hoodie, front view': {front:[230,189,5.05,4.8,0],left:sleevePose(366,91,399,3.65,-.025),right:sleevePose(98,91,399,3.65,.025)},
    // Rear artwork registration measured on the 1200 px camera at (50%, 37%).
    'Hoodie, back view': {back:[232.6,203.7,4.89,4.94,0],left:sleevePose(97,91,399,3.6,.025),right:sleevePose(368,91,399,3.6,-.025)},
    'Hoodie, left sleeve profile': {left:sleevePose(346,65,413,5.1,-.045)},
    'Hoodie, right sleeve profile': {right:sleevePose(344,65,413,5.1,-.035)}
  };
  const control=(label,fn)=>{
    const b=document.createElement('button');
    b.type='button'; b.textContent=label; b.onclick=fn;
    return b;
  };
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
        // The second row is always optional. Never ask twice to skip it.
        const primary=inputs.filter(i=>!i.matches('[data-second-name],[data-sleeve-number]'));
        const sleeveDigits=new Map(Array.from(box.querySelectorAll('[data-sleeve-span]'),row=>Array.from(row.querySelectorAll('input'))));
        const pairs=Array.from(box.querySelectorAll('.ss-panel-lines'),row=>row.querySelectorAll('input'));
        const missingFields=()=>primary.filter(i=>!i.value.trim()&&!sleeveDigits.get(i)?.value.trim());
        function gate(){
          for(const i of inputs) i.setCustomValidity(i.required&&!i.value.trim()?'Please fill in this required field.':'');
          for(const [first,number] of sleeveDigits){
            if(first.required&&!first.value.trim()&&number?.value.trim()){
              first.setCustomValidity('For a number alone, enter it in Name or # and clear the second box.');
            }
          }
          for(const [first,second] of pairs){
            if(second.value.trim()&&!first.value.trim())first.setCustomValidity('Enter line 1 before adding line 2.');
          }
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
          const everything=missing.length===primary.length;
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
        const update=previewControls(box,inputs,signal);
        // A pasted jersey entry and the explicit two fields must submit the
        // same properties. Keep the input stable until the buyer finishes typing.
        for(const [first,num] of sleeveDigits){
          if(!num)continue;
          const split=()=>{
            const [name,digits]=sleeveEntry(first.value.trim(),num.value.trim());
            if(digits&&!num.value.trim()){
              first.value=name;num.value=digits;approved='';gate();update(first);
            }
          };
          first.addEventListener('change',split,{signal});
          form.addEventListener('submit',split,{signal,capture:true});
          form.addEventListener('formdata',e=>{
            if(!e.formData.has(first.name)||!e.formData.has(num.name))return;
            const [name,digits]=sleeveEntry(first.value.trim(),num.value.trim());
            if(digits&&!num.value.trim()){e.formData.set(first.name,name);e.formData.set(num.name,digits);}
          },{signal});
        }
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
        const hoodie=box?.hasAttribute('data-ss-hoodie');
        if(!box?.dataset.previewBase || (!panel&&!Object.hasOwn(boxes,side))) return;
        const sleeve=(side==='left'||side==='right')&&(hoodie||['AOP257','AOP261','AOP384','AOP385'].includes(box.dataset.panelModel));
        const teeSleeve=sleeve&&!hoodie;
        const supplierSleeve=teeSleeve&&spinTees.includes(box.dataset.panelModel);
        const key=panel?this.dataset.title:titles[side];
        const field=box.querySelector('input[name="properties['+key+' name]"]');
        const second=panel?box.querySelector('input[name="properties['+key+' name line 2]"]'):null;
        const number=panel||side==='back'?box.querySelector('input[name="properties['+key+' number]"]'):null;
        if(!field&&!number) return;
        this.mounted=true;
        this.owns=input=>!!input&&(input===field||input===second||input===number);
        const button=document.createElement('button');
        button.className='ss-panel-open'; button.type='button';
        button.setAttribute('aria-label','Enlarge '+key.toLowerCase()+' preview');
        button.setAttribute('aria-haspopup','dialog');
        const mini=canvas(1,1), big=canvas(1,1);
        const dialog=document.createElement('dialog');
        dialog.setAttribute('aria-label',key+' preview');
        dialog.innerHTML='<header><strong></strong><button type="button">Done</button></header><p>Approximate placement. Check spelling before ordering.</p>';
        dialog.querySelector('strong').textContent=key+' preview';
        dialog.querySelector('button').onclick=()=>dialog.close();
        dialog.onclick=e=>{if(e.target===dialog) dialog.close();};
        dialog.querySelector('p').before(big);
        const galleryLink=control('View in gallery',()=>{
          dialog.close();
          this.dispatchEvent(new Event('ss-show-photo',{bubbles:true}));
        });
        galleryLink.className='ss-hoodie-view';
        this.replaceChildren(button,dialog);
        let art,tile,t,pose,photo,folded,detail=false,ready=false;
        const section=box.closest('.shopify-section, dialog')||box.closest('main');
        this.productImage=()=>pose&&Array.from(section?.querySelectorAll('media-gallery .product-media img')||[]).find(i=>i.alt===pose[0]);
        const toggle=control('Show close-up',()=>{
          detail=!detail;
          toggle.textContent=detail?'Show full product':'Show close-up';
          toggle.setAttribute('aria-pressed',String(detail));redraw();
        });
        toggle.className='ss-hoodie-view';toggle.setAttribute('aria-pressed','false');
        toggle.style.cssText='min-height:44px;padding:6px 10px;margin:6px auto 10px;width:auto;font-size:13px';
        const switchView=document.createElement('div');
        if(sleeve){
          switchView.role='group';switchView.className='ss-hoodie-tabs';
          switchView.setAttribute('aria-label',key+' view');
          const change=close=>{
            detail=close;
            profile.setAttribute('aria-pressed',String(!close));
            zoom.setAttribute('aria-pressed',String(close));
            redraw();
          };
          const profile=control('Side view',()=>change(false)),zoom=control('Close-up',()=>change(true));
          profile.setAttribute('aria-pressed','true');zoom.setAttribute('aria-pressed','false');
          switchView.append(profile,zoom);
        }
        const whole=(c,layer)=>{
          const size=c===big?1200:800;
          if(c.width!==size||c.height!==size)c.width=c.height=size;
          // Keep the repeated strip reads on one surface on mobile GPUs.
          const ctx=c.getContext('2d',{willReadFrequently:sleeve&&!photo&&!hoodie});
          ctx.setTransform(size/400,0,0,size/400,0,0);ctx.clearRect(0,0,400,400);
          if(folded){foldedSide(ctx,side,art,layer);return;}
          if(sleeve&&!photo){sleeveProfile(ctx,art,layer,box.dataset.fabric,section?.querySelector('ss-tee-sides')?.edges);return;}
          ctx.drawImage(photo,0,0,400,400);
          drawLayers(ctx,pose[0],galleryLayers(box,pose[0]));
        };
        const readFields=()=>{
          const example=box.hasAttribute('data-examples');
          let name=example&&field?'SMITH':field?.value.trim()||'';
          const shortSleeve=panel&&['AOP257','AOP261','AOP384','AOP385'].includes(box.dataset.panelModel)&&['left','right'].includes(side);
          let digits=example&&number?'07':number?.value.trim()||'';
          if(shortSleeve&&number&&!example)[name,digits]=sleeveEntry(name,digits);
          if(shortSleeve&&!name&&!field?.required){name=digits;digits='';}
          const secondName=second&&name?(example?'JONES':second.value.trim()):'';
          const words=[name,secondName,digits].filter(Boolean).join(secondName?' · ':' ');
          let display=second?{...t,secondName}:t;
          if(shortSleeve){
            let span=t.size,paired=!!digits;
            for(const row of box.querySelectorAll('[data-sleeve-span]')){
              // Older layouts may have very small approved slots. Match
              // heights only across sleeves using the same print geometry.
              if(!!row.dataset.sleeveStyle!==!!t.sleeveStyle)continue;
              const [first,num]=row.querySelectorAll('input');
              if(!example&&!first?.value.trim()&&!num?.value.trim())continue;
              span=Math.min(span,Number(row.dataset.sleeveSpan)||t.size);
              paired||=!!first?.value.trim()&&!!num?.value.trim();
            }
            display={...t,sleeveSpan:span,sleevePairNumber:paired};
          }
          return this.photoLayer={pose,side,hoodie,t:display,tile,name,digits,words,label:(example?'Sample ':'')+key+' '+words};
        };
        const painted=new WeakMap();
        const redraw=()=>{
          if(!ready)return;
          const {name,digits,words,t:style}=this.photoLayer;
          const edges=section?.querySelector('ss-tee-sides')?.edges;
          const frame=sleeve&&JSON.stringify([detail,name,digits,style.sleeveSpan,style.sleevePairNumber,!!edges]);
          for(const c of dialog.open?[mini,big]:[mini]) {
            if(frame&&painted.get(c)===frame)continue;
            if((photo||folded||sleeve)&&!detail)whole(c,this.photoLayer);
            else if(panel)panelDetail(c,art,this.photoLayer.t,tile,name,digits,c===big&&!sleeve,box.dataset.panelModel);
            else paint(c,side,this.photoLayer.t,art,tile,name,digits,c===big&&!sleeve);
            if(frame)painted.set(c,frame);
            c.setAttribute('aria-label',key+(sleeve?(detail?' close-up':' side view'):'')+' preview, '+(words||'no personalization'));
          }
        };
        const load=async()=>{
          button.disabled=true; button.textContent='Loading preview…';
          try {
            t=JSON.parse(this.dataset.letter);
            if(box.dataset.panelModel==='AOP711'&&this.hasAttribute('data-linked-blanket'))t.linkedBlanket=true;
            if(!['AOP257','AOP261','AOP384','AOP385'].includes(box.dataset.panelModel)||!['front','back'].includes(side)){
              delete t.curve;delete t.linePct;delete t.secondLine;delete t.teamDigits;delete t.teamTall;
            }
            button.style.aspectRatio=box.dataset.panelModel==='AOP458'?'26 / 20':t.mode==='both'?'60 / 72':
              ['down','up'].includes(t.direction)?'76 / 25':'1 / .48';
            const camo=letteringTile(t.fill);
            pose=panel&&(!teeSleeve||supplierSleeve)?cameraFor(box.dataset.panelModel,side,t):null;
            if(box.dataset.panelModel==='AOP261'&&(side==='front'||side==='back')){
              // 15791 and 15792 are cropped to 360/400. Keep the original
              // flat and rendered galleries on their previous registration.
              const rear="Women's all-over T-shirt, back view at a slight angle";
              if(Array.from(section?.querySelectorAll('media-gallery .product-media img')||[]).some(i=>i.alt===rear)){
                pose=side==='back'?[rear,192,193,3.22,4.10,50,50,.055]:
                  [pose[0],200,177,3.42,4.10,50,50,0];
              }
            }
            if(hoodie){
              const candidates=Object.keys(views).filter(alt=>views[alt][side]&&(!sleeve||alt.endsWith('sleeve profile')));
              const images=Array.from(section?.querySelectorAll('media-gallery .product-media img')||[]);
              const alt=candidates.reverse().find(key=>images.some(i=>i.alt===key));
              if(alt)pose=[alt];
            }
            const img=this.productImage();
            const url=(supplierSleeve&&img?.getAttribute('data_max_resolution'))||img?.currentSrc||img?.src;
            folded=box.dataset.panelModel==='AOP458'&&side.endsWith('Side');
            // Do not hold up the gallery while the high-resolution print
            // sheet is being decoded for a close-up.
            const crop=panelArt(teeSleeve?section:null,box.dataset.previewBase+side+'.jpg?v=1').catch(()=>null);
            [tile,photo]=await Promise.all([
              camo?image(camo):null,
              url?image(url).catch(()=>null):null,font(jerseyArcFace(t)),loadDesign(t)]);
            if(!photo)art=await crop;
            if(supplierSleeve&&!photo)detail=true; // Use the print crop if a listing lacks a photo.
            if(photo)dialog.append(galleryLink);
            if(!photo&&!art)throw Error('Image unavailable');
            if(teeSleeve&&!supplierSleeve)button.before(switchView);
            else if(photo||folded||sleeve&&!supplierSleeve)crop.then(part=>{
              if(part&&this.isConnected&&ready){
                art=part;
                if(sleeve)button.before(switchView);
                else button.after(toggle);
              }
            });
            button.style.aspectRatio='auto';
            ready=true;
            readFields();
            if(box.querySelector('ss-hoodie-review'))this.dispatchEvent(new Event('ss-preview-ready',{bubbles:true}));
            else redraw();
            button.innerHTML='<span aria-hidden="true"><svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="10" cy="10" r="7"/><path d="m15 15 6 6M6 10h8M10 6v8"/></svg></span>';
            button.setAttribute('aria-label','Enlarge '+key.toLowerCase()+' preview');
            button.prepend(mini);
            button.onclick=()=>{dialog.showModal(); redraw();};
          } catch {
            button.style.aspectRatio='auto';
            ready=false;this.photoLayer=null;art=photo=null;toggle.remove();switchView.remove();
            button.textContent='Preview unavailable · Tap to retry';
            button.setAttribute('aria-label','Retry '+key.toLowerCase()+' preview');
            button.onclick=load;
          }
          button.disabled=false;
        };
        this.redraw=redraw;
        this.readFields=()=>{if(ready)readFields();};
        load();
      });
    }
  }
  // Warm model files near the button. No shopper fields leave the browser.
  class HoodieSpin extends HTMLElement {
    connectedCallback(){
      if(this.controller)return;
      const controller=this.controller=new AbortController(),{signal}=controller;
      const womensTee=this.dataset.model==='AOP261',tee=teeModels.includes(this.dataset.model),item=tee?'shirt':'hoodie';
      const kids=this.dataset.model==='AOP384';
      const body=kids?[2400,3600]:[3150,4350],arm=kids?[2250,1050]:[3150,1500];
      const junior=kids||this.dataset.model==='AOP385'?{
        product:kids?'kidstee':'youthtee',neck:kids?948:924,bottom:kids?3280:3980,
        panels:{front:body,back:body,left:arm,right:arm}
      }:null;
      const selector=tee?'[data-panel-model="'+this.dataset.model+'"]':'[data-ss-hoodie]';
      const shadow=this.shadowRoot||this.attachShadow({mode:'open'});
      shadow.innerHTML=`<style>
        :host{display:block;margin:12px 0}button{width:100%;min-height:46px;border:1px solid #29465e;border-radius:12px;background:#142e46;color:white;font:600 15px system-ui;cursor:pointer}
        button:disabled{opacity:.72}#big3 button{width:auto}
        #mini{position:relative;aspect-ratio:1.24;background:radial-gradient(ellipse,#fff,#ebebe7);border-radius:14px;overflow:hidden;margin-bottom:8px}
        #mini canvas{pointer-events:none}#note{display:block;font:13px/1.4 system-ui;margin-top:6px}
      </style><div id="mini" hidden></div><button type="button" id="spin" aria-haspopup="dialog">&#x26f6; View ${item} in 3D</button><span id="note" role="status"></span>`;
      const mini=shadow.getElementById('mini'),btn=shadow.getElementById('spin'),note=shadow.getElementById('note');
      const form=this.closest('form')||this.parentElement,items=()=>Array.from(form.querySelectorAll(selector+' ss-aop-preview'));
      let api,frame,angle=0;
      const check=control('Review my '+item+' in 3D',()=>btn.click());
      check.setAttribute('aria-haspopup','dialog');
      check.style.cssText='min-height:44px;width:100%;border-radius:12px;background:#142e46;color:white;border:0;cursor:pointer;margin:10px 0;font:600 14px system-ui';
      const placement=form.querySelector(tee?selector+' ss-hoodie-review':'[data-ss-hoodie] ss-hoodie-review');
      const showCheck=()=>{
        check.hidden=!Array.from(form.querySelectorAll(selector+' input')).some(i=>i.value.trim());
      };
      if(placement){placement.before(check);showCheck();form.addEventListener('input',showCheck,{signal})}
      const progress=message=>{note.textContent=message;check.textContent=message};
      const update=()=>{
        if(signal.aborted||!api)return;
        cancelAnimationFrame(frame);
        frame=requestAnimationFrame(()=>{
          if(signal.aborted)return;
          items().forEach(p=>p.readFields?.());
          api.update(angle);
          note.textContent=form.querySelector(selector+'[data-examples]')?'Sample text. Enter your own details below.':'Estimated placement. Check spelling before adding to cart.';
        });
      };
      const focus=e=>{
        const item=items().find(p=>p.owns?.(e.target));
        if(item){angle=({back:Math.PI,left:-Math.PI/2,right:Math.PI/2})[item.dataset.panel]||0;update()}
      };
      form.addEventListener('input',focus,{signal});
      form.addEventListener('focusin',focus,{signal});
      form.addEventListener('ss-preview-ready',update,{signal});
      form.addEventListener('click',e=>{if(e.target.closest('.ss-hoodie-tabs'))update()},{signal});
      signal.addEventListener('abort',()=>{cancelAnimationFrame(frame);check.remove();api?.dispose()});
      const names=tee?['front','back','left','right']:['front','back','left','right','pocket','hood'];
      const panels={},pending=new Map();
      const moduleURL=location.origin+root+'hoodie388.js?v=spin-2';
      const viewerCode=()=>import(moduleURL);
      const panel=n=>{
        if(!pending.has(n))pending.set(n,image(this.dataset.source+'spin-'+n+'.jpg?v=40').then(img=>{
          panels[n]=img;
          if(!signal.aborted&&btn.disabled){
            const count=Object.keys(panels).length;
            progress(count===names.length?'Opening 3D preview…':'Loading '+item+' panels '+count+' / '+names.length)
          }
        }).catch(e=>{pending.delete(n);throw e}));
        return pending.get(n)
      };
      const warm=()=>{
        if(signal.aborted||document.hidden||api)return;
        viewerCode().then(m=>m.warmMesh?.(tee)).catch(()=>{});
      };
      const net=navigator.connection;
      if(!net?.saveData&&!/2g/.test(net?.effectiveType||'')){
        const intent=()=>{warm();if(!api&&!signal.aborted)Promise.all(names.map(panel)).catch(()=>{})};
        for(const el of [btn,check])for(const event of ['pointerenter','focus','pointerdown'])el.addEventListener(event,intent,{signal,once:true});
        form.addEventListener('input',intent,{signal,once:true});
        const idle=()=>{
          if(signal.aborted)return;
          const queue=()=>window.requestIdleCallback?window.requestIdleCallback(warm,{timeout:1800}):setTimeout(warm,150);
          if(!window.IntersectionObserver){queue();return}
          const observer=new IntersectionObserver(entries=>{
            if(entries.some(e=>e.isIntersecting)){observer.disconnect();queue()}
          },{rootMargin:'640px'});
          observer.observe(btn);signal.addEventListener('abort',()=>observer.disconnect(),{once:true})
        };
        if(document.readyState==='complete')idle();else window.addEventListener('load',idle,{signal,once:true})
      }
      btn.onclick=async()=>{
        if(api){items().forEach(p=>p.readFields?.());api.open(angle);return}
        btn.disabled=check.disabled=true;progress('Preparing your '+item+'…');
        try{
          const [module]=await Promise.all([viewerCode().then(async m=>{await m.warmMesh?.(tee);return m}),...names.map(panel)]);
          if(signal.aborted)return;
          for(const p of items()){p.readFields?.();if(!p.photoLayer)throw Error('Letters loading')}
          const viewer=await module.mount(null,{tee,womensTee,junior,host:shadow,root:mini,black:this.dataset.thread==='black',
            key(n){
              const layer=items().find(p=>p.dataset.panel===n)?.photoLayer;
              return JSON.stringify([layer?.name,layer?.digits,layer?.t]);
            },
            draw(n,g){
              g.drawImage(panels[n],0,0,100,100);
              const l=items().find(p=>p.dataset.panel===n)?.photoLayer;
              if(l&&(l.name||l.digits)){
                // The lettering engine measures widths in % of panel width.
                const torso=n==='front'||n==='back';
                const ratio=junior?junior.panels[n][1]/junior.panels[n][0]:womensTee?(torso?4950/3900:1500/2475):tee?(torso?5400/4200:1800/3000):1;
                g.save();g.scale(1,1/ratio);
                letter(g,{...l.t,y:l.t.y*ratio},l.name,l.digits,l.tile);
                g.restore();
              }
            }});
          if(signal.aborted){viewer.dispose();return}
          api=viewer;mini.hidden=false;btn.textContent='Expand 3D view';
          api.open(angle);
          note.textContent=form.querySelector(selector+'[data-examples]')?'Sample text. Enter your own details below.':'Estimated placement. Check spelling before adding to cart.';
        }catch(error){
          if(signal.aborted)return;
          note.textContent='3D is unavailable. Your photos and personalization still work.';
          btn.textContent='Retry 3D preview';
        }finally{btn.disabled=check.disabled=false;check.textContent=api?'Review my '+item+' in 3D':'Retry 3D preview'}
      };
    }
    disconnectedCallback(){this.controller?.abort();this.controller=null}
  }
  customElements.define('ss-hoodie-spin',HoodieSpin);
  customElements.define('ss-aop-preview',PanelPreview);
  customElements.define('ss-tee-sides',TeeSides);
})();
