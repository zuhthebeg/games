"""FrostLooper — Q64. bpy with monster-kit on sys.path. Feet +.02, +Z forward.
The back bows between two independently planted sets of crochets.
Diamond silk: seed the warp, gather the rear feet, draw both shuttles
and snap the lattice taut. Break head spindles, ice combs or tail fork.
Mesh batching adapted from pelican.py.
"""
from math import pi,tau,sin,cos,sqrt,degrees,atan2
from pathlib import Path
import bpy
import bmesh
from mathutils import Vector as V
import kit as K
from kit import X,Y,Z
K.reset(34971)
bpy.data.objects.remove(K.state['mbo'],do_unlink=True)
sides=[(-1,'L'),(1,'R')]
H,C,T='Hips','Mask','Fork'
K.bone(H,(0,0,1),(0,0,2))
def spine(i):
    return 'Fold'+str(i)
def back(i):
    a=pi*i/10
    return V((0,.11-2.05*cos(a),1.015+1.55*sin(a)**2))
for i in range(11):
    p=back(i)
    K.bone(spine(i),p,p+Z*.34,H)
K.bone(C,(0,-1.93,1.33),(0,-2.85,1.68),spine(0))
K.bone(T,(0,2.49,1.23),(0,3.31,1.98),spine(10))
for s,l in sides:
    K.bone('Comb'+l,(s*.82,-1.93,1.25),(s*1.88,-1.91,1.65),spine(0))
    K.bone('Jaw'+l,(s*.31,-3.14,1.52),(s*.47,-3.82,1.04),C)
    K.bone('Feeler'+l,(s*.58,-2.78,2.38),(s*.98,-2.61,3.3),C)
def rgb(h):
    if not isinstance(h,str):
        return h
    return V(tuple((v/255)**2.2 for v in bytes.fromhex(h)))

def mix(a,b,t):
    return rgb(a).lerp(rgb(b),max(0,min(1,t)))

scales=K.material('Fleece',(1,1,1),rough=.78)
vent=K.material('Candle',(1,1,1),(1,.28,.01),.66,rough=.32)
hot=K.material('Aurora',(1,1,1),(.025,.74,.9),.41,rough=.42)
eye=K.material('Jet',(1,1,1),rough=.15)
satin=K.material('Glaze',(1,1,1),rough=.36,metal=.17)
skin='FrostLooper'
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
        p.use_smooth=True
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
        arm=bpy.data.armatures.new('FrostLooperRig')
        rig=bpy.data.objects.new('FrostLooperRig',arm)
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
pith=(skin,vent)
ink='121632';coal='32234a';plum='693365';iris='665cb1';dusk='363c76'
sea='287797';ice='65dcea';mint='befff4';snow='fff4de';smoke='aabedd'
rust='ae3e42';red='ff6943';honey='ffca74'
def row(rows):
    return [(0,*r) for r in rows]
# A continuous belly with wider thoracic and caudal pads.
ys=[(-2.78,1.25,.23,.46,ink),(-2.38,1.17,.88,.78,dusk),(-1.94,1.05,1.15,.88,sea),
    (-1.64,1.25,1.09,.98,sea),(-1.49,1.59,.94,.95,dusk),(-1.16,2.03,.87,.83,dusk),
    (-.59,2.42,.8,.78,dusk),(.11,2.565,.75,.74,dusk),(.81,2.42,.73,.76,dusk),
    (1.38,2.03,.74,.8,dusk),(1.71,1.59,.81,.92,dusk),(1.94,1.25,.89,.92,sea),
    (2.16,1.03,.95,.81,sea),(2.6,1.045,.76,.72,ink),(2.97,1.14,.27,.42,ink)]
# Interpolate the ventral folds; the dorsum flares towards the rear
# while a band of spiracles runs undisturbed down the blue lateral line.
rings=[];weights=[]
for i,(a,b) in enumerate(zip(ys,ys[1:])):
    for j in range(6):
        t=j/6
        lo,hi=spine(max(0,min(10,i-2))),spine(max(0,min(10,i-1)))
        weights.append({lo:1-t,hi:t} if hi!=lo and j>0 else lo)
        rings.append(tuple(x*(1-t)+y*t for x,y in zip(a[:4],b[:4]))+(j,))
