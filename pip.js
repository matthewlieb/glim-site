(()=>{
const $=s=>document.querySelector(s)
const media=matchMedia('(prefers-reduced-motion: reduce)')
let moving=!media.matches
const screens=[]
function screen(parent,i,x,y,w,h,total=240){
 const canvas=document.createElement('canvas')
 canvas.width=44;canvas.height=68
 canvas.setAttribute('aria-hidden','true')
 Object.assign(canvas.style,{left:x/7.2+'%',top:100*y/total+'%',width:w/7.2+'%',height:100*h/total+'%'})
 $(parent).append(canvas)
 screens.push({canvas,i})
 return canvas
}
const hero=screen('#photo',0,178,138,95,157,480)
;[[108,71,57,83],[332,71,56,83],[559,71,56,83],[111,67,55,83],[337,67,56,83],[567,67,55,83]].forEach((area,i)=>screen(i<3?'#trio':'#studio',i,...area))
const dark='#1c3535',fill=['#50dec0','#ff7047','#c9aded','#ffdc68','#b7ed51','#6abcfa']
function draw(canvas,i,t,empty=false){
 const g=canvas.getContext('2d'), stage=canvas.width===44, shade=['#147665','#95311b','#56406a','#935b20','#406025','#285886'][i]
 g.clearRect(0,0,canvas.width,canvas.height)
 function r(x,y,w,h,c){g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),w,h)}
 function disk(x,y,w,h,c){for(let j=-h;j<=h;j++){const a=Math.round(w*Math.sqrt(1-(j/h)**2));r(x-a,y+j,2*a+1,1,c)}}
 function star(x,y,c){r(x-1,y,3,1,c);r(x,y-1,1,3,c)}
 if(stage){
  const sky=['#86d9f8','#ffd08c','#b2a5ef','#ffca9a','#192f65','#ffc8dc'][i]
  r(0,0,44,68,sky)
  if(i===1){r(0,20,44,44,'#ffae79');r(0,32,44,30,'#fb93aa');disk(31,26,7,7,'#ffefa6')}
  if(i===2){disk(34,10,6,6,'#fff4b4');disk(31,8,5,5,sky)}
  if(i===4){for(let k=0;k<5;k++)star(4+8*k,6+k%3*5,'#ffdf71')
   for(const x of [4,38])for(let j=0;j<4;j++)for(let k=0;k<8;k++)r(x-k,21+j*7+k,2*k+1,2,'#277576')
  }else if(i!==1)for(const x of [3,31]){let a=x+Math.round(2*Math.sin(t)),b=x===3?12:21;r(a-6,b,16,3,'#fff8e8');r(a-2,b-3,7,4,'#fff8e8')}
  r(0,55,44,13,['#a7dc57','#9cd458','#9990ca','#e9ac4c','#399786','#4398df'][i])
  if(i===5)for(let x=0;x<44;x+=2)r(x,54+Math.round(2*Math.sin(x*.52+t*2)),2,3,'#d7f4ff')
  if(!i){star(4,60,'#fffaca');star(38,63,'#fffaca');r(3,60,3,1,'#fff')}
  if(empty){star(22,40,'#fff9ba');return}
  disk(22,58,11,2,i===4?'#1b595a':'#0002')
 }
 g.save()
 const jump=Math.max(0,Math.sin(t*2)),hop=Math.max(0,Math.sin(t*2.6))
 const x=[0,Math.sin(t*3)*4,0,0,Math.sin(t*1.3)*6,Math.sin(t)*4][i]
 const y=[-9*jump,Math.sin(t*6)*1.5,1.5*Math.sin(t*1.7),-2*Math.sin(t*2),-10*hop,-5+4*Math.sin(t*2.4)][i]
 g.translate(stage?6+Math.round(x):0,stage?29+Math.round(y):0)
 if(i===0){r(15,3,2,10,shade);for(const a of [5,17]){const b=a===5?2+Math.round(Math.sin(t*4)):1;disk(a+5,b+2,5,3,shade);r(a+2,b+1,7,3,'#a5d64d')}}
 if(i===1)for(const a of [6,22]){for(let k=0;k<7;k++)r(a+2-Math.floor(k/2),k+2,1+k,2,shade);r(a+1,6,3,4,'#ffda65')}
 if(i===2||i===4)for(const a of [9,23]){disk(a,9,5,i===2?9:5,shade);disk(a,9,3,i===2?7:4,fill[i]);if(i===2)r(a-1,4,3,7,'#f1ceda')}
 if(i===5){r(15,0,3,5,'#ae323b');disk(16,7,11,4,'#bb3035');r(7,4,13,3,'#e34b46')}
 for(const a of [7,20]){r(a,26,6,5,shade);r(a+1,26,4,3,fill[i])}
 disk(16,18,14,11,shade);disk(16,18,12,10,fill[i]);r(8,12,4,1,'#ffffff88')
 for(const a of [9,20]){
  if(i===2||t%3.7>3.5)r(a-1,17,5,1,dark)
  else r(a,15,3,4,dark)
  r(a-2,20,5,2,'#ff9a9a')
  if(i===1){r(a===9?7:22,13,3,2,dark);r(a===9?10:19,14,3,2,dark)}
  if(i===3){g.strokeStyle=dark;g.lineWidth=1;g.strokeRect(a-2.5,12.5,8,8);r(14,16,4,1,dark)}
 }
 r(14,20,1,1,shade);r(18,20,1,1,shade);r(15,21,3,1,shade)
 if(i===4){r(4,23,25,3,'#da3d2f');r(23,25,4,5,'#da3d2f')}
 if(i===2){const a=15-Math.round(t*6%14);r(27,a,5,1,'white');r(27,a+4,5,1,'white');for(let k=1;k<4;k++)r(31-k,a+k,1,1,'white')}
 if(i===3&&t%3<1)star(23,13,'white')
 if(i===5)star(1,Math.round(12+Math.sin(t*2)*5),'#fff')
 g.restore()
}
const ask=$('#ask'),icon=$('#ask canvas'),qa=$('#qa'),motion=$('#motion')
let flying=false,flight
function still(){
 motion.textContent=moving?'Pause animations':'Play animations'
 if(!moving)flight?.cancel()
 for(const {canvas,i} of screens)draw(canvas,i,0)
 draw(icon,0,0)
}
still()
let last=0
function frame(time){
 if(moving&&time-last>67){
  last=time
  for(const {canvas,i} of screens){
   const b=canvas.getBoundingClientRect()
   if(b.width&&b.top<innerHeight&&b.bottom>0)draw(canvas,i,time/1000,flying&&canvas===hero)
  }
  draw(icon,0,time/1000)
 }
 requestAnimationFrame(frame)
}
requestAnimationFrame(frame)
motion.onclick=()=>{moving=!moving;still()}
media.addEventListener('change',()=>{moving=!media.matches;still()})
function launch(){
 const a=hero.getBoundingClientRect(),b=icon.getBoundingClientRect()
 if(!moving||a.width<1||a.top<0||a.bottom>innerHeight||!qa.hidden||!hero.animate)return
 const fly=document.createElement('canvas')
 fly.width=fly.height=32;fly.id='fly';fly.setAttribute('aria-hidden','true')
 document.body.append(fly);draw(fly,0,0)
 const x=a.left+a.width*.5-27,y=a.top+a.height*.68-27,dx=b.left+b.width/2-27-x,dy=b.top+b.height/2-27-y
 const frames=Array.from({length:81},(_,j)=>{
  const t=j/80,arc=Math.sin(t*Math.PI),spin=t*2*Math.PI
  const px=x+dx*t+arc*Math.cos(spin)*Math.min(100,innerWidth*.18)
  const py=y+dy*t-arc*140+Math.sin(spin*1.4)*arc*75
  const scale=(1-t)*a.width*.73/54+t*b.width/54+arc*.7
  return {transform:'translate('+px+'px,'+py+'px) rotate('+(t*360)+'deg) scale('+scale+')'}
 })
 flying=true;ask.style.opacity='0';ask.style.pointerEvents='none'
 flight=fly.animate(frames,{duration:1550,easing:'cubic-bezier(.25,.02,.3,1)',fill:'forwards'})
 flight.onfinish=flight.oncancel=()=>{
  fly.remove();flying=false;ask.style.opacity='';ask.style.pointerEvents=''
  if(moving)ask.animate([{transform:'scale(.86)'},{transform:'scale(1.1)'},{transform:'none'}],{duration:350})
 }
}
function ready(){setTimeout(launch,550)}
if($('#product').complete)ready();else $('#product').addEventListener('load',ready,{once:true})
for(const ev of ['resize','scroll'])window.addEventListener(ev,()=>{if(flying)flight.cancel()},{passive:true})
ask.onfocus=()=>{if(flying)flight.cancel()}
const faq=[
 ['How much?',/price|how much|cost|\$|usd|early|discount|99|pledge|pay\b/,'The planned Kickstarter early bird is $99 USD. Joining is free. A signup doesn’t reserve a reward or charge you.','#waitlist','Join the waitlist'],
 ['How small?',/size|big|small|measure|tall|wide|dimensions|weigh|pocket|thick|scale/,'The USB test body is 80 × 52 × 40 mm in CAD. We’re aiming for 60 × 42 × 25 mm. Final dimensions and weight are still open.','#scale','Compare sizes'],
 ['Camera',/camera|snapshot|photo|picture|lens|shutter|pixel|video|resolution|image/,'A opens the viewfinder. Tap A again to take a photo. The bench firmware targets 640 × 480 JPEGs and keeps the last 18 across all pets. We still need real camera tests.','#camera','Try the shutter'],
 ['When can I buy?',/when|release|ship|deliver|order|available|launch|kickstarter|waitlist|buy|date|reserve|join|email/,'No launch or shipping date yet. Leave your email for the Kickstarter launch. You can choose a color without committing to buy.','#waitlist','Sign up'],
 ['Meet the pets',/color|colour|mint|berry|cloud|fig|mochi|pip|pet|shell|personality|character|honey|night|clear/,'I’m Glim! Mint, Berry and Cloud are the first color ideas. All six pets can live in any shell. Your pick helps us decide what to make.','#colours','See the colors'],
 ['Memories',/memory|memories|remember|scrapbook|album|friend|diary|recogn|save|storag/,'Glim remembers the friends you name in photos, and gets excited when it sees them again. It never recognizes faces: it only knows the names you tell it.','classic.html#try','Try it in the demo'],
 ['Privacy',/privacy|data|private|delete|secure|consent/,'Questions here stay in this tab. The demo keeps its pet in your browser. The separate waitlist stores your email and optional color for launch.','#waitlist','Waitlist details'],
 ['How it works',/wifi|wi-fi|talk|app|phone|ai\b|power|batter|usb|offline|voice|charg|model|subscription|work|what is glim|what does|prototype|test|real/,'Glim is a pocket camera with a little pet. The first build uses USB power. Optional AI runs through a computer companion. Wireless use, battery life and final service pricing aren’t settled.','#inside','Prototype status']
]
const answer=$('#answer'),field=$('#qa input')
function reply(row){
 answer.replaceChildren()
 if(!row){answer.textContent='I’m still learning. I can help with price, timing, camera, memories, size, power, privacy and colors.';return}
 const a=document.createElement('a');a.href=row[3];a.textContent=row[4]+' →';a.onclick=()=>toggle(false)
 answer.append(row[2]+' ',a)
}
for(const row of faq.slice(0,5)){const b=document.createElement('button');b.textContent=row[0];b.onclick=()=>reply(row);$('#topics').append(b,' ')}
function toggle(open){qa.hidden=!open;ask.setAttribute('aria-expanded',String(open));if(open)$('#closeQA').focus({preventScroll:true});else ask.focus({preventScroll:true})}
ask.onclick=()=>toggle(qa.hidden)
$('#closeQA').onclick=()=>toggle(false)
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!qa.hidden)toggle(false)})
$('#qa form').onsubmit=e=>{e.preventDefault();const text=field.value.trim().toLowerCase();reply(faq.find(x=>x[1].test(text)));field.value=''}
$('#snap').onclick=()=>{
 const taken=$('#camera').classList.toggle('taken')
 $('#snap').textContent=taken?'Back to the camera':'Try the shutter'
 $('#prompt').textContent=taken?'“Is that a marshmallow or a meteorite? I’m saving this one.” — Glim, day one':'Glim asks, “Show me something that made you laugh.” Point Glim at your friends and press the shutter on top.'
 $('#camera .snap').setAttribute('aria-hidden',String(!taken))
}
})()
