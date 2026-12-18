"""ChordBat — ground-crawling cave listener. -Y forward, Z up.
Run with Blender bpy. Section painter and skin assembly from walrus.py.
Fore thumbs, acoustic pinnæ and the crystal rudder break independently.
"""
from math import atan2, acos, hypot, radians, degrees, pi, tau, sin, cos
from pathlib import Path
import bpy
import bmesh
from mathutils import Vector as V
import kit as K
from kit import X, Y, Z, seg

K.reset(34971)
bpy.data.objects.remove(K.state['mbo'], do_unlink=True)
sides = [(-1,'L'),(1,'R')]
H,B,N,J,T,P='Hips','Breast','Skull','Jaw','Spine','Rudder'
K.bone(H,(0,0,1),(0,1,1))
K.bone(B,(0,.38,1.48),(0,-1.25,2.27),H)
K.bone(N,(0,-1.25,2.27),(0,-2.44,2.32),B)
K.bone(J,(0,-1.89,2.14),(0,-2.89,1.97),N)
K.bone(T,(0,1.21,1.24),(0,2.52,.59),H)
K.bone(P,(0,2.52,.59),(0,3.79,1.27),T)
for s,l in sides:
    K.bone('Reach'+l,(s*2.02,.39,2.35),(s*2.52,-1.43,.32),H)
    K.bone('Palm'+l,(s*2.52,-1.43,.32),(s*2.52,-1.921,.43),'Reach'+l)
    K.bone('Veil'+l,(s*2.52,-1.43,.62),(s*4.44,.35,3.94),'Palm'+l)
    K.bone('Bend'+l,(s*4.04,.26,3.59),(s*4.73,2,4.61),'Veil'+l)
    K.bone('Brow'+l,(s*.56,-2.398,2.647),(s*.56,-2.603,2.6),N)
    K.bone('Ear'+l,(s*.59,-1.96,2.77),(s*1.28,-1.69,4.58),N)
    K.bone('Leg'+l,(s*.63,.94,1.39),(s*1.48,.59,.93),H)
    K.bone('Hock'+l,(s*1.48,.59,.93),(s*1.21,1.91,.4),'Leg'+l)
    K.bone('Foot'+l,(s*1.25,1.63,.16),(s*1.25,1.17,.13),'Hock'+l)
# Surface painter. Each ring can have a different frame, pigment and weight.
def rgb(h):
    if not isinstance(h,str):
        return h
    return V(tuple((v/255)**2.2 for v in bytes.fromhex(h)))

def mix(a,b,t):
    return rgb(a).lerp(rgb(b),max(0,min(1,t)))

pelt=K.material('Hide',(1,1,1),(.023,.011,.033),1,rough=.77)
metal=K.material('Quartz',(1,1,1),(.033,.01,.045),1,rough=.45,metal=.08)
hot=K.material('Echo',(1,1,1),(.08,.82,.94),.69,rough=.24)
eye=K.material('Obsidian',(1,1,1),rough=.2)
iris=K.material('Amber',(1,1,1),(1,.411,.019),1.46,rough=.19)
silk=K.material('Velvet',(1,1,1),(.38,.019,.128),.79,rough=.47)
ivory=K.material('Pearl',(1,1,1),(.22,.31,.37),.85,rough=.32)
skin='ChordBat'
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
        # across the folds, ears or adjacent plates.
        arm=bpy.data.armatures.new('Listener')
        rig=bpy.data.objects.new('Listener',arm)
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

def shade(i,a,p,c):
    return mix(c,'ead7b3',(-sin(a)-.34)*1.41)*(.9+.1*cos(7*a+i*.23))

back=[(0,1.78,1.18,.27,.24,'45234a'),(0,1.26,1.25,.68,.53,'413559'),
 (0,.65,1.38,.762,.673,'513862'),(0,.22,1.58,.834,.77,'31274d'),
 (0,-.39,1.838,1.058,.993,'593958'),(0,-.88,2.03,1.24,1.054,'85435b'),
 (0,-1.29,2.117,1.09,.943,'b85d52'),(0,-1.744,2.17,.784,.675,'ffa869')]
form([T,H,H,blend(H,B,.38),B,B,B,B],back,24,tint=shade)
form(N,[(0,-1.25,2.44,.55,.47,'70405d'),(0,-1.764,2.461,.934,.836,'914352'),
 (0,-2.18,2.49,.871,.698,'623049'),(0,-2.49,2.374,.672,.427,'4c2742'),
 (0,-2.86,2.25,.454,.249,'946069'),(0,-3.014,2.26,.364,.142,'e98d76')],20)
