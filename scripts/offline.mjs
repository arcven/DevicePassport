import { readFileSync, writeFileSync, readdirSync } from 'node:fs'
import { createHash } from 'node:crypto'
const files = readdirSync('dist', { recursive: true, withFileTypes: true })
  .filter((d) => d.isFile() && d.name !== 'sw.js')
  .map((d) => (d.parentPath + '/' + d.name).replaceAll('\\', '/').replace(/^dist\//, './'))
  .sort()
const hash = createHash('sha256')
for (const file of files) hash.update(file).update(readFileSync('dist/' + file))
const cache = 'devicepassport-' + hash.digest('hex').slice(0, 16)
writeFileSync(
  'dist/sw.js',
  `
const prefix = 'devicepassport:' + self.registration.scope + ':'
const cacheName = prefix + '${cache}'
const files = ${JSON.stringify(files)}
self.addEventListener('install',event=>event.waitUntil(
  caches.open(cacheName).then(c=>c.addAll(files.map(path=>new Request(path,{cache:'reload'})))).then(()=>self.skipWaiting())
))
self.addEventListener('activate',event=>event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith(prefix)&&k!==cacheName).map(k=>caches.delete(k)))).then(()=>self.clients.claim())))
self.addEventListener('fetch',event=>{
 const req=event.request
 if(req.method!=='GET'||!req.url.startsWith(self.registration.scope))return
 // The build cache holds only static public assets. Module loads can send
 // different Origin headers than the worker's installation requests.
 const url=new URL(req.url)
 const key=req.mode==='navigate'&&url.pathname===new URL(self.registration.scope).pathname?'./index.html':req
 event.respondWith(caches.open(cacheName).then(async c=>(await c.match(key,{ignoreSearch:true,ignoreVary:true}))||fetch(req)))
})`,
)
