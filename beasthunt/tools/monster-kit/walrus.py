"""ReefWalrus — a living coral breakwater. -Y forward / Z up.
Run with bpy; painted sections and skin assembly adapted from lotus.py.
"""
from math import pi, tau, sin, cos
from pathlib import Path
import bpy
import bmesh
from mathutils import Vector as V
import kit as K
from kit import X, Y, Z, seg

K.reset(34971)
bpy.data.objects.remove(K.state['mbo'], do_unlink=True)
sides = [(-1,'L'),(1,'R')]
H,B,N,J,T,P='Hips','Breast','Skull','Jaw','Spine','Fan'
K.bone(H,(0,0,1),(0,1,1))
K.bone(B,(0,-.56,1.59),(0,-1.25,2.77),H)
K.bone(N,(0,-1.25,2.77),(0,-2.62,3.18),B)
K.bone(J,(0,-1.78,2.74),(0,-2.89,2.56),N)
K.bone(T,(0,1.23,.81),(0,2.79,.64),H)
K.bone(P,(0,2.79,.64),(0,4.13,.81),T)
for s,l in sides:
    K.bone('Elbow'+l,(s*1.02,-.64,1.49),(s*2.04,-.44,.58),H)
    K.bone('Oar'+l,(s*2.04,-.44,.58),(s*2.67,-1.98,.17),'Elbow'+l)
    K.bone('Brow'+l,(s*.824,-2.539,3.546),(s*.831,-2.896,3.534),N)
    K.bone('Beard'+l,(s*.57,-3,3),(s*1.52,-3.3,2.7),N)
# Surface painter. Each ring can have a different frame, pigment and weight.
def rgb(h):
    if not isinstance(h,str):
        return h
    return V(tuple((v/255)**2.2 for v in bytes.fromhex(h)))

def mix(a,b,t):
    return rgb(a).lerp(rgb(b),max(0,min(1,t)))

pelt=K.material('Hide',(1,1,1),(.011,.038,.056),1,rough=.77)
metal=K.material('Reef',(1,1,1),(.008,.023,.04),1,rough=.45,metal=.08)
hot=K.material('Surf',(1,1,1),(.018,.73,1),.69,rough=.24)
eye=K.material('Obsidian',(1,1,1),rough=.2)
iris=K.material('Amber',(1,1,1),(1,.411,.019),1.46,rough=.19)
silk=K.material('Coral',(1,1,1),(.47,.019,.033),.79,rough=.47)
ivory=K.material('Pearl',(1,1,1),(.22,.31,.37),.85,rough=.32)
skin='ReefWalrus'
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
            ws.append(bone[i] if isinstance(bone,list) else bone)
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
        # across the folds, whiskers or adjacent plates.
        arm=bpy.data.armatures.new('Breakwater')
        rig=bpy.data.objects.new('Breakwater',arm)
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

def sweep(b,base,u,v,rows,key=(skin,pelt),count=9):
    flow(b,[(*(base+u*x+v*y),r,h,c) for x,y,r,h,c in rows],count,key,u.cross(v).normalized())

# The shoulder rises from a wide belly, tapering to the rear flukes.
def shade(i,a,p,c):
    return mix(c,'e7b780',(-sin(a)-.31)*1.18)*(.97+.044*cos(9*a+i*.34))
back=[(0,3.23,.647,.34,.19,'236470'),(0,2.8,.64,.52,.36,'1b414c'),
 (0,2.12,.784,.862,.598,'213753'),(0,1.42,.982,1.172,.902,'304967'),
 (0,.72,1.201,1.477,1.176,'374e68'),(0,.09,1.392,1.689,1.376,'355171'),
 (0,-.58,1.55,1.744,1.486,'27536a'),(0,-1.13,1.669,1.513,1.375,'39637b'),
 (0,-1.566,1.99,1.226,1.24,'405971'),(0,-1.971,2.44,1.054,.877,'32747b'),
 (0,-2.189,2.801,.641,.462,'567783')]
form([T,T,blend(H,T,.49),H,H,H,H,blend(H,B,.54),B,B,B],back,32,tint=shade)
form(N,[(0,-1.1,2.93,1.046,.688,'203c56'),(0,-1.65,3.101,1.23,1.04,'276778'),
 (0,-2.23,3.212,1.143,1.002,'305274'),(0,-2.61,3.153,1,.778,'4d5a72'),
 (0,-2.916,3.17,.721,.566,'633d49'),(0,-3.05,3.18,.316,.302,'36263b')],24)
