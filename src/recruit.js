// ---------- College recruiting, NIL money and the transfer portal (rules modeled on the Protect College Sports Act of 2026) ----------
// every other state, so kids come from the whole country: abbreviation, how many players it turns out, towns
const MORE_ST={Tennessee:['TN',3,'Memphis,Nashville,Knoxville,Chattanooga,Murfreesboro,Franklin,Clarksville,Jackson,Maryville,Oakland'],'North Carolina':['NC',4,'Charlotte,Raleigh,Durham,Greensboro,Winston-Salem,Fayetteville,Rocky Mount,Shelby,Hickory,Wilmington'],'South Carolina':['SC',2.6,'Columbia,Greenville,Rock Hill,Spartanburg,Sumter,Florence,Charleston,Gaffney,Camden,Aiken'],Virginia:['VA',3.2,'Virginia Beach,Norfolk,Hampton,Newport News,Richmond,Chesapeake,Roanoke,Lynchburg,Suffolk,Ashburn'],Michigan:['MI',3,'Detroit,Grand Rapids,Flint,Saginaw,Muskegon,Belleville,Lansing,Southfield,Kalamazoo,Ypsilanti'],Mississippi:['MS',3,'Jackson,Meridian,Starkville,Hattiesburg,Tupelo,Gulfport,Biloxi,Oxford,Greenwood,Picayune'],'New Jersey':['NJ',2.6,'Newark,Camden,Jersey City,Paterson,Trenton,Wayne,Oradell,Toms River,East Orange,Elizabeth'],Maryland:['MD',2.6,'Baltimore,Hyattsville,Olney,Upper Marlboro,Gaithersburg,Frederick,Annapolis,Waldorf,Towson,Bowie'],Indiana:['IN',2,'Indianapolis,Fort Wayne,South Bend,Evansville,Carmel,Gary,Brownsburg,Bloomington,Muncie,Merrillville'],Arizona:['AZ',2.2,'Phoenix,Chandler,Mesa,Scottsdale,Tucson,Peoria,Gilbert,Glendale,Goodyear,Tempe'],Oklahoma:['OK',1.6,'Tulsa,Oklahoma City,Norman,Edmond,Broken Arrow,Lawton,Jenks,Owasso,Muskogee,Ada'],Washington:['WA',1.7,'Seattle,Tacoma,Spokane,Bellevue,Puyallup,Everett,Kent,Yakima,Lakewood,Sammamish'],Utah:['UT',1.6,'Salt Lake City,Lehi,Provo,Orem,Draper,Sandy,Ogden,St. George,Bountiful,Layton'],Kentucky:['KY',1.3,'Louisville,Lexington,Bowling Green,Owensboro,Paducah,Covington,Frederick Town,Danville,Hopkinsville,Corbin'],'New York':['NY',1.3,'Brooklyn,Buffalo,Rochester,Syracuse,Staten Island,Queens,Yonkers,Albany,Long Beach,Elmira'],Colorado:['CO',1.3,'Denver,Aurora,Colorado Springs,Boulder,Englewood,Fort Collins,Pueblo,Parker,Loveland,Arvada'],Minnesota:['MN',1.1,'Minneapolis,St. Paul,Eden Prairie,Lakeville,Rosemount,Duluth,Rochester,Maple Grove,Mankato,Shakopee'],Wisconsin:['WI',1.2,'Milwaukee,Madison,Green Bay,Kimberly,Waukesha,Kenosha,Appleton,Racine,Muskego,La Crosse'],Iowa:['IA',1,'Des Moines,Cedar Rapids,Iowa City,Ankeny,Davenport,Waukee,Sioux City,Dubuque,Ames,Harlan'],Kansas:['KS',1.1,'Wichita,Overland Park,Topeka,Olathe,Lenexa,Derby,Manhattan,Lawrence,Salina,Hutchinson'],Arkansas:['AR',1.2,'Little Rock,Bentonville,Fayetteville,Jonesboro,Pine Bluff,Bryant,Conway,Fort Smith,Warren,Benton'],Nevada:['NV',1.2,'Las Vegas,Henderson,Reno,North Las Vegas,Sparks,Carson City'],Oregon:['OR',.8,'Portland,Eugene,Salem,Lake Oswego,Tualatin,Medford,Bend,Beaverton'],Nebraska:['NE',.8,'Omaha,Lincoln,Bellevue,Elkhorn,Gretna,Kearney,Grand Island,Norfolk'],Connecticut:['CT',.8,'Hartford,New Haven,Bridgeport,Avon,Suffield,Greenwich,Stamford,Windsor'],'West Virginia':['WV',.4,'Huntington,Charleston,Morgantown,Martinsburg,Wheeling,Parkersburg'],'New Mexico':['NM',.4,'Albuquerque,Rio Rancho,Las Cruces,Roswell,Artesia,Hobbs'],Idaho:['ID',.5,'Boise,Meridian,Idaho Falls,Eagle,Coeur d\'Alene,Nampa'],Delaware:['DE',.4,'Wilmington,Newark,Middletown,Dover'],'New Hampshire':['NH',.2,'Manchester,Nashua,Exeter,Concord'],'Rhode Island':['RI',.3,'Providence,Warwick,Cranston,Pawtucket'],Maine:['ME',.15,'Portland,Bangor,Lewiston,Kennebunk'],Vermont:['VT',.1,'Burlington,Rutland,Essex'],Montana:['MT',.3,'Billings,Bozeman,Missoula,Helena'],Wyoming:['WY',.15,'Cheyenne,Casper,Laramie,Sheridan'],'North Dakota':['ND',.25,'Fargo,Bismarck,Minot,Grand Forks'],'South Dakota':['SD',.3,'Sioux Falls,Rapid City,Pierre,Brandon'],Alaska:['AK',.1,'Anchorage,Fairbanks,Juneau']};
const ST_W={Texas:14,Florida:13,California:10,Georgia:9.5,Ohio:5,Alabama:4.6,Louisiana:4.6,Pennsylvania:3,Illinois:2.6,Missouri:2.2,Hawaii:1.2,Massachusetts:1.1};
for(const s in MORE_ST){ABBR[s]=MORE_ST[s][0];ST_W[s]=MORE_ST[s][1]}
const ST_ALL=Object.keys(ST_W).sort(), townsOf=s=>(STATES[s]||MORE_ST[s]?.[2]||'').split(',').filter(x=>x!=='Frederick Town');
const GEO={AL:[32.8,-86.8],GA:[33,-84],TX:[31.3,-97.5],LA:[30.9,-92],FL:[28.3,-82],TN:[35.8,-86.5],OK:[35.5,-97.3],MS:[32.9,-89.7],MO:[38.5,-92.5],SC:[34,-81],KY:[37.8,-85.3],AR:[34.9,-92.4],OH:[40.3,-82.8],MI:[42.8,-84.5],PA:[40.8,-77.6],OR:[44.5,-122.6],CA:[35.8,-119.5],WA:[47.4,-121.6],WI:[43.6,-89.4],IA:[42,-93.4],NE:[41,-97.5],MN:[45,-93.8],IL:[40.6,-89],MD:[39.1,-76.7],IN:[40,-86.2],NJ:[40.3,-74.5],KS:[38.5,-97],WV:[38.8,-80.6],UT:[40.4,-111.8],CO:[39.5,-104.9],AZ:[33.3,-111.9],NC:[35.6,-79.4],VA:[37.4,-77.8],NY:[42.2,-75.5],MA:[42.3,-71.9],ID:[43.7,-115.5],NV:[37.3,-116],HI:[21.3,-157.8],NM:[34.6,-106.3],ND:[47,-98],DE:[39.4,-75.6],CT:[41.6,-72.7],NH:[43.2,-71.5],RI:[41.7,-71.5],ME:[44.3,-69.8],VT:[44.1,-72.7],MT:[46.4,-111],WY:[42.3,-106],SD:[43.8,-97.5],AK:[61.2,-149.5]};
const milesOf=(a,b)=>{if(a===b)return 0;const x=GEO[a],y=GEO[b];if(!x||!y)return 900;return Math.hypot((x[0]-y[0])*69,(x[1]-y[1])*Math.cos((x[0]+y[0])*.00873)*69)};
const stPick=()=>wpick(ST_ALL,s=>ST_W[s]), nearSt=t=>wpick(ST_ALL,s=>ST_W[s]*(ABBR[s]===t.st?4:.12+Math.exp(-milesOf(ABBR[s],t.st)/420)));

