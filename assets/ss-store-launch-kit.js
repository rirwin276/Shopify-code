/* An on-demand launch kit, entirely in the administrator's browser.
 * Generates the real invite QR locally. Never sends or posts automatically. */
(function(){
 'use strict';
 function boot(){
  var root=document.querySelector('[data-ss-launch-kit]'),s=window.SSAP||{};
  if(!root)return;
  var text=root.querySelector('[data-launch-copy]'),status=root.querySelector('[data-launch-status]'),name=String(s.storeName||'Our store');
  var sample=!!s.isProspectDemo;
  var href='';
  try{var u=new URL(s.joinLink,location.origin);if(u.protocol==='https:'&&(u.origin===location.origin||u.hostname==='stellasageco.com'||u.hostname==='www.stellasageco.com')&&((u.pathname==='/pages/join-store'&&u.searchParams.get('shop')===String(s.collectionHandle))||(u.pathname==='/collections/'+encodeURIComponent(s.collectionHandle)&&u.searchParams.get('view')==='invite')))href=u.href}catch(e){}
  var announcement='Our '+name+' store is open! Browse custom gear, choose your size and order directly. No minimums, no order deadlines, and free U.S. shipping. Join our private store: '+(href||'[your store invite link]');
  text.value=announcement;
  function message(t,error){status.textContent=t;status.dataset.error=String(!!error)}
  function allowed(){if(sample){alert('The launch kit uses your own store’s invitation link after you claim a store.');return false}if(!href){message('Your store invitation is unavailable. Refresh the page and try again.',true);return false}return true}
  document.querySelectorAll('[data-launch-open]').forEach(function(button){button.addEventListener('click',function(){
   document.getElementById('apShareClose')?.click();
   document.getElementById('apTabBtnMembers')?.click();
   requestAnimationFrame(function(){root.scrollIntoView({block:'start',behavior:'smooth'})});
  })});
  root.querySelector('[data-launch-copy-btn]').addEventListener('click',async function(){
   if(!allowed())return;
   try{if(navigator.clipboard&&window.isSecureContext){await navigator.clipboard.writeText(text.value);message('Announcement copied.')}else{text.select();message('Select and copy the announcement.')}}catch(e){text.select();message('Select and copy the announcement.')}
  });
  function makeQR(){
   if(typeof window.QRCode!=='function')throw Error('QR code tool did not load. Refresh and try again.');
   var mount=document.createElement('div');mount.style.cssText='position:fixed;left:-10000px;top:0;width:360px;height:360px';
   document.body.appendChild(mount);
   try{
    var qr=new window.QRCode(mount,{text:href,width:360,height:360,colorDark:'#111111',colorLight:'#ffffff',correctLevel:window.QRCode.CorrectLevel.M});
    var canvas=mount.querySelector('canvas');if(!canvas||!canvas.width)throw Error('Could not generate the QR code.');
    var copy=document.createElement('canvas');copy.width=canvas.width;copy.height=canvas.height;copy.getContext('2d').drawImage(canvas,0,0);return copy;
   }finally{mount.remove()}
  }
  function logoImage(){
   return new Promise(function(resolve){
    var img=new Image(),done=false,timer;function finish(value){if(done)return;done=true;clearTimeout(timer);resolve(value)}
    try{const image=s.displayImage||s.shopLogoSrc;if(!image){finish(null);return}var u=new URL(image,location.origin);if(u.protocol!=='https:'||(u.origin!==location.origin&&u.hostname!=='cdn.shopify.com')){finish(null);return}
     if(u.hostname==='cdn.shopify.com')u.searchParams.set('width','1200');
     img.crossOrigin='anonymous';img.onload=function(){finish(img)};img.onerror=function(){finish(null)};timer=setTimeout(function(){finish(null)},5000);img.src=u.href;
    }catch(e){finish(null)}
   });
  }
  function fitText(ctx,value,maxW,initial,min,weight){
   for(var size=initial;size>=min;size-=2){ctx.font=weight+' '+size+'px system-ui,-apple-system,sans-serif';if(ctx.measureText(value).width<=maxW)return size}
   return min;
  }
  function centered(ctx,value,y,maxW,size,min,weight,color){
   ctx.fillStyle=color;ctx.textAlign='center';ctx.textBaseline='middle';
   var px=fitText(ctx,value,maxW,size,min,weight);ctx.font=weight+' '+px+'px system-ui,-apple-system,sans-serif';ctx.fillText(value,0,y,maxW);
  }
  function wrap(ctx,value,maxWidth){
   var out=[],line='';String(value).split(/\s+/).forEach(function(word){var next=line?line+' '+word:word;if(line&&ctx.measureText(next).width>maxWidth){out.push(line);line=word}else line=next});if(line)out.push(line);return out;
  }
  function validHex(v,f){return /^#[0-9a-f]{6}$/i.test(String(v||''))?v:f}
  function teamColors(){var a=document.querySelector('[data-ss-a3]');try{var p=JSON.parse(a?.dataset.settings||'{}');return [validHex(p.primary_color,'#142638'),validHex(p.secondary_color,'#b99a62')]}catch(e){return ['#142638','#b99a62']}}
  async function generate(kind){
   if(!allowed())return;
   var buttons=Array.from(root.querySelectorAll('[data-launch-image]'));buttons.forEach(function(b){b.disabled=true});
   message('Creating your '+(kind==='flyer'?'print flyer':'social graphic')+'…');
   try{
    var qr=makeQR(),logo=await logoImage(),print=kind==='flyer',canvas=document.createElement('canvas');
    canvas.width=print?2550:1080;canvas.height=print?3300:1080;
    var ctx=canvas.getContext('2d'),w=canvas.width,h=canvas.height,colors=teamColors();
    // White/cream print sheet conserves ink; social uses the same branding.
    ctx.fillStyle='#fffdf7';ctx.fillRect(0,0,w,h);
    ctx.fillStyle=colors[0];ctx.fillRect(0,0,w,Math.round(h*.025));ctx.fillStyle=colors[1];ctx.fillRect(0,Math.round(h*.025),w,Math.round(h*.009));
    ctx.save();ctx.translate(w/2,0);
    centered(ctx,'STELLA & SAGE  ·  PRIVATE TEAM STORE',h*.075,w*.9,w*.031,w*.022,750,'#6c5731');
    if(logo){
     var maxW=w*.78,maxH=h*.21,scale=Math.min(maxW/logo.naturalWidth,maxH/logo.naturalHeight);
     var iw=logo.naturalWidth*scale,ih=logo.naturalHeight*scale;
     ctx.drawImage(logo,-iw/2,h*.205-ih/2,iw,ih);
    }
    ctx.font='800 '+Math.round(w*.071)+'px system-ui,sans-serif';
    var lines=wrap(ctx,name,w*.87);var font=lines.length>2?w*.048:w*.071;
    ctx.font='800 '+Math.round(font)+'px system-ui,sans-serif';lines=wrap(ctx,name,w*.87);
    if(lines.length>2){lines=[name];font=w*.05}
    var centerY=h*.36;lines.forEach(function(line,i){centered(ctx,line,centerY+(i-(lines.length-1)/2)*font*1.08,w*.88,font,w*.025,800,'#142638')});
    centered(ctx,'YOUR STORE IS OPEN',h*.45,w*.9,w*.049,w*.032,850,'#142638');
    centered(ctx,'Custom gear for our group',h*.50,w*.87,w*.028,w*.02,600,'#536574');
    centered(ctx,'Scan to join and shop',h*.565,w*.88,w*.035,w*.025,750,'#142638');
    // Whole quiet zone and pixelated QR rendering. Exact verified join URL,
    // never an admin or demo link. Keep the invitation URL out of public logs.
    var side=Math.floor(Math.min(w*.42,h*.29)),pad=Math.ceil(side*.09),top=h*.61;
    ctx.fillStyle='#ffffff';ctx.fillRect(-side/2-pad,top-pad,side+2*pad,side+2*pad);ctx.imageSmoothingEnabled=false;ctx.drawImage(qr,-side/2,top,side,side);ctx.imageSmoothingEnabled=true;
    centered(ctx,'Free U.S. shipping · No minimums · No deadlines',h*.95,w*.91,w*.026,w*.016,650,'#142638');
    ctx.restore();
    var blob=await new Promise(function(resolve,reject){try{canvas.toBlob(function(b){b?resolve(b):reject(Error('Could not export image.'))},'image/png')}catch(e){reject(e)}});
    var url=URL.createObjectURL(blob),a=document.createElement('a');
    a.href=url;a.download=name.toLowerCase().replace(/[^a-z0-9]+/g,'-').slice(0,70)+'-'+(print?'flyer-letter':'social')+'.png';
    document.body.appendChild(a);a.click();a.remove();setTimeout(function(){URL.revokeObjectURL(url)},60000);
    message((print?'Printable letter-size PNG':'Square social PNG')+' ready.'+(logo?'':' Logo unavailable; store name used instead.'));
   }catch(e){message(e.message||'Could not create the launch kit.',true)}
   finally{buttons.forEach(function(b){b.disabled=false})}
  }
  root.querySelectorAll('[data-launch-image]').forEach(function(b){b.addEventListener('click',function(){generate(b.dataset.launchImage)})});
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot,{once:true});else boot();
})();
