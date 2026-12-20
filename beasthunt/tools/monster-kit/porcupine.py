"""GaleQuill: a crested porcupine that plays the mountain wind.
-Y forward; floor Z=0. The guard quills at each shoulder, paired
incisors and hollow rattle tips are the three breakable regions.
harrow: arch the back, cast at 1.7 and ring the tail at 2.9 seconds.
"""
from math import atan2,acos,hypot,pi,tau,sin,cos
from pathlib import Path
import bpy
import bmesh
from mathutils import Vector as V
import kit as K
from kit import X,Y,Z

K.reset(34971)
bpy.data.objects.remove(K.state['mbo'],do_unlink=True)
sides=[(-1,'L'),(1,'R')]
H,B,C,J,T,U='Hips','Withers','Skull','Jaw','Dock','Rattle'
K.bone(H,(0,0,1.25),(0,0,2.1))
K.bone(B,(0,0,1.38),(0,-1.38,1.55),H)
K.bone(C,K.B[B][1],(0,-2.71,1.2),B)
K.bone(J,(0,-1.95,1.15),(0,-2.68,.92),C)
K.bone(T,(0,1.46,1.14),(0,2.36,.92),H)
K.bone(U,K.B[T][1],(0,3.56,1.14),T)
K.bone('Crest',(0,-.48,2.21),(0,1,3.18),B)
K.bone('Train',(0,1.01,2.08),(0,2.96,2.72),H)
for s,l in sides:
    K.bone('Mantle'+l,(s*.81,-.72,1.974),(s*1.97,-.08,2.63),B)
    K.bone('Ear'+l,(s*.56,-1.73,1.78),(s*.85,-1.52,2.21),C)
    for i in range(2):
        n=l+str(i)
        K.bone('Thigh'+n,(s*.85,-1.12+2.31*i,1.39),(s*1.02,-.79+1.62*i,.81),H)
        K.bone('Shank'+n,K.B['Thigh'+n][1],(s*1.08,-1.27+2.58*i,.29),'Thigh'+n)
        K.bone('Foot'+n,K.B['Shank'+n][1],(s*1.11,-1.79+2.58*i,.13),'Shank'+n)
# Ring, skin and batching primitives adapted from newt.py.
# Surface painter. Each ring can have a different frame, pigment and weight.
def rgb(h):
    if not isinstance(h,str):
        return h
    return V(tuple((v/255)**2.2 for v in bytes.fromhex(h)))

def mix(a,b,t):
    return rgb(a).lerp(rgb(b),max(0,min(1,t)))

scales=K.material('Pelt',(1,1,1),(.009,.003,.012),.53,rough=.88)
metal=K.material('Reed',(1,1,1),(.006,.019,.028),.8,rough=.32,metal=.28)
vent=K.material('Whistle',(1,1,1),(.02,.66,.91),.48,rough=.24)
hot=K.material('Chime',(1,1,1),(.05,.92,.65),.54,rough=.21)
eye=K.material('Jet',(1,1,1),rough=.19)
satin=K.material('Horn',(1,1,1),(.021,.003,.013),.73,rough=.28)
skin='GaleQuill'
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
        p.use_smooth=slots[ids[j]][0] not in (metal,hot)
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
        # across the eyes, quills or toe pads.
        arm=bpy.data.armatures.new('GaleQuillRig')
        rig=bpy.data.objects.new('GaleQuillRig',arm)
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
        obj.modifiers.new('Collar','ARMATURE').object=rig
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

def blend(a,b,t):
    return {a:1-t,b:t}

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

hide,shell,glow,glass,shine=[(skin,m) for m in [scales,metal,hot,eye,satin]]
def oval(b,xyz,size,c,key=hide,n=12):
    x,y,z=xyz
    a,d,h=size
    form(b,[(x,y,z+h*sin(t),a*cos(t),d*cos(t),c) for t in [-1.51,-.87,0,.87,1.51]],n,key,'z')

night,ink,navy,sky,aqua,light='150f23','1a1d35','263951','4187a0','25d8be','baffea'
russet,copper,amber,wheat,bone='572234','a54221','ee831d','ffd283','fff5d4'
# Broad haunch, steep nape, flat belly.
back=[(-1.94,1.45,.49,.48),(-1.55,1.51,.78,.714),(-1.15,1.49,.99,.89),
      (-.55,1.52,1.12,1.045),(.18,1.56,1.264,1.161),(.86,1.58,1.32,1.152),
      (1.33,1.5,1.22,1.053),(1.72,1.39,.94,.788),(1.94,1.28,.55,.53),
      (2.06,1.17,.26,.291)]
