(()=>{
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
 return [hex(first),second?hex(second):alt]
 }catch{return [base,alt]}
}

window.ssVenuePalette=function(main,hero,logo){

 let pair=colors(logo,hero.dataset.tint||'#38bfd1',hero.dataset.poolAccent||'#13263d')
 const brightness=x=>[1,3,5].reduce((s,n,i)=>s+parseInt(x.slice(n,n+2),16)*[.299,.587,.114][i],0)
 pair.sort((a,b)=>brightness(b)-brightness(a))
 main.style.setProperty('--match-accent',pair[0])
 main.style.setProperty('--venue-ink',brightness(pair[1])>126?'#102038':pair[1])
}

const main=document.getElementById('MainContent'),hero=main?.querySelector('[data-club-sport]'),logo=hero?.querySelector('.ps-logo-img')
if(!logo)return
const apply=()=>window.ssVenuePalette(main,hero,logo)
if(logo.naturalWidth)apply()
logo.addEventListener('load',apply)
})()