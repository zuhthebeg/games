"""ScrollWeevil | a canopy leaf roller with a folding giraffe neck.
Blender -Y forward. Ground at zero. Shears, snout and ovipositor snap.
Build with bpy. The two forelimbs fold the leaf at 1.7 s in leafroll.
"""
from math import pi,tau,sin,cos
from pathlib import Path
import bpy
import bmesh
from mathutils import Vector as V
import kit as K
from kit import X,Y,Z

K.reset(34971)
bpy.data.objects.remove(K.state['mbo'],do_unlink=True)
sides=[(-1,'L'),(1,'R')]
H,A,N,C,J,T='Hips','Gaster','Prothorax','Skull','Rostrum','Stylus'
K.bone(H,(0,0,1),(0,0,1.7))
K.bone(A,(0,-.26,1.56),(0,2.22,1.64),H)
K.bone(T,(0,2.22,1.64),(0,3.25,1.24),A)
K.bone(N,(0,-.62,1.71),(0,-1.36,3.64),H)
K.bone(C,K.B[N][1],(0,-2.18,3.4),N)
K.bone(J,K.B[C][1],(0,-2.99,2.81),C)
for s,l in sides:
    K.bone('Lid'+l,(s*.025,-.113,1.93),(s*.51,2.23,1.85),A)
    K.bone('Feeler'+l,(s*.34,-2.11,3.54),(s*.99,-2.45,4.22),C)
    for j in range(3):
        n=l+str(j)
        K.bone('Femur'+n,(s*.49,-.78+j*.73,1.32),
               (s*[1.39,1.61,1.51][j],[-1.55,.08,1.84][j],[1.88,1.216,1.225][j]),H)
        K.bone('Shin'+n,K.B['Femur'+n][1],
               (s*[1.5,2.29,2][j],[-2.36,.04,2.59][j],[.94,.12,.12][j]),'Femur'+n)
    K.bone('Jaw'+l,K.B['Shin'+l+'0'][1],(s*1.22,-3.14,.83),'Shin'+l+'0')
# Ring, skin and batching primitives adapted from shrimp.py.
# Surface painter. Each ring can have a different frame, pigment and weight.
def rgb(h):
    if not isinstance(h,str):
        return h
    return V(tuple((v/255)**2.2 for v in bytes.fromhex(h)))

def mix(a,b,t):
    return rgb(a).lerp(rgb(b),max(0,min(1,t)))

scales=K.material('Joint',(1,1,1),(.009,.003,.012),.53,rough=.88)
metal=K.material('Chitin',(1,1,1),(.006,.019,.028),.8,rough=.32,metal=.28)
hot=K.material('Saplight',(1,1,1),(1,.64,.04),.54,rough=.21)
eye=K.material('Jet',(1,1,1),rough=.19)
satin=K.material('Lacquer',(1,1,1),(.021,.003,.013),.73,rough=.42)
skin='ScrollWeevil'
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
        # across the eyes, antennae or knife edges.
        arm=bpy.data.armatures.new('ScrollWeevilRig')
        rig=bpy.data.objects.new('ScrollWeevilRig',arm)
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

ink,deep,violet,blue,sea,jade,glint='10102c','201c46','532266','1f5084','008490','14d6ab','cbffdb'
wine,red,sun,gold,ivory='72143e','da2732','ff6224','ffb936','fff5ae'
# Velvet underside and bronze sternites.
black,navy,oil,iris,flame,cream='100d20','201636','165161','00c6a2','ff4815','ffc96c'
form(H,[(0,-1.37,1.61,.23,.24,black),(0,-1.15,1.57,.6,.49,oil),
   (0,-.87,1.63,.785,.704,navy),(0,-.54,1.49,.833,.77,oil),
   (0,-.29,1.47,.81,.683,deep),(0,.44,1.51,.59,.51,ink)],16,hide,
   tint=lambda i,t,p,c:mix(c,black,.73*max(0,-sin(t))))
form(A,[(0,-.5,1.52,.53,.47,ink),(0,.34,1.59,1.065,.791,deep),
   (0,1.24,1.61,1.135,.827,oil),(0,2.05,1.61,.773,.61,ink),(0,2.47,1.57,.38,.33,deep)],18)