def band(i,sec,a):
    y,z,w,h,j=sec
    u,v=cos(a),sin(a)
    swell=1+[-.071,.012,.099,.117,.097,.043][j]+.023*cos(8*a)
    if v>.18:
        c=[coal,dusk,sea,ice,smoke,iris][j]
        c=mix(c,snow,v**5*.63)
    elif v>-.14:c=mix(ink,sea,.27*j/5)
    else:c=mix(plum,smoke,.5+v*.42+.206*cos(tau*(j-3)/6))
    return (w*u*swell,y+.048*v,z+h*v*swell),c
weave(hide,weights,rings,32,band)
form(C,row([(-1.82,1.54,.56,.65,coal),(-2.22,1.74,1.08,1.08,sea),(-2.77,1.79,1.16,1.01,dusk),
    (-3.18,1.74,.91,.82,ink),(-3.43,1.68,.56,.57,plum),(-3.52,1.57,.25,.34,ink)]),24,shine)
for s,l in sides:
    def side(rows):return [(s*x,*r) for x,*r in rows]
    for j,(idx,y) in enumerate([(0,-2.29),(0,-1.53),(10,1.81),(10,2.59)]):
        x=.73 if j<2 else .59
        b=spine(idx)
        form(b,side([(x*.76,y,1.23,.32,.34,sea),(x+.08,y+.068,.73,.358,.335,iris),
            (x+.17,y+.08,.53,.287,.317,plum),(x+.17,y+.017,.486,.261,.292,ink),
            (x+.19,y-.014,.315,.269,.311,dusk),(x+.21,y-.08,.214,.28,.311,sea),
            (x+.188,y-.1,.094,.264,.31,ink),(x+.17,y-.12,.028,.211,.225,ink)]),12,hide,'z')
        for k in [-1,0,1]:
            xx=x+.17+k*.16
            form(b,side([(xx,y-.21,.222,.114,.113,ink),(xx,y-.329,.152,.105,.127,rust),
                (xx+.02,y-.403,.101,.082,.069,honey),(xx+.023,y-.453,.029,.029,.008,snow)]),8,shine)
    jaw='Jaw'+l;comb='Comb'+l
    form(jaw,side([(.29,-3.02,1.54,.32,.36,plum),(.41,-3.39,1.473,.36,.317,sea),
        (.44,-3.554,1.328,.273,.239,ink),(.44,-3.59,1.331,.202,.188,red),(.44,-3.556,1.331,.152,.124,ink)]),14,('BRK_head_stub'+l,satin))
    form(jaw,side([(.44,-3.39,1.39,.289,.272,ink),(.505,-3.607,1.291,.288,.243,rust),
        (.51,-3.689,1.273,.269,.243,red),(.51,-3.741,1.25,.266,.224,honey),
        (.48,-3.81,1.208,.23,.225,rust),(.36,-4.006,1.21,.148,.183,honey),
        (.205,-4.118,1.39,.082,.078,mint),(.135,-4.134,1.558,.008,.017,ice)]),12,('BRK_head_tip'+l,satin))
    form(comb,side([(.61,-1.84,1.22,.4,.38,dusk),(.98,-1.91,1.21,.553,.47,sea),
        (1.22,-1.89,1.26,.421,.431,ink),(1.34,-1.918,1.29,.406,.32,iris),
        (1.551,-1.928,1.315,.337,.263,plum)]),14,('BRK_arms_stub'+l,satin),'x')
    # A recurved ice comb, each tooth rooted into the lower rail.
    tool=('BRK_arms_tip'+l,satin)
    form(comb,side([(1.34,-1.924,1.29,.391,.32,ink),(1.491,-1.911,1.295,.421,.305,dusk),
        (1.72,-1.86,1.213,.429,.248,sea),(2.05,-1.799,1.31,.345,.181,ice),
        (2.424,-1.681,1.591,.238,.152,mint),(2.718,-1.541,2.02,.03,.023,ice)]),12,tool,'x')
    for j in range(4):
        x=1.55+.247*j;z=1.37-.121*sin(j*1.28);y=-1.95+.083*j
        h=1-.132*j
        flow(comb,side([(x,y,z,.24,.136,dusk),(x+.07,y,z+.318,.175,.168,sea),
            (x+.122,y+.08,z+.504,.119,.102,ice),(x+.16,y+.11,z+.645,.105,.076,snow),
            (x+.17,y+.256,z+.7+.476*h,.014,.012,mint)]),8,tool,Y)
    fork=('BRK_tail_tip',satin)
    flow(T,side([(.17,2.43,1.31,.34,.42,dusk),(.37,2.98,1.57,.272,.34,sea),
        (.61,3.29,1.86,.243,.349,iris),(.793,3.461,2.31,.136,.242,ice),
        (.706,3.54,2.88,.089,.144,mint),(.45,3.41,3.29,.014,.012,ice)]),10,fork)
    flow(T,side([(.547,3.209,1.85,.121,.155,iris),(.445,3.317,2.17,.141,.18,sea),
        (.238,3.442,2.562,.061,.122,mint),(.194,3.374,2.84,.01,.018,ice)]),8,fork)