// ---- what a recruit cares about ----
const WKEY=['win','pro','play','nil','home','school','coach'];
const WANT={win:'Winning',pro:'Getting to the pros',play:'Playing early',nil:'NIL money',home:'Close to home',school:'Academics',coach:'The coach'};
let wantC={w:null,m:null};
function wants(p){if(wantC.w!==W)wantC={w:W,m:new Map()};let o=wantC.m.get(p.i);if(o)return o;o={};let s=0;const n=trait(p).n;WKEY.forEach((k,j)=>{let v=Math.pow(hash(p.i,41+j),2.4)+.05;if(k==='home'&&n==='Homesick heart')v+=.7;if(k==='school'&&n==='Perfectionist')v+=.25;if(k==='nil'&&n==='Showman')v+=.3;if(k==='coach'&&n==='Quiet worker')v+=.2;o[k]=v;s+=v});for(const k of WKEY)o[k]/=s;o.top=[...WKEY].sort((a,b)=>o[b]-o[a]);wantC.m.set(p.i,o);return o}
const pub=p=>p.pot+(hash(p.i,9)-.5)*12;                       // what the recruiting services think. They miss on some
const rstar=p=>{const x=pub(p);return x>=86.5?5:x>=78.5?4:x>=71?3:x>=63?2:1}, rst=p=>'★'.repeat(rstar(p));
const ACAD={Stanford:99,Duke:97,Northwestern:97,'Notre Dame':95,Vanderbilt:95,Rice:94,California:93,UCLA:92,Michigan:91,Virginia:90,USC:88,'Georgia Tech':90,'North Carolina':88,'Wake Forest':86,'Boston College':85,Navy:93,Army:93,'Air Force':91,Tulane:84,Texas:84,Florida:84,Wisconsin:82,Illinois:82,Washington:80,Maryland:78,Purdue:80,'Ohio State':77,'Penn State':76,Georgia:77,SMU:78,Syracuse:76,UConn:74,UMass:73,'Texas A&M':75,Pittsburgh:75,'Virginia Tech':74,Minnesota:75,Rutgers:75,Miami:78,Clemson:72,BYU:73};
const acadOf=t=>(ACAD[t.n]??38+hash(t.i,88)*30)/100;