form(J,[(0,-1.682,1.985,.363,.31,'793950'),(0,-2.14,1.941,.571,.246,'c45d55'),
 (0,-2.619,1.951,.469,.146,'ffbd74'),(0,-2.97,1.982,.309,.097,'ef9568')],16)
flow([H,T,T,blend(T,P,.66),P],[(0,1.21,1.254,.464,.402,'453359'),(0,1.924,.844,.286,.254,'67406a'),
 (0,2.402,.612,.204,.199,'512d59'),(0,2.91,.734,.18,.174,'853a5e'),(0,3.34,1,.122,.127,'a85965')])
flow(P,[(0,2.943,.748,.14,.151,'461c44'),(0,3.149,.928,.287,.199,'974b68'),
 (0,3.363,1.051,.214,.133,'fcbe84')],8,('BRK_tail_stub',metal))
flow(P,[(0,3.199,.955,.211,.129,'571541'),(0,3.664,1.285,.536,.243,'b33967'),
 (0,4.274,2.184,.01,.02,'ffb453')],6,('BRK_tail_tip',metal))

for s,l in sides:
    A,W,D,E,L,R=[k+l for k in ['Palm','Veil','Bend','Ear','Leg','Hock']]
    def side(b,rows,key=(skin,pelt),n=10,w=X):
        flow(b,[(s*x,y,z,r,h,c) for x,y,z,r,h,c in rows],n,key,w)

    # The eyes sit deep behind split brows and an ochre horseshoe nose leaf.
    side(N,[(.427,-2.24,2.518,.266,.254,'16132c'),(.611,-2.532,2.507,.226,.174,'160d1b'),
            (.668,-2.579,2.496,.12,.093,'6a1520')],(skin,eye),12)
    side(N,[(.552,-2.426,2.473,.151,.153,'c91613'),(.644,-2.608,2.493,.174,.141,'ffb716'),
            (.667,-2.638,2.503,.101,.104,'fff792')],(skin,iris),14)
    side(N,[(.62,-2.551,2.5,.037,.132,'25081f'),(.666,-2.655,2.501,.03,.082,'241b25')],(skin,eye))
    side('Brow'+l,[(.134,-2.671,2.433,.118,.089,'ed7f50'),(.533,-2.567,2.661,.157,.13,'dc6d43'),
            (.771,-2.338,2.691,.144,.121,'b7453a'),(1.105,-2.052,2.962,.021,.017,'3d143b')],w=Z)
    side(N,[(.09,-2.851,2.288,.127,.152,'692541'),(.199,-3.056,2.336,.202,.169,'e44442'),
            (.318,-3.001,2.564,.096,.116,'ff935a'),(.102,-2.921,2.695,.021,.027,'e44e45')])
    side(N,[(.13,-3.053,2.386,.102,.092,'461437'),(.226,-3.225,2.394,.079,.071,'2d0b2d')],(skin,eye))
    side(N,[(.403,-2.617,2.278,.213,.163,'7c354d'),(.393,-2.857,2.234,.175,.126,'ffc190'),
            (.336,-3.072,2.197,.086,.061,'e99567')])
    for i in range(3):
        x=.394+i*.059
        y=-2.91+.169*i
        r=.095-.018*i
        side(N,[(x,y,2.222,r,r,'b44936'),(x+.033,y-.033,2.098,r,.84*r,'ffdfb0'),
                (x+.047,y+.08,1.652+.124*i,.009,.008,'fff2de')],(skin,ivory))
        side(J,[(x-.158,y,1.964,.071,.066,'c35440'),(x-.151,y-.083,2.173,.01,.013,'ffc474')],(skin,ivory))
    # Convex back, rolled edge and recessed listening surface. The short
    # ear canal remains visible after the resonant blades shear off.
    def pinna(rows,key):
        def cup(i,row,a):
            x,y,z,w,h=row
            u=cos(a);v=sin(a)
            dip=.293*(1-u*u)*min(1,w*2.7)
            c=mix('391637','bb3e70',i/len(rows))
            spine=1-min(1,abs(u*3.41))
            c=mix(c,'f88758',max(spine,.66*seg(abs(u),.674,.957)))
            if v<0:
                c=mix('2e103c','c42754',1-abs(u))
                if abs(u)>.82:c=mix(c,'ffad63',seg(abs(u),.82,.98))
            return (s*(x+u*w),y+u*.173*w+h*v+dip,z-u*.264*w),c
        weave((key+l,metal),E,rows,26,cup)
    pinna([(.487,-1.835,2.617,.307,.216),(.697,-1.904,2.992,.49,.254),
           (.784,-1.936,3.322,.616,.196),(.869,-1.882,3.532,.627,.134)],'BRK_head_stub')
    tip='BRK_head_tip'+l
    pinna([(.843,-1.892,3.464,.612,.147),(.971,-1.865,3.793,.603,.156),
           (1.137,-1.78,4.102,.48,.128),(1.48,-1.699,4.617,.354,.098),
           (1.579,-1.651,4.934,.242,.076),(1.646,-1.584,5.273,.012,.017)],'BRK_head_tip')
    side(E,[(.692,-1.985,2.962,.17,.146,'e95b3a'),(.797,-1.994,3.21,.171,.175,'f77851'),
            (1.046,-2.197,3.537,.026,.037,'ffda7f')],(skin,metal))
    for i in range(3):
        side(E,[(.493+.161*i,-1.846,3.57,.064,.058,'5e1566'),
                (.855+.185*i,-1.748,3.916,.047,.049,'6383f5'),
                (1.387+.113*i,-1.701,4.457+.22*i,.021,.019,'c4efff')],(tip,hot),6)
    # Split the ear's keel into quartz splinters along the back.
    for i in range(3):
        x=.756+.229*i
        z=3.533+.273*i
        side(E,[(x,-1.573+.053*i,z,.124,.086,'591036'),(x+.134,-1.33+.046*i,z+.239,.139,.103,'d3514e'),
           (x+.08,-1.129+.038*i,z+.591,.008,.01,'ffb973')],(tip,metal),7)
    side(A,[(2.541,-2.008,.518,.077,.082,'38143f'),(2.64,-2.29,.718,.085,.07,'b7efff'),
            (2.457,-2.435,1.259,.008,.011,'fafffd')],('BRK_arms_tip'+l,ivory),7)
    # Shoulder mantle: longer, overlapping guard hair on the outer edge.
    for i in range(4):
        side([B,blend(B,A,.21),blend(B,A,.45),blend(B,A,.63)],
             [(.885,-.821+.104*i,2.163+.131*i,.283,.269,'471636'),
             (1.236+.071*i,-.553+.096*i,2.504+.102*i,.259,.18,'b7443a'),
             (1.423+.094*i,-.121+.087*i,2.648+.071*i,.226,.149,'f99454'),
             (1.978+.125*i,.418+.112*i,2.86+.134*i,.014,.019,'632346')],n=8,w=Y)
    # Lay each successive mane layer against the shoulder below it.
    for i in range(5):
        x=.575-.093*i;y=-2.259+.092*i;z=2.39-.168*i
        side(N,[(x,y,z,.236,.21,'612e4b'),(x+.257,y+.136,z-.058,.242,.174,'ffb16e'),
                (x+.489,y+.221,z-.153,.164,.138,'bc5045'),(x+.71,y+.439,z-.134-i*.087,.012,.011,'4c1741')],n=8,w=Z)
    for j in range(3):
        for i in range(5):
            a=-1.537+i*.544+.145*j
            x=(.96-j*.122)*cos(a);z=2.145+.773*sin(a)
            y=-1.313+j*.421
            u=V((s*.51*cos(a),1.08,.46*sin(a)+.167))
            sweep(B,V((s*x,y,z)),u,V((s*cos(a),0,sin(a))),
                  [(0,-.221,.271,.246,'691742'),(.164,.059,.33,.19,'ffbf73'),
                   (.49,.244,.264,.132,'de5744'),(.856+.15*cos(i*3),.231,.01,.007,'3b123c')],count=8)
    for j in range(3):
        side(L,[(.879+.086*j,.744+.121*j,1.44-.128*j,.22,.181,'412552'),
          (1.084+.14*j,1.267,1.596-.169*j,.184,.159,'944064'),
          (1.219+.174*j,1.743,1.69-.196*j,.016,.017,'d67462')])
    for i in range(3):
        side(A,[(2.259,-.603,.962,.176,.166,'281537'),(2.38+.165*i,-1.332,.421,.151,.225,'7e3459'),
             (2.403+.221*i,-1.638,.188,.118,.166,'bd4953'),(2.412+.232*i,-1.809,.027,.012,.011,'ebc588')])
    side(A,[(2.023,.214,2.078,.298,.29,'683245'),(2.029,.544,2.453,.323,.263,'a74256'),
            (2.219,1.324,2.864,.015,.014,'ff9055')],(skin,metal))
    for j in range(3):
        side(A,[(2.061+.118*j,-.04-.341*j,1.75-.399*j,.244,.288,'431c3c'),
            (2.315+.123*j,-.172-.337*j,1.793-.424*j,.175,.247,'883358'),
            (2.681+.105*j,.067-.349*j,2.138-.42*j,.016,.017,'df735a')],(skin,metal),8,Y)
    side([B,B,blend(B,A,.77),A,A,A,A],[(.682,-.87,2.105,.633,.608,'9e4254'),(1.29,-.509,2.381,.542,.479,'593055'),
         (1.862,.339,2.47,.367,.359,'412d53'),(2.068,.307,2.162,.427,.34,'583262'),
         (2.32,-.371,1.236,.267,.283,'984566'),(2.52,-1.337,.461,.339,.322,'512854'),
         (2.56,-1.531,.183,.231,.162,'392341')],n=14,w=Y)
    side(A,[(2.51,-1.454,.346,.238,.198,'42253e'),(2.518,-1.899,.434,.194,.188,'952f53'),
         (2.548,-2.041,.517,.164,.152,'e7996e')],('BRK_arms_stub'+l,metal))
    side(A,[(2.536,-1.942,.48,.173,.149,'541c48'),(2.54,-2.289,.666,.153,.136,'f39965'),
         (2.44,-2.44,1.288,.008,.009,'ffe5b6')],('BRK_arms_tip'+l,metal))
    side([H,L,L,blend(L,R,.39),R,R,'Foot'+l],[(.409,1.063,1.372,.443,.488,'523053'),
         (.937,1.055,1.338,.483,.51,'713a57'),(1.348,.717,1.082,.431,.429,'673651'),
         (1.507,.659,.874,.298,.295,'522743'),(1.465,1.288,.784,.301,.298,'934663'),
         (1.226,1.89,.526,.174,.19,'473651'),(1.256,1.629,.157,.242,.176,'73354d')],n=12,w=Z)
    for i in range(-1,2):
        side('Foot'+l,[(1.249+.114*i,1.691,.234,.124,.164,'6a2940'),(1.24+.221*i,1.236,.149,.112,.119,'b84a51'),
            (1.239+.314*i,1.019+.116*i*i,.037,.013,.012,'ffca8b')])
    # Four long digits. Each adjacent pair shares a scalloped, cambered panel.
    start=V((s*2.508,-1.289,.496))
    ends=[V((s*x,y,z)) for x,y,z in [(4.953,2.09,4.61),(4.766,2.782,2.417),(3.743,2.938,1.713),(1.285,1.762,.447)]]
    mids=[V((s*x,y,z)) for x,y,z in [(3.349,-1.289,4.824),(4.953,.23,2.437),(3.823,.513,1.366),(1.91,.442,.366)]]
    def digit(i,t):
        return start.lerp(mids[i],t).lerp(mids[i].lerp(ends[i],t),t)
    def wt(i,t):
        if i==3:return blend(W,R,seg(t,.41,1))
        return blend(W,D,seg(t,.5,1))
    for j in range(4):
        ts=[i/16 for i in range(17)]
        flow([wt(j,t) for t in ts],[(*digit(j,t),.178-.159*t,.162-.147*t,mix('43193f','ec7760',t)) for t in ts],9,(skin,metal))
        if not j:continue
        def cloth(i,t,a):
            u=(1-cos(a))*.5
            v=t-.186*t*t*sin(pi*u)
            p=digit(j-1,v).lerp(digit(j,v),u)
            n=(ends[j]-ends[j-1]).cross(p-start).normalized()
            return p+n*(.051*sin(a)+.19*sin(pi*u)*sin(pi*t)), pigment(t,u)
        def pigment(t,u):
            edge=sin(pi*u)
            v=t+.024*cos(9*u)
            c=mix('201133','fa2350',edge*t*1.32)
            # The pulsing bars on the arena floor echo the natural wing markings.
            c=mix(c,'ff9351',edge*max(0,1-abs(v-.554)*12)*.78)
            c=mix(c,'401436',edge*max(0,1-abs(v-.657)*16))
            c=mix(c,'ff9765',edge*max(0,1-abs(v-.78)*10))
            c=mix(c,'510f43',seg(t,.846,.916))
            return mix(c,'db4775',seg(t,.936,1))*(.87+.129*cos(9*pi*u+t*1.8))
        def fabric(i,k):
            t=ts[i+1]
            u=(1-cos(tau*k/28))*.5
            d=seg(t,.5,1)
            if j!=3:return blend(W,D,d)
            v=t-.186*t*t*sin(pi*u)
            h=seg(v,.41,1)*u
            return {W:(1-h)*(1-d*(1-u)),D:d*(1-u)*(1-h),R:h}
        # Ring across the panel; skin weights interpolate at the ankle seam.
        weave((skin,pelt),fabric,ts[1:],28,cloth)
    # Coal-black leeward ribs with amber knuckle spurs.
    for i in range(3):
        u=.531+.139*i
        base=digit(0,u)
        a=V((s*.33,-.411,.573)).normalized()
        sweep(wt(0,u),base,a,Y,[(0,0,.174,.237,'401c48'),(.196,.032,.116,.151,'a63a53'),
              (.385,.179,.011,.007,'ffb277')],(skin,metal),7)
    for j in range(3):
        ts=[i/16 for i in range(5-j,16)]
        flow([wt(j,t) for t in ts],[(*(digit(j,t)+V((.136*s*(1-.84*t),-.119*(1-.79*t),.099*(1-.91*t)))),
               .074-.051*t,.073-.047*t,'96dfeb') for t in ts],6,(skin,hot))
    # Ridged tendons lead the eye from haunch to the tail spike.
    side([H,T,T,P],[(.429,1.128,1.591,.198,.135,'421339'),(.246,1.579,1.348,.179,.138,'ac3653'),
          (.156,2.246,.842,.094,.079,'db5e51'),(.094,3.146,1.045,.018,.021,'883041')])
    for j in range(3):
        v=.159*j
        side(T,[(.093,1.693+v,1.073-v,.153,.114,'44152f'),(.194,1.848+v,1.254-v,.126,.113,'ad3644'),
           (.356,2.347+v,1.208-v,.009,.014,'ff8765')],n=8)
    side(P,[(.075,3.269,1.01,.107,.119,'3e1333'),(.443,3.607,1.223,.152,.156,'b7356f'),
         (.708,4.081,1.664,.016,.014,'ff9364')],('BRK_tail_tip',metal))
    side(P,[(.125,3.316,1.033,.072,.076,'5f2b45'),(.423,3.617,1.312,.071,.078,'ad9be2'),
         (.077,4.107,1.963,.012,.013,'beffff')],('BRK_tail_tip',hot))
