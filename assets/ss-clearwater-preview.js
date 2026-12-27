// Signed-in, opt-in Clearwater preview only. Never change a saved profile,
// variant selection, item URL, or purchase data.
(()=>{
  const config=document.querySelector('#ss-clearwater-proof'),shop=document.querySelector('#ss-shopping');
  if(!config||!shop||shop.dataset.owner==='demo'||shop.dataset.team!=='clearwater-sharks-3978'||
     new URLSearchParams(location.search).get('player_preview')!=='1')return;
  const key='ss-shop:1:'+shop.dataset.owner+':';
  let sample=true;
  function selected(){
    try{
      const list=JSON.parse(localStorage.getItem(key+'family')||'[]');
      const index=localStorage.getItem(key+'shoppingFor')??sessionStorage.getItem(key+'shoppingFor')??(list.length===1?'0':null);
      if(index==='-1')return null;
      const p=index!==null&&list[Number(index)];
      return p||(sample?{name:'SAMPLE',number:'07'}:null);
    }catch{return null}
  }
  const card=document.querySelector('.ss-private-catalog .ss-card-shell[data-product-id="'+config.dataset.product+'"]');
  if(!card)return;
  card.id='player-preview';
  const ready=()=>{
    const toggle=card.querySelector('.ss-side-toggle'),back=card.querySelector('.ss-img-secondary');
    if(!toggle||toggle.hidden||!back)return false;
    const widget=config.content.firstElementChild.cloneNode(true);
    const name=widget.querySelector('[data-ss-pers-name]'),number=widget.querySelector('[data-ss-pers-number]');
    const canvas=widget.querySelector('canvas');
    const style=document.createElement('style');
    style.textContent='.ss-player-proof{position:absolute;inset:0;z-index:3;pointer-events:none;display:none}.ss-show-other-side .ss-player-proof[data-photo=ready]:not([hidden]){display:block}.ss-player-proof canvas{display:block;width:100%;height:100%;object-fit:contain}';
    document.head.append(style);
    // Store gallery images already contain NAME/00. Use the model's clean
    // backs at card resolution, keyed by the verified media color.
    const blanks={
      navy:'https://cdn.shopify.com/s/files/1/0798/2055/4490/files/cc1717-back-navy.png?v=1780467923&width=540',
      denim:'https://cdn.shopify.com/s/files/1/0798/2055/4490/files/cc1717-back-denim.png?v=1780467097&width=540'
    };
    function refresh(){
      const p=selected();
      widget.hidden=true;
      if(!p||!back.src||toggle.hidden)return;
      const n=String(p.name||'').trim(),num=String(p.number||'').trim();
      if(!(n||num)||n.length>name.maxLength||num.length>number.maxLength||/[^a-z '.-]/i.test(n)||/[^0-9/-]/.test(num))return;
      name.value=n;number.value=num;
      canvas.setAttribute('aria-label','Back preview · '+[n,num].filter(Boolean).join(' '));
      const media=Array.from(card.querySelectorAll('[data-ss-media-src]')).find(el=>
        new URL(el.dataset.ssMediaSrc,document.baseURI).pathname===new URL(back.src).pathname);
      const image=blanks[media?.dataset.ssMediaAlt?.match(/^Back view: (Navy|Denim)$/i)?.[1].toLowerCase()];
      if(!image)return;
      if(widget.dataset.mockupImageUrl!==image){
        widget.dataset.mockupImageUrl=image;
        widget.dataset.photo='loading';
        if(widget.dataset.ssPersReady)widget.dispatchEvent(new CustomEvent('ss:sample-back',{detail:{image,color:''}}));
      }
      if(widget.dataset.ssPersReady)name.dispatchEvent(new Event('input'));
      widget.hidden=false;
    }
    refresh();
    back.parentElement.append(widget);
    new MutationObserver(()=>{
      if(widget.dataset.photo==='ready'&&!widget.hidden&&!card.classList.contains('ss-show-other-side')&&!toggle.hidden)toggle.click();
    }).observe(widget,{attributes:true,attributeFilter:['data-photo']});
    new MutationObserver(refresh).observe(back,{attributes:true,attributeFilter:['src']});
    window.addEventListener('ss:profiles-updated',()=>{sample=false;refresh()});
    window.addEventListener('pageshow',refresh);
    if(!document.querySelector('script[src*="ss-tote-personalize.js"]')){
      const script=document.createElement('script');script.src=config.dataset.renderer;document.head.append(script);
    }
    return true;
  };
  const watch=new IntersectionObserver(entries=>{
    if(!entries.some(e=>e.isIntersecting))return;
    watch.disconnect();
    if(!ready()){
      const mo=new MutationObserver(()=>{if(ready())mo.disconnect()});
      mo.observe(card,{childList:true,subtree:true,attributes:true,attributeFilter:['hidden']});
      setTimeout(()=>mo.disconnect(),10000);
    }
  },{rootMargin:'220px'});
  watch.observe(card);
})();
