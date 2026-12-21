"""KilnPelican • Q63. Build with bpy beside kit.py, +Z forward in glTF.
Kilnwind: gular load → tip out the clinker → wing flare and downbeat → pant.
Head = beak hook, arms = primary fans, tail = ash rudder. Feet at .018.
Batching and two-link solver adapted from lacquer.py.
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
H,B,N,C,T,J,F='Hips','Keel','Neck','Skull','Rudder','Bill','Gular'
K.bone(H,(0,0,1.55),(0,0,2))
K.bone(B,(0,0,1.77),(0,-.8,2.26),H)
K.bone(N,(0,-.67,2.23),(0,-.74,3.35),B)
K.bone(C,(0,-.74,3.35),(0,-1.95,3.57),N)
K.bone(T,(0,1.3,1.84),(0,3.31,2.03),B)
K.bone(J,(0,-1.45,3.38),(0,-3.99,2.94),C)
K.bone(F,(0,-1.56,3.29),(0,-2.79,2.18),J)
K.bone('Plume',(0,-.99,3.91),(0,.6,4.16),C)
leg=[(.635,.03,1.66),(.73,.58,.83),(.78,-.22,.179),(.78,-1.04,.099)]
for s,l in sides:
    a,b,c,d=[(s*x,y,z) for x,y,z in leg]
    K.bone('Femur'+l,a,b,H)
    K.bone('Tibia'+l,b,c,'Femur'+l)
    K.bone('Foot'+l,c,d,'Tibia'+l)
    K.bone('Wing'+l,(.84*s,-.46,2.22),(1.45*s,.68,2.13),B)
    K.bone('Hand'+l,(1.45*s,.68,2.13),(1.63*s,2.99,1.86),'Wing'+l)
def rgb(h):
    if not isinstance(h,str):
        return h
    return V(tuple((v/255)**2.2 for v in bytes.fromhex(h)))

def mix(a,b,t):
    return rgb(a).lerp(rgb(b),max(0,min(1,t)))

scales=K.material('Down',(1,1,1),rough=.78)
vent=K.material('Saffron',(1,1,1),(1,.28,.01),.66,rough=.32)
hot=K.material('Lava',(1,1,1),(.55,.065,.009),.41,rough=.42)
eye=K.material('Jet',(1,1,1),rough=.15)
satin=K.material('Basalt',(1,1,1),rough=.36,metal=.17)
skin='KilnPelican'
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
        arm=bpy.data.armatures.new('KilnPelicanRig')
        rig=bpy.data.objects.new('KilnPelicanRig',arm)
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
ink='10142b';blue='254065';ash='75909c';ivory='fff0cf';pearl='ccd5c8'
wine='672438';rust='b64525';red='ff5925';gold='ffab32';lemon='ffe07b'
def row(rows):
    return [(0,*r) for r in rows]
# Horizontal keel and braced S-shaped neck.
form(B,row([(-1.44,1.87,.26,.32,ash),(-1.27,1.86,.75,.65,pearl),
    (-.87,1.87,1.07,.89,pearl),(-.25,1.84,1.19,.98,blue),
    (.49,1.87,1.17,.96,blue),(1.08,1.93,.99,.77,ink),
    (1.71,1.92,.68,.48,blue),(2.15,1.88,.25,.19,ink)]),20)
flow([B,B,{B:.4,N:.6},N,N,{N:.46,C:.54},C,C],row([
    (-.76,1.63,.69,.57,ash),(-.98,1.98,.8,.61,pearl),
    (-.8,2.34,.75,.65,ivory),(-.56,2.71,.6,.54,ash),
    (-.49,3.08,.47,.46,pearl),(-.67,3.41,.47,.48,ivory),
    (-1.06,3.65,.65,.64,pearl),(-1.51,3.67,.52,.45,ash)]),20)
form(C,row([(-2,3.55,.34,.29,wine),(-1.8,3.63,.62,.51,ash),
    (-1.49,3.72,.735,.641,ivory),(-1.08,3.71,.73,.66,ivory),
    (-.63,3.68,.56,.48,pearl),(-.29,3.61,.31,.23,blue)]),18)
# Overhanging hook separated at the worn edge.
form(C,row([(-1.51,3.55,.53,.25,blue),(-1.95,3.56,.62,.28,gold),
    (-2.31,3.47,.656,.228,lemon),(-2.9,3.32,.61,.177,gold),(-3.21,3.27,.536,.155,gold)]),16,shine)
flow(C,row([(-3.09,3.29,.546,.164,gold),(-3.6,3.18,.533,.165,red),(-3.97,3.12,.49,.16,gold),
    (-4.24,3.04,.33,.163,rust),(-4.38,2.85,.19,.114,wine),(-4.38,2.66,.019,.016,ink)]),14,('BRK_head_tip',satin))
form(C,row([(-3.11,3.27,.525,.146,rust),(-3.28,3.23,.45,.1,wine)]),12,('BRK_head_stub',satin))
form(J,row([(-1.44,3.35,.45,.15,wine),(-2.04,3.23,.67,.128,rust),(-2.85,3.08,.622,.11,rust),
    (-3.54,2.96,.52,.093,gold),(-4.17,2.914,.22,.072,wine)]),14,shine)
# Recessed, vaulted palate, exposed while the gular folds open.
form(J,row([(-1.64,3.356,.35,.122,ink),(-2.07,3.297,.567,.092,wine),(-2.85,3.137,.579,.092,ink),
    (-3.54,3.026,.493,.068,wine),(-4.121,2.944,.143,.049,rust)]),14,glass)
form(J,row([(-1.69,3.41,.212,.066,ink),(-2.139,3.357,.297,.093,wine),(-2.88,3.196,.252,.082,rust),
    (-3.71,3.033,.05,.037,wine)]),10,hide)
bag=[(-1.48,3.36,.35,.3,wine),(-1.79,3.32,.62,.88,rust),(-2.24,3.24,.8,1.38,red),
     (-2.75,3.16,.83,1.49,gold),(-3.31,3.04,.66,1.17,red),(-3.81,2.97,.438,.58,rust),(-4.15,2.92,.16,.071,wine)]
def stretch(i,j):
    a=tau*j/40
    k=(.5-.5*sin(a))*[0,.55,.9,1,.76,.3,0][i]
    return {F:k,J:1-k}
def bladder(i,r,a):
    y,z,w,h,c=r
    pleat=(.5+.5*cos(10*a+.39*sin(i*.96)))**2
    tone=mix(c,ink,.62*pleat+.38*sin(a)+.12)
    if sin(a)<-.76:tone=mix(tone,rust,.55)
    if i==3 or i==4:tone=mix(tone,lemon,.55*(1-pleat)*max(0,cos(6*a)))
    if sin(a)>.4:tone=mix(tone,wine,.87)
    return (w*cos(a)*(1-.105*pleat),y,z+h*(sin(a)-1)*.5*(1-.051*pleat)),tone
weave(glow,stretch,bag,40,bladder)
form(T,row([(1.31,1.86,.48,.27,ash),(1.88,1.88,.66,.28,blue),(2.33,1.99,.88,.18,ink)]),14,('BRK_tail_stub',scales))
for s,l in sides:
    def side(b,rs,key=hide,n=10,wide=X):
        flow(b,[(s*x,y,z,w,h,c) for x,y,z,w,h,c in rs],n,key,wide)
    wing='Wing'+l
    hand='Hand'+l
    side(wing,[(.869,-.99,2.13,.22,.26,pearl),(1.05,-.66,2.13,.49,.61,ash),
               (1.236,.06,2.07,.59,.8,blue),(1.31,.74,2.04,.51,.69,ink),(1.37,1.45,2.06,.32,.44,blue)],hide,16)
    side(hand,[(1.37,.13,1.99,.36,.53,blue),(1.53,.87,2.05,.36,.602,blue),
               (1.48,1.5,2.064,.31,.49,ink)],('BRK_arms_stub'+l,scales),12)
    side('Femur'+l,[(.635,.03,1.64,.398,.365,pearl),(.68,.33,1.19,.38,.37,ash),
        (.73,.58,.827,.194,.191,blue)],hide,12)
    side('Tibia'+l,[(.718,.64,.89,.173,.177,wine),(.73,.53,.79,.208,.168,rust),
        (.75,.31,.57,.129,.12,gold),(.778,-.21,.18,.14,.144,rust)],shine)
    # Splayed toes / shallow scalloped web. No rigid spike below the ground.
    form('Foot'+l,[(s*x,y,z,w,h,c) for x,y,z,w,h,c in [
      (.78,.012,.196,.12,.11,wine),(.78,-.19,.17,.19,.15,rust),(.786,-.47,.111,.307,.088,gold),
      (.83,-.85,.074,.461,.052,red),(.86,-1.16,.061,.543,.037,rust)]],12,shine)
    for i in [-1,0,1]:
        side('Foot'+l,[(.78+.08*i,-.213,.165,.106,.116,rust),(.806+.29*i,-.68,.113,.094,.079,gold),
            (.86+.48*i,-1.12,.103,.09,.063,lemon),(.9+.58*i,-1.52+.21*abs(i),.067,.012,.016,ink)],shine,8,Z)
    for i in range(4):
        u=i*.18
        side('Tibia'+l,[(.726,.489-u,.802-.78*u,.167,.163,wine),(.73,.42-u,.748-.78*u,.164,.158,gold),
            (.754,.369-u,.731-.78*u,.135,.14,rust)],shine,8)
# Bent, split vanes. Transport the rachis along the chord, camber both
# halves away from it and cut a short nick into one side at the flame bar.
def feather(bone,base,end,width,normal,bend,cols,key=hide,split=1):
    a,e=V(base),V(end)
    direction=(e-a).normalized()
    w=direction.cross(V(normal)).normalized()
    n=w.cross(direction)
    def section(i,r,ang):
        t,d=r
        u,v=cos(ang),sin(ang)
        nick=abs(u)>.96 and u*split>0 and i==3
        f=t-(.086 if nick else 0)-.05*u*u*d
        p=a.lerp(e,f)+V(bend)*(4*f*(1-f))
        p+=width*d*(w*u*(.55 if nick else 1)+n*(.25*v+.12*(1-u*u)-.17*u*u))
        c=rgb(cols[i])*(.69+.53*v*v+.14*u)
        return p,c
    weave(key,bone,[(0,.39),(.28,.92),(.58,1),(.7,.88),(.833,.68),(.974,.23),(1,.018)],8,section)
for s,l in sides:
    def plume(b,start,end,w,n,bend,cols,key=hide,split=1):
        def pair(p):return (p[0]*s,p[1],p[2])
        feather(b,pair(start),pair(end),w,pair(n),pair(bend),cols,key,split*s)
    def strip(b,rs,key=hide,n=9,wide=X):
        flow(b,[(s*x,y,z,w,h,c) for x,y,z,w,h,c in rs],n,key,wide)
    # A single convex cornea looking out and forward, not nested spheres.
    gaze=V((s*.637,-.765,-.081)).normalized()
    socket=V((s*.575,-1.779,3.805))
    horizontal=gaze.cross(Z).normalized()
    vertical=horizontal.cross(gaze)
    def iris(i,r,a):
        depth,radius,c=r
        u,v=cos(a),sin(a)
        return socket+depth*gaze+radius*(u*horizontal+v*vertical*.91),rgb(c)*(.91+.09*cos(12*a))
    weave(glass,C,[(-.132,.236,blue),(.047,.314,ink),(.163,.291,ink),(.226,.241,wine),
                   (.249,.209,ink),(.263,.189,red),(.284,.133,lemon),(.293,.103,ink),(.318,.061,ink)],20,iris)
    weave(pith,C,[(.261,.187,gold),(.278,.169,lemon),(.279,.166,red)],20,iris)
    pt=socket+gaze*.304+.051*horizontal+.058*vertical
    flow(C,[(*tuple(pt+gaze*v),r,r,ivory) for v,r in [(-.028,.024),(.009,.043),(.033,.019)]],8,pith,Z)
    strip(C,[(.335,-2.036,3.844,.114,.082,rust),(.545,-2.013,3.976,.164,.125,gold),
          (.751,-1.655,4.107,.121,.127,ivory),(.754,-1.31,4.121,.09,.09,ash),
          (.705,-.903,4.184,.03,.014,blue)],hide,10)
    plume(C,(.49,-1.81,3.69),(.955,-.1,3.31),.197,X,(.142,.021,-.056),[ink,wine,red,gold,ivory,ash,ink])
    plume(C,(.66,-1.47,3.73),(.986,-.33,3.723),.172,X,(.043,0,-.021),[ink,blue,blue,ash,pearl,pearl,ivory])
    for j in range(3):
        plume('Plume',(.12+.17*j,-1.54,4.16-.11*j),(.23+.462*j,.966-.197*j,4.79-.29*j),
              .247,(.19+.21*j,0,.94),(.044,0,.125-.065*j),[ash,ivory,pearl,ash,blue,rust,gold])
    for j in range(4):
        plume(N,(.29+.054*j,-.585,3.36-.238*j),(.648+.16*j,.493-.172*j,2.94-.316*j),
              .213,X,(.066,-.02,.075),[ash,pearl,ivory,ivory,pearl,ash,blue])
    for j in range(3):
        plume(B,(.132+.257*j,-1.309+.12*j,2.26),(.245+.276*j,-1.217+.09*j,.97+.148*j),
              .199,-Y,(.028,-.198,-.023),[ash,ivory,pearl,pearl,ash,blue,ink])
    # A basalt edge, enamel nostril and taut lower lip.
    strip(C,[(.33,-1.944,3.74,.071,.06,wine),(.38,-2.169,3.682,.094,.073,ink),
        (.396,-2.534,3.552,.022,.015,wine)],glass,8)
    strip(C,[(.48,-1.783,3.52,.112,.15,wine),(.631,-2.237,3.425,.075,.114,rust),
        (.61,-2.791,3.299,.058,.084,red),(.534,-3.198,3.208,.048,.069,wine)],shine,8)
    strip(J,[(.486,-1.673,3.34,.092,.127,wine),(.646,-2.088,3.244,.103,.117,ink),
        (.639,-2.644,3.131,.081,.092,blue),(.542,-3.427,2.997,.062,.081,wine),
        (.363,-3.934,2.948,.048,.035,rust)],shine,8)
    # Basalt primaries. Distal plates diverge around a rotating wrist.
    hand='Hand'+l
    for j in range(5):
        x=1.46+.081*sin(.885*j)
        plume(hand,(x,.619,2.482-.206*j),(1.24+.327*sin(j*.85),3.76-.223*j,2.72-.452*j),
            .283,(1,0,.32-.13*j),(.337,0,.081),[blue,ink,blue,ash,gold,red,wine],('BRK_arms_tip'+l,satin),(-1)**j)
    for j in range(5):
        plume(hand,(1.45,.321,2.512-.237*j),(1.826,2.09-.173*j,2.44-.319*j),
            .239,X,(.296,0,.136),[ink,blue,ash,blue,ink,red,gold],shine)
    for j in range(6):
        plume('Wing'+l,(1.064,-.751,2.551-.181*j),(1.66,.921-.187*j,2.74-.262*j),
            .223,X,(.294,0,.09),[ash,pearl,ash,blue,blue,ash,pearl])
    for j in range(3):
        plume(B,(.158+.27*j,-.112,2.709-.051*j),(.276+.323*j,2.333-.2*j,2.23+.147*j),
            .26,Z,(.031,.012,.146),[ash,blue,ink,blue,ash,ink,red])
    for j in range(3):
        plume(T,(.13+j*.176,1.652,1.93),(.366+.462*j,3.863-.343*j,2.911-.381*j),
            .34,Z,(.028,0,-.089),[ink,blue,blue,red,gold,rust,ink],('BRK_tail_tip',satin))
feather('Plume',(0,-1.5,4.213),(0,.97,5.11),.286,Z,(0,0,.145),[ash,ivory,ivory,pearl,gold,red,wine])
feather(T,(0,1.724,1.924),(0,4.031,3.222),.343,Z,(0,0,-.115),[blue,ash,ink,rust,red,gold,lemon],('BRK_tail_tip',satin))
# Mantle and bib: one feather overlaps the root of the next.
for s,l in sides:
    for j in range(4):
        feather('Wing'+l,((.994+.124*j)*s,-.626+.057*j,2.55),
                ((1.16+.162*j)*s,-.996+.133*j,1.42+.157*j),.19,-Y,
                (.093*s,-.278,.024),[ash,pearl,ash,blue,ink,rust,gold])
    for j in range(3):
        feather(B,((.143+.29*j)*s,-1.347+.11*j,2.342),
                ((.329+.298*j)*s,-1.501+.134*j,1.55+.063*j),.21,-Y,
                (.018*s,-.116,.04),[pearl,ivory,pearl,ash,ink,blue,ash])
    for j in range(3):
        feather(C,((.122+.167*j)*s,-.757,4.123-.116*j),
                ((.129+.251*j)*s,.155,3.14-.107*j),.211,Y,
                (0,.059,.068),[ivory,pearl,ash,blue,ink,blue,ash])
# Ridge down the bill. The dark core inside the tip remains on break.
flow(C,row([(-1.62,3.78,.202,.101,ash),(-1.984,3.79,.162,.147,lemon),
            (-2.44,3.674,.111,.091,gold),(-3.16,3.397,.074,.053,rust)]),9,shine)
# Pitted fracture and fang-like ceramic layers on either side of the hook.
for s,l in sides:
    for i in range(3):
        x=s*(.095+.146*i)
        y=-3.528+.117*((i+(s==1))%3)
        flow(C,[(x,-3.054,3.252,.113,.105,wine),(x,-3.239,3.242,.1,.098,rust),
            (x*.91,y,3.161+.077*(i%2),.023,.032,lemon)],6,('BRK_head_stub',satin))
    flow(C,[(s*.493,-3.185,3.219,.054,.078,wine),(s*.507,-3.605,3.16,.048,.082,wine),
            (s*.413,-4.032,3.031,.045,.069,ink),(s*.194,-4.306,2.9,.027,.041,wine)],8,('BRK_head_tip',satin))
# Local pigment variation along the shaft (dark soot gathers between vanes).
for (name,mat),(verts,faces,colours,weights) in batch.items():
    if mat not in (scales,satin):continue
    for i,(x,y,z) in enumerate(verts):
        colours[i]*=.917+.134*sin(36*x+11*y-26*z)*sin(7*x-42*y+16*z)+.087*sin(22*x+15*z)
# Ash downsides exposed by the fan, trailing edges aligned with the wrist.
for s,l in sides:
    for j in range(4):
        feather('Wing'+l,((1.04+.068*j)*s,-.313,2.393-.233*j),
              ((.844+.106*j)*s,1.765-.206*j,2.345-.298*j),.245,
              (-s,0,.22-.14*j),(-.286*s,0,.119),[ink,ash,blue,ink,rust,gold,wine])
    for j in range(3):
        feather('Hand'+l,((1.186+.041*j)*s,.683,2.423-.261*j),
              ((1.246+.118*j)*s,2.43-.221*j,2.245-.322*j),.212,
              (-s,0,.19-.12*j),(-.128*s,0,.09),[blue,ink,blue,ash,blue,ink,rust],
              ('BRK_arms_tip'+l,satin))
    # Deep-set eye under a sloping brow.
    flow(C,[(.423*s,-2.008,3.851,.066,.083,wine),(.597*s,-2.073,3.921,.113,.095,rust),
            (.82*s,-1.964,4.022,.091,.086,lemon),(.871*s,-1.635,4.069,.052,.043,pearl),
            (.798*s,-1.168,4.145,.012,.014,ash)],9,hide,Z)
for name in dict.fromkeys(k[0] for k in batch):mesh(name)

def turns(q):
    if q.w<0:q.negate()
    return [(q.axis,degrees(q.angle))]

def plant(p,j,points,offset,step):
    # Two link IK. Pole from hock, tarsus stays parallel to
    # the caldera floor. Compute in bind space before applying parent turns.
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
        v=t*6 if name=='kilnwind' else t
        return K.seg(v,c-a,c)*(1-K.seg(v,c,c+b)) if name==k else 0
    def fire(*a):return beat('kilnwind',*a)
    coil=fire(.531,.48,.551)
    lift=fire(1.221,.763,.375)
    drop=fire(1.716,.429,.738)
    fan=fire(3.022,1.049,.386)
    snap=fire(3.425,.327,.809)
    pant=fire(4.42,.765,1.568)
    rush=beat('rush',.5,.42,.492)
    stride=1 if k=='run' else .73 if k=='walk' else rush
    up=beat('smash',.279,.251,.172)
    slam=beat('smash',.456,.169,.382)
    back=beat('swipe',.212,.21,.177)
    swipe=beat('swipe',.417,.17,.483)
    hit=beat('flinch',.2,.19,.69)
    down=K.seg(t,0,.298)*(1-K.seg(t,.64,1)) if k=='topple' else 0
    die=K.seg(t,.02,.349) if k=='dead' else 0
    fall=down+die
    roar=beat('roar',.484,.38,.457)
    f=t*tau*(4 if k in ['rush','dead'] else 1)
    alive=1-fall
    tilt=sin(f)*alive
    rock=sin(f*2)*stride
    wide=lift+up+back
    weight=coil+drop+slam+snap
    offset=V((.137*stride*sin(f),.145*wide-.163*weight+.193*fall,
        .042*tilt+.061*rock-.258*weight+.109*wide-.611*fall-.17*pant-.057*stride-.17*swipe))
    p={'root':offset}
    p[B]=[(X,-1.51*tilt-5*wide+5*weight+6*fall+4*pant-5*hit+3*stride-6*roar),
          (Y,3*stride*sin(f)+7*fall+3*swipe),(Z,8*back-10*swipe)]
    p[N]=[(X,-1.36*tilt-11*wide+11*weight+13*fall+9*pant-9*hit+7*stride-18*roar),
          (Z,1.6*tilt+10*back-13*swipe+13*fall)]
    p[C]=[(X,1.69*tilt-4*wide-8*drop-8*snap+4*slam+7*pant-11*roar+4*stride+5*fall),
          (Z,3.4*sin(f-.57)*alive+11*back-13*swipe+9*fall),(Y,7*hit+4*tilt-10*fall)]
    p[J]=[(X,2+1.2*tilt+3*coil+8*lift+18*drop+6*fan+9*snap+4*pant+21*roar+6*hit+4*fall+5*swipe)]
    p[F]=[(X,2*sin(f-.53)*alive+13*lift+6*coil-12*drop-11*pant-9*fall-7*stride)]
    p['Plume']=[(X,6*sin(f-.85)*alive+16*lift-17*drop+11*fan-19*snap+13*hit+8*stride-15*slam+12*fall)]
    p[T]=[(X,5*sin(f-.66)*alive+12*weight+18*fan-12*wide+9*roar+6*fall),
          (Z,4*tilt+12*stride*sin(f)+11*back-14*swipe)]
    for s,l in sides:
        spread=6+1.8*tilt+14*lift+13*drop+62*fan+36*snap+13*pant+15*stride+37*roar+23*fall+27*up+15*hit+13*swipe
        p['Wing'+l]=[(Z,-s*spread),(Y,-s*(3*tilt+6*lift+27*fan-7*snap-6*fall+13*roar+14*up+8*rock))]
        p['Hand'+l]=[(Z,s*(4+7*lift-6*fall-3*fan-18*snap-10*roar-9*up+5*rock)),
                     (X,4*tilt+3*drop+17*fan-4*snap+8*fall+8*up-6*slam)]
        phase=f+pi*(s<0)
        step=V((s*(.225*fall+.11*weight+.12*swipe),stride*.482*cos(phase),stride*.382*max(0,sin(phase))**2))
        plant(p,l,[V((s*x,y,z)) for x,y,z in leg],offset,step)
    return p
for name,length in dict(idle=3.25,walk=.96,run=.61,swipe=1.4,smash=2,rush=3.25,
                        roar=1.75,flinch=1.42,topple=3,dead=4.5,kilnwind=6).items():
    K.key_action(name,length,lambda t:pose(name,t))
K.export(str(Path(__file__).resolve().parents[2]/'assets/monsters/KilnPelican.glb'))
