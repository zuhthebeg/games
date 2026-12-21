"""HourglassCamel, Q60. Sculpted double salt sails, kneeling IK, pendulum brush.
-Y becomes +Z. Breaks: forehead salt crescent, scapular vanes, brush.
Run in bpy from monster-kit. Vertex skinning utilities shared with chameleon.py.
"""
from math import pi,tau,sin,cos,sqrt,atan2,acos,hypot,degrees
from pathlib import Path
import bpy
import bmesh
from mathutils import Vector as V
import kit as K
from kit import X,Y,Z
K.reset(34971)
bpy.data.objects.remove(K.state['mbo'],do_unlink=True)
sides=[(-1,'L'),(1,'R')]
H,N,U,C,J,T,P='Hips','Withers','Nape','Skull','Lip','Hemp','Brush'
K.bone(H,(0,0,2),(0,0,3))
K.bone(N,(0,-1,2.59),(0,-2.1,3.17),H)
K.bone(U,(0,-2.1,3.17),(0,-2.19,4.58),N)
K.bone(C,(0,-2.19,4.58),(0,-3.33,4.34),U)
K.bone(J,(0,-2.45,4.37),(0,-3.38,4.02),C)
K.bone(T,(0,1.86,2.85),(0,2.6,2.08),H)
K.bone(P,(0,2.6,2.08),(0,2.84,1.3),T)
legs=[('Knee',-1,-1.35,-1.16),('Hock',1.14,1.73,1.42)]
for s,l in sides:
    K.bone('Ruff'+l,(s*.34,-2.29,2.96),(s*.53,-2.44,1.913),N)
    K.bone('Ear'+l,(s*.44,-2.19,4.81),(s*.94,-1.88,5.21),C)
    K.bone('Vane'+l,(s*.83,-.96,2.91),(s*1.69,-.81,3.81),H)
    K.bone('Sail'+l,(0,s*.89,3.32),(0,s*.93,4.59),H)
    for leg,a,b,c in legs:
        x=s*.71
        K.bone(leg+l,(x,a,2.48),(x,b,1.34),H)
        K.bone('Low'+leg+l,(x,b,1.34),(x,c,.35),leg+l)
        K.bone('Pad'+leg+l,(x,c,.35),(x,c-.32,.12),'Low'+leg+l)
def rgb(h):
    if not isinstance(h,str):
        return h
    return V(tuple((v/255)**2.2 for v in bytes.fromhex(h)))

def mix(a,b,t):
    return rgb(a).lerp(rgb(b),max(0,min(1,t)))

scales=K.material('Fleece',(1,1,1),(.017,.007,.003),.53,rough=.66)
vent=K.material('Sunstone',(1,1,1),(.95,.19,.018),.48,rough=.24)
hot=K.material('Salt',(1,1,1),(.19,.84,.94),.54,rough=.21)
eye=K.material('Obsidian',(1,1,1),rough=.19)
satin=K.material('Horn',(1,1,1),(.021,.003,.013),.73,rough=.39)
skin='HourglassCamel'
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
        # across the eyes, lips or toes.
        arm=bpy.data.armatures.new('HourglassCamelRig')
        rig=bpy.data.objects.new('HourglassCamelRig',arm)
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
ink,plum,rust,ochre,flax,ivory='23162b','562333','a2402a','df782d','ffbe62','fff0ce'
oil,teal,foam='0e2433','167675','77f8e5'
# The barrel hangs lower at the brisket and tucks inside the hindquarters.
def robe(i,a,p,c):
    v=sin(a)
    return mix(mix(c,plum,.64*max(0,-v)),flax,max(0,v)*.29)
form(H,[(0,y,z,w,h,c) for y,z,w,h,c in [
    (-1.75,2.53,.38,.57,rust),(-1.44,2.52,.87,.92,rust),(-1,2.53,1.02,1.068,ochre),
    (-.43,2.56,1.12,1.13,ochre),(.25,2.59,1.04,1.02,rust),(.74,2.67,.91,.869,ochre),
    (1.2,2.643,.968,.923,ochre),(1.63,2.599,.89,.796,rust),(1.92,2.57,.6,.627,rust),
    (2.014,2.61,.23,.393,plum)]],24,tint=robe)