form(J,[(0,-1.72,2.67,.47,.37,'485465'),(0,-2.39,2.54,.769,.343,'897477'),
 (0,-2.84,2.52,.63,.218,'f1c68d'),(0,-3.053,2.57,.361,.113,'c99a74')],16)
form(N,[(0,-2.74,3.397,.42,.24,'37263c'),(0,-3.258,3.428,.465,.204,'382637'),
 (0,-3.46,3.414,.295,.136,'160f26')],16,(skin,eye))
for s,l in sides:
    def side(b,rows,key=(skin,pelt),n=10,w=X):
        flow(b,[(s*x,y,z,r,h,c) for x,y,z,r,h,c in rows],n,key,w)
    side(N,[(.316,-2.56,3.024,.503,.345,'985e49'),(.488,-2.961,3.028,.55,.41,'d19264'),
         (.47,-3.282,3.028,.46,.354,'e3b67f'),(.413,-3.436,3.047,.263,.217,'fad896')],n=16)
    side(N,[(.67,-2.434,3.532,.197,.175,'311e33'),(.824,-2.767,3.561,.205,.216,'fc790f'),
         (.854,-2.818,3.539,.091,.1,'fff793')],(skin,iris),14)
    side(N,[(.852,-2.614,3.09,.31,.294,'4c3550'),(.929,-2.827,2.675,.324,.293,'ac7466'),
         (.977,-2.927,2.396,.274,.257,'ffdeb6')],('BRK_head_stub'+l,metal),14)
    side(N,[(.902,-2.811,2.753,.311,.29,'a16656'),(.989,-2.922,2.459,.331,.296,'fed7a0'),
         (1.118,-3.046,1.783,.26,.235,'f7fbde'),(1.23,-3.113,1.1,.196,.155,'8aebe9'),
         (1.254,-3.212,.713,.127,.104,'50c5f1'),(1.202,-3.514,.401,.009,.011,'10418a')],('BRK_head_tip'+l,ivory),14)
    E,A='Elbow'+l,'Oar'+l
    side([E,E,E,blend(E,A,.54),A,A,A,A],[(.826,-.754,1.617,.61,.76,'264765'),
      (1.48,-.516,1.12,.717,.68,'487785'),(1.874,-.371,.746,.58,.532,'3b5d74'),
      (2.068,-.499,.494,.455,.39,'306781'),(2.315,-.953,.321,.577,.241,'3195a3'),
      (2.528,-1.515,.202,.656,.144,'235888'),(2.763,-2.09,.144,.501,.084,'139bc5'),
      (2.932,-2.465,.073,.116,.036,'53f3e1')],n=14,w=V((1,.61,0)).normalized())
    side(A,[(2.32,-1.145,.281,.308,.174,'277e85'),(2.89,-1.263,.387,.193,.133,'aa4849')],
         ('BRK_arms_stub'+l,metal),10,Y)
    side(A,[(2.61,-1.138,.331,.243,.133,'773150'),(3.281,-1.413,.51,.177,.161,'f15831'),
         (3.83,-1.871,.73,.017,.012,'fabc68')],('BRK_arms_tip'+l,metal),10,Y)
    side(P,[(.01,2.56,.612,.264,.247,'223658'),(.246,3.067,.67,.379,.18,'24536f'),
         (.39,3.361,.734,.366,.11,'32d0cc')],('BRK_tail_stub'+l,metal))
    side(P,[(.17,2.874,.66,.234,.17,'163856'),(.369,3.25,.716,.378,.151,'206978'),
         (.732,3.697,.79,.689,.136,'2c90a1'),(1.085,4.11,.986,.611,.133,'329fea'),
         (1.58,4.416,1.334,.017,.016,'93e9d8')],('BRK_tail_tip'+l,metal),14)
    # Supraorbital fold and an oblique slit, facing out from under the ledge.
    side('Brow'+l,[(.36,-2.847,3.52,.13,.08,'463b48'),(.637,-2.893,3.729,.154,.124,'183444'),
      (.912,-2.726,3.882,.21,.158,'368294'),(1.146,-2.37,3.947,.135,.09,'6bd5c9'),
      (1.224,-2.18,4.056,.008,.009,'ede88c')],w=Z)
    side(N,[(.771,-2.727,3.525,.056,.118,'120a18'),(.856,-2.847,3.546,.049,.126,'160821'),
      (.878,-2.869,3.56,.019,.067,'162446')],(skin,eye))
    side(N,[(.058,-3.389,3.39,.026,.017,'20101e'),(.187,-3.44,3.438,.071,.053,'0b0612'),
      (.311,-3.356,3.488,.03,.014,'271322')],(skin,eye),10,Z)
    side(J,[(.13,-2.373,2.709,.441,.129,'1d0f25'),(.275,-2.843,2.688,.361,.108,'5f1438'),
      (.197,-3.146,2.715,.2,.052,'8f3046')])
    # Long, two-tiered sensitive vibrissae. The knuckle is buried in the upper lip.
    D='Beard'+l
    for j in range(8):
        a=j%4; b=j//4
        x=.264+a*.192; z=3.113-.192*b+.038*sin(j*5); y=-3.365+.084*a
        dy=.052*a
        span=1.61+a*.218-.232*b
        side(D,[(x,y+.16,z,.055,.057,'83483d'),(x,y-.111,z,.064,.059,'ffe3b2'),
         (x+.38,-3.63+dy,z-.05,.062,.052,'fff5de'),
         (span*.769,-3.573+dy,z-.175+b*.059+a*.136,.048,.043,'fff8d9'),
         (span,-3.119+dy,z-.362+.264*a,.027,.032,'a8e7e9'),
         (span+.152,-2.746+dy,z-.56+.37*a,.004,.006,'49b6db')],(skin,ivory),7,Z)
    side('Brow'+l,[(.493,-2.733,3.741,.145,.149,'193955'),
      (.762,-2.757,3.815,.219,.164,'215970'),
      (.965,-2.646,3.86,.145,.177,'257c83'),
      (1.147,-2.436,3.919,.029,.061,'68cfc3')],w=Z)
    # Lower lip trail and white chin fringe, independent of the moustache.
    for j in range(4):
        a=j*.137
        side(J,[(.064+a,-2.893+a*.144,2.544,.084,.084,'866350'),
          (.072+a,-2.992+a*.336,2.383,.101,.09,'bd9272'),
          (.1+a,-2.883+a*.37,2.206+.17*a,.076,.054,'f0d699'),
          (.144+a,-2.767+a*.47,2.031+.414*a,.01,.008,'e5ecb9')],(skin,ivory),7)
    # Brow markings break around the eye, then wrap under it.
    side(N,[(.219,-2.864,3.727,.038,.032,'784537'),(.464,-2.832,3.89,.089,.055,'e2993f'),
          (.799,-2.602,4.001,.084,.065,'ffe88f'),(1.044,-2.315,3.966,.013,.017,'2f7879')],(skin,metal),9,Z)
    side(N,[(.665,-2.783,3.409,.04,.061,'2b303e'),(.85,-2.743,3.328,.094,.069,'24596c'),
          (1.123,-2.511,3.49,.066,.081,'33929b'),(1.297,-2.251,3.7,.013,.012,'61cebf')],w=Z)
    # Fluted tusk, tide line inset in chitin and a collar of verdigris
    tip=('BRK_head_tip'+l,metal)
    for j in range(3):
        a=.102*j
        side(N,[(.941+a*.2,-2.878-a*.27,2.622-a,.337,.304,'32455d'),
          (.952+a*.2,-2.892-a*.27,2.575-a,.354,.317,'f7b456'),
          (.965+a*.2,-2.908-a*.27,2.526-a,.328,.29,'176873')],tip,16)
    for j in [-1,1]:
        side(N,[(.976+j*.2,-3.082,2.49,.036,.038,'1e626f'),
          (1.103+j*.145,-3.226,1.783,.042,.043,'2393a6'),
          (1.226+j*.078,-3.245,1.1,.029,.032,'2c668c'),
          (1.26,-3.361,.622,.008,.007,'257185')],tip,7)
    # Finger ridges lace the paddle and flare into claws.
    for j in range(5):
        a=j-2
        side(A,[(2.255+a*.102,-.958,.386,.086,.077,'144d6c'),
          (2.555+a*.222,-1.436+a*.101,.313-.013*a*a,.104,.066,'127187'),
          (2.821+a*.184,-2.042+a*.12,.195-.011*a*a,.089,.068,'5ec2b9'),
          (2.965+a*.186,-2.378+a*.139,.135,.082,.065,'c4935d'),
          (3.068+a*.18,-2.56+a*.15,.059,.008,.011,'fff0b3')],(skin,metal),9)
    for j in range(3):
        a=j*.179
        side(A,[(2.409,-.93-a,.358,.133,.095,'643737'),
         (2.989,-1.194-a,.504,.144,.134,'bc1840'),
         (3.145+.123*j,-1.131-a,.721+a,.079,.085,'f94b36'),
         (3.322+.12*j,-1.201-a,.78+a,.061,.062,'ffbf68')],('BRK_arms_tip'+l,silk),8,Y)
    for j in range(5):
        a=j*.2
        side(P,[(.25+.18*a,3.13,.782,.083,.086,'175171'),
          (.38+a*.85,3.614-a*.17,.892,.074,.057,'237d7d'),
          (.519+a*1.02,4.028-a*.23,1.019,.082,.053,'3ae7b8'),
          (.536+a*1.29,4.34-a*.217,1.172+.24*a,.066,.052,'fdb853'),
          (.414+a*1.39,4.431-a*.186,1.312+.366*a,.009,.012,'fff699')],('BRK_tail_tip'+l,hot),8)
    # Layered cheek and jowl. Carry the lower folds diagonally into the neck.
    for j in range(4):
        a=j*.22
        side(N,[(.692,-2.654+a,3.268+a*.43,.167,.19,'23304c'),
          (1.033,-2.466+a,3.308+a*.361,.168,.226,'1d475f'),
          (1.238+a*.118,-2.183+a,3.361+a*.321,.213,.198,'2a767e'),
          (1.45+a*.151,-1.901+a,3.251+a*.29,.127,.154,'4eaaa4'),
          (1.638+a*.122,-1.73+a,3.196+a*.251,.017,.013,'ecc570')],(skin,metal))
    for j in range(3):
        a=j*.255
        side(B,[(.018,-1.936-a*.4,1.486+a,.101,.093,'c48859'),
         (.56,-1.859-a*.37,1.515+a,.14,.126,'e5b582'),
         (1.13,-1.559-a*.21,1.699+a,.161,.175,'62918a'),
         (1.502,-.91,2.09+a,.107,.128,'164258'),
         (1.427,-.253,2.318+a,.024,.022,'233f51')],w=Z)
    # Wrinkles compress into the back of the shoulder and trail down the flank.
    for j in range(4):
        a=j*.21
        side(H,[(1.41-a*.19,-.287+a,1.989,.179,.172,'193654'),
          (1.608-a*.18,-.058+a,1.562,.177,.163,'256074'),
          (1.58-a*.254,.327+a,1.163,.107,.16,'325477'),
          (1.248-a*.28,.935+a,.972,.055,.087,'43697d'),
          (1.061-a*.34,1.182+a,.985,.014,.01,'367b8c')])
    for j in range(3):
        side(E,[(1.246,-1.122,1.168-.141*j,.119,.095,'385572'),
          (1.825,-.994,.949-.138*j,.105,.102,'307583'),
          (2.171,-.73,.814-.109*j,.092,.073,'1b5161'),
          (2.304,-.379,.701-.091*j,.034,.034,'26697b')],w=Z)
    # Branching staghorn growth. Branches fork from thick joints instead
    # of radiating from the same point; pink tips are living polyps.
    def reef(rows):
        side(N,[(x,y,z,r,r*.836,c) for x,y,z,r,c in rows],(skin,silk),9,Y)
    reef([(.44,-1.66,3.73,.333,'5f1732'),(.751,-1.598,4.076,.25,'9d2141'),
          (.964,-1.498,4.459,.179,'bc1b38'),(1.531,-1.32,4.713,.14,'f12e27'),
          (1.707,-1.299,5.112,.091,'ff6841'),(1.661,-1.322,5.258,.042,'ffdc77')])
    reef([(.879,-1.509,4.313,.157,'a41c3a'),(.882,-1.46,4.827,.119,'ea2541'),
          (.72,-1.322,5.078,.075,'ff7455'),(.739,-1.391,5.232,.052,'ffbd5a')])
    reef([(.891,-1.459,4.731,.094,'d42228'),(1.117,-1.489,4.919,.071,'fb5d39'),
          (1.178,-1.485,5.142,.055,'ffbf54')])
    reef([(.686,-1.633,4.058,.159,'812438'),(1.346,-1.698,4.174,.131,'d92c44'),
          (1.753,-1.595,4.273,.091,'fb4631'),(1.93,-1.494,4.522,.059,'fca53b')])
    reef([(1.527,-1.331,4.676,.107,'df2430'),(1.921,-1.194,4.802,.091,'ff6947'),
          (2.137,-1.13,4.719,.063,'ffbc49')])
    reef([(1.303,-1.369,4.591,.103,'a21d3c'),(1.36,-1.769,4.713,.085,'e53035'),
          (1.497,-1.884,4.868 if s>0 else 4.739,.058,'ffad4c')])
    reef([(.789,-1.586,4.117,.156,'872137'),(.611,-1.27,4.348,.119,'cc2638'),
          (.443,-1.231,4.653,.093,'e4452f'),(.552,-1.124,4.923 if s<0 else 4.811,.05,'ffae49')])
    reef([(.581,-1.236,4.381,.092,'8c1d2a'),(.271,-1.256,4.504,.086,'f85041'),
          (.256,-1.288,4.713,.059,'ffac4a')])
