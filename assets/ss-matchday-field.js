(()=>{
'use strict';
const preview=document.currentScript?.hasAttribute('data-sport-preview');
if(preview){
 const editor=document.querySelector('[data-ss-a3]');
 editor?.addEventListener('club-intro',e=>{
  if(!['field','soccer','swimming'].includes(e.detail?.kind))return;
  const target=editor.querySelector('[data-a3-frame]')?.contentDocument?.querySelector('.ps-v3');
  if(target)attach(target,true,e.detail.color);
 });
}else attach(document.querySelector('[data-club-scene][data-matchday]'),false);
function attach(hero,manual,accent){
function release(){if(!manual&&typeof window.ssClubReady==='function')window.ssClubReady()}
if(!hero||!window.HTMLDialogElement)return release();
if(!manual&&hero.dataset.readyMatch)return;
const logo=hero.querySelector('.ps-logo-img'),button=hero.querySelector('[data-replay-goal]');
if(!logo||(!button&&!manual))return release();
hero.dataset.readyMatch='1';
const tint=accent||hero.dataset.tint||'#25ead9',motion=matchMedia('(prefers-reduced-motion: reduce)');
const seen='matchday:'+hero.dataset.matchday+':v1';
let stop=null;
function play(auto){
 if(document.getElementById('ss-matchday')||stop||document.hidden||!logo.naturalWidth||!hero.isConnected)return;
 let dlg=document.createElement('dialog'),screen=document.createElement('canvas'),skip=document.createElement('button'),raf,timeout,done=false;
 dlg.id='ss-matchday';dlg.setAttribute('aria-label','Team store entrance');
 skip.type='button';skip.textContent='Skip intro ›';screen.setAttribute('aria-hidden','true');
 dlg.append(screen,skip);
 function end(){
  if(done)return;
  done=true;cancelAnimationFrame(raf);clearTimeout(timeout);
  document.removeEventListener('visibilitychange',end);window.removeEventListener('pagehide',end);
  motion.removeEventListener?.('change',end);if(dlg.open)dlg.close();dlg.remove();stop=null;
 }
 try{
  stop=end;skip.onclick=end;dlg.oncancel=end;dlg.onclose=end;
  document.addEventListener('visibilitychange',end);window.addEventListener('pagehide',end);motion.addEventListener?.('change',end);
  let r=Math.min(devicePixelRatio,1800/Math.max(innerWidth,innerHeight));
  screen.width=Math.round(innerWidth*r);screen.height=Math.round(innerHeight*r);
  let draw=makePitch(screen,logo,tint);
  draw(0);document.body.append(dlg);dlg.showModal();if(auto)window.ssClubReady();timeout=setTimeout(end,auto?2900:6300);
  try{if(!manual)sessionStorage.setItem(seen,'1')}catch{}
  let origin;
  function tick(now){
   if(done)return;
   try{
    origin??=now;let t=(now-origin)/1000*(auto?1.55:1);
    if(t>=3.35||!hero.isConnected)return end();
    draw(t)
    if(t>2.65){let x=(t-2.65)/.7;if(!dlg.hasAttribute("data-ending"))dlg.setAttribute("data-ending","");dlg.style.opacity=1-x*x*(3-2*x)}
    raf=requestAnimationFrame(tick);
   }catch{end()}
  }
  raf=requestAnimationFrame(tick);
 }catch{end()}
}
function ready(){
 if(!logo.naturalWidth)return;
 if(manual){play(false);return}
 button.hidden=false;button.onclick=()=>play(false);
 try{
  if(window.self!==window.top||motion.matches||window.Shopify?.designMode||performance.now()>4500||document.hidden||scrollY>40||location.hash||document.querySelector('dialog[open]')||performance.getEntriesByType('navigation')[0]?.type==='back_forward'||sessionStorage.getItem(seen)||/\/products\//.test(document.referrer))return;
  if(typeof window.ssClubReady!=='function'||!window.ssClubReady(true))return;
  play(true)
 }catch{}finally{if(typeof window.ssClubReady==='function')window.ssClubReady()}
}
if(!manual)logo.addEventListener('error',release,{once:true});
const background=hero.ownerDocument.querySelector('[data-ss-venue]')
function startReady(){
 if(!logo.naturalWidth)return release();
 if(!background)return release();
 if(background.complete){
  if(background.naturalWidth)return ready()
  if(!manual&&typeof window.ssClubReady==='function')window.ssClubReady()
  return
 }
 let started=false,expired=false,deadline
 const begin=()=>{
  if(started)return
  started=true;clearTimeout(deadline)
  if(expired&&background.naturalWidth){button.hidden=false;button.onclick=()=>play(false);return}
  if(background.naturalWidth)ready()
  else if(!manual&&typeof window.ssClubReady==='function')window.ssClubReady()
 }
 background.addEventListener('load',begin,{once:true})
 background.addEventListener('error',begin,{once:true})
 if(!manual)deadline=setTimeout(()=>{
  // Let shoppers through on a slow connection. Keep replay once the photo arrives.
  if(!started){expired=true;release()}
 },1200)
}
if(logo.complete)startReady();else logo.addEventListener('load',startReady,{once:true});
function colors(img,base='#24dace',alt='#ffba32'){
 const c=document.createElement('canvas');c.width=c.height=72
 const g=c.getContext('2d',{willReadFrequently:true})
 try{
 g.drawImage(img,0,0,72,72)
 const data=g.getImageData(0,0,72,72).data,bins=new Map
 for(let i=0;i<data.length;i+=4){
 let [r,b,d,a]=data.subarray(i,i+4),v=Math.max(r,b,d),s=v-Math.min(r,b,d)
 if(a<195||v<32||s<(v<110?24:48))continue
 let k=(r>>5)*64+(b>>5)*8+(d>>5),q=bins.get(k)||[0,0,0,0,0]
 q[0]+=r;q[1]+=b;q[2]+=d;q[3]++;q[4]+=s*Math.sqrt(v);bins.set(k,q)
 }
 let list=[...bins.values()].sort((a,b)=>b[4]-a[4]).map(q=>q.slice(0,3).map(x=>Math.round(x/q[3])))
 if(!list.length)return [base,alt]
 let first=list[0],second=list.find(q=>Math.hypot(...q.map((x,i)=>x-first[i]))>145)
 function hex(v){return '#'+v.map(x=>x.toString(16).padStart(2,'0')).join('')}
 return [hex(first),second?hex(second):hex(first.map(v=>Math.round(.46*v+134)))]
 }catch{return [base,alt]}
}
function entrance(canvas,img,sport,base,alt,venue){
 // The mark is sampled once for light colors. Only the venue enters the frame.
 const g=canvas.getContext('2d',{alpha:false}),W=canvas.width,H=canvas.height,S=Math.min(W,H)
 const {sin,cos,max,min,abs,PI,exp,pow}=Math
 const clamp=x=>max(0,min(1,x)),smooth=x=>clamp(x)**2*(3-2*clamp(x))
 let seed=9021
 const rand=()=> (seed=seed*16807%2147483647)/2147483647
 const particles=Array.from({length:56},()=>[rand(),rand(),rand(),rand()])
 const palette=colors(img,base,alt).map(hex=>{
   const rgb=hex.match(/[a-f0-9]{2}/ig).map(n=>parseInt(n,16))
   const peak=max(...rgb,1)
   return '#'+rgb.map(v=>Math.round(18+(171+.22*peak)*v/peak).toString(16).padStart(2,'0')).join('')
 })
 const [A,B]=palette,water=sport==='swimming'
 // Vanishing point, fixture position, floor reflectivity and forward travel per venue.
 const [horizon,lx,ly,mirror,run]={
  hockey:[.47,.147,.126,.91,.37],basketball:[.54,.13,.117,.78,.35],
  volleyball:[.566,.315,.155,.61,.44],wrestling:[.505,.305,.14,.32,.25],
  cheer:[.568,.332,.201,.24,.34],football:[.615,.077,.352,.08,0],
  lacrosse:[.725,.07,.13,.08,.26],baseball:[.487,.107,.24,.05,.27],
  softball:[.446,.075,.12,.04,.04],track:[.458,.115,.3,.12,.58],
  tennis:[.56,.085,.092,.18,.34],golf:[.49,.38,.15,0,.06],
  'cross-country':[.48,.48,.381,0,.74],soccer:[.61,.17,.18,.09,.42],
  swimming:[.51,.53,.012,.38,.62]
 }[sport]
 const daylight=['golf','cross-country'].includes(sport)
 const indoor=mirror>.2&&!water
 const aspect=venue.naturalWidth/venue.naturalHeight
 const scaleY=max(H,W/aspect),scaleX=max(W,min(scaleY*aspect,W*({football:1.61,golf:1.85,softball:1.94,cheer:1.64}[sport]||2.35)))
 const Y=H*horizon+min(scaleY-H,H*.5)*({basketball:.53,football:.12,baseball:-.21,softball:-.25,track:-.21,golf:.17}[sport]||0),X=W/2
 const surface=document.createElement('canvas')
 surface.width=W;surface.height=H
 const film=surface.getContext('2d',{alpha:false})
 const fill=(paint,opacity=1)=>{g.globalAlpha=clamp(opacity);g.fillStyle=paint;g.fillRect(0,0,W,H)}
 function bloom(x,y,r,height,color,amp){
   if(amp<=.001||x+r<0||x-r>W||y+height<0||y-height>H)return
   g.save();g.translate(x,y);g.scale(r,height)
   const f=g.createRadialGradient(0,0,0,0,0,1)
   f.addColorStop(0,color);f.addColorStop(.2,color+'a0');f.addColorStop(.55,color+'39');f.addColorStop(1,color+'00')
   g.fillStyle=f;g.globalAlpha=clamp(amp);g.fillRect(-1,-1,2,2);g.restore()
 }
 function shaft(x,y,tip,end,width,color,power){
   g.save();g.translate(x,y);g.rotate(-Math.atan2(tip-x,end-y))
   const d=Math.hypot(tip-x,end-y)
   for(let j=1;j<=5;j++){
     const w=width*j/5
     const l=g.createLinearGradient(0,0,0,d)
     l.addColorStop(0,color);l.addColorStop(.48,color+'63');l.addColorStop(1,color+'00')
     g.fillStyle=l;g.globalAlpha=clamp(power*.2)
     g.beginPath();g.moveTo(-w*.12,0);g.lineTo(-w,d);g.lineTo(w,d);g.lineTo(w*.12,0);g.fill()
   }
   g.restore()
 }
 // Move along the ground plane. A row closer to the lens travels faster.
 function camera(t,push,zoom){
   const sw=venue.naturalWidth,sh=venue.naturalHeight
   const pane=scaleX*zoom,high=scaleY*zoom
   const focus=sport==="softball"?min(.215,(scaleX-W)/(2*scaleX)):sport==="golf"?-min(.119,(scaleX-W)/(2*scaleX)):0
   const stride=water?2:3
   const dy=water?S*.004*sin(2*t):0
   const split=Math.max(0,Math.round(Y+dy))
   if(!water)film.drawImage(venue,X-pane*(.5+focus),split-high*horizon,pane,high)
   const proj=y=>{
     const d=y-split,k=1+push*abs(d)/H
     return [sh*(horizon+d/(high*k)),sw*W/(pane*k)]
   }
   let [v,wide]=proj(water?0:split)
   for(let y=water?0:split;y<H;y+=stride){
     const [nv,nw]=proj(y+stride)
     const ripple=water?sw*(.0016*sin(y*19/H+t*2.9)+.0008*sin(y*53/H-t*3.4)):0
     film.drawImage(venue,(sw-wide)/2+sw*focus+ripple,v,wide,nv-v,0,y,W,stride)
     v=nv;wide=nw
   }
   g.globalAlpha=1;g.globalCompositeOperation='source-over';g.drawImage(surface,0,0)
 }
 function bubbles(t){
   // Curved reflections and reversed, magnified transmission through each air pocket.
   g.globalCompositeOperation='source-over'
   for(let i=0;i<43;i++){
    const [a,b,c,d]=particles[i],z=.11+.89*c**3
    const p=(b+t*(.21+.26*z))%1
    const y=H*(1.12-1.3*p),r=S*(.002+.024*z*z)*(.62+.52*d)*(1+.33*p)
    const x=W*(i%3===0?a:.5+(i%2?1:-1)*(.15+.31*a)) + S*(.018*sin(t*4+d*48+p*9)+.038*z*sin(t*2+5*b))
    if(y+r<0||y-r>H)continue
    g.save();g.translate(x,y);g.rotate(.22*sin(6*t+d*41));g.scale(1,.86+.09*cos(t*7+a*18))
    g.beginPath();g.arc(0,0,r,0,2*PI);g.clip()
    g.save();g.scale(-1,-1);g.globalAlpha=.72
    g.drawImage(surface,x-2*r,y-2*r,4*r,4*r,-r,-r,2*r,2*r);g.restore()
    const f=g.createRadialGradient(0,-r*.16,0,0,0,r)
    for(let [k,v] of [[0,'#defaff05'],[.53,'#002c5055'],[.78,'#001838ae'],[.91,i%2?A+'99':B+'99'],[1,'#eeffffdd']])f.addColorStop(k,v)
    g.globalAlpha=.9;g.fillStyle=f;g.fillRect(-r,-r,r*2,r*2)
    g.lineWidth=max(.6,r*.13);g.strokeStyle='#eeffff';g.beginPath();g.arc(0,0,.78*r,3.87,4.87);g.stroke()
    g.globalAlpha=.6;g.beginPath();g.arc(0,0,.88*r,.61,1.73);g.stroke();g.restore()
   }
 }
 // Follow the surface and its highlights with a broad, feathered pass of light.
 // Color mode retains local luminance, so seams, grass and reflections stay clear.
 function wash(t,zoom,rise){
  const phase=smooth((t-.28)/2.62),pulse=sin(phase*PI)
  const reach=Y+(H-Y)*(.1+.76*phase)
  const across=W*(-.2+1.4*phase)
  g.globalCompositeOperation='color'
  let paint=g.createLinearGradient(0,0,W,H*.18)
  paint.addColorStop(0,A);paint.addColorStop(.28+.35*phase,A);paint.addColorStop(1,B)
  fill(paint,(water?.16:daylight?.13:indoor?.30:.21)*rise)
  if(water){
   // Alternate the two lane reflections as the camera glides down the pool.
   for(let j of [-1,1]){
    let c=j<0?A:B
    bloom(X+j*W*(.19+.12*phase),reach,W*.32,H*.36,c,.56*pulse)
    bloom(X+j*W*.36,H*.15,W*.38,H*.28,c,.48*rise)
   }
  }else if(daylight){
   bloom(across,H*.3,W*.55,H*.6,A,.42*pulse)
   bloom(W-across,H*.72,W*.5,H*.36,B,.26*pulse)
  }else{
   // Team light catches the seating behind the goal, then reaches the floor.
   const rail=Y-scaleY*zoom*(indoor?.09:.045)
   for(let j of [-1,1]){
    const c=j<0?A:B
    const x=X+j*W*(.46-.36*phase)
    bloom(x,rail,W*.51,H*(indoor?.28:.155),c,.83*rise)
    bloom(x,reach,W*.42,H*.22,c,pulse*(indoor?.64:.42))
   }
  }
  g.globalCompositeOperation='lighter'
  if(water||daylight)return
  for(let j of [-1,1]){
   const c=j<0?A:B
   const x=X+j*W*(.48-.39*phase)
   bloom(x,reach,W*.36,(H-Y)*.18,c,(.07+.14*mirror)*pulse)
   if(!indoor&&sport!=='soccer'){
    const lampX=X+j*(.5-lx)*scaleX*zoom
    const lampY=Y+(ly-horizon)*scaleY*zoom
    const lit=smooth((t-(j<0?.27:.54))/.78)
    bloom(lampX,lampY,S*.18,S*.17,c,.54*lit)
    bloom(x,Y-.055*H,W*.32,H*.08,c,.18*pulse)
   }
  }
 }
 return t=>{
  const travel=1-exp(-.97*t),zoom=1.009+(.057*travel+.014*t)*(sport==="softball"?.55:1)
  camera(t,run*(.8*travel+.2*t),zoom)
  const rise=smooth((t-.06)/1.24)
  fill('#01091a',.8-.69*rise)
  wash(t,zoom,rise)
  if(!indoor&&!water){
   // Color the ambient sky, leaving the field markings neutral.
   bloom(.08*W,.31*H,W*.57,H*.43,A,.22*rise)
   bloom(.92*W,.31*H,W*.57,H*.43,B,.19*rise)
  }
  if(water){
   for(let i=0;i<14;i++){
    const [a,b,c,d]=particles[i],x=W*(a+.08*sin(t+c*7))
    shaft(x,-.04*H,x+.24*(x-X)+S*.1*sin(t+d*3),H*(.41+.51*b),(.009+.075*c)*S,i%4===0?A:'#95f8ff',(.04+.13*d)*rise*(.7+.3*sin(t*4+b*28)))
   }
   bloom(.45*W+S*.15*sin(t),0,W*.72,H*.55,'#91faff',.41*rise)
   bloom(.15*W,H*.17,S*.34,S*.57,A,.31*rise)
   bloom(.86*W,H*.23,S*.48,S*.57,B,.24*rise)
   bubbles(t)
  }else{
   const sun=['baseball','track','cross-country'].includes(sport)
   if(sun){
    const sy={softball:.4,baseball:.441,football:.33,track:.39,tennis:.34,lacrosse:.42,golf:.216,'cross-country':.41}[sport]
    const x=daylight?X+(lx-.5)*scaleX*zoom:X,y=Y+(sy-horizon)*scaleY*zoom
    const strength=rise*(.22+.59*exp(-((t-1.7)**2)/.44))
    bloom(x,y,W*.53,S*.23,'#ffa34e',strength*.58)

    if(daylight)for(let j=0;j<4;j++)shaft(x,y,x+S*(.74*sin(j*28)+.2*sin(t*.52)),H,S*(.02+.12*particles[j][1]),j%2?A:'#fff4c8',strength*.21)
   }
   if(indoor||sport==="soccer")for(let side of [-1,1]){
    const c=side<0?A:B
    const on=smooth((t-(side<0?.12:.42))/.56)
    const sweep=smooth((t-.42)/2.7)
    const x=X+side*(.5-lx)*scaleX*zoom,y=Y+(ly-horizon)*scaleY*zoom
    const ax=max(-S*.08,min(W+S*.08,x)),ay=max(-S*.05,y)
    const end=X+side*S*(.41-.46*sweep)
    const power=on*(.67+.33*sin(t*1.54+side*.25))
    bloom(ax,ay,W*.46,H*.36,c,.39*on)
    bloom(ax,ay,S*.13,S*.095,'#e4f6ff',.49*power)

    for(let j=-1;j<=1;j++){
     shaft(ax+j*S*.024,ay,end+S*j*.076,Y+.2*H,S*(.085+.015*cos(j)),j===0?'#effaff':c,power*(indoor?.18:.098))
    }
    bloom(end,Y+.036*H,S*.48,S*.104,c,power*.27)
    if(mirror){
     const rx=X+side*.32*S*zoom
     bloom(rx,Y+.26*H,S*.13,H*.36,c,mirror*power*.45)
     bloom(end,Y+.15*H,S*.24,S*.085,c,mirror*on*.33)
    }
   }
  }
  g.globalCompositeOperation='source-over'
  const edge=g.createRadialGradient(X,Y,.19*S,X,Y,.61*Math.hypot(W,H))
  edge.addColorStop(0,'#02071400');edge.addColorStop(1,'#000619cd');fill(edge)
 }
}
function makePitch(canvas,logo,tint){
 return entrance(canvas,logo,hero.dataset.clubScene,tint,hero.dataset.poolAccent,hero.ownerDocument.querySelector('[data-ss-venue]'))
}
}
})();