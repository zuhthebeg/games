"""AuroraGlider • Q70. Northern giant flying squirrel.
Blender + kit.py, -Y forward, paw pads 2 cm over origin. Ear streamers,
styliform spurs and the last curl of the brush snap off. The flight arc
belongs to sim.js; this rig fans out in place. Ring batching from basin.py.
"""
from math import pi,tau,sin,cos,sqrt,atan2
from pathlib import Path
import bpy
import bmesh
from mathutils import Vector as V
import kit as K
from kit import X,Y,Z
K.reset(34971)
bpy.data.objects.remove(K.state['mbo'],do_unlink=True)
sides=[(-1,'L'),(1,'R')]
H,B,C,R,T,U='Hips','Spine','Brow','Caudal','Arch','Curl'
K.bone(H,(0,0,1),(0,0,2))
K.bone(B,(0,.64,1.58),(0,-1.26,1.97),H)
K.bone(C,(0,-1.32,2.01),(0,-2.79,2.09),B)
K.bone(R,(0,1.59,1.62),(0,2.89,1.85),B)
K.bone(T,(0,2.89,1.85),(0,3.07,3.63),R)
K.bone(U,(0,3.07,3.63),(0,1.65,4.48),T)
for s,l in sides:
    K.bone('Lid'+l,(s*.754,-2.67,2.261),(s*.754,-2.19,2.261),C)
    K.bone('Ear'+l,(s*.696,-1.827,2.69),(s*1.04,-1.477,3.57),C)
    for j,y in [('Fore',-1.3),('Hind',1.36)]:
        K.bone(j+l,(s*1.16,y,1.22),(s*1.16,y,.22),H)
def rgb(h):
    if not isinstance(h,str):
        return h
    return V(tuple((v/255)**2.2 for v in bytes.fromhex(h)))

def mix(a,b,t):
    return rgb(a).lerp(rgb(b),max(0,min(1,t)))

scales=K.material('Winter coat',(1,1,1),rough=.86)
vent=K.material('Borealis',(1,1,1),(.025,.44,.36),.39,rough=.32)
hot=K.material('Honey',(1,1,1),(1,.44,.074),.41,rough=.42)
eye=K.material('Jet',(1,1,1),rough=.15)
satin=K.material('Glaze',(1,1,1),rough=.27,metal=.19)
skin='AuroraGlider'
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
        arm=bpy.data.armatures.new('AuroraGliderRig')
        rig=bpy.data.objects.new('AuroraGliderRig',arm)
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
pith=(skin,vent)

def duo(a,b,t):return {a:1-t,b:t}

ink,deep,blue,slate,fog,snow='10142b','242443','324477','6284ab','adcbea','fff4da'
jade,ice,rose,amber='24cbb6','a4fff6','df6797','ffae37'
def winter(i,a,p,c):
    return mix(c,snow,K.seg(-sin(a),.09,.74))
form(B,[(0,y,z,w,h,c) for y,z,w,h,c in [
    (-2,2,.42,.54,fog),(-1.63,1.96,.86,.84,slate),(-1.18,1.76,1.04,.99,blue),
    (-.7,1.57,1.17,1.02,slate),(0,1.48,1.12,1,slate),(.65,1.54,1.16,1,blue),
    (1.14,1.53,1.24,1.08,slate),(1.66,1.47,1.01,.91,blue),(1.996,1.52,.51,.48,deep)]],24,tint=winter)
form(C,[(0,y,z,w,h,c) for y,z,w,h,c in [
    (-1.32,2.24,.65,.51,deep),(-1.71,2.18,1.06,.88,slate),(-2.06,2.16,1.21,1,slate),
    (-2.419,2.13,1.13,.916,blue),(-2.76,2.07,.849,.732,slate),
    (-2.94,2.04,.57,.515,fog),(-3.159,1.959,.443,.314,snow),(-3.27,1.98,.22,.16,snow)]],24,tint=winter)