flow([H,blend(H,N,.52),N,N,blend(N,U,.37),U,U,blend(U,C,.43),C],[
    (0,-.91,2.56,.77,.916,rust),(0,-1.42,2.44,.78,.87,rust),(0,-1.91,2.54,.72,.79,ochre),
    (0,-2.23,2.89,.642,.681,ochre),(0,-2.32,3.32,.54,.606,ochre),(0,-2.24,3.74,.452,.56,rust),
    (0,-2.08,4.1,.443,.514,rust),(0,-2.04,4.47,.499,.492,ochre),(0,-2.29,4.73,.47,.378,ochre)],20)
# Saddle valley between unequal humps.
for s,l in sides:
    b='Sail'+l
    form([H,blend(H,b,.61),b,b,b,b,b],[(0,s*y,z-(.21 if s==1 else 0)*max(0,z-3.42),w,h,c) for y,z,w,h,c in [
        (.79,3.03,.938,1.031,rust),(.82,3.494,.815,.897,ochre),(.86,3.91,.665,.72,ochre),
        (.91,4.31,.497,.529,flax),(.93,4.61,.281,.26,teal),(.85,4.781,.19,.154,teal),
        (.897,4.98,.083,.082,teal)]],20,axis='z')
# Concave bridge and pendulous lower lip.
form(C,[(0,y,z,w,h,c) for y,z,w,h,c in [
    (-1.83,4.63,.321,.29,plum),(-2.12,4.66,.573,.563,rust),(-2.43,4.6,.638,.623,ochre),
    (-2.71,4.58,.57,.509,ochre),(-2.98,4.485,.412,.369,flax),(-3.19,4.393,.483,.335,flax),
    (-3.428,4.332,.521,.29,plum),(-3.558,4.309,.414,.211,ink),(-3.594,4.31,.212,.148,ink)]],18)
form(J,[(0,y,z,w,h,c) for y,z,w,h,c in [
    (-2.22,4.313,.38,.295,rust),(-2.55,4.227,.512,.318,rust),
    (-2.99,4.058,.382,.211,ochre),(-3.28,3.995,.445,.168,plum),(-3.48,4.011,.358,.103,ink)]],16)
for s,l in sides:
    flow('Ear'+l,[(s*x,y,z,w,h,c) for x,y,z,w,h,c in [
        (.44,-2.19,4.77,.12,.164,rust),(.749,-2.031,4.907,.158,.209,ochre),
        (1.009,-1.88,5.021,.153,.16,flax),(1.234,-1.633,5.168,.023,.034,plum)]],12,width=Y)
    for leg,a,b,c in legs:
        x=s*.71
        A,D,F=leg+l,'Low'+leg+l,'Pad'+leg+l
        form([H,blend(H,A,.38),blend(H,A,.8),A,A,blend(A,D,.12),blend(A,D,.6),D,D,D,blend(D,F,.5),F],
          [(s*v,y,z,w,h,col) for v,y,z,w,h,col in [
            (.56,a,3.32,.24,.329,rust),(.663,a,2.92,.479,.57,ochre),(.71,a,2.48,.493,.593,ochre),
            (.705,(a+b)*.5,1.98,.389,.45,rust),(.74,a*.22+b*.78,1.585,.248,.309,plum),
            (.73,b,1.406,.273,.296,plum),(.72,b,1.261,.276,.264,rust),
            (.71,.839*b+.161*c,1.11,.2,.2,rust),(.71,.466*b+.534*c,.807,.172,.19,plum),
            (.71,c,.491,.229,.228,ink),(.71,c,.355,.272,.296,plum),(.71,c,.21,.316,.327,plum)]],14,axis='z')
        for u in [-1,1]:
            form(F,[(x+u*v,c+y,z,w,h,col) for v,y,z,w,h,col in [
                (.09,.006,.362,.194,.254,rust),(.151,-.105,.275,.232,.462,plum),
                (.196,-.144,.142,.211,.481,ink),(.211,-.15,.028,.187,.454,ink)]],12,axis='z')
