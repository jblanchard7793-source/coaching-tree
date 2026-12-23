// ---------- The high school program: peewee -> freshman team -> varsity, school size, two-way players ----------
const TWE=.09, TWL=.26; // what each two-way starter costs both units: early, late
// t.pw={o:offense index,y:years,k:[8th grade ids,7th grade ids]}  t.frs={o,d,pt,w,l,g}  t.fr=[freshman ids]. o/d of -1 means "whatever varsity runs".
const enroll=n=>{if(REALHS[n])return REALHS[n].en;let h=11;for(const c of n)h=(h*33+c.charCodeAt(0))|0;return Math.round(150*Math.pow(15,hash(h,3)))};
const SIZES=[{n:'Small',c:12,off:0},{n:'Mid-size',c:18,off:1.2},{n:'Large',c:27,off:2.6}];
// how strong a high school's program is. Fixed by name, so the new-career menu and the world always agree
const HSALT=976;
function hsPr(n){if(REALHS[n])return REALHS[n].pr;let h=7;for(const c of n)h=(h*31+c.charCodeAt(0))|0;const z=Math.sqrt(-2*Math.log(hash(h,HSALT+5)+1e-6))*Math.cos(6.28318*hash(h,HSALT+91));return Math.round(cl(48+Math.log(enroll(n)/580)*7+z*14.5,20,88))}
const TRAD=[[66,'Blue blood','They expect to play for state every year.'],[55,'Strong program','They win more than they lose, and the town shows up.'],[44,'Middle of the pack','Some good years, some long ones.'],[33,'Struggling','It has been a while since anybody was excited.'],[0,'Rebuild','They have forgotten what winning feels like.']];
const tradOf=pr=>TRAD.find(x=>pr>=x[0]);
// difficulty = program strength plus 12 a size step; cutoffs come from simulated first seasons
const DIFF=[[75,'Easy','Most first-year coaches win big here, and about half win state.'],[60,'Medium','Expect a winning season. State is a long shot.'],[45,'Hard','Expect to finish a little over .500 while you build.'],[-99,'Very hard','Expect to lose more than you win at first. Building this one takes years.']];
const diffOf=t=>DIFF.find(x=>t.pr+SIZES.indexOf(sizeOf(t))*12>=x[0]);
const sizeOf=t=>{const e=t.en??enroll(t.n);return SIZES[e<480?0:e<1100?1:2]};
const prog=t=>!!(t&&t.pw&&t.i===W.u?.t), frosh=t=>(t.fr||[]).map(P).filter(Boolean), pwKids=t=>t.pw?t.pw.k.flat().map(P).filter(Boolean):[];
// ---- two-way players ----
// Anybody can line up anywhere. How far he falls off depends on the position he grew up in, his build, his speed or strength, and a bit of natural feel.
const PEN={QB:{S:5,CB:7,WR:7,RB:8,LB:9,TE:12,K:12,DL:21,OL:28},RB:{LB:4,S:4,CB:6,WR:6,QB:12,TE:11,K:13,DL:15,OL:23},WR:{CB:3,S:4,TE:6,RB:7,LB:9,QB:12,K:12,DL:25,OL:30},TE:{LB:4,DL:4,OL:5,WR:6,S:8,RB:9,CB:15,K:14,QB:17},OL:{DL:3,TE:7,LB:9,K:16,RB:21,S:26,WR:29,QB:29,CB:32},DL:{OL:3,TE:6,LB:6,RB:14,K:16,S:19,WR:25,QB:28,CB:28},LB:{RB:4,TE:4,DL:5,S:6,OL:9,WR:9,CB:11,K:14,QB:17},CB:{WR:3,S:3,RB:6,LB:9,TE:13,QB:13,K:12,DL:26,OL:32},S:{CB:4,WR:4,LB:5,RB:5,TE:8,QB:11,K:12,DL:18,OL:27},K:{QB:19,WR:17,S:17,CB:18,RB:20,TE:22,LB:22,DL:29,OL:31}};
const CONTACT={QB:.7,RB:1.3,WR:.9,TE:1.1,OL:1,DL:1.1,LB:1.25,CB:.85,S:1,K:.15};
const natP=p=>p.np||p.pos, reps=(p,pos)=>p.rp?.[pos]??(p.p2===pos?p.r2||0:0);
const grown=p=>p.lv==='hs'?.93+Math.max(0,p.yr)*.015:1;
// a few kids are naturals somewhere nobody has tried them. It only comes out with practice reps
const gift=(p,pos)=>pos!==natP(p)&&PEN[natP(p)][pos]<=13&&hash(p.i,POS.indexOf(pos)+60)<.075?4+hash(p.i,POS.indexOf(pos)+80)*5:0;
const hunch=(p,pos)=>pos!==p.pos&&PEN[natP(p)][pos]<=13&&!reps(p,pos)&&hash(p.i,POS.indexOf(pos)+100)<(gift(p,pos)?.65:.05);
// rating points he gives up at a position, against the one he grew up in. Below zero means he is better there
function pen(p,pos){const n=natP(p);if(pos===n)return 0;const f=SIZE[n][1],w=SIZE[pos][1],d=cl((w-f)/40,-1,1),z=cl((p.wt/(f*grown(p))-1)/.06,-2.2,2.2),k=w>215?(p.pos==='QB'?5:1):0;
  return Math.max(PEN[n][pos]*.4,PEN[n][pos]+(hash(p.i,POS.indexOf(pos)+40)-.5)*5-z*d*1.5-(pos==='K'?0:cl((p.a[k]-p.o)*.13,-2.5,2.5)))-reps(p,pos)}
