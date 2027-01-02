/* Stella & Sage — Admin Pro Builder Catalog */
(function () {
  'use strict';

  var VERSION = 'catalog-v20-studio';
  var navyGhost = new URL('ss-triblend-navy-blank.webp', document.currentScript?.src || document.baseURI).href;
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
    { id: 'shirts', label: 'Shirts & polos' },
    { id: 'outerwear', label: 'Outerwear' },
    { id: 'youth', label: 'Youth' },
    { id: 'hoodies', label: 'Hoodies & crews' },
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
    as5161: ['hoodies', 'personalized'],
    ind4000: ['hoodies', 'personalized'],
    g3719: ['hoodies', 'personalized'],
    m2480: ['hoodies', 'personalized'],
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
    var text = [builder.name, builder.badge, builder.hint].concat(builder.specs || []).join(' ').toLowerCase();
    var tips = [];
    if (/zip/.test(text)) tips.push('Keep artwork and lettering clear of the zipper. Use the printable areas shown in the builder.');
    else if (/hoodie|hooded/.test(text)) tips.push('Keep front artwork above the pocket. The hood can cover the highest part of a back design.');
    else if (/tank|racerback/.test(text)) tips.push('This cut has a narrower print area. Keep lettering and important details inside the builder guides.');
    else if (/hat|cap/.test(text)) tips.push('Simple, bold artwork works best in the smaller front print area. Avoid tiny lettering and fine details.');
    else if (/tote/.test(text)) tips.push('Center important details inside the printable area, clear of the handles and seams.');
    else tips.push('Check the size chart for this style. Artwork may be scaled down on smaller garment sizes.');
    if (id === 'bc3413' || id === 'nl6733') tips.push('DTG prints on this blended fabric have a softer, vintage finish.');
    else if (id === 'hat39165') tips.push('This hat uses DTFlex printing. The print may feel firmer at first.');
    else if (/dtflex|\bdtf\b/.test(text)) tips.push('DTFlex has a smooth transferred finish. Fine details need enough thickness, and large solid designs can feel firmer.');
    else tips.push('Print color and texture can vary with the fabric. Black ink may look lighter, especially on dark garments.');
    if (/eu sizing/.test(text)) tips.push('This style uses EU sizing. Check its size chart before choosing a size.');
    if (/youth/.test(text)) tips.push('Use the youth size chart rather than matching an adult size by its letter.');
    return tips;
  }

  function builderCategories(builder) {
    var cats=baseCategories(builder).slice();
    if (/^(windbreaker|st357)$/.test(builder.id)) {
      cats=cats.filter(function(id){return id!=='more'});cats.push('outerwear');
    }
    if(builder.personalize && !cats.includes('personalized'))cats.push('personalized');
    return Array.from(new Set(cats));
  }
  function baseCategories(builder) {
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
    as5161: {front:'AS5161_front',back:'AS5161_front_back'},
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
    if($('#aoSortCatalog')?.value)applyCategoryFilter();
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
      if (!p || !p.id || /^arm[0-9]+$/.test(p.id) || /^tee(?:71|586|307|489|732)$/.test(p.id) || p.id === 'tri3413' || p.id === 'as5161' || p.id === 'emb6606' || BUILDERS.some(function (b) { return b.id === p.id; })) return;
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
    aop395: {"guidance": "Compare the width and length with a blanket you already own.", "columns": ["Width", "Length"], "rows": [["30 × 40 in", "30", "40"], ["50 × 60 in", "50", "60"], ["60 × 80 in", "60", "80"]]},
    aop1426: {"guidance": "Compare the width and length with a blanket you already own.", "columns": ["Width", "Length"], "rows": [["30 × 40 in", "30", "40"], ["50 × 60 in", "50", "60"], ["60 × 80 in", "60", "80"]]},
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
    aop395: ['Extra-soft silk-touch polyester with a white reverse.', 'Center your artwork and review the fit on all three sizes.'],
    aop1426: ['Lightweight polyester fleece with a white reverse.', 'Center your artwork and review the fit on all three sizes.'],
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
    var title = b.id === 'aop262' || ['aop395','aop1426','aop711'].includes(b.id) ? 'Dimensions (inches)' : 'Size guide (inches)';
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
    var process = ['aop395','aop1426'].includes(b.id)
      ? 'One design covers the front in all three sizes. The back stays white.'
      : b.id === 'aop711'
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
        var blanketsOnly = marker.hasAttribute('data-blankets-only') || data.blankets_only === true;
        if (blanketsOnly) {
          if (!marker.hasAttribute('data-blankets-only') || data.blankets_only !== true) return;
        } else if (beanieOnly ? !data.beanie_price : (quickOnly ? !(data.hoodie_price || data.beanie_price) : !data.price)) return;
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
        if ((blanketsOnly || marker.dataset.store === 'stella-sage-3978') && data.throw_price) pilotCards.push({
          id:'aop395', name:'Throw Blanket', badge:blanketsOnly ? 'Personalizable' : 'Admin test',
          categories:['accessories'], personalize:false, fixedPrice:false,
          hint:blanketsOnly ? 'Soft throw · Buyer adds a name' : 'Soft throw · Preview only',
          gallery:['https://files.cdn.printful.com/products/395/22609_1742286060.jpg'],
          pricing:[{price:'$' + data.throw_price}], builderUrl:route + storeQuery + '&product=throw'
        });
        if ((blanketsOnly || marker.dataset.store === 'stella-sage-3978') && data.summer_price) pilotCards.push({
          id:'aop1426', name:'Lightweight Summer Blanket', badge:blanketsOnly ? 'Personalizable' : 'Admin test',
          categories:['accessories'], personalize:false, fixedPrice:false,
          hint:blanketsOnly ? 'Light fleece · Buyer adds a name' : 'Light fleece · Preview only',
          gallery:['https://files.cdn.printful.com/products/1426/44155_1762869968.jpg'],
          pricing:[{price:'$' + data.summer_price}], builderUrl:route + storeQuery + '&product=summer'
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
        if (blanketsOnly) pilotCards = pilotCards.filter(function (item) {
          return item.id === 'aop395' || item.id === 'aop1426';
        });
        if (quickOnly) pilotCards = pilotCards.filter(function (item) {return item.id === 'aop388' || item.id === 'aop458';});
        if (beanieOnly) pilotCards = pilotCards.filter(function (item) {return item.id === 'aop458';});
        pilotCards.forEach(function (item) {
          configureAopPreview(item);
          if (blanketsOnly) {
            item.categories.push('personalized');
            item.designTip = 'Open Editable images and choose Naval Medical Center. The buyer adds a name before checkout.';
          }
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
            if (!BUILDERS.some(function (b) {return b.id === item.id;})) BUILDERS.push(item);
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

  var sportLabels = {"baseball":"Baseball","softball":"Softball","football":"Football","basketball":"Basketball","hockey":"Hockey","soccer":"Soccer","volleyball":"Volleyball","swimming":"Swimming","track":"Track & Field","cross-country":"Cross Country","lacrosse":"Lacrosse","tennis":"Tennis","golf":"Golf","cheer":"Cheer","wrestling":"Wrestling","rowing":"Rowing","cycling":"Cycling","sports-team":"Other Sports"};
  function publisherSport() {
    var page=ssap(), sport=new URLSearchParams(location.search).get('sport_gear');
    return page.sportPublisher && !page.isProspectDemo && page.shopHandle==='stella-sage-3978' &&
      Object.prototype.hasOwnProperty.call(sportLabels,sport) ? sport : '';
  }

  function editorUrl(b) {
    var s = ssap();
    var url = RAILWAY + b.route + '?shop_handle=' + encodeURIComponent(s.shopHandle||'') + '&' + 'sec'+'ret' + '=' + encodeURIComponent(s['editor'+'Secret']||'') + '&mode=embedded';
    if (publisherSport()) url += '&sport_gear=' + encodeURIComponent(publisherSport());
    else if (s.shopLogoSrc) url += '&logo_url=' + encodeURIComponent(s.shopLogoSrc);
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
        body:JSON.stringify({demo_token:state.demo_token,model:sessionModel(polo)})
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

  var startingPreview = false;
  // Keep the familiar card ID for navigation. Request a session for the
  // same product route the signed-in editor opens, including its print areas.
  function sessionModel(card) {
    const match = /^\/editor\/pro-shirt\/([a-z0-9_-]+)$/.exec(card.route || '');
    return match ? match[1] : card.id;
  }
  function launch(b) {
    if (startingPreview) return;
    var s = ssap();
    if (b.builderUrl) { if(window.apNavigateToBuilder)window.apNavigateToBuilder(b.builderUrl);else window.location.assign(b.builderUrl);return; }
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
    if (!s.isBoothDemo && ['reserved','building'].includes(demo.state?.product_status)) {
      showDemoMessage('Please wait for the current product to finish building.');
      return;
    }
    if (!s.isBoothDemo && demo.state && Number(demo.state.products_remaining) <= 0) {
      showDemoMessage('You’ve used all your preview products. Claim this store to keep building.');
      return;
    }
    startingPreview = true;
    var controller = new AbortController();
    var timer = setTimeout(function () { controller.abort(); }, 15000);
    fetch('/apps/ss/relay/' + (s.isBoothDemo ? 'booth/' : 'prospect/') + encodeURIComponent(s.shopHandle || '') + '/builder-session', {
      method: 'POST',
      headers: {'Content-Type': 'application/json'},
      signal: controller.signal,
      body: JSON.stringify({demo_token: demo.token, model: sessionModel(b)})
    })
      .then(function (response) {
        return response.json().catch(function () { return {}; }).then(function (body) {
          if (!response.ok) throw new Error(String(response.status));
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
        showDemoMessage(['401','403'].includes(error.message) ? 'Your preview session expired. Refresh the page to continue.' : 'Could not open the product preview. Check your connection and try again.');
        if (demo.refresh) demo.refresh();
      }).finally(function () { clearTimeout(timer); startingPreview = false; });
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
      'opacity:0;pointer-events:none;',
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
    '}',

    /* Close btn */
    '.ss-modal__x{',
      'position:absolute;top:14px;right:14px;',
      'width:44px;height:44px;border-radius:50%;',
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

  // Use catalog blanks only. Store products may include printed logos.
  var colorPhotos = {"bc3413":[["Aqua Triblend","#33869f","162/6464_1792047962.jpg",""],["Athletic Grey Triblend","#a49895","162/6472_1792047966.jpg",""],["Berry Triblend","#bc437c","162/6480_1792047966.jpg",""],["Blue Triblend","#62749b","162/6488_1792047966.jpg",""],["Brown Triblend","#563e32","162/6496_1792047966.jpg",""],["Charcoal-Black Triblend","#171b19","162/6504_1792047966.jpg",""],["Clay Triblend","#9a5344","162/6512_1792047966.jpg",""],["Emerald Triblend","#142c1e","162/6520_1792047964.jpg",""],["Grey Triblend","#84817f","162/6536_1792047964.jpg",""],["Maroon Triblend","#744e5a","162/6544_1792047966.jpg",""],["Mauve Triblend","#cd8071","162/9761_1792047966.jpg",""],["Mustard Triblend","#e3ac56","162/16728_1792047964.jpg",""],["Navy Triblend","#464d7e","162/6552_1792047966.jpg",""],["Oatmeal Triblend","#e8decd","162/6821_1792047966.jpg",""],["Olive Triblend","#9c8861","162/17374_1792047966.jpg",""],["Purple Triblend","#846394","162/6568_1792047966.jpg",""],["Red Triblend","#da5154","162/6576_1792047966.jpg",""],["Solid Black Triblend","#101211","162/6584_1792047965.jpg",""],["Solid White Triblend","#ffffff","162/16792_1792047965.jpg",""],["Tan Triblend","#cdb9a6","162/16721_1792047965.jpg",""],["Teal Triblend","#156560","162/6592_1792047965.jpg",""],["True Royal Triblend","#2e4c86","162/6600_1792047966.jpg",""],["White Fleck Triblend","#eaeaea","162/6608_1792047966.jpg",""]],"bc3001":[["Aqua","#008db5","71/4021_1752236278.jpg",""],["Army","#5f5849","71/8440_1752236278.jpg",""],["Ash","#f0f1ea","71/4026_1752236278.jpg",""],["Asphalt","#52514f","71/4031_1752236278.jpg",""],["Athletic Heather","#cececc","71/6948_1752236278.jpg",""],["Autumn","#c85313","71/10383_1752236278.jpg",""],["Baby Blue","#c7d7ef","71/4036_1752236278.jpg",""],["Berry","#c02773","71/4041_1752236278.jpg",""],["Black","#0c0c0c","71/4016_1752236278.jpg",""],["Black Heather","#0b0b0b","71/8923_1752236278.jpg",""],["Brown","#322622","71/4046_1752236278.jpg",""],["Burnt Orange","#ed8043","71/4051_1752236278.jpg",""],["Cardinal","#890c1e","71/4061_1752236278.jpg",""],["Charity Pink","#FF6284","71/21569_1752236278.jpg",""],["Dark Grey","#2A2929","71/21577_1752236279.jpg",""],["Dark Grey Heather","#3E3C3D","71/8460_1752236278.jpg",""],["Forest","#223e25","71/8451_1752236278.jpg",""],["Gold","#ff9e00","71/4081_1752236278.jpg",""],["Heather Aqua","#27a8c8","71/22022_1752236278.jpg",""],["Heather Autumn","#D5743F","71/24358_1752236280.jpg",""],["Heather Brown","#6A513A","71/24330_1752236282.jpg",""],["Heather Carolina Blue","#ABC3EF","71/24310_1752236283.jpg",""],["Heather Clay","#994836","71/22031_1752236282.jpg",""],["Heather Columbia Blue","#7D95E8","71/21585_1752236280.jpg",""],["Heather Deep Teal","#447085","71/8481_1752236280.jpg",""],["Heather Dust","#e5d9c9","71/10359_1752236280.jpg",""],["Heather Emerald","#1E2C1C","71/24337_1752236283.jpg",""],["Heather Forest","#425040","71/8488_1752236282.jpg",""],["Heather Grass Green","#477749","71/24344_1752236282.jpg",""],["Heather Ice Blue","#e8fdff","71/21309_1752236280.jpg",""],["Heather Kelly","#00a263","71/18642_1752236280.jpg",""],["Heather Mauve","#B2736F","71/18634_1752236280.jpg",""],["Heather Midnight Navy","#302d4b","71/8495_1752236280.jpg",""],["Heather Mint","#b2ebcf","71/8502_1752236280.jpg",""],["Heather Natural","#F9E9CF","71/24365_1752236281.jpg",""],["Heather Navy","#303643","71/8509_1752236280.jpg",""],["Heather Olive","#5c5531","71/21301_1752236280.jpg",""],["Heather Orange","#ff6f4e","71/8516_1752236280.jpg",""],["Heather Orchid","#c2878e","71/10351_1752236282.jpg",""],["Heather Prism Dusty Blue","#a5c8bc","71/9388_1752236281.jpg",""],["Heather Prism Ice Blue","#c3e2e3","71/9360_1752236281.jpg",""],["Heather Prism Lilac","#deafcd","71/9374_1752236283.jpg",""],["Heather Prism Mint","#aad5b9","71/9381_1752236282.jpg",""],["Heather Raspberry","#d23d62","71/8523_1752236283.jpg",""],["Heather Red","#ed5359","71/20669_1752236283.jpg",""],["Heather Slate","#4C626E","71/18618_1752236281.jpg",""],["Heather Team Purple","#B680C1","71/21601_1752236281.jpg",""],["Heather True Royal","#536ba7","71/8530_1752236283.jpg",""],["Heather Yellow Gold","#FFB834","71/24372_1752236283.jpg",""],["Kelly","#1a9462","71/4086_1752236281.jpg",""],["Leaf","#5c9346","71/4091_1752236281.jpg",""],["Light Blue","#cfd5e1","71/4096_1752236281.jpg",""],["Lilac","#efbbe3","71/10367_1752236281.jpg",""],["Maroon","#721d37","71/4106_1752236282.jpg",""],["Mauve","#bf6e6e","71/9395_1752236282.jpg",""],["Military Green","#4d4c36","71/17202_1752236282.jpg",""],["Mint","#a5f4bd","71/22040_1752236282.jpg",""],["Mustard","#eda027","71/10375_1752236282.jpg",""],["Natural","#fef1d1","71/14681_1752236282.jpg",""],["Navy","#212642","71/4111_1752236282.jpg",""],["Ocean Blue","#a9dff6","71/4116_1752236282.jpg",""],["Olive","#5b642f","71/4121_1752236283.jpg",""],["Orange","#ff6f32","71/4126_1752236282.jpg",""],["Oxblood Black","#2c1013","71/9739_1752236282.jpg",""],["Pebble","#9a8479","71/4131_1752236282.jpg",""],["Pink","#fdbfc7","71/4136_1752236283.jpg",""],["Red","#d0071e","71/4141_1752236283.jpg",""],["Sage","#9eab96","71/22049_1752236283.jpg",""],["Silver","#e3e3dd","71/4146_1752236283.jpg",""]],"cc1467y":[["Black","#272727","1411/44172_1770974633.jpg",""],["Blue Jean","#9aa5b3","1411/44173_1770974633.jpg",""],["Chalky Mint","#a1f2dc","1411/44181_1770974633.jpg",""],["Crimson","#c25d57","1411/44196_1770974632.jpg",""],["Grey","#9e9a96","1411/44190_1770974633.jpg",""],["Ivory","#fff4d9","1411/44191_1770974633.jpg",""],["Peachy","#ffc7ad","1411/44178_1770974633.jpg",""]],"bc3001y":[["Athletic Heather","#AAA1A2","307/9597_1581517862.jpg",""],["Berry","#c02773","307/11210_1581517543.jpg",""],["Black","#131313","307/9431_1581517904.jpg",""],["Dark Grey Heather","#3e3c3d","307/11218_1581517587.jpg",""],["Forest","#1C3727","307/17601_1695108317.jpg",""],["Heather Columbia Blue","#6495ff","307/10621_1581517941.jpg",""],["Heather Dust","#e5d9c9","307/17605_1695108338.jpg",""],["Heather Forest","#4F5549","307/9598_1581517988.jpg",""],["Kelly","#0e7b4e","307/10629_1581518022.jpg",""],["Maroon","#581227","307/17609_1695108376.jpg",""],["Mustard","#E6A133","307/17613_1695108386.jpg",""],["Natural","#fff0d1","307/22321_1738935765.jpg",""],["Navy","#0d1529","307/9599_1581518075.jpg",""],["Pink","#ffcccf","307/10616_1738935713.jpg",""],["Red","#d0071e","307/10633_1581518149.jpg",""],["True Royal","#05499b","307/11222_1581517671.jpg",""],["White","#ffffff","307/9427_1581518188.jpg",""]],"g3719":[["Athletic Heather","#bdbdbb","294/9236_1769517742.jpg",""],["Black","#0c0c0c","294/9228_1769517742.jpg",""],["Black Heather","#121212","294/51462_1782885827.jpg",""],["Forest","#1b3720","294/34411_1769517742.jpg",""],["Heather Forest","#3f4a48","294/9244_1769517742.jpg",""],["Heather Navy","#2e3342","294/9253_1769517742.jpg",""],["Lilac","#fabbd8","294/34423_1769517742.jpg",""],["Maroon","#641524","294/34417_1769517742.jpg",""],["Team Purple","#5e2570","294/34412_1769517742.jpg",""],["True Royal","#2e4db0","294/34402_1769517742.jpg",""],["White","#ffffff","294/9220_1769517742.jpg",""]],"ls14003":[["Black","#1a1a1a","943/24275_1759146328.jpg",""],["Burgundy","#8c2f39","943/25706_1759146329.jpg",""],["Charcoal Heather","#4b4844","943/24264_1759146329.jpg",""],["Heather Grey","#cdcdcd","943/25691_1759146328.jpg",""],["Navy","#2b3339","943/25692_1759146330.jpg",""],["Oatmeal Heather","#f7f2eb","943/24273_1759146329.jpg",""],["Red","#ec262d","943/25712_1759146329.jpg",""],["Sandshell","#fff6e3","943/25724_1759146328.jpg",""],["Seafoam","#cde0cd","943/25718_1759146329.jpg",""],["White","#ffffff","943/25700_1759146328.jpg",""]],"cc1717":[["Bay","#b8bfab","586/17707_1787742610.jpg",""],["Berry","#8e5a7b","586/15156_1787742610.jpg",""],["Black","#1b1b1c","586/15114_1787742610.jpg",""],["Blossom","#ffd6e1","586/16541_1787742610.jpg",""],["Blue Jean","#707e8d","586/16511_1787742610.jpg",""],["Blue Spruce","#4c6151","586/17686_1787742611.jpg",""],["Brick","#8d4b54","586/15161_1787742610.jpg",""],["Burnt orange","#FF7842","586/22089_1787742610.jpg",""],["Butter","#ffe09e","586/15166_1787742610.jpg",""],["Chalky Mint","#a1f2dc","586/21513_1787742610.jpg",""],["Chambray","#d9f3ff","586/17648_1787742611.jpg",""],["Crimson","#bb5151","586/16547_1787742611.jpg",""],["Crunchberry","#ff748e","586/21250_1787742611.jpg",""],["Denim","#565a67","586/21520_1787742611.jpg",""],["Espresso","#87634a","586/21243_1787742611.jpg",""],["Flo Blue","#7888d2","586/15171_1787742611.jpg",""],["Granite","#a6abaa","586/17655_1787742612.jpg",""],["Grape","#644E6D","586/22096_1787742611.jpg",""],["Graphite","#3e3737","586/21264_1787742611.jpg",""],["Grey","#92928f","586/15176_1787742612.jpg",""],["Hemp","#4F5232","586/22103_1787742612.jpg",""],["Ice Blue","#7a9096","586/16517_1787742613.jpg",""],["Island Reef","#b8ffca","586/21527_1787742612.jpg",""],["Ivory","#fff4d9","586/16523_1787742612.jpg",""],["Khaki","#b3ab8b","586/21534_1787742612.jpg",""],["Lagoon Blue","#92dedb","586/17679_1787742613.jpg",""],["Light Green","#608267","586/16535_1787742613.jpg",""],["Midnight","#3a4e63","586/21541_1787742613.jpg",""],["Moss","#6b7053","586/17700_1787742614.jpg",""],["Mustard","#ffbc5a","586/21548_1787742613.jpg",""],["Mystic Blue","#5068AB","586/22076_1787742613.jpg",""],["Navy","#424150","586/21555_1787742613.jpg",""],["Orchid","#ead3f2","586/21257_1787742613.jpg",""],["Paprika","#fe4747","586/17669_1787742613.jpg",""],["Pepper","#514f4c","586/17693_1787742613.jpg",""],["Red","#bb1035","586/15119_1787742613.jpg",""],["Sage","#49482e","586/21562_1787742614.jpg",""],["Seafoam","#69a999","586/16529_1787742614.jpg",""],["Terracotta","#ff9364","586/17662_1787742614.jpg",""],["True Navy","#1e2c4a","586/15181_1787742614.jpg",""],["Violet","#9a8ad2","586/15186_1787742614.jpg",""],["Washed Denim","#98aed1","586/21506_1787742614.jpg",""],["Watermelon","#d15c68","586/15191_1787742614.jpg",""],["White","#ffffff","586/15124_1787742614.jpg",""],["Yam","#db642f","586/21271_1787742614.jpg",""]],"m2580":[["Adobe","#d06e26","380/24987_1791897782.jpg",""],["Black","#080808","380/10779_1791897782.jpg",""],["Bone","#f5e8ce","380/20284_1791897783.jpg",""],["Carbon Grey","#c7c3be","380/10784_1791897783.jpg",""],["Carolina Blue","#98b7ee","380/11496_1791897781.jpg",""],["Charcoal Heather","#463e3d","380/11481_1791897781.jpg",""],["Dusty Rose","#d27e6f","380/13887_1791897783.jpg",""],["Forest Green","#335231","380/16162_1791897782.jpg",""],["Khaki","#d2a26f","380/13899_1791897782.jpg",""],["Latte","#b28a68","380/24981_1791897781.jpg",""],["Lavender","#ffdcf3","380/25005_1791897783.jpg",""],["Light Pink","#ffd0cc","380/24993_1791897781.jpg",""],["Maroon","#7d263a","380/11486_1791897782.jpg",""],["Military Green","#5c4f32","380/13893_1791897781.jpg",""],["Navy Blazer","#171f2c","380/11491_1791897782.jpg",""],["Oatmeal Heather","#fbf2e1","380/24975_1791897781.jpg",""],["Purple","#623a7a","380/13911_1791897782.jpg",""],["Sky Blue","#d6edf7","380/13917_1791897781.jpg",""],["Team Gold","#ffa912","380/24999_1791897781.jpg",""],["Team Red","#FF2D41","380/20278_1791897782.jpg",""],["Team Royal","#1b43ae","380/13905_1791897782.jpg",""],["Vintage Black","#43413D","380/20272_1791897781.jpg",""],["White","#ffffff","380/10774_1791897781.jpg",""]],"m2480":[["Adobe","#d06e26","411/25532_1791983113.jpg",""],["Agave","#c0d7d2","411/13950_1791983114.jpg",""],["Black","#101010","411/11254_1791983114.jpg",""],["Bone","#f5e8ce","411/20352_1791983114.jpg",""],["Carbon Grey","#b2afaa","411/11244_1791983114.jpg",""],["Cardinal","#9E1510","411/13875_1791983114.jpg",""],["Charcoal Heather","#3a3a38","411/11259_1791983114.jpg",""],["Dusty Rose","#f59382","411/13863_1791983114.jpg",""],["Forest Green","#335231","411/16156_1791983114.jpg",""],["Khaki","#d2a26f","411/25556_1791983114.jpg",""],["Latte","#b28a68","411/25526_1791983114.jpg",""],["Lavender","#ffdcf3","411/25550_1791983114.jpg",""],["Light Pink","#ffd0cc","411/25544_1791983114.jpg",""],["Navy Blazer","#171f2c","411/13252_1791983114.jpg",""],["Sky Blue","#ddf7ff","411/25538_1791983115.jpg",""],["Team Red","#FF2D41","411/20364_1791983115.jpg",""],["Team Royal","#2d407d","411/13869_1791983115.jpg",""],["Vintage Black","#43413D","411/20358_1791983115.jpg",""],["White","#ffffff","411/11249_1791983115.jpg",""]],"nl6733":[["Heather White","#dfdfdf","163/6623_1581498982.jpg",""],["Premium Heather","#74716c","163/6638_1581499067.jpg",""],["Purple Rush","#3b1b6f","163/6643_1581499111.jpg",""],["Vintage Black","#000000","163/6653_1581499203.jpg",""],["Vintage Navy","#101825","163/6658_1642504108.jpg",""],["Vintage Red","#bd1425","163/6668_1581499328.jpg",""],["Vintage Royal","#0e448e","163/6673_1581499367.jpg",""],["Vintage Turquoise","#0292cb","163/6683_1581499446.jpg",""]],"hat39165":[["Black","#070707","627/15904_1748424908.jpg",""],["Black / White / Black","#ffffff","627/15908_1748424908.jpg","#070707"],["Blue / White / Blue","#009bce","627/16751_1748424908.jpg","#ffffff"],["Dark Green /White/Dark Green","#062611","627/23242_1748424910.jpg","#ffffff"],["Hot Pink/ White/ Hot Pink","#ff266f","627/23240_1748424909.jpg","#ffffff"],["Kelly/ White/ Kelly","#0f752c","627/23239_1748424910.jpg","#ffffff"],["Light Pink / White / Light Pink","#ffd7dd","627/16750_1748424908.jpg","#f5f5f5"],["Navy","#14162a","627/15907_1748424909.jpg",""],["Navy/ White/ Navy","#14162a","627/23243_1748424910.jpg","#ffffff"],["Red","#ca021c","627/15906_1778247142.jpg",""],["Royal/ White/ Royal","#154195","627/23244_1748424909.jpg","#ffffff"],["White","#ffffff","627/15905_1748424908.jpg",""],["Red / White / Royal","#ffffff","627/15909_1778247152.jpg","#4764f5"]],"mc1790":[["Athletic Heather","#a29da3","537/13566_1639047454.jpg",""],["Black","#0e0e0e","537/13592_1640175818.jpg",""],["Charcoal Heather","#423c3e","537/13598_1639047528.jpg",""],["Coral","#fa6a5a","537/13604_1639047558.jpg",""],["Harbor Blue","#3a3e5e","537/13610_1639058825.jpg",""],["Military Green","#847a53","537/13616_1663735889.jpg",""],["Mint","#a7fad5","537/13622_1639047732.jpg",""],["Navy","#202d3e","537/13628_1712918589.jpg",""],["Pacific Blue","#91f2ff","537/13634_1639047785.jpg",""],["Red","#b6001e","537/13640_1639047824.jpg",""],["Squash","#ffbf6e","537/13646_1640175849.jpg",""],["Team Royal","#002c7a","537/13652_1639047876.jpg",""],["White","#ffffff","537/13804_1640175869.jpg",""]],"bc3501":[["Athletic Heather","#b5b4b4","356/10087_1556619713.jpg",""],["Black","#131313","356/10095_1732542293.jpg",""],["Black Heather","#0e0e0e","356/12934_1732542315.jpg",""],["Dark Grey Heather","#3e3c3d","356/11199_1603780163.jpg",""],["Gold","#ffa107","356/14237_1644918512.jpg",""],["Heather Deep Teal","#335c6b","356/12946_1627544921.jpg",""],["Heather Forest","#28332e","356/16152_1664259911.jpg",""],["Heather Mauve","#c4736c","356/11205_1627544946.jpg",""],["Heather Navy","#44495b","356/16134_1664259942.jpg",""],["Maroon","#590a1d","356/10111_1556619715.jpg",""],["Military Green","#68664d","356/10117_1556619712.jpg",""],["Navy","#161324","356/10123_1556619717.jpg",""],["Red","#b9091d","356/10135_1556619716.jpg",""],["Storm","#9f9393","356/14249_1644918544.jpg",""],["True Royal","#0a4690","356/16140_1664260024.jpg",""],["White","#ffffff","356/10141_1556619718.jpg",""]],"ec8000":[["Black","#101010","367/10457_1582200790.jpg",""],["Oyster","#edcea5","367/10458_1642499411.jpg",""]],"g3321":[["Black","#141414","489/12610_1620637570.jpg",""],["Heather","#c2bfbd","489/12614_1620637621.jpg",""],["Hot Pink","#fe607a","489/12618_1620637647.jpg",""],["Light Blue","#d4ebff","489/12622_1620637663.jpg",""],["Navy","#1a1f2e","489/12626_1620637683.jpg",""],["White","#ffffff","489/12630_1620637690.jpg",""]],"bc3501y":[["Athletic Heather","#b5b5b7","511/12854_1626948422.jpg",""],["Black","#121212","511/12857_1626948436.jpg",""],["Navy","#24365d","511/12863_1626948486.jpg",""],["Red","#d20e2a","511/12866_1626948519.jpg",""],["White","#ffffff","511/12869_1626948534.jpg",""]],"ccsb0":[["Bay","#C3CFC1","1632/51576_1783005191.jpg",""],["Black","#000000","1632/51577_1783005201.jpg",""],["Chambray","#D9EDF5","1632/51578_1783005213.jpg",""],["Ivory","#FFF7E7","1632/51579_1783005213.jpg",""],["Rose Quartz","#f4b5da","1632/51580_1783005213.jpg",""]],"bc7502":[["Black","#0d0d0d","317/9633_1538486718.jpg",""],["Military Green","#6a6c54","317/9643_1538486719.jpg",""],["Peach","#f8bc9f","317/9638_1538486720.jpg",""],["Storm","#746e72","317/9648_1538486719.jpg",""]],"underarmour":[["Black","#1a1a1a","766/19494_1715066505.jpg",""],["Forest Green","#004224","766/19498_1715066538.jpg",""],["Grey","#5c5e5d","766/19497_1715066549.jpg",""],["Navy","#222745","766/19496_1715066561.jpg",""],["White","#ffffff","766/19495_1715066581.jpg",""]],"windbreaker":[["Aqua/White Zipper","#ade0d9","629/15912_1664536514.jpg",""],["Black","#050100","629/15919_1664536536.jpg",""],["Black Camo","#4c4d4e","629/15926_1664536556.jpg",""],["Blush/White Zipper","#fdc8ab","629/15933_1664536576.jpg",""],["Classic Navy","#122427","629/15940_1664536593.jpg",""],["Forest Camo","#4a4428","629/15947_1664536618.jpg",""],["Graphite","#4d4b3f","629/15954_1664536636.jpg",""],["Maroon","#6f0d2d","629/15961_1664536657.jpg",""],["Red","#c81e12","629/15968_1664536670.jpg",""],["White Camo","#ffffff","629/15989_1664536722.jpg",""]],"sasu005stsu179":[["Black","#242628","1661/52517_1787573730.jpg",""],["French Navy","#252e3e","1661/52518_1787573729.jpg",""],["Heather Grey","#b5b5b7","1661/52519_1787573731.jpg",""],["Khaki Green","#505149","1661/52538_1787573729.jpg",""],["Natural Raw","#ede7d8","1661/52539_1787573724.jpg",""]],"ind4000":[["Deadwood Tree Camo","#a5a3a1","1543/48826_1774858650.jpg","#b5afa7"],["Army","#7e7549","1543/48743_1774858647.jpg",""],["Black","#222222","1543/48744_1774858647.jpg",""],["Black Camo","#1a1a1a","1543/48823_1774858650.jpg","#343238"],["Charcoal Solid","#6a6a6a","1543/48825_1774858647.jpg",""],["Darkwood Tree Camo","#464646","1543/49869_1779190390.jpg","#706d6d"],["Duck Camo","#a68669","1543/48814_1774858650.jpg","#333a2f"],["Forest Camo","#484a38","1543/48789_1774858650.jpg","#756e5a"],["Grey Heather","#e6e6e6","1543/48777_1774858649.jpg",""],["Sandstone","#c0a481","1543/48767_1774858649.jpg",""],["Storm Blue","#8e9299","1543/48755_1774858649.jpg",""]],"g5000b":[["Navy","#16263f","732/18707_1704452007.jpg",""],["Black","#090909","732/18687_1704451905.jpg",""],["Sport Grey","#d1d1d1","732/18722_1704452079.jpg",""],["White","#ffffff","732/18727_1704452090.jpg",""],["Royal","#2665cc","732/18717_1704452048.jpg",""],["Red","#ff1b1b","732/18712_1704452028.jpg",""],["Charcoal","#74716b","732/18692_1704451935.jpg",""],["Azalea","#ff94ba","732/18682_1704451876.jpg",""],["Light Pink","#FFD4D5","732/22365_1739885608.jpg",""],["Light Blue","#C1D5E6","732/22370_1739885546.jpg",""],["Gold","#ffad20","732/18697_1704451957.jpg",""],["Lime","#A3E05A","732/22360_1739885669.jpg",""],["Natural","#f8eddc","732/18702_1704451986.jpg",""]],"st357":[["Black","#141414","903/23160_1764162220.jpg",""],["True Navy","#13162b","903/23191_1764162220.jpg",""],["Grey Concrete","#7b807a","903/23215_1764162220.jpg",""],["White","#ffffff","903/23212_1764162219.jpg",""],["Atomic Blue","#10b7e7","903/23159_1764162220.jpg",""],["True Red","#ad0e22","903/23192_1764162219.jpg",""],["True Royal","#173da2","903/23220_1764162220.jpg",""],["Iron Grey","#545354","903/23225_1764162220.jpg",""]]};
  var leads = {bc3413:0,bc3001y:4,bc3001:0,cc1467y:3,m2580:6,g3719:5,m2480:1,ls14003:5,cc1717:4,nl6733:3,mc1790:4,bc3501:7,bc3501y:3,g3321:3,st357:4,windbreaker:0,hat39165:2,underarmour:1,sasu005stsu179:4,bc7502:2,ccsb0:4,ec8000:1};
  var covers={ind4000:"https://cdn.shopify.com/s/files/1/0798/2055/4490/files/ind4000_front_48774.png?v=1797524879",g5000b:"https://cdn.shopify.com/s/files/1/0798/2055/4490/files/g5000b-ghost-preview.webp?v=1797444791",m2480:IMG.m2480,g3719:IMG.g3719_f,ls14003:IMG.ls14003_f,bc3001:RAILWAY+'/editor/pro-shirt/bc3001/card-image',bc3501:RAILWAY+'/editor/pro-shirt/bc3501/card-image',bc7502:RAILWAY+'/editor/pro-shirt/bc7502/card-image',windbreaker:RAILWAY+'/editor/pro-shirt/windbreaker/card-image',underarmour:RAILWAY+'/editor/pro-shirt/underarmour/card-image'};
  var aopPhotos={"aop384": "https://files.cdn.printful.com/o/upload/product-catalog-img/1c/1c17a67ab90975c4b8181db65b0f3363_l", "aop385": "https://files.cdn.printful.com/o/upload/product-catalog-img/9c/9cae2a92c633ef6c27528bcdf4522c05_l", "aop545": "https://files.cdn.printful.com/o/upload/product-catalog-img/e2/e27e7c277d9e21d1c66bca5be286bada_l"};
  var lifestyle={"aop189": "https://files.cdn.printful.com/o/upload/product-catalog-img/82/82587e7c0ac9d8b21d50a8602aad1ad1_l", "aop322": "https://files.cdn.printful.com/o/upload/product-catalog-img/fe/fe5e329b1cfe60c38bbda31b2019b7cb_l", "aop332": "https://files.cdn.printful.com/o/upload/product-catalog-img/7a/7aacb9339e476e810b6a58652d49e93b_l", "aop571": "https://files.cdn.printful.com/o/upload/product-catalog-img/76/765cc9cc83cffb1c0e0aadaf9441d55d_l", "aop261": "https://files.cdn.printful.com/o/upload/product-catalog-img/fb/fb4e97cd91e6f9510cb02475ba3f8f7d_l", "aop257": "https://files.cdn.printful.com/o/upload/product-catalog-img/fd/fdb7214913fd3c6c56d683e1f8997c58_l", "aop388": "https://files.cdn.printful.com/o/upload/product-catalog-img/7c/7c6f71d3de5db0ef1f05f397fc497f0b_l", "sasu005stsu179": "https://files.cdn.printful.com/o/upload/product-catalog-img/5a/5a7e9ebee4c343fc1af2bb6b018c9b6d_l"};
  function photoUrl(item){return 'https://files.cdn.printful.com/products/'+item[2];}
  function swatch(row){
    var dot=document.createElement('span');dot.className='ss-look-dot';
    dot.style.background=row[3]?'linear-gradient(125deg,'+row[1]+' 50%,'+row[3]+' 50%)':row[1];
    return dot;
  }
  // One verified cover per style. Keep other views in the color dialog.
  var featured = {
    bc3413: navyGhost,
    "nl6733": "https://files.cdn.printful.com/o/upload/product-catalog-img/9e/9e1c303bed222d4347a80a56f3b33682_l",
    "mc1790": "https://files.cdn.printful.com/o/upload/product-catalog-img/f1/f1a2114ae93247d9c839ab55e5300ba5_l",
    "underarmour": "https://files.cdn.printful.com/o/upload/product-catalog-img/fc/fcb1355ef3ceb9a670a9072e5a3c4b96_l",
    "bc3501": "https://files.cdn.printful.com/o/upload/product-catalog-img/81/81f6a07c7d89482446ca87dbd1489dd1_l",
    "ls14003": "https://files.cdn.printful.com/o/upload/product-catalog-img/91/912b8f8c1dcad5fa46117b9af6a5f829_l",
    "bc7502": "https://files.cdn.printful.com/o/upload/product-catalog-img/16/16546c8b251eacfbb2c22c5f31ddc557_l",
    "g3719": "https://files.cdn.printful.com/o/upload/product-catalog-img/35/352d4f3cc9fbac9ee9173467bc7f200e_l"
};
  // These three Printful photos use the same garment masks in the color dialog.
  var defaultTint={aop384:['Rose','#e69baa'],aop385:['Sky','#70b8d7'],aop545:['Sage','#7cac9a']};
  function setCardPhoto(card,img,b){
    var rows=colorPhotos[b.id],lead=leads[b.id]||0;
    var variant=rows&&photoUrl(rows[lead]);
    var isModel=!!(lifestyle[b.id]||featured[b.id]&&b.id!=='bc3413');
    var candidates=[b.isAop&&b.example&&b.gallery[0],featured[b.id],lifestyle[b.id],covers[b.id],variant,aopPhotos[b.id],b.stylePreview,b.gallery[0]];
    var photos=Array.from(new Set(candidates.filter(Boolean)));
    img.alt=b.name;
    if(rows)card.style.setProperty('--wash','color-mix(in srgb,'+rows[lead][1]+' 12%, #f5f6f4)');
    function next(){
      var url=photos.shift();
      if(!url){
        img.hidden=true;
        card.querySelector('.ss-cat__media')?.classList.add('ss-cat__media--unavailable');
        return;
      }
      var model=url===variant?!['ec8000','cc1467y','hat39165','ccsb0','ind4000','sasu005stsu179'].includes(b.id):
        isModel&&(url===lifestyle[b.id]||url===featured[b.id]);
      card.classList.toggle('ss-look-model',model);
      if(defaultTint[b.id]){
        var media=card.querySelector('.ss-cat__media');
        media.classList.toggle('tint-'+b.id,url===aopPhotos[b.id]);
        media.style.setProperty('--tint',defaultTint[b.id][1]);
      }
      img.src=url;
    }
    img.addEventListener('error',next);
    next();
  }
  var looks=[], colorRail, colorTitle,photoStage;
  function buildLookPanel(side){
    photoStage=document.createElement('div');photoStage.className='ss-look-stage';
    side.prepend(photoStage);photoStage.append(heroImg);
    var panel=document.createElement('div');panel.className='ss-look-panel';
    panel.innerHTML='<div class="ss-look-caption"><button type="button" aria-label="Previous color">‹</button><span role="status"></span><button type="button" aria-label="Next color">›</button></div><div class="ss-look-rail" role="group" aria-label="Preview colors"></div>';
    side.insertBefore(panel,thumbsEl);
    colorTitle=panel.querySelector('[role=status]');colorRail=panel.lastElementChild;
    panel.querySelectorAll('button').forEach(function(btn,i){btn.onclick=function(){setGalleryIdx(currentIdx+(i?1:-1));};});
    var start=null;
    photoStage.addEventListener('touchstart',function(e){start=e.touches.length===1?e.touches[0]:null;},{passive:true});
    photoStage.addEventListener('touchend',function(e){
      if(!start||!looks.length)return;
      var dx=e.changedTouches[0].clientX-start.clientX,dy=e.changedTouches[0].clientY-start.clientY;
      start=null;if(Math.abs(dx)>38&&Math.abs(dx)>1.4*Math.abs(dy))setGalleryIdx(currentIdx+(dx<0?1:-1));
    },{passive:true});
  }
  function setupLooks(b){
    var rows=colorPhotos[b.id],lead=leads[b.id]||0;
    looks=[];
    if(rows){
      looks=rows.map(function(row){return {name:row[0],row:row,url:photoUrl(row)};});
      looks.unshift(looks.splice(lead,1)[0]);
    }else if(b.isAop && b.example){
      var colors=['Original','Coral','Gold','Leaf','Lagoon','Indigo','Berry','Monochrome'];
      var paints=['#ddd','#db5646','#d59a25','#65833c','#16878b','#4056aa','#b1458d','#474d56'];
      // Rotate the photographed print only. Never filter a model photo.
      var hue={aop458:32,aop262:211,aop388:97,aop189:218,aop322:282,aop332:218,aop257:215,aop261:221,aop571:178,aop395:211,aop1426:186,aop711:195}[b.id];
      if(hue!==undefined)looks=colors.map(function(name,i){
        return {url:b.gallery[0],name:i===0?'Original print':i===7?'Monochrome':name+' tones',row:[name,paints[i]],filter:!i?'':i===7?'grayscale(1)':'hue-rotate('+([0,8,42,92,177,235,322][i]-hue)+'deg) saturate(1.25)'};
      });
    }else if(b.isAop&&aopPhotos[b.id]){
      var tints=[['White','#ffffff'],['Sky','#91cce0'],['Sage','#99b49a'],['Rose','#e69baa'],['Lavender','#b0a7db'],['Sand','#d7bc94'],['Slate','#7389a4']];
      var first=defaultTint[b.id];
      tints=[first].concat(tints.filter(function(row){return row[0]!==first[0];}));
      looks=tints.map(function(row){return {url:aopPhotos[b.id],name:row[0],row:row,tint:row[1]};});
    }
    colorRail.replaceChildren();
    colorRail.parentElement.hidden=!looks.length;
    photoStage.className='ss-look-stage';photoStage.style.removeProperty('--tint');
    heroImg.style.opacity='1';heroImg.style.filter='';heroImg.onerror=null;
    modal.classList.toggle('ss-with-looks',!!looks.length);
    if(!looks.length){if(photoStage.isConnected)photoStage.replaceWith(heroImg);return false;}
    if(!photoStage.isConnected){colorRail.parentElement.before(photoStage);photoStage.append(heroImg);}
    // Keep the existing alternate views accessible separately from color names.
    var extra=b.gallery.slice(1).filter(Boolean);
    if(lifestyle[b.id])looks.push({url:lifestyle[b.id],name:'On model'});
    if(featured[b.id])looks.unshift({url:featured[b.id],name:b.id==='bc3413'?'Navy Triblend · Ghost preview':'On model'});
    extra.forEach(function(url,i){if(!looks.some(function(l){return l.url===url;}))looks.push({url:url,name:b.isAop?'Other view':b.id==='ind4000'?'View '+(i+2):'Back example'});});
    looks.forEach(function(look,i){
      var button=document.createElement('button');button.type='button';button.title=look.name;
      button.setAttribute('aria-label',look.name);
      if(look.row)button.append(swatch(look.row));
      else{var mini=document.createElement('img');mini.alt='';mini.src=look.url;button.append(mini);}
      button.onclick=function(){setGalleryIdx(i);};colorRail.append(button);
    });
    thumbsEl.replaceChildren();thumbsEl.style.display='none';
    currentGallery=looks.map(function(x){return x.url;});
    setGalleryIdx(0);return true;
  }
  function showLook(i){
    var item=looks[i],b=currentProduct;
    if(!b)return;
    heroImg.onload=function(){heroImg.style.opacity='1';};
    if(heroImg.getAttribute('src')!==item.url)heroImg.style.opacity='0';
    heroImg.onerror=function(){
      if(currentProduct!==b||currentIdx!==i)return;
      heroImg.onerror=null;heroImg.style.opacity='1';heroImg.style.filter='';photoStage.className='ss-look-stage';
      colorTitle.textContent='Photo unavailable · Example shown';heroImg.alt=b.name;heroImg.src=b.gallery[0];
    };
    if(heroImg.getAttribute('src')!==item.url)heroImg.src=item.url;
    if(heroImg.complete&&heroImg.naturalWidth)heroImg.style.opacity='1';
    heroImg.alt=b.name+' — '+item.name;
    heroImg.style.filter=item.filter||'';
    photoStage.className='ss-look-stage'+(item.tint?' tint-'+b.id:'');
    photoStage.style.setProperty('--tint',item.tint||'transparent');
    colorTitle.textContent=(b.isAop&&item.row?'Print preview · ':'')+item.name;
    Array.from(colorRail.children).forEach(function(btn,index){btn.setAttribute('aria-pressed',String(i===index));});
    var chip=colorRail.children[i];
    colorRail.scrollLeft=chip.offsetLeft-(colorRail.clientWidth-chip.offsetWidth)/2;
  }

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
    buildLookPanel(imgSide);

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
        if (!focusable.length) return;
        var first = focusable[0], last = focusable[focusable.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
      if (e.key === 'Escape') closeModal();
      if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey || e.target.closest?.('input,textarea,select,[contenteditable=true],[role=slider]')) return;
      if (e.key === 'ArrowLeft' && overlay.classList.contains('open')) setGalleryIdx(currentIdx - 1);
      if (e.key === 'ArrowRight' && overlay.classList.contains('open')) setGalleryIdx(currentIdx + 1);
    });
  }

  function setGalleryIdx(n) {
    if (!currentGallery.length) return;
    currentIdx = (n + currentGallery.length) % currentGallery.length;
    if(looks.length){showLook(currentIdx);return;}
    heroImg.src = currentGallery[currentIdx];
    thumbsEl.querySelectorAll('.ss-modal__thumb').forEach(function (th, i) {
      th.classList.toggle('on', i === currentIdx);
      th.setAttribute('aria-pressed', String(i === currentIdx));
    });
  }

  function populateModal(b) {
    currentProduct = b;
    heroImg.onload=heroImg.onerror=null;
    heroImg.removeAttribute('src');
    modal.classList.toggle('ss-modal--aop', !!b.isAop);
    modal.scrollTop = 0;
    modal.setAttribute('aria-label', b.name);
    if(!setupLooks(b)){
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

    }
    detailEl.innerHTML =
      '<div class="ss-modal__scroll">' + (b.isAop ? aopDetails(b) : proDetails(b)) + '</div>' +
      '<div class="ss-modal__foot">' +
        '<button type="button" class="ss-modal__cta" data-builder-id="' + esc(b.id) + '">' +
          'Start designing →' + '</button>' +
      '</div>';
    var chart = detailEl.querySelector('.ss-modal__size-guide');
    if (chart) chart.addEventListener('toggle', function () {
      if (!chart.open || !chart.isConnected) return;
      var scroller = chart.parentElement;
      var bounds = chart.getBoundingClientRect(), view = scroller.getBoundingClientRect();
      if (bounds.bottom > view.bottom) scroller.scrollTop += Math.max(0, bounds.top - view.top - 4);
    });
    detailEl.querySelector('.ss-modal__cta').addEventListener('click', function () {
      if (b.builderUrl && window.apNavigateToBuilder) {
        launch(b);
        closeModal();
        return;
      }
      closeModal();
      launch(b);
    });
  }

  function proDetails(b) {
    var primary = (b.pricing||[])[0] || {};
    var rows = [{ label: primary.label || 'Retail price', note: primary.note || '', price: fmtPrice(frontPrice(b)) || b.from || 'See builder' }];
    var bp = backPrice(b);
    if (bp != null && b.pricing[1]) {
      rows.push({ label: b.pricing[1].label, note: b.pricing[1].note, price: fmtPrice(bp) });
    }
    if (b.id === 'bc3413' && b.route === '/editor/pro-shirt/tri3413') {
      rows.push({label:'One sleeve',note:'Left or right · 4 × 3.5 in',price:'+'+fmtPrice(livePrice('BC3413_sleeve',3.32))});
      rows.push({label:'Both sleeves',note:'Independent designs',price:'+'+fmtPrice(livePrice('BC3413_sleeves_both',6.64))});
    }
    if ((b.route||'').startsWith('/editor/pro-shirt/arm')) {
      rows.push({label:'One sleeve',note:'Left or right',price:'+'+fmtPrice(livePrice(b.id.toUpperCase()+'_sleeve',b.id==='underarmour'?1.69:6.53))});
      rows.push({label:'Both sleeves',note:'Independent designs',price:'+'+fmtPrice(livePrice(b.id.toUpperCase()+'_sleeves_both',b.id==='underarmour'?5.01:13.06))});
    }
    if (b.route === '/editor/pro-shirt/tee71' || b.route === '/editor/pro-shirt/tee586') {
      rows.push({label:'One sleeve',note:'Left or right · 4 × 3.5 in',price:'+'+fmtPrice(livePrice(b.id.toUpperCase()+'_sleeve',3.32))});
      rows.push({label:'Both sleeves',note:'Independent designs',price:'+'+fmtPrice(livePrice(b.id.toUpperCase()+'_sleeves_both',6.64))});
    }
    if (b.id === 'as5161') {
      rows.push({label:'One sleeve',note:'Left or right · 3 × 12 in',price:'+'+fmtPrice(livePrice('AS5161_sleeve',6.53))});
      rows.push({label:'Both sleeves',note:'Independent designs',price:'+'+fmtPrice(livePrice('AS5161_sleeves_both',13.06))});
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

  document.addEventListener('click', function (event) {
    const button = event.target.closest?.('[data-demo-player-tee]');
    if (!button || !ssap().isProspectDemo || window.SSProspectDemo?.state?.demo_source !== 'anonymous_demo') return;
    const tee = BUILDERS.find(item=>item.id==='bc3413' && item.personalize);
    if (tee) launch(tee);
    else showDemoMessage('Choose a shirt marked Name & Number below.');
  });

  function openModal(b) {
    if (!overlay) buildModal();
    modalOpener = document.activeElement;
    previousOverflow = document.body.style.overflow;
    populateModal(b);
    overlay.inert = false;
    overlay.setAttribute('aria-hidden', 'false');
    overlay.classList.add('open');
    document.body.style.overflow = 'hidden';
    closeBtn.focus({preventScroll:true});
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
    var rows=colorPhotos[b.id],lead=leads[b.id]||0;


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

    if(catalog && pers)info.insertBefore(pers,info.querySelector('.ss-cat__price'));
    if(rows){
      var chips=document.createElement('div');chips.className='ss-look-dots';
      var ordered=rows.slice();ordered.unshift(ordered.splice(lead,1)[0]);
      ordered.slice(0,5).forEach(function(row){chips.append(swatch(row));});
      if(rows.length>5){var count=document.createElement('small');count.textContent='+'+(rows.length-5);chips.append(count);}
      info.insertBefore(chips,info.querySelector('.ss-cat__pers,.ss-cat__price'));
    }else if(b.isAop){
      var note=document.createElement('div');note.className='ss-look-print';note.textContent='Custom colors';
      info.insertBefore(note,info.querySelector('.ss-cat__price'));
    }
    card.appendChild(media);
    setCardPhoto(card,img,b);
    card.appendChild(info);

    function activate() {
      card.focus({preventScroll:true});
      if (publisherSport()) return launch(b);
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
    var sort=$('#aoSortCatalog');
    if(sort){
      var positions=new Map(BUILDERS.map(function(b,i){return [b.id,i]}));
      var sorted=Array.from(cards).sort(function(a,b){
        var i=positions.get(a.dataset.ssBuilderId), j=positions.get(b.dataset.ssBuilderId);
        if(i==null||j==null)return 0;
        if(sort.value==='name')return BUILDERS[i].name.localeCompare(BUILDERS[j].name)||i-j;
        if(sort.value==='low'||sort.value==='high'){
          var priceA=parseFloat(String(frontPrice(BUILDERS[i])).replace(/[^0-9.]/g,''));
          var priceB=parseFloat(String(frontPrice(BUILDERS[j])).replace(/[^0-9.]/g,''));
          if(!isFinite(priceA)||!isFinite(priceB))return Number(!isFinite(priceA))-Number(!isFinite(priceB))||i-j;
          return (sort.value==='low'?1:-1)*(priceA-priceB)||i-j;
        }
        return i-j;
      });
      if(sorted.some(function(c,i){return c!==cards[i]}))sorted.forEach(function(c){container.appendChild(c)});
      $('#aoClearCatalog').hidden=!builderSearch && activeCategory==='all' && !sort.value;
    }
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
    if(nav&&sort&&$('#aoMoreCategories')){
      var current=nav.querySelector('[data-category="'+activeCategory+'"]');
      var more=$('#aoMoreCategories');
      if(current&&more&&current.dataset.extra==='true'){nav.classList.add('ao-expanded');more.setAttribute('aria-expanded','true');more.textContent='Fewer categories'}
    }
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
      var label = category.id === 'youth' && !ssap().isBoothDemo ? 'Kids & youth' : category.label;
      if (!nav.querySelector('[data-category="' + category.id + '"]')) {
        var button = document.createElement('button');
        button.type = 'button';
        button.className = 'ss-builder-category-tab';
        button.setAttribute('data-category', category.id);
        if(!['all','shirts','hoodies','aop','youth'].includes(category.id))button.dataset.extra='true';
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
    var sort=$('#aoSortCatalog');
    if(sort && !boundControls.has(sort)){
      boundControls.add(sort);
      sort.addEventListener('change',applyCategoryFilter);
      $('#aoClearCatalog').onclick=function(){sort.value='';$('#apCatalogReset').click()};
      $('#apCatalogReset').addEventListener('click',function(){sort.value=''},true);
    }
  }

  /* ─── Styles injection ──────────────────────────────────────────────────── */
  function injectStyles() {
    if ($('#ss-catalog-css')) return;
    var s = document.createElement('style');
    s.id = 'ss-catalog-css';
    s.textContent = CSS + `.ap-workspace #apPanelAddProducts .ao-shop-head{padding:17px 20px;border-radius:16px;background:var(--studio-ink,#102237);color:white;margin-bottom:14px}
.ap-workspace #apPanelAddProducts .ao-shop-head h2,.ap-workspace #apPanelAddProducts .ao-shop-head .ao-heading{color:white!important;line-height:1.12}

.ap-workspace #apPanelAddProducts .ao-shop-head .ao-guide{background:#ffffff12;color:white!important;border:1px solid #ffffff50;padding:8px 12px;border-radius:24px}
.ap-workspace #apPanelAddProducts .ss-cat{border-radius:18px!important;overflow:hidden;transition:box-shadow .2s,border-color .2s}
.ap-workspace #apPanelAddProducts .ss-cat__media{aspect-ratio:1.04;background:linear-gradient(145deg,#fff,var(--wash,#edf3f4))!important}
.ap-workspace #apPanelAddProducts .ss-cat .ss-cat__media img{padding:6px!important;mix-blend-mode:multiply;object-fit:contain!important;background:transparent!important}
.ap-workspace #apPanelAddProducts .ss-cat.ss-look-model .ss-cat__media img{padding:0!important;object-fit:cover!important;object-position:50% 10%}
.ap-workspace #apPanelAddProducts .ss-cat__info{gap:0}
.ss-look-dots{display:flex;align-items:center;gap:4px;margin:8px 0 4px;font:650 11px/1.3 system-ui;color:#385167}
.ss-look-dot{display:block;width:15px;height:15px;border-radius:50%;box-shadow:inset 0 0 0 1px #172b4133}
.ss-look-dots small{font:inherit;margin-left:2px}
.ss-look-print{display:inline-flex;align-items:center;gap:5px;font:650 11px/1.3 var(--studio-font,system-ui);color:#385167;margin:8px 0 4px}
.ss-look-print:before{content:"";width:14px;height:14px;border-radius:50%;background:linear-gradient(130deg,#12495b 35%,#7cb5a9 35% 65%,#e9bb67 65%)}
body .ss-overlay .ss-modal.ss-with-looks{width:min(950px,96vw)!important;height:min(690px,92dvh)!important;max-height:96dvh!important;display:grid!important;grid-template-columns:minmax(0,1fr) minmax(0,1fr)!important;grid-template-rows:minmax(0,1fr)!important;overflow:hidden!important}
body .ss-overlay .ss-with-looks .ss-modal__img{background:#f4f6f5;min-width:0;min-height:0;height:auto!important;display:flex;flex-direction:column}
.ss-look-stage{position:relative;flex:1;min-height:0;overflow:hidden;touch-action:pan-y;isolation:isolate;container-type:size}
body .ss-overlay .ss-with-looks .ss-modal__hero{width:100%;height:100%;padding:0!important;object-fit:contain;mix-blend-mode:multiply;object-position:center}
.ap-workspace #apPanelAddProducts .ss-cat .ss-cat__media[class*="tint-"] img{padding:0!important}
.ss-cat__media[class*="tint-"]{isolation:isolate;container-type:size}
.ss-cat__media[class*="tint-"]:after,.ss-look-stage[class*="tint-"]:after{content:"";position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);width:min(100cqw,100cqh);aspect-ratio:1;background:var(--tint);mix-blend-mode:multiply;clip-path:var(--cut);pointer-events:none}
.tint-aop384{--cut:polygon(42% 31%,42% 36%,48% 37%,56% 32%,65% 38%,70% 53%,59% 56%,57% 71%,55% 86%,36% 83%,37% 67%,36% 51%,31% 49%,33% 36%)}
.tint-aop385{--cut:polygon(44% 28%,50% 31%,58% 32%,59% 29%,66% 34%,71% 48%,67% 49%,65% 80%,60% 82%,44% 82%,41% 64%,42% 50%,32% 47%,37% 31%)}
.tint-aop545{--cut:polygon(6% 47%,10% 23%,14% 18%,25% 16%,44% 18%,70% 24%,87% 31%,94% 36%,90% 61%,86% 66%,72% 69%,46% 65%,20% 58%,9% 52%)}
.ss-look-panel{flex:none;padding:8px 14px 12px;background:#fff;border-block:1px solid #e1e6e7;min-width:0}
.ss-look-panel[hidden]{display:none}
.ss-look-caption{display:flex;align-items:center;gap:6px;justify-content:space-between;text-align:center;font:650 14px/1.2 system-ui;color:#132b41}
.ss-look-caption button,.ss-look-rail button{appearance:none;display:grid;place-items:center;background:transparent;border:0;min-width:40px;width:40px;height:40px;border-radius:50%;padding:0;cursor:pointer;color:#132b41}
.ss-look-caption button{background:#eff3f4;font:25px/1 system-ui}
.ss-look-rail{position:relative;display:flex;gap:3px;overflow-x:auto;overscroll-behavior:contain;padding:5px 2px;scrollbar-width:thin}
.ss-look-rail button:first-child{margin-left:auto}.ss-look-rail button:last-child{margin-right:auto}
.ss-look-rail .ss-look-dot,.ss-look-rail img{width:31px;height:31px;border-radius:50%;object-fit:contain}
.ss-look-rail [aria-pressed=true]{box-shadow:inset 0 0 0 2px #102c42}
body .ss-overlay .ss-with-looks .ss-modal__detail{display:flex;min-height:0;overflow:hidden;flex-direction:column}
body .ss-overlay .ss-with-looks .ss-modal__scroll{overflow-y:auto;min-height:0;flex:1}
body .ss-overlay .ss-with-looks .ss-modal__foot{flex:none}
@media(max-width:740px) and (orientation:portrait),(max-width:530px){
body .ss-overlay .ss-modal.ss-with-looks{height:96dvh!important;grid-template-columns:100%!important;grid-template-rows:49% minmax(0,1fr)!important}
body .ss-overlay .ss-with-looks .ss-modal__scroll{padding:14px 17px!important}
body .ss-overlay .ss-with-looks .ss-modal__foot{padding:9px 15px max(10px,env(safe-area-inset-bottom))!important}
.ss-look-panel{padding:4px 10px}.ss-look-rail{padding:3px 1px}
.ap-workspace #apPanelAddProducts .ao-shop-head{padding:13px 12px}
.ap-workspace #apPanelAddProducts .ao-heading:before{font-size:8px;letter-spacing:1px}
.ap-workspace #apPanelAddProducts .ao-shop-head .ao-guide{font-size:11px;padding:7px 9px}
.ss-look-dots{gap:3px}.ss-look-dot{width:13px;height:13px}
}
`;
    document.head.appendChild(s);
  }

  /* ─── Render ────────────────────────────────────────────────────────────── */
  function renderCards(force) {
    var page=ssap();
    var studioStore=!!page.shopHandle && !page.isBoothDemo && !page.isOutreachDemo;
    var tees={underarmour:"arm766","bc3501": "arm356", "bc7502": "arm317", "g3719": "arm294", "ind4000": "arm1543", "ls14003": "arm943", "m2480": "arm411", "m2580": "arm380", "sasu005stsu179": "arm1661",bc3001:'tee71',cc1717:'tee586',bc3001y:'tee307',g3321:'tee489',g5000b:'tee732'};
    BUILDERS.forEach(function(card,index){
      var pilotKey=tees[card.id];
      if(!pilotKey)return;
      var original=card.classic || card;
      if(!studioStore){BUILDERS[index]=original;return}
      var longArm=pilotKey.startsWith('arm')&&pilotKey!=='arm766';
      var arms=pilotKey==='arm766'||longArm||pilotKey==='tee71'||pilotKey==='tee586';
      var frontOnly=pilotKey==='tee732';
      BUILDERS[index]=Object.assign({},original,{
        classic:original,route:'/editor/pro-shirt/'+pilotKey,personalize:!frontOnly&&pilotKey!=="arm766",
        hint:pilotKey==='arm766'?'Chest and sleeves · U.S. stock checked':arms?'Front, back and custom sleeves':frontOnly?'Custom front artwork or text':'Front and back · Custom artwork or text',
        colors:'Choose up to 3 garment colors per listing',
        specs:(original.specs||[]).concat(arms?[longArm?(pilotKey==='arm1661'?'3 × 14 in on each sleeve':'3 × 12 in on each sleeve'):'4 × 3.5 in on each sleeve']:[])
      });
    });
    var tri=BUILDERS.findIndex(function(b){return b.id==='bc3413'});
    if(tri>=0){
      var original=BUILDERS[tri].classic || BUILDERS[tri];
      BUILDERS[tri]=studioStore ? Object.assign({},original,{
        classic:original,route:'/editor/pro-shirt/tri3413',hint:'Front, back and custom sleeves',
        colors:'Choose up to 3 garment colors per listing',sizes:'S–3XL · Mauve through 2XL',
        specs:['50% polyester · 25% cotton · 25% rayon','3.4 oz/yd² · Regular fit','4 × 3.5 in on each sleeve'],
        pricing:[{label:'Front or back',note:'One print',price:'$25'},{label:'Front + back',note:'Artwork or name and number',price:'$30'}]
      }):original;
    }
    var pilot=BUILDERS.findIndex(function(b){return b.id==='as5161'});
    if(!studioStore && pilot>=0) BUILDERS.splice(pilot,1);
    if(studioStore && pilot<0) BUILDERS.splice(1,0,{
      id:'as5161', personalize:true, name:'AS Colour 5161', badge:'Relax Hoodie',
      from:'$52',hint:'DTG · Custom sleeves · 12 colors',route:'/editor/pro-shirt/as5161',
      gallery:['https://cdn.shopify.com/s/files/1/0798/2055/4490/files/as5161_front_editor_background_style21302.png?v=1798073548', 'https://cdn.shopify.com/s/files/1/0798/2055/4490/files/as5161_back_editor_background_style21303.png?v=1798073595', 'https://cdn.shopify.com/s/files/1/0798/2055/4490/files/as5161_sleeve_left_editor_background_style21304.png?v=1798073643', 'https://cdn.shopify.com/s/files/1/0798/2055/4490/files/as5161_sleeve_right_editor_background_style21305.png?v=1798073690'],
      desc:'Relaxed fit with dropped shoulders, a lined hood without drawstrings and a front pocket. Add a design to the front or back, then customize either sleeve or both.',
      specs:['9.4 oz brushed fleece','DTG printing','3 × 12 in on each sleeve','Rotate long artwork to run down the arm'],
      sizes:'S · M · L · XL · 2XL (+$2) · 3XL (+$4)',
      colors:'Select up to 3 colors per listing. Availability varies by size.',
      pricing:[{label:'Front or back',note:'US shipping included',price:'$52'},
               {label:'Front + back',note:'Back graphic or Name & Number',price:'$58'}]
    });
    var container = $('#apCustomBuildersContainer');
    var section = $('#apCustomBuildersSection');
    var empty = $('#apCustomBuildersEmpty');
    if (!container) return false;
    var sport=publisherSport();
    if (sport && !$('#ssSportCatalog') && section) {
      var bar=document.createElement('div'),heading=document.createElement('strong'),back=document.createElement('a');
      bar.id='ssSportCatalog';
      bar.style.cssText='display:flex;align-items:center;flex-wrap:wrap;justify-content:space-between;gap:10px;background:#122338;color:white;border-radius:16px;padding:16px;margin:0 0 14px';
      heading.textContent=sportLabels[sport]+' · Choose a product to browse designs';
      back.href='/pages/portal?sport_gear='+encodeURIComponent(sport)+'#sport-gear';
      back.textContent='Return to Sport Gear';
      back.style.cssText='color:#f6dc9f;text-decoration:underline;padding:5px 0';
      bar.append(heading,back);
      section.prepend(bar);
    }
    if (!force && container.getAttribute('data-ss-v') === VERSION && container.children.length === BUILDERS.length) return true;

    injectStyles();
    // Additions do not require reloading every image or removing a focused card.
    var existing = new Map();
    Array.from(container.children).forEach(function (card) {
      if (searchWords.has(card) && card.dataset.ssStudio === String(studioStore)) existing.set(card.getAttribute('data-ss-builder-id'), card);
      else card.remove();
    });
    BUILDERS.forEach(function (b, index) {
      var card = existing.get(b.id) || makeCard(b);
      card.dataset.ssStudio=String(studioStore);
      card.dataset.ssBuilderCategories=builderCategories(b).join(' ');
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
    window.addEventListener('ss:organizer-ready',function(){renderCategoryNav();applyCategoryFilter()},{once:true});
    if (!publisherSport()) loadBagPilot();

    // Only process mount/replacement of the catalog or its direct cards.
    var requested = false, scheduled = false;
    function syncCatalog() {
      scheduled = false;
      var c = $('#apCustomBuildersContainer');
      if (!c) return;
      if (c.getAttribute('data-ss-v') !== VERSION || c.children.length !== BUILDERS.length) renderCards(false);
      if (requested) return;
      requested = true;
      if (window.SSOutreach) window.SSOutreach.ready.then(refreshPrices).catch(function(){});
      else fetchLivePrices();
      fetchDynamicCatalog();
    }
    function scheduleCatalog() {
      if (scheduled) return;
      scheduled = true;
      requestAnimationFrame(syncCatalog);
    }
    new MutationObserver(function(records){
      if (scheduled) return;
      if (records.some(function(r){
        return r.target.id === 'apCustomBuildersContainer' || Array.from(r.addedNodes).some(function(node){
          return node.nodeType === 1 && (node.id === 'apCustomBuildersContainer' || node.querySelector('#apCustomBuildersContainer'));
        });
      })) scheduleCatalog();
    }).observe(document.body, {childList:true, subtree:true});
    scheduleCatalog();
  }

  ready(boot);
})();
