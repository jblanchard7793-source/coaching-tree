import numpy as np,base64,io,sys
from PIL import Image
from parts import T,TYPE
D=np.load(TYPE+'_low.npz');M=np.load(TYPE+'_maps.npz')
RG=dict(jersey=0,pants=1,head=2,neck=2,helmet=3,bumper=4,mask=5,mopen=5,mcage=5,visor=13,towel=17,dreads=15,flow=15,brace=10,elbow=10,tape=4,clips=5,shin=6,shoe=7,hand=8,collar=14,cuffL=14,cuffR=14,belt=10,arm=11,sole=12,liner=10,chin=16)
sst=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
HIP,SPI,CHE,HEA,AR,ER,WR,AL,EL,WL,TR,KR,FR,TL,KL,FL=range(16)
def weights(k,p):
    n=len(p);W=np.zeros((n,16));x,y,z=p.T;s=x>0;I=np.arange(n);A=np.where(s,AL,AR);E=np.where(s,EL,ER);Wr=np.where(s,WL,WR);Th=np.where(s,TL,TR);K=np.where(s,KL,KR);F=np.where(s,FL,FR)
    def tor(w):
        a=sst(1.08,1.2,y);b=sst(1.32,1.44,y);W[:,HIP]+=w*(1-a);W[:,SPI]+=w*a*(1-b);W[:,CHE]+=w*b
    if k in('helmet','bumper','mask','mopen','mcage','visor','dreads','flow','clips','liner','chin'):W[:,HEA]=1
    elif k in('head','neck'):a=sst(1.74,1.845,y);W[:,HEA]=a;W[:,CHE]=1-a
    elif k in('jersey','collar','cuffL','cuffR'):
        ax=abs(x)-T['dx'];a=sst(.185,.262,ax)*(.35+.65*sst(1.72,1.6,y))*(y>1.3)*sst(1.36,1.5,y);a=np.maximum(a,sst(.225,.25,ax)*sst(1.66,1.58,y)*(y>1.5));a=a if k!='collar' else a*0;tor(1-a);W[I,A]+=a
    elif k in('arm','elbow','tape'):a=sst(1.24,1.35,y);w=sst(1.04,.99,y);W[I,A]+=a;W[I,E]+=(1-a)*(1-w);W[I,Wr]+=(1-a)*w
    elif k=='hand':a=sst(1.03,.985,y);W[I,Wr]+=a;W[I,E]+=1-a
    elif k in('pants','belt'):
        h=sst(.82,1.04,y);kn=sst(.6,.45,y);q=1-h;side=sst(-.035,.035,x)*sst(.8,.86,y)+(1-sst(.8,.86,y))*s
        W[:,HIP]+=h;W[:,TL]+=q*side*(1-kn);W[:,TR]+=q*(1-side)*(1-kn);W[I,K]+=q*kn
    elif k=='towel':W[:,HIP]=.3+.7*sst(.95,1.1,y);W[:,TL]=1-W[:,HIP]
    elif k=='brace':kn=sst(.56,.49,y);W[I,Th]+=1-kn;W[I,K]+=kn
    elif k=='shin':a=sst(.16,.07,y);kn=sst(.6,.45,y);W[I,Th]+=(1-kn);W[I,K]+=kn*(1-a);W[I,F]+=kn*a
    elif k in('shoe','sole'):a=sst(.09,.135,y);W[I,F]+=1-a;W[I,K]+=a
    o=np.argsort(-W,1)[:,:4];w=np.take_along_axis(W,o,1);w/=w.sum(1,keepdims=True);w=np.round(w*255).astype(int);w[:,0]+=255-w.sum(1);return np.where(w>0,o,0).astype(np.uint8),w.astype(np.uint8)
P=[];N=[];U=[];R=[];S=[];W=[];I=[];o=0;L=[{},{}];ni=0
for far in (0,1):
    for k in RG:
        n=('far_' if far else '')+k;a=D[n+'_a'];i=D[n+'_i'];p=a[:,:3];s,w=weights(k,p);P.append(p);N.append(a[:,3:6]);U.append(a[:,6:8]);R.append(np.full(len(a),RG[k],np.uint8));S.append(s);W.append(w);I.append(i+o);o+=len(a);L[far][k]=[ni*3,len(i)*3];ni+=len(i)
c=lambda q:np.concatenate(q);P,N,U,R,S,W,I=map(c,(P,N,U,R,S,W,I));assert o<65536
b=b''.join([np.round(P/2.5*32767).astype('<i2').tobytes(),np.round(U*65535).astype('<u2').tobytes(),I.astype('<u2').tobytes(),np.round(np.clip(N,-1,1)*127).astype('i1').tobytes(),R.tobytes(),S.tobytes(),W.tobytes()])
n=M['nrm'].copy();n[...,2]=M['ao'];im=Image.fromarray(n[::-1]);f=io.BytesIO();im.save(f,'JPEG',quality=84,subsampling=0,optimize=True);
import json;name=TYPE;open(f'body_{name}.js','w').write(f"(window.BODY=window.BODY||{{}}).{name}={{n:{o},t:{len(I)},p:{json.dumps(L,separators=(',',':'))},b:'{base64.b64encode(b).decode()}',m:'data:image/jpeg;base64,{base64.b64encode(f.getvalue()).decode()}'}};\n")
print(o,'verts',len(I),'tris',len(b)//1024,'KB mesh',len(f.getvalue())//1024,'KB map')