const rate2=(p,pos)=>pos===p.pos?p.o:Math.round(cl(p.o+(p.nd||0)-pen(p,pos),5,99)*10)/10;
const potD=x=>x>0?x*.5:x, potAt=(p,pos,x=0)=>pos===p.pos?p.pot:cl(p.pot+(p.pd||0)-potD(pen(p,pos)-x),38,99);
// a view of the same player at another position; everything not overridden (stats, injuries, bond) is still him
function as(p,pos){const o=rate2(p,pos),w=WGT[pos],a=[0,1,2,3,4,5].map(k=>cl(o+(k===2||k===3?0:((p.pos==='QB'&&k===1?p.a[5]:p.a[k])-p.o)*.8),5,99));let s=0;w.forEach((x,k)=>s+=x*a[k]);const f=(o-s)/((w[2]+w[3])||1);a[2]=cl(a[2]+f,5,99);a[3]=cl(a[3]+f,5,99);const q=Object.create(p);q.pos=pos;q.a=a;q.o=o;q.two=p.pos;return q}
const same=(a,b)=>OFFP.includes(a)===OFFP.includes(b)&&a!=='K'&&b!=='K';
// extra chance of getting hurt in a game he starts there: more snaps, giving up size, and not knowing how to protect himself
function risk(p,pos,both=1){if(pos===natP(p)&&pos===p.pos)return 0;const lt=Math.max(0,1-p.wt/(SIZE[pos][1]*grown(p))-(pos===p.pos?.08:0));return .007*CONTACT[pos]*(both&&pos!==p.pos&&!same(p.pos,pos)?1:.2)*(1+lt*6+Math.max(0,pos===p.pos?(p.nd||0)*.4:pen(p,pos))/8)*(p.pos==='QB'&&DEFP.includes(pos)?1.7:1)}
const yrRisk=x=>1-(1-x)**10, riskW=x=>{x=yrRisk(x);return x>.34?'Very high':x>.22?'High':x>.11?'Medium':'Low'};
function borrow(t,pos,n,used){return roster(t).filter(p=>p.pos!==pos&&p.p2!==pos&&!p.inj&&!p.hf&&!used.has(p.i)).map(p=>as(p,pos)).sort((a,b)=>b.o-a.o).slice(0,n)}
function moveTo(p,pos){const q=as(p,pos),no=p.o+(p.nd||0),np=p.pot+(p.pd||0);p.pot=Math.round(potAt(p,pos)*10)/10;p.a=q.a.map(v=>Math.round(v*10)/10);const old=p.pos;p.np=natP(p);p.pos=pos;calc(p);p.pot=Math.max(p.pot,p.o);p.nd=no-p.o;p.pd=np-p.pot;if(p.np===pos){delete p.np;delete p.nd;delete p.pd}delete p.p2;delete p.r2;const t=T(p.t);if(t?.dc)for(const k in t.dc)t.dc[k]=t.dc[k].filter(i=>i!==p.i);log(p,`Moved from ${POSNAME[old].toLowerCase()} to ${POSNAME[pos].toLowerCase()}`)}
// where colleges see him. They only trust a second position they have on film: five starts there
const recPos=p=>Object.keys(p.sp||{}).filter(k=>p.sp[k]>=5&&k!=='K'&&k!==p.pos&&potAt(p,k)>=p.pot+(p.sa?.[k]?-1.5:.5)).sort((a,b)=>potAt(p,b)-potAt(p,a))[0]||p.pos;
const recPot=p=>{const k=recPos(p);return cl(Math.max(p.pot,potAt(p,k))+(k!==p.pos&&p.sa?.[k]?1:0),38,99)};
// signing day: a kid who proved it at another position goes to college there. Now and then a staff sees it before his own coach did
function toCollegePos(p){let k=recPos(p),x=recPot(p);if(k!==p.pos){const o=p.pos;moveTo(p,k);p.pot=Math.round(Math.max(p.pot,x)*10)/10;if(p.c)log(p,`Recruited as a ${POSNAME[k].toLowerCase()}, not a ${POSNAME[o].toLowerCase()}`);return}
  if(!p.c||p.pos==='K'||p.sp&&Object.keys(p.sp).length)return;k=POS.filter(k=>k!=='K'&&k!==p.pos&&gift(p,k)).sort((a,b)=>potAt(p,b,gift(p,b))-potAt(p,a,gift(p,a)))[0];if(k&&potAt(p,k,gift(p,k)+3)>p.pot+2&&R()<.4){p.rp={...p.rp,[k]:gift(p,k)+3};moveTo(p,k);log(p,'A college staff saw something in him at the new spot that nobody had tried')}}
