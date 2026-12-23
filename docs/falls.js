// ---------- Tackles: every hit is one planned movement. He wraps up, his arms stay on the runner, and both men go down in a recorded human fall ----------
const Phys=(()=>{
// points on a body, used for contact with the ground and with the man underneath: 0-1 hips, 2-3 shoulders, 4 head, 5-6 elbows, 7-8 wrists, 9-10 knees, 11-12 ankles, 13 mid spine
const RAD=[.15,.15,.14,.14,.17,.06,.06,.05,.05,.09,.09,.08,.08,.17],BONE=[10,13,4,7,-1,5,8,6,9,11,14,12,15,2],N=14,CORE=[0,1,2,3,4,13,9,10];
let bodies=[],goal=null,V,Qs;const init=()=>{V=[...Array(10)].map(()=>new THREE.Vector3());Qs=[...Array(8)].map(()=>new THREE.Quaternion())};
const sm=t=>{t=cl(t,0,1);return t*t*(3-2*t)},ang=a=>Math.atan2(Math.sin(a),Math.cos(a)),buf=new Float32Array(65);
const clear=()=>{for(const b of bodies)release(b.m);bodies=[];goal=null};
function release(m){m.rag=null;m.bo[0].position.set(0,m.hy||.98,0);m.g.position.y=0}
function points(b){const m=b.m,A=V[0];m.g.updateMatrixWorld(true);for(let i=0;i<N;i++){if(i===4)A.set(0,.14,0).applyMatrix4(m.bo[3].matrixWorld);else if(i===13)A.set(0,-.08,0).applyMatrix4(m.bo[2].matrixWorld);else A.setFromMatrixPosition(m.bo[BONE[i]].matrixWorld);b.p[i*3]=A.x;b.p[i*3+1]=A.y;b.p[i*3+2]=A.z}}
// how long each fall takes to put him on the ground
const LAND={fFront:.42,fFrontB:.44,fBack:.56};
function make(m,o){if(!V)init();const s=m.b.scale.y,g=m.g.position,b={m,s,w:m.p?.wt||200,role:o.role||'',age:0,k:0,p:new Float32Array(N*3),r:RAD.map((r,i)=>r*s*(i<2||i===13?1+(m.fa||0)*.35:1)),x0:g.x,z0:g.z,vx:0,vz:0,x:g.x,z:g.z,f0:m.g.rotation.y,on:[],th:0,up:0,v:[0,0,0],...o};
  b.clip=o.clip+(Math.random()<.5?'L':'R');b.T=b.t0+LAND[o.clip]/b.rate+.12;m.rag=b;m.fall=m.fall||.01;m.sa=0;m.os=null;points(b);bodies.push(b);return b}
// one man going down by himself: a dive that missed, or a defender put on his back
function add(m,vx,vz,o={}){if(m.rag)return m.rag;const back=o.role==='push',d=back?.42:.3,f=back?m.g.rotation.y:Math.atan2(vx,vz);return make(m,{role:o.role,clip:back?'fBack':Math.random()<.5?'fFront':'fFrontB',t0:0,rate:back?1.15:1.05,vx,vz,ex:m.g.position.x+vx*d,ez:m.g.position.z+vz*d,f1:f})}
// two men: car goes down on the spot E, tk stays attached to him. how: 'fwd' both fall ahead, 'over' he runs the tackler over, 'back' he is knocked back
function hit(car,tk,E,o){const how=o.how,hold=o.hold,a=make(car,{role:'car',clip:how==='back'?'fBack':Math.random()<.5?'fFront':'fFrontB',t0:hold,rate:how==='back'?1.2:1,vx:o.cx,vz:o.cz,ex:E[0],ez:E[1],f1:how==='back'?Math.atan2(-o.tx,-o.tz):car.g.rotation.y+cl(ang(Math.atan2(o.tx,o.tz)-car.g.rotation.y),-.55,.55)*.7});
  const b=make(tk,{role:'tk',clip:how==='over'?'fBack':Math.random()<.5?'fFront':'fFrontB',t0:how==='over'?Math.max(0,hold-.12):o.type==='low'?0:hold+.03,rate:how==='over'?1.2:1,car:a,at:o.type,f1:Math.atan2(o.tx,o.tz)});rel(b,a,how==='over'?-.1:how==='back'?.42:o.type==='low'?.98:.74,how==='over'?.34:how==='back'?.26:.12);if(how==='over')a.on.push(b);else b.on.push(a);
  if(how==='over'){bodies.splice(bodies.indexOf(b),1);bodies.splice(bodies.indexOf(a),0,b);b.f1=ang(a.f1+Math.PI)}a.pile=b.pile=1;goal={b:a,x:E[0],z:E[1],dir:o.dir};return a}
// where he ends up, measured from the man he is holding
function rel(b,a,d,side){const q=Math.random()<.5?-1:1;b.o0=[b.x0-a.x,b.z0-a.z];b.o1=[-Math.sin(b.f1)*d+Math.cos(b.f1)*side*q,-Math.cos(b.f1)*d-Math.sin(b.f1)*side*q]}
// a teammate gets there late and piles on
function join(m,a,f){const b=make(m,{role:'tk',clip:Math.random()<.5?'fFront':'fFrontB',t0:0,rate:1.05,car:a,at:'mid',f1:f});rel(b,a,.8,.15);b.on.push(a);for(const o of bodies)if(o!==b&&o!==a&&o.car===a)b.on.push(o);b.pile=1;return b}
// path from full speed to the spot, never past it and back
function path(b,dt){const x=b.x,z=b.z;if(b.car){const a=b.car,t=sm(b.age/Math.max(.35,b.T-.12));b.x=a.x+b.o0[0]+(b.o1[0]-b.o0[0])*t;b.z=a.z+b.o0[1]+(b.o1[1]-b.o0[1])*t}
  else{const t=cl(b.age/b.T,0,1),dx=b.ex-b.x0,dz=b.ez-b.z0,g=Math.hypot(dx,dz)||1e-3,al=(b.vx*dx+b.vz*dz)/g,v=cl(al,0,2.7*g/b.T),h=t*t*(3-2*t),q=t*(1-t)*(1-t)*b.T*v/g+h;b.x=b.x0+dx*q;b.z=b.z0+dz*q}
  b.v[0]=(b.x-x)/dt;b.v[2]=(b.z-z)/dt}
function dress_(b,dt){const m=b.m,bo=m.bo,st=b.role==='tk'?'wrap':b.role==='car'?'carry':b.role==='push'?'cock':'',mx=m.x,mz=m.z,v0=m.v,f0=m.fall,d0=m.dv0,h0=m.h,u=(b.age-b.t0)*b.rate/Moves.CL[b.clip].d,k=b.k=sm((b.age-b.t0)/.17);
  const f=b.f0+ang(b.f1-b.f0)*sm(b.age/(b.t0+.32));m.x=b.x;m.z=b.z;m.ox=m.oz=0;m.h=f;m.fall=0;m.v=Math.min(8,Math.hypot(b.v[0],b.v[2]));if(b.v[0]*Math.sin(f)+b.v[2]*Math.cos(f)<-.4)m.v=Math.min(m.v,1.6);m.g.rotation.y=f;if(k<1)Art.pose(m,dt,st);
  m.x=mx;m.z=mz;m.v=v0;m.fall=f0;m.dv0=d0;m.h=h0;m.g.position.set(b.x,0,b.z);m.g.rotation.y=f;b.f=f;const kp=1-k;m.b.position.multiplyScalar(k<1?kp:0);m.b.rotation.set(m.b.rotation.x*kp,0,m.b.rotation.z*kp);
  if(k>0){Moves.at(b.clip,u,buf);const q=Qs[0];for(let i=0;i<16;i++){if(i===6||i===9)continue;if(b.role==='car'&&i>3&&i<6&&k<1)continue;if(b.role==='car'&&i>3&&i<6)continue;q.set(buf[i*4],buf[i*4+1],buf[i*4+2],buf[i*4+3]);if(k>=1)bo[i].quaternion.copy(q);else bo[i].quaternion.slerp(q,k)}const y0=k>=1?0:bo[0].position.y;bo[0].position.set(0,y0*(1-k)+buf[64]*k,0)}
  const y1=bo[0].position.y,qb=Qs[1].copy(bo[0].quaternion);points(b);
  // rest on the turf
  let lo=9;for(let i=0;i<N;i++)lo=Math.min(lo,b.p[i*3+1]-b.r[i]);const set=k*(u>.55?1:0);b.gr=(b.gr||0)+((lo<0?-lo:-lo*set)-(b.gr||0))*Math.min(1,dt*(lo<0?30:9));if(k<=0)b.gr=0;
  // and on whoever is underneath: tip him up from the feet by as much as it takes
  const s=b.s,sn=Math.sin(f),cs=Math.cos(f),fz=((b.p[33]+b.p[36])/2-b.x)*sn+((b.p[35]+b.p[38])/2-b.z)*cs;let th=0,rest=0;const sg=Math.abs(fz)<.2?0:fz<0?1:-1;
  if(k>.2)for(const o of b.on)for(const i of CORE)for(const j of CORE){const dx=b.p[i*3]-o.p[j*3],dz=b.p[i*3+2]-o.p[j*3+2],R=(b.r[i]+o.r[j])*.66,d=dx*dx+dz*dz;if(d>=R*R)continue;const need=o.p[j*3+1]+Math.sqrt(R*R-d)-b.p[i*3+1]-b.gr;if(need<=0)continue;const arm=Math.abs((b.p[i*3]-b.x)*sn+(b.p[i*3+2]-b.z)*cs-fz),t=sg&&arm>.3?Math.min(.34,need/arm):0;th=Math.max(th,t);rest=Math.max(rest,Math.min(.45,need-t*arm))}
  const e=Math.min(1,dt*13),kk=sm((b.age-b.t0-.05)/.4);b.th+=(th*kk-b.th)*e;b.up+=(Math.min(rest*kk,Math.max(0,.85*s-y1*s))-b.up)*e;const c=Math.cos(b.th),S=Math.sin(b.th)*sg,z=-fz/s,y=y1;
  if(k>0){const q=Qs[2].setFromAxisAngle(V[1].set(1,0,0),-b.th*sg);bo[0].quaternion.copy(q.multiply(qb));bo[0].position.set(0,y*c+z*S+(b.gr+b.up)/s,fz/s+z*c-y*S)}
  m.sh.scale.set(1.15+.1*k,1.15+.5*k,1);if(k>0)m.sh.material.opacity=.7;points(b);b.y=(b.p[1]+b.p[4])/2;if(!b.down&&k>.9&&b.y<.5+b.up){b.down=1;b.thud=1}}
// hands: hold on to him with both arms, elbows bent only the way elbows bend
function arms(b,dt){const a=b.car,m=b.m,bo=m.bo;if(!a)return;const w=b.hw=Math.min(1,(b.hw||0)+dt/.1);if(b.clip.startsWith('fBack')&&b.k>.6){b.hw=Math.max(0,w-dt/.08);if(b.hw<=0)return}
  const j=b.at==='low'?[9,10]:b.at==='high'&&b.k<.5?[2,3]:[0,1],cx=(a.p[j[0]*3]+a.p[j[1]*3])/2,cy=(a.p[j[0]*3+1]+a.p[j[1]*3+1])/2+(b.at==='low'?0:.1),cz=(a.p[j[0]*3+2]+a.p[j[1]*3+2])/2,sn=Math.sin(b.f),cs=Math.cos(b.f),[H,E,W,T,X,Y]=V.slice(1),[qa,qb,qc,qd]=Qs.slice(2);
  for(let i=0;i<2;i++){const t=i?7:4,sd=i?1:-1;H.setFromMatrixPosition(bo[t].matrixWorld);E.setFromMatrixPosition(bo[t+1].matrixWorld);W.setFromMatrixPosition(bo[t+2].matrixWorld);T.set(cx+sn*.08+cs*sd*.17,Math.max(.1,cy),cz+cs*.08-sn*sd*.17);const A=H.distanceTo(E),B=E.distanceTo(W),d=cl(H.distanceTo(T),.25*b.s,(A+B)*.985),be=Math.PI-Math.acos(cl((A*A+B*B-d*d)/(2*A*B),-1,1));
    qa.setFromAxisAngle(X.set(1,0,0),-be);bo[t+1].quaternion.slerp(qa,w);bo[t].getWorldQuaternion(qb);qc.copy(qb).multiply(bo[t+1].quaternion);X.copy(bo[t+1].position).applyQuaternion(qb).add(Y.copy(bo[t+2].position).applyQuaternion(qc)).normalize();Y.copy(T).sub(H).normalize();qd.setFromUnitVectors(X,Y);qa.set(0,0,0,1).slerp(qd,w);qb.premultiply(qa);bo[t].parent.getWorldQuaternion(qc);bo[t].quaternion.copy(qc.invert().multiply(qb))}}
function step(dt){if(!bodies.length||dt<=0)return;for(const b of bodies)b.age+=dt;for(const b of bodies)if(!b.car)path(b,dt);for(const b of bodies)if(b.car)path(b,dt);for(const b of bodies)dress_(b,dt);for(const b of bodies)arms(b,dt)}
return {add,hit,join,step,clear,get on(){return bodies.length},get bodies(){return bodies},get holds(){return bodies.filter(b=>b.car).map(b=>({on:b.hw>.5}))},get goal(){return goal},pel:b=>[b.x,b.y??.95,b.z]}})();
