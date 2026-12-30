(()=>{
  if(window.ssJerseyProof)return;
  let loading;
  window.ssJerseyProof=async function(name,number){
    name=(name||'').trim().replaceAll('’',"'");
    if(!/^(?=.*[A-Za-zÀ-ÖØ-öø-ÿ])[A-Za-zÀ-ÖØ-öø-ÿ '.-]{1,12}$/.test(name)||!/^\d{1,3}$/.test(number||''))throw Error('Enter a name and number.');
    if(!loading){
      const base='/apps/ss/pro-builder-assets/designs/';
      const image=new Image();image.src=base+'file/flag-batter-v2.png';
      const face=new FontFace('SSPlayerBlock','url("'+base+'player-block.ttf")');
      loading=Promise.all([image.decode(),face.load()]).then(()=>{document.fonts.add(face);return image})
        .catch(e=>{loading=null;throw e});
    }
    const art=await loading;
    const source=document.createElement('canvas'),canvas=document.createElement('canvas');
    source.width=1536;source.height=3072;
    drawPlayer(source,name,String(number));
    canvas.width=720;canvas.height=666;
    canvas.getContext('2d').drawImage(source,362,1110,900,832,0,0,720,666);
    canvas.setAttribute('aria-label',name.toUpperCase()+' '+number+' jersey preview');
    source.width=source.height=1;
    return canvas;
  function drawPlayer(canvas,name,number){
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
      const canvas=await window.ssJerseyProof(box.dataset.jerseyName,box.dataset.jerseyNumber);
      canvas.style.cssText='width:100%;max-width:260px;height:auto;border-radius:10px;margin:8px 0';
      holder.replaceChildren(canvas);
    }catch{delete box.dataset.busy;holder.textContent='Preview unavailable. Check the spelling and number above.'}
  },true);
})();