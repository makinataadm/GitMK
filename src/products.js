import {db, esc, modal, dialog, problem, productUrl, categoryUrl} from './core'

export const productFields = 'id,name,category_id,description,kind,published,details,revision,created_at'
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

function webAddress(value) {
  try {
    const url = new URL(value)
    return ['http:', 'https:'].includes(url.protocol) && !url.username && !url.password ? url.href : ''
  } catch { return '' }
}

export function productLink(product) {
  const url = webAddress(product.details?.product_url)
  if (!url) return '<span>Link ainda não informado.</span>'
  return '<details class="product-link"><summary class="btn">Ver Link</summary><a href="'+esc(url)+'" target="_blank" rel="noopener noreferrer">'+esc(url)+'</a></details>'
}
const aiNames = product => Array.isArray(product.details?.compatible_with) ? product.details.compatible_with : []
const splitNames = value => value.split(',').map(name => name.trim()).filter((name, i, all) => name && all.findIndex(other => other.toLocaleLowerCase('pt-BR') === name.toLocaleLowerCase('pt-BR')) === i)
export const searchText = product => [product.name, product.description, product.details?.what_it_does, ...aiNames(product)].filter(Boolean).join(' ')

export function compatibility(product) {
  const names = aiNames(product)
  if (!names.length) return ''
  return '<div class="compat"><span>Compatível com</span><ul>'+names.map(name => '<li>'+esc(name)+'</li>').join('')+'</ul></div>'
}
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
  target.innerHTML='<button class="btn" id="newProduct">＋ Novo produto ou serviço</button><section class="panel inventory">'+(items.map(p=>'<article class="listrow">'+picture(p)+'<div><h3>'+esc(p.name)+'</h3><p>'+esc(p.kind)+' · '+(p.published?'Publicado':'Rascunho')+'</p></div><div class="actions">'+(p.published?'<a href="'+productUrl(p,items)+'">Ver página</a>':'')+'<button data-edit="'+p.id+'">Editar</button><button data-delete="'+p.id+'">Excluir</button></div></article>').join('')||'Nenhum produto ou serviço cadastrado.')+'</section>'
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
    dialog(p.id?'Editar produto ou serviço':'Novo produto ou serviço','<form id="itemForm"><fieldset><legend>Identificação</legend><label>Tipo<select name="kind">'+options([['Produto','Produto'],['Serviço','Serviço']],p.kind)+'</select></label><label>Categoria<select required name="category_id">'+options(categories.map(c=>[c.id,c.name]),p.category_id)+'</select></label><label>Nome<input required maxlength="140" name="name" value="'+esc(p.name)+'"></label><label>Descrição curta<textarea required name="description">'+esc(p.description)+'</textarea></label><label>O que faz (opcional)<textarea name="what_it_does" maxlength="2000">'+esc(d.what_it_does)+'</textarea></label><label>Compatível com quais IAs (opcional, separe por vírgula)<input name="compatible_with" maxlength="300" placeholder="Claude, ChatGPT, Gemini" value="'+esc(aiNames(p).join(', '))+'"></label><label>Link do produto ou serviço<input type="url" name="product_url" required placeholder="https://..." value="'+esc(d.product_url)+'"></label></fieldset><fieldset><legend>Imagem principal</legend><div id="imagePreview">'+(p.id?picture(p):'')+'</div><label>Imagem WebP quadrada (1:1)<input type="file" name="file" accept=".webp,image/webp" '+(p.id?'':'required')+'></label><p>Uma imagem por item. Selecionar outra substitui a atual ao salvar.</p></fieldset><label>Visibilidade<select name="published">'+options([['false','Rascunho'],['true','Publicado na loja']],String(Boolean(p.published)))+'</select></label><p role="status"></p><button class="btn">Salvar item</button></form>')
    const form=modal.querySelector('#itemForm'),input=form.elements.file,status=form.querySelector('[role=status]')
    input.onchange=async()=>{const file=input.files[0];input.setCustomValidity('');status.textContent='';if(!file)return
      try{const base64=await readSquare(file);if(input.files[0]!==file)return;const img=new Image();img.src='data:image/webp;base64,'+base64;img.alt='Prévia da imagem';form.querySelector('#imagePreview').replaceChildren(img)}catch(err){if(input.files[0]!==file)return;input.setCustomValidity(err.message);status.textContent=err.message;input.reportValidity()}}
    form.onsubmit=async e=>{e.preventDefault();const save=form.querySelector('button');save.disabled=true;status.textContent='Salvando…'
      try{const f=new FormData(form)
        const url=webAddress(f.get('product_url').trim())
        if(!url)throw Error('Informe um endereço válido começando por https:// ou http://.')
        const record={name:f.get('name').trim(),description:f.get('description').trim(),category_id:f.get('category_id'),kind:f.get('kind'),published:f.get('published')==='true',details:{...d,product_url:url,what_it_does:f.get('what_it_does').trim(),compatible_with:splitNames(f.get('compatible_with'))},revision:crypto.randomUUID()}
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
  const category=categories.find(c=>c.id===p.category_id)
  return '<div class="productPage"><p class="crumb"><a href="/">Início</a> / <a href="'+categoryUrl(p.category_id,categories)+'">'+esc(category?.name)+'</a> / '+esc(p.name)+'</p><section class="detail">'+picture(p)+'<div><small>'+esc(p.kind)+'</small><h1>'+esc(p.name)+'</h1><p>'+esc(p.description)+'</p>'+(p.details?.what_it_does?'<div class="what-it-does"><h3>O que faz</h3><p>'+esc(p.details.what_it_does)+'</p></div>':'')+compatibility(p)+productLink(p)+'</div></section><a href="/busca">Explorar outras soluções</a></div>'
}
