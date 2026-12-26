/* Keep the publisher's actual chart and units. Native variant changes replace
   the picker, so resolve both trigger and current size at the time of use. */
(() => {
  if (!window.HTMLDialogElement?.prototype.showModal || document.documentElement.classList.contains('ss-fit-ready')) return;
  document.documentElement.classList.add('ss-fit-ready');

  function chartSources(description) {
    if (!description) return [];
    const charts = Array.from(description.querySelectorAll('[data-stella-size-chart]'));
    if (charts.length) return charts;
    return Array.from(description.querySelectorAll('table')).filter(table =>
      /size|chest|length|waist|width|height|bust|hips|circumference/i.test(table.textContent)
    );
  }

  function showFit(root) {
    const dialog = root.querySelector('.ss-fit-dialog');
    if (!dialog || dialog.open) return;
    const content = dialog.querySelector('[data-ss-fit-content]');
    const description = root.querySelector('[data-ss-description]');
    const selected = root.querySelector('[data-ss-sizes] input:checked')?.value.trim().toLowerCase();
    content.replaceChildren();

    for (const source of chartSources(description)) {
      const chart = source.cloneNode(true);
      // A legacy table can have a separate title containing its units.
      if (source.matches('table') && source.previousElementSibling?.matches('h2,h3,h4,strong')) {
        const title = document.createElement('h3');
        title.textContent = source.previousElementSibling.textContent;
        content.append(title);
      }
      chart.removeAttribute('id');
      chart.querySelectorAll('[id]').forEach(node => node.removeAttribute('id'));
      chart.querySelectorAll('script,iframe,form').forEach(node => node.remove());
      chart.querySelectorAll('tbody tr').forEach(row => {
        const first = row.cells[0];
        if (selected && first?.textContent.trim().toLowerCase() === selected) {
          row.classList.add('ss-fit-choice');
          row.setAttribute('aria-current', 'true');
        }
      });
      content.append(chart);
    }

    if (!content.childElementCount) {
      const guide = Array.from(description?.querySelectorAll('a[href]') || []).find(link =>
        /size (chart|guide)|sizing/i.test(link.textContent)
      );
      if (guide) content.append(guide.cloneNode(true));
      else content.textContent = 'This item has no published size chart. Check the fit notes in the product details. Sizes may differ between brands and between youth and adult styles.';
    }
    dialog.showModal();
    dialog.scrollTop = 0;
  }

  document.addEventListener('click', event => {
    if (!(event.target instanceof Element)) return;
    const root = event.target.closest('.ss-pdp');
    if (!root) return;
    if (event.target.closest('[data-ss-open-fit]')) showFit(root);
    if (event.target.closest('[data-ss-close-fit]')) event.target.closest('dialog')?.close();
    if (event.target.matches('.ss-fit-dialog')) {
      const box = event.target.getBoundingClientRect();
      if (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom) {
        event.target.close();
      }
    }
  });
})();

// Summarize only claims in this item's published copy. Keep the size chart
// and full material notes available in the original disclosure below.
(()=>{
  const root=document.querySelector('.ss-pdp'),description=root?.querySelector('[data-ss-description]');
  const details=description?.closest('details');
  if(!details||root.querySelector('.ss-material-card'))return;
  const copy=description.textContent.split(/size guide|size chart|how to measure/i)[0].replace(/\s+/g,' ').toLowerCase();
  const printing=description.textContent.toLowerCase();
  const facts=[];
  const pick=(title,options)=>{
    const match=options.find(([re])=>re.test(copy));
    if(match)facts.push([title,match[1]]);
  };
  pick('Feel',[[/brushed fleece/,'Brushed fleece'],[/soft.{0,25}fleece|cozy fleece/,'Soft fleece'],[/exceptionally soft/,'Extra soft'],[/soft, lived-in color/,'Soft'],[/lived-in feel|broken-in feel/,'Lived-in'],[/soft.{0,25}tri-blend/,'Soft tri-blend'],[/cotton.feel/,'Cotton feel'],[/soft\b/,'Soft'],[/structured/,'Structured'],[/smooth/,'Smooth']]);
  const weight=copy.match(/\b(\d{1,2}(?:\.\d+)?)\s*oz\b/);
  if(weight&&/fabric|weight|cotton|jersey|fleece/.test(copy))facts.push(['Fabric weight',weight[1]+' oz']);
  else pick('Weight',[[/heavyweight/,'Heavy'],[/midweight/,'Midweight'],[/lightweight/,'Light']]);
  pick('Fit',[[/relaxed(?: unisex| fit|-fit)/,'Relaxed'],[/classic youth fit/,'Classic youth'],[/regular[ -]fit/,'Regular'],[/form[ -]fitting|fitted look/,'Fitted'],[/slim[ -]fit/,'Slim'],[/classic[ -]fit/,'Classic'],[/oversized fit/,'Oversized'],[/retail fit/,'Retail']]);
  pick('Stretch',[[/(four|4)[ -]way stretch/,'Four-way'],[/(two|2)[ -]way stretch/,'Two-way'],[/non[ -]stretch|no stretch/,'None'],[/stretchy|for stretch|fabric stretches|stretch fabric/,'Flexible'],[/flexible/,'Flexible']]);
  if(root.querySelector('.ss-aop-buyer,ss-hoodie-spin')||/all[ -]over print|printed (?:on fabric |as separate panels |on the leg panels )?before (?:cutting|sewing|the trunks|the shirt is sewn)/.test(printing))facts.push(['Print','All-over']);
  else if(/dtflex/.test(printing))facts.push(['Print','DTF Flex']);
  else if(/direct.to.film|\bdtf\b/.test(printing))facts.push(['Print','Direct to film']);
  else if(/direct.to.garment|\bdtg\b/.test(printing))facts.push(['Print','Direct to garment']);
  else if(/sublimation/.test(printing))facts.push(['Print','Sublimation']);
  if(facts.length<2)return;
  const card=document.createElement('dl');
  card.className='ss-material-card';card.setAttribute('aria-label','Fabric, fit and printing');
  for(const [key,value] of facts){
    const cell=document.createElement('div'),term=document.createElement('dt'),def=document.createElement('dd');
    term.textContent=key;def.textContent=value;cell.append(term,def);card.append(cell);
  }
  details.before(card);
})();
