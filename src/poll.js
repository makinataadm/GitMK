import {db,esc,modal,dialog,problem} from './core'
export async function managePoll(target,reload){
  const [saved,counted]=await Promise.all([db.from('poll').select('*').maybeSingle(),db.rpc('poll_results')])
  if(saved.error||counted.error){problem(saved.error||counted.error);return}
  const poll=saved.data||{question:'',note:'',options:[],active:false}
  const votes=Object.fromEntries(counted.data.map(r=>[r.option_id,Number(r.votes)]))
  const total=poll.options.reduce((n,o)=>n+(votes[o.id]||0),0)
  const percent=n=>total?Math.round(n*100/total):0
  const field=o=>'<div class="pollfield"><input required maxlength="60" data-id="'+esc(o.id)+'" value="'+esc(o.label)+'" aria-label="Texto da opção"><button type="button" data-remove>Remover</button></div>'
  target.innerHTML='<article class="panel"><h2>Votos: '+total+'</h2>'+poll.options.map(o=>{const n=votes[o.id]||0;return '<div class="pollbar"><p><span>'+esc(o.label)+'</span><b>'+n+' · '+percent(n)+'%</b></p><meter min="0" max="100" value="'+percent(n)+'">'+percent(n)+'%</meter></div>'}).join('')+'<div class="actions"><button type="button" id="refresh">Atualizar números</button><button type="button" id="reset"'+(total?'':' disabled')+'>Zerar votos</button></div></article>'+
    '<article class="panel"><h2>Editar a enquete</h2><form id="pollForm"><label>Pergunta<input required maxlength="140" name="question" value="'+esc(poll.question)+'"></label><label>Mensagem abaixo da pergunta<textarea name="note" maxlength="240">'+esc(poll.note)+'</textarea></label><p>Opções (de 2 a 8)</p><div id="pollOptions">'+poll.options.map(field).join('')+'</div><button type="button" id="addOption">＋ Adicionar opção</button><label>Visibilidade<select name="active"><option value="false">Desligada</option><option value="true"'+(poll.active?' selected':'')+'>Aparecendo no site</option></select></label><p role="status"></p><button class="btn">Salvar enquete</button></form></article>'
  const form=target.querySelector('#pollForm'),list=form.querySelector('#pollOptions'),status=form.querySelector('[role=status]')
  target.querySelector('#refresh').onclick=()=>reload()
  target.querySelector('#reset').onclick=()=>{
    dialog('Zerar os votos?','<p>Os '+total+' votos serão apagados e não voltam. Quem já votou poderá votar de novo.</p><button class="btn" id="confirmReset">Apagar os votos</button>')
    modal.querySelector('#confirmReset').onclick=async e=>{e.target.disabled=true
      // Nova rodada primeiro: o popup volta a aparecer mesmo para quem já votou.
      let r=await db.from('poll').update({round:crypto.randomUUID()}).eq('id',1)
      if(!r.error)r=await db.from('poll_votes').delete().eq('round',poll.round)
      if(r.error){problem(r.error);return}
      modal.close();await reload()}
  }
  form.querySelector('#addOption').onclick=()=>{if(list.children.length<8){list.insertAdjacentHTML('beforeend',field({id:crypto.randomUUID().slice(0,8),label:''}));list.lastElementChild.firstElementChild.focus()}}
  list.onclick=e=>{if(!e.target.matches('[data-remove]'))return;if(list.children.length>2)e.target.parentElement.remove();else status.textContent='A enquete precisa de pelo menos 2 opções.'}
  form.onsubmit=async e=>{e.preventDefault()
    const f=Object.fromEntries(new FormData(form)),options=[...list.querySelectorAll('input')].map(i=>({id:i.dataset.id,label:i.value.trim()}))
    if(options.length<2||options.some(o=>!o.label)){status.textContent='Preencha pelo menos 2 opções.';return}
    const button=form.querySelector('.btn');button.disabled=true;status.textContent='Salvando…'
    const r=await db.from('poll').upsert({id:1,question:f.question.trim(),note:f.note.trim(),options,active:f.active==='true'})
    if(r.error){status.textContent='Falha ao salvar. Confira os campos e tente novamente.';button.disabled=false;return}
    await reload()}
}