form([C,blend(B,C,.28),B,blend(B,H,.36),H,H,H,H,blend(H,T,.26),T],
     [(0,y,z,w,h,navy) for y,z,w,h in back],24,
     tint=lambda i,a,p,c:mix(ink,sky,.08+.36*max(0,sin(a))+.13*cos(12*a)))
face=[(-1.55,1.51,.51,.56),(-1.89,1.46,.756,.708),(-2.22,1.42,.712,.64),
      (-2.49,1.364,.547,.486),(-2.73,1.288,.443,.31),(-2.92,1.25,.292,.21)]
form(C,[(0,y,z,w,h,copper) for y,z,w,h in face],32,
     tint=lambda i,a,p,c:mix(mix(russet,amber,.34+.156*sin(5*a)+.25*sin(a)),
        wheat,max(0,sin(a))**(18+14*i) * (.73 if i in (1,3) else .08)))
form(J,[(0,-1.89,1.14,.43,.26,night),(0,-2.31,.94,.51,.26,russet),
        (0,-2.62,.91,.34,.17,wheat),(0,-2.82,.96,.23,.11,copper)])
# Soft angular leather shield just above the upper lip.
form(C,[(0,-2.71,1.37,.24,.13,russet),(0,-2.922,1.36,.342,.205,ink),
        (0,-3.091,1.318,.245,.141,night),(0,-3.137,1.297,.129,.086,ink)],10,glass)
