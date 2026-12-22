// ---------- Save files: move a career to another phone, or hand it to a friend ----------
const SaveFile={
 async pack(){const z=await new Response(new Blob([JSON.stringify(W)]).stream().pipeThrough(new CompressionStream('gzip'))).arrayBuffer();const a=new Uint8Array(z);let s='';for(let i=0;i<a.length;i+=32768)s+=String.fromCharCode.apply(null,a.subarray(i,i+32768));return JSON.stringify({game:'coaching-tree',v:1,coach:W.u.n,year:W.y,z:btoa(s)})},
 // a file can come from anyone, so nothing in it may act as page markup
 clean(x,k){if(typeof x==='string'){if(k==='c'||k==='d')return /^#[0-9a-f]{3,8}$/i.test(x)||!x.startsWith('#')&&!/[;:(){}]/.test(x)?x.replace(/[<>"]/g,''):'#444444';return x.replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;')}
  if(Array.isArray(x))return x.map(y=>this.clean(y));if(x&&typeof x==='object'){const o={};for(const q in x)if(!/[<>"]/.test(q)&&q!=='__proto__')o[q]=this.clean(x[q],q);return o}return x},
 async unpack(t){const f=JSON.parse(t);if(f.game!=='coaching-tree')throw Error('not a save');const b=Uint8Array.from(atob(f.z),c=>c.charCodeAt(0));const w=this.clean(JSON.parse(await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).text()));if(!w.u||!Array.isArray(w.tm)||!w.pl||!w.tm[w.u.t]||!w.sched)throw Error('not a save');return w},
 async out(){let data;try{data=await this.pack()}catch(e){console.warn(e);return toast('Could not make the file')}
  const name=`coaching-tree-${W.u.n.toLowerCase().replace(/[^a-z0-9]+/g,'-')}-${W.y}.json`;
  if(window.claude?.use){try{const d=await claude.use('downloads');if(!d)return toast('Downloads are not available here');await d.save({filename:name,data});toast('Save file ready')}catch(e){console.warn(e);toast('The file was not saved')}return}
  const file=new File([data],name,{type:'application/json'});
  if(matchMedia('(pointer:coarse)').matches&&navigator.canShare?.({files:[file]})){try{await navigator.share({files:[file]});return}catch(e){if(e.name==='AbortError')return}}
  const a=document.createElement('a');a.href=URL.createObjectURL(file);a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),20000);toast('Save file downloaded')},
 in(){const i=document.createElement('input');i.type='file';i.id='savein';i.hidden=true;document.body.append(i);i.onchange=async()=>{const f=i.files[0];i.remove();if(!f)return;try{const w=await this.unpack(await f.text());W=w;fixW();Stage.stop();await Save.local(true);tab='office';ui.res=null;ui.G=null;ui.imp=0;render();scrollTo(0,0);toast(`Welcome back, Coach ${last(W.u.n)}`)}catch(e){console.warn(e);toast('That is not a Coaching Tree save file')}};i.click()}};
