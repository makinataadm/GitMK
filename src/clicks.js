import {db,esc} from './core'
const periods=[[1,'Dia','hoje'],[7,'Semana','nos últimos 7 dias'],[30,'Mês','nos últimos 30 dias']]
const kinds={item:'Repositório ou site',tutorial:'Tutorial',prompt:'Prompt'}
const number=n=>n.toLocaleString('pt-BR')
let days=1
export async function showClicks(target,limit=Infinity){
  const wanted=days
  target.innerHTML='<div class="row periods"><h2>'+(limit<Infinity?'Mais clicados':'Por período')+'</h2><div class="actions" role="group" aria-label="Período">'+periods.map(([d,label])=>'<button type="button" data-days="'+d+'" aria-pressed="'+(d===days)+'">'+label+'</button>').join('')+'</div></div><div role="status">Carregando…</div>'
  target.querySelectorAll('[data-days]').forEach(b=>b.onclick=async()=>{days=Number(b.dataset.days);await showClicks(target,limit);target.querySelector('[aria-pressed=true]').focus()})
  const {data,error}=await db.rpc('click_ranking',{p_days:wanted})
  const box=target.querySelector('[role=status]')
  // Outro período foi escolhido enquanto este carregava.
  if(wanted!==days||!box)return
  if(error){box.textContent='Falha ao carregar os cliques. Tente novamente.';return}
  const when=periods.find(([d])=>d===wanted)[2],sum=k=>data.reduce((n,r)=>n+r[k],0),top=Math.max(1,...data.map(r=>r.opens))
  box.innerHTML=data.length
    ?'<p><b>'+number(sum('opens'))+'</b> '+(sum('opens')===1?'clique':'cliques')+' '+when+' · <b>'+number(sum('exits'))+'</b> para o site oficial</p><ol class="ranking">'+data.slice(0,limit).map(r=>'<li><p><span>'+esc(r.name)+' <small>'+kinds[r.kind]+'</small></span><b>'+number(r.opens)+'</b></p><meter min="0" max="'+top+'" value="'+r.opens+'">'+r.opens+'</meter>'+(r.kind==='item'?'<span class="exits">'+number(r.exits)+' para o site oficial</span>':'')+'</li>').join('')+'</ol>'
    :'<p>Nenhum clique registrado '+when+'.</p>'
  box.insertAdjacentHTML('beforeend','<p class="note">Conta cada vez que alguém abre a página de um item. Recarregar a página não conta, e os seus cliques também não, enquanto você estiver conectado ao painel neste navegador.</p>')
}
