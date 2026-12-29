// Warm only public versioned shared resources. Never request an editor, a
// customer's uploaded artwork or a signed URL before an explicit action.
(()=>{
  const net=navigator.connection;
  if(net?.saveData||/2g|3g/.test(net?.effectiveType||''))return;
  const origin='https://printfulautomation-production.up.railway.app/pro-builder-assets/common/';
  const path='/apps/ss/admin/product-lab/all-over-bag/';
  const seen=new Set();
  function hint(url){
    if(document.hidden||seen.has(url)||seen.size>=12)return;
    const l=document.createElement('link');
    l.rel='prefetch';l.href=url;l.fetchPriority='low';
    seen.add(url);document.head.append(l);
  }
  function common(){
    ['pro_editor_shared.css','pro_editor_shared.js','center_gap_preview.js'].forEach(f=>hint(origin+f));
  }
  if(window.requestIdleCallback)requestIdleCallback(common,{timeout:1800});else setTimeout(common,700);
  const models={458:'beanie',545:'headband',189:'leggings',322:'kidsleggings',395:'blanket',1426:'blanket',711:'blanket',332:'longshorts',571:'trunks',262:'bag'};
  let timer;
  function warm(e){
    const card=e.target.closest('[data-catalog-model],[data-ss-builder-id]');
    if(!card||card.contains(e.relatedTarget))return;
    clearTimeout(timer);
    const model=card.dataset.catalogModel||card.dataset.ssBuilderId||'';
    if(!/^aop\d+$/.test(model))return common();
    const id=model.slice(3);
    function begin(){
      if(document.hidden)return;
      const small=models[id];
      const urls=[small==='blanket'?'bag.js?v=blankets-2':'bag.js?v=forms-1',small==='blanket'?'hoodie-quick.js?v=blankets-2':'hoodie-quick.js?v=forms-3','three388.js?v=40',
        small?'panel-form.js?v=3':'hoodie388.js?v=forms-1',
        small?'form-'+small+'.bin?v='+([189,322,332,571].includes(+id)?2:1):id==='388'?'hoodie388.bin?v=40':'tee257.bin?v=3'];
      urls.forEach(f=>hint(path+f));
    }
    if(e.type==='pointerover')timer=setTimeout(begin,170);else begin();
  }
  for(const event of ['pointerover','focusin','pointerdown'])document.addEventListener(event,warm,{passive:true});
  document.addEventListener('pointerout',e=>{
    const c=e.target.closest('[data-catalog-model],[data-ss-builder-id]');
    if(c&&!c.contains(e.relatedTarget))clearTimeout(timer);
  });
})();
