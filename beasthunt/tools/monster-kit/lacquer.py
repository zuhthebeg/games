"""LacquerStag, Q62. Run with bpy next to kit.py.
-Y forward (+Z in game), soles at z=.018. BRK_head: sap gouge;
arms: paired mandibles; tail: resin comb. Section helpers from dancer.
"""
from math import pi,tau,sin,cos,sqrt,degrees
from pathlib import Path
import bpy
import bmesh
from mathutils import Vector as V
import kit as K
from kit import X,Y,Z
K.reset(34971)
bpy.data.objects.remove(K.state['mbo'],do_unlink=True)
sides=[(-1,'L'),(1,'R')]
H,B,C,T,J='Hips','Thorax','Gena','Abdomen','Labium'
K.bone(H,(0,0,1.31),(0,0,2))
K.bone(B,(0,0,1.41),(0,-1.28,1.61),H)
K.bone(C,(0,-1.19,1.63),(0,-2.2,1.63),B)
K.bone(J,(0,-1.94,1.39),(0,-2.48,1.35),C)
K.bone(T,(0,.13,1.48),(0,3,1.51),B)
# Coxa, femoral crest, tibial spur and tarsus contacts.
legs=[((.87,-.98,1.21),(2.02,-1.44,1.78),(2.34,-2.02,.22),(2.54,-2.42,.09)),
      ((.96,.04,1.12),(2.16,.12,1.65),(2.54,.39,.22),(2.93,.24,.09)),
      ((.92,.99,1.17),(1.82,1.73,1.61),(2.01,2.59,.22),(2.27,2.95,.09))]
for s,l in sides:
    K.bone('Vice'+l,(.72*s,-2,1.63),(1.44*s,-3.42,1.91),C)
    K.bone('Feel'+l,(1.07*s,-1.78,1.8),(1.63*s,-2,2.5),C)
    K.bone('Fan'+l,(1.63*s,-2,2.5),(2*s,-2.4,2.77),'Feel'+l)
    K.bone('Wing'+l,(.52*s,.13,2.32),(.8*s,2.9,1.81),T)
    for i,leg in enumerate(legs):
        a,b,c,d=[(s*x,y,z) for x,y,z in leg]
        j=l+str(i)
        K.bone('Femur'+j,a,b,H)
        K.bone('Tibia'+j,b,c,'Femur'+j)
        K.bone('Foot'+j,c,d,'Tibia'+j)
def rgb(h):
    if not isinstance(h,str):
        return h
    return V(tuple((v/255)**2.2 for v in bytes.fromhex(h)))

def mix(a,b,t):
    return rgb(a).lerp(rgb(b),max(0,min(1,t)))

scales=K.material('Carapace',(1,1,1),(.017,.007,.003),.53,rough=.38)
vent=K.material('Amber',(1,1,1),(.95,.19,.018),.48,rough=.24)
hot=K.material('Resin',(1,1,1),(.14,.03,.008),.54,rough=.21)
eye=K.material('Obsidian',(1,1,1),rough=.19)
satin=K.material('Horn',(1,1,1),(.009,.024,.031),.68,rough=.32,metal=.21)
skin='LacquerStag'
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
        arm=bpy.data.armatures.new('LacquerStagRig')
        rig=bpy.data.objects.new('LacquerStagRig',arm)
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
ink='181325'; lake='1d697a'; sea='59ac9f'; wine='912629'; red='e7501d'; gold='fbb546'; bone='ffe595'
# Narrow waist beneath the pronotum and jointed sternites.
form(B,[(0,y,z,w,h,c) for y,z,w,h,c in [
 (-1.62,1.6,.67,.53,ink),(-1.29,1.6,1.2,.83,lake),(-.89,1.65,1.55,.99,sea),(-.34,1.64,1.46,.97,lake),
 (.05,1.57,1.26,.79,ink),(.22,1.52,1.01,.58,ink)]],20)
form(C,[(0,y,z,w,h,c) for y,z,w,h,c in [
 (-2.43,1.57,.52,.31,wine),(-2.24,1.69,1,.54,lake),(-1.88,1.7,1.33,.72,sea),
 (-1.41,1.73,1.21,.7,lake),(-1.24,1.69,.78,.55,ink)]],16)
