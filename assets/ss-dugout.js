(() => {
  'use strict';
  const one = (s, el = document) => el.querySelector(s);
  const all = (s, el = document) => [...el.querySelectorAll(s)];
  for (const stage of all('[data-inning]')) {
    const play = () => {
      stage.classList.remove('dug-live');
      void stage.offsetWidth;
      stage.classList.add('dug-live');
    };
    play();
    one('.dug-replay',stage)?.addEventListener('click',play);
  }
  const grid = one('.dug-grid');
  if (grid) {
    const tiles = all('.dug-tile',grid);
    const filters = all('[data-cat]',one('.dug-filters'));
    const select = one('[data-sort]');
    let active = 'all';
    const matches = (el,category) => category === 'all' || el.dataset.category.split(' ').includes(category);
    const update = () => {
      let seen = 0;
      const score = tile => select.value === 'rank' ? +tile.dataset.rank : +tile.dataset.price*(select.value === 'low'?1:-1);
      [...tiles].sort((a,b)=>score(a)-score(b)).forEach(tile=>{
        tile.hidden = !matches(tile,active);
        if (!tile.hidden) seen++;
        grid.append(tile);
      });
      filters.forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.cat===active)));
      one('.dug-count').textContent = seen+' items';
      try { sessionStorage.setItem('dug-view:'+location.pathname,JSON.stringify([active,select.value])); } catch {}
    };
    for (const button of filters) {
      button.hidden = !tiles.some(tile=>matches(tile,button.dataset.cat));
      button.addEventListener('click',()=>{active=button.dataset.cat; update()});
    }
    try {
      const [previous,sort] = JSON.parse(sessionStorage.getItem('dug-view:'+location.pathname)||'[]');
      if (filters.some(b=>!b.hidden&&b.dataset.cat===previous)) active=previous;
      if (['rank','high','low'].includes(sort)) select.value=sort;
    } catch {}
    select.addEventListener('change',update);
    update();
  }
  const bag=one('[data-bag]');
  if (!bag) return;
  const key='field-bag:v1:'+bag.dataset.bag;
  const price=cents=>new Intl.NumberFormat('en-US',{style:'currency',currency:'USD'}).format(cents/100);
  let items=[];
  const read=()=>{
    try {
      const data=JSON.parse(sessionStorage.getItem(key)||'[]');
      if(Array.isArray(data)) items=data.filter(row=>row && Number.isInteger(row.qty)&&row.qty>=1&&Number.isInteger(row.price));
    } catch {}
  };
  const append=(parent,tag,text)=>{
    const node=document.createElement(tag);
    node.textContent=text;
    parent.append(node);
    return node;
  };
  const save=()=>{
    try { sessionStorage.setItem(key,JSON.stringify(items)); } catch {}
    draw();
  };
  function draw(){
    const rows=one('[data-bag-lines]',bag);
    rows.replaceChildren();
    one('[data-count]').textContent=items.reduce((sum,e)=>sum+e.qty,0);
    items.forEach((entry,i)=>{
      const row=append(rows,'div','');
      row.className='dug-line';
      const left=append(row,'div','');
      append(left,'strong',entry.title);
      append(left,'small',entry.variant);
      if(entry.details) append(left,'small',entry.details);
      for (const [label,diff] of [['−',-1],['+',1],['Remove',0]]) {
        if(diff===1) append(left,'span',entry.qty+' ');
        const button=append(left,'button',label);
        button.type='button';
        button.setAttribute('aria-label',(diff===1?'Increase':diff===-1?'Decrease':'Remove')+' '+entry.title);
        button.onclick=()=>{
          if (!diff || entry.qty+diff<1) items.splice(i,1);
          else entry.qty=Math.min(99,entry.qty+diff);
          save();
          (rows.children[i]?.querySelector('button')||one('[data-bag-close]',bag)).focus();
        };
      }
      append(row,'b',price(entry.qty*entry.price));
    });
    one('[data-bag-total]',bag).textContent=items.length?'Sample subtotal  '+price(items.reduce((s,e)=>s+e.qty*e.price,0)):'Your demo bag is empty.';
  }
  const refresh=()=>{read();draw()};
  refresh();
  window.addEventListener('pageshow',refresh);
  one('[data-bag-open]').onclick=()=>bag.showModal();
  one('[data-bag-close]',bag).onclick=()=>bag.close();
  one('[data-continue]',bag).onclick=()=>bag.close();
  bag.addEventListener('click',e=>{if(e.target===bag)bag.close()});
  document.addEventListener('click',e=>{
    const add=e.target.closest('[data-sample-add]');
    if (!add) return;
    e.preventDefault();
    const form=add.closest('form');
    const info=one('[data-sample-info]',form);
    const id=one('input[name="id"]',form)?.value;
    const variant=JSON.parse(one('[data-dug-variants]',form).textContent).find(v=>v.id===id);
    if(!variant?.ok){info.textContent='Choose an available size and color.';return}
    const fields=all('input[name^="properties["]',form).filter(el=>['text','tel','number'].includes(el.type)&&el.value.trim()&&!el.disabled&&!el.closest('[hidden],.ss-pers-hidden'));
    for(const f of fields) if(!f.reportValidity()) return;
    const details=fields.map(f=>f.name.slice(11,-1)+' '+f.value.trim()).join(' · ');
    const qty=Math.min(99,Math.max(1,parseInt(one('input[name="quantity"]',form)?.value,10)||1));
    const current=items.find(row=>row.id===id&&row.details===details);
    if(current)current.qty=Math.min(current.qty+qty,99);
    else items.push({id,qty,details,title:one('.ss-gear-heading h1')?.textContent.trim()||document.title,variant:variant.name,price:variant.price});
    info.textContent='';
    save();
    bag.showModal();
  });
})();
