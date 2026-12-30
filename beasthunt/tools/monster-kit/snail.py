"""q73 Eclipse Snail, forward -Y, grounded foot; the shell displays a
double growing spiral. Breakable mirrored sails flank the beak.
Hand-off: 5.6 high, named BRK_head/arms/tail, 11 clips incl. starwheel.
"""
from math import pi,tau,sin,cos
from pathlib import Path
import bpy,bmesh
from mathutils import Vector as V
import kit as K
from kit import X,Y,Z
K.reset(73)
bpy.data.objects.remove(K.state['mbo'],do_unlink=True)
K.bone('Root',(0,0,.1),(0,0,1))
B='Mantle'
K.bone(B,(0,0,1),(0,0,2),'Root')
K.bone('Shell',(0,.46,3.52),(0,.46,4.52),B)
K.bone('Face',(0,-1.78,1),(0,-2.96,1),B)
K.bone('Dial',(0,2.24,.78),(0,3.5,.78),B)
for s,L in [(-1,'L'),(1,'R')]:
    K.bone('Lens'+L,(s*1.24,-.45,1.08),(s*2.67,-.45,1.15),B)
    K.bone('Stalk'+L,(s*.54,-2.28,1.6),(s*1.1,-2.47,2.87),'Face')
    for j in range(5):
        K.bone('Ridge'+str(j)+L,(s*.96,j-2,.5),(s*1.57,j-2,.4),'Root')
def rgb(h):
    if not isinstance(h,str):
        return h
    return V(tuple((v/255)**2.2 for v in bytes.fromhex(h)))

def mix(a,b,t):
    return rgb(a).lerp(rgb(b),max(0,min(1,t)))


scales=K.material('Nacre',(1,1,1),rough=.32)
satin=K.material('Prism',(1,1,1),rough=.27,metal=.23)
hot=K.material('SunGlass',(1,1,1),(1,.16,.012),.68,rough=.24)
eye=K.material('Spark',(1,1,1),(.009,.46,.66),.73,rough=.15)
skin='EclipseSnail'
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
        arm=bpy.data.armatures.new('EclipseSnailRig')
        rig=bpy.data.objects.new('EclipseSnailRig',arm)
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
gold,light,rust,dark,slate,ink,sky='ffac40','ffec89','b92c12','291623','243b4e','0e1726','38fcff'
# Broad crawler with a dark sole and a traveling fringe.
form('Root',[(0,y,z,w,h,col)for y,z,w,h,col in [
 (-3,.3,.29,.17,slate),(-2.47,.4,.98,.38,dark),(-1.5,.51,1.64,.51,ink),
 (.24,.54,1.81,.54,slate),(1.9,.51,1.5,.51,ink),(2.85,.36,.89,.34,slate),(3.54,.2,.32,.19,dark)]],16)
form(B,[(0,y,z,w,h,col)for y,z,w,h,col in [(-2.59,1,.65,.5,slate),(-1.41,1.07,1.36,.83,'247c88'),
 (0,1.24,1.65,.93,'296172'),(1.7,.93,1.5,.77,slate),(2.67,.8,.7,.54,'1c5c6a')]],16)
for s,L in [(-1,'L'),(1,'R')]:
    for i in range(5):
        y=(i-2)*.97
        x=s*(1.57-.13*y*y)
        flow('Ridge'+str(i)+L,[(x-s*.46,y-.31,1.16,.38,.29,'0d252c'),
          (x,y,.87,.57,.4,'4bb1a9'),(x+.24*s,y+.36,.49,.46,.24,'163e50'),
          (x+.39*s,y+.61,.26,.21,.1,'48c1aa'),(x+.48*s,y+.77,.19,.021,.02,sky)],8,hide,Y)
# Hammered basalt shell. The centre axis is X; two gold spiral ribs are
# separate swept surfaces over the fluted carapace.
def disc(a,r,x=0):
    return (x,.46+r*cos(a),3.52+r*sin(a))
def shell(j,t,a):
    r=2.05*sin(t)
    edge=.5+.5*cos(18*a-5*t)
    col=mix('241833','974125',edge*.72)
    return disc(a,r*(1+.032*edge),1.79*cos(t)),mix(col,'fa7622',.16*sin(t)**4)