for s,l in sides:
    oval(C,(s*.171,-3.099,1.384),(.072,.043,.043),'060319',glass,8)
    # Mask, iris, arch of the cheek and a streak of white above the eye.
    form(C,[(s*.36,-2.675,1.473,.044,.045,russet),
            (s*.511,-2.47,1.576,.204,.207,night),
            (s*.563,-2.24,1.593,.211,.226,night),
            (s*.702,-1.785,1.536,.063,.074,navy)],10)
    oval(C,(s*.58,-2.482,1.558),(.122,.117,.119),'ffd43b',(skin,vent),9)
    oval(C,(s*.613,-2.562,1.566),(.054,.054,.083),night,glass,7)
    oval(C,(s*.571,-2.579,1.6),(.026,.029,.027),bone,shine,6)
    flow(C,[(s*.292,-2.72,1.559,.022,.021,copper),(s*.47,-2.588,1.661,.124,.083,amber),
            (s*.613,-2.351,1.792,.146,.099,wheat),(s*.713,-2.006,1.909,.068,.064,bone),
            (s*.746,-1.86,1.971,.013,.013,sky)],9,hide,X)
    form(C,[(s*.131,-2.996,1.208,.109,.116,bone),(s*.287,-2.791,1.18,.241,.213,wheat),
        (s*.451,-2.491,1.215,.232,.219,amber),(s*.54,-2.157,1.19,.183,.272,copper),
        (s*.54,-1.927,1.267,.131,.211,russet)],12)
    for j in range(3):
        z=1.224-j*.084
        flow(C,[(s*.359,-2.844+j*.063,z,.027,.016,russet),
                (s*.712,-2.957+j*.122,z+.04-j*.063,.019,.011,wheat),
                (s*(1.201-.09*j),-2.879+j*.15,z+.11-j*.13,.004,.004,bone)],5,shine,Z)
        flow(C,[(s*.48,-2.46+j*.058,1.362-j*.143,.136,.11,amber),
                (s*.661,-2.152,1.361-j*.137,.238,.142,wheat),
                (s*.793,-1.938,1.384-j*.164,.174,.142,amber),
                (s*(1.069-.127*j),-1.688,1.562-j*.302,.014,.014,russet)],8)
    # Copper fur breaks over the nape, running into the guard hairs.
    for j in range(3):
        flow(C,[(s*(.118+.14*j),-2.34+j*.039,1.943-.054*j,.054,.043,copper),
                (s*(.16+.147*j),-2.071,2.067-.059*j,.126,.083,amber),
                (s*(.18+.167*j),-1.816,2.128-.08*j,.121,.084,copper),
                (s*(.283+.16*j),-1.423,2.33-.103*j,.009,.006,navy)],7)
    # Concave ear with folded rim and dark concha.
    def cup(i,r,a):
        y,w,h,c=r
        return (s*(.713+w*cos(a)+.34*h*sin(a)),y+.38*h*sin(a),1.965+h*sin(a)),c
    weave(hide,'Ear'+l,[(-1.519,.09,.113,russet),(-1.672,.24,.334,copper),
          (-1.83,.239,.316,amber),(-1.873,.19,.275,wheat),(-1.841,.155,.246,russet),
          (-1.723,.061,.117,night)],12,cup)
    form(C,[(s*.117,-2.84,1.22,.132,.126,russet),(s*.117,-2.943,1.074,.119,.121,amber)],
            8,('BRK_head_stub',satin),'z')
    form(C,[(s*.117,-2.935,1.121,.119,.123,bone),(s*.116,-2.987,.916,.116,.11,wheat),
            (s*.111,-2.958,.77,.103,.067,amber),(s*.109,-2.88,.73,.091,.019,copper)],
            8,('BRK_head_tip',satin),'z')
    for i in range(2):
        n=l+str(i)
        x=s*1.08
        y=-1.27+2.58*i
        form('Thigh'+n,[(s*.789,-.886+1.982*i,1.679,.273,.318,sky),
              (s*.924,-.98+2.11*i,1.26,.437,.514,navy),(s*.976,-.92+1.971*i,1.017,.411,.425,ink),
              (s*1.02,-.79+1.62*i,.82,.36,.381,ink),(s*1.038,-.86+1.78*i,.636,.23,.237,night)],12,hide,'z')
        form('Shank'+n,[(s*1.02,-.79+1.62*i,.95,.239,.241,ink),
              (s*1.035,-.89+1.82*i,.71,.331,.331,navy),(x,y+.092-.184*i,.43,.261,.292,ink),
              (x,y,.207,.239,.212,night)],10,hide,'z')
        form('Foot'+n,[(x,y+.182,.226,.17,.131,ink),(x,y,.224,.294,.198,ink),
              (x,y-.291,.183,.349,.164,night),(x,y-.461,.145,.271,.112,copper)])
        for j in range(-1,2):
            dx=x+.209*j
            z=y-.617+.061*abs(j)
            form('Foot'+n,[(dx,y-.25,.137,.096,.096,night),(dx,z+.174,.142,.137,.126,copper),
                 (dx,z,.114,.11,.094,russet)],8)
            form('Foot'+n,[(dx,z+.046,.113,.099,.084,wheat),(dx,z-.081,.116,.073,.061,bone),
                 (dx+j*.041,z-.203,.023,.019,.007,amber)],7,shine)
        # Overlapping dark tufts run down from the haunch to the wrist.
        for j in range(3):
            v=-1.32+2.21*i+j*.24
            flow('Thigh'+n,[(s*1.039,v+.16,1.494,.125,.103,navy),(s*1.254,v+.174,1.272,.165,.108,sky),
                 (s*1.428,v+.237,1.024-.065*j,.016,.013,ink)],7,hide,Y)
form([H,T,T,U,U],[(0,1.64,1.15,.41,.42,navy),(0,2,1.08,.338,.34,ink),
      (0,2.39,.92,.241,.261,copper),(0,2.62,.9,.267,.227,ink),(0,2.95,.94,.174,.17,night)])
# Open-ended keratin tubes: a central bore and four shorter pipes.
for i in range(5):
    a=i*pi/2
    x,y=(cos(a)*.286,sin(a)*.271) if i<4 else (0,0)
    end=3.52+.34*y if i<4 else 3.88
    r=.142 if i<4 else .196
    form(U,[(x*.21,2.67,.929+y*.21,.109,.106,navy),
        (x*.64,2.914,.99+y*.64,r*.92,r*.92,wheat)],8,('BRK_tail_stub',metal))
    def pipe(j,row,t):
        v,w,c=row
        m=(v-2.87)/(end-2.87)
        return (x*(.59+m*1.32)+w*r*cos(t),v,1+y*(.59+m*1.32)+m*.22+w*r*sin(t)),c
    weave(('BRK_tail_tip',satin),U,[(2.872,.916,night),(3.047,1.16,sky),
            (end-.184,.842,ink),(end-.067,1.18,amber),(end,1.24,wheat),
            (end,.88,light),(end-.083,.792,navy),(end-.216,.47,night)],10,pipe)

