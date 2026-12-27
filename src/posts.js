import {db,esc,modal,dialog,problem,postSlug,postUrl} from './core'
const labels={tutorial:'Tutorial',prompt:'Prompt'}
export async function managePosts(target,reload){
  const {data:items,error}=await db.from('posts').select('*').order('created_at',{ascending:false})
  if(error){problem(error);return}
  target.innerHTML='<button class="btn" id="newPost">＋ Novo prompt ou tutorial</button><section class="panel inventory">'+(items.map(p=>'<article class="listrow"><div><h3>'+esc(p.title)+'</h3><p>'+labels[p.kind]+' · '+(p.published?'Publicado':'Rascunho')+'</p></div><div class="actions">'+(p.published?'<a href="'+postUrl(p)+'">Ver página</a>':'')+'<button data-edit="'+p.id+'">Editar</button><button data-delete="'+p.id+'">Excluir</button></div></article>').join('')||'Nenhum prompt ou tutorial cadastrado.')+'</section>'
  target.querySelector('#newPost').onclick=()=>edit({})
  target.querySelectorAll('[data-edit]').forEach(b=>b.onclick=()=>edit(items.find(p=>p.id===b.dataset.edit)))
  target.querySelectorAll('[data-delete]').forEach(b=>b.onclick=()=>{
    const p=items.find(p=>p.id===b.dataset.delete)
    dialog('Excluir conteúdo?','<p>'+esc(p.title)+' será removido do site.</p><button id="removePost" class="btn">Confirmar exclusão</button>')
    modal.querySelector('#removePost').onclick=async e=>{e.target.disabled=true;const r=await db.from('posts').delete().eq('id',p.id);if(r.error){problem(r.error);return}modal.close();reload()}
  })
  function edit(p){
    const kind=Object.entries(labels).map(([v,l])=>'<option value="'+v+'"'+(v===p.kind?' selected':'')+'>'+l+'</option>').join('')
    dialog(p.id?'Editar conteúdo':'Novo prompt ou tutorial','<form id="itemForm"><label>Tipo<select name="kind">'+kind+'</select></label><label>Título<input required maxlength="140" name="title" value="'+esc(p.title)+'"></label><label>Endereço da página (opcional)<input name="slug" maxlength="100" placeholder="criado a partir do título" value="'+esc(p.slug)+'"></label><label>Resumo (aparece no Google)<textarea required name="summary" maxlength="320">'+esc(p.summary)+'</textarea></label><label>Texto em Markdown<textarea required name="body" rows="16" maxlength="40000">'+esc(p.body)+'</textarea></label><p>Use ## para subtítulos, - para listas e ``` antes e depois de um prompt ou comando.</p><label>Visibilidade<select name="published"><option value="false">Rascunho</option><option value="true"'+(p.published?' selected':'')+'>Publicado no site</option></select></label><p role="status"></p><button class="btn">Salvar</button></form>')
    const form=modal.querySelector('#itemForm'),status=form.querySelector('[role=status]'),save=form.querySelector('button')
    form.onsubmit=async e=>{e.preventDefault();const f=Object.fromEntries(new FormData(form)),slug=postSlug(f.slug||f.title)
      if(!slug){status.textContent='Use letras ou números no título.';return}
      const record={kind:f.kind,title:f.title.trim(),slug,summary:f.summary.trim(),body:f.body.replaceAll('\r\n','\n').trim(),published:f.published==='true'}
      // A data de atualização só muda quando o texto muda.
      if(p.id&&['title','summary','body'].some(k=>record[k]!==p[k]))record.updated_at=new Date().toISOString()
      save.disabled=true;status.textContent='Salvando…'
      const r=await (p.id?db.from('posts').update(record).eq('id',p.id):db.from('posts').insert(record))
      if(r.error){status.textContent=r.error.code==='23505'?'Já existe uma página com esse endereço. Mude o endereço.':'Falha ao salvar. Confira os campos e tente novamente.';save.disabled=false;return}
      modal.close();await reload()}
  }
}
