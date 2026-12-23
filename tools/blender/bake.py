import bpy,bmesh,numpy as np,sys,time
from parts import *
from scipy.spatial import cKDTree
import parts;from parts import T,TYPE
RES=int(sys.argv[-1]) if sys.argv[-1].isdigit() else 2048;t0=time.time();D={}
for q in (TYPE+'_parts.npz',TYPE+'_jersey.npz',TYPE+'_pants.npz'):D.update(np.load(q))
def smooth(v,f,n,lam=.5,keep=None):
    from scipy.sparse import coo_matrix,diags
    e=np.concatenate([f[:,[0,1]],f[:,[1,2]],f[:,[2,0]]]);e=np.concatenate([e,e[:,::-1]]);A=coo_matrix((np.ones(len(e)),(e[:,0],e[:,1])),shape=(len(v),)*2).tocsr();A.data[:]=1;L=diags(1/np.maximum(np.asarray(A.sum(1)).ravel(),1))@A
    for i in range(n):
        for s in (lam,-lam*1.04):
            d=L@v-v
            if keep is not None:d[keep]=0
            v=v+d*s
    return v
def border(f):
    e=np.sort(np.concatenate([f[:,[0,1]],f[:,[1,2]],f[:,[2,0]]]),1);u,c=np.unique(e,axis=0,return_counts=True);return u[c==1]
H={}
for k in ('jersey','pants'):
    v,f=D[k+'_v'],D[k+'_f'];b=np.unique(border(f));v=smooth(v,f,6 if k=='jersey' else 2,keep=b);H[k]=(v,f)
# collar and sleeve bands follow the real edge of the cloth
def loops(v,f,sel):
    E=[e for e in border(f) if sel(v[e[0]]) and sel(v[e[1]])];N={}
    for a,b in E:N.setdefault(a,[]).append(b);N.setdefault(b,[]).append(a)
    out=[];seen=set()
    for s in N:
        if s in seen:continue
        L=[s];seen.add(s)
        while True:
            n=[x for x in N[L[-1]] if x not in seen]
            if not n:break
            L.append(n[0]);seen.add(n[0])
        out.append(L)
    return max(out,key=len)
HEM={}
def even(k,sel):   # iron the ragged edge of a hem flat, then ease the cloth next to it
    v,f=H[k];L=loops(v,f,sel);q=v[L]
    for _ in range(14):q=(np.roll(q,1,0)+2*q+np.roll(q,-1,0))/4
    if q[:,1].mean()<1.62:   # a sleeve hem: one flat smooth oval, no curl in the armpit
        c=q.mean(0);a=np.arctan2(q[:,2]-c[2],q[:,0]-c[0]);A=np.c_[np.ones(len(q)),np.cos(a),np.sin(a)];B=np.c_[A,np.cos(2*a),np.sin(2*a)];r=np.hypot(q[:,0]-c[0],q[:,2]-c[2]);r=B@np.linalg.lstsq(B,r,rcond=None)[0];q[:,1]=A@np.linalg.lstsq(A,q[:,1],rcond=None)[0];q[:,0]=c[0]+r*np.cos(a);q[:,2]=c[2]+r*np.sin(a);HEM[c[0]>0]=q
    v=v.copy();v[L]=q;near=np.zeros(len(v),bool);near[L]=1
    for _ in range(3):near[f[near[f].any(1)].ravel()]=1
    w=smooth(v,f,4,keep=np.unique(border(f)));v[near]=w[near]
    if q[:,1].mean()<1.62:   # nothing hangs below the hem
        for _ in range(3):near[f[near[f].any(1)].ravel()]=1
        pl=np.linalg.lstsq(np.c_[np.ones(len(q)),q[:,0],q[:,2]],q[:,1],rcond=None)[0];near[L]=0;v[near,1]=np.maximum(v[near,1],pl[0]+pl[1]*v[near,0]+pl[2]*v[near,2]+.002)
    H[k]=(v,f)