flow([H,T,T,T,P],[(0,1.67,2.984,.19,.238,ochre),(0,2.089,2.961,.211,.187,rust),
 (0,2.47,2.618,.134,.144,plum),(0,2.6,2.08,.126,.132,plum),(0,2.68,1.824,.136,.131,plum)],14)
# DETAIL
# Wind-scoured salt terraces: grow each plate out of the one beneath,
# with an overhanging edge and a seam of light under its lip.
for s,l in sides:
    b='Sail'+l
    def table(z,w,h,d,c,k,top):
        def cliff(i,r,a):
            z,w,h,d,c=r
            rift=.038*sin(5*a+s)+.05*sin(3*a)+.027*cos(7*a)
            v=1+.062*sin(7*a)+.055*cos(4*a)
            p=(w*cos(a)*v,s*(d+h*sin(a)*v),z-(.21 if s==1 else 0)*max(0,z-3.42)+rift)
            return p,rgb(c)*(.91+.165*cos(7*a))
        weave(k,b,[(z-.29,w*.84,h*.76,d,oil),(z-.128,w,h,d,c),
             (z-.069,w*.973,h*.968,d,top),(z,w*.926,h*.907,d,top),
             (z+.059,w*.764,h*.751,d,oil)],20,cliff)
    table(3.825,.943,.746,.89,plum,shine,ochre)
    table(4.103,.848,.697,.911,oil,shine,teal)
    table(4.316,.726,.639,.917,teal,glow,ivory)
    table(4.564,.641,.515,.921,oil,shine,teal)
    for j in range(-2,3):
        u=abs(j); x=.199*j
        flow(b,[(x*.781,s*.904,4.184-.14*s,.212,.31,oil),
                (x,s*.931,4.681-.14*s-.074*u,.195,.327,teal),
                (1.22*x,s*(.935-.124*u),5.016-.154*s-.125*u,.146,.21,foam),
                (1.29*x,s*(.695-.111*u),5.508-.154*s-.32*u,.022,.034,ivory)],6,glow)