for j in range(5):
    y=.08+.387*j
    r=1-.13*(j-1.82)**2
    form(A,[(0,y+dy,1.48,(1.129+e)*(.83+.17*r),(.743+e)*(.82+.18*r),c)
        for dy,e,c in [(-.13,-.106,navy),(.11,.0,oil),(.184,.016,sea),(.196,-.037,black)]],14,shine)
flow(T,[(0,2.04,1.52,.41,.33,oil),(0,2.436,1.26,.48,.304,ink),
    (0,2.63,1.221,.369,.256,wine),(0,2.73,1.226,.322,.221,sun)],12,('BRK_tail_stub',metal))
flow(T,[(0,2.651,1.221,.297,.205,wine),(0,3.06,1.172,.433,.245,flame),
    (0,3.388,1.34,.277,.158,red),(0,3.986,1.904,.019,.021,cream)],12,('BRK_tail_tip',satin))

# A single ridged collar folds down into the socket at the base of the neck.
neck=[(-.637,1.607,.49,.47,navy),(-.782,1.954,.646,.532,oil),(-.865,2.117,.545,.448,sea),
      (-.878,2.196,.53,.448,cream),(-.884,2.247,.501,.421,red),(-.885,2.313,.418,.35,black),
      (-.908,2.406,.409,.37,oil),(-.923,2.601,.352,.319,navy),(-.972,2.867,.32,.296,oil),
      (-1.064,3.073,.316,.291,sea),(-1.112,3.188,.377,.35,ink),
      (-1.17,3.29,.404,.34,gold),(-1.325,3.543,.39,.39,black)]
flow(N,[(0,*r) for r in neck],16,shine)
form(C,[(0,-2.39,3.31,.28,.26,ink),(0,-2.195,3.51,.49,.457,oil),
   (0,-1.982,3.61,.59,.521,navy),(0,-1.67,3.68,.665,.596,oil),
   (0,-1.42,3.71,.584,.532,iris),(0,-1.166,3.68,.405,.399,navy),(0,-1.09,3.64,.22,.24,ink)],16,shine)
flow(J,[(0,-2.064,3.51,.349,.322,navy),(0,-2.437,3.26,.336,.283,sea),
        (0,-2.596,3.043,.252,.254,ink),(0,-2.66,2.944,.267,.253,gold)],12,('BRK_head_stub',metal))
flow(J,[(0,-2.609,2.988,.243,.235,black),(0,-2.78,2.704,.241,.204,red),
        (0,-2.926,2.554,.327,.17,flame),(0,-3.034,2.499,.321,.152,cream)],12,('BRK_head_tip',satin))

# Each elytron is a vaulted leaf, not a scaled half sphere. The rolled
# edge is doubled back under the shell and branches follow its curvature.
leaves=[(-.11,2.03,.48,.35),(.032,1.92,.936,.707),(.193,1.762,1.205,1.008),
    (.481,1.709,1.355,1.247),(.98,1.71,1.421,1.28),(1.451,1.733,1.368,1.165),
    (1.871,1.799,1.174,.914),(2.25,1.858,.908,.619),(2.563,1.926,.584,.321),
    (2.976,2.148,.252,.146),(3.227,2.448,.036,.028)]