// every week in practice, at every level
function posWeek(){const t=myT(),in_=['season'].includes(W.ph);
  for(const p of roster(t)){
    if(p.hw){const k=p.hw,big=(p.inj||0)>=8;log(p,`Got hurt playing ${POSNAME[k].toLowerCase()}: ${p.it||'injury'}`);
      if(p.pos==='QB'){W.u.sec=cl(W.u.sec-(big?5:2),0,100);for(const q of roster(t))bond(q,-.6);mail(p,t.lv==='pro'?'The owner':t.lv==='col'?'Athletic director':'Athletic director',`You had our quarterback playing ${POSNAME[k].toLowerCase()}, and now ${nm(p)} is out ${p.inj} week${p.inj>1?'s':''}. My phone has not stopped ringing. I hope it was worth it.`)}
      else if(big)mail(p,t.lv==='hs'?`${p.ln} family`:nm(p),t.lv==='hs'?`He has never been hurt at ${POSNAME[p.pos].toLowerCase()}, Coach. He was only playing ${POSNAME[k].toLowerCase()} because you asked him to. He is not mad at you. We are still deciding.`:`${POSNAME[k]} was not my spot, Coach. I did it because you asked. Now I have ${p.inj} weeks to think about it.`);
      if(big)bond(p,-6);delete p.hw}
    const k=p.p2;if(!k)continue;const g=gift(p,k),r=reps(p,k),n=Math.min(3.5+g,r+.22+g*.09);p.rp={...p.rp,[k]:Math.round(n*100)/100};
    if(g&&n>=1.6&&!p.gk?.[k]){p.gk={...p.gk,[k]:1};bond(p,4);log(p,`Turned out to be a natural at ${POSNAME[k].toLowerCase()}`);mail(p,DEFP.includes(k)?'Defensive staff':'Offensive staff',`We need to talk about ${nm(p)}. He has been at ${POSNAME[k].toLowerCase()} for a few weeks and he already sees things our regulars don't. This might be his real position.`)}
    if(!in_)continue;const o=rate2(p,k),st=depth(t,k).slice(0,startN(t,k)).some(q=>q.i===p.i);if(!st)continue;
    if(p.o-o>14){bond(p,-1.2);if(!p.gk?.['x'+k]){p.gk={...p.gk,['x'+k]:1};mail(p,nm(p),`Coach, I will play wherever you put me. But I am getting ${OFFP.includes(k)&&k!=='OL'?'embarrassed':'thrown around like a rag doll'} at ${POSNAME[k].toLowerCase()}. Everybody can see it.`)}}
    const sat=roster(t).filter(q=>q.pos===k&&!q.inj).sort((a,b)=>b.o-a.o)[Math.max(0,startN(t,k)-1)];if(sat&&!isStart(t,sat))bond(sat,-.5)}}
