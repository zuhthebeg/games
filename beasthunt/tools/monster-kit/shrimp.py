"""SurgeShrimp | shore burrow guard. Build with bpy alongside kit.py.
Forward -Y, ground z=0. Right firing arm has a sprung dactyl which
closes at 1.7s in pistol. Breaks: rostrum, piston, tail fan.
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
H,C,A,D,T='Hips','Shield','Flexor','Pleon','Fan'
K.bone(H,(0,0,1.29),(0,0,2))
K.bone(C,(0,0,2),(0,-1.66,2.44),H)
K.bone(A,(0,.33,1.89),(0,1.52,1.5),H)
K.bone(D,(0,1.52,1.5),(0,2.46,.84),A)
K.bone(T,(0,2.46,.84),(0,3.66,.97),D)
for s,l in sides:
    K.bone('Eye'+l,(s*.46,-1.39,2.52),(s*.65,-1.7,2.96),C)
    K.bone('Whip'+l,(s*.44,-1.69,2.46),(s*1.533,-1.47,3.89),C)
    K.bone('Silk'+l,(s*1.533,-1.47,3.89),(s*2.56,1.25,3.28),'Whip'+l)
    K.bone('Arm'+l,(s*.59,-.58,1.63),(s*1.72,-1.21,1.19),C)
    K.bone('Palm'+l,(s*1.72,-1.21,1.19),(s*1.81,-2.7,1.55),'Arm'+l)
    K.bone('Bolt'+l,(s*1.83,-2.17,1.88 if s==1 else 1.45),(s*1.83,-3.61,2.06),'Palm'+l)
    for j in range(4):
        leg=l+str(j)
        y=-.625+j*.418
        K.bone('Leg'+leg,(s*.392,y,1.281),(s*(1.62-j*.05),y*1.91+.781,.897),H)
        K.bone('Toe'+leg,K.B['Leg'+leg][1],(s*(2-j*.07),y*2.32+.786,.02),'Leg'+leg)
# Surface painter. Each ring can have a different frame, pigment and weight.
def rgb(h):
    if not isinstance(h,str):
        return h
    return V(tuple((v/255)**2.2 for v in bytes.fromhex(h)))

def mix(a,b,t):
    return rgb(a).lerp(rgb(b),max(0,min(1,t)))

scales=K.material('Joint',(1,1,1),(.009,.003,.012),.53,rough=.88)
metal=K.material('Enamel',(1,1,1),(.006,.019,.028),.8,rough=.32,metal=.28)
hot=K.material('Pearl',(1,1,1),(.14,.97,.86),.54,rough=.21)
eye=K.material('Jet',(1,1,1),rough=.19)
satin=K.material('Nacre',(1,1,1),(.021,.003,.013),.73,rough=.42)
skin='SurgeShrimp'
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
        arm=bpy.data.armatures.new('SurgeShrimpRig')
        rig=bpy.data.objects.new('SurgeShrimpRig',arm)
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
carapace=[(-2.02,2.27,.22,.18),(-1.83,2.3,.54,.39),(-1.55,2.24,.76,.685),
           (-1.13,2.18,.882,.88),(-.57,2.08,.97,1),(-.05,1.99,.96,1.02),
           (.42,1.94,.87,.91),(.63,1.92,.69,.74)]
# Veins follow shell growth; turn the flank through a dark lateral
# stripe into ivory ventral plates. Facets catch a second colour at grazing angles.
def patina(i,a,pt,c):
    z=sin(a)
    h=mix(deep,c,.8+.2*cos(a*6))
    h=mix(h,blue,max(0,z)**3)
    h=mix(h,violet,1-abs(z+.33)*4.2)
    return mix(h,ivory,(-z-.39)*1.82)
form([C]*5+[blend(H,C,.5),H,H],[(0,y,z,w,h,[wine,red,jade,sea,blue,sea,jade,deep][i]) for i,(y,z,w,h) in enumerate(carapace)],24,shine,tint=patina)
# Telescoping abdomen: flared posterior margins over the softer flexor.
pleon=[(.36,1.93,.866,.88),(.83,1.82,.81,.817),(1.29,1.66,.73,.73),
       (1.69,1.395,.66,.65),(2.04,1.12,.57,.54),(2.38,.899,.45,.43),(2.69,.81,.327,.29)]
bones=[H,A,A,blend(A,D,.5),D,D,T]
form(bones,[(0,y,z,.87*w,.94*h,deep) for y,z,w,h in pleon],14)
for j,(a,b) in enumerate(zip(pleon,pleon[1:])):
    y,z,w,h=a
    def rim(t,q,c):
        v=[a[i]+t*(b[i]-a[i]) for i in range(4)]
        return (0,v[0],v[1],v[2]*q,v[3]*q,c)
    form([bones[j]]*2+[bones[j+1]]*2,[rim(-.19,.82,blue),rim(.42,1.02,sea),
         rim(1,1.067,jade),rim(1.09,.921,deep)],20,shine,tint=patina)
for i in range(-2,3):
    x=i*.58
    flow(T,[(x*.1,2.904,.838,.12,.069,deep),(x*.42,3.12-.06*abs(i),.84,.23,.148,blue),
        (x*.81,3.61-.21*abs(i),1.07,.323,.111,jade),(x*.91,3.838-.245*abs(i),1.23,.274,.09,ink),
        (x,4.06-.26*abs(i),1.44,.209,.069,red),(x*1.06,4.17-.26*abs(i),1.58,.043,.031,gold)],9,('BRK_tail_tip',satin))
    flow(T,[(x*.2,2.964,.905,.04,.051,sea),(x*.81,3.61-.21*abs(i),1.163,.091,.056,ivory),
            (x,4.05-.26*abs(i),1.509,.017,.021,sun)],6,('BRK_tail_tip',hot))
form(T,[(0,2.3,.86,.23,.19,ink),(0,2.56,.848,.461,.38,sea),(0,3.044,.82,.35,.24,jade)],12,('BRK_tail_stub',metal))
# Saw-edged rostrum
form(C,[(0,-1.42,2.74,.32,.15,blue),(0,-1.97,2.76,.21,.24,gold),(0,-2.08,2.81,.19,.18,red)],10,('BRK_head_stub',metal))
form(C,[(0,-1.99,2.793,.18,.19,red),(0,-2.42,2.89,.143,.221,sun),
        (0,-2.92,3.116,.07,.11,gold),(0,-3.26,3.45,.008,.009,ivory)],10,('BRK_head_tip',metal))
for j in range(4):
    t=j*.217
    flow(C,[(0,-2.093-t,2.929+.28*t,.09,.09,wine),(0,-2.109-t,3.066+.35*t,.058,.083,gold),
            (0,-2.302-t,3.264+.231*t,.004,.004,ivory)],7,('BRK_head_tip',satin))
# Crest trails the brow to the first mobile abdominal ring.
for j in range(4):
    y=-1.61+.413*j
    form(C,[(0,y,2.818,.139,.31,deep),(0,y+.19,3.108,.108,.242,red),
           (0,y+.507,3.47-j*.042,.06,.134,sun),(0,y+.85,3.739-j*.113,.005,.006,gold)],9,shell,'z')
for s,l in sides:
    def line(b,rows,key=hide,width=X,n=9):
        flow(b,[(s*x,*r) for x,*r in rows],n,key,width)
    e='Eye'+l
    line(e,[(.404,-1.298,2.536,.168,.183,blue),(.602,-1.625,2.76,.156,.14,deep),
            (.697,-1.77,3,.24,.23,jade)])
    oval(e,(s*.69,-1.781,3.015),(.269,.26,.283),ink,glass)
    # Concentric iris, extended brow and the sorting limbs round the mouth.
    oval(e,(s*.728,-1.978,3.03),(.182,.116,.169),gold,shine)
    oval(e,(s*.722,-2.04,3.045),(.097,.091,.131),ink,glass)
    oval(e,(s*.66,-2.12,3.1),(.035,.026,.042),ivory,glow,7)
    line(e,[(.395,-1.968,3.046,.04,.038,ink),(.588,-1.933,3.211,.125,.091,blue),
         (.786,-1.74,3.285,.15,.088,jade),(1.047,-1.36,3.284,.013,.018,glint)],shine,Y)
    line(C,[(.14,-1.81,2.31,.16,.213,wine),(.356,-2.09,2.236,.177,.189,red),
         (.265,-2.306,2.019,.115,.125,gold),(.047,-2.385,1.86,.023,.018,ivory)],shine)
    line(C,[(.346,-1.622,2.19,.119,.199,blue),(.518,-1.966,1.936,.149,.176,jade),
         (.341,-2.107,1.701,.09,.114,ivory),(.062,-2.349,1.628,.017,.018,sun)],shine)
    line(C,[(.43,-1.71,2.39,.092,.138,deep),(.609,-2.213,2.326,.089,.102,red),
         (.539,-2.682,2.429,.069,.059,gold),(.408,-3.462,2.367,.046,.037,ivory),
         (.301,-4.116,2.093,.012,.01,sun)],shine)
    for j in range(3):
        y=-1.56+j*.402
        # Scalloped gill covers.
        line(C,[(.495+.069*j,y,2.51,.167,.15,deep),(.767+.08*j,y+.293,2.345,.234,.142,sea),
            (.893+.063*j,y+.558,2.118,.267,.169,blue),(.938+.075*j,y+.867,1.811,.152,.131,violet),
            (.983+.064*j,y+1.114,1.725,.012,.013,sun)],shine,Z,11)
        line(C,[(.663+.07*j,y+.218,2.402,.05,.041,jade),(.902+.066*j,y+.522,2.294,.076,.059,glint),
             (1.003+.073*j,y+.81,1.949,.039,.037,jade),(1.03+.07*j,y+.98,1.829,.011,.009,blue)],shine,Z,7)
    for j,(y,z,r,h) in enumerate(pleon[1:-1],1):
        b=bones[j]
        line(b,[(.67*r,y-.15,z+.13*h,.205,.155,deep),(.94*r,y+.013,z-.147*h,.246,.173,blue),
             (r,y+.091,z-.568*h,.194,.111,violet),(.96*r,y+.307,z-.868*h,.013,.016,red)],shine,Y)
        line(b,[(.34*r,y-.177,z+.61*h,.079,.084,blue),(.65*r,y-.061,z+.856*h,.114,.098,gold),
             (.976*r,y+.082,z+.339*h,.088,.081,sun),(1.075*r,y+.284,z-.121*h,.012,.023,red)],shine,Y)
    w,u='Whip'+l,'Silk'+l
    line([w,w,w,w,w,w,blend(w,u,.42),u,u,u,u,u,u],[(.372,-1.793,2.361,.125,.117,red),(.861,-2.238,2.438,.132,.138,sun),(1.13,-2.32,2.716,.117,.133,wine),
         (1.246,-2.29,2.896,.118,.12,ivory),(1.313,-2.205,3.091,.098,.096,sun),
         (1.38,-1.982,3.454,.076,.073,gold),(1.533,-1.47,3.89,.062,.059,ivory),
         (1.64,-1.179,4.004,.058,.052,sun),(1.79,-.78,4.029,.056,.048,gold),(2.036,-.221,3.984,.054,.049,ivory),(2.27,.35,3.796,.045,.046,ivory),
         (2.56,1.25,3.28,.037,.034,sun),(2.723,2.58,2.38,.017,.015,red)],shine,X,7)
    for j in range(4):
        leg='Leg'+l+str(j);toe='Toe'+l+str(j)
        a,b,_=K.B[leg];c=K.B[toe][1]
        def pt(t,q,r,col):return (*a.lerp(b,t),q,r,col)
        def toept(t,q,r,col):return (*b.lerp(c,t),q,r,col)
        flow([leg]*4+[blend(leg,toe,.47)]+[toe]*4,[pt(-.04,.114,.125,deep),pt(.42,.147,.153,blue),
             pt(.75,.14,.15,jade),pt(.91,.114,.125,deep),pt(1,.155,.158,red),
             toept(.24,.126,.149,sun),toept(.62,.092,.098,red),toept(.86,.067,.069,gold),(c.x-s*.081,c.y-.083,.025,.019,.016,wine)],9,shine,Y)
    arm,palm,bolt='Arm'+l,'Palm'+l,'Bolt'+l
    line([arm]*4+[blend(arm,palm,.51),palm],[(.512,-.835,1.781,.198,.17,deep),(.99,-1.09,1.642,.233,.249,sea),
         (1.422,-1.015,1.509,.315,.353,jade),(1.645,-1.063,1.306,.266,.28,blue),
         (1.72,-1.21,1.19,.24,.224,ink),(1.74,-1.619,1.264,.25,.243,red)],shine,Z)
    if s<0:
        line(palm,[(1.72,-1.32,1.24,.172,.166,red),(1.804,-1.88,1.314,.306,.34,sun),
             (1.826,-2.26,1.279,.238,.224,gold),(1.7,-2.784,1.16,.119,.12,red),
             (1.452,-3.34,1.42,.019,.021,ivory)],shine)
        line(bolt,[(1.834,-2.066,1.45,.158,.142,red),(1.745,-2.48,1.615,.151,.143,sun),
             (1.45,-3.24,1.54,.022,.021,gold)],shine)
        continue
    line(palm,[(1.68,-1.246,1.244,.23,.23,wine),(1.854,-1.68,1.53,.603,.683,red),
        (1.873,-2.114,1.49,.728,.661,sun),(1.759,-2.523,1.284,.615,.446,red),
        (1.626,-2.975,1.174,.43,.32,wine),(1.523,-3.521,1.37,.271,.25,sun),
        (1.44,-3.846,1.766,.041,.043,gold)],shine)
    line(bolt,[(1.841,-1.862,1.85,.268,.291,deep),(1.844,-2.296,2.073,.457,.314,red),
        (1.81,-2.46,2.14,.431,.299,sun)],('BRK_arms_stub',metal))
    line(bolt,[(1.816,-2.451,2.303,.336,.151,red),(1.719,-2.76,2.235,.461,.312,sun),
        (1.591,-3.287,2.203,.313,.251,red),(1.5,-3.64,1.984,.177,.143,gold),
        (1.441,-3.824,1.779,.037,.034,ivory)],('BRK_arms_tip',satin))
    # Closing piston, anvil and pearl-lined pressure chamber.
    line(bolt,[(1.716,-2.861,2.152,.227,.197,wine),(1.711,-2.832,1.875,.181,.141,deep),
              (1.707,-2.84,1.702,.119,.103,ivory)],('BRK_arms_tip',hot))
    line(palm,[(1.734,-2.752,1.262,.28,.263,ink),(1.718,-2.779,1.494,.312,.291,deep),
         (1.704,-2.802,1.609,.246,.24,glint)],glow)
    for side in [-1,1]:
        def offset(x,y,z,w,h,c):return (1.831+side*x,y,z,w,h,c)
        line(palm,[offset(.433,-1.65,1.644,.157,.112,wine),offset(.705,-2.048,1.557,.182,.112,gold),
              offset(.588,-2.555,1.251,.138,.112,sun),offset(.346,-3.059,1.111,.029,.017,wine)],shine,Z)
        for i in range(3):
            line(palm,[offset(.567-i*.051,-1.943-.226*i,1.456-.103*i,.129,.131,wine),
                 offset(.735-i*.047,-2.12-.227*i,1.27-.153*i,.116,.117,red),
                 offset(.803-i*.056,-2.005-.229*i,.942-.146*i,.014,.009,sun)],shell)
        line(bolt,[offset(.297,-2.415,2.174,.098,.097,red),offset(.451,-2.698,2.217,.068,.075,ivory),
            (1.597+side*.304,-3.241,2.152,.033,.035,jade),(1.482+side*.118,-3.653,1.97,.005,.007,sea)],('BRK_arms_tip',hot))
    for j in range(3):
        y=-2.438-j*.292
        line(bolt,[(1.836-j*.078,y,2.32,.116,.152,wine),(1.804-j*.081,y,2.552,.091,.102,sun),
             (1.848-j*.084,y+.223,2.793-j*.066,.008,.006,gold)],('BRK_arms_tip',metal))
for name in dict.fromkeys(k[0] for k in batch):mesh(name)

def pose(k,t):
    def pulse(x,c,l,r):return K.seg(x,c-l,c)*(1-K.seg(x,c,c+r))
    def beat(name,c,l,r):return pulse(t,c,l,r) if k==name else 0
    def spring(d=0):
        u=t*5.4-d
        if k!='pistol':return (0,)*5
        return (pulse(u,.58,.58,.542),K.seg(u,.65,1.35)*(1-K.seg(u,1.577,1.7)),
            pulse(u,1.702,.118,.224),pulse(u,1.958,.241,.75),pulse(u,3.55,.938,1.85))
    coil,aim,hit,kick,rest=spring()
    call=beat('roar',.42,.39,.5)
    flinch=beat('flinch',.25,.246,.671)
    fall=K.seg(t,.024,.348)*(1 if k=='dead' else 1-K.seg(t,.681,.978)) if k in ('topple','dead') else 0
    rear=beat('smash',.29,.28,.132)
    slam=beat('smash',.466,.151,.469)
    pull=beat('swipe',.215,.203,.139)
    snap=beat('swipe',.4,.168,.393)
    run=1 if k=='run' else .66 if k=='walk' else beat('rush',.41,.22,.395)
    f=t*tau*(4 if k=='rush' else 1)
    tide=sin(f)*(1 if k=='idle' else .36)
    p={C:[(X,2*tide+8*coil-4*aim+2*hit-15*kick+10*rest-16*call-11*flinch+4*fall-13*rear+12*slam-8*pull+9*snap+run*3*sin(f*2)),
          (Z,2*tide+4*coil-4*kick+3*rest+6*call+8*fall+13*pull-9*snap),(Y,3*tide+7*coil-6*aim+7*kick+11*flinch-9*fall)],
       A:[(X,3*tide+9*coil-4*aim+8*kick+4*rest-4*rear+11*slam+13*fall+3*run*sin(f)),(Z,-3*tide-6*kick+7*rest+14*fall)]}
    for j,b in enumerate([D,T]):
        a,q,h,r,w=spring(.134+j*.096)
        p[b]=[(X,5*sin(f-.673*(j+1))+9*a+3*q+18*h-2*r+10*w+9*rear-6*slam+19*fall+6*flinch+run*7*cos(f-j)),
              (Z,8*tide+12*a-7*q+7*h+16*r-11*w+9*call+11*fall+11*pull-10*snap+run*9*cos(f-.62*j))]
    for s,l in sides:
        a,q,h,r,w=spring(.109+.03*s)
        p['Eye'+l]=[(X,6*tide+8*aim-16*kick+16*rest+24*fall+13*flinch),(Z,-s*(5*tide+6*coil+3*aim+9*call))]
        p['Whip'+l]=[(X,6*tide-12*a+6*q+13*h+18*r-16*w+11*call+22*flinch+4*fall+13*rear-21*slam+run*8*sin(f)),
            (Y,s*(5*tide+5*coil-5*aim+9*kick+8*rest+10*fall-9*flinch))]
        p['Silk'+l]=[(X,8*sin(f-.877)+13*a-7*q-17*r+14*w-11*call+9*slam+run*16*sin(f-1)),
             (Z,s*(6*tide+15*a-13*q+12*h+9*r+7*fall+9*call+run*7*sin(f-.962)))]
        ang=4*tide+2*coil-8*aim+2*hit-7*kick+3*rest-6*call-6*rear+3*slam-7*pull+5*snap+run*6*s*cos(f)
        if s<0:ang=3*tide-6*coil+14*aim-5*kick+4*rest-9*call+5*pull-9*snap+run*8*sin(f)
        p['Arm'+l]=[(Z,s*(4*tide+6*coil+11*aim-2*hit+14*kick+9*rest+16*call+13*flinch+(24 if s>0 else 11)*fall+12*rear-6*slam+9*pull-11*snap+run*8*s*cos(f))),
             (X,ang),(Y,-s*(6*fall+6*slam+4*rest))]
        p['Palm'+l]=[(X,-ang*.53-6*coil+6*aim-2*hit+12*kick+3*rest-3*fall-2*slam),
             (Z,-s*(4*tide+13*coil+3*aim-2*hit+7*kick+9*rest+11*fall+8*call+8*rear-4*slam+16*snap))]
        p['Bolt'+l]=[(X,-max(.15,8+6*tide+7*coil+(40 if s>0 else 3)*aim-10*hit+3*kick+11*rest+27*call+13*flinch+18*fall+27*rear-4*slam+26*pull-7*snap+run*4*sin(f+s)))]
        for j in range(4):
            leg=l+str(j)
            phase=f+j*pi*.5+s*pi*.5
            p['Leg'+leg]=[(Z,s*(run*(10 if j<2 else 6)*sin(phase)+(14*coil if j==0 else 0))),(Y,-s*(fall*16+run*9*max(0,cos(phase))))]
            p['Toe'+leg]=[(Y,s*(fall*16+run*4*max(0,cos(phase))))]
    p['root']=(0,0,-.307*fall)
    return p

for name,length in dict(idle=3,walk=1,run=.7,swipe=1.52,smash=2,rush=3.25,
                        roar=1.75,flinch=1.5,topple=3,dead=4.6,pistol=5.4).items():
    K.key_action(name,length,lambda t:pose(name,t))
K.export(str(Path(__file__).resolve().parents[2]/'assets/monsters/SurgeShrimp.glb'))
