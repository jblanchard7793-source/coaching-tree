// ---------- The original weekly decisions; events.js holds the rest. {p} last name, {f} first name. fx: b bond, o attribute bump, pot, team bond, inj weeks, rep, mem = what he remembers
const EV=[
 {id:'ride',lv:['hs'],x:'{f} {p} is still sitting on the curb an hour after practice. His ride is not coming. It is starting to rain.',c:[
  ['Drive him home',{b:12,mem:'the night you drove me home in the rain'},'You talk about everything but football. He laughs once. It\'s the first time you\'ve heard it.'],
  ['Wait with him and draw up plays',{b:8,o:.6,k:4,mem:'drawing plays in the rain waiting on my ride'},'He sees the coverage before you finish drawing it.'],
  ['Tell him to call someone',{b:-6},'He nods. He walks. It\'s four miles.']]},
 {id:'job',lv:['hs'],x:'{f} has been falling asleep in film. It turns out he\'s closing at a gas station five nights a week. The money goes to rent.',c:[
  ['Find him a better job with the boosters',{b:13,o:.8,mem:'you finding me that job when my family needed it'},'Same money, home by nine. His mother leaves a pie on your porch.'],
  ['Excuse him from film',{b:6,o:-.3},'He\'s grateful. He\'s also a step slow on Friday.'],
  ['Team rules are team rules',{b:-10,tb:.8},'The team notices you\'re consistent. {f} notices something else.']]},
 {id:'grades',lv:['hs','col'],x:'{f} is failing algebra. If the grade stands, he\'s ineligible. A teacher hints that it could be "looked at."',c:[
  ['Get him a tutor and sit in with him',{b:9,o:.4,k:4,mem:'you sitting through algebra with me'},'He passes with a 74 and tapes the test inside his locker.'],
  ['Take the teacher up on it',{b:2,rep:-3,luck:[.75,'Nobody says a word. You think about it more than you expected.',{},'It gets out. The school board has questions, and so does the newspaper.',{rep:-6,sec:-15}]},''],
  ['Bench him until he fixes it',{b:-4,pot:.8,tb:.6,mem:'you benching me until I got my grades right'},'He is furious for nine days. Then he passes on his own.']]},
 {id:'hurt',need:p=>p.st1&&!p.inj,x:'{f} tweaked his knee Tuesday. The trainer calls it 50-50. {f} says, "I\'m playing. Don\'t you dare sit me."',c:[
  ['Sit him this week',{b:-2,inj:1,mem:'you protecting me from myself when my knee was bad'},'He won\'t look at you Thursday. In ten years he\'ll thank you.'],
  ['Let him play',{luck:[.68,'He plays through it and limps off grinning.',{b:7},'He goes down in warmups. The stadium goes quiet.',{b:-5,inj:7}]},''],
  ['Leave it to his family and the doctor',{b:4,luck:[.5,'Cleared. You all sleep better.',{},'Not cleared. One week off, no hard feelings.',{inj:1}]},'']]},
 {id:'bench',need:p=>!p.st1&&p.yr>=3,x:'{f} knocks on your door. "I\'ve waited my turn. Just tell me straight. Am I ever going to play?"',c:[
  ['Tell him the truth: probably not',{b:5,pot:.6,mem:'you telling me the truth when nobody else would'},'Long silence. "Okay. Then I\'ll make the scout team the best in the state." He does.'],
  ['Promise him snaps',{b:8,feat:1},'He floats out of the room. Now you owe him.'],
  ['Move him to a new role',{luck:[.5,'He takes to it like he was born there.',{o:1.6,b:8},'It never clicks, but he appreciates the try.',{b:2}]},'']]},
 {id:'fight',x:'{f} and a teammate throw punches at practice. It started over something said about somebody\'s family.',c:[
  ['Make them run together until they talk',{b:4,tb:1.2,mem:'running gassers until we made peace'},'Forty minutes in, one of them cracks a joke. By dinner they\'re inseparable.'],
  ['Suspend {f} a week',{b:-11,inj:1,tb:.8},'The message lands. So does the resentment.'],
  ['Let the captains handle it',{luck:[.6,'They handle it. You have real leaders.',{tb:2.2},'They don\'t. The room splits for a week.',{tb:-1.8}]},'']]},
 {id:'grief',x:'{f}\'s grandmother passed away Monday. She raised him. The funeral is on game day.',c:[
  ['Take the whole team to the funeral',{b:18,tb:2.5,mem:'looking back in that church and seeing the whole team'},'Every one of them in a jersey and a tie. {f} can\'t speak. He doesn\'t need to.'],
  ['Tell him to be with his family',{b:9,inj:1,mem:'you telling me football could wait'},'He misses the game and never forgets that you made it easy.'],
  ['Leave the choice to him',{b:3},'He plays. He points at the sky after every snap.']]},
 {id:'party',lv:['hs','col'],x:'A photo is going around. {f} and three others at a party on Saturday, red cups in hand. Nobody else has seen it yet.',c:[
  ['Pull all four in and make them tell the team',{b:3,tb:1.8,mem:'having to stand up in front of the team and own it'},'It is the longest three minutes of their lives. The room respects it.'],
  ['Suspend them for a half',{b:-5,tb:.8,rep:.5},'The first half is ugly. The parents are louder than the students.'],
  ['Delete it and say nothing',{b:4,luck:[.6,'It blows over.',{},'It surfaces anyway, along with the fact that you knew.',{rep:-4,tb:-1}]},'']]},
 {id:'film',need:p=>p.o>40,x:'{f} asks if he can come in Sunday mornings and watch film with you. Just him.',c:[
  ['Every Sunday, bring donuts',{b:12,o:1.4,k:4,pot:1,mem:'Sunday mornings, donuts and film'},'By week three he\'s calling out plays before the snap.'],
  ['Give him the password to the film room',{b:4,o:.7,k:4},'He uses it. The log says 2 a.m. some nights.'],
  ['You need Sundays off',{b:-4},'"No, I get it, Coach." He does get it. That\'s sort of the problem.']]},
 {id:'cleats',lv:['hs'],x:'The equipment manager says {f}\'s cleats are held together with athletic tape. He hasn\'t told anyone.',c:[
  ['Leave a new pair in his locker, no note',{b:7,o:.4,k:0,mem:'the cleats that showed up in my locker'},'He asks around. You shrug. He knows.'],
  ['Get new cleats for the whole team',{b:5,tb:1.6,rep:-.4},'You spend the budget twice over. Nobody gets singled out.'],
  ['Mention it to him',{b:-3},'"They\'re fine, Coach." He\'s embarrassed. He tapes them tighter.']]},
 {id:'captain',need:p=>p.st1&&p.yr>=3,x:'The team needs a captain. The vote is split between {f} and a louder, more popular teammate.',c:[
  ['Give it to {f}',{b:12,tb:1,cap:1,mem:'the day you made me captain'},'He clears his throat, looks at the floor, then looks up. "Okay. Here\'s how it\'s going to go."'],
  ['Give it to the popular one',{b:-6,tb:.4},'{f} claps with everyone else.'],
  ['No captains this year',{tb:-.6},'It feels like a missed chance.']]},
 {id:'dad',lv:['hs'],x:'{f}\'s father corners you in the parking lot. "My boy ought to be getting the ball more. Everybody in this town knows it but you."',c:[
  ['Hear him out, change nothing',{b:2},'He runs out of steam. {f} texts later: "Sorry about my dad."'],
  ['Show him the film',{b:5,rep:.5},'He goes quiet at the third missed block. "Huh," he says. "Okay, Coach."'],
  ['Feature {f} this week',{b:7,feat:1,tb:-.9},'He gets his touches. The staff exchanges looks.']]},
 {id:'offercol',lv:['hs'],need:p=>p.yr>=3&&stars(p)>=2,x:'{f} has a college camp the same weekend as your team retreat. A scout told him to come.',c:[
  ['Drive him there yourself',{b:14,pot:.6,mem:'that drive to camp with the windows down'},'Six hours each way. He runs the fastest time of his life.'],
  ['Send him with your blessing',{b:7,pot:.3},'He comes back with a T-shirt and a new walk.'],
  ['The team comes first',{b:-9,tb:1},'He stays. He\'s polite about it for the rest of the year.']]},
 {id:'quit',x:'{f} leaves his helmet on your desk. "I don\'t think I love it anymore, Coach."',need:p=>p.b<58&&p.yr<4,c:[
  ['Ask him what he does love, and listen',{b:14,mem:'you asking what I loved instead of why I was quitting'},'He talks for an hour about engines. Then he picks the helmet back up.'],
  ['Give him a week off',{b:6,inj:1},'Six days later he\'s the first one on the field.'],
  ['Challenge him',{luck:[.45,'It lights something in him.',{b:5,o:1.2},'He plays out the year, but something has gone out of him.',{b:-14,pot:-1.5}]},'']]},
 {id:'youngqb',need:p=>p.pos==='QB'&&p.yr<=2,x:'{f} threw three picks in the scrimmage. He\'s alone at midfield long after the lights go off.',c:[
  ['Walk out and play catch',{b:13,o:.8,k:3,mem:'playing catch in the dark after the worst day I ever had'},'Neither of you says anything for the first fifty throws.'],
  ['Simplify the playbook for him',{b:4,o:.8,k:4,fam:-4},'Fewer plays. More confidence.'],
  ['Let him work it out',{luck:[.5,'He does. You see it in his eyes on Monday.',{o:1.2,k:3},'He starts aiming the ball.',{o:-1,k:2}]},'']]},
 {id:'letter',lv:['hs','col'],x:'{f} wrote his English paper about you. His teacher slipped you a copy.',need:p=>p.b>55,c:[
  ['Tell him what it meant',{b:9,mem:'what you said about my paper'},'He pretends to be mortified. He stands taller all week.'],
  ['Keep it in your desk, say nothing',{b:1},'You read it again before every big game.']]},
 {id:'weight',lv:['hs','col'],need:p=>['OL','DL','LB','TE','RB'].includes(p.pos),x:'{f} wants to put on fifteen pounds fast. A guy at his gym is offering "help."',c:[
  ['Build him a real meal plan',{b:7,o:1.2,k:1,mem:'the meal plan with the peanut butter sandwiches'},'Eggs, rice, peanut butter, repeat. It works.'],
  ['Tell him to stay away and leave it there',{b:0,luck:[.7,'He listens.',{},'He doesn\'t. He tests positive and sits.',{inj:4,b:-3}]},''],
  ['Take it to his parents',{b:-4,pot:.4},'He\'s angry. He\'s also safe.']]},
 {id:'agent',lv:['col'],need:p=>p.o>=74,x:'An agent has been buying {f} dinners. He says every school looks the other way.',c:[
  ['Report it yourself',{b:-5,rep:2,inj:1},'One game suspension. Cleaner conscience, thinner depth chart.'],
  ['Sit down with {f} and his mom',{b:9,mem:'you at my mom\'s kitchen table, laying it all out'},'She does the rest.'],
  ['You didn\'t see anything',{luck:[.65,'Nothing comes of it.',{},'The investigation has your name in it.',{rep:-9,sec:-20}]},'']]},
 {id:'nil',lv:['col'],need:p=>p.st1,x:'Another school is offering {f} serious money to transfer. He came to you before he answered.',c:[
  ['Raise the money to match it',{b:9,tb:-.8,rep:-.3},'He stays. By noon everyone in the locker room knows the number.'],
  ['Show him his path here',{luck:[.7,'"I\'m not going anywhere, Coach."',{b:10,mem:'you showing me my future on a whiteboard'},'He stays for now, but his bag is half packed.',{b:-9}]},''],
  ['Tell him to do what\'s right for his family',{b:7,mem:'you telling me to do right by my family'},'He takes two days, then knocks. "I\'m staying."']]},
 {id:'home',lv:['col'],need:p=>p.yr===1,x:'{f} is a long way from {town}. He\'s eating alone and calling home four times a day.',c:[
  ['Have him over for dinner',{b:14,mem:'dinner at your house my freshman year'},'He does the dishes without being asked. He comes back the next week with two others.'],
  ['Pair him with a senior',{b:6,tb:.6},'A week later you hear him laughing down the hall.'],
  ['Everyone goes through it',{b:-6},'He does get through it, mostly on his own.']]},
 {id:'switch',lv:['hs','col'],need:p=>!p.st1&&p.o>38,x:'Your staff is split on {f}. Half think he\'s playing out of his natural technique and want to rebuild it midseason.',c:[
  ['Rebuild it now',{o:-1,pot:2.6,b:2},'He looks lost for two weeks. The staff sees something coming.'],
  ['Wait for spring',{o:.3,b:1},'No harm done. No leap, either.'],
  ['Ask {f} what he thinks',{b:8,pot:1,mem:'you asking me how I wanted to do it'},'He has been thinking about it longer than any of you.']]},
 {id:'press',lv:['col','pro'],need:p=>p.st1,x:'{f} vented to a reporter about his role. It\'s the lead story this morning.',c:[
  ['Defend him publicly',{b:12,rep:-.5,mem:'you having my back at that podium'},'"He\'s a competitor. I\'d be worried if he wasn\'t mad."'],
  ['Handle it behind closed doors',{b:3,tb:.5},'It\'s a loud ten minutes, then a quiet handshake.'],
  ['Bench him a series',{b:-12,tb:1},'Message sent. His agent sends one back.']]},
 {id:'vet',lv:['pro'],need:p=>p.yr>=7,x:'{f} is losing a step, and he knows it. He asks if he should mentor the kid who will take his job.',c:[
  ['Ask him to lead that room',{b:10,tb:1.8,mem:'the way you let me go out with some dignity'},'The rookie follows him everywhere. The whole position group gets better.'],
  ['Tell him the job is still his',{b:6,o:.6},'He believes you. For now, so do you.'],
  ['Be blunt about the end',{b:-4,rep:.3},'He appreciates it, eventually.']]},
 {id:'rook',lv:['pro'],need:p=>p.yr<=1,x:'{f} just bought a car that costs more than his father ever made. He\'s late to a meeting for the third time.',c:[
  ['Call his family, together',{b:8,o:.6,mem:'you calling my dad with me in the room'},'His dad has some thoughts about the car.'],
  ['Fine him the maximum',{b:-7,o:.4},'He\'s early every day after that. He doesn\'t say hello.'],
  ['Assign him a veteran roommate',{b:4,o:.8,tb:.5},'The veteran goes to bed at nine. So does {f}.']]},
 {id:'hosp',x:'A nine-year-old at the local children\'s hospital wants to meet {f}. He\'s the boy\'s favorite player. It would cost him a practice.',c:[
  ['Go with him',{b:10,rep:1,mem:'that kid at the hospital'},'The boy wears {f}\'s jersey to bed. {f} is quiet the whole way home, then says, "Can we go back?"'],
  ['Send the whole position group',{b:4,tb:1.8,rep:1},'It becomes a weekly tradition.'],
  ['After the season',{b:-3},'You write it on the calendar. {f} asks about it twice.']]},
 {id:'wild',lv:['hs'],need:p=>p.st1,x:'{f} drew up a trick play on a napkin. It\'s a double pass. It is, objectively, insane.',c:[
  ['Put it in for this week',{luck:[.5,'It works in practice, and the team goes wild.',{b:11,tb:1.8,mem:'the napkin play'},'It fails so badly in practice that it becomes a legend.',{b:7,tb:1.2,mem:'the napkin play'}]},''],
  ['Laminate it and hang it up',{b:6,tb:.8},'"Someday," you tell him.'],
  ['Focus on your assignment, son',{b:-4},'He crumples it.']]}];
