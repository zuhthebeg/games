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
    K.bone('T'+str(i),p,(*p[:2],2.15),B)
    K.bone('U'+str(i),(*p[:2],2.15),(*p[:2],1.2),'T'+str(i))
    K.bone('V'+str(i),(*p[:2],1.2),(*p[:2],.23),'U'+str(i))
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
# Ten lobes. Petal bases pinch inward at the skirt; the luminous
# lines share the surface parametrisation rather than floating in air.
sky,white,pink,navy,iris='58f4ff','fbffed','ff6092','17102f','744dcc'
profile=[(.02,5.49,sky),(.45,5.48,'9ef5eb'),(.94,5.24,'4265c0'),
 (1.5,4.92,'3c66b4'),(1.97,4.55,'332878'),(2.28,4.15,'281557'),
 (2.43,3.79,iris),(2.69,3.57,'e169b3'),(2.58,3.46,'932a94'),
 (2.33,3.53,'521f6c'),(2.15,3.32,'231433'),(.28,3.24,'581548')]
def cap(j,a,extra=0):
    k=min(int(j),len(profile)-2); f=j-k
    r,z,c=profile[k];r2,z2,c2=profile[k+1]
    r+=f*(r2-r);z+=f*(z2-z)
    l=.5+.5*cos(10*a)
    v=r/2.7
    r+=v*v*(.32*l-.14)+extra
    z+=v**3*(.23-.47*l)+.05*v*sin(a*30)+extra*.47
    base=mix(c,c2,f)
    return (r*cos(a),r*sin(a),z),mix(base,'100837',.79*(1-l)*min(1,v*2))
weave(hide,B,range(len(profile)),100,lambda j,row,a:cap(j,a))
def jewel(owner,key,pos,r,h,c,segments=7):
    x,y,z=pos
    form(owner,[(x,y,z+t*h,w*r,w*r,col) for t,w,col in
        [(-1,.06,c),(-.13,1,c),(.51,.81,mix(c,white,.49)),(1,.04,white)]],segments,key,'z')
