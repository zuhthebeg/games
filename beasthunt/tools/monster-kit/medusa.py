"""Q72 Glass Medusa. -Y forward. Section batching adapted from rhino.py."""
from math import pi,tau,sin,cos
from pathlib import Path
import bpy
import bmesh
from mathutils import Vector as V
import kit as K
from kit import X,Y,Z
K.reset(72)
bpy.data.objects.remove(K.state['mbo'],do_unlink=True)

K.bone('Root',(0,0,.2),(0,0,1))
B='Bell'
K.bone(B,(0,0,3),(0,0,4),'Root')
K.SCALE.add(B)
for i in range(10):
    a=tau*i/10
    p=(1.63*cos(a),1.63*sin(a),3)
    K.bone('T'+str(i),p,(*p[:2],1),B)
def rgb(h):
    if not isinstance(h,str):
        return h
    return V(tuple((v/255)**2.2 for v in bytes.fromhex(h)))

def mix(a,b,t):
    return rgb(a).lerp(rgb(b),max(0,min(1,t)))


scales=K.material('Nacre',(1,1,1),rough=.32)
satin=K.material('Prism',(1,1,1),rough=.27,metal=.23)
hot=K.material('Tide',(1,1,1),(.012,.55,.8),.68,rough=.24)
eye=K.material('Spark',(1,1,1),(1,.17,.03),.73,rough=.15)
skin='GlassMedusa'
batch={}
def weave(key, bone, rows, count, fn, closed=False):
    vs,fs,cs,ws=batch.setdefault(key,([],[],[],[]))
    rings=[]
    for i,row in enumerate(rows):
        ring=[]
        for j in range(count):
            p,c=fn(i,row,tau*j/count)
            ring.append(len(vs))
            vs.append(p)
            cs.append(rgb(c))
            ws.append(bone(i,j) if callable(bone) else bone[i] if isinstance(bone,list) else bone)
        rings.append(ring)
    for a,b in zip(rings, rings[1:]+(rings[:1] if closed else [])):
        for j in range(count):
            fs.append([a[j-1],a[j],b[j],b[j-1]])
    if not closed:
        fs.extend((rings[0][::-1],rings[-1]))

def mesh(name):
    slots=[(m,b) for (k,m),b in batch.items() if k==name]
    verts=[]; faces=[]; colors=[]; weights=[]; ids=[]
    for j,(m,(vs,fs,cs,ws)) in enumerate(slots):
        off=len(verts)
        faces.extend([[v+off for v in f] for f in fs])
        ids.extend([j]*len(fs))
        verts.extend(vs); colors.extend(cs); weights.extend(ws)
    me=bpy.data.meshes.new(name)
    me.from_pydata(verts,[],faces)
    for m,_ in slots: me.materials.append(m)
    for j,p in enumerate(me.polygons):
        p.material_index=ids[j]
        p.use_smooth=slots[ids[j]][0]!=satin or name==skin
    bm=bmesh.new(); bm.from_mesh(me)
    bmesh.ops.recalc_face_normals(bm,faces=list(bm.faces))
    bm.to_mesh(me); bm.free()
    tint=me.color_attributes.new(name='Pigment',type='FLOAT_COLOR',domain='POINT')
    for p,c in zip(tint.data,colors): p.color=(*c,1)
    obj=bpy.data.objects.new(name,me)
    K.state['col'].objects.link(obj)
    if name==skin:
        K.state['body']=obj
        # All weights come from the authored sections. No bone heat pass
        # across the articulations.
        arm=bpy.data.armatures.new('GlassMedusaRig')
        rig=bpy.data.objects.new('GlassMedusaRig',arm)
        K.state['col'].objects.link(rig)
        bpy.context.view_layer.objects.active=rig
        bpy.ops.object.mode_set(mode='EDIT')
        for k,(start,end,parent) in K.B.items():
            bone=arm.edit_bones.new(k)
            bone.head,bone.tail=start,end
            bone.align_roll(Z if abs((end-start).normalized().z)<.9 else -Y)
            if parent:
                bone.parent=arm.edit_bones[parent]
        bpy.ops.object.mode_set(mode='OBJECT')
        K.REST.update({b.name:b.matrix_local.to_3x3().copy() for b in arm.bones})
        K.state['rig']=rig
        obj.parent=rig
        obj.modifiers.new('Spine','ARMATURE').object=rig
        for b in rig.pose.bones:
            b.rotation_mode='QUATERNION'
        bpy.context.view_layer.update()
        groups={k:obj.vertex_groups.new(name=k) for k in K.B}
        for i,w in enumerate(weights):
            assert isinstance(w,(str,dict)), (w,i,verts[i])
            if isinstance(w,str): w={w:1}
            for k,t in w.items(): groups[k].add([i],t,'REPLACE')
    else:
        assert len(set(weights))==1
        K.to_bone(obj,weights[0])