form(C,[(0,-3.164,2.101,.234,.138,deep),(0,-3.292,2.129,.206,.119,ink),
    (0,-3.364,2.153,.092,.052,rose)],12,glass)

for s,l in sides:
    F,G='Fore'+l,'Hind'+l
    for j,sections in [(F,[(.68,-1.14,2.11,.27,.31,blue),(.955,-1.03,1.66,.43,.53,slate),
        (1.19,-.818,1.176,.387,.449,blue),(1.268,-1.15,.842,.332,.41,fog),
        (1.31,-1.476,.456,.23,.27,deep),(1.31,-1.6,.299,.25,.31,blue)]),
        (G,[(.731,1.23,2.411,.33,.38,slate),(1.004,1.221,2.078,.588,.611,blue),
        (1.16,.991,1.49,.641,.775,slate),(1.18,.913,1.051,.539,.619,blue),
        (1.295,1.583,.568,.333,.339,fog),(1.33,1.351,.249,.252,.333,deep)])]:
        form([B,duo(B,j,.29),duo(B,j,.54),duo(B,j,.83),j,j],
            [(s*x,*r) for x,*r in sections],14,axis='z')
        y=-1.741 if j==F else 1.087
        form(j,[(s*1.32,y+d,z,w,h,c) for d,z,w,h,c in [(.121,.46,.211,.247,deep),(.04,.306,.316,.411,blue),
             (-.03,.127,.355,.514,slate),(-.02,.02,.314,.457,deep)]],14,axis='z')
    # Patagium: the wrist pulls its leading edge out; the ankle anchors the aft seam.
    def wing(i,r,a):
        v,w,z=r
        u=.5+.5*cos(a)
        q=.5+.5*cos(7*a+1.16*v)
        c=mix(mix(deep,slate,q*.61),jade,u**2)
        # Surface pleats and oblique aurora bands in the stretched sail.
        c=mix(c,ice,(.53+.42*cos(v*4))*q**4)
        if u>.94:c=mix(rose,ice if u>.99 else amber,.49+.48*sin(v*4))
        z+=u*(.134*sin(v*5)-.477)+.098*sin(a)+u*(1-u)*.494*cos(8*a+v)
        return (s*(.67+u*w),v,z),c
    def skinning(i,j):
        u=(.5+.5*cos(tau*j/44))**1.3
        t=K.seg(i,1,9)
        return {B:1-u,F:u*(1-t),G:u*t}
    weave(hide,skinning,[(-1.42,.73,1.173),(-1.19,1.07,1.367),(-1,1.33,1.447),
        (-.76,1.462,1.531),(-.496,1.548,1.682),(-.135,1.554,1.553),
        (.27,1.467,1.432),(.586,1.311,1.46),(.99,1.11,1.456),(1.33,.746,1.337 )],44,wing)
    for part,pin,base,tip,axis in [
        ('head', 'Ear'+l,[(.61,-1.941,2.605,.38,.301,blue),(.841,-1.82,3.112,.507,.314,deep),(.956,-1.718,3.414,.417,.258,slate)],
         [(.874,-1.756,3.279,.457,.291,deep),(1.11,-1.542,3.728,.335,.209,jade),(1.308,-1.213,4.087,.147,.103,ice),(1.437,-.997,4.278,.008,.01,blue)],'z'),
        ('arms',F,[(1.17,-1.329,.68,.31,.274,deep),(1.581,-1.26,.756,.337,.306,blue),(1.769,-1.19,.777,.274,.22,slate)],
         [(1.662,-1.229,.77,.29,.209,ink),(2.036,-1.09,.79,.444,.231,deep),(2.43,-.852,.928,.369,.18,jade),
          (2.665,-.49,1.159,.226,.094,ice),(2.84,-.141,1.31,.015,.014,deep)],'x')]:
        for tag,rows in [('stub',base),('tip',tip)]:
            form(pin,[(s*x,*r) for x,*r in rows],14,('BRK_'+part+'_'+tag+l,scales),axis)

