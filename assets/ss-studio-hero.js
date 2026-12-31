// Only style front and back studio photos in private catalogs.
(() => {
  const root = document.querySelector('[data-ss-private-catalog], [data-demo-first-gear]');
  if (!root || (!root.matches('[data-demo-first-gear]') && !document.querySelector('#ss-private-store-state[data-v3="true"]')) || !CSS.supports('selector(:has(*))') ||
      !CSS.supports('color','color-mix(in srgb, black, white)') || root.hasAttribute('data-ss-studio') ||
      !(CSS.supports('mask-size','contain') || CSS.supports('-webkit-mask-size','contain'))) return;
  root.setAttribute('data-ss-studio','');
  const selector = '.ss-first-cards .ss-gear-open img, .ss-card-shell .ss-image-stage img:is(.ss-img-primary,.ss-img-secondary)';
  const jobs = new WeakMap();
  const cache = new Map();

  // Printful 39165 has a fixed front camera across all colors. The large
  // gray shadow joins the bill on both sides and can be darker than the
  // fabric. Trace this pose in 1000px photo coordinates, preserving the
  // mesh, white panels and enclosed print even on a dark storefront.
  let capMask;
  function truckerFront(pixels,size) {
    const shade=(x,y)=>{
      const i=4*(Math.round(y*size/1000)*size+Math.round(x*size/1000));
      return Math.min(pixels[i],pixels[i+1],pixels[i+2]);
    };
    // A new camera or crop should go through the regular detector.
    if (shade(500,80)<248 || shade(500,910)<248 ||
        shade(90,530)<240 || shade(915,530)<240 ||
        shade(500,812)>220 || shade(500,117)>249) return;
    if (!capMask) {
      const canvas=document.createElement('canvas');
      canvas.width=canvas.height=1000;
      const ctx=canvas.getContext('2d');
      if (!ctx) return;
      const path=new Path2D(
        'M471 130 C470 102 524 104 523 130 '+
        'C606 138 722 157 774 204 Q818 242 838 332 '+
        'C852 393 865 486 879 553 Q882 565 850 578 '+
        'C848 636 846 692 839 731 Q829 810 762 814 '+
        'C708 818 597 786 502 787 C405 788 302 821 231 818 '+
        'C161 815 151 756 149 658 L147 589 Q120 581 124 565 '+
        'C148 452 155 377 180 301 C196 245 205 219 241 199 '+
        'C295 161 392 137 471 130 Z');
      // Leave the white JPEG fringe outside the mask at card resolution.
      ctx.translate(500,470);
      ctx.scale(.991,.991);
      ctx.translate(-500,-470);
      ctx.fill(path);
      capMask='url("'+canvas.toDataURL('image/png')+'")';
    }
    return capMask;
  }

  // Product 458 has a soft grey ground shadow attached to the rolled hem.
  // Keep the detected upper silhouette. Limit only the hem, in the 1000px
  // front-camera coordinates. Skip other crops and white studio changes.
  function trimPhoto(ctx,pose,size,pixels){
    if(!pose)return;
    const tone=(x,y)=>{
      const i=4*(Math.floor(y*size/1000)*size+Math.floor(x*size/1000));
      return Math.min(pixels[i],pixels[i+1],pixels[i+2]);
    };
    ctx.save();
    ctx.scale(size/1000,size/1000);
    if(pose==='beanie' && tone(85,830)>241 && tone(915,830)>241 &&
       tone(500,952)>241 && tone(500,900)<248 &&
       tone(157,814)<248 && tone(840,814)<248){
      ctx.globalCompositeOperation='destination-in';
      ctx.fill(new Path2D('M0 0H1000V783H865 L865 805 Q874 836 868 849 '+
        'C860 880 766 907 696 913 C606 920 375 920 303 915 '+
        'C224 908 140 883 123 851 Q116 838 134 805 V783H0Z'));
    }
    // The narrow white slit can close during 600px resampling, leaving
    // background pixels trapped between the sleeve and jacket. Only punch
    // through when the lower opening and fabric on both sides match.
    if(pose==='jacket' && tone(267,866)>185 && tone(242,820)<176 && tone(307,820)<176){
      ctx.globalCompositeOperation='destination-out';
      ctx.fill(new Path2D('M284 747 Q281 747 280 758 L278 786 Q276 806 265 837 '+
        'L278 837 Q286 804 285 784 L288 759 Q288 747 284 747Z'));
    }
    ctx.restore();
  }

  // Fixed Printful front poses in 600px card coordinates. Check for
  // fabric and empty space on both sides of the contour before using it.
  // White polo highlights and the sling's cast shadow defeat color keying.
  function catalogFront(ctx,pose,size,pixels) {
    const tone=(x,y)=>{
      const i=4*(Math.floor(y*size/600)*size+Math.floor(x*size/600));
      return Math.min(pixels[i],pixels[i+1],pixels[i+2]);
    };
    let path;
    if (pose==='sling' && tone(297,95)<248 && tone(302,210)<248 &&
        tone(467,290)<249 && tone(230,435)<248 && tone(409,310)>245 &&
        tone(170,390)>250 && tone(270,90)>250 && tone(394,493)<239) {
      path='M285 54 Q287 44 293 43 L339 36 Q345 35 349 48 L424 177 L423 181 '+
        'L450 226 L496 285 L488 292 C506 334 527 377 521 426 '+
        'Q516 457 492 482 Q460 515 377 497 Q375 521 352 528 '+
        'Q340 539 303 536 L305 560 Q299 564 294 560 L295 545 L287 536 '+
        'Q210 527 204 470 Q197 383 205 313 Q208 260 277 256 '+
        'L278 237 L275 232 L282 215 L276 210 L273 168 L276 160 L281 157 '+
        'Q279 88 285 54 Z M325 107 L326 155 Q336 192 325 212 L331 222 '+
        'L331 238 L325 253 Q374 261 379 282 Q387 305 379 470 '+
        'C414 492 468 503 481 484 Q513 426 484 370 '+
        'L384 199 L381 199 L370 178 Z';
    } else if (pose==='polo' && tone(300,53)<245 && tone(300,12)>251 &&
        tone(139,221)<250 && tone(476,211)<250 && tone(188,530)<250 &&
        tone(140,423)>251 && tone(451,435)>251 && tone(300,588)>251) {
      path='M256 25 Q302 19 347 24 L370 57 L461 98 Q473 104 484 131 '+
        'L548 251 L474 292 L455 293 Q446 278 431 267 '+
        'C432 370 428 381 431 450 Q435 509 431 579 L161 578 '+
        'L166 389 L168 270 Q148 284 143 294 L53 249 L119 123 '+
        'Q129 103 145 96 L231 58 Z';
    }
    if (!path) return;
    ctx.clearRect(0,0,size,size);
    ctx.scale(size/600,size/600);
    ctx.fill(new Path2D(path),'evenodd');
    return 'url("'+ctx.canvas.toDataURL('image/png')+'")';
  }

  // Build an alpha mask only. No color blending or changes to the photo.
  function silhouette(img,trucker,pose) {
    const size = 480, total = size * size;
    if (!img.naturalWidth || img.naturalWidth !== img.naturalHeight) return;
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = size;
    const ctx = canvas.getContext('2d', {willReadFrequently:true});
    if (!ctx) return;
    ctx.drawImage(img,0,0,size,size);
    const frame = ctx.getImageData(0,0,size,size), pixels = frame.data;
    // A transparent product PNG already has its own silhouette. Use its
    // native alpha so white material, shadows and antialiasing stay intact.
    if ([0,size-1,total-size,total-1].every(i=>pixels[4*i+3]<8)) {
      return 'none';
    }
    const region = new Uint8Array(total), queue = new Int32Array(total);
    // 0 = near white, 1 = possible garment. Require a clean perimeter.
    for (let i=0; i<total; i++) {
      const j = 4*i;
      if (pixels[j+3] < 250) return;
      region[i] = Math.min(pixels[j],pixels[j+1],pixels[j+2]) < 252 ? 1 : 0;
      if (region[i] && (i<size || i>=total-size || i%size===0 || i%size===size-1)) return;
    }
    // Light heather fibers can merge with the photo field during resampling.
    // Use the fixed front contour only when hem, straps and openings match.
    if (/__NL6733_front__/i.test(img.src)) {
      const tone=(x,y)=>{
        const i=4*(Math.floor(y*size/560)*size+Math.floor(x*size/560));
        return Math.min(pixels[i],pixels[i+1],pixels[i+2]);
      };
      const fabric=[[198,43],[361,43],[157,201],[405,201],[193,490],[365,490],[280,525]];
      const field=[[280,45],[224,100],[337,100],[109,200],[450,200],[280,548]];
      if (fabric.every(([x,y])=>tone(x,y)<250) && field.every(([x,y])=>tone(x,y)>250)) {
        const outline='M187 27 L206 21 Q280 117 353 21 L371 27 C364 100 376 161 430 172 '+
          'C421 262 418 293 435 378 Q447 454 452 517 Q287 554 109 519 '+
          'Q117 420 131 343 Q141 300 128 172 C180 159 204 109 187 27Z '+
          'M207 48 Q244 96 235 134 Q208 111 207 48Z '+
          'M355 48 Q310 95 324 137 Q355 108 355 48Z';
        ctx.clearRect(0,0,size,size);
        ctx.scale(size/560,size/560);
        ctx.fill(new Path2D(outline),'evenodd');
        return 'url("'+canvas.toDataURL('image/png')+'")';
      }
    }
    if (pose==='sling' || pose==='polo') {
      const mask=catalogFront(ctx,pose,size,pixels);
      if (mask) return mask;
    }
    if (trucker) {
      const mask=truckerFront(pixels,size);
      if (mask) return mask;
    }
    // A second, tighter pass on darker garments excludes compression noise.
    // Estimate fabric tone from the center panel, away from the white field.
    // Estimate lower fabric independently of the print. A navy logo on
    // white must never turn the entire white shirt into background.
    const tones=[];
    for(let y=232;y<386;y+=4)for(let x=180;x<300;x+=4){
      const j=4*(y*size+x);
      const tone=Math.min(pixels[j],pixels[j+1],pixels[j+2]);
      if(tone<252)tones.push(tone);
    }
    tones.sort((a,b)=>a-b);
    const lightFabric=tones[Math.floor(tones.length*.8)]>=196;
    let sample=0;
    for (let y=160; y<360; y+=4) {
      for (let x=160; x<320; x+=4) {
        const j=4*(y*size+x);
        sample+=Math.min(pixels[j],pixels[j+1],pixels[j+2]);
      }
    }
    if (!lightFabric && sample/2000 < 201) {
      for (let i=0; i<total; i++) {
        const j=i*4;
        if (Math.min(pixels[j],pixels[j+1],pixels[j+2])>234) region[i]=0;
      }
    }
    // Close tiny gaps between light fibers before tracing the outside.
    // Keep the interior, including white ink and highlights, fully opaque.
    if(lightFabric){
      const raw=region.slice();
      for(let i=size+1;i<total-size-1;i++){
        if(raw[i]||i%size<2||i%size>=size-2)continue;
        if((raw[i-1]&&raw[i+1])||(raw[i-size]&&raw[i+size])||
           (raw[i-2]&&raw[i+2])||(raw[i-2*size]&&raw[i+2*size]))region[i]=1;
      }
    }
    // Flood only edge-connected white. Keep enclosed prints and highlights.
    function fill(start, from, to) {
      let end=0;
      function add(i) {
        if (region[i] === from) {
          region[i] = to;
          queue[end++] = i;
        }
      }
      add(start);
      for (let k=0; k<end; k++) {
        const i=queue[k];
        if (i%size) add(i-1);
        if (i%size!==size-1) add(i+1);
        add(i-size);
        add(i+size);
      }
      return end;
    }
    const area = total-fill(0,0,2);
    if (area < total*.18 || area > total*.82) return;
    // The NL6733 front also has two enclosed openings between its straps.
    // Only clear a matching pair above the print, well away from the neck label.
    let openings=0;
    // Clear only the enclosed handle opening above the EC8000 print.
    if (pose==='tote') {
      const n=fill(100*size+240,0,4);
      if (n>12000 && n<20000 && queue.subarray(0,n).every(i=>
          i>=32*size && i<180*size && Math.abs(i%size-240)<69)) {
        openings+=n;
        for (let i=0;i<n;i++) region[queue[i]]=2;
      }
    }
    if (/__NL6733_front__/i.test(img.src)) {
      const holes=[];
      for (const x of [194,286]) {
        const n=fill(80*size+x,0,4);
        if (n<250 || n>1400) continue;
        const patch=queue.slice(0,n);
        if (patch.every(i=>i>=size*36 && i<size*125 && Math.abs(i%size-x)<28)) {
          holes.push(patch);
        }
      }
      if (holes.length===2) {
        for (const hole of holes) {
          openings+=hole.length;
          for (const i of hole) region[i]=2;
        }
      }
    }
    for (let i=0; i<total; i++) if (region[i]===0 || region[i]===4) region[i]=1;
    // Ignore JPEG specks. If the subject is fragmented, leave it alone.
    const center=(total+size)/2;
    // The midpoint can be the gap between leggings. Try the waistband in that case.
    const seed=region[center]===1?center:Math.floor(size*.18)*size+size/2;
    const count=fill(seed,1,3);
    if (count < (area-openings)*.94) return;
    let sum=0, edge=0;
    for (let i=0; i<count; i++) {
      const k=queue[i], j=4*k;
      sum += .2126*pixels[j]+.7152*pixels[j+1]+.0722*pixels[j+2];
      if (region[k-1]!==3 || region[k+1]!==3 || region[k-size]!==3 || region[k+size]!==3) edge++;
    }
    if (edge > size*10) return;
    // Reject a damaged torso instead of displaying a partial garment.
    if(lightFabric && !pose && !trucker){
      for(let y=216;y<=336;y+=12){
        let missing=0;
        for(let x=182;x<=298;x++)if(region[y*size+x]!==3)missing++;
        if(missing>12)return;
      }
    }
    const lightness = sum/count;
    // Thin straps on pale garments need the existing soft edge. On darker
    // garments pull the mask inward by two sample pixels (under 1 CSS pixel
    // on phone cards), then smooth coverage to avoid jagged sleeve edges.
    const pale = lightFabric || lightness>205;
    const core = pale ? null : new Uint8Array(total);
    if (!pale) {
      for (let i=0; i<count; i++) {
        const k=queue[i];
        if (region[k-1]===3 && region[k+1]===3 &&
            region[k-size]===3 && region[k+size]===3 &&
            region[k-size-1]===3 && region[k-size+1]===3 &&
            region[k+size-1]===3 && region[k+size+1]===3) core[k]=1;
      }
    }
    const original=pose?pixels.slice():null;
    pixels.fill(0);
    for (let i=0; i<count; i++) {
      const k=queue[i];
      if (!pale && !core[k]) continue;
      let coverage=0;
      for (let row=k-size; row<=k+size; row+=size) {
        for (let c=row-1; c<=row+1; c++) {
          if (pale ? region[c]===3 : core[c]) coverage++;
        }
      }
      pixels[k*4+3] = pale ? (coverage-5)*128 : (coverage-7)*128;
    }
    ctx.putImageData(frame,0,0);
    trimPhoto(ctx,pose,size,original);
    return 'url("'+canvas.toDataURL('image/png')+'")';
  }

  function reset(img) {
    jobs.delete(img);
    img.style.removeProperty('--ss-silhouette');
    img.closest('.ss-image-stage,.ss-gear-open')?.removeAttribute(img.classList.contains('ss-img-secondary')?'data-ss-alt-tone':'data-ss-tone');
  }
  function prepare(img) {
    if (!img.matches(selector) || !root.contains(img)) return;
    const src=img.currentSrc||img.src;
    if (!src) return reset(img);
    const url = new URL(src,document.baseURI);
    const file=url.pathname.split('/').pop();
    const back=/(?:^|[_-])back(?:[_-]|\.)/i.test(file)||/\bback view\b/i.test(img.alt);
    const trucker=img.hasAttribute('data-ss-trucker') || /(?:^|[_-])(?:hat)?39165[_-]front(?:[_-]|\.)/i.test(file);
    const cut=img.getAttribute('data-ss-cut');
    const chest=cut==='polo' && /_chest_left_dtf_/i.test(file);
    const numbered=/^aop\d+-/i.test(file);
    // The gallery contract is aop<catalog id>-<design hash>-1. New
    // catalog IDs get the same checks without adding another product list.
    const first=/^aop\d+-[a-f0-9]{24}-1(?:_[a-f0-9-]+)*\.(?:jpe?g|webp|png|avif)$/i.test(file);
    const label=(img.alt||'').trim();
    if (/lifestyle|on.model/i.test(file) || /lifestyle|\bmodels?\b/i.test(label)) return reset(img);
    if (numbered ? !first : !back && !trucker && !chest && !/front/i.test(file) && !/^(?:front (?:view|mockup)\s*[:–-]|.+, front view$)/i.test(label)) return reset(img);
    if (jobs.get(img)===src) return;
    if(img.closest('.ss-gear-open'))reset(img);
    // A swatch keeps the same product and pose. Leave the last mask in place
    // until the replacement is ready, even while the new photo is loading.
    if (!img.complete) {
      jobs.delete(img);
      return;
    }
    if (!img.naturalWidth) return reset(img);
    jobs.set(img,src);
    function valid() {return jobs.get(img)===src && (img.currentSrc||img.src)===src && root.contains(img)}
    function apply(result) {
      if (!valid()) return;
      if (!result) return reset(img);
      img.style.setProperty('--ss-silhouette',result);
      img.closest('.ss-image-stage,.ss-gear-open')?.setAttribute(img.classList.contains('ss-img-secondary')?'data-ss-alt-tone':'data-ss-tone','ready');
    }
    const pose=first&&/^aop458-/i.test(file)?'beanie':img.hasAttribute('data-ss-windbreaker')?'jacket':cut||'';
    const key=[pose,trucker,back,src].join('|');
    if (cache.has(key)) return apply(cache.get(key));
    function process(source) {
      const run=()=>{
        if (!valid()) return;
        try {
          const result=silhouette(source,!back&&trucker,back?'':pose);
          if (cache.size>=36) cache.delete(cache.keys().next().value);
          cache.set(key,result);
          apply(result);
        } catch { apply(null); }
      };
      if (window.requestIdleCallback) requestIdleCallback(run,{timeout:300});
      else setTimeout(run,0);
    }
    if (url.origin===location.origin || img.crossOrigin==='anonymous') process(img);
    else if (url.hostname==='cdn.shopify.com') {
      const probe=new Image();
      probe.crossOrigin='anonymous';
      probe.onload=()=>process(probe);
      probe.onerror=()=>apply(null);
      probe.src=src;
    } else apply(null);
  }
  root.addEventListener('error',e=>{if(e.target instanceof HTMLImageElement && e.target.matches(selector) && !e.target.naturalWidth) reset(e.target)},true);
  root.addEventListener('load',e=>{if(e.target instanceof HTMLImageElement) prepare(e.target)},true);
  new MutationObserver(records=>{
    for (const record of records) {
      if (record.type==='attributes') {
        if (record.target.matches(selector)) prepare(record.target);
      } else for (const node of record.addedNodes) {
        if (node.nodeType!==1) continue;
        if (node.matches(selector)) prepare(node);
        node.querySelectorAll(selector).forEach(prepare);
      }
    }
  }).observe(root,{childList:true,subtree:true,attributes:true,attributeFilter:['src','srcset','sizes','alt']});
  root.querySelectorAll(selector).forEach(prepare);
})();
