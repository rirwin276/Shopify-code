/* Run with node tests/js_harness/storefront_logo_fit_harness.js */
'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const js = fs.readFileSync(path.join(__dirname, '../../assets/ss-storefront-v3.js'), 'utf8');
const helpers = js.slice(js.indexOf(' function measureLogoInk('), js.indexOf(' var inkRequests='));
const { measureLogoInk, fitLogoInk } = new Function(helpers + '\nreturn {measureLogoInk,fitLogoInk};')();
function pixels(w,h,x1,y1,x2,y2){
  const p = new Uint8ClampedArray(w*h*4);
  for(let y=y1;y<y2;y++) for(let x=x1;x<x2;x++) p[(y*w+x)*4+3]=255;
  return p;
}
let checked=0;
for(const [w,h,x1,y1,x2,y2] of [
  [192,192,35,60,160,130],[192,192,64,18,130,175],
  [192,192,24,24,168,168],[192,192,80,7,177,110],
  [192,80,0,0,192,80],[192,192,0,0,192,192],[192,192,90,91,101,100]
]){
  const ink=measureLogoInk(pixels(w,h,x1,y1,x2,y2),w,h);
  assert.ok(ink);
  for(const [sw,sh] of [[280,168],[330,190],[356,216],[380,285]]){
    const f=fitLogoInk(ink,sw,sh), iw=f.width*sw/100,ih=f.height*sh/100;
    const left=f.left*sw/100+ink.left*iw,top=f.top*sh/100+ink.top*ih;
    const bw=ink.width*iw,bh=ink.height*ih;
    assert.ok(left>=-0.001&&top>=-0.001&&left+bw<=sw+.001&&top+bh<=sh+.001);
    assert.ok(Math.abs(left+bw/2-sw/2)<.001&&Math.abs(top+bh/2-sh/2)<.001);
    assert.ok(Math.abs(iw/ih-w/h)<.001);
    const a=2*Math.PI/180;
    assert.ok(1.075*(bw/2*Math.cos(a)+bh/2*Math.sin(a))+sw*.01<=sw/2+.01);
    assert.ok(1.075*(bw/2*Math.sin(a)+bh/2*Math.cos(a))+sh*.01<=sh/2+.01);
    checked++;
  }
}
assert.equal(measureLogoInk(new Uint8ClampedArray(48*48*4),48,48),null);
assert.equal(fitLogoInk({left:0,top:0,width:1,height:1,ratio:1},0,0),null);
console.log('PASS: '+checked+' shape/viewport combinations, centered bounds, aspect ratio, entrance overshoot, and safe fallback.');
