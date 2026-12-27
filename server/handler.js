import {loadData,loadPhoto} from './data.js'
import {render,errorPage} from './pages.js'
export async function handler(req,res){
  const send=(status,type,body,cache,extra={})=>{
    res.statusCode=status
    for(const [k,v] of Object.entries({'Content-Type':type,'Cache-Control':cache,...extra}))res.setHeader(k,v)
    res.end(req.method==='HEAD'?undefined:body)
  }
  // O CDN guarda a página por um minuto e a renova em segundo plano; o navegador sempre confere.
  const page='public, max-age=0, s-maxage=60, stale-while-revalidate=600'
  if(!['GET','HEAD'].includes(req.method))return send(405,'text/plain; charset=utf-8','Método não permitido','no-store',{Allow:'GET, HEAD'})
  try{
    const url=new URL(req.url,'http://localhost')
    const photo=/^\/foto\/([a-f0-9]{32})\.webp$/.exec(url.pathname)
    if(photo){
      const image=await loadPhoto(photo[1])
      return image?send(200,'image/webp',image,'public, max-age=31536000, s-maxage=31536000, immutable'):send(404,'text/plain; charset=utf-8','Imagem não encontrada','public, s-maxage=60')
    }
    const r=render(url,await loadData())
    if(r.redirect)return send(308,'text/plain; charset=utf-8','','public, max-age=0, s-maxage=60',{Location:r.redirect})
    return send(r.status||200,r.type||'text/html; charset=utf-8',r.body,page)
  }catch(error){
    console.error(error)
    return send(503,'text/html; charset=utf-8',errorPage(),'no-store',{'Retry-After':'60'})
  }
}
