"""Q74 Rime Boxer. -Y forward, foot plane z=0. h=5.62 in play.
Head gem, both gauntlets and tail mace are rigid, leg boots stay planted.
Eleven animations. Sim owns airborne displacement, including flash knockdown.
"""
from math import pi,tau,sin,cos
from pathlib import Path
import bpy,bmesh
from mathutils import Vector as V
import kit as K
from kit import X,Y,Z
K.reset(74)
bpy.data.objects.remove(K.state['mbo'],do_unlink=True)
K.bone('Root',(0,0,.22),(0,0,1))
B='Spine'
K.bone(B,(0,.14,1.78),(0,-.47,3.47),'Root')
K.bone('Head',(0,-.63,3.36),(0,-1.74,3.9),B)
K.bone('Tail',(0,.61,1.57),(0,2.31,.72),'Root')
K.bone('Mace',(0,2.31,.72),(0,3.56,.49),'Tail')
for s,L in [(-1,'L'),(1,'R')]:
    K.bone('Thigh'+L,(s*.73,.19,1.69),(s*1.13,-.64,1.18),'Root')
    K.bone('Ankle'+L,(s*1.13,-.64,1.18),(s*1.23,.31,.47),'Thigh'+L)
    K.bone('Foot'+L,(s*1.23,.31,.47),(s*1.24,-1.81,.18),'Root')
    K.bone('Arm'+L,(s*.65,-.42,3.02),(s*1.64,-.31,2.1),B)
    K.bone('Fist'+L,(s*1.64,-.31,2.1),(s*1.67,-1.74,2.52),'Arm'+L)
    K.bone('Ear'+L,(s*.38,-1.26,4.27),(s*1.13,-.73,5.77),'Head')
def rgb(h):
    if not isinstance(h,str):
        return h
    return V(tuple((v/255)**2.2 for v in bytes.fromhex(h)))

def mix(a,b,t):
    return rgb(a).lerp(rgb(b),max(0,min(1,t)))


scales=K.material('Nacre',(1,1,1),rough=.84)
satin=K.material('Prism',(1,1,1),rough=.17,metal=.08)
hot=K.material('BlueIce',(1,1,1),(.009,.48,1),.68,rough=.155)
eye=K.material('Spark',(1,1,1),(1,.17,.03),.73,rough=.15)
skin='RimeBoxer'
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
        arm=bpy.data.armatures.new('RimeBoxerRig')
        rig=bpy.data.objects.new('RimeBoxerRig',arm)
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
slate,ink,blue,teal,snow,pale,ember,gold='33416b','0e1934','2866bc','37d8eb','fbf5e0','a2cdea','ff4721','ffac37'
def oval(b,pos,r,c,key=hide,n=12):
    x,y,z=pos;l,w,h=r
    form(b,[(x,y,z+h*t/100,l*u/100,w*u/100,col) for t,u,col in [
        (-99,12,mix(ink,c,.5)),(-76,65,mix(ink,c,.75)),(-35,94,c),(14,100,c),
        (71,71,mix(c,snow,.12)),(99,12,mix(c,snow,.26))]],n,key,'z')
def shard(b,start,end,w,c,key=shine,width=X):
    x=V(start);d=V(end)-x
    flow(b,[(*(x+d*t),w*r,w*r*.7,col)for t,r,col in [(0,.55,ink),(.32,1,c),(.76,.71,mix(c,snow,.45)),(1,.022,snow)]],5,key,width)
# Haunches, rising barrel chest, bib with two pointed bands.
oval('Root',(0,.22,1.65),(1.16,1.13,.94),slate)
form(B,[(0,y,z,w,h,col)for y,z,w,h,col in [(.14,1.42,.67,.74,ink),(.06,2,.76,.74,slate),
       (-.17,2.38,.81,.85,blue),(-.42,2.99,1.15,.94,slate),(-.5,3.33,1.07,.8,ink),
       (-.78,3.65,.58,.65,'506a89'),(-.88,3.81,.39,.42,pale)]],18,hide,'z')
form(B,[(0,y,z,w,h,col) for y,z,w,h,col in [(-.74,1.72,.11,.082,slate),(-.85,2.14,.48,.19,pale),
       (-1.14,2.61,.62,.21,snow),(-1.29,3,.68,.18,snow),(-1.26,3.31,.44,.09,pale)]],11,hide,'z')
# A long counterbalance, striped along both sides.
flow(['Tail']*4+['Mace']*2,[(0,y,z,w,w*.86,c)for y,z,w,c in [
    (.41,1.72,.875,slate),(1.22,1.41,.70,blue),(1.64,1.04,.54,ink),
    (2.07,.72,.46,pale),(2.51,.57,.34,slate),(2.88,.55,.28,teal)]],12)
