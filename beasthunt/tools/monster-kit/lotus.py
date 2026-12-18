"""MireLotus • walking carnivore of the silk bog. -Y forward, z=0.
The perianth closes around its eye, then seeds the tracks of hunters.
Second crop comes from the detachable dorsal pod.
Explicit ring skinning and surface painter from ram.py.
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
H,B,N,S,T,P='Hips','Stalk','Crook','Maw','Rachis','Pod'
O=V((0,-1.67,3.34))
K.bone(H,(0,0,1.03),(0,.6,1.03))
K.bone(B,(0,0,1.03),(0,.43,2.26),H)
K.bone(N,(0,.43,2.26),O,B)
K.bone(S,O,O-Y,N)
K.bone('Pupil',(0,-2.459,3.34),(0,-2.95,3.34),S)
K.SCALE.add('Pupil')
K.bone(T,(0,.62,1.1),(0,2.41,1.58),H)
K.bone(P,(0,2.41,1.58),(0,3.22,2.49),T)
def plane(a):
    return X*sin(a)+Z*cos(a),X*cos(a)-Z*sin(a)
def petal(i):
    u,v=plane(tau*i/8)
    return 'Trap'+str(i),u,v
for i in range(8):
    b,u,v=petal(i)
    K.bone(b,O+u*.55,O+u*1.81,S)
def root(j):
    a=(j+.5)*tau/6
    return 'Root'+str(j),X*sin(a)-Y*cos(a),X*cos(a)+Y*sin(a)
for j in range(6):
    b,u,v=root(j)
    K.bone(b,Z+u*.55,Z+u*2,H)
    K.bone('Digit'+str(j),Z*1.39+u*2.12,Z*.37+u*2.32,b)
# Surface painter. Each ring can have a different frame, pigment and weight.
def rgb(h):
    if not isinstance(h,str):
        return h
    return V(tuple((v/255)**2.2 for v in bytes.fromhex(h)))

def mix(a,b,t):
    return rgb(a).lerp(rgb(b),max(0,min(1,t)))

pelt=K.material('Bark',(1,1,1),(.009,.037,.056),1,rough=.77)
metal=K.material('Wax',(1,1,1),(.014,.044,.056),1,rough=.45,metal=.08)
hot=K.material('Pollen',(1,1,1),(.38,1,.045),.69,rough=.24)
eye=K.material('Obsidian',(1,1,1),rough=.2)
iris=K.material('Amber',(1,1,1),(1,.297,.004),.88,rough=.19)
silk=K.material('Venus',(1,1,1),(.31,.004,.039),.86,rough=.47)
ivory=K.material('Enamel',(1,1,1),(.37,.18,.025),.87,rough=.32)
skin='MireLotus'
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
        # across adjacent coils, cups or membranes.
        arm=bpy.data.armatures.new('Marsh')
        rig=bpy.data.objects.new('Marsh',arm)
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

# One continuous sinuous stem: mud bulb, folded neck, bell.
path=[(0,.19,.34,.51,.49,'261942'),(0,.05,.64,1,.97,'532150'),
 (0,0,1.09,1.27,1.13,'175869'),(0,.19,1.54,.94,.86,'358766'),
 (0,.44,1.92,.65,.61,'66a95e'),(0,.42,2.36,.51,.55,'288785'),
 (0,.08,2.85,.44,.48,'186770'),(0,-.59,3.17,.56,.57,'134153'),
 (0,-1.12,3.31,.84,.79,'317065'),(0,-1.67,3.34,1.03,.98,'5e163e'),
 (0,-2.06,3.34,.82,.81,'3f072a'),(0,-2.12,3.34,.49,.49,'240e29')]
wb=[H,H,H,blend(H,B,.43),B,blend(B,N,.52),N,N,blend(N,S,.52),S,S,S]
# Smooth the bend while keeping the same cross-section frames for ridges.
def curve(rows,links):
    pts=[V(r[:5]) for r in rows]
    result=[]; weights=[]
    for i,(a,b) in enumerate(zip(pts,pts[1:])):
        result.append(rows[i]);weights.append(links[i])
        result.append((*(.5625*(a+b)-.0625*(pts[max(0,i-1)]+pts[min(i+2,len(pts)-1)])),mix(rows[i][5],rows[i+1][5],.5)))
        w={}
        for entry in links[i:i+2]:
            for k,t in ({entry:1} if isinstance(entry,str) else entry).items():
                w[k]=w.get(k,0)+t*.5
        weights.append(w)
    return result+rows[-1:],weights+links[-1:]
path,wb=curve(path,wb)
flow(wb,path,24)
form(S,[(0,-1.93,3.34,.38,.32,'ae3c21'),(0,-2.19,3.34,.57,.485,'ff7721'),
        (0,-2.41,3.34,.375,.346,'ffdf38'),(0,-2.46,3.34,.18,.22,'fff574')],20,(skin,iris))
form('Pupil',[(0,-2.351,3.34,.14,.366,'270826'),(0,-2.483,3.34,.09,.27,'160727')],12,(skin,eye))

for i in range(8):
    b,u,v=petal(i)
    base=O+u*.46-Y*.09
    key=('BRK_head_tip'+str(i),metal) if i in (0,1,7) else (skin,metal)
    size=[1.2,1.11,1.13,.92,.78,.92,1.13,1.11][i]
    if key[0]!=skin:
        sweep(b,base,u,-Y,[(.07,.03,.23,.22,'592a27'),(.61,.21,.39,.158,'ef783c')],('BRK_head_stub'+str(i),metal))

    # A rolled, fluted edge, pale mottling on the throat and a
    # raised scarlet midrib. The long filaments turn in towards prey.
    sections=[
        (.01,.01,.247,.217,'4b1035'),(.29,.18,.408,.233,'910f41'),
        (.52,.32,.502,.207,'de1839'),(.71,.439,.59,.193,'fd5235'),
        (.94,.481,.675,.16,'ed2450'),(1.16,.447,.682,.124,'b71057'),
        (1.39,.346,.58,.093,'b10755'),(1.62,.127,.432,.069,'e91553'),
        (1.8,-.176,.229,.046,'ff603e'),(1.96,-.51,.011,.012,'ffdf65')]
    def flute(l,row,a):
        x,y,r,h,c=row
        f=l/9
        w=cos(a)
        d=sin(a)
        vein=(max(0,d)**8)
        lip=(w**8)
        bend=.25*f*f*sin(3*i+.88)+.058*w*sin(2*l)*lip
        p=base+u*(x*size+.072*cos(4*a)*sin(pi*f))+v*(w*r+bend)
        p-=Y*(y+d*h+f*(.378*w*w+.069*sin(6*a))+.041*vein)
        tint=mix(c,'ffcb53',lip*.73+vein*.49)
        if d<0:
            tint=mix('390d41',c,.26+.64*f)
            if l>2 and abs(w)<.21:tint=mix(tint,'ff8351',.44)
        elif 3<=l<=7 and .32<abs(w)<.66:
            tint=mix(tint,'530533',.77)
        elif l>3 and abs(w)<.2:
            tint=mix(tint,'ffd150',.52)
        if l in (1,2,3) and d>.13:
            tint=mix(tint,'630535' if (l+int(7*a))%3 else 'ffdf65',.88)
        return p,tint
    weave((key[0],silk),b,sections,24,flute)
    # Scarlet seams frame the pale lure strip. Forward faces on
    # opposite edges carry staggered, tapering nectar guides.
    for j in [-1,1]:
        for l in [4,6]:
            a=pi*.5+j*(.572+.033*i)
            p,_=flute(l,sections[l],a)
            sweep(b,p,u,-Y,[(-.194,-.044,.017,.028,'ff5919'),
                (-.02,.009,.062,.038,'ffb337'),(.13,.011,.031,.031,'fff56e'),
                (.224,-.036,.005,.011,'ffd934')],(key[0],ivory),6)
    # Recurved fangs root into the inner surface, not the thin tips.
    for j in (-1,0,1):
        pos=base+u*(.49+.276*abs(j))*size+v*.35*j
        sweep(b,pos,u,-Y,[(.03,.384,.131,.129,'730932'),(-.012,.612,.105,.088,'eab156'),
            (-.141,.84,.063,.052,'fff2ad'),(-.37,.99+.142*(j==0),.008,.009,'fffec2')],(key[0],ivory),7)
    for j in (-1,1):
        q=base+u*1.09*size+v*j*.583
        sweep(b,q,u,-Y,[(.03,.474,.065,.074,'b62546'),(.05,.739,.057,.054,'ffb841'),
            (-.178,.998,.008,.01,'ffe780')],(key[0],ivory),6)
    # Sepals shingle the nape in the gaps between the trapping leaves.
    d,w=plane(tau*(i+.5)/8)
    L=1 if d.z>-.2 else .79
    sweep(S,O,d,Y,[(.33,.62,.25,.139,'16445b'),(.85,.398,.384,.214,'28635e'),
        (1.18*L,.398,.421,.17,'389366'),(1.57*L,.49,.32,.11,'91bf45'),
        (1.91*L,.827*L,.183,.066,'cdd847'),(2.123*L,1.212*L,.011,.01,'e88031')],(skin,metal))
    sweep(S,O,d,Y,[(.64,.558,.081,.11,'193b51'),(1.19*L,.512,.109,.096,'1c6e67'),
        (1.55*L,.579,.058,.053,'55cc77'),(1.88*L,.842*L,.01,.01,'d6f052')],(skin,pelt),6)
    # Inner ring of smaller hooked teeth encircles the pupil.
    sweep(S,O,d,-Y,[(.74,.208,.145,.134,'731342'),(.748,.526,.114,.124,'e26031'),
        (.682,.74,.083,.077,'ffcd42'),(.522,.951,.006,.005,'ffffaa')],(skin,ivory),8)
    a=tau*(i+.5)/8
    k='Barb'+str(i)
    K.bone(k,O+d*.872,O+d*1.23-Y*.481,S)
    base=O+.858*d
    sweep(k,base,d,-Y,[(0,0,.096,.105,'771344'),(.3,.53,.077,.074,'ff3920'),
        (.67,.961,.045,.039,'fea721'),(.97,1.048,.032,.029,'f7d521'),
        (1.27,.915,.031,.027,'ffe247')],(skin,metal),7)
    sweep(k,base,d,-Y,[(1.184,.96,.042,.045,'fb8e11'),(1.307,.923,.087,.079,'fff379'),
        (1.449,.813,.032,.019,'fff26e')],(skin,hot),8)

# Gloss and a dark cleanly tapered slit against the golden throat.
form(S,[(-.098,-2.45,3.483,.054,.055,'ffc83b'),(-.105,-2.49,3.49,.046,.043,'ffffff')],9,(skin,hot))
# Vascular ridges tied to the exact same trunk sections.
for j in range(12):
    rows=[]
    for i in range(2,17):
        x,y,z,w,h,_=path[i]
        a=tau*j/12+.092*i
        tangent=(V(path[i+1][:3])-V(path[i-1][:3])).normalized()
        d=X*cos(a)+tangent.cross(X)*sin(a)
        pos=V((x,y,z))+d*(w-.032)
        r=.065+.046*sin(pi*i/18)
        rows.append((*pos,r,r,('1c4958','539752','75c86b')[j%3] if i<14 else '226b5b'))
    flow(wb[2:17],rows,6,(skin,metal))
# Seed vessel on a counterbalancing whip.
flow([H,T,T,T,blend(T,P,.5),P,P],[(0,.32,1,.44,.47,'4b2b46'),(0,1.12,1.04,.39,.37,'17656b'),
 (0,1.666,1.04,.231,.25,'288973'),(0,2.09,1.247,.178,.208,'7db24a'),
 (0,2.41,1.58,.203,.189,'216455'),(0,2.65,1.96,.302,.296,'124e56'),
 (0,2.82,2.21,.353,.338,'53364c')])
C=V((0,2.62,1.92));U=(Y*.67+Z*.74).normalized();W=U.cross(X)
sweep(P,C,U,W,[(.12,0,.24,.24,'a5ae5e'),(.47,0,.38,.38,'d1ce62')],('BRK_tail_stub',metal))
sweep(P,C,U,W,[(.1,0,.312,.33,'336333'),(.54,0,.63,.65,'70a548'),(.91,0,.828,.823,'b1d151'),
      (1.02,0,.764,.778,'fbda41')],('BRK_tail_tip',metal),20)
for j in range(6):
    b,u,v=root(j)
    def leg(rows,key=(skin,pelt)):
        links=[b,b,b,blend(b,toe,.52),toe,toe,toe,toe] if len(rows)==8 else toe if len(rows)==4 and rows[0][0]>2 else b
        axis=(u+v*(.215 if j==0 else -.215)).normalized() if key[0]!=skin else u
        offset=(u-axis)*1.702
        sweep(links,offset,axis,Z,rows,key,10)
    toe='Digit'+str(j)
    leg([(.46,.91,.39,.42,'392542'),(1.23,1.23,.387,.36,'166b69'),(1.82,1.51,.29,.26,'80a968'),
         (2.12,1.39,.276,.3,'5c8c41'),(2.262,.81,.204,.211,'207671'),
         (2.322,.37,.184,.171,'20445c'),(2.59,.172,.173,.141,'6d3452'),(2.98,.025,.01,.01,'ab6574')])
    if j in (0,5):
        leg([(1.67,1.43,.22,.19,'4c6734'),(2.22,1.64,.2,.23,'8bbc48')],('BRK_arms_stub'+str(j),metal))
        leg([(1.73,1.52,.219,.21,'197477'),(2.28,1.64,.257,.25,'f5a238'),
             (2.9,1.49,.213,.234,'ee5a38'),(3.32,1.23,.123,.128,'ffbb41'),(3.61,.686,.01,.01,'ffe171')],('BRK_arms_tip'+str(j),silk))
    # The claws branch from the thick taproot. Opposed veins follow
    # the flexion of the wrist down to the narrowest part of the foot.
    for sign in [-1,1]:
        rows=[(*(u*r+v*w*sign+Z*z),g,g,c) for r,w,z,g,c in [
            (1.84,.206,1.51,.029,'abcf4a'),(2.069,.271,1.38,.055,'b4c635'),
            (2.163,.238,1.16,.049,'51b465'),(2.262,.196,.81,.041,'1b947c'),
            (2.31,.148,.468,.02,'e17b33')]]
        flow([b,blend(b,toe,.5),toe,toe,toe],rows,6,(skin,metal),v)
    # Mud-gripping woody toes. Curved offshoots distribute the load.
    for s in [-1,1]:
        flow(toe,[(*(u*r+v*s*w+Z*z),h,h*.83,c) for r,w,z,h,c in [
         (2.292,.04,.59,.135,'203259'),(2.4,.144,.321,.126,'732447'),
         (2.58,.26,.161,.097,'be4638'),(2.762+.08*s,.36,.072,.047,'ef851c'),
         (2.948+.09*s,.332,.061,.009,'f8df6d')]],7,(skin,metal),v)
    leg([(1.64,1.35,.26,.218,'165357'),(1.945,1.73,.321,.214,'3b9473'),
         (2.25,1.91,.131,.122,'a3cd3f'),(2.41,2.144,.01,.01,'fca837')])
    for i in range(3):
        r=2.17+.044*i;z=1.37-.258*i
        leg([(r-.056,z+.084,.22-.024*i,.203,'195659'),(r+.133,z,.241-.024*i,.161,'33816a'),
             (r+.27,z-.18,.112,.078,'85c64a'),(r+.307,z-.333,.01,.01,'e6c44a')])
    for s in [-1,1]:
        flow(b,[(*(u*r+v*w*s+Z*z),h,h*.674,c) for r,w,z,h,c in [
         (.71,.182,1.183,.161,'15545b'),(1.16,.353,1.492,.188,'4a963d'),
         (1.56,.382,1.757,.103,'9eca3f'),(1.887,.306,1.913,.012,'efc43f')]],7,(skin,pelt),v)
    # Basal leaves turn in alternating directions between the legs.
    a=tau*j/6
    d=X*sin(a)-Y*cos(a)
    sweep(H,V(),d,Z,[(.54,1,.351,.3,'262242'),(1.18,1.12,.516,.281,'32325b'),
         (1.502,.973,.412,.213,'1b7064'),(1.832,.629,.25,.093,'81a43d'),
         (1.91,.346,.013,.01,'ff8c44')],(skin,pelt),12)
    sweep(H,V(),d,Z,[(.62,1.19,.21,.171,'154852'),(.998,1.572,.324,.224,'268465'),
          (1.37,1.634,.26,.156,'83bc55'),(1.714,1.527,.011,.011,'c3d850')])
# The stem bears a pair of folded leaves under the seed vessel.
for sign in [-1,1]:
    flow([T,T,blend(T,P,.34),P,P],[(sign*x,y,z,r,h,c) for x,y,z,r,h,c in [
        (.01,1.811,1.088,.146,.186,'155464'),(.22,2.164,1.167,.221,.125,'287560'),
        (.374,2.527,1.531,.274,.127,'339666'),(.542,2.738,1.874,.136,.093,'b6c647'),
        (.576,2.788,2.183,.008,.009,'fc962a')]],10,(skin,metal))
# Pitted seed head, dark rim around each luminous kernel.
cup=('BRK_tail_tip',metal)
for i in range(8):
    d=W*cos(tau*i/7)+X*sin(tau*i/7)
    r=.519 if i!=7 else 0
    sweep(P,C+d*r,U,d,[(.94,0,.202,.208,'5d313e'),(1.057,0,.224,.211,'7f2c44'),
          (1.11,0,.182,.183,'3d1031'),(1.055,0,.149,.146,'12092a')],cup)
    sweep(P,C+d*r,U,d,[(1.028,0,.134,.151,'969902'),(1.161,0,.124,.137,'d5f956'),
          (1.242,0,.05,.055,'fbfb5e')],('BRK_tail_tip',hot))
    if i!=7:
        sweep(P,C,U,d,[(.15,.174,.141,.14,'2d5754'),(.43,.49,.196,.159,'a1323e'),
             (.77,.743,.18,.121,'df4948'),(1.144,.819,.112,.092,'ff8d31'),(1.374,.68,.009,.01,'ffe151')],cup)
for name in dict.fromkeys(k[0] for k in batch):mesh(name)

def pose(k,t):
    def beat(x,c,l,r=None):
        return seg(x,c-l,c)*(1-seg(x,c,c+(r or l)))
    full=k=='germinate'
    cast=full or k=='sterile'
    q=t*4.8
    def trap(delay):
        if not cast: return 0,0,0
        x=q-delay
        close=beat(x,.73,.69,.607)
        spring=beat(x,1.4,.41,.521)
        snap=beat(x,2.6,.478,.537)*full
        return close,spring,snap
    curl,fire,snap=trap(0)
    spent=beat(q,3.41,.698,1.36) if full else beat(q,2.9,1,1.86) if cast else 0
    feed=beat(q,2.143,.51,.446) if full else 0
    cry=beat(t,.457,.442,.516) if k=='roar' else 0
    flinch=beat(t,.205,.196,.593) if k=='flinch' else 0
    fall=seg(t,.013,.35)*(1 if k=='dead' else 1-seg(t,.621,.98)) if k in ('topple','dead') else 0
    clamp=beat(t,.357,.135,.338) if k=='swipe' else 0
    slam=beat(t,.439,.131,.433) if k=='smash' else 0
    ready=beat(t,.202,.188,.138) if k in ('swipe','rush') else 0
    lift=beat(t,.278,.255,.142) if k=='smash' else 0
    stride=1 if k=='run' else .62 if k=='walk' else seg(t,.201,.348)*(1-seg(t,.681,.843)) if k=='rush' else 0
    phase=tau*t*(6 if k=='rush' else 1)
    air=sin(phase)*(k=='idle')
    tremble=sin(q*9)*feed
    breath=sin(q*7)*spent
    lean=6*air+13*curl-12*fire+8*feed-8*snap+5*spent-8*cry+11*flinch+15*fall
    lean+=-21*clamp-9*slam+14*ready+14*lift-11*stride
    nod=3*air+19*curl-12*fire-6*feed+17*snap+22*spent+2*breath-12*cry-8*flinch
    nod+=26*fall+11*clamp+21*slam-12*ready-18*lift+stride*(11+3*sin(phase*2))
    roll=5*air-19*curl+8*fire-12*feed+16*snap+9*spent+15*flinch+29*fall+21*clamp-14*ready
    tilt=2*air-4*curl-13*fire+3*tremble+4*snap+11*spent-24*cry+14*flinch+-6*fall
    tilt+=8*clamp+19*slam-12*lift-6*ready+9*stride
    p={B:[(X,lean)],N:[(X,nod-lean)],S:[(X,tilt-nod),(Y,roll),(Z,5*air+18*clamp-12*ready+19*fall)]}
    # Dilate as the trap loads, contract to a pin on each flash.
    p['Pupil']=[('s',1+.076*air+.184*curl-.35*fire-.31*snap+.11*feed-.26*flinch-.18*clamp-.47*fall)]
    wave=sin(phase-.87)*((k=='idle')+stride)
    p[T]=[(X,6*wave+11*curl-7*fire+22*feed-15*snap-17*fall+11*clamp-9*slam),(Z,10*air+7*stride*cos(phase)+12*flinch)]
    p[P]=[(X,7*wave+8*trap(.18)[0]+16*feed-14*trap(.1)[2]-9*spent-13*fall+9*lift),
          (Z,8*wave+8*tremble+19*fall)]
    for i in range(8):
        b,u,v=petal(i)
        c,f,a=trap(.062*(1-u.z))
        rip=sin(phase-.847*i)*(k=='idle')
        angle=6*rip+42*c-16*f+21*feed-12*a+12*spent+2*breath+42*clamp-13*cry
        angle+=19*flinch+2*fall+4*slam-11*ready+stride*(14+4*sin(phase*2-i))
        p[b]=[(v,angle)]
        c,f,a=trap(.16+.036*(1-u.z))
        p['Barb'+str(i)]=[(plane(tau*(i+.5)/8)[1],9*rip+22*c-23*f+13*feed-9*a+1*fall+17*clamp)]
    # Alternating tripods. Fold the lower joint inward as the toe lifts.
    for j in range(6):
        b,u,v=root(j)
        x=phase+pi*j
        push=max(0,sin(x))**2*stride
        up=12*push+(9*lift+10*ready+6*cry)*(j in (0,5))
        p[b]=[(v,-up),(Z,13*cos(x)*stride*u.x)]
        p['Digit'+str(j)]=[(v,1.62*up)]
    return p

for name,length in dict(idle=3,walk=1.1,run=.74,swipe=1.52,smash=2,rush=3.25,
                        roar=1.75,flinch=1.5,topple=3,dead=4.6,germinate=4.8,sterile=4.8).items():
    K.key_action(name,length,lambda t:pose(name,t))
K.export(str(Path(__file__).resolve().parents[2]/'assets/monsters/MireLotus.glb'))