def form(bone,rows,count=12,key=(skin,scales),axis='y',tint=None):
    # Sections: xyz / lateral and perpendicular radii / base colour.
    def fn(i,row,a):
        x,y,z,w,h,c=row[:6]
        u,v=w*cos(a),h*sin(a)
        if axis=='z': p=(x+u,y+v,z)
        elif axis=='x': p=(x,y+u,z+v)
        else: p=(x+u,y,z+v)
        return p, tint(i,a,p,c) if tint else c
    weave(key,bone,rows,count,fn)

def flow(bone,rows,count=9,key=(skin,scales),width=X):
    # Profile perpendicular to a swept centre line; transport the wide axis.
    centers=[V(r[:3]) for r in rows]
    def fn(i,row,a):
        d=(centers[min(i+1,len(rows)-1)]-centers[max(0,i-1)]).normalized()
        v=d.cross(width).normalized()
        u=v.cross(d)
        c=rgb(row[5])
        return centers[i]+u*row[3]*cos(a)+v*row[4]*sin(a),c*(.84+.15*cos(2*a)+.09*sin(3*a))
    weave(key,bone,rows,count,fn)

hide,glow,glass,shine=[(skin,m) for m in [scales,hot,eye,satin]]


def duo(a,b,t):return {a:1-t,b:t}
# Radial lobes and comb ridges. Light veins track the lobes.
sky,white,pink,navy,iris='39fff7','f4ffef','ff6b9c','171139','6047bd'
profile=[(.09,5.59,white),(.66,5.48,sky),(1.21,5.24,'48afdc'),(1.79,4.91,'276aac'),
         (2.25,4.42,'5947ad'),(2.52,3.83,'311d61'),(2.64,3.46,'56358a'),(2.68,3.25,sky),
         (2.59,3.13,'c5fffb'),(2.37,3.15,iris),(1.84,3.23,navy),(.2,3.29,'981e77')]
def bell(i,row,a):
    r,z,c=row
    l=cos(10*a)
    return ((r+.072*l*r/2.6)*cos(a),(r+.072*l*r/2.6)*sin(a),z-.18*l*(r/2.7)**6),mix(c,'190c4a',.17*(1-l))
