/* Uses the actual Admin Powers renderer; only data and writes are private. */
(function(){
  'use strict';
  var demo=window.SSOutreach;if(!demo)return;
  var latest='', busy=false;
  async function products(){
    if(!demo.renderProducts)return;
    var originals=demo.catalog.stores.find(function(s){return s.handle===demo.admin;}).products;
    var all=demo.state.products.concat(originals);
    var rows=await Promise.all(all.map(async function(p){
      var own=p.id.indexOf('original-')!==0;
      var tags=own?['pro-builder','pro-shirt',p.model+'_front']:[];
      if(p.pinned)tags.push('pinned--'+demo.admin);
      if(p.personalization&&p.personalization.enabled)tags.push('personalized-back');
      return {id:p.id,handle:p.id,title:p.title,hidden:!!p.hidden,tags:tags,featured_image:own?await demo.image(p.images[0]):p.images[0].url};
    }));
    demo.renderProducts(rows);
    document.querySelectorAll('#apProductsAllContainer .ap-product-row').forEach(function(row){
      var p=all.find(function(item){return item.id===row.dataset.productHandle;});
      var title=row.querySelector('.ap-product-title');
      if(title&&p){var link=demo.element('a',title.textContent,title.className);link.href=demo.productUrl(p);title.replaceWith(link);}
    });
    var status=document.getElementById('apStatusProducts');
    var running=demo.state.jobs.filter(function(j){return j.state==='queued'||j.state==='running';}).length;
    var failed=demo.state.jobs.filter(function(j){return j.state==='failed';}).length;
    if(status)status.textContent=running?'Creating '+running+' product'+(running===1?'':'s')+'… You can keep exploring.':failed?'A product build did not finish. Try Add Products again.':demo.state.products.length?demo.state.products.length+' custom product'+(demo.state.products.length===1?'':'s')+' saved in your private demo until midnight Pacific.':'';
  }
  demo.manageProduct=async function(action,id){
    await demo.ready;
    var p=demo.state.products.find(function(p){return p.id===id;});
    if(!p)return demo.restricted();
    if(busy)return;busy=true;
    try{
      if(action==='delete'){
        if(!confirm('Delete this product from your private demo?'))return;
        await demo.api('products/'+id,{method:'DELETE'});
      }else{
        var change={hidden:!!p.hidden,pinned:!!p.pinned};
        if(action==='hide')change.hidden=!p.hidden;else if(action==='pin')change.pinned=!p.pinned;else return demo.restricted();
        await demo.api('products/'+id,{method:'PATCH',body:JSON.stringify(change)});
      }
      await demo.refresh();latest='';await render();
    }catch(error){demo.show('Please try again',error.message);}finally{busy=false;}
  };
  async function render(){
    var signature=JSON.stringify([demo.state.products,demo.state.jobs]);if(!demo.renderProducts||signature===latest)return;await products();latest=signature;
  }
  demo.ready.then(function(){
    render();document.addEventListener('ss:outreach-state',render);
    // No messages/member records are requested for the demo. The same tabs and
    // controls remain; actions explain availability without modifying stores.
    var messages=document.getElementById('apTabBtnMessages');
    if(messages)messages.addEventListener('click',demo.restricted);
  }).catch(function(){});
})();
