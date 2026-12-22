"""Q71 LodestoneRhino. -Y forward. Feet at .02, no root travel.
The ferrite deposits grow over the nose and scapulae, never the legs.
Mesh batching and NLA helpers adapted from glider.py.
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
H,B,C,R,T='Root','Withers','Skull','Caudal','Bob'
K.bone(H,(0,0,1),(0,0,2))
K.bone(B,(0,.54,2),(0,-1.01,2.44),H)
K.bone(C,(0,-1.51,2.44),(0,-3.09,1.81),B)
K.bone(R,(0,2.19,2.52),(0,2.76,1.98),B)
K.bone(T,(0,2.76,1.98),(0,3.01,1.14),R)
for s,l in sides:
    K.bone('Ear'+l,(s*.61,-1.99,2.81),(s*.96,-1.61,3.46),C)
    K.bone('Lid'+l,(s*.735,-2.637,2.218),(s*.735,-2.14,2.218),C)
    for j,y in [('Fore',-1.14),('Hind',1.54)]:
        K.bone(j+l,(s*.92,y,1.32),(s*.92,y,.22),H)
def rgb(h):
    if not isinstance(h,str):
        return h
    return V(tuple((v/255)**2.2 for v in bytes.fromhex(h)))

def mix(a,b,t):
    return rgb(a).lerp(rgb(b),max(0,min(1,t)))

scales=K.material('Basalt',(1,1,1),rough=.86)
vent=K.material('Magnetic flux',(1,1,1),(.025,.44,.36),.39,rough=.32)
hot=K.material('Iron',(1,1,1),(1,.44,.074),.41,rough=.42)
eye=K.material('Jet',(1,1,1),rough=.15)
satin=K.material('Hematite',(1,1,1),rough=.398,metal=.41)
skin='LodestoneRhino'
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
        arm=bpy.data.armatures.new('LodestoneRhinoRig')
        rig=bpy.data.objects.new('LodestoneRhinoRig',arm)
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
ink,deep,blue,grey,mist='110f1c','211f30','444058','807686','c0b6a1'
slag,iron,edge='192437','34475a','7c9dac'
rust,clay,ambre,fire='682c2a','ba502b','ff9e32','ffde79'
aqua,white='29dada','cdfff2'
def flank(i,a,p,c):
    return mix(c,ink,.51*max(0,-sin(a))**2)
form(B,[(0,y,z,u,v,c) for y,z,u,v,c in [
    (-2,2.29,.59,.66,deep),(-1.61,2.366,1.068,1.135,blue),
    (-1.11,2.44,1.319,1.467,blue),(-.72,2.44,1.36,1.449,grey),
    (-.18,2.308,1.307,1.343,blue),(.43,2.167,1.266,1.135,blue),
    (.876,2.17,1.212,1.08,grey),(1.36,2.19,1.25,1.146,blue),
    (1.83,2.208,1.146,1.072,blue),(2.21,2.194,.886,.839,deep),
    (2.44,2.113,.502,.566,blue),(2.505,2.155,.242,.3,deep)]],24,tint=flank)
form([C]*7+[duo(B,C,.61),B],[(0,y,z,u,v,c) for y,z,u,v,c in [
    (-3.91,1.491,.261,.163,deep),(-3.844,1.513,.515,.391,blue),
    (-3.517,1.626,.68,.501,grey),(-3.164,1.713,.617,.594,blue),
    (-2.87,1.948,.665,.697,blue),(-2.492,2.057,.795,.842,grey),
    (-2.103,2.138,.917,.969,blue),(-1.822,2.234,.889,.908,deep),
    (-1.174,2.368,.846,.846,deep)]],22,tint=flank)
form(C,[(0,y,z,w,h,c) for y,z,w,h,c in [
    (-3.853,1.17,.304,.106,grey),(-3.683,1.119,.482,.173,grey),
    (-3.237,1.146,.533,.245,deep),(-2.719,1.246,.541,.258,blue),
    (-2.295,1.417,.614,.352,blue),(-2.01,1.589,.496,.297,deep)]],16)
for s,l in sides:
    flow('Ear'+l,[(s*x,y,z,u,v,c) for x,y,z,u,v,c in [
        (.561,-2.04,2.699,.236,.168,deep),(.713,-1.947,2.985,.156,.131,blue),
        (.921,-1.799,3.31,.233,.151,grey),(1.157,-1.699,3.687,.018,.011,deep)]])
    for j,e,y in [('Fore',-1,-1.14),('Hind',1,1.54)]:
        b=j+l
        form([B,duo(B,b,.217),duo(B,b,.584),duo(B,b,.821)]+[b]*6,
             [(s*x,y+d,z,w,h,c) for x,d,z,w,h,c in [
             (.806,.01,3.002 if e<0 else 2.982,.361,.392,blue),
             (.844,.04,2.472,.637,.792,grey),(.937,-.071,1.89,.635,.762,blue),
             (.97,-e*.174,1.315,.519,.54,blue),(.979,-e*.161,1.15,.463,.468,deep),
             (.973,.116,.818,.416,.439,blue),(.97,.06,.52,.391,.376,deep),
             (.971,-.05,.351,.481,.484,blue),(.972,-.106,.104,.498,.558,deep),
             (.972,-.101,.02,.426,.481,ink)]],16,hide,'z')
    # Shoulder growth, rooted in the cuirass.
    for tag,arr in [('stub',[(1,-1.23,2.332,.492,.594,ink),(1.39,-1.136,2.536,.72,.711,iron),
                             (1.54,-1.102,2.576,.56,.54,clay)]),
                    ('tip',[(1.431,-1.176,2.526,.656,.598,slag),(1.701,-1.101,2.64,.686,.584,iron),
                            (1.982,-.841,2.98,.453,.416,edge),(2.254,-.271,3.56,.02,.02,slag)])]:
        form(B,[(s*x,*row) for x,*row in arr],9,('BRK_arms_'+tag+l,satin),'x')
# Nose horn with a recurved cutting edge.
for tag,arr in [('stub',[(-3.31,1.774,.433,.43,deep),(-3.36,2.038,.53,.571,iron),(-3.41,2.282,.466,.445,clay)]),
                ('tip',[(-3.37,2.118,.521,.55,slag),(-3.417,2.396,.493,.497,iron),
                        (-3.518,2.918,.338,.361,edge),(-3.722,3.488,.202,.222,iron),
                        (-4.087,4.013,.108,.154,grey),(-4.493,4.457,.014,.02,mist)])]:
    form(C,[(0,*r) for r in arr],12,('BRK_head_'+tag,satin),'z')
form(C,[(0,-2.713,2.318,.422,.422,deep),(0,-2.65,2.69,.351,.362,iron),
        (0,-2.626,2.966,.213,.221,edge),(0,-2.738,3.41,.013,.017,slag)],10,shine,'z')
flow([B,R,R,duo(R,T,.68),T],[(0,2.134,2.669,.235,.217,deep),(0,2.546,2.477,.18,.176,grey),
    (0,2.759,1.98,.147,.172,blue),(0,2.859,1.682,.134,.167,deep),(0,3.002,1.445,.184,.211,blue)])
for tag,arr in [('stub',[(2.917,1.655,.19,deep),(3.014,1.4,.213,edge),(3.051,1.283,.198,clay)]),
                ('tip',[(3.009,1.379,.212,slag),(3.126,1.039,.375,iron),(3.231,.833,.296,edge),(3.46,.528,.023,slag)])]:
    form(T,[(0,y,z,w,w,c) for y,z,w,c in arr],9,('BRK_tail_'+tag,satin),'z')

# Wide nails meet a common plantar pad. The rear hock folds backwards.
for s,l in sides:
    for j,y in [('Fore',-1.14),('Hind',1.54)]:
        b=j+l
        for u in [-1,0,1]:
            form(b,[(s*.971+u*dx,y-yy+.128*abs(u),z,r,h,c) for dx,yy,z,r,h,c in [
                (.301,.354,.413,.112,.115,ink),(.35,.456,.287,.169,.193,blue),
                (.36,.529,.197,.185,.201,grey),(.369,.558,.068,.167,.177,mist),
                (.369,.52,.023,.16,.146,iron)]],9,shine,'z')
        # Folds at the ankle and tendon.
        for z,w,d in [(.518,.422,.049),(.642,.411,.083),(.757,.421,.115)]:
            form(b,[(s*.972,y+d,z+.077,w*.897,w*.975,deep),
                    (s*.972,y+d,z,w,w*1.051,blue),
                    (s*.972,y+d,z-.055,w*.935,w*.976,deep)],14,hide,'z')
        for i in range(3):
            u=.12*i
            flow([duo(B,b,.21),duo(B,b,.49),duo(B,b,.74),b],
                 [(s*x,y+v,z,w,h,c) for x,v,z,w,h,c in [
                     (1.303,.423-u,2.491,.082,.086,blue),(1.491,.241-u,2.067,.084,.089,grey),
                     (1.434,.111-u,1.704,.069,.065,blue),(1.258,.056-u,1.289,.019,.02,deep)]],7,hide,Y)
    # Commissure, nostril shell, brow and flared cheek.
    def cheek(rows,key=hide,count=9,b=C):
        flow(b,[(s*x,*r) for x,*r in rows],count,key)
    cheek([(.124,-3.872,1.217,.062,.038,deep),(.488,-3.682,1.213,.059,.041,ink),
           (.577,-3.442,1.219,.035,.036,ink),(.539,-3.135,1.284,.022,.032,deep)])
    for pad in [False,True]:
        d=.038 if pad else 0
        cheek([(.303+d,-3.864-d,1.449,.081,.07,ink if pad else grey),
               (.507+d,-3.777-d,1.566,.131-d,.139-d,ink if pad else grey),
               (.598+d,-3.523-d,1.683,.139-d,.146-d,ink if pad else blue),
               (.58+d,-3.391-d,1.556,.053,.044,deep)],glass if pad else hide)
    cheek([(.569,-2.99,2.141,.09,.094,deep),(.737,-2.682,2.23,.081,.174,ink),
           (.799,-2.432,2.289,.11,.208,ink),(.791,-2.334,2.279,.021,.046,deep)])
    cheek([(.693,-2.809,2.182,.026,.021,ambre),(.773,-2.644,2.208,.086,.106,fire),
           (.816,-2.524,2.252,.056,.089,ambre),(.829,-2.418,2.302,.012,.011,clay)],glow,12,'Lid'+l)
    form('Lid'+l,[(s*x,-2.647,2.217,w,h,c) for x,w,h,c in [(.793,.056,.094,rust),
        (.851,.045,.082,ink),(.866,.024,.047,ink)]],10,glass,'x')
    cheek([(.471,-2.951,2.32,.146,.137,slag),(.699,-2.708,2.364,.163,.133,iron),
           (.842,-2.356,2.521,.142,.24,edge),(.897,-1.923,2.837,.011,.026,slag)],shine)
    cheek([(.503,-2.918,2.384,.091,.06,clay),(.819,-2.676,2.421,.058,.047,ambre),
           (.946,-2.354,2.591,.041,.041,fire),(.872,-2.146,2.689,.014,.012,clay)],glow)
    for i in range(3):
        d=.169*i
        cheek([(.531,-2.985+d,1.916-d,.068,.08,deep),(.774,-2.614+d,1.93-d,.107,.161,blue),
               (.923,-2.19+d,2.181-d,.151,.174,grey),(.936,-1.922+d,2.379-d,.023,.025,deep)])
    cheek([(.722,-2.022,2.996,.069,.064,deep),(.918,-1.907,3.327,.142,.078,rust),
           (1.113,-1.799,3.61,.022,.017,clay)],hide,10,'Ear'+l)
# Forged plates: several overlapping chevrons, wider over the withers.
def vault(y,z,w,h,reach):
    def arc(i,row,a):
        t,v,c=row
        r=cos(a)
        p=(w*r*v,y+t*reach-.319*abs(r),z+h*sin(a)*v-.54*r*r)
        return p,mix(c,slag,.243*(1-cos(8*a)))
    weave(shine,B,[(-.68,.37,slag),(-.37,.76,iron),(.018,.967,iron),(.246,1,edge),
                   (.295,.967,mist),(.343,.913,slag),(.439,.816,rust),(.693,.412,slag)],20,arc)
    for s,l in sides:
        flow(B,[(s*w*x,y+reach*t-.319*x,z+h*v-.54*x*x,r,r*.79,c) for x,t,v,r,c in [
            (.071,-.128,.943,.031,rust),(.477,-.08,.836,.057,ambre),
            (.729,.029,.662,.048,fire),(.926,.202,.411,.028,clay)]],7,glow,Y)
for row in [(-1.107,3.37,1.195,.821,1.19),(-.449,3.282,1.412,.749,1.176),
            (.172,3.02,1.409,.686,1.164),(.738,2.963,1.308,.588,1.097),
            (1.256,2.98,1.202,.528,1.049),(1.765,2.879,1.116,.477,.977),
            (2.119,2.689,.918,.379,.794)]:
    vault(*row)
for s,l in sides:
    # Lower edges sweep back across the ribs, leaving the legs free.
    for i in range(4):
        y=-.637+.443*i;h=.108*i
        flow(B,[(s*x,y+v,z-h,w,r,c) for x,v,z,w,r,c in [
            (1.04,-.213,3.177,.103,.141,iron),(1.242,.011,2.921,.192,.339,edge),
            (1.312,.27,2.564,.156,.326,iron),(1.338,.594,2.252,.059,.148,slag),
            (1.293,.826,2.167,.012,.026,clay)]],9,shine)
    # Split ore veins outline the leading surfaces.
    key='BRK_arms_tip'+l
    for i in range(3):
        d=i*.191
        flow(B,[(s*x,y+d,z-d,w,h,c) for x,y,z,w,h,c in [
            (1.451,-1.709,2.525,.079,.092,slag),(1.729,-1.706,2.837,.143,.182,iron),
            (1.946,-1.318,3.244,.153,.192,edge),(2.23,-.72,3.735,.099,.121,iron),
            (2.358,-.287,3.952,.012,.015,slag)]],8,(key,satin),Y)
        flow(B,[(s*x,y+d,z-d,r,r,c) for x,y,z,r,c in [
            (1.588,-1.793,2.68,.021,iron),(1.934,-1.698,2.936,.072,aqua),
            (2.137,-1.17,3.383,.051,white),(2.341,-.668,3.764,.021,aqua)]],7,(key,vent))
    for i in range(3):
        d=.121*i
        flow(C,[(s*x,y+d,z,r,r*.862,c) for x,y,z,r,c in [
            (.213+d*.986,-3.846,2.214,.062,rust),(.247+d*.906,-3.79,2.49,.081,ambre),
            (.181+d*.599,-3.821,2.926,.054,fire),(.104+d*.337,-3.944,3.488,.04,ambre),
            (.051+d*.191,-4.216,4.072,.014,rust)]],7,('BRK_head_tip',hot),Y)
    flow(T,[(s*x,y,z,w,h,c) for x,y,z,w,h,c in [
        (.021,3.024,1.321,.074,.075,slag),(.25,3.128,1.128,.167,.181,edge),
        (.383,3.255,.918,.13,.132,iron),(.319,3.528,.628,.019,.02,slag)]],9,('BRK_tail_tip',satin))
    flow(T,[(s*x,y,z,r,r,c) for x,y,z,r,c in [
        (.099,3.122,1.292,.041,iron),(.204,3.402,1.025,.068,aqua),
        (.261,3.461,.85,.055,white),(.301,3.496,.706,.024,aqua)]],8,('BRK_tail_tip',vent),Y)
# Keeled crest behind the collar.
for i,(y,z,h) in enumerate([(-.973,3.964,.942),(-.32,3.815,.804),(.297,3.55,.626),(.878,3.32,.443)]):
    form(B,[(0,y+d*h,z+v*h,w*h,r*h,c) for d,v,w,r,c in [
        (0,-.258,.34,.396,slag),(.089,.108,.362,.342,iron),(.17,.276,.275,.283,edge),
        (.24,.396,.227,.246,clay),(.457,.705,.157,.172,iron),(.716,1,.016,.019,slag)]],8,shine,'z')

# Iron oxides follow the grain around the kneecap, not the foot.
for s,l in sides:
    for j,e,y in [('Fore',-1,-1.14),('Hind',1,1.54)]:
        b=j+l
        for i in range(2):
            d=i*.154
            form([duo(B,b,.704),duo(B,b,.798),duo(B,b,.928),b],
                 [(s*x,y+v-e*.121,z-d,w,h,c) for x,v,z,w,h,c in [
                     (.969,-.019,1.823,.582-.04*i,.64-.04*i,deep),
                     (.969,-.006,1.639,.653-.055*i,.669-.04*i,blue),
                     (.969,-.031,1.561,.621-.058*i,.641-.05*i,grey),
                     (.969,-.058,1.495,.546-.04*i,.584-.043*i,deep)]],17,hide,'z')
    # Rib plates are iron scale, separate from the ore that breaks free.
    for i in range(3):
        d=.446*i
        flow(B,[(s*x,y+d,z-.094*i,w,h,c) for x,y,z,w,h,c in [
            (1.164,-.562,2.831,.054,.066,deep),(1.423,-.329,2.693,.092,.124,slag),
            (1.481,-.122,2.473,.091,.136,iron),(1.453,.057,2.309,.051,.081,clay),
            (1.33,.182,2.221,.021,.015,deep)]],8,shine,Y)
# Kiln dust in the creases, with cooler flakes on the exposed ridge.
for (name,mat),(vs,fs,cs,ws) in batch.items():
    if mat not in (satin,scales): continue
    for i,(x,y,z) in enumerate(vs):
        grains=sin(32.74*x+12.61*y-28.12*z)*cos(17.3*y-23.43*x)
        cs[i]*=1+.236*grains
        if mat==scales and z<1.4:
            cs[i]=mix(cs[i],rust,.34*(1-z/1.4)**2)
# Crystalline fractures at all three naturally narrow planes.
for (name,mat),(vs,fs,cs,ws) in batch.items():
    if name.startswith('BRK_arms_'):
        for i,(x,y,z) in enumerate(vs):
            vs[i]=(x+(1 if x>0 else -1)*.179,y+.169,z)
    if '_stub' not in name:continue
    n=12 if 'head' in name else 9
    for i in range(n):
        x,y,z=vs[-1-i]
        v=.124*cos(i*2.786)
        vs[-1-i]=(x+v,y-v*.34,z+v)
        cs[-1-i]=mix(ink,rust,.5+v*3)
# Shorter scutes over the hams, with an oxide band at the bevel.
for s,l in sides:
    for i in range(3):
        d=i*.323
        flow(B,[(s*x,y+d,z-.17*i,r,h,c) for x,y,z,r,h,c in [
            (.87,1.11,3.117,.161,.141,slag),(1.197,1.252,2.906,.173,.24,iron),
            (1.407,1.483,2.667,.177,.221,edge),(1.498,1.681,2.443,.141,.189,rust),
            (1.498,1.733,2.391,.136,.151,clay),(1.413,1.974,2.128,.011,.016,slag)]],9,shine,Y)
for name in dict.fromkeys(k[0] for k in batch):mesh(name)
def pose(k,t):
    def peak(key,c,a,b):
        return K.seg(t,c-a,c)*(1-K.seg(t,c,c+b)) if k==key else 0
    def tug(c,l,r):return peak('polarity',c/6,l/6,r/6)
    # Hooves brace before the three ores arrive. Flatten the ears during
    # collection, then snap them upright after the reversal of the field.
    coil=tug(1.73,1.53,1.07)
    catch=tug(2.89,.66,.529)
    kick=tug(3.54,.429,.72)
    settle=tug(4.588,.79,1.411)
    load=peak('swipe',.293,.266,.145)
    jab=peak('swipe',.444,.151,.384)
    lift=peak('smash',.349,.312,.137)
    slam=peak('smash',.491,.142,.41)
    yell=peak('roar',.46,.417,.459)
    hurt=peak('flinch',.223,.192,.661)
    fall=K.seg(t,0,.375)*(1-K.seg(t,.63,1)) if k=='topple' else K.seg(t,0,.42) if k=='dead' else 0
    go=1 if k=='run' else .61 if k=='walk' else peak('rush',.487,.464,.503)
    phase=t*tau*(6 if k=='rush' else 2 if k=='polarity' else 1)
    def w(u):return sin(phase-u)*(1-fall)
    down=coil+slam+settle+load
    up=kick+lift+yell
    p={B:V((.044*w(.1)+.207*fall+.164*load-.133*jab,
            .328*coil+.163*load-.254*catch-.353*(jab+slam+kick)+.247*hurt,
            .064*w(.63)-.273*down-.106*catch+.37*up-.473*fall+go*.12*sin(phase*2-.56))),
       C:[(X,2.31*w(.893)+6*down+11*catch-25*up-17*jab+7*fall+5*go-8*hurt),
          (Y,3.48*w(.967)+10*catch-9*kick-13*hurt+10*fall),
          (Z,3*w(.536)-16*load+12*jab-9*hurt+4*fall)],
       R:[(X,6*w(.401)+18*go+14*coil+32*kick+6*slam+29*fall),
          (Y,9*w(.78)+7*catch-9*settle),(Z,8*w(.113)+6*lift)],
       T:[(X,8*w(1.315)+23*catch-8*kick+9*settle+12*lift+17*go),
          (Y,9*w(1.512)+7*load-7*hurt)]}
    for s,l in sides:
        p['Lid'+l]=V((1,1,1-.967*max(fall,peak('idle',.713,.032,.047),.9*hurt,.77*slam,.73*catch,.32*coil)))
        p['Ear'+l]=[(X,-7*w(.74+s*.284)-24*catch+9*kick-5*fall),
                     (Y,s*(5*w(.623+s*.379)+13*load+16*go+13*coil+10*fall))]
        for j,e in [('Fore',-1),('Hind',1)]:
            v=e*s
            y=v*.52*go*w(.14)+e*(.179*coil+.31*catch+.334*kick+.124*settle+.282*fall)
            z=.338*go*(max(0,v*w(1.54)-.192)/.808)**2
            if e<0:
                z+=.68*lift+.276*yell+.218*kick+.31*load*(s>0)+.239*tug(.79,.433,.527)*(s<0)
                y+=.31*lift-.29*(slam+jab)
            p[j+l]=V((s*(.123*coil+.161*catch+.14*kick+.383*fall),y,z))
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
                        roar=1.75,flinch=1.42,topple=3,dead=4.5,polarity=6).items():
    key(name,length)
K.export(str(Path(__file__).resolve().parents[2]/'assets/monsters/LodestoneRhino.glb'))
