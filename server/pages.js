import {Marked} from 'marked'
import {SUPABASE_KEY,esc,art,plain,logo,slug,findByRef,productUrl,categoryUrl,postUrl,aiNames,webAddress,githubRepo} from '../src/shared.js'
import {about,privacy,terms} from './legal.js'

const env=process.env
const SITE=(webAddress(env.SITE_URL)||'https://gitmk.vercel.app').replace(/\/+$/,'')
const PUBLISHER=/^pub-\d{16}$/.test(env.ADSENSE_PUBLISHER_ID||'')?env.ADSENSE_PUBLISHER_ID:''
const ANALYTICS=/^G-[A-Z0-9]{6,12}$/.test(env.GA_MEASUREMENT_ID||'')?env.GA_MEASUREMENT_ID:''
const VERSION=(env.VERCEL_GIT_COMMIT_SHA||'dev').slice(0,8)
const abs=path=>SITE+path
const json=v=>JSON.stringify(v).replace(/</g,'\\u003c')
const day=v=>new Date(/^\d{4}-\d\d-\d\d$/.test(v)?v+'T12:00:00Z':v).toLocaleDateString('pt-BR',{timeZone:'America/Sao_Paulo'})
const number=n=>Number(n).toLocaleString('pt-BR')
const count=(n,one,many)=>n+' '+(n===1?one:many)
const cut=(v,max=158)=>{const s=String(v??'').replace(/\s+/g,' ').trim();return s.length<=max?s:s.slice(0,max-1).replace(/\s+\S*$/,'').replace(/[.,;:]$/,'')+'…'}
const latest=dates=>dates.filter(Boolean).sort().at(-1)