const startN=(t,k)=>({QB:1,RB:osch(t).p[0],WR:Math.max(1,osch(t).p[1]),TE:Math.max(1,osch(t).p[2]),OL:5,DL:dsch(t).p[0],LB:dsch(t).p[1],CB:dsch(t).p[2],S:dsch(t).p[3],K:1})[k];
// ---- all-star teams: a two-way player is judged at each spot on what he did there ----
const defImp=x=>(x.tk||0)*.9+(x.sk||0)*4+(x.in||0)*6+(x.ff||0)*3+(x.iy||0)*.05+(x.xt||0)*4, offImp=x=>impact(x)-defImp(x)-(x.fm||0)*2;
const AST={QB:1,RB:2,WR:3,TE:1,OL:5,DL:4,LB:3,CB:2,S:2,K:1}, ASN={hs:'All-State',col:'All-American',pro:'All-Pro'};
const spots=p=>[p.pos,...(p.p2&&(p.cs.g2||0)>=5?[p.p2]:[])];
function allStars(lv,l){const c={};for(const p of l){if(!p.cs.g)continue;for(const k of spots(p))(c[k]=c[k]||[]).push([p,k,rate2(p,k)+(DEFP.includes(k)?defImp(p.cs):k==='K'?(p.cs.fm||0)*2:k==='OL'?0:offImp(p.cs))*({hs:.11,col:.08,pro:.06}[lv])*(DEFP.includes(k)?1.3:1)+(T(p.t)?.w||0)*.25])}
  const me=[];for(const k in AST)for(const [p,,] of (c[k]||[]).sort((a,b)=>b[2]-a[2]).slice(0,AST[k])){const us=lv==='hs'&&potAt(p,k)>=86,n=(us?'High school All-American':ASN[lv])+' '+POSNAME[k].toLowerCase();(p.aw=p.aw||[]).push([W.y,n]);p.sa={...p.sa,[k]:1};if(p.c)log(p,`Named ${us?'a h':''}${us?n.slice(1):n}${k!==p.pos?', his second position':''}`);if(mine(p)){bond(p,2);me.push(`${nm(p)} (${k}${us?', All-American':''})`)}}
  if(me.length)news(`${ASN[lv]} team: ${lst(me)}.`,{me:1})}
function bothWays(t){for(const p of roster(t))delete p.p2;const nd={RB:osch(t).p[0],WR:osch(t).p[1],TE:osch(t).p[2],OL:5,DL:dsch(t).p[0],LB:dsch(t).p[1],CB:dsch(t).p[2],S:dsch(t).p[3]};let n=0;
  for(const pos in nd){if(!nd[pos])continue;const own=roster(t).filter(p=>p.pos===pos&&!p.inj).sort((a,b)=>b.o-a.o).slice(0,nd[pos]);const c=roster(t).filter(p=>p.pos!=='K'&&p.pos!=='QB'&&!p.p2&&!same(p.pos,pos)&&isStart(t,p)).map(p=>[p,rate2(p,pos)]).sort((a,b)=>b[1]-a[1]);
    for(let k=nd[pos]-1;k>=0&&c.length;k--){const cur=own[k]?.o??0;if(c[0][1]>cur+2.5){const p=c.shift()[0];p.p2=pos;n++}else break}}return n}
