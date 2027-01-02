const assert=require('node:assert/strict'),fs=require('node:fs');
let src=fs.readFileSync('assets/ss-storefront-v3.js','utf8')
const catalog=Function(src.slice(src.indexOf('function catalogControls(doc)'),src.indexOf('var initializedCards=new WeakSet()'))+';return catalogControls')()
global.MutationObserver=class {observe(){}}
for(const enabled of [false,true]){
const el=(data={})=>({dataset:data,classList:{toggle(){}},addEventListener(k,fn){this[k]=fn},setAttribute(){},toggleAttribute(){},getBoundingClientRect(){return {top:80,bottom:90}}})
const buttons=['all','youth','shared'].map(ssCategory=>el({ssCategory}))
const grid=el({lastPage:'1'}),team=el({ssCategories:'youth'}),shared=el({sharedGear:'shared'}),controls=el(),empty=el()
grid.children=[team];team.matches=()=>true; shared.querySelectorAll=()=>[1,2]
controls.querySelectorAll=()=>buttons;empty.querySelector=()=>el()
let root=el();root.querySelector=k=>({'.product-grid':grid,'[data-ss-catalog-controls]':controls,'.ss-filter-empty':empty,'[data-shared-gear]':enabled?shared:null})[k]??(k==='[data-shared-gear]'?null:el())
root.querySelectorAll=()=>enabled?[shared]:[]
catalog({defaultView:{getComputedStyle:()=>({})},querySelector:()=>root})
assert.equal(buttons[2].hidden,!enabled)
if(enabled)for(const k of [0,2,1,2,0]){buttons[k].click();assert.equal(team.hidden,k===2);assert.equal(shared.hidden,k!==2)}
}
console.log('Category tests passed')