# Split face, hooded eyes, raised nostrils and beard. The dark cheek
# stripe widens towards the jaw and continues into the throat curls.
for s,l in sides:
    def brush(b,pts,k=hide,n=9,w=X):
        flow(b,[(s*x,y,z,r,h,c) for x,y,z,r,h,c in pts],n,k,w)
    brush(C,[(.394,-2.33,4.86,.128,.176,rust),(.542,-2.494,4.62,.202,.24,plum),
             (.539,-2.513,4.369,.15,.248,ink),(.408,-2.323,4.111,.053,.123,plum)],w=Y)
    for k,x,y,z,w,h,c in [(glass,.535,-2.726,4.679,.245,.177,ink),(pith,.639,-2.817,4.683,.129,.115,flax),
                         (glass,.687,-2.858,4.683,.074,.043,ink),(glow,.706,-2.88,4.723,.028,.026,ivory)]:
        form(C,[(s*(x+a*w),y-a*w*.643,z,v*w,v*h,c) for a,v in [(-.74,.28),(-.28,.944),(0,1),(.24,.721),(.31,.224)]],12,k,'x')
    brush(C,[(.241,-2.994,4.736,.1,.074,flax),(.439,-2.961,4.743,.168,.086,ink),
             (.636,-2.729,4.848,.158,.118,oil),(.809,-2.358,4.978,.089,.061,teal),
             (.693,-2.15,5.091,.015,.02,foam)],shine,11,Z)
    brush(C,[(.172,-3.023,4.658,.044,.047,ivory),(.357,-2.952,4.601,.068,.072,ivory),
             (.6,-2.758,4.464,.072,.084,flax),(.701,-2.449,4.427,.023,.019,rust)],n=9,w=Z)
    brush(C,[(.139,-3.526,4.398,.078,.059,ink),(.284,-3.527,4.482,.079,.069,ink),
             (.421,-3.404,4.52,.046,.054,plum),(.48,-3.327,4.434,.018,.023,ink)],glass,10,Z)
    brush(C,[(.014,-3.524,4.313,.065,.129,rust),(.172,-3.585,4.249,.16,.117,plum),
             (.366,-3.532,4.206,.123,.12,plum),(.482,-3.263,4.211,.064,.092,ink)],n=10,w=Z)
    brush(J,[(.332,-3.152,3.956,.112,.115,ochre),(.425,-3.181,4.148,.091,.079,ivory),
             (.467,-3.211,4.337,.02,.017,flax)],shine)
    brush('Ear'+l,[(.519,-2.207,4.822,.087,.114,plum),(.841,-2.144,4.942,.117,.148,rust),
             (1.104,-1.841,5.081,.033,.066,plum)],w=Y)
    for j in range(4):
        x=.043+.085*j
        brush(J,[(x,-2.97+.103*j,4.128,.133,.156,plum),(x*1.31,-3.045+.113*j,3.858,.106,.16,ink),
                 (x*1.42,-3.009+.117*j,3.679+.08*j,.072,.128,plum),
                 (x*1.55,-3.157+.093*j,3.543+.122*j,.013,.021,ochre)])
    for j in range(4):
        y=-2.194-.035*j
        brush(U,[(.108,y,4.438-.27*j,.19,.211,plum),(.171,y+.192,4.537-.31*j,.197,.292,rust),
                 (.156,y+.43,4.724-.33*j,.148,.183,ochre),(.127,y+.542,4.854-.276*j,.021,.024,flax)])
    # Elongated gorget locks, flowing around the shoulder instead of
    # ending on the join between neck and rib cage.
    for j in range(6):
        a=j*.367
        x,y=.612*sin(a),-2.07-.679*cos(a)
        brush([N,N,blend(N,'Ruff'+l,.62),'Ruff'+l,'Ruff'+l],[(.683*x,y+.149,3.398,.224,.271,ochre),(x,y,2.945,.252,.263,rust),
                 (1.174*x,y-.105,2.491,.221,.253,plum),(1.376*x,y-.121,2.083+.11*j,.19,.212,ink),
                 (1.393*x,y-.281,1.778+.121*j+.156*cos(j*4),.015,.017,flax)])
    for j in range(4):
        x=.146+j*.143
        brush(N,[(x*.614,-2.652+.091*j,3.499,.192,.147,flax),
                 (x,-2.816+.101*j,3.063,.161,.164,ochre),(x*1.272,-2.97+.122*j,2.776,.139,.143,rust),
                 (x*1.369,-2.979+.133*j,2.221+.093*j+.112*cos(j*3),.017,.025,flax)])
    # Scalloped fleece at the hip, folds over knee caps and nail sheaths.
    for j in range(7):
        y=.187+.256*j
        x=[.947,.923,.881,.942,1.036,1.039,.881][j]
        z=2.713+.17*sin(.91*j)
        brush(H,[(x-.279,y,z+.645,.183,.215,rust),(x,y,z+.26,.194,.246,ochre),
            (x+.099,y+.117,z-.154,.176,.216,rust),(x+.127,y+.294,z-.563+.112*cos(3*j),.019,.012,plum)])
    for leg,a,b,c in legs:
        A,D,F=leg+l,'Low'+leg+l,'Pad'+leg+l
        for j in range(3):
            y=a+.219*(j-1)
            brush(A,[(.951,y,2.763,.178,.238,rust),(1.064,y,2.384,.189,.2,ochre),
                     (1.073,y+.331*(b-a),2.024,.109,.177,flax),(1.092,y+.539*(b-a),1.683+.115*j,.022,.021,rust)])
        for j in [-1,1]:
            x=.71+.187*j
            brush(F,[(x,c-.369,.209,.165,.067,plum),(x,c-.544,.154,.148,.097,oil),
                     (x,c-.614,.097,.109,.061,teal),(x,c-.631,.051,.083,.016,ink)],shine)
        form(D,[(s*.71,b+(c-b)*v,z,w,h,col) for v,z,w,h,col in [
            (.14,1.217,.221,.232,ink),(.21,1.144,.248,.241,ochre),(.26,1.089,.236,.23,flax),
            (.32,1.03,.21,.201,plum),(.43,.92,.174,.173,ink)]],10,shine,'z')
    # Forward arch of the salt crown and fans above the scapulae.
    brush(C,[(.127,-2.533,4.996,.19,.214,ink),(.279,-2.577,5.203,.199,.217,teal),
             (.379,-2.589,5.321,.17,.154,flax)],('BRK_head_stub',satin),10,Y)
    brush(C,[(.294,-2.594,5.194,.173,.169,oil),(.526,-2.594,5.379,.178,.197,teal),
             (.727,-2.622,5.672,.137,.148,foam),(.774,-2.823,5.97,.079,.071,ivory),
             (.697,-3.016,6.099,.014,.011,flax)],('BRK_head_tip',satin),8,Y)
    b='Vane'+l
    brush(b,[(.783,-1.065,2.772,.419,.491,plum),(1.149,-.963,3.025,.494,.403,oil),
        (1.301,-.931,3.085,.46,.38,ochre),(1.373,-.913,3.123,.408,.351,teal)],('BRK_arms_stub'+l,satin),12,Y)
    for j in range(-1,2):
        h=abs(j)
        brush(b,[(1.15,-.942+j*.256,3.012,.226,.239,oil),(1.551,-.861+j*.336,3.221,.221,.247,teal),
                 (1.933-.213*h,-.743+j*.491,3.511-.142*h,.183,.19,foam),
                 (2.319-.313*h,-.484+j*.647,4.226-.591*h+.246*j,.016,.017,ivory)],('BRK_arms_tip'+l,satin),7,Y)