// ---- learning a system ----
const _sim={};
function offSim(a,b){if(a===b)return 1;const k=a<b?a+'_'+b:b+'_'+a;if(_sim[k]===undefined){const A=new Set(OFFS[a].book.map(x=>x[0])),B=OFFS[b].book.map(x=>x[0]);_sim[k]=cl(.12+.95*B.filter(x=>A.has(x)).length/Math.min(A.size,B.length),0,.9)}return _sim[k]}
const defSim=(a,b)=>a===b?1:cl(.75-sum(DEFS[a].p.map((x,i)=>Math.abs(x-DEFS[b].p[i])))*.09-Math.abs(DEFS[a].man-DEFS[b].man)*.3,.15,.9);
function sysO(){const o=W.u.off,i=OFFS.findIndex(x=>x.n===o.n||'My '+x.n===o.n);if(i>=0)return i;const A=new Set((o.book||[]).map(x=>x[0]));let b=0,v=-1;OFFS.forEach((x,i)=>{const s=x.book.filter(k=>A.has(k[0])).length;if(s>v){v=s;b=i}});return b}
function sysD(){const d=W.u.def,i=DEFS.findIndex(x=>x.n===d.n||'My '+x.n===d.n);return i>=0?i:DEFS.map((x,i)=>[sum(x.p.map((y,k)=>Math.abs(y-d.p[k]))),i]).sort((a,b)=>a[0]-b[0])[0][1]}
const varO=()=>runs('off')?sysO():myT().of, varD=()=>runs('def')?sysD():myT().df;
const pwO=t=>t.pw.o<0?varO():t.pw.o;
const froO=t=>t.frs.o<0?varO():t.frs.o, froD=t=>t.frs.d<0?varD():t.frs.d;
// 0-100: how well he knows a system. Half-credit for time spent in similar ones.
function know(p,side,i){const m=p.kn?.[side]||{};let v=p.yr>=2?38+p.yr*3:p.yr===1?22:8;for(const j in m)v=Math.max(v,m[j]*(side==='o'?offSim(+j,i):defSim(+j,i)));return Math.min(100,v)}
function learn(p,side,i,x){p.kn=p.kn||{};const m=p.kn[side]=p.kn[side]||{};m[i]=Math.round(Math.min(100,know(p,side,i)+x)*10)/10}
const knV=p=>p.p2&&p.p2!=='K'&&!same(p.pos,p.p2)?(know(p,'o',varO())+know(p,'d',varD()))/2:DEFP.includes(p.pos)?know(p,'d',varD()):know(p,'o',varO());
const knW=v=>v>=80?'Knows it cold':v>=60?'Comfortable':v>=42?'Learning it':'New to it';
const deepKn=(t,side)=>{const l=(side==='o'?OFFP:DEFP).flatMap(pos=>depth(t,pos).slice(0,pos==='OL'?6:pos==='QB'?1:4)).slice(0,24);return l.length?avg(l.map(p=>know(p,side,side==='o'?varO():varD()))):45};
// ---- building the program ----
function classPos(n){const w={QB:1.1,RB:1.9,WR:2.5,TE:1.2,OL:4,DL:2.8,LB:2.6,CB:2,S:1.5,K:.4},s=sum(Object.values(w)),l=[];const x=Object.entries(w).map(([k,v])=>[k,v*n/s]);x.forEach(([k,v])=>{for(let i=0;i<Math.floor(v);i++)l.push(k)});if(!l.includes('QB'))l.push('QB');while(l.length<n)l.push(wpick(x,([k,v])=>v-Math.floor(v)+.05)[0]);return l.slice(0,Math.max(n,1))}
const kid=(t,pos,yr,lo=0)=>{const p=mk('hs',pos,yr,56.5+(t.pr-50)*.12-sizeOf(t).off-lo+nrm()*11,W.state);p.town=t.n+', '+ABBR[W.state];return p};
const classN=t=>Math.max(9,Math.round(sizeOf(t).c*(.9+.2*(t.w/((t.w+t.l)||1)))+nrm()*.8));
function toFrosh(p,t){leave(p);p.t=t.i;p.lv='hs';p.fr=1;delete p.p2;delete p.pw;(t.fr=t.fr||[]).push(p.i);if(!p.num)setNum(p,t);if(!p.c)meet(p)}
function newPee(t,yr){return classPos(classN(t)).map(pos=>{const p=kid(t,pos,yr);p.t=-9;p.pw=1;return p.i})}
function setupProgram(t,mid){if(t.lv!=='hs'||t.pw)return;t.en=t.en??enroll(t.n);const of=()=>{let i;do i=ri(0,OFFS.length-1);while(i===varO());return i};
  for(const p of roster(t).filter(p=>p.yr<=1))if(!(mid&&isStart(t,p)))toFrosh(p,t);
  for(const yr of [2,3,4]){const l=classPos(sizeOf(t).c-(yr===4?1:0));for(const p of roster(t).filter(p=>p.yr===yr)){const k=l.indexOf(p.pos);l.splice(k>=0?k:0,1)}for(const pos of l)join(kid(t,pos,yr,3),t)}
  const l=classPos(sizeOf(t).c);for(const p of frosh(t)){const k=l.indexOf(p.pos);l.splice(k>=0?k:0,1)}for(const pos of l)toFrosh(kid(t,pos,1),t);
  t.frs={o:of(),d:ri(0,DEFS.length-1),pt:'all',w:0,l:0,g:[]};const po=of();t.pw={o:po,y:0,k:[newPee(t,0),newPee(t,-1)]};
  for(const p of pwKids(t))learn(p,'o',po,p.yr===0?26:10);
  W.mail.unshift({y:W.y,w:W.w,p:0,from:'Freshman coach',x:`We have ${frosh(t).length} freshmen out this year, Coach. Tell me what you want us to run and I'll have them ready for you. The peewee league is asking too. It's all on the Pipeline tab.`,n:1})}
