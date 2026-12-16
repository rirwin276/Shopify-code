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
