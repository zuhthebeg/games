"""PrismChameleon — an ambush pollinator. -Y becomes game +Z.
Flower casque (head), paired scapular leaves (arms), spring coil (tail).
The tongue tip owns the translation track; the hyoid stays at the jaw.
Run with bpy from monster-kit; the GLB is the source for floor calibration.
"""
from math import pi,tau,sin,cos,sqrt
from pathlib import Path
import bpy
import bmesh
from mathutils import Vector as V
import kit as K
from kit import X,Y,Z

K.reset(34971)
bpy.data.objects.remove(K.state['mbo'],do_unlink=True)
sides=[(-1,'L'),(1,'R')]
H,B,C,J,T,U='Hips','Ribs','Casque','Jaw','Spool','Tongue'
K.bone(H,(0,0,1.4),(0,0,2.2))
K.bone(B,(0,.91,1.42),(0,-1.18,2.19),H)
K.bone(C,(0,-1.16,2.04),(0,-3.23,2.16),B)
K.bone(J,(0,-1.89,2.1),(0,-3.4,2.1),C)
K.bone(U,(0,-3,2.07),(0,-3.36,2.07),C)
K.bone(T,(0,1.28,1.52),(0,2.58,2.2),H)
K.bone('Curl',(0,2.62,2.28),(0,4,2),T)
for s,l in sides:
    K.bone('Gaze'+l,(s*.81,-2.59,2.67),(s*1.1,-2.9,2.67),C)
    K.bone('Leaf'+l,(s*1.1,-.747,1.95),(s*1.8,-.047,3.04),B)
    for a,y in [('Hand',-1),('Foot',1.23)]:
        K.bone(a+l,(s*.72,y,1.44),(s*1.81,y,.28),H)
        K.bone('Pad'+a+l,(s*1.81,y+.245*(-1 if a=='Hand' else 1),.234),(s*1.81,y,.21),a+l)

# Ring, skin and batching primitives adapted from porcupine.py.
# Surface painter. Each ring can have a different frame, pigment and weight.
def rgb(h):
    if not isinstance(h,str):
        return h
    return V(tuple((v/255)**2.2 for v in bytes.fromhex(h)))

def mix(a,b,t):
    return rgb(a).lerp(rgb(b),max(0,min(1,t)))

scales=K.material('Chroma',(1,1,1),(.009,.003,.012),.53,rough=.66)
vent=K.material('Pollen',(1,1,1),(.99,.072,.15),.48,rough=.24)
hot=K.material('Iris',(1,1,1),(.96,.63,.09),.54,rough=.21)
eye=K.material('Obsidian',(1,1,1),rough=.19)
satin=K.material('Horn',(1,1,1),(.021,.003,.013),.73,rough=.39)
skin='PrismChameleon'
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
        p.use_smooth=slots[ids[j]][0] != hot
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
        # across the eyes, limbs or tongue.
        arm=bpy.data.armatures.new('PrismChameleonRig')
        rig=bpy.data.objects.new('PrismChameleonRig',arm)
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

hide,glow,glass,shine=[(skin,m) for m in [scales,hot,eye,satin]]
pith=(skin,vent)
jade,sea,lime,lemon,cream='187760','0c4549','8fd339','e7dc48','fff0bb'
navy,black,pink,rose,wine='123248','100e29','ff465f','b31c54','5d163f'
aqua,mint='18b99e','75ffe0'
# A high, blade-thin rib cage drops steeply to a narrow pelvis.
barrel=[(-2,2.14,.38,.44),(-1.51,1.98,.86,.86),(-1.12,1.941,1.08,1.136),
        (-.61,2,1.14,1.4),(-.03,2.04,1.01,1.57),(.58,2,.91,1.5),
        (1.12,1.87,.79,1.26),(1.57,1.86,.656,.876),(1.99,1.94,.497,.57),(2.47,2.18,.35,.372)]
def stripe(i,a,p,c):
    x,y,z=p
    b=sin(a)
    # Irregular broken vertical bands cut by the luminous lateral line.
    u=cos(8*y-2.9*b+1.2*sin(5*b))
    v=mix(navy,aqua,.55+.55*u)
    v=mix(v,navy,max(0,-u-.32))
    v=mix(v,lime,max(0,(b-.24)*.65)*(.74+.26*u))
    v=mix(v,lemon,1-abs(z-1.97+.17*sin(6*y))*7.5)
    return mix(v,cream,(-b-.53)*1.8)