flow([B,R,duo(R,T,.28),duo(R,T,.56),T,T,duo(T,U,.41)],
    [(0,y,z,w,h,c) for y,z,w,h,c in [(1.49,1.488,.446,.426,deep),(2.17,1.337,.568,.562,blue),
    (2.836,1.509,.824,.714,slate),(3.302,1.981,1.052,.822,blue),(3.499,2.721,1.193,.914,deep),
    (3.374,3.404,1.195,.863,blue),(3.148,3.888,1.012,.755,slate)]],22)
flow(U,[(0,3.39,3.345,.928,.729,blue),(0,3.069,3.982,1.061,.781,slate),(0,2.757,4.246,.901,.718,fog)],18,('BRK_tail_stub',scales))
flow(U,[(0,y,z,w,h,c) for y,z,w,h,c in [(2.994,4.126,.959,.759,blue),(2.422,4.573,.914,.689,jade),
    (1.769,4.698,.726,.55,ice),(1.16,4.589,.47,.423,fog),(.694,4.27,.284,.307,snow),
    (.454,3.941,.067,.06,blue)]],20,('BRK_tail_tip',scales))

# Directional guard hairs and cuticle ridges. Keep the tips narrow in profile.
def lock(b,a,m,t,w,d,c0,c1,c2,key=hide,up=X):
    A,M,T=map(V,(a,m,t))
    flow(b,[(*A,.73*w,.81*d,c0),(*A.lerp(M,.69),w,d,c1),
        (*M,.95*w,.77*d,c1),(*M.lerp(T,.63),w*.423,d*.443,c2),(*T,.006,.008,c2)],8,key,up)