// ---------- Drawing, wording and resolving events ----------
const DISC=['minor','pminor','serious','pserious','arrest','class'], CATW={minor:1,pminor:1.6,serious:1.2,pserious:1.3,arrest:.8,class:.9,home:1.1,body:.8,room:1.05,town:1,media:.8,money:.9,good:1.25,you:.35,alum:1.1,old:1.5};
for(const e of EV)e.cat='old';
const ALLEV=[...EV,...SC], EVX=Object.fromEntries(ALLEV.map(e=>[e.id,e]));
const STORES=['the gas station on Route 9','the dollar store','the hardware store','the bowling alley','the sporting goods store','the burger place by the highway'],DAYS=['Monday','Tuesday','Wednesday','Thursday'];
const sdy=(e,k,a)=>a[Math.floor(hash((e?.sl||1)+k*101,k+3)*a.length)];
const lst=a=>a.length<2?a[0]||'':a.slice(0,-1).join(', ')+' and '+a[a.length-1];
function fillT(x,p,e){const g=(e?.g||[]).map(P),n=e?.n||1,M={f:p?.fn,p:p?.ln,q:g[0]?.ln||'a teammate',r:g[1]?.ln||'a teammate',town:(p?.town||'home').split(',')[0],us:e?.us||myT().n,opp:e?.op||'the rival',h:n>1?'them':'him',hs:n>1?'their':'his',day:sdy(e,1,DAYS),store:sdy(e,2,STORES),teacher:sdy(e,3,['Mrs. ','Mr. ','Ms. '])+sdy(e,4,LAST)};return x.replace(/\{(\w+)\}/g,(m,k)=>M[k]??m)}
const evC=v=>{const e=EVX[v.id];if(!v.k)return e.c;return v.k.map(k=>k[0]==='o'?e.c[+k[1]]:RS[v.rs||e.cat][{h:'hard',m:'mid',s:'soft'}[k[0]]][+k[1]])};
const isStart=(t,p)=>{const n={QB:1,RB:osch(t).p[0],WR:Math.max(1,osch(t).p[1]),TE:Math.max(1,osch(t).p[2]),OL:5,DL:dsch(t).p[0],LB:dsch(t).p[1],CB:dsch(t).p[2],S:dsch(t).p[3],K:1}[p.pos];return depth(t,p.pos).slice(0,n).includes(p)};
const fresh=(id,yrs=5)=>{const y=(W.seen=W.seen||{})[id];return y===undefined?1:W.y-y>=yrs?.12:0};
function makeEv(e,p,pool){const t=myT(),v={id:e.id,p:p?p.i:0,sl:ri(1,9e5),us:t.n,n:DISC.includes(e.cat)||e.all?(e.n||1):1},g=myGame();if(g)v.op=T(g.h===t.i?g.a:g.h).n;
  const need=/\{r\}/.test(JSON.stringify([e.x,e.c]))||e.n===3?2:/\{q\}/.test(JSON.stringify([e.x,e.c]))||e.n===2?1:0;
  if(need){const o=pool.filter(q=>q.i!==p?.i&&(!e.n||e.n<2||!DISC.includes(e.cat)||!e.need||e.need(q))),same=e.id&&/{q}, his best|take his job|same side|jersey number/.test(e.x)?o.filter(q=>q.pos===p.pos):[];v.g=[];for(let i=0;i<need;i++){const l=(i===0&&same.length?same:o).filter(q=>!v.g.includes(q.i));const q=l.length?pick(l):pick(pool.filter(q=>q.i!==p?.i&&!v.g.includes(q.i)));if(q)v.g.push(q.i)}}
  if(RS[e.cat]&&DISC.includes(e.cat)){if(e.ph==='spring')v.rs='off';const r=RS[v.rs||e.cat],own=e.c.map((_,i)=>'o'+i).slice(0,2);v.k=[...own,...[['h','hard'],['m','mid'],['s','soft']].map(([a,b])=>a+ri(0,r[b].length-1))].slice(0,4)}
  (W.seen=W.seen||{})[e.id]=W.y;W.lc=[e.cat,...(W.lc||[])].slice(0,3);if(p)p.evn=W.y;
  if(e.cat==='arrest')news(`${nm(p)} (${t.n}) was arrested this week.`,{p:p.i,me:1});return v}
