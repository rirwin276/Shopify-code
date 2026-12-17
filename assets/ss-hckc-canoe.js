/* Hoosier Canoe and Kayak Club • U-turn and wave reveal.
   The original Liquid image owns layout, the final frame and the fallback. */
(() => {
  'use strict';
  const key = 'ss:hckc:canoe:1';
  const selector = 'button[data-hckc-emblem]';
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const pi = Math.PI, { cos, sin, pow } = Math;
  const paper = '#f7f4e9', blue = '#0131ab', yellow = '#f1ad01', shade = '#e39500', light = '#ffca32';
  const clamp = x => Math.max(0, Math.min(1,x));
  const mix = (a,b,t) => a + (b-a)*t;
  function ease(a,b,t) {
    const p = clamp((t-a)/(b-a));
    return p*p*(3-2*p);
  }

  function painter(c, logo, data) {
    const {w,h,photoWidth,photoHeight,ox,oy,left} = data;
    // Dimensions are measured from the complete club artwork including its margins.
    const s = photoWidth/1316, endX = ox+752*s, endY = oy+322*photoHeight/2200;
    function line(pts,col,w,alpha=1) {
      if(!pts.length||alpha<=0||w<=0)return
      c.save(); c.globalAlpha*=alpha;c.strokeStyle=col;c.lineWidth=w;c.lineCap='round';c.lineJoin='round';c.beginPath();for(let pt of pts)c.lineTo(...pt);c.stroke();c.restore()
    }
    function shape(pts,col,alpha=1) {
      c.save(); c.globalAlpha*=alpha;c.fillStyle=col;c.beginPath();for(let pt of pts)c.lineTo(...pt);c.closePath();c.fill();c.restore()
    }
    function oval(pt,w,h,angle,col,alpha=1){
      c.save(); c.globalAlpha*=alpha;c.fillStyle=col;c.beginPath();c.ellipse(...pt,w,h,angle,0,2*pi);c.fill();c.restore()
    }
    return function draw(t) {
      c.clearRect(0,0,w+2*left,h);
      const turn = ease(.19,1.90,t);
      const yaw = pi*(1-turn);
      const cx = left+w*(.529-.206*ease(.2,1.045,t))+(endX-left-.323*w)*ease(1.045,2.14,t);
      const cy = h*(.601-.076*ease(0,.85,t))+(endY-.525*h)*ease(.75,2.14,t);
      const scale = mix(1.286*w/1082,s,ease(.23,2.11,t));
      const sy=sin(yaw),co=cos(yaw), pitch=.46*sy, rel=1-ease(1.5,2.06,t)
      const cp=cos(pitch),sp=sin(pitch)
      const project=(x,y,z=0)=>[(x-752)*co+z*sy,(y-322)*cp+(z*co-(x-752)*sy)*sp]
      const blend=ease(2.11,2.27,t)
      if(blend<1){
        c.save()
        c.globalAlpha=1;c.translate(cx,cy);c.scale(scale,scale)
        let yawW=1-.78*sy*sy
        let waterw=541*yawW,waterY=50+29*sy

        function water(x,v,phase) {return waterY+v+10*cos((x/waterw+1)*6*pi+phase)}
        let wv=[], wv2=[]
        const phase=-t*2*pi*rel
        for(let i=-128;i<=128;i++){let x=waterw*i/128;wv.push([x,water(x,-27,phase)]);wv2.push([x,water(x,27,phase)])}
        shape(wv.concat(wv2.reverse()),blue,1-ease(.1,.88,sy))
        for(let i=0;i<4;i++){
            let k=(t*.82+i*.25)%1,alpha=sin(pi*k)*ease(.17,.90,sy), pts=[];
            for(let j=0;j<=100;j++){let f=pi*(.075+j*.0085);pts.push([(205+k*245)*cos(f),(55+115*k)*sin(f)+153]);}
            line(pts,blue,9,alpha*.40);
        }
        for(let i=0;i<11;i++){
            let k=(t*.82+i*.273)%1, alpha=sin(pi*k)*rel
            alpha*=1-sy*.85;let dx=-co*(waterw+(k*345+80)), dy=40+sy*k*295+(i%3)*31
            let span=45+(i%3)*50
            let X=dx+(i%2?1:-1)*sy*(125+135*k)
            line([[X-span/2,dy],[X+span/2,dy]],blue,7+(i%3),alpha*.6)
        }
        for(let i=0;i<6;i++){
            let k=(t*.7+i*.457)%1,alpha=sin(pi*k)*rel
            alpha*=1-sy*.85;let dx=(i-2.5)*129*yawW-90*co*k,dy=124+64*k+(i%2)*14
            line([[dx-64,dy],[dx+55,dy]],blue,8,alpha*.31)
        }
        // The canoe is a tapered shell sampled in 3D on each gunwale.
        const hull=[ [211,271,272,0],[228,271,287,17],[245,271,300,27],[270,271,313,41],[299,271,321,54],[335,270,323,66],[440,270,323,87],[590,257,323,99],[687,246,323,105],[890,244,322,100],[1012,242,321,90],[1125,243,321,70],[1160,241,321,57],[1186,234,321,47],[1202,226,321,41],[1213,212,321,33],[1222,192,321,27],[1246,199,320,20],[1267,211,313,14],[1283,227,298,8],[1291,246,281,4],[1293,265,265,0]]
        let rims=[[],[]],bottom=[[],[]]
        for(let n=0;n<2;n++)for(let [x,hi,lo,z] of hull){
            rims[n].push(project(x,hi,(n*2-1)*z));bottom[n].push(project(x,lo,(n*2-1)*z*.72))
        }
        let front=co>=0?1:0
        shape([...rims[0],...rims[1].slice().reverse()],yellow)
        shape([...rims[0],...rims[1].slice().reverse()],shade,sy*.85)
        const phaseP=pi*2*(t*.87+.25)
        let armDX=rel*27*sin(phaseP),armDY=rel*17*cos(phaseP), tip=rel*15*sin(phaseP-.35)
        function person(x,y,head,hip,elbow,hand,dx){
          let shoulder=project(x+dx,y,0)
          line([project(...hip),shoulder],yellow,94)
          oval(project(head[0]+dx,head[1]),47,44,0,yellow)
          let elbowP=project(...elbow),handP=project(...hand)
          line([shoulder,elbowP,handP],yellow,46)
          line([shoulder,elbowP],yellow,53)
        }
        person(980,146,[1018,57],[921,247],[1072-tip,177,50],[1118-tip,101,56],-tip)
        person(567,174,[592,81],[530,271],[663+armDX*.7,193+armDY*.6,40],[728+armDX,211+armDY,70],tip)
        shape([...rims[front],...bottom[front].slice().reverse()],yellow)
        line(rims[front],light,5,sy)
        // Paddle rotates at the grip. Both blades follow it through space.
        let arc=.812+rel*.29*sin(phaseP), span=rel*.53*cos(phaseP)
        let ax=728+armDX,ay=211+armDY
        function paddle(f){return project(ax+f*cos(arc)*cos(span),ay-f*sin(arc),70-f*sin(span))}
        let a=paddle(-344),b=paddle(160)
        let ang=Math.atan2(b[1]-a[1],b[0]-a[0])
        line([paddle(-306),paddle(137)],paper,42)
        line([paddle(-306),paddle(137)],yellow,22)
        oval(a,78,35,ang,yellow)
        oval(b,67,37,ang,yellow)
        line([project(664+armDX*.7,193+armDY*.6,40),project(ax,ay,70)],yellow,46)
        // Short arcs of spray drift back from the blade in the current.
        for(let i=0;i<5;i++) {
            let frac=(t*1.5+i*.117)%1
            let len=frac*(60+(i%3)*59)
            oval([a[0]+(i%2?1:-1)*(27+30*sy)-len*co,a[1]-sin(frac*pi)*(76+12*i)+32],5+3*(i%2),10,(.1+frac)*co,blue,rel*sin(frac*pi))
        }
        c.restore()
      }
      if (t < 2.02) return;
      // Reveal the unmodified artwork from the waterline down.
      c.save();
      c.beginPath();
      const lower = ease(2.16,2.99,t);
      for (let i=0;i<=128;i++) {
        const y = 460+1840*(1-pow(1-lower,1.2))+lower*65*sin(i*.135+t*5);
        c.lineTo(ox+photoWidth*i/128,oy+photoHeight*y/2200);
      }
      c.lineTo(ox+photoWidth,oy);
      c.lineTo(ox,oy);
      c.closePath();
      c.clip();
      c.globalAlpha = blend;
      c.drawImage(logo,ox,oy,photoWidth,photoHeight);
      c.restore();
    };
  }

  function setup(button) {
    const logo = button.querySelector('img');
    if (!logo || button.hasAttribute('data-hckc-bound')) return;
    button.setAttribute('data-hckc-bound','');
    const label = button.getAttribute('aria-label') || 'Replay canoe logo animation';
    let pending = true, observer, raf = 0, overlay;
    const originalVisibility = logo.style.visibility;
    function finish() {
      if (raf) cancelAnimationFrame(raf);
      raf = 0;
      if (overlay) {
        logo.style.visibility = originalVisibility;
        overlay.remove();
        overlay = null;
      }
    }
    function cancelPending() {
      pending = false;
      observer?.disconnect();
    }
    function play() {
      cancelPending();
      finish();
      if (reduce.matches || document.hidden || !logo.isConnected || !logo.complete || !logo.naturalWidth) return;
      const box = button.getBoundingClientRect(), art = logo.getBoundingClientRect();
      const w = button.clientWidth, h = button.clientHeight;
      if (!w || !h || !art.width || !art.height || !box.width || !box.height) return;
      const sx = button.offsetWidth/box.width, sy = button.offsetHeight/box.height;
      // Keep the canoe in the gap beside the heading. No fixed overlay, no layout changes.
      const left = Math.min(w*.185, box.left*sx, (document.documentElement.clientWidth-box.right)*sx);
      if (left < 0) return;
      const data = {
        w,h,left,
        ox:left+(art.left-box.left)*sx-button.clientLeft,
        oy:(art.top-box.top)*sy-button.clientTop,
        photoWidth:art.width*sx, photoHeight:art.height*sy
      };
      const cv = document.createElement('canvas');
      const ctx = cv.getContext('2d');
      if (!ctx) return;
      const dpr = Math.min(3,Math.max(2,window.devicePixelRatio||1));
      const width = w+left*2;
      cv.width = Math.ceil(width*dpr);
      cv.height = Math.ceil(h*dpr);
      cv.setAttribute('aria-hidden','true');
      Object.assign(cv.style,{
        position:'absolute',pointerEvents:'none',maxWidth:'none',maxHeight:'none',
        width:width/w*100+'%',height:'100%',left:-left/w*100+'%',top:'0',zIndex:'1'
      });
      ctx.scale(cv.width/width,cv.height/h);
      ctx.imageSmoothingQuality = 'high';
      const draw = painter(ctx,logo,data);
      const start = performance.now();
      let resting = false;
      function frame(now) {
        if (now-start >= 4000 || reduce.matches || document.hidden || !logo.isConnected) {
          finish();
          return;
        }
        try {
          if (!resting) {
            draw(Math.max(0,(now-start)/1000));
            resting = now-start >= 3000;
          }
          raf = requestAnimationFrame(frame);
        } catch (_) { finish(); }
      }
      try {
        draw(0);
        button.appendChild(cv);
        overlay = cv;
        logo.style.visibility = 'hidden';
        raf = requestAnimationFrame(frame);
        try { sessionStorage.setItem(key,'1'); } catch (_) {}
      } catch (_) { finish(); }
    }
    function motion() {
      if (reduce.matches) {
        finish();
        button.setAttribute('aria-disabled','true');
        button.setAttribute('aria-label',logo.alt || 'Hoosier Canoe and Kayak Club');
      } else {
        button.removeAttribute('aria-disabled');
        button.setAttribute('aria-label',label);
      }
    }
    function auto() {
      if (!pending || reduce.matches || !logo.isConnected || !logo.naturalWidth) return;
      try { if (sessionStorage.getItem(key)) {cancelPending();return;} } catch (_) {}
      if (window.IntersectionObserver) {
        observer = new IntersectionObserver(entries => {
          if (pending && entries.some(entry => entry.isIntersecting && entry.intersectionRatio >= .55)) play();
        },{threshold:.55});
        observer.observe(button);
      } else play();
    }
    function cleanup(event) {
      if (!event.target.contains(button)) return;
      cancelPending();
      finish();
      button.removeEventListener('click',play);
      logo.removeEventListener('load',auto);
      window.removeEventListener('pagehide',finish);
      document.removeEventListener('visibilitychange',finish);
      reduce.removeEventListener?.('change',motion);
      document.removeEventListener('shopify:section:unload',cleanup);
      button.removeAttribute('data-hckc-bound');
    }
    button.addEventListener('click',play);
    window.addEventListener('pagehide',finish);
    document.addEventListener('visibilitychange',finish);
    reduce.addEventListener?.('change',motion);
    document.addEventListener('shopify:section:unload',cleanup);
    motion();
    if (logo.complete) auto();
    else logo.addEventListener('load',auto,{once:true});
  }
  function mount(root) { root.querySelectorAll(selector).forEach(setup); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded',()=>mount(document),{once:true});
  else mount(document);
  document.addEventListener('shopify:section:load',event=>mount(event.target));
})();