def band(p,r,flat,n=40,seg=8,sm=3):
    p=np.asarray(p);c=np.concatenate([p,p[:1]]);s=np.r_[0,np.cumsum(np.linalg.norm(np.diff(c,axis=0),axis=1))];t=np.linspace(0,s[-1],n,endpoint=False);q=np.stack([np.interp(t,s,c[:,i]) for i in range(3)],1)
    for _ in range(sm):q=(np.roll(q,1,0)+2*q+np.roll(q,-1,0))/4
    m=q.mean(0);V_=[]
    for i in range(n):
        T=q[(i+1)%n]-q[i-1];T/=np.linalg.norm(T);o=q[i]-m;o[1]=0;o-=T*(o@T);o/=np.linalg.norm(o);u=np.cross(T,o);u*=np.sign(u[1]);a=np.arange(seg)/seg*2*np.pi;V_.append(q[i]+r*(np.cos(a)[:,None]*o*flat+np.sin(a)[:,None]*u))
    F=[]
    for i in range(n):
        for j in range(seg):k=(j+1)%seg;I=(i+1)%n;a,b,c_,d=i*seg+j,i*seg+k,I*seg+k,I*seg+j;F+=[(a,b,c_),(a,c_,d)]
    v=np.concatenate(V_);F=V(F);c_=v[F].mean(1);nn=np.cross(v[F[:,1]]-v[F[:,0]],v[F[:,2]]-v[F[:,0]]);ctr=np.repeat(q,2*seg,0)[:len(F)]
    if ((c_-ctr)*nn).sum()<0:F=F[:,::-1]
    return v,F
even('jersey',lambda p:p[1]>1.6)
for s_ in (-1,1):even('jersey',lambda p:1.4<p[1]<1.62 and p[0]*s_>.19+T['dx'])
v,f=H['jersey'];L=loops(v,f,lambda p:p[1]>1.6);H['collar']=band(v[L],.0115,.5,36,6)
H['belt']=mesh(lambda P:np.maximum(np.maximum(np.maximum(su(torso(P)-.002,thigh(P),k=.03)-.0155,-(su(torso(P)-.002,thigh(P),k=.03)-.004)),np.abs(P[...,1]-1.118)-.0165),0*P[...,0]-1),(-.36,1.08,-.28),(.36,1.16,.33),.0045)
for k in ('arm','hand','head','liner','bumper','clips','chin','shoe','sole','shin'):H[k]=(D[k+'_v'],D[k+'_f'])
v,f=D['helmet_v'],D['helmet_f'];o=shellO(v[f].mean(1));H['helmet']=(v,f[o>-.0085])
v,f=H['shin'];nn=np.cross(v[f[:,1]]-v[f[:,0]],v[f[:,2]]-v[f[:,0]]);nn/=np.linalg.norm(nn,axis=1)[:,None]+1e-12;yc=v[f][:,:,1];H['shin']=(v,f[~((yc.max(1)>.494)|(yc.min(1)<.106))])
for q in('sl',):
    w,g=H['jersey']
    for s_ in (-1,1):L=loops(w,g,lambda p:1.4<p[1]<1.62 and p[0]*s_>.19+T['dx']);H['cuffL' if s_>0 else 'cuffR']=band(w[L],.0085,.6,26,6,2)
SMALL=0
# knee brace: straps wrapped round the finished pants and sock, joined by a hinge bar on each side
from mathutils.bvhtree import BVHTree
from mathutils import Vector
def wrap(na,far):
    vs=[];fs=[];o=0
    for k in('pants','shin'):v,f=H[k];vs+=v.tolist();fs+=(np.asarray(f)+o).tolist();o+=len(v)
    bv=BVHTree.FromPolygons(vs,fs);V_=[];F_=[]
    def rad(y,a):
        best=.0
        for dy in(-.008,0,.008):
            d=Vector((np.cos(a),0,np.sin(a)));h=bv.ray_cast(Vector((LX,y+dy,0))+d*(LX-.004 if d.x<-.6 else .22),-d)
            if h[0]:best=max(best,(h[0]-Vector((LX,y+dy,0))).dot(d))
        return best or .06
    def strip(rows):   # rows of points, joined round the leg
        o=len(V_);n=len(rows[0]);[V_.extend(r) for r in rows]
        for r in range(len(rows)-1):
            for i in range(n):a=o+r*n+i;b=o+r*n+(i+1)%n;c=a+n;d=b+n;F_.append((a,c,b));F_.append((b,c,d))
    A=[2*np.pi*i/na for i in range(na)]
    for y0,y1 in((.612,.652),(.562,.586),(.462,.486),(.396,.436)):
        R=[max(rad(y0,a),rad(y1,a)) for a in A];R=[max(R[i],(R[i-1]+R[(i+1)%na])/2) for i in range(na)];p=lambda y,e:[(LX+(r+e)*np.cos(a),y,(r+e)*np.sin(a)) for r,a in zip(R,A)]
        strip([p(y0+.002,.012),p(y1-.002,.012)] if far else [p(y0,.0),p(y0+.003,.011),p(y1-.003,.011),p(y1,.0)])
    for a in(0,np.pi):
        s=1 if a==0 else -1;rows=[]
        for y,w in((.645,.012),(.56,.014),(.542,.026),(.508,.026),(.49,.014),(.402,.012)):
            x=max(rad(y,a+q) for q in(-.25,0,.25))+.012;t=.009 if s>0 else .005;rows.append([(LX+s*x,y,-w),(LX+s*(x+t),y,-w*.7),(LX+s*(x+t),y,w*.7),(LX+s*x,y,w)][::s])
        strip(rows)
    v=V(V_);f=np.array(F_);q=v[f];n=np.cross(q[:,1]-q[:,0],q[:,2]-q[:,0]);c=q.mean(1)-V((LX,0,0));c[:,1]=0
    if (n*c).sum(1).mean()<0:f=f[:,::-1]
    m=v.copy();m[:,0]*=-1;return np.r_[v,m],np.r_[f,f[:,::-1]+len(v)]