form(T,[(0,y,z,w,h,c) for y,z,w,h,c in [
 (-.21,1.52,.85,.65,ink),(.32,1.46,1.27,.81,wine),(1.36,1.38,1.47,.86,wine),
 (2.16,1.39,1.34,.78,red),(2.89,1.48,.88,.52,wine),(3.21,1.49,.32,.25,ink)]],18)
for i in range(4):
    y=.47+.553*i
    w=[1.26,1.43,1.42,1.28][i]
    form(T,[(0,y+d,1.38,w*r,h,c) for d,r,h,c in [
        (-.27,.89,.72,ink),(-.13,1,.874,wine),(.12,1.035,.898,red),(.18,1.021,.891,gold),(.31,.91,.7,ink)]],14)

def arc(b,rows,key=hide,n=9,axis=X):
    flow(b,[(s*x,y,z,w,h,c) for x,y,z,w,h,c in rows],n,key,axis)

for s,l in sides:
    # A single beetle dome split along its suture. Outer return forms a
    # raised lip under the edge, with a thin vermilion ventral lamina.
    wing='Wing'+l
    lengths=[(.03,1.09,.68),(.18,1.44,.88),(.49,1.66,1.03),
             (.94,1.71,1.08),(1.44,1.66,1.06),(1.96,1.54,.97),
             (2.41,1.34,.82),(2.86,1,.62),(3.16,.62,.42),(3.32,.18,.15)]
    def panel(i,row,a):
        y,w,h=row
        u=round(a*28/tau)
        if u<21:
            angle=1.64*u/20
            x=.014+w*sin(angle)
            z=1.71+h*cos(angle)+(.032 if u%4==2 else -.008)
            c=[gold,ink,lake,ink][u] if u<=3 else [lake,'1c6873','1e374d','285e70'][u%4]
            if 3<u<17:
                # Diffuse jade iridescence and worn amber interruptions.
                c=mix(c,'62c4ac',.22*max(0,cos(.73*u+i*1.4)))
                if (i,u) in ((2,11),(3,12),(5,8),(6,8),(4,15)):c=gold
            if u>=17:c=[red,gold,wine,ink][u-17]
            if i==0 or i>=8:c=[wine,red,gold][u%3] if i==8 else ink
        else:
            angle=1.55*(27-u)/6
            x=.02+w*.945*sin(angle)
            z=1.57+h*.927*cos(angle)
            c=red if u in (22,24) else wine
        return (s*x,y,z),c
    weave(shine,wing,lengths,28,panel)
    # Branching seams of trapped sap over the polished elytron.
    for i in range(3):
        def ribbon(j,a,b):
            y,w,h=lengths[j+1]
            q=.36+.37*i+.113*sin(j*.85+i)+.06*j
            x=.014+(w+.016+.023*cos(b))*sin(q)
            z=1.71+(h+.016+.023*cos(b))*cos(q)
            d=.032+.024*sin(j*2+i)
            return (s*(x+d*sin(b)*cos(q)),y,z-d*sin(b)*sin(q)),gold if j%3 else bone
        weave(hide,wing,range(7),6,ribbon)
    # Gular shield and blade-like pronotal shoulders.
    arc(B,[(.49,-.53,2.36,.13,.17,ink),(.86,-.73,2.32,.31,.29,lake),
           (1.24,-.68,2.17,.42,.32,'22727a'),(1.58,-.54,2.04,.39,.19,ink),
           (1.78,-.22,2.08,.18,.116,red),(1.9,.14,2.21,.009,.012,gold)],shine,12,Z)
    arc(B,[(.24,-1.24,2.42,.045,.04,bone),(.86,-1.06,2.39,.089,.078,gold),
           (1.28,-1.06,2.19,.076,.065,red),(1.65,-.819,2.115,.084,.056,gold),
           (1.9,.14,2.21,.01,.01,gold)],hide,7,Z)
    # Masticatory palps below the main jaw.
    arc(J,[(.24,-1.98,1.42,.24,.21,ink),(.35,-2.39,1.22,.153,.18,wine),
           (.29,-2.59,1.23,.115,.126,red),(.079,-2.77,1.378,.012,.016,gold)])
    # Deep eye, orbital ridge, amber slit.
    def orbit(dx,dy,dz,c,key):
        form(C,[(s*(.984+dx*t),-2.055+dy*t,1.957+dz*t,w*r,h*r,c)
             for t,w,h,r in [(-1,.13,.1,.8),(-.6,.253,.26,.94),(0,.305,.29,1),(.72,.23,.2,1),(1,.06,.05,1)]],12,key,'x')
    orbit(.347,.126,.043,ink,glass)
    arc(C,[(.33,-1.92,2.18,.19,.17,lake),(.83,-2.14,2.24,.27,.22,sea),
           (1.22,-2.01,2.21,.24,.19,lake),(1.45,-1.63,2.33,.1,.087,red),
           (1.47,-1.39,2.39,.013,.014,gold)],shine,10,Z)
    # Lamellate antenna and elbow.
    arc('Feel'+l,[(1,-1.72,1.81,.14,.15,wine),(1.42,-1.63,2.02,.068,.084,red),
        (1.63,-2,2.5,.088,.081,gold)],hide,8,Z)
    for j in range(4):
        x,y,z=1.63+j*.114,-2-j*.094,2.5+j*.089
        arc('Fan'+l,[(x-.092,y+.087,z-.078,.079,.068,ink),(x+.044,y-.04,z+.076,.09,.103,wine),
                    (x+.126,y+.088,z+.289-.026*j,.107,.068,red),
                    (x+.155,y+.16,z+.48-.036*j,.019,.021,gold)],shine,8)
    # Massive roots left visible under the chipped face after either tine goes.
    v='Vice'+l
    arc(v,[(.647,-1.91,1.61,.33,.39,ink),(.807,-2.26,1.59,.457,.442,wine),
           (1.08,-2.54,1.61,.447,.431,red),(1.187,-2.73,1.64,.374,.384,ink)],shine,14,Z)
    arc(v,[(1.044,-2.498,1.6,.361,.366,wine),(1.173,-2.717,1.62,.381,.357,gold),
           (1.235,-2.803,1.613,.3,.313,wine)],('BRK_arms_stub'+l,satin),9,Z)
    key=('BRK_arms_tip'+l,satin)
    jaw=[(1.11,-2.64,1.62,.37,.34,ink),(1.38,-2.97,1.62,.36,.41,wine),
         (1.59,-3.29,1.74,.334,.39,red),(1.63,-3.67,1.97,.335,.32,wine),
         (1.46,-4.036,2.29,.291,.27,red),(1.171,-4.351,2.67,.209,.205,gold),
         (.78,-4.511,3.052,.116,.118,bone),(.44,-4.57,3.488,.007,.008,bone)]
    arc(v,jaw,key,13,Z)
    arc(v,[(1.58,-3.579,1.94,.25,.28,wine),(1.177,-3.747,2.046,.237,.247,red),
           (.886,-3.78,2.341,.141,.145,gold),(.55,-3.855,2.572,.011,.011,bone)],key,10,Z)
    arc(v,[(1.526,-3.913,2.184,.221,.194,red),(1.568,-4.266,2.553,.16,.138,gold),
           (1.459,-4.49,2.943,.012,.014,bone)],key,9,Z)
    for i in range(3):
        arc(v,[(1.31+.086*i,-2.946-.171*i,1.654,.193,.169,wine),
               (.889+.094*i,-3.009-.146*i,1.725,.102,.1,gold),
               (.54+.09*i,-3.132-.15*i,1.764,.011,.01,bone)],key,8,Z)
    arc(v,[(1.337,-2.85,1.84,.05,.051,gold),(1.665,-3.263,2.047,.089,.084,gold),
           (1.721,-3.68,2.258,.061,.062,bone),(1.462,-4.056,2.48,.014,.016,red)],
           ('BRK_arms_tip'+l,vent),7,Z)
    arc(C,[(.13,-2.32,1.335,.13,.112,ink),(.322,-2.436,1.646,.111,.126,lake),(.647,-2.321,1.847,.163,.169,ink),(.963,-2.182,1.93,.13,.11,wine)],shine,10,Z)
    arc(C,[(.023,-2.349,1.387,.113,.134,wine),(.137,-2.437,1.756,.174,.152,lake),(.331,-2.318,2.15,.183,.201,sea),(.217,-2.06,2.348,.125,.147,ink)],shine,11)
    for i,leg in enumerate(legs):
        a,b,c,d=[V(p) for p in leg]
        j=l+str(i)
        thigh,shin,toe='Femur'+j,'Tibia'+j,'Foot'+j
        arc(thigh,[(*a,.27,.26,wine),(*a.lerp(b,.18),.32,.271,red),(*a.lerp(b,.41),.33,.257,lake),
            (*a.lerp(b,.81),.229,.197,ink),(*b,.156,.161,wine)],shine,10,Z)
        arc(shin,[(*b,.176,.179,red),(*b.lerp(c,.106),.217,.198,ink),(*b.lerp(c,.27),.208,.221,lake),
           (*b.lerp(c,.65),.146,.142,ink),(*b.lerp(c,.811),.156,.152,red),(*c,.081,.087,ink)],shine,10)
        for h in range(3):
            x,y,z=b.lerp(c,.25+.21*h)
            arc(shin,[(x,y,z,.151,.15,ink),(x+.168,y,z+.05,.109,.09,red),
                (x+.365-.035*h,y+.079,z+.271,.014,.014,gold)],hide,7,Z)
        # Pulvillus and forked grappling claws.
        arc(toe,[(*c,.119,.13,ink),(*c.lerp(d,.53),.103,.116,red),(*d,.064,.138,ink)],hide,9,Z)
        for h in (-1,1):
            x,y,z=d
            form(toe,[(s*(x+u),y+h*v+.13*(i-1),z,w,r,col) for u,v,z,w,r,col in [
              (.21,.114,.018,.037,.023,ink),(.192,.106,.06,.064,.048,gold),
              (.088,.075,.149,.106,.072,red),(-.08,.026,.178,.062,.07,ink)]],8,hide,'z')