def radial(a,r,z):return (r*cos(a),r*sin(a),z)
# A crown of hollow shells, secondary lace along the lip and paired filaments.
for i in range(10):
    a=tau*i/10; u,v=cos(a),sin(a)
    width=V((-v,u,0))
    def line(key,series):
        flow(B,[(*cap(t,a+q,.022)[0],w,.019,c) for t,q,w,c in series],5,key,width)
    line(glow,[(j,0,w,c) for j,w,c in [(1,.02,white),(2,.024,sky),(3,.055,'7998ff'),
                            (4,.028,iris),(5,.016,sky),(5.7,.004,sky)]])
    for sign in (-1,1):
        line(glow,[(j,sign*q,w,c) for j,q,w,c in [(2.7,0,.02,sky),(3.6,.134,.033,white),
            (4.6,.185,.027,sky),(5.2,.15,.017,sky),(6,.05,.012,pink)]])
        line(shine,[(j,sign*q,w,c) for j,q,w,c in [(4.1,.304,.015,iris),(5,.25,.04,'dd75c9'),
           (6,.18,.073,'ffb16f'),(7,.09,.039,'ffd595'),(7.5,0,.01,pink)]])
    jewel(B,glass,cap(5.7,a,.05)[0],.091,.163,'ff9054')
    flow(B,[(*radial(a,r,z),w,h,c) for r,z,w,h,c in [
        (.12,5.45,.09,.09,iris),(.35,5.57,.16,.1,'d658b9'),(.68,5.63,.17,.08,'ffbc7c'),
        (1.04,5.58,.012,.012,white)]],7,shine,width)
    # A second undulating rim beneath the surface.
    flow(B,[(*radial(a,r,z),w,h,c) for r,z,w,h,c in [
      (1.5,3.45,.44,.21,navy),(2,3.25,.62,.18,'433893'),(2.48,3.05,.51,.15,iris),
      (2.71,2.88,.27,.13,sky),(2.83,2.89,.01,.02,white)]],9,hide,width)
    for side in [-1,1]:
        jewel(B,glow,radial(a+.205*side,2.44,3.04),.057,.115,sky,5)
    # A three-link ribbon with overlaps at 1/3 and 2/3. Keep the
    # space around the frontal pearl open, also in the tucked pose.
    chain=['T'+str(i),'U'+str(i),'V'+str(i)]
    rows=[];weights=[]
    for j in range(19):
        t=j/18
        phi=2.5*i+8*t
        r=1.65+.29*sin(phi)+t*(1.27+.34*cos(3*a))
        b=a+.125*sin(8*t+2*i)
        if i in (7,8):b+=(-1 if i==7 else 1)*.17*sin(pi*t)
        z=3.28-3.12*t+.28*t*(i%3)+.06*sin(phi)
        w=.24*(1-.72*t)*(.98+.24*sin(17*t+i))
        col=mix(iris,pink,t*1.41) if t<.72 else mix(pink,sky,(t-.72)*3.52)
        rows.append((*radial(b,r,z),w,w*.67,col))
        if j<4 or j>14:weights.append(chain[0 if j<4 else 2])
        elif j<9:weights.append(duo(*chain[:2],(j-4)/4))
        else:weights.append(duo(*chain[1:],max(0,(j-10)/4)))
    flow(weights,rows,8,hide,width)
    flow(weights,[(x+h*u,y+h*v,z,w*.22,h*.27,sky) for x,y,z,w,h,_ in rows],5,glow,width)
    jewel(chain[2],glow,rows[-1][:3],.083,.12,'b4faff')
    b=a+pi/10
    tuft=[(*radial(b+.27*sin(j*.85),.81+j*.054,3.39-.264*j),.36-.024*j,.225-.017*j,
            mix('da3b89','612eb3',j/9)) for j in range(11)]
    flow([chain[0]]*5+[chain[1]]*6,tuft,7,hide,width)
form(B,[(0,y,z,w,w,c) for y,z,w,c in [(0,3,.79,iris),(-1,2.8,.91,navy),(-1.7,2.39,.94,'482971'),(-2.1,2.26,.77,navy)]],24)
for tag in ('tip','stub'):
    live=tag=='tip'
    core=('BRK_head_'+tag,satin)
    form(B,[(0,y,2.27,w,w,c) for y,w,c in [(-1.92,.88,navy),(-2.25,.8,'ffb55a'),
        (-2.34,.68,navy),(-2.36,.19,'71356c')]],16,core)
    for i in range(10):
        a=tau*i/10
        flow(B,[(r*cos(a),y,2.27+r*sin(a),w,w*.73,c) for r,y,w,c in
             [(.67,-2.04,.22,iris),(.74,-2.37,.18,'ff855c'),
             ((.52 if live else .7),(-2.83 if live else -2.43),.012,'ffdb7e')]],6,core,V((-sin(a),0,cos(a))))
    for s,L in [(-1,'L'),(1,'R')]:
        arm=('BRK_arms_'+tag+L,satin)
        flow(B,[(s*1.69,-.6,3.31,.32,.3,navy),(s*2.42,-.6,2.64,.43,.35,iris),
            (s*2.89,-.72,2.52,.32,.28,'ffbd71'),(s*2.95,-.75,2.38,.3,.27,navy)],9,arm,Y)
        if live:
            for r in [-1,1]:
                flow(B,[(x*s,-.78-.2*(z-2.4)**2,z,w,w*.77,c) for x,z,w,c in [
                   (2.8,2.55,.18,'ffa75b'),(3.12+r*.26,2.22,.21,'652683'),
                   (3.21+r*.33,1.82,.158,'5dd3fe'),(3.23+r*.27,1.34,.087,'ffd575'),
                   (3.08+r*.12,1.13,.015,white)]],7,arm,Y)
            jewel(B,('BRK_arms_tip'+L,hot),(s*3.17,-.86,1.82),.16,.364,sky)
    stem=('BRK_tail_'+tag,satin)
    flow(B,[((0,2.18,2.25,.38,.29,navy) if live else (0,1.16,3.25,.44,.4,navy)),(0,2.27,2.19,.42,.33,iris),
        (0,2.52,2.06,.3,.31,'ffc266'),(0,2.79 if live else 2.54,1.98,.2,.21,navy)],9,stem)
    if live:
        for i in range(6):
            a=tau*i/6
            flow(B,[(r*cos(a),y,z+r*sin(a),w,w*.67,c) for r,y,z,w,c in [
               (.21,2.6,2,.17,iris),(.62,3.1,1.83,.125,'ff994e'),
               (.56,3.5,1.65,.06,'ffd383'),(.16,3.87,1.5,.03,pink)]],6,stem,V((-sin(a),0,cos(a))))