H['brace']=wrap(14,0)
def cuffs(ys,e,na):   # elbow sleeve or wrist tape, wrapped round the arm
    vs=[];fs=[];o=0
    for k in('arm','hand'):v,f=H[k];vs+=v.tolist();fs+=(np.asarray(f)+o).tolist();o+=len(v)
    bv=BVHTree.FromPolygons(vs,fs);w=vs=V(vs);q=w[(w[:,0]>0)&(np.abs(w[:,1]-ys[len(ys)//2])<.02)];cx,cz=q[:,0].mean(),q[:,2].mean();A=[2*np.pi*i/na for i in range(na)];R=[]
    for y in ys:
        r=[]
        for a in A:
            d=Vector((np.cos(a),0,np.sin(a)));c=Vector((cx,y,cz));h=bv.ray_cast(c+d*.13,-d);r.append((h[0]-c).dot(d) if h[0] else .04)
        R.append([max(r[i],(r[i-1]+r[(i+1)%na])/2) for i in range(na)])
    P_=[];ex=[-.003]+[e]*(len(ys)-2)+[-.003]
    for y,r,t in zip(ys,R,ex):P_+=[(cx+(x+t)*np.cos(a),y,cz+(x+t)*np.sin(a)) for x,a in zip(r,A)]
    F_=[]
    for r in range(len(ys)-1):
        for i in range(na):a=r*na+i;b_=r*na+(i+1)%na;F_+=[(a,a+na,b_),(b_,a+na,b_+na)]
    v=V(P_);f=np.array(F_);q=v[f];n=np.cross(q[:,1]-q[:,0],q[:,2]-q[:,0])
    if (n*(q.mean(1)-V((cx,0,cz)))*V((1,0,1))).sum()<0:f=f[:,::-1]
    m=v.copy();m[:,0]*=-1;return np.r_[v,m],np.r_[f,f[:,::-1]+len(v)]
elb=lambda na:cuffs([1.198,1.204,1.24,1.275,1.31,1.345,1.38,1.386],.012,na)
tap=lambda na:cuffs([1.032,1.037,1.058,1.08,1.085],.005,na)
H['elbow']=elb(12);H['tape']=tap(12)
HG=('helmet','liner','bumper','clips','chin','head')
# tuck the arm in where the sleeve covers it so skin never shows through the cloth
v,f=H['arm'];v=v.copy()
for s_,h in HEM.items():
    w=(v[:,0]>0)==s_;c=h.mean(0);A=np.c_[np.ones(len(h)),h[:,0],h[:,2]];pl=np.linalg.lstsq(A,h[:,1],rcond=None)[0];y=pl[0]+pl[1]*v[:,0]+pl[2]*v[:,2];g=1-.13*np.clip((v[:,1]-y-.002)/.03,0,1);v[w,0]=(c[0]+(v[:,0]-c[0])*g)[w];v[w,2]=(c[2]+(v[:,2]-c[2])*g)[w]
H['arm']=(v,f)
for k in HG:H[k]=(seat(H[k][0],k=='head'),H[k][1])
H['laces']=(D['laces_v'],D['laces_f'])
GEAR=('mopen','mask','mcage','visor','towel','dreads','flow','elbow','tape','brace');FLAT=GEAR+('liner','clips','chin')
for k in GEAR:
    if k not in('brace','elbow','tape'):H[k]=(seat(D[k+'_v']) if k in('mopen','mask','mcage','visor','dreads','flow') else D[k+'_v'],D[k+'_f'])
# front of the lens only: nobody sees the back of it
v,f=H['visor'];n=np.cross(v[f[:,1]]-v[f[:,0]],v[f[:,2]]-v[f[:,0]]);H['visor']=(v,f[(n*(v[f].mean(1)-(HC-V((0,DROP,0))))).sum(1)>0])
v,f=H['head'];cut=v[f][:,:,1].mean(1)>1.868-DROP;H['neck']=(v,f[~cut]);H['head']=(v,f[cut])
TRI=dict(jersey=2000,pants=1500,arm=560,hand=1250,cuffL=312,cuffR=312,head=560,neck=260,visor=110,towel=150,brace=620,elbow=240,tape=120,helmet=1000,liner=150,bumper=220,clips=80,chin=230,shoe=560,sole=300,shin=520,belt=130,collar=432)
import parts as PT
bpy.ops.wm.read_factory_settings(use_empty=True);sc=bpy.context.scene;sc.render.engine='CYCLES';sc.cycles.use_denoising=False
def new(n,v,f):
    me=bpy.data.meshes.new(n);me.from_pydata(np.asarray(v).tolist(),[],np.asarray(f).tolist());me.update();me.shade_smooth();o=bpy.data.objects.new(n,me);sc.collection.objects.link(o);return o
hi={};lo={}
_t=PT.tube
for k,(v,f) in H.items():
    hi[k]=new('H_'+k,v,f)
    if k=='laces':continue
    if k in('mopen','mask','mcage'):
        PT.tube=lambda p,r,seg=8,s=5,fl=1.0,**q:_t(p,r*1.03,5,2,fl);v,f=PT.bars({'mopen':'open','mask':'std','mcage':'cage'}[k]);v=seat(v);PT.tube=_t;lo[k]=new('L_'+k,v,f);continue
    if k=='brace':v,f=wrap(14,0)
    if k in('dreads','flow','brace','elbow','tape'):lo[k]=new('L_'+k,v,f);continue
    l=lo[k]=new('L_'+k,v,f);bpy.context.view_layer.objects.active=l
    bm=bmesh.new();bm.from_mesh(l.data);bmesh.ops.remove_doubles(bm,verts=bm.verts,dist=2e-4);bmesh.ops.dissolve_degenerate(bm,edges=bm.edges,dist=1e-5);bm.to_mesh(l.data);bm.free()
    for _ in range(5):
        n=sum(len(p.vertices)-2 for p in l.data.polygons)
        if n<=TRI[k]*1.15:break
        m=l.modifiers.new('d','DECIMATE');m.ratio=TRI[k]/n;m.use_collapse_triangulate=True;bpy.ops.object.modifier_apply(modifier='d');bm=bmesh.new();bm.from_mesh(l.data);bmesh.ops.remove_doubles(bm,verts=bm.verts,dist=6e-4);bm.to_mesh(l.data);bm.free()
    l.data.shade_smooth()
print({k:len(o.data.polygons) for k,o in lo.items()},sum(len(o.data.polygons) for o in lo.values()),round(time.time()-t0))
# one sheet for the whole man; faces and helmets get more room than soles
bpy.ops.object.select_all(action='DESELECT')
for o in lo.values():o.data.uv_layers.new(name='uv')
core={k:o for k,o in lo.items() if k not in FLAT}
for k,o in core.items():
    o.select_set(True);me=o.data;bpy.context.view_layer.objects.active=o
bpy.ops.object.mode_set(mode='EDIT');bpy.ops.mesh.select_all(action='SELECT');bpy.ops.uv.smart_project(angle_limit=1.15,island_margin=.003,area_weight=.4);bpy.ops.uv.select_all(action='SELECT');bpy.ops.object.mode_set(mode='OBJECT')
G=dict(head=1.6,helmet=1.25,liner=.35,sole=.5,mask=.45,shin=.7,clips=.8,hand=1.1,collar=1,belt=.8)
for k,o in core.items():
    if k in G:
        u=np.empty(len(o.data.loops)*2);o.data.uv_layers[0].data.foreach_get('uv',u);o.data.uv_layers[0].data.foreach_set('uv',u*G[k])
bpy.ops.object.mode_set(mode='EDIT');bpy.ops.mesh.select_all(action='SELECT');bpy.ops.uv.select_all(action='SELECT');bpy.ops.uv.pack_islands(margin=.005,rotate=True);bpy.ops.object.mode_set(mode='OBJECT')
for k,o in lo.items():
    u=np.empty(len(o.data.loops)*2);o.data.uv_layers[0].data.foreach_get('uv',u);u=u*.978+.02 if k in core else u*0+.006;o.data.uv_layers[0].data.foreach_set('uv',u)
im={n:bpy.data.images.new(n,RES,RES,float_buffer=False) for n in ('nrm','ao')}
for i in im.values():i.colorspace_settings.name='Non-Color'
im['nrm'].generated_color=(.5,.5,1,1);im['ao'].generated_color=(1,1,1,1)
mt=bpy.data.materials.new('b');mt.use_nodes=True;nd=mt.node_tree.nodes.new('ShaderNodeTexImage');mt.node_tree.nodes.active=nd
for o in lo.values():o.data.materials.append(mt)
w=bpy.data.worlds.new('w');sc.world=w;w.light_settings.distance=.16
def bake(kind,img,samp):
    nd.image=im[img];sc.cycles.samples=samp
    for k,o in core.items():
        for x in list(hi.values())+list(lo.values()):x.hide_render=True
        src=[hi[k]]+([hi['laces']] if k=='shoe' else [])
        if kind=='AO':
            for q,x in hi.items():
                if q not in GEAR or q=='mask':x.hide_render=False
        for x in src:x.hide_render=False
        o.hide_render=False;bpy.ops.object.select_all(action='DESELECT')
        for x in src:x.select_set(True)
        o.select_set(True);bpy.context.view_layer.objects.active=o
        bpy.ops.object.bake(type=kind,use_selected_to_active=True,cage_extrusion=.012 if k in('jersey','pants') else .007,max_ray_distance=.03,margin=6,use_clear=False,normal_space='TANGENT')
bake('NORMAL','nrm',1);print('normals',round(time.time()-t0));
for x in lo.values():x.hide_render=True
bake('AO','ao',10);print('ao',round(time.time()-t0))
px={k:np.array(i.pixels[:],np.float32).reshape(RES,RES,4) for k,i in im.items()};np.savez_compressed(TYPE+'_maps.npz',nrm=(px['nrm'][...,:3]*255).round().astype(np.uint8),ao=(px['ao'][...,0]*255).round().astype(np.uint8))
out={}
def grab(o,name):
    me=o.data;me.calc_loop_triangles();n=len(me.loops);lv=np.empty(n,int);me.loops.foreach_get('vertex_index',lv);u=np.empty(n*2);me.uv_layers[0].data.foreach_get('uv',u);nn=np.empty(n*3,np.float32);me.corner_normals.foreach_get('vector',nn);co=np.empty(len(me.vertices)*3);me.vertices.foreach_get('co',co);t=np.empty(len(me.loop_triangles)*3,int);me.loop_triangles.foreach_get('loops',t)
    a=np.c_[co.reshape(-1,3)[lv],nn.reshape(-1,3),u.reshape(-1,2)];q,i=np.unique(a.round(4),axis=0,return_inverse=True);out[name+'_a']=q;out[name+'_i']=i.ravel()[t].reshape(-1,3)
FAR=dict(jersey=.36,pants=.36,collar=.3,cuffL=.25,cuffR=.25,belt=.6,arm=.5,hand=.22,head=.35,neck=.6,liner=.5,bumper=.3,clips=.3,chin=.4,shoe=.4,sole=.3,shin=.4,helmet=.42,dreads=.6,flow=.5,brace=.4,elbow=.4,tape=.4,towel=.5,visor=.5,mopen=.5,mask=.5,mcage=.5)
for k,o in lo.items():
    grab(o,k);bpy.context.view_layer.objects.active=o
    if k in('mopen','mask','mcage'):
        PT.tube=lambda p,r,seg=8,s=5,fl=1.0,**q:_t(p,r*1.12,3,1,fl);v,f=PT.bars({'mopen':'open','mask':'std','mcage':'cage'}[k]);v=seat(v);PT.tube=_t;q=new('F_'+k,v,f);q.data.uv_layers.new(name='uv');u=np.full(len(q.data.loops)*2,.006);q.data.uv_layers[0].data.foreach_set('uv',u);grab(q,'far_'+k);continue
    if k in('brace','elbow','tape'):v,f=wrap(8,1) if k=='brace' else elb(7) if k=='elbow' else tap(7);q=new('F_'+k,v,f);q.data.uv_layers.new(name='uv');u=np.full(len(q.data.loops)*2,.006);q.data.uv_layers[0].data.foreach_set('uv',u);grab(q,'far_'+k);continue
    m=o.modifiers.new('f','DECIMATE');m.ratio=FAR[k];m.use_collapse_triangulate=True;bpy.ops.object.modifier_apply(modifier='f');grab(o,'far_'+k)
np.savez(TYPE+'_low.npz',**out);tri=lambda p:sum(len(out[k]) for k in out if k.endswith('_i') and k.startswith('far_')==p);print('near',tri(False),'far',tri(True),round(time.time()-t0))