// ---- money, in thousands of dollars ----
const bigConf=t=>['SEC','Big Ten','Big 12','ACC'].includes(t.conf)||t.n==='Notre Dame';
const nilCap=t=>Math.round(Math.min(50,bigConf(t)?Math.max(11,12+(t.pr-50)*.87):cl(3+(t.pr-28)*.1,3,5)+Math.max(0,t.pr-58)*.8)*10)*100;
const fmM=k=>k>=1000?'$'+(k/1000).toFixed(k>=9950?0:1).replace(/\.0$/,'')+'M':'$'+(k>0?Math.round(k)+'K':0);
const rndK=x=>x<8?0:x<100?Math.round(x/5)*5:x<1000?Math.round(x/25)*25:Math.round(x/100)*100;
const NPOS={QB:2.3,RB:.85,WR:1.1,TE:.85,OL:1.15,DL:1.15,LB:.9,CB:1,S:.85,K:.2};
const colQ=p=>p.o*.7+p.pot*.3;
// the going rate. Players expect more from a school that has more, so the same kid costs Texas about twice what he costs UMass
const softK=x=>x>600?600+(x-600)*.2:x;
const worth=(p,t=myT())=>p.wo?0:rndK((t.lv==='col'?Math.pow(nilCap(t)/3000,.22):1.3)*rawW(p));
const rawW=p=>(p.lv==='hs'?softK(50*Math.exp((pub(p)-74)/5)*NPOS[p.pos]):(x=>x>1200?1200+(x-1200)*.35:x)(105*Math.exp((colQ(p)-66)/5.1)*NPOS[p.pos]));
const NEWCUT=.55;                                              // the rest of the budget may only be spent keeping your own players
const newPool=()=>{const c=nilCap(myT())*NEWCUT;return Math.round(W.u.role==='HC'?c:c*.4)};
const fifth=p=>p.lv==='col'&&p.yr===4&&p.o<79&&hash(p.i,77)<.5;  // five years to play five seasons: about half the seniors come back
const back1=p=>p.yr<4||fifth(p), MAXR=85;
// how many players a school wants at each spot, out of 85. Counted from real college rosters, 2009 to 2025, grouped by what each team ran and scaled to 85.
// Veer, Wing-T, Single Wing, 46 Bear and 5-2 had no team to count, so they are built from the closest ones that did. Order: RB WR TE OL, then DL LB CB S
const PLAN_O={'Air Raid':[6,16,2,15],'Run and Shoot':[6,16,2,15],'Spread Option':[7,13,4,15],'RPO Spread':[6,13,5,15],Pistol:[7,12,5,15],'West Coast':[8,11,5,15],'Pro Style':[7,11,6,15],'Power I':[9,10,5,15],Smashmouth:[8,7,8,16],'Flexbone Triple Option':[12,9,2,16],Veer:[10,9,4,16],'Wing-T':[13,5,6,15],'Single Wing':[12,7,5,15]};
const PLAN_D={'4-3':[14,11,8,7],'3-4':[11,14,8,7],'4-2-5 Nickel':[13,9,10,8],'3-3-5 Stack':[12,11,9,8],'46 Bear':[14,14,7,5],'Tampa 2':[14,11,7,8],'5-2 Monster':[17,9,7,7],'Cover 3 Press':[14,11,9,6]};
// a scheme you built yourself starts from the closest one and moves three spots for every starter you added or took away
function planFor(s,L,T_){const nm_=(s.n||'').replace(/^My /,''),ds=x=>sum(x.p.map((v,i)=>Math.abs(v-s.p[i])))*10-(x.n===nm_?5:0)-(!!x.gun===!!s.gun?1:0),b=[...L].sort((a,c)=>ds(a)-ds(c))[0],r=[...T_[b.n]],mn=L===OFFS?[4,4,2,14]:[8,6,5,4];
  s.p.forEach((v,i)=>r[i]+=(v-b.p[i])*3);for(let g=0;g<40;g++){const j=r.findIndex((v,i)=>v<mn[i]);if(j<0)break;const k=r.map((v,i)=>[v-mn[i],i]).sort((a,c)=>c[0]-a[0])[0][1];r[j]++;r[k]--}return r}
function planOf(t){const me=t.i===W.u.t,o=osch(t),d=dsch(t),k=[me,o.n,o.p,!!o.gun,d.n,d.p].join('|');return planC[k]=planC[k]||(()=>{const a=planFor(o,OFFS,PLAN_O),b=planFor(d,DEFS,PLAN_D),r={QB:me?4:3,K:me?2:1};
  const split=(n,ks,w,mn)=>{const z=sum(w),v=w.map((x,i)=>Math.max(mn[i],n*x/z)),q=v.map(Math.floor),od=v.map((x,i)=>[x-q[i],i]).sort((x,y)=>y[0]-x[0]);let left=n-sum(q);for(let i=0;left>0;i++,left--)q[od[i%od.length][1]]++;while(left<0){const j=q.map((x,i)=>[x-mn[i],i]).sort((x,y)=>y[0]-x[0])[0][1];q[j]--;left++}ks.forEach((x,i)=>r[x]=q[i])};
  split(me?39:24,['RB','WR','TE','OL'],a,me?[0,0,0,0]:[2,3,2,8]);split(me?40:28,['DL','LB','CB','S'],b,me?[0,0,0,0]:[5,3,3,3]);return r})()}
const planC={};
const planPos=p=>p.lv==='hs'&&W.board[p.i]?.pp||p.pos;       // you can sign a receiver to play running back
const myCommits=()=>Object.keys(W.board).map(P).filter(p=>p&&p.lv==='hs'&&p.cm===W.u.t);
const newSpent=()=>sum(myCommits().map(p=>W.board[p.i].n||0))+(W.u.role==='HC'?sum(allCommits().filter(p=>!W.board[p.i]).map(p=>p.nil||0)):0)+(W.sp||0);
// in the portal you are held to the whole budget as well, raises included
const payroll=t=>sum(roster(t).filter(p=>!p.px).map(payOf));
const portalLeft=()=>Math.max(0,W.u.role==='HC'?Math.min(newPool()-W.sp,nilCap(myT())-payroll(myT())):newPool()-W.sp);
const allCommits=()=>recPool().filter(p=>p&&p.lv==='hs'&&p.cm===W.u.t);
const spotsLeft=()=>MAXR-roster(myT()).filter(p=>!p.wo&&(W.ph==='season'||W.ph==='review'?back1(p):1)).length-(W.ph==='signing'||W.ph==='market'?0:allCommits().length);