oval('Mace',(0,2.76,.58),(.36,.29,.35),slate,('BRK_tail_stub',satin))
for i in range(7):
    a=tau*i/7
    shard('Mace',(.27*cos(a),2.64,.61+.21*sin(a)),(.72*cos(a),3.64+.11*cos(2*a),.78+.67*sin(a)),.31,blue if i%2 else teal,('BRK_tail_tip',satin))
shard('Mace',(0,2.75,.61),(0,4.09,.82),.41,pale,('BRK_tail_tip',hot))
# Face, folded jaw and dark snout.
H='Head'
oval(H,(0,-1.33,3.98),(.74,.76,.703),slate)
oval(H,(0,-1.93,3.72),(.495,.64,.39),snow)
oval(H,(0,-2.45,3.83),(.274,.192,.184),ink,shine)
oval(H,(0,-1.95,3.505),(.39,.48,.142),ink)
oval(H,(0,-1.96,3.426),(.35,.41,.121),pale)
shard(H,(0,-1.81,4.08),(0,-2.23,4.91),.26,gold,('BRK_head_tip',eye))
shard(H,(0,-1.76,4.1),(0,-1.99,4.37),.23,slate,('BRK_head_stub',satin))
for s,L in [(-1,'L'),(1,'R')]:
    F='Foot'+L;A='Arm'+L;G='Fist'+L;E='Ear'+L
    # Hock and very long paws. Leave the sole exactly at z=0.
    oval('Thigh'+L,(s*.95,-.12,1.46),(.878,1.155,1.024),slate)
    flow('Ankle'+L,[(s*x,y,z,w,w*.9,c)for x,y,z,w,c in [(1.12,-.64,1.32,.54,ink),(1.27,-.16,.91,.39,blue),
         (1.23,.37,.55,.316,pale),(1.22,.26,.33,.273,ink)]])
    form(F,[(s*1.22,y,z,w,h,c) for y,z,w,h,c in [(.68,.32,.11,.18,ink),(.36,.39,.33,.32,slate),
         (-.34,.27,.363,.27,ink),(-1.15,.25,.46,.25,blue),(-1.59,.25,.42,.235,pale),(-1.84,.18,.21,.115,ink)]],12)
    for j in range(4):
        shard('Thigh'+L,(s*1.18,-.69+.25*j,1.58),(s*(1.62+.11*sin(j)),.35+.32*j,1.88+.13*j),.27,blue if j!=1 else teal,hide,Z)
    # Black inner ear and illuminated ridge face forward.
    flow(E,[(s*x,y,z,w,w*.53,c) for x,y,z,w,c in [(.36,-1.27,4.26,.19,slate),(.62,-1.24,4.9,.33,ink),
        (1,-.88,5.44,.28,blue),(1.12,-.64,5.86,.035,pale)]],9)
    flow(E,[(s*x,y,z,w,.045,c)for x,y,z,w,c in [(.48,-1.4,4.59,.04,teal),(.65,-1.42,4.94,.19,ember),
         (.982,-1.039,5.39,.14,gold),(1.079,-.82,5.69,.013,snow)]],6)
    oval(H,(s*.46,-1.86,4.025),(.243,.16,.177),ink)
    oval(H,(s*.478,-1.979,4.036),(.143,.085,.107),gold,glass,9)
    shard(H,(s*.205,-2.01,4.065),(s*.934,-1.57,4.3),.16,pale,hide,Z)
    for j in range(3):
        shard(H,(s*.45,-1.44,3.71+.14*j),(s*(.95+.06*j),-.95,3.5+.29*j),.205,pale if j!=1 else blue,hide,Z)
    # Fur mantle and hooked elbows.
    for j in range(6):
        shard(B,(s*.49,-.51+.132*j,3.23),(s*(1.44-.08*j),-.13+.17*j,3.15+.134*j),.32,pale if j%2 else snow,hide,Y)
    flow(A,[(s*x,y,z,w,w,c) for x,y,z,w,c in [(.66,-.46,3.03,.46,blue),(1.28,-.29,2.71,.46,slate),
         (1.61,-.28,2.18,.34,ink),(1.66,-.39,2.04,.25,slate)]],10)
    flow(G,[(s*x,y,z,w,w,c) for x,y,z,w,c in [(1.63,-.19,2.13,.31,ink),(1.65,-.77,2.21,.44,blue),
           (1.65,-1.13,2.4,.47,slate),(1.65,-1.55,2.52,.41,ink)]],11)
    oval(G,(s*1.65,-1.43,2.51),(.43,.42,.42),slate,('BRK_arms_stub'+L,satin))
    key='BRK_arms_tip'+L
    for j in range(7):
        a=tau*j/7
        x=s*(1.65+.46*cos(a));z=2.5+.48*sin(a)
        shard(G,(x,-.86,z-.23),(x+s*.17*cos(a),-2.26+.085*cos(2*a),z+.17*sin(a)),.36,blue if j%2 else teal,(key,satin))
    oval(G,(s*1.65,-1.9,2.52),(.52,.55,.52),teal,(key,hot),9)
    for j in range(3):
        shard(G,(s*1.92,-1.6+.25*j,2.68),(s*(2.41+.06*j),-1.36+.35*j,3.04+.19*j),.213,pale,(key,satin),Y)
    # Snowshoe tufts and articulated greaves: colour separates the folded legs.
    for j in range(3):
        x=s*(1.22+.24*(j-1))
        oval(F,(x,-1.42+.08*abs(j-1),.259),(.178,.327,.188),slate if j!=1 else blue,hide,8)
        shard(F,(x,-1.6,.29),(x+s*.089,-2.14+.155*abs(j-1),.128),.162,'c7ecff')
    flow('Ankle'+L,[(s*x,y,z,w,w*.83,c)for x,y,z,w,c in [
        (1.28,-.48,1.18,.396,blue),(1.26,-.34,1.046,.455,teal),(1.25,-.17,.90,.45,pale),
        (1.25,.06,.746,.39,slate),(1.24,.07,.72,.37,ink)]],8,shine)
    for j in range(3):
        shard('Thigh'+L,(s*1.46,-.36+.29*j,1.52-.09*j),(s*(1.78-.07*j),.22+.37*j,1.32-.08*j),.19,teal if j==0 else pale,hide,Z)
    # A swept double collar under the chin, not another pair of horns.
    for j in range(4):
        shard(B,(s*(.12+.178*j),-1.27+.095*j,3.15+.05*j),
              (s*(.26+.36*j),-1.48+.27*j,2.45+.32*j),.238,snow if j<2 else pale,hide)
        shard(B,(s*(.55+.066*j),-.65+.134*j,3.32),
              (s*(1.61-.082*j),.09+.31*j,3.53+.106*j),.263,pale if j!=1 else snow,hide,Y)
    # Dark lash and orange pupil outlined against the frost.
    oval(H,(s*.49,-2.043,4.042),(.043,.026,.077),ink,hide,7)
    oval(H,(s*.521,-2.052,4.078),(.027,.023,.028),snow,glass,6)
    # A distinct knuckle block. Destroying gloves removes both the trim and badge.
    for j in range(4):
        x=s*(1.65+.287*(j-1.5));z=2.6-.074*abs(j-1.5)
        oval(G,(x,-2.172+.049*(j-1.5)**2,z),(.188,.26,.383),'6ec8e8' if j%2 else pale,(key,satin),7)
    shard(G,(s*1.84,-1.59,2.29),(s*2.34,-2.08,2.48),.29,blue,(key,satin),Z)
    flow(G,[(s*1.65,y,z,r,r,c) for y,z,r,c in [
        (-.64,2.2,.452,ink),(-.72,2.22,.52,'e59545'),(-.82,2.23,.55,'ffe0a3'),
        (-.88,2.24,.53,ink)]],9,(key,satin))
    for j in range(2):
        shard('Mace',(s*.18,2.95,.61),(s*(.89-.28*j),3.57+.46*j,.83+.34*j),.33,pale,('BRK_tail_tip',satin),Z)
    # Wind-combed nap at the ruff and flank. No transparent fur cards.
    for j in range(11):
        u=j/10
        x=.33+.82*u; y=-1.15+.55*u; z=3.26+.06*sin(3*j)
        shard(B,(s*x,y,z),(s*(x+.15+.07*cos(j)),y-.29+.34*u,z-.59+.35*u+.064*sin(j*7)),
              .138+.03*sin(17*j),mix(pale,snow,.5+.45*cos(3*j)),hide)
    for j in range(6):
        u=j/5
        shard('Thigh'+L,(s*1.627,-.58+.21*j,1.85-.21*u),
              (s*(1.737+.11*sin(3*u)),.03+.20*j,1.54-.1*u),.147,mix(slate,blue,.23+.2*cos(j*7)),hide,Z)
    # Narrow bright fracture across the outside facets of the knuckles.
    for j in range(3):
        x=s*(1.35+.287*j)
        shard(G,(x,-2.35,2.38+.07*j),(x+s*.24,-2.44,2.57+.03*j),.042,snow,(key,satin),Z)
