const by=id=>document.getElementById(id)
let secret='',timer,generation=0
function lock(){
 clearTimeout(timer)
 generation++
 secret=''
 by('key').value=''
 by('report').hidden=by('lock').hidden=true
 by('locked').hidden=false
 by('problem').textContent=''
 by('key').focus()
}
function reset(){
 clearTimeout(timer)
 if(secret)timer=setTimeout(lock,900000)
}
by('lock').onclick=lock
window.addEventListener('pagehide',lock)
for(const type of ['keydown','pointerdown'])window.addEventListener(type,reset)
function draw({total,recent,colors}){
 by('total').textContent=total.toLocaleString()
 by('recent').textContent=recent.toLocaleString()
 by('picked').textContent=(total-colors.Unspecified).toLocaleString()
 const palette={Mint:'#78ceac',Berry:'#fd716d',Cloud:'#c4b5ed',Unspecified:'#c6cabe'}
 by('bars').replaceChildren()
 for(const [name,count] of Object.entries(colors)){
  const pct=total?100*count/total:0
  const label=document.createElement('div'),amount=document.createElement('span')
  label.className='line'
  label.textContent=name==='Unspecified'?'No preference':name
  amount.className='right';amount.textContent=count.toLocaleString()+'  ·  '+Number(pct.toFixed(1))+'%'
  label.append(amount)
  const bar=document.createElement('div'),fill=document.createElement('i')
  bar.className='track';fill.style.width=pct+'%';fill.style.background=palette[name]
  bar.append(fill);by('bars').append(label,bar)
 }
 by('update').textContent='Updated '+new Date().toLocaleString()
 by('locked').hidden=true;by('report').hidden=by('lock').hidden=false
}
async function load(csv=false){
 const id=++generation
 by('problem').textContent=''
 const controls=document.querySelectorAll('button:not(#lock)')
 controls.forEach(b=>b.disabled=true)
 try{
  const r=await fetch(csv?'/api/list':'/api/summary',{headers:{Authorization:'Bearer '+secret},cache:'no-store',redirect:'error',signal:AbortSignal.timeout(20000)})
  if(id!==generation)return
  if(r.status===401){lock();by('problem').textContent='Check the admin key and try again.';return}
  if(!r.ok)throw Error()
  const data=await (csv?r.blob():r.json())
  if(id!==generation)return
  if(csv){
    const a=document.createElement('a')
    a.href=URL.createObjectURL(data);a.download='glim-waitlist-'+new Date().toISOString().slice(0,10)+'.csv'
    document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),30000)
  }else draw(data)
  reset()
 }catch{if(id===generation)by('problem').textContent='Unable to load the waitlist. Please retry.'}
 finally{controls.forEach(b=>b.disabled=false)}
}
by('locked').onsubmit=e=>{e.preventDefault();secret=by('key').value.trim();by('key').value='';reset();load()}
by('refresh').onclick=()=>load()
by('csv').onclick=()=>load(true)