const trouble=p=>[.35,.4,.4,1.5,2.4,.8,.5,1.3,.9,1.9,.4,.8][p.tr]*(1+(p.trb||0)*.5)*(p.cap===W.y?.3:1);
function pickEvent(ph){const t=myT(),all=roster(t).filter(p=>runs(sideOf(p))||(W.u.role==='HC')),ps=all.filter(p=>!p.inj);for(const p of all)p.st1=isStart(t,p);
  while(W.q?.length){const f=W.q.shift(),p=P(f.p);if(!p)continue;const l=SC.filter(e=>e.fu===f.fu);if(f.fu==='again'?(p.t===-3&&p.dt===t.i&&p.yr+(W.y-p.dy)<=4&&t.lv!=='pro'):mine(p))return makeEv(wpick(l,e=>e.w),p,all)}
  const al=Object.values(W.pl).filter(p=>p.c&&!mine(p)&&(p.b||0)>45&&!p.hof);
  const ok=ALLEV.filter(e=>!e.fu&&(e.ph||'')===(ph||'')&&(!e.lv||e.lv.includes(t.lv))&&fresh(e.id)>0&&(!e.wk||ph||(W.w>=e.wk[0]&&W.w<=e.wk[1]))&&!((e.np||e.cat==='town')&&W.u.role!=='HC')&&(e.cat!=='alum'||al.length>2)&&(e.n!==3||ps.length>5));
  for(let k=0;k<12;k++){const cats=[...new Set(ok.map(e=>e.cat))];if(!cats.length)return null;const c=wpick(cats,c=>(CATW[c]||1)*(W.lc?.[0]===c?.1:W.lc?.includes(c)?.45:1));const es=ok.filter(e=>e.cat===c);const e=wpick(es,e=>fresh(e.id)*(e.wk?3:1));
    if(e.np)return makeEv(e,null,all);const d=DISC.includes(e.cat);const cand=(e.al?al.filter(e.al):ps).filter(p=>(!e.need||e.need(p))&&!(d&&p.pos==='K'));if(!cand.length){ok.splice(ok.indexOf(e),1);continue}
    const p=wpick(cand,p=>e.al?Math.max(1,(p.b||0)-35)*(p.evn===W.y?.1:1):(p.st1?2.2:1)*(p.evn===W.y?.25:1)*(d?trouble(p):1)*(e.cat==='arrest'&&p.yr>=4?1.6:1));return makeEv(e,p,e.al?all:ps)}return null}
