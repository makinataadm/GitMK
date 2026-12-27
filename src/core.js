import {createClient} from '@supabase/supabase-js'
import {SUPABASE_URL,SUPABASE_KEY,esc} from './shared'
export * from './shared'
export const db=createClient(SUPABASE_URL,SUPABASE_KEY)
export const adminId='906e2ad1-0645-4a65-b87d-d42caf4a45c8'
export const arts=['skills','motion','animacao','web']
export const app=document.querySelector('#app')
export const modal=document.querySelector('#modal')
export function dialog(title,body){modal.innerHTML='<button class="close" aria-label="Fechar">×</button><h2>'+esc(title)+'</h2>'+body;modal.querySelector('.close').onclick=()=>modal.close();if(!modal.open)modal.showModal()}
export function problem(err){dialog('Confira os dados','<p>'+esc(err.message||err)+'</p>')}
export function formData(f){return Object.fromEntries(new FormData(f))}
