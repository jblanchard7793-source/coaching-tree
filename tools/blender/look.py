# quick picture of meshes from a file: look.py in.npz out.png name,name.. [cam]
import bpy,sys,numpy as np,math
from mathutils import Vector
COL=dict(helmet=(.5,.02,.03),bumper=(.8,.8,.8),liner=(.03,.03,.03),mask=(.75,.75,.75),clips=(.75,.75,.75),chin=(.85,.85,.85),head=(.42,.22,.13),arm=(.42,.22,.13),hand=(.8,.8,.8),jersey=(.5,.02,.03),pants=(.75,.75,.78),shin=(.5,.02,.03),shoe=(.85,.85,.85),sole=(.1,.1,.1),laces=(.9,.9,.9),belt=(.05,.05,.05),bodyc=(.6,.5,.45),padc=(.6,.5,.45))
def go(src,out,names,views,res=(500,700),samp=16):
    bpy.ops.wm.read_factory_settings(use_empty=True);D={};[D.update(np.load(q)) for q in src.split('+')];sc=bpy.context.scene
    for n in names:
        me=bpy.data.meshes.new(n);me.from_pydata(D[n+'_v'].tolist(),[],D[n+'_f'].tolist());me.shade_smooth();o=bpy.data.objects.new(n,me);sc.collection.objects.link(o);m=bpy.data.materials.new(n);m.use_nodes=True;b=m.node_tree.nodes['Principled BSDF'];b.inputs['Base Color'].default_value=(*COL.get(n,(.6,.6,.6)),1);b.inputs['Roughness'].default_value=.25 if n in('helmet','visor') else .7;me.materials.append(m)
    w=bpy.data.worlds.new('w');sc.world=w;w.use_nodes=True;w.node_tree.nodes['Background'].inputs[0].default_value=(.35,.4,.5,1);w.node_tree.nodes['Background'].inputs[1].default_value=.8
    for p,e,s in (((3,4,4),160,1.5),((-4,3,-3),120,1.5),((-3,2,4),50,2)):
        l=bpy.data.lights.new('a','AREA');l.energy=e;l.size=s;q=bpy.data.objects.new('a',l);q.location=p;q.rotation_euler=(Vector((0,1.2,0))-Vector(p)).to_track_quat('-Z','Y').to_euler();sc.collection.objects.link(q)
    sc.render.engine='CYCLES';sc.cycles.samples=samp;sc.cycles.use_denoising=False;sc.render.resolution_x,sc.render.resolution_y=res;sc.view_settings.view_transform='Standard'
    c=bpy.data.cameras.new('c');co=bpy.data.objects.new('c',c);sc.collection.objects.link(co);sc.camera=co;c.type='ORTHO';from PIL import Image;I=[]
    for i,(a,t,s) in enumerate(views):
        t=Vector(t);d=Vector((math.sin(a)*3,.25,math.cos(a)*3));co.location=t+d;f=-d.normalized();r=f.cross(Vector((0,1,0))).normalized();u=r.cross(f);from mathutils import Matrix;co.rotation_euler=Matrix((r,u,-f)).transposed().to_euler();c.ortho_scale=s;sc.render.filepath=f'/tmp/_v{i}.png';bpy.ops.render.render(write_still=True);I.append(Image.open(f'/tmp/_v{i}.png').convert('RGB'))
    S=Image.new('RGB',(sum(i.width for i in I),I[0].height));x=0
    for i in I:S.paste(i,(x,0));x+=i.width
    S.save(out)
