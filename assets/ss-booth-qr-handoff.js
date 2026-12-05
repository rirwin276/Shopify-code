/* Public event hand-off. A visitor scans with their phone; the shared iPad
   never navigates to the real team-store builder. */
(function(){
  'use strict';
  var dialog=document.getElementById('sbrQrHandoff');
  if(!dialog)return;
  var qr=document.getElementById('sbrQrCode');
  var returnFocus=null;
  var made=false;
  var target=dialog.getAttribute('data-qr-url')||'https://stellasageco.com/pages/request-storefront-form';
  function makeQR(){
    if(made)return;
    if(typeof window.SSBoothQRCode==='function'){
      try{
        new window.SSBoothQRCode(qr,{text:target,width:244,height:244,useSVG:true,colorDark:'#142238',colorLight:'#ffffff',correctLevel:window.SSBoothQRCode.CorrectLevel.M});
        made=true;
      }catch(e){qr.textContent='Scan QR unavailable. Ask us to send you the signup link.';}
    }else{
      qr.textContent='Scan QR unavailable. Ask us to send you the signup link.';
    }
  }
  function open(){
    if(!document.documentElement.classList.contains('sbr-unlocked'))return;
    returnFocus=document.activeElement;
    dialog.hidden=false;
    document.documentElement.classList.add('sbr-qr-open');
    makeQR();
    var close=dialog.querySelector('.sbr-qr-x');
    if(close)close.focus();
  }
  function close(){
    if(dialog.hidden)return;
    dialog.hidden=true;
    document.documentElement.classList.remove('sbr-qr-open');
    if(returnFocus&&returnFocus.isConnected&&typeof returnFocus.focus==='function')returnFocus.focus();
  }
  document.querySelectorAll('[data-sbr-qr-open]').forEach(function(button){
    button.addEventListener('click',function(e){e.preventDefault();open();});
  });
  dialog.querySelectorAll('[data-sbr-qr-dismiss]').forEach(function(button){
    button.addEventListener('click',function(e){e.preventDefault();close();});
  });
  document.addEventListener('keydown',function(e){
    if(dialog.hidden)return;
    if(e.key==='Escape'){e.preventDefault();close();}
    if(e.key==='Tab'){
      var items=Array.from(dialog.querySelectorAll('button:not([disabled])'));
      if(!items.length)return;
      if(e.shiftKey&&document.activeElement===items[0]){e.preventDefault();items[items.length-1].focus();}
      else if(!e.shiftKey&&document.activeElement===items[items.length-1]){e.preventDefault();items[0].focus();}
    }
  });
  document.addEventListener('sbr:cover',close);
  // Return paths from a real product/admin page stay within kiosk mode.
  var params=new URLSearchParams(window.location.search);
  if(params.get('handoff')==='1'){
    params.delete('handoff');
    try{history.replaceState({},'',location.pathname+'?'+params.toString());}catch(_){}
    if(document.documentElement.classList.contains('sbr-unlocked'))open();
    else document.addEventListener('sbr:unlocked',open,{once:true});
  }
})();
