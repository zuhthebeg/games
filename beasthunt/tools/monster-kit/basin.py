"""BasinHippo Q69 • walking oxbow. Run with Blender bpy beside kit.py.
Front -Y, soles +.02, fixed height pool on the mantle, relaxed jaw at rest.
The lower canines (head), lateral spillways (arms) and tail fan break.
The wet season flowers root into the floating islands, not the pelage.
Section batching and rig builder adapted from parasol.py.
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
H,B,C,J,R,T='Hips','Pond','Mask','Mandible','Root','Paddle'
K.bone(H,(0,0,1),(0,0,2))
K.bone(B,(0,.3,1.9),(0,-1.44,1.98),H)
K.bone(C,(0,-1.57,2.72),(0,-3.94,2.03),B)
K.bone(J,(0,-1.72,1.67),(0,-3.75,1.25),B)
K.bone(R,(0,2.27,2.07),(0,3.04,1.79),B)
K.bone(T,(0,3,1.85),(0,4.32,1.69),R)
K.bone('Bloom',(-.34,.66,3.32),(-.34,.66,4.3),B)
for s,l in sides:
    # Rest +Z along the eye's short axis. Compress the whole stack,
    # including the catchlight, without detaching it from the socket.
    K.bone('Lid'+l,(s*1.035,-2.63,2.891),(s*1.035,-2.21,2.891),C)
    K.bone('Ear'+l,(s*.837,-1.92,2.646),(s*1.235,-1.73,2.983),C)
    for j,y in [('Fore',-1.095),('Hind',1.421)]:
        K.bone(j+l,(s*1.13,y,1.22),(s*1.135,y,.22),H)
def rgb(h):
    if not isinstance(h,str):
        return h
    return V(tuple((v/255)**2.2 for v in bytes.fromhex(h)))

def mix(a,b,t):
    return rgb(a).lerp(rgb(b),max(0,min(1,t)))

scales=K.material('Elephant hide',(1,1,1),rough=.576)
vent=K.material('Spring',(1,1,1),(.01,.55,.64),.39,rough=.32)
hot=K.material('Honey',(1,1,1),(1,.44,.074),.41,rough=.42)
eye=K.material('Jet',(1,1,1),rough=.15)
satin=K.material('Glaze',(1,1,1),rough=.27,metal=.19)
skin='BasinHippo'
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
        arm=bpy.data.armatures.new('BasinHippoRig')
        rig=bpy.data.objects.new('BasinHippoRig',arm)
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

ink,shadow,mud,mauve,chalk='150f26','262340','484061','855879','e2a59a'
lip,gum,tongue,bone,gold='aa5869','702542','f67779','fff4ce','ffb840'
moss,green,light,deep,aqua='296653','79ad50','c6ec65','123744','36edd0'
# Barrel, tucked hips, folds below the waterline.
def coat(i,a,p,c):
    return mix(c,shadow,.55*max(0,-sin(a)+.12))
form(B,[(0,y,z,w,h,c) for y,z,w,h,c in [
    (-1.98,1.89,.42,.48,shadow),(-1.81,1.85,.9,.821,mud),
    (-1.46,1.83,1.32,1.082,mauve),(-1.23,1.84,1.48,1.21,mud),
    (-.84,1.78,1.65,1.356,mud),(-.13,1.71,1.798,1.425,mauve),
    (.68,1.71,1.83,1.431,mud),(1.34,1.74,1.69,1.373,mud),
    (1.98,1.74,1.434,1.222,mauve),(2.42,1.81,1.089,.929,mud),
    (2.67,1.86,.56,.574,shadow),(2.73,1.84,.16,.21,shadow)]],24,tint=coat)
# Skull with a dipped bridge and a wide blunt nose. Undercut the upper lip.
def squircle(b,rows,n=20,key=hide):
    def fn(i,r,a):
        y,z,w,h,c=r
        def q(f):return (1 if f>=0 else -1)*abs(f)**.68
        return (q(cos(a))*w,y,z+h*q(sin(a))),mix(c,shadow,max(0,-sin(a))**5*.66)
    weave(key,b,rows,n,fn)
squircle(C,[(-1.47,2.07,.69,.339,shadow),(-1.88,2.127,1.104,.724,mud),
    (-2.29,2.171,1.213,.831,mauve),(-2.58,2.151,1.072,.666,mud),
    (-2.87,2.106,1.01,.493,mud),(-3.227,2.123,1.208,.54,mauve),
    (-3.59,2.15,1.318,.61,lip),(-3.886,2.112,1.21,.518,mauve),
    (-4.013,2.034,.937,.294,lip),(-4.037,2.02,.556,.147,mauve)])
squircle(J,[(-1.51,1.599,.776,.281,shadow),(-1.955,1.451,1.107,.53,mud),
    (-2.39,1.285,1.134,.48,mud),(-2.886,1.156,1.066,.412,mauve),
    (-3.426,1.134,1.23,.428,lip),(-3.75,1.161,1.08,.32,mauve),
    (-3.889,1.198,.742,.242,lip),(-3.915,1.17,.421,.15,mauve)])
for s,l in sides:
    for j,y,d in [('Fore',-1.06,-1),('Hind',1.41,1)]:
        limb=j+l
        form([B,B,duo(B,limb,.36),duo(B,limb,.71),limb,limb,limb,limb,limb],
            [(s*x,y+d*o,z,w,h,c) for x,o,z,w,h,c in [
            (.93,-.09,2.37,.357,.38,mud),(1.013,0,1.816,.708,.836,mud),
            (1.121,.034,1.396,.696,.719,mauve),(1.157,-.062,.97,.52,.547,mud),
            (1.15,-.17,.695,.441,.438,shadow),(1.17,-.147,.581,.48,.463,mud),
            (1.19,-.08,.398,.493,.518,mauve),(1.2,-d*.11,.112,.555,.623,mud),
            (1.2,-d*.119,.02,.498,.574,shadow)]],14,axis='z')
    for key,sec in [('stub',[(1.022,-3.084,1.207,.243,.259,mud),
                               (1.29,-3.21,1.34,.268,.218,lip),(1.421,-3.28,1.566,.216,.209,chalk)]),
                    ('tip',[(1.4,-3.263,1.504,.205,.199,chalk),
                            (1.612,-3.36,1.822,.195,.202,gold),(1.678,-3.417,2.161,.151,.168,bone),
                            (1.629,-3.375,2.445,.084,.11,bone),(1.497,-3.24,2.71,.01,.01,bone)])]:
        flow(J,[(s*x,*r) for x,*r in sec],12,('BRK_head_'+key+l,satin),Y)
    form(C,[(s*.933,-2.296,2.561,.34,.421,mud),(s*.918,-2.311,2.864,.381,.41,mud),
            (s*.884,-2.247,3.093,.274,.264,mauve),(s*.838,-2.21,3.16,.104,.12,lip)],12,axis='z')
    flow('Ear'+l,[(s*.774,-1.935,2.553,.198,.173,mud),(s*1.031,-1.811,2.761,.124,.143,shadow),
                  (s*1.293,-1.792,3.072,.25,.303,mauve),(s*1.421,-1.742,3.211,.168,.184,lip),
                  (s*1.457,-1.68,3.331,.044,.043,chalk)],10,width=Y)
    form(B,[(s*x,.098,z,w,h,c) for x,z,w,h,c in [
        (1.22,2.18,.57,.6,deep),(1.7,2.16,.719,.649,moss),(1.84,2.2,.614,.546,green)]],
        16,('BRK_arms_stub'+l,scales),'x')
    form(B,[(s*x,.098,z,w,h,c) for x,z,w,h,c in [
        (1.77,2.186,.57,.531,moss),(2.13,2.274,.8,.63,light),(2.276,2.345,.751,.622,green),
        (2.22,2.345,.555,.46,moss),(1.985,2.294,.347,.293,deep),(1.936,2.295,.21,.181,deep)]],
        18,('BRK_arms_tip'+l,scales),'x')
form(B,[(0,.49,z,w,h,c) for z,w,h,c in [(2.36,1.37,1.71,shadow),(2.712,1.55,1.975,deep),
         (3.071,1.668,1.987,moss),(3.347,1.796,2.066,green),(3.382,1.55,1.881,light),
         (3.148,1.434,1.775,deep),(3.074,.878,1.098,deep)]],32,axis='z')
form(B,[(0,.49,3.146,1.491,1.799,deep),(0,.49,3.226,1.52,1.83,aqua),
        (0,.49,3.249,1.24,1.414,deep),(0,.49,3.252,.37,.51,'116c68')],32,pith,'z')
form([R,R,duo(R,T,.45),T],[(0,2.23,2.039,.36,.416,mud),(0,2.72,2.017,.258,.29,mauve),
     (0,3.012,1.85,.179,.216,shadow),(0,3.36,1.596,.157,.201,mauve)])
form(T,[(0,3.206,1.698,.189,.221,mud),(0,3.55,1.46,.453,.21,moss)],12,('BRK_tail_stub',scales))
form(T,[(0,3.435,1.482,.366,.186,moss),(0,3.949,1.395,.78,.199,green),
        (0,4.35,1.505,.673,.136,light),(0,4.563,1.67,.319,.07,moss)],16,('BRK_tail_tip',scales))
# Break up the bowl into veined, scalloped leaves. Keep the spring inside.
for key,(vs,fs,cs,ws) in batch.items():
    for i,(x,y,z) in enumerate(vs):
        if key==hide and ws[i]==B and z>2.35 and i>=12*24:
            a=atan2(y-.49,x)
            f=cos(9*a+.45)+.37*sin(a*14)
            vs[i]=(x*(1+.054*f),y+(y-.49)*.054*f,z+.163*f+.095*sin(3*a))
            cs[i]=mix(cs[i],deep,.46)
        if key[0].startswith('BRK_arms_tip'):
            a=atan2(z-2.32,y-.1)
            f=cos(a*6+.5)
            vs[i]=(x*(1+.057*f)+(.34 if x>0 else -.34)*(z-2.3),
                   y+.136*f*cos(a),z+.12*f*sin(a))
            cs[i]=mix(cs[i],deep,.39)
        if key==hide and z<2.4:
            t=cos(18*x-4*y+5*z)*cos(11*z-2*y)
            cs[i]=mix(cs[i],ink if t<0 else lip,abs(t)*.21)

# Open petals, elliptical midrib, lower keel, torn tips.
def leaf(b,base,end,w,curve,c1,c2,c3,key=hide,up=Z):
    d=V(end)-V(base)
    u=d.cross(up).normalized()
    v=u.cross(d).normalized()
    def fn(i,r,a):
        t,width,lift=r
        return (V(base)+t*d+u*(width*w*cos(a))+v*(lift*curve+w*(.17*sin(a)+.37*cos(a)**2)*width),
                mix(mix(c1,c2,t),c3,(.22+.78*t)*abs(sin(a))**7))
    weave(key,b,[(0,.138,0),(.312,.69,.58),(.637,1,1),(.862,.71,.78),(1,.031,0)],8,fn)

for i in range(15):
    a=tau*i/15
    d=V((sin(a),cos(a),0))
    base=V((0,.5,2.65))+d*1.074
    end=V((1.916*sin(a+.18),.49+2.184*cos(a+.18),3.527+.192*sin(5*a+.47)))
    leaf(B,base,end,.51+.064*sin(i*7),-.11,deep,moss,light,up=Z)
    if abs(d.x)<.7 or abs(d.y)>.55:
        leaf(B,base,end-V((.014,-.19,.73)),.43,.284,deep,'366663',green,up=Z)
for i in range(2):
    # Pools trap blue light between the concentric ripples.
    def ripple(j,r,a):
        h,w=r
        return (sin(a)*w,.49+cos(a)*w*1.18,h),mix(moss,aqua,.51+.47*sin(a*6+.33))
    weave(pith,B,[(3.205,1.176-i*.35),(3.269,1.166-i*.35),(3.246,1.114-i*.35)],28,ripple,True)
for i in range(6):
    a=tau*i/6
    leaf(B,(-.34,.66,3.206),(-.34+.852*sin(a),.66+.876*cos(a),3.383),.274,-.078,deep,green,light)
form('Bloom',[(-.34,.66,3.198,.16,.143,deep),(-.34,.66,3.606,.238,.225,gold),
              (-.34,.66,3.85,.132,.143,bone)],10,glow,'z')
for i in range(13):
    a=tau*i/8+(i>=8)*.38
    r=.89 if i<8 else .429
    leaf('Bloom',(-.34,.66,3.281),(-.34+r*sin(a),.66+r*cos(a),3.921+.142*cos(i*5)+(i>=8)*.302),
         .296 if i<8 else .216,-.196,'942956','ff738d','fffad3',shine)

# Palate, tongue and wet gum lines. Inset a fleshy hinge behind the molars.
squircle(C,[(-1.91,1.71,.64,.25,gum),(-2.523,1.62,.841,.189,ink),
            (-3.14,1.637,1.006,.135,gum),(-3.69,1.63,1.087,.117,lip),
            (-3.869,1.675,.837,.129,tongue)],18,shine)
squircle(J,[(-1.73,1.61,.671,.243,gum),(-2.44,1.578,.946,.158,ink),
            (-3.01,1.548,1.063,.153,gum),(-3.63,1.499,1.036,.172,lip),
            (-3.801,1.401,.824,.115,tongue)],18,shine)
form(J,[(0,-1.921,1.591,.585,.265,ink),(0,-2.511,1.646,.76,.188,gum),
        (0,-3.031,1.617,.71,.174,lip),(0,-3.392,1.638,.51,.151,tongue),
        (0,-3.474,1.614,.225,.097,lip)],14,shine)
for s,l in sides:
    # Lower incisors point forward, upper pair angle down.
    for x in [.32,.69]:
        flow(J,[(s*x,-3.608,1.45,.161,.149,chalk),(s*x,-3.767,1.616,.14,.129,bone),
                (s*x,-3.85,1.713,.106,.081,bone)],9,shine)
    flow(C,[(s*1.084,-3.58,1.8,.18,.17,lip),(s*1.169,-3.643,1.559,.141,.122,gold),
            (s*1.225,-3.69,1.38,.092,.07,bone),(s*1.245,-3.633,1.28,.017,.01,bone)],9,shine)
    # Raised nose valves and muzzle pores.
    form(C,[(s*.659,y,z,w,h,c) for y,z,w,h,c in [
        (-3.281,2.556,.251,.106,mauve),(-3.607,2.646,.353,.327,mud),
        (-3.81,2.672,.329,.296,lip),(-3.912,2.652,.289,.21,chalk),
        (-3.928,2.676,.201,.154,mud),(-3.841,2.673,.179,.115,ink),
        (-3.782,2.658,.12,.096,ink)]],14)
    for j in range(5):
        x=.503+j*.144
        y=-4.026+.163*(x-.51)**2
        z=2.12+.085*sin(j*2.4)
        form(C,[(s*x,y+.075,z,.071,.081,mauve),(s*x,y-.021,z,.05,.061,chalk),
                (s*x,y-.039,z,.026,.039,shadow)],7)
    # Deep orbital shadow / amber iris / pupil under a hooked brow.
    for j,(y,x,w,h,c,key) in enumerate([(-2.648,1.022,.305,.211,ink,glass),
            (-2.706,1.049,.182,.146,gold,glow),(-2.759,1.073,.12,.072,ink,glass),
            (-2.783,1.014,.038,.036,bone,glow)]):
        def eyeRing(i,r,a):
            dy,t=r
            return (s*(x+w*t*cos(a)),y+.39*w*t*cos(a)+dy,
                    2.891+.081*(j==3)+h*t*sin(a)+w*t*cos(a)*.34),c
        weave(key,'Lid'+l,[(.218,.313),(.071,1),(.004,.926),(-.048,.54),(-.05,.16)],12,eyeRing)
    flow(C,[(s*.44,-2.523,2.774,.138,.132,mud),(s*.771,-2.692,2.918,.142,.121,mauve),
            (s*1.063,-2.609,3.063,.134,.128,chalk),(s*1.292,-2.411,3.163,.077,.071,gold),
            (s*1.364,-2.148,3.196,.019,.014,mud)],9,width=Y)
    leaf('Ear'+l,(s*1.05,-1.846,2.819),(s*1.48,-1.89,3.303),.175,.147,ink,gum,lip,up=-Y)
    # Creases at cheeks and folds above the forefeet.
    for j in range(3):
        flow(C,[(s*1.02,-2.582+j*.152,2.394,.052,.117,shadow),
                (s*1.166,-2.52+j*.141,2.16,.058,.126,mauve),
                (s*1.149,-2.471+j*.14,2.015,.036,.051,mud),
                (s*.94,-2.36+j*.14,1.88,.021,.036,shadow)],8,width=Y)
    for j,y,d in [('Fore',-1.06,-1),('Hind',1.41,1)]:
        for i in range(4):
            x=1.2+(i-1.5)*.305
            y0=y+.119*abs(i-1.5)-.723
            form(j+l,[(s*x,y0+off,z,w,h,c) for z,off,w,h,c in [
                (.026,0,.138,.189,ink),(.093,-.037,.169,.231,mud),
                (.211,-.014,.163,.228,chalk),(.319,.123,.137,.211,mauve),
                (.397,.254,.097,.144,mud)]],9,axis='z')
        for i in range(3):
            x=1.52+.094*cos(2*i)
            leaf(B,(s*1.045,y-.03,2.76),(s*x,y+.47*(i-1),1.669+.127*i),.296,.289,
                 deep,'296861','86c985',up=s*X)
    # Water spills from radial split bracts.
    for i in range(6):
        a=tau*i/6+.095
        leaf(B,(s*1.534,.098+.329*cos(a),2.184+.36*sin(a)),
             (s*(2.609+.257*sin(a)),.098+.972*cos(a+.16),2.4+.917*sin(a+.16)),
             .343,.121,deep,'358b72',light,('BRK_arms_tip'+l,satin),up=V((0,cos(a),sin(a))))
    form(B,[(s*x,.098,2.289,w,h,c) for x,w,h,c in [
        (1.788,.32,.318,moss),(2.027,.32,.259,deep),(2.161,.222,.171,aqua)]],12,
        ('BRK_arms_tip'+l,vent),'x')
for i in range(7):
    a=(i-3)*.326
    leaf(T,(0,3.47,1.473),(.991*sin(a),3.719+1.148*cos(a),1.647+.147*cos(a*5)),
         .221,-.16,deep,green,light,('BRK_tail_tip',satin))
# Backward-flowing flutes along the haunch and the waterline.
for s,l in sides:
    for j in range(4):
        flow(B,[(s*(x-.09*j),y+.069*j,z-.135*j,w,h,c) for x,y,z,w,h,c in [
            (1.448,1.42,2.375,.134,.089,deep),(1.573,1.718,2.216,.064,.103,moss),
            (1.314,2.061,2.102,.067,.127,green),(1.018,2.377,1.976,.057,.111,moss),
            (.57,2.629,1.827,.036,.08,mud),(.362,2.536,1.71,.013,.021,shadow)]],8,width=Z)
    for i in range(3):
        flow(C,[(s*x,y,z+.131*i,w,h,c) for x,y,z,w,h,c in [
            (.721,-2.827,2.113,.077,.061,mud),(.572,-2.955,2.327,.07,.043,mauve),
            (.267,-2.978,2.401,.042,.049,chalk),(0,-3.073,2.341,.05,.055,mud)]],8,width=Y)

# Jagged vascular cross sections, not flat discs.
for (name,mat),(vs,fs,cs,ws) in batch.items():
    if "_stub" not in name:continue
    n=16 if "arms" in name else 12
    for i in range(n):
        x,y,z=vs[-1-i]
        f=sin(i*2.45)+.54*cos(i*4.7)
        if "arms" in name:vs[-1-i]=(x*(1+.087*f),y*(1+.133*f),z+.116*f)
        elif "tail" in name:vs[-1-i]=(x,y+.098*f,z+.047*f)
        else:vs[-1-i]=(x+.031*f,y,z+.084*f)

for name in dict.fromkeys(k[0] for k in batch):mesh(name)

def pose(k,t):
    def pulse(key,c,a,b):
        u=t*5.1 if k=='floodjaw' else t
        return K.seg(u,c-a,c)*(1-K.seg(u,c,c+b)) if k==key else 0
    def cast(*args):return pulse('floodjaw',*args)
    load=cast(.898,.83,.51)
    wide=K.seg(t*5.1,1.056,1.776)*(1-K.seg(t*5.1,2.531,2.92)) if k=="floodjaw" else 0
    bite=cast(2.921,.24,.518)
    spent=cast(3.798,.617,1.238)
    nip=pulse('swipe',.383,.154,.489)
    pull=pulse('swipe',.226,.21,.172)
    lift=pulse('smash',.336,.31,.167)
    slam=pulse('smash',.464,.116,.483)
    cry=pulse('roar',.514,.411,.47)
    dash=pulse('rush',.49,.468,.5)
    hurt=pulse('flinch',.289,.26,.687)
    fall=K.seg(t,0,.31)*(1-K.seg(t,.56,1)) if k=='topple' else K.seg(t,0,.361) if k=='dead' else 0
    go=1 if k=='run' else .65 if k=='walk' else dash
    phase=t*tau*(5 if k=='rush' else 2 if k=='floodjaw' else 1)
    def w(a):return sin(phase-a)*(1-fall)
    gape=wide+.72*pull+.81*cry+.45*lift+.31*hurt
    thrust=bite+.84*nip+.55*slam
    settle=load+.86*spent+.94*slam
    x=.054*w(0)+.131*pull-.128*nip+.299*fall
    y=.19*load-.37*thrust+.196*lift+.263*hurt-.238*spent
    z=.059*w(.4)+.38*gape+.336*lift-.098*settle-.222*fall+.105*go*cos(phase*2)
    p={B:V((x,y,z)),
       C:[(X,1.41*w(.31)-37*gape+4*settle+2*thrust+4*fall),
          (Z,1.61*w(.762)+7*pull-5*nip+2*hurt+5*fall),
          (Y,1.14*w(.091)-4*load+2*hurt-2*fall)],
       J:[(X,12.84+.91*w(.52)+8.11*gape+5*settle+2*thrust+2*fall),
          (Z,1.61*w(.762)+7*pull-5*nip+2*hurt+5*fall),
          (Y,1.14*w(.091)-4*load+2*hurt-2*fall)],
       'Bloom':[(X,6*w(.744)-12*bite+16*cast(3.245,.292,.465)-11*fall),(Y,5*w(1.785)+12*go*w(1))]}
    for i,b in enumerate([R,T]):
        p[b]=[(Z,(8+i*5+go*6)*w(1+1.22*i)+(-1)**i*(8*load-8*bite+12*fall)),
              (X,6*w(1.7+i)+10*load+8*wide-6*spent+5*pull-7*nip+6*fall)]
    blink=pulse('idle',.662,.032,.046)+pulse('idle',.753,.019,.033)
    for s,l in sides:
        close=max(fall,blink,.93*hurt,.71*slam,.81*bite,.5*spent,.49*load)
        p['Lid'+l]=V((1,1,1-.946*close))
        p['Ear'+l]=[(Z,s*(11*w(.464)+13*load-24*wide+26*bite+18*fall)),
                     (Y,s*(9*w(.771)+18*spent-9*hurt+25*fall))]
        for j,e in [('Fore',-1),('Hind',1)]:
            dy=e*s*w(.053)*.414*go+(.115*load-.344*thrust+.118*spent-.104*slam)*(1 if e<0 else -.26)
            dz=go*.277*(max(0,s*e*w(1.587)-.27)/.73)**2
            if e<0:dz+=.504*lift+.217*wide
            p[j+l]=V((s*(.37*fall+.118*thrust+.146*slam),dy,dz))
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
                        roar=1.75,flinch=1.42,topple=3,dead=4.5,floodjaw=5.1).items():
    key(name,length)
K.export(str(Path(__file__).resolve().parents[2]/'assets/monsters/BasinHippo.glb'))
