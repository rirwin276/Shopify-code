/* Stella & Sage — Name & Number personalization live preview.
   The FONT, TEXT COLOR, and print-zone box come from the product's
   admin-configured personalization metafield (data attributes on the
   widget) — the customer only types the name and number. This canvas is an
   approximation for the shopper; the authoritative print file is rendered
   server-side at fulfillment from the same values (Printful_Automation
   pro_builders/common/personalization.py), so what prints always matches
   what was ordered. Works for every personalizable product (tote, tees,
   hoodie) — the model-specific bbox and mockups endpoint ride in the
   metafield/Liquid data attributes, with EC8000 values as fallbacks. */
(function () {
  'use strict';

  function loadFont(family, weight, cb, fontStyle) {
    var id = 'ss-pers-font-' + family.replace(/\W+/g, '-') + '-' + weight + '-' + (fontStyle || 'normal');
    var link = document.getElementById(id);
    function ready() {
      if (document.fonts && document.fonts.load) {
        document.fonts.load((fontStyle || 'normal') + ' ' + weight + ' 100px "' + family + '"').then(cb, cb);
      } else { setTimeout(cb, 300); }
    }
    if (!link) {
      link = document.createElement('link');
      link.id = id;
      link.rel = 'stylesheet';
      link.href = 'https://fonts.googleapis.com/css2?family='
        + family.replace(/ /g, '+') + (fontStyle === 'italic' ? ':ital,wght@1,' : ':wght@') + weight + '&display=swap';
      link.addEventListener('load', ready, { once: true });
      link.addEventListener('error', function () {
        link.setAttribute('data-ss-font-failed', '');
        cb();
      }, { once: true });
      document.head.appendChild(link);
    } else if (link.sheet) { ready(); }
    else if (link.hasAttribute('data-ss-font-failed')) { cb(); }
    else {
      link.addEventListener('load', ready, { once: true });
      link.addEventListener('error', cb, { once: true });
    }
  }

  const slug=s=>String(s||'').toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,'-').replace(/^-+|-+$/g,'');
  const cardMaps=new Map();
  function blankPhoto(url,width){
    const photo=new Image(),src=new URL(url,location.href);
    if(src.hostname==='cdn.shopify.com')src.searchParams.set('width',width);
    photo.crossOrigin='anonymous';photo.src=src.href;
    return photo.decode().then(()=>photo);
  }
  window.ssRenderCardBack=async function(root,color,img){
    const url=root.dataset.mockupsUrl;
    if(!cardMaps.has(url))cardMaps.set(url,fetch(url).then(r=>{
      if(!r.ok)throw Error();
      return r.json();
    }).catch(err=>{cardMaps.delete(url);throw err}));
    const blank=cardMaps.get(url).then(map=>{
      const key=Object.keys(map.back||{}).find(k=>slug(k)===color);
      if(!key)throw Error();
      return blankPhoto(map.back[key],640);
    });
    const output=document.createElement('canvas');
    output.width=output.height=640;
    const paint=initWidget(root);
    const [photo]=await Promise.all([blank,img.decode()]);
    root.redrawBack=()=>paint(output,img,photo);
    root.redrawBack();
    return output;
  };

  function initWidget(root) {
    var canvas = root.querySelector('[data-ss-pers-canvas]');
    var nameInput = root.querySelector('[data-ss-pers-name]');
    var name2Input = root.querySelector('[data-ss-pers-name2]');
    var numberInput = root.querySelector('[data-ss-pers-number]');
    var line2Wrap = root.querySelector('[data-ss-pers-line2-wrap]');
    var addLineBtn = root.querySelector('[data-ss-pers-addline]');
    var removeLineBtn = root.querySelector('[data-ss-pers-removeline]');
    if (!canvas) return;

    const cardModel=root.dataset.backModel||'';
    const review=root.closest('form')?.querySelector('ss-relax-review');
    var relax = !!review || /^(tri3413|as5161|arm[0-9]+|tee[0-9]+)$/.test(cardModel);
    if (relax) canvas.width = canvas.height = 1200;
    var fontFamily = root.getAttribute('data-font-family') || 'Big Shoulders';
    var fontWeight = root.getAttribute('data-font-weight') || '700';
    var fontStyle = root.getAttribute('data-font-style') || 'normal';
    var inkFit = root.getAttribute('data-ink-fit') === 'true';
    var inkStrokeRatio = parseFloat(root.getAttribute('data-ink-stroke-ratio') || '0');
    var nameStrokeMin = parseFloat(root.getAttribute('data-name-stroke-min') || '0');
    var nameStrokeCap = parseFloat(root.getAttribute('data-name-stroke-cap') || '0');
    var colorHex = root.getAttribute('data-color-hex') || '#141414';
    var outlineHex = root.getAttribute('data-outline-color-hex') || '';
    var outlineRatio = outlineHex ? parseFloat(root.getAttribute('data-outline-ratio') || '0.035') : 0;
    if (!isFinite(outlineRatio) || outlineRatio < 0 || outlineRatio > 0.1) outlineRatio = 0;
    function outlineRadius(size, metrics, bandH, isName) {
      if (!outlineHex) return 0;
      if (!inkFit) return size * outlineRatio;
      var h = metrics.actualBoundingBoxAscent + metrics.actualBoundingBoxDescent;
      var r = h * inkStrokeRatio;
      if (isName) r = Math.max(r, Math.min(bandH * nameStrokeMin, h * nameStrokeCap));
      return r;
    }

    var maxName = parseInt(root.getAttribute('data-max-name') || '14', 10);
    var maxNumber = parseInt(root.getAttribute('data-max-number') || '3', 10);
    var fontCss = fontWeight + 'px \'' + fontFamily + '\', sans-serif';

    // The mockup-photo print-zone box for THIS product (EC8000 calibrated
    // values as fallback for products built before the metafield carried it).
    var BBOX_PCT = {
      left: parseFloat(root.getAttribute('data-bbox-left') || '31.6'),
      top: parseFloat(root.getAttribute('data-bbox-top') || '45.4'),
      width: parseFloat(root.getAttribute('data-bbox-width') || '37'),
      height: parseFloat(root.getAttribute('data-bbox-height') || '37')
    };

    // Layout geometry, shared verbatim with the server render
    // (Printful_Automation personalization.py :: nn_layout). Products built
    // before these rode in the metafield fall back to the same constants.
    var TOP_OFFSET_PCT = parseFloat(root.getAttribute('data-top-offset-pct') || '0.10');
    // How far this product moves the whole name/number block up, as a fraction
    // of the print box. Zero for everything but the hoodies, which sit their
    // name higher on the back. Supplied by the same config that fixes the
    // print file, so the shopper's preview and what gets printed cannot drift.
    var LIFT_PCT = parseFloat(root.getAttribute('data-lift-pct') || '0') || 0;
    // Whether a name with NO number is centred in the print box or pinned to
    // the top. Off for garments — a name belongs across the shoulder blades
    // whether or not a number follows it — and on for the tote, which has no
    // shoulders and a square print area. Supplied by the same config that
    // fixes the print file so the preview cannot disagree with what prints.
    var CENTER_ALONE = root.getAttribute('data-center-alone') === '1';
    var NAME_ZONE_PCT = parseFloat(root.getAttribute('data-name-zone-pct') || '0.28');
    var NAME2_ZONE_PCT = parseFloat(root.getAttribute('data-name2-zone-pct') || '0.21');
    var LINE_GAP_PCT = parseFloat(root.getAttribute('data-line-gap-pct') || '0.02');
    var GAP_PCT = parseFloat(root.getAttribute('data-gap-pct') || '0.04');
    var NUMBER_MIN_SHARE = parseFloat(root.getAttribute('data-number-min-share') || '0.20');

    var ctx = canvas.getContext('2d');
    var scriptEl = document.querySelector('script[src*="ss-tote-personalize.js"]');
    var mockupsUrl = root.getAttribute('data-mockups-url')
      || (scriptEl ? scriptEl.getAttribute('data-mockups-url') : '');

    // Camo ink: the admin picked a pattern instead of a flat color. The tile
    // path is relative to the automation server — resolve it against the
    // mockups URL origin. Until the tile loads (or if patterns are
    // unsupported), the representative hex draws as a fallback.
    var colorPattern = root.getAttribute('data-color-pattern') || '';
    var colorTilePath = root.getAttribute('data-color-tile') || '';
    // Existing listings retain their original scale, including legacy demos.
    var camoRepeats = Number(root.getAttribute('data-camo-repeats')) === 2 ? 2 : 4.5;
    var camoTileImg = null;
    var camoRevision = 0;

    // A tile path can arrive two ways. A product page gets a server-relative
    // path that has to be resolved against the automation origin. The homepage
    // demo passes a theme asset URL, which is already absolute and same-origin
    // — and must NOT require a mockups URL it does not have, or camo would
    // silently fall back to a flat colour and look like a broken feature.
    function resolveTileUrl(path) {
      if (!path) return '';
      if (/^(https?:)?\/\//.test(path)) return path;
      if (!mockupsUrl) return path;
      try { return new URL(path, new URL(mockupsUrl).origin).href; }
      catch (_e) { return path; }
    }

    function setCamoTile(path) {
      var revision = ++camoRevision;
      if (!path) { camoTileImg = null; draw(); return; }
      var t = new Image();
      // Same-origin theme assets do not need this, and asking for it on a
      // host that sends no CORS header fails the load outright.
      if (/^(https?:)?\/\//.test(resolveTileUrl(path))) t.crossOrigin = 'anonymous';
      t.onload = function () {
        if (revision !== camoRevision) return;
        camoTileImg = t;
        draw();
      };
      t.onerror = function () {
        // The representative hex is already set, so the ink stays the right
        // colour family instead of vanishing.
        if (revision !== camoRevision) return;
        camoTileImg = null;
        draw();
      };
      t.src = resolveTileUrl(path);
    }

    if (colorPattern && colorTilePath) setCamoTile(colorTilePath);

    function textPaint(boxW, originX, originY) {
      if (camoTileImg) {
        try {
          var pat = ctx.createPattern(camoTileImg, 'repeat');
          if (pat && pat.setTransform && typeof DOMMatrix !== 'undefined') {
            var sc = (boxW / camoRepeats) / camoTileImg.width;
            // Start the repeat at the actual print canvas, not the photo.
            var matrix = new DOMMatrix();
            if (camoRepeats === 2) matrix = matrix.translate(originX, originY);
            pat.setTransform(matrix.scale(sc, sc));
            return pat;
          }
        } catch (_e) { /* fallback below */ }
      }
      return colorHex;
    }
    var directMockup = root.getAttribute('data-mockup-image-url') || '';
    var currentColor = root.getAttribute('data-initial-color') || '';
    var backMap = {};
    var bgImg = null, bgRequest = 0;
    if(root.classList.contains('ss-outreach-sample')||root.classList.contains('ss-player-proof')){
      root.addEventListener('ss:sample-back',function(e){
        currentColor=e.detail.color;
        directMockup=e.detail.image;
        bgImg=null;
        draw();
        loadBg(currentColor);
      });
    }

    function setFont(size) {
      ctx.font = fontStyle + ' ' + fontWeight + ' ' + size + 'px \'' + fontFamily + '\', sans-serif';
    }

    // Ink-based measurement, mirroring the server's adaptive two-pass fit
    // (Printful_Automation personalization.py:render_back_png) so the
    // preview matches what actually prints.
    function inkMetrics(text, size) {
      setFont(size);
      var m = ctx.measureText(text);
      if (m.actualBoundingBoxAscent !== undefined) {
        return { h: m.actualBoundingBoxAscent + m.actualBoundingBoxDescent, ascent: m.actualBoundingBoxAscent };
      }
      return { h: size * 0.74, ascent: size * 0.74 };
    }

    function fitSize(text, maxW, maxH, floor, isName) {
      if (inkFit) {
        var lo = 0.1, hi = Math.max(0.1, maxH * 3);
        for (var j = 0; j < 18; j++) {
          var mid = (lo + hi) / 2;
          setFont(mid);
          var m = ctx.measureText(text), r = outlineRadius(mid, m, maxH, isName);
          if (m.actualBoundingBoxLeft + m.actualBoundingBoxRight + 2*r <= maxW && m.actualBoundingBoxAscent + m.actualBoundingBoxDescent + 2*r <= maxH) lo = mid;
          else hi = mid;
        }
        return lo;
      }
      var size = Math.max(Math.floor(maxH), floor);
      while (size > floor) {
        setFont(size);
        var m = ctx.measureText(text);
        var h = (m.actualBoundingBoxAscent !== undefined)
          ? m.actualBoundingBoxAscent + m.actualBoundingBoxDescent
          : size * 0.74;
        var radius = outlineRadius(size);
        var width = outlineHex && m.actualBoundingBoxLeft !== undefined
          ? m.actualBoundingBoxLeft + m.actualBoundingBoxRight : m.width;
        if (width + 2 * radius <= maxW && h + 2 * radius <= maxH) return size;
        size -= relax ? 6 : 2;
      }
      return floor;
    }

    function paintOutlined(text, size, boxLeft, boxW, top, bandH, isName) {
      setFont(size);
      var m = ctx.measureText(text), radius = outlineRadius(size, m, bandH, isName);
      var left = m.actualBoundingBoxLeft || 0;
      var width = m.actualBoundingBoxRight !== undefined ? left + m.actualBoundingBoxRight : m.width;
      var x = boxLeft + (boxW - width) / 2 + left;
      var y = top + (m.actualBoundingBoxAscent || size * 0.74) + radius;
      ctx.lineJoin = 'round'; ctx.strokeStyle = outlineHex; ctx.lineWidth = radius * 2;
      if (colorHex === '#00000000') {
        // Cut the center out on a separate layer, preserving the garment photo.
        var hollow = document.createElement('canvas'); hollow.width=ctx.canvas.width; hollow.height=ctx.canvas.height;
        var ink=hollow.getContext('2d'); ink.setTransform(ctx.getTransform());
        ink.font=ctx.font; ink.textAlign=ctx.textAlign; ink.textBaseline=ctx.textBaseline;
        ink.lineJoin='round'; ink.strokeStyle=outlineHex; ink.lineWidth=radius*2;
        if(radius)ink.strokeText(text,x,y);
        ink.globalCompositeOperation='destination-out'; ink.fillStyle='#000'; ink.fillText(text,x,y);
        ctx.save(); ctx.setTransform(1,0,0,1,0,0); ctx.drawImage(hollow,0,0); ctx.restore();
      } else { if (radius) ctx.strokeText(text, x, y); ctx.fillText(text, x, y); }
    }

    // Mirror of personalization.py :: nn_layout. Allocates the vertical bands
    // for the name/number stack inside the print box, and guarantees the stack
    // fits: bands and gaps scale down rather than letting ink run off the box.
    // One name line plus a number reproduces the original fixed geometry.
    function nnLayout(boxW, boxH, nameLines, hasNumber) {
      var topOffset = boxH * TOP_OFFSET_PCT;
      // A negative lift drops the block, consuming part of the number band.
      // Match the signed shift in personalization.nn_layout for AS5161 only.
      var drop = relax ? Math.max(0, -boxH * LIFT_PCT) : 0;
      var avail = Math.max(0, boxH - topOffset - drop);
      var n = Math.max(0, nameLines);
      var lineGap = n > 1 ? boxW * LINE_GAP_PCT : 0;
      var band = n ? boxW * (n > 1 ? NAME2_ZONE_PCT : NAME_ZONE_PCT) : 0;
      var namesH = band * n + lineGap * Math.max(0, n - 1);
      var gap = 0;
      var numberH = 0;
      var i;

      // The gaps are derived from the box WIDTH, so on an extremely wide,
      // short box they can exceed the available HEIGHT on their own. Cap them
      // against the height before they are spent, or the bands below go
      // negative and text lands outside the box.
      lineGap = Math.min(lineGap, avail / Math.max(2, n));

      if (n && !hasNumber) {
        // Nothing below the names — let them grow, but capped so a two-letter
        // name doesn't swell to fill the whole shirt.
        var grown = Math.max(0, (avail - lineGap * (n - 1)) / n);
        band = Math.min(grown, boxW * NAME_ZONE_PCT * 1.8);
        namesH = band * n + lineGap * Math.max(0, n - 1);
      } else if (hasNumber && !n) {
        namesH = 0;
        numberH = avail;
      } else if (n && hasNumber) {
        gap = Math.min(boxW * GAP_PCT, avail * 0.5);
        // Containment: on a very wide, short print area the name bands alone
        // would push the number off the bottom edge. Scale the names down so
        // the number keeps its minimum share instead of letting ink escape.
        var maxNamesH = Math.max(0, avail * (1 - NUMBER_MIN_SHARE) - gap);
        if (namesH > maxNamesH && namesH > 0) {
          var shrink = maxNamesH / namesH;
          band *= shrink;
          lineGap *= shrink;
          namesH = maxNamesH;
        }
        numberH = Math.max(0, avail - namesH - gap);
      }

      // With only one kind of content the allocation can leave slack below it —
      // a lone name pinned under the collar with an empty shirt beneath looks
      // like a mistake. Centre the block in that case. Never when a name AND a
      // number are present: that layout fills the box already and must not move.
      // A lone name starts where a name always starts and grows downward into
      // the room the missing number left behind. Centred, a single "COACH"
      // sat in the middle of the wearer's back with empty fabric above and
      // below it; keeping the start line also means a name-only listing and a
      // name-and-number listing line up on the same garment.
      //
      // Only ever reached by a name with no number: a number with no name is
      // already given the whole box, so `used` equals `avail`.
      var used = namesH + gap + numberH;
      if (CENTER_ALONE && !(n && hasNumber) && used < avail) {
        topOffset += (avail - used) / 2;
      }

      // The lift, applied last and to the offset alone, so every band keeps
      // the size it was given and the whole stack moves as one piece. Applying
      // it earlier would grow `avail`, and the number would swell into the
      // space the lift freed — taller instead of higher. Clamped at the top of
      // the box: past that the name is off the printable area.
      if (LIFT_PCT) topOffset = Math.max(0, topOffset - boxH * LIFT_PCT);

      var bands = [];
      for (i = 0; i < n; i++) bands.push(band);
      return {
        topOffset: topOffset,
        bands: bands,
        lineGap: lineGap,
        gap: gap,
        namesH: namesH,
        numberTop: topOffset + namesH + gap,
        numberH: numberH
      };
    }

    function backgroundUrl(colorName) {
      // Shopify and Printful sometimes differ only in letter case/spacing.
      // Never silently use the FIRST color's photo when another color is
      // selected; that's a misleading personalization preview.
      var key = String(colorName || '').trim().toLowerCase();
      var matched = Object.keys(backMap).find(function(k){
        return String(k || '').trim().toLowerCase() === key;
      });
      return directMockup || backMap[colorName] || (matched && backMap[matched]) || '';
    }
    function loadBg(colorName) {
      var url = backgroundUrl(colorName);
      var request = ++bgRequest;
      if(root.hasAttribute('data-bag-preview')){
        bgImg=null;draw();
        root.dataset.photo=url?'loading':'unavailable';
      }
      if (!url) { bgImg = null; draw(); return; }
      var img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = function () { if(request!==bgRequest)return; bgImg = img; if(root.hasAttribute('data-bag-preview'))root.dataset.photo='ready'; draw(); };
      img.onerror = function () { if(request!==bgRequest)return; bgImg = null; if(root.hasAttribute('data-bag-preview'))root.dataset.photo='unavailable'; draw(); };
      img.src = url;
    }

    // Render an independent proof without touching the buyer's inputs or gallery.
    if(nameInput) nameInput.ssProof = async function(value,color){
      const url=backgroundUrl(color||currentColor);
      if(!url)throw new Error('Photo unavailable');
      const photo=new Image();
      photo.crossOrigin='anonymous';
      photo.src=url;
      await photo.decode();
      const output=document.createElement('canvas');
      output.width=canvas.width; output.height=canvas.height;
      const previous=ctx;
      try{
        ctx=output.getContext('2d');
        drawProduct(output,photo,[value(nameInput),value(name2Input)].filter(hasName),value(numberInput));
      }finally{ctx=previous}
      return output;
    };
    var refreshGallery;
    function draw(){
      if(cardModel){root.redrawBack?.();return}
      drawProduct(canvas,bgImg,nameLines(),currentNumber());
      refreshGallery?.();
    }
    // Keep the published silhouette and sleeve artwork. Replace just the
    // sample print with the same blank fabric and lettering as the editor.
    function paintBack(output,original,blank){
      const previous=ctx;
      try{
        ctx=output.getContext('2d');
        const size=output.width;
        ctx.clearRect(0,0,size,size);
        ctx.drawImage(original,0,0,size,size);
        ctx.save();
        ctx.globalCompositeOperation='source-atop';
        ctx.beginPath();
        ctx.rect(size*BBOX_PCT.left/100-3,size*BBOX_PCT.top/100-3,
          size*BBOX_PCT.width/100+6,size*BBOX_PCT.height/100+6);
        ctx.clip();ctx.drawImage(blank,0,0,size,size);
        ctx.restore();
        const layer=document.createElement('canvas');
        layer.width=layer.height=relax?1000:640;
        ctx=layer.getContext('2d');
        drawProduct(layer,null,nameLines(),currentNumber(),true);
        ctx=output.getContext('2d');
        ctx.save();ctx.globalCompositeOperation='source-atop';
        if(relax)ctx.filter='brightness(93%)';
        ctx.drawImage(layer.relaxInk||layer,0,0,size,size);
        ctx.restore();
      }finally{ctx=previous}
    }
    function galleryBacks(section){
      const entries=new Map(),photos=new Map();
      let frame=0,revision=0;
      function keyFor(img){
        const alt=img.alt||'';
        if(/lifestyle|\bmodel\b|worn by/i.test(alt))return;
        const altColor=alt.match(/^Back(?: view| mockup)?\s*[:–-]\s*(.+)$/i)?.[1]||
          alt.match(/\s[–—]\s(.+?)\s[–—]\sback$/i)?.[1]?.split(/\s[–—]\s/).pop();
        const filename=(img.getAttribute('src')||'').split('?')[0].split('/').pop()
          .replace(/_[a-f0-9-]{36}(?:_\d+)?(?=\.)/i,'');
        const color=altColor||filename.match(/^mockup_.+_[a-f0-9]{8,10}_back_(?:\d+_)?(.+)\.[^.]+$/i)?.[1];
        if(color)return Object.keys(backMap).find(k=>slug(k)===slug(color));
      }
      function remove(img,item){
        if(item.output){item.output.remove();item.output=null;img.style.visibility=item.visibility}
      }
      function schedule(){if(!frame)frame=requestAnimationFrame(sync)}
      const near=new IntersectionObserver(records=>{
        for(const rec of records){
          const item=entries.get(rec.target);
          if(item)item.near=rec.isIntersecting;
        }
        schedule();
      },{rootMargin:'450px'});
      function sync(){
        frame=0;
        const gallery=section.querySelector('media-gallery');
        const filled=nameLines().length||currentNumber();
        for(const [img,item] of entries){
          if(!gallery?.contains(img)||item.src!==img.getAttribute('src')){
            remove(img,item);near.unobserve(img);entries.delete(img);
          }
        }
        if(!gallery)return;
        for(const img of gallery.querySelectorAll('img')){
          const host=img.parentElement;
          let item=entries.get(img);
          if(!item){
            const key=keyFor(img);
            if(!key)continue;
            item={key,src:img.getAttribute('src'),visibility:img.style.visibility};
            entries.set(img,item);near.observe(img);
          }
          // The selected variant's full multi-panel proof takes precedence.
          if(!filled||host.querySelector('[data-relax-view="back"]')){
            remove(img,item);continue;
          }
          if(!item.near){
            if(item.output&&item.revision!==revision)remove(img,item);
            continue;
          }
          if(!img.complete||!img.naturalWidth)continue;
          if(item.output&&item.revision===revision)continue;
          const url=backMap[item.key];
          if(!photos.has(url)){
            // A strip of tiny thumbnails must not fetch every full-size color.
            if(img.closest('.slideshow-controls__thumbnail,.dialog-thumbnails-list__thumbnail'))continue;
            photos.set(url,null);
            blankPhoto(url,1000).then(photo=>{photos.set(url,photo);schedule()}).catch(()=>photos.delete(url));
          }
          const blank=photos.get(url);
          if(!blank)continue;
          const out=item.output||document.createElement('canvas');
          if(!item.output){
            out.width=out.height=img.closest('.product-media,slideshow-slide,.zoom-dialog__image-container')?1000:200;
            out.setAttribute('aria-hidden','true');out.dataset.ssBackProof='';
            out.style.cssText='position:absolute;inset:0;width:100%;height:100%;pointer-events:none;object-fit:'+getComputedStyle(img).objectFit;
          }
          paintBack(out,img,blank);item.revision=revision;
          if(!item.output){
            if(getComputedStyle(host).position==='static')host.style.position='relative';
            img.style.visibility='hidden';host.append(out);item.output=out;
          }
        }
      }
      const observer=new MutationObserver(records=>{
        if(records.some(r=>r.type==='attributes'||[...r.addedNodes,...r.removedNodes].some(n=>n.matches?.('media-gallery,img,[data-relax-view]')||n.querySelector?.('media-gallery,img'))))schedule();
      });
      observer.observe(section,{childList:true,subtree:true,attributes:true,attributeFilter:['src']});
      section.addEventListener('load',schedule,true);
      return ()=>{revision++;schedule()};
    }
    function drawProduct(canvas,bgImg,names,number,inkOnly=false) {
      var w = canvas.width, h = canvas.height;
      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = '#f5f1e8';
      if(!inkOnly)ctx.fillRect(0, 0, w, h);
      if (bgImg) {
        var scale = Math.max(w / bgImg.width, h / bgImg.height);
        var dw = bgImg.width * scale, dh = bgImg.height * scale;
        ctx.drawImage(bgImg, (w - dw) / 2, (h - dh) / 2, dw, dh);
      }

      var lines = names.map(function (t) { return t.toUpperCase(); });

      if (!lines.length && !number) {
        if (relax) {
          canvas.relaxInk = null;
          canvas.dispatchEvent(new Event('relax-ink'));
        }
        return;
      }

      // The print file fills the whole print area with a 3% margin — mirror
      // that inside the photo's print-area box.
      var rawW = w * BBOX_PCT.width / 100;
      var rawH = h * BBOX_PCT.height / 100;
      var inset = rawW * 0.03;
      var boxLeft = w * BBOX_PCT.left / 100 + inset;
      var boxTop = h * BBOX_PCT.top / 100 + inset;
      var boxW = rawW - inset * 2;
      var boxH = rawH - inset * 2;

      if (relax) {
        // Work in the 1800 x 2400 print file, then project it onto Printful
        // back view 21303. The photo is slightly taller than the editor guide.
        var display = ctx;
        var plate = document.createElement('canvas');
        plate.width = plate.height = 1000;
        ctx = plate.getContext('2d');
        w = h = 1000;
        ctx.save();
        var tri = cardModel==='tri3413'||!!review?.hasAttribute('data-tri');
        var teeKey = review?.dataset.tee || (/^(arm|tee)/.test(cardModel)?cardModel:'');
        var dims = ({arm317:[1500,1500],arm1661:[2250,2700],tee307:[1500,1800],tee489:[1050,1200]})[teeKey] || [1800,2400];
        var geo = teeKey ? BBOX_PCT : tri ? {left:32.7,top:8.6,width:34.7,height:46.8} : {left:34.8,top:18.7,width:30.5,height:41};
        ctx.translate(w*geo.left/100,h*geo.top/100);
        ctx.scale(w*geo.width/100/dims[0],h*geo.height/100/dims[1]);
        inset = boxLeft = boxTop = Math.round(dims[0]*.03);
        boxW = dims[0] - 2 * inset;
        boxH = dims[1] - 2 * inset;
      }
      ctx.fillStyle = textPaint(boxW, boxLeft-inset, boxTop-inset);
      ctx.textBaseline = 'alphabetic';

      // Jersey geometry, allocated by the shared layout (matches the server
      // render + editor overlay): the layout starts a fixed offset below the
      // box top (jersey names sit below the collar); each NAME line lives in
      // its own band; the NUMBER starts below the name block + gap. A long
      // name shrinks WITHIN its band — it never moves the number.
      var lay = nnLayout(boxW, boxH, lines.length, !!number);
      var fitW = boxW * 0.98;

      var cursor = boxTop + lay.topOffset;
      for (var i = 0; i < lines.length; i++) {
        var bandH = lay.bands[i];
        // The floor tracks the band, so a band narrowed by the containment
        // rule can never be overrun by a minimum font size.
        var lineFloor = Math.min(12, Math.max(4, bandH * 0.9));
        var lineSize = fitSize(lines[i], fitW, bandH, lineFloor, true);
        var lineInk = inkMetrics(lines[i], lineSize);
        setFont(lineSize);
        var lw = ctx.measureText(lines[i]).width;
        // Ink top pinned to the top of this line's band.
        if (outlineHex || inkFit) paintOutlined(lines[i], lineSize, boxLeft, boxW, cursor, bandH, true);
        else ctx.fillText(lines[i], boxLeft + (boxW - lw) / 2, cursor + lineInk.ascent);
        cursor += bandH + lay.lineGap;
      }
      if (lines.length) cursor -= lay.lineGap; // no trailing gap after the last line

      if (number) {
        // Start line sits below the name block — or at the top offset when
        // there is no name, so a number on its own owns the whole box.
        var numberTop = lines.length ? cursor + lay.gap : boxTop + lay.topOffset;
        // The height the layout allocated, not the distance to the box floor.
        // Identical for an unlifted product; on a lifted one, measuring to the
        // floor gives the number back the space the lift freed and it grows to
        // meet the risen name. Same rule as the print renderer.
        var numberAvailH = Math.max(0, lay.numberH);
        var numFloor = Math.min(24, Math.max(4, numberAvailH * 0.9));
        var numSize = fitSize(number, fitW, numberAvailH, numFloor);
        var numInk = inkMetrics(number, numSize);
        setFont(numSize);
        var mw = ctx.measureText(number).width;
        if (outlineHex || inkFit) paintOutlined(number, numSize, boxLeft, boxW, numberTop, numberAvailH, false);
        else ctx.fillText(number, boxLeft + (boxW - mw) / 2, numberTop + numInk.ascent);
      }
      if (relax) {
        ctx.restore();
        ctx = display;
        ctx.drawImage(plate,0,0,canvas.width,canvas.height);
        canvas.relaxInk = plate;
        canvas.dispatchEvent(new Event('relax-ink'));
      }
    }

    // --- what the buyer has actually filled in ----------------------------

    function line2Active() {
      return !!(line2Wrap && !line2Wrap.classList.contains('ss-pers-hidden'));
    }
    // Punctuation on its own ("-", ".", "'") is not a name — it would print a
    // stray mark. It counts as ABSENT, matching the print renderer exactly, so
    // the preview shows what actually gets made and the buyer is warned that
    // the shirt has no name rather than silently ordering a stray dash.
    function hasName(value) {
      return /[A-Za-z]/.test(value || '');
    }
    function nameLines() {
      var out = [];
      var first = (nameInput && nameInput.value || '').trim();
      var second = (line2Active() && name2Input && name2Input.value || '').trim();
      if (hasName(first)) out.push(first);
      if (hasName(second)) out.push(second);
      return out;
    }
    function currentNumber() {
      return (numberInput && numberInput.value || '').trim();
    }

    // Sanitize as-you-type, mirroring the server-side allowlist. Periods are
    // allowed so initials and abbreviations survive: J.R., St. Mary.
    function wireNameInput(input) {
      if (!input) return;
      input.addEventListener('input', function () {
        input.value = input.value.replace(/[^A-Za-z '.-]/g, '').slice(0, maxName);
        onFieldsChanged();
      });
    }
    wireNameInput(nameInput);
    wireNameInput(name2Input);
    if (numberInput) {
      numberInput.addEventListener('input', function () {
        numberInput.value = numberInput.value.replace(/[^0-9/-]/g, '').slice(0, maxNumber);
        onFieldsChanged();
      });
    }

    // --- the optional second name line -------------------------------------

    function setLine2(open) {
      if (!line2Wrap) return;
      line2Wrap.classList.toggle('ss-pers-hidden', !open);
      if (addLineBtn) addLineBtn.classList.toggle('ss-pers-hidden', open);
      if (name2Input) {
        if (!open) name2Input.value = '';
        else name2Input.focus();
      }
      onFieldsChanged();
    }
    if (addLineBtn) addLineBtn.addEventListener('click', function () { setLine2(true); });
    if (removeLineBtn) removeLineBtn.addEventListener('click', function () { setLine2(false); });

    // --- validation ---------------------------------------------------------

    var form = root.closest('form');

    // Nothing filled in at all has nothing to print, so that IS a hard stop.
    // Hanging it off native validation means the theme's own add-to-cart
    // handler (product-form.js checkValidity) already honours it.
    function syncValidity() {
      if (!nameInput) return;
      if (numberInput) numberInput.setCustomValidity(numberInput.validity.patternMismatch
        ? 'Use up to three digits or two single digits like 2/9 or 2-9.' : '');
      var anything = nameLines().length > 0 || !!currentNumber();
      var first = nameInput.value.trim();
      var second = line2Active() && name2Input ? name2Input.value.trim() : '';
      nameInput.setCustomValidity(first && !hasName(first) ? 'Include a letter in the name.' :
        second && !hasName(first) ? 'Enter the first line above first.' :
        anything ? '' : numberInput ? 'Add a name or a number so we know what to print.' : 'Enter a name for the back.');
      if (name2Input) name2Input.setCustomValidity(second && !hasName(second) ? 'Include a letter in the second line.' : '');
    }

    // Leaving ONE side blank is usually deliberate, so it asks rather than
    // blocks. Returns the message to confirm, or '' when nothing is owed.
    function warningMessage() {
      if (!numberInput) return '';
      var hasName = nameLines().length > 0;
      var hasNumber = !!currentNumber();
      if (hasName === hasNumber) return '';  // both filled, or both blank (hard stop)
      return hasName
        ? nameLines().join(' / ') + ' will print without a number.'
        : currentNumber() + ' will print without a name.';
    }

    if(cardModel){
      loadFont(fontFamily,fontWeight,draw,fontStyle);
      return paintBack;
    }
    if (root.hasAttribute('data-bag-preview')) {
      root.addEventListener('ss:color',function(e){currentColor=e.detail;loadBg(currentColor)});
      syncValidity();
      startCanvas();
      return;
    }
    var warnModal = (root.parentElement || document).querySelector('[data-ss-pers-warn]');
    var warnBody = warnModal && warnModal.querySelector('[data-ss-pers-warn-body]');
    var confirmed = false;
    var pendingAction = null;

    var returnFocus;
    function showWarn(message, onConfirm) {
      returnFocus = document.activeElement;
      // With no modal markup, never stand between the buyer and the sale.
      if (!warnModal) { confirmed = true; onConfirm(); return; }
      if (warnBody) warnBody.textContent = message;
      pendingAction = onConfirm;
      // Move to <body>: an ancestor with a CSS transform would otherwise
      // become the containing block and break position:fixed.
      if (warnModal.parentNode !== document.body) document.body.appendChild(warnModal);
      warnModal.classList.remove('ss-pers-hidden');
      warnModal.setAttribute('aria-hidden', 'false');
      var go = warnModal.querySelector('[data-ss-pers-warn-confirm]');
      if (go) go.focus();
    }

    function hideWarn() {
      if (!warnModal) return;
      warnModal.classList.add('ss-pers-hidden');
      warnModal.setAttribute('aria-hidden', 'true');
      if (!confirmed && returnFocus && returnFocus.isConnected) returnFocus.focus({preventScroll:true});
      pendingAction = null;
    }

    if (warnModal) {
      Array.prototype.forEach.call(
        warnModal.querySelectorAll('[data-ss-pers-warn-cancel]'),
        function (el) { el.addEventListener('click', hideWarn); }
      );
      var confirmBtn = warnModal.querySelector('[data-ss-pers-warn-confirm]');
      if (confirmBtn) {
        confirmBtn.addEventListener('click', function () {
          var act = pendingAction;
          confirmed = true;
          hideWarn();
          updateAcceleratedButtons();
          if (act) act();
        });
      }
      document.addEventListener('keydown', function (e) {
        if (warnModal.classList.contains('ss-pers-hidden')) return;
        if (e.key === 'Escape') hideWarn();
        if (e.key === 'Tab') {
          var cancel=warnModal.querySelector('button[data-ss-pers-warn-cancel]');
          if (cancel && confirmBtn) { e.preventDefault(); (document.activeElement===confirmBtn ? cancel : confirmBtn).focus(); }
        }
      });
    }

    // Catch the add-to-cart click before the theme's own handlers see it —
    // document capture runs ahead of listeners bound anywhere inside.
    document.addEventListener('click', function (e) {
      if (confirmed || !form) return;
      var target = e.target;
      if (!target || !target.closest) return;
      var btn = target.closest('[type="submit"]');
      if (!btn || !form.contains(btn)) return;
      if (!form.checkValidity()) return;
      var message = warningMessage();
      if (!message) return;
      e.preventDefault();
      e.stopImmediatePropagation();
      showWarn(message, function () { btn.click(); });
    }, true);

    // Backstop for any path that submits the form without a button click.
    // Bound on the document in the capture phase, not on the form: the theme
    // delegates submit from the document too, and a form-level listener is in
    // the target phase, so it would always run after the cart add had already
    // happened.
    document.addEventListener('submit', function (e) {
      if (confirmed || !form || e.target !== form) return;
      if (form.querySelector("ss-relax-review[data-confirming]")) return;
      if (!form.checkValidity()) return;
      var message = warningMessage();
      if (!message) return;
      e.preventDefault();
      e.stopImmediatePropagation();
      showWarn(message, function () {
        if (form.requestSubmit) form.requestSubmit(); else form.submit();
      });
    }, true);

    // Shop Pay and the other accelerated buttons are rendered by Shopify and
    // go straight to checkout, so a click inside them cannot be intercepted.
    // While a confirmation is owed they are held back instead, which is the
    // only way the warning cannot be skipped.
    var accelNote = null;
    function updateAcceleratedButtons() {
      // Scoped to THIS product's form. A page-wide lookup would let one
      // personalized product dim a different product's Shop Pay button.
      var el = form && form.querySelector('.accelerated-checkout-block');
      if (!el || !el.parentNode) return;
      // Held for the soft warning AND for the hard stop. Shopify's accelerated
      // buttons are not guaranteed to run native form validation, so holding
      // them is the only thing keeping a personalization with nothing on it
      // from reaching checkout and stalling at fulfilment.
      var nothingToPrint = !nameLines().length && !currentNumber();
      var invalid = [nameInput,name2Input,numberInput].some(function(input){return input && !input.validity.valid;});
      var held = invalid || nothingToPrint || (!confirmed && !!warningMessage());
      el.toggleAttribute('inert', held);
      el.classList.toggle('ss-pers-accel-held', held);
      if (held) {
        el.setAttribute('aria-disabled', 'true');
        if (!accelNote) {
          accelNote = document.createElement('p');
          accelNote.className = 'ss-pers-accel-note';
        }
        accelNote.textContent = nothingToPrint
          ? (numberInput ? 'Add a name or a number above to check out.' : 'Enter a name above to check out.')
          : invalid ? 'Check the highlighted print details above before checkout.'
          : 'Use Add to bag to confirm your personalization first.';
        if (accelNote.nextSibling !== el) el.parentNode.insertBefore(accelNote, el);
      } else {
        el.removeAttribute('aria-disabled');
        if (accelNote && accelNote.parentNode) accelNote.parentNode.removeChild(accelNote);
      }
    }

    // Any edit invalidates an earlier confirmation — the buyer may have just
    // fixed the very thing they were asked about.
    function onFieldsChanged() {
      confirmed = false;
      syncValidity();
      if (!root.hasAttribute('data-bag-preview')) updateAcceleratedButtons();
      draw();
    }

    // The theme's add-to-cart handler silently no-ops on an invalid form
    // (checkValidity with no reportValidity) — surface the native tooltip so
    // the hard stop is actually visible. Purely additive.
    var submitBtn = form && form.querySelector('[type="submit"]');
    if (submitBtn) {
      submitBtn.addEventListener('click', function () {
        if (form && !form.checkValidity()) form.reportValidity();
      });
    }

    syncValidity();
    updateAcceleratedButtons();

    // Design controls are available only in the homepage demo, never in a
    // product form: real buyers use the organizer's saved print settings.
    if (!form && root.getAttribute('data-ss-pers-demo') === 'true') {
      // These mirror SIGNATURE_FONTS in pro_builders/common/personalization.py.
      // Same labels, same families, same weights, same stroke ratios — the
      // homepage should show the fonts a buyer will actually get, not a
      // three-item sample of them. If that registry gains a font, add it here.
      var demoFonts = {
        varsity_prime: { family: 'Graduate',          weight: '400', style: 'normal', stroke: 0.045, min: 0.06,  cap: 0.12 },
        courtside:     { family: 'Teko',              weight: '700', style: 'normal', stroke: 0.04,  min: 0.06,  cap: 0.12 },
        afterburner:   { family: 'Barlow Condensed',  weight: '900', style: 'italic', stroke: 0.042, min: 0.06,  cap: 0.12 },
        battalion:     { family: 'Saira Stencil One', weight: '400', style: 'normal', stroke: 0.027, min: 0.025, cap: 0.04 },
        ironclad:      { family: 'Russo One',         weight: '400', style: 'normal', stroke: 0.037, min: 0.06,  cap: 0.12 },
        rally:         { family: 'Changa One',        weight: '400', style: 'italic', stroke: 0.038, min: 0.06,  cap: 0.12 }
      };

      var fontRevision = 0;
      function applyFont(key, button, group) {
        var preset = demoFonts[key];
        if (!preset) return;
        var revision = ++fontRevision;
        if (group) group.forEach(function (b) {
          b.setAttribute('aria-pressed', String(b === button));
        });
        fontFamily = preset.family;
        fontWeight = preset.weight;
        fontStyle = preset.style;
        inkFit = true;
        inkStrokeRatio = preset.stroke;
        nameStrokeMin = preset.min;
        nameStrokeCap = preset.cap;
        draw();
        loadFont(preset.family, preset.weight, function () {
          if (revision === fontRevision) draw();
        }, preset.style);
      }

      var fontButtons = [].slice.call(root.querySelectorAll('[data-ss-pers-demo-font]'));
      fontButtons.forEach(function (button) {
        button.addEventListener('click', function () {
          applyFont(button.getAttribute('data-ss-pers-demo-font'), button, fontButtons);
        });
      });

      // Ink swatches. A camo swatch carries a tile; a flat one does not, and
      // clearing the tile is what returns the ink to a solid colour.
      function bindSwatches(selector, onPick) {
        var group = [].slice.call(root.querySelectorAll(selector));
        group.forEach(function (button) {
          button.addEventListener('click', function () {
            group.forEach(function (b) {
              b.setAttribute('aria-pressed', String(b === button));
            });
            onPick(button);
            draw();
          });
        });
        return group;
      }

      bindSwatches('[data-ss-pers-demo-fill]', function (button) {
        colorHex = button.getAttribute('data-hex') || colorHex;
        setCamoTile(button.getAttribute('data-tile') || '');
      });

      bindSwatches('[data-ss-pers-demo-outline]', function (button) {
        // "None" is a real choice: plenty of team looks are a single flat ink.
        outlineHex = button.getAttribute('data-hex') || '';
        outlineRatio = outlineHex
          ? (parseFloat(root.getAttribute('data-outline-ratio') || '0.035') || 0.035)
          : 0;
      });
    }

    // Keep the garment photo in the Name & Number canvas synchronized with
    // the same product's variant picker. Do not react to a different product.
    document.addEventListener('variant:update', function (e) {
      try {
        var owner = root.closest('.shopify-section,dialog');
        var source = e.target && e.target.closest && e.target.closest('.shopify-section,dialog');
        if (owner && source && owner !== source) return;
        var resource = e && e.detail && e.detail.resource;
        var name2 = resource && (resource.option1 || (resource.options && resource.options[0]));
        if (name2 && name2 !== currentColor) {
          currentColor = name2;
          loadBg(currentColor);
        }
      } catch (_err) { /* ignore */ }
    });

    // The shirt and its editable lettering must work even when a venue blocks
    // Google Fonts. Paint with the system fallback until the selected face loads.
    startCanvas();
    function startCanvas(){
    if (directMockup) {
      loadBg(currentColor);
    } else if (mockupsUrl) {
      var cache = relax && form ? (form.ssPublicMockups ??= new Map()) : new Map();
      if (!cache.has(mockupsUrl)) cache.set(mockupsUrl, fetch(mockupsUrl)
        .then(function (r) { if (!r.ok) throw Error(); return r.json(); })
        .catch(function (error) { cache.delete(mockupsUrl); throw error; }));
      cache.get(mockupsUrl)
        .then(function (data) {
          backMap = (data && data.back) || {};
          const section=form?.closest('.shopify-section');
          if(section&&!root.hasAttribute('data-bag-preview')&&typeof IntersectionObserver!=='undefined'){
            refreshGallery=galleryBacks(section);
            refreshGallery();
          }
          loadBg(currentColor);
        })
        .catch(function () { if(root.hasAttribute('data-bag-preview'))root.dataset.photo='unavailable'; draw(); });
    }
    draw();
    loadFont(fontFamily, fontWeight, draw, fontStyle);
    }
  }

  // Binding twice would double every listener, so each widget is claimed once.
  function initOnce(root) {
    if (!root || root.getAttribute('data-ss-pers-ready')) return;
    root.setAttribute('data-ss-pers-ready', '1');
    initWidget(root);
  }

  function boot() {
    Array.prototype.forEach.call(document.querySelectorAll('[data-ss-pers]'), initOnce);
  }

  // Quick-add injects a product form into a dialog AFTER load, and injected
  // <script> tags never execute — so a widget appearing there would be inert:
  // no preview, no sanitiser, and (now that the fields are optional and no
  // longer carry `required`) nothing stopping a blank or half-filled
  // personalization from going into the cart. Claim widgets as they appear.
  function watchForInjectedWidgets() {
    if (typeof MutationObserver !== 'function') return;
    new MutationObserver(function (records) {
      for (var i = 0; i < records.length; i++) {
        var added = records[i].addedNodes || [];
        for (var j = 0; j < added.length; j++) {
          var node = added[j];
          if (!node || node.nodeType !== 1) continue;
          if (node.matches && node.matches('[data-ss-pers]')) initOnce(node);
          if (node.querySelectorAll) {
            Array.prototype.forEach.call(node.querySelectorAll('[data-ss-pers]'), initOnce);
          }
        }
      }
    }).observe(document.documentElement, { childList: true, subtree: true });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () {
      boot();
      watchForInjectedWidgets();
    }, { once: true });
  } else {
    boot();
    watchForInjectedWidgets();
  }
})();