# Frontal sap gouge and rear resin rake.
form(C,[(0,-2.09,2.177,.41,.39,ink),(0,-2.27,2.445,.337,.278,red),
    (0,-2.307,2.54,.271,.194,gold)],10,('BRK_head_stub',satin),'z')
for s,l in sides:
    arc(C,[(.067,-2.319,2.409,.089,.091,wine),(.148,-2.613,2.733,.102,.064,gold),(.352,-2.619,3.062,.061,.054,bone),(.449,-2.461,3.292,.014,.014,red)],('BRK_head_tip',vent),9)
    arc(C,[(.091,-2.278,2.401,.207,.215,wine),(.164,-2.46,2.762,.222,.18,red),
        (.374,-2.522,3.041,.176,.131,gold),(.447,-2.42,3.316,.024,.03,bone)],('BRK_head_tip',satin),9)
form(T,[(0,2.54,1.392,.612,.39,ink),(0,3.164,1.37,.531,.281,wine),
        (0,3.364,1.393,.486,.24,gold)],12,('BRK_tail_stub',satin))
for i in range(-3,4):
    flow(T,[(i*.094,3.046,1.376,.137,.16,wine),(i*.129,3.43,1.44,.149,.185,red),
       (i*.24,3.68-.031*i*i,1.661,.158,.13,gold),(i*.328,3.881-.044*i*i,2.139-.036*i*i,.012,.016,bone)],
       9,('BRK_tail_tip',hot))