for s,l in sides:
    def pt(x,y,z):return (s*x,y,z)
    def tuft(b,a,m,t,*args):lock(b,pt(*a),pt(*m),pt(*t),*args)
    # Eye rotated into the temple. Both lids and specular points share its local frame.
    E='Lid'+l
    def lens(i,r,a):
        d,w,h,c=r
        u=w*cos(a)
        return pt(.744+.52*d+.854*u,-2.669-.854*d+.52*u,2.26+h*sin(a)),mix(c,ink,.91*max(0,sin(a)))
    weave(glass,E,[(-.276,.391,.453,deep),(.006,.466,.444,ink),(.108,.375,.378,ink),
        (.149,.331,.32,amber),(.178,.278,.291,'ffd86a'),(.194,.242,.277,ink),(.201,.091,.136,ink)],22,lens)
    form(E,[(*pt(.729,-2.792,2.393),.093,.094,fog),(*pt(.749,-2.877,2.39),.066,.074,snow),
            (*pt(.75,-2.897,2.39),.032,.035,snow)],10,glow)
    tuft(C,(.274,-2.893,2.458),(.731,-2.669,2.708),(1.307,-2.01,2.628),.161,.166,blue,fog,snow)
    tuft(C,(.373,-2.864,2.512),(.715,-2.661,2.623),(1.321,-2.212,2.573),.095,.108,ink,deep,blue)
    tuft(C,(.316,-2.873,1.832),(.902,-2.541,1.851),(1.472,-1.889,2.009),.277,.183,snow,snow,fog)
    for i in range(3):
        v=i*.134
        tuft(C,(.695,-2.48,1.927-v),(.971,-2.161,1.994-v),(1.498-v,-1.61,2.228-v*2.07),
            .26,.214,slate,fog,snow)
    tuft(C,(.094,-2.954,2.416),(.19,-2.642,2.873),(.409,-1.907,3.223),.138,.123,fog,snow,jade)
    tuft(C,(.342,-2.849,2.566),(.468,-2.557,2.841),(.681,-2.097,3.111),.1,.097,blue,jade,ice)
    form(C,[(*pt(.233,y,z),w,h,c) for y,z,w,h,c in
        [(-2.78,1.947,.387,.299,fog),(-3.078,1.932,.373,.253,snow),(-3.282,1.921,.185,.164,snow),
        (-3.308,1.937,.097,.073,fog)]],12)
    form(C,[(*pt(.103,y,z),w,h,c) for y,z,w,h,c in [(-3.116,1.847,.129,.159,deep),(-3.153,1.727,.101,.128,snow),
        (-3.162,1.513,.092,.096,'ffda89')]],8,shine,'z')
    for i in range(3):
        a=1.95-.078*i
        tuft(C,(.317,-3.126,a),(.713,-3.08,a+.046),(1.36-i*.128,-2.88,a+.229-i*.152),.016,.021,ink,deep,fog,hide,Z)
    A='Ear'+l
    tuft(A,(.536,-1.823,2.72),(.805,-2.044,3.048),(.967,-1.964,3.407),.316,.135,deep,rose,'ffc081')
    tuft(A,(.435,-1.855,2.78),(.574,-2.063,2.97),(.903,-2.219,3.203),.121,.116,blue,fog,snow)
    ekey='BRK_head_tip'+l
    tuft(A,(.834,-1.82,3.33),(1.107,-1.827,3.681),(1.559,-1.201,4.521),
         .239,.089,rose,'ffcd91',ice,(ekey,vent))
    tuft(A,(1.088,-1.626,3.433),(1.36,-1.474,3.668),(1.822,-.813,4.044),
        .198,.159,blue,deep,jade,(ekey,scales))
    tuft(A,(.732,-1.661,3.35),(.875,-1.431,3.811),(1.147,-.789,4.35),.181,.11,blue,jade,ice,(ekey,scales))
    F='Fore'+l
    key='BRK_arms_tip'+l
    tuft(F,(1.705,-1.359,.826),(2.29,-1.303,.939),(3.06,-.049,1.59),
        .19,.128,deep,jade,ice,(key,vent),Y)
    tuft(F,(1.878,-1.021,.716),(2.118,-.716,.819),(2.351,.071,.916),
        .224,.096,blue,rose,'ffc486',(key,satin))
    for j,y in [(F,-1.741),('Hind'+l,1.087)]:
        for i in range(-2,2):
            u=i+.5; a=1.32+.172*u; v=y+.038*u*u
            form(j,[(s*a,v+o,z,w,h,c) for o,z,w,h,c in [
                (-.163,.225,.107,.132,blue),(-.404,.183,.137,.161,deep),(-.583,.148,.101,.114,slate),
                (-.638,.145,.063,.051,fog)]],9)
            tuft(j,(a,v-.551,.17),(a+.029*u,v-.704,.152),(a+.051*u,v-.812,.046),.059,.077,deep,ice,snow,shine)
    for i in range(3):
        d=i*.233
        tuft(B,(.287,-1.667,1.66),(.397,-1.782+d*.24,1.553-d*.71),(.331,-1.993+d*.4,1.283-d*1.18),
            .354,.207,fog,snow,'ffcc8a')
        tuft(B,(.847,-1.124,2.264-d),(.916,-.874,2.369-d),(1.288,-.246,2.571-d*1.35),
            .239,.181,blue,fog,snow)
        tuft(B,(.876,.863,1.933-d),(1.182,1.369,2.174-d),(1.244,2.098,2.282-1.54*d),
            .296,.179,deep,blue,slate)

    # Two bright wind streaks run over the shoulder and into the flank.
    for i in range(2):
        v=i*.214
        tuft(B,(.407+v,-1.43,2.56-v),(.623+v,-.808,2.411-v),
            (.65+v,.56,2.446-v),.142,.104,blue,ice if not i else blue,slate)
        tuft(B,(.536+v,-.064,2.311-v),(.81+v,.73,2.328-v),
            (.845+v,1.577,2.332-v),.151,.133,blue,jade if not i else deep,ice if not i else fog)
    # Bright pulse on the outer leading edge.
    tuft(F,(1.411,-1.34,.777),(1.703,-1.446,.949),(2.106,-1.481,1.101),.114,.105,
         blue,jade,ice,('BRK_arms_tip'+l,vent),Y)