form(N,[(0,-2.885,2.458,.221,.163,'541235'),(0,-2.768,2.769,.196,.163,'e4553e'),
        (0,-2.695,3.218,.011,.012,'ffb46b')],8,(skin,metal),'z')
form(J,[(0,-2.009,2.117,.346,.121,'380e23'),(0,-2.621,2.052,.344,.073,'8b0b39'),
        (0,-2.954,2.038,.192,.048,'ce3642')],14,(skin,silk))
form(N,[(0,-1.856,2.133,.437,.232,'26051b'),(0,-2.354,2.189,.501,.124,'310926'),
        (0,-2.842,2.164,.336,.058,'5f1035')],12,(skin,eye))
for j in range(6):
    y=-1.723+j*.579
    z=[2.924,2.992,2.849,2.414,2.058,1.686][j]
    for sign in [-1,1]:
        x=[.41,.612,.749,.523,.429,.37][j]*sign
        sweep([N,B,B,B,H,H][j],V((x,y,z-.348)),V((x*.775,1,.29)),Z,
              [(-.213,-.404,.264,.241,'2f142e'),(.064,-.129,.303,.194,'993849'),
               (.364,.064,.241,.162,'fa874f'),(.96,.187,.009,.008,'3b1438')],count=8)
    flow([N,B,B,B,H,H][j],[(0,y-.195,z-.263,.233,.234,'5e2848'),(0,y,z+.131,.217,.274,'d95341'),
          (0,y+.221,z+.341,.161,.14,'ef9652'),(0,y+.831,z+.711,.011,.009,'69204a')])
