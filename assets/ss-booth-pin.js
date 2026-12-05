(function(){
  'use strict';
  var key='ss-vfw-booth-unlocked-2026';
  var form=document.getElementById('sbr-pin-form');
  var input=document.getElementById('sbr-pin');
  var error=document.getElementById('sbr-pin-error');
  function unlock(){document.documentElement.classList.add('sbr-unlocked');document.dispatchEvent(new Event('sbr:unlocked'));}
  try{if(sessionStorage.getItem(key)==='1')unlock();}catch(_){}
  if(!form||!input)return;
  form.addEventListener('submit',function(e){
    e.preventDefault();
    if(input.value.trim()==='5326'){
      try{
        sessionStorage.setItem(key,'1');
        sessionStorage.setItem('ss-vfw-booth-pin-2026',input.value.trim());
      }catch(_){}
      input.value='';error.hidden=true;unlock();
    }else{error.hidden=false;input.value='';input.focus();}
  });
  var search=document.querySelector('[data-sbr-filter]');
  if(search)search.addEventListener('input',function(){
    var query=(search.value||'').toLowerCase().trim();
    Array.prototype.forEach.call(document.querySelectorAll('[data-sbr-store]'),function(card){
      card.hidden=!!query&&card.getAttribute('data-sbr-store').indexOf(query)<0;
    });
  });
})();
