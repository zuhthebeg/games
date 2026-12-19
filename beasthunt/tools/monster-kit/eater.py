"""AmberEater | The resin harvester of the old pine stands.
Hand-off: 4.57m bind height, feet at .02m. BRK_head ridge, paired
BRK_arms claws, BRK_tail brush. Resin / southpaw = right / left cast
(1.75 wind, impacts at 1.75 and 2.87, release at 3.15); sheared = no return.
Blender -Y forward. Flexing thorax, folded elbows and knuckles, two tail
joints. The dark saddle and its ivory seam cross from jaw to haunch.
"""
from math import pi, tau, sin, cos, acos, atan2, degrees, hypot
from pathlib import Path
import bpy
import bmesh
from mathutils import Vector as V
import kit as K
from kit import X, Y, Z

K.reset(34971)
bpy.data.objects.remove(K.state['mbo'], do_unlink=True)
sides=[(-1,'L'),(1,'R')]
H,B,N,J,T,U='Hips','Breast','Skull','Jaw','Brush','Switch'
K.bone(H,(0,0,1.86),(0,.24,1.98))
K.bone(B,(0,.24,1.98),(0,-1.39,2.46),H)
K.bone(N,(0,-1.39,2.46),(0,-3.96,1.34),B)
K.bone(J,(0,-2.54,1.91),(0,-3.97,1.13),N)
K.bone(T,(0,1.53,2.01),(0,2.96,2.55),H)
K.bone(U,(0,2.96,2.55),(0,4.81,1.63),T)
for s,l in sides:
    K.bone('Ear'+l,(s*.57,-1.84,2.78),(s*.89,-1.6,3.19),N)
    K.bone('Lid'+l,(s*.522,-2.39,2.422),(s*.675,-2.519,2.422),N)
    for group,x,p,h,a in [('Fore',1.03,(-1,2.28),(-.44,1.37),(-1.52,.38)),
                          ('Hind',.77,(1.14,1.86),(.69,1.09),(1.56,.29))]:
        top=group+l
        K.bone(top,(s*x,*p),(s*x,*h),B if group=='Fore' else H)
        K.bone('Shin'+top,(s*x,*h),(s*x,*a),top)
        K.bone('Paw'+top,(s*x,*a),(s*x,a[0]-.64,a[1]),'Shin'+top)
# Surface painter. Each ring can have a different frame, pigment and weight.
def rgb(h):
    if not isinstance(h,str):
        return h
    return V(tuple((v/255)**2.2 for v in bytes.fromhex(h)))

def mix(a,b,t):
    return rgb(a).lerp(rgb(b),max(0,min(1,t)))

pelt=K.material('Velvet',(1,1,1),(.011,.005,.003),1,rough=.87)
metal=K.material('Lacquer',(1,1,1),(.027,.006,.002),1,rough=.36,metal=.39)
hot=K.material('Copal',(1,1,1),(1,.237,.009),.56,rough=.24)
eye=K.material('Obsidian',(1,1,1),rough=.2)
iris=K.material('Firefly',(1,1,1),(1,.411,.019),1.46,rough=.19)
ivory=K.material('Pearl',(1,1,1),(.22,.31,.37),.43,rough=.32)
skin='AmberEater'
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

def form(bone,rows,count=12,key=(skin,pelt),axis='y',tint=None):
    # Sections: xyz / lateral and perpendicular radii / base colour.
    def fn(i,row,a):
        x,y,z,w,h,c=row[:6]
        u,v=w*cos(a),h*sin(a)
        if axis=='z': p=(x+u,y+v,z)
        elif axis=='x': p=(x,y+u,z+v)
        else: p=(x+u,y,z+v)
        return p, tint(i,a,p,c) if tint else c
    weave(key,bone,rows,count,fn)

def flow(bone,rows,count=9,key=(skin,pelt),width=X):
    # Profile perpendicular to a swept centre line; transport the wide axis.
    centers=[V(r[:3]) for r in rows]
    def fn(i,row,a):
        d=(centers[min(i+1,len(rows)-1)]-centers[max(0,i-1)]).normalized()
        v=d.cross(width).normalized()
        u=v.cross(d)
        c=rgb(row[5])
        return centers[i]+u*row[3]*cos(a)+v*row[4]*sin(a),c*(.84+.15*cos(2*a)+.09*sin(3*a))
    weave(key,bone,rows,count,fn)

