"""PrismVeil, the walking sundog of the high passes. Faces -Y (+Z in game).
Height 5.21, sole .024. prism (5.45 s) fixes both turrets, braces the
forearms and fires at 1.75. The independent rear lens flashes at 2.75.
dimmed omits that beat after the coil cracks. The other clips are the
standard idle, walk, run, swipe, smash, rush, roar, flinch, topple, dead.
BRK_head: sun visor. BRK_arms: paired prisms. BRK_tail: coil lens.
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
H,B,N,J,T,U='Hips','Breast','Skull','Jaw','Tail','Spiral'
K.bone(H,(0,0,1.58),(0,1.31,1.43))
K.bone(B,(0,0,1.82),(0,-1.56,2.19),H)
K.bone(N,(0,-1.56,2.19),(0,-3.62,1.93),B)
K.bone(J,(0,-1.95,1.83),(0,-3.46,1.53),N)
K.bone(T,(0,1.95,1.24),(0,3.47,.76),H)
K.bone(U,(0,3.47,.76),(0,4.69,1.31),T)
for s,l in sides:
    K.bone('Upper'+l,(s*.83,-1.18,1.92),(s*2.02,-.45,1.31),B)
    K.bone('Fore'+l,(s*2.02,-.45,1.31),(s*2.29,-1.96,.46),'Upper'+l)
    K.bone('Palm'+l,(s*2.29,-1.96,.46),(s*2.38,-2.69,.16),'Fore'+l)
    K.bone('Haunch'+l,(s*.74,1.63,1.45),(s*1.72,.96,1.05),H)
    K.bone('Shin'+l,(s*1.72,.96,1.05),(s*2.13,2.12,.35),'Haunch'+l)
    K.bone('Paw'+l,(s*2.13,2.12,.35),(s*2.39,1.51,.16),'Shin'+l)
    K.bone('Turret'+l,(s*.966,-2.738,2.596),(s*1.34,-3.14,2.65),N)
# Surface painter. Each ring can have a different frame, pigment and weight.
def rgb(h):
    if not isinstance(h,str):
        return h
    return V(tuple((v/255)**2.2 for v in bytes.fromhex(h)))

def mix(a,b,t):
    return rgb(a).lerp(rgb(b),max(0,min(1,t)))

scales=K.material('Granules',(1,1,1),(.008,.004,.014),1,rough=.63)
metal=K.material('Chitin',(1,1,1),(.033,.008,.002),1,rough=.38,metal=.45)
hot=K.material('Opaline',(1,1,1),(.21,.48,.085),.57,rough=.19,metal=.18)
eye=K.material('Glass',(1,1,1),rough=.17)
flesh=K.material('Dewlap',(1,1,1),(.11,.008,.005),.55,rough=.43)
skin='PrismVeil'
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
        p.use_smooth=slots[ids[j]][0]!=hot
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
        # across the folds, claws or adjacent locks.
        arm=bpy.data.armatures.new('PrismVeilRig')
        rig=bpy.data.objects.new('PrismVeilRig',arm)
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

ink,night,sea,leaf,lime,cream='0c1024','0a2643','056a7f','31b589','c9e857','fff2ba'
wine,ruby,rose,sun,gold='400d37','ad2058','ff5660','ff8626','ffd83f'
violet,indigo,ice='8a53a3','383979','9fffff'
wet,shell,shine,sense=(skin,scales),(skin,metal),(skin,hot),(skin,flesh)
def drop(b,xyz,size,c,key=wet,n=14):
    x,y,z=xyz
    a,d,h=size
    form(b,[(x,y,z+h*sin(t),a*cos(t),d*cos(t),c) for t in [-1.53,-1.06,-.56,0,.56,1.06,1.53]],n,key,'z')

spine=[(0,-2.08,2.15,.69,.74,leaf),(0,-1.42,2.09,1.14,1.17,leaf),
       (0,-.84,2.05,1.26,1.46,leaf),(0,-.23,2.021,1.32,1.57,leaf),
       (0,.46,1.98,1.29,1.52,leaf),(0,1.12,1.83,1.16,1.31,leaf),
       (0,1.76,1.59,.96,1.046,leaf),(0,2.14,1.32,.76,.814,leaf),
       (0,2.63,.969,.582,.59,leaf),(0,3.18,.796,.493,.481,leaf)]
roots=[B,B,B,blend(B,H,.35),blend(B,H,.76),H,H,blend(H,T,.24),T,T]
def flank(i,a,p,c):
    z=sin(a)
    bar=cos(i*2.44+2.5*z+.69*cos(6*z))
    shade=mix(indigo,leaf,.5+.56*bar)
    if z<-.38:return mix(sea,cream,-z*1.46-.56)
    if abs(z-.09*cos(2*i))<.083:return gold if i<6 else lime
    return mix(shade,lime,.69*max(0,z)**4)
form(roots,spine,40,tint=flank)
# Spines follow the change in tangent, becoming keel scales at the pelvis.
for j in range(1,7):
    x,y,z,w,h,_=spine[j]
    for m in range(2):
        dy=.251*m
        dh=(spine[j+1][2]+spine[j+1][4]-z-h)*.43*m
        rise=.885-.091*j-.196*m
        flow(roots[j],[(0,y+dy-.086,z+h+dh-.18,.141,.241,night),
             (0,y+dy,z+h+dh+.083,.127,.212,sea),
             (0,y+dy+.16,z+h+dh+.65*rise,.079,.134,lime),
             (0,y+dy+.412,z+h+dh+rise,.012,.013,cream)],8,shell)

# Spiral centre descends from the long axis of the body.
def coil(t):
    a=t-1.69
    r=1.508-.166*t
    w=.478-.042*t
    return (.62*r*cos(a)+.23*sin(t*.45),3.71+.79*r*cos(a),2.216+r*sin(a),w,w,
            [indigo,night,sea,leaf,lime,leaf,sea][round(t/.18)%7])
flow([T,T,blend(T,U,.4)]+[U]*42,[(0,2.68,.929,.571,.55,leaf),(0,3.16,.784,.493,.48,leaf)]+
     [coil(.18*j) for j in range(43)],14)
# Light-catching lamellae on the outside of the coil.
for i in range(18):
    t=i*.249+.49
    x,y,z,w,*_=coil(t)
    out=V((.62*cos(t-1.69),.79*cos(t-1.69),sin(t-1.69)))
    tangent=V((-.62*sin(t-1.69),-.79*sin(t-1.69),cos(t-1.69)))
    a=V((x,y,z))+out*w*.71
    size=.326-i*.012
    flow(U,[(*a,.16,.184,night),(*(a+out*.131),.152,.152,sea),
          (*(a+out*size*.86+tangent*.077),.097,.091,lime),
          (*(a+out*(size+.083)+tangent*.211),.012,.013,cream)],7,shell,V((.79,-.62,0)))
# A hollow ring seated across the opening of the coil.
def annulus(b,center,forward,r,thick,colors,key):
    o=V(center);a=forward.normalized();u=a.cross(Z).normalized();v=a.cross(u)
    def seat(i,row,t):
        return o+(r+thick*cos(t))*(u*cos(row)+v*sin(row))+a*thick*sin(t),colors[i%len(colors)]
    weave(key,b,[i*tau/28 for i in range(28)],8,seat,True)
hub=(0,3.71,2.217)
annulus(U,hub,V((.79,-.62,0)),.369,.121,[wine,ruby,sun,gold],('BRK_tail_stub',metal))
drop(U,hub,(.432,.428,.421),sun,('BRK_tail_tip',hot),12)
for side in [-1,1]:
    flow(U,[(0,3.71,2.22,.281,.263,wine),(.246*side,3.71-.199*side,2.216,.219,.232,gold),
          (.505*side,3.71-.398*side,2.216,.212,.214,lime),(.842*side,3.71-.649*side,2.216,.025,.026,ice)],
          8,('BRK_tail_tip',metal),Z)
# Helmet and hinged mouth.
skull=[(0,-1.4,2.41,.62,.79,leaf),(0,-1.89,2.56,1.08,1.034,leaf),
       (0,-2.42,2.524,1.229,.936,leaf),(0,-2.94,2.276,1.019,.681,leaf),
       (0,-3.48,2.191,.699,.506,leaf),(0,-3.895,2.179,.343,.317,leaf),
       (0,-3.98,2.16,.095,.223,leaf)]
form(N,skull,28,tint=lambda i,a,p,c:mix(night,leaf,.34+.6*sin(a)+.32*sin(i*2+a*4)))
form(N,[(0,-1.86,1.71,.892,.396,wine),(0,-2.51,1.666,1.003,.235,wine),
        (0,-3.11,1.72,.887,.187,ruby),(0,-3.695,1.84,.492,.134,rose)],18,sense)
form(J,[(0,-1.72,1.64,.73,.436,sea),(0,-2.31,1.39,1,.382,sea),
        (0,-2.965,1.41,.925,.261,sea),(0,-3.516,1.584,.65,.213,sea),
        (0,-3.923,1.764,.283,.089,sea)],18,tint=lambda i,a,p,c:mix(night,lime,-sin(a)))
# Wide, short tongue and the soft palate are visible only as the jaw drops.
form(J,[(0,-2.11,1.64,.46,.16,wine),(0,-2.59,1.633,.669,.123,ruby),
        (0,-3.114,1.655,.721,.083,rose),(0,-3.473,1.717,.476,.077,ruby),
        (0,-3.79,1.798,.21,.042,rose)],18,sense)

# The forehead broadens into a recurved sail with a concave trailing edge.
form(N,[(0,-2.349,2.51,.93,.91,sea),(0,-2.087,3.18,1.147,.982,night),
        (0,-1.91,3.49,1.09,.864,violet),(0,-1.86,3.578,1,.832,gold)],18,('BRK_head_stub',metal),'z')
casque=[(0,-2.128,3.227,1.095,1.031,sea),(0,-1.96,3.541,1.128,.912,indigo),
        (0,-1.684,3.815,1.074,.789,violet),(0,-1.361,4.196,.881,.653,ruby),
        (0,-1.123,4.481,.613,.543,sun),(0,-.981,4.893,.279,.349,gold),
        (0,-.813,5.202,.061,.061,cream)]
form(N,casque,24,('BRK_head_tip',metal),'z',lambda i,a,p,c:rgb(c)*(.69+.32*cos(10*a)))
flow(N,[(0,-2.64,2.921,.189,.184,night),(0,-2.917,3.51,.184,.151,sea),
        (0,-2.499,3.95,.181,.151,lime),(0,-1.982,4.265,.127,.123,cream),
        (0,-1.51,4.774,.086,.104,ice),(0,-.805,5.212,.034,.028,ice)],9,('BRK_head_tip',hot))
# Throat fan, weight to lower jaw and breast.
K.bone('Fan',(0,-2.28,1.36),(0,-2.23,.59),J)
form(['Fan','Fan',J,J],[(0,-2.201,.561,.053,.151,gold),(0,-2.271,.739,.146,.501,rose),
     (0,-2.449,1.173,.324,.939,ruby),(0,-2.492,1.591,.482,.759,wine)],22,sense,'z',
     lambda i,a,p,c:rgb(c)*(.67+.328*sin(p[1]*26)))
for s,l in sides:
    def line(b,rows,key=wet,width=X,n=10):
        flow(b,[(s*x,y,z,w,d,c) for x,y,z,w,d,c in rows],n,key,width)
    upper,lower,hand='Upper'+l,'Fore'+l,'Palm'+l
    hip,shin,foot='Haunch'+l,'Shin'+l,'Paw'+l
    eyeBone='Turret'+l
    # Rotating turrets: scaled cone, radiating iris and wet pupil.
    o=V((s*.966,-2.738,2.596));d=V((s*.564,-.821,.075)).normalized()
    h=d.cross(Z).normalized();up=h.cross(d)
    def turret(i,row,a):
        z,r,c=row
        return o+z*d+r*(h*cos(a)+up*sin(a)),rgb(c)*(.79+.209*cos(12*a+.531*i))
    weave(wet,eyeBone,[(-.557,.353,sea),(-.334,.572,sea),(-.124,.658,leaf),
          (.051,.678,lime),(.134,.648,sea),(.268,.572,leaf),(.319,.536,night),
          (.398,.51,sun),(.489,.443,gold),(.538,.387,wine),(.559,.336,ink)],36,turret)
    weave((skin,eye),eyeBone,[(.523,.344,wine),(.596,.326,ruby),(.631,.285,sun),
          (.657,.232,gold),(.672,.189,lime),(.689,.162,ink),(.711,.116,ink),(.723,.046,ink)],32,turret)
    drop(eyeBone,o+.707*d+.102*up+.057*h,(.061,.047,.058),cream,shine,8)
    for j in range(4):
        u=j*.108
        line(N,[(.213+u,-3.84+.706*u,1.926,.068,.073,gold),
             (.22+u,-3.838+.691*u,1.813,.05,.05,cream),
             (.206+u,-3.818+.691*u,1.733+.133*u,.009,.009,cream)],shell,X,6)
    for j in range(5):
        u=j*.097
        line(N,[(.162+u,-3.751+.87*u,2.429+.314*u,.081,.062,night),
             (.202+u,-3.696+.898*u,2.544+.426*u,.084,.064,leaf),
             (.233+u,-3.603+.932*u,2.609+.53*u,.042,.024,lime)],wet,X,7)
    # A fixed brow shades the eye without following its rotation.
    line(N,[(.25,-3.517,2.419,.128,.111,lime),(.463,-3.296,2.857,.165,.14,leaf),
          (.828,-3.004,3.185,.224,.148,sea),(1.095,-2.519,3.36,.214,.176,leaf),
          (1.276,-1.957,3.464,.102,.123,lime),(1.464,-1.576,3.673,.018,.018,cream)],shell,X)
    line(N,[(-.018,-4.016,1.972,.113,.087,cream),(.298,-3.936,1.973,.123,.093,gold),(.687,-3.507,1.863,.092,.091,gold),
          (.929,-3,1.813,.126,.104,lime),(1.144,-2.456,1.938,.135,.104,leaf),
          (1.314,-1.828,2.239,.03,.031,sea)],shell,Z)
    line(J,[(-.023,-4.017,1.82,.114,.078,gold),(.321,-3.93,1.751,.125,.089,gold),(.625,-3.554,1.664,.108,.091,sun),
          (.924,-2.986,1.517,.132,.106,sun),(.919,-2.391,1.594,.118,.132,ruby),
          (.727,-1.846,1.726,.062,.069,wine)],wet,Z)
    drop(N,(s*.423,-3.702,2.364),(.104,.151,.092),ink,shell,10)
    for j in range(3):
        line(N,[(.73,-2.641+j*.221,2.384+.232*j,.262,.256,sea),
             (1.224,-1.868+j*.236,2.421+.381*j,.209,.281,indigo),
             (1.371,-1.522+j*.218,2.602+.434*j,.177,.184,leaf),
             (1.469,-1.102+j*.237,2.839+.516*j,.017,.022,lime)],shell,X)
    line(N,[(.783,-2.482,3.148,.216,.162,night),(1.088,-1.972,3.624,.237,.185,sea),
          (.887,-1.528,4.167,.168,.153,leaf),(.946,-.965,4.579,.115,.108,gold),
          (1.219,-.511,4.981,.013,.021,cream)],('BRK_head_tip',metal))
    for j in range(2):
        line(N,[(.554,-2.016,3.444,.119,.19,sea),(.648,-1.218,3.715+.213*j,.137,.146,lime),
             (.652+.112*j,-.635,4.01+.248*j,.024,.038,gold)],('BRK_head_tip',metal))

    # Sweep the elbow and hock as transverse sections. The pigment
    # darkens into the flexor creases instead of crossing the bend.
    def limb(b,rows):
        form(b,[(x*s,y,z,u,v,c) for x,y,z,u,v,c in rows],14,wet,'z',
             lambda i,a,p,c:rgb(c)*(.76+.19*cos(a*s*3+.65*i)+.12*cos(5*a)))
    limb([B,upper,upper,upper,blend(upper,lower,.43),lower,lower,lower,hand,hand],
        [(.787,-1.061,2.378,.366,.341,night),(1.176,-.985,2.226,.585,.651,sea),
         (1.441,-.824,1.943,.671,.619,leaf),(1.73,-.631,1.677,.625,.649,lime),
         (1.985,-.554,1.393,.532,.684,sea),(2.133,-.886,1.127,.514,.726,indigo),
         (2.203,-1.417,.842,.468,.631,leaf),(2.291,-1.849,.478,.281,.324,sea),
         (2.328,-2.177,.312,.394,.378,leaf),(2.339,-2.342,.118,.302,.282,night)])
    limb([H,hip,hip,hip,blend(hip,shin,.39),shin,shin,foot,foot],
        [(.748,1.58,2.112,.317,.27,indigo),(1.034,1.49,1.941,.604,.586,sea),
         (1.289,1.31,1.663,.682,.759,leaf),(1.496,1.204,1.364,.739,.828,lime),
         (1.754,1.24,1.071,.631,.856,sea),(1.891,1.531,.772,.513,.854,indigo),
         (2.045,1.921,.511,.421,.618,sea),(2.221,2.019,.327,.463,.491,leaf),
         (2.367,1.891,.082,.364,.423,night)])
    for j in range(4):
        u=j*.193
        line(upper,[(.997+u,-1.113+.129*j,1.963-.147*j,.191,.198,indigo),
             (1.136+u,-1.285+.119*j,2.201-.145*j,.222,.231,sea),
             (1.374+u,-1.166+.126*j,2.428-.158*j,.163,.154,leaf),
             (1.593+u,-.828+.139*j,2.481-.118*j,.024,.019,lime)],shell,Y,8)
        line(hip,[(1.026+u,1.311,1.756-.159*j,.211,.231,sea),
             (1.276+u,1.631,1.988-.204*j,.241,.212,leaf),
             (1.525+u,1.92,2.09-.211*j,.158,.129,lime),
             (1.83+u,2.124,2.079-.196*j,.022,.018,cream)],shell,Y,8)
    # Broken rows of shield scales, with pin bright centres and darker sockets.
    for j in range(2,7):
        _,y,z,w,r,_=spine[j]
        for i in range(6):
            a=1.316-.251*i+.132*cos(j*3+.67*i)
            dy=.194*sin(3*a+.64*j)
            v=V((cos(a),0,sin(a)))
            o=V((w*v.x,y+dy,z+r*v.z))
            base=[night,sea,indigo][(i+j)%3]
            top=(ice if j%2 else gold) if i in (2,5) else leaf if j%2 else lime
            line(roots[j],[(*(o-v*.191),.21,.172,base),(*(o-v*.052),.261,.198,base),
                  (*(o+v*.047),.211,.136,sea),(*(o+v*.087+Y*.071),.124,.096,top),
                  (*(o+v*.117+Y*(.317-.084*sin(i))),.013,.025,cream if i==5 else top)],wet,Y,8)
    for j in range(5):
        y=2.474+j*.192
        z=1.099-j*.083
        line(T,[(.26,y-.054,z+.18,.119,.156,sea),(.451-j*.031,y,z+.317,.094,.128,lime),
             (.694-.034*j,y+.127,z+.387,.013,.014,gold)],shell,Y,7)
    # Longitudinal cords run from the hip into a compact heel.
    for j in range(3):
        v=.185*j
        line(shin,[(2.014+v*.25,1.23+v,.973,.191,.212,indigo),
             (2.242+v*.274,1.61+v,.874,.171,.146,sea),
             (2.38+v*.241,2.002+v,.619,.112,.117,leaf),
             (2.454+v*.173,2.113+v,.372,.041,.035,lime)],wet,Y,8)
    # Prismatic scales facing outward, rather than front-facing disks.
    line(lower,[(2.041,-1.633,.662,.232,.261,sea),(2.534,-1.627,.852,.553,.292,night),
                (2.691,-1.525,1.068,.584,.272,gold)],('BRK_arms_stub'+l,metal),Y)
    for j in range(3):
        y=-1.921+.41*j
        line(lower,[(2.277,y,.697+.219*j,.164,.184,indigo),
              (2.719,y+.039,.875+.213*j,.256,.341,sea),
              (3.171-.11*j,y+.29,1.133+.383*j,.242,.253,leaf),
              (3.531-.148*j,y+.598,1.35+.526*j,.167,.163,lime),
              (3.973-.209*j,y+.778,1.728+.539*j,.014,.021,cream)],('BRK_arms_tip'+l,metal),Y,8)
    line(lower,[(2.52,-1.938,.915,.13,.153,sea),(2.957,-1.748,1.376,.137,.177,leaf),
            (3.462,-1.243,1.868,.087,.108,lime),(3.756,-.771,2.226,.016,.017,ice)],('BRK_arms_tip'+l,hot),Y,7)
    # Opposed bundles of three and two narrow claws cup the rock.
    for b,x,y in [(hand,2.34,-2.324),(foot,2.396,1.85)]:
        for d in [-1,1]:
            for j in range(2+(d==1)):
                off=.13*(j-(1 if d==1 else .5))
                line(b,[(x+off,y+.106,.283,.15,.145,sea),
                   (x+d*.221+off,y-.199,.22,.136,.147,leaf),
                   (x+d*.468+off,y-.483+off*d,.166,.101,.125,lime),
                   (x+d*.489+off,y-.703+off*d,.131,.091,.107,gold),
                   (x+d*.455+off,y-.801+off*d,.104,.062,.076,night),
                   (x+d*.366+off,y-.936+off*d,.051,.017,.023,ink)],shell,Z,8)
# Finish the heel and wrist at the sole, not below the floor.
for (name,mat),(vs,_,_,ws) in batch.items():
    if name!=skin:continue
    for i,(x,y,z) in enumerate(vs):
        if z<.194:vs[i]=(x,y,.024+max(0,z-.055)*1.22)
for name in dict.fromkeys(k[0] for k in batch):mesh(name)

def pose(k,t):
    from math import asin,degrees,radians
    def pulse(x,c,l,r):return K.seg(x,c-l,c)*(1-K.seg(x,c,c+r))
    def beat(name,c,l,r):return pulse(t,c,l,r) if k==name else 0
    def focus(delay=0):
        if k not in ('prism','dimmed'):return (0,)*6
        x=5.45*t-delay
        echo=k=='prism'
        return (pulse(x,.51,.5,.62),pulse(x,1.326,.834,.394),pulse(x,1.766,.284,.66),
                pulse(x,2.391,.64,.296)*echo,pulse(x,2.75,.301,.754)*echo,
                pulse(x,3.856 if echo else 2.89,1.01,1.59 if echo else 2.56))
    dip,reach,flash,tilt,flare,sink=focus()
    cry=beat('roar',.46,.44,.51)
    hit=beat('flinch',.17,.165,.697)
    fall=K.seg(t,.029,.267)*(1 if k=='dead' else 1-K.seg(t,.65,.981)) if k in ('topple','dead') else 0
    bite=beat('swipe',.38,.132,.361)
    rear=beat('swipe',.23,.211,.149)+beat('smash',.274,.262,.16)
    slam=beat('smash',.456,.161,.47)
    dash=K.seg(t,.197,.339)*(1-K.seg(t,.656,.896)) if k=='rush' else 0
    run=1 if k=='run' else .63 if k=='walk' else dash
    f=tau*t*(4 if k=='rush' else 1)
    breath=sin(f)*(k=='idle')
    pitch=2.28*breath+8*dip-18*reach+8*flash-4*tilt+5*flare+11*sink-13*cry-9*hit+13*fall+6*bite-15*rear+9*slam-4*run*(1+cos(2*f))
    nod=-1.46*breath-6*dip+16*reach-4*flash+3*tilt-1*flare-9*sink-9*cry+7*hit-11*fall+4*bite+6*rear-6*slam+5*run
    yaw=7*breath-9*dip+4*tilt-9*sink+15*hit+36*fall+24*rear-28*bite+8*sin(f)*run
    gape=3+2*breath+17*reach+3*flash+14*tilt+3*sink+26*cry+18*hit+22*rear-3*bite-3*slam+2*run
    p={B:[(X,pitch)],N:[(X,nod),(Z,yaw),(Y,-21*fall+8*hit-6*rear+4*bite)],J:[(X,gape)]}
    a,b,c,d,e,h=focus(.119)
    p['Fan']=[(X,5*breath+23*b-14*c+19*d-8*e+18*cry+18*rear-12*fall),(Y,9*breath-6*a+14*d+16*run*sin(f))]
    for s,l in sides:
        # Independent scanning, then binocular fixation on the target.
        watch=sin(2*f+s*1.54)+.38*sin(5*f-.6*s)
        gaze=watch*(k=='idle')
        p['Turret'+l]=[(Z,s*(18*gaze-21*dip-24*reach-24*flash+14*tilt-13*flare+11*sink-16*run-21*bite+14*fall)),
                       (X,15*breath*s+12*reach+6*flash+11*tilt+8*run-16*hit-14*fall)]
        shoulder,elbow,_=K.B['Upper'+l]
        _,hand,_=K.B['Fore'+l]
        stroke=run*max(0,(s*sin(f)-.17)/.83)
        ang=-9*reach+7*dip+6*flash+9*sink+11*fall-6*stroke-4*rear-8*tilt
        dz=shoulder.y*sin(radians(pitch))+(shoulder.z-1.82)*(cos(radians(pitch))-1)
        dz+=(elbow.z-shoulder.z)*(cos(radians(ang))-1)-1.19*sin(radians(ang))
        dh=.556*stroke+.861*rear+1.132*reach+.296*cry+.18*hit+.53*tilt
        r=V((hand.y-elbow.y,hand.z-elbow.z)).length
        fore=degrees(asin(max(-1,min(1,(elbow.z-hand.z+dz-dh)/r)))-asin((elbow.z-hand.z)/r))
        p['Upper'+l]=[(Y,s*ang),(X,-pitch)]
        p['Fore'+l]=[(X,fore),(Y,-s*ang)]
        p['Palm'+l]=[(X,-16*stroke-25*rear-31*reach-6*tilt),
                      (Z,run*23*cos(f)+s*(-13*dip+28*reach+12*flash+11*sink+33*fall-12*tilt)),
                      (X,-fore)]
        step=run*max(0,(-s*sin(f)-.17)/.83)
        p['Haunch'+l]=[(X,-29*step)]
        p['Shin'+l]=[(X,36*step)]
        p['Paw'+l]=[(X,-29*step),(Z,-run*23*cos(f))]
    swing=pulse(5.45*t,2.54,.742,.912) if k=="prism" else 0
    p[T]=[(X,3*breath+7*dip+6*reach+2*flash+35*swing+8*slam+9*run),
          (Z,11*breath-8*dip+9*reach-4*flash-45*swing+run*14*sin(f-.97)+9*hit+19*fall-15*bite)]
    p[U]=[(Z,-44*swing),(Y,7*sin(f-.81)*(k=='idle')-8*a+9*b-7*c+43*swing+8*h+run*12*sin(f-1.78)-22*fall),
          (X,-14*swing),(Z,8*sin(f-.87)*(k=='idle')-7*a+7*b+4*c+45*swing+run*9*sin(f-1.72)+17*fall),(X,-35*swing)]
    return p

for name,length in dict(idle=3,walk=1.1,run=.74,swipe=1.52,smash=2,rush=3.25,
                        roar=1.75,flinch=1.5,topple=3,dead=4.6,prism=5.45,dimmed=5.45).items():
    K.key_action(name,length,lambda t:pose(name,t))
K.export(str(Path(__file__).resolve().parents[2]/'assets/monsters/PrismVeil.glb'))