weave(hide,'Shell',[.025+(pi-.05)*i/20 for i in range(21)],108,shell)
for i in range(18):
    a=i*tau/18
    tangent=V((0,-sin(a),cos(a)))
    flow('Shell',[(*disc(a+q,r,x),w,h,c)for x,r,q,w,h,c in [
        (-.85,1.76,-.018,.19,.07,rust),(-.43,2.1,-.018,.28,.13,gold),
        (0,2.34,.02,.21,.16,'8f2519'),(.43,2.1,.08,.26,.12,gold),(.85,1.76,.11,.17,.07,rust)]],8,shine,tangent)
    flow('Shell',[(*disc(a+q,r),w,h,c) for q,r,w,h,c in [
        (-.092,2.19,.09,.06,rust),(-.05,2.36,.16,.088,gold),(.053,2.46,.118,.081,light),
        (.154,2.51,.012,.012,'ff8829')]],6,glow)
for s in [-1,1]:
    def spiral(j):
        a=j/105*4.84*pi
        r=.16+.0163*j
        return a,r,s*(1.81*(1-(r/2.12)**2)**.5)
    for z,key in [(0,shine),(.133,glow)]:
        arr=[]
        for j in range(106):
            a,r,x=spiral(j)
            w=(.17 if z==0 else .052)*min(1,(j+1)/12,(106-j)/6)
            arr.append((*disc(a,r,x+s*z),w,w*.87,(gold if j%10<7 else 'd55018') if not z else light))
        flow('Shell',arr,7,key)
    for j in range(24):
        a=j*tau/24
        flow('Shell',[(*disc(a,r,s*x),w,h,c) for r,x,w,h,c in [
            (1.72,.96,.13,.08,ink),(1.9,.82,.21,.13,'892615'),
            (2.03,.67,.15,.09,gold),(2.19,.59,.027,.03,light)]],6,shine,V((0,-sin(a),cos(a))))
# Glass feelers, beak and jaw.
form('Face',[(0,y,z,w,h,c)for y,z,w,h,c in [(-1.36,1.16,.72,.51,slate),(-2.12,1.44,1.04,.81,'28999a'),
       (-2.73,1.29,.87,.71,slate),(-3.15,1.08,.6,.34,ink)]],16)
for s,L in [(-1,'L'),(1,'R')]:
    b='Stalk'+L
    flow(b,[(s*.53,-2.23,1.64,.23,.24,ink),(s*.84,-2.47,2.39,.14,.18,'30949b'),
            (s*1.24,-2.52,3.15,.24,.22,slate),(s*1.26,-2.56,3.27,.29,.29,gold)],9)
    for y,r,key,c in [(-2.5,.435,hide,'bb461b'),(-2.76,.336,glass,sky),(-2.91,.174,shine,ink)]:
        form(b,[(s*1.26,y+d*r,3.3,w*r,w*r,c)for d,w in [(.76,.2),(.31,.93),(-.37,.99),(-.94,.38)]],10,key)
    flow('Face',[(s*.5,-2.48,1.17,.22,.21,slate),(s*.99,-2.8,.97,.21,.14,gold),
       (s*1.47,-2.96,1.02,.11,.085,light),(s*1.64,-3.28,1.28,.013,.02,'fff0d1')],8,shine)
for tag in ['tip','stub']:
    tip=tag=='tip'
    form('Face',[(0,-2.64,1.31,.61,.47,ink),(0,-2.93,1.47,.6,.46,gold),
        (0,-3.15 if tip else -3,1.32,.48,.37,dark),
        (0,-3.62 if tip else -3.02,.88 if tip else 1.35,.035,.11,light)],9,('BRK_head_'+tag,satin))
    for s,L in [(-1,'L'),(1,'R')]:
        b='Lens'+L;key=('BRK_arms_'+tag+L,satin)
        flow(b,[(1.32*s,-.48,1,.32,.32,dark),(2*s,-.55,1.36,.39,.29,'ce4d24'),
          (2.7*s if tip else 2.15*s,-.6,1.92 if tip else 1.42,.29,.19,gold)],8,key,Y)
        if tip:
            for j in [-1,0,1]:
                flow(b,[(s*x,y-.53,z+j*(z-1.36)*.45,w,h,c)for x,y,z,w,h,c in [
                 (2.39,0,1.6,.21,.15,rust),(2.85,.05,1.93,.44,.16,gold),(3.4,.08,2.17,.33,.137,'34e7d4'),
                 (3.91,.19,2.32,.024,.032,light)]],6,key,Y)
            flow(b,[(s*2.37,-.91,1.62,.14,.08,gold),(s*2.9,-1.0,1.93,.12,.08,sky),
               (s*3.69,-.76,2.24,.032,.03,light)],6,('BRK_arms_'+tag+L,eye),Y)
    k=('BRK_tail_'+tag,satin)
    flow('Dial',[(0,2.3,.69,.53,.32,dark),(0,2.87,1.13,.48,.38,gold),
          (0,3.37 if tip else 2.93,1.31,.26,.21,slate)],9,k)
    if tip:
        for i in range(10):
            a=i*tau/10
            flow('Dial',[(r*cos(a),3.31,1.38+r*sin(a),w,w*.74,c) for r,w,c in [
              (.13,.12,dark),(.49,.19,gold),(.73,.021,light)]],6,k,Y)
        form('Dial',[(0,y,1.38,w,w,c)for y,w,c in [(3.26,.4,gold),(3.54,.36,light),(3.77,.065,sky)]],12,('BRK_tail_tip',eye))
