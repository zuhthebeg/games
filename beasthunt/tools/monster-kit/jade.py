"""JadePeacock • canopy orchard sentinel. Blender / kit.py, -Y forward.
Train pivots on Rail. Three central eyes shear off separately, leaving
the rachises. Planted tarsi, segmented neck and independently folding fan.
Ring painter and two-link foot solver adapted from forge.py.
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
H,B,N,U,S,J,R='Hips','Spine','Neck','Throat','Skull','Jaw','Rail'
K.bone(H,(0,0,2.35),(0,1,2.43))
K.bone(B,(0,0,2.35),(0,-1.13,2.6),H)
K.bone(N,(0,-1,2.57),(0,-1.62,3.42),B)
K.bone(U,(0,-1.62,3.42),(0,-1.46,4.36),N)
K.bone(S,(0,-1.46,4.36),(0,-2.42,4.4),U)
K.bone(J,(0,-1.98,4.28),(0,-2.88,4.01),S)
K.bone('Diadem',(0,-1.66,4.63),(0,-1.28,5.66),S)
hub=V((0,1.21,2.54))
K.bone(R,hub,hub+Z,H)
fans=range(-5,6)
def feather(i):return 'Fan'+str(i+5)
def axis(i):
    a=radians(14*i)
    return V((sin(a),0,cos(a)))
for i in fans:
    K.bone(feather(i),hub,hub+axis(i)*3,R)
for s,n in sides:
    K.bone('Wing'+n,(s*.74,-.96,2.85),(s*1.27,.31,2.39),B)
    K.bone('Flight'+n,(s*1.27,.31,2.39),(s*.99,1.98,2),'Wing'+n)
    K.bone('Thigh'+n,(s*.56,.09,2.36),(s*.67,-.59,1.66),H)
    K.bone('Shin'+n,(s*.67,-.59,1.66),(s*.72,.46,.99),'Thigh'+n)
    K.bone('PadH'+n,(s*.72,.46,.99),(s*.72,-.09,.16),'Shin'+n)

# Surface painter. Each ring can have a different frame, pigment and weight.
def rgb(h):
    if not isinstance(h,str):
        return h
    return V(tuple((v/255)**2.2 for v in bytes.fromhex(h)))

def mix(a,b,t):
    return rgb(a).lerp(rgb(b),max(0,min(1,t)))

pelt=K.material('Velvet',(1,1,1),(.01,.019,.048),1,rough=.83)
metal=K.material('Patina',(1,1,1),(.012,.033,.044),1,rough=.39,metal=.21)
hot=K.material('Ocello',(1,1,1),(.12,1,.69),.44,rough=.24)
eye=K.material('Obsidian',(1,1,1),rough=.2)
iris=K.material('Amber',(1,1,1),(1,.273,.004),.68,rough=.19)
skin='JadePeacock'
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
        K.make_rig('Orchard',obj)
        obj.vertex_groups.clear()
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

def mirror(path,s):
    return [(x*s,*r) for x,*r in path]

form([H,H,H,H,blend(H,B,.5),B,B,B],[
 (0,1.72,2.57,.21,.17,'124353'),(0,1.34,2.49,.62,.47,'197f75'),
 (0,.86,2.37,.87,.74,'117171'),(0,.21,2.34,1.03,.86,'15416a'),
 (0,-.49,2.32,1.08,.97,'132958'),(0,-1.05,2.39,.91,.95,'19458d'),
 (0,-1.53,2.47,.66,.68,'1758a4'),(0,-1.82,2.6,.23,.28,'0777b1')],18,tint=lambda j,a,p,c:mix(c,'0b0c2d',max(0,-sin(a))**2*.9))
flow([B,blend(B,N,.62),N,blend(N,U,.52),U,U,blend(U,S,.54)],[
 (0,-.98,2.47,.74,.73,'134391'),(0,-1.43,2.83,.68,.64,'1f5cba'),
 (0,-1.63,3.14,.49,.51,'1467c5'),(0,-1.62,3.42,.397,.445,'1256a5'),
 (0,-1.49,3.79,.318,.36,'14419e'),(0,-1.43,4.14,.326,.33,'197ebe'),
 (0,-1.57,4.44,.38,.34,'23b3c0')],16,(skin,metal))
form(S,[(0,-1.08,4.53,.14,.12,'133b70'),(0,-1.35,4.5,.454,.425,'0e6dad'),
 (0,-1.77,4.5,.545,.477,'1793ad'),(0,-2.09,4.43,.446,.341,'0c4981'),
 (0,-2.39,4.35,.26,.161,'041734')],16,(skin,metal))
form(S,[(0,-2.05,4.42,.35,.171,'90511e'),(0,-2.39,4.4,.31,.196,'eb992d'),
 (0,-2.72,4.34,.184,.136,'ffe58c'),(0,-3.005,4.206,.096,.11,'ffc04f'),
 (0,-3.03,3.911,.012,.018,'662339')],10,(skin,metal))
form(J,[(0,-1.91,4.26,.27,.13,'23253a'),(0,-2.32,4.188,.261,.112,'c6712d'),
 (0,-2.77,4.134,.105,.062,'ffb539'),(0,-2.94,4.127,.012,.014,'fff6c7')],9,(skin,metal))
for s,n in sides:
    def pair(b,path,num=9,key=(skin,pelt),width=X):
        flow(b,mirror(path,s),num,key,width)
    pair(S,[(.245,-2,4.54,.1,.1,'17172d'),(.501,-2.047,4.514,.149,.124,'ff9830'),
        (.577,-2.069,4.524,.079,.078,'ffdf6b')],12,(skin,iris),Y)
    a,l='Wing'+n,'Flight'+n
    form([a,a,a,a,blend(a,l,.6),l,l,l],mirror([
        (.91,-1.32,2.77,.19,.26,'104875'),(.975,-1.04,2.66,.395,.566,'118d90'),
        (1.063,-.48,2.57,.44,.75,'219d89'),(1.135,.026,2.47,.4,.707,'147766'),
        (1.17,.51,2.34,.335,.621,'114560'),(1.148,1.19,2.17,.251,.434,'10254f'),
        (1,1.85,2.02,.159,.241,'122459'),(.84,2.37,1.97,.02,.036,'06867d')],s),14,(skin,metal))
    pair(a,[(1.12,-.91,2.52,.22,.22,'1b3453'),(1.49,-.83,2.48,.24,.22,'bf6936'),
        (1.59,-.7,2.47,.187,.17,'fad177')],9,('BRK_arms_stub'+n,metal),Y)
    pair(a,[(1.49,-.83,2.47,.17,.176,'ffe899'),(1.72,-.69,2.47,.191,.167,'ffd976'),
        (1.91,-.35,2.35,.13,.12,'c68031'),(2.03,.12,2.1,.018,.017,'6f2943')],10,('BRK_arms_tip'+n,metal),Y)
    thigh,shin,pad='Thigh'+n,'Shin'+n,'PadH'+n
    pair([H,thigh,thigh,blend(thigh,shin,.44),shin,shin,shin],[
        (.56,.09,2.37,.327,.37,'003451'),(.631,-.39,1.96,.41,.429,'132359'),
        (.659,-.599,1.718,.357,.339,'192055'),(.67,-.571,1.61,.273,.285,'103853'),
        (.69,-.183,1.4,.201,.184,'338776'),(.72,.401,1.03,.124,.137,'bd7636'),
        (.72,.54,.975,.149,.138,'edb145')],12)
    pair(pad,[(.72,.54,1,.112,.097,'d48428'),(.72,.432,.962,.157,.152,'ffce61'),
        (.72,.184,.57,.107,.097,'dd8d32'),(.72,-.087,.207,.178,.164,'c47729'),
        (.72,-.262,.145,.145,.1,'fdb537')],10,(skin,metal))
    for j in [-1,0,1]:
        pair(pad,[(.72,-.132,.175,.094,.102,'e39236'),(.72+j*.23,-.56,.136,.095,.115,'ce6c24'),
            (.72+j*.46,-1.09+abs(j)*.23,.099,.083,.099,'ed9a34'),
            (.72+j*.56,-1.31+abs(j)*.27,.024,.017,.016,'584259')],8,(skin,metal))
flow('Diadem',[(0,-1.63,4.7,.214,.182,'081d56'),(0,-1.484,4.97,.194,.16,'9e6228'),
    (0,-1.421,5.09,.131,.1,'ffdb6f')],9,('BRK_head_stub',metal))
for j in [-1,0,1]:
    flow('Diadem',[(0,-1.49,4.94,.051,.057,'f39425'),(j*.32,-1.19,5.44,.046,.04,'fdd668'),
        (j*.471,-1.08,5.74-abs(j)*.175,.156,.091,'14c9b6'),(j*.51,-1.04,5.98-abs(j)*.26,.015,.012,'1468c5')],8,('BRK_head_tip',metal))
for i in fans:
    b=feather(i)
    d=axis(i)
    u=V((d.z,0,-d.x))
    L=3.98-.085*abs(i)
    central=abs(i)<=1
    key=('BRK_tail_tip'+str(i+1),metal) if central else (skin,metal)
    def point(v,x=0,y=0):
        return hub+d*(v*L)+x*u+Y*(.57*v*v+abs(i)*.145*v+y)
    flow(b,[(*point(v),w,w,c) for v,w,c in [
        (0,.148,'214353'),(.16,.137,'0b764c'),(.231,.091,'d99544'),
        (.264,.084,'f3c16b')]],8,(skin,metal),u)
    # Only the splintered edge should be relit, not the entire shaft.
    end=.29-.022*i if central else .31
    flow(b,[(*point(v),w,h,c) for v,w,h,c in [
        (.221,.074,.065,'815123'),(.254,.096,.081,'e1952c'),
        (end,.068,.061,'ffe892')]],8,
        ('BRK_tail_stub'+str(i+1),metal) if central else (skin,metal),u)
    if central:
        flow(b,[(*point(.25),.062,.034,'e48923'),
                (*point(end+.045,.049),.007,.005,'ffd267')],6,('BRK_tail_stub'+str(i+1),metal),u)
    # Both faces share the same inset eye. Shoulder pigments travel
    # around the shaft; dark trailing notches break up the bright edge.
    profile=[
        (.25,.07,.063,'765031'),(.38,.175,.066,'148565'),(.49,.221,.066,'24bd89'),
        (.58,.27,.075,'187159'),(.669,.331,.072,'27c57f'),(.745,.412,.074,'e3ad3f'),
        (.835,.465,.082,'f9b32c'),(.914,.393,.075,'f7d462'),(.961,.216,.041,'29cfa3'),
        (.984,.094,.03,'098776'),(1.028,.009,.008,'ffe275')]
    def vane(j,row,a):
        v,w,h,c=row
        x=cos(a)
        q=abs(x)
        col=mix(c,'0c3e47',q**3)
        if j>4:
            r=hypot(x,(v-.835)*8.8)
            col=mix(col,'147c67',seg(r,1.05,1.21))
        elif j<5:
            col=mix(col,'9ae893',q**6)
        return point(v-.026*q**3,x*w,h*sin(a)),col
    weave(key,b,profile,12,vane)
    # Embossed nested ocellus: thick patina rim, lapis field, black iris.
    flow(b,[(*point(v),w,h,c) for v,w,h,c in [
        (.699,.028,.081,'bb6e18'),(.767,.188,.115,'fff1ac'),(.806,.313,.135,'1bfbdf'),
        (.853,.34,.15,'1794cf'),(.893,.291,.137,'1548a3'),(.93,.142,.084,'48dfeb'),
        (.935,.047,.068,'edad33')]],12,key,u)
    flow(b,[(*point(v),w,h,c) for v,w,h,c in [
        (.768,.021,.096,'187fc2'),(.817,.129,.178,'18154e'),(.861,.214,.19,'100b38'),
        (.892,.141,.161,'160f48'),(.908,.043,.11,'362571')]],12,key,u)
    flow(b,[(*point(v),w,h,c) for v,w,h,c in [
        (.79,.034,.14,'3eedbb'),(.845,.148,.253,'ffffff'),(.894,.062,.181,'1ef2b8')]],
         8,(key[0],hot),u)
    flow(b,[(*point(v),w,h,c) for v,w,h,c in [
        (.25,.035,.071,'c27f29'),(.465,.027,.083,'ffce64'),(.732,.011,.085,'ffe785')]],7,key,u)
    for sign in [-1,1]:
        for j in range(3):
            v=.37+.103*j
            flow(b,[(*point(v,sign*.09),.042,.047,'13554b'),
                    (*point(v+.074,sign*(.21+j*.054)),.04,.037,'178879'),
                    (*point(v+.171,sign*(.296+j*.063)),.004,.004,'57ffcb')],5,key,u)

for s,n in sides:
    # Hood, elongated ear patch and forward leaning supraorbital ridge
    def quill(b,path,width=X,num=8,mat=metal):
        flow(b,mirror(path,s),num,(skin,mat),width)
    quill(S,[(.292,-2.32,4.48,.122,.139,'0b2741'),(.44,-2.065,4.51,.106,.166,'110e32'),
        (.487,-1.763,4.58,.073,.158,'091235'),(.32,-1.406,4.694,.02,.038,'17b3ca')])
    quill(S,[(.303,-2.35,4.466,.085,.082,'dc8620'),(.462,-2.121,4.583,.105,.092,'ffda66'),
        (.533,-1.891,4.692,.113,.079,'ffffaa'),(.431,-1.531,4.766,.093,.083,'24bbb3'),
        (.16,-.931,4.892,.012,.012,'162065')])
    quill(S,[(.336,-2.27,4.36,.075,.061,'62e4ff'),(.495,-1.996,4.382,.066,.051,'fcffc5'),
        (.519,-1.69,4.411,.072,.109,'d0f9ec'),(.391,-1.331,4.559,.061,.098,'69ded5'),
        (.26,-.956,4.733,.009,.006,'2f8dec')])
    quill(S,[(.27,-2.351,4.465,.036,.028,'845323'),(.28,-2.493,4.456,.024,.027,'24153b'),
        (.23,-2.586,4.432,.01,.01,'713220')])
    quill(S,[(.422,-2.12,4.51,.035,.03,'101221'),(.59,-2.082,4.516,.042,.076,'050725'),
        (.543,-2.016,4.55,.012,.013,'32184c')],Y,9,eye)
    for j in range(3):
        z=4.332-j*.23
        b=S if not j else U
        quill(b,[(.213,-1.5,z,.137,.083,'096075'),(.354,-1.329,z-.08,.108,.148,'219599'),
            (.341,-1.021,z-.189,.08,.088,'0465af'),(.24,-.689+j*.087,z-.235,.009,.008,'162567')])
    a,l='Wing'+n,'Flight'+n
    # Cascades of alternating dark and light secondaries, following
    # the two arm segments to form a closed wing at rest.
    for j in range(6):
        v=j/5
        z=2.998-.935*v
        quill(l,[(1.237,.52,z,.099,.124,'202666'),
            (1.446-.123*v,.884,z-.053,.112,.187,'245083'),
            (1.389-.088*v,1.535,z-.221,.061,.144,'10255b'),
            (1.222-.069*v,2.211-.47*v,z-.324,.041,.083,'2cb393'),
            (1.041,2.87-.84*v,z-.39,.006,.006,'78eee1')],num=9)
    for j in range(5):
        v=j/4
        quill([a,a,blend(a,l,.65),l],[(1.15,-.67,2.996-.81*v,.12,.166,'105854'),
            (1.477,-.066,3.014-.88*v,.124,.253,'0f846e'),
            (1.513-.078*v,.67,2.992-.932*v,.091,.168,'2acbab'),
            (1.418-.085*v,1.308-.144*v,2.839-.887*v,.012,.016,'f3d06e')],num=10)
    for j in range(4):
        v=j/3
        quill(a,[(1.008,-1.23,2.971-.599*v,.122,.147,'12356f'),
            (1.394,-.794,3.028-.64*v,.132,.21,'20afb0'),
            (1.507,-.433,3.033-.717*v,.096,.166,'72d398'),
            (1.596,.159,2.976-.876*v,.008,.008,'ffcc48')])
    # Hackles overlap the shoulder and the mantle at the root of the train.
    for j in range(5):
        u=j/4
        quill(H,[(.24+.51*u,.425,2.827-.314*u,.187,.178,'0b475d'),
            (.292+.48*u,1.155,2.872-.428*u,.238,.216,'136553'),
            (.359+.391*u,1.651,2.733-.524*u,.176,.164,'1ea075'),
            (.32+.572*u,2.212,2.33-.466*u,.014,.014,'096467')])
    for j in range(3):
        y=.26*j
        quill(H,[(.19+.211*j,.794,2.201,.249,.189,'0c2554'),(.153+.261*j,1.384,2.15,.206,.172,'114266'),
            (.16+.286*j,1.94-y,1.843,.148,.118,'129190'),(.181+.351*j,2.21-y,1.447,.009,.007,'235e99')])
    quill('PadH'+n,[(.72,-.1,.248,.11,.11,'ce8530'),(.763,.218,.167,.09,.101,'d58132'),
        (.79,.411,.145,.076,.093,'482a42'),(.805,.584,.047,.011,.009,'d7ba75')])
    quill('PadH'+n,[(.73,.375,.822,.099,.107,'b1631f'),(.882,.581,.782,.067,.09,'e39841'),
        (1.044,.794,.853,.007,.009,'fff9ce')])
    for j in range(3):
        quill('Shin'+n,[(.683,-.45+j*.16,1.642-.148*j,.2,.135,'0a2853'),
            (.887,-.354+j*.125,1.481-.137*j,.113,.139,'19488a'),
            (.887,.112+j*.157,1.226-.14*j,.007,.007,'51e6ac')])
# Match the neck and breast with overlapping sculpted gorget scales.
for layer in range(4):
    w=.426+layer*.132
    for j in range(-2,3):
        a=j*.628
        d=V((sin(a),-cos(a),0))
        p=V((0,-1.572+.111*layer,3.478-layer*.248))+d*(w-.078)
        bone=blend(N,U,.45) if not layer else N if layer==1 else B
        flow(bone,[(*(p+d*r+Z*z),h,k,c) for r,z,h,k,c in [
            (-.079,.077,w*.214,.085,'123974'),(.077,-.056,w*.381,.097,'16589c'),
            (.137,-.191,w*.278,.062,'1aa3ad'),(.187,-.31,w*.154,.043,'fec952' if layer==2 else '25debe'),
            (.21,-.397,.007,.006,'193e80')]],8,(skin,metal),V((cos(a),sin(a),0)))

for s,n in sides:
    for j in range(3):
        v=j/2
        flow(B,mirror([(.409+.24*v,-1.3+.4*v,2.412,.12,.108,'0e3469'),
            (.491+.309*v,-1.395+.469*v,2.121,.169,.11,'134580'),
            (.462+.285*v,-1.03+.5*v,1.614,.124,.119,'0c2c58'),
            (.441+.274*v,-.78+.411*v,1.416,.009,.009,'152353')],s),9)
for i in range(-2,3):
    flow(H,[(i*.17,1.06,2.68,.154,.132,'0d405e'),
            (i*.198,1.643,2.509,.172,.208,'108879'),
            (i*.202,1.946,2.204,.146,.121,'2ea896'),
            (i*.231,2.157,1.886+abs(i)*.084,.011,.009,'12546c')],9,(skin,metal))
for name in dict.fromkeys(k[0] for k in batch):
    mesh(name)

# Solve the two planar chains per side in body space, then convert the
# absolute angles back to local bone rotations. Feet stay on the basalt as
# the spine breathes/curls; no ankle sliders or per-frame runtime IK.
def offset(d,angle):
    a=radians(angle)
    return V((d.x,d.y*cos(a)-d.z*sin(a),d.z*cos(a)+d.y*sin(a)))

def solve(p,names,base,previous,move,tilt,bend):
    upper,lower,pad=names
    a,b,c=[K.B[k][0] for k in names]
    d=c+move-base
    u,v=b-a,c-b
    L,M,R=[hypot(i.y,i.z) for i in (u,v,d)]
    angle=lambda r: atan2(r.z,r.y)
    phi=angle(d)+bend*acos(max(-1,min(1,(L*L+R*R-M*M)/(2*R*L))))
    first=degrees(phi-angle(u))%360
    if first>180: first-=360
    second=degrees(angle(d-offset(u,first))-angle(v))%360
    if second>180: second-=360
    p[upper]=[(X,first-previous)]
    p[lower]=[(X,second-first)]
    p[pad]=[(X,tilt-second)]

def pose(k,t):
    def beat(q,c,l,r=None):
        return seg(q,c-l,c)*(1-seg(q,c,c+(r or l)))
    cast=k in ('plumage','moult')
    q=t*4.8
    # Quills spread from inside out. Bow at release, then recoil and
    # breathe with the neck down before the next display.
    tuck=beat(q,.49,.484,.536) if cast else 0
    display=beat(q,1.14,.63,.356) if cast else 0
    fire=beat(q,1.407,.217,.553) if cast else 0
    hold=beat(q,1.98,.531,.966) if cast else 0
    rest=beat(q,3.334,.814,1.43) if cast else 0
    flutter=sin(tau*q*2.2)*rest
    shock=beat(t,.174,.16,.348) if k=='flinch' else 0
    fall=seg(t,.01,.317)*(1 if k=='dead' else 1-seg(t,.703,.997)) if k in ('dead','topple') else 0
    cry=beat(t,.43,.41,.54) if k=='roar' else 0
    peck=beat(t,.382,.135,.311) if k=='swipe' else 0
    high=beat(t,.318,.301,.13) if k=='smash' else 0
    slam=beat(t,.474,.13,.398) if k=='smash' else 0
    dash=k=='rush'
    lean=beat(t,.206,.192,.132) if dash or k=='swipe' else 0
    stride=1 if k=='run' else .63 if k=='walk' else seg(t,.26,.375)*(1-seg(t,.65,.817)) if dash else 0
    phase=tau*((t-.294)*5.51 if dash else t)
    breath=sin(phase) if k=='idle' else 0
    bob=stride*sin(2*phase)
    rise=.071*breath-.47*tuck+.123*display-.349*fire+.016*hold-.323*rest+.043*flutter
    rise+=.07*cry-.227*lean-.994*fall-.484*slam+.123*high-.199*stride+.128*bob
    hip=1.47*breath+7*tuck-5*display+8*fire+4*rest-4*cry+10*peck+11*stride+5*lean+8*slam+8*fall
    pitch=hip+4*tuck-1*display+7*fire+5*rest+7*peck-6*high+12*slam+5*fall+3*bob-5*shock
    neck=4*tuck-9*display+16*fire+13*rest-3*cry+37*peck+8*stride-9*lean+31*slam+29*fall-8*shock
    flex=4*breath-14*tuck+6*display-8*fire+14*rest+2*flutter+6*cry+10*peck+5*stride+6*bob+6*high+12*slam+13*fall
    nod=4*breath+17*tuck+4*display+12*fire-6*flex/10+4*flutter-23*cry-5*peck-23*stride-13*lean-8*high+14*slam+26*fall
    turn=9*breath-11*tuck+5*display-5*fire+9*hold-10*rest+22*shock-18*lean+11*peck+29*fall
    jaw=19*fire+11*rest+3*flutter+26*cry+18*lean+14*high+4*fall
    p={'root':(0,0,rise),H:[(X,hip)],B:[(X,pitch-hip)],N:[(X,neck)],U:[(X,flex)],
        S:[(X,nod),(Z,turn),(Y,5*breath+21*shock-9*lean+19*fall)],J:[(X,jaw)]}
    whip=beat(q,1.551,.219,.477) if cast else 0
    p['Diadem']=[(X,5*breath-19*tuck-16*whip+9*hold+5*flutter-11*stride-12*cry-17*shock-20*peck-15*slam)]
    tilt=-36+4*breath-18*tuck+29*display+41*fire+23*hold-15*rest-27*stride+19*cry-14*lean+12*slam-29*fall
    p[R]=[(X,tilt-hip),(Z,-4*breath+7*shock-7*lean-9*fall)]
    for i in fans:
        delay=.047*abs(i)
        wave=sin(phase-.59*abs(i))
        flare=seg(q-delay,.51,.945)*(1-seg(q-delay,2.03,2.846)) if cast else 0
        kick=beat(q-delay,1.408,.157,.268) if cast else 0
        halo=1.73 if k=='moult' and abs(i)<=2 else 0
        angle=-3.56-3.45*tuck+4.26*flare+2.4*cry-3.1*stride-2.75*fall-2.1*rest+.321*wave*(k=='idle')+halo*flare
        p[feather(i)]=[(Y,i*angle),(X,1.16*wave*(k=='idle')+5.5*kick+1.53*wave*(stride+hold+rest))]
    base=K.B[H][0]+Z*rise
    for s,n in sides:
        flap=sin(phase+s*.08)*stride
        spread=3*breath+7*tuck+19*display+32*fire+10*hold+9*rest+24*cry+13*high+19*slam+13*stride+7*flap+32*fall
        p['Wing'+n]=[(Z,-s*spread),(X,4*breath+11*display-11*fire-5*rest+9*cry-11*slam+11*flap-9*fall)]
        p['Flight'+n]=[(Z,-s*(.71*spread+8*whip)),(X,5*breath-13*whip+2*flutter+6*flap)]
        theta=phase+s*pi/2
        x=.627*stride*cos(theta)
        z=.443*stride*max(0,sin(theta))**2
        solve(p,('Thigh'+n,'Shin'+n,'PadH'+n),base+offset(K.B['Thigh'+n][0]-K.B[H][0],hip),
              hip,V((0,x-.198*fall,z)),16*z,-1)
    return p

for name,length in dict(idle=3,walk=1.1,run=.74,swipe=1.52,smash=2,rush=3.25,
                        roar=1.75,flinch=1.5,topple=3,dead=4.6,plumage=4.8,moult=4.8).items():
    K.key_action(name,length,lambda t:pose(name,t))
K.export(str(Path(__file__).resolve().parents[2]/'assets/monsters/JadePeacock.glb'))