// ---- who he would pick, worked out once a week ----
let RC=null;
const STRT={QB:1,RB:1,WR:3,TE:1,OL:5,DL:4,LB:3,CB:2,S:2,K:1};
function rctx(){const k=[W.y,W.w,W.ph,W.u.t,W.mr||0].join();if(RC&&RC.w===W&&RC.k===k)return RC;const mk_=W.ph==='market',X=[],by={};
  for(const t of W.tm){if(t.lv!=='col')continue;const l=roster(t).filter(p=>W.ph==="season"||W.ph==="review"?back1(p):1),tp={},op={},pl=planOf(t);for(const pos of POS){const q=l.filter(p=>p.pos===pos).map(colQ).sort((a,b)=>b-a);tp[pos]=q[STRT[pos]-1]??50;op[pos]=mk_?2:pl[pos]-l.filter(p=>p.pos===pos&&!p.wo).length}
    const g=t.w+t.l,x={i:t.i,t,pr:t.pr,st:t.st,tp,op,win:cl(t.pr/100*.6+(g>3?t.w/g:t.pr/100)*.4,0,1),pro:cl((t.pr-22)/72,0,1),nil:cl(.12+.88*Math.log(nilCap(t)/3000)/Math.log(50/3),.05,1),school:acadOf(t),coach:cl(t.hc.r/100,.1,.95),fl:54+(t.pr-34)*.33};X.push(x);by[t.i]=x}
  // real money: what each school has left for new players once it sets aside enough to keep the ones it has
  const cs={};if(!mk_)for(const p of recPool())if(p&&p.cm!=null&&!(p.cm===W.u.t&&W.board[p.i]))cs[p.cm]=(cs[p.cm]||0)+(p.nil||0);
  for(const x of X){const t=x.t,c=nilCap(t);x.cap=c;if(t.i===W.u.t&&W.u.role==='HC'){x.left=mk_?portalLeft():newPool()-newSpent();continue}
    if(mk_)x.left=Math.min(c*NEWCUT-(t.nsp||0),c-payroll(t));else{x.pool=cl(c-.85*sum(roster(t).filter(back1).map(p=>worth(p,t))),c*.25,c*NEWCUT);if(t.i===W.u.t)x.pool=Math.min(x.pool,c*NEWCUT*.6);x.left=x.pool-(cs[t.i]||0)}}
  RC={w:W,k,X,by,s:new Map(),d:{}};if(!mk_)for(const p of recPool())if(p&&p.cm!=null&&by[p.cm])by[p.cm].op[p.pos]--;return RC}
const rq=p=>p.lv==='hs'?pub(p):colQ(p);
const pst=p=>ABBR[p.st]||(p.town||'').slice(-2);
const payG=(n,ask)=>ask<20?(n>0?.75:.5):Math.min(1.3,.05+.6*Math.log2(1+n/ask));
// how well a school does on each thing he cares about, 0 to 1
function grade(p,x,k,me){if(k==='home'){const m=(RC.d[pst(p)]=RC.d[pst(p)]||{});return m[x.st]??(m[x.st]=pst(p)===x.st?1:.78*Math.exp(-milesOf(pst(p),x.st)/560))}if(k==='play')return cl(.5+(rq(p)-(p.lv==='hs'?3:0)-x.tp[p.pos])/(p.lv==='hs'?24:16),0,1);
  if(me){const b=offOf(p);if(k==='nil')return payG(b.n||0,worth(p));if(k==='coach')return cl(.15+(b.i||0)/50+W.u.rep/280+(p.c?.35:0),0,1.1)}return x[k]}
function fitOf(p,x,me){const w=wants(p),q=rq(p),tr=p.lv!=='hs',s=pst(p);let v=(x.pr-50)*(tr?.4+cl(q-64,-4,20)*.016:.42+cl(q-65,-6,26)*.021);if(s===x.st)v+=11;else if(milesOf(s,x.st)<260)v+=4;if(!me&&!tr)v+=x.coach*12*Math.min(1,W.w/15);
  for(const k of WKEY)v+=w[k]*(tr&&(k==='nil'||k==='play')?95:62)*(grade(p,x,k,me)-.5);return v+(hash(p.i,x.i+20)-.5)*16}
// some players will take less to be near home, win or get to the pros. The ones chasing money never do
const greedy=p=>{const w=wants(p);return w.top[0]==='nil'||w.nil>=.24};
const CUTW=['home','win','pro','school','coach'], CUTT={home:'stay close to home',win:'win a championship',pro:'get to the pros',school:'get that degree',coach:'play for this coach'};
function takeOf(p,x,me){if(greedy(p))return {k:1};const w=wants(p);let v=0,bk='',bv=0;for(const k of CUTW){const g=w[k]*Math.max(0,grade(p,x,k,me)-.42)/.58;v+=g;if(g>bv){bv=g;bk=k}}const c=Math.round(cl(v*1.25*(1-w.nil*2),0,.5)*20)/20;return {k:1-c,why:c>=.1?bk:''}}
const needOf=(p,x,me)=>{const a=worth(p,x.t);return a<20?0:Math.min(a,rndK(a*takeOf(p,x,me).k))};
const myNeed=p=>needOf(p,rctx().by[W.u.t],1);
// what a computer school puts on the table, or -1 when it cannot afford him
function bidOf(p,x,deep){const a=worth(p,x.t),n=needOf(p,x);if(n>Math.max(0,x.left))return deep&&x.pool&&n<=x.cap*NEWCUT-(x.pool-x.left)?n:-1;return Math.min(rndK(n+(a-n)*.4),Math.max(n,Math.floor(Math.max(0,x.left)/5)*5))}
const offOf=p=>(p.lv==='hs'?W.board[p.i]:W.po?.[p.i])||{};
function topsOf(p){const c=rctx();let l=c.s.get(p.i);if(l)return l;const q=rq(p),me=myT().lv==='col'?W.u.t:-1;l=[];for(const x of c.X)if(x.i!==me&&x.i!==p.t&&q>=x.fl&&(p.lv==='hs'||q>=x.tp[p.pos]-3))l.push([x.i,fitOf(p,x)]);l.sort((a,b)=>b[1]-a[1]);{const o=[],w=wants(p);for(const y of l){if(o.length>11)break;const x=c.by[y[0]];if(p.cm===y[0]){y[3]=p.nil||0;o.push(y);continue}const n=bidOf(p,x);if(n<0)continue;const a=worth(p,x.t);if(a>=20)y[1]-=w.nil*40*(1-n/a);y[3]=n;o.push(y)}l=o.sort((a,b)=>b[1]-a[1])}c.s.set(p.i,l);return l}
const myFit=p=>{const c=rctx(),b=offOf(p),x=c.by[W.u.t];return Math.max(W.u.role==='HC'?-99:fitOf(p,x),fitOf(p,c.by[W.u.t],1)+(b.i||0)+(p.c?((p.b||35)-35)*1.45:0)+W.u.sk.recruit*.8-(b.of||p.lv!=='hs'&&W.po?.[p.i]?((b.n||0)<myNeed(p)?greedy(p)?14:8:0):0))};
// where you stand with him: your odds, your place in line, and the schools ahead of you
const RT=5.2,HOLD=13;
function stand(p){const inC=myT().lv==='col',l=topsOf(p).map(([i,v,,n])=>[i,v+(p.cm===i?HOLD:0),0,n]);if(inC)l.push([W.u.t,myFit(p)+(p.cm===W.u.t?HOLD:0)]);l.sort((a,b)=>b[1]-a[1]);const m=l[0]?.[1]||0;let z=0;for(const x of l)z+=x[2]=Math.exp((x[1]-m)/RT);for(const x of l)x[2]/=z||1;const r=l.findIndex(x=>x[0]===W.u.t),me=l[r];
  return {l,r:r+1,sh:me?me[2]:0,lv:!me?0:r===0&&(l.length===1||me[2]>=.3)?4:r<3?3:r<6?2:m-me[1]<34?1:0}}
