/**
 * The 3001Y only offers front/back flats and on-child poses. Light the edges of
 * its actual Printful image; keep the original pixels across the entire print
 * area. The same effect works with old white JPEGs and new transparent PNGs.
 * No image cloning, source changes, canvas reads, or geometry modifications.
 */
(() => {
  const id = 'ss-youth-studio-light';
  if (!document.querySelector('[data-ss-youth-tee]') || document.getElementById(id)) return;
  if (!window.SVGFECompositeElement || !window.SVGFEComponentTransferElement) return;

  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('aria-hidden', 'true');
  svg.setAttribute('focusable', 'false');
  svg.setAttribute('width', '0');
  svg.setAttribute('height', '0');
  svg.style.position = 'absolute';
  // Primitive positions are relative to the square camera frame. Keep both
  // print areas (front 33.1–68%, back 31.9–67.6%) clear, including feather.
  svg.innerHTML = `<defs>
    <filter id="${id}" primitiveUnits="objectBoundingBox" color-interpolation-filters="sRGB"
            x="-5%" y="-5%" width="110%" height="110%">
      <feFlood x="0" y="0" width=".242" height="1" flood-opacity=".52" result="left"/>
      <feFlood x=".748" y="0" width=".252" height="1" flood-opacity=".77" result="right"/>
      <feFlood x=".15" y=".89" width=".70" height=".11" flood-opacity=".41" result="hem"/>
      <feMerge>
        <feMergeNode in="left"/><feMergeNode in="right"/><feMergeNode in="hem"/>
      </feMerge>
      <feGaussianBlur stdDeviation=".029" result="drape"/>
      <feComponentTransfer in="SourceGraphic" result="shade">
        <feFuncR type="gamma" amplitude="1" exponent="1.24" offset="0"/>
        <feFuncG type="gamma" amplitude="1" exponent="1.24" offset="0"/>
        <feFuncB type="gamma" amplitude="1" exponent="1.24" offset="0"/>
      </feComponentTransfer>
      <feComposite in="shade" in2="drape" operator="in" result="sides"/>
      <feComposite in="sides" in2="SourceGraphic" operator="atop" result="fabric"/>
      <feColorMatrix in="SourceGraphic" type="matrix" values="
         0 0 0 0 0   0 0 0 0 0   0 0 0 0 0   -3 -5 -2 10 0" result="cloth"/>
      <feGaussianBlur in="cloth" stdDeviation=".009"/>
      <feOffset dy=".009"/>
      <feComposite in2="cloth" operator="out"/>
      <feComponentTransfer result="shadow"><feFuncA type="linear" slope=".21"/></feComponentTransfer>
      <feComposite in="shadow" in2="fabric" operator="over" result="studio"/>
      <feFlood x=".285" y=".055" width=".43" height=".69" result="print"/>
      <feComposite in="SourceGraphic" in2="print" operator="in" result="original"/>
      <feComposite in="studio" in2="print" operator="out" result="outside"/>
      <feComposite in="original" in2="outside" operator="over"/>
    </filter>
  </defs>`;
  document.body.appendChild(svg);

  // Product zoom, sizing charts, artwork overlays and lettering stay native.
  const style = document.createElement('style');
  style.textContent = `
   @media screen and (forced-colors: none) {
    [data-ss-youth-tee] :is(img.ss-shirt-img, img.product-media__image):is(
      [src*="__BC3001Y_front__" i],
      [src*="mockup_" i][alt^="Front view:" i],
      [src*="mockup_" i][alt^="Back view:" i]
    ):not(dialog *, [data-zoom-dialog] *) {
      filter: url(#${id}) !important;
    }
   }`;
  document.head.appendChild(style);
})();
