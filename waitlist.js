const form = document.querySelector('#signup')
const submit = form.querySelector('[type=submit]')
const choices = Array.from(form.querySelectorAll('[data-color]'))
const photo = document.querySelector('#photo')
const product = document.querySelector('#product')
const caption = document.querySelector('#preview-label')
const original = {src:product.src, alt:product.alt, text:caption.textContent}
let color = ''
choices.forEach((btn,i)=>btn.addEventListener('click',()=>{
  color = color===btn.dataset.color ? '' : btn.dataset.color
  choices.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.color===color)))
  const pet = ['Glim','Fig','Mochi'][i]
  photo.classList.toggle('show',!!color)
  photo.style.setProperty('--shift',(-100*i/3)+'%')
  product.src=color?'trio.png':original.src
  product.alt=color?color+' Glim with '+pet:original.alt
  caption.textContent=color?color+' · '+pet+' · Concept render · Any pet can live in any shell':original.text
}))
submit.disabled=false
form.addEventListener('submit',async event=>{
  event.preventDefault()
  if(submit.disabled)return
  const error=document.querySelector('#problem')
  error.textContent=''
  const data={email:form.elements.email.value.trim(),website:form.elements.website.value,color,consent:true}
  submit.disabled=true
  choices.forEach(b=>b.disabled=true)
  form.elements.email.readOnly=true
  submit.textContent='Joining…'
  try{
    const r=await fetch('/api/waitlist',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data),signal:AbortSignal.timeout(15000)})
    if(r.status===204){
      form.reset()
      form.hidden=true
      const joined=document.querySelector('#joined')
      joined.hidden=false
      joined.focus()
    }else if(r.status===422)error.textContent='Please check your email address and try again.'
    else if(r.status===429)error.textContent='Please wait a minute before trying again.'
    else throw Error('Signup unavailable')
  }catch{
    error.textContent='We couldn’t confirm your signup. Please try again.'
  }finally{
    submit.disabled=false
    submit.textContent='Join waitlist →'
    form.elements.email.readOnly=false
    choices.forEach(b=>b.disabled=false)
  }
})