black,ink,dark,umber,nut,tan,cream,white='100f1a','272033','412934','653732','a95225','cf8550','ffdea4','fff3d1'
gold,honey="ffb40c","ed5504"
fur=(skin,pelt)
glaze=(skin,metal)
# Spine and flank
form([N,blend(N,B,.57),B,B,blend(B,H,.26),blend(B,H,.75),H,H,H,H],[
 (0,-2.01,2.29,.48,.46,ink),(0,-1.72,2.34,.8,.76,dark),(0,-1.36,2.29,.992,1,black),
 (0,-.84,2.25,1.185,1.244,ink),(0,-.14,2.11,1.172,1.236,dark),
 (0,.48,2.03,1.12,1.07,nut),(0,1.04,1.98,1.101,1.028,umber),
 (0,1.53,2.05,.91,.89,dark),(0,1.85,2.05,.68,.64,ink),(0,2.06,2.14,.42,.39,black)],24)
# Tapered face
form(N,[(0,-1.53,2.53,.5,.53,black),(0,-1.95,2.49,.716,.676,umber),
        (0,-2.33,2.38,.586,.524,nut),(0,-2.66,2.21,.398,.321,tan),
        (0,-3.08,1.96,.316,.269,cream),(0,-3.66,1.579,.267,.238,tan),
        (0,-4.014,1.344,.27,.224,ink),(0,-4.13,1.29,.193,.146,black)],16)
form(J,[(0,-2.33,2,.367,.242,ink),(0,-2.86,1.81,.265,.183,black),
        (0,-3.76,1.227,.231,.127,dark),(0,-4.062,1.078,.14,.075,ink)])
for s,l in sides:
    def pts(rows):
        return [(x*s,y,z,w,h,c) for x,y,z,w,h,c in rows]
    def sweep(b,rows,n=9,key=fur,width=X):
        flow(b,pts(rows),n,key,width)
    f='Fore'+l
    b='Shin'+f
    p='Paw'+f
    form([B,f,f,blend(f,b,.31),b,b,blend(b,p,.5),p],pts([
      (.84,-.86,2.999,.343,.38,ink),(1,-.92,2.52,.585,.735,cream),(1.09,-.71,1.93,.543,.69,tan),
      (1.106,-.594,1.473,.58,.71,white),(1.13,-.859,1.194,.594,.744,cream),
      (1.152,-1.244,.837,.51,.633,ink),(1.13,-1.54,.482,.424,.484,dark),
      (1.121,-1.568,.214,.419,.411,ink)]),16,axis='z')
    form(p,pts([(1.13,-1.55,.02,.37,.386,black),(1.13,-1.612,.21,.465,.49,ink),
                  (1.13,-1.592,.48,.38,.374,dark)]),12,axis='z')
    f='Hind'+l
    b='Shin'+f
    p='Paw'+f
    form([H,f,f,blend(f,b,.28),b,b,p],pts([
      (.67,1.24,2.645,.293,.34,umber),(.831,1.11,2.07,.56,.692,nut),
      (.917,.903,1.51,.529,.666,umber),(.876,.773,1.168,.473,.644,dark),
      (.869,1.245,.81,.336,.451,ink),(.84,1.539,.49,.239,.319,dark),
      (.84,1.531,.183,.195,.189,black)]),14,axis='z')
    form(p,pts([(.843,1.347,.02,.294,.55,black),(.843,1.329,.211,.365,.61,ink),
                (.843,1.454,.389,.259,.41,umber)]),14,axis='z')
# Brush
form(T,[(0,1.48,2.074,.496,.51,ink),(0,2.368,2.486,.744,.81,umber),
        (0,3.237,2.441,.62,.816,dark)],16)
form(U,[(0,2.55,2.52,.59,.72,ink),(0,3.254,2.423,.775,1.04,dark),
        (0,3.92,2.309,.71,1.144,umber),(0,4.559,1.979,.504,1,nut),
        (0,5.11,1.45,.249,.692,nut),(0,5.331,.87,.052,.088,honey)],16,('BRK_tail_tip',pelt))