weave(hide,B,profile,80,bell)
for i in range(10):
    a=tau*i/10; u,v=cos(a),sin(a)
    pts=[bell(j,row,a)[0] for j,row in enumerate(profile[:9])]
    flow(B,[(x,y,z,.044 if j<6 else .074,.033,sky if j%2 else white) for j,(x,y,z) in enumerate(pts)],6,glow,V((-v,u,0)))
    bead=[]
    for j in range(12):
        t=j/11; r=1.65+.38*sin(6*t+i)+.5*t
        b=a+.16*sin(7*t+i)
        w=(.24+.08*sin(9*t+i))*(1-.87*t)
        bead.append((r*cos(b),r*sin(b),3.32-3.26*t+.48*t*(i%3),w,w*.59,[iris,'724db4','ed72c8',sky][j//3]))
    flow('T'+str(i),bead,8,hide,V((-v,u,0)))
    flow('T'+str(i),[(x+w*.53*u,y+w*.53*v,z,.029,.029,sky) for x,y,z,w,_,_ in bead],5,glow)
    # Fluted oral arms
    b=a+.314
    flow(B,[(cos(b+.34*sin(j*.8))*(.64+j*.047),sin(b+.34*sin(j*.8))*(.64+j*.047),3.3-.32*j,.27-.029*j,.16-.017*j, mix(pink,iris,j/9)) for j in range(10)],6,hide)
    for j in range(3):
        b=a+.16+j*.154
        r=2.46
        form(B,[(r*cos(b),r*sin(b),3.49+.18*cos(10*b)+h,w,w,c) for h,w,c in [(-.14,.01,pink),(0,.112,white),(.14,.01,pink)]],6,glass,'z')
form(B,[(0,y,z,w,w,c) for y,z,w,c in [(0,3,.79,iris),(-1,2.8,.91,navy),(-1.7,2.39,.94,'482971'),(-2.1,2.26,.77,navy)]],24)
for tag,end in [('tip',-2.85),('stub',-2.27)]:
    form(B,[(0,-1.96,2.26,.76,.74,'29325a'),(0,-2.15,2.26,.75,.65,pink),(0,end,2.26,.21,.39,'ffdb87')],12,('BRK_head_'+tag,satin))
    for s,L in [(-1,'L'),(1,'R')]:
        flow(B,[(s*1.69,-.6,3.31,.32,.3,navy),(s*2.41,-.6,2.56,.34,.33,pink),
                (s*(3.14 if tag=='tip' else 2.52),-.79,1.17 if tag=='tip' else 2.39,.04,.05,white)],8,('BRK_arms_'+tag+L,satin),Y)
    flow(B,[(0,1.16,3.25,.44,.4,navy),(0,2.27,2.19,.34,.33,iris),(0,3.6 if tag=='tip' else 2.37,1.35 if tag=='tip' else 2.1,.13,.21,pink)],8,('BRK_tail_'+tag,satin))
form(B,[(0,-2.29,2.26,.49,.54,pink),(0,-2.67,2.26,.43,.51,'ffbf41'),(0,-2.88,2.26,.17,.4,white)],14,('BRK_head_tip',eye))
form(B,[(0,2.81,1.74,.23,.27,pink),(0,3.29,1.55,.49,.52,'ffbb35'),(0,3.77,1.39,.06,.08,white)],10,('BRK_tail_tip',eye))
for name in dict.fromkeys(k[0] for k in batch):mesh(name)

def pose(k,t):
    beat=sin(t*tau)
    fall=min(1,t*3) if k=='dead' else min(1,t*5,(1-t)*5) if k=='topple' else 0
    shock=max(0,1-min(abs(t*5.4-1.8),abs(t*5.4-3.2))*3.4) if k=='jellypulse' else 0
    move=k in ('walk','run','rush')
    tilt=11 if move else -20*sin(t*pi) if k=='swipe' else 16*sin(t*pi) if k=='flinch' else 0
    rise=.11*(1-cos(t*tau))+.53*sin(t*pi)**2*(k in ('roar','smash','jellypulse'))
    d={'root':(0,0,rise-1.39*fall-.29*shock),B:[(X,tilt),(Y,beat*3+49*fall),('s',1+.03*beat+.16*shock-.22*fall)]}
    for i in range(10):
        a=tau*i/10
        wave=8*sin(t*tau+2*a)+23*shock+29*fall
        d['T'+str(i)]=[(X,wave*sin(a)+move*23),(Y,-wave*cos(a))]
    return d
for name,length in dict(idle=3,walk=1.2,run=.8,swipe=1.35,smash=2,rush=3,roar=2,
                        flinch=1,topple=3,dead=4,jellypulse=5.4).items():
    K.key_action(name,length,lambda t:pose(name,t),root_bone='Root')
K.export(str(Path(__file__).resolve().parents[2]/'assets/monsters/GlassMedusa.glb'))
