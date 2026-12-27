// Funções puras usadas pelo servidor e pelo painel. Não acesse document nem window aqui.
export const SUPABASE_URL='https://otswhxinkygnyzxxgvcl.supabase.co'
export const SUPABASE_KEY='sb_publishable_T2Hp5H4Mj8YhIFzudaRyGg_kXXUK4QN'
export const productFields='id,name,category_id,description,kind,published,details,revision,created_at'
export const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
export const art=k=>'/art/'+encodeURIComponent(k)+'.webp'
export const plain=v=>String(v??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase()
// Endereços curtos: usam o nome sem acentos nem espaços. O id continua valendo para links antigos e nomes repetidos.
export const slug=v=>plain(v).replace(/[^a-z0-9]/g,'')
const bySlug=(s,list)=>s?list.findLast(i=>slug(i.name)===s):undefined
export const shortRef=(item,list)=>bySlug(slug(item.name),list)?.id===item.id?slug(item.name):item.id
export const findByRef=(ref,list)=>list.find(i=>i.id===ref)||bySlug(slug(ref),list)
export const productUrl=(p,list)=>'/produto/'+shortRef(p,list)
export const categoryUrl=(id,list)=>{const c=list.find(c=>c.id===id);return c?'/categoria/'+shortRef(c,list):'/repositorios'}
export const postSlug=v=>plain(v).replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'').slice(0,100).replace(/-$/,'')
export const postUrl=p=>(p.kind==='prompt'?'/prompts/':'/tutoriais/')+p.slug
export const aiNames=p=>Array.isArray(p.details?.compatible_with)?p.details.compatible_with:[]
export const logo='<a class="logo" href="/" aria-label="GitMK, início">&lt;/&gt; Git<b>MK</b></a>'
export function webAddress(value){
  try{const url=new URL(value);return ['http:','https:'].includes(url.protocol)&&!url.username&&!url.password?url.href:''}catch{return ''}
}
export const githubRepo=p=>/^https:\/\/github\.com\/([^/]+\/[^/?#]+)/.exec(p.details?.product_url||'')?.[1]||''