def lock(b,p,q,w,h,wide,rise,pal,key=fur,n=7):
    p,q=V(p),V(q)
    rows=[]
    for t,r,c in zip([0,.27,.57,.82,1],[.47,1,.87,.45,.032],[pal[0],pal[1],pal[1],pal[2],pal[2]]):
        rows.append((*(p.lerp(q,t)+rise*(4*t*(1-t))),r*w,r*h,c))
    flow(b,rows,n,key,wide)

night=(black,ink,dark)
sable=(ink,umber,tan)
light=(nut,cream,white)
sap=(nut,honey,gold)
for s,l in sides:
    def at(x,y,z):return V((s*x,y,z))
    def tuft(b,p,q,w,h,wide,rise,pal=night,key=fur,n=7):
        lock(b,at(*p),at(*q),w,h,wide,at(*rise),pal,key,n)
    # Shell-like ears with a pinched rim, dark-lined eyes, copper cheek flashes.
    ear='Ear'+l
    form(ear,pts([(.691,-1.624,2.928,.114,.161,dark),(.772,-1.783,2.986,.262,.326,ink),
                  (.794,-1.937,3.003,.232,.312,cream),(.8,-1.982,3.012,.17,.237,nut),
                  (.76,-1.942,2.975,.119,.171,dark),(.743,-1.894,2.959,.063,.11,black)]),14)
    tuft(ear,(.74,-1.963,3.017),(.926,-1.946,3.384),.069,.043,X,(.074,-.067,0),light)
    tuft(N,(.23,-2.82,2.257),(.831,-1.473,2.622),.169,.124,Z,(.168,-.091,0))
    tuft(N,(.195,-2.788,2.167),(.916,-1.475,2.387),.083,.114,Z,(.153,-.071,.026),light)
    for j in range(4):
        tuft(N,(.394,-2.484,2.169-j*.089),(.924-j*.078,-1.269-.127*cos(3*j),2.137-j*.158+.049*sin(2*j)),.137,.128,Z,(.133,-.084,.073),
             sable if j else light)
    # Gem cut almond eye, black slit and pinpoint reflection
    def lens(i,row,a):
        d,w,h,c=row
        return at(.522,-2.39,2.422)+at(.766,-.643,0)*d+at(.643,.766,.27)*(w*cos(a))+Z*(h*sin(a)),c
    weave((skin,eye),N,[(0,.258,.204,black),(.105,.247,.168,ink),(.135,.189,.122,black)],16,lens)
    weave((skin,iris),N,[(.106,.175,.136,honey),(.148,.148,.121,honey),(.173,.102,.076,gold)],16,lens)
    weave((skin,eye),N,[(.15,.046,.089,black),(.18,.031,.078,black)],10,lens)
    tuft(N,(.316,-2.697,2.528),(.762,-1.817,2.908),.148,.128,Z,(.141,-.11,.036),sable)
    tuft(N,(.313,-2.72,2.5),(.807,-1.884,2.836),.047,.081,Z,(.176,-.111,-.016),light)
    # Lacquer builds up in split blades along the bridge.
    tuft(N,(.088,-3.201,2.054),(.331,-2.38,2.846),.122,.114,X,(.043,-.127,.036),sap,('BRK_head_stub',metal))
    tuft(N,(.097,-3.64,1.746),(.361,-2.303,3.269),.175,.199,X,(.024,-.269,.124),sap,('BRK_head_tip',metal))
    tuft(N,(.118,-3.456,1.999),(.326,-2.388,3.246),.056,.074,X,(.014,-.272,.166),light,('BRK_head_tip',hot))
    tuft(N,(.193,-3.19,2.112),(.495,-2.841,2.748),.107,.127,X,(.062,-.087,.044),sap,('BRK_head_tip',metal))
    # Fluted nose, nostril and lip seam
    tuft(N,(.292,-2.935,1.928),(.195,-4.025,1.211),.051,.067,Z,(.037,0,-.023),night,glaze)
    tuft(N,(.127,-3.971,1.503),(.203,-4.111,1.233),.097,.074,Y,(.041,-.081,0),night,(skin,eye))
    tuft(N,(.111,-4.065,1.438),(.207,-4.15,1.267),.034,.033,Y,(.014,-.006,.018),(ink,black,black))
    # Shoulder stripe. Pale band under the black wedge runs up towards the hips.
    f='Fore'+l
    b='Shin'+f
    p='Paw'+f
    for i in range(6):
        x=.89+.092*i
        z=2.71-.134*i
        tuft(f,(x,-1.452,z),(1.57-.041*i,-.117+.121*i,z-.183+.065*sin(i*3)),.215,.156,Z,(.319,-.194,.072),
             light if i<2 else night)
    for i in range(5):
        tuft(f,(1.251,-1.193,2.275-.11*i),(1.353-.045*i,.662-.039*i,3.29-.166*i),
             .185,.182,Z,(.291,-.016,.069),night if i<4 else light)
    for i in range(5):
        tuft(b,(1.423,-1.46,1.246-.084*i),(1.673+.046*cos(2*i),-.189-.098*i,1.678-.208*i),
             .147,.15,Z,(.16,0,.014),light if i<3 else night)
    for i in range(4):
        tuft('Hind'+l,(1.143,.471,1.952-.22*i),(1.251+.109*cos(3*i),1.96-.087*i,1.685-.271*i+.16*cos(4*i)),
             .222,.165,Z,(.195,0,.114),sable if i!=2 else night)
    for j in [-1,0,1]:
        x=1.13+j*.289
        L=1-.215*abs(j)-.069*j
        tuft(p,(x,-1.485,.381),(x+.045*j,-2.163,.374),.164,.226,X,(0,0,.139),night)
        for key,r in [(('BRK_arms_stub'+l,metal),.36),(('BRK_arms_tip'+l,metal),1)]:
            rows=[]
            for a,c in enumerate([dark,nut,honey,gold,cream]):
                u=a*r/4
                rows.append((x+.144*j*u-.068*u*u,-1.903-L*(1.01*u-.217*u*u),
                       .447+.228*L*sin(pi*u)-.377*u**3,.138*(1.1-u**3),.186*L*(1.19-u**3),c))
            sweep(p,rows,10,key)
        tuft(p,(x,-1.947,.586),(x+j*.067-.037,-1.902-.693*L,.579),
             .051,.059,X,(0,0,.243*L),light,('BRK_arms_tip'+l,hot))
        x=.854+j*.208
        tuft('PawHind'+l,(x,1.29,.19),(x+j*.071,.413+.108*abs(j),.047),.134,.098,X,(0,0,.098),
             (dark,ink,tan),glaze)
    # Several strata of guard hairs; the underside sweeps down ahead of the tip.
    for i in range(6):
        a=i/5
        tuft(T,(.281,1.598,2.529-.652*a),(.835-.25*a,3.469-.448*a,3.54-2.459*a),
             .261,.19,Z,(.185,0,.308-.522*a),night if i%2 else sable)
        for j in range(2):
            x=.433+.121*j
            q=(.651+.212*sin(i*2.43)-.163*j,4.819+.693*j-.193*a+.177*cos(3*i+j),2.623-.824*j-1.183*a+.141*cos(2*i))
            p0=(x,2.797+.533*j,3.009-1.182*a)
            key=('BRK_tail_tip',pelt)
            tuft(U,p0,q,.28,.182,Z,(.319,0,.558-.64*a),night if i%3 else (dark,nut,tan),key)
            if i in [1,4]:
                tuft(U,(x+.1,p0[1],p0[2]),(q[0]+.023,q[1]-.092,q[2]+.061),
                     .126,.121,Z,(.37,0,.565-.64*a),sap,('BRK_tail_tip',metal))
    tuft(T,(.29,2.043,2.478),(.558,3.456,2.326),.263,.174,Z,(.283,0,.16),sap,('BRK_tail_stub',metal))