flow(T,row([(2.11,1.21,.49,.394,ink),(2.652,1.42,.63,.51,dusk),(2.84,1.54,.616,.48,sea),
    (3.021,1.67,.48,.331,plum)]),14,('BRK_tail_stub',satin))
# Frayed tufts: the outer vanes splay and lag the inner ones.
def tuft(b,base,delta,w,axis=X,tones=(dusk,smoke,snow,mint),key=hide):
    A=V(base);d=V(delta)
    flow(b,[(*tuple(A+t*d+Z*(.143*d.length*sin(t*pi))),w*r,w*r*.47,c)
         for t,r,c in zip([0,.32,.63,1],[.81,1,.63,.043],tones)],7,key,axis)

for s,l in sides:
    def side(rows):return [(s*x,*r) for x,*r in rows]
    for j in range(2,9):
        b=spine(j)
        x,y,z=back(j)
        w=ys[j+2][2]
        # Recessed breathing pores in the midnight line.
        form(b,side([(w*.77,y,z,.161,.154,coal),(w*1.12,y,z,.157,.149,ink),
            (w*1.15,y,z,.118,.121,red),(w*1.17,y,z,.084,.078,ink)]),10,shine,'x')
        form(b,side([(w*1.113,y,z,.068,.092,honey),(w*1.186,y,z,.046,.067,honey)]),8,pith,'x')
        tuft(b,(s*w*.77,y-.072,z+.273),(s*.449,.461,.33+.14*sin(j*.79)),.182,Y)
        tuft(b,(s*w*.76,y-.114,z+.209),(s*.508,.41,.072),.137,Z,(ink,sea,ice,mint))
        tuft(b,(s*w*.336,y,z+.238),(s*.331,(.037 if j<5 else .348),.988+.16*cos(j*1.2)),.178)
    # Frame a recessed brow with brushed ruff and long paired antennae.
    for j in range(8):
        a=pi*(j+.27)/9
        u,v=sin(a),cos(a)
        tuft(C,(s*.74*u,-2.692,1.81+.77*v),(s*.467*u,.589,1.07*v),.269,V((v,0,-s*u)))
    gaze=V((s*.567,-.821,.041)).normalized()
    socket=V((s*.735,-3.049,1.982))
    horiz=gaze.cross(Z).normalized();vert=horiz.cross(gaze)
    def lens(i,r,a):
        depth,rad,c=r
        u,v=cos(a),sin(a)
        return socket+depth*gaze+rad*(u*horiz+(v*.737-u*s*.24)*vert),rgb(c)*(.91+.09*cos(10*a))
    weave(glass,C,[(-.156,.291,coal),(.034,.376,ink),(.142,.342,coal),(.207,.306,ink),
        (.245,.268,rust),(.271,.199,honey),(.28,.146,ink),(.307,.073,ink)],20,lens)
    pt=socket+gaze*.298+.052*horiz+.043*vert
    flow(C,[(*tuple(pt+gaze*v),r,r,snow) for v,r in [(-.037,.023),(.002,.043),(.037,.013)]],8,pith,Z)
    form(C,side([(.137,-3.41,2.01,.119,.14,ink),(.447,-3.281,2.136,.18,.143,sea),
        (.889,-2.999,2.32,.274,.185,ice),(1.174,-2.674,2.472,.179,.124,mint),
        (1.311,-2.348,2.576,.015,.012,snow)]),10,shine,'x')
    feel='Feeler'+l
    flow(feel,side([(.52,-2.812,2.328,.189,.137,ink),(.659,-2.84,2.68,.137,.099,sea),
        (.923,-2.817,2.995,.084,.078,ice),(1.15,-2.571,3.357,.065,.066,red),
        (1.29,-2.28,3.69,.043,.043,honey),(1.293,-2.047,3.88,.008,.009,mint)]),8,shine)
    for j in range(6):
        t=j/6
        tuft(feel,(s*(.792+.527*t),-2.82+.59*t,2.87+.856*t),
             (s*(.56-.33*t),.146+.06*t,.18+.1*t),.093,Z,(rust,red,honey,snow))