function closeProgram(t){if(!t.pw)return;for(const p of pwKids(t))delete W.pl[p.i];for(const p of frosh(t)){delete p.fr;join(p,t)}for(const p of roster(t))delete p.p2;delete t.pw;delete t.fr;delete t.frs}
// ---- the freshman season ----
const SCO=[0,6,7,8,12,13,14,15,16,20,21,22,24,26,27,28,30,34,35,36,40,41,42,48,50,56];
function snapShare(t){const l=frosh(t).filter(p=>!p.inj).sort((a,b)=>b.o-a.o),n=l.length,pt=t.frs.pt,s={};const top=n<22?11:22;l.forEach((p,i)=>s[p.i]=pt==='all'?Math.min(1,22/n):pt==='mix'?(i<top?.92:.45):i<top?1:.08);return s}
function froshWeek(){const t=myT();if(!prog(t))return;for(const p of roster(t)){const st=isStart(t,p);learn(p,DEFP.includes(p.pos)?'d':'o',DEFP.includes(p.pos)?varD():varO(),st?1.7:1.1);if(p.p2&&p.pos!=='K'&&p.p2!=='K'){if(!same(p.pos,p.p2))learn(p,DEFP.includes(p.p2)?'d':'o',DEFP.includes(p.p2)?varD():varO(),1.2)}}
  const g=myGame();if(!g||g.po||W.w>LAST_REG.hs)return;const f=frosh(t).filter(p=>!p.inj);if(f.length<5)return;const op=T(g.h===t.i?g.a:g.h),s=snapShare(t),o=froO(t),d=froD(t);
  let a=0,b=0;for(const p of f){const w=s[p.i]**1.5;a+=w*(p.o+(know(p,DEFP.includes(p.pos)?'d':'o',DEFP.includes(p.pos)?d:o)-35)/11);b+=w}
  const m=(a/b-(29.5+(op.pr-50)*.1))*1.5+W.u.sk.teach*.35+nrm()*9,tot=cl(34+nrm()*11,8,80),near=x=>SCO.reduce((q,v)=>Math.abs(v-x)<Math.abs(q-x)?v:q);let us=near(Math.max(0,(tot+m)/2)),th=near(Math.max(0,(tot-m)/2));if(us===th)m>0?us=SCO[SCO.indexOf(us)+1]:th=SCO[SCO.indexOf(th)+1];
  for(const p of f){const x=s[p.i];p.sn=Math.round(((p.sn||0)+x)*100)/100;const k=ri(0,5);p.a[k]=cl(p.a[k]+Math.sqrt(x)*1.35*(1+trait(p).w*.25),10,99);calc(p);learn(p,'o',o,x*(DEFP.includes(p.pos)?1.6:3.3));learn(p,'d',d,x*(DEFP.includes(p.pos)?3.3:1.6));bond(p,x>.4?.5:-.6)}
  const sc=us>th,st=wpick(f.filter(p=>p.pos!=='OL'&&p.pos!=='K'),p=>Math.max(1,p.o-15)**2*(s[p.i]+.05)*(['QB','RB'].includes(p.pos)?1.5:1)),v=cl((st.o-22)/22,.2,1.6);
  const line={QB:()=>`${ri(5,9)+Math.round(v*4)}/${ri(14,20)}, ${Math.round(70+v*90+nrm()*20)} yds`,RB:()=>`${ri(9,16)} car, ${Math.round(48+v*70+nrm()*15)} yds`,WR:()=>`${ri(3,6)} rec, ${Math.round(38+v*50+nrm()*12)} yds`,TE:()=>`${ri(2,5)} rec, ${Math.round(24+v*32+nrm()*8)} yds`,DL:()=>`${ri(3,7)} tkl, ${(n=>n+(n>1?' sacks':' sack'))(ri(1,3))}`,LB:()=>`${ri(6,12)} tkl`,CB:()=>`${ri(2,5)} tkl, ${ri(1,2)} INT`,S:()=>`${ri(4,9)} tkl, 1 INT`}[st.pos]();
  sc?t.frs.w++:t.frs.l++;t.frs.g.unshift({w:W.w,op:op.n,us,th,p:st.i,x:line});log(st,`Freshman team: ${line} ${sc?'in a win over':'in a loss to'} ${op.n}`);if(st.o>=44&&!st.rdy){st.rdy=1;W.mail.unshift({y:W.y,w:W.w,p:st.i,from:'Freshman coach',x:`Coach, you need to come watch ${nm(st)}. ${line} last night, and it did not look fair. I hate to lose him, but he might be ready for you.`,n:1})}}