const marked=new Marked({renderer:{
  html:({text})=>esc(text),
  heading({tokens,depth}){const inner=this.parser.parseInline(tokens);return `<h${depth} id="${esc(plain(inner.replace(/<[^>]+>/g,'')).replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,''))}">${inner}</h${depth}>`},
  link({href,tokens}){const inner=this.parser.parseInline(tokens)
    // Link para um MP3 do próprio site vira um player.
    if(/^\/audio\/[a-z0-9-]+\.mp3$/.test(href))return `<span class="player">${inner}<audio controls preload="none" src="${href}"></audio></span>`
    const local=/^[/#](?!\/)/.test(href),to=local?href:webAddress(href);return to?`<a href="${esc(to)}"${local?'':' rel="noopener"'}>${inner}</a>`:inner},
  image:({text})=>esc(text)
}})

// ---------- Estrutura comum ----------
// Marca o GitMK como fonte preferida na conta Google de quem clica.
const favorite=`<a class="fav" href="https://www.google.com/preferences/source?q=${encodeURIComponent(SITE+'/')}" target="_blank" rel="noopener" title="Favoritar o GitMK no Google">★ Favoritar</a>`
// Vai no fim da página e fica oculta até o site.js abrir.
const pollBox=p=>p?`<dialog class="poll" data-round="${esc(p.round)}" data-key="${esc(SUPABASE_KEY)}" aria-labelledby="pollTitle"><form><button type="button" class="close" aria-label="Fechar enquete">×</button><h2 id="pollTitle">${esc(p.question)}</h2>${p.note?`<p>${esc(p.note)}</p>`:''}<fieldset aria-labelledby="pollTitle">${p.options.map(o=>`<label><input type="radio" name="option" required value="${esc(o.id)}"><span>${esc(o.label)}</span></label>`).join('')}</fieldset><p role="status"></p><button class="btn">Votar</button></form></dialog>`:''
const organization={'@type':'Organization','@id':abs('/#organizacao'),name:'GitMK',url:abs('/'),logo:abs('/art/skills.webp')}
const menuUrl=(m,d)=>({inicio:'/',busca:'/repositorios',categoria:categoryUrl(m.category_id,d.categories),videos:'/busca?q=video',prompts:'/prompts',tutoriais:'/tutoriais',contato:'/contato'})[m.destination]||'/'

function layout(d,{path,title,description,body,schema=[],index=true,ads=false,image='/art/skills.webp',type='website',status=200}){
  const url=abs(path),head=[
    '<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="theme-color" content="#03090c">',
    `<title>${esc(title)}</title><meta name="description" content="${esc(cut(description))}">`,
    index?`<link rel="canonical" href="${esc(url)}"><meta name="robots" content="index,follow,max-image-preview:large">`:'<meta name="robots" content="noindex,follow">',
    `<meta property="og:site_name" content="GitMK"><meta property="og:locale" content="pt_BR"><meta property="og:type" content="${type}"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(cut(description))}"><meta property="og:url" content="${esc(url)}"><meta property="og:image" content="${esc(abs(image))}"><meta name="twitter:card" content="summary_large_image">`,
    env.GOOGLE_SITE_VERIFICATION?`<meta name="google-site-verification" content="${esc(env.GOOGLE_SITE_VERIFICATION)}">`:'',
    PUBLISHER?`<meta name="google-adsense-account" content="ca-${PUBLISHER}">`:'',
    PUBLISHER&&ads?`<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-${PUBLISHER}" crossorigin="anonymous"></script>`:'',
    `<link rel="icon" href="/favicon.svg" type="image/svg+xml"><link rel="stylesheet" href="/style.css?v=${VERSION}"><script src="/site.js?v=${VERSION}" defer></script>`,
    schema.length?`<script type="application/ld+json">${json({'@context':'https://schema.org','@graph':schema})}</script>`:''
  ].join('')
  const nav=d.menu.map(m=>{const to=menuUrl(m,d);return `<a${m.destination==='contato'?' class="talk"':''} href="${esc(to)}"${to===path.split('?')[0]?' aria-current="page"':''}>${esc(m.label)}</a>`}).join('')
  const footer='<footer><div>'+logo+'<p>Repositórios do GitHub para IA, explicados em português.</p></div><nav aria-label="Rodapé"><a href="/repositorios">Repositórios</a><a href="/prompts">Prompts</a><a href="/tutoriais">Tutoriais</a><a href="/sobre">Sobre</a><a href="/contato">Contato</a><a href="/privacidade">Privacidade e cookies</a><a href="/termos">Termos de uso</a>'+(ANALYTICS?'<button type="button" id="cookies">Preferências de cookies</button>':'')+'</nav><p class="legal">Projeto independente, sem vínculo com o GitHub nem com os autores dos repositórios. As marcas pertencem aos seus donos.</p></footer>'
  return {status,body:`<!doctype html><html lang="pt-BR"><head>${head}</head><body${ANALYTICS?` data-analytics="${ANALYTICS}"`:''}><a class="skip" href="#conteudo">Ir para o conteúdo</a><header><div class="bar"><div class="brand">${logo}${favorite}</div><nav aria-label="Menu principal">${nav}</nav></div></header><main id="conteudo">${body}</main>${footer}${['/privacidade','/termos','/contato'].includes(path)||status!==200?'':pollBox(d.poll)}</body></html>`}
}
export const errorPage=()=>'<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>Volte em instantes | GitMK</title><link rel="stylesheet" href="/style.css"></head><body><main class="empty"><h1>O GitMK está fora do ar por um momento</h1><p>Tente de novo em um minuto.</p><a href="">Tentar novamente</a></main></body></html>'

function crumbs(items){
  return {
    html:'<nav class="crumb" aria-label="Você está em">'+items.map(([name,path],i)=>i===items.length-1?`<span aria-current="page">${esc(name)}</span>`:`<a href="${esc(path)}">${esc(name)}</a> / `).join('')+'</nav>',
    schema:{'@type':'BreadcrumbList',itemListElement:items.map(([name,path],i)=>({'@type':'ListItem',position:i+1,name,item:abs(path)}))}
  }
}
const itemList=(name,path,entries)=>({'@type':'CollectionPage',name,url:abs(path),inLanguage:'pt-BR',isPartOf:{'@id':abs('/#site')},mainEntity:{'@type':'ItemList',numberOfItems:entries.length,itemListElement:entries.map(([n,to],i)=>({'@type':'ListItem',position:i+1,name:n,url:abs(to)}))}})

// ---------- Blocos ----------
const photo=(p,size,eager)=>`<img src="/foto/${p.image_hash}.webp" alt="" width="${size}" height="${size}"${eager?' fetchpriority="high"':' loading="lazy" decoding="async"'}>`
const stars=p=>p.details?.github?.stars!=null?`<span>★ ${number(p.details.github.stars)}</span>`:''
function compat(p){const names=aiNames(p);return names.length?'<div class="compat"><span>Compatível com</span><ul>'+names.map(n=>'<li>'+esc(n)+'</li>').join('')+'</ul></div>':''}
function productCard(p,d){
  const g=p.details?.github,to=esc(productUrl(p,d.products))
  return `<article class="card"><a href="${to}" tabindex="-1" aria-hidden="true">${photo(p,300)}</a><div><h3><a href="${to}">${esc(p.name)}</a></h3>${g?`<p class="meta">${stars(p)}<span>${esc(g.license||'Licença: ver repositório')}</span></p>`:''}<p>${esc(p.description)}</p><b><a href="${to}">Ver ${githubRepo(p)?'ficha do repositório':'detalhes'} →</a></b></div></article>`
}
const categoryCard=(c,d,n)=>`<a class="card" href="${esc(categoryUrl(c.id,d.categories))}"><img src="${art(c.artwork)}" alt="" width="400" height="299" loading="lazy"><div><small>${count(n,'item','itens')}</small><h3>${esc(c.name)}</h3><p>${esc(c.description)}</p><b>Ver categoria →</b></div></a>`
const postCard=p=>`<article class="card post"><div><small>${p.kind==='prompt'?'Prompt':'Tutorial'}</small><h3><a href="${postUrl(p)}">${esc(p.title)}</a></h3><p>${esc(p.summary)}</p><b><a href="${postUrl(p)}">${p.kind==='prompt'?'Ver o prompt':'Ler o tutorial'} →</a></b></div></article>`
const cards=(items,make,empty)=>items.length?'<div class="cards">'+items.map(make).join('')+'</div>':`<div class="empty"><p>${empty}</p></div>`
const suggest='<section class="cta"><h2>Falta algum <em>repositório?</em></h2><p>Mande o link. A sugestão entra na fila de análise.</p><a class="btn" href="/contato">Sugerir repositório →</a></section>'
const used=d=>d.categories.map(c=>[c,d.products.filter(p=>p.category_id===c.id)]).filter(([,items])=>items.length)
const byStars=items=>[...items].sort((a,b)=>(b.details?.github?.stars??-1)-(a.details?.github?.stars??-1)||a.name.localeCompare(b.name,'pt-BR'))
const chips=(d,active)=>'<nav class="chips" aria-label="Categorias"><a class="'+(active?'':'active')+'" href="/repositorios">Todos</a>'+used(d).map(([c])=>`<a class="${active===c.id?'active':''}" href="${esc(categoryUrl(c.id,d.categories))}">${esc(c.name)}</a>`).join('')+'</nav>'

// Listas longas: 25 itens por página, no endereço ?pagina=2. A primeira página fica no endereço sem número.
const PER_PAGE=25
function paginate(items,url){
  const total=Math.max(1,Math.ceil(items.length/PER_PAGE)),asked=url.searchParams.get('pagina'),n=Number(asked),valid=asked===null||/^[1-9]\d*$/.test(asked)&&n>1&&n<=total,page=valid&&asked!==null?n:1
  const link=i=>{const q=new URLSearchParams(url.searchParams);q.delete('pagina');if(i>1)q.set('pagina',i);return url.pathname+(q.size?'?'+q:'')}
  const numbers=[...Array(total)].map((_,i)=>i+1).filter(i=>i===1||i===total||Math.abs(i-page)<=(page===1||page===total?2:1))
  const step=(i,label,rel)=>i>=1&&i<=total?`<a rel="${rel}" href="${esc(link(i))}">${label}</a>`:''
  return {page,total,valid,path:link(page),first:link(1),items:items.slice((page-1)*PER_PAGE,page*PER_PAGE),suffix:page>1?` – página ${page}`:'',
    html:total>1?'<nav class="chips pages" aria-label="Páginas">'+step(page-1,'← Anterior','prev')+numbers.map((i,k)=>(k&&i-numbers[k-1]>1?'<span>…</span>':'')+`<a class="${i===page?'active':''}" href="${esc(link(i))}" aria-label="Página ${i}"${i===page?' aria-current="page"':''}>${i}</a>`).join('')+step(page+1,'Próxima →','next')+'</nav>':''}
}

// ---------- Páginas ----------
const faq=[
  ['O que é o GitHub?','O GitHub é um site onde programadores guardam, publicam e desenvolvem projetos de software em conjunto. Muitos desses projetos são abertos: qualquer pessoa pode ver o código, baixar e usar, seguindo a licença escolhida pelo autor.'],
  ['O que é um repositório do GitHub?','Um repositório é a pasta de um projeto no GitHub. Ela reúne os arquivos, o histórico de mudanças e quase sempre um texto de apresentação chamado README, que explica para que o projeto serve e como instalar.'],
  ['Como baixar um projeto do GitHub?','Abra o repositório, clique no botão verde <strong>Code</strong> e escolha <strong>Download ZIP</strong>. Quem usa o Git pode copiar o endereço e rodar <code>git clone</code> no terminal. Alguns projetos têm um instalador próprio, e nesse caso a ficha do GitMK mostra o comando.'],
  ['O que são skills para IA?','Skills são pastas com instruções que ensinam um assistente, como o Claude Code ou o Codex, a fazer uma tarefa específica: revisar o design de um site, planejar uma campanha ou montar um vídeo. Você instala uma vez, e o assistente usa quando a tarefa pede.'],
  ['Posso usar os projetos de graça?','A maioria dos repositórios do catálogo tem licença aberta e não cobra pelo código. Alguns limitam o uso comercial ou dependem de serviços pagos. A ficha mostra a licença, mas a regra que vale é a do repositório original.']
]
function home(d){
  const groups=used(d),repos=d.products.filter(githubRepo),top=byStars(repos).slice(0,4),prompts=d.posts.filter(p=>p.kind==='prompt'),tutorials=d.posts.filter(p=>p.kind==='tutorial')
  const description='Descubra repositórios do GitHub para IA, sites, vídeo, marketing e dados. Veja em português o que cada um faz, a licença e como instalar.'
  const checked=latest(repos.map(p=>p.details.github?.checked_at))
  return layout(d,{path:'/',ads:true,title:'Repositórios do GitHub para IA em português | GitMK',description,schema:[{...organization,description},{'@type':'WebSite','@id':abs('/#site'),name:'GitMK',url:abs('/'),inLanguage:'pt-BR',publisher:{'@id':organization['@id']}}],body:
    `<section class="hero"><div class="heroart" style="background-image:url(${art('hero')})"></div><div class="heroText"><h1>Repositórios do GitHub <em>explicados em português</em></h1><p>Skills, conectores e ferramentas de IA para criar sites, vídeos e campanhas. Saiba o que cada projeto faz antes de instalar.</p><form class="homesearch" action="/busca" role="search"><input type="search" name="q" aria-label="Buscar repositórios" placeholder="Vídeo, SEO, Claude Code, 3D…"><button class="btn">Buscar</button></form><p class="note"><a href="/repositorios">Ver os ${repos.length} repositórios</a> ou escolha uma categoria abaixo.</p></div></section>
    <section class="section" id="categorias"><div class="row"><h2>O que você quer <em>criar?</em></h2></div><div class="slider"><div class="track" style="--n:${groups.length}">${groups.map(([c,items])=>categoryCard(c,d,items.length)).join('')}</div></div></section>
    <section class="section"><div class="row"><h2>Repositórios com mais <em>estrelas no GitHub</em></h2><a href="/repositorios">Ver todos →</a></div>${cards(top,p=>productCard(p,d),'')}${checked?`<p class="note">Número de estrelas consultado em ${day(checked)}.</p>`:''}</section>
    ${prompts.length?`<section class="section"><div class="row"><h2>Prompts <em>para criar</em></h2><a href="/prompts">Ver todos →</a></div>${cards(prompts.slice(0,4),postCard,'')}</section>`:''}
    ${tutorials.length?`<section class="section"><div class="row"><h2>Tutoriais <em>passo a passo</em></h2><a href="/tutoriais">Ver todos →</a></div>${cards(tutorials.slice(0,4),postCard,'')}</section>`:''}
    <section class="section"><h2>Escolha sem abrir <em>dezenas de abas</em></h2><div class="steps"><article><div><h3>Entenda para que serve</h3>Cada ficha resume o README em português e diz para quem o projeto é indicado.</div></article><article><div><h3>Confira a compatibilidade</h3>Veja se funciona com Claude, ChatGPT, Codex, Cursor ou Gemini, e qual é a licença.</div></article><article><div><h3>Instale pela fonte oficial</h3>Copie o comando publicado no README e siga para o repositório original.</div></article></div></section>
    <section class="section article faq"><h2>Dúvidas comuns sobre o GitHub</h2>${faq.map(([q,a])=>`<h3>${q}</h3><p>${a}</p>`).join('')}</section>`+suggest})
}
function repositories(d,url){
  const items=byStars(d.products),pg=paginate(items,url),path=pg.path,c=crumbs([['Início','/'],['Repositórios','/repositorios']])
  if(!pg.valid)return {redirect:pg.first}
  return layout(d,{path,ads:true,title:`Lista de repositórios do GitHub por categoria${pg.suffix} | GitMK`,description:`Lista com ${items.length} projetos de IA, design, vídeo, marketing e dados. Veja o que cada um faz, a licença e como instalar.`,schema:[c.schema,itemList('Lista de repositórios do GitHub por categoria',path,pg.items.map(p=>[p.name,productUrl(p,d.products)]))],body:
    c.html+`<h1>Lista de repositórios <em>do GitHub</em></h1><p class="lead">São ${items.length} projetos, dos que têm mais estrelas no GitHub para os que têm menos. Escolha uma categoria ou <a href="/busca">use a busca com filtros</a>.</p>`+chips(d)+cards(pg.items,p=>productCard(p,d),'Nenhum repositório publicado ainda.')+pg.html+suggest})
}
// Títulos escolhidos pelas buscas reais no Brasil (Keyword Surfer, dezembro de 2026). As demais categorias usam o próprio nome.
const categoryTitles={animacaoevideo:'IA para criar vídeos: projetos do GitHub',designdeinterfaces:'IA para criar sites e telas: projetos do GitHub',marketingeanuncios:'IA para marketing e anúncios: projetos do GitHub',colecoesdeskills:'Skills para Claude Code e outras IAs no GitHub'}
function category(d,c,url){
  const items=byStars(d.products.filter(p=>p.category_id===c.id)),pg=paginate(items,url),path=pg.path,repo=items.some(githubRepo)
  if(!pg.valid)return {redirect:pg.first}
  const b=crumbs([['Início','/'],['Repositórios','/repositorios'],[c.name,pg.first]]),starred=pg.items.filter(p=>p.details?.github?.stars!=null)
  const table=starred.length>1?`<section class="section"><h2>Comparação: ${esc(c.name)}</h2><div class="scroll"><table><thead><tr><th scope="col">Repositório</th><th scope="col">Indicado para</th><th scope="col">Licença</th><th scope="col">Estrelas</th></tr></thead><tbody>${starred.map(p=>`<tr><th scope="row"><a href="${esc(productUrl(p,d.products))}">${esc(p.name)}</a></th><td>${esc(p.details.best_for||p.description)}</td><td>${esc(p.details.github.license||'Ver repositório')}</td><td>${number(p.details.github.stars)}</td></tr>`).join('')}</tbody></table></div><p class="note">Estrelas e licença consultadas no GitHub em ${day(latest(starred.map(p=>p.details.github.checked_at)))}.</p></section>`:''
  return layout(d,{path,index:items.length>0,ads:repo,title:(categoryTitles[slug(c.name)]||(repo?`${c.name}: repositórios do GitHub`:`${c.name} de IA e criação`))+pg.suffix+' | GitMK',description:`${c.description} ${count(items.length,'opção explicada','opções explicadas')} em português${repo?', com licença e instalação':''}.`,schema:[b.schema,itemList(c.name,path,pg.items.map(p=>[p.name,productUrl(p,d.products)]))],body:
    b.html+`<h1>${esc(c.name)}</h1><p class="lead">${esc(c.description)}</p>`+chips(d,c.id)+cards(pg.items,p=>productCard(p,d),'Ainda não há itens nesta categoria. <a href="/repositorios">Ver todos os repositórios</a>.')+pg.html+table+suggest})
}
function installHelp(commands){
  const all=commands.join('\n')
  if(/^\/plugin/m.test(all))return 'Os comandos que começam com <code>/plugin</code> são digitados dentro do Claude Code. Os demais vão no terminal.'
  if(/skills(@latest)? add/.test(all))return 'Rode no terminal, dentro da pasta do seu projeto. É preciso ter o <a href="https://nodejs.org/" rel="noopener">Node.js</a> instalado.'
  return 'Rode no terminal do computador, com os programas pedidos no README já instalados.'
}
function product(d,p){
  const path=productUrl(p,d.products),x=p.details||{},g=x.github,repo=githubRepo(p),link=webAddress(x.product_url),cat=d.categories.find(c=>c.id===p.category_id),ais=aiNames(p)
  const install=Array.isArray(x.install)?x.install:[],b=crumbs([['Início','/'],['Repositórios','/repositorios'],[cat?.name||'Categoria',categoryUrl(p.category_id,d.categories)],[p.name,path]])
  const related=byStars(d.products.filter(o=>o.category_id===p.category_id&&o.id!==p.id)).slice(0,4)
  const facts=[repo&&['Repositório',`<a href="${esc(link)}" rel="noopener">${esc(repo)}</a>`],g?.license!==undefined&&['Licença',esc(g.license||'Própria ou não identificada: confira no repositório')],g?.language&&['Linguagem principal',esc(g.language)],g?.stars!=null&&['Estrelas',number(g.stars)],g?.pushed_at&&['Última atualização',day(g.pushed_at+'T12:00:00Z')+(g.archived?' (arquivado)':'')]].filter(Boolean)
  const about=repo?{'@type':'SoftwareSourceCode',name:p.name,description:p.description,codeRepository:link,...(g?.language?{programmingLanguage:g.language}:{})}:{'@type':'WebSite',name:p.name,description:p.description,url:link}
  return layout(d,{path,ads:Boolean(repo),image:`/foto/${p.image_hash}.webp`,title:`${p.name}: o que é e ${install.length?'como instalar':'para que serve'} | GitMK`,description:p.description+(ais.length?` Compatível com ${ais.slice(0,3).join(', ')}.`:''),schema:[b.schema,{'@type':'WebPage',name:p.name,url:abs(path),description:p.description,inLanguage:'pt-BR',isPartOf:{'@id':abs('/#site')},about}],body:
    `<article class="productPage" data-item="${p.id}" data-key="${SUPABASE_KEY}">${b.html}<section class="detail">${photo(p,560,true)}<div><h1>${esc(p.name)}</h1><p class="lead">${esc(p.description)}</p>${compat(p)}${link?`<a class="btn" href="${esc(link)}" target="_blank" rel="noopener">${repo?'Abrir no GitHub':'Abrir o site'} ↗</a>`:''}</div></section>
    <div class="article">${x.what_it_does?`<h2>O que o ${esc(p.name)} faz</h2><p class="lines">${esc(x.what_it_does)}</p>`:''}
    ${x.best_for?`<h2>Para quem é indicado</h2><p>${esc(x.best_for)}</p>`:''}
    ${install.length?`<h2>Como instalar</h2><p>${installHelp(install)}</p><pre><code>${esc(install.join('\n'))}</code></pre><p class="note">Comandos copiados do README do projeto. Eles podem mudar: confira a versão atual <a href="${esc(link)}" rel="noopener">no repositório</a>.</p>`:''}
    ${x.care?`<h2>Antes de usar</h2><p>${esc(x.care)}</p>`:''}
    ${facts.length?`<h2>Dados do repositório</h2><dl class="facts">${facts.map(([k,v])=>`<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl>${g?.checked_at?`<p class="note">Consultado no GitHub em ${day(g.checked_at)}.</p>`:''}`:''}</div>
    ${related.length?`<section class="section"><h2>Alternativas em ${esc(cat?.name)}</h2>${cards(related,o=>productCard(o,d),'')}</section>`:''}</article>`})
}
const kinds={
  prompt:{path:'/prompts',name:'Prompts',title:'Prompts prontos para criar com IA | GitMK',h1:'Prompts prontos <em>para criar com IA</em>',lead:'Copie, troque os campos entre colchetes e use no Claude, ChatGPT, Codex ou Cursor. Cada página explica por que o prompt funciona e o que conferir no resultado.'},
  tutorial:{path:'/tutoriais',name:'Tutoriais',title:'Tutoriais de GitHub e IA em português | GitMK',h1:'Tutoriais de GitHub e IA <em>passo a passo</em>',lead:'Instale skills, conecte ferramentas e rode projetos do GitHub no seu computador, mesmo sem saber programar.'}
}
function posts(d,kind){
  const k=kinds[kind],items=d.posts.filter(p=>p.kind===kind),b=crumbs([['Início','/'],[k.name,k.path]])
  return layout(d,{path:k.path,ads:items.length>0,index:items.length>0,title:k.title,description:k.lead,schema:[b.schema,itemList(k.name,k.path,items.map(p=>[p.title,postUrl(p)]))],body:b.html+`<h1>${k.h1}</h1><p class="lead">${k.lead}</p>`+cards(items,postCard,'Esta área está sendo preparada. Enquanto isso, veja os <a href="/repositorios">repositórios do GitHub</a>.')+suggest})
}
function post(d,p){
  const k=kinds[p.kind],path=postUrl(p),b=crumbs([['Início','/'],[k.name,k.path],[p.title,path]]),more=d.posts.filter(o=>o.kind===p.kind&&o.id!==p.id).slice(0,4),changed=day(p.updated_at)!==day(p.created_at)
  return layout(d,{path,ads:true,type:'article',title:cut(p.title,62)+' | GitMK',description:p.summary,schema:[b.schema,{'@type':'Article',headline:p.title,description:p.summary,url:abs(path),mainEntityOfPage:abs(path),image:abs('/art/skills.webp'),inLanguage:'pt-BR',datePublished:p.created_at,dateModified:p.updated_at,author:{...organization,url:abs('/sobre')},publisher:{'@id':organization['@id']}}],body:
    b.html+`<article class="article" data-item="${p.id}" data-key="${SUPABASE_KEY}"><h1>${esc(p.title)}</h1><p class="lead">${esc(p.summary)}</p><p class="note">Por <a href="/sobre">Equipe GitMK</a> · Publicado em <time datetime="${esc(p.created_at)}">${day(p.created_at)}</time>${changed?` · Atualizado em <time datetime="${esc(p.updated_at)}">${day(p.updated_at)}</time>`:''}</p>${marked.parse(p.body)}</article>`+(more.length?`<section class="section"><h2>Mais ${k.name.toLowerCase()}</h2>${cards(more,postCard,'')}</section>`:'')})
}
function search(d,url){
  const q=(url.searchParams.get('q')||'').trim().slice(0,100),chosen=url.searchParams.getAll('categoria').map(r=>findByRef(r,d.categories)?.id).filter(Boolean),sort=url.searchParams.get('ordem')
  const has=(...text)=>plain(q).split(/\s+/).every(w=>plain(text.join(' ')).includes(w))
  let items=d.products.filter(p=>(!chosen.length||chosen.includes(p.category_id))&&has(p.name,p.description,p.details?.what_it_does,p.details?.best_for,d.categories.find(c=>c.id===p.category_id)?.name,...aiNames(p)))
  items=sort==='nome'?items.sort((a,b)=>a.name.localeCompare(b.name,'pt-BR')):sort==='recentes'?items:byStars(items)
  const pg=paginate(items,url)
  if(!pg.valid)return {redirect:pg.first}
  const texts=q&&!chosen.length&&pg.page===1?d.posts.filter(p=>has(p.title,p.summary,p.body)):[]
  return layout(d,{path:'/busca',index:false,title:(q?`Busca por ${cut(q,40)}`:'Busca')+' | GitMK',description:'Busque repositórios, prompts e tutoriais no GitMK.',body:
    `<form id="filters" action="/busca" role="search"><section class="searchhero"><h1>Busque <em>repositórios do GitHub</em></h1><div class="searchbox"><input type="search" name="q" aria-label="Buscar no GitMK" placeholder="Vídeo, SEO, Claude Code, 3D…" value="${esc(q)}"><button class="btn">Buscar</button></div></section><section class="results"><fieldset><legend>Categorias</legend>${used(d).map(([c])=>`<label><input type="checkbox" name="categoria" value="${slug(c.name)}"${chosen.includes(c.id)?' checked':''}> ${esc(c.name)}</label>`).join('')}<p><a href="/busca">Limpar filtros</a></p></fieldset><div><div class="row"><h2>${count(items.length,'repositório encontrado','repositórios encontrados')}</h2><select name="ordem" aria-label="Ordenar por">${[['','Mais estrelas'],['recentes','Mais recentes no GitMK'],['nome','Nome']].map(([v,l])=>`<option value="${v}"${v===(sort||'')?' selected':''}>${l}</option>`).join('')}</select></div>${cards(pg.items,p=>productCard(p,d),'Nenhum repositório com esses filtros. Tente outra palavra.')}${pg.html}${texts.length?`<h2>Prompts e tutoriais</h2>${cards(texts,postCard,'')}`:''}</div></section></form>`})
}
const contactForm=`<form id="contact" class="panel" data-key="${SUPABASE_KEY}"><label>Nome<input name="customer_name" required minlength="2" maxlength="100" autocomplete="name"></label><label>E-mail<input name="customer_email" required type="email" maxlength="254" autocomplete="email"></label><label>Mensagem<textarea required name="details" minlength="5" maxlength="2000" rows="6"></textarea></label><p class="note">Usamos esses dados só para responder. Veja a <a href="/privacidade">política de privacidade</a>.</p><button class="btn">Enviar mensagem</button><p role="status"></p><noscript><p>Ative o JavaScript para enviar o formulário.</p></noscript></form>`
function text(d,path,name,title,description,body){
  const b=crumbs([['Início','/'],[name,path]])
  return layout(d,{path,title:title+' | GitMK',description,schema:[b.schema],body:b.html+`<div class="article">${body}</div>`})
}
function notFound(d){return layout(d,{path:'/404',status:404,index:false,title:'Página não encontrada | GitMK',description:'Esta página não existe.',body:'<section class="empty"><h1>Página não encontrada</h1><p>O endereço pode ter mudado. Tente a <a href="/busca">busca</a> ou veja <a href="/repositorios">todos os repositórios</a>.</p></section>'})}

// ---------- Arquivos para robôs ----------
function sitemap(d){
  const stamp=p=>latest([p.details?.github?.checked_at,p.created_at])
  const newest=latest([...d.products.map(stamp),...d.posts.map(p=>p.updated_at)])
  const urls=[['/',newest],['/repositorios',latest(d.products.map(stamp))],...used(d).map(([c,items])=>[categoryUrl(c.id,d.categories),latest(items.map(stamp))]),...d.products.map(p=>[productUrl(p,d.products),stamp(p)]),
    ...Object.entries(kinds).flatMap(([kind,k])=>{const list=d.posts.filter(p=>p.kind===kind);return list.length?[[k.path,latest(list.map(p=>p.updated_at))],...list.map(p=>[postUrl(p),p.updated_at])]:[]}),['/sobre'],['/contato'],['/privacidade'],['/termos']]
  return '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+urls.map(([u,m])=>`<url><loc>${esc(abs(u))}</loc>${m?`<lastmod>${new Date(m).toISOString().slice(0,10)}</lastmod>`:''}</url>`).join('\n')+'\n</urlset>\n'
}
function llms(d){
  const line=(name,to,about)=>`- [${name}](${abs(to)}): ${about.replace(/\s+/g,' ')}`
  return ['# GitMK','','> Catálogo em português de repositórios do GitHub sobre IA, design, vídeo, marketing e dados. Cada ficha informa o que o projeto faz, IAs compatíveis, licença e instalação.',
    ...used(d).flatMap(([c,items])=>['','## '+c.name,'',...byStars(items).map(p=>line(p.name,productUrl(p,d.products),p.description))]),
    ...Object.entries(kinds).flatMap(([kind,k])=>{const list=d.posts.filter(p=>p.kind===kind);return list.length?['','## '+k.name,'',...list.map(p=>line(p.title,postUrl(p),p.summary))]:[]}),
    '','## Sobre o site','',line('Sobre','/sobre','como as fichas são feitas e corrigidas'),line('Contato','/contato','sugestões e correções'),''].join('\n')
}
const file=(body,type='text/plain; charset=utf-8',status=200)=>({body,type,status})

export function render(url,d){
  const path=url.pathname.replace(/\/+$/,'')||'/',redirect=to=>({redirect:to})
  let name;try{name=decodeURIComponent(path)}catch{return notFound(d)}
  if(path==='/robots.txt')return file(`User-agent: *\nDisallow: /admin\nDisallow: /backend/\n\nSitemap: ${abs('/sitemap.xml')}\n`)
  if(path==='/sitemap.xml')return file(sitemap(d),'application/xml; charset=utf-8')
  if(path==='/llms.txt')return file(llms(d))
  if(path==='/ads.txt')return PUBLISHER?file(`google.com, ${PUBLISHER}, DIRECT, f08c47fec0942fa0\n`):file('Não encontrado\n',undefined,404)
  if(path==='/busca'){
    const keys=[...url.searchParams.keys()]
    if(keys.length===1&&keys[0]==='categoria'){const c=findByRef(url.searchParams.get('categoria'),d.categories);if(c)return redirect(categoryUrl(c.id,d.categories))}
    if(url.searchParams.get('grupo')==='videos')return redirect('/busca?q=video')
    return search(d,url)
  }
  if(path!==url.pathname)return redirect(path.replace(/^\/+/,'/')+url.search)
  const pages={'/':()=>home(d),'/repositorios':()=>repositories(d,url),'/prompts':()=>posts(d,'prompt'),'/tutoriais':()=>posts(d,'tutorial'),
    '/sobre':()=>text(d,path,'Sobre','Sobre o GitMK e como as fichas são feitas','Conheça o GitMK, de onde vêm as informações das fichas e como pedir uma correção.',about),
    '/privacidade':()=>text(d,path,'Privacidade e cookies','Política de privacidade e cookies','Quais dados o GitMK recebe, para que servem, uso de cookies e como pedir a exclusão.',privacy({ads:Boolean(PUBLISHER),analytics:Boolean(ANALYTICS)})),
    '/termos':()=>text(d,path,'Termos de uso','Termos de uso','Regras de uso do GitMK, conteúdo de terceiros, licenças e responsabilidades.',terms),
    '/contato':()=>text(d,path,'Contato','Fale com o GitMK','Sugira um repositório, peça uma correção ou fale com a equipe do GitMK.','<h1>Fale com o GitMK</h1><p class="lead">Sugira um repositório, avise sobre um erro em uma ficha ou peça a remoção de um conteúdo.</p>'+contactForm)}
  if(Object.hasOwn(pages,path))return pages[path]()
  const [,section,ref,extra]=name.split('/')
  if(ref&&extra===undefined){
    if(section==='produto'){const p=findByRef(ref,d.products);if(p){const to=productUrl(p,d.products);return to===path?product(d,p):redirect(to)}}
    if(section==='categoria'){const c=findByRef(ref,d.categories);if(c){const to=categoryUrl(c.id,d.categories);return to===path?category(d,c,url):redirect(to)}}
    const p=d.posts.find(p=>'/'+section===kinds[p.kind].path&&p.slug===ref);if(p)return post(d,p)
  }
  return notFound(d)
}