for s,l in sides:
    def tube(b,rows,key=hide,axis=X,num=9):
        flow(b,[(s*x,*rest) for x,*rest in rows],num,key,axis)
    def br(part,k,m=metal):
        return ('BRK_'+part+'_'+k+(l if part=='arms' else ''),m)
    lid='Lid'+l
    def leaf(i,t,e=0):
        y,z,w,h=leaves[i]
        return (.046+(w+e)*sin(t)+(.18 if i>8 else 0)*(i-8),y+.196*sin(t)*h,z+(h+e)*cos(t)+.162*min(1,h)*sin(t)**4)
    def hull(i,row,t):
        j=round(t*32/tau)
        a=(j if j<=15 else 31-j)*.112
        x,y,z=leaf(i,a,0 if j<=15 else -.024-.088*min(1,row[3]*4))
        c=(mix(red,flame,.5+.5*sin(i*1.74+a)) if j<14 else gold if j<=16 else wine)
        if 0<j<14:
            c=mix(c,wine,.78*max(0,sin(a*7-i*.94))**5)
        return (s*x,y,z),c
    weave((skin,satin),lid,leaves,32,hull)
    tube(lid,[(.243,.204,1.873,.167,.214,black),(.291,.184,2.169,.207,.21,oil),
         (.349,.201,2.556,.144,.124,red)],shine,X)
    tube(lid,[(*leaf(i,.192),r,r*.65,c) for i,r,c in
        [(0,.023,wine),(2,.091,red),(3,.071,cream),(4,.072,gold),(5,.062,gold),
         (6,.062,gold),(7,.047,sun),(8,.042,gold),(9,.038,gold),(10,.011,ivory)]],shell,X,7)
    for j in range(1,6):
        tube(lid,[(*leaf(j,.177),.031,.036,sun),(*leaf(j+1,.655),.058,.049,cream),
            (*leaf(j+2,1.062),.039,.047,gold),(*leaf(j+3,1.59),.013,.017,wine)],shell,Z,6)
    tube(T,[(.257,2.867,1.23,.109,.122,wine),(.47,3.32,1.312,.144,.097,red),
        (.435,3.639,1.655,.023,.019,gold)],br('tail','tip',satin))
    tube(H,[(.079,-1.144,1.08,.121,.066,oil),(.236,-1.321,1.405,.172,.096,sea),
            (.428,-1.224,1.701,.122,.079,gold),(.608,-.901,1.963,.018,.027,sun)],shell,X)
    tube(A,[(.027,2.474,1.524,.112,.104,navy),(.263,2.344,1.716,.153,.124,oil),
            (.699,2.127,1.828,.072,.062,iris)],shell,Z)
    # Longitudinal strakes, sockets and hooked mandibles
    tube(N,[(w*.933,y,z,.047,.071,cream if i in (3,11) else iris) for i,(y,z,w,h,c) in enumerate(neck)],shell,Y,6)
    tube(N,[(.32,-.682,1.926,.202,.13,deep),(.572,-.753,2.131,.156,.126,red),
        (.849,-.691,2.493,.041,.028,cream)],shell,Z)
    tube(J,[(.181,-2.953,2.577,.116,.109,wine),(.249,-3.127,2.445,.123,.117,ink),
        (.216,-3.245,2.396,.098,.092,oil),(.057,-3.36,2.52,.016,.013,gold)],br('head','tip',satin),Z)
    oval(C,(s*.487,-1.978,3.674),(.302,.349,.338),black,glass,14)
    oval(C,(s*.577,-2.141,3.668),(.245,.258,.256),gold,glow,14)
    oval(C,(s*.618,-2.263,3.683),(.166,.157,.205),black,glass)
    oval(C,(s*.631,-2.396,3.758),(.056,.054,.061),ivory,glow,8)
    tube(C,[(.165,-2.303,3.723,.096,.065,red),(.387,-2.239,3.912,.126,.099,gold),
        (.606,-2.028,4.032,.124,.112,red),(.777,-1.536,4.256,.019,.018,wine)],shine,Z)
    feel='Feeler'+l
    tube(feel,[(.425,-2.117,3.536,.093,.082,deep),(.552,-2.527,3.603,.079,.077,iris),
        (.734,-2.791,3.969,.065,.08,black),(.812,-2.745,4.099,.092,.081,red),
        (1.199,-2.544,4.421,.041,.048,oil),(1.478,-2.209,4.643,.051,.057,ink)],shine,Z)
    tube(feel,[(1.316,-2.356,4.538,.068,.061,black),(1.506,-2.215,4.67,.172,.115,flame),
        (1.667,-1.995,4.792,.137,.097,cream),(1.79,-1.712,4.946,.019,.013,ivory)],glow,Z)
    for j in range(3):
        n=l+str(j)
        f,g='Femur'+n,'Shin'+n
        a,b,_=K.B[f]
        c=K.B[g][1]
        def bow(bone,x,y,path,axis=Z,key=shine):
            flow(bone,[(*(x.lerp(y,t)+V((s*dx,dy,dz))),w,h,col) for t,dx,dy,dz,w,h,col in path],10,key,axis)
        bow(f,a,b,[(-.09,0,0,0,.161,.176,black),(.194,0,.031,-.053,.244,.246,navy),
            (.372,0,.043,-.016,.206,.216,oil),(.7,0,.062,.075,.236,.273,sea),
            (.816,0,.043,.044,.208,.234,iris),(.87,0,0,.02,.178,.225,gold),
            (1.055,0,0,0,.146,.158,black)])
        bow(g,b,c,[(-.052,0,0,0,.132,.14,oil),(.101,.056,0,0,.178,.173,black),
            (.271,.069,0,0,.18,.162,red),(.326,.072,0,0,.176,.16,sun),
            (.619,.066,-.016,0,.096,.092,navy),(.898,0,0,.038,.109,.126,oil),
            (1,0,0,.01,.089,.086,ink)],Y)
        if j:
            x,y,z=abs(c.x),c.y,c.z
            tube(g,[(x-.02,y+.06,.156,.107,.101,black),(x+.092,y-.121,.117,.175,.105,oil),
                (x+.15,y-.281,.116,.159,.081,sea),(x+.19,y-.378,.091,.133,.068,ink)],shine)
            for sign in [-1,1]:
                tube(g,[(x+.151+sign*.065,y-.227,.11,.072,.066,deep),
                    (x+.228+sign*.077,y-.397,.108,.066,.061,gold),
                    (x+.316+sign*.119,y-.55,.033,.02,.017,cream)],shell)
    jaw='Jaw'+l
    tube(jaw,[(1.534,-2.278,1.041,.132,.162,navy),(1.512,-2.479,.92,.22,.214,sea),
          (1.476,-2.658,.923,.217,.204,gold)],br('arms','stub'))
    tube(jaw,[(1.489,-2.594,.927,.194,.185,black),(1.432,-2.837,.88,.247,.266,red),
          (1.281,-3.104,.988,.194,.208,flame),(.966,-3.313,1.194,.096,.125,cream),
          (.743,-3.301,1.493,.019,.02,ivory)],br('arms','tip',satin),Z)
    tube(jaw,[(1.49,-2.806,.886,.162,.139,wine),(1.614,-3.068,1.091,.139,.132,sun),
          (1.51,-3.29,1.457,.015,.013,cream)],br('arms','tip',satin))
    for j in range(3):
        tube(jaw,[(1.431-.126*j,-2.788-j*.188,.911+j*.092,.109,.11,red),
            (1.094-.143*j,-2.84-j*.151,1+j*.113,.016,.021,ivory)],br('arms','tip'),Z,6)