form(C,[(0,y,z,w,h,c) for y,z,w,h,c in [
    (-2.471,5.209,.226,.241,oil),(-2.68,5.169,.284,.243,teal),(-2.794,5.086,.157,.171,foam),
    (-2.94,4.902,.044,.047,ivory)]],8,glow)
flow(P,[(0,2.57,2.194,.144,.181,oil),(0,2.664,1.88,.196,.177,ochre),
        (0,2.74,1.75,.206,.181,teal)],10,('BRK_tail_stub',satin))
for i in range(7):
    a=tau*i/7
    flow(P,[(0,2.681,1.907,.126,.131,oil),(.149*cos(a),2.79+.125*sin(a),1.638,.183,.187,teal),
           (.237*cos(a),2.954+.211*sin(a),1.296,.131,.149,ink),
           (.31*cos(a),2.998+.341*sin(a),.786+.155*cos(2*a),.018,.016,foam)],8,('BRK_tail_tip',scales))
# Basalt cups flank the broken cores. These unbroken edges stay dark
# even when the fracture material swaps to incandescent salt.
for s,l in sides:
    b='Vane'+l
    def bezel(i,row,a):
        x,r,c=row
        x+=.072*sin(7*a)+.024*cos(3*a)
        return (s*x,-.929+r*cos(a),3.035+.857*r*sin(a)+.39*(x-1.22)),rgb(c)*(.83+.15*cos(7*a))
    weave(shine,b,[(.938,.47,ink),(1.209,.599,plum),(1.339,.512,flax),
                   (1.42,.469,teal),(1.433,.358,oil),(1.286,.335,ink)],21,bezel)
    for j in range(-1,2):
        flow(b,[(s*1.306,-.933+j*.182,3.011,.126,.178,ink),
                (s*1.39,-.933+j*.186,3.104,.094,.119,teal),
                (s*(1.563-.081*abs(j)),-.933+j*.211,3.194,.023,.033,foam)],6,shine,Y)
    flow(C,[(s*.135,-2.61,5.068,.19,.154,ink),(s*.269,-2.605,5.154,.237,.209,ochre),
            (s*.32,-2.608,5.243,.198,.184,teal),(s*.331,-2.61,5.266,.153,.138,oil)],9,shine,Y)
    # High-contrast curved nose markings and a sideburn swept back into the ear.
    brush(C,[(.31,-2.976,4.563,.043,.061,oil),(.39,-2.933,4.519,.064,.086,teal),
             (.58,-2.689,4.356,.066,.068,oil),(.68,-2.411,4.226,.016,.016,ink)],shine,10,Z)
    for j in range(3):
        brush(C,[(.523,-2.539,4.669-.106*j,.103,.102,plum),
                 (.632,-2.302,4.769-.131*j,.116,.149,rust),(.711,-2.049,4.83-.163*j,.021,.026,flax)],n=9)
    for j in range(4):
        x=.139+.174*j
        y=1.926-.049*j*j
        brush(H,[(x,y-.087,2.969,.192,.156,rust),(x*1.18,y+.024,2.651,.176,.197,ochre),
                 (x*1.24,y+.064,2.267,.146,.123,rust),(x*1.296,y+.133,1.937+.081*sin(j*4),.024,.026,plum)])
    for j in range(3):
        brush(P,[(.025,2.651+.034*j,1.938,.108,.132,oil),(.166,2.602+.106*j,1.796,.078,.097,teal),
                 (.217,2.57+.142*j,1.671+.044*j,.017,.019,foam)],shine)