const ILV=['Not interested','Listening','Top 6','Top 3','You lead'];

// ---- your week ----
const recHours=()=>(W.u.role==='HC'?44:30)+W.u.sk.recruit*3;
const wkKey=()=>W.y*100+W.w+(W.ph==='season'?0:50);
const hoursUsed=()=>sum(Object.values(W.board).map(b=>b.h||0))+(W.sh?.[0]===wkKey()?W.sh[1]:0);
const homeG=()=>{for(let w=W.w;w<=LAST_REG.col;w++){const g=myGame(w);if(g&&!g.s&&g.h===W.u.t&&Object.values(W.board).filter(b=>b.vs===w).length<6)return [w,g]}return null};
const pitchG=(p,k)=>{const w=wants(p);rctx();return .5+w[k]/w[w.top[0]]*1.5*grade(p,RC.by[W.u.t],k,1)};
function boardWeek(){for(const i in W.board){const b=W.board[i],p=P(i);if(!p||p.lv!=='hs'){delete W.board[i];continue}if(b.h>0)b.i+=b.h*(.42+W.u.sk.recruit*.075)*pitchG(p,b.p||wants(p).top[0])/(1+b.i/14);else b.i=Math.max(0,b.i-.3);b.i=Math.min(40,b.i)}}
const rlog=(x,p,k)=>{(W.rl=W.rl||[]).push([x,p.i,k])};
const canTake=p=>{const b=W.board[p.i];return !!(b&&b.of&&(b.n||0)>=myNeed(p)&&spotsLeft()>0&&newSpent()+(b.n||0)<=newPool())};
function commitTo(p,i,quiet){const c=rctx();const od=c.by[p.cm],nw=c.by[i],bd_=i===W.u.t&&W.board[p.i]?.of;if(od){od.op[p.pos]++;if(p.nil)od.left+=p.nil}let n=0;if(nw&&!bd_){n=bidOf(p,nw,1);if(n<0)n=Math.max(0,Math.min(needOf(p,nw),Math.floor(Math.max(0,nw.left)/5)*5))}p.cm=i;if(nw){nw.op[p.pos]--;nw.left-=bd_?W.board[p.i].n||0:n}if(bd_)delete p.nil;else p.nil=n;const t=T(i),me=i===W.u.t;if(p.c)log(p,`Committed to ${t.n}`);if(quiet)return;
  if(me){news(`${nm(p)}, a ${rstar(p)}-star ${POSNAME[p.pos].toLowerCase()} from ${homeTown(p)}, commits to ${t.n}.`,{me:1,p:p.i,big:rstar(p)>=4});mail(p,nm(p),p.c?`I'm coming with you, Coach. ${memo(p)}Told my family tonight.`:pick([`I'm in, Coach. ${t.n} is home.`,`I told everybody else no. I'm coming to ${t.n}.`,`My mom cried when I told her. I'm committing, Coach.`]));rlog(`${nm(p)} committed to you`,p,'good')}
  else{if(W.board[p.i])rlog(`${nm(p)} chose ${t.n}`,p,'bad');if(rstar(p)===5||mine(p)&&p.c)news(`${nm(p)} (${p.pos}, ${homeTown(p)}) commits to ${t.n}${greedy(p)&&n>=500?` for ${fmM(n)} a year`:n&&n<worth(p,t)*.8&&takeOf(p,nw).why?`. He took less money to ${CUTT[takeOf(p,nw).why]}`:''}.`,{p:p.i,me:mine(p)?1:0});if(mine(p)&&p.b>38)mail(p,nm(p),`I picked ${t.n}, Coach. ${memo(p)}Wanted you to hear it from me first.`)}}
// he makes up his mind. final: signing day, nobody is left waiting
const room_=(x,p)=>x.op[p.pos]>0||p.lv==='hs'&&x.op[p.pos]>-1&&pub(p)>=x.tp[p.pos]+5;   // a school will always make room for a star
function decide(p,final){const c=rctx(),q=rq(p),G=()=>-Math.log(-Math.log(R()*.9998+.0001))*RT;let b=-1,bv=-1e9;const go_=(i,v)=>{v+=G();if(v>bv){bv=v;b=i}};for(const [i,v] of topsOf(p))if(room_(c.by[i],p)&&(p.cm===i||bidOf(p,c.by[i])>=0))go_(i,v+(p.cm===i?HOLD:0));if(myT().lv==='col'&&(p.lv==='hs'?canTake(p):canSign(p)))go_(W.u.t,myFit(p)+(p.cm===W.u.t?HOLD:0));
  // the rest of the staff works too: a coordinator's head coach signs his own players, and on signing day a head coach's assistants fill holes
  const mx=c.by[W.u.t];if(mx&&!offOf(p).of&&!W.po?.[p.i]&&p.t!==W.u.t&&(W.u.role!=='HC'||final&&p.lv==='hs'&&rstar(p)<=(mx.pr>=58?3:2))&&q>=(p.lv==='hs'?mx.fl:mx.tp[p.pos]-3)&&room_(mx,p)&&bidOf(p,mx)>=0&&(p.lv!=='hs'||allCommits().length<25)&&(W.u.role!=='HC'||needOf(p,mx)<=100)&&spotsLeft()>0)go_(W.u.t,fitOf(p,mx)+(p.cm===W.u.t?HOLD:0));
  if(b<0&&final)for(const x of c.X)if(x.i!==W.u.t&&x.i!==p.t&&room_(x,p)&&bidOf(p,x,1)>=0&&q>=x.fl-6&&(p.lv==='hs'||q>=x.tp[p.pos]-3))go_(x.i,fitOf(p,x));
  // a star with nowhere left to go: somebody finds him a spot
  if(b<0&&final&&p.lv==='hs'&&pub(p)>=71)for(const x of c.X)if(x.i!==W.u.t&&bidOf(p,x,1)>=0)go_(x.i,fitOf(p,x));
  return b}