# Overlapping tables of slow-growing reef rock on a rounded back.
def shelf(b,o,u,v,r,h,seed):
    w=u.cross(v).normalized()
    def rim(i,row,a):
        z,d,c=row
        l=1+.115*sin(4*a+seed)+.046*sin(a*7-seed)
        p=o+u*(z+h*d*.173*cos(5*a+seed))+(v*cos(a)+w*.81*sin(a))*d*l*r
        return p,mix(c,'154060',.118+.107*cos(8*a+seed))
    weave((skin,metal),b,[(-h*.87,.614,'19253a'),(.032*h,.972,'163650'),(.21*h,1,'dd833c'),
      (.37*h,.93,'fdb847'),(.48*h,.864,'213550'),(.69*h,.71,'193346'),(.78*h,.633,'409393'),
      (.86*h,.52,'215376'),(.78*h,.264,'202843'),(.91*h,.133,'34958a')],16,rim)
for j,(y,z,r) in enumerate([(-.78,3.06,1.1),(.051,2.827,1.117),(.924,2.331,.958),(1.554,1.871,.789),(2.148,1.312,.581)]):
    b=H if j<4 else T
    for i in [-1,0,1]:
        u=V((i*.74,.52,1-abs(i)*.39)).normalized()
        v=V((0,u.z,-u.y)).normalized()
        shelf(b,V((r*.955*i,y+.16*abs(i),z-r*.345*abs(i))),u,v,r*(.86 if i else .938),.47*r,j*4+i)
