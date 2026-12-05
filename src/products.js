import {bindPriceMask,formatPrice,parsePrice} from './price'
import {db, esc, money, modal, dialog, problem} from './core'

export const productFields = 'id,name,category_id,price,description,kind,published,details,revision,created_at'
export const picture = p => '<catalog-photo data-id="'+esc(p.id)+'" aria-label="'+esc(p.name)+'"></catalog-photo>'

class CatalogPhoto extends HTMLElement {
  async connectedCallback() {
    const {data,error}=await db.from('products').select('image_base64').eq('id',this.dataset.id).maybeSingle()
    if(!this.isConnected)return
    if(error||!data){this.textContent='Imagem indisponível';return}
    const img=new Image()
    img.alt=this.getAttribute('aria-label')||''
    img.src='data:image/webp;base64,'+data.image_base64
    this.replaceChildren(img)
  }
}
customElements.define('catalog-photo',CatalogPhoto)

const detailFields=[
  ['badge','Etiqueta acima do nome'],['payment','Condição de pagamento'],['delivery','Forma de entrega'],['access','Condição de acesso'],
  ['headline','Título da visão geral'],['overview','Texto da visão geral'],
  ['benefits','Benefícios — um por linha, no formato título | descrição'],
  ['included','O que você recebe — um item por linha'],['instructions','Como funciona'],
  ['faq','Dúvidas — uma por linha, no formato pergunta | resposta'],['requirements','Requisitos de compatibilidade']
]
const lines=s=>String(s||'').split(/\r?\n/).map(v=>v.trim()).filter(Boolean)
const options=(labels,current)=>labels.map(([v,label])=>'<option value="'+esc(v)+'" '+(v===current?'selected':'')+'>'+esc(label)+'</option>').join('')
async function readSquare(file){
  const header=new Uint8Array(await file.slice(0,12).arrayBuffer())
  if(String.fromCharCode(...header.slice(0,4))!=='RIFF'||String.fromCharCode(...header.slice(8))!=='WEBP')throw Error('Selecione um arquivo WebP.')
  let image
  try{image=await createImageBitmap(file)}catch{throw Error('A imagem WebP está danificada ou é inválida.')}
  const square=image.width===image.height
  image.close()
  if(!square)throw Error('A imagem precisa ser quadrada (1:1), com largura e altura iguais.')
  return await new Promise((resolve,reject)=>{const reader=new FileReader();reader.onload=()=>resolve(reader.result.split(',')[1]);reader.onerror=()=>reject(Error('Não foi possível ler a imagem.'));reader.readAsDataURL(file)})
}
export async function manageProducts(target,categories,reload){
  const {data:items,error}=await db.from('products').select(productFields).order('created_at',{ascending:false})
  if(error){problem(error);return}
  target.innerHTML='<button class="btn" id="newProduct">＋ Novo produto ou serviço</button><section class="panel inventory">'+(items.map(p=>'<article class="listrow">'+picture(p)+'<div><h3>'+esc(p.name)+'</h3><p>'+esc(p.kind)+' · '+money(p.price)+' · '+(p.published?'Publicado':'Rascunho')+'</p></div><div class="actions">'+(p.published?'<a href="/produto/'+p.id+'">Ver página</a>':'')+'<button data-edit="'+p.id+'">Editar</button><button data-delete="'+p.id+'">Excluir</button></div></article>').join('')||'Nenhum produto ou serviço cadastrado.')+'</section>'
  target.querySelector('#newProduct').onclick=()=>edit({})
  target.querySelectorAll('[data-edit]').forEach(b=>b.onclick=()=>edit(items.find(p=>p.id===b.dataset.edit)))
  target.querySelectorAll('[data-delete]').forEach(b=>b.onclick=()=>{
    const p=items.find(p=>p.id===b.dataset.delete)
    dialog('Excluir item?','<p>'+esc(p.name)+' e sua imagem serão removidos do catálogo.</p><button id="removeItem" class="btn">Confirmar exclusão</button>')
    modal.querySelector('#removeItem').onclick=async e=>{e.target.disabled=true;const r=await db.from('products').delete().eq('id',p.id).eq('revision',p.revision).select('id').single();if(r.error){problem('O item pode ter mudado. Reabra a lista e tente novamente.');return}modal.close();reload()}
  })
  function edit(p){
    if(!categories.length){problem('Cadastre uma categoria antes de adicionar um item.');return}
    const d=p.details||{}
    dialog(p.id?'Editar produto ou serviço':'Novo produto ou serviço','<form id="itemForm"><fieldset><legend>Identificação</legend><label>Tipo<select name="kind">'+options([['Produto','Produto'],['Serviço','Serviço']],p.kind)+'</select></label><label>Categoria<select required name="category_id">'+options(categories.map(c=>[c.id,c.name]),p.category_id)+'</select></label><label>Nome<input required maxlength="140" name="name" value="'+esc(p.name)+'"></label><label>Descrição curta<textarea required name="description">'+esc(p.description)+'</textarea></label><label>Preço em reais (em branco para orçamento)<input type="text" inputmode="numeric" name="price" placeholder="R$ 0,00" maxlength="25" value="'+esc(formatPrice(p.price))+'"></label></fieldset><fieldset><legend>Imagem principal</legend><div id="imagePreview">'+(p.id?picture(p):'')+'</div><label>Imagem WebP quadrada (1:1)<input type="file" name="file" accept=".webp,image/webp" '+(p.id?'':'required')+'></label><p>Uma imagem por item. Selecionar outra substitui a atual ao salvar.</p></fieldset><fieldset><legend>Conteúdo da página</legend>'+detailFields.map(([key,label])=>'<label>'+esc(label)+'<textarea name="'+key+'">'+esc(d[key])+'</textarea></label>').join('')+'</fieldset><label>Visibilidade<select name="published">'+options([['false','Rascunho'],['true','Publicado na loja']],String(Boolean(p.published)))+'</select></label><p role="status"></p><button class="btn">Salvar item</button></form>')
    const form=modal.querySelector('#itemForm'),input=form.elements.file,status=form.querySelector('[role=status]')
    bindPriceMask(form.elements.price)
    input.onchange=async()=>{const file=input.files[0];input.setCustomValidity('');status.textContent='';if(!file)return
      try{const base64=await readSquare(file);if(input.files[0]!==file)return;const img=new Image();img.src='data:image/webp;base64,'+base64;img.alt='Prévia da imagem';form.querySelector('#imagePreview').replaceChildren(img)}catch(err){if(input.files[0]!==file)return;input.setCustomValidity(err.message);status.textContent=err.message;input.reportValidity()}}
    form.onsubmit=async e=>{e.preventDefault();const save=form.querySelector('button');save.disabled=true;status.textContent='Salvando…'
      try{const f=new FormData(form),details=Object.fromEntries(detailFields.map(([k])=>[k,f.get(k).trim()]))
        const record={name:f.get('name').trim(),description:f.get('description').trim(),category_id:f.get('category_id'),kind:f.get('kind'),price:parsePrice(f.get('price')),published:f.get('published')==='true',details,revision:crypto.randomUUID()}
        if(input.files.length)record.image_base64=await readSquare(input.files[0])
        const q=p.id?db.from('products').update(record).eq('id',p.id).eq('revision',p.revision):db.from('products').insert(record)
        const r=await q.select('id').single()
        if(r.error)throw Error(r.error.code==='PGRST116'?'O item foi alterado. Reabra o cadastro para editar.':'Falha ao salvar. Confira os campos e tente novamente.')
        modal.close();await reload()
      }catch(err){status.textContent=err.message;save.disabled=false}
    }
  }
}

