(()=>{
 const dialog=document.querySelector('#ss-sport-gear');
 if(!dialog)return;
 document.body.append(dialog);
 const get=q=>dialog.querySelector(q), sport=get('select'), status=get('[role=status]'), search=get('input');
 const endpoint='/apps/ss/relay/admin/sport-gear';
 let rows=[],generation=0,busy=false;
 const label=()=>sport.selectedOptions[0].text;
 async function request(url,opts={}){
  const res=await fetch(url,{cache:'no-store',credentials:'same-origin',...opts});
  const body=await res.json().catch(()=>({error:'Sport Gear did not load. Refresh to try again.'}));
  if(!res.ok||body.error)throw Error(body.error||'Refresh and try again.');
  return body;
 }
 function draw(){
  const shared=get('[data-live]'),ready=get('[data-ready]');
  shared.replaceChildren();ready.replaceChildren();
  get('[data-live-title]').textContent='More '+label()+' Gear';
  for(const item of rows){
   const active=item.source===sport.value;
   if(!active && !item.title.toLowerCase().includes(search.value.trim().toLowerCase()))continue;
   const card=document.createElement('article'),img=new Image(),a=document.createElement('a'),btn=document.createElement('button');
   img.loading='lazy';img.alt=item.title;img.src=item.image;
   a.href=item.url;a.textContent=item.title+' · $'+item.price;a.target='_blank';a.rel='noopener';
   btn.type='button';btn.disabled=!!item.saved;btn.textContent=active?'Remove from sport':'Publish to '+label();
   btn.onclick=async()=>{
    if(busy)return;
    const action=active?'Remove this product from all '+label()+' categories? The product will be kept.':'Move this design to all enabled '+label()+' stores? Check that it has no team branding. It will leave Stella & Sage’s All Gear.';
    if(!confirm(item.title+'\n\n'+action))return;
    busy=true;sport.disabled=true;btn.disabled=true;status.textContent='Saving…';
    try{
     await request(endpoint,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({id:item.id,version:item.version,source:item.source,target:active?'house':sport.value})});
     rows=rows.filter(x=>x!==item);
     if(!active)rows.unshift({...item,source:sport.value,saved:true});
     draw();status.textContent='Saved. Refresh in a moment for Shopify’s updated list.';dialog.scrollTop=0;
    }catch(e){status.textContent=e.message;dialog.scrollTop=0;btn.disabled=false}
    finally{sport.disabled=false;busy=false}
   };
   card.append(img,a,btn);(active?shared:ready).append(card);
  }
  if(!shared.children.length)shared.textContent='No shared designs for this sport yet.';
 }
 async function refresh(){
  if(busy)return;
  const id=++generation;rows=[];draw();status.textContent='Loading products…';
  try{
   let after='';
   do{
    const data=await request(endpoint+'?'+new URLSearchParams(after?{sport:sport.value,after}:{sport:sport.value}));
    if(generation!==id)return;
    rows.push(...data.items);after=data.next;
   }while(after);
   draw();status.textContent='Only stores with this category enabled will show shared designs.';
  }catch(e){if(generation===id)status.textContent=e.message}
 }
 const products=get('[data-products]');
 function setDestination(){
  const url=new URL(products.href);
  url.searchParams.set('sport_gear',sport.value);
  products.href=url.href;
  try{sessionStorage.setItem('ss-sport-gear',sport.value)}catch{}
 }
 let selected=new URL(location.href).searchParams.get('sport_gear');
 try{selected=selected||sessionStorage.getItem('ss-sport-gear')}catch{}
 if([...sport.options].some(o=>o.value===selected))sport.value=selected;
 setDestination();
 document.querySelector('[data-choose-sport]')?.addEventListener('click',()=>setTimeout(()=>sport.focus(),100));
 addEventListener('pageshow',e=>{if(e.persisted&&dialog.open)refresh()});
 function open(){if(location.hash==='#sport-gear'&&!dialog.open){dialog.showModal();refresh()}}
 sport.onchange=()=>{search.value='';setDestination();refresh()};
 search.oninput=draw;get('[data-refresh]').onclick=refresh;get('[data-close]').onclick=()=>dialog.close();
 dialog.onclose=()=>{if(location.hash==='#sport-gear')history.replaceState(null,'',location.pathname+location.search)};
 addEventListener('hashchange',open);open();
})();