for name in dict.fromkeys(k[0] for k in batch):mesh(name)

def pose(k,t):
    def beat(x,c,l,r=None):
        return seg(x,c-l,c)*(1-seg(x,c,c+(r or l)))
    special=k in ('sonar','muted')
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
    wave=sin(q*12)*sag
    # Reverse the wing camber, cup the ears for the returning note,
    # then droop both shoulders while the hunter closes in.
    echo=beat(q,2.51,.689,.489)*(k=='sonar')
    breast=1.71*air+7*gather+13*lift-11*hit+9*echo+(14+wave)*sag
    breast+=-11*cry-7*flinch+27*fall+11*clamp+21*slam-17*rear-8*ready
    breast+=stride*(-3+3.84*cos(phase*2))
    pitch=2.1*air-7*gather+8*lift-10*hit-9*echo-3*sag
    pitch+=-18*cry-12*flinch-7*fall+6*clamp+9*slam-14*rear-7*ready
    pitch+=stride*(-3+5*sin(phase*2))
    yaw=4*air-5*gather+6*flinch+26*fall+23*clamp-23*ready+stride*6*sin(phase)
    roll=2*air-3*gather+3*lift+3*sag+13*flinch+11*fall+5*clamp-12*ready
    jaw=3+2*air-3*lift+43*hit+14*echo+(11+2*wave)*sag+35*cry+14*flinch+4*fall+37*ready-3*clamp+17*rear
    p={B:[(X,breast)],N:[(X,pitch-breast),(Y,roll),(Z,yaw)],J:[(X,jaw)]}
    for s,l in sides:
        step=stride*sin(phase+s*pi*.5)
        push=stride*max(0,cos(phase+s*pi*.5)-.11)/.89
        # Front thumb is the pivot, not the top of a swinging wing.
        reach=-12*push-19*rear-8*cry-7*flinch
        p['Reach'+l]=[(X,reach)]
        p['Palm'+l]=[(X,-reach),(Z,s*(9*step+11*rear-7*fall))]
        g,u,h,r=strike(.061+.027*s)
        flare=2*air-13*u+21*h+8*echo+6*r+14*cry+7*push+22*fall+10*slam-13*rear
        p['Veil'+l]=[(V((.396,-s,.02)).normalized(),-flare),(Z,-s*(12*h+6*cry+11*fall))]
        g,u,h,r=strike(.163+.041*s)
        p['Bend'+l]=[(Y,s*(4*air+6*u-15*h+11*r+13*push+21*fall)),(Z,s*7*step)]
        twitch=beat(t,.727+.04*s,.051,.113) if k=='idle' else 0
        lid=beat(t,.721,.042,.067) if k=='idle' else 0
        p['Brow'+l]=[(X,36*lid+31*fall+19*u-14*h+14*flinch+12*r)]
        p['Ear'+l]=[(X,2*air+4*g-9*u+17*h+7*echo-9*r-26*fall-13*step-9*clamp+14*flinch),
                     (Y,s*(4*air+18*g-12*u+18*h-14*echo+18*r+36*fall+14*twitch+21*slam))]
        # Solve the planar hind-leg pair for the toe target on the floor.
        y=.69-.283*push+.14*step
        z=-1.23+.313*push
        a,b=hypot(.35,.46),hypot(1.04,.77)
        c=hypot(y,z)
        angle=atan2(z,y)-acos((a*a+c*c-b*b)/(2*a*c))
        thigh=degrees(angle-atan2(-.46,-.35))
        shin=degrees(atan2(z-a*sin(angle),y-a*cos(angle))-atan2(-.77,1.04))
        p['Leg'+l]=[(X,thigh)]
        p['Hock'+l]=[(X,shin-thigh)]
        p['Foot'+l]=[(X,-shin+15*push)]
    g,u,h,r=strike(.162)
    p[T]=[(X,2*air+14*g+8*u-6*h+12*echo+14*rear+8*flinch+8*stride+4*fall),
          (Z,6*air+11*fall-8*clamp+9*stride*sin(phase))]
    p[P]=[(X,6*sin(phase-.58)*((k=='idle')+stride)+13*g-8*u+15*h+19*echo-16*r+8*cry-18*fall),
          (Z,6*air+21*stride*sin(phase-1.331)+16*fall)]
    return p

for name,length in dict(idle=3,walk=1.1,run=.74,swipe=1.52,smash=2,rush=3.25,
                        roar=1.75,flinch=1.5,topple=3,dead=4.6,sonar=4.8,muted=4.8).items():
    K.key_action(name,length,lambda t:pose(name,t))
K.export(str(Path(__file__).resolve().parents[2]/'assets/monsters/ChordBat.glb'))
