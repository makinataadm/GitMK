import {createClient} from '@supabase/supabase-js'
export const db=createClient('https://otswhxinkygnyzxxgvcl.supabase.co','sb_publishable_T2Hp5H4Mj8YhIFzudaRyGg_kXXUK4QN')
export const adminId='906e2ad1-0645-4a65-b87d-d42caf4a45c8'
export const cats=['Skills','Vídeos Motion','Vídeos Animados','Sistemas Web']
export const arts=['skills','motion','animacao','web']
export const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
export const money=n=>n==null?'Sob orçamento':Number(n).toLocaleString('pt-BR',{style:'currency',currency:'BRL'})
export const art=k=>'/art/'+encodeURIComponent(k)+'.webp'
export const photo=p=>p.image_url?.startsWith('https://')?esc(p.image_url):art(p.artwork)
// Endereços curtos: usam o nome sem acentos nem espaços. O id continua valendo para links antigos e nomes repetidos.
export const slug=v=>String(v??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]/g,'')
const bySlug=(s,list)=>s?list.findLast(i=>slug(i.name)===s):undefined
export const shortRef=(item,list)=>bySlug(slug(item.name),list)?.id===item.id?slug(item.name):item.id
export const findByRef=(ref,list)=>list.find(i=>i.id===ref)||bySlug(slug(ref),list)
export const productUrl=(p,list)=>'/produto/'+shortRef(p,list)
export const categoryUrl=(id,list)=>{const c=list.find(c=>c.id===id);return '/busca?categoria='+encodeURIComponent(c?shortRef(c,list):id)}
export const logo='<a class="logo" href="/" aria-label="GitMK, início">&lt;/&gt; Git<b>MK</b></a>'
export const app=document.querySelector('#app')
export const modal=document.querySelector('#modal')
export function dialog(title,body){modal.innerHTML='<button class="close" aria-label="Fechar">×</button><h2>'+esc(title)+'</h2>'+body;modal.querySelector('.close').onclick=()=>modal.close();if(!modal.open)modal.showModal()}
export function problem(err){dialog('Confira os dados','<p>'+esc(err.message||err)+'</p>')}
export function formData(f){return Object.fromEntries(new FormData(f))}
export const searchLink=c=>'/busca?categoria='+encodeURIComponent(c)