# The face of the eclipse is carried by the mantle, independent of the
# turning shell. Paired rims keep it legible against the bright sand.
for key,y,r,c in [(shine,-1.61,1.01,'542123'),(glow,-1.78,.871,light),
                  (shine,-1.85,.761,ink)]:
    form(B,[(0,y+q,3.92,r*s,r*s,col)for q,s,col in [
        (.24,.74,dark),(.02,1,c),(-.062,.962,c),(-.084,.085,c)]],36,key)
for j in range(12):
    a=j*pi/6
    flow(B,[(r*cos(a),y,3.92+r*sin(a),w,h,c)for r,y,w,h,c in [
        (.88,-1.68,.154,.07,rust),(1.08,-1.69,.14,.1,gold),
        (1.37 if j%3==0 else 1.19,-1.59,.01,.02,light)]],6,shine,V((-sin(a),0,cos(a))))
for s in (-1,1):
    flow(B,[(s*x,y,z,w,h,c) for x,y,z,w,h,c in [
      (.17,-1.22,2.45,.17,.21,ink),(.79,-1.54,2.77,.24,.18,dark),(1.43,-1.41,3.15,.2,.18,gold),
      (1.68,-1.22,3.97,.24,.15,'542443'),(1.42,-.93,4.87,.13,.15,gold),
      (.97,-.55,5.34,.02,.02,light)]],8,shine,Y)
for name in dict.fromkeys(k[0] for k in batch):mesh(name)

def pose(k,t):
    x=t*tau;breath=sin(x); run=k in ('walk','run','rush')
    active=k=='starwheel'
    spent=min(1,t*3.3) if k=='dead' else min(1,t*6,(1-t)*5) if k=='topple' else 0
    slam=sin(pi*t)*sin(x-.61) if k=='smash' else 0
    recoil=sin(t*pi) if k=='flinch' else 0
    bite=sin(t*pi)**2 if k=='swipe' else 0
    cry=sin(pi*t) if k=='roar' else 0
    phase=t*5.08
    pulse=max(0,1-3.25*min(abs(phase-1.68),abs(phase-3.05))) if active else 0
    raiseup=min(1,t*4,(1-t)*3) if active else 0
    d={B:[(Y,1.45*breath+spent*13),(X,-3*slam+2*recoil)],
       'Shell':[(X,4*breath+raiseup*(phase*47-29)+pulse*16+slam*19),(Y,38*spent+9*recoil)],
       'Face':[(X,-5*breath-13*cry+17*bite-7*recoil+13*spent),(Z,bite*8*sin(x))],
       'Dial':[(X,5*breath+16*raiseup-8*spent),(Z,sin(x)*4)]}
    for s,L in [(-1,'L'),(1,'R')]:
        d['Stalk'+L]=[(X,8*sin(x+s*.7)+19*bite-22*cry+14*pulse),(Y,s*(8*breath+34*spent))]
        d['Lens'+L]=[(X,7*slam),(Y,s*(11+6*sin(x+s*.4)-29*raiseup+12*pulse+13*spent))]
        for i in range(5):
            u=x-i*1.27+s*.48
            d['Ridge'+str(i)+L]=[(X,(10 if run else 3)*sin(u)),(Y,-s*(9+8*cos(u))),(Z,s*(14 if run else 3)*cos(u))]
    return d
for name,length in dict(idle=3.4,walk=1.3,run=.8,swipe=1.52,smash=2,rush=3,roar=2,
                        flinch=1,topple=3,dead=4,starwheel=5.08).items():
    K.key_action(name,length,lambda t:pose(name,t),root_bone='Root')
K.export(str(Path(__file__).resolve().parents[2]/'assets/monsters/EclipseSnail.glb'))