# Comb the rump towards the tail root. Narrow locks overlap the smoother
# mantle; hollows in the lower seam let the haunches swing clear.
for s,l in sides:
    for j in range(5):
        a=j*.261
        x,y=.91*sin(a),1.133+.855*cos(a)
        brush(H,[(x*.67,y-.259,3.316,.149,.241,rust),(x*.93,y-.019,3.09,.186,.238,ochre),
                 (x*1.16,y+.06,2.881,.139,.146,flax),(x*1.3,y+.131,2.5+.17*sin(3.9*j),.016,.018,rust)])
    for j in range(5):
        x,y=.663*sin(.385*j),-2.163-.679*cos(.385*j)
        brush([U,blend(U,N,.41),N,N],[(x*.494,y+.246,3.821,.119,.174,rust),
              (x*.883,y+.067,3.469,.171,.206,ochre),(x*1.08,y-.092,3.171,.132,.137,flax),
              (x*1.29,y-.123,2.887+.081*sin(j*4),.01,.018,ochre)])
    for j in range(3):
        x,y=.789+.162*j,-1.773+.249*j
        brush(N,[(x*.51,y+.08,3.238,.237,.176,rust),
              (x*.83,y,2.932,.211,.226,ochre),(x,y-.06,2.684,.122,.199,flax),
              (x*1.09,y+.07,2.341-.149*j,.016,.019,rust)])
