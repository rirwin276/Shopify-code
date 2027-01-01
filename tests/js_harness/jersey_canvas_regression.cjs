'use strict';
// Run: node --test tests/personalization-regression.cjs
// Dependency: @napi-rs/canvas (real Skia Canvas2D, not a mocked drawing API).
// Permanent, self-contained runtime coverage of the current repository files.
// Actual glyph/layout data; synthetic artwork; no network or store writes.
const {test} = require('node:test');
const assert = require('node:assert/strict');
const {readFileSync} = require('node:fs');
const {createHash} = require('node:crypto');
const {createCanvas,Path2D} = require('@napi-rs/canvas');
const app = require('node:fs').existsSync('pro_builders/common/design_browser.js');
const glyphs = JSON.parse(readFileSync(app?'pro_builders/common/diamond.json':'tests/js_harness/jersey_glyph_fixture.json','utf8'));
const paths = app ? [['Pro Builder','pro_builders/common/design_browser.js']] : [
  ['Cart/account proof','assets/ss-jersey-proof.js'],['Product page','blocks/buy-buttons.liquid']
];
const read = path => readFileSync(path,'utf8');
const section = (s,start,end) => {
  const a=s.indexOf(start), b=s.indexOf(end,a+start.length);
  assert(a>=0 && b>a, 'Missing renderer boundary');
  return s.slice(a,b);
};
const diamond = s => section(s,'  function drawDiamond(canvas,art,name,number){','  function drawPlayer(canvas,name,number){');
const player = s => {
  const marker='  function drawPlayer(canvas,name,number){';
  return section(s,marker,'\n  }\n')+'\n  }\n';
};
const football = s => section(s,'  function drawDiamond(canvas,art,name,number){','    if(selectedCamo && art.camoPaths){');
const legacy = s => section(s,'    if(selectedCamo && art.camoPaths){','  function drawPlayer(canvas,name,number){');
const makeArt = (key,layout) => {
  const a=createCanvas(360,360),c=a.getContext('2d');
  // Nonempty, transparent fixture with colors that exercise football tinting.
  c.fillStyle='#a32dd1';c.fillRect(0,0,110,100);
  c.fillStyle='#f06f06';c.fillRect(110,0,110,100);
  c.fillStyle='#ed001b';c.fillRect(220,0,110,100);
  a.template=key==='soft-freedom-v2'?'soft-freedom-v1':key;
  if(key!=='flag-batter-v2')a.diamond=glyphs;
  a.layout=layout;
  a.camoPaths=[new Path2D('M0 0H80V80H0Z'),new Path2D('M90 0H170V80H90Z')];
  a.wood=createCanvas(24,24);
  const w=a.wood.getContext('2d');w.fillStyle='#555a24';w.fillRect(0,0,24,24);w.fillStyle='#986b3d';w.fillRect(8,0,8,24);
  return a;
};
const digest = c => createHash('sha256').update(c.getContext('2d').getImageData(0,0,c.width,c.height).data).digest('hex');
function render(s,key,layout,name,number,palette='',fill='White'){
  const art=makeArt(key,layout),document={createElement(tag){assert.equal(tag,'canvas');return createCanvas(1,1)}};
  const draw=new Function('Path2D','document','q','lettering','selectedCamo','art',
    '"use strict";\n'+diamond(s)+player(s)+'\nreturn drawPlayer;'
  )(Path2D,document,()=>({value:fill}),s.includes('const fill=lettering.value;')?{value:fill}:fill,palette,art);
  const aspect=key.startsWith('fb-')?1:key==='flag-batter-v2'?2:key==='soft-mom-v1'?3300/3500:key==='soft-dad-v1'?4100/3500:
    layout?layout.at(-1)/layout.at(-2):3310/2970;
  const canvas=createCanvas(320,Math.round(320*aspect));
  draw(canvas,name,number);
  const hash=digest(canvas);
  // Release native bitmap allocations promptly on memory-limited runners.
  canvas.width=canvas.height=1;art.width=art.height=1;
  if(art.fbImage)art.fbImage.width=art.fbImage.height=1;
  if(art.wood)art.wood.width=art.wood.height=1;
  return hash;
}
const layouts={...glyphs.layouts,'soft-freedom-v2':glyphs.layouts['soft-freedom-v1']};
for(const v of [3,4,5,6])layouts['soft-freedom-v'+v]=[1060,542,615,244,59,0,225,203,2690,3794];
for(const v of [7,8])layouts['soft-freedom-v'+v]=[1076,612,589,196,57,-.048,210,198,2690,3794];
const existing=[...Object.keys(layouts),'camo-diamond-v1','soft-mom-v1','soft-dad-v1','flag-batter-v2'];
const footballKeys=['1','2','3','4','5','6','9','s','f','b'].map(v=>'fb-'+v+'-v1');
const palette='194cabf29b38';
const cases=[['LI','7'],['RIVERA','07'],['WASHINGTON','123']];
for(const [surface,path] of paths){
  if(process.env.SURFACE && surface!==process.env.SURFACE)continue;
  const fixed=read(path);
  test(surface+': no football-only name-only condition in non-football renderer',()=>{
    assert.doesNotMatch(legacy(fixed),/if\s*\(\s*ix\s*===\s*['"]b['"]\s*\)/);
  });
  for(const key of existing){
    // Older Flag variants v2-v7 are storefront-only; their layouts in the
    // product/cart wrappers differ from the catalog's v8 override.
    if(surface==='Pro Builder' && /^soft-freedom-v[2-7]$/.test(key))continue;
    const layout=layouts[key];
    const configs=[['','White']];
    if(['ice-camo-v1','camo-diamond-v1'].includes(key))configs.push([palette,'White']);
    if(key.startsWith('stitch-'))configs.push(['','Yellow'],['','Camo']);
    for(const [p,f] of configs)test(surface+': '+key+(p?' custom palette':f==='White'?'':' '+f),()=>{
      for(const [n,d] of cases){
        const output=render(fixed,key,layout,n,d,p,f);
        assert.equal(output,render(fixed,key,layout,n,d,p,f),'identical input rendered differently');
        if(key!=='soft-mom-v1')assert.notEqual(output,render(fixed,key,layout,'MASON',d,p,f),'Name edit did not alter rendered pixels');
      }
      // Verify the number actually influences rendered pixels, not merely
      // successful completion after swallowing the error.
      assert.notEqual(render(fixed,key,layout,'RIVERA','1',p,f),render(fixed,key,layout,'RIVERA','98',p,f));
    });
  }
  for(const key of footballKeys){
    const palettes=[''];
    if(['fb-1-v1','fb-4-v1','fb-9-v1','fb-b-v1'].includes(key))palettes.push(palette);
    for(const p of palettes)test(surface+': '+key+(p?' custom palette':''),()=>{
      for(const [n,d] of cases){
        assert.equal(render(fixed,key,null,n,d,p),render(fixed,key,null,n,d,p),'football pixels not deterministic');
      }
      const a=render(fixed,key,null,'RIVERA','1',p),b=render(fixed,key,null,'RIVERA','98',p);
      if(key==='fb-b-v1'){
        assert.equal(a,b,'name-only ball should ignore number');
        assert.notEqual(a,render(fixed,key,null,'WASHINGTON','1',p),'name-only ball did not respond to name');
      }else assert.notEqual(a,b,'number did not change rendered pixels');
    });
  }
}