head=('BRK_head_tip',eye)
form(B,[(0,y,2.27,w,w,c) for y,w,c in [(-2.31,.47,pink),(-2.58,.56,'ff5120'),
 (-2.78,.45,'ffbf29'),(-2.88,.35,'fff68e'),(-2.92,.05,white)]],18,head)
form(B,[(0,-2.84,2.27,.123,.38,navy),(0,-2.95,2.27,.11,.32,'180f31'),
        (0,-2.992,2.27,.04,.13,navy)],10,('BRK_head_tip',satin))
form(B,[(0,y,z,w,w,c) for y,z,w,c in [(2.64,2,.19,pink),(3.14,1.82,.54,'ffae26'),
 (3.48,1.68,.45,'ffa648'),(3.79,1.55,.06,white)]],14,('BRK_tail_tip',eye))
for name in dict.fromkeys(k[0] for k in batch):mesh(name)

def pose(k,t):
    x=t*tau
    beat=sin(x)
    fall=min(1,t*3) if k=='dead' else min(1,t*5,(1-t)*5) if k=='topple' else 0
    flash=min(abs(t*5.4-1.84),abs(t*5.4-3.24))
    shock=max(0,1-flash*3.2)**2 if k=='jellypulse' else 0
    coil=max(0,1-min(abs(t*5.4-1.58),abs(t*5.4-3.0))*1.8)**2 if k=='jellypulse' else 0
    move=k in ('walk','run','rush')
    tilt=9 if move else -17*sin(t*pi) if k=='swipe' else 15*sin(x)*sin(pi*t) if k=='flinch' else 0
    slam=sin(t*pi)*sin(x-.53) if k=='smash' else 0
    rise=.096*(1-cos(x))+.38*coil+.42*slam+.46*sin(t*pi)**2*(k=='roar')
    d={'root':(0,0,rise-1.21*fall-.29*shock),B:[(X,tilt+slam*13),(Y,beat*2+58*fall),('s',1+.026*beat+.114*shock-.087*coil-.22*fall)]}
    for i in range(10):
        a=tau*i/10
        for j,b in enumerate('TUV'):
            wave=(6+6*j)*sin(x+2*a-j*.96)+(18-3*j)*shock+21*fall-6*coil
            drift=7*sin(x-a-j)*j
            d[b+str(i)]=[(X,wave*sin(a)+drift*cos(a)+move*(17-j*5)),(Y,-wave*cos(a)+drift*sin(a))]
    return d
for name,length in dict(idle=3,walk=1.2,run=.8,swipe=1.35,smash=2,rush=3,roar=2,
                        flinch=1,topple=3,dead=4,jellypulse=5.4).items():
    K.key_action(name,length,lambda t:pose(name,t),root_bone='Root')
K.export(str(Path(__file__).resolve().parents[2]/'assets/monsters/GlassMedusa.glb'))