# The mane breaks into two crests, with a deep saddle between.
for j in range(-4,5):
    a=j/4
    w=abs(a)
    for n in range(3):
        b=[B,blend(B,H,.63),H][n]
        lock(b,(.722*a,-1.616+.782*n,2.936-.218*w-.094*n),
             (1.224*a,.006+.941*n,3.882-.383*n-.97*w*w+.137*cos(3*j)),
             .211,.191,X,Z*.36,(dark,nut,tan) if j%3==0 else night)
    lock(T,(.489*a,1.606,2.452-.322*w),(.961*a,3.132,4.037-.91*w*w+.096*cos(3*j)),
         .229,.186,X,Z*.266,sable if j%3==0 else night)
    lock(U,(.448*a,2.62,2.939-.205*w),(.999*a,4.93-.375*w,3.457-.963*w*w+.196*cos(3*j)),
         .239,.263,X,Z*(.962-.328*w),night if j%2 else sable,('BRK_tail_tip',pelt))
    lock(U,(.574*a,3.399,3.19-.574*w),(.836*a,5.71-.157*w,1.346+.71*w+.16*cos(4*j)),
         .229,.242,X,Z*(.968-.276*w),sable if j%2 else night,('BRK_tail_tip',pelt))
    if j%2==0:
        lock(U,(.54*a,3.674,3.154-.551*w),(.777*a,5.54-.086*w,1.571+.599*w),
             .097,.114,X,Z*(1.039-.217*w),sap,('BRK_tail_tip',hot))
