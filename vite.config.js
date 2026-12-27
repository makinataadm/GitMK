import {defineConfig} from 'vite'
import {handler} from './server/handler.js'
// Reproduz no computador as rotas de vercel.json: /admin é o painel; o resto é montado no servidor.
const pages=server=>()=>{server.middlewares.use((req,res,next)=>{
  const path=req.url.split('?')[0]
  return path==='/admin.html'||path.startsWith('/backend/')?next():handler(Object.assign(req,{url:req.originalUrl}),res)
})}
const admin=server=>server.middlewares.use((req,res,next)=>{if(/^\/(admin|adminmaster)\/?$/.test(req.url.split('?')[0]))req.url=req.originalUrl='/admin.html';next()})
const backend={'/backend':{target:'https://otswhxinkygnyzxxgvcl.supabase.co',changeOrigin:true,rewrite:p=>p.replace('/backend','')}}
export default defineConfig({
  appType:'mpa',
  server:{proxy:backend},preview:{proxy:backend},
  build:{rollupOptions:{input:'admin.html'},target:'es2023'},
  plugins:[{name:'gitmk-pages',configureServer(s){admin(s);return pages(s)},configurePreviewServer(s){admin(s);return pages(s)}}]
})
