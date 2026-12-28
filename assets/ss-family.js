// Device-only, signed-in profile preferences. Values only enter an order via
// the existing form after an explicit selection. No profile metadata is sent.
export function openProfiles({el,btn,modal,toast,get,put,familyKey,pdp,seed,localArea,group,choose,selected}){
  const {body,dialog}=modal('Personalization');
  const stored=get(familyKey,[]);
  let profiles=Array.isArray(stored)?stored.filter(p=>p&&typeof p.name==='string').map(p=>({
    label:String(p.label||p.name),name:p.name,number:String(p.number??'')
  })):[];
  if(profiles.length&&stored.some(p=>p&&('fit' in Object(p)||'shirt' in Object(p)||'hoodie' in Object(p))))put(familyKey,profiles);
  const note='Your selection fills compatible products automatically. Saved only in this browser for your account.';
  function save(next,index){
    if(!put(familyKey,next))return false;
    profiles=next;return choose(index);
  }
  function list(){
    body.replaceChildren(el('p','gear-copy',localArea?'Apply a saved name to this print area.':pdp?'Choose a saved name to fill this item.':'Choose a name to use on personalized products.'));
    if(!profiles.length)body.firstChild.textContent='Save a name, a number, or both.';
    if(group){
      const order=groupEditor({el,btn,body,dialog,pdp,profiles,list,...group});
      if(order)body.prepend(btn('Order for multiple people','gear-primary gear-multiple',order));
    }
    for(const p of profiles){
      const row=el('div','gear-row'),item=el('div','gear-person');
      const title=[p.name,p.number&&'#'+p.number].filter(Boolean).join(' · ');
      item.append(el('strong','',p.label||title));
      if(p.label&&p.label!==title)item.append(el('small','',title));
      row.append(item,btn('Edit','gear-link',()=>edit(p)));
      const index=profiles.indexOf(p);
      row.append(btn(selected()===String(index)?'Apply again':'Use','gear-small',()=>{if(choose(index))dialog.close()}));
      body.append(row);
    }
    if(selected()!==null)body.append(btn('Turn off autofill','gear-link',()=>{if(choose(-1))dialog.close()}));
    body.append(btn('＋ Save a new name','gear-primary',()=>edit()),el('small','gear-note',note));
  }
  function edit(p){
    const form=el('form','gear-edit');form.autocomplete='off';
    function field(title,k,max){
      const label=el('label','gear-field',title),input=el('input','');
      input.autocomplete='off';input.maxLength=max;
      input.value=(p||seed)?.[k]||'';
      label.append(input);form.append(label);return input;
    }
    form.append(el('p','gear-copy','Enter a print name, a number, or both.'));
    const label=field('Profile label (optional)','label',40);
    label.placeholder='Example: River volleyball';
    label.after(el('small','gear-note','Only you see this label. It won’t be printed.'));
    const name=field('Print name','name',24);
    const number=field('Number','number',3);number.inputMode='numeric';
    number.pattern='[0-9]{1,3}|[0-9](?:/|-)[0-9]';
    const submit=el('button','gear-primary','Save and use');submit.type='submit';
    form.append(submit,btn('Cancel','gear-link',list));
    number.oninput=name.oninput=()=>name.setCustomValidity('');
    form.onsubmit=e=>{
      e.preventDefault();
      if(!name.value.trim()&&!number.value){
        name.setCustomValidity('Enter a print name or number.');name.reportValidity();return;
      }
      if(name.value.trim()&&!/^[\p{L}][\p{L}\p{M} .’'-]*$/u.test(name.value.trim())){
        name.setCustomValidity('Enter a name using letters, spaces, periods, hyphens or apostrophes.');name.reportValidity();return;
      }
      const next={label:label.value.trim()||name.value.trim()||'#'+number.value,name:name.value.trim(),number:number.value};
      if(save(p?profiles.map(x=>x===p?next:x):[...profiles,next],p?profiles.indexOf(p):profiles.length)){
        dialog.close();toast('Saved and selected · '+next.label);
      }
    };
    if(p)form.append(btn('Delete personalization','gear-link gear-danger',()=>{
      body.replaceChildren(el('p','gear-copy','Delete '+p.label+' from this device?'),btn('Delete','gear-primary',()=>{const current=profiles[Number(selected()??-1)],remaining=profiles.filter(x=>x!==p);if(save(remaining,remaining.indexOf(current)))list()}),btn('Cancel','gear-link',list));
    }));
    body.replaceChildren(form,el('small','gear-note',note));label.focus();
  }
  if(seed)edit();else list();
}

// Group orders use the available variants and print fields of this product.
// Keep the single-item form, saved people and active shopper untouched.
function groupEditor({el,btn,body,dialog,pdp,profiles,list,printable,pairedSleeves}){
  const template=document.querySelector('#ss-gear-data');
  const primary=Array.from(pdp.querySelectorAll('input[name^="properties["]')).filter(printable);
  const form=primary[0]?.form;
  if(!template||!form||primary.some(f=>f.form!==form||f.disabled))return;
  const fields=Array.from(form.elements).filter(f=>f.name?.startsWith('properties['));
  const second=f=>f.matches('[data-ss-pers-name2],[data-ss-area-name2],[data-second-name]')||/line 2\]$/i.test(f.name);
  if(fields.some(f=>!primary.includes(f)&&!second(f)))return;
  const [left,right]=pairedSleeves(primary);
  const labels=Array.from(template.content.querySelectorAll('i'),i=>i.textContent);
  const variants=new Map();
  for(const b of template.content.querySelectorAll('b')){
    const {id,img,price}=b.dataset;
    const amount=price.replace(/[$,\s]/g,'');
    if(!/^\d+(?:\.\d{1,2})?$/.test(amount))return;
    const options=JSON.parse(b.textContent),title=options.join(' / ');
    const color=options[labels.findIndex(label=>/colou?r/i.test(label))];
    variants.set(id,{title,img,color,cents:Math.round(Number(amount)*100),price});
  }
  if(!variants.size)return;
  const money=cents=>'$'+(cents/100).toFixed(2);
  const key=f=>f.name.slice(11,-1);
  const root=window.Shopify?.routes?.root||'/';
  return function start(){
    dialog.style.width='min(590px,100vw)';
    const cards=el('div','gear-batch'),rows=[];
    const style=el('style','');
    style.textContent=`
      .gear-panel .gear-batch,.gear-panel .gear-recipient{display:grid;grid-template-columns:minmax(0,1fr);gap:12px}
      .gear-panel .gear-recipient{background:white;border:1px solid #d7dfe6;border-radius:16px;padding:14px;overflow-wrap:anywhere}
      .gear-panel .gear-split{display:grid;grid-template-columns:minmax(0,1fr) 78px;gap:10px;align-items:end}
      .gear-panel .gear-recipient img{width:76px;height:82px;object-fit:contain;border-radius:10px}
      .gear-panel .gear-recipient input,.gear-panel .gear-recipient select{min-width:0;scroll-margin:90px 0}
      .gear-panel .gear-recipient .gear-row{justify-content:space-between}
      .gear-panel .gear-recipient button{min-height:44px}
      .gear-panel .gear-proofs{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,150px),1fr));gap:8px}
      .gear-panel .gear-proof{display:grid;align-content:center;gap:6px;text-align:center;min-width:0}
      .gear-panel .gear-proof canvas{display:block;width:100%;height:auto;max-height:300px;object-fit:contain;border-radius:10px}
      .gear-panel .gear-proof button{width:100%;display:block;cursor:zoom-in}
      .gear-panel .gear-proof:has(button[aria-expanded=true]){grid-column:1/-1}
      .gear-panel .gear-proof button[aria-expanded=true]{cursor:zoom-out}
      .gear-panel .gear-proof button[aria-expanded=true] canvas{max-height:none;width:155%;max-width:none}
      .gear-panel .gear-proof button[aria-expanded=true]{overflow:auto;max-height:62dvh}
      .gear-panel .gear-recipient .gear-link{flex:none;min-width:44px;white-space:nowrap}
      .gear-panel .gear-recipient .gear-row strong{min-width:0}
      .gear-panel .gear-batch-total{font-size:18px;font-weight:700;text-align:right}
    `;
    const back=btn('‹ Saved names','gear-link',()=>{dialog.style.width='';list()});
    const title=el('h3','',template.dataset.title);
    const total=el('div','gear-batch-total');
    const review=btn('Review everyone','gear-primary',showReview);
    const add=btn('+ Add another person','gear-small',()=>addRow(false));
    function edit(){
      body.replaceChildren(style,back,title,el('p','gear-copy','Choose a size and print details for each person. Changes here apply only to this order.'),cards,add,total,review);
      dialog.scrollTop=0;
    }
    function refresh(){
      let count=0,sum=0,complete=true;
      rows.forEach(({heading,remove,variant,qty},i)=>{
        heading.textContent='Person '+(i+1);
        remove.hidden=rows.length===1;
        const v=variants.get(variant.value);
        if(!v||!qty.validity.valid){complete=false;return}
        count+=qty.valueAsNumber;sum+=qty.valueAsNumber*v.cents;
      });
      total.textContent=complete?'Subtotal · '+money(sum):'Choose options for everyone';
      return {count,sum};
    }
    function addRow(first){
      const card=el('div','gear-recipient'),header=el('div','gear-row'),heading=el('strong','');
      const remove=btn('Remove','gear-link gear-danger',()=>{
        rows.splice(rows.indexOf(row),1);card.remove();refresh();
      });
      header.append(heading,remove);card.append(header);
      function field(parent,label,input){
        const wrap=el('label','gear-field',label);
        wrap.append(input);parent.append(wrap);return input;
      }
      const saved=el('select','gear-saved');
      if(profiles.length){
        saved.add(new Option(first?'Current print details':'Enter manually',''));
        profiles.forEach((p,i)=>saved.add(new Option(p.label||p.name||'#'+p.number,String(i))));
        field(card,'Saved personalization',saved);
      }
      const options=el('div','gear-split');
      const variant=field(options,labels.join(' / ')||'Option',el('select','gear-variant'));
      variant.required=true;
      if(variants.size>1)variant.add(new Option('Choose…',''));
      variants.forEach((v,id)=>variant.add(new Option(v.title+' · '+v.price,id)));
      const qty=field(options,'Qty',el('input','gear-qty'));
      Object.assign(qty,{type:'number',min:'1',step:'1',required:true,value:'1',inputMode:'numeric'});
      card.append(options);
      const initial=fields.map(f=>first&&!f.disabled?f.value:'');
      const prints=fields.map((f,i)=>{
        const input=el('input','gear-print');
        for(const attr of ['type','minlength','maxlength','pattern','placeholder','inputmode','required','title','autocapitalize']){
          if(f.hasAttribute(attr))input.setAttribute(attr,f.getAttribute(attr));
        }
        input.autocomplete='off';
        input.value=initial[i];
        return field(card,key(f)+(f.required?' *':''),input);
      });
      saved.onchange=()=>{
        const p=saved.value===''?null:profiles[Number(saved.value)];
        fields.forEach((f,i)=>{
          const numeric=f===right||/number\]$/i.test(f.name)||f.matches('[data-ss-pers-number]');
          prints[i].value=!p?initial[i]:second(f)?'':numeric?p.number:p.name||(f!==left&&f.closest('[data-ss-hoodie],ss-relax-review')?p.number:'');
        });
      };
      const row={heading,remove,variant,qty,prints};
      rows.push(row);cards.append(card);
      qty.oninput=()=>qty.setCustomValidity('');
      card.oninput=refresh;card.onchange=refresh;refresh();
      if(!first)(profiles.length?saved:variant).focus();
    }
    function proofJobs(container,properties,color){
      const value=input=>input?properties[key(input)]||'':'';
      const jobs=[],seen=new Set(),panels=Array.from(form.querySelectorAll('ss-aop-preview,ss-hoodie-proof'));
      for(const [i,f] of fields.entries()){
        if(!value(f))continue;
        const owner=panels.find(p=>p.owns?.(f))||
          f.closest('[data-ss-pers]')?.querySelector('[data-ss-pers-name]')||
          (second(f)?fields[i-1]:f);
        if(seen.has(owner))continue;
        seen.add(owner);
        const label=owner.dataset?.title||({left:'Left sleeve',right:'Right sleeve',front:'Front',back:'Back'})[owner.dataset?.panel]||(
          owner.matches('[data-ss-pers-name]')?'Name & number':key(f).replace(/ (name|number|text)$/i,''));
        const box=el('div','gear-proof','Loading preview…');
        container.append(box);
        jobs.push(async()=>{
          if(!container.isConnected)return;
          let timer;
          try{
            const timeout=new Promise((_,reject)=>{timer=setTimeout(reject,12000)});
            const full=await Promise.race([owner.ssProof(value,color),timeout]);
            if(!full?.width||!container.isConnected)return;
            const c=el('canvas',''),scale=Math.min(1,840/Math.max(full.width,full.height));
            c.width=Math.round(full.width*scale);c.height=Math.round(full.height*scale);
            c.getContext('2d').drawImage(full,0,0,c.width,c.height);
            const zoom=btn('','',()=>{
              const open=zoom.getAttribute('aria-expanded')!=='true';
              zoom.setAttribute('aria-expanded',String(open));
              zoom.scrollLeft=(zoom.scrollWidth-zoom.clientWidth)/2;
              zoom.setAttribute('aria-label',(open?'Reduce ':'Enlarge ')+label+' preview');
              zoom.scrollIntoView({block:'nearest'});
            });
            zoom.setAttribute('aria-expanded','false');
            zoom.setAttribute('aria-label','Enlarge '+label+' preview');
            zoom.append(c);box.replaceChildren(zoom,el('small','',label));
          }catch{
            box.textContent=label+' preview unavailable.';
            return false;
          }finally{clearTimeout(timer)}
        });
      }
      return jobs;
    }
    function showReview(){
      const items=[],jobs=[],proofs=el('div','gear-batch');
      for(const {variant,qty,prints,heading} of rows){
        qty.setCustomValidity(Number.isSafeInteger(qty.valueAsNumber)&&qty.valueAsNumber>0?'':'Enter a whole quantity of at least one.');
        if(!variant.reportValidity()||!qty.reportValidity())return;
        const v=variants.get(variant.value),properties={};
        const proof=el('div','gear-recipient'),top=el('div','gear-row');
        const gallery=el('div','gear-proofs');
        const revise=btn('Edit','gear-link',()=>{
          edit();variant.focus({preventScroll:true});
          heading.closest('.gear-recipient').scrollIntoView({block:'center'});
        });
        revise.setAttribute('aria-label','Edit '+heading.textContent);
        top.append(el('strong','',heading.textContent+' · '+v.title+' × '+qty.value+' · '+money(v.cents*qty.valueAsNumber)),revise);
        proof.append(top,gallery);
        for(const [i,input] of prints.entries()){
          const f=fields[i],value=input.value.trim();
          input.value=value;
          input.setCustomValidity('');
          if(input.maxLength>0&&value.length>input.maxLength)input.setCustomValidity('Shorten to '+input.maxLength+' characters.');
          if(second(f)&&value&&!prints[i-1]?.value.trim())input.setCustomValidity('Enter the first line above first.');
          if(value&&f.matches('[data-ss-pers-name],[data-ss-pers-name2]')&&!/[a-z]/i.test(value))input.setCustomValidity('Include a letter in the name.');
          if(!input.reportValidity())return;
          if(value)properties[key(f)]=value;
          if(value||!second(f))proof.append(el('div','',key(f)+' · '+(value||'No print')));
        }
        if(!Object.keys(properties).length){
          prints[0].setCustomValidity('Enter print details or remove this person.');
          prints[0].reportValidity();return;
        }
        jobs.push(...proofJobs(gallery,properties,v.color));
        proofs.append(proof);
        items.push({id:Number(variant.value),quantity:qty.valueAsNumber,properties});
      }
      const {count,sum}=refresh();
      const change=btn('‹ Edit people','gear-link',edit);
      const status=el('div','gear-danger');status.setAttribute('role','alert');
      const bag=el('a','gear-link','Check bag');bag.href=root+'cart';bag.hidden=true;
      const submit=btn('Add all '+count+' to bag · '+money(sum),'gear-primary',async()=>{
        if(submit.disabled)return;
        proofs.inert=true;submit.disabled=change.disabled=true;submit.textContent='Adding…';
        const close=dialog.querySelector('.gear-close');
        close.disabled=true;
        const guard=e=>{if(e.type==='cancel')e.preventDefault();else if(e.target===dialog)e.stopImmediatePropagation()};
        dialog.addEventListener('cancel',guard);dialog.addEventListener('click',guard,true);
        try{
          const response=await fetch(root+'cart/add.js',{method:'POST',headers:{'Content-Type':'application/json',Accept:'application/json'},body:JSON.stringify({items})});
          const result=await response.json().catch(()=>({}));
          if(!response.ok||result.status>=400||!result.items?.length)throw new Error(typeof result.description==='string'?result.description:'');
          location.assign(bag.href);
        }catch(error){
          status.textContent=(error.message||'Could not confirm the order.')+' Check your bag before trying again.';
          proofs.inert=false;bag.hidden=false;change.disabled=close.disabled=false;
          submit.textContent='Review bag before retrying';
          dialog.removeEventListener('cancel',guard);dialog.removeEventListener('click',guard,true);
        }
      });
      body.replaceChildren(style,change,title,el('p','gear-copy','Check each size and spelling. Tap a preview to enlarge it.'),proofs,total,status,bag,submit);
      dialog.scrollTop=0;
      submit.disabled=true;
      const render=async()=>{
        status.replaceChildren();
        let failed=false;
        for(const job of jobs){
          if(!proofs.isConnected)return;
          if(await job()===false)failed=true;
        }
        if(!proofs.isConnected)return;
        if(failed){
          status.append(el('p','gear-copy','Some previews could not load. Check the print details before adding.'),
            btn('Retry previews','gear-link',render));
          const accept=el('label','gear-check'),check=el('input','');
          check.type='checkbox';check.onchange=()=>submit.disabled=!check.checked;
          accept.append(check,el('span','','Use the listed text without the missing previews'));
          status.append(accept);
        }else submit.disabled=false;
      };
      render();
    }
    edit();addRow(true);dialog.scrollTop=0;
  };
}