flow(J,[(0,-3.621,1.363,.144,.079,"81132d"),(0,-3.921,1.237,.161,.066,"c73831"),(0,-4.126,1.112,.088,.046,"ff9464")],10,glaze)
# The ivory edge continues over the ribs, not painted onto the moving elbow.
for s,l in sides:
    for i in range(4):
        tuft(B,(1.21,-.786,1.718+.14*i),(1.089,.874-.08*i,2.826+.108*i),
             .174,.147,Z,(.208,.038,.09),light if i==0 else night)
    for i in range(4):
        tuft(H,(.817,.314,2.562-.096*i),(1.194+.072*sin(i*2),1.766-.119*i,2.22-.198*i),
             .13,.117,Z,(.26,.037,.134),sable if i!=1 else (dark,nut,cream))
    for i in range(6):
        q=(.691-.036*i,3.881+.27*i,3.537-.289*i)
        tuft(U,(.467,2.749+.14*i,2.78-.091*i),q,.107,.112,Z,(.416,.134,.463-.162*i),
             sable if i%3 else (ink,tan,cream),('BRK_tail_tip',pelt))
    # Small droplets gather below the amber seam of the brush.
    for i in range(3):
        x,y,z=.758-.047*i,3.446+.579*i,1.801-.214*i
        sweep(U,[(x-.21,y,z+.251,.12,.131,nut),(x,y,z,.112,.169,gold),
                 (x+.084,y+.092,z-.313,.051,.082,honey),
                 (x+.081,y+.166,z-.481,.094,.118,gold),(x+.081,y+.178,z-.557,.039,.047,cream)],
                 8,('BRK_tail_tip',metal))
    # An eyelid revolves around the long axis of the eye.
    def eyelid(i,row,a):
        w=.265*cos(a)
        r=.226*abs(sin(a))
        return (at(.522,-2.39,2.422)+at(.643,.766,.27)*w+
                at(.766,-.643,0)*(r*cos(row))+(Z-at(.643,.766,0)*.27)*(r*sin(row)),mix(ink,nut,i/12))
    weave(fur,'Lid'+l,[.824+i*.17 for i in range(11)],14,eyelid)
    # Finer flank guard hairs over the stack.
    for i in range(5):
        tuft('ShinFore'+l,(1.511,-1.46,1.113-.051*i),(1.811-.04*i,-.391-.05*i,1.426-.211*i),
             .068,.078,Z,(.074,0,.19),sable if i%2 else light)
        tuft('Hind'+l,(1.168,.764,1.879-.098*i),(1.413-.04*i,1.82-.246*i,1.721-.204*i),
             .083,.084,Z,(.139,0,.047),sable)
    for i in range(3):
        tuft(N,(.213,-3.139-.22*i,2.067-.114*i),(.37-.041*i,-2.934-.201*i,2.173-.127*i),
             .038,.048,Z,(.034,0,-.019),light)
