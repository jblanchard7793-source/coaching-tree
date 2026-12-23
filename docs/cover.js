// ---------- Coverages: pass plays decided on the field ----------
// Nobody rolls for the result here. The defense calls a coverage, every man gets a job, the routes are run, the rush
// is blocked or it is not, and the quarterback throws to what he sees. What happens to the ball depends on who is there.
// x = yards past the line of scrimmage, z = across the field, seen from the offense. All speeds are yards per second.
const Cover=(()=>{
const DT=1/15, HALF=26.3, TOP={WR:9.3,CB:9.3,S:9.05,RB:9.1,TE:8.5,LB:8.45,QB:8,DL:7.1,OL:6.3,K:7}, LVS={hs:.94,col:.985,pro:1.01};
const NAMES={c0:'Cover 0',c1:'Cover 1 man',m2:'Cover 2 man',c2:'Cover 2',t2:'Tampa 2',c3:'Cover 3',c4:'Cover 4',z3:'Cover 3 zone blitz',c38:'Cover 3, eight dropped',c28:'Cover 2, eight dropped'};
const sg=(p,lv,k)=>cl((p.a[k]-LVA[lv])/20,-1.6,1.6), top=(p,pos,lv)=>TOP[pos]*LVS[lv]+cl((p.a[0]-LVA[lv])*.04,-1.2,1.1);
const hyp=Math.hypot, H=(a,b)=>hyp(a.x-b.x,a.z-b.z);
// ---- the call: which coverage fits this defense, this down and what the offense has been doing ----
function call(D,o){const {dc,ln,blitz,di,dn,lv}=o,d=D.d,two=D.s.length>1,rm=100-o.yl;
  if(dc==='man')return two&&R()<.35&&di>5?'m2':'c1';if(dc==='c2')return /tampa/i.test(d.n)?'t2':R()<.3?'t2':'c2';if(dc==='c3')return 'c3';if(dc==='c4')return 'c4';if(dc==='c0')return 'c0';if(dc==='drop')return R()<.5?'c38':'c28';
  const man=R()<cl(d.man+(rm<8?.25:0)+(ln.quick-ln.deep)*.4,.03,.93);
  if(blitz)return man||!two?(R()<(rm<10?.5:.16+(d.blitz>.5?.14:0))?'c0':'c1'):'z3';
  if(dc==='box')return man?'c1':'c3';
  if(man)return two&&R()<cl(.18+ln.deep+(di>9?.2:0)+(D.gp.key==='pass'?.15:0)-(D.gp.key==='run'?.12:0),0,.6)?'m2':'c1';
  if(/tampa/i.test(d.n))return R()<.62?'t2':R()<.5?'c2':'c3';if(/cover 3/i.test(d.n)&&R()<.7||!two)return 'c3';
  const w={c3:1.1+(ln.in+ln.out)*2.5+(di<5?.5:0)+(D.gp.key==='run'?.5:0),c2:.7+ln.quick+(di<8?.2:0),c4:.55+ln.deep*3+(di>9?.6:0)+(D.gp.key==='pass'?.4:0)+(lv==='pro'?.2:0),t2:.12+(di>9?.2:0)};
  return wpick(Object.keys(w),k=>w[k])}
const DEEP={c0:[],c1:[[13,0]],m2:[[13,-10.5],[13,10.5]],c2:[[13,-11.5],[13,11.5]],t2:[[13,-12],[13,12]],c28:[[13,-12],[13,12]],c3:[[12,-17],[14,0],[12,17]],z3:[[12,-17],[14,0],[12,17]],c38:[[13,-17],[15,0],[13,17]],c4:[[11,-18.5],[11.5,-6.5],[11.5,6.5],[11,18.5]]};
const UNDER={c2:[[5,-18.5],[5,18.5],[9.5,-7],[9.5,7],[10,0]],t2:[[5,-18.5],[5,18.5],[9,-8.5],[9,8.5],[16,0]],c3:[[6.5,-14],[6.5,14],[9,-5],[9,5]],c4:[[7,-11.5],[7,11.5],[8,0],[8.5,-5]],z3:[[8,-11],[8,11],[8,0]],c38:[[6.5,-15],[6.5,15],[9.5,-7.5],[9.5,7.5],[8,0]],c28:[[5,-18.5],[5,18.5],[9.5,-9],[9.5,9],[8,0],[17,0]]};
// ---- line them up against this formation and hand out the jobs ----
function line(D,o){const {L,cb,ln,lv}=o,d=D.d,k=o.cov,man=['c0','c1','m2'].includes(k),rm=100-o.yl,hz=o.hz;
  const el=Object.values(L).filter(q=>!['OL','QB'].includes(q.pos)),wz=wideZ(L),str=Math.sign(sum(el.map(q=>q.z)))||1;
  const al=[],add=(pos,p,x,z)=>{if(p)al.push({pos,p,x,z})};const row=(l,w)=>l.map((p,i)=>[p,l.length===1?0:(i/(l.length-1)-.5)*w]);
  for(const [p,z] of row(D.dl,D.dl.length*1.9-1))add('DL',p,.9,z);
  const thr=el.filter(q=>q.pos==='WR').length,ext=el.filter(q=>q.pos!=='WR'&&Math.abs(q.z)>6.5);
  for(const [p,z] of row(D.lb,D.lb.length*3.1))add('LB',p,4.4-ln.in*2.6+ln.deep*2.4,z*(1-ln.in*.7+ln.out*.8)+str*.7);
  // corners go where the receivers are. With nobody split wide they come down over the edge
  const over=[wz[0]?.z??-8.6,wz[1]?.z??8.6,wz[2]?.z??(str*6.8)];const lone=over.map((_,i)=>!wz[i]);
  const press=man&&(d.man>.5||ln.quick>.12||rm<8),off=press?1.7:k==='c2'||k==='t2'||k==='c28'?4.6:k==='c4'?6.8:man?4.2:5.8;
  const cs=[...(cb||D.cb)].slice(0,4);cs.forEach((p,i)=>{const z=over[i]??-over[2];add('CB',p,lone[i]??1?5:Math.max(1.6,off-ln.quick*5+ln.deep*4),z-Math.sign(z)*(man?.6:.3))});
  const hi=DEEP[k].length,N=D.s.length;D.s.forEach((p,i)=>{let x=12.5,z=0;if(N===1){x=hi?13:8;z=str*2}else{const s=i===0?str:-str;if(hi===1||hi===3||!hi){if(i===0&&(hi||1)){x=hi?6.8:7.5;z=s*7}else z=0}else z=s*(i>1?0:9.5)}
    x+=ln.deep*7-(ln.in+ln.out)*6;add('S',p,Math.max(5.5,x),z)});
  // fill if someone is missing, so it is always eleven
  if(al.length<11){const on=new Set(al.map(q=>q.p.i));for(const p of roster(D.t).filter(p=>['LB','S','CB','DL'].includes(p.pos)&&!on.has(p.i)&&!p.inj)){if(al.length>=11)break;add(p.pos==='DL'?'LB':p.pos,p,5,(al.length%2?1:-1)*5)}}al.length=Math.min(11,al.length);
  // an extra slot receiver and no extra corner: a linebacker or safety walks out toward him
  const un=el.filter(q=>q.pos==='WR'&&!al.some(a=>a.pos==='CB'&&Math.abs(a.z-q.z)<3));for(const q of un){const a=al.filter(a=>['LB','S'].includes(a.pos)&&!a.w).sort((a,b)=>Math.abs(a.z-q.z)+(a.pos==='S'&&a.x>9?6:0)-Math.abs(b.z-q.z)-(b.pos==='S'&&b.x>9?6:0))[0];if(a){a.w=1;a.z=man?q.z-Math.sign(q.z)*.7:q.z*.72;a.x=man?4.2:Math.min(a.x,5)}}
  for(const a of al){if(a.pos!=='DL')a.x=Math.min(a.x,Math.max(1.4,a.pos==='S'?rm*.62+3:rm*.8+1.5));a.z=cl(a.z,-25-hz,25-hz)}
  // who rushes
  const nr=k==='c0'?6:k==='c1'&&o.blitz||k==='z3'?5:k==='c38'||k==='c28'?3:4;let ru=al.filter(a=>a.pos==='DL');if(ru.length>nr)ru=ru.sort((a,b)=>b.p.a[2]-a.p.a[2]).slice(0,nr);
  if(ru.length<nr){const lb=al.filter(a=>a.pos==='LB'&&!a.w).sort((a,b)=>(b.p.a[0]+b.p.o*.5+Math.abs(b.z)*2+R()*22)-(a.p.a[0]+a.p.o*.5+Math.abs(a.z)*2+R()*22));while(ru.length<nr&&lb.length){const a=lb.shift();ru.push(a);if(o.blitz&&R()<.6)a.x=Math.max(1.5,a.x-1.8)}if(ru.length<nr&&k==='c0'){const a=al.filter(a=>a.pos==='S'&&!a.w)[0];if(a)ru.push(a)}}
  for(const a of ru)a.job='rush';
  const free=()=>al.filter(a=>!a.job);
  const deep=(sp,pen)=>{const c=[];sp.forEach((z,i)=>free().forEach(a=>c.push([hyp((a.x-z[0])*.5,a.z-z[1])+pen(a,z),a,i])));c.sort((a,b)=>a[0]-b[0]);const got=new Set();for(const [,a,i] of c)if(!a.job&&!got.has(i)){got.add(i);a.job='deep';a.at=sp[i]}};
  const shift=sp=>sp.map(([x,z])=>[Math.min(x,rm+7),z-hz*.7]);
  deep(shift(DEEP[k]),(a,z)=>a.pos==='S'?0:a.pos==='CB'?(Math.abs(z[1])>13?2:14):a.pos==='LB'?30:60);
  if(man){const want=el.map(q=>({q,s:Object.keys(L).find(s=>L[s]===q)}));
    wz.forEach((q,i)=>{const a=al.find(a=>a.p===cs[i]);if(q&&a&&!a.job){a.job='man';a.on=want.find(w=>w.q===q).s}});
    const c=[];for(const w of want.filter(w=>!al.some(a=>a.on===w.s)))for(const a of free())c.push([Math.abs(a.z-w.q.z)+(w.q.pos==='WR'?{CB:0,S:1,LB:7,DL:40}:w.q.pos==='TE'?{S:0,CB:2,LB:2,DL:20}:{LB:0,S:2,CB:4,DL:14})[a.pos],a,w.s]);
    c.sort((a,b)=>a[0]-b[0]);for(const [,a,s] of c)if(!a.job&&!al.some(b=>b.on===s)){a.job='man';a.on=s}
    // nobody left for him: someone gives up his rush
    for(const w of want)if(!al.some(a=>a.on===w.s)){const a=al.filter(a=>a.job==='rush'&&a.pos!=='DL').sort((a,b)=>Math.abs(a.z-w.q.z)-Math.abs(b.z-w.q.z))[0];if(a){a.job='man';a.on=w.s}}
    for(const a of free()){a.job='under';a.at=[8,cl(a.z*.4,-5,5)]}}
  else{let sp=shift(UNDER[k]);const c=[];sp.forEach((z,i)=>free().forEach(a=>c.push([hyp((a.x-z[0])*.4,a.z-z[1])+(a.pos==='CB'?(Math.abs(z[1])>10?0:7):a.pos==='DL'?12:0),a,i])));c.sort((a,b)=>a[0]-b[0]);const got=new Set();for(const [,a,i] of c)if(!a.job&&!got.has(i)){got.add(i);a.job='under';a.at=sp[i]}
    for(const a of free()){a.job='under';a.at=[7,cl(a.z,-12,12)]}}
  return al}
// how a few routes really look at game speed
const RUN={...ROUTES,slant:[[2.4,0],[6.2,-5.4],[8,-13]],go:[[12,.3],[34,.6]],fade:[[4,1.4],[26,3]],slip:[[-4.6,2.6],[-4.2,6],[-3.2,9.5]]};
// ---- moving ----
function steer(m,tx,tz,v,dt,stop){const dx=tx-m.x,dz=tz-m.z,d=hyp(dx,dz);let s=Math.min(v,m.top);if(stop)s=Math.min(s,d*3.2);const ux=d>.05?dx/d*s:0,uz=d>.05?dz/d*s:0;push(m,ux,uz,dt)}
function push(m,ux,uz,dt){const ax=ux-m.vx,az=uz-m.vz,a=hyp(ax,az),q=m.acc*dt,k=a>q?q/a:1;m.vx+=ax*k;m.vz+=az*k;m.x+=m.vx*dt;m.z+=m.vz*dt}
function mk(p,pos,lv,x,z,e){const t=top(p,pos,lv);return {p,pos,x,z,x0:x,z0:z,vx:0,vz:0,top:t,acc:(pos==='OL'||pos==='DL'?6.4:8.6)+sg(p,lv,0)*.7,s:0,...e}}
// a receiver runs his route: full speed between cuts, sinks his hips at the cut. Better route runners lose less
function route(r,dt){if(r.held_&&r.t_<r.held_){r.vx*=.72;r.vz*=.8}const w=r.rt[r.k];if(!w){const u=r.rt[r.rt.length-1],b=r.rt[r.rt.length-2]||[r.x0,r.z0];if(r.sit){steer(r,u[0],u[1],2.4,dt,1);return}let dx=u[0]-b[0],dz=u[1]-b[1];const g=hyp(dx,dz)||1;let tx=r.x+dx/g*6,tz=r.z+dz/g*6;const lim=HALF-2.2;if(tz+r.hz>lim||tz+r.hz<-lim){tz=cl(tz,-lim-r.hz,lim-r.hz);tx=Math.abs(dz)>Math.abs(dx)*1.6?r.x:r.x+4}
    if(Math.abs(r.z+r.hz)>lim-1.5&&Math.sign(r.vz)===Math.sign(r.z+r.hz)&&Math.abs(r.vz)>2){steer(r,r.x+3,r.z*.98,4.5,dt);return}if(tx>r.mx){tx=r.mx;if(Math.abs(tz-r.z)<1)tz=r.z-Math.sign(r.z+r.hz||1)*2}steer(r,tx,tz,r.top*(r.mx-r.x<3?.45:.93),dt,r.mx-r.x<1.5);return}
  const d=hyp(w[0]-r.x,w[1]-r.z),v=hyp(r.vx,r.vz),n=r.rt[r.k+1];let sp=r.top*(r.slow||1);if(n){const ax=w[0]-r.x,az=w[1]-r.z,bx=n[0]-w[0],bz=n[1]-w[1],c=(ax*bx+az*bz)/((hyp(ax,az)||1)*(hyp(bx,bz)||1)),cut=(1-c)*.5;if(d<2.6)sp*=1-cl(cut*(1.15-r.rr*.3),0,.72)}else if(r.sit&&d<2)sp*=.6;
  steer(r,w[0],w[1],sp,dt);if(d<Math.max(.45,v*.11)){r.k++;if(r.k>=r.rt.length-(r.sit?0:1)&&r.open_===undefined)r.open_=r.t_}}
// ---- the play itself ----
function play(G,o){const {PL,L,O,D,side,lv,al,cov,adj,hz,yl,di,read,bite,star,feat}=o,rm=100-yl,call=PL.c,scr=call==='screen',boot=PL.mv==='boot',pa=!!PL.pa,dt=DT,qb=O.qb,qs=sg(qb,lv,4),qac=sg(qb,lv,2),qarm=sg(qb,lv,1),qpo=sg(qb,lv,3);
  const off=[],def=[],outS=z=>z>0?1:z<0?-1:side;let t=0;const slots=Object.keys(L);
  // offense
  for(const s of slots){const q=L[s];if(!q.p)continue;const m=mk(q.p,q.pos,lv,q.x,q.z,{sl:s,o:1,hz,mx:rm+8.6,rr:q.pos==='WR'?cl(sg(q.p,lv,2)*.85+sg(q.p,lv,4)*.2,-1.7,1.7):cl((wrv(q.p)-LVA[lv])/20,-1.5,1.5)});off.push(m)}
  const Q=off.find(m=>m.sl==='QB'),by=Object.fromEntries(off.map(m=>[m.sl,m]));
  for(const [k,w] of Object.entries(PL.rt)){const m=by[slot(k,side)];if(!m||w==='block'||w==='fake'){if(m&&w==='fake')m.fake=1;continue}m.w=w;const oz_=outS(m.z0);let r=RUN[w].map(([x,z])=>[Math.min(m.x0>-3?x:x,rm+7.5),cl(m.z0+z*oz_,-25-hz,25-hz)]);
    // short of the sticks is no good on third down: a good receiver runs his route to the marker
    m.rt=r;m.k=0;m.sit=['hitch','curl','comeback','bubble','tunnel','slip'].includes(w);m.elig=1;m.rd=RD[w]}
  for(const m of off)if(m.pos==='WR'&&!m.rt&&!scr){m.w='hitch';m.rt=ROUTES.hitch.map(([x,z])=>[Math.min(x,rm+7),m.z0+z*outS(m.z0)]);m.k=0;m.sit=1;m.elig=1;m.rd=6}
  const el=off.filter(m=>m.elig),pro=off.filter(m=>!m.elig&&m!==Q);
  // defense
  for(const a of al)def.push(mk(a.p,a.pos,lv,a.x,a.z,{job:a.job,on:a.on&&by[a.on],at:a.at,iq:sg(a.p,lv,4),cv:cl((cvr(a.p)-LVA[lv])/20,-1.5,1.5)-(a.pos==='LB'?.25:0)}));
  for(const m of off)if(m.rt)m.acc+=m.rr*1.4;for(const m of def){if(m.job!=='rush')m.acc+=m.cv*1.5;m.lag=cl(TUNE.lag[lv]-m.cv*.1-m.iq*.03+adj*.55+(m.on?m.on.rr*.09:0)-(m.on&&m.on.p.i===star?.07:0),.04,.6);m.rx=cl(.3-m.iq*.06-m.cv*.06+adj*.4-(m.p===read?.12:0),.12,.5);if(pa&&['LB','S'].includes(m.pos)&&m.job!=='rush'&&m.job!=='deep'&&m.p!==read)m.bt=cl(.45-m.iq*.15+rnd(0,.35)+(m.p===bite?.75:0),.1,1.5);else if(m.p===bite)m.bt=1}
  // protection: linemen take the rush in front of them, backs and tight ends pick up what is left
  const rush=def.filter(m=>m.job==='rush').sort((a,b)=>a.z-b.z),bl=[...pro].sort((a,b)=>(a.pos==='OL'?0:9)-(b.pos==='OL'?0:9));let lm=bl.filter(m=>m.pos==='OL');const out=scr?lm.filter(m=>['LG','C','RG'].includes(m.sl)||m.sl===(side>0?'RT':'LT')).slice(0,3):[];
  {const c=[];for(const r of rush)for(const b of bl)c.push([Math.abs(r.z-b.z0)+(b.pos==='OL'?0:4)+(r.pos==='DL'?0:2.4),r,b]);c.sort((a,b)=>a[0]-b[0]);for(const [,r,b] of c)if(!r.by&&!b.eng&&!out.includes(b)){r.by=b;b.eng=r}
   for(const b of lm)if(!b.eng&&!out.includes(b)){const r=rush.filter(r=>r.by&&!r.hp&&Math.abs(r.z-b.z0)<3.5).sort((x,y)=>y.p.a[2]-x.p.a[2])[0];if(r){r.hp=b;b.help=r}}
   for(const r of rush){if(!r.by){r.beat=rnd(.25,.5);continue}const b=r.by,rs=r.pos==='DL'?r.p.a[2]*.75+r.p.a[0]*.25:r.p.a[0]*.6+r.p.o*.4,bs=b.pos==='OL'?b.p.a[2]*.75+b.p.a[0]*.25:b.p.o*.6+b.p.a[1]*.4-13;
     const mean=TUNE.hold[lv]*Math.exp(cl((bs-rs)/17+adj*1.2+(r.hp?.65:0),-1.6,1.8));r.beat=1.15-Math.log(1-R())*mean;r.str=cl((rs-bs)/30,-1,1)}}
  // the drop
  const dropX=boot?-6:scr?-6.4:call==='short'?Math.min(Q.x0,-5.9):call==='deep'?-7.8:-7,slow=scr&&Object.values(PL.rt).some(w=>w==='slip'),rdy=scr?(slow?1.5:.9):({short:1.55,mid:2.1,deep:2.5}[call]||1.6)+(pa?.35:0)+(boot?.4:0)-(O.o.gun&&!pa?.12:0);
  Q.top*=.97;const qp=boot?[[-4.2,-1.4*side],[-6.2,2.6*side],[-6,7*side],[-5.4,9.5*side]]:pa?[[Math.min(Q.x0,-3.2),.8*side],[dropX,0]]:[[dropX,0]];let qk=0;
  // who he looks at first: the route that fits the call, the man you feature, the best matchup
  const order=el.map(m=>({m,w:-Math.abs(m.rd-CD[call])/5.5+(m.p.i===feat?.75:0)-(m.p.i===star?.4:0)+(wrv(m.p)-LVA[lv])/26+(m.pos==='WR'?.25:0)+rnd(0,.55)})).sort((a,b)=>b.w-a.w).map(x=>x.m);
  const scan=cl(.36-qs*.1,.17,.6);let st='drop',ball=null,car=null,res=null,n=0,pr=0,moved=0,noT=0;const N=()=>res;
  const trk=[],snap=()=>{const f=new Float32Array(66);let i=0;for(const m of off){f[i++]=m.x;f[i++]=m.z;f[i++]=m.s}i=33;for(const m of def){f[i++]=m.x;f[i++]=m.z;f[i++]=m.s}trk.push(f)};snap();
  const oi=new Map(off.map((m,i)=>[m,i*3])),seen=(m,lag)=>{const f=Math.max(0,trk.length-1-lag/dt),a=Math.floor(f),b=Math.min(trk.length-1,a+1),u=f-a,i=oi.get(m),A=trk[a],B=trk[b],vx=b>a?(B[i]-A[i])/dt:0,vz=b>a?(B[i+1]-A[i+1])/dt:0;return [A[i]+(B[i]-A[i])*u,A[i+1]+(B[i+1]-A[i+1])*u,vx,vz]};
  const ahead=(m,f)=>{const g={...m,t_:0,open_:1};for(let i=0,k=Math.round(f/.1);i<k;i++)route(g,.1);return g};
  const fly=(D0)=>.1+D0/(D0<16?22+qarm*1.4:cl(24-(D0-16)*.19,17.5,24)+qarm*.9),range={hs:43,col:51,pro:57}[lv]+qarm*7;
  // how much room will he have when the ball gets there, and is somebody sitting in the lane
  const room=(m)=>{let f=fly(H(Q,m)),g;for(let i=0;i<2;i++){g=ahead(m,f);f=fly(H(Q,g))}const D0=H(Q,g);let gap=9,who=null,lane=9;for(const q of def){if(q.s===3)continue;const rx=q.job==='man'?.28:.24,go_=Math.max(0,f-rx),px=q.x+q.vx*rx,pz=q.z+q.vz*rx,s=hyp(px-g.x,pz-g.z)-(q.top*.9)*go_*(q.job==='rush'?.3:.86);const w=s+(q.on===m?0:.35);if(w<gap){gap=w;who=q}
      if(q.job!=='rush'){const ux=(g.x-Q.x)/D0,uz=(g.z-Q.z)/D0,al_=(q.x-Q.x)*ux+(q.z-Q.z)*uz,u=al_/D0;if(u>.12&&u<.88&&(D0<17||u<.3||u>.8)){const l=Math.abs((q.x-Q.x)*uz-(q.z-Q.z)*ux)-2.4*u*f;if(l<lane)lane=l}}}return {g,f,D0,gap,who,lane}};
  const pc=(gap,D0)=>cl(1/(1+Math.exp(-(gap+.15)*1.15)),.04,.97)*cl(1.03-D0*.0105,.45,1);
  const look=press=>{let best=null;const vis=scr?1:Math.max(1,1+Math.floor((t-rdy)/scan+.001))+(press>.5?1:0);order.forEach((m,i)=>{const r=room(m);if(r.D0>range)return;
      const wide=r.gap>2.6;if(i>=vis&&!(wide&&R()<.16+qs*.06))return;const due=m.open_!==undefined||m.rt.length===1&&m.x>m.x0+7||scr;if(!due&&!wide&&press<.5)return;
      const e=r.gap+nrm()*Math.max(.1,1-qs*.6+press*.35),p=pc(e,r.D0)*(r.lane<.4&&R()<.55+qs*.4?.5:1)*(r.g.x>rm+8.8||Math.abs(r.g.z+hz)>HALF-.4?.25:1),yac=scr?5:2.2+cl(e,0,5)*.8,gain=Math.min(r.g.x,rm)+yac,need=o.dn>=3&&o.dn<=4?(gain>=di?3.5:-3):gain>=di?1:0;
      const v=p*(gain*.72+4+need+(r.g.x>=rm?5:0))-(1-p)*(3.2+(r.gap<.3?2.4:0))+(i===0?1:0);if(!best||v>best.v)best={v,m,r,p,e}});return best};
  const TK={RB:p=>(p.a[0]+p.a[1]+p.a[2])/3,QB:p=>p.a[0]};
  const throwTo=(b,press,away)=>{const m=b.m,r=b.r,sig=(.2+r.D0*(.042-qac*.0095))*(1+press*.5)*(1-adj*.6)*TUNE.sig[lv]*(r.D0>24?1.12-qarm*.1:1),lead=r.g;const ux=(lead.x-Q.x)/r.D0,uz=(lead.z-Q.z)/r.D0,e1=nrm()*sig*.95+(r.D0>20?rnd(-.2,.9):0),e2=nrm()*sig*.8;
    ball={t0:t,f:r.f,x0:Q.x,z0:Q.z,x:lead.x+ux*e1-uz*e2,z:lead.z+uz*e1+ux*e2,m,D0:r.D0,away};if(away){ball.x=Math.min(rm+9,6+R()*8);ball.z=(Q.z>=0?1:-1)*(HALF+2.5)-hz;ball.f=fly(hyp(ball.x-Q.x,ball.z-Q.z))}
    st='air';Q.s=0;for(const q of def)q.go=t+(q.job==='man'&&q.on&&q.vx>5?q.rx+.1:q.rx)*(q.on===m?.85:1)};
  const live_=()=>def.filter(q=>q.s!==3);
  const jobs=(only)=>{for(const q of def){if(only&&!only(q))continue;if(q.s===3){q.vx*=.8;q.vz*=.8;if(t>q.up)q.s=0;continue}q.t_=t;
      if(q.job==='rush'){rusher(q);continue}
      if(t<(q.bt||0)){q.s=0;steer(q,Math.min(q.x0,2.2),q.z*.85,4.6,dt,1);continue}
      if(q.job==='man'&&q.on){const r=q.on;if(!r.elig){if(t<.5)continue;steer(q,Math.max(2.5,Math.min(q.x0,5)),q.z0*.7,4,dt,1);continue}
        const [rx,rz,vx,vz]=seen(r,q.lag),front=q.x-rx,inside=-Math.sign(r.z0||1)*.55,look_=.16+q.lag*.55;let tx=rx+vx*look_,tz=rz+vz*look_+inside*(Math.abs(vz)>4?.3:1);
        // off coverage: give ground until he closes the cushion, then turn and run with him
        if(rx<-1.2&&r.x0<-2.5&&t<2.2){steer(q,3,rz+vz*.75,q.top*.9,dt,Math.abs(vz)<2);continue}
        if(!q.trn&&front>2.6&&(vx>1.5&&vx>Math.abs(vz)*1.1||t<.55)){steer(q,q.x+1.4,q.z+(rz+inside-q.z)*.8+vz*.3,t<.25?.8:cl(vx*.74,1.5,6.2),dt)}else{if(vx>1.5&&front<2.6||t>.9)q.trn=1;
          // up on him at the snap: get hands on him, then turn and run
          if(q.x0<2.6&&!q.jam&&t<.9&&H(q,r)<1.5){q.jam=1;r.held_=t+cl(.24+q.cv*.13-r.rr*.15+sg(q.p,lv,1)*.05,.05,.5)}
          if(front>-.4&&vx>1.5&&vx>Math.abs(vz)*.8)tx=Math.max(tx,q.x+vx*.35);const deep=vx>4?.5:Math.abs(vz)>3?-.25:0;const g=hyp(tx-q.x,tz-q.z);if(g>1){const tt=Math.min(g/q.top,.9)*.95;tx+=vx*tt;tz+=vz*tt}steer(q,tx+deep,tz,q.top,dt,Math.abs(vx)+Math.abs(vz)<2.5)}continue}
      // zone: drop to the landmark with eyes on the quarterback, then take whoever comes through it
      const deep=q.job==='deep',[ax,az]=q.at;let tgt=null,bs=1e9;for(const r of el){if(!deep&&r.cl_&&r.cl_!==q&&r.cl_.s!==3&&H(r.cl_,r)<H(q,r)+1)continue;const [rx,rz,vx,vz]=seen(r,q.lag*.8),fx=rx+vx*.45,fz=rz+vz*.45,dz=Math.abs(fz-az),wide=deep?(cov==='c1'?15:cov==='c4'?7.5:cov==='c3'||cov==='z3'||cov==='c38'?10:14):9;if(dz>wide)continue;if(deep){if(fx<5&&vx<3)continue;const s=dz*.9-fx*.8;if(s<bs){bs=s;tgt=[fx,fz,vx,vz,rx,rz,r]}}else{if(fx<-1&&t<1.6||fx>ax+8)continue;const s=hyp((fx-ax)*.8,dz);if(s<10.5&&s<bs){bs=s;tgt=[fx,fz,vx,vz,rx,rz,r]}}}
      if(!deep&&tgt){for(const r of el)if(r.cl_===q)r.cl_=null;tgt[6].cl_=q}
      if(deep){let tx=ax+Math.min(2.5,t),tz=az;if(tgt){const cush=cl(3.6-t*.6,1.1,3.6);tx=Math.max(Math.min(tx,rm+6),tgt[0]+cush);if(cov==='c4'&&tgt[0]<9&&t>2)tx=Math.max(8,tgt[0]+3.5);tz=az+(tgt[1]-az)*cl(.35+tgt[0]/26,.35,.92)}if(star!==undefined&&cov==='c1'){const w=el.find(r=>r.p.i===star);if(w)tz+=(w.z-tz)*.35}
        tx=Math.min(tx,rm+8);const d_=hyp(tx-q.x,tz-q.z);steer(q,tx,tz,tgt&&tgt[2]>6&&q.x-tgt[4]<4?q.top:cl(d_*2,2.2,6.4),dt,1)}
      else{let tx=ax,tz=az;if(tgt){const w=cl(1.7-bs/11,.7,1);const ld=cl(hyp(tgt[4]-q.x,tgt[5]-q.z)/q.top,0,.7)*.6;tgt[0]+=tgt[2]*ld;tgt[1]+=tgt[3]*ld;tx=ax+(tgt[0]+.5-ax)*w;tz=az+(tgt[1]-Math.sign(tgt[1]-Q.z)*.4-az)*w}steer(q,Math.min(tx,rm+8),tz,tgt?q.top*.97:6.4,dt,!tgt||Math.abs(tgt[2])+Math.abs(tgt[3])<3)}}};
  const rusher=q=>{const b=q.by,tx=Q.x,tz=Q.z;if(t<q.beat&&b&&!b.dn){q.s=1;const gx=b.x-q.x;if(q.pos!=='DL'&&H(q,b)>1.4){q.s=0;steer(q,b.x+.7,b.z,q.top*.75,dt);return}const k=.55+(q.str||0)*.45;if(t<.12){steer(q,q.x-1,q.z,3,dt);return}const wide=Math.abs(q.z0)>3?1.25:.8;const ux=tx-q.x,uz=tz-q.z,g=hyp(ux,uz)||1;push(q,ux/g*k*(g<3.6?.25:1.1),uz/g*k*.55*wide,dt);return}
    q.s=0;q.free=1;steer(q,tx+Q.vx*.18,tz+Q.vz*.18,q.top*.96,dt)};
  const block=()=>{for(const b of pro){if(b.fake&&!b.eng&&t<1){steer(b,-1.6,b.z0*.6-side*.8,5,dt,1);continue}
      if(out.includes(b)||scr&&b.pos==='WR'){if(b.pos==='OL'&&t<(slow?.85:.45)){steer(b,-1.6,b.z0,2,dt,1);b.s=1;continue}const w=ball?ball.m:order[0],i=Math.max(0,out.indexOf(b));if(!b.eng2||b.eng2.s===3){b.eng2=def.filter(q=>q.job!=='rush'&&!q.bk).sort((a,c)=>hyp(a.x-(b.pos==='WR'?b:w).x,a.z-(b.pos==='WR'?b:w).z)-hyp(c.x-(b.pos==='WR'?b:w).x,c.z-(b.pos==='WR'?b:w).z))[0];if(b.eng2)b.eng2.bk=b}const e=b.eng2;if(e&&(b.pos==='WR'||hyp(e.x-w.x,e.z-w.z)<13))hit(b,e);else steer(b,w.x+2.5+i,w.z*.9,b.top,dt);continue}
      const e=b.eng||b.help;if(e&&!(t>=e.beat&&b.eng)&&e.s!==3){b.s=1;const ux=Q.x-e.x,uz=Q.z-e.z,g=hyp(ux,uz)||1,o_=b.help?.75:0;steer(b,e.x+ux/g*.78,e.z+uz/g*.78+o_*Math.sign(b.z0-e.z||1),5.2,dt,1);continue}
      if(e){b.s=0;steer(b,(e.x+Q.x)/2,(e.z+Q.z)/2,b.top*.72,dt,1);continue}
      b.s=1;steer(b,Math.min(-1.9,b.x0-(b.pos==='OL'?1.1:0)),b.z0*(b.pos==='OL'?.95:.6),2.4,dt,1)}};
  // a blocker on the move: get in the way, then stay on him while he can
  const hit=(b,e)=>{const g=H(b,e);if(g<1.15){b.s=1;if(!e.held)e.held=t+cl(.75+(b.p.o-e.p.o)/45+(b.pos==='OL'?.35:0)+(scr?.5:0)+rnd(-.25,.35),.3,2.2);if(t<e.held){e.vx*=.55;e.vz*=.55;e.s=1;push(b,(e.x-b.x)*2,(e.z-b.z)*2,dt);return}b.done=1}steer(b,e.x+e.vx*.15,e.z+e.vz*.15,b.top*.95,dt)};
  // ---- somebody has the ball in the open field ----
  let ca=0;const think=c=>{if(t<ca)return;ca=t+.14;let best=-1e9,bd=[1,0];const v=c.top*.94,near=def.filter(q=>q.s!==3&&!(q.held&&t<q.held)&&H(q,c)<13);for(let i=-4;i<=4;i++){const a=i*.31,ux=Math.cos(a),uz=Math.sin(a);let s=ux*7;for(const q of near){let m=9;for(const tt of [.25,.55,.9,1.3]){const px=c.x+(c.vx*.12)+ux*v*tt,pz=c.z+(c.vz*.12)+uz*v*tt,r=Math.max(.6,hyp(px-q.x-q.vx*.1,pz-q.z-q.vz*.1)-q.top*.92*tt*.9);const w=r+tt*.6;if(w<m)m=w}s-=5.2/(m*m+.35)}
      const ez=c.z+hz+uz*v*1.1;if(Math.abs(ez)>HALF-1.2)s-=6+(Math.abs(ez)-HALF+1.2)*2.2;const dv=(ux*c.vx+uz*c.vz)/(c.top||1);s+=dv*1.5+(c.x<0?ux*2:0);if(s>best){best=s;bd=[ux,uz]}}c.hd=bd};
  const run=c=>{think(c);const sp=t<(c.sl_||0)?c.top*.62:c.top*(c.pos==='QB'?.95:.97);push(c,c.hd[0]*sp,c.hd[1]*sp,dt);c.s=2;
    for(const q of def){if(q.s===3){q.vx*=.82;q.vz*=.82;if(t>q.up)q.s=0;continue}if(q.held&&t<q.held)continue;if(q.by&&t<q.beat+.4&&H(q,c)>1.3){q.vx*=.7;q.vz*=.7;continue}if(t<(q.go2||0)){q.x+=q.vx*dt*.7;q.z+=q.vz*dt*.7;q.vx*=.93;q.vz*=.93;continue}q.s=0;
      let tt=H(q,c)/q.top;for(let i=0;i<2;i++)tt=hyp(c.x+c.vx*tt*.95-q.x,c.z+c.vz*tt*.95-q.z)/q.top;tt=Math.min(tt,2.6);steer(q,c.x+c.vx*tt*.95,cl(c.z+c.vz*tt*.95,-HALF-hz,HALF-hz),q.top,dt);
      const g=H(q,c);if(g<1.1&&t>(q.try_||0)){const el_=(TK[c.pos]||(p=>(p.a[0]*1.4+p.a[1]*.6)/2))(c.p),tk=q.pos==='CB'?q.p.a[1]*.6+q.p.a[4]*.4:q.pos==='DL'?q.p.a[3]:q.p.a[2],beh=q.x<c.x-.4,help=def.some(k=>k!==q&&k.s!==3&&H(k,c)<1.8);let p=TUNE.tak[lv]+cl((tk-el_)/150,-.16,.14)+(help?.12:0)-(beh?.05:0)-(c.pos==='QB'?.0:.02)+(hyp(c.vx,c.vz)<3.5?.1:0);if(R()<p){const fw=cl(rnd(.1,.9)+(c.vx>4?.4:0)+(beh?.3:-.1),-.3,1.5);return {tk:q,fw}}q.s=3;q.up=t+1.5;q.try_=t+2;q.vx*=.7;q.vz*=.7;c.sl_=t+.35;c.miss=(c.miss||0)+1;ca=0}}
    for(const b of off){if(b===c)continue;if(b===Q){steer(b,b.x+.2,b.z,2,dt,1);b.s=0;continue}if(b.pos==='OL'&&!out.includes(b)){b.s=0;steer(b,Math.min(c.x-3,b.x+6),b.z+(c.z-b.z)*.3,b.top*.7,dt);continue}
      let e=b.eng2;if(!e||e.s===3||b.done||(e.x<c.x-1.5)){b.done=0;if(e&&e.bk===b)e.bk=null;e=b.eng2=def.filter(q=>(!q.bk||q.bk===b)&&q.s!==3&&q.x>c.x-1).sort((x,y)=>H(b,x)-H(b,y))[0]||null;if(e&&H(b,e)<12)e.bk=b;else e=b.eng2=null}
      if(e)hit(b,e);else{b.s=0;steer(b,c.x+3,b.z+(c.z-b.z)*.15,b.top*.8,dt)}}
    if(c.x>=rm+.2)return {td:1};if(Math.abs(c.z+hz)>HALF)return {ob:1};return null};
  // ---- clock ----
  let scramble=0,tl=0;
  while(!res&&t<16){t+=dt;n++;
    if(st==='drop'||st==='read'){
      // quarterback
      const fr=rush.filter(q=>q.free&&q.s!==3),mt=fr.reduce((a,q)=>Math.min(a,Math.max(0,H(q,Q)-.9)/q.top),9);pr=cl(1.25-mt/.75,0,1);
      if(qk<qp.length&&(t<rdy||boot)){steer(Q,qp[qk][0],qp[qk][1],boot?6.2:5.6,dt,qk===qp.length-1&&!boot);if(hyp(qp[qk][0]-Q.x,qp[qk][1]-Q.z)<.7)qk++}
      else{const q=fr.sort((a,b)=>H(a,Q)-H(b,Q))[0];if(q&&H(q,Q)<4.5){const s=Math.sign(Q.z-q.z)||1;push(Q,q.x<Q.x+1&&Math.abs(Q.z-q.z)>1?2.6:.4,s*2.7,dt)}else push(Q,0,0,dt)}
      Q.s=4;for(const m of el){m.t_=t;route(m,dt)}jobs();block();
      if(t>=rdy-(pr>.6?.3:0)&&n%2===0){const b=look(pr),late=t-rdy,th=TUNE.th[call]-late*(1.7+qpo*-.1)-pr*(1.6+qpo*.6);
        if(b&&(b.v>th||scr&&t>rdy+.1&&b.r.gap>-.8)){throwTo(b,pr);continue}
        if(scr&&t>rdy+.9){const b2=look(1);if(b2){throwTo(b2,.5,b2.r.gap<-.5);continue}}
        // nothing there: run for it, or get rid of it
        const legs=sg(qb,lv,0),wants=(pr>.55?.1:late>1.5?.045:0)*(1+legs*.75)*(1+O.o.qb*1.5)*TUNE.leg[lv];if(R()<wants&&!fr.some(q=>q.x>Q.x-.3&&H(q,Q)<2.2)){st='run';car=Q;scramble=1;for(const q of def)q.go2=t+(q.job==='man'&&q.on?.95:q.job==='rush'?.4:.6);continue}
        if((pr>.72&&R()<TUNE.tw+qs*.045)||late>2.9&&R()<.12+qs*.03){const b3=b||{m:order[0],r:room(order[0])};throwTo(b3,pr,1);continue}}
      const s=fr.find(q=>H(q,Q)<1.12&&t>(q.try_||0));if(s){const esc=cl(.17+sg(qb,lv,0)*.09+qpo*.03,.03,.4);if(R()<esc){s.s=3;s.up=t+1.4;s.try_=t+2;if(R()<.45){st='run';car=Q;scramble=1;for(const q of def)q.go2=t+(q.job==='man'&&q.on?.95:.55)}}else res={k:'sack',tk:s,x:Q.x,z:Q.z}}}
    else if(st==='air'){const b=ball,u=(t-b.t0)/b.f,left=b.f-(t-b.t0);Q.s=t-b.t0<.35?5:0;push(Q,0,0,dt);
      for(const m of el){if(m===b.m&&t-b.t0>.2&&!b.away){const d=hyp(b.x-m.x,b.z-m.z);steer(m,b.x,b.z,left>.05?Math.max(d/left,1):m.top,dt,1)}else{m.t_=t;route(m,dt)}}
      jobs(q=>q.s!==3&&q.job!=='rush'&&(b.away||t<q.go));for(const q of def){if(q.s===3)continue;if(q.job==='rush'){if(q.free)steer(q,Q.x+.5,Q.z,3,dt,1);else rusher(q);continue}if(b.away||t<q.go)continue;if(q.held&&t<q.held)continue;
        const m=b.m,d=hyp(b.x-q.x,b.z-q.z),near=d-q.top*Math.max(0,left);
        // can he get to the ball? then he plays the ball. If not he takes the angle on the man who will have it
        if(near<1.2)steer(q,b.x+.25,b.z,Math.max(d/Math.max(left,.05),2),dt,1);else{const gt=Math.min(near/q.top,1.1);steer(q,b.x+Math.max(m.vx*gt*.8,near*.22),b.z+m.vz*gt*.8,q.top,dt)}q.s=0;
        // thrown right at him
        const bx=b.x0+(b.x-b.x0)*u,bz=b.z0+(b.z-b.z0)*u,h=1.9-.7*u+4*cl(b.f*b.f*3.2,.2,9)*u*(1-u);if(u>.1&&u<.85&&h<2.9&&!q.tip&&hyp(bx-q.x,bz-q.z)<.95){q.tip=1;const x=R();if(x<.12+q.cv*.03){res={k:'int',df:q,x:q.x,z:q.z,lane:1}}else if(x<.55)res={k:'inc',df:q,x:q.x,z:q.z,tip:1}}}
      block();if(res){res.ta=t;snap();break}
      if(left<=dt*.5){tl=t;if(b.away){res={k:'inc',away:1,x:b.x,z:b.z};snap();break}
        const m=b.m,dr=hyp(b.x-m.x,b.z-m.z),oz_=Math.abs(b.z+hz)>HALF-.15||b.x>rm+9.6,q=live_().filter(q=>q.job!=='rush').sort((a,c)=>hyp(b.x-a.x,b.z-a.z)-hyp(b.x-c.x,b.z-c.z))[0],dq=q?hyp(b.x-q.x,b.z-q.z):9,hands=sg(m.p,lv,3);
        const con=cl((2.3-dq)/2.1,0,1),front=q&&dq<dr+.15;let p=TUNE.hand[lv]+hands*.06-Math.max(0,dr-.35)*.42-con*(.42+q.cv*.17-hands*.07)-(front?.12:0)+adj*.32-(b.D0>25?.05:0);if(scr)p+=.03;if(dr>1.5||oz_)p=0;p=cl(p,0,.985);
        const ip=q&&dq<1.15?cl((front?.27:.075)+sg(q.p,lv,q.pos==='CB'?3:3)*.045+(q.p===read?.08:0)-(dr<.5?.04:0)-hands*.015,.01,.45)*TUNE.int[lv]:0;const x=R();
        res=null;if(x<ip&&!(oz_&&b.x>rm+9))res={k:'int',df:q};else if(R()<p){st='run';car=m;m.s=2;m.got=1;for(const k of def)k.go2=t;for(const k of off)k.eng2=null;if(m.x>=rm)res={k:'cmp',td:1};else if(Math.abs(m.z+hz)>HALF-.1)res={k:'cmp',ob:1}}else res={k:'inc',df:con>.25?q:null,drop:con<.15&&dr<.7};
        if(res){res.x=res.k==='cmp'?m.x:b.x;res.z=res.k==='cmp'?m.z:b.z;res.ta=t;res.q=q}else{ball.near=q;ball.dq=dq}}}
    else if(st==='run'){const e=run(car);if(e)res={k:scramble?'scr':'cmp',...e,x:car.x+(e.fw||0),z:car.z}}
    for(const q of def)q.z=cl(q.z,-HALF-hz,HALF-hz);snap()}
  if(!res)res={k:scramble?'scr':car?'cmp':'sack',x:(car||Q).x,z:(car||Q).z,tk:live_().sort((a,b)=>H(a,car||Q)-H(b,car||Q))[0]};
  const m=ball?.m,cvm=m&&(def.find(q=>q.on===m)||res.q||ball.near||def.filter(q=>q.job!=='rush').sort((a,b)=>hyp(a.x-ball.x,a.z-ball.z)-hyp(b.x-ball.x,b.z-ball.z))[0]);
  return {k:res.k,td:res.td,ob:res.ob,away:res.away,tip:res.tip,drop:res.drop,x:res.x,z:res.z,tk:res.tk?.p,df:res.df?.p,r:m?.p,ts:m?.sl,rt:m?.w,cv:cvm?.p,air:ball?ball.x:0,bz:ball?ball.z:0,tt:ball?.t0,ta:ball?res.ta??tl:0,T:t,press:pr>.5,free:rush.find(q=>q.free),sep:ball?.dq,miss:car?.miss||0,caught:car&&!scramble?ball.t0+ball.f:0,
    trk:{dt,f:trk,o:off.map(m=>m.sl),n:trk.length}}}
const TUNE={lag:{hs:.23,col:.15,pro:.1},hold:{hs:2.4,col:2.7,pro:2.8},sig:{hs:1.06,col:1.08,pro:1.2},tak:{hs:.91,col:.91,pro:.92},hand:{hs:.9,col:.905,pro:.9},int:{hs:.82,col:.66,pro:.7},leg:{hs:1,col:1,pro:1},th:{screen:2,short:6.6,mid:8.4,deep:10.5},tw:.06};
return {call,line,play,NAMES,TUNE}})();
// a pass play in one of your games: run it on the field, then write down what happened
Game.prototype.air=function(ev,o){const {PL,L,O,D,s,RD_,note}=o,q=O.qb,yl=this.yl,rm=100-yl,X=Cover.play(this,{...o,al:ev.al,cov:ev.cov,yl,di:this.di,dn:this.dn,lv:this.lv,read:ev.read,bite:ev.bite,star:D.gp.star,feat:O.gp.feat,hz:ev.hz});
  ev.trk=X.trk;ev.fx=X;ev.qb=q;ev.press=X.press;const cap=y=>Math.round(cl(y,1-yl,99-yl)),fr=X.free,beat=fr&&fr.by&&fr.by.p,zone=!['c0','c1','m2'].includes(ev.cov);
  if(X.k==='sack'){let y=Math.min(cap(X.x),yl>1?-1:0);const k=X.tk;ev.k='sack';ev.p=q;ev.yd=y;ev.tk=k;ev.big=1;this.b(k,'sk');this.b(k,'tk');this.b(q,'ra');this.b(q,'ry',y);ev.x=`${k.ln} sacks ${q.ln} for a loss of ${-y}`;if(fr&&fr.p===k)note.push(beat?`${k.ln} got past ${beat.ln}`:`Nobody picked up ${k.ln}`);if(R()<.09)ev.fum=1;return {t:ri(26,36)}}
  if(X.k==='scr'){const y=X.td?rm:cap(X.x);ev.k='run';ev.scr=1;ev.call='qbrun';ev.dir=X.z>=0?1:-1;ev.p=q;ev.yd=y;ev.tk=X.tk;ev.oob=X.ob?1:0;this.b(q,'ra');this.b(q,'ry',y);if(X.tk)this.b(X.tk,'tk');ev.x=`${q.ln} scrambles ${y>0?`for ${y}`:y?`for a loss of ${-y}`:'for no gain'}`;return {t:ri(24,36)}}
  ev.k='pass';ev.call=PL.c;ev.p=X.r;ev.ts=X.ts;ev.rt=X.rt;ev.cv=X.cv||D.s[0];ev.air=Math.round(Math.min(X.air,rm+8));this.b(q,'pa');
  if(X.away){ev.tw=1;ev.x=`${q.ln} ${X.press?'is about to go down and':'has nobody open and'} throws it away`;return {t:6}}
  const r=X.r,cv=ev.cv,M=this.mu[s][r.i+'_'+cv.i]=this.mu[s][r.i+'_'+cv.i]||{r,cv,t:0,c:0,y:0,td:0,int:0};M.t++;this.b(r,'tg');
  if(X.k==='cmp'){const y=X.td?rm:cap(X.x);ev.cmp=1;ev.yd=y;ev.tk=X.tk||null;ev.oob=X.ob?1:0;this.b(q,'pc');this.b(q,'py',y);this.b(r,'rc');this.b(r,'cy',y);M.c++;M.y+=y;if(X.td)M.td++;if(ev.tk){this.b(ev.tk,'tk');if(R()<.008)ev.fum=1}
    if(ev.bite&&y>=8)note.push(`${ev.bite.ln} bit on the fake`);else if(X.miss&&y-X.air>=8)note.push(X.miss>1?`${r.ln} made ${X.miss} men miss`:`${r.ln} broke a tackle`);else if(y>=14&&PL.c!=='screen')note.push(zone?`He found the hole in ${Cover.NAMES[ev.cov]}`:M.c>=4&&M.y>=60?`${cv.ln} has no answer for him tonight, ${M.c} catches and ${M.y} yards`:X.sep>2?`He ran away from ${cv.ln}`:`${cv.ln} was right there and he caught it anyway`);
    ev.x=`${PL.n}: ${q.ln} ${PL.c==='deep'&&X.air>18?'goes deep to':'to'} ${r.ln} for ${y}`;return {t:ri(22,36)}}
  const df=ev.df=X.df||null;
  if(X.k==='int'){ev.int=1;ev.big=2;ev.bx=X.x;ev.bz=X.z;this.b(q,'pi');this.b(df,'in');if(df===cv)M.int++;this.ts[s].to++;const at=Math.min(99,100-Math.round(yl+X.x)),tb=at<=0&&R()<.7,go=100-at;let y=0;
    if(!tb&&(at<=0||R()<.8)){y=-Math.log(1-R())*(9.5+cl((df.a[0]-q.a[0])*.08,-2,3));if(R()<cl(.2+(df.a[0]-avg(O.wr.map(p=>p.a[0])))/260,.1,.3))y+=rnd(18,80);y=Math.max(at<=0?1-at:0,Math.round(y))}
    y=Math.min(y,go);ev.ry=y;ev.air=Math.round(X.x);ev.x=`${q.ln} is picked off by ${nm(df)}`;if(!tb)this.b(df,'iy',y);
    if(tb){ev.tb=1;ev.x+=' in the end zone';this.flip(20)}else if(y>=go){ev.x+=`, who takes it back ${y} yards`;this.rtd(ev,df)}else{ev.x+=y>0?`, who returns it ${y} yard${y>1?'s':''}`:'';this.flip(at+y)}
    if(ev.read===df)ev.x+=`. ${df.ln} knew it was coming`;ev.sh=this.shift(s,D);return {end:this.fin(ev,ri(8,12)+Math.round(y/9))}}
  if(df)this.b(df,'pd');ev.bx=X.x;ev.bz=X.z;
  ev.x=X.tip?`${PL.n}: ${df.ln} gets a hand on ${q.ln}'s throw for ${r.ln}`:df?`${PL.n}: ${df.ln} breaks up the throw to ${r.ln}`:X.drop?`${PL.n}: ${r.ln} drops it`:`${PL.n}: ${q.ln} ${pick(['misses','throws incomplete to','can\'t connect with','overthrows'])} ${r.ln}`;
  if(df&&ev.read===df)note.push(`${df.ln} jumped it`);else if(df&&df===cv&&R()<.5)note.push(M.t>=4&&M.c<=1?`${cv.ln} has shut him down`:`${cv.ln} was all over him`);return {t:6}};
