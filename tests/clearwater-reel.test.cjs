const fs=require("fs"), A=require("node:assert/strict"), {JSDOM}=require("jsdom"), {Liquid}=require("liquidjs");
// Run with node --test tests/clearwater-reel.test.cjs (jsdom and liquidjs).
const read=p=>fs.readFileSync(require('node:path').resolve(__dirname,'..',p),"utf8");
const snippet=k=>read('snippets/'+k+'.liquid').replace(/{% doc %}[\s\S]*?{% enddoc %}/g,'');
const engine=new Liquid();
engine.registerFilter('image_url',a=>a.src||a);
engine.registerFilter('asset_url',a=>'/assets/'+a);
engine.registerFilter('money_without_trailing_zeros',a=>'$'+a/100);
engine.registerFilter('stylesheet_tag',a=>'');
const reel=snippet('ss-clearwater-reel');
const html=snippet('ss-guest-home-nav')+snippet('ss-guest-home').replace(/{% render 'ss-clearwater-reel' %}/,()=>reel);
const handles=reel.match(/assign examples = '([^']+)'/)[1].split(',');
const script=read('assets/ss-showcase.js');
async function setup({reduced=false,absent=-1,bad='',back=true}={}){
 const all_products=Object.fromEntries(handles.map((h,i)=>[h,{tags:[i===absent?'another-store':'clearwater-sharks-3978'],featured_image:'/f'+i+'.jpg',images:[
  {src:'/f'+i+'.jpg',alt:i===3?'Youth Team Tee':'Hoodie, front view'},
  {src:'/m'+i+'.jpg',alt:i===3?'Youth Team Tee':'Hoodie on a model, back view'},
  {src:'/mf'+i+'.jpg',alt:'Hoodie on a model, front view'},
  ...(back?[{src:'/b'+i+'.jpg',alt:'Hoodie, back view'}]:[])
 ],price:[4900,2800,4600,2000,2900,3900][i],url:'/products/'+h}]));
 const out=await engine.parseAndRender(html,{all_products,routes:{root_url:'/'}});
 const dom=new JSDOM(out,{pretendToBeVisual:true,runScripts:'outside-only',url:'https://stellasageco.com/'}),w=dom.window,d=w.document;
 const $=s=>d.querySelector(s),all=s=>Array.from(d.querySelectorAll(s));
 A.equal(all('.cw-slide').length,6-(absent>=0));
 let clock=0,counter=0,observer,animationCount=0,cutouts=0; const timers=new Map();
 w.performance.now=()=>clock;
 const media=Object.assign(new w.EventTarget(),{matches:reduced});w.matchMedia=()=>media;
 w.IntersectionObserver=class{constructor(fn){observer=fn}observe(){}};
 w.setTimeout=(fn,delay=0)=>{timers.set(++counter,{fn,due:clock+delay});return counter};
 w.clearTimeout=id=>timers.delete(id);
 w.requestAnimationFrame=fn=>w.setTimeout(()=>fn(clock),16); w.cancelAnimationFrame=w.clearTimeout;
 w.Element.prototype.getAnimations=()=>[];
 w.Element.prototype.animate=function(frames){
   for(const frame of frames)A.doesNotMatch(frame.transform||'',/rotate|perspective|skew/);
   animationCount++;return {finished:Promise.resolve(),playState:'finished',currentTime:2500,cancel(){this.playState='idle'}}};
 w.HTMLImageElement.prototype.decode=async function(){if(bad&&this.src.includes(bad))throw Error("no image")};
 ['naturalHeight','naturalWidth'].forEach(k=>Object.defineProperty(w.HTMLImageElement.prototype,k,{get(){return 20}}));
 w.HTMLDialogElement.prototype.showModal=function(){this.open=true};
 w.HTMLDialogElement.prototype.close=function(){this.open=false;this.onclose?.()};
 w.HTMLCanvasElement.prototype.getContext=()=>new Proxy({
 getImageData(){const data=new Uint8ClampedArray(20*20*4).fill(255);for(let y=3;y<17;y++)for(let x=3;x<17;x++)data[(20*y+x)*4]=20;data[4*210]=255;return {data}},
 putImageData({data}){A.equal(data[3],0);A.equal(data[4*210+3],255);cutouts++},
 },{get:(t,k)=>t[k]||(()=>({addColorStop(){}}))});
 const flush=()=>new Promise(resolve=>setImmediate(resolve));
 async function tick(ms){const until=clock+ms;await flush();for(;;){const item=Array.from(timers).filter(([,t])=>t.due<=until).sort((a,b)=>a[1].due-b[1].due)[0];if(!item)break;const [id,{due,fn}]=item;timers.delete(id);clock=due;fn();await flush()}clock=until;await flush()}
 w.Path2D=class{};
 w.eval(script);await flush();
 const slot=()=>Number($('.cw-slide[data-pos="center"]')?.dataset.slot);
 const click=s=>$(s).click();
 const event=(target,type,props)=>target.dispatchEvent(Object.assign(new w.Event(type,{bubbles:true,cancelable:true}),props));
 return {w,d,$,all,tick,slot,click,event,media,observer,animations:()=>animationCount,cutouts:()=>cutouts};
}
const active='.cw-slide[data-pos="center"]',next='[data-move="1"]',prev='[data-move="-1"]';
(async()=>{
 let t=await setup(),{$,all,tick,slot,click,event,w}=t;
 await tick(1769); A.equal($('.cw-reel').hidden,true); await tick(17); A.equal(slot(),0);
 A.ok($('.art').classList.contains('has-reel'));A.equal(t.cutouts(),6);A.equal(all('.cw-back').length,3);
 A.equal(all('.cw-slide[tabindex="0"]').length,1); A.equal(all('.cw-slide[aria-hidden="false"]').length,1);
 A.equal($('.cw-current').textContent,'Shark Drip Hoodie · $49');
 A.equal(all('.cw-grid .product').length,6);
 A.equal($('.cw-grid .product .cw-item span').textContent,'Youth Team Tee');
 A.ok(!$('.cw-deck .cw-play'));
 A.equal($(active).dataset.back,'/b0.jpg'); A.equal($('.cw-current').href,$(active).href);
 A.doesNotMatch(read('assets/ss-showcase.css')+script,/rotateY|perspective|preserve-3d|flipTimer/);
 await tick(5583);A.equal(all('.show-back').length,0);A.equal(slot(),0);await tick(1);A.equal(slot(),1); await tick(5600);A.equal(slot(),2);await tick(5600);A.equal(slot(),0);
 console.log('PASS Liquid products, compositing, intro delay, 5.6s slideshow and wrap');
 click(next);A.equal(slot(),1);await tick(10000);A.equal(slot(),1);click(prev);A.equal(slot(),0);
 click('.cw-side');A.ok($(active).classList.contains('show-back'));
 A.match($('.cw-side').ariaLabel,/View front of/);await tick(12000);A.equal(slot(),0);
 click('.cw-side');A.ok(!$(active).classList.contains('show-back'));
 click('.cw-side');event($(active),'keydown',{key:'ArrowLeft'});A.equal(slot(),2);
 A.ok(!$(active).classList.contains('show-back'));
 event($(active),'keydown',{key:'ArrowRight'});A.equal(slot(),0);
 A.ok(!$(active).classList.contains('show-back'));
 const swipe=(x,y)=>{
  event($('.cw-stage'),'pointerdown',{isPrimary:true,clientX:120,clientY:20});
  event(w,'pointerup',{clientX:x,clientY:y});
 };
 swipe(70,110);A.equal(slot(),0);
 swipe(40,21);A.equal(slot(),1);
 swipe(201,19);A.equal(slot(),0);swipe(40,21);A.equal(slot(),1);
 click('.cw-play');await tick(5600);A.equal(slot(),2);
 t.observer([{isIntersecting:false}]);await tick(6000);A.equal(slot(),2);t.observer([{isIntersecting:true}]);await tick(5600);A.equal(slot(),0);
 event($('.cw-reel'),'pointerenter',{pointerType:'mouse'});await tick(10000);A.equal(slot(),0);
 event($('.cw-reel'),'pointerleave',{});await tick(5600);A.equal(slot(),1);
 click('.cw-grid .product');A.ok($('#view').open);
 A.equal($('#view .cw-views button').ariaLabel,'Youth Team Tee, photo 1 of 4');
 A.equal(new Set(all('#view .cw-views button').map(b=>b.ariaLabel)).size,4);
 A.match($('#view .desc a').href,/bella-canvas-youth-staple-tee-15\?sh=clearwater-sharks-3978&view=outreach/);click('.close');
 click('.cw-grid .product:nth-child(2)');
 A.equal(all('#view .cw-views button').length,4);
 A.equal($('#view .enlarge img').getAttribute('src'),'/f0.jpg');
 click('#view .cw-views button:nth-child(2)');
 A.equal($('#view .enlarge img').getAttribute('src'),'/m0.jpg');
 A.equal($('#view .cw-views button[aria-pressed=true]').ariaLabel,'Hoodie on a model, back view');
 click('#view .cw-views button:nth-child(3)');
 A.equal($('#view .enlarge img').getAttribute('src'),'/mf0.jpg');
 A.equal(all('#view .cw-views button[aria-pressed=true]').length,1);
 event($('#view .enlarge img'),'error',{});A.equal($('#view .enlarge img').getAttribute('src'),'/f0.jpg');
 click('.close');A.equal(all('#view .cw-views').length,0);
 console.log('PASS on-model quick preview, error fallback, clean close');
 console.log('PASS manual buttons, pause, manual reverse, keyboard, swipe, play, offscreen stop, product link');
 click('#teams .team:nth-child(2)');await tick(10000);A.ok($('.cw-reel').hidden);click('#teams .team');await tick(1786);A.equal(slot(),0);A.ok(!$('.cw-reel').hidden);
 console.log('PASS team switch and reentry');
 const red=await setup({reduced:true});await red.tick(16);A.equal(red.slot(),0);A.equal(red.animations(),0);A.equal(red.$('.cw-play').ariaLabel,'Play slideshow');await red.tick(20000);A.equal(red.slot(),0);
 red.click(next);A.equal(red.slot(),1);red.click(".cw-side");A.ok(red.$(active).classList.contains('show-back'));A.equal(red.animations(),0);
 red.media.matches=false;red.media.dispatchEvent(new red.w.Event('change'));await red.tick(5600);A.equal(red.slot(),2);
 red.media.matches=true;red.media.dispatchEvent(new red.w.Event('change'));await red.tick(20000);A.equal(red.slot(),0);A.equal(red.$('.cw-play').ariaLabel,'Play slideshow');
 console.log('PASS reduced motion startup, manual, live preference changes');
 for(const opts of [{absent:1},{bad:'f2.jpg'}]){const fail=await setup(opts);await fail.tick(10000);A.ok(fail.$('.cw-reel').hidden);A.ok(!fail.$('.art').classList.contains('has-reel'))}
 const noback=await setup({back:false});await noback.tick(1786);A.equal(noback.slot(),0);A.equal(noback.all('.cw-back').length,0);A.ok(noback.$('.cw-side').hidden);
 console.log('PASS missing product, image failure fallback, front-only media');
 w.URL.createObjectURL=()=> 'blob:preview'; w.URL.revokeObjectURL=()=>{};
 await $('#file').onchange({target:{files:[new w.File(['logo'],'logo.png',{type:'image/png'})]}});
 await tick(10000); A.ok($('.cw-reel').hidden);A.equal(all('#products .product').length,3);A.ok($('.cw-demo').hidden);
 click('#reset');await tick(16);A.ok(!$('.cw-reel').hidden);A.equal(all('.cw-grid .product').length,6);
 console.log('PASS logo upload and reset');
 click('.cw-side');A.ok($(active).classList.contains('show-back'));click('#replay');await tick(1786);
 A.equal($(active).classList.contains('show-back'),false);A.match($('.cw-side').ariaLabel,/View back of/);
 console.log('PASS replay after back view restores accessible action label');
})().catch(e=>{console.error(e);process.exitCode=1});
