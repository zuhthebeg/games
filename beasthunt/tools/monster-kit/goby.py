"""SailGoby | a territorial mudskipper in the pools left by Tide Atlas.
Hand-off: faces -Y (+Z in game); paired fins prop up the gill baskets.
Bind height 5.162m, floor .023m. spawnfoam: scoop .48, lift 1.04,
spit 1.43, land at 1.75, split at 1.99, land at 2.87, recover by 5.2.
stillwater omits the second pulse when both distributors break.
BRK_head bill, BRK_arms pectoral spurs, BRK_tail caudal flag.
"""
from math import pi, tau, sin, cos
from pathlib import Path
import bpy
import bmesh
from mathutils import Vector as V
import kit as K
from kit import X,Y,Z

K.reset(34971)
bpy.data.objects.remove(K.state['mbo'],do_unlink=True)
sides=[(-1,'L'),(1,'R')]
H,B,N,J,T,U,F='Hips','Belly','Skull','Jaw','Tail','Fan','Sail'
K.bone(H,(0,0,.89),(0,.86,.89))
K.bone(B,(0,0,1.31),(0,-1.24,1.77),H)
K.bone(N,(0,-1.24,1.77),(0,-3.37,1.78),B)
K.bone(J,(0,-1.97,1.54),(0,-3.36,1.17),N)
K.bone(T,(0,1.27,.88),(.29,2.76,.79),H)
K.bone(U,(.29,2.76,.79),(1.38,4.5,1.39),T)
K.bone(F,(0,-.49,2.21),(0,.16,4.15),B)
for s,l in sides:
    K.bone('Fin'+l,(s*1.02,-.96,1.38),(s*1.99,-.77,.55),B)
    K.bone('Palm'+l,(s*1.99,-.77,.55),(s*2.98,-1.84,.14),'Fin'+l)
    K.bone('Orb'+l,(s*.716,-2.276,2.969),(s*.64,-2.68,2.883),N)
    K.bone('Gills'+l,(s*1.13,-2,1.78),(s*1.66,-2,1.78),N)
    K.SCALE.add('Gills'+l)
    K.bone('Lid'+l,(s*.716,-2.276,2.969),(s*.716,-2.276,2.389),N)
# Surface painter. Each ring can have a different frame, pigment and weight.
def rgb(h):
    if not isinstance(h,str):
        return h
    return V(tuple((v/255)**2.2 for v in bytes.fromhex(h)))

def mix(a,b,t):
    return rgb(a).lerp(rgb(b),max(0,min(1,t)))

scales=K.material('Scales',(1,1,1),(.011,.005,.003),1,rough=.43)
metal=K.material('Coral',(1,1,1),(.027,.006,.002),1,rough=.36,metal=.39)
hot=K.material('Brine',(1,1,1),(.03,.77,1),.56,rough=.24)
eye=K.material('Obsidian',(1,1,1),rough=.2)
ivory=K.material('Pearl',(1,1,1),(.22,.31,.37),.43,rough=.32)
skin='SailGoby'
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
        # across the folds, blades or adjacent plates.
        arm=bpy.data.armatures.new('Mantle')
        rig=bpy.data.objects.new('Mantle',arm)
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

navy,ink,teal,blue,sea,aqua,ice,white='182843','0a101c','085758','137f91','2fae9c','52efe1','a4f8df','fff4d7'
pink,plum,gold,red,sun='ff826d','691833','ffbf3b','db3923','ff7126'
wet=(skin,scales)
shell=(skin,metal)
shine=(skin,hot)

def drop(b,xyz,size,c,key=wet,n=14):
    x,y,z=xyz
    a,d,h=size
    form(b,[(x,y,z+h*sin(t),a*cos(t),d*cos(t),c) for t in [-1.53,-1.06,-.56,0,.56,1.06,1.53]],n,key,'z')

