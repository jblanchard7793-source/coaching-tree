#!/usr/bin/env python3
"""Builds the offline version. Usage: build.py <three.min.js r128> <@fontsource folder> <output folder>"""
import sys,os,re,json,base64,hashlib,shutil
three,fonts,out=sys.argv[1:4];here=os.path.dirname(os.path.abspath(__file__));src=os.path.dirname(here)
rd=lambda p:open(p,encoding='utf-8').read()
JS=re.findall(r'<script src="([\w.]+)">',rd(src+'/index.html'))
F=[('Barlow','barlow',w) for w in (400,500,600,700)]+[('Barlow Condensed','barlow-condensed',w) for w in (500,600,700)]+[('Graduate','graduate',400)]
CDN='https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js'
EXTRA='.hero:after{background:linear-gradient(#0d0a1455,#0d0a14c4 38%,#0d0a14e0)!important}.off{display:grid;gap:8px;max-width:560px;margin-top:18px;padding:14px;border-radius:10px;background:#0d0a14b3}.off h3{margin:0}.off p{margin:0;font-size:16px;line-height:1.45}'
def css(url):return ''.join(f"@font-face{{font-family:'{n}';font-weight:{w};font-display:swap;src:url({url(d,w)}) format('woff2')}}" for n,d,w in F)
fp=lambda d,w:f'{fonts}/{d}/files/{d}-latin-{w}-normal.woff2'
def page(head,tail):
    h=rd(src+'/index.html');h=re.sub(r'<meta name="claude:search"[^>]*>\n?','',h);h=re.sub(r'<link rel="preconnect".*?rel="stylesheet" href="https://fonts[^>]*>','',h)
    h=h.replace('<link rel="stylesheet" href="style.css">',head);h=re.sub(r'<script src=.*</script>',lambda m:tail,h,flags=re.S)
    assert 'https://' not in h;return h
shutil.rmtree(out,ignore_errors=True);web=out+'/website';os.makedirs(web+'/lib')
for j in JS:
    s=rd(f'{src}/{j}')
    if j=='ui.js':assert s.count(CDN)==1;s=s.replace(CDN,'lib/three.min.js')
    open(f'{web}/{j}','w',encoding='utf-8').write(s)
shutil.copy(here+'/offline.js',web);shutil.copy(three,web+'/lib/three.min.js')
for n,d,w in F:shutil.copy(fp(d,w),f'{web}/lib/{d}-{w}.woff2')
for d in dict.fromkeys(d for _,d,_ in F):shutil.copy(f'{fonts}/{d}/LICENSE',f'{web}/lib/{d}-LICENSE.txt')
shutil.copy(os.path.join(os.path.dirname(three),'LICENSE'),web+'/lib/three-LICENSE.txt')
for i in ('icon-192.png','icon-512.png','icon-mask.png','apple-touch-icon.png'):shutil.copy(f'{here}/{i}',web)
open(web+'/style.css','w').write(css(lambda d,w:f'lib/{d}-{w}.woff2')+rd(src+'/style.css')+EXTRA)
M='<meta name="description" content="A football coaching career game. Works offline.">\n<meta name="theme-color" content="#7a1420"><meta name="robots" content="noindex">'
# offline.js must exist before ui.js draws the title screen
tags=lambda f:''.join(f'<script src="{j}"></script>' for j in f)
open(web+'/index.html','w').write(page(M+'\n<link rel="manifest" href="manifest.webmanifest"><link rel="icon" href="icon-192.png"><link rel="apple-touch-icon" href="apple-touch-icon.png">\n<meta name="apple-mobile-web-app-capable" content="yes"><meta name="mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-title" content="Coaching Tree"><meta name="apple-mobile-web-app-status-bar-style" content="black">\n<link rel="stylesheet" href="style.css">',tags(JS[:-1]+['offline.js']+JS[-1:])))
json.dump({'name':'Coaching Tree','short_name':'Coaching Tree','description':'A football coaching career game that works offline.','id':'./','start_url':'./','scope':'./','display':'standalone','background_color':'#151318','theme_color':'#7a1420','icons':[{'src':'icon-192.png','sizes':'192x192','type':'image/png'},{'src':'icon-512.png','sizes':'512x512','type':'image/png'},{'src':'icon-mask.png','sizes':'512x512','type':'image/png','purpose':'maskable'}]},open(web+'/manifest.webmanifest','w'),indent=1)
files=sorted(os.path.relpath(os.path.join(r,f),web) for r,_,fs in os.walk(web) for f in fs);h=hashlib.sha256()
for f in files:h.update(open(f'{web}/{f}','rb').read())
ver=h.hexdigest()[:10]
open(web+'/sw.js','w').write("// Keeps the whole game on the phone. The name changes whenever any file does.\nconst V='coaching-tree-"+ver+"',F="+json.dumps(['./']+[f for f in files if f!='index.html'])+""";
self.addEventListener('install',e=>e.waitUntil(caches.open(V).then(c=>c.addAll(F.map(u=>new Request(u,{cache:'reload'}))))));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('coaching-tree-')&&x!==V).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('message',e=>{if(e.data==='go')self.skipWaiting()});
self.addEventListener('fetch',e=>{if(e.request.method!=='GET'||new URL(e.request.url).origin!==location.origin)return;
 e.respondWith(caches.open(V).then(async c=>{const nav=e.request.mode==='navigate';return (await c.match(nav?'./':e.request,{ignoreSearch:true}))||fetch(e.request)}))});
""")
open(web+'/.nojekyll','w').close()
# one-file copy for computers
esc=lambda s:s.replace('</script','<\\/script')
b64=lambda p:base64.b64encode(open(p,'rb').read()).decode()
def inline(j):
    s=rd(web+'/'+j)
    if j=='ui.js':
        a=s.index("const l=document.createElement('script');l.src='lib/three.min.js'");b=s.index('document.head.append(l);',a)+len('document.head.append(l);');s=s[:a]+s[b:]
    return '<script>'+esc(s)+'</script>\n'
open(out+'/coaching-tree-computer.html','w',encoding='utf-8').write(page(M+'\n<style>'+css(lambda d,w:'data:font/woff2;base64,'+b64(fp(d,w)))+rd(src+'/style.css')+EXTRA+'</style>','<script>'+esc(rd(three))+'</script>\n'+''.join(map(inline,JS[:-1]+['offline.js']+JS[-1:]))))
print('version',ver,'files',len(files))