const decW=p=>Math.floor((rstar(p)===5?7:2)+hash(p.i,61)*(rstar(p)===5?15:20));    // past week 17 means he is waiting for signing day
function recruitWeek(){W.rl=[];const col=myT().lv==='col';if(col){boardWeek();const g=myGame();for(const i in W.board){const b=W.board[i],p=P(i);if(b.vs===W.w&&g?.s){const won=(g.s[0]>g.s[1])===(g.h===W.u.t),w=wants(p),e=6+(won?4:-2)+w.win*(won?16:-6)+w.school*5+w.coach*7;b.i=Math.min(46,b.i+Math.max(2,e));b.vd=1;delete b.vs;rlog(`${nm(p)} visited. ${won?'He loved the locker room after the win':'You lost, but he stayed to talk'}`,p,won?'good':'')}}}
  RC=null;const pool=recPool().filter(Boolean);for(const p of pool){if(pub(p)<57)continue;const b=col&&W.board[p.i];if(p.cm==null){if(decW(p)===W.w){const i=decide(p);if(i>=0)commitTo(p,i)}}
    else if(b&&b.of){const s=stand(p);if(p.cm!==W.u.t&&b.h>0&&s.r===1&&s.sh>.55&&R()<.35&&canTake(p)){const o=T(p.cm).n;commitTo(p,W.u.t);rlog(`He flipped from ${o}`,p,'good')}else if(p.cm===W.u.t&&s.sh<.42&&R()<.14){RC.by[W.u.t].op[p.pos]++;RC.by[W.u.t].left+=b.n||0;delete p.cm;rlog(`${nm(p)} backed out and is open again`,p,'bad');news(`${nm(p)} reopens his recruitment.`,{me:1,p:p.i})}}}}
// ask him for a yes today
function askCommit(p){const b=W.board[p.i],s=stand(p);if(!canTake(p))return 'room';if(R()<(s.sh-.33)*1.35){commitTo(p,W.u.t);return 'yes'}b.nk=wkKey()+3;b.i=Math.max(0,b.i-3);return 'no'}

// ---- signing day ----
function openSigning(){for(const i of W.dc){const p=P(i);if(p)p.udfa=1}const me=myT(),inC=me.lv==='col',cols=W.tm.filter(t=>t.lv==='col'),got=[],lost=[],st=[],pts={};for(const t of cols)t.nsp=0;const _z=0;W.sg=[];RC=null;
  if(inC)for(let k=0;k<(W.u.since===W.y+1?5:1);k++)boardWeek();
  const pool=recPool().filter(p=>p&&p.lv==='hs').sort((a,b)=>pub(b)-pub(a));
  for(const p of pool){if(pub(p)<57)continue;const b=inC&&W.board[p.i];if(p.cm==null||b&&b.of){const i=decide(p,1);if(i>=0&&i!==p.cm)commitTo(p,i,1)}}
  W.ph='signing';for(const p of pool){if(p.cm==null)continue;const t=T(p.cm),b=W.board[p.i],s=rstar(p),f=T(p.t),was=p.c;if(b&&b.of)(t===me&&inC?got:lost).push(p.i);else if(inC&&t===me)st.push(p.i);const x=pts[t.i]=pts[t.i]||{i:t.i,n:0,p:0,s:[0,0,0,0,0,0]};x.n++;x.s[s]++;x.p+=Math.pow(Math.max(0,pub(p)-58),1.55)/Math.max(1,x.n-14);
    if(p.c)toCollegePos(p);p.from=f&&f.lv==='hs'?f.i:-1;leave(p);p.lv='col';p.yr=0;p.num=0;p.rec=0;join(p,t);p.sg=[W.y+1,t.i];if(b&&t===me&&b.of){p.nil=b.n||0;if(b.pp&&b.pp!==p.pos)moveTo(p,b.pp)}t.nsp=(t.nsp||0)+(p.nil||0);if(was){log(p,`Signed with ${t.n}`);W.sg.push(p.i)}}
  const L=Object.values(pts).sort((a,b)=>b.p-a.p);W.cr={y:W.y+1,top:L.slice(0,10),me:inC?[L.findIndex(x=>x.i===me.i)+1,pts[me.i]]:null};W.sp=inC?sum(got.concat(W.u.role==='HC'?st:[]).map(i=>P(i).nil||0)):0;W.sr={got,lost,st};
  // everyone else graduates into real life
  for(const t of W.tm.filter(t=>t.lv==='hs'))for(const p of roster(t))if(p.yr===4){if(p.c){const l=pick(LIVES);log(p,cap(l));retire(p,l)}else{leave(p);delete W.pl[p.i]}}
  for(const i of W.recs)if(P(i)&&P(i).lv==='hs')delete W.pl[i];W.recs=[];W.board={};fillCol()}
// squeezed out at a big school, he finds a smaller one that can use him
function moveDown(p){if(p.wo||!freeMove(p))return dropCol(p);const c=W.tm.filter(t=>t.lv==='col'&&t.i!==p.t&&t.i!==W.u.t&&t.pr<T(p.t).pr),l=[...Array(14)].map(()=>c.length&&pick(c)).filter(Boolean).map(t=>[t,roster(t).filter(q=>q.pos===p.pos&&!q.c).sort((a,b)=>a.pot+a.o-b.pot-b.o)[0]]).filter(x=>x[1]&&x[1].pot+x[1].o<p.pot+p.o-4).sort((a,b)=>b[0].pr-a[0].pr)[0];if(!l)return dropCol(p);const f=T(p.t);dropCol(l[1]);if(p.c)log(p,`Moved on from ${f.n} to ${l[0].n}`);if(p.yr>=4)p.xg=1;else p.xu=(p.xu||0)+1;join(p,l[0])}
// everybody has enough players, and nobody has too many
function fillCol(cut=1){for(const t of W.tm)if(t.lv==='col'&&t.i!==W.u.t){const pl=planOf(t);for(const pos of POS){let l=roster(t).filter(p=>p.pos===pos);for(let n=l.length;n<pl[pos];n++){const p=mk('col',pos,1,61+(t.pr-60)*.12+nrm()*4,nearSt(t));p.yr=0;p.by++;p.nil=0;join(p,t)}
      if(cut&&l.length>pl[pos])l.sort((a,b)=>(a.pot+a.o+(a.c?20:0)-(a.wo?60:0))-(b.pot+b.o+(b.c?20:0)-(b.wo?60:0))).slice(0,l.length-pl[pos]).forEach(moveDown)}}
  fillMine(cut)}