# A broken line of solidified resin pools in the grooves of the mane.
# The outer locks separate from it like the barbs of a feather.
for s,l in sides:
    for i in range(4):
        x=.124+.151*i
        y=-1.595+.059*i
        z=3.123-.114*i
        tuft(B,(x,y,z),(.23+.239*i,.044+.11*cos(2*i),4.01-.156*i),
             .142,.157,X,(.064,-.171,.327),sap if i%2==0 else light,glaze)
        tuft(B,(x,y,z),(.228+.227*i,-.241,3.944-.169*i),
             .043,.072,X,(.067,-.241,.305),light,glaze)
        tuft(B,(.336+.097*i,-1.227,3.123-.081*i),(1.286-.139*i,.671,2.823+.292*i),
             .16,.126,X,(.228,0,.452),night if i%2 else sable)
    # Ragged leading edge of the foreleg stockings and a dark wrist patch.
    b='ShinFore'+l
    for i in range(5):
        x=.769+.164*i
        y=-1.523+.068*abs(i-2)
        tuft(b,(x,y+.182,1.556),(x+.114-.059*i,y-.259,.779-.126*sin(2*i)),
             .136,.113,X,(.079,-.078,.036),light if i!=1 else (nut,tan,cream))
        tuft(b,(x,y+.029,1.164),(x+.099,y-.366,.594+.105*sin(i*2)),
             .091,.097,X,(.055,-.087,.012),night if i%3 else sable)
    for i in range(4):
        tuft('Fore'+l,(.757+.153*i,-1.332,2.702-.066*i),
             (1.053+.203*i,-1.731+.121*i,2.123-.129*cos(3*i)),
             .124,.131,X,(.072,-.118,.106),light if i!=2 else sable)
    # Lighter split shafts and little dark inclusions in the flowing tail.
    for i in range(5):
        x=.26+.126*i
        tuft(U,(x,2.916,3.294-.226*i),(x+.211,4.894+.154*sin(2*i),3.512-.441*i),
             .096,.136,X,(.122,.195,.633-.052*i),light if i==1 else (ink,nut,gold),('BRK_tail_tip',metal))
        tuft(U,(x,3.682,3.411-.233*i),(.208+.155*i,5.679-.118*i,1.355+.173*i),
             .086,.123,X,(.132,.096,.819-.081*i),sable if i%2 else light,('BRK_tail_tip',pelt))
for name in dict.fromkeys(k[0] for k in batch):mesh(name)

