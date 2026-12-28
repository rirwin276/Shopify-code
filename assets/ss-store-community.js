/* Private community roster. The signed relay is authoritative; the page
 * never requests customer records until an admin explicitly opens Members. */
(function(){
 'use strict';
 function boot(){
  var root=document.querySelector('[data-ss-community-admin]');
  var s=window.SSAP||{};
  if(root&&s.shopHandle){
   var list=root.querySelector('[data-community-list]'),status=root.querySelector('[data-community-status]'),search=root.querySelector('[data-community-search]');
   var rows=[],busy=false,loaded=false,revision=0;
   var base='/apps/ss/relay/store/'+encodeURIComponent(s.shopHandle)+'/';
   function el(tag,cls,text){var n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n}
   function message(text,error){status.textContent=text;status.dataset.error=String(!!error)}
   function render(){
    list.replaceChildren();
    var term=search.value.trim().toLowerCase();
    var shown=rows.filter(function(r){return (r.name+' '+r.email).toLowerCase().includes(term)});
    root.querySelector('[data-community-total]').textContent=loaded?String(rows.length):"—";
    root.querySelector('[data-community-admins]').textContent=loaded?String(rows.filter(function(r){return r.is_admin}).length):"—";
    if(!loaded)return;
    if(!shown.length){list.appendChild(el('p','ss-community-empty',term?'No matching members.':'No members yet. Share your invite link to get started.'));return}
    shown.forEach(function(row){
     var item=el('article','ss-community-row'),avatar=el('span','ss-community-avatar',row.name.split(/\s+/).slice(0,2).map(function(n){return n.charAt(0).toUpperCase()}).join('')||'M');
     avatar.setAttribute('aria-hidden','true');
     var main=el('div','ss-community-identity'),name=el('strong','',row.name),email=el('small','',row.email);
     var badge=el('span','ss-community-role',row.is_admin?'Admin':'Member');
     name.appendChild(badge);main.appendChild(name);if(row.email)main.appendChild(email);
     item.appendChild(avatar);item.appendChild(main);
     if(!row.is_self){
      var menu=el('details','ss-community-menu'),summary=el('summary','','Manage');
      summary.setAttribute('aria-label','Manage '+row.name);menu.appendChild(summary);
      var actions=el('div','ss-community-actions');
      function action(label,key){var b=el('button','',label);b.type='button';b.disabled=busy;b.addEventListener('click',function(){change(row,key)});actions.appendChild(b)}
      action(row.is_admin?'Remove admin role':'Make admin',row.is_admin?'remove-admin':'add-admin');
      action('Remove access','remove-member');menu.appendChild(actions);item.appendChild(menu);
     }else item.appendChild(el('small','ss-community-you','You'));
     list.appendChild(item);
    });
   }
   async function load(){
    if(busy||s.isProspectDemo)return;
    var ticket=++revision;busy=true;message('Loading your community…');
    try{
     var r=await fetch(base+'members',{credentials:'same-origin',cache:'no-store'});
     var p=await r.json();
     if(!r.ok||!p.ok||!Array.isArray(p.members))throw Error('Could not load members.');
     if(ticket!==revision)return;
     rows=p.members.filter(function(n){return n&&/^gid:\/\/shopify\/Customer\/\d+$/.test(n.id)}).map(function(n){return {id:n.id,name:String(n.name||'Store member'),email:String(n.email||''),is_admin:n.is_admin===true,is_self:n.is_self===true}});
     loaded=true;message(''); 
    }catch(e){rows=[];loaded=false;message('Members could not be loaded. Use Refresh to try again.',true)}
    finally{if(ticket===revision){busy=false;render()}}
   }
   async function change(row,action){
    if(busy||s.isProspectDemo)return;
    var prompt=action==='remove-member'?'Remove '+row.name+' from this store? Their Shopify account and access to other stores will not be deleted.':action==='remove-admin'?'Remove '+row.name+'’s admin privileges? They will remain a shopper.':'Make '+row.name+' an administrator of this store? They will be able to manage the store and other members.';
    if(!window.confirm(prompt))return;
    busy=true;render();message('Saving access…');
    var error='';
    try{
     var r=await fetch(base+action,{method:'POST',credentials:'same-origin',cache:'no-store',headers:{'Content-Type':'application/json'},body:JSON.stringify({customer_id:row.id})});
     var p=await r.json();if(!r.ok||!p.ok)throw Error(p.error||'Could not save access.');
    }catch(e){error=e.message||'Could not save access.'}
    busy=false;await load();
    if(error)message(error,true);else if(loaded)message('Access updated.');
   }
   root.querySelector('[data-community-refresh]').addEventListener('click',load);
   search.addEventListener('input',render);
   root.querySelector('[data-community-invite]').addEventListener('click',function(){document.getElementById('apBtnShareStore')?.click()});
   root.querySelector('[data-community-announce]').addEventListener('click',function(){
    if(s.isProspectDemo){window.alert('You can post announcements after claiming your own store.');return}
    document.getElementById('apTabBtnAppearance')?.click();
    var field=document.querySelector('[data-a3-field="announcement"]');
    if(field){window.requestAnimationFrame(function(){
     const section=field.closest('fieldset');
     if(section?.hidden&&section.id)document.querySelector('.ao-design-nav [aria-controls="'+section.id+'"]')?.click();
     var enabled=document.querySelector('[data-a3-field="show_announcement"]');if(enabled&&!enabled.checked)enabled.click();
     field.scrollIntoView({block:'center',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});field.focus({preventScroll:true});
    })}
   });
   document.getElementById('apTabBtnMembers')?.addEventListener('click',function(){if(!loaded&&!busy)load()});
   document.addEventListener('ss-members-changed',function(){if(!s.isProspectDemo)load()});
   if(s.isProspectDemo){
    // Synthetic examples, never query the real example store's customers.
    loaded=true;rows=[{name:'Sample Coach',email:'',is_admin:true,is_self:true},{name:'Sample Parent',email:'',is_admin:false,is_self:true}];
    message('Example community. Real members and access controls are available after claiming your own store.');
    root.querySelector('[data-community-refresh]').hidden=true;render();
   }else if(document.getElementById('apPanelMembers')?.classList.contains('active'))load();
  }
  // A signed member-facing endpoint returns a count only; anonymous and
  // demo storefronts never render the marker or request the roster.
  document.querySelectorAll('[data-ss-community-count]').forEach(async function(n){
   try{
    var h=n.getAttribute('data-ss-community-count');
    if(!/^[a-z0-9][a-z0-9_-]{0,127}$/.test(h))return;
    var r=await fetch('/apps/ss/relay/store/'+encodeURIComponent(h)+'/community-count',{credentials:'same-origin',cache:'no-store'});
    var p=await r.json();
    if(!r.ok||!p.ok||!Number.isSafeInteger(p.total)||p.total<1)return;
    n.textContent='· '+p.total+' '+(p.total===1?'member':'members');n.hidden=false;
   }catch(e){/* A failed count must never block shopping. */}
  });
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot,{once:true});else boot();
})();