# The caudal peduncle bends to one side even in repose.
trunk=[(0,-2,1.82,.9,.72,blue),(0,-1.51,1.8,1.44,1.04,navy),
       (0,-.88,1.58,1.52,1.23,teal),(0,-.43,1.42,1.48,1.22,blue),
       (0,.22,1.21,1.31,1.136,teal),(0,.77,1,1.14,.95,blue),
       (0,1.27,.9,.88,.832,teal),(.04,1.91,.79,.641,.702,blue),
       (.17,2.4,.78,.444,.584,teal),(.29,2.76,.79,.34,.483,navy),
       (.49,3.11,.86,.233,.36,blue)]
def tone(i,a,p,c):
    return mix(c,white,-sin(a)*3-1.68)
form([N,blend(N,B,.7),B,blend(B,H,.37),blend(B,H,.75),H,blend(H,T,.25),T,T,blend(T,U,.42),U],trunk,32,tint=tone)
# Dorsal fin and caudal flag. Stretch a folded, double-skinned web
# between curved rays. Vary tension and margin separately on each bay.
def membrane(bone,spokes,width,arch,trim,key=wet,leading=.045):
    m=len(spokes)-1
    def pos(i,t):
        a,b=spokes[i]
        return V(a).lerp(V(b),t)+arch*(sin(t*pi)*(1-.41*i/m))
    ts=[0,.19,.39,.56,.68,.77,.83,.9,.94,.979,1]
    def fn(k,t,angle):
        j=round(angle/tau*8*m)
        side=1 if j<4*m else -1
        d=j/4 if side>0 else 2*m-j/4
        i=min(int(d),m-1);f=d-i
        scallop=sin(f*pi)
        u=t*(1-trim*scallop*t**3)
        thick=(.043+.021*cos(d*pi*2))*(1-.58*t)
        p=pos(i,u).lerp(pos(i+1,u),f)+width*(side*thick if d not in (0,m) else 0)
        c=[ink,plum,red,sun,red,plum,navy,teal,aqua,sea,navy][k]
        if k in (3,4) and (i%2 or k==4):
            c=mix(red,gold,scallop*(.88 if k==4 else .54))
        return p,mix(c,navy,.24*cos(2*pi*d)**2)
    weave(key,bone,ts,8*m,fn)
    for j in range(m+1):
        rows=[]
        for t,c in zip([0,.27,.55,.79,.945,1.024],[ink,sea,gold,white,gold,pink]):
            r=(leading if j==0 else .058)*(1-.29*t) if t<1 else .006
            rows.append((*pos(j,t),r,r,c))
        flow([bone(round(i*2),0) for i in range(6)] if callable(bone) else bone,rows,7,
             shell if key==wet else key,width)
spokes=[]
for i,(y,z) in enumerate([(.24,5.13),(.83,4.86),(1.3,4.72),(1.74,4.54),(2.16,4.27),
                           (2.44,3.96),(2.62,3.55),(2.65,3.09),(2.53,2.68),(2.32,2.24),(2.1,1.87)]):
    q=i/10
    spokes.append(((0,-1.35+2.86*q,2.16-1.13*q),(.68*sin(.48+i*.491),y,z)))
membrane(lambda i,j: blend(B if min(j,80-j)<17 else H,F,min(1,i*.28)),
         spokes,X,V((.37,-.49,.276)),.113,leading=.117)
tail=V((.81,-.586,0))
caudal=[]
for i,(x,y,z) in enumerate([(1.68,4.41,2.924),(1.75,4.53,2.54),(1.81,4.66,2.18),
                           (1.84,4.71,1.86),(1.77,4.63,1.483),(1.71,4.58,1.16),
                           (1.76,4.648,.89),(1.81,4.704,.56),(1.812,4.711,.29)]):
    caudal.append(((.393,2.924,1.136-.071*i),(x,y,z)))
