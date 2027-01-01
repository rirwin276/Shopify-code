(()=>{
  if(window.ssJerseyProof)return;
  const cache={};
  window.ssJerseyProof=async function(name,number,diamond=false,lettering,palette){
    const key=diamond?(diamond===true?'camo-diamond-v1':diamond):'flag-batter-v2',ice=key.startsWith('ice-'),stitched=key.startsWith('stitch-'),usa=key.startsWith('fb-')||stitched||key.startsWith('soft-')||ice||key==='liberty-dip-v1'||key==='stars-plate-v1';
    name=(name||'').trim().replaceAll('’',"'");
    if(!/^(?=.*[A-Za-zÀ-ÖØ-öø-ÿ])[A-Za-zÀ-ÖØ-öø-ÿ '.-]{1,12}$/.test(name)||!/^\d{1,3}$/.test(number||''))throw Error('Enter a name and number.');
    const selectedCamo=['fb-1-v1','fb-4-v1','camo-diamond-v1','ice-camo-v1'].includes(key) && /^[0-9a-f]{12}$/.test(palette)?palette:'';
    const cacheId=key+selectedCamo;
    if(!cache[cacheId]){
      const base='/apps/ss/pro-builder-assets/designs/';
      const image=new Image();image.src=base+'file/'+(stitched?'stitch-seams-v1':key==='soft-freedom-v2'?'soft-freedom-v1':key)+'.png';
      const face=new FontFace('SSPlayerBlock','url("'+base+'player-block.ttf")');
      cache[cacheId]=Promise.all([image.decode(),face.load()]).then(async()=>{if(selectedCamo&&!key.startsWith('fb-')){const masks=await fetch(base+'file/'+(key==='ice-camo-v1'?'ice':'diamond')+'-layers-v1.svg');
          if(!masks.ok)throw Error('Camo layers unavailable');
          const svg=new DOMParser().parseFromString(await masks.text(),'image/svg+xml');
          image.camoPaths=['team-1','team-2'].map(id=>new Path2D(svg.getElementById(id).getAttribute('d')));}if(diamond){const glyphs=await fetch(base+'diamond-v7.json').then(r=>r.json());image.diamond=glyphs;image.template=key==='soft-freedom-v2'?'soft-freedom-v1':key;image.layout=['soft-freedom-v7','soft-freedom-v8'].includes(key)?[1076,612,589,196,57,-.048,210,198,2690,3794]:['soft-freedom-v3','soft-freedom-v4','soft-freedom-v5','soft-freedom-v6','soft-freedom-v7','soft-freedom-v8'].includes(key)?[1060,542,615,244,59,0,225,203,2690,3794]:glyphs.layouts[image.template];if(stitched){image.wood=new Image();image.wood.src=base+'file/stitch-wood-v1.png';await image.wood.decode()}}document.fonts.add(face);return image})
        .catch(e=>{cache[cacheId]=null;throw e});
    }
    const art=await cache[cacheId];
    const source=document.createElement('canvas'),canvas=document.createElement('canvas');
    source.width=diamond?1188:1536;source.height=key.startsWith('fb-')?1188:key==='soft-mom-v1'?1120:key==='soft-dad-v1'?1392:stitched?1697:['soft-freedom-v3','soft-freedom-v4','soft-freedom-v5','soft-freedom-v6','soft-freedom-v7','soft-freedom-v8'].includes(key)?Math.round(1188*3794/2690):/^soft-(freedom|white)-/.test(key)?2376:key==='soft-diamond-v1'?1320:key.startsWith('soft-')?1300:['ice-camo-v1','ice-glory-v1'].includes(key)?1188:ice?(key==='ice-salute-v1'?1663:792):key==='liberty-dip-v1'?1188:key==='stars-plate-v1'?1300:diamond?1324:3072;
    drawPlayer(source,name,String(number));
    canvas.width=720;canvas.height=diamond?450:666;
    if(usa){
      const proof=key==='soft-freedom-v2'?wideFlag(source):source;
      canvas.height=Math.round(canvas.width*proof.height/proof.width);
      const ctx=canvas.getContext('2d');ctx.fillStyle=(key.startsWith('fb-')||key==='soft-mom-v1')?'#eeeeeb':['soft-freedom-v3','soft-freedom-v4','soft-freedom-v5','soft-freedom-v6','soft-freedom-v7','soft-freedom-v8'].includes(key)?'#bfc5c7':key==='soft-freedom-v2'?'#e4d5c2':'#151518';ctx.fillRect(0,0,canvas.width,canvas.height);
      ctx.drawImage(proof,0,0,canvas.width,canvas.height);
    }else if(diamond)canvas.getContext('2d').drawImage(source,245,305,680,425,0,0,720,450);
    else
    canvas.getContext('2d').drawImage(source,362,1110,900,832,0,0,720,666);
    canvas.setAttribute('aria-label',name.toUpperCase()+' '+number+' print preview');
    source.width=source.height=1;
    return canvas;
  function wideFlag(source){
    const out=document.createElement('canvas');
    out.width=1345;out.height=1897;
    const pen=out.getContext('2d');pen.scale(.5,.5);
    pen.drawImage(source,227*source.width/2048,153*source.height/4096,1711*source.width/2048,3794*source.height/4096,490,0,1711,3794);
    for(const [ink,points] of [["#001841",[[0,702],[42,736],[109,536],[107,662],[145,601],[145,3312],[95,3275],[63,3460],[24,3175],[24,3295],[0,3212]]],["#ffffff",[[73,1048],[89,1087],[132,1091],[100,1119],[109,1160],[73,1138],[37,1160],[46,1119],[14,1091],[57,1087]]],["#ffffff",[[73,1468],[89,1507],[132,1511],[100,1539],[109,1580],[73,1558],[37,1580],[46,1539],[14,1511],[57,1507]]],["#ffffff",[[73,1888],[89,1927],[132,1931],[100,1959],[109,2000],[73,1978],[37,2000],[46,1959],[14,1931],[57,1927]]],["#ffffff",[[73,2308],[89,2347],[132,2351],[100,2379],[109,2420],[73,2398],[37,2420],[46,2379],[14,2351],[57,2347]]],["#ffffff",[[73,2728],[89,2767],[132,2771],[100,2799],[109,2840],[73,2818],[37,2840],[46,2799],[14,2771],[57,2767]]],["#ed001f",[[214,440],[256,474],[358,274],[356,400],[394,339],[394,3644],[344,3607],[312,3792],[238,3507],[238,3627],[214,3544]]],["#001841",[[2690,702],[2648,736],[2581,536],[2583,662],[2545,601],[2545,3312],[2595,3275],[2627,3460],[2666,3175],[2666,3295],[2690,3212]]],["#ffffff",[[2617,1048],[2633,1087],[2676,1091],[2644,1119],[2653,1160],[2617,1138],[2581,1160],[2590,1119],[2558,1091],[2601,1087]]],["#ffffff",[[2617,1468],[2633,1507],[2676,1511],[2644,1539],[2653,1580],[2617,1558],[2581,1580],[2590,1539],[2558,1511],[2601,1507]]],["#ffffff",[[2617,1888],[2633,1927],[2676,1931],[2644,1959],[2653,2000],[2617,1978],[2581,2000],[2590,1959],[2558,1931],[2601,1927]]],["#ffffff",[[2617,2308],[2633,2347],[2676,2351],[2644,2379],[2653,2420],[2617,2398],[2581,2420],[2590,2379],[2558,2351],[2601,2347]]],["#ffffff",[[2617,2728],[2633,2767],[2676,2771],[2644,2799],[2653,2840],[2617,2818],[2581,2840],[2590,2799],[2558,2771],[2601,2767]]],["#ed001f",[[2476,440],[2434,474],[2332,274],[2334,400],[2296,339],[2296,3644],[2346,3607],[2378,3792],[2452,3507],[2452,3627],[2476,3544]]]]){
      pen.fillStyle=ink;pen.beginPath();for(const [x,y] of points)pen.lineTo(x,y);pen.closePath();pen.fill();
    }
    return out;
  }
  function drawDiamond(canvas,art,name,number){
    const ctx=canvas.getContext('2d'), glyphs=art.diamond;
    ctx.setTransform(1,0,0,1,0,0);
    ctx.clearRect(0,0,canvas.width,canvas.height);
    ctx.drawImage(art,0,0,canvas.width,canvas.height);
    if(art.template?.startsWith('fb-')){
      const ix=art.template[3],s=canvas.width/1254;
      const [cx,cy,w,h,tilt,bend,nx,ny,nw,nh,slant,ink,edge,stroke]={
 "1":[445,227,477,100,0.31,0.00057,402,376,398,276,0.31,"#fff4de","#130c1c",17],
 "2":[625,332,306,64,0,0.00045,626,425,253,197,0,"#101015","#ffffff",2],
 "3":[627,45,1090,197,0,0.00027,627,354,904,550,0,"#061931","#fff8e7",20],
 "4":[637,973,753,94,0.097,0.00013,678,419,229,152,-0.32,"#fffcee","#210c32",7],
 "5":[623,656,620,89,0,0.00055,623,790,334,195,0,"#ffefcb","#351502",10],
 "6":[627,49,795,144,0,0,627,289,1100,820,0,"#121216","#faf8ec",15]
}[ix];
      ctx.save();
      ctx.lineJoin='round';
      ctx.clearRect(0,0,canvas.width,canvas.height);
      if(ix!=='3'){
        if(selectedCamo && (ix==='1'||ix==='4')){
          if(art.fbInk!==selectedCamo){
            const src=document.createElement('canvas');
            src.width=src.height=1254;
            const pen=src.getContext('2d');pen.drawImage(art,0,0);
            const img=pen.getImageData(0,0,1254,1254),d=img.data;
            const colors=selectedCamo.match(/../g).map(v=>parseInt(v,16));
            for(let i=0;i<d.length;i+=4){
              const r=d[i],g=d[i+1],b=d[i+2];
              if(!d[i+3])continue;
              const purple=b-g>22&&r-g>6&&b>r*.94;
              if(!purple&&!(r-g>45&&g-b>30&&r>175&&b<65&&(ix==='1'||(r>230&&b<34))))continue;
              for(let k=0;k<3;k++)d[i+k]=colors[(purple?0:3)+k]*(purple?Math.min(1.45,b/128):r/255);
            }
            pen.putImageData(img,0,0);art.fbInk=selectedCamo;art.fbImage=src;
          }
          ctx.drawImage(art.fbImage,0,0,canvas.width,canvas.height);
        }else ctx.drawImage(art,0,0,canvas.width,canvas.height);
      }
      ctx.scale(s,s);
      const chars=Array.from(name.toUpperCase(),c=>glyphs.letters[c]||[230,[]]),gap=160;
      const top=Math.min(...chars.flatMap(([,ps])=>ps.flat().map(p=>p[1])));
      const total=chars.reduce((a,[v])=>a+v+gap,-gap),sx=Math.min(h/600,w/total);
      let x=-total*sx/2;
      const point=(x,y,a,b,t)=>[a+x+t*y,b+y-t*x];
      function print(groups,weight,bold){
        const outline=new Path2D();
        for(const paths of groups)for(const path of paths){
          path.forEach(([x,y],i)=>i?outline.lineTo(x,y):outline.moveTo(x,y));outline.closePath();
        }
        if(ix==='3'&&!bold){ctx.lineWidth=weight+25;ctx.strokeStyle='#ee7224';ctx.stroke(outline)}
        ctx.lineWidth=weight+bold;ctx.strokeStyle=edge;ctx.stroke(outline);
        ctx.fillStyle=ink;ctx.fill(outline,'evenodd');
        if(bold){ctx.lineWidth=bold;ctx.strokeStyle=ink;ctx.stroke(outline)}
        if(ix==='6'&&!bold){
          ctx.save();ctx.clip(outline,'evenodd');ctx.fillStyle=edge;
          for(const y of [402,700,998]){
            ctx.fillRect(0,y-2.5,1254,5);
            for(let i=0;i<25;i++){const l=i%5?12:23;ctx.fillRect(73+i*46,y-l,4,l*2)}
          }
          ctx.restore();
        }
      }
      print(chars.map(([wd,ps])=>{
        const paths=ps.map(path=>path.map(([u,v])=>point(x+u*sx,(v-top)*h/(750-top)+bend*(x+u*sx)**2,cx,cy,tilt)));
        x+=(wd+gap)*sx;return paths;
      }),stroke,Math.min(58*sx,h*.065));
      const span=number.length*121-21,k=Math.min(nw/span,nh/120);
      print(Array.from(number,(c,i)=>glyphs.numbers[+c].map(path=>path.map(([u,v])=>point((121*i+u-span/2)*k,v*nh/168,nx,ny,slant)))),stroke*1.4,0);
      if(ix==='3')ctx.drawImage(art,0,380,1254,1254);
      if(ix==='6'&&number.length===2){
        ctx.beginPath();ctx.ellipse(627,699,31,410,0,0,Math.PI*2);ctx.fillStyle=ink;ctx.fill();
        ctx.fillStyle=edge;ctx.fillRect(624,320,6,758);ctx.strokeStyle=ink;ctx.lineWidth=2.5;
        for(let i=0;i<9;i++){ctx.beginPath();ctx.roundRect(573,390+i*77,108,21,8);ctx.fill();ctx.stroke()}
      }
      ctx.restore();return;
    }
    if(selectedCamo && art.camoPaths){
      ctx.save();ctx.scale(canvas.width/1188,canvas.height/(art.template==='ice-camo-v1'?1188:1324));
      ctx.lineJoin='round';ctx.lineWidth=1.3;
      art.camoPaths.forEach((path,i)=>{
        ctx.fillStyle=ctx.strokeStyle='#'+selectedCamo.slice(i*6,i*6+6);
        ctx.fill(path,'evenodd');ctx.stroke(path);
      });
      ctx.restore();
    }
    ctx.scale(canvas.width/700,canvas.width/700);
    if(/^soft-(mom|dad)-v1$/.test(art.template))return parentText(ctx,glyphs,art.template,name,number);
    function parentText(ctx,g,key,name,number){
 const mom=key==='soft-mom-v1',ink=mom?'#090a0c':'#ffffff';
 ctx.fillStyle=ctx.strokeStyle=ink;ctx.lineJoin='round';
 function glyph(paths,x,y,w,h,bold){
  if(!paths.length)return;
  const xs=paths.flat().map(p=>p[0]),l=Math.min(...xs),r=Math.max(...xs);
  ctx.beginPath();for(const poly of paths){poly.forEach(([u,v],i)=>ctx[i?'lineTo':'moveTo'](x+(u-l)*w/(r-l),y+v*h/(bold?750:168)));ctx.closePath()}
  ctx.fill('evenodd');if(bold){ctx.lineWidth=bold;ctx.stroke()}
 }
 if(!mom){
  const label=Array.from(name.toUpperCase()),step=Math.min(132,762/label.length);
  label.forEach((c,i)=>glyph(g.letters[c]?.[1]||[],546,410+(i-label.length/2+.1)*step,82,.8*step,5));
 }
 const k=mom?.56:1.07,x=(mom?350:265)-(number.length*121+90)*k/2,y=mom?3:610;
 ctx.save();ctx.translate(x,y);ctx.scale(k,k);
 ctx.fill(new Path2D('M26 30 H4 V54 H21 L15 84 H0 V108 H10 L6 130 H28 L32 108 H52 L48 130 H70 L74 108 H93 V84 H79 L85 54 H99 V30 H90 L96 2 H74 L68 30 H48 L54 2 H32 Z M43 54 H63 L57 84 H37 Z'),'evenodd');
 Array.from(number).forEach((d,i)=>glyph(g.numbers[+d],111+i*121,0,100,168,0));ctx.restore()
}

    ctx.lineJoin='round';
    if(art.template?.startsWith('stitch-')){
      const label=Array.from(name.toUpperCase()),step=Math.min(180,744/label.length);
      const fill=lettering;
      if(!Object.hasOwn(glyphs.inks,fill))throw Error('Choose a lettering fill');
      const ink=glyphs.inks[fill];
      function glyph(paths,cx,cy,sx,sy,weight){
        if(!paths.length)return;
        const mid=i=>{const axis=paths.flat().map(p=>p[i]);return (Math.min(...axis)+Math.max(...axis))/2};
        const mx=mid(0),my=mid(1);
        ctx.beginPath();
        for(const path of paths){
          path.forEach(([x,y],i)=>{const a=cx+(x-mx)*sx,b=cy+(y-my)*sy;i?ctx.lineTo(a,b):ctx.moveTo(a,b)});
          ctx.closePath();
        }
        for(const [color,w] of [['#101018',weight+12],[fill==='White'?ink:'#fffaf1',weight+8],['#101018',weight+4]]){
          ctx.strokeStyle=color;ctx.lineWidth=w;ctx.stroke();
        }
        ctx.save();
        if(fill==='Camo')ctx.scale(.25,.25);
        ctx.fillStyle=ctx.strokeStyle=fill==='Camo'?ctx.createPattern(art.wood,'repeat'):ink;
        ctx.lineWidth=weight*(fill==='Camo'?4:1);ctx.fill('evenodd');ctx.stroke();
        ctx.restore();
      }
      label.forEach((c,i)=>{
        if(c===' ')return;
        const [width,paths]=glyphs.letters[c],top=Math.min(0,...paths.flat().map(p=>p[1]));
        glyph(paths,350,400+(i-(label.length-1)/2)*step,Math.min(187/Math.max(540,width),step*.00191),(step*.82-11)/(750-top),Math.min(6,step*.036));
      });
      Array.from(number).forEach((d,i)=>glyph(glyphs.numbers[+d],350+(i-(number.length-1)/2)*164,888,1.4,.93,2));
      return;
    }
    const ink='#100e09',cream='#ffe7b4',gold='#d99537';
    function paint(paths,levels){
      ctx.beginPath();
      for(const path of paths){
        path.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));
        ctx.closePath();
      }
      for(const [color,w] of levels){
        if(w){ctx.lineWidth=w;ctx.strokeStyle=color;ctx.stroke()}
        else{ctx.fillStyle=color;ctx.fill('evenodd')}
      }
    }
    const letters=Array.from(name.toUpperCase(),c=>glyphs.letters[c]||[230,[]]);
    const gap=letters.length<=4?175:143,total=letters.reduce((w,[size])=>w+size+gap,-gap);
    if(art.layout?.length===10){
      const [original,cx,cy,w,h,slope,nw,nh]=art.layout;
      ctx.setTransform(canvas.width/original,0,0,canvas.width/original,0,0);
      const flag=art.template.startsWith('soft-');
      const color=['soft-freedom-v1','soft-freedom-v3','soft-freedom-v4','soft-freedom-v5','soft-freedom-v6','soft-freedom-v7','soft-freedom-v8'].includes(art.template)?'#03163b':art.template==='ice-rush-v1'?'#001945':'#000000';
      const point=(x,y)=>[cx+x+slope*y,cy+y-slope*x];
      const top=Math.min(...letters.flatMap(([,paths])=>paths.flat().map(p=>p[1])));
      const sx=Math.min(.064,w/total);
      let x=-total*sx/2;
      for(const [width,paths] of letters){
        paint(paths.map(path=>path.map(([u,v])=>point(x+u*sx,(v-top)*h/(750-top)+(['soft-freedom-v7','soft-freedom-v8'].includes(art.template)?.00055:flag?.00165:.00065)*(x+u*sx)**2))),[[color,0],[color,Math.min(3,65*sx)]]);
        x+=(width+gap)*sx;
      }
      const span=number.length*121-21,k=Math.min(nh/146,nw/span);
      Array.from(number).forEach((digit,i)=>paint(glyphs.numbers[+digit].map(path=>path.map(([u,v])=>point((flag&&!['soft-freedom-v3','soft-freedom-v4','soft-freedom-v5','soft-freedom-v6','soft-freedom-v7','soft-freedom-v8'].includes(art.template)?20:0)+(121*i+u-span/2)*k,h+(flag?34:21)+v*nh/168))),[[color,0]]));
      return;
    }
    if(art.layout){
      const [cx,cy,w,h,bend,nx,ny,nw,nh]=art.layout;
      const camo=art.template==='ice-camo-v1',puck=camo||art.template==='ice-glory-v1';
      const olive=art.template==='soft-diamond-v1',soft=art.template?.startsWith('soft-');
      const [navy,white,red]=olive?['#ffec36','#222208','#ffec36']:camo?['#201608','#ffedc1','#bf8732']:['#061738','#fff9ec','#d51a27'];
      const sx=Math.min(olive ? .083 : puck ? .15 : .104,w/total),bold=Math.min(puck?9:4,(puck?92:58)*sx);
      if(olive && cx-total*sx/2>251){
        for(const side of [-1,1])for(const dy of [22,32]){
          const start=total*sx/2+13;
          paint([[[start,0],[140,2],[140,5],[start,6]].map(([u,v])=>[cx+side*u,cy+dy+v+bend*u*u])],[[white,0]]);
        }
      }
      if(puck && cx-total*sx/2>218){
        for(const side of [-1,1])for(const [dy,length] of [[49,1],[66,.78]]){
          const start=total*sx/2+19,end=start+(178-start)*length;
          paint([[[start,0],[end,4],[end,7],[start,11]].map(([u,v])=>[cx+side*u,cy+dy+v+bend*u*u])],[[red,0]]);
        }
      }
      let x=cx-total*sx/2;
      const top=Math.min(...letters.flatMap(([,paths])=>paths.flat().map(p=>p[1])));
      for(const [width,paths] of letters){
        const shapes=paths.map(path=>path.map(([u,v])=>[x+u*sx,cy+(v-top)*h/(750-top)+bend*(x+u*sx-cx)**2]));
        paint(shapes,olive?[[white,0],[white,bold]]:[[navy,bold+Math.min(12,sx*220)],[red,bold+Math.min(7,sx*120)],[navy,bold+Math.min(3,sx*70)],[white,0],[white,bold]]);
        x+=(width+gap)*sx;
      }
      const span=number.length*121-21,k=Math.min(nh/155,nw/span),[fill,edge]=['soft-dip-v1','liberty-dip-v1'].includes(art.template)?[navy,white]:[white,navy];
      Array.from(number).forEach((digit,i)=>{
        const shapes=glyphs.numbers[+digit].map(path=>path.map(([u,v])=>[nx+(121*i+u-span/2)*k,ny+v*nh/168]));
        paint(shapes,olive?[[fill,0],[fill,1.5]]:soft?[[fill,0],[edge,10],[red,6],[fill,1.5]]:puck?[[fill,0],[edge,14],[red,10],[fill,3]]:[[fill,0],[edge,10],[red,6],[edge,2]]);
      });
      return;
    }
    const sx=Math.min(.073,341/total),bold=Math.min(4.2,68*sx);
    let x=345-total*sx/2;
    const top=Math.min(...letters.flatMap(([,paths])=>paths.flat().map(p=>p[1]))),sy=49/(750-top);
    const point=(u,v)=>[u,219+(v-top)*sy+.00138*(u-345)**2];
    if(x>235)for(const side of [-1,1])for(const [dy,length] of [[19,1],[29,.72]]){
      const start=345-x+15,end=start+Math.min(61,(149-start)*length);
      paint([[[start,dy],[end,dy+2],[end,dy+4],[start,dy+6]].map(([u,v])=>point(345+side*u,top+v/sy))],[[gold,0]]);
    }
    for(const [width,paths] of letters){
      paint(paths.map(path=>path.map(([u,v])=>point(x+u*sx,v))),[[ink,bold+3],[cream,0],[cream,bold]]);
      x+=(width+gap)*sx;
    }
    const span=number.length*121-21,k=Math.min(.70,196/span);
    Array.from(number).forEach((digit,i)=>{
      const shapes=glyphs.numbers[+digit].map(path=>path.map(([u,v])=>[345+(121*i+u-span/2)*k,number.length===3?296+v*.57:286+v*.627]));
      paint(shapes,[[cream,0],[ink,9],[gold,5],[ink,1.5]]);
    });
  }
  function drawPlayer(canvas,name,number){
    if(art.diamond)return drawDiamond(canvas,art,name,number);
    const ctx=canvas.getContext('2d');
    ctx.setTransform(1,0,0,1,0,0);
    ctx.clearRect(0,0,canvas.width,canvas.height);
    ctx.drawImage(art,0,0,canvas.width,canvas.height);
    ctx.scale(canvas.width/887,canvas.height/1774);
    ctx.fillStyle=ctx.strokeStyle='#000';
    ctx.font='240px SSPlayerBlock';ctx.textBaseline='alphabetic';ctx.textAlign='left';
    const letters=Array.from(name.toUpperCase(),ch=>({ch,m:ctx.measureText(ch)}));
    const top=Math.max(...letters.map(({m})=>m.actualBoundingBoxAscent));
    const bottom=Math.max(...letters.map(({m})=>m.actualBoundingBoxDescent));
    const width=letters.reduce((w,{ch,m})=>w+(ch===' '?57:m.actualBoundingBoxLeft+m.actualBoundingBoxRight+19),-11);
    const sx=Math.min(.37,330/width),sy=Math.min(59/(top+bottom+8),1.6*sx);
    ctx.save();ctx.translate(469,763);ctx.scale(sx,sy);ctx.lineWidth=8;ctx.lineJoin='round';
    let x=-width/2;
    for(const {ch,m} of letters){
      if(ch===' '){x+=57;continue}
      const left=x+4+m.actualBoundingBoxLeft, y=(top-bottom)/2;
      ctx.strokeText(ch,left,y);ctx.fillText(ch,left,y);
      x+=m.actualBoundingBoxLeft+m.actualBoundingBoxRight+19;
    }
    ctx.restore();
    // Cut-corner jersey numerals, drawn without any outline.
    const glyphs=[
      'M20 0H80L100 20V148L80 168H20L0 148V20Z M34 33H66V135H34Z',
      'M10 24L40 0H70V136H93V168H10V136H34V39L10 52Z',
      'M0 20L20 0H80L100 20V80L34 125V136H100V168H0V108L66 63V32H34V54H0Z',
      'M0 20L20 0H80L100 20V69L85 83L100 98V148L80 168H20L0 148V115H34V136H66V100H32V68H66V32H34V53H0Z',
      'M0 94L48 0H90V96H100V126H90V168H56V126H0Z M30 96H56V43Z',
      'M0 0H100V32H34V63H80L100 83V148L80 168H20L0 148V116H34V136H66V95H0Z',
      'M0 20L20 0H80L100 20V49H66V32H34V65H80L100 85V148L80 168H20L0 148Z M34 96H66V136H34Z',
      'M0 0H100V32L51 168H14L63 32H32V53H0Z',
      'M20 0H80L100 20V69L85 84L100 99V148L80 168H20L0 148V99L15 84L0 69V20Z M34 31H66V68H34Z M34 100H66V137H34Z',
      'M0 20L20 0H80L100 20V148L80 168H20L0 148V119H34V136H66V103H20L0 83Z M34 32H66V72H34Z'
    ];
    const k=Math.min(1.39,292/(110*number.length-10));
    ctx.translate(469-(110*number.length-10)*k/2,814);ctx.scale(k,1.39);
    for(const digit of number){ctx.fill(new Path2D(glyphs[Number(digit)]),'evenodd');ctx.translate(110,0)}
  }

  };
  document.addEventListener('toggle',async e=>{
    const box=e.target;
    if(!box.matches?.('details[data-jersey-name]')||!box.open||box.dataset.busy)return;
    box.dataset.busy='yes';
    const holder=box.querySelector('div');
    try{
      const canvas=await window.ssJerseyProof(box.dataset.jerseyName,box.dataset.jerseyNumber,box.dataset.diamond,box.dataset.fill,box.dataset.camo);
      canvas.style.cssText='width:100%;max-width:260px;height:auto;border-radius:10px;margin:8px 0';
      holder.replaceChildren(canvas);
    }catch{delete box.dataset.busy;holder.textContent='Preview unavailable. Check the spelling and number above.'}
  },true);
})();