# Deep serrations remain around the stump instead of a flat saw cut.
for s,l in sides:
    for i in range(7):
        a=tau*i/7
        x=1.174+.33*cos(a)
        z=1.61+.32*sin(a)
        y=-2.691+.11*cos(a)
        arc('Vice'+l,[(x-.051,y+.126,z,.111,.128,ink),(x,y,z,.101,.118,wine),
                       (x+.091,y-.169-.078*cos(3*a),z-.051*sin(a),.014,.013,gold)],shine,7,Z)
    # Raise the brow toward the centre. The eye must still read from between
    # the blades when viewed at hunter height, not only from the flank.
    arc(C,[(.184,-2.422,1.987,.134,.144,ink),(.44,-2.394,2.117,.193,.192,ink),
        (.705,-2.315,2.153,.184,.176,ink),(1.103,-2.182,2.13,.109,.088,ink)],glass,12,Z)
    arc(C,[(.276,-2.559,2.043,.027,.024,red),(.466,-2.55,2.11,.088,.089,gold),
        (.71,-2.461,2.177,.101,.103,bone),(.985,-2.37,2.179,.051,.07,gold),
        (1.163,-2.274,2.146,.021,.021,red)],pith,11,Z)
    arc(C,[(.148,-2.393,2.141,.111,.092,ink),(.376,-2.415,2.279,.099,.179,lake),
        (.86,-2.252,2.359,.146,.191,sea),(1.221,-2.111,2.342,.077,.118,lake),
        (1.487,-1.832,2.437,.01,.011,gold)],shine,12,Z)
    for i in range(3):
        y=-2.28-.044*i
        arc(J,[(.1+i*.125,y,1.467,.123,.132,wine),(.123+.118*i,y-.22,1.434+.074*i,.092,.114,red),
               (.12+.139*i,y-.371,1.658+.055*i,.009,.009,bone)],shine,8)
    # Layered cheek plates.
    for i in range(3):
        arc(C,[(.071,-2.4-i*.035,1.411+i*.144,.067,.063,ink),
           (.239,-2.494-i*.015,1.54+i*.154,.066,.081,lake),(.416,-2.442,1.682+i*.129,.055,.052,sea),
           (.513,-2.411,1.751+i*.135,.014,.013,gold)],shine,8,Z)
    # Inner cover over soft thorax, visible between raised wing cases.
    for i in range(4):
        y=.46+.522*i
        z=2.22-.048*(i-1)**2
        arc(T,[(.013,y-.25,z,.073,.17,wine),(.338,y-.132,z,.125,.204,red),
               (.84,y,z-.12,.146,.213,wine),(1.189,y+.077,z-.407,.139,.154,ink)],hide,10,Z)
    # Reticulated edge on the ventral jaw; the two bony ridges
    # taper into a single point. Wear highlights stay on the bevel.
    arc('Vice'+l,[(1.365,-2.764,1.62,.038,.034,gold),(1.707,-2.935,1.665,.116,.104,red),
        (1.954,-3.254,1.816,.104,.085,gold),(1.932,-3.703,2.059,.097,.091,bone),
        (1.623,-4.123,2.396,.045,.058,red)],('BRK_arms_tip'+l,satin),8,Z)
    arc('Vice'+l,[(1.301,-2.946,1.362,.101,.095,lake),(1.58,-3.36,1.432,.13,.107,ink),
        (1.678,-3.77,1.722,.114,.099,lake),(1.403,-4.169,2.086,.072,.069,red),
        (1.074,-4.496,2.651,.013,.015,gold)],('BRK_arms_tip'+l,satin),8,Z)
    arc(B,[(.197,-.238,2.507,.084,.132,ink),(.793,-.25,2.449,.116,.092,sea),
           (1.082,-.234,2.254,.102,.098,gold),(1.418,-.132,2.18,.051,.051,wine),
           (1.592,-.056,2.128,.013,.014,gold)],shine,9,Z)