for s,l in sides:
    for j in range(3):
        u=V((s*.826,.03,.57))
        shelf('Elbow'+l,V((s*(1.673+j*.224),-.534,1.734-j*.305)),u,Y,.594-j*.052,.329,j)
# Hollow, luminous siphons nestled between tables.
def vent(b,o,u,v,r):
    sweep(b,o,u,v,[(0,0,r,r,'253050'),(.97*r,0,.86*r,.86*r,'942f4d'),
      (1.346*r,0,.636*r,.636*r,'ec7756'),(1.496*r,0,.79*r,.79*r,'ffe39e'),
      (1.52*r,0,.506*r,.506*r,'ad3943'),(.98*r,0,.411*r,.411*r,'22072c')],(skin,metal),11)
    sweep(b,o,u,v,[(1.123*r,0,.51*r,.51*r,'16699e'),(1.312*r,0,.468*r,.468*r,'55faee'),
          (1.414*r,0,.272*r,.272*r,'bafffc')],(skin,hot),11)
for j in range(4):
    for i in [-1,1]:
        y=-.51+j*.799
        vent(H,V((i*(1.196-.083*j),y,2.901-.289*j-.058*j*j)),
             V((i*.718,.367,.851)).normalized(),Y,.356-j*.032)
vent(N,V((0,-2.119,3.947)),V((0,-.465,.9)).normalized(),X,.424)
# Uneven bed of secondary filters, especially on the older left plate.
for i in [-1,1]:
    for j in range(3):
        vent(H,V((i*(.946-j*.151),.144+j*.74,2.8-.413*j)),
            V((i*.421,.57,.741)).normalized(),Y,.218-j*.016)
    vent(N,V((i*.297,-2.16,4.002)),V((i*.337,-.571,.767)).normalized(),X,.175)
