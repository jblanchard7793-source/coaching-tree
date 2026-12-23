// ---------- Tackle physics: weighted bodies with joints, muscles that give out, grips that can break ----------
const Phys=(()=>{
// points on a body: 0 hip R, 1 hip L, 2 shoulder R, 3 shoulder L, 4 head, 5-6 elbows, 7-8 wrists, 9-10 knees, 11-12 ankles, 13 mid spine
const MASS=[.13,.13,.12,.12,.08,.03,.03,.018,.018,.07,.07,.04,.04,.16], RAD=[.14,.14,.12,.12,.15,.06,.06,.05,.05,.085,.085,.09,.09,.14], BONE=[10,13,4,7,-1,5,8,6,9,11,14,12,15,2],N=14;
const STICK=[[0,1],[2,3],[0,13],[1,13],[2,13],[3,13],[2,4],[3,4],[13,4],[2,5],[5,7],[3,6],[6,8],[0,9],[9,11],[1,10],[10,12]];
// how far joints may fold: pairs that can get close but never closer than this share of their standing distance
const FOLD=[[0,2,.72],[1,3,.72],[0,3,.72],[1,2,.72],[0,11,.36],[1,12,.36],[2,7,.3],[3,8,.3],[9,10,.7],[11,12,.8],[9,2,.36],[10,3,.36],[9,1,.75],[10,0,.75],[5,13,.6],[6,13,.6],[7,13,.38],[8,13,.38]];
const SEG=[[-1,-2,.155],[2,3,.13],[0,9,.095],[1,10,.095],[9,11,.075],[10,12,.075],[2,5,.07],[3,6,.07],[4,4,.15]];
const G=10.7;let bodies=[],holds=[],goal=null,H=null;const tmp=()=>new THREE.Vector3();let A_,B_,C_,Q_,M_,X_,Y_,Z_,Qi,VV;
const init=()=>{A_=tmp();B_=tmp();C_=tmp();X_=tmp();Y_=tmp();Z_=tmp();Q_=new THREE.Quaternion();Qi=new THREE.Quaternion();M_=new THREE.Matrix4();VV=[...Array(16)].map(()=>new THREE.Quaternion())};
const clear=()=>{for(const b of bodies)release(b.m);bodies=[];holds=[];goal=null};
function release(m){m.rag=null;m.bo[0].position.set(0,m.hy||.98,0);m.g.position.y=0}
function joints(m,out){m.g.updateMatrixWorld(true);for(let i=0;i<N;i++){if(i===4){A_.set(0,.14,0).applyMatrix4(m.bo[3].matrixWorld)}else if(i===13)A_.set(0,-.08,0).applyMatrix4(m.bo[2].matrixWorld);else A_.setFromMatrixPosition(m.bo[BONE[i]].matrixWorld);out[i*3]=A_.x;out[i*3+1]=A_.y;out[i*3+2]=A_.z}}
const REST=[[-.1,.96],[.1,.96],[-.29,1.63],[.29,1.63],[0,1.99],[-.29,1.29],[.29,1.29],[-.29,.98],[.29,.98],[-.1,.52],[.1,.52],[-.1,.1],[.1,.1],[0,1.28]],RD=(i,j)=>Math.hypot(REST[i][0]-REST[j][0],REST[i][1]-REST[j][1]);
// hand a man over to physics, keeping the pose and speed he had
function add(m,vx,vz,o={}){if(!A_)init();if(m.rag)return m.rag;const s=m.b.scale.y,b={m,s,p:new Float32Array(N*3),o:new Float32Array(N*3),v:new Float32Array(N*3),t:new Float32Array(N*3),im:MASS.map(q=>1/(q*(m.p?.wt||200))),w:m.p?.wt||200,r:RAD.map((r,i)=>r*s*(i<2||i===13?1+(m.fa||0)*.35:1)),age:0,str:o.str??1,legs:o.legs??1,fade:o.fade??.45,up:o.up??1,role:o.role||''};joints(m,b.p);
  // a little of the swing of each arm and leg comes along
  const f=m.g.rotation.y,sn=Math.sin(f),cs=Math.cos(f),sw=Math.cos(m.ph||0)*Math.min(1,m.v/7)*2.6;for(let i=0;i<N;i++){const k=i===9||i===11?-sw*(i===11?1.5:1):i===10||i===12?sw*(i===12?1.5:1):i===7?sw:i===8?-sw:0,h=i===4||i===2||i===3?o.lean||0:0;b.v[i*3]=vx+sn*(k+h);b.v[i*3+1]=(o.vy||0)*(i>8&&i<13?.3:1);b.v[i*3+2]=vz+cs*(k+h)}
  m.rag=b;m.fall=m.fall||.01;bodies.push(b);return b}
// put his hands on the other man. at: the points he grabs, by height of the hit
function grab(a,c,at,strong=1){for(const [w,k] of [[7,0],[8,1]])holds.push({a,c,w,t:at[k],l:.1,on:0,age:0,strong:strong*(.75+Math.random()*.6)})}
const steer=(b,x,z,dir,back)=>{goal={b,x,z,dir,back,t:0}};
const cr=(ax,ay,az,bx,by,bz,o)=>{o[0]=ay*bz-az*by;o[1]=az*bx-ax*bz;o[2]=ax*by-ay*bx};
function frame(p,h,a,b,c1,c2,out){ // body axes from two side points and the line between the middles
  X_.set(p[b*3]-p[a*3],p[b*3+1]-p[a*3+1],p[b*3+2]-p[a*3+2]).normalize();Y_.copy(c2).sub(c1).normalize();Z_.crossVectors(X_,Y_).normalize();X_.crossVectors(Y_,Z_).normalize();M_.makeBasis(X_,Y_,Z_);out.setFromRotationMatrix(M_)}
const mid=(p,a,b,o)=>o.set((p[a*3]+p[b*3])/2,(p[a*3+1]+p[b*3+1])/2,(p[a*3+2]+p[b*3+2])/2), pt=(p,a,o)=>o.set(p[a*3],p[a*3+1],p[a*3+2]);
function frames(b,p){const h=mid(p,0,1,A_).clone(),s=mid(p,2,3,B_).clone(),q=pt(p,13,C_).clone();b.qp=b.qp||new THREE.Quaternion();b.qc=b.qc||new THREE.Quaternion();frame(p,0,0,1,h,q,b.qp);frame(p,0,2,3,q,s,b.qc);return h}
const ta=new Float32Array(N*3);
// muscles: the whole body is drawn toward the pose the animation would have it in, without adding spin or push from nowhere
const MG=[1,1,1,1,.8,.45,.45,.35,.35,.9,.9,.8,.8,1];
function drive(b,dt){const m=b.m,st=b.role==='tk'?'wrap':b.role==='car'?'carry':b.role==='push'?'cock':'wrap';const f0=m.fall,d0=m.dv0,v0=m.v;m.fall=0;m.v=b.role==='car'?cl(m.v,2.5,7):Math.min(m.v,5);Art.pose(m,dt,st);m.v=v0;m.fall=f0;m.dv0=d0;joints(m,ta);let W_=0,x=0,y=0,z=0;b.g=b.g||new Float32Array(N);for(let i=0;i<N;i++){const g=MG[i]*(b.free&&i>4&&i<9?.18:1);b.g[i]=g;const w=g/b.im[i];W_+=w;x+=ta[i*3]*w;y+=ta[i*3+1]*w;z+=ta[i*3+2]*w}x/=W_;y/=W_;z/=W_;b.t=b.t||new Float32Array(N*3);for(let i=0;i<N;i++){b.t[i*3]=ta[i*3]-x;b.t[i*3+1]=ta[i*3+1]-y;b.t[i*3+2]=ta[i*3+2]-z}b.th=(ta[1]+ta[4])/2;if(!b.qs)b.qs=new THREE.Quaternion()}
function shape(b,k){const p=b.p,t=b.t,g=b.g;let W_=0,x=0,y=0,z=0;for(let i=0;i<N;i++){const w=g[i]/b.im[i];W_+=w;x+=p[i*3]*w;y+=p[i*3+1]*w;z+=p[i*3+2]*w}x/=W_;y/=W_;z/=W_;const A=[0,0,0,0,0,0,0,0,0];for(let i=0;i<N;i++){const w=g[i]/b.im[i],a=(p[i*3]-x)*w,c=(p[i*3+1]-y)*w,d=(p[i*3+2]-z)*w,X=t[i*3],Y=t[i*3+1],Z=t[i*3+2];A[0]+=a*X;A[1]+=c*X;A[2]+=d*X;A[3]+=a*Y;A[4]+=c*Y;A[5]+=d*Y;A[6]+=a*Z;A[7]+=c*Z;A[8]+=d*Z}
  for(let n=0;n<4;n++){M_.makeRotationFromQuaternion(b.qs);const e=M_.elements;let ox=0,oy=0,oz=0,q=0;for(let c=0;c<3;c++){const rx=e[c*4],ry=e[c*4+1],rz=e[c*4+2],ax=A[c*3],ay=A[c*3+1],az=A[c*3+2];ox+=ry*az-rz*ay;oy+=rz*ax-rx*az;oz+=rx*ay-ry*ax;q+=rx*ax+ry*ay+rz*az}q=1/(Math.abs(q)+1e-6);ox*=q;oy*=q;oz*=q;const w=Math.hypot(ox,oy,oz);if(w<1e-6)break;Qi.setFromAxisAngle(A_.set(ox/w,oy/w,oz/w),Math.min(w,1.2));b.qs.premultiply(Qi).normalize()}
  for(let i=0;i<N;i++){A_.set(t[i*3],t[i*3+1],t[i*3+2]).applyQuaternion(b.qs);const f=k*g[i];p[i*3]+=(A_.x+x-p[i*3])*f;p[i*3+1]+=(A_.y+y-p[i*3+1])*f;p[i*3+2]+=(A_.z+z-p[i*3+2])*f}}
const push=(b,i,x,y,z)=>{b.v[i*3]+=x;b.v[i*3+1]+=y;b.v[i*3+2]+=z};
function stick(b,i,j,L,k,kind){const p=b.p,dx=p[j*3]-p[i*3],dy=p[j*3+1]-p[i*3+1],dz=p[j*3+2]-p[i*3+2],d=Math.sqrt(dx*dx+dy*dy+dz*dz)||1e-6;if(kind===1&&d>=L)return;if(kind===2&&d<=L)return;const wa=b.im[i],wb=b.im[j],q=(d-L)/d*k/(wa+wb);p[i*3]+=dx*q*wa;p[i*3+1]+=dy*q*wa;p[i*3+2]+=dz*q*wa;p[j*3]-=dx*q*wb;p[j*3+1]-=dy*q*wb;p[j*3+2]-=dz*q*wb}
const F3=[0,0,0];
function hinge(b,a,j,e,sg,Zx,Zy,Zz){ // knees and elbows only bend one way
  const p=b.p,s=b.s,mx=(p[a*3]+p[e*3])/2,my=(p[a*3+1]+p[e*3+1])/2,mz=(p[a*3+2]+p[e*3+2])/2,o=((p[j*3]-mx)*Zx+(p[j*3+1]-my)*Zy+(p[j*3+2]-mz)*Zz)*sg;if(o<.012*s){const q=(.012*s-o)*.4*sg;p[j*3]+=Zx*q;p[j*3+1]+=Zy*q;p[j*3+2]+=Zz*q;p[e*3]-=Zx*q;p[e*3+1]-=Zy*q;p[e*3+2]-=Zz*q}}
// closest points of two limbs, pushed apart by weight
const sp=(b,i,k)=>i===-1?(b.p[k]+b.p[3+k])/2:i===-2?(b.p[6+k]+b.p[9+k])/2:b.p[i*3+k];const pa=[0,0,0],pb=[0,0,0],qa=[0,0,0],qb=[0,0,0];let hitV=0;
const ends=i=>i===-1?[0,1]:i===-2?[2,3]:[i];const E1=SEG.map(q=>[ends(q[0]),ends(q[1])]);
const vel=(b,l,k)=>l.length>1?(b.v[l[0]*3+k]+b.v[l[1]*3+k])/2:b.v[l[0]*3+k];
function kick(a,l,w,x,y,z,arr){const n=l.length;for(const i of l){const q=a.im[i]*w/n;arr[i*3]+=x*q;arr[i*3+1]+=y*q;arr[i*3+2]+=z*q}}
const imS=(b,l)=>l.length>1?(b.im[l[0]]+b.im[l[1]])/4:b.im[l[0]];
// two bodies meet: the speed they close at is shared out by weight, and they do not bounce
function collide(a,b){for(let ia=0;ia<SEG.length;ia++)for(let ib=0;ib<SEG.length;ib++){const sa=SEG[ia],sb=SEG[ib];for(let k=0;k<3;k++){pa[k]=sp(a,sa[0],k);pb[k]=sp(a,sa[1],k);qa[k]=sp(b,sb[0],k);qb[k]=sp(b,sb[1],k)}
    const R=sa[2]*(1+(a.m.fa||0)*(sa[0]===-1?.4:.15))*a.s+sb[2]*(1+(b.m.fa||0)*(sb[0]===-1?.4:.15))*b.s;const d1=[pb[0]-pa[0],pb[1]-pa[1],pb[2]-pa[2]],d2=[qb[0]-qa[0],qb[1]-qa[1],qb[2]-qa[2]],r=[pa[0]-qa[0],pa[1]-qa[1],pa[2]-qa[2]];const A=d1[0]*d1[0]+d1[1]*d1[1]+d1[2]*d1[2],E=d2[0]*d2[0]+d2[1]*d2[1]+d2[2]*d2[2],F=d2[0]*r[0]+d2[1]*r[1]+d2[2]*r[2];if(r[0]*r[0]+r[1]*r[1]+r[2]*r[2]>2.2)continue;let s=0,t=0;
    if(A<1e-6&&E<1e-6);else if(A<1e-6)t=cl(F/E,0,1);else{const c=d1[0]*r[0]+d1[1]*r[1]+d1[2]*r[2];if(E<1e-6)s=cl(-c/A,0,1);else{const B=d1[0]*d2[0]+d1[1]*d2[1]+d1[2]*d2[2],D=A*E-B*B;s=D>1e-7?cl((B*F-c*E)/D,0,1):.5;t=(B*s+F)/E;if(t<0){t=0;s=cl(-c/A,0,1)}else if(t>1){t=1;s=cl((B-c)/A,0,1)}}}
    let x=pa[0]+d1[0]*s-qa[0]-d2[0]*t,y=pa[1]+d1[1]*s-qa[1]-d2[1]*t,z=pa[2]+d1[2]*s-qa[2]-d2[2]*t;const d=Math.sqrt(x*x+y*y+z*z);if(d>=R||d<1e-5)continue;x/=d;y/=d;z/=d;const [a0,a1]=E1[ia],[b0,b1]=E1[ib],wa=imS(a,a0)*(1-s)*(1-s)+imS(a,a1)*s*s,wb=imS(b,b0)*(1-t)*(1-t)+imS(b,b1)*t*t,W_=wa+wb,rv=[0,1,2].map(k=>vel(a,a0,k)*(1-s)+vel(a,a1,k)*s-vel(b,b0,k)*(1-t)-vel(b,b1,k)*t),vn=rv[0]*x+rv[1]*y+rv[2]*z;
    let j=vn<0?-vn/W_*.8:0;const tx=rv[0]-vn*x,ty=rv[1]-vn*y,tz=rv[2]-vn*z,f=-.06/W_;const X=x*j+tx*f,Y=y*j+ty*f,Z=z*j+tz*f;const app=(X,Y,Z,g)=>{kick(a,a0,1-s,X,Y,Z,a[g]);kick(a,a1,s,X,Y,Z,a[g]);kick(b,b0,1-t,-X,-Y,-Z,b[g]);kick(b,b1,t,-X,-Y,-Z,b[g])};app(X,Y,Z,'v');const q=Math.min(.012,(R-d)*.16)/W_;app(x*q,y*q,z*q,'p')}}
function sub(dt){const TU=Phys.T;
  for(const b of bodies){const s=b.s,p=b.p,v=b.v,pw=b.pw=b.str*(b.age<b.fade?1:Math.max(0,1-(b.age-b.fade)/TU.fade));if(b.role==='tk'&&goal&&b!==goal.b&&b.pile&&(goal.b.down||goal.b.pw<.35)&&b.age>.2)b.up*=1-dt*7;const h=frames(b,p);
    // legs hold him up only while a foot is under him
    const lo=Math.min(p[34],p[37]),near=p[34]<p[37]?11:12,fx=(p[33]+p[36])/2,fz=(p[35]+p[38])/2,off=Math.hypot(h.x-fx,h.z-fz);b.st=lo<.22*s&&off<.6*s&&h.y>.5*s;if(b.st&&pw>.15){const u=pw*b.up*b.legs,vy=(v[1]+v[4])/2,e=cl(G+(b.th-h.y)*TU.k-vy*TU.d,0,26)*u;for(let i=0;i<N;i++)if(i<9||i===13)push(b,i,0,e*dt,0);C_.set(0,1,0).applyQuaternion(b.qc);const lean=b.role==='tk'?.7:.4,f=b.f0||0;A_.set(Math.sin(f)*lean,1,Math.cos(f)*lean).normalize().sub(C_);const a=TU.r*u*dt;let rx=(v[6]+v[9]-v[0]-v[3])/2,rz=(v[8]+v[11]-v[2]-v[5])/2;const ax=A_.x*a-rx*3*u*dt,az=A_.z*a-rz*3*u*dt;for(const i of [2,3])push(b,i,ax,0,az);for(const i of [0,1])push(b,i,-ax,0,-az);
      if(b.drv)for(let i=0;i<N;i++)push(b,i,b.drv[0]*u*dt,0,b.drv[1]*u*dt)}
    for(let i=0;i<N;i++)v[i*3+1]-=G*dt}
  // the spot is already decided, so the pile is eased to rest on it
  if(goal&&goal.b.m.rag){const b=goal.b,x=(b.p[0]+b.p[3])/2,vx=(b.v[0]+b.v[3])/2,left=Math.max(.2,.6-goal.t),D=(goal.x-x)*goal.dir;let want=goal.t<1.3?D/left:null;if(goal.back&&D>-.2&&D<1.4)want=null;if(want!==null){const a=cl((want-vx*goal.dir)*5,-22,12)*goal.dir;for(const o of bodies)if(o.pile)for(let i=0;i<N;i++)push(o,i,a*dt,0,-o.v[i*3+2]*1.6*dt)}if((x-goal.lim)*goal.dir>-.05)for(const o of bodies)if(o.pile)for(let i=0;i<N;i++)if(o.v[i*3]*goal.dir>0)o.v[i*3]*=.8}
  for(let i=0;i<bodies.length;i++)for(let j=i+1;j<bodies.length;j++){const a=bodies[i],b=bodies[j];if(Math.hypot(a.p[39]-b.p[39],a.p[41]-b.p[41])<2.1)collide(a,b)}
  // grips: hands close on him, hold on, and tear loose if he pulls hard enough
  for(const h of holds){h.age+=dt;if(h.off)continue;const a=h.a,c=h.c,i=h.w,j=h.t,dx=c.p[j*3]-a.p[i*3],dy=c.p[j*3+1]-a.p[i*3+1],dz=c.p[j*3+2]-a.p[i*3+2],d=Math.sqrt(dx*dx+dy*dy+dz*dz)||1e-6,L=(h.l+.08)*a.s;if(!h.on){if(d<.42)h.on=1;else if(h.age>.55){h.off=1;continue}}const nx=dx/d,ny=dy/d,nz=dz/d;if(!h.on){const q=TU.reach*dt;push(a,i,nx*q,ny*q,nz*q);continue}if(d>L){const e=i-5,im=a.im[i]*.25+a.im[e-0]*.0+a.im[i===7?2:3]*.25,W_=im+c.im[j],rv=(c.v[j*3]-a.v[i*3])*nx+(c.v[j*3+1]-a.v[i*3+1])*ny+(c.v[j*3+2]-a.v[i*3+2])*nz,q=Math.min(TU.grip*h.strong,Math.max(0,rv*.5+(d-L)*9))/W_*.5;for(const z of [i,i===7?2:3])push(a,z,nx*q*a.im[z]*.5,ny*q*a.im[z]*.5,nz*q*a.im[z]*.5);push(c,j,-nx*q*c.im[j],-ny*q*c.im[j],-nz*q*c.im[j])}if(d>.78+h.strong*.25)h.off=1}
  for(const b of bodies){const v=b.v;for(let i=0;i<N;i++){const l=Math.hypot(v[i*3],v[i*3+1],v[i*3+2]);if(l>12){const c=12/l;v[i*3]*=c;v[i*3+1]*=c;v[i*3+2]*=c}}b.o.set(b.p);for(let i=0;i<N*3;i++)b.p[i]+=v[i]*dt;shape(b,TU.lo+(TU.hi-TU.lo)*b.pw)}
  for(let n=0;n<6;n++)for(const b of bodies){const s=b.s;for(let i=0;i<STICK.length;i++)stick(b,STICK[i][0],STICK[i][1],LEN[i]*s,1,0);for(let i=0;i<FOLD.length;i++)stick(b,FOLD[i][0],FOLD[i][1],FL[i]*s,.5,1);
      if(n>3){Z_.set(0,0,1).applyQuaternion(b.qp);const a=Z_.x,c=Z_.y,d=Z_.z;hinge(b,0,9,11,1,a,c,d);hinge(b,1,10,12,1,a,c,d);Z_.set(0,0,1).applyQuaternion(b.qc);const e=Z_.x,f=Z_.y,g=Z_.z;hinge(b,2,5,7,-1,e,f,g);hinge(b,3,6,8,-1,e,f,g)}
      for(let i=0;i<N;i++){const r=b.r[i];if(b.p[i*3+1]<r)b.p[i*3+1]=r}}
  const dmp=Math.exp(-dt*TU.air);for(const b of bodies){let e=0,x=0;for(let i=0;i<N;i++){const r=b.r[i],on=b.p[i*3+1]<=r+.006;for(let k=0;k<3;k++)b.v[i*3+k]=(b.p[i*3+k]-b.o[i*3+k])/dt*dmp;if(on){const foot=i===11||i===12;if(b.v[i*3+1]>0)b.v[i*3+1]*=.2;const l=Math.hypot(b.v[i*3],b.v[i*3+2]);if(l>0){const cut=(foot&&b.st&&b.pw>.3?TU.foot:b.slide?5:TU.mu)*G*dt*(foot?1:3),q=Math.max(0,l-cut)/l;b.v[i*3]*=q;b.v[i*3+2]*=q}if(!foot&&i<5&&!b.down){b.down=1;b.thud=1;b.fade=Math.min(b.fade,b.age)}}}}}
const LEN=STICK.map(([i,j])=>RD(i,j)),FL=FOLD.map(([i,j,k])=>RD(i,j)*k);
function basis(xx,yy,out){Y_.copy(yy).normalize();X_.copy(xx);X_.addScaledVector(Y_,-X_.dot(Y_)).normalize();Z_.crossVectors(X_,Y_);M_.makeBasis(X_,Y_,Z_);out.setFromRotationMatrix(M_)}
// turn the points back into bones for drawing
function skin(b){const m=b.m,p=b.p,s=b.s,bo=m.bo,h=frames(b,p),W_=VV;const px=new THREE.Vector3(1,0,0).applyQuaternion(b.qp),cx=new THREE.Vector3(1,0,0).applyQuaternion(b.qc);W_[0].copy(b.qp);W_[1].copy(b.qp).slerp(b.qc,.5);W_[2].copy(b.qc);
  const sm=mid(p,2,3,new THREE.Vector3()),hd=pt(p,4,new THREE.Vector3()).sub(sm);basis(cx,hd,W_[3]);
  const limb=(a,j,e,A,E,W,sg,side)=>{const t=pt(p,j,new THREE.Vector3()).sub(pt(p,a,A_)),u=pt(p,e,new THREE.Vector3()).sub(pt(p,j,A_)),c=new THREE.Vector3().crossVectors(t,u).multiplyScalar(sg/(t.length()*u.length()));const x=new THREE.Vector3().copy(side).multiplyScalar(.35).add(c);t.negate();u.negate();basis(x,t,W_[A]);basis(x,u,W_[E]);if(W===12||W===15){Q_.setFromAxisAngle(A_.set(1,0,0),b.p[e*3+1]<.16*s&&u.y>u.length()*.6?-Math.atan2(0,1):.55);W_[W].copy(W_[E]).multiply(Q_)}else W_[W].copy(W_[E])};
  limb(2,5,7,4,5,6,-1,cx);limb(3,6,8,7,8,9,-1,cx);limb(0,9,11,10,11,12,1,px);limb(1,10,12,13,14,15,1,px);
  m.g.position.set(h.x,0,h.z);m.g.rotation.y=0;m.b.position.set(0,0,0);m.b.rotation.set(0,0,0);bo[0].position.set(0,h.y/s+.02,0);const PAR=[-1,0,1,2,2,4,5,2,7,8,0,10,11,0,13,14];for(let i=0;i<16;i++){if(PAR[i]<0)bo[i].quaternion.copy(W_[i]);else bo[i].quaternion.copy(Qi.copy(W_[PAR[i]]).invert()).multiply(W_[i])}
  m.sh.scale.set(1.15,1.15,1);m.sh.material.opacity=cl(.75-(h.y-.9)*.5,.3,.75)}
function step(dt){if(!bodies.length||dt<=0)return;const n=cl(Math.ceil(dt/.0056),1,9),d=dt/n;for(const b of bodies){b.f0=b.f0??b.m.g.rotation.y;b.m.g.rotation.y=b.f0;b.m.h=b.f0;drive(b,dt);b.age+=dt}if(goal)goal.t+=dt;for(let i=0;i<n;i++)sub(d);for(const b of bodies){let bad=0;for(let i=0;i<N*3;i++)if(!(Math.abs(b.p[i])<200)){bad=1;break}if(bad){b.p.set(b.o);b.v.fill(0);if(!(Math.abs(b.p[0])<200)){joints(b.m,b.p)}}skin(b)}}
return {T:{fade:.2,k:90,d:14,r:16,reach:170,grip:11,lo:.006,hi:.05,air:.9,foot:.25,mu:1.1},add,grab,steer,step,clear,get on(){return bodies.length},get bodies(){return bodies},get holds(){return holds},get goal(){return goal},pel:b=>[(b.p[0]+b.p[3])/2,(b.p[1]+b.p[4])/2,(b.p[2]+b.p[5])/2]}})();
