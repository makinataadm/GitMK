// Melhorias opcionais: as páginas públicas funcionam sem este arquivo, menos o envio do formulário.
document.querySelectorAll('.article pre,.install pre').forEach(pre=>{
  const b=document.createElement('button');b.type='button';b.className='copy';b.textContent='Copiar'
  b.onclick=async()=>{try{await navigator.clipboard.writeText(pre.querySelector('code').textContent.trimEnd());b.textContent='Copiado'}catch{b.textContent='Selecione e copie'}setTimeout(()=>b.textContent='Copiar',1800)}
  const box=document.createElement('div');box.className='codebox';pre.replaceWith(box);box.append(b,pre)
})
const filters=document.querySelector('#filters')
if(filters)filters.onchange=e=>{if(e.target.name!=='q')filters.requestSubmit()}
const contact=document.querySelector('#contact')
if(contact)contact.onsubmit=async e=>{
  e.preventDefault()
  const button=contact.querySelector('button'),status=contact.querySelector('[role=status]')
  button.disabled=true;status.textContent='Enviando…'
  try{
    const r=await fetch('/backend/rest/v1/rpc/submit_request',{method:'POST',headers:{apikey:contact.dataset.key,'Content-Type':'application/json'},body:JSON.stringify({...Object.fromEntries(new FormData(contact)),product_ids:[]})})
    if(!r.ok)throw Error()
    contact.reset();status.textContent='Mensagem recebida. A resposta vai para o e-mail informado.'
  }catch{status.textContent='Falha ao enviar. Confira os dados e tente novamente.'}
  button.disabled=false
}
// Conta a abertura da página e a ida ao site oficial. Envia só o item, sem identificar quem visita.
const item=document.querySelector('[data-item]')
if(item){
  let master=false;try{master=Object.keys(localStorage).some(k=>/^sb-.+-auth-token$/.test(k))}catch{}
  const register=exit=>{if(!master)fetch('/backend/rest/v1/rpc/register_click',{method:'POST',keepalive:true,headers:{apikey:item.dataset.key,'Content-Type':'application/json'},body:JSON.stringify({p_item:item.dataset.item,p_exit:exit})}).catch(()=>{})}
  if(performance.getEntriesByType('navigation')[0]?.type==='navigate')register(false)
  const official=item.querySelector('.detail .btn')?.href
  for(const type of ['click','auxclick'])item.addEventListener(type,e=>{if(official&&e.button<2&&e.target.closest('a')?.href===official)register(true)})
}
// Google Analytics: só é carregado depois do aceite. A escolha fica em localStorage.
const analytics=document.body.dataset.analytics
if(analytics){
  const key='gitmk-analytics'
  const saved=()=>{try{return localStorage.getItem(key)}catch{return null}}
  const save=v=>{try{localStorage.setItem(key,v)}catch{}}
  const load=()=>{
    window.dataLayer=window.dataLayer||[];window.gtag=function(){dataLayer.push(arguments)}
    gtag('consent','default',{analytics_storage:'granted',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'})
    gtag('js',new Date());gtag('config',analytics)
    const s=document.createElement('script');s.async=true;s.src='https://www.googletagmanager.com/gtag/js?id='+analytics;document.head.append(s)
  }
  const ask=()=>{
    if(document.querySelector('.consent'))return
    const box=document.createElement('section');box.className='consent';box.setAttribute('aria-label','Preferências de cookies')
    box.innerHTML='<p>Podemos usar cookies do Google Analytics para contar visitas e melhorar o site? <a href="/privacidade">Saiba mais</a></p><div class="actions"><button type="button" data-v="nao">Recusar</button><button type="button" data-v="sim">Aceitar</button></div>'
    box.onclick=e=>{const v=e.target.dataset.v;if(!v)return;const before=saved();save(v);box.remove()
      if(v==='sim'&&!window.gtag)load()
      if(v==='nao'&&before==='sim'){for(const c of document.cookie.split(';')){const n=c.split('=')[0].trim();if(n.startsWith('_ga'))for(const h of ['',';domain='+location.hostname,';domain=.'+location.hostname.split('.').slice(-2).join('.')])document.cookie=n+'=;path=/;max-age=0'+h}location.reload()}}
    document.body.append(box)
  }
  if(saved()==='sim')load();else if(!saved())ask()
  document.querySelector('#cookies').onclick=ask
}
// Categorias da página inicial: deslizam devagar para a esquerda, sem fim. Param com o mouse, o toque, o teclado ou o botão.
const slider=document.querySelector('.slider'),track=slider?.firstElementChild
if(track?.children.length>1){
  const cards=[...track.children]
  for(let i=0;i<2;i++)track.append(...cards.map(c=>{const n=c.cloneNode(true);n.setAttribute('aria-hidden','true');n.tabIndex=-1;return n}))
  let stopped=matchMedia('(prefers-reduced-motion: reduce)').matches,timer
  const b=document.createElement('button');b.type='button';b.className='pause'
  const show=()=>{b.textContent=stopped?'Deslizar':'Pausar';b.setAttribute('aria-label',b.textContent+' as categorias');track.classList.toggle('stopped',stopped)}
  b.onclick=()=>{stopped=!stopped;show()};show()
  slider.previousElementSibling.append(b)
  slider.addEventListener('touchstart',()=>{clearTimeout(timer);track.classList.add('held')},{passive:true})
  for(const t of ['touchend','touchcancel'])slider.addEventListener(t,()=>{timer=setTimeout(()=>track.classList.remove('held'),2500)})
  track.classList.add('moving')
}
// Enquete em popup: abre uma vez; quem vota não vê de novo, quem fecha só depois de 7 dias.
const poll=document.querySelector('.poll')
if(poll){
  const key='gitmk-poll',round=poll.dataset.round
  const read=()=>{try{return JSON.parse(localStorage.getItem(key))||{}}catch{return {}}}
  const write=v=>{try{localStorage.setItem(key,JSON.stringify({...read(),...v}))}catch{}}
  const s=read()
  if(!(s.round===round&&(s.voted||Date.now()<s.until))){
    const open=()=>{
      // Espera o aviso de cookies sair e o visitante terminar o que está digitando.
      if(document.querySelector('.consent')||document.activeElement?.matches('input,textarea,select'))return setTimeout(open,3000)
      // No celular vira uma faixa embaixo, sem travar a página.
      if(matchMedia('(max-width:620px)').matches)poll.show();else poll.showModal()
    }
    setTimeout(open,6000)
  }
  const form=poll.querySelector('form'),status=form.querySelector('[role=status]'),vote=form.querySelector('.btn')
  poll.querySelector('.close').onclick=()=>poll.close()
  poll.addEventListener('close',()=>{if(!(read().round===round&&read().voted))write({round,voted:false,until:Date.now()+7*864e5})})
  form.onsubmit=async e=>{
    e.preventDefault()
    vote.disabled=true;status.textContent='Enviando…'
    try{
      const voter=read().voter||crypto.randomUUID();write({voter})
      const r=await fetch('/backend/rest/v1/rpc/submit_vote',{method:'POST',headers:{apikey:poll.dataset.key,'Content-Type':'application/json'},body:JSON.stringify({p_round:round,p_option:new FormData(form).get('option'),p_voter:voter})})
      if(!r.ok)throw Error()
      write({round,voted:true})
      form.querySelector('fieldset').remove();vote.remove();status.textContent='Voto registrado. Obrigado por ajudar a melhorar o GitMK!'
    }catch{status.textContent='Falha ao enviar o voto. Tente novamente.';vote.disabled=false}
  }
}