sections=[]
for a,b in zip(barrel,barrel[1:]):
    for i in range(6):
        sections.append([v+(w-v)*i/6 for v,w in zip(a,b)])
sections.append(barrel[-1])
def spine(y):
    if y<=-.5:return B
    if y>1.28:return blend(H,T,min(1,(y-1.28)/.9))
    return blend(B,H,(y+.5)/1.78)
form([spine(y) for y,*_ in sections],[(0,y,z,w,h,jade) for y,z,w,h in sections],42,tint=stripe)
# Skull and ventral gular fold.
form(C,[(0,y,z,w,h,c) for y,z,w,h,c in [
    (-3.69,2.21,.18,.06,cream),(-3.57,2.27,.55,.17,lime),(-3.34,2.34,.86,.28,jade),
    (-2.93,2.48,1.04,.438,lime),(-2.52,2.63,1.13,.61,lime),(-2.09,2.61,1.21,.76,jade),
    (-1.72,2.59,1.04,.79,sea),(-1.26,2.4,.86,.54,jade),(-.98,2.45,.57,.48,jade)]],24)
form(J,[(0,y,z,w,h,c) for y,z,w,h,c in [
    (-3.64,2.048,.263,.061,cream),(-3.4,1.993,.754,.13,cream),(-3,1.848,.997,.237,lemon),
    (-2.64,1.743,1.02,.345,lime),(-2.27,1.74,.994,.432,jade),(-1.853,1.829,.89,.51,sea),(-1.57,1.99,.69,.39,jade)]],22)
form(J,[(0,y,z,w,h,c) for y,z,w,h,c in [
    (-3.65,2.12,.27,.042,wine),(-3.4,2.107,.78,.08,black),(-3,2.082,1.05,.091,black),
    (-2.42,2.081,1.138,.138,black),(-1.86,2.17,1.09,.121,wine)]],20,glass)
form(J,[(0,y,z,w,h,c) for y,z,w,h,c in [
    (-3.14,1.86,.23,.086,cream),(-2.85,1.644,.556,.248,lemon),(-2.49,1.5,.63,.441,pink),
    (-2.12,1.427,.542,.581,rose),(-1.776,1.47,.448,.52,wine),(-1.417,1.73,.23,.38,navy)]],16)
# Flexible tongue with an adhesive pad.
form([C,C,U,U,U,U],[(0,-2.51,2.085,.2,.08,wine),(0,-2.99,2.09,.177,.098,pink),
        (0,-3.026,2.09,.138,.09,lemon),(0,-3.12,2.086,.278,.134,pink),
        (0,-3.242,2.07,.293,.167,lemon),(0,-3.32,2.072,.099,.056,cream)],12,pith)
# Towering casque with a forked crest.
form(C,[(0,-2.16,2.83,.99,.67,jade),(0,-2.1,3.26,.92,.64,sea),
        (0,-2.01,3.54,.74,.45,lime),(0,-1.95,3.64,.57,.4,lemon)],20,axis='z')
form(C,[(0,-1.98,3.41,.64,.457,navy),(0,-1.9,3.76,.53,.341,rose)],16,('BRK_head_stub',satin),'z')
crown=('BRK_head_tip',satin)
flow(C,[(0,-1.93,3.544,.59,.418,wine),(0,-1.856,3.97,.672,.421,pink),
        (0,-1.59,4.34,.461,.294,rose),(0,-1.18,4.696,.243,.144,pink),(0,-.79,4.89,.023,.011,cream)],18,crown)
