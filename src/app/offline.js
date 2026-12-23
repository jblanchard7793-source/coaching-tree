// ---------- The installable, offline version ----------
window.Offline={ready:false,prompt:null,fresh:null,
 ios:/iphone|ipad|ipod/i.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1),
 installed:()=>matchMedia('(display-mode: standalone)').matches||navigator.standalone===true,
 panel(){const web=location.protocol.startsWith('http');if(!web)return '<p class="off">This copy runs with no internet. Careers save in this browser, so keep a save file as a backup.</p>';
  const st=this.ready?'Ready to play with no internet.':'Getting ready to play offline. Keep this open for a moment.';
  if(this.installed())return `<div class="off"><p id="offst">${st}</p><div class="row"><button class="btn sm" data-off="share">Share with a friend</button>${this.fresh?'<button class="btn sm" data-off="update">Get the new version</button>':''}</div></div>`;
  return `<div class="off"><h3>Put it on your phone</h3><p>${this.ios?'In Safari, tap the Share button, then <b>Add to Home Screen</b>. Open it from the new icon once while you have internet. After that it works anywhere.':this.prompt?'Install it, open it once, and it works anywhere with no internet.':'Open your browser menu and tap <b>Install app</b> or <b>Add to Home screen</b>. Open it once while you have internet. After that it works anywhere.'} Start your career in the installed app, because it keeps its own saves.</p><div class="row">${this.prompt?'<button class="btn sm" data-off="install">Install</button>':''}<button class="btn sm" data-off="share">Share with a friend</button>${this.fresh?'<button class="btn sm" data-off="update">Get the new version</button>':''}</div><p id="offst"><small>${st}</small></p></div>`},
 redraw(){if(!W&&$('#hero')){const o=document.querySelector('.off');if(o)o.outerHTML=this.panel()}},
 async share(){const url=location.href.split(/[?#]/)[0],d={title:'Coaching Tree',text:'Football coaching game. Add it to your home screen and it works offline.',url};if(navigator.share){try{await navigator.share(d);return}catch(e){if(e.name==='AbortError')return}}try{await navigator.clipboard.writeText(url);toast('Link copied')}catch(e){toast(url)}},
 async start(){addEventListener('beforeinstallprompt',e=>{e.preventDefault();this.prompt=e;this.redraw()});addEventListener('appinstalled',()=>{this.prompt=null;this.redraw()});
  document.addEventListener('click',e=>{const k=e.target.closest('[data-off]')?.dataset.off;if(k==='share')this.share();if(k==='install'){this.prompt?.prompt();this.prompt=null}if(k==='update'&&this.fresh)this.fresh.postMessage('go')});
  navigator.storage?.persist?.().catch(()=>{});if(!('serviceWorker' in navigator)||!location.protocol.startsWith('http'))return;
  let had=!!navigator.serviceWorker.controller;navigator.serviceWorker.addEventListener('controllerchange',()=>{if(had)location.reload();had=true});
  try{const r=await navigator.serviceWorker.register('sw.js');const wait=w=>{if(w&&r.active){this.fresh=w;this.redraw()}};wait(r.waiting);const see=w=>{if(!w)return;const ok=()=>{if(w.state==='installed'&&navigator.serviceWorker.controller)wait(w)};w.addEventListener('statechange',ok);ok()};see(r.installing);r.addEventListener('updatefound',()=>see(r.installing));
   const look=()=>r.update().catch(()=>{});if(had)look();document.addEventListener('visibilitychange',()=>{if(!document.hidden&&Date.now()-(this.at||0)>6e5){this.at=Date.now();look()}});
   await navigator.serviceWorker.ready;this.ready=true;this.redraw()}catch(e){console.warn(e)}}};
Offline.start();