for name in dict.fromkeys(k[0] for k in batch):mesh(name)
def pose(k,t):
    def beat(name,c,a,b):
        v=t*6 if name=='hourglass' else t
        return K.seg(v,c-a,c)*(1-K.seg(v,c,c+b)) if name==k else 0
    def hour(*args):return beat('hourglass',*args)
    store=hour(1.398,1.34,.272)
    venting=hour(1.782,.255,.533)
    back=hour(2.752,.652,.321)
    stamp=hour(3.106,.279,.637)
    low=hour(4.234,.884,1.686)
    roar=beat('roar',.402,.382,.454)
    recoil=beat('flinch',.187,.164,.601)
    prone=K.seg(t,.036,.397)*(1 if k=='dead' else 1-K.seg(t,.639,.991)) if k in ('dead','topple') else 0
    turn=beat('swipe',.234,.212,.159)
    nip=beat('swipe',.394,.131,.456)
    rear=beat('smash',.289,.281,.157)
    slam=beat('smash',.46,.145,.404)
    run=1 if k=='run' else .65 if k=='walk' else beat('rush',.516,.366,.419)
    f=t*tau*(5 if k=='rush' else 2 if k=='hourglass' else 1)
    breath=sin(f)*(1 if k=='idle' else .32)*(1-prone)
    drop=(.017+.015*breath+.475*store+.244*venting+.116*back+.627*stamp+.494*low
          +.158*roar+.295*recoil+1.016*prone+.31*nip+.485*slam+.148*turn+run*(.207+.088*cos(2*f)))
    nod=1.31*breath+13*store-9*venting-5*back+12*stamp+15*low-11*roar-8*recoil+18*prone-5*turn+16*nip-11*rear+18*slam+run*(7+3*cos(2*f))
    pitch=4*store+10*venting-6*back+7*stamp+5*low-6*roar+3*recoil+9*prone+3*turn+6*nip-3*rear+7*slam+4*run
    p={'root':(0,0,-drop),
       N:[(X,nod),(Z,6*turn-4*nip+4*prone+run*2*sin(f))],
       U:[(X,pitch-.49*nod),(Y,-6*turn+4*nip+7*recoil+5*prone)],
       C:[(X,-1.8*breath-8*store+5*venting+9*stamp+8*low+6*roar-4*recoil+12*prone+8*slam+7*run),
          (Z,11*turn-12*nip-8*prone+4*recoil+2*breath)],
       J:[(X,1.4+.97*breath+14*venting+4*back+12*stamp+6*low+22*roar+6*recoil+16*turn+10*rear)],
       T:[(X,4*cos(f)+9*store+29*venting+12*back+12*stamp+9*low+19*roar+25*prone+18*run+21*rear),
          (Y,8*sin(f-.34)-11*recoil-9*nip)],
       P:[(X,5*cos(f-.673)+19*hour(1.911,.271,.623)+16*prone+11*run+22*slam),
          (Y,11*sin(f-.937)+9*low+13*recoil+16*prone-9*turn)]}
    for s,l in sides:
        p['Vane'+l]=[(Y,s*(2.2*sin(f-.34)-14*store+6*venting-33*back+32*stamp+9*low-14*roar+21*prone-12*rear+14*slam+4*run)),
                      (Z,s*(-8*back+11*stamp-13*prone+9*run))]
        p['Sail'+l]=[(X,-s*(1.1*sin(f-.46*s)+2*store-6*venting-4*stamp-4*prone-2*run)),
                      (Y,s*(3*back+11*stamp+4*prone+run*2*cos(f)))]
        p['Ruff'+l]=[(X,2.7*sin(f-.81)+9*hour(1.892,.307,.504)-7*hour(3.25,.222,.49)+12*prone+9*slam+8*run*sin(f-.74)),(Y,-s*(2.6+6*stamp+6*venting+7*roar))]
        p['Ear'+l]=[(Z,s*(7*sin(f-.74*s)-18*store+19*venting+14*stamp+11*low+13*recoil-12*rear+17*run+13*prone)),
                     (Y,s*(6*cos(f-.62*s)+18*low-14*roar+11*slam))]
        # Analytic two-link IK in the sagittal plane. Bend the carpus
        # forward and the hock backward; pads counter-rotate on landing.
        for leg,a,b,c in legs:
            sign=-1 if a<0 else 1
            phase=f+(.65 if sign<0 else 0)+(pi if s<0 else 0)
            stride=.61*run*sin(phase)
            lift=.372*run*max(0,cos(phase))
            if a<0:lift+=.572*rear+.363*back+.261*turn*(s>0)
            A,B=hypot(b-a,1.14),hypot(c-b,.99)
            y,z=c-a+stride,2.13-drop-lift
            d=hypot(y,z)
            assert abs(A-B)<d<A+B,(k,t,leg,d)
            thigh=atan2(y,z)+sign*acos((A*A+d*d-B*B)/(2*A*d))
            shin=atan2(y-A*sin(thigh),z-A*cos(thigh))
            r=degrees(thigh-atan2(b-a,1.14))
            u=degrees(shin-atan2(c-b,.99))
            p[leg+l]=[(X,r)]
            p['Low'+leg+l]=[(X,u-r)]
            p['Pad'+leg+l]=[(X,-u)]
    return p
for name,length in dict(idle=3,walk=1,run=.7,swipe=1.52,smash=2,rush=3.25,
                        roar=1.75,flinch=1.5,topple=3,dead=4.6,hourglass=6).items():
    K.key_action(name,length,lambda t:pose(name,t))
K.export(str(Path(__file__).resolve().parents[2]/'assets/monsters/HourglassCamel.glb'))