for s,l in sides:
    e='Gaze'+l
    d=V((s*.737,-.676,.02)).normalized()
    u=d.cross(Z).normalized()
    def gaze(i,r,a):
        dist,w,c=r
        return K.B[e][0]+d*dist+(u*cos(a)+d.cross(u)*sin(a))*w,c
    weave(hide,e,[(-.35,.317,sea),(.04,.611,sea),(.26,.577,jade),(.37,.53,lime),(.427,.49,jade),
               (.494,.449,sea),(.52,.411,mint),(.545,.393,jade),(.562,.362,navy),(.604,.34,navy),(.621,.24,sea)],24,gaze)
    weave(glow,e,[(.59,.292,lemon),(.65,.243,cream),(.67,.16,lemon)],20,gaze)
    weave(glass,e,[(.62,.128,black),(.704,.102,black),(.746,.013,navy)],18,gaze)
    b='Leaf'+l
    flow(b,[(s*.77,-1.14,1.59,.48,.47,jade),(s*1.39,-.91,1.88,.436,.44,lime),
            (s*1.54,-.73,2.021,.342,.334,sea)],14,('BRK_arms_stub'+l,satin),Y)
    flow(b,[(s*1.356,-.93,1.88,.401,.397,jade),(s*1.717,-.578,2.264,.591,.262,lemon),
            (s*1.951,-.18,2.75,.491,.207,pink),(s*1.983,.27,3.09,.23,.108,rose),
            (s*1.937,.69,3.21,.018,.012,pink)],14,('BRK_arms_tip'+l,satin),Y)
    for a,y,f in [('Hand',-1,-1),('Foot',1.23,1)]:
        b=a+l
        flow([H,H,b,b,b,b,b,'Pad'+b],[(s*x,y+f*v,z,w,h,c) for x,v,z,w,h,c in [
            (.25,.103,1.53,.164,.183,sea),(.843,-.103,1.511,.514,.46,jade),(1.31,-.49,1.273,.44,.41,lime),
            (1.55,-.593,1.094,.365,.353,jade),(1.707,-.398,.852,.32,.31,sea),
            (1.76,-.166,.697,.284,.26,jade),(1.8,.225,.322,.216,.187,aqua),
            (1.83,.277,.168,.214,.171,lime)]],14,width=Y)
        for j in [-1,1]:
            flow('Pad'+b,[(s*x,y+f*v,z,w,h,c) for x,v,z,w,h,c in [
                (1.807,.217,.215,.174,.146,jade),(1.847+j*.196,.397,.162,.184,.127,lime),
                (1.839+j*.303,.654,.143,.141,.118,aqua),(1.768+j*.229,.848,.111,.115,.084,sea),
                (1.688+j*.154,.886,.041,.04,.025,cream)]],10)
# A muscular coil, not a flat spiral decal.
form(T,[(0,1.98,1.994,.379,.446,sea),(0,2.33,2.137,.381,.407,lime),(0,2.602,2.27,.24,.235,jade)],16,('BRK_tail_stub',satin))
coil=[]
for i in range(49):
    t=i/48
    a=-1.09+t*8.59
    r=1.461-1.307*t
    w=.426-.336*t
    coil.append((0,3.74+r*sin(a),1.738+r*cos(a),w,w,mix(mix(navy,aqua,.54+.45*cos(7*a)),lemon,max(.0,cos(7*a+.4))**6)))
# Nest the first ring inside the socket in the full range of tail pitch.
coil[:1]=[(0,2.294,2.138,.31,.316,sea),(0,2.495,2.284,.438,.453,jade)]
flow('Curl',coil,16,('BRK_tail_tip',scales))
# Thick, overlapping terminal scales clasp a fluted fracture. A small
# wedge of pith is left between them after the coil is shed.
def collar(i,row,a):
    y,z,w,c=row
    r=w*(1+.057*cos(8*a))
    return (r*cos(a),y-.445*r*sin(a)+.064*sin(5*a),z+.899*r*sin(a)),mix(c,navy,.21*(1+cos(8*a)))
weave(shine,T,[(1.642,1.846,.526,sea),(1.998,1.973,.587,jade),(2.293,2.123,.547,aqua),
               (2.474,2.215,.513,lemon),(2.51,2.233,.436,sea),(2.429,2.187,.309,navy)],32,collar)
flow(T,[(0,2.458,2.221,.17,.169,wine),(0,2.573,2.264,.141,.119,rose),
        (0,2.659,2.292,.076,.068,cream)],11,shine)

# Serrated sails fold over one another down the thoracic ridge.
for i,(y,z,h) in enumerate([(-.99,3,.43),(-.67,3.28,.565),(-.331,3.417,.694),(.026,3.53,.78),
                            (.41,3.46,.724),(.79,3.31,.635),(1.11,3,.49),(1.436,2.743,.39),(1.76,2.5,.312)]):
    flow(spine(y),[(0,y-.068,z-.239,.145,.219,navy),(0,y+.031,z+.054,.124,.253,sea),
        (0,y+.14,z+h*.55,.081,.191,aqua),(0,y+.31,z+h*.84,.045,.113,lemon),
        (0,y+.49,z+h,.009,.013,cream)],10,shine)
