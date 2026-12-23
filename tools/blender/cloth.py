import bpy,bmesh,numpy as np,time,sys
from parts import *
which=sys.argv[-1]
def new(n,v,f):
    me=bpy.data.meshes.new(n);me.from_pydata(np.asarray(v).tolist(),[],np.asarray(f).tolist());me.update();o=bpy.data.objects.new(n,me);bpy.context.scene.collection.objects.link(o);return o
def remesh(o,vs):
    bpy.context.view_layer.objects.active=o;m=o.modifiers.new('r','REMESH');m.mode='VOXEL';m.voxel_size=vs;m.use_smooth_shade=True;bpy.ops.object.modifier_apply(modifier='r')
def VV(o):a=np.empty(len(o.data.vertices)*3);o.data.vertices.foreach_get('co',a);return a.reshape(-1,3)
bpy.ops.wm.read_factory_settings(use_empty=True);sc=bpy.context.scene;sc.gravity=(0,-9.81,0);D=np.load(TYPE+'_parts.npz');t0=time.time()
def sleeve(P):
    Q=S(P);k=max(.94,1+(T['a']-1)*.8);Q[...,0]=(Q[...,0]-.29-T['dx'])/k+.29;Q[...,2]=Q[...,2]/k;return rc(Q,(.27,1.70,0),(.31,1.38,0),.088,.068)*k
NC=V((0,1.75,-.012))
def collar(P):q=P-NC;return np.hypot(q[...,0],q[...,2]*.96)+ .55*np.clip(P[...,2],0,1)*0
if which=='jersey':
    body=lambda P:np.minimum(su(torso(P)-.004,padbody(P),k=.04)-.009,99);f=lambda P:np.maximum(su(body(P),np.maximum(sleeve(P),1.528-P[...,1]),k=.006),1.03-P[...,1])
    v,fa=mesh(f,(-.56,1.0,-.3),(.56,1.95,.36),.009);o=new('c',v,fa);remesh(o,.0082);print('rm',len(v),len(o.data.vertices))
    bm=bmesh.new();bm.from_mesh(o.data)
    print('a',len(bm.verts))
    isarm=lambda P:(sleeve(P)<body(P))
    bmesh.ops.bisect_plane(bm,geom=bm.verts[:]+bm.edges[:]+bm.faces[:],plane_co=(0,1.12,0),plane_no=(0,-1,0),clear_outer=True)
    print('b',len(bm.verts));bm.verts.ensure_lookup_table();bm.verts.index_update();P=V([x.co for x in bm.verts]);a=isarm(P);print('arm',a.sum());a=a&(np.abs(P[:,0])>.19+T['dx']);g=[x for x,k in zip(bm.verts,a) if k];g=g+[e for e in bm.edges if a[e.verts[0].index] and a[e.verts[1].index]]+[q for q in bm.faces if all(a[w.index] for w in q.verts)]
    bmesh.ops.bisect_plane(bm,geom=g,plane_co=(.29,1.545,0),plane_no=(0,-1,0),clear_outer=True)
    bm.verts.ensure_lookup_table();bm.verts.index_update();P=V([x.co for x in bm.verts]);cr=.108*(1+(T['n']-1)*.8);print('c',len(P),P.min(0),P.max(0));kill=[x for x,q,c in zip(bm.verts,P,collar(P)) if q[1]>1.6 and c<cr-.004];bmesh.ops.delete(bm,geom=kill,context='VERTS')
    # drop loose bits, then square up the neck hole
    bmesh.ops.delete(bm,geom=[x for x in bm.verts if not x.link_faces],context='VERTS')
    for x in bm.verts:
        if x.is_boundary and x.co.y>1.6:
            q=V(x.co)-NC;r=np.hypot(q[0],q[2]*.96);x.co.x*=cr/r;x.co.z=NC[2]+q[2]*cr/r
    bm.to_mesh(o.data);bm.free();P=VV(o);arm_=isarm(P)&(np.abs(P[:,0])>.19+T['dx']);y=P[:,1]
    pin=np.maximum.reduce([np.clip((1.137-y)/.012,0,1)*(~arm_),np.clip((1.559-y)/.012,0,1)*arm_*.9,np.clip((cr+.012-collar(P))/.01,0,1)*(y>1.6)])
    body_=new('b',D['padc_v'],D['padc_f']);grow=-.05;fr=28;stiff=(9,9,3,.35)
else:
    g=lambda P:su(torso(P)-.002,thigh(P),k=.03);k_=lambda P:su(g(P),shin(P)-.003,k=.03)
    f=lambda P:np.maximum(su(k_(P),legpads(P),k=.008)-.0055,np.maximum(P[...,1]-1.17,.41-P[...,1]))
    v,fa=mesh(f,(-.36,.38,-.28),(.36,1.2,.33),.008);o=new('c',v,fa);remesh(o,.0072)
    bm=bmesh.new();bm.from_mesh(o.data)
    for y,n in ((1.128,1),(.452,-1)):bmesh.ops.bisect_plane(bm,geom=bm.verts[:]+bm.edges[:]+bm.faces[:],plane_co=(0,y,0),plane_no=(0,n,0),clear_outer=True)
    bmesh.ops.delete(bm,geom=[x for x in bm.verts if not x.link_faces],context='VERTS');bm.to_mesh(o.data);bm.free();P=VV(o);y=P[:,1]
    pin=np.maximum(np.clip((y-1.105)/.015,0,1),np.clip((.47-y)/.012,0,1));body_=new('b',D['bodyc_v'],D['bodyc_f']);grow=-.006;fr=26;stiff=(22,22,8,.1)
bpy.context.view_layer.objects.active=body_;d=body_.modifiers.new('d','DECIMATE');d.ratio=.35;bpy.ops.object.modifier_apply(modifier='d')
body_.modifiers.new('col','COLLISION');body_.collision.thickness_outer=.004;body_.collision.cloth_friction=6
vg=o.vertex_groups.new(name='pin')
for i,w in enumerate(pin):
    if w>0:vg.add([i],float(w),'REPLACE')
bpy.context.view_layer.objects.active=o;m=o.modifiers.new('cl','CLOTH');s=m.settings;s.quality=5;s.mass=.18;s.tension_stiffness,s.compression_stiffness,s.shear_stiffness,s.bending_stiffness=stiff;s.tension_damping=s.compression_damping=6;s.air_damping=2;s.vertex_group_mass='pin';s.pin_stiffness=1;s.shrink_min=grow;s.shrink_max=grow
c=m.collision_settings;c.collision_quality=2;c.distance_min=.004;c.use_self_collision=False;c.self_distance_min=.0025;m.point_cache.frame_start=1;m.point_cache.frame_end=fr
print(which,len(o.data.vertices))
for k in range(1,fr+1):sc.frame_set(k)
e=o.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh();e.calc_loop_triangles();v=V([x.co for x in e.vertices]);t=V([x.vertices[:] for x in e.loop_triangles]);np.savez(TYPE+'_'+which+'.npz',**{which+'_v':v,which+'_f':t,which+'_r':P});print(which,'moved',np.abs(v-P).max().round(3),'s',round(time.time()-t0))
