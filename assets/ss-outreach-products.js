/* Populate existing Shopify card, gallery and picker components from the private session. */
(function () {
  const demo = window.SSOutreach;
  if (!demo) return;
  const params = new URLSearchParams(location.search);
  const grid = document.querySelector('[data-ss-private-catalog]');
  const id = params.get('outreach_product');
  const currency = new Intl.NumberFormat('en-US', {style: 'currency', currency: 'USD'});

  function photo(node, url, title) {
    node.querySelectorAll('source').forEach(source => source.remove());
    node.querySelectorAll('img').forEach(image => {
      image.removeAttribute('srcset');
      image.removeAttribute('sizes');
      image.src = url;
      image.alt = title;
    });
  }

  function label(node, product) {
    node.querySelectorAll('[ref="productTitleLink"]').forEach(link => {
      (link.querySelector('p,h1,h2,h3') || link).textContent = product.title;
      link.href = demo.productUrl(product);
    });
    node.querySelectorAll('.ss-title').forEach(title => { title.textContent = title.title = product.title; });
    node.querySelectorAll('.price:not(.compare-at-price),.ss-price').forEach(price => {
      price.textContent = currency.format(product.price_cents / 100);
    });
  }

  async function cards() {
    if (location.pathname !== '/collections/' + demo.admin || !grid) return;
    const original = grid.querySelector('.product-grid__item:not([data-outreach-card])');
    if (!original) return;
    const products = demo.state.products.filter(product => !product.hidden);
    const countBadge = document.querySelector('[data-outreach-base-count]');
    if (countBadge) {
      const count = Number(countBadge.dataset.outreachBaseCount) + products.length;
      countBadge.textContent = count + (count === 1 ? ' item' : ' items');
    }
    // Start just the two card photos per product together, preserving display order.
    await Promise.all(products.flatMap(product => product.images.slice(0,2).map(demo.image)));
    const fragment = document.createDocumentFragment();
    for (const product of products) {
      const card = original.cloneNode(true);
      card.dataset.outreachCard = product.id;
      card.dataset.productId = product.id;
      card.dataset.ssPrice = product.price_cents;
      card.dataset.ssCategories = product.model === 'm2580' ? 'hoodies' : 'shirts';
      card.toggleAttribute('data-ss-pinned', !!product.pinned);
      card.classList.toggle('ss-pinned', !!product.pinned);
      card.removeAttribute('id');
      card.removeAttribute('hidden');
      card.removeAttribute('aria-hidden');
      card.querySelectorAll('[id]').forEach(node => node.removeAttribute('id'));
      // This card is a different product. Never inherit the original card's
      // color/side metadata, controls or preview state.
      card.querySelectorAll('[data-ss-card-media],.ss-side-toggle,.ss-includes-badge').forEach(node => node.remove());
      const shell=card.querySelector('.ss-card-shell');
      if(shell)shell.classList.remove('ss-show-other-side','ss-has-alt','ss-swatch-selected');
      card.querySelectorAll('.ss-card-image-hit').forEach(node => node.remove());
      const stage=card.querySelector('.ss-image-stage'),link=card.querySelector('a.ss-link-wrapper');
      if(stage){
        stage.removeAttribute('data-ss-side-ready');
        stage.removeAttribute('data-ss-image-touch');
        // Clones need their own links, never the source card's gesture handlers.
        if(link&&stage.parentElement!==link)link.prepend(stage);
      }
      card.querySelectorAll('variant-picker,swatches-variant-picker,quick-add-component,script,slideshow-controls,.product-card-badges').forEach(node => node.remove());
      card.querySelectorAll('a').forEach(link => { link.href = demo.productUrl(product); });
      photo(card, await demo.image(product.images[0]), product.title);
      const sizes = [...new Set(product.variants.map(variant => variant.size))];
      const sizeLabel = card.querySelector('.ss-sizes');
      if (sizeLabel) sizeLabel.textContent = sizes.length > 1 ? sizes[0]+'–'+sizes[sizes.length-1] : sizes[0];
      card.querySelector('.ss-card-shell')?.classList.remove('ss-swatch-selected');
      let swatches = card.querySelector('.ss-swatch-row');
      if (!swatches) { swatches=document.createElement('div');swatches.className='ss-swatch-row';card.querySelector('.ss-info-deck')?.append(swatches); }
      if (swatches) {
        swatches.removeAttribute('data-ss-interactive-swatches');
        const colors = demo.catalog.garments[product.model].mockups;
        swatches.replaceChildren(...product.colors.map(color => {
          const sample = colors.find(item => item.color_name === color);
          const swatch = document.createElement('span');
          swatch.className = 'ss-swatch';
          swatch.title = color;
          swatch.setAttribute('aria-label',color);
          swatch.setAttribute('role','img');
          if (sample && /^#[a-f0-9]{6}$/i.test(sample.color_hex)) swatch.style.backgroundColor = sample.color_hex;
          else { swatch.className='ss-swatch-more'; swatch.textContent=color; }
          return swatch;
        }));
      }
      const alt = card.querySelector('.ss-img-secondary');
      if (alt && product.images.length > 1) alt.src = await demo.image(product.images[1]);
      label(card, product);
      fragment.append(card);
    }
    grid.querySelectorAll('[data-outreach-card]').forEach(card => card.remove());
    original.before(fragment);
  }

  function replaceSeries(nodes, count, populate) {
    const first = nodes[0];
    if (!first) return;
    const next = document.createDocumentFragment();
    for (let index = 0; index < count; index++) {
      const copy = (nodes[index] || first).cloneNode(true);
      populate(copy, index);
      next.append(copy);
    }
    first.before(next);
    nodes.forEach(node => node.remove());
  }

  async function gallery(product) {
    const host = document.querySelector('media-gallery');
    if (!host) throw Error('The product gallery could not be opened.');
    const copy = host.cloneNode(true);
    const urls = await Promise.all(product.images.map(demo.image));
    replaceSeries([...copy.querySelectorAll('slideshow-slide')], urls.length, (slide, index) => {
      photo(slide, urls[index], product.title);
      slide.setAttribute('aria-hidden', String(index !== 0));
      slide.removeAttribute('hidden');
    });
    copy.querySelectorAll('slideshow-controls').forEach(controls => {
      const buttons = [...controls.querySelectorAll('button[on\\:click*="select"]')];
      replaceSeries(buttons, urls.length, (button, index) => {
        photo(button, urls[index], product.title);
        button.setAttribute('on:click', '/select/'+index);
        button.setAttribute('aria-selected', String(index === 0));
        button.setAttribute('aria-label', 'Product image '+(index+1));
      });
    });
    host.replaceWith(copy);
  }

  function sampleBack(product, picker, selected) {
    const conf=product.personalization;
    if(!conf?.enabled || !conf.bbox_pct)return;
    const samples=demo.catalog?.garments[product.model]?.mockups||[];
    const photoFor=color=>samples.find(s=>s.color_name===color)?.back_url;
    const root=document.createElement('section');
    root.className='ss-outreach-sample';
    root.setAttribute('data-ss-pers','');
    root.setAttribute('aria-label','Preview your name and number');
    const attr=(key,value)=>{if(value!=null)root.setAttribute('data-'+key.replaceAll('_','-'),String(value));};
    for(const key of ['font_family','font_weight','ink_fit','ink_stroke_ratio','name_stroke_min','name_stroke_cap',
      'color_hex','outline_color_hex','outline_ratio','color_pattern','camo_repeats','top_offset_pct','lift_pct','name_zone_pct',
      'name2_zone_pct','line_gap_pct','gap_pct','number_min_share'])attr(key,conf[key]);
    attr('font-style',conf.style);
    if(conf.color_tile)attr('color-tile',new URL(conf.color_tile,'https://printfulautomation-production.up.railway.app').href);
    for(const key of ['left','top','width','height'])attr('bbox-'+key,conf.bbox_pct[key]);
    attr('max-name',conf.max_name_len);attr('max-number',conf.max_number_len);
    attr('initial-color',selected.color);attr('mockup-image-url',photoFor(selected.color));
    root.innerHTML='<strong>Try a name and number</strong><p>Preview the back of your shirt. Your sample stays in this demo.</p>'+
      '<div><label>Name<input type="text" data-ss-pers-name autocomplete="off" placeholder="Name" value="EMMA"></label>'+
      '<label>Number<input type="text" data-ss-pers-number autocomplete="off" placeholder="07" value="7"></label></div>'+
      '<canvas data-ss-pers-canvas width="900" height="900" aria-label="Back of shirt with your sample lettering"></canvas>';
    root.querySelector('[data-ss-pers-name]').maxLength=conf.max_name_len||14;
    root.querySelector('[data-ss-pers-number]').maxLength=conf.max_number_len||3;
    picker.after(root);
    return color=>{
      const image=photoFor(color);
      root.hidden=!image;
      if(image)root.dispatchEvent(new CustomEvent('ss:sample-back',{detail:{image,color}}));
    };
  }

  function variants(product) {
    const picker = document.querySelector('variant-picker');
    if (!picker) throw Error('The garment options could not be opened.');
    const form = picker.querySelector('form');
    const field = form.querySelector('fieldset');
    const inputLabel = field && field.querySelector('label');
    if (!inputLabel) throw Error('The garment options could not be opened.');
    form.dataset.outreachOptions = '';
    const selected = {color:product.variants[0].color, size:product.variants[0].size};
    const groups = ['color','size'].map(key => {
      const group = document.createElement('fieldset');
      group.className = 'variant-option variant-option--buttons';
      const legend = document.createElement('legend');
      legend.textContent = key === 'color' ? 'Color' : 'Size';
      group.append(legend);
      for (const value of new Set(product.variants.map(item => item[key]))) {
        const option = document.createElement('label');
        option.className = 'variant-option__button-label';
        const radio = document.createElement('input');
        radio.type = 'radio'; radio.name = 'outreach-'+key; radio.value = value;
        radio.checked = value === selected[key];
        const name = document.createElement('span');
        name.className = 'variant-option__button-label__text'; name.textContent = value;
        option.append(radio, name); group.append(option);
      }
      return group;
    });
    form.replaceChildren(...groups);
    const changePreview=sampleBack(product,picker,selected);
    function syncSizes() {
      const available = product.variants.filter(v => v.color === selected.color).map(v => v.size);
      if (!available.includes(selected.size)) selected.size = available[0];
      groups[1].querySelectorAll('input').forEach(radio => {
        radio.disabled = !available.includes(radio.value);
        radio.checked = radio.value === selected.size;
      });
    }
    syncSizes();
    const offered = new Set(product.variants.map(v => v.size));
    document.querySelectorAll('#MainContent table').forEach(table => {
      if (table.rows[0]?.cells[0]?.textContent.trim().toLowerCase() !== 'size') return;
      Array.from(table.rows).slice(1).forEach(row => {
        row.hidden = !offered.has(row.cells[0]?.textContent.trim());
      });
    });
    const sizes = [...offered].join(', ');
    document.querySelectorAll('#MainContent p, #MainContent li').forEach(line => {
      if (/^available sizes\s*:/i.test(line.textContent.trim()) && !line.querySelector('p,li')) {
        const walker = document.createTreeWalker(line, NodeFilter.SHOW_TEXT);
        let node;
        while ((node = walker.nextNode())) {
          if (/^\s*available sizes\s*:/i.test(node.textContent)) {
            const range = document.createRange();
            range.setStart(node, node.textContent.indexOf(':') + 1);
            range.setEnd(line, line.childNodes.length);
            range.deleteContents();
            line.append(' ' + sizes);
            break;
          }
        }
      }
    });
    picker.addEventListener('change', event => {
      event.stopImmediatePropagation();
      const key = event.target.name.replace('outreach-','');
      selected[key] = event.target.value;
      syncSizes();
      const variant = product.variants.find(v => v.color === selected.color && v.size === selected.size);
      const price = document.querySelector('product-price .price');
      if (price) price.textContent = variant ? currency.format(variant.price_cents/100) : 'Unavailable';
      if (key === 'color') {
        if(changePreview)changePreview(selected.color);
        const media = product.gallery.find(item => item.color === selected.color);
        const index = media ? product.images.indexOf(media.image) : -1;
        if (index >= 0) document.querySelector('media-gallery slideshow-component')?.select(index);
      }
    }, true);
  }

  demo.ready.then(async () => {
    if (id) {
      const product = demo.state.products.find(item => item.id === id);
      if (!product) throw Error('This product is unavailable in your demo.');
      await gallery(product);
      variants(product);
      label(document.querySelector('#MainContent'), product);
      document.title = product.title + ' | Stella & Sage';
      document.documentElement.classList.remove('ss-outreach-private-product');
    } else if (grid) {
      let revision;
      async function update() {
        const next = JSON.stringify(demo.state.products);
        if (revision === next) return;
        await cards(); revision = next;
      }
      await update();
      document.addEventListener('ss:outreach-state', () => update().catch(error => demo.show('Your products', error.message)));
    }
  }).catch(error => demo.show('Your demo product', error.message));
})();