# The bud opens into a three-pointed orchid. The central anther is emissive.
flow(C,[(0,-2.51,3.465,.132,.08,rose),(0,-2.295,3.878,.209,.176,pink),
    (0,-2.243,4.113,.16,.135,lemon),(0,-2.153,4.336,.072,.039,cream)],
    10,('BRK_head_tip',vent))
for s,l in sides:
    flow(C,[(s*x,y,z,w,h,c) for x,y,z,w,h,c in [
        (.244,-1.972,3.606,.201,.238,wine),(.652,-1.914,3.865,.308,.299,rose),
        (1.01,-1.862,4.241,.25,.348,pink),(1.14,-1.882,4.58,.158,.253,lemon),
        (1.043,-2.037,4.91,.028,.021,cream)]],14,crown,Y)
    flow(C,[(s*x,y,z,w,h,c) for x,y,z,w,h,c in [
        (.18,-2.45,3.432,.073,.087,jade),(.41,-2.514,3.86,.147,.13,rose),
        (.69,-2.337,4.073,.13,.142,pink),(.85,-2.148,4.481,.022,.014,cream)]],9,crown)
    # Fixed scutes over the independently swivelling eye turrets.
    flow(C,[(s*x,y,z,w,h,c) for x,y,z,w,h,c in [
        (.037,-3.241,2.541,.135,.141,sea),(.44,-3.188,2.765,.173,.162,jade),
        (.843,-3.078,3.065,.196,.151,lime),(1.153,-2.738,3.226,.189,.175,lemon),
        (1.202,-2.287,3.301,.118,.143,jade),(1.068,-1.758,3.45,.02,.023,aqua)]],12,shine,Z)
    flow(C,[(s*x,y,z,w,h,c) for x,y,z,w,h,c in [
        (.31,-3.38,2.382,.14,.077,jade),(.62,-3.293,2.251,.114,.085,lime),
        (1.054,-2.938,2.219,.102,.078,cream),(1.242,-2.463,2.263,.165,.109,lime),
        (1.24,-2.051,2.371,.167,.155,sea),(1.205,-1.78,2.54,.107,.103,mint),
        (1.201,-1.477,2.62,.009,.011,aqua)]],11,shine,Z)
    flow(C,[(s*.361,-3.405,2.495,.077,.054,navy),(s*.461,-3.347,2.558,.103,.078,black),
            (s*.517,-3.285,2.567,.039,.037,lime)],9,glass,Z)
    # Fold at the corner of the mouth stretches across an open jaw.
    form([J,J,C,C],[(s*.743,-2.164,1.837,.182,.352,wine),(s*.718,-2.307,2,.163,.427,rose),
        (s*.717,-2.267,2.11,.148,.454,pink),(s*.685,-2.241,2.39,.146,.394,wine)],10,axis='z')
    b='Leaf'+l
    key=('BRK_arms_tip'+l,satin)
    for j in [-1,1]:
        flow(b,[(s*x,y+j*d,z,w,h,c) for x,y,d,z,w,h,c in [
            (1.331,-.857,.24,1.905,.225,.213,navy),(1.721,-.603,.57,2.271,.227,.16,sea),
            (1.964,-.238,.55,2.731,.15,.123,aqua),(2.109,.139,.44,3.022,.074,.072,lemon),
            (2.043,.508,.276,3.192,.012,.01,cream)]],9,key,Y)
    flow(b,[(s*x,y,z,w,h,c) for x,y,z,w,h,c in [
        (1.512,-1.04,1.922,.158,.085,rose),(1.967,-.702,2.144,.116,.094,pink),
        (2.141,-.336,2.625,.097,.089,lemon),(2.116,.054,2.984,.023,.02,cream)]],10,key,Y)
    for a,y,f in [('Hand',-1,-1),('Foot',1.23,1)]:
        b=a+l
        for j in range(3):
            flow(b,[(s*x,y+f*v+f*.151*j,z-.13*j,w,h,c) for x,v,z,w,h,c in [
                (1.432,-.585,1.29,.228,.146,navy),(1.79,-.474,1.232,.165,.17,jade),
                (1.955,-.359,1.215,.127,.114,aqua),(2.094,-.19,1.182,.013,.016,lemon)]],10,shine,Z)
        for j in [-1,1]:
            flow('Pad'+b,[(s*x,y+f*v,z,w,h,c) for x,v,z,w,h,c in [
                (1.814+j*.216,.388,.206,.092,.095,sea),(1.822+j*.475,.508,.164,.115,.082,jade),
                (1.75+j*.556,.72,.109,.08,.069,lime),(1.661+j*.491,.827,.036,.016,.014,cream)]],10,shine)
    for i in range(5):
        y=-.68+.431*i
        z=2.388+.155*sin(3.91*y)
        x=[1.023,1.021,.949,.834,.747][i]
        flow(spine(y),[(s*(x+v),y+u,z+d,w,h,c) for v,u,d,w,h,c in [
            (-.13,-.165,-.198,.147,.17,sea),(.022,-.038,.006,.16,.123,jade),
            (.078,.127,.164,.116,.089,lime),(.048,.344,.236,.011,.012,cream)]],9,shine,Y)

