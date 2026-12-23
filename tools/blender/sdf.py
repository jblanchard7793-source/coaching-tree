import numpy as np
from skimage.measure import marching_cubes
from scipy.ndimage import gaussian_filter
V=np.array
def ell(P,c,r):
    q=(P-V(c))/V(r);k0=np.linalg.norm(q,axis=-1);k1=np.linalg.norm(q/V(r),axis=-1);return k0*(k0-1)/np.maximum(k1,1e-9)
def rc(P,a,b,r1,r2):
    a=V(a,float);b=V(b,float);d=b-a;t=np.clip(((P-a)@d)/(d@d),0,1);return np.linalg.norm(P-a-t[...,None]*d,axis=-1)-(r1+(r2-r1)*t)
def box(P,c,h,r=0.0):
    q=np.abs(P-V(c))-V(h)+r;return np.linalg.norm(np.maximum(q,0),axis=-1)+np.minimum(q.max(-1),0)-r
def su(*d,k=.02):
    o=d[0]
    for e in d[1:]:
        h=np.maximum(k-np.abs(o-e),0)/k;o=np.minimum(o,e)-h*h*k*.25
    return o
def ss(a,b,k=.01):  # a minus b
    h=np.maximum(k-np.abs(a+b),0)/k;return np.maximum(a,-b)+h*h*k*.25
def poly(X,Y,pts):  # signed distance to a flat outline
    pts=V(pts,float);n=len(pts);d=np.full(X.shape,1e9);s=np.ones(X.shape)
    for i in range(n):
        a=pts[i];b=pts[i-1];e=b-a;wx=X-a[0];wy=Y-a[1];t=np.clip((wx*e[0]+wy*e[1])/(e@e),0,1);d=np.minimum(d,(wx-e[0]*t)**2+(wy-e[1]*t)**2)
        c1=Y>=a[1];c2=Y<b[1];c3=e[0]*wy>e[1]*wx;f=(c1&c2&c3)|(~c1&~c2&~c3);s=np.where(f,-s,s)
    return s*np.sqrt(d)
def mesh(f,lo,hi,h=.004,smooth=0):
    ax=[np.arange(lo[i],hi[i]+h,h) for i in range(3)];out=np.empty([len(a) for a in ax],np.float32)
    for i,x in enumerate(ax[0]):
        Y,Z=np.meshgrid(ax[1],ax[2],indexing='ij');out[i]=f(np.stack([np.full(Y.shape,x),Y,Z],-1))
    if smooth:out=gaussian_filter(out,smooth)
    v,t,_,_=marching_cubes(out,0,spacing=(h,)*3);return v+V(lo),t
def tube(pts,r,seg=8,sub_=6,flat=1.0,close=False):
    p=V(pts,float);n=len(p)
    if sub_>1 and n>2:  # smooth curve through the points
        q=[]
        for i in range(n-1):
            a,b,c,d=p[max(i-1,0)],p[i],p[i+1],p[min(i+2,n-1)]
            for t in np.arange(sub_)/sub_:q.append(.5*((2*b)+(-a+c)*t+(2*a-5*b+4*c-d)*t*t+(-a+3*b-3*c+d)*t**3))
        q.append(p[-1]);p=V(q)
    n=len(p);T=np.gradient(p,axis=0);T/=np.linalg.norm(T,axis=1)[:,None]+1e-12;u=np.cross(T[0],[0,0,1.]);u=u if np.linalg.norm(u)>.1 else np.cross(T[0],[0,1.,0]);v=[];
    for i in range(n):
        u=u-T[i]*(u@T[i]);u/=np.linalg.norm(u);w=np.cross(T[i],u);a=np.arange(seg)/seg*2*np.pi;v.append(p[i]+r*(np.cos(a)[:,None]*u+flat*np.sin(a)[:,None]*w))
    v=np.concatenate(v+[p[:1],p[-1:]]);f=[]
    for i in range(n-1):
        for j in range(seg):
            k=(j+1)%seg;a,b,c,d=i*seg+j,i*seg+k,(i+1)*seg+k,(i+1)*seg+j;f+=[(a,b,c),(a,c,d)]
    for j in range(seg):k=(j+1)%seg;f+=[(n*seg,k,j),(n*seg+1,(n-1)*seg+j,(n-1)*seg+k)]
    return v,V(f)
def join(*ms):
    v=[];f=[];o=0
    for a,b in ms:v.append(a);f.append(V(b)+o);o+=len(a)
    return np.concatenate(v),np.concatenate(f)
def mir(m):v=m[0].copy();v[:,0]*=-1;return v,m[1][:,::-1]
