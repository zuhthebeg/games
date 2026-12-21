"""CoralDancer, Q61. A Spanish dancer, giant nudibranch of the reef.
Front -Y (+Z in game). Muscular sole and six pairs of mantle rays.
BRK: lamellate rhinophores, lateral sails and the tail gill rosette.
Run with bpy next to kit.py. Section/binding helpers based on camel.py.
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
H,N,C,J,T,P='Hips','Neck','Skull','Jaw','Keel','Gill'
K.bone(H,(0,0,.85),(0,0,1.6))
K.bone(N,(0,-.79,1.15),(0,-1.92,1.73),H)
K.bone(C,(0,-1.92,1.73),(0,-3.07,2.19),N)
K.bone(J,(0,-2.27,1.77),(0,-3.42,1.68),C)
K.bone(T,(0,1.45,.64),(0,3.82,.23),H)
K.bone(P,(0,2.39,1.26),(0,2.62,3.57),T)
for i in range(7):
    a=tau*(i+.5)/7
    K.bone("Frond"+str(i),(.32*sin(a),2.42+.32*cos(a),1.62),(sin(a),2.56+cos(a),3.38),P)
for i in range(7):
    y=-1.96+.94*i
    K.bone("Sole"+str(i),(0,y,.33),(0,y+.61,.33),H if i<4 else T)
ys=[-1.94,-1.18,-.32,.53,1.36,2.12]
for s,l in sides:
    K.bone('Comb'+l,(s*.54,-2.29,2.81),(s*.97,-2.14,4.28),C)
    for i,y in enumerate(ys):
        K.bone('Fold'+l+str(i),(s*.78,y,1.17),(s*2,y,1.56),H)
    K.bone('Sail'+l,(s*1.65,.53,1.68),(s*2.38,.66,2.62),'Fold'+l+'3')
def rgb(h):
    if not isinstance(h,str):
        return h
    return V(tuple((v/255)**2.2 for v in bytes.fromhex(h)))

def mix(a,b,t):
    return rgb(a).lerp(rgb(b),max(0,min(1,t)))

scales=K.material('Mantle',(1,1,1),(.017,.007,.003),.53,rough=.38)
vent=K.material('Lantern',(1,1,1),(.95,.19,.018),.48,rough=.24)
hot=K.material('Brine',(1,1,1),(.24,.015,.043),.54,rough=.21)
eye=K.material('Obsidian',(1,1,1),rough=.19)
satin=K.material('Horn',(1,1,1),(.021,.003,.013),.73,rough=.39)
skin='CoralDancer'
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
        # across the frills.
        arm=bpy.data.armatures.new('CoralDancerRig')
        rig=bpy.data.objects.new('CoralDancerRig',arm)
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
red,flame,cream,wine,ink,peach,cyan='cf1936','ff5a21','fff1b9','6b133a','1a1238','ffb25b','57efdd'
# One long foot. The ventral plane doesn't rotate with the gill or neck.
sections=[
 (-3.56,2.04,.24,.14),(-3.44,2.01,.65,.39),(-3.12,2.11,.98,.62),
 (-2.74,2.11,1.13,.87),(-2.33,2,1.11,1),(-2.05,1.71,1,1.12),
 (-1.78,1.27,.96,1.18),(-1.48,1.21,1.11,1.19),(-.74,1.245,1.35,1.22),
 (0,1.16,1.44,1.14),(.87,1.055,1.32,1.03),(1.57,.901,1.09,.88),
 (2.07,.806,.907,.785),(2.48,.772,.791,.75),(2.93,.591,.66,.57),
 (3.38,.344,.52,.314),(3.79,.222,.351,.19),(4.04,.156,.19,.107),(4.15,.12,.033,.024)]
def bodyWeight(i,j):
    v=sin(j*tau/32)
    return [C,C,C,C,blend(C,N,.22),N,blend(N,H,.98 if v<-.45 else .38),
        blend(N,H,1 if v<-.34 else .63),H,H,H,blend(H,T,.24),T,T,T,T,T,T,T][i]
def trunk(i,row,a):
    y,z,w,h=row
    x,v=cos(a),sin(a)
    u=abs(x)
    if i>=7 and v<0:
        v=-min(1,(-v)**.56*1.08)
        x*=1+.15*v*v
    c=mix(ink,red,v+.1) if v>0 else mix(ink,wine,-v)
    if i>=5:
        c=mix(ink,red,v**4+.25*sin(10*y+6*a)**2) if v>0 else mix(ink,"503170",.54+.38*cos(v*22+y*2))
    else:
        c=mix(ink,red,(v+.1)*1.6) if v>-.15 else mix(ink,wine,-v*.6)
    if i>5 and v>.1:z+=.077*sin(y*4+9*a)**2*v
    return (w*x,y,z+h*v),c
weave(hide,bodyWeight,sections,32,trunk)
for s,l in sides:
    # Upper and lower sides of each skirt joined around the rolled hem.
    def hem(i,y,a):
        t=(1-cos(a))*.5
        f=sin((y+2.4)*pi/5)**.73
        wave=sin(4.25*y+.83+.56*sin(y*1.95)+.41*t)
        x=.53+f*(2.12+.29*wave-.125*y)*t
        z=1.25-.105*y+(.41+.72*wave+.121*sin(10*y))*t**1.6+.152*sin(a)+.23*sin(t*pi)
        u=abs(12-round(a*24/tau))
        colors=[cream,peach,ink,ink,cyan,wine,red,flame,red,wine,wine,ink,ink]
        c=mix(colors[u],flame,.46*(.5+.5*sin(y*14-5*t)) if 4<u<10 else 0)
        return (s*x,y-.19*t*t*cos(y*3),z),c
    def binding(i,j):
        y=-2.38+i*.103
        k=next((k for k,r in enumerate(ys) if y<r),6)
        ray=lambda a:'Fold'+l+str(a)
        if k in [0,6]:return ray(max(0,k-1))
        return blend(ray(k-1),ray(k),(y-ys[k-1])/(ys[k]-ys[k-1]))
    weave(hide,binding,[-2.38+i*.103 for i in range(49)],24,hem)

def bilateral(s,rows):
    return [(s*x,*row) for x,*row in rows]

# Foot sole with a scalloped, flattened lip catching light.
def sole(i,row,a):
    y,z,w=row
    x=cos(a);r=sin(a)
    t=.093*sin(i*.97+x*3)
    return ((w+t)*x,y,z+(.305 if r>0 else z-.061)*r),mix(ink,'a33662',r*.52+.44) if abs(r)>.17 else peach
def pedal(i,j):
    k=min(5,i//5)
    return blend("Sole"+str(k),"Sole"+str(k+1),i/5-k)
weave(shine,pedal,[(-1.96+5.64*i/30,.277+.06*cos(i*.16),
      (.42+1.12*sin(pi*(i+.5)/31)**.58)*(1.19-.49*i/30)) for i in range(31)],16,sole)

for s,l in sides:
    def ribbon(b,rows,key=shine,n=9,width=Y):
        flow(b,bilateral(s,rows),n,key,width)
    # Oral veil, eyes and hood; the brow crosses the eye at an angle.
    ribbon(C,[(.06,-3.38,2.09,.124,.14,ink),(.39,-3.269,2.138,.224,.249,ink),
        (.691,-3.101,2.173,.251,.314,ink),(.956,-2.883,2.256,.19,.236,ink),
        (1.063,-2.471,2.331,.079,.084,wine)],glass,12)
    ribbon(C,[(.28,-3.423,2.121,.033,.016,flame),(.51,-3.39,2.133,.113,.121,peach),
        (.738,-3.237,2.196,.121,.151,cream),(.916,-3.056,2.312,.074,.047,cyan),
        (.96,-2.997,2.389,.021,.008,cyan)],pith,10)
    form(C,bilateral(s,[(.63,-3.358,2.025,.012,.022,ink),(.634,-3.372,2.161,.061,.093,ink),
        (.66,-3.33,2.299,.013,.021,ink)]),8,glass,'z')
    ribbon(C,[(.064,-3.464,2.21,.104,.084,flame),(.476,-3.357,2.32,.213,.11,red),
        (.82,-3.094,2.46,.193,.156,red),(1.04,-2.79,2.59,.155,.141,peach),
        (1.19,-2.326,2.733,.076,.094,cream),(1.138,-1.97,2.82,.012,.021,cream)],shine,11)
    ribbon(C,[(.041,-3.485,2.234,.066,.038,cream),(.473,-3.48,2.323,.088,.042,peach),
        (.844,-3.204,2.49,.087,.066,peach),(1.061,-2.815,2.668,.11,.045,cream),
        (1.101,-2.541,2.722,.033,.011,cream)],shine,8)
    ribbon(C,[(.125,-3.466,1.892,.16,.16,ink),(.47,-3.333,1.92,.168,.145,ink),
        (.89,-3.02,1.923,.172,.131,wine),(1.227,-2.941,1.953,.286,.179,red),
        (1.473,-2.619,2.008,.22,.167,flame),(1.753,-2.34,2.27,.145,.085,peach),
        (1.79,-2.18,2.422,.016,.014,cream)],shine,10,Z)
    ribbon(J,[(.16,-3.446,1.481,.106,.104,ink),(.557,-3.35,1.477,.146,.128,wine),
        (.917,-3.024,1.493,.172,.156,flame),(1.163,-2.943,1.393,.153,.147,peach),
        (1.444,-3.048,1.123,.093,.087,cream),(1.543,-3.129,1.013,.019,.018,cyan)],shine,10)
    ribbon(C,[(.384,-3.398,1.926,.107,.134,peach),(.435,-3.495,1.763,.123,.113,cream),
        (.451,-3.475,1.586,.067,.072,cream),(.382,-3.45,1.501,.016,.011,cyan)],shine,9,X)
    # Rhinophores: tapered shaft with tilted, stacked lamellae.
    b='Comb'+l
    ribbon(b,[(.41,-2.357,2.66,.39,.359,wine),(.558,-2.365,2.883,.388,.346,ink),
        (.635,-2.339,3.064,.352,.338,red),(.646,-2.318,3.121,.32,.295,peach),
        (.658,-2.292,3.137,.25,.244,ink)],('BRK_head_stub'+l,satin),13,X)
    key=('BRK_head_tip'+l,satin)
    ribbon(b,[(.592,-2.346,2.913,.248,.239,ink),(.684,-2.291,3.18,.266,.261,wine),
        (.98,-2.228,3.901,.21,.179,red),(1.026,-2.033,4.27,.132,.119,peach),
        (.978,-1.741,4.556,.092,.101,cream),(.874,-1.652,4.697,.018,.014,cream)],key,11,X)
    for i in range(9):
        t=i/8
        x=.72+.357*sin(1.97*t);y=-2.321+.357*t*t;z=3.208+1.066*t
        u=.61+.45*sin(t*4)
        ribbon(b,[(x-.171,y-.067,z-.088,.092,.085,ink),(x,y,z,.393*u,.115,red),
            (x+.254*u,y+.04,z+.127,.412*u,.098,flame),
            (x+.422*u,y+.157,z+.231,.214*u,.068,peach),
            (x+.46*u,y+.22,z+.292,.013,.013,cream)],key,8)
    # Exposed siphons and their broad, upturned sails.
    b='Sail'+l
    ribbon(b,[(1.381,.344,1.41,.341,.264,wine),(1.772,.391,1.757,.399,.345,red),
        (1.983,.423,1.995,.411,.262,ink),(2.067,.452,2.069,.379,.241,peach),
        (2.077,.456,2.079,.229,.164,wine)],('BRK_arms_stub'+l,satin),12)
    key=('BRK_arms_tip'+l,satin)
    for j in range(3):
        d=j-1
        ribbon(b,[(1.861,.43+.13*d,1.818,.193,.151,ink),(2.2,.536+.232*d,2.086,.232,.191,wine),
            (2.593-.16*d*d,.619+.355*d,2.417,.264,.222,red),
            (2.842-.19*d*d,.774+.43*d,2.93-.14*d*d,.226,.147,flame),
            (2.991-.28*d*d,1.036+.486*d,3.249-.31*d*d,.179,.093,peach),
            (2.864-.33*d*d,1.466+.524*d,3.495-.49*d*d,.013,.019,cream)],key,10)
    ribbon(b,[(2.135,.387,2.122,.072,.093,ink),(2.744,.398,2.42,.112,.092,ink),
        (2.962,.608,2.86,.138,.083,cyan),(3.026,.968,3.25,.049,.038,cream),
        (2.912,1.216,3.38,.013,.021,cream)],key,9)
# Mandible and a scalloped mask
form(J,[(0,-3.542,1.55,.088,.032,peach),(0,-3.427,1.563,.49,.13,wine),
        (0,-3.083,1.588,.775,.283,ink),(0,-2.544,1.614,.776,.402,ink),
        (0,-2.274,1.693,.447,.269,ink)],16,shine)
form(C,[(0,-3.611,1.816,.041,.023,cream),(0,-3.58,1.94,.209,.123,peach),
        (0,-3.42,1.985,.546,.182,red),(0,-3.07,2,.61,.145,wine)],12,shine)
form(C,[(0,-3.52,2.119,.067,.081,cyan),(0,-3.258,2.494,.191,.202,cream),
        (0,-2.847,2.848,.246,.158,flame),(0,-2.514,3.054,.146,.104,red),
        (0,-2.137,3.226,.026,.019,wine)],10,shine)
# A ring of pinnate gills on one muscular base.
form(P,[(0,2.374,1.15,.444,.512,wine),(0,2.407,1.491,.612,.583,ink),
        (0,2.439,1.756,.742,.724,red),(0,2.441,1.848,.711,.702,peach),
        (0,2.441,1.865,.559,.552,wine)],16,('BRK_tail_stub',satin),'z')

for i in range(7):
    a=tau*(i+.5)/7
    key=('BRK_tail_tip'+str(i),hot)
    frond='Frond'+str(i)
    n=V((sin(a),cos(a),0));d=n.cross(Z)
    def stem(t):
        return V((0,2.42+.292*t*t,1.62))+n*(.32+1.08*sin(t*1.89))+Z*t*(2.19+.65*cos(a))
    flow(frond,[(*stem(t),r,r*.73,c) for t,r,c in [(0,.192,ink),(.25,.169,ink),
        (.5,.122,'4d1554'),(.76,.126,'d52e72'),(1,.028,cream)]],9,key,d)
    for j in range(6):
        t=.135+.131*j
        for sign in [-1,1]:
            v=sign*d*.362*(.7+.33*sin(t*5))
            p=stem(t)
            flow(frond,[(*p,.103,.09,ink),(*(stem(t+.047)+v*.73+n*.055),.116,.123,'a11458'),
                    (*(stem(t+.132)+v+n*.119),.089,.078,'f73c69'),
                    (*(stem(t+.219)+v*.835+n*.192),.012,.012,cream)],7,key,n)
# Flowing dorsal stripe, broken at each crest like a chain of ocelli.
for side,l in sides:
    for j,(y,h,w) in enumerate([(-1.62,2.316,.228),(-1.08,2.396,.287),
                                (-.45,2.416,.361),(.27,2.274,.354),(.94,2.039,.307),(1.47,1.833,.202)]):
        b=blend(H,N,.32 if j==0 else .19 if j==1 else 0) if j<5 else blend(H,T,.23)
        x=side*(.28+.111*sin(pi*j/5))
        form(b,[(x,y,h-.417,w*.63,w,ink),(x,y,h-.101,w,w*1.22,ink),
                (.91*x,y+.006,h+.033,w*.8,w,peach),(.87*x,y+.029,h+.071,w*.621,w*.82,ink),
                (.81*x,y+.061,h+.116,w*.451,w*.639,ink),(.76*x,y+.082,h+.146,w*.196,w*.37,cyan),
                (.71*x,y+.103,h+.16,w*.088,w*.121,cream)],11,shine,'z')
# Pleated cheek and flank membranes. Dark on the outside, striated
# toward the ventral lip; short woven sections share the neck weights.
for s,l in sides:
    for j in range(4):

        z=.582+.187*j
        y=-1.73-.069*j
        form([H,H,blend(H,N,.03*j),blend(H,N,.07*j),blend(H,N,.08*j)],
             bilateral(s,[(.02,y+.07,z,.163,.082,wine),(.37,y+.04,z+.013,.194,.115,'bb274b'),
             (.681,y+.13,z+.063,.191,.103,'ee5f42'),(.873,y+.27,z+.213,.147,.082,peach),
             (1.0,y+.428,z+.392,.128,.019,ink)]),8,shine,'x')
    for j in range(7):
        y=-1.14+j*.373
        x=1.462-.184*y*y-.061*y
        b=H if j<6 else blend(H,T,.147)
        flow(b,bilateral(s,[(x*.69,y+.36,.429,.093,.082,ink),
            (x*.87,y+.239,.552,.063,.078,wine),(x*.952,y+.054,.83,.093,.056,'ad2d59'),
            (x*.958,y-.038,1.083,.106,.054,wine),(x*.902,y-.211,1.293,.044,.052,ink)]),8,shine,Y)
# A ridged tongue and paired radular teeth in the moving lower veil.
form(J,[(0,-3.482,1.612,.084,.039,'df4051'),(0,-3.31,1.684,.344,.069,'e25660'),
        (0,-3.114,1.771,.413,.139,'b52443'),(0,-2.701,1.795,.302,.127,wine)],12,shine)
for s,l in sides:
    for i in range(3):
        x=.152+.154*i
        y=-3.368+.091*i
        form(J,[(s*x,y,1.564,.118,.09,wine),(s*x,y-.084,1.658,.068,.062,peach),
                (s*(x-.021),y-.111,1.757+.031*i,.013,.019,cream)],8,shine,'z')
for name in dict.fromkeys(k[0] for k in batch):mesh(name)
def pose(k,t):
    def beat(name,c,a,b):
        v=t*6 if name=='petalturn' else t
        return K.seg(v,c-a,c)*(1-K.seg(v,c,c+b)) if name==k else 0
    def tide(*a):return beat('petalturn',*a)
    coil=tide(1.47,1.36,.332)
    snap=tide(1.89,.27,.64)
    draw=tide(2.984,.661,.369)
    blossom=tide(3.398,.322,.611)
    rest=tide(4.471,.768,1.427)
    rush=beat('rush',.551,.431,.393)
    run=1 if k=='run' else .67 if k=='walk' else rush
    up=beat('smash',.267,.251,.172)
    down=beat('smash',.454,.173,.432)
    growl=beat('roar',.39,.363,.507)
    fall=K.seg(t,.019,.367)*(1 if k=='dead' else 1-K.seg(t,.63,.986)) if k in ('topple','dead') else 0
    back=beat('swipe',.205,.196,.136)
    bite=beat('swipe',.377,.162,.428)
    hit=beat('flinch',.198,.179,.623)
    f=tau*t*(4 if k=='rush' else 2 if k=='petalturn' else 1)
    alive=1-fall
    breath=alive*sin(f)*(1 if k=='idle' else .35)
    sag=coil+rest+.68*fall+down+.73*bite+.54*blossom
    pitch=15*sag-11*snap-6*draw-17*up-10*growl-9*back-8*hit+run*(8+3*cos(f))-2.1*breath
    p={N:[(X,pitch),(Z,13*back-14*bite+9*hit+run*6*sin(f))],
       C:[(X,6*sag-1.3*breath+6*up+6*snap-5*growl+run*1.6*cos(f)),
          (Y,4*draw+10*fall-12*bite+6*back+3*breath),(Z,2.2*breath+8*hit)],
       J:[(X,3+2*breath+25*snap+17*blossom+28*growl+28*back+3*fall+6*rest+10*hit)],
       T:[(Z,alive*(2.7+run*10.3)*sin(f-1.67)+4*coil-4*draw-9*fall)],
       P:[(X,2.3*breath-7*coil+4*snap-6*draw+8*blossom+10*rest+35*fall+12*run+8*down),
          (Y,5*hit+14*fall+3*alive*sin(f-.74))]}
    for i in range(7):
        # Offset waves travel down the lip; the central sole stays planted.
        p["Sole"+str(i)]=[(Z,alive*(1.6+10.8*run)*sin(f-i*.98)),(X,(1.15+3.7*run)*alive*cos(f-i*.98))]
        a=tau*(i+.5)/7
        b=alive*3.5*sin(f-.83+2*a)-11*coil+7*snap-19*draw+23*blossom+6*rest-7*fall-9*up+6*down+7*growl-7*run
        p['Frond'+str(i)]=[(X,-cos(a)*b),(Y,sin(a)*b)]
    for s,l in sides:
        p['Comb'+l]=[(X,6*alive*cos(f-.51*s) -10*coil+11*snap-10*rest-6*blossom-8*hit+14*fall+16*run+7*back-8*bite+15*down),
                       (Y,s*(4*breath-11*coil+7*snap+7*blossom+12*growl+29*fall+13*run))]
        p['Sail'+l]=[(Y,s*(-17*coil+11*snap+7*draw-13*blossom+12*rest+9*fall-9*up+9*down+9*run)),
                      (Z,s*(5*breath+6*coil+8*rest+5*fall+13*run))]
        for i in range(6):
            w=alive*sin(f-i*1.07+.61*s)
            lift=w*(5+12*run)+18*coil-19*snap-8*draw+13*blossom-11*rest-15*fall+17*up-14*down+12*growl+13*hit*s
            p['Fold'+l+str(i)]=[(Y,-s*lift)]
    return p
for name,length in dict(idle=3.25,walk=1.23,run=.84,swipe=1.4,smash=2,rush=3.25,
                        roar=1.75,flinch=1.42,topple=3,dead=4.5,petalturn=6).items():
    K.key_action(name,length,lambda t:pose(name,t))
K.export(str(Path(__file__).resolve().parents[2]/'assets/monsters/CoralDancer.glb'))