# Brush: fan the locks around each bend. Stagger the borders of the white cap.
def brush(b,a,m,t,n,key,c0,c1,c2,offset):
    for i in range(n):
        v=(i+offset)*tau/n
        def strand(r,u):
            y,z,w,d0,d1=r
            h=v+.443*u
            return (w*cos(h),y+d0*sin(h),z+d1*sin(h)+u*.158*cos(v*3+.47))
        up=V((-sin(v),m[3]*cos(v),m[4]*cos(v))).normalized()
        lock(b,strand(a,0),strand(m,.41),strand(t,1),.329,.176,
            c0,mix(c1,c0,.29*cos(v*5)**2),c2,key,up)
brush(R,(1.96,1.39,.47,.09,-.41),(2.671,1.426,.672,.264,-.67),(3.287,1.73,1.097,.56,-.741),13,hide,deep,slate,fog,.23)
brush(T,(2.939,1.886,.782,.473,-.39),(3.481,2.336,1.061,.859,-.101),(3.51,3.407,1.349,1.086,.21),18,hide,blue,deep,jade,.12)
brush(T,(3.48,2.538,1,.773,-.04),(3.414,3.203,1.165,.866,.172),(2.78,4.28,1.251,.906,.714),19,hide,blue,slate,ice,.721)
tip='BRK_tail_tip'
brush(U,(3.201,3.707,.864,.565,.241),(2.777,4.259,1.011,.56,.597),(1.854,4.607,1.035,.364,.836),16,(tip,scales),deep,blue,jade,.439)
brush(U,(2.633,4.339,.619,.274,.394),(2.05,4.72,.763,.221,.604),(1.033,4.584,.874,-.207,.727),15,(tip,satin),jade,ice,snow,.176)
brush(U,(1.74,4.67,.531,-.095,.422),(1.122,4.554,.474,-.225,.367),(.32,4.018,.32,-.316,.084),10,(tip,scales),fog,snow,ice,.27)
# Break surfaces and dark notches at the furline.
for (name,mat),(vs,fs,cs,ws) in batch.items():
    if '_stub' not in name:continue
    n=18 if 'tail' in name else 14
    for i in range(n):
        x,y,z=vs[-1-i];r=.091*sin(2.44*i)
        vs[-1-i]=(x+r,y-r,z+r)
        cs[-1-i]=mix(blue,rose,.47+3*r)
for name in dict.fromkeys(k[0] for k in batch):mesh(name)