// Some weeks are quiet. The longer it has been quiet, the likelier something is.
function drawEvent(){smallNews();if(W.q?.length){const v=pickEvent();if(v){W.qt=0;return v}}const q=W.qt||0,go=R()<[.42,.62,.9][Math.min(q,2)];if(!go){W.qt=q+1;return null}W.qt=0;return pickEvent()}
function drawOff(ph){W.qt=0;return R()<.8?pickEvent(ph):null}
function smallNews(){const t=myT();let n=R()<.4?0:R()<.75?1:2;const ps=roster(t).filter(p=>!p.inj&&runs(sideOf(p)));for(const p of ps)p.st1=isStart(t,p);while(n-->0&&ps.length>4){const l=NOTES.map((e,i)=>[e,'n'+i]).filter(([e,k])=>e.lv.includes(t.lv)&&fresh(k,2)>0);if(!l.length)return;const [e,k]=wpick(l,([e,k])=>fresh(k,2)*(e.f.sus||e.f.inj?.75:1));W.seen[k]=W.y;const c=ps.filter(p=>!p.inj&&!(e.f.sus&&p.pos==='K'));const p=pick(c),q=pick(c.filter(x=>x!==p)),r=pick(c.filter(x=>x!==p&&x!==q)),v={sl:ri(1,9e5),g:[q.i,r.i],us:t.n,n:1},g=myGame();if(g)v.op=T(g.h===t.i?g.a:g.h).n;
  const x=fillT(e.x,p,v);(W.notes=W.notes||[]).unshift({y:W.y,w:W.w,p:p.i,x,o:e.f.sus||e.f.inj?1:0});W.notes.length=Math.min(W.notes.length,30);for(const m of e.f.n>1?[p,q]:[p]){fx(m,{...e.f,...(e.f.inj?{why:e.f.it}:{})});log(m,x)}}}