# Swept bands follow the taper of each quill. The ivory tip is offset
# towards the wind; the rings bunch up on the concave side.
def spine(b,start,end,r,key=shell,side=0,short=False):
    a,d=V(start),V(end)-V(start)
    shape=[(0,.65,night),(.33,1,navy),(.61,.81,sky),(1,.012,aqua)] if short else [
        (0,.59,ink),(.28,1,navy),(.421,.89,sky),(.456,.876,light),(.513,.87,wheat),
        (.542,.851,ink),(.706,.649,navy),(.748,.58,aqua),(.809,.482,bone),(1,.01,wheat)]
    flow(b,[(*(a+d*t+V((side*.046,-.055,.131))*sin(t*pi)),r*w,r*w*.84,c)
            for t,w,c in shape],7,key)
# The true crest starts just behind the forehead; smaller guard hairs
# close the gap between the two long decks.
for j in range(-3,4):
    u=j/3
    spine('Crest',(.714*u,-.82,2.128),(1.62*u,1.715+.28*u*u,4.32-.72*u*u),.183)
    spine('Train',(.879*u,.891,2.032),(2.301*u,3.891-.63*u*u,3.584-1.044*u*u),.246)
    spine('Train',(.751*u,1.283,1.822),(2.422*u,3.624-.71*u*u,2.589-.773*u*u),.189,short=True)
for j in range(-5,6,2):
    u=j/5
    spine('Train',(.841*u,.42,2.165),(2.007*u,2.94-.342*u*u,4.096-1.06*u*u),.164)
for s,l in sides:
    for i in range(4):
        a=V((s*.726,-1.034+i*.245,1.94-i*.034))
        d=V((s*(1.56+.132*i),.37+.36*i,1.38-.324*i))
        b='Mantle'+l
        flow(b,[(*(a+d*t),w,w,c) for t,w,c in [(0,.227,ink),(.223,.25,navy),(.32,.167,aqua)]],
             8,('BRK_arms_stub'+l,metal))
        spine(b,a+d*.25,a+d,.182,('BRK_arms_tip'+l,metal),s)
    for j in range(4):
        spine(H,(s*1.051,.27+.288*j,1.532-.072*j),(s*(2.357-.068*j),1.41+.221*j,1.547-.228*j),
              .126,shine,s,True)
        spine(B,(s*.689,-1.263+.19*j,1.525),(s*(1.631+.113*j),-.783+.195*j,1.961-.21*j),
              .116,hide,s,True)
    for j in range(3):
        spine('Crest',(s*(.101+.226*j),-1.127,1.929),(s*(.254+.421*j),.115,3.459-j*.231),.14,(skin,vent),s,True)
    for j in range(4):
        y=.14*j-.52
        flow(H,[(s*1.076,y,1.543-.118*j,.1,.091,ink),
                (s*1.228,y+.264,1.493-.124*j,.111,.131,navy),
                (s*1.371,y+.551,1.386-.121*j,.081,.098,sky),
                (s*1.448,y+.742,1.229-.11*j,.006,.009,ink)],7)
    flow(U,[(0,2.31,1.14,.044,.056,sky),(s*.12,2.592,1.148,.096,.053,aqua),
            (s*.153,2.776,1.089,.02,.021,light)],7,glow)

for name in dict.fromkeys(k[0] for k in batch):mesh(name)

# Solve each elbow or hock from planted wrist and moving shoulder.
# Opposite knee signs for front and back. Angles below are deltas
# against the rest bend, not absolute rotations.
def leg(p,n,side,dy,dz,pitch):
    y,z=K.B['Thigh'+n][0].yz
    def solve(y1,z1):
        r=min(1.376,hypot(y1,z1))
        a,b=hypot(.33,.58),hypot(.48,.52)
        q=side*acos(max(-1,min(1,(r*r-a*a-b*b)/(2*a*b))))
        return atan2(y1,-z1)-atan2(b*sin(q),a+b*cos(q)),q
    y0,z0=K.B['Foot'+n][0].yz
    a,b=solve(y0-y,z0-z)
    c,d=solve(y0-y+dy,z0-z+dz)
    u,v=(c-a)*180/pi,(d-b)*180/pi
    p['Thigh'+n]=[(X,u)]
    p['Shank'+n]=[(X,v)]
    p['Foot'+n]=[(X,pitch-u-v)]

