import bpy,bmesh,numpy as np,sys,time
from parts import *
from scipy.spatial import cKDTree
RES=int(sys.argv[-1]) if sys.argv[-1].isdigit() else 2048;t0=time.time();D={}
for q in ('parts.npz','jersey.npz','pants.npz'):D.update(np.load(q))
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
v,f=H['jersey'];L=loops(v,f,lambda p:p[1]>1.6);H['collar']=band(v[L],.0115,.5,36,6)
H['belt']=mesh(lambda P:np.maximum(np.maximum(np.maximum(su(torso(P)-.002,thigh(P),k=.03)-.0155,-(su(torso(P)-.002,thigh(P),k=.03)-.004)),np.abs(P[...,1]-1.118)-.0165),0*P[...,0]-1),(-.24,1.08,-.2),(.24,1.16,.2),.0045)
for k in ('arm','hand','head','liner','bumper','clips','chin','shoe','sole','shin'):H[k]=(D[k+'_v'],D[k+'_f'])
v,f=D['helmet_v'],D['helmet_f'];o=shellO(v[f].mean(1));H['helmet']=(v,f[o>-.0085])
v,f=H['shin'];nn=np.cross(v[f[:,1]]-v[f[:,0]],v[f[:,2]]-v[f[:,0]]);nn/=np.linalg.norm(nn,axis=1)[:,None]+1e-12;yc=v[f][:,:,1];H['shin']=(v,f[~((yc.max(1)>.494)|(yc.min(1)<.106))])
for q in('sl',):
    w,g=H['jersey']
    for s_ in (-1,1):L=loops(w,g,lambda p:1.4<p[1]<1.62 and p[0]*s_>.2);H['cuffL' if s_>0 else 'cuffR']=band(w[L],.0065,.55,26,6,9)
HG=('helmet','liner','bumper','clips','chin','head')
for k in HG:H[k]=(seat(H[k][0],k=='head'),H[k][1])
H['laces']=(D['laces_v'],D['laces_f']);H['mask']=(seat(D['mask_v']),D['mask_f'])
TRI=dict(jersey=2000,pants=1500,arm=560,hand=1250,cuffL=312,cuffR=312,head=620,helmet=1000,liner=150,bumper=220,clips=80,chin=230,shoe=560,sole=300,shin=520,belt=130,collar=432)
import parts as PT
bpy.ops.wm.read_factory_settings(use_empty=True);sc=bpy.context.scene;sc.render.engine='CYCLES';sc.cycles.use_denoising=False
def new(n,v,f):
    me=bpy.data.meshes.new(n);me.from_pydata(np.asarray(v).tolist(),[],np.asarray(f).tolist());me.update();me.shade_smooth();o=bpy.data.objects.new(n,me);sc.collection.objects.link(o);return o
hi={};lo={}
_t=PT.tube
for k,(v,f) in H.items():
    hi[k]=new('H_'+k,v,f)
    if k=='laces':continue
    if k=='mask':
        PT.tube=lambda p,r,seg=8,s=5,fl=1.0,**q:_t(p,r*1.02,5,2,fl);v,f=PT.maskbars();v=seat(v);PT.tube=_t;lo[k]=new('L_'+k,v,f);continue
    l=lo[k]=new('L_'+k,v,f);bpy.context.view_layer.objects.active=l
    bm=bmesh.new();bm.from_mesh(l.data);bmesh.ops.remove_doubles(bm,verts=bm.verts,dist=2e-4);bmesh.ops.dissolve_degenerate(bm,edges=bm.edges,dist=1e-5);bm.to_mesh(l.data);bm.free()
    if TRI[k]<len(f):m=l.modifiers.new('d','DECIMATE');m.ratio=min(1,TRI[k]/max(1,sum(len(p.vertices)-2 for p in l.data.polygons)));m.use_symmetry=False;m.use_collapse_triangulate=True;bpy.ops.object.modifier_apply(modifier='d')
    l.data.shade_smooth()