def pose(k,t):
    def pulse(x,c,l,r):return K.seg(x,c-l,c)*(1-K.seg(x,c,c+r))
    def beat(name,c,l,r):return pulse(t,c,l,r) if k==name else 0
    def lash(delay=0):
        if k not in ('resin','southpaw','sheared'):return (0,)*6
        x=t*5.2-delay
        if k=='sheared':
            return (pulse(x,.59,.55,.66),pulse(x,1.37,.84,.37),pulse(x,1.798,.339,.603),
                    0,0,pulse(x,2.63,.711,2.47))
        return (pulse(x,.59,.55,.66),pulse(x,1.37,.84,.37),pulse(x,1.798,.339,.603),
                pulse(x,2.551,.66,.32),pulse(x,2.924,.311,.604),pulse(x,3.636,.712,1.519))
    side=-1 if k=='southpaw' else 0 if k=='sheared' else 1
    load,up,cast,draw,hook,low=lash()
    cry=beat('roar',.466,.46,.51)
    hit=beat('flinch',.17,.165,.697)
    fall=K.seg(t,.029,.267)*(1 if k=='dead' else 1-K.seg(t,.65,.981)) if k in ('topple','dead') else 0
    bite=beat('swipe',.38,.132,.361)
    rear=beat('swipe',.23,.211,.149)+beat('smash',.274,.262,.16)
    slam=beat('smash',.456,.161,.47)
    dash=K.seg(t,.197,.339)*(1-K.seg(t,.656,.896)) if k=='rush' else 0
    run=1 if k=='run' else .66 if k=='walk' else dash
    f=tau*t*(5 if k=='rush' else 1)
    breath=sin(f)*(k=='idle')
    sink=.24*load+.11*cast+.13*hook+.32*low+.56*fall+.19*slam+.078*run*(1+cos(2*f))
    pitch=1.3*breath+6*load-22*up+9*cast-4*draw+8*hook+6*low
    pitch+=6*bite-14*rear+9*slam+10*fall-6*hit-13*cry+run*(3+2*cos(2*f))+3*dash
    nod=3.4*sin(f-.69)*(k=='idle')-9*load+6*up-2*cast+6*draw-4*hook+1*low
    nod+=6*bite+6*rear-3*slam-9*fall-14*hit-14*cry-6*run
    gaze=12*breath+side*(-7*load+4*up-11*draw+27*hook+5*low)+19*bite-18*rear+19*hit+25*fall
    gape=4*up+9*cast+7*draw+10*hook+3*low+19*cry+10*hit+9*rear+4*bite+6*run
    p={'root':(0,0,-sink),B:[(X,pitch)],
       N:[(X,nod),(Y,6*breath+13*bite-17*rear-27*fall),(Z,gaze)],J:[(X,gape)]}
    # Solve the two-link chains in profile. Feet remain horizontal through
    # weight transfers even as the shoulders pitch around the rib cage.
    for s,l in sides:
        for front in [True,False]:
            name=('Fore' if front else 'Hind')+l
            a,b,_=K.B[name]
            _,c,_=K.B['Shin'+name]
            shift=V((0,0,-sink))
            if front:
                v=a-K.B[B][0]
                theta=pitch*pi/180
                shift+=V((0,v.y*(cos(theta)-1)-v.z*sin(theta),v.z*(cos(theta)-1)+v.y*sin(theta)))
            step=s if front else -s
            lift=run*max(0,step*sin(f))
            swipe=(s==1)*rear
            reach=(s==side)*draw*abs(side)
            dy=.59*step*cos(f)*run
            dz=.32*lift
            if front:
                dy+=.198*load-.29*cast-.39*hook-.58*swipe-.31*reach
                dz+=1.23*up+.296*cry+.847*swipe+1.02*reach+.583*rear
            dest=c+V((0,dy,dz))-a-shift
            alpha=lambda v:atan2(v.y,-v.z)
            d=hypot(dest.y,dest.z)
            u,v=(b-a).length,(c-b).length
            sign=1 if front else -1
            bend=lambda x:acos(max(-1,min(1,x)))
            upper=alpha(dest)+sign*bend((d*d+u*u-v*v)/(2*d*u))
            lower=alpha(dest)-sign*bend((d*d+v*v-u*u)/(2*d*v))
            first,second=degrees(upper-alpha(b-a)),degrees(lower-alpha(c-b))
            p[name]=[(X,first-(pitch if front else 0))]
            p['Shin'+name]=[(X,second-first)]
            p['Paw'+name]=[(X,-second+(9*lift+13*up+17*swipe if front else 0))]
        p['Lid'+l]=[(V((s*.643,.766,.27)).normalized(),s*(91*beat('idle',.622,.063,.073)+91*fall+11*hit+4*low))]
        a,b,c,d,e,g=lash(.084+s*.027)
        p['Ear'+l]=[(X,-9*breath-17*a+14*b-19*c+10*d-17*e-12*g-24*fall-14*hit+11*cry-19*run),
                    (Y,s*(9*breath+16*a-8*b+17*e+17*g+23*fall))]
    a,b,c,d,e,g=lash(.112)
    p[T]=[(X,2+3*breath+7*load-4*up+13*cast+7*draw+12*hook+9*low+8*run+8*fall+6*slam),
          (Z,7*breath+side*(9*load-11*up-8*cast-23*draw+13*hook)+run*9*sin(f-.98)+4*hit-18*fall+13*bite)]
    p[U]=[(X,4*sin(f-.91)*(k=='idle')-5*a+3*b+8*c-6*d+11*e-7*g+5*run+4*fall),
          (Z,6*sin(f-.94)*(k=='idle')+side*(8*a-9*b-12*d+16*e)+run*9*sin(f-1.71)+13*fall)]
    return p
for name,length in dict(idle=3,walk=1.1,run=.74,swipe=1.52,smash=2,rush=3.25,
                        roar=1.75,flinch=1.5,topple=3,dead=4.6,resin=5.2,southpaw=5.2,sheared=5.2).items():
    K.key_action(name,length,lambda t:pose(name,t))
K.export(str(Path(__file__).resolve().parents[2]/'assets/monsters/AmberEater.glb'))
