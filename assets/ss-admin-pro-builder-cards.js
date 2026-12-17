/* Stella & Sage — Admin Pro Builder Catalog */
(function () {
  'use strict';

  var VERSION = 'catalog-v16-youth';
  var RAILWAY = 'https://printfulautomation-production.up.railway.app';
  var CDN = 'https://cdn.shopify.com/s/files/1/0798/2055/4490/files/';

  var IMG = {
    bc3413:      CDN + 'bc3413-front-clay-triblend.png?v=1777937830',
    bc3001y:     CDN + 'bc3001y-front-natural_dd41b37c-8fb7-4aec-bb0d-9191145a77ca.png?v=1778476357',
    m2580:       CDN + 'm2580-front-latte.png?v=1778444002',
    m2480:       CDN + 'm2480_front_editor_background_style3433.png?v=1782189743',
    ls14003_f:   CDN + 'ls14003_front_editor_background_style28668.png?v=1779070307',
    ls14003_b:   CDN + 'ls14003_back_editor_background_style28669.png?v=1779070374',
    cc1717:      CDN + 'cc1717-front-pepper.png?v=1780468020',
    nl6733:      RAILWAY + '/editor/pro-shirt/nl6733/card-image',
    mc1790:      RAILWAY + '/editor/pro-shirt/mc1790/card-image',
    cc1467y:     CDN + 'cc1467y_editor_background_style29570_7d6c40c4-f850-4427-bfe0-378bdf361460.png?v=1776975083',
    ec8000_f:    'https://cdn.shopify.com/s/files/1/0798/2055/4490/files/ec8000-front-oyster.png?v=1783275244',
    ec8000_b:    'https://cdn.shopify.com/s/files/1/0798/2055/4490/files/ec8000-back-oyster.png?v=1783275244',
    hat39165:    'https://cdn.shopify.com/s/files/1/0798/2055/4490/files/hat39165-front-dtf-hat-black.jpg?v=1783838485',
    g3719_f:     CDN + '3719_front_editor_background_style22528.png?v=1785820275',
    g3719_b:     CDN + '3719_back_editor_background_style22529.png?v=1785820328'
  };

  var BUILDERS = [
    {
      id: 'bc3413',
      // personalize — whether this blank offers Name & Number, which draws
      // the chip on the card and the note in its modal.
      //
      // Stated on EVERY card, true or false. It used to be written only where
      // it was true, so a blank that gained Name & Number and was never
      // revisited here looked identical to one that never offered it — which
      // is exactly what happened to this tee and the Bella + Canvas hoodie:
      // both could do it, neither said so, and nothing failed to point it out.
      //
      // The truth lives in the builder's config.py (SUPPORTS_PERSONALIZATION)
      // in the other repository, so this cannot be derived here — there is no
      // endpoint that reports it, and adding a runtime fetch would mean the
      // chip disappearing whenever the app was slow. Writing it out is the
      // honest option; the test that goes with this file at least makes
      // leaving it out impossible rather than invisible.
      personalize: true,
      badge: 'Tri-blend Tee',
      name: 'Bella + Canvas BC3413',
      from: '$24',
      hint: 'Front or front + back printing',
      route: '/editor/pro-shirt/bc3413',
      gallery: [IMG.bc3413],
      desc: 'The BC3413 is a soft unisex tri-blend tee with a flattering drape and a comfortable, lived-in feel. Its cotton-poly-rayon blend pairs well with designs that suit a softer, vintage print finish.',
      specs: ['52% Cotton · 25% Polyester · 23% Rayon', 'Ultra-lightweight 3.8 oz/yd²', 'Retail fit · Side-seamed · Tearaway label'],
      sizes: 'S · M · L · XL · 2XL · 3XL',
      colors: 'Choose up to 2 garment colors per listing',
      pricing: [
        { label: 'Front print', note: 'Logo or design on front', price: '$24' },
        { label: 'Front + Back print', note: 'Artwork on both sides', price: '$29' }
      ]
    },
    {
      id: 'bc3001y',
      personalize: true,
      badge: 'Youth Team Tee',
      name: 'Bella + Canvas BC3001Y',
      from: '$20',
      hint: 'Youth S–XL · Front or front + back',
      route: '/editor/pro-shirt/bc3001y',
      gallery: [IMG.bc3001y],
      desc: 'A soft, lightweight youth tee. Keep a single design on the front or add artwork, names or numbers on the back.',
      specs: ['Airlume combed cotton', 'Lightweight 4.2 oz/yd²', 'Youth S–XL'],
      sizes: 'YS · YM · YL · YXL',
      colors: 'Choose up to 3 garment colors per listing',
      pricing: [
        { label: 'Front print', note: 'Logo or design on front', price: '$20' },
        { label: 'Front + Back print', note: 'Artwork on both sides', price: '$25' }
      ]
    },
    {
      id: 'bc3001',
      personalize: true,
      badge: 'Staple Tee',
      name: 'Bella + Canvas 3001',
      from: '$23',
      hint: 'Adult sizes \u00b7 Front or front + back',
      route: '/editor/pro-shirt/bc3001',
      // Served from BC3001's own mockup library rather than a hardcoded CDN
      // URL. This card shipped pointing at IMG.bc3001y \u2014 the YOUTH photo \u2014 so
      // the adult staple tee advertised a youth shirt, and nothing here can
      // tell one CDN filename from another. /card-image can only ever return
      // the photo belonging to the builder in its own path.
      gallery: [RAILWAY + '/editor/pro-shirt/bc3001/card-image'],
      desc: 'The BC3001 Unisex Staple Tee \u2014 the most popular custom tee in the world. Airlume combed cotton, retail fit, and a huge color range. Creates its own separate listing in your store.',
      specs: ['100% Airlume Combed/Ring-Spun Cotton', 'Lightweight 4.2 oz/yd\u00b2', 'Retail fit \u00b7 Adult S\u20133XL'],
      sizes: 'S \u00b7 M \u00b7 L \u00b7 XL \u00b7 2XL \u00b7 3XL',
      colors: 'Choose up to 3 garment colors per listing',
      pricing: [
        { label: 'Front print', note: 'Logo or design on front', price: '$23' },
        { label: 'Front + Back print', note: 'Artwork on both sides', price: '$30' }
      ]
    },
    {
      id: 'cc1467y',
      personalize: true,
      badge: 'Youth Hoodie',
      name: 'Comfort Colors 1467Y',
      from: '$32',
      hint: 'Youth sizes · Front or front + back',
      route: '/editor/pro-shirt/cc1467y',
      gallery: [IMG.cc1467y],
      desc: 'The Comfort Colors 1467Y is a garment-dyed youth hoodie with a soft, broken-in feel and rich pigment-dyed color. A cozy lightweight fleece that kids actually want to wear — perfect for teams, schools, camps, and family trips. Creates its own separate listing in your store.',
      specs: ['Garment-dyed ring-spun cotton fleece', 'Lightweight, soft-hand hooded sweatshirt', 'Youth sizes · Relaxed everyday fit'],
      sizes: 'YS · YM · YL · YXL',
      colors: 'Choose up to 2 garment colors per listing',
      pricing: [
        { label: 'Front print', note: 'Logo or design on front', price: '$32' },
        { label: 'Front + Back print', note: 'Artwork on both sides', price: '$37' }
      ]
    },
    {
      id: 'm2580',
      personalize: true,
      badge: 'Pullover Hoodie',
      name: 'Independent Trading Co. M2580',
      from: '$34',
      hint: 'Front or front + back printing',
      route: '/editor/pro-shirt/m2580',
      gallery: [IMG.m2580],
      desc: 'The M2580 is the go-to premium pullover hoodie — mid-weight, relaxed fit, and built to last. With a kangaroo pocket, reinforced ribbed cuffs, and a clean front canvas, it\'s ideal for bold logos and statement designs your customers will actually wear out.',
      specs: ['80% Cotton · 20% Polyester fleece', 'Mid-weight 8.5 oz/yd²', 'Relaxed unisex fit · Kangaroo pocket'],
      sizes: 'S · M · L · XL · 2XL · 3XL',
      colors: 'Choose up to 2 garment colors per listing',
      pricing: [
        { label: 'Front print', note: 'Logo or design on front', price: '$34' },
        { label: 'Front + Back print', note: 'Artwork on both sides', price: '$39' }
      ]
    },
    {
      id: 'ind4000',
      personalize: true,
      badge: 'Heavyweight Hoodie',
      name: 'Independent Trading Co. IND4000',
      from: '$49',
      hint: 'Deadwood Tree Camo · 11 colors · DTG',
      route: '/editor/pro-shirt/ind4000',
      gallery: ['https://cdn.shopify.com/s/files/1/0798/2055/4490/files/ind4000_front_48774.png?v=1797524879', 'https://cdn.shopify.com/s/files/1/0798/2055/4490/files/ind4000_back_48774.png?v=1797524946'],
      desc: 'A relaxed 10 oz pullover with a fleece-lined hood, ribbed cuffs and a roomy pocket. Choose a solid, heather or camo, then add your design on the front and optional artwork or personalization on the back.',
      camoNotice: 'Light inks can pick up the camo pattern, including white logos, names and numbers. Printful recommends a gray underbase, which cannot be selected for DTG orders here. Choose a solid color for a closer match.',
      specs: ['10 oz/yd² fleece', 'Camo · 75% cotton / 25% polyester', 'Relaxed unisex fit', 'DTG only'],
      sizes: 'XS · S · M · L · XL · 2XL (+$2) · 3XL (+$4)',
      colors: '11 colors including Deadwood Tree Camo · Choose up to 3 per listing. Sizes vary by stock.',
      pricing: [
        { label: 'Front print', note: 'U.S. shipping included', price: '$49' },
        { label: 'Front + back', note: 'Includes back artwork or Name & Number', price: '$55' }
      ]
    },
    {
      id: 'g3719',
      personalize: true,
      badge: 'Pullover Hoodie',
      name: 'Bella + Canvas 3719',
      from: '$42',
      hint: 'Front or front + back printing',
      route: '/editor/pro-shirt/g3719',
      gallery: [IMG.g3719_f, IMG.g3719_b],
      desc: 'The 3719 is Bella + Canvas’ premium pullover hoodie — airlume combed cotton against a soft poly fleece interior, with a roomy front pouch and cuffed long sleeves. Side-seamed for a cleaner drape than a boxy hoodie, so a chest logo sits straight instead of rolling with the fabric.',
      specs: ['52% airlume combed ring-spun cotton · 48% poly fleece', 'Heathers 60% cotton · 40% poly fleece', '6.5 oz/yd² · regular fit · side-seamed'],
      sizes: 'S · M · L · XL · 2XL',
      colors: 'Choose up to 2 garment colors per listing',
      pricing: [
        { label: 'Front print', note: 'Logo or design on front', price: '$42' },
        { label: 'Front + Back print', note: 'Artwork on both sides', price: '$47' }
      ]
    },
    {
      id: 'm2480',
      personalize: true,
      badge: 'Crewneck Sweatshirt',
      name: 'Cotton Heritage M2480',
      from: '$39',
      hint: 'Front or front + back printing',
      route: '/editor/pro-shirt/m2480',
      gallery: [IMG.m2480],
      desc: 'The M2480 is a premium heavyweight crewneck sweatshirt with a luxuriously soft fleece interior and a clean, modern silhouette. It strikes the perfect balance between comfort and structure — and its clean front canvas is made for statement prints.',
      specs: ['60% Cotton · 40% Polyester ring-spun fleece', 'Heavyweight 10 oz/yd²', 'Relaxed unisex fit · Ribbed cuffs & hem'],
      sizes: 'S · M · L · XL · 2XL · 3XL',
      colors: 'Choose up to 2 garment colors per listing',
      pricing: [
        { label: 'Front print', note: 'Logo or design on front', price: '$39' },
        { label: 'Front + Back print', note: 'Artwork on both sides', price: '$44' }
      ]
    },
    {
      id: 'ls14003',
      personalize: false,
      badge: 'Full-Zip Hoodie',
      name: 'Lane Seven LS14003',
      from: '$37',
      hint: 'Front or front + back printing',
      route: '/editor/pro-shirt/ls14003',
      gallery: [IMG.ls14003_f, IMG.ls14003_b],
      desc: 'The LS14003 is Lane Seven\'s premium full-zip hoodie — a versatile layering piece built from a cozy fleece blend with a flattering athletic silhouette. Front-zip convenience meets clean left-chest and back print areas, creating a product your customers will live in.',
      specs: ['60% Cotton · 40% Polyester fleece', 'Mid-weight 8.5 oz/yd²', 'Unisex athletic fit · Full-zip with kangaroo pocket'],
      sizes: 'S · M · L · XL · 2XL · 3XL',
      colors: 'Choose up to 2 garment colors per listing',
      pricing: [
        { label: 'Front print', note: 'Logo or design on front', price: '$37' },
        { label: 'Front + Back print', note: 'Artwork on both sides', price: '$43' }
      ]
    },
    {
      id: 'cc1717',
      personalize: true,
      badge: 'Garment-Dyed Tee',
      name: 'Comfort Colors CC1717',
      from: '$30',
      hint: 'Front or front + back printing',
      route: '/editor/pro-shirt/cc1717',
      gallery: [IMG.cc1717],
      desc: 'The CC1717 is Comfort Colors\' signature heavyweight garment-dyed tee — pigment-washed for a unique, worn-in look that can\'t be replicated. Every shirt has a slightly one-of-a-kind character. Thick, premium, and wildly popular in lifestyle and vintage-inspired brands.',
      specs: ['100% Ring-Spun Cotton (some colors are blended)', 'Heavyweight 6.1 oz/yd²', 'Relaxed unisex fit · Pigment-dyed · Oversized feel'],
      sizes: 'S · M · L · XL · 2XL · 3XL',
      colors: 'Choose up to 2 garment colors per listing',
      pricing: [
        { label: 'Front print', note: 'Logo or design on front', price: '$30' },
        { label: 'Front + Back print', note: 'Artwork on both sides', price: '$35' }
      ]
    },
    {
      id: 'nl6733',
      personalize: false,
      badge: "Women's Racerback Tank",
      name: 'Next Level NL6733',
      from: '$22',
      hint: 'Front print only',
      route: '/editor/pro-shirt/nl6733',
      gallery: [IMG.nl6733],
      desc: 'The NL6733 is a women\'s ideal racerback tank built from Next Level\'s signature 60/40 blend — incredibly soft, moisture-wicking, and designed to move. The racerback cut flatters every body type, making it a top pick for yoga studios, gyms, and lifestyle brands.',
      specs: ['60% Cotton · 40% Polyester jersey', 'Lightweight 3.7 oz/yd²', 'Fitted women\'s cut · Racerback · Tearaway label'],
      sizes: 'XS · S · M · L · XL · 2XL',
      colors: 'Choose up to 2 garment colors per listing',
      pricing: [
        { label: 'Front print', note: 'Logo or design on front (back print not available)', price: '$22' }
      ]
    },
    {
      id: 'mc1790',
      personalize: false,
      badge: "Men's Tank",
      name: 'Cotton Heritage MC1790',
      from: '$22',
      hint: 'Front print only',
      route: '/editor/pro-shirt/mc1790',
      gallery: [IMG.mc1790],
      desc: 'The MC1790 is Cotton Heritage\'s premium men\'s muscle tank — a gym-ready staple with a clean cut and exceptional softness. Ideal for athletic brands, outdoor lifestyle, and anyone who wants a bold front-print product that feels and looks premium.',
      specs: ['100% Combed Cotton jersey', 'Lightweight 4.3 oz/yd²', 'Athletic men\'s cut · Sleeveless · Side-seamed'],
      sizes: 'S · M · L · XL · 2XL · 3XL',
      colors: 'Choose up to 2 garment colors per listing',
      pricing: [
        { label: 'Front print', note: 'Logo or design on front (back print not available)', price: '$22' }
      ]
    }
    ,
    {
      id: 'ec8000',
      personalize: true,
      badge: 'Eco Tote',
      name: 'Econscious EC8000 Eco Tote Bag',
      from: '$22',
      hint: 'One size · Front or front + back',
      route: '/editor/pro-shirt/ec8000',
      gallery: [IMG.ec8000_f],
      desc: 'The EC8000 is a reusable cotton tote with a clean square print area for teams, fundraisers, events, vacation groups, school campaigns, and everyday branded merch. It is simple to order, easy to carry, and does not require size collection.',
      specs: ['100% organic cotton canvas', '9.5 × 9.5 inch print area', 'Two classic colors: Black & Oyster'],
      sizes: 'One size',
      colors: 'Choose up to 2 tote colors: Black or Oyster',
      pricing: [
        { label: 'Front print', note: 'Logo or design on one side', price: '$22' },
        { label: 'Front + Back print', note: 'Artwork on both sides', price: '$27' }
      ]
    },
    {
      id: 'hat39165',
      personalize: false,
      badge: 'Foam Trucker Hat',
      name: 'Otto Cap 39-165 Foam Trucker Hat',
      from: '$19',
      hint: 'One size \u00b7 Front DTFlex print',
      route: '/editor/pro-shirt/hat39165',
      gallery: [IMG.hat39165],
      desc: 'The Otto Cap 39-165 is a classic foam trucker hat with a structured front panel, breathable mesh back, and snapback fit. It is a simple no-size-collection product for teams, units, schools, fundraisers, events, and vacation groups.',
      specs: ['Structured foam front', 'Breathable mesh back', 'Adjustable snapback \u00b7 One size'],
      sizes: 'One size',
      colors: 'Choose up to 4 hat colors per listing',
      pricing: [
        { label: 'Front print', note: 'Logo or design on front DTFlex patch area', price: '$19' }
      ]
    },
    {
      id: 'underarmour',
      // No back print: this listing sells the left chest only, so it has
      // nothing to put a name and number on.
      personalize: false,
      badge: 'Performance Polo',
      name: 'Under Armour 1370399 Performance Polo',
      from: '$55',
      hint: 'Adult sizes \u00b7 Left chest DTF print',
      // Served from the builder's own mockup library rather than a CDN URL
      // typed in here, which is how the adult staple tee once advertised a
      // youth shirt.
      gallery: [RAILWAY + '/editor/pro-shirt/underarmour/card-image'],
      route: '/editor/pro-shirt/underarmour',
      desc: 'The Under Armour 1370399 Performance Polo is a coaching-staff and ' +
        'sideline polo: light, breathable polyester with anti-odor sweat-wicking ' +
        'fabric and a relaxed fit. Prints on the left chest, which is where a team ' +
        'or company mark belongs on a polo. Creates its own separate listing in your store.',
      // Straight from Printful's own spec for this blank.
      specs: ['100% polyester \u00b7 5.29 oz/yd\u00b2', 'Anti-odor, sweat-wicking, textured breathable fabric',
              'Relaxed fit \u00b7 3-button placket \u00b7 self-fabric collar'],
      sizes: 'S \u00b7 M \u00b7 L \u00b7 XL \u00b7 2XL',
      colors: 'Choose up to 3 polo colors per listing',
      pricing: [
        { label: 'Left chest print', note: 'Logo or design on the left chest', price: '$55' }
      ]
    }
  ];

  // Keep the Admin Powers catalog on the same taxonomy as the storefront.
  // Products may belong to more than one group (for example, Youth + Shirts,
  // or Shirts + Personalized), so filtering never makes a useful item vanish.
  var CATEGORY_ORDER = [
    { id: 'all', label: 'All gear' },
    { id: 'aop', label: 'All-over print' },
    { id: 'shirts', label: 'Shirts' },
    { id: 'youth', label: 'Youth' },
    { id: 'hoodies', label: 'Hoodies' },
    { id: 'tanks', label: 'Tanks' },
    { id: 'hats', label: 'Hats' },
    { id: 'personalized', label: 'Personalized' },
    { id: 'accessories', label: 'Accessories' },
    { id: 'bottoms', label: 'Bottoms' },
    { id: 'more', label: 'More' }
  ];
  var BUILDER_CATEGORIES = {
    bc3413: ['shirts', 'personalized'],
    bc3001y: ['shirts', 'youth', 'personalized'],
    bc3001: ['shirts', 'personalized'],
    cc1467y: ['youth', 'hoodies', 'personalized'],
    m2580: ['hoodies', 'personalized'],
    ind4000: ['hoodies', 'personalized'],
    g3719: ['hoodies', 'personalized'],
    m2480: ['more', 'personalized'],
    ls14003: ['hoodies'],
    cc1717: ['shirts', 'personalized'],
    nl6733: ['tanks'],
    mc1790: ['tanks'],
    ec8000: ['accessories', 'personalized'],
    hat39165: ['hats']
  };
  var activeCategory = 'all';
  var builderSearch = '';

  function productTips(builder) {
    var id = String(builder.id || '').toLowerCase();
    if (id === 'emb6606') return [
      'Choose a bold logo with clear gaps and lettering at least ¼ inch tall.',
      'The first order for each design may take longer. Stitching can change small details and thread colors.'
    ];
    var text = [builder.name, builder.badge, builder.hint].concat(builder.specs || []).join(' ').toLowerCase();
    var tips = [];
    if (/zip/.test(text)) tips.push('Keep artwork and lettering clear of the zipper. Use the printable areas shown in the builder.');
    else if (/hoodie|hooded/.test(text)) tips.push('Keep front artwork above the pocket. The hood can cover the highest part of a back design.');
    else if (/tank|racerback/.test(text)) tips.push('This cut has a narrower print area. Keep lettering and important details inside the builder guides.');
    else if (/hat|cap/.test(text)) tips.push('Simple, bold artwork works best in the smaller front print area. Avoid tiny lettering and fine details.');
    else if (/tote/.test(text)) tips.push('Center important details inside the printable area, clear of the handles and seams.');
    else tips.push('Check the size chart for this style. Artwork may be scaled down on smaller garment sizes.');
    if (id === 'bc3413' || id === 'nl6733') tips.push('DTG prints on this blended fabric have a softer, vintage finish.');
    else if (id === 'hat39165') tips.push('This hat uses DTFlex printing, not embroidery. The print may feel firmer at first.');
    else if (/dtflex|\bdtf\b/.test(text)) tips.push('DTFlex has a smooth transferred finish. Fine details need enough thickness, and large solid designs can feel firmer.');
    else tips.push('Print color and texture can vary with the fabric. Black ink may look lighter, especially on dark garments.');
    if (/eu sizing/.test(text)) tips.push('This style uses EU sizing. Check its size chart before choosing a size.');
    if (/youth/.test(text)) tips.push('Use the youth size chart rather than matching an adult size by its letter.');
    return tips;
  }

  function builderCategories(builder) {
    var raw = builder && (builder.categories || builder.category);
    if (Array.isArray(raw) && raw.length) return raw.map(function (item) { return String(item).toLowerCase(); });
    if (raw) return [String(raw).toLowerCase()];
    if (BUILDER_CATEGORIES[builder.id]) return BUILDER_CATEGORIES[builder.id];
    var title=[builder.id,builder.name,builder.badge].join(' ').toLowerCase(), categories=[];
    if (/hoodie|crewneck|sweatshirt|fleece/.test(title)) categories.push('hoodies');
    else if (/tank|racerback/.test(title)) categories.push('tanks');
    else if (/hat|trucker|\bcap\b/.test(title)) categories.push('hats');
    else if (/bag|tote|sling/.test(title)) categories.push('accessories');
    else if (/tee|t-shirt|shirt|long sleeve|polo/.test(title)) categories.push('shirts');
    if (/youth|toddler|kids|bc3501y|g3321/.test(title)) categories.push('youth');
    if (builder.personalize) categories.push('personalized');
    return categories.length?categories:['more'];
  }

  /* ─── Live pricing ──────────────────────────────────────────────────────── */
  // Maps each builder to its global_pricing keys so the catalog reflects the
  // exact prices set in the Price Editor (/pages/price-editor). Falls back to
  // the hardcoded prices in each builder's `pricing` array if the live fetch
  // is unavailable.
  var PRICE_KEYS = {
    bc3413:  { front: 'BC3413_front',  back: 'BC3413_front_back' },
    bc3001y: { front: 'BC3001Y_front', back: 'BC3001Y_front_back' },
    bc3001: { front: 'BC3001_front', back: 'BC3001_front_back' },
    cc1467y: { front: 'CC1467Y_front', back: 'CC1467Y_front_back' },
    m2580:   { front: 'M2580_front',   back: 'M2580_front_back' },
    ind4000: { front: 'IND4000_front', back: 'IND4000_front_back' },
    g3719:   { front: 'G3719_front',   back: 'G3719_front_back' },
    m2480:   { front: 'M2480_front',   back: 'M2480_front_back' },
    ls14003: { front: 'LS14003_front', back: 'LS14003_front_back' },
    cc1717:  { front: 'CC1717_front',  back: 'CC1717_front_back' },
    nl6733:  { front: 'NL6733_front',  back: null },
    mc1790:  { front: 'MC1790_front',  back: null },
    ec8000:  { front: 'EC8000_front',  back: 'EC8000_front_back' },
    hat39165:{ front: '39165_front',   back: null }
  };

  var livePrices = null;
  var currentProduct = null;
  function refreshPrices() {
    var byId = new Map(BUILDERS.map(function (b) {return [b.id,b];}));
    document.querySelectorAll('#apCustomBuildersContainer .ss-cat').forEach(function(card){
      var b=byId.get(card.dataset.ssBuilderId), price=card.querySelector('.ss-cat__price');
      if (b && price) price.textContent=(b.fixedPrice?'':'From ')+fmtPrice(frontPrice(b));
    });
    if(currentProduct && detailEl){
      detailEl.querySelectorAll('.ss-modal__pv').forEach(function(row,index){
        row.textContent=fmtPrice(index ? backPrice(currentProduct) : frontPrice(currentProduct));
      });
    }
  }

  function parseDollars(s) {
    var n = parseFloat(String(s == null ? '' : s).replace(/[^0-9.]/g, ''));
    return isFinite(n) ? n : null;
  }
  function fmtPrice(n) {
    if (n == null || !isFinite(n)) return '';
    return '$' + (n % 1 === 0 ? String(n) : n.toFixed(2));
  }
  function livePrice(key, fallbackNum) {
    if (key && livePrices && livePrices[key] != null) {
      var n = Number(livePrices[key]);
      if (isFinite(n) && n > 0) return n;
    }
    return fallbackNum;
  }
  // Front price (number) for a builder — live value or hardcoded fallback.
  function demoGarment(b) {
    var demo = window.SSOutreach;
    return demo && demo.catalog && demo.catalog.garments[b.id];
  }
  function frontPrice(b) {
    var garment = demoGarment(b);
    if (garment) return garment.front_cents / 100;
    var keys = PRICE_KEYS[b.id] || {};
    var fb = parseDollars(b.pricing[0] && b.pricing[0].price);
    return livePrice(keys.front, fb);
  }
  // Back / front+back price (number) for a builder, or null if not offered.
  function backPrice(b) {
    var garment = demoGarment(b);
    if (garment) return garment.front_back_cents ? garment.front_back_cents / 100 : null;
    var keys = PRICE_KEYS[b.id] || {};
    if (!keys.back || !b.pricing[1]) return null;
    var fb = parseDollars(b.pricing[1].price);
    return livePrice(keys.back, fb);
  }

  /* ─── Utilities ─────────────────────────────────────────────────────────── */
  function $(s) { return document.querySelector(s); }
  function ready(fn) { document.readyState === 'loading' ? document.addEventListener('DOMContentLoaded', fn, {once: true}) : fn(); }
  function ssap() { return window.SSAP || {}; }
  function esc(v) { return String(v == null ? '' : v).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;'); }

  // Fetch the live global prices once (same endpoint + auth the Price Editor
  // uses). On success, re-render so cards + modal reflect current pricing.
  function fetchLivePrices() {
    var secret = ssap()['editor' + 'Secret'] || '';
    if (!secret) return;
    fetch(RAILWAY + '/api/pricing', {
      method: 'GET',
      headers: { 'X-Editor-Secret': secret },
      cache: 'no-store'
    })
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (data) {
        if (!data) return;
        var p = data.prices || data;
        if (p && typeof p === 'object') {
          livePrices = p;
          refreshPrices();
        }
      })
      .catch(function () { /* keep hardcoded fallbacks */ });
  }

  // Product Lab (Printful_Automation's own admin page) can install a builder
  // end to end — config.py, routes.py, the editor, the build module — and
  // none of that ever reached this array, because this catalog lives in a
  // completely different repository that Product Lab has no way to touch.
  // Every product before this fetch needed BUILDERS hand-edited here first.
  //
  // This merges in anything installed there that this file does not already
  // know about, by id. An id already present keeps its hand-curated card
  // untouched — Product Lab only fills a gap, it never overrides a card
  // someone took the time to write copy for.
  function mergeDynamicCatalog(products) {
    var added = false;
    (products || []).forEach(function (p) {
      if (!p || !p.id || p.id === 'emb6606' || BUILDERS.some(function (b) { return b.id === p.id; })) return;
      var card = {
        id: p.id,
        stylePreview: p.style_preview || '',
        categories: p.categories || p.category || null,
        badge: p.badge || 'Custom Product',
        personalize: p.personalize === true,
        area_personalize: p.area_personalize === true,
        name: p.name || p.id,
        from: p.from || '',
        hint: p.hint || '',
        route: p.route,
        gallery: Array.isArray(p.gallery) ? p.gallery : [],
        desc: p.desc || '',
        specs: Array.isArray(p.specs) ? p.specs : [],
        sizes: p.sizes || '',
        colors: p.colors || '',
        pricing: Array.isArray(p.pricing) ? p.pricing : [],
      };
      // Place the two youth tees together only once the new route is live.
      var youthIndex = p.id === 'g5000b' ? BUILDERS.findIndex(function (b) { return b.id === 'bc3001y'; }) : -1;
      if (youthIndex >= 0) BUILDERS.splice(youthIndex, 0, card);
      else BUILDERS.push(card);
      var keys = p.price_keys || {};
      if (keys.front) PRICE_KEYS[p.id] = { front: keys.front, back: keys.back || null };
      added = true;
    });
    return added;
  }

  // Size measurements are copied from the same Printful guide snapshots used on
  // published AOP listings, limited to the sizes the live builders offer.
  var AOP_SIZE_CHARTS = {
    aop385: {"guidance": "Measure standing height, then around the fullest part of the chest and the natural waist. Choose the larger size between sizes.", "columns": ["Height", "Chest", "Waist"], "rows": [["8", "52.76", "27.17", "23.62"], ["10", "55.12", "28.35", "24.41"], ["12", "57.48", "29.53", "25.20"], ["14", "59.84", "30.71", "25.98"], ["16", "62.20", "31.89", "26.38"], ["18", "64.57", "33.07", "26.77"], ["20", "66.93", "34.25", "27.17"]]},
    aop384: {"guidance": "Measure standing height, then around the fullest part of the chest and the natural waist. Choose the larger size between sizes.", "columns": ["Height", "Chest", "Waist"], "rows": [["2T", "36.22", "20.47", "20.08"], ["3T", "38.58", "21.26", "20.67"], ["4T", "40.94", "22.05", "21.26"], ["5T", "43.31", "22.83", "21.65"], ["6", "45.67", "23.62", "22.05"], ["6X", "48.03", "24.80", "22.44"], ["7", "50.39", "25.98", "22.83"]]},
    aop262: {"guidance": "Measurements are taken with the bag laid flat.", "columns": ["Width", "Height", "Handle length"], "rows": [["One size", "14.96", "17.32", "23.62"]]},
    aop257: {"guidance": "Lay a favorite tee flat and measure across the chest from underarm to underarm. Compare that width with the chart.", "columns": ["Chest width", "Length", "Sleeve length"], "rows": [["S", "16.93", "28.74", "9.06"], ["M", "18.50", "29.53", "9.45"], ["L", "20.87", "30.31", "9.84"], ["XL", "23.23", "31.10", "10.24"]]},
    aop261: {"guidance": "Lay a favorite tee flat and measure across the chest from underarm to underarm. Compare that width with the chart.", "columns": ["Chest width", "Length", "Sleeve length"], "rows": [["XS", "15.75", "23.23", "7.09"], ["S", "16.54", "23.62", "7.48"], ["M", "17.32", "24.02", "7.87"], ["L", "18.90", "25.20", "8.27"], ["XL", "20.47", "26.38", "8.66"], ["2XL", "22.05", "27.56", "9.06"]]},
    aop571: {"guidance": "Measure around your natural waist and the fullest part of your hips. For measurements between sizes, Printful suggests the larger size.", "columns": ["Waist", "Hips"], "rows": [["S", "31.50", "38.58"], ["M", "33.07", "40.16"], ["L", "36.22", "43.31"], ["XL", "39.37", "46.46"]]},
    aop332: {"guidance": "Measure around your natural waist and the fullest part of your hips. For measurements between sizes, Printful suggests the larger size.", "columns": ["Waist", "Hips"], "rows": [["S", "31.50", "38.58"], ["M", "33.07", "40.16"], ["L", "36.22", "43.31"], ["XL", "39.37", "46.46"]]},
    aop388: {"guidance": "Lay a hoodie that fits you well on a flat surface. Measure across the chest from underarm to underarm, with the fabric relaxed.", "columns": ["Chest width", "Length", "Sleeve length"], "rows": [["S", "20.47", "26.77", "22.64"], ["M", "21.26", "27.36", "23.03"], ["L", "22.83", "27.95", "23.62"], ["XL", "24.41", "28.54", "24.21"]]},
    aop711: {"guidance": "Compare the width and length with a blanket you already own.", "columns": ["Width", "Length"], "rows": [["37 × 57 in", "37", "57"], ["50 × 60 in", "50", "60"], ["60 × 80 in", "60", "80"]]},
    aop322: {"guidance": "Measure standing height, then measure around the waist and the fullest part of the hips. Printful suggests the smaller size between sizes.", "columns": ["Height", "Waist", "Hips"], "rows": [["2T", "36.22", "20.08", "20.86"], ["3T", "38.58", "20.67", "22.24"], ["4T", "40.94", "21.26", "23.62"], ["5T", "43.31", "21.65", "24.4"], ["6", "45.67", "22.05", "25.19"], ["6X", "48.03", "22.44", "25.98"], ["7", "50.39", "22.83", "27.17"]]},
    aop189: {"guidance": "Measure around your natural waist and the fullest part of your hips. Printful suggests the smaller size between sizes.", "columns": ["Waist", "Hips"], "rows": [["XS", "25.20", "35.43"], ["S", "26.77", "37.01"], ["M", "28.35", "38.58"], ["L", "31.50", "41.73"], ["XL", "34.65", "44.88"]]},
    aop458: {"guidance": "Measure around your head just above your ears. Choose the larger size if you fall between sizes.", "columns": ["Head circumference"], "rows": [["S", "20.86–22.04"], ["M", "22.04–23.22"], ["L", "23.33–24.41"]]},
    aop545: {"guidance": "Lay a headband flat without stretching it. Measure across the band and along its folded length.", "columns": ["Band width", "Length when laid flat"], "rows": [["M", "1.97", "9.45"], ["L", "2.17", "10.24"]]}
  };
  // Product and layout guidance for the styles offered by the AOP service.
  // Keep size labels and the detailed table derived from the same chart.
  var AOP_DETAILS = {
    aop384: ['A crew neck for kids in sizes 2T to 7. Choose one pattern or mix the sleeves and body.', 'Keep artwork centered and clear of the neckline, especially for the smallest sizes.'],
    aop385: ['An all-over crew neck for youth sizes 8 to 20. Design each of the four panels separately.', 'Keep important details clear of the neckline, side seams and sleeve hems.'],
    aop262: ['A lightweight polyester backpack with twin cotton drawstrings. Holds up to 33 lb.', 'Keep lettering below the drawstring channel so it stays readable when the bag closes.'],
    aop257: ['A regular-fit crew neck in soft, stretchy jersey made from 93% polyester and 7% elastane.', 'Design the front, back and sleeves. Keep lettering inside each panel so it stays clear of the seams.'],
    aop261: ['A women’s crew neck in soft, stretchy jersey made from 93% polyester and 7% elastane.', 'Design the front, back and sleeves. Keep important artwork clear of the shoulder seams.'],
    aop571: ['Quick-drying swim trunks with a drawcord waist, mesh liner and draining side pockets.', 'Check each leg and the small pocket separately. Leave space between your logo and the seams.'],
    aop332: ['Lightweight, unlined shorts with a 6.3-inch inseam, four-way stretch and mesh side pockets.', 'Design the front and back of each leg. Keep names and numbers clear of the hems.'],
    aop388: ['A relaxed unisex pullover with brushed fleece inside, a double-lined hood and a pouch pocket.', 'Design the body, sleeves, hood and pocket. A lowered hood can cover artwork high on the back.'],
    aop711: ['A polyester throw with a smooth printed face and a plush tan sherpa back.', 'Keep names and key details inside the border on every size. The proportions change with the dimensions.'],
    aop322: ['Soft kids’ leggings with a pull-on elastic waist and stretchy microfiber fabric.', 'Design each leg separately. Check how smaller sizes affect lettering and keep it away from the seams.'],
    aop189: ['Full-length leggings with a pull-on waistband and four-way stretch through the hips and knees.', 'Design each leg separately. Fabric stretches as you move, so leave space around detailed artwork.'],
    aop458: ['A soft, double-layer stretch jersey beanie. For a slouchier fit, go up a size.', 'The pattern wraps around the hat and continues inside. Keep artwork above the fold.'],
    aop545: ['A stretchy, moisture-wicking headband for practice and everyday wear.', 'The print wraps around the head in a single strip. Keep your logo clear of the joining seam.']
  };
  function configureAopPreview(item) {
    var detail = AOP_DETAILS[item.id], chart = AOP_SIZE_CHARTS[item.id];
    if (!detail || !chart) return;
    item.isAop = true;
    item.desc = detail[0];
    item.designTip = detail[1];
    item.sizes = chart.rows.map(function (row) {return row[0];}).join(' · ');
    item.sizeChart = chart;
  }

  function aopChart(b) {
    var g = b.sizeChart;
    var title = b.id === 'aop262' || b.id === 'aop711' ? 'Dimensions (inches)' : 'Size guide (inches)';
    var headings = ['Size'].concat(g.columns).map(function (label) {
      return '<th scope="col">' + esc(label) + '</th>';
    }).join('');
    var rows = g.rows.map(function (row) {
      return '<tr><th scope="row">' + esc(row[0]) + '</th>' + row.slice(1).map(function (val) {
        return '<td>' + esc(val) + '</td>';
      }).join('') + '</tr>';
    }).join('');
    return '<details class="ss-modal__size-guide"><summary>' + title + '</summary><p>' + esc(g.guidance) +
      '</p><div><table aria-label="' + esc(b.name + ' · ' + title) + '"><thead><tr>' + headings + '</tr></thead><tbody>' +
      rows + '</tbody></table></div></details>';
  }

  function aopDetails(b) {
    var summary = b.id === 'aop262' ? b.sizes + ' · ' + b.sizeChart.rows[0].slice(1, 3).join(' × ') + ' in' : b.sizes;
    var process = b.id === 'aop711'
      ? 'Your colors, pattern and artwork cover the entire smooth face. The sherpa back stays unprinted.'
      : 'Your colors, pattern and artwork cover the fabric before it’s sewn. Patterns may shift slightly at seams.';
    var customize = b.categories.includes('personalized') && /^(aop257|aop261|aop384|aop385|aop388)$/.test(b.id)
      ? '<p>You can also add a name or number to the back.</p>' : '';
    return '<div class="ss-aop-price-line"><span>' + esc(b.badge) + '</span><strong>' +
      (b.fixedPrice ? '' : 'From ') + '<span class="ss-modal__pv">' + esc(fmtPrice(frontPrice(b))) + '</span></strong></div>' +
      '<h2 class="ss-modal__title" id="ssBuilderModalTitle">' + esc(b.name) + '</h2>' +
      '<p class="ss-aop-sizes"><strong>' + (b.id === 'aop262' ? 'Size' : 'Sizes') + '</strong> ' + esc(summary) + '</p>' +
      aopChart(b) +
      '<p class="ss-modal__desc">' + esc(b.desc) + '</p>' +
      '<div class="ss-aop-how"><strong>How all-over print works</strong><p>' + esc(process) + '</p>' +
      '<p>' + esc(b.designTip) + '</p>' + customize + '</div>';
  }

  // The signed app proxy checks this store's live admin role on every request.
  function loadEmbroideryPilot() {
    var store = 'stella-sage-3978';
    var base = '/apps/ss/admin/product-lab/embroidery/';
    var query = '?store=' + store;
    function inWorkspace() {
      var s = ssap();
      return s.shopHandle === store && !s.isProspectDemo && !s.isOutreachDemo &&
        !s.isBoothDemo && !!$('#apCustomBuildersContainer');
    }
    if (!inWorkspace()) return;
    fetch(base + 'available' + query, {cache: 'no-store', credentials: 'same-origin'})
      .then(function (response) { return response.ok ? response.json() : null; })
      .then(function (data) {
        if (!inWorkspace() || !data || data.available !== true ||
            !Number.isFinite(data.price) || data.price <= 0 ||
            BUILDERS.some(function (b) {return b.id === 'emb6606';})) return;
        BUILDERS.unshift({
          id: 'emb6606', name: 'Embroidered Trucker Hat', badge: 'Yupoong 6606',
          categories: ['hats', 'accessories'], personalize: false, fixedPrice: true,
          hint: 'Logo review included',
          desc: 'Choose approved artwork or submit a logo for us to check. Review your proof, then build and preview your hat before adding it to your store.',
          specs: ['Front embroidery', 'Adjustable snapback'],
          sizes: 'One size', colors: 'Choose a hat color in the builder',
          pricing: [{label: 'Price per hat', note: 'Embroidery included. No setup fee.', price: fmtPrice(data.price)}],
          gallery: [
            CDN + 'Stella-Sage-6606-Front.png?v=1797450290',
            CDN + 'Stella-Sage-6606-Angle.png?v=1797450290'
          ],
          builderUrl: base + 'library' + query
        });
        renderCards(true);
      })
      .catch(function () { /* Keep the private card hidden when access is unknown. */ });
  }

  function loadBagPilot() {
    var marker = $('#apAllOverPrintPilot');
    if (!marker) return;
    var route = '/apps/ss/admin/product-lab/all-over-bag/';
    var storeQuery = '?store=' + encodeURIComponent(marker.dataset.store);
    marker.ssAvailability = fetch(route + 'available' + storeQuery, {cache: 'no-store', credentials: 'same-origin'})
      .then(function (r) { return r.ok ? r.json() : null; });
    marker.ssAvailability.then(function (data) {
        if (!data || data.available !== true) return;
        var beanieOnly = marker.hasAttribute('data-beanie-only') || data.beanie_only === true;
        var quickOnly = marker.hasAttribute('data-quick-only') || data.quick_only === true;
        if (beanieOnly ? !data.beanie_price : (quickOnly ? !(data.hoodie_price || data.beanie_price) : !data.price)) return;
        var bag = {
          id: 'aop262', name: 'Drawstring bag', badge: 'All-over print',
          categories: ['accessories'], personalize: false, fixedPrice: true,
          hint: 'One pattern across both sides',
          gallery: [RAILWAY + '/admin/product-lab/all-over-bag/card.webp?v=coastal1'],
          pricing: [{price: '$' + data.price}], builderUrl: route + storeQuery
        };
        var pilotCards = [bag];
        [
          {key:'longshorts', id:'aop332', name:'Unisex athletic long shorts', categories:['bottoms']},
          {key:'kidsleggings', id:'aop322', name:'Kids’ leggings', categories:['youth','bottoms']},
          {key:'leggings', id:'aop189', name:'Adult leggings', categories:['bottoms']}
        ].forEach(function (item) {
          var price=data[item.key+'_price'];
          if (price) pilotCards.push({
            id:item.id, name:item.name, badge:'All-over print', categories:item.categories,
            personalize:false, fixedPrice:true, hint:'Design each leg',
            gallery:[RAILWAY + '/admin/product-lab/all-over-bag/' + item.key + '-card.webp'],
            pricing:[{price:'$' + price}], builderUrl:route + storeQuery + '&product=' + item.key
          });
        });
        if (data.beanie_price) pilotCards.push({
          id:'aop458', name:'Stretch beanie', badge:'All-over print',
          categories:['hats','accessories','aop'], personalize:false, fixedPrice:true,
          hint:'One pattern · Four artwork locations',
          gallery:[RAILWAY + '/admin/product-lab/all-over-bag/beanie-card.webp?v=charcoal8'],
          pricing:[{price:'$' + data.beanie_price}], builderUrl:route + storeQuery + '&product=beanie'
        });
        if (data.headband_price) pilotCards.push({
          id:'aop545', name:'Stretch headband', badge:'All-over print',
          categories:['accessories','aop'], personalize:false, fixedPrice:true,
          hint:'One wrap · Sizes M and L',
          gallery:['https://files.cdn.printful.com/o/upload/product-catalog-img/e2/e27e7c277d9e21d1c66bca5be286bada_l'],
          pricing:[{price:'$' + data.headband_price}], builderUrl:route + storeQuery + '&product=headband'
        });
        if (data.blanket_price) pilotCards.push({
          id:'aop711', name:'Sherpa blanket', badge:'All-over print',
          categories:['accessories'], personalize:false, fixedPrice:false,
          hint:'Three sizes · printed front and tan sherpa back',
          gallery:['https://files.cdn.printful.com/products/711/17449_1691153819.jpg'],
          pricing:[{price:'$' + data.blanket_price}], builderUrl:route + storeQuery + '&product=blanket'
        });
        if (data.hoodie_price) pilotCards.push({
          id:'aop388', name:'Recycled unisex hoodie', badge:'All-over print',
          categories:['hoodies'], personalize:false, fixedPrice:true,
          hint:'Design the body, sleeves, hood and pocket',
          gallery:[RAILWAY + '/admin/product-lab/all-over-bag/hoodie-card.webp'],
          pricing:[{price:'$' + data.hoodie_price}], builderUrl:route + storeQuery + '&product=hoodie'
        });
        if (data.tee_price) pilotCards.push({
          id: 'aop257', name: 'Men’s stretch T-shirt', badge: 'All-over print',
          categories: ['shirts'], personalize: false, fixedPrice: true,
          hint: 'Front, back and both sleeves',
          gallery: [RAILWAY + '/admin/product-lab/all-over-bag/tee-card.webp?v=coastal1'],
          pricing: [{price: '$' + data.tee_price}], builderUrl: route + storeQuery + '&product=tee'
        });
        if (data.youthtee_price) pilotCards.push({
          id: 'aop385', name: 'Youth all-over crew tee', badge: 'All-over print',
          categories: ['youth','shirts','personalized'], personalize: false, fixedPrice: true,
          hint: 'Sizes 8–20 · Optional name and number',
          gallery: ['https://files.cdn.printful.com/o/upload/product-catalog-img/9c/9cae2a92c633ef6c27528bcdf4522c05_l'],
          pricing: [{price: '$' + data.youthtee_price}], builderUrl: route + storeQuery + '&product=youthtee'
        });
        if (data.kidstee_price) pilotCards.push({
          id: 'aop384', name: 'Kids’ all-over crew tee', badge: 'All-over print',
          categories: ['youth','shirts','personalized'], personalize: false, fixedPrice: true,
          hint: 'Sizes 2T–7 · Optional name and number',
          gallery: ['https://files.cdn.printful.com/o/upload/product-catalog-img/1c/1c17a67ab90975c4b8181db65b0f3363_l'],
          pricing: [{price: '$' + data.kidstee_price}], builderUrl: route + storeQuery + '&product=kidstee'
        });
        if (data.womenstee_price) pilotCards.push({
          id: 'aop261', name: 'Women’s stretch T-shirt', badge: 'All-over print',
          categories: ['shirts'], personalize: false, fixedPrice: true,
          hint: 'Front, back and both sleeves',
          gallery: [RAILWAY + '/admin/product-lab/all-over-bag/womenstee-card.webp'],
          pricing: [{price: '$' + data.womenstee_price}], builderUrl: route + storeQuery + '&product=womenstee'
        });
        if (data.trunks_price) pilotCards.push({
          id: 'aop571', name: 'Recycled swim trunks', badge: 'All-over print',
          categories: ['bottoms'], personalize: false, fixedPrice: true,
          hint: 'Design each leg and the pocket',
          gallery: [RAILWAY + '/admin/product-lab/all-over-bag/trunks-card.webp?v=coastal1'],
          pricing: [{price: '$' + data.trunks_price}], builderUrl: route + storeQuery + '&product=trunks'
        });
        if (quickOnly) pilotCards = pilotCards.filter(function (item) {return item.id === 'aop388' || item.id === 'aop458';});
        if (beanieOnly) pilotCards = pilotCards.filter(function (item) {return item.id === 'aop458';});
        pilotCards.forEach(function (item) {
          configureAopPreview(item);
          if (!item.categories.includes('aop')) item.categories.push('aop');
          var example = marker.getAttribute('data-' + item.id);
          if (!example) return;
          item.example = true;
          if (item.id === 'aop458') {item.categories.push('personalized');item.hint='One pattern · Four artwork locations';}
          if (item.id === 'aop257' || item.id === 'aop261' || item.id === 'aop388') item.categories.push('personalized');
          item.gallery = [example].concat(item.gallery || []);
          item.badge = 'All-over print';
          if (item.id === 'aop262') item.hint = 'Design the front and back separately';
          if (item.id === 'aop257' || item.id === 'aop261' || item.id === 'aop388') item.hint = 'Mix sleeve patterns · Optional back name or number';
        });
        if (marker.hasAttribute('data-builder-only')) {
          injectStyles();
          var panel = marker.content.cloneNode(true);
          pilotCards.forEach(function (item) {panel.querySelector('.ap-product-list').appendChild(makeCard(item));});
          var denied = $('#apStoreAccessDenied');
          if (denied) denied.replaceWith(panel);
        } else {
          pilotCards.forEach(function (item, index) {
            if (!BUILDERS.some(function (b) {return b.id === item.id;})) BUILDERS.splice(3 + index, 0, item);
          });
          renderCards(true);
        }
      }).catch(function () {});
  }

  function fetchDynamicCatalog() {
    if (ssap().isOutreachDemo) {
      // Browse the same public catalog, but launch() still delegates to the
      // isolated demo allowlist. This cannot publish a live Shopify product.
      fetch(RAILWAY+'/public/catalog',{cache:'no-store'}).then(function(r){return r.ok?r.json():null}).then(function(data){
        var rows=data&&data.products;if(!Array.isArray(rows))return;
        var added=mergeDynamicCatalog(rows.filter(function(p){return p&&/^[a-z0-9_]+$/.test(p.id)&&p.image&&/^https:\/\//.test(p.image)}).map(function(p){
          return {id:p.id,badge:p.badge,name:p.name,from:p.from,hint:p.hint,personalize:p.personalizable===true,route:'/editor/pro-shirt/'+p.id,gallery:[p.image],style_preview:p.style_preview,desc:p.description,specs:p.specs,sizes:p.sizes,pricing:p.pricing};
        }));
        if(added)renderCards(true);
      }).catch(function(){});
      return;
    }
    var secret = ssap()['editor' + 'Secret'] || '';
    var isDemo = !!ssap().isProspectDemo;
    if (!secret && !isDemo) return;
    var endpoint = isDemo
      ? '/apps/ss/relay/' + (ssap().isBoothDemo ? 'booth/' : 'prospect/') + encodeURIComponent(ssap().shopHandle || '') + '/catalog'
      : RAILWAY + '/api/pro-builder-catalog';
    var options = {
      method: 'GET',
      cache: 'no-store'
    };
    if (!isDemo) options.headers = { 'X-Editor-Secret': secret };
    fetch(endpoint, options)
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (data) {
        var products = data && (data.products || data);
        if (!Array.isArray(products)) return;
        var pricingChanged = false;
        if (isDemo && data.prices && typeof data.prices === 'object') {
          livePrices = data.prices;
          pricingChanged = true;
        }
        // Builders whose files are installed but whose routes the app has not
        // picked up yet. Deliberately not shown as cards — clicking one would
        // 404 — but worth saying out loud, because "I installed it and no card
        // appeared" is otherwise indistinguishable from a broken fetch.
        var pending = (data && data.pending_restart) || [];
        if (pending.length) {
          console.info('[ProBuilder] installed, waiting on an app restart before ' +
                       'they can be opened: ' + pending.join(', '));
        }
        var catalogChanged = mergeDynamicCatalog(products);
        if (catalogChanged || pricingChanged) {
          var c = $('#apCustomBuildersContainer');
          if (c) { c.removeAttribute('data-ss-v'); renderCards(true); }
          if (pricingChanged) refreshPrices();
        }
      })
      .catch(function () { /* a newly installed builder just stays invisible until this succeeds */ });
  }

  function editorUrl(b) {
    var s = ssap();
    var url = RAILWAY + b.route + '?shop_handle=' + encodeURIComponent(s.shopHandle||'') + '&' + 'sec'+'ret' + '=' + encodeURIComponent(s['editor'+'Secret']||'') + '&mode=embedded';
    if (s.shopLogoSrc) url += '&logo_url=' + encodeURIComponent(s.shopLogoSrc);
    // Always give the editor a way back to this admin page — without it, the
    // post-publish auto-close has no exit target and strands the admin in the
    // editor (worst on the new-tab fallback, where noreferrer kills history).
    url += '&return_url=' + encodeURIComponent(window.location.origin + window.location.pathname + window.location.search);
    return url;
  }

  function openEditor(url) {
    if (typeof window.apOpenEditorModal === 'function') window.apOpenEditorModal(url);
    else window.open(url, '_blank', 'noopener,noreferrer');
  }

  function showDemoMessage(message) {
    var status = document.getElementById('apStatusAddProducts');
    if (status) {
      status.textContent = message;
      status.className = 'ap-status err';
      status.scrollIntoView({behavior: 'smooth', block: 'center'});
      return;
    }
    window.alert(message);
  }

  // Only the admin workspace can open one of its existing editors. Product,
  // editor address and logo are fixed here, never read from the deep link.
  async function openQuickPolo(preset, preview) {
    var s = ssap();
    var marker = document.querySelector('[data-ss-quick][data-workspace]');
    var polo = BUILDERS.find(function (item) {return item.id === 'underarmour';});
    if (!marker || marker.dataset.handle !== s.shopHandle || !polo || s.isBoothDemo || s.isOutreachDemo ||
        preview !== (marker.dataset.access !== 'admin') || typeof window.apOpenEditorModal !== 'function') {
      throw Error('Builder unavailable');
    }
    var url;
    if (!preview) {
      if (s.isProspectDemo || !s.editorSecret) throw Error('Sign in to continue');
      url = new URL(editorUrl(polo));
    } else {
      var route = '/apps/ss/relay/prospect/' + encodeURIComponent(s.shopHandle);
      var state = (window.SSProspectDemo || {}).state;
      if (!state || !state.demo_token || state.handle !== s.shopHandle) {
        var initial = await fetch(route + '/state', {cache:'no-store',credentials:'same-origin'});
        state = initial.ok ? await initial.json() : null;
      }
      if (!state || state.enabled !== true || state.handle !== s.shopHandle || !state.demo_token ||
          Number(state.products_remaining) <= 0) throw Error('Preview unavailable');
      var response = await fetch(route + '/builder-session', {
        method:'POST', cache:'no-store', credentials:'same-origin', headers:{'Content-Type':'application/json'},
        body:JSON.stringify({demo_token:state.demo_token,model:polo.id})
      });
      var result = response.ok ? await response.json() : null;
      if (!result || result.read_only || !result.editor_url) throw Error('Preview unavailable');
      url = new URL(result.editor_url);
      if (url.origin !== RAILWAY || url.pathname !== polo.route || url.searchParams.get('shop_handle') !== s.shopHandle) {
        throw Error('Unexpected editor');
      }
      if (s.shopLogoSrc) url.searchParams.set('logo_url', s.shopLogoSrc);
    }
    if (preset) url.searchParams.set('quick_add','polo');
    openEditor(url.href);
  }

  function launch(b) {
    var s = ssap();
    if (b.builderUrl) { window.location.assign(b.builderUrl); return; }
    if (s.isOutreachDemo) return window.SSOutreach.openBuilder(b.id);
    if (!s.isProspectDemo) {
      openEditor(editorUrl(b));
      return;
    }
    var demo = window.SSProspectDemo || {};
    if (!demo.ready || !demo.token) {
      showDemoMessage('Your secure product preview is still loading. Please try again in a moment.');
      return;
    }
    if (!s.isBoothDemo && demo.state && Number(demo.state.products_remaining) <= 0) {
      showDemoMessage('You created both preview products. Claim this store to keep building without limits.');
      return;
    }
    fetch('/apps/ss/relay/' + (s.isBoothDemo ? 'booth/' : 'prospect/') + encodeURIComponent(s.shopHandle || '') + '/builder-session', {
      method: 'POST',
      headers: {'Content-Type': 'application/json'},
      body: JSON.stringify({demo_token: demo.token, model: b.id})
    })
      .then(function (response) {
        return response.json().catch(function () { return {}; }).then(function (body) {
          if (!response.ok) throw new Error(body.error || ('HTTP ' + response.status));
          return body;
        });
      })
      .then(function (body) {
        var url = String(body.editor_url || '');
        if (!url) throw new Error('The product builder URL was not returned.');
        if (s.shopLogoSrc) url += '&logo_url=' + encodeURIComponent(s.shopLogoSrc);
        openEditor(url);
      })
      .catch(function (error) {
        showDemoMessage(error.message || 'Claim your store to build more products.');
        if (demo.refresh) demo.refresh();
      });
  }

  /* ─── Styles ────────────────────────────────────────────────────────────── */
  var CSS = [
    /* Storefront-style category filters */
    '.ss-builder-category-nav{display:flex;gap:9px;overflow-x:auto;padding:2px 1px 7px;margin:0 -1px 1px;scrollbar-width:none;-webkit-overflow-scrolling:touch;}',
    '.ss-builder-category-nav::-webkit-scrollbar{display:none;}',
    '.ss-builder-category-tab{appearance:none;flex:0 0 auto;border:1.5px solid rgba(17,16,14,.14);background:#fff;color:#27231c;border-radius:999px;padding:10px 15px;font:800 12px/1 inherit;letter-spacing:.01em;cursor:pointer;transition:background .16s,border-color .16s,color .16s,box-shadow .16s;}',
    '.ss-builder-category-tab:hover{border-color:rgba(183,163,106,.7);}',
    '.ss-builder-category-tab.is-active{background:#17150f;color:#fff;border-color:#17150f;box-shadow:0 5px 14px rgba(17,16,14,.16);}',
    '.ss-cat[hidden]{display:none!important;}',
    '@media(max-width:520px){.ss-builder-category-nav{gap:6px;padding-bottom:7px;}.ss-builder-category-tab{padding:9px 13px;font-size:11.5px;}}',
    /* Grid */
    '#apCustomBuildersContainer{',
      'display:grid!important;',
      'grid-template-columns:repeat(auto-fill,minmax(220px,1fr))!important;',
      'gap:18px!important;',
      'padding:4px 0 24px!important;',
    '}',

    /* Card */
    '.ss-cat{',
      'display:flex;flex-direction:column;',
      'background:#fff;',
      'border-radius:20px;overflow:hidden;',
      'border:1.5px solid rgba(17,16,14,.08);',
      'box-shadow:0 2px 14px rgba(17,16,14,.05);',
      'cursor:pointer;',
      'transition:transform .22s cubic-bezier(.34,1.56,.64,1),',
        'box-shadow .18s ease,border-color .18s ease;',
      'user-select:none;',
      '-webkit-tap-highlight-color:transparent;',
    '}',
    '.ss-cat:hover{',
      'transform:translateY(-5px);',
      'box-shadow:0 18px 44px rgba(17,16,14,.12);',
      'border-color:rgba(183,163,106,.55);',
    '}',
    '.ss-cat:active{transform:translateY(-2px);}',

    '.ss-cat__media{',
      'position:relative;width:100%;',
      'aspect-ratio:1;background:#f5f1e8;overflow:hidden;',
    '}',
    '.ss-cat__media img{',
      'width:100%;height:100%;object-fit:cover;display:block;',
      'transition:transform .3s ease;',
    '}',
    '.ss-cat:hover .ss-cat__media img{transform:scale(1.04);}',

    '.ss-cat__badge{',
      'position:absolute;top:10px;left:10px;',
      'background:rgba(17,16,14,.68);',
      'backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px);',
      'color:#fff;font-size:9.5px;font-weight:800;',
      'letter-spacing:.06em;text-transform:uppercase;',
      'padding:4px 9px;border-radius:999px;',
    '}',

    '.ss-cat__pers{',
      'position:absolute;top:10px;right:10px;',
      'background:linear-gradient(135deg,#b7a36a,#d8c48a);',
      'color:#17150f;font-size:9.5px;font-weight:900;',
      'letter-spacing:.05em;text-transform:uppercase;',
      'padding:4px 9px;border-radius:999px;',
      'box-shadow:0 2px 8px rgba(183,163,106,.45);',
    '}',
    '.ss-modal__chip--pers{',
      'background:linear-gradient(135deg,#b7a36a,#d8c48a);color:#17150f;',
      'margin-left:6px;',
    '}',
    '.ss-modal__pers-note{',
      'margin:10px 0 0;padding:10px 12px;border-radius:12px;',
      'background:rgba(183,163,106,.12);border:1px solid rgba(183,163,106,.35);',
      'font-size:12px;line-height:1.5;color:#3d382e;',
    '}',

    '.ss-cat__info{padding:13px 14px 16px;}',
    '.ss-cat__name{',
      'font-size:13.5px;font-weight:900;color:#11100e;',
      'letter-spacing:-.02em;line-height:1.2;',
    '}',
    '.ss-cat__price{',
      'font-size:12.5px;font-weight:800;',
      'color:rgba(183,163,106,1);margin-top:5px;',
    '}',
    '.ss-cat__hint{',
      'font-size:10.5px;color:rgba(17,16,14,.42);',
      'margin-top:3px;font-weight:500;',
    '}',

    /* Overlay */
    '.ss-overlay{',
      'position:fixed;inset:0;',
      'background:rgba(15,14,12,.6);',
      'backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);',
      'z-index:9990;',
      'display:flex;align-items:center;justify-content:center;',
      'padding:20px;box-sizing:border-box;',
      'opacity:0;transition:opacity .22s ease;pointer-events:none;',
    '}',
    '.ss-overlay.open{opacity:1;pointer-events:auto;}',

    /* Modal panel */
    '.ss-modal{',
      'background:#fff;border-radius:26px;',
      'width:100%;max-width:840px;',
      'max-height:90vh;overflow:hidden;',
      'display:grid;grid-template-columns:1fr 1fr;',
      'position:relative;',
      'box-shadow:0 50px 140px rgba(0,0,0,.35);',
      'transform:scale(.94) translateY(16px);',
      'transition:transform .28s cubic-bezier(.34,1.56,.64,1);',
    '}',
    '.ss-overlay.open .ss-modal{transform:scale(1) translateY(0);}',

    /* Close btn */
    '.ss-modal__x{',
      'position:absolute;top:14px;right:14px;',
      'width:36px;height:36px;border-radius:50%;',
      'background:rgba(17,16,14,.08);border:none;cursor:pointer;',
      'display:flex;align-items:center;justify-content:center;',
      'font-size:17px;color:#11100e;z-index:3;',
      'transition:background .15s;line-height:1;padding:0;',
    '}',
    '.ss-modal__x:hover{background:rgba(17,16,14,.16);}',

    /* Image side */
    '.ss-modal__img{',
      'background:#f5f1e8;overflow:hidden;position:relative;',
      'display:flex;flex-direction:column;',
    '}',
    '.ss-modal__hero{',
      'flex:1;width:100%;object-fit:contain;display:block;',
      'min-height:0;padding:22px;box-sizing:border-box;',
    '}',
    '.ss-modal__thumbs{',
      'display:flex;gap:8px;',
      'padding:10px 12px;',
      'background:rgba(255,255,255,.6);',
      'backdrop-filter:blur(4px);',
      'overflow-x:auto;',
    '}',
    '.ss-modal__thumb{',
      'width:52px;height:52px;flex-shrink:0;',
      'border-radius:10px;overflow:hidden;',
      'border:2.5px solid rgba(255,255,255,.5);',
      'cursor:pointer;transition:border-color .15s;',
    '}',
    '.ss-modal__thumb.on{border-color:rgba(183,163,106,.9);}',
    '.ss-modal__thumb img{width:100%;height:100%;object-fit:cover;display:block;}',

    /* Detail side — split into a scroll area + a pinned footer so the
       "Add to Store" CTA is ALWAYS visible without scrolling. */
    '.ss-modal__detail{',
      'overflow:hidden;padding:0;min-height:0;',
      'display:flex;flex-direction:column;',
    '}',
    '.ss-modal__scroll{',
      'flex:1 1 auto;min-height:0;overflow-y:auto;',
      'padding:32px 28px 18px;',
      '-webkit-overflow-scrolling:touch;',
    '}',
    '.ss-modal__foot{',
      'flex:0 0 auto;',
      'padding:14px 28px 20px;',
      'background:#fff;',
      'border-top:1px solid rgba(17,16,14,.08);',
    '}',
    '.ss-modal__chip{',
      'display:inline-block;',
      'background:rgba(183,163,106,.14);',
      'color:rgba(140,118,68,1);',
      'font-size:10px;font-weight:800;',
      'letter-spacing:.08em;text-transform:uppercase;',
      'padding:4px 11px;border-radius:999px;',
    '}',
    '.ss-modal__title{',
      'font-size:23px;font-weight:900;color:#11100e;',
      'letter-spacing:-.03em;line-height:1.1;',
      'margin:10px 0 0;',
    '}',
    '.ss-modal__desc{',
      'font-size:13px;color:rgba(17,16,14,.62);',
      'line-height:1.65;font-weight:450;',
      'margin:16px 0 0;',
    '}',

    /* Spec chips */
    '.ss-modal__tips{margin-top:16px;padding:12px 14px;border:1px solid #b7a36a55;border-radius:12px;background:#b7a36a0d;color:#39342a;font-size:12px;line-height:1.5;}',
    '.ss-modal__tips strong{font-size:13px;color:#17150f;}.ss-modal__tips ul{margin:7px 0 0;padding-left:18px;}.ss-modal__tips li+li{margin-top:5px;}',
    '.ss-modal__specs{display:flex;flex-wrap:wrap;gap:6px;margin-top:16px;}',
    '.ss-modal__spec{',
      'font-size:11px;font-weight:700;',
      'color:rgba(17,16,14,.68);',
      'background:rgba(17,16,14,.055);',
      'padding:5px 10px;border-radius:8px;',
    '}',

    /* Divider */
    '.ss-modal__div{',
      'height:1px;background:rgba(17,16,14,.07);',
      'margin:20px 0;',
    '}',

    /* Pricing table */
    '.ss-modal__price-head{',
      'font-size:10.5px;font-weight:800;',
      'letter-spacing:.08em;text-transform:uppercase;',
      'color:rgba(17,16,14,.42);margin-bottom:10px;',
    '}',
    '.ss-modal__price-card{',
      'border:1.5px solid rgba(17,16,14,.08);',
      'border-radius:14px;overflow:hidden;',
    '}',
    '.ss-modal__price-row{',
      'display:flex;justify-content:space-between;align-items:center;',
      'padding:12px 15px;',
    '}',
    '.ss-modal__price-row+.ss-modal__price-row{border-top:1px solid rgba(17,16,14,.07);}',
    '.ss-modal__pl{font-size:13px;font-weight:700;color:#11100e;}',
    '.ss-modal__pn{font-size:10.5px;font-weight:500;color:rgba(17,16,14,.46);margin-top:2px;}',
    '.ss-modal__pv{',
      'font-size:18px;font-weight:900;color:#11100e;',
      'letter-spacing:-.03em;white-space:nowrap;',
    '}',

    /* Sizes + colors */
    '.ss-modal__meta-head{',
      'font-size:10.5px;font-weight:800;letter-spacing:.08em;',
      'text-transform:uppercase;color:rgba(17,16,14,.42);',
      'margin:20px 0 7px;',
    '}',
    '.ss-modal__meta-val{',
      'font-size:13px;font-weight:600;color:rgba(17,16,14,.7);',
      'line-height:1.5;',
    '}',

    /* CTA */
    '.ss-modal__cta{',
      'display:block;width:100%;',
      'padding:15px 20px;',
      'background:#11100e;color:#fff;',
      'border:none;border-radius:14px;',
      'font-size:14px;font-weight:900;',
      'letter-spacing:-.01em;',
      'cursor:pointer;text-align:center;',
      'box-sizing:border-box;',
      'transition:background .15s,transform .12s;',
      'margin-top:0;',
    '}',
    '.ss-modal__cta:hover{background:rgba(183,163,106,1);color:#11100e;}',
    '.ss-modal__cta:active{transform:scale(.98);}',

    /* Mobile modal */
    '@media(max-width:660px){',
      '.ss-modal{',
        'grid-template-columns:1fr!important;',
        'grid-template-rows:min(52vw,260px) 1fr!important;',
        'max-height:92vh;',
      '}',
      '.ss-modal__img{height:min(52vw,260px);}',
      '.ss-modal__scroll{padding:20px 20px 14px;}',
      '.ss-modal__foot{padding:12px 20px 18px;}',
      '.ss-modal__title{font-size:20px;}',
    '}',

    /* Keep the AOP price, size guide and CTA in reach across the workspace
       skin, the legacy thumbnail layout and the standalone pilot view. */
    '.ss-overlay .ss-modal.ss-modal--aop{box-sizing:border-box;display:grid!important;grid-template-columns:minmax(0,1fr) minmax(0,1.08fr)!important;grid-template-rows:minmax(0,1fr)!important;height:min(650px,calc(100vh - 40px))!important;height:min(650px,calc(100dvh - 40px))!important;color:#142638;overflow:hidden;}',
    '.ss-modal--aop .ss-modal__detail,.ss-modal--aop .ss-modal__img{min-width:0;min-height:0;overflow:hidden;}',
    '.ss-modal--aop .ss-modal__img{background:#fff;}',
    '.ss-modal--aop .ss-modal__thumbs{justify-content:center;flex:none;}',
    '.ss-modal--aop .ss-modal__thumb img{object-fit:contain;}',
    '.ss-modal--aop .ss-modal__thumb[aria-pressed=true]{border-color:#142638;}',
    '.ss-modal--aop .ss-modal__scroll{overscroll-behavior:contain;overflow-y:auto;}',
    '.ss-modal--aop .ss-aop-price-line{display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;margin-right:39px;font-size:12px;font-weight:700;color:#536377;}',
    '.ss-modal--aop .ss-aop-price-line strong{font-weight:600;white-space:nowrap;}',
    '.ss-modal--aop .ss-aop-price-line .ss-modal__pv{font-size:20px!important;color:#142638;}',
    '.ss-modal--aop .ss-modal__title{margin:8px 0!important;font-family:inherit;font-size:23px;font-weight:750;line-height:1.15;letter-spacing:-.025em;}',
    '.ss-modal--aop .ss-aop-sizes{margin:9px 0 1px;font-size:14px;line-height:1.5;color:#142638;}',
    '.ss-modal--aop .ss-aop-sizes strong{margin-right:6px;font-weight:750;}',
    '.ss-modal--aop .ss-modal__size-guide{margin:0;border-bottom:1px solid #e2dfd5;font-size:13px;line-height:1.5;}',
    '.ss-modal--aop .ss-modal__size-guide summary{display:flex;align-items:center;justify-content:space-between;min-height:44px;cursor:pointer;list-style:none;color:#142638;font-weight:700;}',
    '.ss-modal--aop summary::-webkit-details-marker{display:none;}',
    '.ss-modal--aop .ss-modal__size-guide summary:after{content:"+";font-size:20px;font-weight:500;}',
    '.ss-modal--aop .ss-modal__size-guide[open] summary:after{content:"−";}',
    '.ss-modal--aop .ss-modal__size-guide p{margin:0 0 9px;color:#526174;}',
    '.ss-modal--aop .ss-modal__size-guide>div{overflow-x:auto;margin-bottom:12px;}',
    '.ss-modal--aop .ss-modal__size-guide table{border-collapse:collapse;border:none;box-shadow:none;width:100%;font-size:12px;color:#142638;font-variant-numeric:tabular-nums;}',
    '.ss-modal--aop .ss-modal__size-guide :is(th,td){padding:7px 5px;text-align:center;line-height:1.3;border:0;border-bottom:1px solid #ece9e1;}',
    '.ss-modal--aop .ss-modal__size-guide thead th{background:#f5f3ec;font-weight:700;}',
    '.ss-modal--aop .ss-modal__size-guide tbody th{white-space:nowrap;}',
    '.ss-modal--aop .ss-modal__desc,.ss-modal--aop .ss-aop-how{font-size:14px!important;line-height:1.5!important;color:#435369;}',
    '.ss-modal--aop .ss-aop-how{margin-top:14px;background:#f7f5ee;border-radius:12px;padding:13px 15px;}',
    '.ss-modal--aop .ss-aop-how strong{color:#142638;}',
    '.ss-modal--aop .ss-aop-how p{margin:6px 0 0;font-size:inherit;line-height:inherit;}',
    '.ss-modal--aop .ss-modal__x{width:42px!important;height:42px!important;top:8px!important;right:8px!important;}',
    '@media(max-width:660px) and (orientation:portrait), (max-width:530px){',
      '.ss-overlay .ss-modal.ss-modal--aop{height:calc(100vh - 20px)!important;height:calc(100dvh - 20px)!important;grid-template-columns:minmax(0,1fr)!important;grid-template-rows:min(32vh,285px) minmax(0,1fr)!important;grid-template-rows:min(32dvh,285px) minmax(0,1fr)!important;}',
      '.ss-modal--aop .ss-modal__img{height:auto!important;position:relative;border-bottom:1px solid #e2dfd5;}',
      '.ss-modal--aop .ss-modal__hero{height:100%;max-height:100%;padding:9px 54px!important;}',
      '.ss-modal--aop .ss-modal__thumbs{position:absolute;left:7px;top:50%;transform:translateY(-50%);flex-direction:column;gap:6px;padding:0!important;background:transparent;backdrop-filter:none;}',
      '.ss-modal--aop .ss-modal__thumb{width:44px;height:44px;}',
      '.ss-modal--aop .ss-aop-price-line{margin-right:0;}',
      '.ss-modal--aop .ss-modal__scroll{padding:14px 17px!important;}',
    '}',
    '@media(min-width:531px) and (max-height:530px) and (orientation:landscape){',
      '.ss-overlay .ss-modal.ss-modal--aop{height:calc(100dvh - 20px)!important;grid-template-columns:minmax(0,.7fr) minmax(0,1.3fr)!important;}',
      '.ss-modal--aop .ss-modal__img{height:auto!important;}',
      '.ss-modal--aop .ss-modal__scroll,.ss-modal--aop .ss-modal__foot{padding:10px 16px!important;}',
    '}',

    /* Mobile catalog 2-col */
    '@media(max-width:520px){',
      '#apCustomBuildersContainer{',
        'grid-template-columns:1fr 1fr!important;',
        'gap:11px!important;',
      '}',
      '.ss-cat__name{font-size:12.5px;}',
    '}',

    /* Very small */
    '@media(max-width:340px){',
      '#apCustomBuildersContainer{grid-template-columns:1fr!important;}',
    '}'
  ].join('');

  /* ─── Modal DOM (single, reused) ────────────────────────────────────────── */
  var overlay, modal, heroImg, thumbsEl, detailEl, closeBtn;
  var currentGallery = [], currentIdx = 0;
  var modalOpener = null, previousOverflow = '';

  function buildModal() {
    overlay = document.createElement('div');
    overlay.className = 'ss-overlay';
    overlay.inert = true;
    overlay.setAttribute('aria-hidden', 'true');
    overlay.addEventListener('click', function (e) {
      if (e.target === overlay) closeModal();
    });

    modal = document.createElement('div');
    modal.className = 'ss-modal';
    modal.setAttribute('role', 'dialog');
    modal.setAttribute('aria-modal', 'true');
    modal.setAttribute('aria-labelledby', 'ssBuilderModalTitle');
    modal.addEventListener('click', function (e) { e.stopPropagation(); });

    closeBtn = document.createElement('button');
    closeBtn.className = 'ss-modal__x';
    closeBtn.type = 'button';
    closeBtn.setAttribute('aria-label', 'Close');
    closeBtn.innerHTML = '&#10005;';
    closeBtn.addEventListener('click', closeModal);

    var imgSide = document.createElement('div');
    imgSide.className = 'ss-modal__img';

    heroImg = document.createElement('img');
    heroImg.className = 'ss-modal__hero';
    heroImg.alt = '';
    heroImg.loading = 'eager';

    thumbsEl = document.createElement('div');
    thumbsEl.className = 'ss-modal__thumbs';

    imgSide.appendChild(heroImg);
    imgSide.appendChild(thumbsEl);

    detailEl = document.createElement('div');
    detailEl.className = 'ss-modal__detail';

    modal.appendChild(closeBtn);
    modal.appendChild(imgSide);
    modal.appendChild(detailEl);
    overlay.appendChild(modal);
    document.body.appendChild(overlay);

    document.addEventListener('keydown', function (e) {
      if (!overlay.classList.contains('open')) return;
      if (e.key === 'Tab') {
        var focusable = Array.from(modal.querySelectorAll('button:not([disabled]),a[href],summary,[tabindex="0"]')).filter(function (node) { return node.getClientRects().length; });
        var first = focusable[0], last = focusable[focusable.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
      if (e.key === 'Escape') closeModal();
      if (e.key === 'ArrowLeft' && overlay.classList.contains('open')) setGalleryIdx(currentIdx - 1);
      if (e.key === 'ArrowRight' && overlay.classList.contains('open')) setGalleryIdx(currentIdx + 1);
    });
  }

  function setGalleryIdx(n) {
    if (!currentGallery.length) return;
    currentIdx = (n + currentGallery.length) % currentGallery.length;
    heroImg.src = currentGallery[currentIdx];
    thumbsEl.querySelectorAll('.ss-modal__thumb').forEach(function (th, i) {
      th.classList.toggle('on', i === currentIdx);
      th.setAttribute('aria-pressed', String(i === currentIdx));
    });
  }

  function populateModal(b) {
    currentProduct = b;
    modal.classList.toggle('ss-modal--aop', !!b.isAop);
    modal.scrollTop = 0;
    currentGallery = b.gallery;
    currentIdx = 0;
    heroImg.src = currentGallery[0];
    heroImg.alt = b.name;
    modal.setAttribute('aria-label', b.name);

    thumbsEl.innerHTML = '';
    if (currentGallery.length > 1) {
      currentGallery.forEach(function (url, i) {
        var th = document.createElement('button');
        th.type = 'button';
        th.setAttribute('aria-pressed', String(i === 0));
        th.setAttribute('aria-label', 'View product image ' + (i + 1));
        th.className = 'ss-modal__thumb' + (i === 0 ? ' on' : '');
        var tImg = document.createElement('img');
        tImg.src = url;
        tImg.alt = ''; // The button identifies each image, which may be a different example.
        tImg.loading = 'lazy';
        th.appendChild(tImg);
        th.addEventListener('click', function () { setGalleryIdx(i); });
        thumbsEl.appendChild(th);
      });
      thumbsEl.style.display = 'flex';
    } else {
      thumbsEl.style.display = 'none';
    }

    detailEl.innerHTML =
      '<div class="ss-modal__scroll">' + (b.isAop ? aopDetails(b) : proDetails(b)) + '</div>' +
      '<div class="ss-modal__foot">' +
        '<button type="button" class="ss-modal__cta" data-builder-id="' + esc(b.id) + '">' +
          (b.id === 'emb6606' ? 'Open embroidery library →' : 'Customize this product →') + '</button>' +
      '</div>';
    var chart = detailEl.querySelector('.ss-modal__size-guide');
    if (chart) chart.addEventListener('toggle', function () {
      if (!chart.open || !chart.isConnected) return;
      var scroller = chart.parentElement;
      var bounds = chart.getBoundingClientRect(), view = scroller.getBoundingClientRect();
      if (bounds.bottom > view.bottom) scroller.scrollTop += Math.max(0, bounds.top - view.top - 4);
    });
    detailEl.querySelector('.ss-modal__cta').addEventListener('click', function () {
      closeModal();
      launch(b);
    });
  }

  function proDetails(b) {
    var primary = b.pricing[0] || {};
    var rows = [{ label: primary.label || 'Retail price', note: primary.note || '', price: fmtPrice(frontPrice(b)) || b.from || 'See builder' }];
    var bp = backPrice(b);
    if (bp != null && b.pricing[1]) {
      rows.push({ label: b.pricing[1].label, note: b.pricing[1].note, price: fmtPrice(bp) });
    }
    var priceRows = rows.map(function (p) {
      return '<div class="ss-modal__price-row">' +
        '<div><div class="ss-modal__pl">' + esc(p.label) + '</div><div class="ss-modal__pn">' + esc(p.note) + '</div></div>' +
        '<div class="ss-modal__pv">' + esc(p.price) + '</div>' +
        '</div>';
    }).join('');

    var specChips = b.specs.map(function (s) {
      return '<span class="ss-modal__spec">' + esc(s) + '</span>';
    }).join('');

    return (
        '<span class="ss-modal__chip">' + esc(b.badge) + '</span>' +
        (b.personalize ? '<span class="ss-modal__chip ss-modal__chip--pers">\u2726 ' + (b.area_personalize ? 'Movable names + back Name & Number' : 'Name & Number available') + '</span>' : '') +
        '<div class="ss-modal__title" id="ssBuilderModalTitle">' + esc(b.name) + '</div>' +
        '<p class="ss-modal__desc">' + esc(b.desc) + '</p>' +
        (b.camoNotice ? '<aside class="ss-modal__tips"><strong>Printing on camo</strong><p>' + esc(b.camoNotice) + '</p></aside>' : '') +
        (b.personalize ? '<p class="ss-modal__pers-note">\u2726 <strong>Name &amp; Number:</strong> flip one switch in the builder and every buyer can add their own name and number to the back \u2014 printed just for them, no extra work for you.</p>' : '') +
        (b.area_personalize ? '<p class="ss-modal__pers-note"><strong>Personalized names:</strong> add a movable name alongside artwork on any enabled print area. Choose a script, playful, or sports font and make buyer entry required or optional. Name & Number reserves its own area.</p>' : '') +
        '<div class="ss-modal__specs">' + specChips + '</div>' +
        '<aside class="ss-modal__tips" aria-label="Things to know"><strong>Things to know</strong><ul>' + productTips(b).map(function(tip){return '<li>' + esc(tip) + '</li>';}).join('') + '</ul></aside>' +
        '<div class="ss-modal__div"></div>' +
        '<div class="ss-modal__price-head">Retail pricing</div>' +
        '<div class="ss-modal__price-card">' + priceRows + '</div>' +
        '<div class="ss-modal__meta-head">Available sizes</div>' +
        '<div class="ss-modal__meta-val">' + esc(b.sizes) + '</div>' +
        '<div class="ss-modal__meta-head">Colors</div>' +
        '<div class="ss-modal__meta-val">' + esc(b.colors) + '</div>'
    );
  }

  function openModal(b) {
    if (!overlay) buildModal();
    modalOpener = document.activeElement;
    previousOverflow = document.body.style.overflow;
    populateModal(b);
    overlay.inert = false;
    overlay.setAttribute('aria-hidden', 'false');
    overlay.classList.add('open');
    document.body.style.overflow = 'hidden';
    closeBtn.focus();
  }

  function closeModal() {
    if (!overlay || !overlay.classList.contains('open')) return;
    currentProduct=null;
    overlay.classList.remove('open');
    document.body.style.overflow = previousOverflow;
    // Availability or pricing can replace the card while its dialog is open.
    if (modalOpener && !modalOpener.isConnected) {
      var id = modalOpener.getAttribute('data-ss-builder-id');
      modalOpener = Array.from(document.querySelectorAll('.ss-cat')).find(function (card) {
        return card.getAttribute('data-ss-builder-id') === id;
      });
    }
    if (modalOpener && modalOpener.isConnected) modalOpener.focus({preventScroll:true});
    overlay.inert = true;
    overlay.setAttribute('aria-hidden', 'true');
  }

  /* ─── Card factory ──────────────────────────────────────────────────────── */
  function makeCard(b) {
    var card = document.createElement('div');
    card.className = 'ss-cat';
    card.setAttribute('data-ss-builder-id', b.id);
    card.setAttribute('data-ss-builder-categories', builderCategories(b).join(' '));
    card.setAttribute('role', 'button');
    card.setAttribute('aria-haspopup', 'dialog');
    card.setAttribute('tabindex', '0');
    card.setAttribute('aria-label', 'Preview ' + b.name + ' · ' + b.badge);
    searchWords.set(card, catalogWords(b));

    var media = document.createElement('div');
    media.className = 'ss-cat__media';

    var img = document.createElement('img');
    img.loading = 'lazy';
    img.decoding = 'async';
    // Catalog illustrations never enter the detail gallery or the editor.
    img.src = b.stylePreview || b.gallery[0];
    if (b.example) {
      media.style.background='#fff';
      img.style.cssText='object-fit:contain;box-sizing:border-box;padding:35px 6px 6px!important;background:white!important';
      img.alt = b.name + ' design example';
    } else if(/^aop(257|261|262|388|458|545|571)$/.test(b.id)){
      img.style.objectFit = 'contain';
      img.style.objectPosition = 'center';
    }
    if (!b.example) img.alt = b.name + (b.stylePreview ? ' style illustration' : '');
    img.addEventListener('error',function(){
      if (b.stylePreview && img.getAttribute('src') === b.stylePreview && b.gallery[0] && b.gallery[0] !== b.stylePreview) {
        img.alt=b.name;
        img.src=b.gallery[0];
        return;
      }
      img.hidden=true;
      media.classList.add('ss-cat__media--unavailable');
    });


    var badge = document.createElement('span');
    badge.className = 'ss-cat__badge';
    badge.textContent = b.badge;

    media.appendChild(img);
    var catalog = !!$('#apCatalogFilters');
    var styleFirst = catalog && b.badge && !/^aop/.test(b.id) && b.badge !== b.name;
    if (!catalog) media.appendChild(badge);

    if (b.personalize) {
      var pers = document.createElement('span');
      pers.className = 'ss-cat__pers';
      pers.textContent = b.area_personalize ? '\u2726 Personalized names' : '\u2726 Name & Number';
      pers.title = b.area_personalize ? 'Add required or optional buyer names alongside artwork, plus back Name & Number' : 'Buyers can add their own name and number to the back';
      media.appendChild(pers);
    }

    var info = document.createElement('div');
    info.className = 'ss-cat__info';
    var subtitle = styleFirst ? b.name : b.badge;
    info.innerHTML =
      '<div class="ss-cat__name">' + esc(styleFirst ? b.badge : b.name) + '</div>' +
      (catalog && subtitle && subtitle !== (styleFirst ? b.badge : b.name) ? '<div class="ss-cat__model">' + esc(subtitle) + '</div>' : '') +
      '<div class="ss-cat__price">' + (b.fixedPrice ? '' : 'From ') + esc(fmtPrice(frontPrice(b))) + '</div>' +
      '<div class="ss-cat__hint">' + esc(b.hint) + '</div>';

    card.appendChild(media);
    card.appendChild(info);

    function activate() {
      card.focus();
      openModal(b);
    }
    card.addEventListener('click', activate);
    card.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); activate(); }
    });

    return card;
  }

  function availableCategories() {
    var present = {};
    BUILDERS.forEach(function (builder) {
      builderCategories(builder).forEach(function (category) { present[category] = true; });
    });
    return CATEGORY_ORDER.filter(function (category) {
      return category.id === 'all' || present[category.id];
    });
  }

  // Keep search independent of visual badges, translations of category labels,
  // and asynchronously loaded pricing. Each query word can match a different field.
  var searchWords = new WeakMap();
  var boundControls = new WeakSet();
  function normalizeSearch(value) {
    return String(value || '').toLowerCase().normalize('NFKD')
      .replace(/[\u0300-\u036f'’]/g, '')
      .replace(/\ball[ -]*over(?:[ -]*print(?:ed|ing)?)?\b/g, 'aop')
      .replace(/\b(?:t[ -]?)?shirts?\b|\btees?\b/g, 'shirt')
      .replace(/\b(?:kids?|child(?:ren)?|youths?)\b/g, 'youth')
      .replace(/\b(?:hoodies?|hooded)\b/g, 'hoodie')
      .replace(/\btri[ -]?blend\b/g, 'triblend')
      .replace(/\b(?:zipper|zip[ -]?up)\b/g, 'zip')
      .replace(/\b(bag|cap|hat|polo|tank|beanie|headband|blanket|sweatshirt)s\b/g, '$1')
      .replace(/[^a-z0-9]+/g, ' ').trim().split(/\s+/).filter(Boolean);
  }

  function catalogWords(b) {
    var cats = builderCategories(b);
    var fields = [b.id, b.name, b.badge, b.hint, cats.join(' '), b.sizes];
    // Model numbers also work without their brand prefix (e.g. “3413”).
    fields.push(b.id.replace(/^[a-z]+(?=\d)/i, ''));
    if (cats.includes('aop')) fields.push('all over print printed');
    if (b.personalize || cats.includes('personalized')) fields.push('personalized name number');
    if (cats.includes('hoodies')) fields.push('sweatshirt');
    if (/trucker|baseball cap/i.test(b.badge)) fields.push('hat cap');
    if (b.id === 'bc3413') fields.push('unisex');
    if (b.id === 'g5000b') fields.push('gildan budget value');
    return normalizeSearch(fields.join(' '));
  }

  function applyCategoryFilter() {
    var container = $('#apCustomBuildersContainer');
    if (!container) return;
    var terms = normalizeSearch(builderSearch), visible = 0;
    var cards = container.querySelectorAll('.ss-cat');
    cards.forEach(function (card) {
      var categories = (card.getAttribute('data-ss-builder-categories') || '').split(/\s+/);
      var words = searchWords.get(card) || [];
      var matches = (activeCategory === 'all' || categories.includes(activeCategory)) &&
        terms.every(function (term) {
          return words.some(function (word) {return word.indexOf(term) === 0;});
        });
      card.hidden = !matches;
      if (matches) visible++;
    });
    var nav = $('#apBuilderCategoryNav');
    if (nav) nav.querySelectorAll('.ss-builder-category-tab').forEach(function (button) {
      var selected = button.getAttribute('data-category') === activeCategory;
      button.classList.toggle('is-active', selected);
      button.setAttribute('aria-pressed', String(selected));
    });
    var select = $('#apCatalogCategory'), empty = $('#apCatalogEmpty'), count = $('#apBuilderProductCount');
    if (select && select.value !== activeCategory) select.value = activeCategory;
    if (empty) empty.hidden = visible > 0 || !cards.length;
    if (count) {
      var label = count.getAttribute('role') === 'status'
        ? visible + ' of ' + cards.length + ' products' : String(visible);
      if (count.textContent !== label) count.textContent = label;
    }
  }

  function bindCategoryControls(nav) {
    var search = $('#apBuilderSearch'), select = $('#apCatalogCategory'), reset = $('#apCatalogReset');
    // Old sections and previews may still rely on the JS-provided search.
    if (!search && !ssap().isBoothDemo) {
      search = document.createElement('input');
      search.type = 'search';
      search.id = 'apBuilderSearch';
      search.className = 'ss-builder-search';
      search.placeholder = 'Search catalog';
      search.setAttribute('aria-label', 'Search catalog');
      search.value = builderSearch;
      nav.parentNode.insertBefore(search, nav);
    }
    if (search && !boundControls.has(search)) {
      boundControls.add(search);
      builderSearch = search.value;
      search.addEventListener('input', function () {
        builderSearch = search.value;
        applyCategoryFilter();
      });
    }
    if (select && !boundControls.has(select)) {
      boundControls.add(select);
      select.addEventListener('change', function () {
        activeCategory = select.value;
        applyCategoryFilter();
      });
    }
    if (reset && !boundControls.has(reset)) {
      boundControls.add(reset);
      reset.addEventListener('click', function () {
        activeCategory = 'all';
        builderSearch = '';
        if (search) search.value = '';
        applyCategoryFilter();
        if (search) search.focus({preventScroll:true});
      });
    }
  }

  function renderCategoryNav() {
    var container = $('#apCustomBuildersContainer');
    if (!container) return;
    var nav = $('#apBuilderCategoryNav'), select = $('#apCatalogCategory');
    if (!nav) {
      nav = document.createElement('div');
      nav.id = 'apBuilderCategoryNav';
      nav.className = 'ss-builder-category-nav';
      nav.setAttribute('role', 'group');
      nav.setAttribute('aria-label', 'Filter product builders');
      container.parentNode.insertBefore(nav, container);
    }
    // AOP and Pro products can arrive independently. Insert only new categories,
    // keeping the search caret, native select, and focused desktop chip intact.
    var categories = availableCategories();
    if (!categories.some(function (category) {return category.id === activeCategory;})) activeCategory = 'all';
    categories.forEach(function (category, index) {
      var label = category.id === 'youth' && !ssap().isBoothDemo ? 'Kids / Youth' : category.label;
      if (!nav.querySelector('[data-category="' + category.id + '"]')) {
        var button = document.createElement('button');
        button.type = 'button';
        button.className = 'ss-builder-category-tab';
        button.setAttribute('data-category', category.id);
        button.setAttribute('aria-controls', container.id);
        button.textContent = label;
        button.addEventListener('click', function () {
          activeCategory = category.id;
          applyCategoryFilter();
        });
        nav.insertBefore(button, nav.children[index] || null);
      }
      if (select && !select.querySelector('option[value="' + category.id + '"]')) {
        var option = document.createElement('option');
        option.value = category.id;
        option.textContent = label;
        select.insertBefore(option, select.children[index] || null);
      }
    });
    bindCategoryControls(nav);
  }

  /* ─── Styles injection ──────────────────────────────────────────────────── */
  function injectStyles() {
    if ($('#ss-catalog-css')) return;
    var s = document.createElement('style');
    s.id = 'ss-catalog-css';
    s.textContent = CSS;
    document.head.appendChild(s);
  }

  /* ─── Render ────────────────────────────────────────────────────────────── */
  function renderCards(force) {
    var container = $('#apCustomBuildersContainer');
    var section = $('#apCustomBuildersSection');
    var empty = $('#apCustomBuildersEmpty');
    if (!container) return false;
    if (!force && container.getAttribute('data-ss-v') === VERSION && container.children.length === BUILDERS.length) return true;

    injectStyles();
    // Additions do not require reloading every image or removing a focused card.
    var existing = new Map();
    Array.from(container.children).forEach(function (card) {
      if (searchWords.has(card)) existing.set(card.getAttribute('data-ss-builder-id'), card);
      else card.remove();
    });
    BUILDERS.forEach(function (b, index) {
      var card = existing.get(b.id) || makeCard(b);
      if (container.children[index] !== card) container.insertBefore(card, container.children[index] || null);
      existing.delete(b.id);
    });
    existing.forEach(function (card) {card.remove();});
    renderCategoryNav();
    applyCategoryFilter();
    container.setAttribute('data-ss-v', VERSION);

    if (section) section.style.display = 'block';
    if (empty) empty.style.display = 'none';
    return true;
  }

  function shouldRun() {
    return window.location.pathname.indexOf('/pages/admin-powers') !== -1
      || !!$('#apPanelAddProducts')
      || !!$('#apCustomBuildersContainer');
  }

  /* ─── Boot ──────────────────────────────────────────────────────────────── */
  function boot() {
    if (window.SSAP && document.querySelector('[data-ss-quick][data-workspace]')) window.SSAP.openQuickPolo = openQuickPolo;
    if (shouldRun()) renderCards(false);
    loadBagPilot();
    loadEmbroideryPilot();
    var tries = 0;
    var pricesRequested = false;
    var catalogRequested = false;
    var timer = setInterval(function () {
      if (shouldRun()) {
        renderCards(false);
        if (!pricesRequested) { pricesRequested = true; if (window.SSOutreach) window.SSOutreach.ready.then(refreshPrices).catch(function(){}); else fetchLivePrices(); }
        if (!catalogRequested) { catalogRequested = true; fetchDynamicCatalog(); }
      }
      if ($('#apCustomBuildersContainer') || ++tries >= 240) clearInterval(timer);
    }, 125);

    var obs = new MutationObserver(function () {
      if (!shouldRun()) return;
      var c = $('#apCustomBuildersContainer');
      if (c && (c.getAttribute('data-ss-v') !== VERSION || c.children.length !== BUILDERS.length)) {
        setTimeout(function () { renderCards(false); }, 30);
      }
    });
    obs.observe(document.documentElement, {childList: true, subtree: true});
  }

  ready(boot);
})();