for name in dict.fromkeys(k[0] for k in batch):mesh(name)

def turns(q):
    if q.w<0:q.negate()
    return [(q.axis,degrees(q.angle))]

def plant(p,j,points,offset,step):
    # Two link IK. Pole from femoral crest, tarsus stays parallel to
    # the forest floor. Compute in bind space before applying parent turns.
    a,b,c,_=points
    u,v=b-a,c-b
    reach=c+step-a-offset
    d=reach.length
    n=reach.normalized()
    pole=(u-n*n.dot(u)).normalized()
    x=(d*d+u.length_squared-v.length_squared)/(2*d)
    lifted=n*x+pole*sqrt(max(0,u.length_squared-x*x))
    q=u.rotation_difference(lifted)
    r=v.rotation_difference(reach-lifted)
    p['Femur'+j]=turns(q)
    p['Tibia'+j]=turns(q.inverted()@r)
    p['Foot'+j]=turns(r.inverted())

def pose(k,t):
    def beat(name,c,a,b):
        v=t*6 if name=='vise' else t
        return K.seg(v,c-a,c)*(1-K.seg(v,c,c+b)) if name==k else 0
    def press(*a):return beat('vise',*a)
    load=press(.57,.54,.59)
    fan=press(1.498,1.009,.302)
    chop=press(1.865,.278,.777)
    flare=press(3.044,.826,.31)
    slam=press(3.378,.267,.66)
    pant=press(4.217,.668,1.7)
    rush=beat('rush',.5,.427,.476)
    stride=1 if k=='run' else .73 if k=='walk' else rush
    up=beat('smash',.266,.251,.172)
    down=beat('smash',.451,.172,.419)
    growl=beat('roar',.424,.41,.514)
    fall=K.seg(t,.019,.367)*(1 if k=='dead' else 1-K.seg(t,.63,.986)) if k in ('topple','dead') else 0
    back=beat('swipe',.205,.196,.136)
    bite=beat('swipe',.377,.162,.428)
    hit=beat('flinch',.198,.179,.623)
    f=tau*t*(4 if k=='rush' else 2 if k=='vise' else 1)
    alive=1-fall
    breath=alive*sin(f)*(1 if k=='idle' else .32)
    bow=load+down+.7*chop+pant+.79*fall+.56*slam+.51*bite
    raiseUp=fan+.53*back+up+growl+.49*hit
    offset=V((.045*stride*sin(f),0,.064*breath-.193*bow-.196*fall+.13*raiseUp+.059*stride*cos(2*f)))
    p={'root':offset,
       B:[(X,5*bow-6*raiseUp-1.3*breath+stride*2*cos(f)),(Y,5*hit-3*fall+stride*2.8*sin(f))],
       C:[(X,6*bow-8*raiseUp-3*breath+3*stride-11*flare+5*chop),
          (Z,14*back-21*bite+6*hit+3*breath),(Y,7*back-16*bite+5*fall)],
       J:[(X,7+4*breath+17*fan+24*growl+21*back+9*hit)],
       T:[(X,-4*bow+6*raiseUp+16*flare-9*slam+2*alive*sin(f-1.6)),(Z,2*breath+4*stride*sin(f))]}
    for s,l in sides:
        spread=6+3*breath+32*fan-13.6*chop+17*flare-8*slam+10*pant+10*stride+19*growl+12*back-11*bite+20*fall+12*up
        p['Vice'+l]=[(Z,s*spread),(X,6*fan+4*chop+7*stride+5*down+5*fall)]
        p['Feel'+l]=[(X,7*alive*cos(f-.62*s)+14*chop-18*fan+21*stride+11*fall),
                       (Y,s*(12*fan-8*chop+12*growl+24*fall+7*stride))]
        p['Fan'+l]=[(X,12*alive*sin(f-.94*s)-23*chop+28*slam+22*growl+14*stride)]
        openCase=3.8*fan+9*growl+26*flare+9*hit+6*up+6*stride+8*fall
        p['Wing'+l]=[(Z,-s*openCase),(X,.86*openCase),(Y,-.36*s*openCase)]
        for i,leg in enumerate(legs):
            phase=f+pi*(i+(s<0))
            step=V((s*(.32*fall+.13*chop+.15*down+.18*slam),stride*.54*cos(phase),stride*.45*max(0,sin(phase))**2))
            plant(p,l+str(i),[V((s*x,y,z)) for x,y,z in leg],offset,step)
    return p
for name,length in dict(idle=3.25,walk=.96,run=.61,swipe=1.4,smash=2,rush=3.25,
                        roar=1.75,flinch=1.42,topple=3,dead=4.5,vise=6).items():
    K.key_action(name,length,lambda t:pose(name,t))
K.export(str(Path(__file__).resolve().parents[2]/'assets/monsters/LacquerStag.glb'))