# Papery dewlap folds, broken rows of pearl scales under the flank
# line, and a raked nasal ridge give a different texture to each plane.
for s,l in sides:
    flow(C,[(s*x,y,z,w,h,c) for x,y,z,w,h,c in [
        (.237,-3.616,2.29,.084,.061,cream),(.531,-3.399,2.412,.109,.081,lemon),
        (.694,-3.169,2.545,.09,.082,jade),(.831,-3.021,2.584,.029,.024,sea)]],8,shine,Z)
    flow(C,[(s*x,y,z,w,h,c) for x,y,z,w,h,c in [
        (.17,-2.521,3.073,.114,.147,jade),(.392,-2.601,3.228,.123,.122,aqua),
        (.781,-2.463,3.341,.114,.119,lime),(1.009,-2.128,3.532,.032,.018,lemon)]],9,shine,Z)
    for j in range(0 if s==1 else 1,3):
        x=.131*j
        flow(J,[(s*x,-3.193+.053*j,1.902,.058,.073,lemon),
            (s*x,-2.873+.043*j,1.372+.046*j,.072,.098,rose),
            (s*x,-2.271, .921+.063*j,.092,.105,pink),
            (s*x,-1.994, .869+.072*j,.038,.048,lemon),
            (s*x,-1.78,1.116+.056*j,.028,.029,navy)],9,shine)
    for j in range(4,12):
        y=-1.023+.213*j
        z=1.968-.144*sin(y*6)
        for a,b in zip(barrel,barrel[1:]):
            if a[0]<=y<=b[0]:
                v=(y-a[0])/(b[0]-a[0])
                _,zc,w,h=[r+(q-r)*v for r,q in zip(a,b)]
                x=w*sqrt(1-((z-zc)/h)**2)
        r=.092+.019*sin(j*2)
        form(spine(y),[(s*(x-.102),y,z,r*.81,r*.69,navy),
            (s*(x+.021),y,z,r,r*.89,sea),(s*(x+.056),y,z,r*.74,r*.69,cream if j%3==1 else mint),
            (s*(x+.071),y+.017,z+.017,r*.33,r*.29,lemon if j%3==1 else aqua)],8,shine,'x')
# Bracts overlap the fracture shoulder; leave a fluted rim on the core.
for s,l in sides:
    b='Leaf'+l
    flow(b,[(s*x,y,z,w,h,c) for x,y,z,w,h,c in [
        (.701,-1.04,1.66,.264,.235,sea),(1.179,-.963,1.783,.482,.489,jade),
        (1.347,-.891,1.873,.51,.482,aqua),(1.391,-.847,1.927,.482,.47,lemon),
        (1.399,-.839,1.935,.39,.369,navy)]],16,shine,Y)
    flow(b,[(s*1.396,-.858,1.898,.22,.23,wine),(s*1.556,-.726,2.039,.186,.14,rose),
            (s*1.633,-.694,2.11,.076,.047,cream)],10,shine,Y)
for key,(vs,fs,cs,ws) in batch.items():
    for i,b in enumerate(ws):
        if isinstance(b,str) and b.startswith('Leaf'):
            x,y,z=vs[i]
            vs[i]=(x,y+.253,z+.32)
for name in dict.fromkeys(k[0] for k in batch):mesh(name)

