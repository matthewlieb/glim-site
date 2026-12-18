import {createServer} from 'node:http'
import {createReadStream,statSync} from 'node:fs'
import {join} from 'node:path'
import {timingSafeEqual} from 'node:crypto'
import {DatabaseSync} from 'node:sqlite'

const base=process.env.RAILWAY_VOLUME_MOUNT_PATH
if (!base) throw Error('A persistent waitlist volume is required')
process.umask(0o077)
const db=new DatabaseSync(join(base,'glim.sqlite'))
db.exec(`PRAGMA journal_mode=WAL;
 CREATE TABLE IF NOT EXISTS signups(
 email TEXT PRIMARY KEY COLLATE NOCASE,
 color TEXT NOT NULL,
 joined TEXT DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ','now')),
 consent TEXT NOT NULL DEFAULT 'kickstarter-launch-v1');`)
const add=db.prepare('INSERT OR IGNORE INTO signups(email,color) VALUES(?,?)')
const formats={html:'text/html; charset=utf-8',js:'text/javascript; charset=utf-8',wasm:'application/wasm',png:'image/png',webp:'image/webp'}
const traffic=new Map()
function tooMany(req) {
 const ip=String(req.headers['x-real-ip'] || req.headers['x-forwarded-for']?.split(',').at(-1) || req.socket.remoteAddress).trim()
 const now=Date.now(), item=traffic.get(ip)
 if(!item||item.until<now){
   if(traffic.size>=10000)traffic.delete(traffic.keys().next().value)
   traffic.set(ip,{until:now+60000,count:1});return false
 }
 return ++item.count>20
}
function authorized(req){
 const key=process.env.GLIM_EXPORT_KEY
 if(!key||key.length<32)return false
 const expected=Buffer.from('Bearer '+key), supplied=Buffer.from(req.headers.authorization||'')
 return supplied.length===expected.length&&timingSafeEqual(supplied,expected)
}
async function jsonInput(req){
 if(req.headers['content-type']?.split(';')[0]!=='application/json'||req.headers['sec-fetch-site']==='cross-site')return
 let s=''
 req.setEncoding('utf8')
 for await (const part of req){s+=part;if(s.length>2048)return}
 try{return JSON.parse(s)}catch{}
}
function csv(v){
 return '"'+(/^[=+@-]/.test(v)?"'":'')+v.replaceAll('"','""')+'"'
}
function valid(email){
 if(typeof email!=='string'||email.length>254)return false
 const [user,domain,...other]=email.split('@')
 return !other.length&&user.length<=64&&/^[a-z0-9!#$%&'*+/=?^_\x60{|}~.-]+$/i.test(user)&&
 !user.startsWith('.')&&!user.endsWith('.')&&!user.includes('..')&&!!domain&&domain.includes('.')&&
 domain.split('.').every(d=>/^[a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?$/i.test(d))
}
const server=createServer(async(req,res)=>{
 res.setHeader('Cache-Control','no-store')
 res.setHeader('X-Content-Type-Options','nosniff')
 res.setHeader('Referrer-Policy','strict-origin-when-cross-origin')
 res.setHeader('Content-Security-Policy',"default-src 'self'; script-src 'self' 'unsafe-inline' 'wasm-unsafe-eval'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' data: https://fonts.gstatic.com; img-src 'self' data:; object-src 'none'; frame-ancestors 'none'; base-uri 'none'; form-action 'self'")
 const end=(code,msg='')=>{res.writeHead(code,{'Content-Type':'text/plain; charset=utf-8'});res.end(msg)}
 try{
  let url=req.url.split('?')[0]
  if(url==='/health')return end(200,'OK')
  if(url==='/api/waitlist'&&req.method==='POST'){
   if(tooMany(req))return end(429)
   const data=await jsonInput(req)
   if(!data||typeof data.email!=='string'||data.consent!==true)return end(400)
   if(data.website)return end(204)
   const email=data.email.trim().toLowerCase(), color=data.color??''
   if(!valid(email)||!['Mint','Berry','Cloud',''].includes(color))return end(422)
   add.run(email,color)
   return end(204)
  }
  if(url==='/api/summary'){
   if(!authorized(req))return end(401)
   if(req.method!=='GET')return end(405)
   const counts=db.prepare(`SELECT color, count(*) as n,
      sum(joined>=strftime('%Y-%m-%dT%H:%M:%SZ','now','-7 days')) as recent
      FROM signups GROUP BY color`).all()
   const colors={Mint:0,Berry:0,Cloud:0,Unspecified:0}
   let total=0,recent=0
   for(const r of counts){
     total+=r.n;recent+=r.recent
     colors[r.color||'Unspecified']=r.n
   }
   res.writeHead(200,{'Content-Type':'application/json'})
   return res.end(JSON.stringify({total,recent,colors}))
  }
  if(url==='/api/list'){
   if(!authorized(req))return end(401)
   if(req.method==='DELETE'){
    const input=await jsonInput(req)
    if(!valid(input?.email))return end(400)
    db.prepare('DELETE FROM signups WHERE email=?').run(input.email)
    return end(204)
   }
   if(req.method!=='GET')return end(405)
   const rows=db.prepare('SELECT email,color,joined,consent FROM signups ORDER BY joined').all()
   res.writeHead(200,{'Content-Type':'text/csv; charset=utf-8','Content-Disposition':'attachment; filename="glim-waitlist.csv"'})
   return res.end('email,color,joined_utc,consent\r\n'+rows.map(row=>Object.values(row).map(csv).join(',')+'\r\n').join(''))
  }
  if(!['GET','HEAD'].includes(req.method))return end(405)
  if(url==='/')url='/index.html'
  if(['/admin','/admin/','/admin.html'].includes(url)){
    url='/admin.html'
    res.setHeader('X-Robots-Tag','noindex, nofollow')
    res.setHeader('Content-Security-Policy', "default-src 'none'; script-src 'self'; style-src 'unsafe-inline'; connect-src 'self'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'")
  }
  if(['/classic','/play','/index'].includes(url))url+='.html'
  if(!/^\/[\w-]+\.(html|png|webp|js|wasm)$/.test(url))return end(404)
  const path=join(process.env.PUBLIC_DIR||'public',url)
  const stat=statSync(path,{throwIfNoEntry:false})
  if(!stat?.isFile())return end(404)
  res.writeHead(200,{'Content-Type':formats[url.split('.').pop()],'Content-Length':stat.size,'Cache-Control':url==='/admin.html'?'no-store':url.endsWith('.html')?'no-cache':'public, max-age=3600'})
  if(req.method==='HEAD')return res.end()
  createReadStream(path).on('error',()=>res.destroy()).pipe(res)
 }catch{if(!res.headersSent)end(503);else res.destroy()}
})
server.requestTimeout=15000
server.listen(Number(process.env.PORT||8080),'0.0.0.0')
