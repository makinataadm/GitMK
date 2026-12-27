import {SUPABASE_URL,SUPABASE_KEY,productFields} from '../src/shared.js'
async function rows(path){
  const r=await fetch(SUPABASE_URL+'/rest/v1/'+path,{headers:{apikey:SUPABASE_KEY},signal:AbortSignal.timeout(8000)})
  if(!r.ok)throw Error('Banco respondeu '+r.status)
  return r.json()
}
export async function loadData(){
  const [categories,menu,products,posts,polls]=await Promise.all([
    rows('categories?select=*&order=position,name'),
    rows('menu?select=*&order=position,label'),
    rows('products?select='+productFields+',image_hash&published=eq.true&order=created_at.desc'),
    rows('posts?select=*&published=eq.true&order=created_at.desc,title'),
    // A enquete é opcional: uma falha nela não derruba o site.
    rows('poll?select=question,note,options,round&active=eq.true').catch(()=>[])
  ])
  return {categories,menu,products,posts,poll:polls[0]}
}
export async function loadPhoto(hash){
  const [row]=await rows('products?select=image_base64&published=eq.true&limit=1&image_hash=eq.'+hash)
  return row&&Buffer.from(row.image_base64,'base64')
}
