import {createClient} from '@supabase/supabase-js'
export const db=createClient('https://otswhxinkygnyzxxgvcl.supabase.co','sb_publishable_T2Hp5H4Mj8YhIFzudaRyGg_kXXUK4QN')
export const adminId='906e2ad1-0645-4a65-b87d-d42caf4a45c8'
export const cats=['Skills','Vídeos Motion','Vídeos Animados','Sistemas Web']
export const arts=['skills','motion','animacao','web']
export const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
export const money=n=>n==null?'Sob orçamento':Number(n).toLocaleString('pt-BR',{style:'currency',currency:'BRL'})
export const art=k=>'/art/'+encodeURIComponent(k)+'.webp'
export const photo=p=>p.image_url?.startsWith('https://')?esc(p.image_url):art(p.artwork)
export const logo='<a class="logo" href="/" aria-label="GitMK, início">&lt;/&gt; Git<b>MK</b></a>'
export const app=document.querySelector('#app')
export const modal=document.querySelector('#modal')
export function dialog(title,body){modal.innerHTML='<button class="close" aria-label="Fechar">×</button><h2>'+esc(title)+'</h2>'+body;modal.querySelector('.close').onclick=()=>modal.close();if(!modal.open)modal.showModal()}
export function problem(err){dialog('Confira os dados','<p>'+esc(err.message||err)+'</p>')}
export function formData(f){return Object.fromEntries(new FormData(f))}
export const searchLink=c=>'/busca?categoria='+encodeURIComponent(c)

