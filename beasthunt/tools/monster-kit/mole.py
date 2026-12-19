"""StarMole | the blind prospector of the singing caves.
Faces -Y (+Z in game), bind height 4.328, floor .024. A star of independently folding
palps reads the stone. Vaulted shoulders power outward-facing hands.
furrow: compress .51, raise 1.326, dig 1.75, tail beat 2.75, rest until
5.45. hollow drops the return stroke after the chime breaks.
BRK_head sensor, BRK_arms geode picks, BRK_tail sounding crystal.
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
H,B,N,J,T,U,F='Hips','Breast','Skull','Jaw','Tail','Chime','Snout'
K.bone(H,(0,0,1.35),(0,1.32,1.35))
K.bone(B,(0,0,1.66),(0,-1.3,2.1),H)
K.bone(N,(0,-1.3,2.1),(0,-3.16,1.63),B)
K.bone(J,(0,-1.84,1.49),(0,-3,1.14),N)
K.bone(F,(0,-2.68,1.68),(0,-3.55,1.61),N)
K.bone(T,(0,1.93,1.04),(-.38,3.36,.71),H)
K.bone(U,(-.38,3.36,.71),(-.23,4.43,1.12),T)
for s,l in sides:
    K.bone('Upper'+l,(s*1.09,-1.03,2.01),(s*2.31,-.28,1.34),B)
    K.bone('Fore'+l,(s*2.31,-.28,1.34),(s*2.83,-1.58,.83),'Upper'+l)
    K.bone('Palm'+l,(s*2.83,-1.58,.83),(s*3.31,-2.59,.44),'Fore'+l)
    K.bone('Haunch'+l,(s*.87,1.11,1.38),(s*1.49,1.15,.41),H)
    K.bone('Paw'+l,(s*1.49,1.15,.41),(s*1.57,.42,.21),'Haunch'+l)
    K.bone('Ruff'+l,(s*.7,-1.28,2.79),(s*1.13,-.19,3.25),B)
    for j in range(3):
        K.bone('Ray'+l+str(j),(s*.21,-3.41,1.61),(s*.64,-3.51,1.61+(j-1)*.54),F)
# Surface painter. Each ring can have a different frame, pigment and weight.
def rgb(h):
    if not isinstance(h,str):
        return h
    return V(tuple((v/255)**2.2 for v in bytes.fromhex(h)))

def mix(a,b,t):
    return rgb(a).lerp(rgb(b),max(0,min(1,t)))

scales=K.material('Velvet',(1,1,1),(.008,.004,.014),1,rough=.91)
metal=K.material('Pyrite',(1,1,1),(.033,.008,.002),1,rough=.38,metal=.45)
hot=K.material('Quartz',(1,1,1),(.043,.41,.54),.57,rough=.19,metal=.18)
eye=K.material('Glass',(1,1,1),rough=.17)
flesh=K.material('Senses',(1,1,1),(.11,.008,.005),.55,rough=.43)
skin='StarMole'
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
        arm=bpy.data.armatures.new('StarMoleRig')
        rig=bpy.data.objects.new('StarMoleRig',arm)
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

ink,night,coal,iris,dusk,smoke,cream='0d0917','231b38','36294c','5e497c','897699','c8bcbd','fff0c6'
wine,ruby,rose,pink,sun,gold,brass='471634','a12745','f95654','ffafa1','ff8735','ffcc5a','793a22'
deep,jade,sea,ice='161d47','085c78','13ccb2','c7fffa'
wet=(skin,scales)
shell=(skin,metal)
sense=(skin,flesh)
shine=(skin,hot)
def drop(b,xyz,size,c,key=wet,n=14):
    x,y,z=xyz
    a,d,h=size
    form(b,[(x,y,z+h*sin(t),a*cos(t),d*cos(t),c) for t in [-1.53,-1.06,-.56,0,.56,1.06,1.53]],n,key,'z')

spine=[(0,-1.99,2,.79,.95,coal),(0,-1.45,2.06,1.43,1.27,iris),
       (0,-.86,2.08,1.81,1.46,iris),(0,-.16,1.92,1.79,1.52,coal),
       (0,.47,1.71,1.66,1.39,night),(0,1.08,1.51,1.53,1.25,coal),
       (0,1.67,1.38,1.37,1.04,iris),(0,2.13,1.19,.93,.79,coal),(0,2.52,1.1,.45,.46,night)]
def pile(i,a,p,c):
    return mix(c,dusk,-sin(a)*2.7-1.61)
roots=[B,B,B,blend(B,H,.36),blend(B,H,.81),H,H,H,H]
form(roots,spine,24,tint=pile)
skull=[(0,-3.12,1.69,.45,.364,wine),(0,-2.84,1.72,.62,.44,night),
       (0,-2.5,1.86,.88,.71,coal),(0,-2.18,1.958,1.08,.926,night),
       (0,-1.68,2.12,1.28,1.026,iris),(0,-1.23,2.15,1.13,.95,night)]
form([N]*4+[blend(N,B,.26),B],skull,22,tint=pile)
form(J,[(0,-3,1.25,.21,.107,smoke),(0,-2.71,1.21,.54,.16,dusk),
        (0,-2.29,1.29,.82,.26,coal),(0,-1.63,1.42,.83,.466,night)])
form(F,[(0,-3.64,1.64,.312,.259,ruby),(0,-3.43,1.61,.469,.385,rose),
        (0,-3.14,1.64,.351,.31,wine),(0,-2.69,1.71,.456,.36,night)],16,sense)
flow([H,T,T,T,U,U],[(0,1.98,1.1,.45,.47,coal),(-.16,2.55,.93,.391,.334,wine),
                    (-.31,3,.767,.253,.23,ruby),(-.38,3.36,.71,.223,.218,wine),
                    (-.36,3.68,.74,.231,.21,brass),(-.31,3.87,.82,.33,.31,gold)],12)
flow(U,[(-.36,3.68,.78,.219,.2,brass),(-.29,4,.89,.454,.41,jade),
        (-.21,4.42,1.21,.454,.38,sea),(-.1,4.8,1.79,.035,.023,ice)],7,('BRK_tail_tip',hot))
flow(U,[(-.37,3.57,.75,.251,.251,wine),(-.3,3.95,.83,.336,.264,gold)],8,('BRK_tail_stub',metal))
for s,l in sides:
    def at(x,y,z):return V((s*x,y,z))
    def line(b,rows,key=wet,width=X,n=9):
        flow(b,[(s*x,y,z,*r) for x,y,z,*r in rows],n,key,width)
    a,b,c='Upper'+l,'Fore'+l,'Palm'+l
    g,h='Haunch'+l,'Paw'+l
    line([H,g,g,g,h],[(.84,1.32,1.56,.49,.49,iris),(1.18,1.27,1.24,.677,.614,coal),
          (1.46,1.47,.824,.468,.406,night),(1.49,1.32,.469,.35,.32,wine),(1.49,1.09,.308,.308,.238,ruby)],wet,Y,14)
    line(h,[(1.49,1.51,.221,.26,.187,wine),(1.49,1.06,.266,.406,.242,ruby),
            (1.57,.57,.197,.461,.166,brass),(1.61,.338,.157,.339,.108,gold)],wet,X,12)
    line([B,a,a,a,blend(a,b,.39)],[(.76,-1.13,2.11,.753,.816,night),
        (1.41,-1.06,2.093,.911,.91,iris),(1.96,-.934,1.882,.854,.879,coal),
        (2.26,-.546,1.516,.722,.753,night),(2.33,-.147,1.196,.48,.51,coal)],wet,Y,16)
    line([a,b,b,b,c],[(2.22,-.052,1.24,.508,.565,night),(2.44,-.431,1.191,.712,.686,coal),
        (2.666,-.98,1.084,.661,.687,dusk),(2.77,-1.39,.914,.484,.515,night),
        (2.87,-1.76,.826,.432,.415,wine)],wet,X,16)
    line(c,[(2.79,-1.337,.869,.35,.342,night),(2.9,-1.76,.826,.536,.518,night),
            (3,-2.036,.744,.684,.566,wine),(3.13,-2.31,.682,.586,.444,brass)],sense,X,14)
    for i in range(4):
        u=i-1.5
        x=3.11+.329*u
        z=.783+.247*u
        y=-2.62+.196*u*u
        line(c,[(x-.17,-1.887,z,.23,.256,brass),(x,y+.16,z,.224,.226,gold),
                (x+.05,y,z-.042,.157,.169,brass)],('BRK_arms_stub'+l,metal))
        line(c,[(x,y+.286,z,.169,.154,deep),(x+.06,y,z,.235,.224,jade),
               (x+.169,y-.52,z-.073,.158,.137,sea),(x+.278,y-.969,.046+.052*i,.014,.016,ice)],('BRK_arms_tip'+l,hot),X,7)
        # Knuckles carry a stripe from the elbow out to the living pick.
        line(c,[(2.744+u*.192,-1.431,1.026+.117*u,.09,.103,night),
                (x-.16,-1.936,z+.178,.166,.177,wine),(x-.081,y+.22,z+.118,.183,.186,ruby),
                (x+.011,y+.04,z+.06,.135,.12,sun)],sense,X)
        line(c,[(x-.111,y+.377,z+.152,.114,.114,wine),(x-.03,y+.137,z+.178,.113,.092,sun),
                (x,y-.123,z+.157,.058,.054,gold),(x+.025,y-.211,z+.083,.01,.01,cream)],shell)
        # Talons and calluses on the hind feet.
        px=1.565+.193*u
        py=.255+.055*u*u
        line(h,[(px,.821,.241,.108,.119,wine),(px,py+.21,.174,.134,.148,ruby),
                (px,py,.139,.109,.101,brass),(px+.04*u,py-.234,.051,.012,.011,cream)],shell)
    # Thumb, sunken into the carpal pad.
    line(c,[(2.587,-1.79,.717,.254,.235,wine),(2.321,-2.139,.663,.216,.227,ruby),
            (2.217,-2.378,.483,.176,.177,brass),(2.137,-2.591,.174,.017,.012,gold)],shell)
    line(b,[(2.71,-.53,1.57,.261,.154,night),(2.951,-.963,1.579,.221,.167,brass),
            (3.061,-1.383,1.361,.19,.12,sun),(3.144,-1.619,1.224,.033,.022,gold)],shell)
    # Top edge of the bill. Separate the flesh from the gem that rides
    # on the brow; the star can still sniff after the gem shatters.
    drop(N,at(.772,-2.489,2.131),(.227,.176,.211),ink,(skin,eye))
    drop(N,at(.81,-2.539,2.122),(.174,.173,.136),sun,(skin,eye))
    drop(N,at(.84,-2.601,2.126),(.106,.142,.115),ink,(skin,eye),12)
    drop(N,at(.881,-2.711,2.177),(.041,.041,.043),cream,shine,8)
    line(N,[(.37,-2.72,2.238,.09,.11,night),(.688,-2.651,2.256,.149,.081,iris),
            (.929,-2.459,2.37,.161,.11,dusk),(1.176,-2.101,2.577,.022,.02,smoke)],wet,Y)
    line(N,[(.535,-2.523,1.884,.118,.08,coal),(.858,-2.511,1.941,.108,.101,cream),
            (1.051,-2.213,2.059,.128,.119,sun),(1.225,-1.88,2.213,.017,.017,brass)],shell,Y)
    for i in range(3):
        v=.14*i
        line(N,[(.424,-2.81,1.708-v,.141,.119,coal),(.707,-2.63,1.702-v,.08,.081,smoke),
                (1.23,-2.492+v,1.711-2*v,.033,.027,gold),(1.796-.14*i,-2.327+v,1.879-2.23*v,.008,.009,cream)],wet,Y,6)
    line(J,[(.279,-2.753,1.164,.097,.101,ruby),(.326,-2.881,1.253,.138,.133,gold),
            (.398,-2.996,1.502,.086,.084,cream),(.421,-2.977,1.602,.013,.017,cream)],shell)
    drop(F,at(.181,-3.612,1.657),(.116,.071,.156),wine,sense)
    drop(F,at(.181,-3.664,1.661),(.079,.045,.108),ink,(skin,eye))
    for i in range(9):
        u=(i+.5)*pi/9
        length=.873+.146*sin(i*2.5+.45)+.224*sin(u)+.038*s*cos(i)
        def ray(r,y,w,col,da=0):
            return (r*sin(u+da),y,1.624+r*cos(u+da),w,w*.85,col)
        line('Ray'+l+str(2-i//3),[ray(.212,-3.39,.077,wine),ray(.417,-3.558,.095,ruby),
            ray(.56,-3.649,.11,rose),ray(.73*length,-3.729,.087,rose,.041),
            ray(.91*length,-3.76+.19*sin(i*2),.073,pink,.054),
            ray(length,-3.632+.203*sin(i*2),.042,sun,.003),
            ray(1.01*length,-3.594+.203*sin(i*2),.013,gold,-.02)],sense,Y,8)
    line(N,[(.02,-2.782,2.192,.134,.142,brass),(.361,-2.518,2.518,.212,.155,gold),
            (.52,-2.27,2.671,.115,.105,brass)],('BRK_head_stub',metal),Y)
    line(N,[(.027,-2.821,2.315,.132,.12,deep),(.31,-2.643,2.593,.186,.174,jade),
            (.48,-2.48,2.854,.161,.133,sea),(.684,-2.309,3.134,.013,.018,ice)],('BRK_head_tip',hot),Y)
    # Locks are broad near the follicle and split into swept hooks.
    # Keep the two halves of the mantle free to shudder out of phase.
    def lock(bone,base,vector,w,h,rise,pal,width=X):
        rows=[]
        for r,p,q,col in zip([0,.27,.58,.83,1.], [.49,1,.94,.55,.046], [0,.67,.93,.73,.19],pal):
            xyz=V(base)+V(vector)*r+V(rise)*q
            rows.append((*xyz,w*p,h*p,col))
        line(bone,rows,wet,width,8)
    stone=[night,coal,iris,dusk,smoke]
    frost=[coal,iris,dusk,smoke,cream]
    velvet=[ink,night,coal,iris,dusk]
    mane='Ruff'+l
    for j in range(4):
        v=.241*j
        lock(N,(.655,-2.326,2.319-v),(.74+.135*sin(j),.741,.282-.135*j),.174,.157,
             (.092,-.141,.078),frost if j==1 else stone,Z)
        lock(mane,(.256+.293*j,-1.85,2.726-.073*j),(.55,1.13+.152*j,1.207-.197*j),.301,.169,
             (.071,-.021,.096),frost if j<2 else stone)
        lock(a,(1.298+.24*j,-1.496,2.312-.125*j),(.623,.94+.11*j,.664-.087*j),.284,.224,
             (.1,-.16,.279),frost if j==1 else stone)
        lock(a,(1.62+.206*j,-.919,2.415-.163*j),(.799,.948,.411-.196*j),.241,.223,
             (.151,0,.162),stone if j<2 else velvet)
        lock(b,(2.731,-1.388+.215*j,1.286-.103*j),(.808,.458,.211-.182*j),.214,.13,
             (.025,.015,.097),frost if j==0 else stone,Y)
        lock(g,(1.424,1.01+.2*j,1.389-.166*j),(.53,.583,.011-.119*j),.23,.132,
             (.082,.033,.076),velvet,Z)
    for j in range(5):
        x,y,z,w,hz,_=spine[j+2]
        for i in range(5):
            th=(i+.53)*.332+.054*sin(3*j)
            r=.132*sin(i*3.9+2*j)
            dx,dz=sin(th),cos(th)
            pal=[stone,frost,velvet,stone,velvet][(i+2*j)%5]
            if j>2 and i<4:pal=velvet
            lock(roots[j+2],(dx*(w-.24),y-.296,dz*(hz-.189)+z),
                 ((.417+r-.153*j)*dx,.981+r,.471*dz-.213*j-.221*dx+r),
                 .324-.02*j,.165,(.121*dx,.015,.16*dz),pal,V((s*dz,0,-dx)))

    # Russet bristles spill over the wrist in front of the dark pad.
    for j in range(5):
        v=(j-2)*.21
        lock(c,(2.835+v,-1.54,1.198+.31*v),(.356,-.826+.64*v*v,-.064+.211*v),
             .157,.127,(.057,.016,.133),[night,brass,ruby,sun,gold])
        lock(B,(.183+.191*j,-1.27,1.078+.094*j),(.154,.659,-.663+.062*j),
             .248,.139,(.053,-.173,-.053),stone if j>1 else frost)
    for j in range(3):
        u=.182*j
        line(c,[(3.237,-1.633-u,.874-u,.126,.142,wine),(3.456,-1.797-u,.804-u,.097,.098,ruby),
                (3.575,-2.017-u,.714-u,.049,.062,sun),(3.508,-2.169-u,.708-u,.01,.014,gold)],sense)
    # Echo vessel, a pair of long flutes cupping the vibrating core.
    line(U,[(s*(-.36)+.112,3.68,.726,.152,.169,night),(-.29*s+.312,4.086,.874,.191,.173,brass),
            (-.26*s+.386,4.33,1.12,.129,.111,gold),(-.18*s+.38,4.46,1.462,.025,.022,cream)],
            ('BRK_tail_tip',metal),Y)
    for j in range(5):
        y=2.34+.229*j
        line(T if j>=1 else H,[(s*(-.099*j)+.226,y-.12,1.084-.097*j,.134,.11,night),
             (.432-.109*s*j,y,.969-.089*j,.119,.099,brass),(.462-.111*s*j,y+.207,.894-.074*j,.013,.013,gold)],shell)
    # Dense, short streaks break up the dark guard hair. On the shoulder
    # these point out towards the elbow, crossing the grain of the mantle.
    for j in range(3):
        for i in range(4):
            t=i*.229+.104*j
            lock(a,(1.35+.168*j,-1.861+.053*j,2.285-t),(.498-.068*j,.174,.26-.109*i),
                 .118,.084,(.054,-.079,.06),frost if i==0 else stone,Z)
    for i in range(6):
        v=i*.093
        lock(mane,(.095+.079*i,-1.597,2.933-.181*v),
             (.185+.344*v,1.05+.216*cos(2*i),1.327-.436*v+.103*sin(2*i)),
             .152,.095,(-.017,-.052,.274),[night,iris,dusk,smoke,cream] if i%2 else [night,brass,sun,gold,cream])
    for j in range(4):
        x,y,z,w,hz,_=spine[j+3]
        for i in range(4):
            th=(i+.68)*.356+.093*cos(2*j)
            dx,dz=sin(th),cos(th)
            lock(roots[j+3],(dx*(w-.14),y-.273,dz*(hz-.117)+z),
                 ((.383-.142*j)*dx,.714,.451*dz-.169*j-.218*dx+.147*cos(2*i)),
                 .123,.133,(.16*dx,.021,.16*dz),[night,coal,coal,dusk,smoke],V((s*dz,0,-dx)))
    for j in range(3):
        v=.242*j
        line(a,[(1.626+v,-1.076,2.322-.284*j,.119,.101,night),
                (1.934+v,-1.269,2.631-.225*j,.218,.112,brass),
                (2.352+v,-1.102,2.839-.269*j,.181,.123,gold),
                (2.659+v,-.811,3.047-.286*j,.017,.016,cream)],shell,Y,8)
    line(b,[(2.259,-.791,1.671,.241,.179,night),(2.464,-.923,1.79,.25,.131,dusk),
            (2.692,-1.244,1.673,.213,.102,smoke),(2.692,-1.779,1.387,.021,.018,cream)])

flow(N,[(0,-2.713,2.286,.169,.178,brass),(0,-2.804,2.649,.257,.187,jade),
        (0,-2.716,2.988,.138,.111,sea),(0,-2.594,3.335,.014,.012,ice)],7,('BRK_head_tip',hot))
for name in dict.fromkeys(k[0] for k in batch):mesh(name)

def pose(k,t):
    from math import asin,degrees,radians
    def pulse(x,c,l,r):return K.seg(x,c-l,c)*(1-K.seg(x,c,c+r))
    def beat(name,c,l,r):return pulse(t,c,l,r) if k==name else 0
    def dig(delay=0):
        if k not in ('furrow','hollow'):return (0,)*6
        x=5.45*t-delay
        echo=k=='furrow'
        return (pulse(x,.51,.5,.62),pulse(x,1.326,.834,.394),pulse(x,1.766,.284,.85),
                pulse(x,2.391,.64,.276)*echo,pulse(x,2.687,.245,.595)*echo,
                pulse(x,3.856 if echo else 2.89,1.01,1.59 if echo else 2.56))
    dip,reach,rake,listen,knell,sink=dig()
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
    pitch=1.99*breath+9*dip-24*reach+10*rake-7*listen+9*knell+11*sink-14*cry-12*hit+14*fall+5*bite-17*rear+11*slam-6*run*(1+cos(2*f))
    nod=-1.46*breath-5*dip+11*reach-8*rake+2*listen-4*knell-7*sink-13*cry+2*hit-9*fall+2*bite+4*rear-8*slam+4*run
    yaw=6*breath+3*dip-4*reach+6*listen-8*sink+14*hit+36*fall+21*rear-24*bite+5*sin(f)*run
    gape=4+3*breath+22*reach+6*rake+14*listen+2*sink+27*cry+18*hit+18*rear-4*bite-2*slam+3*run
    p={B:[(X,pitch)],N:[(X,nod),(Z,yaw),(Y,-24*fall+8*hit-6*rear+4*bite)],J:[(X,gape)]}
    p[F]=[(Z,6*breath+7*listen-7*hit),(X,2.4*sin(3*f)*(k=='idle')+5*dip-7*reach-6*knell-5*sink-4*fall)]
    a,b,c,d,e,h=dig(.103)
    for s,l in sides:
        # Lower the elbow as the chest rises. Solve each forearm for a
        # planted hand, except during the airborne part of its stroke.
        shoulder,elbow,_=K.B['Upper'+l]
        _,hand,_=K.B['Fore'+l]
        stroke=run*max(0,s*sin(f))
        ang=-8*reach+9*dip+6*rake+11*sink+12*fall-7*stroke-6*rear
        dz=shoulder.y*sin(radians(pitch))+(shoulder.z-1.66)*(cos(radians(pitch))-1)
        dz+=(elbow.z-shoulder.z)*(cos(radians(ang))-1)-1.22*sin(radians(ang))
        dh=.57*stroke+1.083*rear+1.295*reach+.41*cry+.12*hit
        r=V((hand.y-elbow.y,hand.z-elbow.z)).length
        fore=degrees(asin(max(-1,min(1,(elbow.z-hand.z+dz-dh)/r)))-asin((elbow.z-hand.z)/r))
        p['Upper'+l]=[(Y,s*ang),(X,-pitch)]
        p['Fore'+l]=[(X,fore),(Y,-s*ang)]
        p['Palm'+l]=[(X,-21*stroke-23*rear-25*reach-5*cry),
                      (Z,run*21*cos(f)+s*(-16*dip+14*reach+24*rake+9*sink+54*fall-9*listen)),
                      (X,-fore)]
        step=run*max(0,-s*sin(f))
        p['Haunch'+l]=[(X,31*step),(Z,-s*7*step)]
        p['Paw'+l]=[(X,-51*step)]
        p['Ruff'+l]=[(X,4*breath-13*a+11*b-19*c+14*d-22*e-9*h-17*fall-12*hit+9*cry+6*run*sin(2*f-.38)),
                     (Y,s*(5*breath+17*a-8*b+21*c+15*e+17*fall))]
        for j in range(3):
            tw=sin(3*f+j*1.91+s)*(k=='idle')+run*sin(2*f+j+s)
            p['Ray'+l+str(j)]=[(V((j-1,0,-s)),9*tw-25*dip+29*reach-18*rake-28*listen+12*knell-17*sink-27*cry+17*hit-19*fall)]
    p[T]=[(X,3+3*breath+7*dip-3*reach+11*rake+36*listen-13.1*knell+8*slam+10*run),
          (Z,9*breath-6*dip+9*reach-5*rake+6*listen-7*sink+run*14*sin(f-.97)+7*hit+12*fall-15*bite)]
    p[U]=[(X,4*sin(f-.97)*(k=='idle')+6*a+3*b+6*c+14*d-13*e+5*h+7*run-13*fall),
          (Z,8*sin(f-.87)*(k=='idle')-7*a+7*b+4*c-13*d+6*h+run*18*sin(f-1.72)+17*fall)]
    return p

for name,length in dict(idle=3,walk=1.1,run=.74,swipe=1.52,smash=2,rush=3.25,
                        roar=1.75,flinch=1.5,topple=3,dead=4.6,furrow=5.45,hollow=5.45).items():
    K.key_action(name,length,lambda t:pose(name,t))
K.export(str(Path(__file__).resolve().parents[2]/'assets/monsters/StarMole.glb'))