// your own roster: 85 men. Walk-ons cover whatever you did not fill, and make room when you sign somebody
function dropWO(p){leave(p);if(p.s?.length||(p.b||0)>58){const l=pick(LIVES);log(p,cap(l));retire(p,l)}else delete W.pl[p.i]}
function fillMine(cut,mid){const t=myT();if(t.lv!=='col')return;const pl=planOf(t),at=k=>roster(t).filter(p=>p.pos===k);
  if(cut)for(const k of POS){const l=at(k),w=l.filter(p=>p.wo).sort((a,b)=>a.o+a.pot-b.o-b.pot);w.slice(0,Math.max(0,l.length-pl[k])).forEach(dropWO)}
  if(cut&&t.r.length>MAXR){const out=[];for(let n=t.r.length-MAXR;n>0;n--){const l=roster(t),x=p=>(p.wo?-300:0)-(at(p.pos).length>pl[p.pos]?60:0)+(at(p.pos).length<=startN(t,p.pos)?900:0)+p.pot+p.o,p=l.sort((a,b)=>x(a)-x(b))[0];if(p.wo)dropWO(p);else{out.push(nm(p));dropCol(p)}}if(out.length)news(`Over the ${MAXR}-man limit, so you let go of ${lst(out)}.`,{me:1})}
  for(let g=0;t.r.length<MAXR&&g<90;g++){const k=[...POS].sort((a,b)=>(pl[b]-at(b).length)/pl[b]-(pl[a]-at(a).length)/pl[a])[0];if(pl[k]<=at(k).length)break;const p=mk('col',k,mid?ri(1,4):1,56.5+(t.pr-60)*.1+nrm()*3.5,nearSt(t));if(!mid){p.yr=0;p.by++}p.nil=0;p.wo=1;join(p,t)}}
// a walk-on who wins a job gets his scholarship
function walkOns(){const t=myT();if(t.lv==='col')for(const p of roster(t))if(p.wo&&p.yr>1&&depth(t,p.pos).findIndex(q=>q.i===p.i)<startN(t,p.pos)){delete p.wo;log(p,'Earned a scholarship');bond(p,14);news(`${nm(p)} walked on, won a job and earned a scholarship.`,{me:1,p:p.i});mail(p,nm(p),'I called my parents from the parking lot, Coach. A scholarship. I could not even talk.')}}

// ---- the portal. One free move as an undergraduate, one more as a graduate, and a free move any time the head coach leaves ----
const freeMove=p=>T(p.t)?.nc===W.y||(p.yr>=4?!p.xg:!p.xu);
const moveRule=p=>T(p.t)?.nc===W.y?'His coach left, so this move is free':p.yr>=4?(p.xg?'Already used his graduate move. He would sit out a year':'Graduate transfer. He can play right away'):p.xu?'Already used his one free move. He would sit out a year':'First transfer. He can play right away';
const payOf=p=>p.nil??rndK(worth(p)*.8);
const canSign=p=>{const b=W.po?.[p.i];return !!(b&&spotsLeft()>0&&(b.n||0)>=myNeed(p)&&(b.n||0)<=portalLeft())};
const idxOf=(t,p)=>depth(t,p.pos).findIndex(q=>q.i===p.i);
function whyGo(p,t){const w=wants(p),i=idxOf(t,p),v=worth(p,t),c=nilCap(t),o={},x=rctx().by[t.i],nd=needOf(p,x,t.i===W.u.t),pd=t.i===W.u.t?W.kp?.[p.i]??payOf(p):payOf(p),gr=greedy(p);o.play=i>=STRT[p.pos]&&colQ(p)>60?.1+w.play*.35:0;o.nil=Math.max(cl((v/c-.035)*3,0,.5)*(gr?1.2:.2+w.nil*1.6),nd<20?0:cl(1-pd/nd,0,1)*(gr?1.1:.55)*cl(v/150,.1,1));o.home=w.home*cl(milesOf(pst(p),t.st)/1500,0,1)*.4;o.coach=t.nc===W.y?.1+w.coach*.5:0;o.win=t.w/(t.w+t.l||1)<.35?w.win*.25:0;return o}
const WHYT={play:'wants to play',nil:'can make more somewhere else',home:'wants to be closer to home',coach:'came here for the last coach',win:'is tired of losing'};
// a computer school keeps its best players first, for as little as they will take, and stops when the money is gone
function payAI(t){const x=rctx().by[t.i],c=nilCap(t);let a=c*.94-(t.nsp||0);for(const [p,v] of roster(t).filter(p=>p.yr>=1).map(p=>[p,worth(p,t)]).sort((m,n)=>n[1]-m[1])){const n=needOf(p,x),y=n<=a?Math.min(rndK(n+(v-n)*.25),a):Math.max(0,Math.floor(a*.4/5)*5);p.nil=Math.round(y);a-=p.nil}}
function openPortal(){W.mr=0;W.po={};W.prt=[];W.kp={};W.mres=[];rctx();for(const t of W.tm)if(t.lv==='col'&&t.i!==W.u.t)payAI(t);RC=null;for(const t of W.tm)if(t.lv==='col'&&t.i!==W.u.t)for(const p of roster(t)){if(p.yr<1)continue;const o=whyGo(p,t),k=Object.keys(o).sort((a,b)=>o[b]-o[a])[0];let q=sum(Object.values(o))*.85;if(!freeMove(p))q*=.06;if(R()<q){p.px=k;W.prt.push(p.i)}}
  const t=myT();if(t.lv==='col'){for(const p of roster(t))W.kp[p.i]=payOf(p);if(W.u.role!=='HC')payAll()}}