flow(U,[(.297,2.8,.839,.22,.326,navy),(.56,3.19,.936,.18,.41,teal),
        (.85,3.59,1.163,.082,.538,sea)],12,('BRK_tail_stub',metal),tail)
membrane(U,caudal,tail,V((-.139,.04,.039)),.082,('BRK_tail_tip',scales),.074)
# Snout, wide oral cavity and lower jaw. Arch the corners towards the eyes.
form(N,[(0,-1.33,1.899,1.28,.741,navy),(0,-1.78,1.903,1.57,.943,teal),
        (0,-2.32,2.047,1.636,.793,blue),(0,-2.74,2.117,1.463,.551,sea),
        (0,-3.16,2.034,1.118,.333,teal),(0,-3.36,1.968,.589,.147,navy)],32)
form(J,[(0,-1.39,1.26,.86,.49,ice),(0,-2,1.228,1.47,.625,sea),
        (0,-2.54,1.161,1.52,.514,ice),(0,-3.12,1.234,1.267,.378,white),
        (0,-3.396,1.307,.825,.243,ice),(0,-3.57,1.443,.401,.078,sea)],32)
drop(J,(0,-2.626,1.468),(1.493,.86,.201),plum)
drop(J,(0,-2.964,1.5),(.846,.542,.241),pink)
drop(N,(0,-2.73,1.837),(1.373,.652,.149),ink)
drop(N,(0,-2.254,1.626),(1.351,.516,.341),plum)
for s,l in sides:
    def at(x,y,z):return V((s*x,y,z))
    def line(b,rows,key=wet,axis=Z,n=9):
        flow(b,[(s*x,y,z,r,h,c) for x,y,z,r,h,c in rows],n,key,axis)
    line(N,[(0,-3.33,1.871,.136,.119,navy),(.56,-3.296,1.884,.137,.151,teal),
            (1,-3.133,1.878,.144,.152,blue),(1.369,-2.83,1.774,.137,.167,navy),
            (1.57,-2.463,1.596,.145,.139,ink),(1.53,-2.207,1.414,.072,.088,navy)])
    line(J,[(-.021,-3.51,1.505,.088,.109,teal),(.56,-3.468,1.49,.126,.132,sea),
            (1,-3.317,1.419,.121,.142,sea),(1.363,-3,1.368,.123,.156,blue),
            (1.504,-2.572,1.351,.133,.133,teal),(1.483,-2.246,1.441,.097,.081,navy)])
    for i in range(7):
        a=.11+i*.194;x,y=1.535*sin(a),-2.408-.937*cos(a)
        h=1.935-.164*(a/1.4)**3
        line(N,[(x,y,h,.118,.126,gold),(x,y-.043,h-.118,.099,.076,white),
                (x*.968,y-.119,h-.279-.064*(i in (1,5)),.014,.017,ice)],shell,X,7)
    # The iris is grown as part of the cornea; no stacked spheres.
    form(N,[(s*.64,-2.041,2.319,.728,.851,navy),(s*.688,-2.041,2.863,.721,.735,blue),
            (s*.743,-2.036,3.263,.624,.532,teal),(s*.812,-1.917,3.523,.421,.382,navy),
            (s*.922,-1.781,3.798,.139,.123,sea),(s*1.013,-1.696,3.909,.023,.034,aqua)],18,wet,'z')
    orb='Orb'+l
    def lens(i,row,a):
        d,r,c=row
        offset=.616*r*cos(a); rise=.641*r*sin(a)+s*.193*offset
        return at(.716+.35*d, -2.276-.938*d,2.969)+V((offset,.373*s*offset,rise)),c
    weave((skin,eye),orb,[(-.19,.74,navy),(.108,1,blue),(.297,.958,teal),(.392,.884,ink),
        (.455,.797,ink),(.479,.767,gold),(.507,.706,sun),(.56,.57,gold),(.586,.476,white),
        (.594,.444,ink),(.632,.33,ink),(.648,.06,ink)],24,lens)
    drop(orb,at(.796,-2.914,3.111),(.075,.064,.084),white,(skin,ivory),9)
    # Mudskippers draw a wet fold up from below the eye.
    # Its hinge is canted with the orbit.
    def lid(i,v,a):
        r=.769 if cos(a)>=0 else .685
        d=r*cos(v)*cos(pi*.5*sin(a))
        w=.944*r*sin(pi*.5*sin(a))
        return at(.716+.35*d,-2.276-.938*d,2.969)+V((w,.373*s*w,-r*sin(v))), [ice,teal,blue,teal,teal,teal,navy][i]
    weave(wet,'Lid'+l,[.961,1.089,1.435,1.836,2.172,2.604,2.92],24,lid)
    line(N,[(.086,-2.557,2.885,.069,.094,teal),(.304,-2.905,3.247,.147,.147,navy),
            (.689,-2.792,3.474,.176,.194,blue),(1.098,-2.422,3.589,.189,.211,teal),
            (1.318,-2.037,3.683,.117,.124,sea),(1.435,-1.688,3.806,.017,.017,aqua)])
    # Operculum and pectoral basket
    form('Gills'+l,[(s*1.283,-2.498,1.891,.324,.381,teal),(s*1.31,-2.132,1.893,.463,.606,navy),
            (s*1.294,-1.741,1.856,.553,.727,sea),(s*1.333,-1.577,1.842,.504,.661,ice),
            (s*1.341,-1.52,1.844,.463,.553,ink),(s*1.18,-1.383,1.835,.339,.471,navy)],16)
    flow('Fin'+l,[(s*.92,-1.18,1.51,.481,.48,ink),(s*1.41,-.98,1.19,.636,.551,sea),
                 (s*1.83,-.68,.85,.52,.44,teal),(s*2.06,-.748,.478,.291,.281,navy)],16,width=Y)
    palm='Palm'+l
    form(palm,[(s*1.96,-.55,.507,.23,.223,teal),(s*2.12,-1,.337,.489,.279,blue),
               (s*2.28,-1.362,.224,.631,.201,navy),(s*2.437,-1.616,.192,.607,.161,ink)],16)
    fan=[]
    for i in range(9):
        a=i*.236-.456
        r=1.366+.276*cos(a)
        fan.append((at(1.88+.085*i,-1.06,.278),at(2.13+r*sin(a),-.926-r*cos(a),.152+.067*cos(i*.71))))
    membrane(palm,fan,Z,V((.141*s,0,-.059)),.109)
    line(palm,[(2.29,-.885,.397,.198,.16,blue),(2.76,-1.06,.278,.169,.129,navy),
               (3.04,-1.173,.233,.099,.084,sea)],('BRK_arms_stub'+l,metal))
    line(palm,[(2.581,-1.077,.263,.161,.144,navy),(2.951,-1.206,.283,.226,.193,sea),
               (3.364,-1.245,.379,.177,.186,aqua),(3.708,-1.227,.578,.126,.115,ice),
               (4.084,-1.087,.998,.018,.018,white)],('BRK_arms_tip'+l,hot))
    drop(H,(s*.585,.65,.29),(.38,.732,.266),teal)
    line(H,[(.558,.21,.177,.123,.097,ink),(.844,.547,.288,.231,.213,teal),
            (1.04,1.094,.545,.26,.182,blue),(1.121,1.311,.767,.17,.125,sea),
            (1.167,1.641,.985,.031,.026,ice)],wet,X,10)
    line(N,[(.02,-3.23,1.991,.096,.097,navy),(.431,-3.182,2.069,.164,.156,sea),
            (.798,-3.103,2.168,.099,.113,blue)],('BRK_head_stub',metal))
    line(N,[(-.024,-3.421,1.989,.175,.174,teal),(.371,-3.361,2.081,.21,.191,sea),
            (.681,-3.23,2.173,.184,.164,ice),(.891,-3.112,2.323,.099,.115,ice),
            (.967,-2.97,2.539,.011,.011,white)],('BRK_head_tip',hot))
    # Cheek crescents and glints.
    g='Gills'+l
    for i in range(3):
        v=.082*i
        line(g,[(1.485,-2.401+v,2.157+.07*i,.029,.028,ink),
                (1.699+.047*i,-2.188+v,2.02+.096*i,.061,.066,blue),
                (1.778+.043*i,-1.986+v,1.817+.116*i,.087,.08,aqua),
                (1.685+.038*i,-1.946+v,1.597+.123*i,.014,.023,ice)],wet,Y,7)
    for j in range(4):
        drop(N,at(.27+j*.154,-2.966+.086*j,2.477+.018*j),(.062,.111,.126),aqua,shine,7)
    # Iridescent spots span the shoulder and tail. Vary spacing around
    # lateral line so they follow the taper instead of forming a grid.
    for i in range(2,10):
        x,y,z,w,h,c=trunk[i]
        b=[B,blend(B,H,.37),blend(B,H,.75),H,blend(H,T,.25),T,T,blend(T,U,.42)][i-2]
        for j in range(4):
            theta=.06+.323*j+.114*sin(i*2)
            r=.108-.006*i+.023*sin(i+2*j)
            if i==7 and j==2:continue
            if j==1:r+=.082
            p=V((x+s*(w-.035)*cos(theta),y+.065*cos(j*2),z+(h-.035)*sin(theta)))
            drop(b,p,(r*.627,r*(1.09+.37*sin(i)),r*1.22),aqua if j!=1 else navy,wet,8)
            if j==1:
                drop(b,p+at(.038,0,.021),(r*.499,r*.69,r*.877),ice,shine,7)
        # Pointed scutes at the back.
        line(b,[(s*x+.091,-.17+y,z+h*.65,.111,.09,navy),(.192+s*x,y,z+h*.953,.149,.122,sea),
                (.346+s*x,y+.376,z+h+.128,.019,.017,ice)],shell,X,7)
    for i in range(4):
        line('Fin'+l,[(1.303,-.822-.131*i,1.589-.101*i,.046,.048,navy),
                      (1.765,-.571-.164*i,1.329-.049*i,.097,.092,teal),
                      (2,-.542-.15*i,.99-.095*i,.061,.074,ice),
                      (2.142,-.581-.113*i,.782-.068*i,.024,.024,blue)],wet,Y,7)

