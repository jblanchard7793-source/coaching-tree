// ---------- Helpers ----------
const R=Math.random, rnd=(a,b)=>a+R()*(b-a), ri=(a,b)=>Math.floor(rnd(a,b+1)), pick=a=>a[Math.floor(R()*a.length)], cl=(x,a,b)=>x<a?a:x>b?b:x;
const nrm=()=>Math.sqrt(-2*Math.log(1-R()))*Math.cos(6.28318*R()), avg=a=>a.length?a.reduce((x,y)=>x+y,0)/a.length:0, sum=a=>a.reduce((x,y)=>x+y,0);
const shuf=a=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(R()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const hash=(n,k)=>{let x=Math.imul(n^(k*374761393),668265263);x=Math.imul(x^(x>>>13),1274126177);return ((x^(x>>>16))>>>0)/4294967296};
const wpick=(arr,w)=>{let s=0;const ws=arr.map((x,i)=>{const v=Math.max(0,w(x,i));s+=v;return v});let r=R()*s;for(let i=0;i<arr.length;i++){r-=ws[i];if(r<=0)return arr[i]}return arr[arr.length-1]};
let W=null;                                   // the whole world; everything in it is saved
const T=i=>W.tm[i], P=i=>W.pl[i], nm=p=>p.fn+' '+p.ln, tn=t=>t.lv==='col'?t.n:t.n+' '+t.k, myT=()=>W.tm[W.u.t];
const roster=t=>t.r.map(P);
const trait=p=>TRAITS[p.tr], back=p=>BACK[Math.floor(hash(p.i,5)*BACK.length)];
const mine=p=>p.t===W.u.t, sideOf=p=>OFFP.includes(p.pos)?'off':DEFP.includes(p.pos)?'def':'k';
const runs=side=>W.u.role==='HC'||(W.u.role==='OC'&&side==='off')||(W.u.role==='DC'&&side==='def');
const letter=x=>x>=88?'pro star':x>=80?'pro':x>=74?'college star':x>=67?'college':x>=60?'small college':'high school';
const stars=p=>p.pot>=88?5:p.pot>=80?4:p.pot>=71?3:p.pot>=63?2:1;
const seen=p=>Math.round(p.c?p.pot:p.pot+(hash(p.i,9)-.5)*12);   // what you think his ceiling is; honest once you've coached him
const YR=['','Freshman','Sophomore','Junior','Senior'];
const classOf=p=>p.pw?(p.yr===0?'8th grade':'7th grade'):p.lv==='pro'?(p.yr<=1?'Rookie':'Year '+p.yr):YR[p.yr]||'Senior';
const age=p=>W.y-p.by;
const news=(x,o={})=>{W.news.unshift({y:W.y,w:W.w,x,...o});if(W.news.length>120)W.news.length=120};
const log=(p,x)=>{(p.j=p.j||[]).push([W.y,W.w,p.lv,x])};
const mail=(p,from,x,o={})=>{W.mail.unshift({y:W.y,w:W.w,p:p?p.i:0,from,x,n:1,...o});if(W.mail.length>80)W.mail.length=80};
const bond=(p,d)=>{p.b=cl((p.b||35)+d*(d>0?1+.05*W.u.sk.culture:1),0,100)};

// ---------- People ----------
const GAP={14:29,15:24,16:19,17:15,18:11,19:8.5,20:6,21:4,22:2.5,23:1,24:0};
const gap=a=>a<14?32:a>24?0:GAP[a];
const calc=p=>{const w=WGT[p.pos];let s=0;for(let i=0;i<6;i++)s+=p.a[i]*w[i];return p.o=Math.round(s*10)/10};
function mk(lv,pos,yr,pot,st){
  const i=W.nid++, a0=lv==='hs'?13+yr:lv==='col'?17+yr:21+yr; pot=cl(pot,38,99);
  const o=pot-gap(a0)+nrm()*2, a=WGT[pos].map((w,k)=>cl(o+nrm()*(k>3?9:6)+(k===5?3:0),12,99));
  let e=0;WGT[pos].forEach((w,k)=>e+=a[k]*w); for(let k=0;k<6;k++)a[k]=Math.round(cl(a[k]+o-e,10,99)*10)/10;
  const z=SIZE[pos], g=lv==='hs'?.93+yr*.015:1;
  const p={i,fn:pick(FIRST),ln:pick(LAST),pos,a,pot:Math.round(pot*10)/10,by:W.y-a0,yr,lv,t:-1,num:0,tr:ri(0,TRAITS.length-1),ht:Math.round(z[0]+nrm()*1.6),wt:Math.round((z[1]+nrm()*z[1]*.06)*g),st:st||'',cs:{},s:[]};
  calc(p);W.pl[i]=p;return p}
function setNum(p,t){const used=new Set(t.r.map(i=>P(i).num)), n=NUMS[p.pos];if(p.num&&!used.has(p.num))return;
  for(let k=0;k<60;k++){const s=n.length>2&&R()<.5?2:0,x=ri(n[s],n[s+1]);if(!used.has(x)){p.num=x;return}}for(let x=1;x<100;x++)if(!used.has(x)){p.num=x;return}}
function join(p,t){leave(p);setNum(p,t);t.r.push(p.i);if(p.t!==t.i)delete p.p2;p.t=t.i;p.lv=t.lv;delete p.fr;delete p.pw;if(t.i===W.u?.t&&!p.c)meet(p)}
function leave(p){const t=T(p.t);if(t){t.r=t.r.filter(i=>i!==p.i);if(t.fr)t.fr=t.fr.filter(i=>i!==p.i);if(t.dc)for(const k in t.dc)t.dc[k]=t.dc[k].filter(i=>i!==p.i)}p.t=-1}
function meet(p){p.c=W.y;p.b=p.b||cl(34+nrm()*7+W.u.sk.culture*2,15,65);if(!p.town)p.town=homeTown(p)}
const homeTown=p=>p.town||(p.st&&STATES[p.st]?STATES[p.st].split(',')[Math.floor(hash(p.i,7)*32)]+', '+ABBR[p.st]:pick(Object.keys(STATES).flatMap(s=>STATES[s].split(',').slice(0,8).map(x=>x+', '+ABBR[s]))));
const coach=(r)=>({n:pick(FIRST)+' '+pick(LAST),r:Math.round(cl(r,15,95)),a:ri(33,60),y:ri(0,5),s:ri(0,1e6)});

// ---------- World creation ----------
function addTeam(lv,n,k,c,d,pr,conf,st){const t={i:W.tm.length,lv,n,k,c,d,pr,conf,st,r:[],w:0,l:0,pf:0,pa:0,cw:0,cl:0,elo:1500+(pr-55)*7,hc:coach(pr*.7+15+nrm()*8),oc:coach(pr*.6+15+nrm()*9),dc_:coach(pr*.6+15+nrm()*9),of:ri(0,OFFS.length-2),df:ri(0,DEFS.length-1),fo:70,fd:70,hist:[]};
    if(lv==='pro')t.of=pick([2,3,4,4,9,3,2]);if(lv==='pro')t.df=ri(0,DEFS.length-2);if(lv==='hs')t.of=ri(0,OFFS.length-1);if(t.n==='Navy'||t.n==='Army')t.of=7;W.tm.push(t);return t}
function stock(t,state){for(const pos in ROST[t.lv])for(let k=0;k<ROST[t.lv][pos];k++){
    const yr=t.lv==='pro'?1+Math.floor(R()*R()*11):ri(1,4);
    const pot=t.lv==='hs'?56.5+(t.pr-50)*.12+nrm()*11:t.lv==='col'?70.5+(t.pr-62)*.2+nrm()*5.5:(k<Math.ceil(ROST.pro[pos]*.55)?83:76)+nrm()*4.5;
    const p=mk(t.lv,pos,yr,pot,t.lv==='hs'?state:'');join(p,t);
    if(t.lv==='hs')p.town=t.n+', '+ABBR[state];
    if(t.lv==='pro'){p.ct=ri(1,4);if(p.yr>9)p.pot-=0}}}
// careers saved before every college was in: rename conferences and add the missing schools between seasons
function addColleges(){if(W.cv===2)return;W.cv=2;const old=W.tm.filter(t=>t.lv==='col'),nm_=[];for(const c of ['SEC','Big Ten','Big 12','ACC'])nm_.push(...COLS[c].split(';').slice(0,16).map(x=>x.split('|')[0]));nm_.push(...OLDG5);const at={};nm_.forEach((n,i)=>at[n]=old[i]);
  for(const cf in COLS)COLS[cf].split(';').forEach(s=>{const x=s.split('|'),t=at[x[0]];if(t){t.conf=cf;return}stock(addTeam('col',x[0],x[1],'#'+x[2],'#'+x[3],+x[4],cf,x[5]),W.state)});
  news('Every top-division college is now in the game, in its real conference.',{})}
function newWorld(o){
  W={v:1,cv:2,y:2026,w:1,ph:'season',nid:1,pl:{},tm:[],news:[],mail:[],u:null,hof:[],champs:[],ev:null,flags:{},state:o.state,sched:{},res:{},later:[],board:{},recs:[]};
  const add=addTeam;
  const nk=shuf([...HSNICK]),hl=STATES[o.state].split(',');hl.forEach((n,i)=>{const k=REALHS[n]?.k,j=nk.indexOf(k);if(j>=0)[nk[i],nk[j]]=[nk[j],nk[i]]});hl.forEach((n,i)=>{const c=hsCol(n,i);add('hs',n,nk[i%nk.length],c[0],c[1],hsPr(n),['North','South','East','West'][i%4]+' District',o.state)});
  for(const cf in COLS)COLS[cf].split(';').forEach(s=>{const x=s.split('|');add('col',x[0],x[1],'#'+x[2],'#'+x[3],+x[4],cf,x[5])});
  PROS.split(';').forEach((s,i)=>{const x=s.split('|');add('pro',x[0],x[1],'#'+x[2],'#'+x[3],Math.round(55+nrm()*10),PDIV[i>>2],'')});
  for(const t of W.tm)stock(t,o.state);
  W.u={n:o.name,role:o.role,t:o.team,rep:12+(o.role==='HC'?4:0),sk:{scheme:2,teach:2,recruit:2,culture:2,...o.sk},pts:0,off:o.off,def:o.def,gp:{run:0,deep:0,tempo:0,agg:0,feat:0,blitz:0,key:'bal',prac:'fund',user:1,star:0},sec:70,hist:[],titles:[],face:o.face,since:W.y,first:W.y,w:0,l:0};
  if(o.edit){const t=T(o.team);Object.assign(t,o.edit)}
  roster(myT()).forEach(p=>{p.c=0;meet(p)});
  myT().fo=myT().fd=45;setupProgram(myT());
  makeNational();startSeason(true)}
const makeNational=()=>{W.recs=[];const cnt={QB:.05,RB:.08,WR:.13,TE:.06,OL:.18,DL:.17,LB:.12,CB:.11,S:.08,K:.02};const st=Object.keys(STATES);
  for(const pos of POS)for(let k=0;k<Math.round(1000*cnt[pos]);k++){const p=mk('hs',pos,4,70.5+nrm()*7.2,pick(st));p.t=-2;p.rec=1;W.recs.push(p.i)}
  for(const pos of POS)for(let k=0;k<Math.round(500*cnt[pos]);k++){const p=mk('hs',pos,4,63+nrm()*4,pick(st));p.t=-2;p.rec=1;W.recs.push(p.i)}};

// ---------- Schedules ----------
const rr=(a)=>{a=[...a];if(a.length%2)return rr([...a,-1]).map(g=>g.filter(([x,y])=>x>=0&&y>=0));const n=a.length,o=[];for(let r=0;r<n-1;r++){const g=[];for(let i=0;i<n/2;i++){const x=a[i],y=a[n-1-i];g.push((r+i)%2?[x,y]:[y,x])}o.push(g);a.splice(1,0,a.pop())}return o};
function pairUp(ids,bad){for(let k=0;k<200;k++){const a=shuf([...ids]),g=[];let ok=1;while(a.length){const x=a.pop(),j=a.findIndex(y=>!bad(x,y));if(j<0){ok=0;break}g.push([x,a.splice(j,1)[0]])}if(ok)return g}const a=shuf([...ids]),g=[];while(a.length)g.push([a.pop(),a.pop()]);return g}
const LAST_REG={hs:10,col:12,pro:17}, END={hs:14,col:17,pro:21};
function makeSched(){const S={};for(let w=1;w<=21;w++)S[w]=[];const put=(w,g,o={})=>g.forEach(([h,a])=>S[w].push({h,a,...o}));
  const by=(lv)=>{const m={};W.tm.filter(t=>t.lv===lv).forEach(t=>(m[t.conf]=m[t.conf]||[]).push(t.i));return m};
  const met=new Set(),key=(x,y)=>x<y?x+'-'+y:y+'-'+x,mark=g=>g.forEach(([x,y])=>met.add(key(x,y)));
  const H=by('hs'),hid=Object.values(H).flat();for(let w=1;w<=3;w++){const g=pairUp(hid,(x,y)=>T(x).conf===T(y).conf||met.has(key(x,y)));mark(g);put(w,g)}
  for(const c in H)shuf(rr(shuf(H[c]))).forEach((g,i)=>put(4+i,g,{c:1}));
  const cbad=(x,y)=>(T(x).conf===T(y).conf&&T(x).conf!=='Independent')||met.has(key(x,y));
  const C=by('col'),cid=Object.values(C).flat();for(let w=1;w<=3;w++){const g=pairUp(cid,cbad);mark(g);put(w,g)}
  let best=null;for(let k=0;k<40&&(!best||best.n>4);k++){const q={n:0,w:{}},seen_=new Set(met);for(let w=4;w<=12;w++)q.w[w]=[];
    for(const c in C)if(c!=='Independent'){const l=shuf(rr(shuf(C[c]))).slice(0,9),o=shuf([4,5,6,7,8,9,10,11,12]);l.forEach((g,i)=>q.w[o[i]].push(...g.map(x=>[...x,1])))}
    for(let w=4;w<=12;w++){const on=new Set(q.w[w].flatMap(g=>[g[0],g[1]]));for(const g of pairUp(cid.filter(i=>!on.has(i)),(x,y)=>(T(x).conf===T(y).conf&&T(x).conf!=='Independent')||seen_.has(key(x,y)))){if(seen_.has(key(...g))||(T(g[0]).conf===T(g[1]).conf&&T(g[0]).conf!=='Independent'))q.n++;seen_.add(key(...g));q.w[w].push(g)}}
    if(!best||q.n<best.n)best=q}
  for(const w in best.w)for(const [h,a,c] of best.w[w])S[w].push(c?{h,a,c:1}:{h,a});
  const D=by('pro'),pid=Object.values(D).flat(),wk=shuf([...Array(17)].map((_,i)=>i+1));const dv=wk.slice(0,6);
  for(const c in D){const q=rr(shuf(D[c]));[...q,...q.map(g=>g.map(([x,y])=>[y,x]))].forEach((g,i)=>put(dv[i],g,{c:1}))}
  wk.slice(6).forEach(w=>{const g=pairUp(pid,(x,y)=>T(x).conf===T(y).conf||met.has(key(x,y)));mark(g);put(w,g)});
  W.sched=S}
const rankOf=(lv,f)=>W.tm.filter(t=>t.lv===lv&&(!f||f(t))).sort((x,y)=>score(y)-score(x));
const score=t=>(t.w+1)/(t.w+t.l+2)*100+t.elo/14+(t.w*1.2);
const recSort=(a,b)=>(b.w/(b.w+b.l||1)-a.w/(a.w+a.l||1))||(b.elo-a.elo);
function postSeason(){ // called when advancing INTO week W.w
  const w=W.w,S=W.sched,po=(l,g,n,x={})=>g.forEach(([h,a])=>S[w].push({h,a,lv:l,po:n,...x}));const win=(pw,l,t)=>(S[pw]||[]).filter(g=>g.lv===l&&g.po&&(!t||g.br)&&g.s).map(g=>g.s[0]>g.s[1]?g.h:g.a);
  if(w===11){const ch=[...new Set(W.tm.filter(t=>t.lv==='hs').map(t=>t.conf))].map(c=>W.tm.filter(t=>t.lv==='hs'&&t.conf===c).sort((a,b)=>b.cw-a.cw||recSort(a,b)).slice(0,4)).flat().sort(recSort);W.hsf=ch.map(t=>t.i);po('hs',[0,7,3,4,1,6,2,5].map(k=>[ch[k].i,ch[15-k].i]),'First round')}
  const HN={12:'Quarterfinal',13:'Semifinal',14:'State championship'};
  if(HN[w]){const a=win(w-1,'hs'),g=[];for(let i=0;i<a.length;i+=2)g.push([a[i],a[i+1]]);po('hs',g,HN[w])}
  const cs=[...new Set(W.tm.filter(t=>t.lv==='col'&&t.conf!=='Independent').map(t=>t.conf))];
  if(w===13)po('col',cs.map(c=>W.tm.filter(t=>t.conf===c).sort((a,b)=>(b.cw-b.cl)-(a.cw-a.cl)||score(b)-score(a)).slice(0,2).map(t=>t.i)),'Conference championship');
  if(w===14){const ch=win(13,'col');ch.forEach(i=>{T(i).cc=W.y});const f=ch.sort((a,b)=>score(T(b))-score(T(a))).slice(0,5);for(const t of rankOf('col'))if(f.length<12&&!f.includes(t.i))f.push(t.i);const s=f.map(T).sort((a,b)=>score(b)-score(a)).map(t=>t.i);W.cfp=s;
    po('col',[[7,8],[4,11],[6,9],[5,10]].map(([a,b])=>[s[a],s[b]]),'Playoff first round',{br:1})}
  if(w===15){const a=win(14,'col',1),s=W.cfp;po('col',[[s[0],a[0]],[s[3],a[1]],[s[1],a[2]],[s[2],a[3]]],'Playoff quarterfinal',{br:1});
    const b=rankOf('col',t=>t.w>=6&&!s.includes(t.i)).slice(0,68),bn=shuf([...BOWLS]);for(let i=0;i+1<b.length;i+=2)po('col',[[b[i].i,b[i+1].i]],bn[(i/2)%bn.length]+' Bowl')}
  if(w===16){const a=win(15,'col',1);po('col',[[a[0],a[1]],[a[2],a[3]]],'Playoff semifinal',{br:1})}
  if(w===17){const a=win(16,'col',1);po('col',[a],'National championship',{br:1})}
  const cf=c=>W.tm.filter(t=>t.lv==='pro'&&t.conf.startsWith(c));
  const seeds=c=>{const d=[...new Set(cf(c).map(t=>t.conf))].map(k=>cf(c).filter(t=>t.conf===k).sort(recSort)[0]).sort(recSort);return [...d,...cf(c).filter(t=>!d.includes(t)).sort(recSort).slice(0,3)].map(t=>t.i)};
  if(w===18){W.ps=[seeds('American'),seeds('National')];for(const s of W.ps)po('pro',[[s[1],s[6]],[s[2],s[5]],[s[3],s[4]]],'Wild card')}
  if(w===19||w===20){const a=win(w-1,'pro');for(const s of W.ps){const q=s.filter((x,i)=>a.includes(x)||(w===19&&i===0));if(w===19)po('pro',[[q[0],q[3]],[q[1],q[2]]],'Divisional round');else po('pro',[[q[0],q[1]]],'Conference championship')}}
  if(w===21)po('pro',[win(20,'pro')],'Pro championship')}

// ---------- Units, fit ----------
const depth=(t,pos)=>{const l=roster(t).filter(p=>p.pos===pos),o=t.dc?.[pos]||[];if(t.i===W.u?.t)for(const p of roster(t))if(p.p2===pos)l.push(as(p,pos));return l.sort((a,b)=>{const x=o.indexOf(a.i),y=o.indexOf(b.i);if(x>=0||y>=0)return (x<0?99:x)-(y<0?99:y);return b.o-a.o})};
const healthy=(t,pos)=>{const l=depth(t,pos);const o=p=>p.inj||p.hf;return [...l.filter(p=>!o(p)),...l.filter(p=>!p.inj&&p.hf),...l.filter(p=>p.inj)]};
const osch=t=>t.i===W.u?.t&&runs('off')?W.u.off:OFFS[t.of], dsch=t=>t.i===W.u?.t&&runs('def')?W.u.def:DEFS[t.df];
function units(t,late){const mt=t.i===W.u?.t,pg=prog(t),us={o:new Set(),d:new Set()},o=osch(t),d=dsch(t),m=(l,k)=>avg(l.map(p=>(p.a[k]*.7+p.o*.3)*(p.inj?.8:1)+(pg?(knV(p)-50)*.04:0)));
  const g=(pos,n)=>{if(!mt)return healthy(t,pos).slice(0,n);const S=pos==='K'?new Set():us[OFFP.includes(pos)?'o':'d'];let l=healthy(t,pos).filter(p=>!S.has(p.i));const ok=l.filter(p=>!p.inj&&!p.hf).length;if(ok<n&&(pg||l.length<n))l=[...l.slice(0,ok),...borrow(t,pos,n-ok,S),...l.slice(ok)];l=l.slice(0,n);l.forEach(p=>S.add(p.i));return l};
  const u={t,o,d,qb:g('QB',1)[0],rb:g('RB',Math.max(2,o.p[0])),wr:g('WR',Math.max(2,o.p[1])),te:g('TE',Math.max(1,o.p[2])),ol:g('OL',5),dl:g('DL',d.p[0]),lb:g('LB',d.p[1]),cb:g('CB',d.p[2]),s:g('S',d.p[3]),k:g('K',1)[0]};
  u.rblk=m(u.ol,3)*.5+m(u.ol,1)*.35+m(u.te,2)*.15;u.pblk=m(u.ol,2)*.75+m(u.ol,0)*.25;
  u.rstop=m(u.dl,3)*.45+m(u.lb,2)*.35+m(u.dl,1)*.12+m(u.s,2)*.08;u.rush=m(u.dl,2)*.7+m(u.lb,0)*.3;
  u.cov=m(u.cb,2)*.55+m(u.s,3)*.25+m(u.lb,3)*.2;u.ball=m(u.cb,3);u.dspd=m([...u.cb,...u.s],0);
  const uu=t.i===W.u?.t, sk=W.u?W.u.sk:{};
  u.eo=(uu&&runs('off')?48+sk.scheme*4.5:t.oc.r)/12+(t.fo-60)/14; u.ed=(uu&&runs('def')?48+sk.scheme*4.5:t.dc_.r)/12+(t.fd-60)/14;
  if(uu){const b=avg(roster(t).map(p=>p.b||40));u.eo+=(b-45)/16;u.ed+=(b-45)/16}
  u.tw=[...us.o].filter(i=>us.d.has(i)).length;if(u.tw){const x=u.tw*(late?TWL:TWE);u.eo-=x;u.ed-=x}
  u.gp=uu?W.u.gp:{run:0,deep:0,tempo:0,agg:t.hc.s%100/50-1,feat:0,blitz:0,key:'bal'};
  return u}
function fit(t,s){ // 0-100 how well this roster suits a scheme, against that level's norm
  const base={hs:41,col:67,pro:82}[t.lv],st=(pos,n)=>healthy(t,pos).slice(0,n),m=(l,k)=>avg(l.map(p=>p.a[k]))||base-15;
  if(s.p.length===3){const q=st('QB',1),run=m(st('OL',5),3)*.55+m(st('RB',s.p[0]),2)*.45,pas=m(q,2)*.4+m(st('WR',Math.max(1,s.p[1])),2)*.35+m(st('OL',5),2)*.25,qr=m(q,0),dp=m(q,1)*.5+m(st('WR',2),0)*.5;
    const te=s.p[2]?m(st('TE',s.p[2]),2):base;const v=run*s.run*(1-s.qb*.6)+qr*s.run*s.qb*.6+(pas*(1-s.deep)+dp*s.deep)*(1-s.run);return Math.round(cl(55+(v*.92+te*.08-base)*2.4,5,99))}
  const v=m(st('DL',s.p[0]),2)*s.p[0]+m(st('LB',s.p[1]),2)*s.p[1]+m(st('CB',s.p[2]),2)*s.p[2]*(1+s.man*.5)+m(st('S',s.p[3]),3)*s.p[3];return Math.round(cl(55+(v/(sum(s.p)+s.p[2]*s.man*.5)-base)*2.6,5,99))}

// ---------- The game engine: step() returns one play ----------
const st_=(p,k,n=1)=>{p.cs[k]=(p.cs[k]||0)+n};
class Game{
  constructor(g){this.g=g;const h=T(g.h),a=T(g.a);this.lv=h.lv;this.T=[units(h),units(a)];this.sc=[0,0];this.q=1;this.ql=this.lv==='hs'?720:900;this.c=this.ql;this.box={};this.ts=[{yd:0,ps:0,ru:0,to:0,fd:0},{yd:0,ps:0,ru:0,to:0,fd:0}];
    this.first=R()<.5?0:1;this.off=this.first;this.log=[];this.done=false;this.qs=[[0,0]];this.calls=[null,null];this.side=0;this.hs=[{l:[],n:{}},{l:[],n:{}}];this.drv={n:0,y:0};this.kick();
    for(const u of this.T)for(const i of new Set([u.qb,...u.rb,...u.wr,...u.te,...u.ol,...u.dl,...u.lb,...u.cb,...u.s,u.k].map(p=>p?.i)))if(P(i))st_(P(i),'g');this.home=.8;this.base={hs:.51,col:.575,pro:.605}[this.lv]}
  b(p,k,n=1){st_(p,k,n);const x=this.box[p.i]=this.box[p.i]||{};x[k]=(x[k]||0)+n}
  kick(){this.yl=cl(Math.round(25+nrm()*4+(R()<.08?20:0)),8,60);this.dn=1;this.di=10;this.drv={n:0,y:0,s:this.yl}}
  add(s,n){this.sc[s]+=n;this.qs[this.qs.length-1][s]+=n}
  flip(yl){this.off=1-this.off;this.yl=cl(Math.round(yl),1,99);this.dn=1;this.di=Math.min(10,100-this.yl);this.drv={n:0,y:0,s:this.yl}}
  fgp(d){const k=this.T[this.off].k;return cl(1.18-(d-18)*.019+((k.a[1]*.5+k.a[2]*.5)-({hs:44,col:67,pro:82}[this.lv]))/95-(this.lv==='hs'?.13:0),.02,.99)}
  want4(){const u=this.T[this.off],d=117-this.yl,m=this.sc[this.off]-this.sc[1-this.off],late=this.q>=4&&this.c<300;
    if(late&&m<0){if(m>=-3&&d<=48)return 'fg';if(this.c<200||m<-8||this.yl>55)return 'go'}
    const ag=u.gp.agg*2.2+(u.o.run>.7?1:0);if(this.yl>=99&&this.di<=1&&ag>.4)return 'go';if(d<=(this.lv==='hs'?40:this.lv==='col'?48:54)&&this.fgp(d)>.45&&!(this.di<=1&&ag>1.2))return 'fg';
    if(this.yl>50&&this.di<=1+ag)return 'go';if(this.yl>60&&this.di<=3+ag)return 'go';if(d<=(this.lv==='hs'?46:58)&&this.fgp(d)>.4)return 'fg';return 'punt'}
  setPlay(k){const F=formOf(this.T[this.off].o),w=[1,-1].filter(d=>works(k,F,d));if(!w.length)return this.choose(isRunP(k)?1:0);return {k,F,side:w.includes(this.side)?this.side:pick(w)}}
  choose(rp){const O=this.T[this.off],o=O.o,F=formOf(o),B=o.book.filter(([k,w])=>w>0&&usable(k,F)),run=R()<rp,ft=O.gp.feat,by=c=>B.filter(([k])=>PLAYS[k].c===c&&(!PLAYS[k].short||this.di<=1)),W_=l=>sum(l.map(x=>x[1]));let c;
    if(run){const q=by('qbrun'),a=by('inside'),b=by('outside');c=q.length&&R()<(o.qb+(this.di<=1?.12:0))?'qbrun':R()<W_(a)*(this.di<=2?2:1)/((W_(a)*(this.di<=2?2:1)+W_(b))||1)?'inside':'outside'}
    else{const dp=cl(o.deep*.42+O.gp.deep*.12+(this.di>12?.08:0),.05,.6),r=R();c=r<.1?'screen':r<.1+dp?'deep':r<.4+dp?'mid':'short'}
    let l=by(c);if(!l.length)l=B.filter(([k])=>isRunP(k)===run&&!PLAYS[k].short);if(!l.length)l=Object.keys(PLAYS).filter(k=>isRunP(k)===run&&!PLAYS[k].short&&usable(k,F)).map(k=>[k,1]);
    const L=lineup(O),H=this.hs[this.off];const k=wpick(l,([k,w])=>{const p=PLAYS[k],s=ft&&p.who?whoIs(p,F,1):0;return w*w*(s&&L[s]?.p.i===ft?2:1)*(p.off&&(H.n[p.off]||0)<2?.35:1)*(H.l[H.l.length-1]===k?.5:1)})[0];return this.setPlay(k)}
  is4(){return !this.done&&this.dn===4}
  step(force){ // force: 'go','fg','punt' or a play call
    if(this.done)return null;const O=this.T[this.off],D=this.T[1-this.off],s=this.off,ev={off:s,yl:this.yl,dn:this.dn,di:this.di,q:this.q,c:this.c,yd:0,big:0,x:'',form:O.o,dform:D.d};
    let four=this.dn===4?(['go','fg','punt'].includes(force)?force:this.want4()):null;if(['go','fg','punt'].includes(force))force=null;
    if(!force)force=this.calls[s];const dc=this.calls[1-s];this.calls=[null,null];let t=0;
    if(four==='punt'){const n=cl(Math.round((this.lv==='hs'?33:this.lv==='col'?39:42)+nrm()*7),15,65),to=this.yl+n;ev.k='punt';ev.p=O.k;ev.yd=Math.min(n,99-this.yl);ev.x=`${O.k.ln} punts ${ev.yd} yards`;t=12;
      if(R()<.012){const r=pick([...D.wr,...D.cb]);ev.x+=`, and ${nm(r)} takes it all the way back. Touchdown.`;ev.ret=r;ev.td=1;ev.big=3;this.off=1-s;this.add(this.off,7);this.b(r,'xt');this.off=1-this.off;this.flip(25);this.off=1-s;this.off=s;this.kick();}
      else this.flip(to>=100?80:100-to),this.yl=to>=100?20:this.yl;return this.fin(ev,t)}
    if(four==='fg'){const d=117-this.yl,ok=R()<this.fgp(d);ev.k='fg';ev.p=O.k;ev.dist=d;ev.ok=ok;this.b(O.k,'fa');t=6;if(ok){this.b(O.k,'fm');this.add(s,3)}
      ev.x=ok?`${nm(O.k)} is good from ${d} yards`:`${nm(O.k)} misses from ${d} yards`;ev.big=this.q>=4&&Math.abs(this.sc[0]-this.sc[1])<=6?2:1;const y=this.yl;if(ok){this.off=1-s;this.kick()}else this.flip(100-Math.max(20,Math.min(80,y-7)));return this.fin(ev,t)}
    // --- normal snap
    const m=this.sc[s]-this.sc[1-s],late=this.q>=4&&this.c<420;let rp=O.o.run+O.gp.run*.22;const tend=rp;
    if(this.dn===3&&this.di>=7)rp*=.35;else if(this.dn===2&&this.di>=9)rp*=.8;else if(this.di<=2)rp=rp*.6+.42;if(late&&m<0)rp*=m<-8?.3:.55;if(late&&m>0)rp=rp*.5+.45;if(this.q===2&&this.c<70)rp*=.4;rp=cl(rp,.04,.96);
    const PC=PLAYS[force]?this.setPlay(force):this.choose(rp);const {k:key,side,F}=PC,PL=PLAYS[key],call=PL.c,L=lineup(O,R()<.27);ev.play=key;ev.side=side;ev.line=L;ev.fo=F;
    const H=this.hs[s],rep=Math.max(0,H.l.slice(-7).filter(x=>x===key).length-1)*.3,setup=PL.off||PL.pa?cl((H.n[PL.off||PL.pa]||0)*.15,0,.75)-.22:0,edge=(PL.m||0)+setup-rep;if(PL.off)H.n[PL.off]=(H.n[PL.off]||0)*.35;H.l.push(key);
    const tg=PL.sets||(PL.rt?'pass':'');for(const x of new Set([tg,PL.rt?'':'run']))if(x)H.n[x]=(H.n[x]||0)+1;
    const isRun=['inside','outside','qbrun'].includes(call);
    // defence: emphasis and pressure
    let box=D.d.box+({run:.6,pass:-.6,bal:0}[D.gp.key]);let bl=D.d.blitz*.7+D.gp.blitz*.18;if(dc==='box')box+=.7;if(dc==='drop'){box-=.5;bl=0}if(dc==='blitz')bl=1;
    if(!D.gp.user)box+=(tend-.5)*.9; const guess=(tend>.62?(isRun?-.35:.5):tend<.35?(isRun?.5:-.3):0);
    const blitz=R()<bl;const home=s===0?this.home:-this.home*.4;const star=D.gp.star;
    if(isRun){const cs=whoIs(PL,F,side),c=L[cs].p;ev.cs=cs;ev.k='run';ev.p=c;ev.call=call;ev.dir=side;
      const pw=call==='inside',cr=pw?c.a[1]*.45+c.a[c.pos==='QB'?0:2]*.55:c.a[0]*.6+c.a[c.pos==='QB'?0:2]*.4;const d=(O.rblk*.58+cr*.42-D.rstop)/10+(O.eo-D.ed)*.22+home*.25-box*.85+guess+(blitz?(R()<.5?-1.1:1.2):0)+(c.i===star?-.9:0);
      let y=(pw?4:4.4)+(O.t.lv==='hs'?.6:0)+d*.95+edge+nrm()*Math.max(.8,(pw?2.3:3.5)+(PL.v||0));if(R()<cl(.055+(PL.b||0)+edge*.012+d*.017+(c.a[0]-D.dspd)/330+(blitz?.02:0),.008,.3))y+=4-Math.log(1-R())*(9+cl((c.a[0]-D.dspd)*.35,-4,9));
      y=Math.round(cl(y,-6,100));if(this.yl+y>=100)y=100-this.yl;if(this.yl+y<=0)y=1-this.yl;ev.yd=y;this.b(c,'ra');this.b(c,'ry',y);const tk=y<5?wpick([...D.dl,...D.lb],p=>Math.pow(p.o,3)*(p.pos==='LB'?1.7:1)):wpick([...D.lb,...D.s,...D.cb],p=>Math.pow(p.o,3)*(p.pos==='LB'?1.6:p.pos==='S'?1.3:.8));ev.tk=tk;
      if(this.yl+y<100){this.b(tk,'tk');if(R()<.0105*(c.tr===4?1.3:1)){ev.fum=1}}
      ev.x=`${c.ln} on the ${PL.n} ${y>0?'for '+y:y===0?'for no gain':'for a loss of '+-y}`;t=y>=0?ri(24,38):ri(26,36)}
    else{const q=O.qb;ev.k='pass';ev.qb=q;ev.call=call;const act=O.o.run>.6&&this.di<=10?.055:0;
      const pr=cl(.23+(D.rush-O.pblk)/105+(blitz?.17:0)+(D.ed-O.eo)*.012-(call==='screen'||call==='short'?.09:0)-(O.o.gun?.02:0)-act*.5+(dc==='drop'?-.12:0),.05,.75),press=R()<pr;
      if(press&&R()<cl(.31-(q.a[0]-60)/260-(q.a[3]-{hs:41,col:67,pro:82}[this.lv])/240,.1,.5)){let y=-ri(4,9);if(this.yl+y<1)y=1-this.yl;const k=wpick([...D.dl,...D.lb],p=>Math.pow(p.a[p.pos==='DL'?2:0],3)*(p.pos==='LB'?(blitz?1.2:.35):1));ev.k='sack';ev.p=q;ev.yd=y;ev.tk=k;this.b(k,'sk');this.b(k,'tk');this.b(q,'ra');this.b(q,'ry',y);ev.x=`${k.ln} sacks ${q.ln} for a loss of ${-y}`;ev.big=1;if(R()<.09)ev.fum=1;t=ri(26,36)}
      else if((press&&R()<cl((q.a[0]-45)/70,0,.6))){let y=Math.round(cl(3+nrm()*4+(q.a[0]-D.dspd)/9+(R()<.08?14:0),-3,60));if(this.yl+y>=100)y=100-this.yl;if(this.yl+y<1)y=1-this.yl;ev.k='run';ev.scr=1;ev.call='qbrun';ev.dir=R()<.5?-1:1;ev.p=q;ev.yd=y;ev.tk=pick([...D.lb,...D.s]);this.b(q,'ra');this.b(q,'ry',y);if(this.yl+y<100)this.b(ev.tk,'tk');ev.x=`${q.ln} scrambles for ${y}`;t=ri(24,36)}
      else{const el=elig(PL,F,side).filter(([q])=>L[q]);const [ts,rt]=wpick(el,([q,w],i)=>{const p=L[q].p,o=[...O.wr].indexOf(p);return Math.pow((p.a[2]+p.a[3]+p.a[0])/3,2.6)*(p.pos==='RB'?.85:p.pos==='TE'?.95:1.2-Math.max(0,o)*.07)*Math.exp(-Math.abs(RD[w]-CD[call])/5.5)*(p.i===O.gp.feat?1.9:1)*(p.i===star?.6:1)*(p.inj?.2:1)});const r=L[ts].p;ev.p=r;ev.ts=ts;ev.rt=rt;
        const air={screen:-1,short:5,mid:12,deep:27}[call]+Math.round(nrm()*(call==='deep'?6:2)),ac=(call==='deep'?q.a[1]*.55+q.a[2]*.45:q.a[2]*.75+q.a[4]*.25),d=(ac*.5+(r.a[2]*.5+r.a[3]*.5)*.5-D.cov);
        let cp=this.base+{screen:.2,short:.11,mid:-.03,deep:-.23}[call]+d/92+(O.eo-D.ed)*.014+home*.01-(press?.17:0)+(blitz&&!press?.09:0)+box*.055-guess*-.08*(tend>.62?1:.4)+act+cl(edge*.075,-.09,.09)+(r.i===star?-.12:0)-(dc==='drop'?.07:0);cp=cl(cp,.08,.93);
        ev.air=Math.min(air,108-this.yl);this.b(q,'pa');this.b(r,'tg');t=6;
        if(R()<cp){let y=air+Math.max(0,-Math.log(1-R())*({screen:5.6,short:2.8,mid:2.8,deep:3.6}[call]+cl((r.a[0]-D.dspd)*.13,-2,5)));if(R()<.035+cl((r.a[0]-D.dspd)/500,-.02,.05)+box*.012)y+=rnd(10,45);y=Math.round(y);if(this.yl+y>=100)y=100-this.yl;if(this.yl+y<1)y=1-this.yl;ev.air=Math.min(ev.air,y+(y+this.yl>=100?8:0));ev.cmp=1;ev.yd=y;
          this.b(q,'pc');this.b(q,'py',y);this.b(r,'rc');this.b(r,'cy',y);ev.tk=y<8?wpick([...D.lb,...D.cb],p=>p.o):pick([...D.cb,...D.s]);if(this.yl+y<100){this.b(ev.tk,'tk');if(R()<.007)ev.fum=1}
          ev.x=`${PL.n}: ${q.ln} ${call==='deep'?'goes deep to':'to'} ${r.ln} for ${y}`;t=ri(22,36)}
        else{const ip=cl(.052+(call==='deep'?.035:call==='mid'?.012:-.01)-d/420+(press?.04:0)+(D.ball-{hs:41,col:67,pro:82}[this.lv])/520,.01,.22);const df=wpick([...D.cb,...D.s,...D.lb],p=>Math.pow(p.a[3],3)*(p.pos==='LB'?.35:1));ev.df=df;
          if(R()<ip){ev.int=1;ev.big=2;this.b(q,'pi');this.b(df,'in');this.ts[s].to++;let sp=100-(this.yl+ev.air)+Math.round(Math.max(0,-Math.log(1-R())*9));ev.x=`${q.ln} is picked off by ${nm(df)}`;if(sp>=100||R()<.06){ev.x+=', who returns it for a touchdown';ev.td=1;ev.big=3;ev.ptd=1;this.add(1-s,7);this.b(df,'xt');this.kick()}else this.flip(sp<=0?20:sp);return this.fin(ev,ri(8,14))}
          if(R()<.4)this.b(df,'pd');ev.x=`${PL.n}: ${q.ln} ${pick(['misses','throws incomplete to','can\'t connect with','overthrows'])} ${r.ln}`}}}
    if(O.t.i===W.u?.t&&runs('off')&&W.flags){const q=(W.u.ps=W.u.ps||{})[key]=W.u.ps[key]||[0,0,0];q[0]++;q[1]+=ev.yd;if(this.yl+ev.yd>=100)q[2]++}
    this.ts[s].yd+=ev.yd;this.ts[s][ev.k==='pass'||ev.k==='sack'?'ps':'ru']+=ev.yd;this.drv.n++;this.drv.y+=ev.yd;
    if(t>20)t+=4;t-=((O.o.tempo+O.gp.tempo*.35)-.4)*11;if(late&&m<0)t*=.62;if(late&&m>0)t*=1.2;t=Math.max(5,t);
    if(ev.p&&R()<.0021*(this.lv==='hs'?.8:1)){this.hurt(ev.p,ev)}else if(ev.tk&&R()<.0014)this.hurt(ev.tk,ev);
    if(ev.fum){ev.big=2;this.ts[s].to++;this.b(ev.p,'fl');if(ev.tk)this.b(ev.tk,'ff');ev.x+=`. Fumble, ${D.t.n} ball`;this.flip(100-(this.yl+ev.yd));return this.fin(ev,t)}
    if(ev.yd>=20)ev.big=Math.max(ev.big,ev.yd>=35?2:1);this.yl+=ev.yd;
    if(this.yl>=100){ev.td=1;ev.big=3;ev.x+='. Touchdown';if(ev.k==='pass'){this.b(ev.qb,'pt');this.b(ev.p,'ct')}else this.b(ev.p,'rt');this.add(s,6);const m2=this.sc[s]-this.sc[1-s];
      const two=this.q>=4&&(m2===-2||m2===-5||m2===1||m2===-1&&this.c<60);if(two){const ok=R()<.44;ev.x+=ok?'. Two-point try is good':'. Two-point try fails';if(ok)this.add(s,2)}else if(R()<(this.lv==='hs'?.9:.965))this.add(s,1);else ev.x+='. Extra point missed';
      if(this.q<=4){this.off=1-s;this.kick()}return this.fin(ev,t)}
    this.di-=ev.yd;if(this.di<=0){this.dn=1;this.di=Math.min(10,100-this.yl);ev.fd=1;this.ts[s].fd++}else{this.dn++;if(this.dn>4){ev.x+='. Turnover on downs';ev.big=Math.max(ev.big,2);ev.tod=1;this.flip(100-this.yl)}}
    if(ev.dn===4)ev.big=Math.max(ev.big,2);return this.fin(ev,t)}
  hurt(p,ev){p=P(p.i);if(p.inj)return;const w=R()<.55?ri(1,2):R()<.8?ri(3,6):ri(8,24);p.inj=w;p.it=pick(w<3?['ankle sprain','bruised shoulder','stinger','tight hamstring']:w<8?['high ankle sprain','sprained knee','broken hand','pulled hamstring']:['torn ACL','broken leg','torn Achilles','shoulder surgery']);ev.hurt=p;ev.x+=`. ${p.ln} is down on the field`;ev.big=Math.max(ev.big,1);
    for(const u of this.T)if(u.t.i===p.t){const g=u.gp;const n=units(u.t,this.q>2);n.gp=g;Object.assign(u,n)}}
  fin(ev,t){this.c-=t;ev.sc=[...this.sc];ev.q=ev.q;const late=ev.q>=4&&ev.c<150&&Math.abs(this.sc[0]-this.sc[1])<=8;if(late&&ev.yd>=8)ev.big=Math.max(ev.big,2);this.log.push(ev);
    if(this.q>4){if(ev.td||ev.fum||ev.int||ev.tod||ev.k==='fg'||ev.k==='punt'){this.otn++;if(this.otn%2===0&&this.sc[0]!==this.sc[1])this.done=true;else{this.off=this.otn%2?1-this.ot0:this.ot0;this.yl=75;this.dn=1;this.di=10;if(this.otn>10&&this.sc[0]===this.sc[1])this.add(R()<.5?0:1,2),this.done=true}}return ev}
    if(this.c<=0){if(this.q===2){this.off=1-this.first;this.kick();ev.half=1;for(const u of this.T){const l=roster(u.t).filter(p=>p.hf);if(l.length||u.tw){l.forEach(p=>delete p.hf);const g=u.gp;Object.assign(u,units(u.t,1));u.gp=g}}}
      if(this.q===4){if(this.sc[0]===this.sc[1]){this.q=5;this.c=0;this.ot0=R()<.5?0:1;this.otn=0;this.off=this.ot0;this.yl=75;this.dn=1;this.di=10;this.qs.push([0,0]);ev.ot=1}else this.done=true}
      else{this.q++;this.c=this.ql;this.qs.push([0,0])}}
    return ev}
  run(){let n=0;while(!this.done&&n++<600)this.step();if(!this.done){if(this.sc[0]===this.sc[1])this.sc[0]++;this.done=true}return this}
}
const statLine=(x)=>{const o=[];if(x.pa)o.push(`${x.pc||0}/${x.pa}, ${x.py||0} yds, ${x.pt||0} TD${x.pi?', '+x.pi+' INT':''}`);if(x.ra)o.push(`${x.ra} car, ${x.ry||0} yds${x.rt?', '+x.rt+' TD':''}`);if(x.rc)o.push(`${x.rc} rec, ${x.cy||0} yds${x.ct?', '+x.ct+' TD':''}`);
  const d=[];if(x.tk)d.push(x.tk+' tkl');if(x.sk)d.push(x.sk+' sack'+(x.sk>1?'s':''));if(x.in)d.push(x.in+' INT');if(x.ff)d.push(x.ff+' FF');if(d.length)o.push(d.join(', '));if(x.fa)o.push(`${x.fm||0}/${x.fa} FG`);return o.join(' · ')};
const impact=x=>(x.py||0)*.04+(x.pt||0)*4-(x.pi||0)*2.5+(x.ry||0)*.1+(x.rt||0)*6+(x.cy||0)*.1+(x.ct||0)*6+(x.tk||0)*.9+(x.sk||0)*4+(x.in||0)*6+(x.ff||0)*3+(x.fm||0)*2+(x.xt||0)*6-(x.fl||0)*2;

function finish(G){const g=G.g,h=T(g.h),a=T(g.a);g.s=[...G.sc];const hw=G.sc[0]>G.sc[1],w=hw?h:a,l=hw?a:h;w.w++;l.l++;if(g.c){w.cw++;l.cl++}h.pf+=G.sc[0];h.pa+=G.sc[1];a.pf+=G.sc[1];a.pa+=G.sc[0];
  const ex=1/(1+Math.pow(10,(l.elo-w.elo)/400)),k=28*Math.log(Math.abs(G.sc[0]-G.sc[1])+2)*(1-ex);w.elo+=k;l.elo-=k;
  const top=Object.entries(G.box).map(([i,x])=>[+i,impact(x)]).sort((x,y)=>y[1]-x[1]);g.top=top.slice(0,3).map(([i])=>[i,statLine(G.box[i])]);
  for(const [i,v] of top){const p=P(i);if(!p.c||v<14)continue;const x=G.box[i];p.hg=p.hg||0;if(v>p.hg||v>42){p.hg=Math.max(v,p.hg);const op=p.t===h.i?a:h;log(p,`${statLine(x)} ${p.t===w.i?'in a win over':'in a loss to'} ${op.n}`)}}
  G.top=top;return w}

// ---------- Season flow ----------
function startSeason(first){W.w=1;if(W.u)W.u.ps={};W.ph='season';for(const t of W.tm){t.w=t.l=t.pf=t.pa=t.cw=t.cl=0;t.elo=t.elo*.55+(1500+(t.pr-55)*7)*.45}
  W.flags={};W.ev=null;addColleges();makeSched();W.exp=expect();if(!first)news(`The ${W.y} season kicks off.`)}
const expect=()=>{const t=myT(),l=W.tm.filter(x=>x.lv===t.lv),s=x=>avg(roster(x).map(p=>p.o).sort((a,b)=>b-a).slice(0,24));const m=s(t),r=l.filter(x=>s(x)>m).length/l.length;const n=LAST_REG[t.lv];return Math.round(n*(.78-.55*r))};
const myGame=(w=W.w)=>(W.sched[w]||[]).find(g=>g.h===W.u.t||g.a===W.u.t);
function simOthers(){for(const g of W.sched[W.w])if(!g.s)finish(new Game(g).run())}
function endWeek(G){ // G = user's finished game, or null
  const u=W.u,t=myT();const mg=myGame();
  if(G&&mg){const won=(mg.s[0]>mg.s[1])===(mg.h===u.t);won?u.w++:u.l++;for(const p of roster(t)){const x=G.box[p.i];bond(p,(won?.5:-.15)+(x?.35:-.18*(p.yr>=3?1.4:.7)))}
    if(runs('off'))t.fo=cl(t.fo+(u.gp.prac==='install'?5:2.2),0,100);if(runs('def'))t.fd=cl(t.fd+(u.gp.prac==='install'?5:2.2),0,100);
    if(mg.po){news(`${tn(t)} ${won?'win':'lose'} ${/Bowl/.test(mg.po)?'':'the '}${lowPo(mg.po)}, ${Math.max(...mg.s)}–${Math.min(...mg.s)}.`,{me:1})}}
  if(t.lv!=='pro'||W.w<=17)practice(t);froshWeek();
  for(const g of W.sched[W.w]){if(!g.s)continue;const top=g.top?.[0];if(g.po&&/State championship|National championship|Pro championship/.test(g.po)){const w=g.s[0]>g.s[1]?g.h:g.a;champion(T(w),g)}
    else if(g!==mg&&top&&P(top[0])?.c&&R()<.5){const p=P(top[0]);news(`${nm(p)} (${T(p.t).n}): ${top[1]}.`,{p:p.i})}
    if(!g.po&&T(g.h).lv==='col'){const w=g.s[0]>g.s[1]?T(g.h):T(g.a),l=w.i===g.h?T(g.a):T(g.h);if(l.elo-w.elo>190)news(`Upset: ${w.n} beats ${l.n}, ${Math.max(...g.s)}–${Math.min(...g.s)}.`)}}
  for(const i in W.pl){const p=W.pl[i];delete p.hf;if(p.inj&&--p.inj<=0){const s=p.sus,w=p.it;delete p.inj;delete p.it;delete p.sus;if(mine(p))mail(p,nm(p),s?(/grades|paperwork/.test(w)?'I\'m eligible again, Coach. It won\'t happen twice.':/family|dad|personal/.test(w)?'I\'m back, Coach. Thank you for letting me be where I needed to be.':/protocol|healthy|sick/.test(w)?'The doctor signed off. I\'m good to go.':pick(['I served my time, Coach. I\'m ready to work.','Watching from the sideline was the worst part. It won\'t happen again.','I\'m back tomorrow, right? I\'ll be there early.'])):'Cleared to practice today, Coach. I\'m ready.')}}
  alumniTexts();recruitWeek();for(const l of W.later.filter(l=>l.y<W.y||(l.y===W.y&&l.w<=W.w)))runLater(l);W.later=W.later.filter(l=>!(l.y<W.y||(l.y===W.y&&l.w<=W.w)));
  W.w++;if(W.w>21){W.ev=null;W.ph='review';W.w=21;seasonEnd();return}
  postSeason();W.ev=myGame()?drawEvent():null}
function practice(t){const f=W.u.gp.prac,k=.05+W.u.sk.teach*.012;for(const p of roster(t)){if(!runs(sideOf(p))&&sideOf(p)!=='k')continue;const w=1+trait(p).w*.35;let g=0;if(f==='fund')g=k*1.3;else if(f==='young')g=p.yr<=2?k*2.6:0;else if(f==='star')g=p.i===W.u.gp.feat?k*7:k*.4;else if(f==='rest'){if(p.inj&&!p.sus&&R()<.3)p.inj=Math.max(1,p.inj-1);bond(p,.6);g=k*.3}else g=k*.4;
  if(g>0){const i=ri(0,5);p.a[i]=cl(p.a[i]+g*w*3*(p.o<p.pot?1:.35),10,99);calc(p)}}}
function champion(t,g){W.champs.unshift({y:W.y,lv:t.lv,t:t.i});const l={hs:'state',col:'national',pro:'pro'}[t.lv];news(`${tn(t)} win the ${l} championship.`,{big:1});
  for(const p of roster(t)){p.rings=p.rings||[];p.rings.push([W.y,t.lv]);if(p.c){log(p,`Won the ${l} championship with ${t.n}`);if(!mine(p)&&p.b>45)mail(p,nm(p),`We won it all, Coach. ${memo(p)}I wanted you to hear it from me.`)}}
  if(t.i===W.u.t){W.u.titles.push([W.y,t.lv,t.n,W.u.role]);W.flags.title=1;roster(t).forEach(p=>bond(p,9))}}
const memo=p=>p.mem?.length?`I still think about ${pick(p.mem)}. `:'';
function alumniTexts(){const a=Object.values(W.pl).filter(p=>p.c&&!mine(p)&&(p.b||0)>42);let n=0;for(const p of shuf(a)){if(n>=2)break;
  if(p.life&&R()<.012){const x=pick(LIVES2);p.life2=x;log(p,cap(x));mail(p,nm(p),`${pick(['Been meaning to write.','Hope you\'re well, Coach.','Long time, Coach.'])} ${memo(p)}${lifeSelf(x)}`);n++;continue}
  if(p.t<0)continue;const g=W.sched[W.w].find(g=>g.s&&(g.h===p.t||g.a===p.t));if(!g)continue;const me=g.top?.find(x=>x[0]===p.i),won=(g.s[0]>g.s[1])===(g.h===p.t),op=T(g.h===p.t?g.a:g.h);
  if(me&&R()<.5){mail(p,nm(p),pick([`Did you catch the ${op.n} game? ${me[1]}. ${memo(p)}`,`${me[1]} today. ${won?'Got the win too.':'Wish it had been enough.'} ${memo(p)}`,`They gave me the game ball after ${op.n}. ${memo(p)}Mailing it to you.`]));n++}
  else if(p.inj>7&&!p.told){p.told=1;mail(p,nm(p),`${cap(p.it)}. Out a long time. ${memo(p)}Could use a call if you get a minute.`,{call:1});n++}
  else if(R()<.006){mail(p,nm(p),pick([`Buried on the depth chart right now, but I remember what you said about being ready. ${memo(p)}`,`Coaches up here run half the stuff we ran. Told them where I learned it.`,`Watched your score come across the ticker. ${memo(p)}Go get them.`]));n++}}}
const lowPo=x=>/Bowl/.test(x)?'the '+x:x.toLowerCase();
const cap=s=>s[0].toUpperCase()+s.slice(1);
const lifeSelf=x=>({'just bought':'I just bought my first house.','got married':'I\'m getting married, and there\'s a seat saved for you.','had a baby':'We had a baby girl.','is coaching':'I\'m coaching peewee now, and running your old practice plan.','opened his':'I opened my own shop.','made sergeant':'Made sergeant last month.','is teaching':'I\'m teaching history at the middle school now.','brought his':'Brought my son to a game last week and told him all about you.','ran his':'I ran my first marathon.','is a':'They made me crew chief.','graduated last':'I graduated last week. First in my family.','named his':'We had a boy. Named him after a teammate from your team.'})[Object.keys({'just bought':1,'got married':1,'had a baby':1,'is coaching':1,'opened his':1,'made sergeant':1,'is teaching':1,'brought his':1,'ran his':1,'is a':1,'graduated last':1,'named his':1}).find(k=>x.startsWith(k))]||cap(x)+'.';

// ---------- Recruiting (college jobs) ----------
const recPool=()=>[...W.recs.map(P),...W.tm.filter(t=>t.lv==='hs').flatMap(t=>roster(t).filter(p=>p.yr===4))];
const hours=()=>W.u.role==='HC'?10:7;
const pull=(p,t)=>t.pr*.5+(p.st&&ABBR[p.st]===t.st?9:0)+(hash(p.i,t.i+20)-.5)*26;
const chance=(p,t=myT())=>{const b=W.board[p.i]||{i:0};const v=pull(p,t)+b.i+(p.c?(p.b-35)*.55:0)+W.u.sk.recruit*1.6,bar=24+(p.pot-60)*.95;return cl(Math.round(50+(v-bar)*2.4),2,97)};
function recruitWeek(){if(myT().lv!=='col')return;for(const i in W.board){const b=W.board[i];if(b.h>0)b.i+=b.h*(.9+W.u.sk.recruit*.13)*(1/(1+b.i/30))}}

// ---------- Offseason ----------
const awardScore=p=>impact(p.cs)*(T(p.t)?1+T(p.t).w*.02:1);
function seasonEnd(){const u=W.u,t=myT();W.aw={};
  for(const lv of ['hs','col','pro']){const l=W.tm.filter(x=>x.lv===lv).flatMap(roster);const o=l.filter(p=>OFFP.includes(p.pos)).sort((a,b)=>awardScore(b)-awardScore(a))[0],d=l.filter(p=>DEFP.includes(p.pos)).sort((a,b)=>awardScore(b)-awardScore(a))[0];W.aw[lv]=[o.i,d.i];const N={hs:['Mr. Football','Defensive player of the year'],col:['College player of the year','College defender of the year'],pro:['Pro MVP','Pro defensive player of the year']}[lv];
    [o,d].forEach((p,i)=>{p.aw=p.aw||[];p.aw.push([W.y,N[i]]);if(p.c)log(p,'Named '+N[i]);news(`${nm(p)} (${T(p.t).n}) is ${N[i]}.`,{p:p.i})})}
  // archive stats
  for(const x of W.tm)for(const p of roster(x)){if(p.cs.g)p.s.push({y:W.y,t:x.i,lv:x.lv,...p.cs})}
  const n=t.w+t.l,ex=W.exp,over=t.w-ex*(n/LAST_REG[t.lv]||1);let res=W.flags.title?'Champions':(()=>{let r='';for(let w=11;w<=21;w++){const g=myGame(w);if(g?.po)r='Lost in '+lowPo(g.po);if(g?.po&&g.s&&(g.s[0]>g.s[1])===(g.h===u.t))r='Won '+lowPo(g.po)}return r})();
  u.hist.push({y:W.y,t:t.i,n:t.n,lv:t.lv,role:u.role,w:t.w,l:t.l,res});t.hist.push([W.y,t.w,t.l,res]);
  const mult=u.role==='HC'?1:.75,lm={hs:1,col:1.25,pro:1.35}[t.lv],capR={hs:58,col:88,pro:100}[t.lv];let d=(over*1.1+(t.w/n-.5)*7+(W.flags.title?9:/championship/.test(res)?4:res?2:0))*mult*lm;if(d>0)d*=u.rep>=capR?.1:1;const r0=u.rep;u.rep=Math.round(cl(u.rep+cl(d,-8,17),5,100)*10)/10;
  u.sec=cl(u.sec+over*6+(W.flags.title?35:res?8:0)+(t.w/n>.6?6:0)-(t.lv==='pro'?6:t.lv==='col'?4:0),0,100);const pts=1+(over>=1?1:0)+(W.flags.title?2:0);u.pts+=pts;
  W.rev={r0,r1:u.rep,over,pts,res,ex,fired:u.sec<=8&&W.y-u.since>=1};
  // rest of the coaching world
  for(const x of W.tm){if(x.i===u.t&&u.role==='HC')continue;const e=(x.pr-50)/100+.5,p=x.w/(x.w+x.l||1);x.hc.y++;x.hc.a++;x.pr=Math.round(cl(x.pr+(p-e)*4+nrm()*.8,18,98));if((p<e-.24&&x.hc.y>2&&R()<.6)||x.hc.a>69||(x.lv==='pro'&&p<.3&&R()<.5)){x.op='HC';W.news.unshift({y:W.y,w:21,x:`${x.n} part ways with head coach ${x.hc.n}.`,big:x.lv!=='hs'});x.hc=coach(x.pr*.7+15+nrm()*8);if(R()<.7)x.of=ri(0,x.lv==='pro'?4:OFFS.length-2)}
    else if(R()<.16)x.op=pick(['OC','DC'])}
  if(u.role==='HC')t.pr=Math.round(cl(t.pr+(W.flags.title?5:0)+(t.w/n-.5)*6,18,98));
  makeOffers()}
const need=(t,role)=>{const h=role==='HC';return t.lv==='hs'?(h?9+t.pr*.22:t.pr*.12):t.lv==='col'?(h?38+t.pr*.46:22+t.pr*.37):(h?74+t.pr*.18:58+t.pr*.18)};
const linkTo=t=>Object.values(W.pl).filter(p=>p.c&&p.s.some(s=>s.t===t.i)&&!mine(p)).length;
function wantScore(t,role){const u=W.u;let v=u.rep-need(t,role);if(t.lv==='col'&&t.st===ABBR[W.state])v+=6;if(t.lv!=='hs')v+=Math.min(6,linkTo(t)*2);if(role!=='HC'&&u.role!==role&&u.role!=='HC')v-=8;if(role==='HC'&&u.role!=='HC')v-=4;return v}
function makeOffers(){const u=W.u,cur=myT();const all=[];for(const t of W.tm){if(!t.op||t.i===u.t&&!(u.role!=='HC'&&t.op==='HC'))continue;const v=wantScore(t,t.op);all.push({t:t.i,role:t.op,v})}
  const lvl={hs:0,col:1,pro:2},val=o=>lvl[T(o.t).lv]*60+T(o.t).pr*.6+(o.role==='HC'?28:0),mv=lvl[cur.lv]*60+cur.pr*.6+(u.role==='HC'?28:0);
  let off=all.filter(o=>o.v>=0&&R()<.75).filter(o=>W.rev.fired||val(o)>mv-6||(lvl[T(o.t).lv]>lvl[cur.lv])).sort((a,b)=>val(b)-val(a)).slice(0,4);
  if(u.titles.length&&cur.lv==='hs'&&!off.some(o=>T(o.t).lv==='col')){const c=W.tm.filter(t=>t.lv==='col').map(t=>({t:t.i,role:u.role==='DC'?'DC':'OC',v:wantScore(t,u.role==='DC'?'DC':'OC')})).filter(o=>o.v>=0).sort((a,b)=>T(b.t).pr-T(a.t).pr);if(c[0]&&R()<.8)off.unshift(pick(c.slice(0,3)))}
  if(W.rev.fired){const low=W.tm.filter(t=>t.lv===(cur.lv==='pro'?'col':'hs')&&t.i!==u.t).sort((a,b)=>a.pr-b.pr).slice(0,12);while(off.length<3){const t=low.splice(ri(0,low.length-1),1)[0];off.push({t:t.i,role:cur.lv==='hs'?'OC':u.role,v:1,low:1})}}
  W.offers=off;W.apps=all.filter(o=>o.v<0&&o.v>-14&&val(o)>mv-4).sort((a,b)=>b.v-a.v).slice(0,6)}
function takeJob(o){const u=W.u,old=myT(),t=T(o.t);const fol=roster(old).filter(p=>p.b>68).sort((a,b)=>b.b-a.b);
  roster(old).forEach(p=>{log(p,`Coach ${last(u.n)} left for ${t.n}`);if(p.yr<4||p.lv==='pro')p.b=cl(p.b-(p.b>65?4:12),0,100)});
  if(u.role==='HC'){old.hc=coach(old.pr*.7+15);old.of=ri(0,OFFS.length-2)}else old[u.role==='OC'?'oc':'dc_']=coach(old.pr*.6+15);
  u.t=t.i;u.role=o.role;u.since=W.y+1;u.sec=70;delete t.op;closeProgram(old);news(`${u.n} is the new ${roleName(o.role)} at ${tn(t)}.`,{me:1,big:1});
  for(const p of roster(t)){if(!p.c)meet(p);else{bond(p,8);mail(p,nm(p),`No way. You're coming here? ${memo(p)}Can't wait, Coach.`)}}
  setupProgram(t);if(o.role==='HC'||o.role==='OC')t.fo=38;if(o.role==='HC'||o.role==='DC')t.fd=38;W.board={};
  if(old.lv==='col'&&t.lv==='col'){for(const p of fol.filter(p=>p.yr<4).slice(0,3)){swapIn(p,t);log(p,`Transferred to ${t.n} to keep playing for Coach ${last(u.n)}`);mail(p,nm(p),`If you're going to ${t.n}, so am I. Already put my name in the portal.`)}}
  else for(const p of fol.slice(0,2))mail(p,nm(p),`Heard the news. ${memo(p)}Proud of you, Coach. ${p.lv==='hs'&&p.yr===3?'Save me a scholarship.':'Don\'t forget us.'}`);
  u.gp.feat=0;u.gp.star=0;W.offers=[];W.apps=[];W.moved=1}
const last=n=>n.split(' ').slice(-1)[0], roleName=r=>({HC:'head coach',OC:'offensive coordinator',DC:'defensive coordinator'})[r];
function swapIn(p,t){const w=roster(t).filter(x=>x.pos===p.pos).sort((a,b)=>a.o-b.o)[0],f=T(p.t);if(w&&f){join(w,f);}join(p,t)}

function retire(p,why){leave(p);p.t=-3;if(p.c||p.rings?.length>1||(p.aw||[]).length){p.life=why;const hf=(p.aw||[]).filter(a=>/Pro/.test(a[1])).length*2+(p.rings||[]).filter(r=>r[1]==='pro').length+p.s.filter(s=>s.lv==='pro').length*.25;if(p.lv==='pro'&&hf>=4.5){p.hof=1;W.hof.unshift(p.i);news(`${nm(p)} is headed to the hall of fame.`,{p:p.i,big:1});if(p.c){log(p,'Elected to the hall of fame');mail(p,nm(p),`They called. Hall of fame. ${memo(p)}I need somebody to introduce me on that stage, and it has to be you.`)}}}else delete W.pl[p.i]}
// step 1: pros retire, contracts expire, draft class forms
function openDraft(){W.ph='draft';for(const t of W.tm.filter(t=>t.lv==='pro'))for(const p of roster(t)){const a=age(p);if(a>=38||(a>=31&&p.o<79&&R()<.6)||(a>=34&&R()<.4)||(a>=26&&p.o<72)){if(p.c){log(p,`Retired after ${p.yr} pro seasons`);if(p.b>40)mail(p,nm(p),`Hanging it up, Coach. ${p.yr} years. ${memo(p)}Thank you for all of it.`)}retire(p,'retired from pro football')}else{p.ct=(p.ct||1)-1}}
  const cls=[];for(const t of W.tm.filter(t=>t.lv==='col'))for(const p of roster(t))if(p.yr>=4||(p.yr===3&&p.o>=80&&R()<.75)){leave(p);p.t=-4;p.from=t.i;cls.push(p)}
  W.dc=cls.sort((a,b)=>dval(b)-dval(a)).map(p=>p.i);const o=W.tm.filter(t=>t.lv==='pro').sort((a,b)=>a.w-b.w||a.elo-b.elo).map(t=>t.i);W.dr={n:0,o,rd:7,log:[]};W.moved=0}
const dval=p=>p.o*.55+p.pot*.45+(p.pos==='QB'?3:p.pos==='K'?-14:0)+(hash(p.i,31)-.5)*4;
const lack=(t,pos)=>ROST[t.lv][pos]-roster(t).filter(p=>p.pos===pos&&(t.lv!=='pro'||(p.ct??1)>0)).length;
function aiPick(t){const l=W.dc.slice(0,45).map(P);return l.sort((a,b)=>dval(b)+lack(t,b.pos)*2.2-(dval(a)+lack(t,a.pos)*2.2))[0]}
function draftPick(p){const d=W.dr,t=T(d.o[d.n%32]),rd=Math.floor(d.n/32)+1;W.dc=W.dc.filter(i=>i!==p.i);p.lv='pro';p.yr=0;p.ct=4;p.num=0;join(p,t);p.dr=[W.y+1,rd,d.n+1,t.i];d.log.push([d.n+1,t.i,p.i]);
  if(p.c){log(p,`Drafted by ${tn(t)}, round ${rd}, pick ${d.n+1} overall`);news(`${nm(p)} goes No. ${d.n+1} overall to ${tn(t)}.`,{p:p.i,big:1});W.calls=W.calls||[];W.calls.push([p.i,rd,d.n+1,t.i])}d.n++}
function draftTo(stop){const d=W.dr;while(d.n<224){const t=T(d.o[d.n%32]);if(stop&&t.i===W.u.t)return t;draftPick(aiPick(t))}return null}
// step 2: signing day
function openSigning(){for(const i of W.dc){const p=P(i);if(p)p.udfa=1}W.ph='signing';
  const pool=recPool().sort((a,b)=>b.pot-a.pot),cols=W.tm.filter(t=>t.lv==='col'),nd={};for(const t of cols){nd[t.i]={};for(const pos of POS)nd[t.i][pos]=Math.max(0,ROST.col[pos]-roster(t).filter(p=>p.pos===pos).length)}
  const me=myT(),got=[],lost=[];W.sg=[];const board=Object.keys(W.board).map(Number);
  const sign=(p,t)=>{nd[t.i][p.pos]--;const f=T(p.t);p.from=f&&f.lv==='hs'?f.i:-1;leave(p);p.lv='col';p.yr=0;p.num=0;p.rec=0;join(p,t);p.sg=[W.y+1,t.i];if(p.c){log(p,`Signed with ${t.n}`);W.sg.push(p.i)}};
  if(me.lv==='col')for(const i of board){const p=P(i);if(!p||p.lv!=='hs')continue;const c=chance(p);if(R()*100<c&&got.length<22){if(nd[me.i][p.pos]<=0){const x=roster(me).filter(q=>q.pos===p.pos).sort((a,b)=>a.pot-b.pot)[0];if(x&&x.pot<p.pot){dropCol(x);nd[me.i][p.pos]++}}sign(p,me);got.push(p.i)}else lost.push(p.i)}
  for(const p of pool){if(p.lv!=='hs'||W.pl[p.i]===undefined)continue;let b=null,bv=-1e9;for(const t of cols){if(nd[t.i][p.pos]<=0)continue;const v=-Math.abs((58+(t.pr-34)*.62)-p.pot)*.0+t.pr*(.25+(p.pot-65)*.022)+(p.st&&ABBR[p.st]===t.st?8:0)+hash(p.i,t.i+20)*22+(p.c&&t.i===me.i?(p.b-35)*.5:0);if(v>bv){bv=v;b=t}}if(b&&(p.pot>58))sign(p,b);if(!cols.some(t=>POS.some(x=>nd[t.i][x]>0)))break}
  W.sr={got,lost};
  // everyone else graduates into real life
  for(const t of W.tm.filter(t=>t.lv==='hs'))for(const p of roster(t))if(p.yr===4){if(p.c){const l=pick(LIVES);log(p,cap(l));retire(p,l)}else{leave(p);delete W.pl[p.i]}}
  for(const i of W.recs)if(P(i)&&P(i).lv==='hs')delete W.pl[i];W.recs=[];
  for(const t of cols)for(const pos of POS)while(roster(t).filter(p=>p.pos===pos).length<ROST.col[pos]){const p=mk('col',pos,1,61+(t.pr-60)*.12+nrm()*4,pick(Object.keys(STATES)));p.yr=0;p.by++;join(p,t)}}
const dropCol=p=>{leave(p);if(p.c){log(p,'Left the program and finished his degree');retire(p,'finished his degree')}else delete W.pl[p.i]};
// step 3: portal / free agency
function openMarket(){W.ph='market';W.mk=[];W.tries=myT().lv==='hs'?0:4;W.mres=[];
  // free agents
  const fa=[];for(const t of W.tm.filter(t=>t.lv==='pro'))for(const p of roster(t))if((p.ct||0)<=0){if(mine(p)&&R()<.35+p.b/160){p.ct=ri(1,3);continue}if(!mine(p)&&R()<.5){p.ct=ri(1,4);continue}leave(p);p.t=-4;fa.push(p)}
  for(const i of W.dc||[]){const p=P(i);if(p&&p.t===-4){p.lv='pro';p.yr=0;p.num=0;fa.push(p)}}W.dc=[];W.fa=fa.map(p=>p.i);
  const prt=[];for(const t of W.tm.filter(t=>t.lv==='col'))for(const pos of POS){const d=depth(t,pos);d.forEach((p,i)=>{if(i>=Math.ceil(ROST.col[pos]*.55)&&p.yr>=1&&p.o>56&&R()<.09&&!(mine(p)&&p.b>58))prt.push(p)})}W.prt=prt.map(p=>p.i);
  for(const p of prt)if(mine(p)){news(`${nm(p)} enters the transfer portal.`,{p:p.i,me:1})}
  W.mk=myT().lv==='pro'?W.fa:myT().lv==='col'?W.prt.filter(i=>!mine(P(i))):[]}
const mChance=p=>cl(Math.round(38+(myT().pr-55)*.5+(p.c?(p.b-35)*.9:0)+W.u.sk.recruit*3-(p.o-(myT().lv==='pro'?80:68))*1.6),4,96);
function tryMarket(p){if(W.tries<=0)return;W.tries--;const ok=R()*100<mChance(p),t=myT();W.mres.push([p.i,ok]);if(ok){const w=roster(t).filter(x=>x.pos===p.pos).sort((a,b)=>a.o-b.o)[0];if(t.lv==='pro'){W.fa=W.fa.filter(i=>i!==p.i);if(w&&roster(t).filter(x=>x.pos===p.pos).length>=ROST.pro[p.pos]){leave(w);w.t=-4;W.fa.push(w.i)}p.ct=3;join(p,t)}else{W.prt=W.prt.filter(i=>i!==p.i);swapIn(p,t)}if(p.c!==W.y)log(p,`Joined Coach ${last(W.u.n)} at ${t.n}`);bond(p,8)}W.mk=W.mk.filter(i=>i!==p.i);return ok}
function closeMarket(){const cols=W.tm.filter(t=>t.lv==='col');for(const i of W.prt){const p=P(i);if(!p||p.t<0)continue;const c=cols.filter(t=>t.i!==p.t&&t.i!==W.u.t&&depth(t,p.pos)[Math.ceil(ROST.col[p.pos]*.5)]?.o<p.o);if(c.length){const t=pick(c);if(p.c)log(p,`Transferred to ${t.n}`);swapIn(p,t)}}
  const pros=W.tm.filter(t=>t.lv==='pro');for(const t of pros)for(const pos of POS){let l;while((l=roster(t).filter(p=>p.pos===pos)).length>ROST.pro[pos]){const c=l.sort((a,b)=>(a.o*.7+a.pot*.3)-(b.o*.7+b.pot*.3))[0];leave(c);c.t=-4;W.fa.push(c.i)}}
  const fa=W.fa.map(P).filter(p=>p&&p.t===-4).sort((a,b)=>b.o+b.pot*.4-(a.o+a.pot*.4));for(const pos of POS){const l=fa.filter(p=>p.pos===pos);for(let g=1;g;){g=0;for(const t of shuf([...pros]))if(roster(t).filter(p=>p.pos===pos).length<ROST.pro[pos]){let p=l.shift();if(!p){p=mk('pro',pos,1,75+nrm()*3);p.yr=0}p.ct=ri(1,3);if(p.c)log(p,(p.udfa?'Made the roster as an undrafted free agent with ':'Signed with ')+tn(t));if(p.udfa&&p.c&&p.b>40)mail(p,nm(p),`Didn't hear my name called, but ${tn(t)} just kept me. ${memo(p)}I made it, Coach.`);delete p.udfa;join(p,t);g=1}}
    for(const p of l){if(p.c){const x=p.yr?'retired from pro football':pick(['finished his degree and moved into business','is a graduate assistant, learning to coach','finished his degree and went home to teach','is working in the athletic department']);log(p,cap(x))
      ;retire(p,x)}else{leave(p);delete W.pl[p.i]}}}W.fa=[];W.prt=[];openCamp()}
// step 4: a year passes, everybody grows, new freshmen
function openCamp(){W.ph='camp';W.y++;W.grow=[];const u=W.u;
  for(const t of W.tm){const uu=t.i===u.t;for(const p of prog(t)?[...roster(t),...frosh(t),...pwKids(t)]:roster(t)){const a=age(p),ms=mine(p);let d=gap(a-1)-gap(a);const w=trait(p).w,pl=p.fr?-.2+Math.min(1,(p.sn||0)/10)*.9:p.cs.g?.4:-.2;const tch=ms&&(runs(sideOf(p)))?(u.sk.teach-3)*.28+((p.b||40)-45)*.02:(t.hc.r-50)*.012;let dp=nrm()*1.7+w*.45+pl+tch;if(a>27)dp=0;p.pot=cl(p.pot+dp,38,99);d+=nrm()*1.5+dp*.6;const old=p.pos==='RB'?28:p.pos==='QB'||p.pos==='K'?35:31;if(a>=old)d-=1.2+(a-old)*.7;const o0=p.o;
      for(let k=0;k<6;k++)p.a[k]=Math.round(cl(p.a[k]+d+nrm()*1.1-(a>=old&&k===0?1.2:0),10,99)*10)/10;calc(p);if(p.o>p.pot)p.pot=p.o;p.yr++;p.cs={};p.hg=0;if(p.lv==='hs')p.wt+=ri(2,9);if(p.inj>14)p.inj-=14;else if(p.sus!==2){delete p.inj;delete p.it;delete p.sus}delete p.told;if(ms)W.grow.push([p.i,Math.round((p.o-o0)*10)/10])}}
  for(const t of W.tm.filter(t=>t.lv==='hs'&&!prog(t)))for(const pos of POS)while(roster(t).filter(p=>p.pos===pos).length<ROST.hs[pos]){const p=mk('hs',pos,1,56.5+(t.pr-50)*.12+nrm()*11,W.state);p.town=t.n+', '+ABBR[W.state];if(R()<.06){const o=Object.values(W.pl).filter(q=>q.s?.length&&q.s[0].t===t.i&&q.i!==p.i);if(o.length){const b=pick(o);p.ln=b.ln;p.bro=b.i}}join(p,t)}
  for(const t of W.tm){delete t.op;if(t.dc)for(const k in t.dc)if(!t.dc[k].length)delete t.dc[k];if(t.i!==u.t||!runs('off'))t.fo=cl(t.fo+5,40,85);else t.fo=cl(t.fo-6,25,90);if(t.i!==u.t||!runs('def'))t.fd=cl(t.fd+5,40,85);else t.fd=cl(t.fd-6,25,90)}
  if(prog(myT()))campProgram(myT());
  W.board={};makeNational();W.cand=u.role==='HC'?staffCands():null}
function staffCands(){const t=myT(),o=[];for(const r of ['OC','DC'])for(let k=0;k<2;k++)o.push({r,c:coach(t.pr*.6+18+nrm()*9),s:r==='OC'?ri(0,OFFS.length-2):ri(0,DEFS.length-1)});
  const a=Object.values(W.pl).filter(p=>p.c&&p.t===-3&&p.b>50&&age(p)>=22&&!p.stf).sort((x,y)=>y.a[4]+y.b*.5-(x.a[4]+x.b*.5)).slice(0,2);for(const p of a){const r=OFFP.includes(p.pos)?'OC':'DC';o.push({r,p:p.i,c:{n:nm(p),r:Math.round(cl(p.a[4]*.45+p.b*.35+(p.lv==='pro'?12:p.lv==='col'?5:0),25,92)),a:age(p),y:0,s:p.i},s:r==='OC'?ri(0,OFFS.length-2):ri(0,DEFS.length-1)})}return o}
function hire(k){const x=W.cand[k],t=myT();t[x.r==='OC'?'oc':'dc_']=x.c;if(x.p){const p=P(x.p);p.stf=1;p.life='is on your coaching staff';log(p,`Joined Coach ${last(W.u.n)}'s staff at ${t.n}`)}W.cand.splice(k,1)}