# The silk travels from the breathing line through the forehead
# shuttle and out along the mandibles.
flow(C,row([(-2.442,2.66,.26,.109,sea),(-2.824,2.799,.43,.139,ice),
    (-3.16,2.571,.363,.147,dusk),(-3.371,2.308,.208,.111,ink),
    (-3.463,1.98,.076,.071,sea),(-3.49,1.854,.018,.014,mint)]),14,shine)
flow(C,row([(-2.849,2.868,.029,.044,mint),(-3.134,2.706,.146,.053,mint),
    (-3.284,2.612,.121,.054,ice),(-3.412,2.37,.013,.014,sea)]),10,glow)
form(C,row([(-3.23,1.477,.331,.35,ink),(-3.5,1.424,.359,.19,plum),(-3.612,1.389,.251,.146,ink),
    (-3.666,1.386,.191,.102,red),(-3.642,1.401,.123,.061,ink)]),14,shine)
for s,l in sides:
    def side(rows):return [(s*x,*r) for x,*r in rows]
    for j in range(3):
        tuft(C,(s*.636,-2.995-j*.053,1.434+j*.127),(s*(.556+.057*j),.203,-.302+.174*j),.134,Z,(dusk,sea,ice,snow))
    flow('Jaw'+l,side([(.638,-3.43,1.51,.045,.063,ink),(.734,-3.669,1.361,.052,.042,ice),
        (.637,-3.866,1.298,.046,.042,mint),(.403,-4.014,1.372,.016,.032,snow)]),8,('BRK_head_tip'+l,satin))
    for j in range(4):
        tuft(spine(10),(s*(.23+.085*j),2.324,1.39-j*.148),
          (s*(.72-.103*j),.714,-.029-.073*j),.172,Y,(dusk,sea,ice,mint))
    for j in range(2,9):
        b=spine(j)
        x,y,z=back(j)
        w=ys[j+2][2]
        form(b,side([(w*1.173,y,z,.062,.077,mint),(w*1.201,y,z,.034,.036,ice)]),8,glow,'x')
        tuft(b,(s*.105,y,z+.499),(s*.159,(.036 if j<5 else .47),.811+.128*cos(j*1.3)),.177,X,(dusk,sea,ice,mint))
# Layered carpal shields and the soft ruff under the mask.
for s,l in sides:
    def side(rows):return [(s*x,*r) for x,*r in rows]
    for idx,x,y in [(0,.73,-2.29),(0,.73,-1.53),(10,.59,1.81),(10,.59,2.59)]:
        b=spine(idx)
        form(b,side([(x+.157,y,.95,.265,.28,ink),(x+.321,y+.036,.824,.269,.271,sea),
            (x+.412,y+.059,.732,.248,.212,ice),(x+.444,y+.092,.704,.206,.167,dusk),
            (x+.48,y+.107,.694,.149,.103,ink)]),10,shine,'x')
        tuft(b,(s*(x+.181),y-.15,.945),(s*.259,-.104,-.441),.155,Y,(ink,sea,smoke,mint))
        tuft(b,(s*(x+.2),y+.12,.886),(s*.192,.211,-.387),.127,Y,(ink,sea,ice,mint))
    for j in range(3):
        tuft(spine(0),(s*(.144+.22*j),-2.282,1.057),(s*.16,-.41,.126*j-.72),
             .195,X,(dusk,sea,smoke,snow))
    # Retained bands around fractured stumps, not part of the broken shell.
    flow(T,side([(.14,2.624,1.594,.192,.235,dusk),(.309,2.863,1.729,.226,.217,red),
        (.342,2.93,1.792,.204,.206,honey),(.419,2.971,1.81,.137,.173,ink)]),10,shine)