for name in dict.fromkeys(k[0] for k in batch):mesh(name)

def pose(k,t):
    from math import asin,degrees,radians
    def pulse(x,c,l,r):return K.seg(x,c-l,c)*(1-K.seg(x,c,c+r))
    def beat(name,c,l,r):return pulse(t,c,l,r) if k==name else 0
    def surge(delay=0):
        if k not in ('spawnfoam','stillwater'):return (0,)*5
        x=t*5.2-delay
        return (pulse(x,.48,.469,.58),pulse(x,1.043,.58,.39),pulse(x,1.431,.35,.664),
                pulse(x,2.73,.83,.376) if k=='spawnfoam' else 0,
                pulse(x,3.496 if k=='spawnfoam' else 2.357, .55 if k=='spawnfoam' else .77,1.64 if k=='spawnfoam' else 2.8))
    load,lift,jet,wave,tire=surge()
    cry=beat('roar',.46,.44,.51)
    hit=beat('flinch',.17,.165,.697)
    fall=K.seg(t,.029,.267)*(1 if k=='dead' else 1-K.seg(t,.65,.981)) if k in ('topple','dead') else 0
    bite=beat('swipe',.38,.132,.361)
    rear=beat('swipe',.23,.211,.149)+beat('smash',.274,.262,.16)
    slam=beat('smash',.456,.161,.47)
    dash=K.seg(t,.197,.339)*(1-K.seg(t,.656,.896)) if k=='rush' else 0
    run=1 if k=='run' else .66 if k=='walk' else dash
    f=tau*t*(4 if k=='rush' else 1)
    breath=sin(f)*(k=='idle')
    pitch=2.29*breath+7*load-22*lift-6*jet-4*wave+8*tire-10*cry-9*hit+12*fall+4*bite-16*rear+8*slam-5*run*(1+cos(2*f))
    nod=-2.1*breath-4*load-4*lift+12*jet+2*wave-4*tire-13*cry-5*hit-6*fall+3*bite+7*rear-4*slam+4*run
    yaw=6*breath+11*wave-4*tire+14*hit+14*fall+23*rear-21*bite+5*sin(f)*run
    gape=2+2*breath+5*load+10*lift+22*jet+7*wave+2*tire+26*cry+14*hit+18*rear-2*bite-1*slam+3*run
    p={B:[(X,pitch)],N:[(X,nod),(Z,yaw),(Y,-7*fall+5*hit-6*rear+4*bite)],J:[(X,gape)]}
    for s,l in sides:
        # Cancel chest pitch and solve the outward bend from the wrist
        # height. The pelvic pads stay planted while each hand rows.
        a,b,_=K.B['Fin'+l]
        dz=a.y*sin(radians(pitch))+(a.z-1.31)*(cos(radians(pitch))-1)
        stroke=run*max(0,s*sin(f))
        dest=(b.z-a.z)-dz+.363*stroke+.876*rear+.713*lift+.316*cry
        u=V((b.x-a.x,b.z-a.z)).length
        angle=degrees(asin((b.z-a.z)/u)-asin(max(-1,min(1,dest/u))))
        p['Fin'+l]=[(Y,s*angle),(X,-pitch)]
        p['Palm'+l]=[(X,-14*stroke-17*rear-9*lift),(Z,run*31*cos(f)-s*(13*load-17*jet+23*wave)),(Y,-s*angle)]
        p['Gills'+l]=[('s',1+.061*breath+.29*load+.581*lift+.142*wave+.211*cry+.172*rear-.078*tire)]
        blink=beat('idle',.632+s*.004,.06,.068)+fall
        p['Lid'+l]=[(V((.938,s*.35,0)),-115*blink-17*load-11*jet-21*hit)]
        p['Orb'+l]=[(Z,s*(5*sin(f+s)*int(k=='idle')-12*lift+13*jet+11*fall+15*rear)),(X,5*breath-9*load+14*lift+4*jet+17*fall)]
    a,b,c,d,e=surge(.107)
    p[F]=[(X,-7+5*breath-14*a+18*b-8*c+16*d-15*e-19*fall-7*run-16*hit+12*cry-16*slam),
          (Y,6*breath+12*a+14*b-14*c-14*d+10*e+10*fall)]
    p[T]=[(X,4+2*breath+6*load+11*jet+12*wave+7*slam+7*run),
          (Z,8*breath-9*load+13*lift-7*jet+22*wave-8*tire+run*17*sin(f-.97)+6*hit+14*fall-15*bite)]
    p[U]=[(X,3*sin(f-.97)*(k=='idle')+8*a-2*b+6*c-9*d+7*e+7*run+4*fall),
          (Z,8*sin(f-.87)*(k=='idle')-6*a+9*b-4*c+17*d-8*e+run*18*sin(f-1.72)+17*fall)]
    return p

for name,length in dict(idle=3,walk=1.1,run=.74,swipe=1.52,smash=2,rush=3.25,
                        roar=1.75,flinch=1.5,topple=3,dead=4.6,spawnfoam=5.2,stillwater=5.2).items():
    K.key_action(name,length,lambda t:pose(name,t))
K.export(str(Path(__file__).resolve().parents[2]/'assets/monsters/SailGoby.glb'))