def pose(k,t):
    def pulse(v,c,l,r):
        return K.seg(v,c-l,c)*(1-K.seg(v,c,c+r))
    def beat(key,c,l,r):
        return pulse(t,c,l,r) if k==key else 0
    u=5.6*t if k=='nectar' else -1
    sit=pulse(u,.86,.81,.64)
    draw=pulse(u,1.412,.47,.194)
    snap=pulse(u,1.673,.146,.314)
    lock=K.seg(u,1.52,1.634)*(1-K.seg(u,2.388,2.532))
    coil=pulse(u,2.537,.233,.199)
    pop=pulse(u,2.782,.168,.45)
    tired=pulse(u,3.855,.881,1.546)
    cast=K.seg(u,1.6,1.8)*(1-K.seg(u,1.976,2.411))
    jaw=K.seg(u,1.003,1.51)*(1-K.seg(u,2.4,2.58))
    roar=beat('roar',.415,.341,.521)
    stun=beat('flinch',.216,.19,.623)
    prone=K.seg(t,.05,.361)*(1 if k=='dead' else 1-K.seg(t,.66,.976)) if k in ('dead','topple') else 0
    rear=beat('smash',.306,.271,.149)
    slam=beat('smash',.458,.142,.461)
    feint=beat('swipe',.237,.203,.165)
    bite=beat('swipe',.431,.158,.385)
    run=1 if k=='run' else .63 if k=='walk' else beat('rush',.51,.423,.414)
    f=t*tau*(5 if k=='rush' else 2 if k=='nectar' else 1)
    breath=sin(f)*(1 if k=='idle' else .28)*(1-prone)
    bob=cos(f*2)*run
    roll=sin(f)*run
    bow=1.51*breath+8*sit-6*draw+2*snap+4*coil-4*pop+7*tired-7*roar-6*stun+8*prone-13*rear+8*slam-4*feint+4*bite+2*run+1.7*bob
    tilt=-2*breath-6*sit-8*draw+5*coil-6*pop+2*tired-12*roar-6*stun+1*prone-6*rear+4*slam-7*feint+4*bite-run
    aim=1.8*breath+6*stun+7*prone+13*feint-6*bite+3*roll
    p={'root':(0,-10.232*cast,-.89*cast),
       B:[(X,bow),(Z,3*roll)],
       C:[(X,tilt*(1-lock)-bow*lock),(Y,(-5*sit+4*draw+6*stun+6*prone+4*feint)*(1-lock)),(Z,aim*(1-lock))],
       J:[(X,25*jaw+11*pop+23*roar+7*stun+11*rear+18*feint+13*pulse(u,3.694,.66,1.31)+2+1.5*breath)],
       T:[(X,3*sin(f-.77)+7*sit-5*draw+6*snap-5*coil+8*pop-5*tired+8*roar-3*prone-6*rear+8*slam+3*bob),
          (Z,4*cos(f-.44)+6*stun-6*feint-5*roll)],
       'Curl':[(X,7*sin(f-1.33)+14*sit-9*draw+14*snap+8*coil-13*pop-9*tired+11*roar-6*prone-9*rear+9*slam),
               (Z,6*sin(f-1.27)-5*roll)]}
    for s,l in sides:
        focus=K.seg(u,.186,.913)*(1-K.seg(u,2.594,3.51))
        p['Gaze'+l]=[(Z,-s*(17*focus+(1-focus)*(12*sin(f*s+1)+6*cos(2*f+s)))) ,(X,(1-focus)*7*sin(f+s))]
        lag=pulse(u-.069*s,1.366,.785,.506)
        p['Leaf'+l]=[(Y,s*(4*sin(f-.48)-7*sit+21*lag-7*snap+15*pop-7*tired+14*roar-14*prone+12*rear-7*slam)),
                      (Z,s*(-9*lag+6*coil+7*tired+6*stun+7*prone+7*run))]
        for a,d in [('Hand',1),('Foot',-1)]:
            phase=f+s*d*pi/2
            stride=run*sin(phase)
            lift=run*max(0,cos(phase))
            # Keep each opposed toe level during the weight-bearing phase.
            swing=12*stride
            dy=-d*.245*sin(swing*pi/180)+1.206*(1-cos(swing*pi/180))
            rise=15*lift-52.6*dy
            p[a+l]=[(X,swing),(Y,-s*rise)]
            p['Pad'+a+l]=[(Y,s*rise),(X,-swing)]
    return p
for name,length in dict(idle=3,walk=1,run=.7,swipe=1.52,smash=2,rush=3.25,
                        roar=1.75,flinch=1.5,topple=3,dead=4.6,nectar=5.6).items():
    K.key_action(name,length,lambda t:pose(name,t),root_bone=U)
K.export(str(Path(__file__).resolve().parents[2]/'assets/monsters/PrismChameleon.glb'))