for name in dict.fromkeys(k[0] for k in batch):mesh(name)
def pose(k,t):
    def beat(name,c,a,b):
        v=t*5 if name=='diamond' else t
        return K.seg(v,c-a,c)*(1-K.seg(v,c,c+b)) if name==k else 0
    def silk(*a):return beat('diamond',*a)
    seed=silk(.487,.471,.52)
    gather=silk(1.921,1.29,.42)
    let=silk(2.351,.32,.725)
    tire=silk(3.37,.81,1.6)
    rush=beat('rush',.53,.49,.459)
    stride=1 if k=='run' else .96 if k=='walk' else rush
    high=beat('smash',.29,.27,.149)
    slam=beat('smash',.455,.144,.428)
    draw=beat('swipe',.21,.201,.185)
    swipe=beat('swipe',.41,.196,.461)
    hit=beat('flinch',.22,.208,.645)
    down=K.seg(t,0,.316)*(1-K.seg(t,.64,1)) if k=='topple' else 0
    die=K.seg(t,.018,.328) if k=='dead' else 0
    fall=down+die
    roar=beat('roar',.435,.403,.511)
    f=t*tau*(4 if k=='rush' else 1)
    alive=1-fall
    tilt=sin(f)*alive
    lift=gather+high+.6*draw+.71*roar
    drop=let+slam+.21*seed
    pinch=(1-2*abs(1-2*((f/tau)%1)))*stride
    # Rear first, then front. Travel of the root is provided by the sim.
    front=.716*pinch+.243*draw-.41*swipe
    rear=-.73*pinch-.63*gather+.18*let+.13*fall
    p={}
    for i in range(11):
        a=i*pi/10
        u=(1-cos(a))*.5
        bow=sin(a)**2
        breath=sin(f-.42*i)*alive
        z=bow*(.103*breath+1.26*gather-.535*let-.31*tire+.839*pinch+
            .39*high-.47*slam-.243*swipe-1.412*fall+.36*roar+.26*hit)
        z+=stride*((1-u)*max(0,-sin(f))**2+u*max(0,sin(f))**2)*.34
        z+=u*(.17*silk(1.372,.61,.5)+.114*silk(2.176,.197,.189))
        z+=(1-u)*(.136*high)
        x=bow*(.122*breath+.286*stride*sin(f-.32*i)+.42*fall-.34*draw+.32*swipe)
        y=front*(1-u)+rear*u+bow*(.095*breath-.087*lift+.239*drop)
        p[spine(i)]=V((x,y,z))
    p[C]=[(X,-3*tilt-23*lift+19*drop+13*tire+23*fall-11*hit+5*pinch+8*swipe+7*seed),
          (Z,4*tilt+18*draw-18*swipe+11*fall+6*seed),(Y,5*hit+4*tilt-10*fall)]
    p[T]=[(X,6*sin(f-.76)*alive+22*gather-24*drop+14*seed-28*fall+12*high+14*pinch),
          (Z,5*tilt+10*stride*sin(f)+9*draw-14*swipe)]
    for s,l in sides:
        p['Jaw'+l]=[(Z,s*(4+2*tilt+22*lift+4*let+16*seed+18*draw+5*swipe+6*tire+9*hit+7*fall))]
        p['Comb'+l]=[(Y,s*(3*tilt-21*gather+25*let+13*tire-13*high+16*slam+14*fall-13*roar+8*pinch)),
            (Z,s*(12+4*tilt+14*gather-21*let-12*seed-4*swipe+13*hit+16*fall))]
        p['Feeler'+l]=[(X,7*sin(f-.81)*alive+14*seed+16*lift-21*drop-18*tire-12*slam+8*hit+10*pinch-18*fall),
            (Y,s*(4*tilt+13*lift+6*hit+9*fall+13*seed))]
    return p

# Translation channels on the arch let the two anchors plant at different
# times. Skin weights span adjacent folds, never the air below the loop.
def apply(pbs,k,t):
    for name,val in pose(k,t).items():
        b=pbs[name]
        if name.startswith('Fold'):b.location=K.REST[name].transposed()@val
        else:b.rotation_quaternion=K.qw(name,*val)
def key(k,length):
    rig=K.state['rig'];pbs=rig.pose.bones
    act=bpy.data.actions.new(k)
    rig.animation_data_create();rig.animation_data.action=act
    n=round(30*length)
    for f in range(n+1):
        apply(pbs,k,f/n)
        for b in pbs:
            if b.name!=H:b.keyframe_insert('location' if b.name.startswith('Fold') else 'rotation_quaternion',frame=f+1)
    act.use_fake_user=True
    track=rig.animation_data.nla_tracks.new();track.name=k
    track.strips.new(k,1,act);rig.animation_data.action=None

for name,length in dict(idle=3.25,walk=.53333,run=.46667,swipe=1.4,smash=2,rush=3.25,
                        roar=1.75,flinch=1.42,topple=3,dead=4.5,diamond=5).items():
    key(name,length)
K.export(str(Path(__file__).resolve().parents[2]/'assets/monsters/FrostLooper.glb'))
