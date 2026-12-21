// لمرابط — يحفظ ملفات التطبيق ليعمل دون إنترنت (عدا التسميع بالصوت والاستماع)
const CACHE = 'lumrabutt-iphone-v1';
const FILES = ['./engine.js','./type0.bin','./type1.bin','./type2.bin','./type3.bin','./positions.json','./ort-wasm-simd-threaded.mjs','./credits.txt','./', './index.html', './warsh.json', './suras.json', './warsh.woff2',
  './manifest.webmanifest', './icon-192.png', './icon-512.png', './icon-maskable-512.png',
  './fonts/amiri-arabic-400.woff2', './fonts/amiri-arabic-700.woff2', './fonts/amiri-latin-400.woff2', './fonts/amiri-latin-700.woff2', './fonts/plex-arabic-300.woff2', './fonts/plex-arabic-400.woff2', './fonts/plex-arabic-600.woff2', './fonts/plex-arabic-700.woff2', './fonts/plex-latin-300.woff2', './fonts/plex-latin-400.woff2', './fonts/plex-latin-600.woff2', './fonts/plex-latin-700.woff2', './fonts/ruqaa-arabic-700.woff2', './fonts/ruqaa-latin-700.woff2'];

const ROOT = new URL('./',self.location.href);
const indexURL = new URL('index.html', ROOT).href;
const pages = new Set([ROOT.pathname, ROOT.pathname+'index.html', ROOT.pathname+'recite.html']);
async function keepPage(cache,response) {
  if (!response.ok || !(response.headers.get('content-type')||'').includes('text/html')) return false;
  const html = await response.clone().text();
  if (!html.includes('name="lumrabutt-build"')) return false;
  await cache.put(indexURL,response.clone());
  return true;
}
self.addEventListener('install',e=>e.waitUntil((async()=>{
  const cache=await caches.open(CACHE);
  const page=await fetch(indexURL,{cache:'reload'});
  if(!await keepPage(cache,page))throw new Error('Waiting for updated HTML');
  await cache.addAll(FILES.filter(path=>path!=='./'&&path!=='./index.html').map(path=>new Request(path,{cache:'reload'})));
  await self.skipWaiting();
})()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{
  await self.clients.claim();
  const keys=await caches.keys();
  await Promise.all(keys.filter(k=>/^lumrabutt-iphone-v[0-9]+$/.test(k)&&k!==CACHE).map(k=>caches.delete(k)));
})()));
async function pageFor(req){
  const cache=await caches.open(CACHE);
  const ctrl=new AbortController();
  const timer=setTimeout(()=>ctrl.abort(),4000);
  try {
    const response=await fetch(indexURL,{cache:'no-store',signal:ctrl.signal});
    if(await keepPage(cache,response))return response;
  } catch {} finally {clearTimeout(timer)}
  return await cache.match(indexURL)||fetch(req);
}
self.addEventListener('fetch',event=>{
  const req=event.request,url=new URL(req.url);
  if(req.method!=='GET'||url.origin!==ROOT.origin||!url.pathname.startsWith(ROOT.pathname))return;
  if(req.mode==='navigate'&&pages.has(url.pathname)){
    event.respondWith(pageFor(req));return;
  }
  if(req.mode==='navigate'||!FILES.some(p=>new URL(p,ROOT).pathname===url.pathname))return;
  event.respondWith(caches.open(CACHE).then(async cache=>(await cache.match(req,{ignoreSearch:true}))||fetch(req)));
});