// a call-up fills in whenever a suspension or a departure leaves a position short
function callUp(t,pos){if(prog(t)&&roster(t).filter(p=>!p.inj).length>=20)return;const need=Math.max({QB:1,RB:osch(t).p[0],WR:Math.max(2,osch(t).p[1]),TE:Math.max(1,osch(t).p[2]),OL:5,DL:dsch(t).p[0],LB:dsch(t).p[1],CB:dsch(t).p[2],S:dsch(t).p[3],K:1}[pos],1);let n=0;while(roster(t).filter(p=>p.pos===pos&&!p.inj).length<need&&n++<3){const p=mk(t.lv,pos,t.lv==='pro'?2:ri(1,2),{hs:50,col:66,pro:76}[t.lv]+nrm()*3,t.lv==='hs'?W.state:pick(Object.keys(STATES)));if(t.lv==='hs')p.town=t.n+', '+ABBR[W.state];if(t.lv==='pro')p.ct=1;join(p,t);log(p,t.lv==='hs'?'Called up from the JV':t.lv==='col'?'Made the team as a walk-on':'Signed off the street');news(`${nm(p)} is ${t.lv==='hs'?'called up from JV':t.lv==='col'?'added as a walk-on':'signed'} to help at ${POSNAME[pos].toLowerCase()}.`,{p:p.i,me:1})}}
function goAway(p,life,kicked){const t=myT(),pos=p.pos;p.dt=t.i;p.dy=W.y;delete p.inj;delete p.it;delete p.sus;delete p.hf;if(W.u.gp.feat===p.i)W.u.gp.feat=0;retire(p,life);p.life=life;news(`${nm(p)} is ${kicked?'dismissed from':'no longer with'} ${tn(t)}.`,{p:p.i,me:1});callUp(t,pos);if(kicked){W.later.push(R()<.5&&t.lv!=='pro'?{y:W.y,w:W.w+ri(3,5),p:p.i,k:'ev',fu:'again'}:{y:W.y+1,w:ri(1,8),p:p.i,k:'after'})}}
function fx(p,f){const t=myT();if(f.tb)roster(t).forEach(q=>bond(q,f.tb));if(f.rep)W.u.rep=cl(W.u.rep+f.rep,5,100);if(f.sec)W.u.sec=cl(W.u.sec+f.sec,0,100);if(f.fam)for(const [s,k] of [['off','fo'],['def','fd']])if(runs(s))t[k]=cl(t[k]+f.fam,0,100);if(!p)return;
  if(f.b)bond(p,f.b);if(f.o){const k=f.k??ri(0,3);p.a[k]=cl(p.a[k]+f.o*4,10,99);calc(p)}if(f.pot)p.pot=cl(p.pot+f.pot,38,99);if(f.mem){p.mem=p.mem||[];if(!p.mem.includes(f.mem))p.mem.push(f.mem)}
  if(!mine(p)&&!f.back)return;
  if(f.inj&&!(p.inj>=f.inj)){p.inj=f.inj;p.it=f.why||(f.inj>3?'knee sprain':'held out')}if(f.sus){p.inj=Math.max(p.inj||0,f.sus);p.sus=W.ph==='season'?1:2;p.it=f.why||'suspended'}if(f.clr&&p.sus){delete p.inj;delete p.it;delete p.sus}if(f.half)p.hf=1;if(f.feat)W.u.gp.feat=p.i;if(f.cap){p.cap=W.y;log(p,'Named team captain')}
  if(f.back){p.yr+=W.y-p.dy;delete p.life;join(p,t);log(p,`Back with ${tn(t)}`);news(`${nm(p)} is back with ${tn(t)}.`,{p:p.i,me:1})}
  if(f.inj||f.sus)callUp(t,p.pos);if(f.kick)goAway(p,t.lv==='pro'?'was released and is out of football':'was dismissed from the team',1);else if(f.leave)goAway(p,'stepped away from the team')}