def pose(k,t):
    def peak(key,c,a,b):
        return K.seg(t,c-a,c)*(1-K.seg(t,c,c+b)) if k==key else 0
    a=t*5.6
    def glide(c,d,e):return peak('skyrail',c/5.6,d/5.6,e/5.6)
    def sustain(lo,m,n,hi):return K.seg(a,lo,m)*(1-K.seg(a,n,hi)) if k=='skyrail' else 0
    tuck=glide(1.7,1.34,.38)
    spread=sustain(1.71,2.168,3.053,3.427)
    hit=glide(3.42,.297,.44)
    rest=glide(3.994,.511,1.59)
    pull=peak('swipe',.31,.29,.112)
    nip=peak('swipe',.448,.14,.31)
    lift=peak('smash',.375,.35,.092)
    slam=peak('smash',.476,.103,.449)
    cry=peak('roar',.48,.379,.51)
    hurt=peak('flinch',.233,.204,.719)
    fall=K.seg(t,0,.338)*(1-K.seg(t,.57,1)) if k=='topple' else K.seg(t,0,.37) if k=='dead' else 0
    go=1 if k=='run' else .587 if k=='walk' else peak('rush',.49,.463,.491)
    phase=t*tau*(5 if k=='rush' else 2 if k=='skyrail' else 1)
    def w(p):return sin(phase-p)*(1-fall)
    coil=tuck+slam+hit
    thrust=hit+nip+slam
    rise=lift+.6*cry
    p={B:V((.051*w(.323)+.147*pull+.237*fall,
             .331*tuck-.334*thrust+.241*pull+.189*hurt-.178*rest,
             .066*w(.006)+.476*rise-.367*coil-.238*rest-.414*fall+.129*go*w(.7))),
       C:[(X,2.65*w(.49)+9*tuck-12*spread+13*hit+6*nip-17*rise+9*rest+16*fall),
          (Z,3.62*w(.923)+18*pull-8*nip+5*hurt-11*fall),
          (Y,3.33*w(.131)-6*tuck-9*hurt+16*fall-6*rest)]}
    for i,b in enumerate([R,T,U]):
        p[b]=[(Y,[11,3,2][i]*go*w(1.83+i*.541)+[24,8,4][i]*rest),
              (Z,(6+go*2.41)*w(1.083+i*.951)+(7-4*i)*(tuck-.67*thrust+1.2*fall)-[14,3,0][i]*rest),
              (X,3.7*w(.843+i*1.319)+[4,-2,-5][i]*tuck+[-11,-34,-32][i]*spread
               +[3,5,-4][i]*hit+[-7,-6,5][i]*rest+[-4,-13,-17][i]*fall-5*rise)]
    blink=peak('idle',.58,.027,.054)+peak('idle',.697,.025,.039)
    for s,l in sides:
        close=max(fall,blink,.97*hurt,.7*slam,.88*hit,.49*rest,.38*tuck)
        p['Lid'+l]=V((1,1,1-.956*close))
        p['Ear'+l]=[(X,-7*w(.411+s*.231)-24*spread-19*tuck+13*hit-27*fall),
                     (Y,s*(8*w(.922+s*.17)+18*rest+21*hurt+24*fall+15*spread))]
        for j,e in [('Fore',-1),('Hind',1)]:
            dy=e*s*w(.28)*.482*go+(.164*tuck-.471*thrust+.168*rest)*(-e)
            dz=go*.342*(max(0,s*e*w(1.54)-.19)/.81)**2
            if e<0:dz+=1.047*lift+.323*cry+.316*pull
            p[j+l]=V((s*(.384*fall+.228*thrust+.121*rest+spread*(2.213 if e<0 else 1.495)),
                      dy+e*.569*spread,dz+(.79*spread if e<0 else .436*sustain(2.02,2.29,2.933,3.317))))
    return p


def apply(pbs,k,t):
    for name,val in pose(k,t).items():
        b=pbs[name]
        if name.startswith('Lid'):b.scale=val
        elif name in (B,) or name.startswith(('Fore','Hind')):b.location=K.REST[name].transposed()@val
        else:b.rotation_quaternion=K.qw(name,*val)
def key(k,length):
    rig=K.state['rig'];pbs=rig.pose.bones
    act=bpy.data.actions.new(k)
    rig.animation_data_create();rig.animation_data.action=act
    n=round(30*length)
    for f in range(n+1):
        apply(pbs,k,f/n)
        for b in pbs:
            if b.name!=H:b.keyframe_insert('scale' if b.name.startswith('Lid') else 'location' if b.name in (B,) or b.name.startswith(('Fore','Hind')) else 'rotation_quaternion',frame=f+1)
    act.use_fake_user=True
    track=rig.animation_data.nla_tracks.new();track.name=k
    track.strips.new(k,1,act);rig.animation_data.action=None

for name,length in dict(idle=3.25,walk=.53333,run=.46667,swipe=1.4,smash=2,rush=3.25,
                        roar=1.75,flinch=1.42,topple=3,dead=4.5,skyrail=5.6).items():
    key(name,length)
K.export(str(Path(__file__).resolve().parents[2]/'assets/monsters/AuroraGlider.glb'))