# Broad diamond on the mace strikes the ice when the echo triggers.
form('Mace',[(0,y,z,w,h,c)for y,z,w,h,c in [(2.76,.61,.23,.24,ink),(3.54,.77,.49,.63,teal),
 (3.86,.78,.39,.42,pale),(4.34,.87,.029,.032,teal)]],5,('BRK_tail_tip',satin))
for j in range(4):
    shard('Tail',(0,.72+.337*j,1.93-.27*j),(0,1.32+.316*j,2.51-.36*j),.23,pale if j%2 else blue,shine)
for name in dict.fromkeys(k[0] for k in batch):mesh(name)

def pose(k,t):
    step=k in ('walk','rush','run');x=t*tau
    sway=sin(x);stride=sin(x) if step else 0
    fall=min(1,t*3) if k=='dead' else min(1,t*5,(1-t)*5) if k=='topple' else 0
    sec=t*4.81
    def pulse(at,width):
        return max(0,1-abs(sec-at)/width)**2 if k=='icebound' else 0
    wind=pulse(1.20,1.05);hop=pulse(1.61,.48);pound=pulse(2.01,.59);echo=pulse(2.91,.55)
    jab=max(0,1-abs(t-.4)*3) if k=='swipe' else 0
    stomp=sin(x-pi*.42)*sin(pi*t) if k=='smash' else 0
    yelp=sin(pi*t) if k=='roar' else 0
    flinch=sin(pi*t) if k=='flinch' else 0
    d={'root':(0,0,.11*stride*stride),B:[(X,3*sway+15*wind-11*hop+21*pound-8*echo-12*flinch+6*stomp+69*fall),(Z,4*stride-13*jab)],
      H:[(X,-3*sway-9*wind-9*pound+5*hop-9*yelp),(Y,4*sin(x)+4*flinch)],
      'Tail':[(Z,7*sway+4*stride),(X,12*hop+16*pulse(2.68,.39)-3*echo+8*stomp+18*fall)],
      'Mace':[(X,3+2*sway+11*hop),(Z,5*sin(x-.3))]}
    for s,L in [(-1,'L'),(1,'R')]:
        d['Ear'+L]=[(X,8*sin(x+s*.34)+29*wind+22*pound+9*jab),(Y,s*(9*hop+13*yelp))]
        d['Arm'+L]=[(X,-5*s*stride+6*wind-8*hop-4*pound-23*jab*(s==1)),(Y,s*(4+8*yelp+8*stomp))]
        d['Fist'+L]=[(X,-7+5*sin(x+s*.6)-23*wind-34*hop+34*pound+-9*jab*(s==1)-21*yelp+14*stomp),(Z,3*s*stride)]
        d['Thigh'+L]=[(X,13*stride*s+24*hop),(Y,s*6*fall)]
        d['Ankle'+L]=[(X,-16*stride*s-28*hop)]
        d['Foot'+L]=[(X,-17*max(0,s*stride)-32*hop),(Z,s*(9*stride+13*fall))]
    if k=='smash':
        # Tail brace, then a paired kick. The shot lands at 0.9 s.
        up=sin(pi*min(1,max(0,(t-.06)/.39)))**1.28
        land=max(0,1-abs(t-.49)/.142)**2
        d[B]=[(X,-19*up+21*land+3*sway)]
        d[H]=[(X,11*up-10*land)]
        d['Tail']=[(X,-4*up+9*land)]
        d['Mace']=[(X,3+12*up)]
        for s,L in [(-1,'L'),(1,'R')]:
            d['Thigh'+L]=[(X,-39*up+8*land)]
            d['Ankle'+L]=[(X,41*up-9*land)]
            d['Foot'+L]=[(X,-43*up)]
            d['Arm'+L]=[(X,-6*up),(Y,s*13*up)]
            d['Fist'+L]=[(X,-7-19*up+24*land)]
            d['Ear'+L]=[(X,-10*up+32*land)]
    return d
for name,length in dict(idle=2.4,walk=1.14,run=.7,swipe=1.52,smash=2,rush=3,roar=2,
                        flinch=1,topple=3,dead=4,icebound=4.81).items():
    K.key_action(name,length,lambda t:pose(name,t),root_bone='Root')
K.export(str(Path(__file__).resolve().parents[2]/'assets/monsters/RimeBoxer.glb'))
