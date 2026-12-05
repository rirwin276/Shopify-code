(function(){
  'use strict';
  var c=window.SSAP||{};
  if(!c.isBoothDemo||c.shopHandle!=='vfw-christmas-vendor-market-3978')return;
  function init(){
    var panel=document.querySelector('.ap-main-card');
    if(!panel||document.getElementById('ssVfwAdminGuide'))return;
    var guide=document.createElement('aside');
    guide.id='ssVfwAdminGuide';
    guide.className='ss-vfw-admin-guide';
    guide.setAttribute('aria-label','Admin Powers guidance');
    var header=document.createElement('strong');
    header.textContent='Try Admin Powers — your real team-store dashboard';
    var copy=document.createElement('p');
    copy.textContent='Choose a stop below, or explore freely. The booth protects checkout, store sleep and deletion.';
    var actions=document.createElement('div');actions.className='ss-vfw-admin-guide-actions';
    [
      {id:'apTabBtnProducts',label:'1 · Browse products'},
      {id:'apTabBtnAddProducts',label:'2 · Explore Pro Builder'},
      {id:'apTabBtnSettings',label:'3 · Try store appearance'}
    ].forEach(function(item){
      var b=document.createElement('button');b.type='button';b.textContent=item.label;
      b.addEventListener('click',function(){
        var target=document.getElementById(item.id);
        if(target){target.click();target.scrollIntoView({block:'nearest',behavior:'smooth'});}
      });
      actions.appendChild(b);
    });
    var close=document.createElement('button');close.type='button';
    close.className='ss-vfw-admin-guide-close';close.textContent='Explore on my own ×';
    close.addEventListener('click',function(){guide.remove();});
    guide.append(header,copy,actions,close);
    panel.parentNode.insertBefore(guide,panel);
  }
  var css=document.createElement('style');
  css.textContent='.ss-vfw-admin-guide{margin:10px 0 18px;padding:18px 20px;border-radius:16px;background:#f7f2e6;border:1px solid #d5c39d;color:#1d3546}'+
    '.ss-vfw-admin-guide strong{font-size:18px}'+
    '.ss-vfw-admin-guide p{font-size:13px;line-height:1.6;margin:9px 0 14px;color:#5f6c77}'+
    '.ss-vfw-admin-guide-actions{display:flex;flex-wrap:wrap;gap:8px}'+
    '.ss-vfw-admin-guide-actions button{min-height:44px;border-radius:9px;padding:9px 12px;border:1px solid #b6a682;background:white;color:#1d3546;font-size:12px;font-weight:800;cursor:pointer}'+
    '.ss-vfw-admin-guide-close{border:0;background:transparent;color:#6e614b;font-weight:800;font-size:12px;min-height:42px;margin-top:7px;cursor:pointer}';
  document.head.appendChild(css);
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();