export function productDetail(p,categories){
  const d=p.details||{},cat=categories.find(c=>c.id===p.category_id)
  const paragraphs=s=>lines(s).map(l=>'<p>'+esc(l)+'</p>').join('')
  const cards=lines(d.benefits).map(l=>{const [title,...rest]=l.split('|');return '<article class="panel"><h3>'+esc(title.trim())+'</h3>'+paragraphs(rest.join('|'))+'</article>'}).join('')
  const included='<section class="panel"><h2>O que você recebe</h2><ul>'+lines(d.included).map(l=>'<li>'+esc(l)+'</li>').join('')+'</ul>'+paragraphs(d.requirements)+'</section>'
  const overview='<section><h2>'+esc(d.headline||'Visão geral')+'</h2>'+paragraphs(d.overview||p.description)+'<div class="featuregrid">'+cards+'</div></section>'+(d.included||d.requirements?included:'')
  const faq=lines(d.faq).map(l=>{const [q,...answer]=l.split('|');return '<details class="panel"><summary>'+esc(q)+'</summary>'+paragraphs(answer.join('|'))+'</details>'}).join('')
  const tabs=[['Visão geral',overview],['O que está incluído',d.included&&included],['Como funciona',d.instructions&&paragraphs(d.instructions)],['Dúvidas',faq]].filter(t=>t[1])
  const names=p.name.trim().split(/\s+/),last=names.pop()
  return '<div class="productPage"><p class="crumb"><a href="/">Início</a> / <a href="/busca?categoria='+p.category_id+'">'+esc(cat?.name)+'</a> / '+esc(p.name)+'</p><section class="detail">'+picture(p)+'<div><small>'+esc(d.badge||p.kind)+'</small><h1>'+esc(names.join(' '))+' <em>'+esc(last)+'</em></h1>'+paragraphs(p.description)+'<h2>'+money(p.price)+'</h2>'+paragraphs(d.payment)+'<div class="purchase"><button id="ask" class="btn">'+(p.price==null?'Solicitar orçamento':'Solicitar compra')+'</button>'+(p.price==null?'':'<button id="addCart">Adicionar ao carrinho</button>')+'</div><div class="fulfillment">'+[d.delivery,d.access].filter(Boolean).map(t=>'<span>✓ '+esc(t)+'</span>').join('')+'</div></div></section><div class="productTabs">'+tabs.map(([t],i)=>'<button aria-pressed="'+(i===0)+'" data-section="'+i+'">'+t+'</button>').join('')+'</div>'+tabs.map(([,content],i)=>'<div class="productSection" data-content="'+i+'" '+(i?'hidden':'')+'>'+content+'</div>').join('')+'<section><h2>Explore outras <em>soluções</em></h2><div class="chips">'+categories.filter(c=>c.id!==p.category_id).map(c=>'<a href="/busca?categoria='+c.id+'">'+esc(c.name)+'</a>').join('')+'<a href="/busca">Ver catálogo</a></div></section></div>'
}

