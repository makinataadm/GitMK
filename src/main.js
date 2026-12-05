import {picture,productFields,productDetail} from './products'
import './style.css'
import {db,esc,logo,app,dialog,problem,formData,art,money,photo} from './core'
import {admin} from './master'
const path=location.pathname.replace(/\/$/,'')||'/'
const query=new URLSearchParams(location.search)
const [categoryResult,menuResult,productResult]=await Promise.all([
 db.from('categories').select('*').order('position').order('name'),
 db.from('menu').select('*').order('position').order('label'),
 db.from('products').select(productFields).eq('published',true).order('created_at',{ascending:false})
])
const categories=categoryResult.data||[],menu=menuResult.data||[],products=productResult.data||[]
const categoryUrl=id=>'/busca?categoria='+encodeURIComponent(id)
function menuUrl(m){return ({inicio:'/',busca:'/busca',categoria:categoryUrl(m.category_id),videos:'/busca?grupo=videos',contato:'#contato'})[m.destination]}
function links(){return menu.map(m=>'<a class="'+(m.destination==='contato'?'talk':'')+'" href="'+menuUrl(m)+'">'+esc(m.label)+'</a>').join('')}
function shell(content){app.innerHTML='<header><div class="bar">'+logo+'<nav aria-label="Menu principal">'+links()+'</nav><button class="cart" aria-label="Carrinho">🛒</button></div></header><main>'+content+'</main><footer>'+logo+'<span>Criatividade em código. Impacto em cada entrega.</span><a href="/admin">Painel master</a></footer>';app.querySelector('.cart').onclick=showCart}
const cta='<section class="cta"><h2>Seu próximo projeto<br><em>começa aqui.</em></h2><p>Conte sua ideia. A GitMK transforma em solução.</p><a class="btn" href="#contato">Vamos conversar →</a></section>'
function chips(active){return '<div class="chips"><a class="'+(!active?'active':'')+'" href="/busca">Todos</a>'+categories.map(c=>'<a class="'+(active===c.id?'active':'')+'" href="'+categoryUrl(c.id)+'">'+esc(c.name)+'</a>').join('')+'</div>'}
function catCard(c){return '<a class="card" href="'+categoryUrl(c.id)+'"><img src="'+art(c.artwork)+'" alt=""><div><small>'+esc(c.badge||'Categoria')+'</small><h3>'+esc(c.name)+'</h3><p>'+esc(c.description)+'</p><b>Explorar categoria →</b></div></a>'}
const slides=[['Tecnologia + criatividade','Ideias que viram','experiências digitais.','Skills, vídeos e sistemas web para levar seu projeto a outro nível.','hero'],['Produção criativa','Dê movimento','à sua marca.','Explore as categorias de criação em vídeo da GitMK.','motion'],['Desenvolvimento','Soluções digitais','sob medida.','Conte o que seu projeto precisa para sair do papel.','web']]
function home(){
shell('<section class="hero"><div class="heroart"></div><div class="heroText"></div><div class="dots"></div></section><div class="benefits"><strong><i>&lt;/&gt;</i> Código inteligente</strong><strong><i>◇</i> Visual que impacta</strong><strong><i>↗</i> Soluções sob medida</strong></div><section id="categorias" class="section"><div class="center"><h2>Soluções para o seu <em>próximo projeto</em></h2><p>Produtos digitais e serviços criados para transformar ideias em resultados.</p></div><div class="chips homechips"></div><div class="cards" id="cards"></div></section><section class="section"><h2 class="center">Do conceito <em>à entrega</em></h2><div class="steps">'+[['01','Sua ideia','Você traz o desafio, o objetivo ou a ideia do seu projeto.'],['02','Nossa criação','Transformamos sua ideia em uma solução digital completa.'],['03','Seu projeto no ar','Preparamos seu projeto para entrar em operação.']].map(s=>'<article><i>'+s[0]+'</i><div><h3>'+s[1]+'</h3>'+s[2]+'</div></article>').join('')+'</div></section>'+cta)
function show(n){const s=slides[n];document.querySelector('.heroart').style.backgroundImage='url('+art(s[4])+')';document.querySelector('.heroText').innerHTML='<small>'+s[0]+'</small><h1>'+s[1]+'<br><em>'+s[2]+'</em></h1><p>'+s[3]+'</p><div class="actions"><a class="btn" href="/busca">Explorar soluções →</a><a class="btn outline" href="#categorias">Ver categorias</a></div>';document.querySelector('.dots').innerHTML=slides.map((_,i)=>'<button aria-label="Slide '+(i+1)+'" aria-pressed="'+(n===i)+'"></button>').join('');document.querySelectorAll('.dots button').forEach((b,i)=>b.onclick=()=>show(i))}
show(0)
function filter(id){document.querySelector('.homechips').innerHTML=[{id:'',name:'Todos'},...categories].map(c=>'<button data-id="'+c.id+'" class="'+(id===c.id?'active':'')+'">'+esc(c.name)+'</button>').join('');document.querySelectorAll('.homechips button').forEach(b=>b.onclick=()=>filter(b.dataset.id));document.querySelector('#cards').innerHTML=categories.filter(c=>!id||c.id===id).map(catCard).join('')||'<p>Nenhuma categoria disponível.</p>'}
filter('')
}
function search(){
const id=query.get('categoria')||'', videos=query.get('grupo')==='videos'
shell('<section class="searchhero"><p><a href="/">Início</a>　/　Explorar soluções</p><h1>Encontre a solução para <em>sua ideia.</em></h1><p>Skills, vídeos e sistemas web para transformar projetos em resultados reais.</p><form id="search"><input name="q" aria-label="Buscar soluções" placeholder="Busque skills, vídeos e sistemas…" value="'+esc(query.get('q'))+'"><button class="btn">Buscar</button></form></section>'+chips(id||videos)+'<section class="results"><aside><h2>Filtros</h2><h3>Categoria</h3>'+categories.map(c=>'<label><input type="checkbox" value="'+c.id+'" '+(id===c.id||videos&&['motion','animacao'].includes(c.artwork)?'checked':'')+'> '+esc(c.name)+'</label>').join('')+'<h3>Investimento</h3><select id="price"><option value="">Todos</option><option value="low">Até R$ 100</option><option value="high">Acima de R$ 100</option><option value="quote">Sob orçamento</option></select><p><a href="/busca">Limpar filtros</a></p></aside><div><div class="row"><h2 id="count"></h2><select id="sort" aria-label="Ordenar"><option>Relevância</option><option>Nome</option><option>Menor preço</option></select></div><div id="matches" class="cards"></div></div></section>'+cta)
const search=document.querySelector('#search')
function refresh(){const ids=[...app.querySelectorAll('aside :checked')].filter(x=>x.type==='checkbox').map(x=>x.value),q=search.q.value.trim().toLocaleLowerCase('pt-BR'),price=document.querySelector('#price').value
let items=products.filter(p=>(!ids.length||ids.includes(p.category_id))&&(p.name+' '+p.description).toLowerCase().includes(q)&&(!price||(price==='quote'?p.price==null:p.price!=null&&(price==='low'?p.price<=100:p.price>100))))
const sort=document.querySelector('#sort').value;if(sort==='Nome')items.sort((a,b)=>a.name.localeCompare(b.name,'pt-BR'));if(sort==='Menor preço')items.sort((a,b)=>(a.price??Infinity)-(b.price??Infinity))
document.querySelector('#count').textContent=items.length+' '+(items.length===1?'solução encontrada':'soluções encontradas');document.querySelector('#matches').innerHTML=items.map(p=>'<a class="card" href="/produto/'+p.id+'">'+picture(p)+'<div><h3>'+esc(p.name)+'</h3><p>'+esc(p.description)+'</p><b>'+money(p.price)+'</b></div></a>').join('')||'<div class="empty"><h3>'+(!products.length?'Catálogo em preparação':'Nenhuma solução encontrada')+'</h3><p>'+(!products.length?'As soluções aparecerão aqui quando forem publicadas.':'Experimente outro termo ou limpe os filtros.')+'</p><a href="#contato">Solicitar solução personalizada →</a></div>'}
search.onsubmit=e=>{e.preventDefault();refresh()};app.querySelectorAll('.results input,.results select').forEach(e=>e.onchange=refresh);refresh()
}
function contact(selection=[]){const ids=selection.map(p=>p.id);dialog(ids.length?'Enviar solicitação':'Conte sua ideia','<form id="contact"><label>Nome<input name="customer_name" required minlength="2" maxlength="100" autocomplete="name"></label><label>E-mail<input name="customer_email" required type="email" maxlength="254" autocomplete="email"></label><label>Sobre o projeto<textarea required name="details" minlength="5" maxlength="2000"></textarea></label><button class="btn">Enviar solicitação</button><p role="status"></p></form>');document.querySelector('#contact').onsubmit=async e=>{e.preventDefault();const f=e.currentTarget;f.querySelector('button').disabled=true;const r=await db.rpc('submit_request',{...formData(f),product_ids:ids});if(r.error){f.querySelector('button').disabled=false;f.querySelector('[role=status]').textContent='Falha ao enviar. Confira os dados e tente novamente.'}else {if(ids.length)saveCart(cartIds().filter(id=>!ids.includes(id)));dialog('Solicitação recebida','<p>A equipe GitMK poderá responder pelo e-mail informado.</p>')}}}
document.addEventListener('click',e=>{if(e.target.closest('a[href="#contato"]')){e.preventDefault();contact()}})
if(categoryResult.error||menuResult.error||productResult.error){shell('<div class="empty"><h2>Falha ao carregar a loja</h2><a href="">Tentar novamente</a></div>')}
else if(path==='/admin'||path==='/adminmaster')await admin()
else if(path==='/')home()
else if(path==='/busca')search()
else {const p=products.find(p=>path==='/produto/'+p.id);if(p){
document.title=p.name+' | GitMK'
shell(productDetail(p,categories))
app.querySelector('#ask').onclick=()=>contact([p])
const add=app.querySelector('#addCart')
if(add)add.onclick=()=>{saveCart([...new Set([...cartIds(),p.id])]);showCart()}
app.querySelectorAll('[data-section]').forEach(button=>button.onclick=()=>{
app.querySelectorAll('[data-section]').forEach(b=>b.setAttribute('aria-pressed',String(b===button)))
app.querySelectorAll('[data-content]').forEach(section=>section.hidden=section.dataset.content!==button.dataset.section)
})
}else shell('<section class="empty"><h1>Página não encontrada</h1><a href="/">Voltar ao início</a></section>')}
function cartIds(){try{return JSON.parse(localStorage.getItem('gitmk.cart')||'[]').filter(id=>products.some(p=>p.id===id&&p.price!=null))}catch{return []}}
function saveCart(ids){localStorage.setItem('gitmk.cart',JSON.stringify(ids))}
function showCart(){
 const items=products.filter(p=>cartIds().includes(p.id))
 dialog('Seu carrinho',items.length?items.map(p=>'<article class="line"><div>'+esc(p.name)+'<br>'+money(p.price)+'</div><button data-remove="'+p.id+'">Remover</button></article>').join('')+'<p>Total '+money(items.reduce((n,p)=>n+Number(p.price),0))+'</p><button class="btn" id="sendCart">Solicitar compra</button>':'<p>Seu carrinho está vazio.</p><a class="btn" href="/busca">Explorar soluções</a>')
 document.querySelectorAll('[data-remove]').forEach(b=>b.onclick=()=>{saveCart(cartIds().filter(id=>id!==b.dataset.remove));showCart()})
 const send=document.querySelector('#sendCart');if(send)send.onclick=()=>contact(items)
}