for name in dict.fromkeys(k[0] for k in batch):mesh(name)

def pose(k,t):
    def pulse(x,c,l,r):return K.seg(x,c-l,c)*(1-K.seg(x,c,c+r))
    def beat(name,c,l,r):return pulse(t,c,l,r) if k==name else 0
    def roll(delay=0):
        if k!='leafroll':return [0]*5
        u=5.4*t-delay
        return (pulse(u,.47,.47,.55),K.seg(u,.52,1.28)*(1-K.seg(u,1.497,1.756)),
                pulse(u,1.721,.223,.417),pulse(u,2.27,.506,.833),pulse(u,3.801,1.15,1.599))
    bow,lift,cast,watch,rest=roll()
    call=beat('roar',.422,.419,.54)
    hurt=beat('flinch',.212,.204,.746)
    fall=K.seg(t,.024,.348)*(1 if k=='dead' else 1-K.seg(t,.681,.978)) if k in ('topple','dead') else 0
    rear=beat('smash',.32,.302,.134)
    slam=beat('smash',.482,.144,.466)
    pull=beat('swipe',.239,.228,.129)
    bite=beat('swipe',.411,.154,.464)
    run=1 if k=='run' else .53 if k=='walk' else beat('rush',.473,.224,.32)
    f=t*tau*(5 if k=='rush' else 1)
    breathe=sin(f)*(1 if k=='idle' else .37)
    p={}
    p[N]=[(X,3*breathe+13*bow-4*lift+33*cast+6*watch+27*rest-7*call-9*hurt+36*fall
           -11*rear+29*slam-7*pull+32*bite+run*(12+4*sin(f*2))),
          (Z,6*breathe-9*lift-6*watch-11*hurt+17*fall+16*pull-5*bite+run*4*cos(f))]
    p[C]=[(X,3*sin(f-.94)-8*bow+14*lift-21*cast+10*watch-14*rest-9*call+7*hurt-24*fall
             +7*rear-16*slam-12*pull-19*bite-12*run),
          (Z,10*sin(f-.61)+6*call-11*pull+8*bite),(Y,6*breathe-14*lift+8*watch+10*hurt+23*fall)]
    p[J]=[(X,5*breathe+10*bow-21*lift+11*cast-15*watch+5*rest-26*call+13*hurt-19*fall-14*rear+14*slam-23*pull+11*bite+7*run)]
    p[A]=[(X,1.8*breathe-5*bow+7*lift-7*cast+3*watch+4*rest+5*call+4*rear-5*slam+2*run*cos(2*f)),
          (Z,1*breathe+2*call+3*hurt)]
    p[T]=[(X,7*sin(f-.51)+13*lift-12*cast+11*watch-16*rest+8*call+10*fall+7*rear-9*slam+13*run*cos(f)),
          (Z,-7*breathe-6*lift+8*watch+12*hurt+13*fall+10*run*cos(f))]
    for s,l in sides:
        a,b,c,d,e=roll(.093+.04*s)
        fan=2+2*breathe+5*a+34*b+12*c+6*d+8*e+24*call+14*rear+4*hurt+9*fall+run*8
        p['Lid'+l]=[(X,fan*.54),(Z,s*-fan*.62),(Y,s*fan*.14)]
        p['Feeler'+l]=[(X,5*sin(f-.48)-11*a-17*b+19*c-11*d+8*e+18*hurt-12*call-14*fall+17*bite+13*slam+8*run*sin(f)),
                        (Y,s*(6*breathe+11*a+14*b-9*c+11*e+21*call+8*hurt+10*run))]
        # Rolling foot: the raised shear leaves the seam on its side unrolled.
        reach=4*breathe+9*bow+(47 if s>0 else 11)*lift-12*cast+13*watch-8*rest+26*call+12*hurt-.5*fall+39*rear-14*slam+12*pull-6*bite+run*(14+7*s*cos(f))
        p['Femur'+l+'0']=[(X,-reach*.67),(Y,-s*reach*.48),(Z,s*(3*breathe+6*bow+33*lift+4*cast+14*watch+4*rest+18*call+19*hurt+22*fall+14*rear+6*slam+13*bite+11*run))]
        p['Shin'+l+'0']=[(X,-.41*reach+6*bow-7*lift+7*rest+6*fall),(Z,s*(4*breathe+9*bow+(31 if s>0 else -8)*lift+8*watch+6*call+12*hurt+5*slam))]
        p['Jaw'+l]=[(X,.32*reach-9*a-19*b+18*c-16*d+9*e+11*hurt+7*fall-8*rear+8*slam+run*9*sin(f)),
           (Z,s*(3*breathe+9*bow+(25 if s>0 else 11)*lift-5*cast+7*call+11*hurt+6*rear+7*run))]
        for j in (1,2):
            phase=f+j*pi+s*pi*.5
            n=l+str(j)
            step=run*max(0,cos(phase))
            p['Femur'+n]=[(Z,s*run*14*sin(phase)),(Y,-s*(10*step+17*fall))]
            p['Shin'+n]=[(Y,s*(7*step+17*fall))]
    p['root']=(0,0,-.289*fall)
    return p

for name,length in dict(idle=3,walk=1,run=.7,swipe=1.52,smash=2,rush=3.25,
                        roar=1.75,flinch=1.5,topple=3,dead=4.6,leafroll=5.4).items():
    K.key_action(name,length,lambda t:pose(name,t))
K.export(str(Path(__file__).resolve().parents[2]/'assets/monsters/ScrollWeevil.glb'))