for j in range(4):
    vent(H,V((.156*sin(j*3),-.56+j*.78,3.218-.277*j-.062*j*j)),
         V((.037,.611,.8)).normalized(),X,.336-j*.018)
for name in dict.fromkeys(k[0] for k in batch):mesh(name)

def pose(k,t):
    def beat(x,c,l,r=None):
        return seg(x,c-l,c)*(1-seg(x,c,c+(r or l)))
    special=k=='breaker'
    q=t*4.8
    def strike(delay):
        a=q-delay
        return (beat(a,.4,.38,.364)*special,beat(a,1.079,.641,.319)*special,
                beat(a,1.4,.203,.384)*special,beat(a,2.64,.954,2.128)*special)
    gather,lift,hit,sag=strike(0)
    cry=beat(t,.457,.442,.516) if k=='roar' else 0
    flinch=beat(t,.205,.196,.593) if k=='flinch' else 0
    fall=seg(t,.013,.35)*(1 if k=='dead' else 1-seg(t,.621,.98)) if k in ('topple','dead') else 0
    clamp=beat(t,.357,.135,.338) if k=='swipe' else 0
    slam=beat(t,.439,.131,.433) if k=='smash' else 0
    ready=beat(t,.202,.188,.138) if k in ('swipe','rush') else 0
    rear=beat(t,.278,.255,.142) if k=='smash' else 0
    stride=1 if k=='run' else .62 if k=='walk' else seg(t,.201,.348)*(1-seg(t,.681,.843)) if k=='rush' else 0
    phase=tau*t*(6 if k=='rush' else 1)
    air=sin(phase)*(k=='idle')
    wave=sin(q*7)*sag
    # Gather low, brace with the tail, heave and plant both tusks.
    breast=2*air+8*gather-21*lift+10*hit+(17+wave)*sag
    breast+=-9*cry+8*flinch+31*fall+5*clamp+10*slam-17*rear-8*ready
    breast+=stride*(-4+4*cos(phase*2))
    pitch=2*air+3*gather-25*lift+6.12*hit+(-1.5+wave)*sag
    pitch+=-18*cry-12*flinch-18*fall+3*clamp+6.12*slam-14*rear-7*ready
    pitch+=stride*(-3+5*sin(phase*2))
    yaw=4*air-7*gather+6*flinch+32*fall+29*clamp-23*ready+stride*7*sin(phase)
    roll=2*air-3*gather+4*lift+3*sag+13*flinch+11*fall+5*clamp-12*ready
    jaw=4+2*air+24*lift-4*hit+10*sag+27*cry+14*flinch+4*fall+23*ready-4*clamp+17*rear
    p={B:[(X,breast)],N:[(X,pitch-breast),(Y,roll),(Z,yaw)],J:[(X,jaw)]}
    for s,l in sides:
        blink=beat(t,.727,.049,.086) if k=='idle' else 0
        p['Brow'+l]=[(X,36*blink+33*fall+17*flinch+12*hit+9*sag-9*lift)]
        sweep=sin(phase+s*pi*.5)*stride
        push=max(0,-sweep)
        force=lift+rear+.62*cry
        p['Elbow'+l]=[(Y,-s*(21*force+11*push)),(Z,s*(8*force+11*sweep+9*fall))]
        p['Oar'+l]=[(X,-12*force-9*push-7*flinch),(Z,s*(14*force-11*sag+8*sweep))]
        g,u,h,r=strike(.127+.029*s)
        p['Beard'+l]=[(Y,s*(5*air+7*g-16*u+21*h+6*r+7*sweep+13*flinch+8*fall)),
                      (Z,s*(13*g-5*u+12*h+14*cry+11*ready))]
    motion=sin(phase-.87)*((k=='idle')+stride)
    p[T]=[(X,3*air+11*gather-6*lift+19*hit+9*slam+8*flinch+7*stride),
          (Z,6*motion+15*fall-8*clamp)]
    g,u,h,r=strike(.154)
    p[P]=[(X,6*motion+17*g-5*u+24*h+18*flinch+6*cry+7*fall+9*stride),
          (Z,9*air+18*stride*sin(phase-1.331)+11*fall)]
    return p

for name,length in dict(idle=3,walk=1.1,run=.74,swipe=1.52,smash=2,rush=3.25,
                        roar=1.75,flinch=1.5,topple=3,dead=4.6,breaker=4.8).items():
    K.key_action(name,length,lambda t:pose(name,t))
K.export(str(Path(__file__).resolve().parents[2]/'assets/monsters/ReefWalrus.glb'))