const keepLeft=()=>nilCap(myT())-W.sp-sum(roster(myT()).filter(p=>p.yr>=1).map(p=>W.kp?.[p.i]??payOf(p)));
function keepRisk(p){const t=myT(),o=whyGo(p,t),v=worth(p),r=v<20?1:(W.kp[p.i]||0)/Math.max(5,myNeed(p)),w=wants(p);let q=o.play*.7+o.home*.5+o.coach*.4+o.win*.6+Math.max(0,1-r)*(greedy(p)?.95:.25+w.nil*.9)*cl(v/150,.15,1)-Math.max(0,r-1)*.2;q-=((p.b||40)-45)*.0065;if(!freeMove(p))q*=.1;return cl(q,.01,.92)}
function payAll(){const l=roster(myT()).filter(p=>p.yr>=1).map(p=>[p,worth(p),myNeed(p)]);for(const [p] of l)W.kp[p.i]=0;const L=Math.max(0,keepLeft()),N=sum(l.map(x=>x[2]))||1,k=Math.min(1,L/N),e=k<1?0:cl((L-N)/(sum(l.map(x=>x[1]-x[2]))||1),0,1);for(const [p,v,n] of l)W.kp[p.i]=Math.floor((n*k+(v-n)*e)/5)*5}
function doMove(p,t){const f=T(p.t),free=freeMove(p),c=f.nc===W.y;if(p.yr>=4)p.xg=1;else if(!c)p.xu=(p.xu||0)+1;if(!free)p.so=W.y+1;const b=W.po[p.i],x=rctx().by[t.i],me=t.i===W.u.t,n=me&&b?b.n||0:Math.max(0,bidOf(p,x));join(p,t);p.nil=n;x.left-=n;t.nsp=(t.nsp||0)+n;p.num=p.num||0;if(p.c)log(p,`Transferred from ${f.n} to ${t.n}${p.yr>=4?' as a graduate':''}`);if(me){if(b||W.u.role==='HC')W.sp+=n;bond(p,6)}rctx().by[t.i].op[p.pos]--;delete p.px}
// one stretch of the January window. The last one settles everybody
function portalRound(){const t=myT(),me=t.i;if(W.mr===0){if(t.lv==='col')for(const p of roster(t)){if(p.yr<1||p.wo)continue;if(R()<keepRisk(p)){const o=whyGo(p,t);if((W.kp[p.i]||0)<myNeed(p)*.8&&worth(p)>=50)o.nil+=.4;p.px=Object.keys(o).sort((a,b)=>o[b]-o[a])[0];W.prt.push(p.i);W.mres.push([p.i,'out']);news(`${nm(p)} enters the transfer portal.`,{p:p.i,me:1})}else p.nil=W.kp[p.i]}W.mr=1;RC=null;return}
  RC=null;const last_=W.mr>=3;for(const p of W.prt.map(P).filter(Boolean).sort((a,b)=>colQ(b)-colQ(a))){const b=W.po[p.i];if(!last_&&R()>.38+(W.mr-1)*.12)continue;const f=p.t,i=decide(p);if(i<0){if(!last_)continue;W.prt=W.prt.filter(x=>x!==p.i);delete p.px;if(f===me){p.nil=Math.min(payOf(p),Math.max(0,rndK(keepLeft())));W.mres.push([p.i,'back'])}continue}
    W.prt=W.prt.filter(x=>x!==p.i);const own=f===me;doMove(p,T(i));if(own)W.mres.push([p.i,'gone',i]);else if(b)W.mres.push([p.i,i===me?'yes':'no',i])}
  W.mr++;if(last_)W.prt=[]}
function closePortal(){while(W.mr<=3)portalRound();fillCol();W.po={};W.kp={};W.sp=0;RC=null}
const sitOuts=()=>{walkOns();for(const t of W.tm)if(t.lv==='col')for(const p of roster(t))if(p.so){if(p.so===W.y){p.inj=23;p.sus=1;p.it='sitting out after a second transfer'}delete p.so}};
// one update let your high school or pro players slip into the college portal. Bring them home
function fixStray(){if(W.fs)return;W.fs=1;for(const t of W.tm)if(t.lv==='col')for(const p of roster(t)){const j=p.j||[],k=j.findIndex(x=>/^Transferred from /.test(x[3]));if(k<0)continue;const m=/^Transferred from (.+) to /.exec(j[k][3]),nmd=W.tm.filter(x=>x.n===m[1]),lv=k?j[k-1][2]:p.s?.length?p.s[p.s.length-1].lv:nmd.some(x=>x.lv==='col')?'col':nmd[0]?.lv;if(!lv||lv==='col')continue;const f=nmd.find(x=>x.lv===lv);if(!f)continue;
  delete p.xu;delete p.xg;delete p.so;delete p.nil;if(/second transfer/.test(p.it||'')){delete p.inj;delete p.sus;delete p.it}if(lv==='hs'&&p.yr>4){p.yr-=4;continue}p.j=j.filter((x,i)=>i<k||!/^Transferred from /.test(x[3]));join(p,f);if(lv==='pro')p.ct=p.ct||2}}
// careers saved before this: kids come from everywhere, and the old board carries over
function fixRec(){fixStray();if(!W.r85){W.r85=1;if(myT().lv==='col'&&!['signing','market'].includes(W.ph))fillMine(0,1)}if(W.rv)return;W.rv=1;for(const i of W.recs){const p=P(i);if(p&&!p.c&&!W.board[i]){p.st=stPick();delete p.town}}for(const t of W.tm)if(t.lv==='col')for(const p of roster(t))if(!p.st&&!p.town)p.st=nearSt(t);for(const i in W.board){const b=W.board[i];b.of=1;b.n=0;b.h=(b.h||0)*3}if(W.ph==='market'){const l=myT().lv;W.po={};W.kp={};W.mr=l==='col'?1:4;W.sp=0;W.mres=l==='col'?[]:W.mres;for(const i of W.prt||[])if(P(i))P(i).px='play';if(l==='col')W.prt=(W.prt||[]).filter(i=>!mine(P(i)))}}