const later=(n,o)=>{const off=W.ph!=='season';W.later.push({y:W.ph==='camp'||!off?W.y:W.y+1,w:off?Math.max(1,n-2):W.w+n-1,...o})};
const lastDisc=v=>{const e=EVX[v.id];return DISC.includes(e.cat)?(W.disc||[]).find(d=>d.cat===e.cat&&W.y-d.y<=1&&d.t===W.u.t&&d.p!==v.p):null};
function choose(i){const v=W.ev,e=EVX[v.id],p=v.p?P(v.p):null,c=evC(v)[i],f=c[1],d=DISC.includes(e.cat)||f.s!==undefined;const grp=[p,...(v.n>1?(v.g||[]).slice(0,v.n-1).map(P):[])],me=fillT(c[0],p,v);let x=Array.isArray(c[2])?pick(c[2]):c[2];
  const prev=DISC.includes(e.cat)?lastDisc(v):null,st=p&&mine(p)?isStart(myT(),p):0;
  const run=(f)=>grp.forEach((q,k)=>fx(q,k?{...f,tb:0,rep:0,sec:0,fam:0}:f));run(f);if(f.luck){const ok=R()<f.luck[0];x=ok?f.luck[1]:f.luck[3];run(ok?f.luck[2]:f.luck[4])}
  x=fillT(x||'',p,v);
  if(prev&&f.s!==undefined){const g=prev.s-f.s,o=P(prev.p);if(o&&g>=2){const star=st&&!prev.st;fx(null,{tb:star?-2.2:-1.1});x+=star?` The room noticed. ${o.ln} did something like this, and he sat. ${o.ln} was a backup.`:` A few players bring up ${o.ln}, who got a lot worse for this.`}else if(o&&g===0&&f.s>=2){fx(null,{tb:.7});x+=` It is the same thing ${o.ln} got. Nobody is surprised, and that is the point.`}}
  if(DISC.includes(e.cat)){(W.disc=W.disc||[]).unshift({y:W.y,w:W.w,cat:e.cat,s:f.s||0,p:v.p,st:st?1:0,t:W.u.t,l:me});W.disc.length=Math.min(W.disc.length,24);grp.forEach(q=>q.trb=(q.trb||0)+1)}
  if(f.then)later(f.then[1],{p:v.p,k:'ev',fu:f.then[0]});
  if(p&&e.cat!=='you')grp.forEach(q=>log(q,`${d&&e.cat!=='old'?fillT(e.x,p,v)+' You chose: ':''}${me}. ${x}`));W.ev={...v,done:1,pick:i,x};if(p&&(f.b||0)>=10&&mine(p)&&R()<.4)later(ri(3,6),{p:p.i,k:'thanks'})}
function runLater(l){const p=P(l.p);if(!p)return;if(l.k==='ev'){(W.q=W.q||[]).push(l);return}if(l.k==='after'){if(p.t===-3){bond(p,22);const x=pick(['is working construction and coaching little league on weekends','got his GED and is working at the plant','is two years sober and says so proudly']);p.life=p.lv==='hs'?pick(['is working construction','finished school and works at the plant']):x;log(p,cap(p.life));mail(p,nm(p),pick([`I was mad at you for a long time. I'm not anymore. You did what you had to do. I'm doing okay, Coach. I ${p.lv==='hs'?'work full time now':'got my head right'}. Just wanted you to know.`,`You probably don't want to hear from me. I drove past the field last night and sat there a while. I'm sorry for how it ended. I'm doing better.`]))}return}if(l.k==='thanks')mail(p,pick(['his mother','his grandfather','his older sister','his dad'])+' ('+p.ln+' family)',pick([`You don't know me well, but I wanted to say thank you. ${p.fn} comes home different now. He talks about you at dinner.`,`${p.fn} told me what you did. We don't have much to give back, but there's a seat at our table any Sunday.`,`I've watched a lot of coaches come through here. Not many of them see the kid before the player. Thank you for ${p.fn}.`]))}
