/* The native dashboard renders the demo memberships in Liquid. */
(function(){
  var demo=window.SSOutreach;if(!demo)return;
  demo.ready.then(function(){
    document.querySelectorAll('.ss-clickrow[data-href]').forEach(function(card){
      function open(event){if(event.target.closest('a,button,input,select'))return;location.assign(demo.url(card.dataset.href));}
      card.addEventListener('click',open);
      card.addEventListener('keydown',function(event){if(event.target===card&&(event.key==='Enter'||event.key===' ')){event.preventDefault();location.assign(demo.url(card.dataset.href));}});
    });
    var search=document.querySelector('[data-ss-store-search]');
    if(search)search.addEventListener('input',function(){var term=search.value.toLowerCase();document.querySelectorAll('.ss-store-card[data-ss-name]').forEach(function(card){card.hidden=card.dataset.ssName.toLowerCase().indexOf(term)===-1;});});
  }).catch(function(){});
})();