print({k:len(o.data.polygons) for k,o in lo.items()},sum(len(o.data.polygons) for o in lo.values()),round(time.time()-t0))
# one sheet for the whole man; faces and helmets get more room than soles
bpy.ops.object.select_all(action='DESELECT')
for k,o in lo.items():
    o.select_set(True);me=o.data;me.uv_layers.new(name='uv');bpy.context.view_layer.objects.active=o
bpy.ops.object.mode_set(mode='EDIT');bpy.ops.mesh.select_all(action='SELECT');bpy.ops.uv.smart_project(angle_limit=1.15,island_margin=.003,area_weight=.4);bpy.ops.uv.select_all(action='SELECT');bpy.ops.object.mode_set(mode='OBJECT')
G=dict(head=1.6,helmet=1.25,liner=.35,sole=.5,mask=.45,shin=.7,clips=.8,hand=1.1,collar=1,belt=.8)
for k,o in lo.items():
    if k in G:
        u=np.empty(len(o.data.loops)*2);o.data.uv_layers[0].data.foreach_get('uv',u);o.data.uv_layers[0].data.foreach_set('uv',u*G[k])
bpy.ops.object.mode_set(mode='EDIT');bpy.ops.mesh.select_all(action='SELECT');bpy.ops.uv.select_all(action='SELECT');bpy.ops.uv.pack_islands(margin=.004,rotate=True);bpy.ops.object.mode_set(mode='OBJECT')
im={n:bpy.data.images.new(n,RES,RES,float_buffer=False) for n in ('nrm','ao')}
for i in im.values():i.colorspace_settings.name='Non-Color'
im['nrm'].generated_color=(.5,.5,1,1);im['ao'].generated_color=(1,1,1,1)
mt=bpy.data.materials.new('b');mt.use_nodes=True;nd=mt.node_tree.nodes.new('ShaderNodeTexImage');mt.node_tree.nodes.active=nd
for o in lo.values():o.data.materials.append(mt)
w=bpy.data.worlds.new('w');sc.world=w;w.light_settings.distance=.16
def bake(kind,img,samp):
    nd.image=im[img];sc.cycles.samples=samp
    for k,o in lo.items():
        for x in list(hi.values())+list(lo.values()):x.hide_render=True
        src=[hi[k]]+([hi['laces']] if k=='shoe' else [])
        if kind=='AO':
            for x in hi.values():x.hide_render=False
        for x in src:x.hide_render=False
        o.hide_render=False;bpy.ops.object.select_all(action='DESELECT')
        for x in src:x.select_set(True)
        o.select_set(True);bpy.context.view_layer.objects.active=o
        bpy.ops.object.bake(type=kind,use_selected_to_active=True,cage_extrusion=.012 if k in('jersey','pants') else .007,max_ray_distance=.03,margin=6,use_clear=False,normal_space='TANGENT')
bake('NORMAL','nrm',1);print('normals',round(time.time()-t0));
for x in lo.values():x.hide_render=True
bake('AO','ao',10);print('ao',round(time.time()-t0))
px={k:np.array(i.pixels[:],np.float32).reshape(RES,RES,4) for k,i in im.items()};np.savez_compressed('maps.npz',nrm=(px['nrm'][...,:3]*255).round().astype(np.uint8),ao=(px['ao'][...,0]*255).round().astype(np.uint8))
out={}
for k,o in lo.items():
    me=o.data;me.calc_loop_triangles();n=len(me.loops);lv=np.empty(n,int);me.loops.foreach_get('vertex_index',lv);u=np.empty(n*2);me.uv_layers[0].data.foreach_get('uv',u);nn=np.empty(n*3,np.float32);me.corner_normals.foreach_get('vector',nn);co=np.empty(len(me.vertices)*3);me.vertices.foreach_get('co',co);t=np.empty(len(me.loop_triangles)*3,int);me.loop_triangles.foreach_get('loops',t)
    a=np.c_[co.reshape(-1,3)[lv],nn.reshape(-1,3),u.reshape(-1,2)];q,i=np.unique(a.round(5),axis=0,return_inverse=True);out[k+'_a']=q;out[k+'_i']=i.ravel()[t].reshape(-1,3)
np.savez('low.npz',**out);print('verts',sum(len(out[k]) for k in out if k.endswith('_a')),round(time.time()-t0))
