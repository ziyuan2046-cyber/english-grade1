'use strict';
const repoPath = new URL(self.registration.scope).pathname;
const REV = '20261207-readings-v2';
const CACHE = 'study-english-' + REV;
const prefixes = ["study-english-", "english-mobile-"];
const legacy = () => caches.keys().then(keys => keys.reverse().filter(key => key !== CACHE && prefixes.some(prefix => key.startsWith(prefix)) && !key.startsWith('study-english-pronunciations') && key !== 'study-english-readings-v1'));
self.addEventListener('install', event => event.waitUntil(self.skipWaiting()));
self.addEventListener('activate', event => event.waitUntil(self.clients.claim()));
const PRONUNCIATIONS='study-english-pronunciations-v1', MAX_PRONUNCIATIONS=120, pendingAudio=new Map();
const READINGS = 'study-english-readings-v1';
async function loadAudio(url, cacheName, maxEntries) {
 const cache=await caches.open(cacheName).catch(()=>null);
 const cached=await cache?.match(url).catch(()=>null);
 if(cached)return cached;
 if(!pendingAudio.has(url)){
  const request=(async()=>{
   const controller=new AbortController(), timer=setTimeout(()=>controller.abort(),12000);
   try{
    const response=await fetch(url,{signal:controller.signal});
    if(!cache||response.status!==200||!/^audio\//i.test(response.headers.get('content-type')||''))return response;
    try{
     await cache.put(url,response.clone());
     const keys=await cache.keys();
     await Promise.all(keys.slice(0,Math.max(0,keys.length-maxEntries)).map(key=>cache.delete(key)));
    }catch{/* a storage failure must not block playback */}
    return response;
   }finally{clearTimeout(timer);}
  })().finally(()=>pendingAudio.delete(url));
  pendingAudio.set(url,request);
 }
 return (await pendingAudio.get(url)).clone();
}
async function audioResponse(request, cacheName, maxEntries){
 const response=await loadAudio(request.url, cacheName, maxEntries), range=request.headers.get('range');
 if(!range||response.status!==200)return response;
 const match=/^bytes=(\d*)-(\d*)$/i.exec(range);
 if(!match||(!match[1]&&!match[2]))return response;
 const body=await response.arrayBuffer(), size=body.byteLength;
 const start=match[1]?Number(match[1]):Math.max(0,size-Number(match[2]));
 const end=match[1]&&match[2]?Math.min(size-1,Number(match[2])):size-1;
 if(start>=size||end<start)return new Response(null,{status:416,headers:{'Content-Range':`bytes */${size}`}});
 return new Response(body.slice(start,end+1),{status:206,headers:{'Content-Type':response.headers.get('content-type')||'audio/mpeg','Content-Length':String(end-start+1),'Content-Range':`bytes ${start}-${end}/${size}`,'Accept-Ranges':'bytes'}});
}

function keyFor(url) {
  const result = new URL(url);
  if (result.pathname.endsWith('/')) result.pathname += 'index.html';
  ['release', 'repair', 'v', 't', 'update-check'].forEach(k => result.searchParams.delete(k));
  return result.href;
}
async function cached(cache, request, url, key, page) {
  if (cache) { const hit = await cache.match(key).catch(() => null); if (hit) return hit; }
  for (const name of await legacy().catch(() => [])) {
    const old = await caches.open(name).catch(() => null); if (!old) continue;
    const hit = await old.match(page ? keyFor(url.origin + url.pathname) : request).catch(() => null);
    if (hit) return hit;
  }
  return null;
}
function offline(nav) {
  const body = '<!doctype html><html lang="zh-CN"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>课程暂未加载</title><main style="max-width:520px;margin:40px auto;padding:24px;color:#183d33;font:17px/1.8 sans-serif"><h1>课程暂未加载</h1><p>网络暂未返回这门课，且本机没有它的缓存。联网后请重试，不需要清除学习记录。</p><p><button onclick="location.reload()">重试本页</button></p><a href="/learning-hub/update.html">检查课程连接</a> · <a href="/learning-hub/">返回学习空间</a></main></html>';
  return new Response(nav ? body : 'Resource temporarily unavailable', {status:503,headers:{'Content-Type':nav?'text/html; charset=utf-8':'text/plain; charset=utf-8','Cache-Control':'no-store'}});
}
self.addEventListener('fetch', event => {
  const req = event.request, url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== self.location.origin || !url.pathname.startsWith(repoPath)) return;
  const media = url.pathname.slice(repoPath.length);
  if (media.endsWith('.mp3')) {
    const cacheName = media.startsWith('audio/tts/') ? PRONUNCIATIONS
      : media.startsWith('audio/dialogues/g1-up/') || media === 'audio/text/this-is-beijing.mp3' || media === 'audio/original/g1-up/reading/bear-picks-apples.mp3' ? READINGS : null;
    if (cacheName) {
      event.respondWith(audioResponse(req, cacheName, cacheName === READINGS ? 60 : MAX_PRONUNCIATIONS).catch(() => fetch(req).catch(() => new Response(null, { status:503 }))));
      return;
    }
  }
  if (req.headers.has('range') || /\.(mp3|mp4|m4a|ogg|wav|aac|m3u8|ts|m4s|vtt)(\?.*)?$/i.test(url.pathname)) return;
  
  // The diagnostics request must see the server, not an offline copy.
  if (url.searchParams.has('update-check') || url.pathname.endsWith('/release.json')) return;
  const nav = req.mode === 'navigate';
  const page = nav || /\.(html|webmanifest|json)$/i.test(url.pathname);
  const key = page ? keyFor(url.href) : req;
  event.respondWith((async () => {
    const cache = await caches.open(CACHE).catch(() => null);
    const fallback = () => cached(cache, req, url, key, page);
    // New versioned assets get a new request URL. Previously loaded assets remain usable offline.

    async function network() {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 18000);
    try {
      const response = await fetch(req, { cache: page ? 'no-cache' : 'default', signal: controller.signal });
      if (response.ok && cache && response.type !== 'opaque') {
        // Do not hold the page (or its response stream) until CacheStorage finishes writing.
        event.waitUntil(cache.put(key, response.clone()).catch(() => {}));
      }
      if (response.status >= 500) return (await fallback()) || response;
      return response;
    } catch (e) {
      return (await fallback()) || offline(nav);
    } finally { clearTimeout(timer); }
    }
    if (!page) { const hit = await fallback(); if (hit) { event.waitUntil(network().catch(() => {})); return hit; } }
    return network();
  })());
});