def pose(k,t):
    def pulse(u,c,l,r):return K.seg(u,c-l,c)*(1-K.seg(u,c,c+r))
    def beat(name,c,l,r):return pulse(t,c,l,r) if k==name else 0
    def wave(offset=0):
        if k not in ('harrow','hush'):return (0,)*6
        u=5.4*t-offset
        pipe=int(k!='hush')
        return (pulse(u,.57,.57,.64),K.seg(u,.59,1.412)*(1-K.seg(u,1.496,1.79)),
            pulse(u,1.76,.235,.59),pipe*pulse(u,2.69,.614,.321),pipe*pulse(u,2.996,.15,.47),
            pulse(u,4.012,.81 if pipe else 1.87,1.37))
    crouch,open_,cast,chime,echo,rest=wave()
    call=beat('roar',.461,.433,.525)
    hurt=beat('flinch',.219,.207,.711)
    fall=K.seg(t,.021,.367)*(1 if k=='dead' else 1-K.seg(t,.691,.978)) if k in ('topple','dead') else 0
    rear=beat('smash',.31,.297,.138)
    slam=beat('smash',.482,.14,.43)
    pull=beat('swipe',.25,.233,.14)
    bite=beat('swipe',.414,.132,.489)
    run=1 if k=='run' else .52 if k=='walk' else beat('rush',.51,.328,.29)
    f=t*tau*(5 if k=='rush' else 1)
    breath=sin(f)*(1 if k=='idle' else .24)
    lift=.038*breath-.261*crouch+.112*open_-.202*cast+.101*chime-.131*echo-.15*rest-.305*fall
    lift+=.11*rear-.228*slam+.087*call-.109*bite+.06*run*cos(2*f)
    p={'root':(0,0,lift)}
    p[B]=[(X,1.8*breath+5*crouch-8*open_+8*cast-4*chime+6*rest-10*call-11*hurt+
           3*fall-20*rear+8*slam-11*pull+5*bite+2*run*cos(2*f)),
          (Z,2*breath-7*hurt+4*fall+13*pull-6*bite+run*3*cos(f))]
    p[C]=[(X,3*breath+5*crouch+14*open_+1*cast+8*chime-5*echo+7*rest-10*call+5*hurt+
           4*fall+7*rear+2*slam-6*pull+9*bite+2*run),
          (Y,3*breath+6*open_-4*cast+12*hurt-12*fall+5*pull-4*bite)]
    p[J]=[(X,5+2*breath+12*open_+9*chime+6*hurt+28*call+14*rear+31*pull+4*run)]
    p[T]=[(Z,6*sin(f-.42)+4*crouch-4*open_+7*fall+5*run*sin(f)),
          (X,4*breath-6*crouch+6*open_-4*cast+18*chime-5*echo+6*rear+4*run)]
    p[U]=[(Z,7*sin(f-1.14)+9*hurt-8*slam+8*run*sin(f-1.21)+13*chime*sin(22*f)),
          (X,5*sin(f-.93)+7*cast+14*chime-8*echo+7*call+7*rear-7*slam)]
    for j,b in enumerate(['Crest','Train']):
        a,o,c,h,e,r=wave(.094*j)
        p[b]=[(X,(0 if j else -p[B][0][1]*.87)+2*sin(f-.77*j)-9*a+(46-14*j)*o-10*c+12*h-5*e-6*r+14*call-7*hurt+
              12*rear-8*slam-9*fall+4*run*cos(2*f-j)),(Z,2*breath-6*hurt)]
    for s,l in sides:
        a,o,c,h,e,r=wave(.043*s+.067)
        p['Mantle'+l]=[(Y,s*(12*a-10*o+14*c-8*h+7*e+9*r-8*call+6*hurt+4*breath+5*run)),
                       (Z,s*(13*a-12*o+9*c+6*fall+3*breath))]
        p['Ear'+l]=[(X,-8*breath-21*o+10*c-14*pulse(t,.61,.051,.11)+11*hurt-9*run)]
        for i in range(2):
            n=l+str(i)
            phase=f+i*pi+s*pi*.5
            up=run*max(0,cos(phase))
            leg(p,n,2*i-1,run*.294*sin(phase),.249*up-lift,up*13)
    return p

for name,length in dict(idle=3,walk=1,run=.7,swipe=1.52,smash=2,rush=3.25,
                        roar=1.75,flinch=1.5,topple=3,dead=4.6,harrow=5.4,hush=5.4).items():
    K.key_action(name,length,lambda t:pose(name,t))
K.export(str(Path(__file__).resolve().parents[2]/'assets/monsters/GaleQuill.glb'))