// ---- a year passes ----
function campProgram(t){const q=[];const last=t.frs;
  for(const p of frosh(t)){if(p.yr<2)continue;const share=(p.sn||0)/10;if(R()<(share<.25?.26:share<.5?.12:.05)){q.push(p);continue}delete p.fr;t.fr=t.fr.filter(i=>i!==p.i);p.t=-1;join(p,t);log(p,`Moved up to varsity after a ${last.w}-${last.l} freshman season`);delete p.sn;delete p.rdy}
  for(const p of roster(t))if(p.yr>=2&&!q.includes(p)&&!p.cap&&!isStart(t,p)&&R()<((p.b||40)<35?.09:.035))q.push(p);
  for(const p of q){log(p,'Did not come back out for football');retire(p,'stepped away from football');if(W.pl[p.i])p.life='stepped away from football'}
  if(q.length)news(`${q.length} player${q.length>1?'s':''} from last year did not come back out${q.length<4?': '+lst(q.map(nm)):''}.`,{me:1});
  t.fr=[];const [e,s]=t.pw.k;for(const p of [...e,...s].map(P))if(p)learn(p,'o',pwO(t),20);
  for(const p of e.map(P))if(p){p.yr=1;toFrosh(p,t);log(p,`Came up from peewee ball in ${t.n}`)}t.pw.k=[s,newPee(t,-1)];for(const i of t.pw.k[1])learn(P(i),'o',pwO(t),6);t.pw.y++;
  t.frs={...last,w:0,l:0,g:[],prev:[last.w,last.l]};
  if(runs('off'))t.fo=cl(t.fo+(deepKn(t,'o')-50)*.4,25,96);if(runs('def'))t.fd=cl(t.fd+(deepKn(t,'d')-50)*.4,25,96)}
function callFrosh(p){const t=myT(),f=t.frs;t.fr=t.fr.filter(i=>i!==p.i);delete p.fr;p.t=-1;join(p,t);bond(p,8);log(p,'Called up to varsity as a freshman');if(!p.mem?.includes('you calling me up as a freshman'))p.mem=[...(p.mem||[]),'you calling me up as a freshman']}
function sendDown(p){const t=myT();toFrosh(p,t);bond(p,-5);log(p,'Sent back down to the freshman team for more snaps')}
