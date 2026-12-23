# From repository root, run node build.js then blender -b -t 2 -P models/trees.py
import bpy, random, math, gzip, base64, struct, os
from mathutils import Vector as V
from math import sin,cos,pi
from random import uniform as R
random.seed(650)
bpy.ops.wm.read_factory_settings(use_empty=True)
def material(name,size):
    img=bpy.data.images.new(name,size,size,alpha=True)
    import numpy as np
    data=np.frombuffer(gzip.open('dist/data/'+name+'.gz').read(),dtype='uint8')
    img.pixels.foreach_set((data/255).astype('float32'))
    img.pack()
    mat=bpy.data.materials.new(name)
    mat.use_nodes=True
    nt=mat.node_tree
    tx=nt.nodes.new('ShaderNodeTexImage'); tx.image=img; tx.location=(-500,250)
    bs=nt.nodes.get('Principled BSDF')
    bs.inputs['Roughness'].default_value=.85
    nt.links.new(tx.outputs['Color'],bs.inputs['Base Color'])
    nt.links.new(tx.outputs['Alpha'],bs.inputs['Alpha'])
    if name=='bark':
        mix=nt.nodes.new('ShaderNodeMixRGB');mix.blend_type='MULTIPLY';mix.inputs[0].default_value=1
        mix.inputs[2].default_value=(.32,.212,.141,1)
        nt.links.new(tx.outputs['Color'],mix.inputs[1]);nt.links.new(mix.outputs[0],bs.inputs['Base Color'])
    return mat
bark=material('bark',256); sprays=material('sprays',1024)
def polar(a,r,z):
    return V((cos(a)*r,sin(a)*r,z))
def tube(points,radii,n):
    start=len(verts);length=0
    for j,(p,r) in enumerate(zip(points,radii)):
        axis=(points[min(len(points)-1,j+1)]-points[max(0,j-1)]).normalized()
        if not j: side=axis.orthogonal().normalized()
        else: length+=(p-points[j-1]).length
        other=axis.cross(side).normalized();side=other.cross(axis)
        for k in range(n+1):
            a=2*pi*k/n
            verts.append(p+(side*cos(a)+other*sin(a))*r*(1+.083*sin(a*3+j*.5)))
            uv.append((k/n,length*.43))
            if j and k:
                i=len(verts)-1;faces.append((i-n-2,i-n-1,i,i-1))
def spray(p,a,tilt,l,t):
    axis=polar(a,cos(tilt),sin(tilt))
    side=polar(a+pi/2,1,0)
    f=R(-1.36,1.36);side=(side*cos(f)+axis.cross(side)*sin(f))*l*.49
    i=len(verts)
    verts.extend([p-side,p+side,p+axis*l+side,p+axis*l-side])
    faces.append((i,i+1,i+2,i+3))
    uv.extend([((t%2+u)*.5,(t//2+v)*.5) for u,v in ((.006,.006),(.994,.006),(.994,.994),(.006,.994))])
def export(name,mat):
    mesh=bpy.data.meshes.new(name);mesh.from_pydata(verts,[],faces);mesh.update()
    obj=bpy.data.objects.new(name,mesh);bpy.context.collection.objects.link(obj)
    obj.location.x=(kind-1)*10
    mesh.materials.append(mat);layer=mesh.uv_layers.new()
    for loop in mesh.loops:layer.data[loop.index].uv=uv[loop.vertex_index]
    for poly in mesh.polygons:poly.use_smooth=mat==bark
    mesh.calc_loop_triangles()
    out.extend(struct.pack('<HH',len(mesh.vertices),len(mesh.loop_triangles)))
    for vertex in mesh.vertices:
        x,y,z=vertex.co
        u,v=uv[vertex.index]
        out.extend(struct.pack('<hhhHH',round(x*1000),round(z*1000),round(-y*1000),round(u*8192),round(v*8192)))
    for face in mesh.loop_triangles:out.extend(struct.pack('<HHH',*face.vertices))
    print(name,len(mesh.loop_triangles))
    verts.clear();faces.clear();uv.clear()
verts=[];faces=[];uv=[]
for kind,name in enumerate(['Aliso','Eucalipto','Jacarandá']):
    out=bytearray();tips=[]
    tall=kind==1
    top=[6.2,8.1,5.35][kind]
    trunk=[V((0,0,-.22)),V((0,0,.14))]+[V((.23*sin(j*.69),.23*sin(j*.57),j*top/11)) for j in range(1,12)]
    tube(trunk,[.389,.249]+[.225*(1-j/12)**.76 for j in range(1,12)],10)
    for j in range(7):
        a=j*2.4
        tube([V((0,0,.49)),polar(a,.29,.077),polar(a,.74,-.05)],[.115,.096,.016],5)
    for j in range(16):
        t=j/16;a=j*2.39996+R(-.27,.27)
        p=trunk[5+int(t*8)]
        length=[2.39,1.53,2.94][kind]*(1-.67*t**2)*R(.77,1.19)
        rise=(1.3+R(.18,1.07))*(1.17 if tall else 1)
        mid=p+polar(a+.14,length*.38,rise*.28)
        end=p+polar(a,length,rise)
        elbow=p+polar(a-.15,length*.72,rise*.54)
        tube([p,mid,elbow,end],[.112-.051*t,.073,.042,.012],6)
        for k,q in enumerate([mid,elbow,end]):
            b=a+(-1 if k%2 else 1)*R(.53,1.55)
            tip=q+polar(b,R(.39,1.03),R(.34,1.08))
            tube([q,(q+tip)*.5+polar(a,.16,-.12),tip],[.042,.027,.007],4)
            tips.append((q,tip,b))
    export(name+' · madera',bark)
    for q,tip,b in tips:
        for j in range(9):
            a=b+j*2.4
            tilt=R(-.86,1.39) if not tall else R(-1.38,1.1)
            spray(q.lerp(tip,R(.05,1)),a,tilt,R(1.03,1.91),kind if random.random()<.77 else 3)
    export(name+' · follaje',sprays)
    with open('models/tree%d.b64'%kind,'w') as f:f.write(base64.b64encode(gzip.compress(out,mtime=0)).decode())
for area in bpy.context.screen.areas:
    if area.type=='VIEW_3D':
        area.spaces.active.region_3d.view_distance=23
        area.spaces.active.region_3d.view_location=V((0,0,4))
        area.spaces.active.shading.color_type='TEXTURE'
bpy.ops.wm.save_as_mainfile(compress=True,filepath=os.path.abspath('models/Arboles-Quito.blend'))
