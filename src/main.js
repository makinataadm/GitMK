import {picture,productFields,productDetail,productLink,compatibility,searchText} from './products'
import './style.css'
import {db,esc,logo,app,dialog,problem,formData,art,money,photo,findByRef,productUrl,categoryUrl} from './core'
import {admin} from './master'
const path=location.pathname.replace(/\/$/,'')||'/'
const query=new URLSearchParams(location.search)
const [categoryResult,menuResult,productResult]=await Promise.all([
 db.from('categories').select('*').order('position').order('name'),
 db.from('menu').select('*').order('position').order('label'),
 db.from('products').select(productFields).eq('published',true).order('created_at',{ascending:false})
])
const categories=categoryResult.data||[],menu=menuResult.data||[],products=productResult.data||[]
function menuUrl(m){return ({inicio:'/',busca:'/busca',categoria:categoryUrl(m.category_id,categories),videos:'/busca?grupo=videos',contato:'#contato'})[m.destination]}
function links(){return menu.map(m=>'<a class="'+(m.destination==='contato'?'talk':'')+'" href="'+menuUrl(m)+'">'+esc(m.label)+'</a>').join('')}
function shell(content){app.innerHTML='<header><div class="bar">'+logo+'<nav aria-label="Menu principal">'+links()+'</nav></div></header><main>'+content+'</main><footer>'+logo+'<span>Criatividade em código. Impacto em cada entrega.</span></footer>'}
const cta='<section class="cta"><h2>Seu próximo projeto<br><em>começa aqui.</em></h2><p>Conte sua ideia. A GitMK transforma em solução.</p><a class="btn" href="#contato">Vamos conversar →</a></section>'
function chips(active){return '<div class="chips"><a class="'+(!active?'active':'')+'" href="/busca">Todos</a>'+categories.map(c=>'<a class="'+(active===c.id?'active':'')+'" href="'+categoryUrl(c.id,categories)+'">'+esc(c.name)+'</a>').join('')+'</div>'}
function catCard(c){return '<a class="card" href="'+categoryUrl(c.id,categories)+'"><img src="'+art(c.artwork)+'" alt=""><div><small>'+esc(c.badge||'Categoria')+'</small><h3>'+esc(c.name)+'</h3><p>'+esc(c.description)+'</p><b>Explorar categoria →</b></div></a>'}
function productCard(p){return '<article class="card"><a href="'+productUrl(p,products)+'" aria-label="'+esc(p.name)+'">'+picture(p)+'</a><div><h3><a href="'+productUrl(p,products)+'">'+esc(p.name)+'</a></h3><p>'+esc(p.description)+'</p>'+compatibility(p)+productLink(p)+'</div></article>'}
// A página inicial destaca as primeiras categorias, na ordem de exibição definida no painel.
const HOME_CARDS=4
const slides=[['Tecnologia + criatividade','Ideias que viram','experiências digitais.','Skills, vídeos e sistemas web para levar seu projeto a outro nível.','hero'],['Produção criativa','Dê movimento','à sua marca.','Explore as categorias de criação em vídeo da GitMK.','motion'],['Desenvolvimento','Soluções digitais','sob medida.','Conte o que seu projeto precisa para sair do papel.','web']]
function home(){
shell('<section class="hero"><div class="heroart"></div><div class="heroText"></div><div class="dots"></div></section><div class="benefits"><strong><i>&lt;/&gt;</i> Código inteligente</strong><strong><i>◇</i> Visual que impacta</strong><strong><i>↗</i> Soluções sob medida</strong></div><section id="categorias" class="section"><div class="center"><h2>Soluções para o seu <em>próximo projeto</em></h2><p>Produtos digitais e serviços criados para transformar ideias em resultados.</p></div><div class="chips homechips"></div><div class="cards" id="cards"></div></section><section class="section"><h2 class="center">Do conceito <em>à entrega</em></h2><div class="steps">'+[['01','Sua ideia','Você traz o desafio, o objetivo ou a ideia do seu projeto.'],['02','Nossa criação','Transformamos sua ideia em uma solução digital completa.'],['03','Seu projeto no ar','Preparamos seu projeto para entrar em operação.']].map(s=>'<article><i>'+s[0]+'</i><div><h3>'+s[1]+'</h3>'+s[2]+'</div></article>').join('')+'</div></section>'+cta)
function show(n){const s=slides[n];document.querySelector('.heroart').style.backgroundImage='url('+art(s[4])+')';document.querySelector('.heroText').innerHTML='<small>'+s[0]+'</small><h1>'+s[1]+'<br><em>'+s[2]+'</em></h1><p>'+s[3]+'</p><div class="actions"><a class="btn" href="/busca">Explorar soluções →</a><a class="btn outline" href="#categorias">Ver categorias</a></div>';document.querySelector('.dots').innerHTML=slides.map((_,i)=>'<button aria-label="Slide '+(i+1)+'" aria-pressed="'+(n===i)+'"></button>').join('');document.querySelectorAll('.dots button').forEach((b,i)=>b.onclick=()=>show(i))}
show(0)
function filter(id){document.querySelector('.homechips').innerHTML=[{id:'',name:'Todos'},...categories].map(c=>'<button data-id="'+c.id+'" aria-pressed="'+(id===c.id)+'" class="'+(id===c.id?'active':'')+'">'+esc(c.name)+'</button>').join('');document.querySelectorAll('.homechips button').forEach(b=>b.onclick=()=>filter(b.dataset.id));document.querySelector('#cards').innerHTML=id?products.filter(p=>p.category_id===id).map(productCard).join('')||'<div class="empty"><h3>Categoria em preparação</h3><p>As soluções aparecerão aqui quando forem publicadas.</p><a href="#contato">Solicitar solução personalizada →</a></div>':categories.slice(0,HOME_CARDS).map(catCard).join('')||'<p>Nenhuma categoria disponível.</p>'}
filter('')
}
function search(){
const id=findByRef(query.get('categoria'),categories)?.id||'', videos=query.get('grupo')==='videos'
shell('<section class="searchhero"><p><a href="/">Início</a>　/　Explorar soluções</p><h1>Encontre a solução para <em>sua ideia.</em></h1><p>Skills, vídeos e sistemas web para transformar projetos em resultados reais.</p><form id="search"><input name="q" aria-label="Buscar soluções" placeholder="Busque skills, vídeos e sistemas…" value="'+esc(query.get('q'))+'"><button class="btn">Buscar</button></form></section>'+chips(id||videos)+'<section class="results"><aside><h2>Filtros</h2><h3>Categoria</h3>'+categories.map(c=>'<label><input type="checkbox" value="'+c.id+'" '+(id===c.id||videos&&['motion','animacao'].includes(c.artwork)?'checked':'')+'> '+esc(c.name)+'</label>').join('')+'<p><a href="/busca">Limpar filtros</a></p></aside><div><div class="row"><h2 id="count"></h2><select id="sort" aria-label="Ordenar"><option>Relevância</option><option>Nome</option></select></div><div id="matches" class="cards"></div></div></section>'+cta)
const search=document.querySelector('#search')
function refresh(){const ids=[...app.querySelectorAll('aside :checked')].filter(x=>x.type==='checkbox').map(x=>x.value),q=search.q.value.trim().toLocaleLowerCase('pt-BR')
let items=products.filter(p=>(!ids.length||ids.includes(p.category_id))&&searchText(p).toLocaleLowerCase('pt-BR').includes(q))
const sort=document.querySelector('#sort').value;if(sort==='Nome')items.sort((a,b)=>a.name.localeCompare(b.name,'pt-BR'))
document.querySelector('#count').textContent=items.length+' '+(items.length===1?'solução encontrada':'soluções encontradas');document.querySelector('#matches').innerHTML=items.map(productCard).join('')||'<div class="empty"><h3>'+(!products.length?'Catálogo em preparação':'Nenhuma solução encontrada')+'</h3><p>'+(!products.length?'As soluções aparecerão aqui quando forem publicadas.':'Experimente outro termo ou limpe os filtros.')+'</p><a href="#contato">Solicitar solução personalizada →</a></div>'}
search.onsubmit=e=>{e.preventDefault();refresh()};app.querySelectorAll('.results input,.results select').forEach(e=>e.onchange=refresh);refresh()
}
function contact(selection=[]){const ids=selection.map(p=>p.id);dialog(ids.length?'Enviar solicitação':'Conte sua ideia','<form id="contact"><label>Nome<input name="customer_name" required minlength="2" maxlength="100" autocomplete="name"></label><label>E-mail<input name="customer_email" required type="email" maxlength="254" autocomplete="email"></label><label>Sobre o projeto<textarea required name="details" minlength="5" maxlength="2000"></textarea></label><button class="btn">Enviar solicitação</button><p role="status"></p></form>');document.querySelector('#contact').onsubmit=async e=>{e.preventDefault();const f=e.currentTarget;f.querySelector('button').disabled=true;const r=await db.rpc('submit_request',{...formData(f),product_ids:ids});if(r.error){f.querySelector('button').disabled=false;f.querySelector('[role=status]').textContent='Falha ao enviar. Confira os dados e tente novamente.'}else {dialog('Solicitação recebida','<p>A equipe GitMK poderá responder pelo e-mail informado.</p>')}}}
document.addEventListener('click',e=>{if(e.target.closest('a[href="#contato"]')){e.preventDefault();contact()}})
if(categoryResult.error||menuResult.error||productResult.error){shell('<div class="empty"><h2>Falha ao carregar a loja</h2><a href="">Tentar novamente</a></div>')}
else if(path==='/admin'||path==='/adminmaster')await admin()
else if(path==='/')home()
else if(path==='/busca')search()
else {const ref=path.startsWith('/produto/')?path.slice(9):'';let name=ref;try{name=decodeURIComponent(ref)}catch{}
const p=ref&&findByRef(name,products);if(p){
history.replaceState(null,'',productUrl(p,products)+location.search+location.hash)
document.title=p.name+' | GitMK'
shell(productDetail(p,categories))
}else shell('<section class="empty"><h1>Página não encontrada</h1><a href="/">Voltar ao início</a></section>')}
