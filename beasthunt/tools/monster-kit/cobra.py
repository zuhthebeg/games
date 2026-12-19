"""SunCobra – a dune snake plating its hood with alluvial gold.
Continuous spiral from the rattle through the keel to the skull; ventral
scutes face -Y. Fractures: diadem, the pleats of the hood, and rattle.
"""
from math import pi, tau, sin, cos
from pathlib import Path
import bpy
import bmesh
from mathutils import Vector as V
import kit as K
from kit import X, Y, Z

K.reset(34971)
bpy.data.objects.remove(K.state['mbo'], do_unlink=True)
sides = [(-1,'L'),(1,'R')]
H,B,U,N,J,T,P,R='Hips','Stem','Nape','Skull','Jaw','Tail','Whip','Rattle'
K.bone(H,(0,0,.65),(0,1,.65))
K.bone(B,(0,-.24,1.37),(0,.28,2.74),H)
K.bone(U,(0,.28,2.74),(0,-.61,4.01),B)
K.bone(N,(0,-.61,4.01),(0,-2.39,4.08),U)
K.bone(J,(0,-1.12,3.97),(0,-2.12,3.79),N)
K.bone(T,(-1.84,1.51,.65),(-1,2.72,.69),H)
K.bone(P,(-1,2.72,.69),(.26,3.37,1.23),T)
K.bone(R,(.26,3.37,1.23),(.28,3.93,2.49),P)
for s,l in sides:
    K.bone('Hood'+l,(s*.37,.09,2.93),(s*1.92,.17,3.54),U)
    K.bone('Lid'+l,(s*.64,-1.57,4.31),(s*.69,-1.95,4.19),N)
    K.bone('Flank'+l,(s*1.44,0,.74),(s*2.2,.19,.74),H)
K.bone('Keel',(0,.11,.55),(0,-1.4,.55),H)
K.bone('Heel',(0,.11,.66),(0,1.84,.66),H)
K.bone('Tongue',(0,-2.24,3.91),(0,-2.95,3.88),J)
# Surface painter. Each ring can have a different frame, pigment and weight.
def rgb(h):
    if not isinstance(h,str):
        return h
    return V(tuple((v/255)**2.2 for v in bytes.fromhex(h)))

def mix(a,b,t):
    return rgb(a).lerp(rgb(b),max(0,min(1,t)))

pelt=K.material('Hide',(1,1,1),(.004,.014,.021),1,rough=.62)
metal=K.material('Lacquer',(1,1,1),(.024,.008,.017),1,rough=.36,metal=.39)
hot=K.material('Sunfire',(1,1,1),(1,.38,.026),.56,rough=.24)
eye=K.material('Obsidian',(1,1,1),rough=.2)
iris=K.material('Amber',(1,1,1),(1,.411,.019),1.46,rough=.19)
ivory=K.material('Pearl',(1,1,1),(.22,.31,.37),.43,rough=.32)
skin='SunCobra'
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

ink,slate,blue,teal,mint='121324','222947','234665','148687','96ffda'
red,rust,ochre,gold,sand='742842','b05528','d79136','ffe081','f6ce93'
# Catmull-Rom with a rotation-minimising frame. The first sections rise
# vertically at the tail, the last run over the keel and up to the neck.
nodes=[
 (.27,3.56,1.66,.192),(.26,3.37,1.23,.242),(-.21,3.1,.87,.358),(-1,2.72,.68,.417),
 (-1.84,1.51,.65,.528),(-2.21,.06,.689,.688),(-1.84,-1.21,.866,.854),(-.51,-1.68,.784,.75),
 (.81,-1.45,.662,.673),(1.77,-.86,.691,.727),(2.05,.39,.791,.804),(1.52,1.6,.836,.811),
 (.32,1.99,.855,.827),(-.48,1.28,.89,.839),(-.44,.29,1.034,.822),
 (0,-.24,1.37,.746),(.12,-.24,2.05,.668),(0,.28,2.74,.612),
 (0,.27,3.47,.672),(0,-.61,4.01,.648),(0,-1.35,4.09,.401)]
bones=[R,P,P,T,H,'FlankL','FlankL','Keel','Keel','FlankR','FlankR','Heel','Heel',H,H,B,B,U,U,N,N]
def point(v):
    j=min(int(v),len(nodes)-2)
    t=v-j
    a,b,c,d=[V(nodes[max(0,min(len(nodes)-1,i))]) for i in range(j-1,j+3)]
    return b+.5*t*((c-a)+t*((2*a-5*b+4*c-d)+t*(-a+3*b-3*c+d)))
def weight(v):
    i=min(int(v),len(nodes)-2)
    return bones[i] if bones[i]==bones[i+1] else blend(bones[i],bones[i+1],v-i)
def basis(v):
    p=point(v)
    d=(point(v+.012).xyz-point(v-.012).xyz).normalized()
    # Blend from the horizontal coil frame to a ventral-forward
    # frame as the spine rises and arches back.
    a=d.cross(Z).normalized().lerp(-X,K.seg(v,13.3,14.7))
    a=(a-d*a.dot(d)).normalized()
    return p.xyz,p.w,a,d.cross(a)
def snake(i,row,a):
    p,r,u,v=row
    # Rhombic scale fields, interrupted by a chain of sandy ocelli.
    dorsal=-sin(a)
    lip=abs(cos(a))
    h=abs(sin(a*5+.53*i)*cos(5*a-.53*i))
    f=abs(cos(i*.279+lip*1.79))
    c=mix(ink,teal,.24+h*.47+.23*cos(i*.22)+.19*sin(9*a+.99*i))
    if f<.41:c=mix(blue,ink,h)
    if .32<f<.51:c=mix(rust,gold,lip)
    if dorsal<-.47:
        c=mix(ochre,sand,-dorsal)*(.83+.16*cos(i*pi))
    z=p+r*(u*cos(a)+v*sin(a))*(1+.032*h)
    z.z=max(.019,z.z)
    return z,c
weave((skin,pelt),[weight(i/7) for i in range(141)],[basis(i/7) for i in range(141)],24,snake)
# Keel scutes. Profiles extend into their neighbours as the neck bends.
for i in range(11):
    z=1.29+i*.221
    y=-.24+.5*K.seg(z,2.04,2.87)-.15*K.seg(z,3.1,3.55)
    x=.115*sin((z-1.36)*2.37) if z<2.68 else 0
    w=.57-.123*K.seg(z,1.67,2.77)
    b=weight(15+(z-1.37)/.69)
    form(b,[(x,y-.46,z-.123,w*.34,.145,red),(x,y-.606,z-.057,w,.235,rust),
      (x,y-.592,z+.034,w*1.06,.287,sand),(x,y-.491,z+.188,w*.91,.186,ochre)],12,(skin,pelt),'z',
      lambda i,a,p,c:mix(c,ink,.56*abs(cos(a))**3))
# Viper's jowls; an overhanging rim and a hinged palate.
form(N,[(0,-.61,4.08,.41,.38,ink),(0,-.92,4.16,.84,.492,blue),
 (0,-1.32,4.16,1,.56,teal),(0,-1.83,4.16,.74,.464,blue),
 (0,-2.26,4.096,.623,.314,teal),(0,-2.49,4.079,.423,.191,slate)],20,
 tint=lambda i,a,p,c:mix(c,ink,-sin(a)*.85))
form(J,[(0,-.82,3.902,.39,.274,blue),(0,-1.31,3.789,.835,.274,teal),
 (0,-1.88,3.766,.648,.195,ochre),(0,-2.39,3.841,.407,.107,sand)],14)
form(J,[(0,-1.13,3.965,.61,.139,ink),(0,-1.81,3.889,.613,.119,red),
        (0,-2.36,3.926,.38,.073,rust)],12)
form(N,[(0,-1.22,4,.81,.172,ink),(0,-1.92,3.903,.659,.14,red),
        (0,-2.416,3.977,.414,.104,red)],12)
form([J,J,blend(J,N,.59),N],[(0,-1.24,3.689,.556,.411,ochre),
        (0,-1.36,3.914,.768,.39,red),(0,-1.311,4.06,.826,.371,ink),
        (0,-1.29,4.336,.71,.367,slate)],12,(skin,pelt),'z')
form(N,[(0,-2.351,4.07,.41,.21,teal),(0,-2.502,4.098,.247,.118,blue),
     (0,-2.557,4.043,.12,.049,ink)],12)
for s,l in sides:
    def horn(b,rows,n=9,m=metal,k=skin,wide=X):
        flow(b,[(s*x,*other) for x,*other in rows],n,(k,m),wide)
    def patch(b,rows,n=12,m=pelt,k=skin,ax='y'):
        form(b,[(s*x,*other) for x,*other in rows],n,(k,m),ax)
    # Zygomatic ridge and upper lip
    horn(N,[(.19,-2.474,3.981,.084,.089,ochre),(.554,-2.333,3.975,.13,.118,gold),
       (.745,-1.854,3.928,.163,.144,ochre),(.947,-1.238,4.103,.147,.237,teal),
       (.928,-.747,4.256,.082,.113,ink),(.821,-.482,4.494,.014,.034,gold)],10,metal,skin,Z)
    patch(N,[(.664,-1.396,4.251,.216,.168,slate),(.715,-1.681,4.26,.257,.228,ink),
        (.692,-1.94,4.218,.164,.156,ink),(.616,-2.038,4.189,.1,.09,slate)],14,eye)
    patch(N,[(.775,-1.622,4.233,.159,.143,red),(.809,-1.817,4.24,.14,.152,gold),
       (.774,-1.95,4.208,.114,.111,gold),(.727,-1.991,4.204,.056,.064,sand)],14,iris)
    horn(N,[(.873,-1.912,4.106,.015,.014,ink),(.885,-1.942,4.193,.041,.038,ink),
       (.874,-1.917,4.339,.012,.019,ink)],9,eye)
    horn('Lid'+l,[(.374,-2.256,4.212,.085,.071,ink),(.593,-2.016,4.331,.193,.112,blue),
       (.806,-1.751,4.419,.221,.127,teal),(.955,-1.343,4.543,.154,.153,gold),
       (1.038,-.876,4.789,.021,.024,rust)])
    horn(N,[(.271,-2.303,4.179,.092,.064,teal),(.316,-2.475,4.143,.108,.079,ink),
       (.365,-2.509,4.199,.059,.022,ink)],9,eye)
    horn(N,[(.511,-2.131,4.009,.161,.166,rust),(.498,-2.269,3.829,.119,.139,sand),
      (.501,-2.236,3.495,.065,.101,'fffae8'),(.519,-2.103,3.269,.009,.013,gold)],11,ivory)
    horn('Tongue',[(0,-2.11,3.968,.093,.051,red),(.008,-2.542,3.956,.066,.035,red),
       (.065,-2.808,3.962,.04,.02,'fe5a57'),(.18,-3.114,4.013,.009,.006,'ff836b')],8,pelt)
    # Swept solar crown. A dark, irregular root is left on the head.
    horn(N,[(.14,-1.901,4.363,.143,.208,blue),(.211,-1.696,4.729,.159,.134,rust)],
         9,metal,'BRK_head_stub')
    horn(N,[(.083,-1.961,4.442,.206,.162,ink),(.241,-1.693,4.8,.211,.201,ochre),
      (.45,-1.314,5.154,.133,.132,gold),(.483,-1.09,5.54,.021,.019,rust)],9,metal,'BRK_head_tip')
    horn(N,[(.056,-2.081,4.446,.096,.081,rust),(.202,-1.86,4.773,.113,.091,gold),
      (.419,-1.365,5.203,.052,.068,sand)],8,hot,'BRK_head_tip')
    # A hood is a continuous membrane with an off-centre eyespot.
    b='Hood'+l
    tip='BRK_arms_tip'+l
    base='BRK_arms_stub'+l
    def canopy(t,q):
        # t out along the ribs; q from low to high edge.
        x=.34+2.55*t-.64*t*q*q+.31*t*q
        y=.048+.43*t*t-.421*q+.049*cos(5*pi*q)*t
        z=3.004+q*1.182+t*(.581+.521*q)-.146*t*t+.076*t*cos(4*pi*q)
        return V((s*x,y,z))
    def pleat(i,t,a):
        q=sin(a)
        p=canopy(t,q)
        p.y+=(.298-.165*t)*cos(a)
        c=mix(slate,teal,.61+.39*cos(q*5*pi))
        if i==0:c=ink
        if i==6:c=ochre
        return p,rgb(c)*(.69+.32*cos(t*8+q))
    weave((tip,pelt),b,[.191,.32,.47,.63,.81,.95,1],36,pleat)
    patch(b,[(.197,.102,3.137,.421,.956,ink),(.606,.105,3.169,.417,1.239,blue),
        (1.063,.17,3.336,.284,1.081,teal),(1.31,.216,3.604,.113,.552,slate)],18,metal,skin,'x')
    patch(b,[(.835,.132,3.287,.285,.752,ink),(1.153,.111,3.285,.214,.737,rust)],
          13,metal,base,'x')
    for j in range(6):
        q=[-1,-.67,-.375,.632,.85,1][j]
        rows=[]
        for t,w,c in [(.158,.129,ink),(.473,.151,teal),(.78,.13,ochre),(1,.084,gold),(1.15,.013,rust)]:
            p=canopy(t,q)
            rows.append((*p,w,w*1.15,c))
        flow(b,rows,9,(tip,metal),Y)
    for face in [-1,1]:
        def ocellus(i,r,a):
            u=cos(a)*r
            q=.138+sin(a)*r*.461
            p=canopy(.646+.257*u,q)
            p.y+=face*(.275+.104*(1-r) if i else .112)
            return p,[ink,ochre,gold,ink,blue,mint,ink,ink][i]
        weave((tip,metal),b,[1,.975,.846,.782,.589,.46,.254,.038],28,ocellus)
        def slit(i,r,a):
            p=canopy(.646+.027*r*cos(a),.138+.198*r*sin(a))
            p.y+=face*[.238,.409,.435][i]
            return p,sand
        weave((tip,hot),b,[1,.93,.18],10,slit)
    # Split cheek mail and lacrimal stripe follow the jawline.
    for i in range(3):
        y=-2.242+.152*i
        horn(N,[(.471+i*.086,y,3.963,.064,.086,ink),(.528+i*.091,y+.019,4.021,.069,.102,ochre),
          (.658+i*.094,y+.177,4.039,.064,.073,sand),(.681+i*.102,y+.219,4.129,.021,.024,teal)],8,metal)
    horn(N,[(.575,-2.011,4.26,.079,.074,teal),(.669,-1.929,4.426,.079,.082,blue),
       (.691,-1.681,4.523,.072,.088,gold),(.566,-1.225,4.712,.023,.037,ochre)],9,metal)
    horn(N,[(.13,-2.455,4.179,.063,.043,teal),(.211,-2.237,4.325,.109,.063,blue),
         (.306,-1.921,4.496,.132,.104,teal),(.41,-1.539,4.657,.061,.077,ink)],9,pelt)
    # Branching gilded channels carry the flare to the membrane edge.
    for q in [-.78,-.446,.524,.788]:
        for face in [-1,1]:
            rows=[]
            for t,w,c in [(.238,.04,ink),(.371,.048,ochre),(.513,.039,gold),(.737,.028,ochre),(.946,.017,gold)]:
                p=canopy(t,q+.058*sin(t*8+q))
                p.y+=face*(.276-.145*t)*(1-q*q)**.5
                rows.append((*p,w,w*1.67,c))
            flow(b,rows,6,(tip,metal),Z)
    # Hinged rattle
    horn(R,[(.073,3.543,1.557,.141,.174,ink),(.317,3.567,1.896,.184,.189,teal),
        (.382,3.724,2.187,.12,.142,ochre),(.289,3.82,2.69,.016,.02,gold)],10,metal,'BRK_tail_tip')
form(R,[(.27,3.47,1.281,.173,.19,blue),(.272,3.55,1.61,.306,.262,ochre),
       (.27,3.623,1.747,.194,.172,ink)],12,('BRK_tail_stub',metal),'z')
for i in range(4):
    z=1.561+i*.286
    w=.427-i*.066
    form(R,[(.27,3.53+i*.112,z,w*.52,w*.48,ink),(.27,3.595+i*.112,z+.119,w,w,gold),
         (.27,3.637+i*.112,z+.222,w*.78,w*.81,rust),(.27,3.69+i*.112,z+.357,w*.61,w*.622,ink)],
         10,('BRK_tail_tip',hot if i==3 else metal),'z')
# Dorsal shields flow along the spine. Their lower edge tucks below
# the next plate. Near the hood they grow into a serrated nuchal comb.
for j in range(45):
    a=2.1+.372*j
    for side in [-1,0,1]:
        arc=side*.796+.044*sin(j)
        rows=[]
        boneset=[]
        for d,h,w,r,c in [(-.231,1.17,.033,.02,gold),(-.077,1.079,.288,.083,teal),
                          (.084,1.019,.272,.121,blue),(.241,.889,.196,.087,ink)]:
            t=a+d+(0 if not side else .085)
            p,radius,u,v=basis(t)
            up=u*sin(arc)-v*cos(arc)
            rise=(.061*(1+cos(.74*j)) if j<34 else .274)*max(0,1-4*(d+.23)) if side==0 else 0
            loc=p+up*(radius*h+rise)
            if j%5<2:c=[sand,gold,ochre,rust][len(rows)]
            rows.append((*loc,radius*w*1.19,radius*r,c))
            boneset.append(weight(t))
        flow(boneset,rows,6,(skin,metal),u*cos(arc)+v*sin(arc))
# Lateral armour overlaps diagonally instead of following the centre
# line, with a dark border at each transition to the belly.
for j in range(25):
    t=3.85+.407*j
    for side in [-1,1]:
        rows=[]
        links=[]
        for off,phi,w,h,c in [(-.269,1.176,.049,.036,ochre),(-.12,1.329,.248,.096,teal),
                       (.084,1.426,.318,.077,blue),(.212,1.614,.155,.033,ink)]:
            p,r,u,v=basis(t+off)
            p+=(u*(side*sin(phi))-v*cos(phi))*r*(1.068-.317*off)
            rows.append((*p,w*r,h*r,(gold if off<0 else ochre) if j%5==3 else c))
            links.append(weight(t+off))
        flow(links,rows,6,(skin,metal),Z)
for name in dict.fromkeys(k[0] for k in batch):mesh(name)

def pose(k,t):
    def pulse(x,c,l,r):
        return K.seg(x,c-l,c)*(1-K.seg(x,c,c+r))
    def beat(name,c,l,r):
        return pulse(t,c,l,r) if k==name else 0
    def signal(delay=0):
        if k not in ('sundial','shaded'):return (0,)*6
        v=t*5.2-delay
        return (pulse(v,.476,.454,.51),pulse(v,1.12,.652,.287),pulse(v,1.418,.243,.475),
                pulse(v,2.221,.644,.559)*(k=='sundial'),pulse(v,3.023,.773,.59),
                pulse(v,3.669,.545,1.465))
    load,rear,hit,wing,bell,rest=signal()
    cry=beat('roar',.48,.458,.52)
    recoil=beat('flinch',.2,.197,.61)
    fall=K.seg(t,.02,.239)*(1 if k=='dead' else 1-K.seg(t,.632,.98)) if k in ('topple','dead') else 0
    bite=beat('swipe',.37,.119,.381)
    coil=beat('swipe',.223,.216,.137)+beat('rush',.221,.214,.155)
    hit+=beat('smash',.434,.17,.492)
    rear+=beat('smash',.281,.275,.155)
    dash=K.seg(t,.225,.369)*(1-K.seg(t,.681,.855)) if k=='rush' else 0
    run=1 if k=='run' else .66 if k=='walk' else dash
    phase=tau*t*(6 if k=='rush' else 1)
    air=sin(phase)*(k=='idle')
    pitch=31*load-13*rear+39*hit+17*rest+68*fall-12*cry-8*recoil+41*bite-14*coil-7*wing+5*bell
    pitch+=3*air+run*(14+3*cos(2*phase))
    nod=-24*load+7*rear+1*hit+8*rest-13*fall+4*cry-4*recoil+5*bite+5*coil+6*wing-11*bell
    tilt=23*load+1*rear-21*hit+2*rest-17*cry-3*recoil-31*bite+5*coil-8*wing+9*bell-9*fall
    yaw=5*air+9*load-3*rear+19*recoil+32*fall+16*bite-15*coil+run*10*sin(phase)
    roll=3*air-9*load+6*rear+14*recoil+16*fall+3*bite-7*coil+5*bell
    jaw=6+3*air-4*load+32*rear+4*hit-4*rest+37*cry+13*recoil+8*fall+29*coil+3*bite+26*wing+2*bell+3*run
    p={B:[(X,pitch),(Z,yaw*.45)],U:[(X,nod),(Y,roll*.41)],N:[(X,tilt),(Y,roll*.59),(Z,yaw*.55)],
       J:[(X,jaw)],'Tongue':[(X,6*sin(phase*4)-.51*jaw)]}
    # Shift contact from the leading loop to the two flanks, then
    # to the trailing loop. Rotate in the floor plane, never lift it.
    p['Keel']=[(Z,run*14*sin(phase+.39)+4*load-3*hit+7*fall)]
    p['Heel']=[(Z,run*10*sin(phase-1.64)+2*load-3*bell+4*fall)]
    g,u,h,v,j,r=signal(.085)
    for s,l in sides:
        p['Lid'+l]=[(X,27*beat('idle',.744,.041,.065)+32*fall+11*load-11*rear+13*hit+9*recoil)]
        sweep=19+3*air+28*g-20*u+14*h-21*v+8*j+11*r+23*fall+8*run-18*cry-16*coil
        p['Hood'+l]=[(Z,s*sweep),(Y,s*(5*air+14*g-12*u+9*h-5*v+9*j+12*r+3*fall))]
        p['Flank'+l]=[(Z,s*(3*air+7*g-5*h+run*15*sin(phase+s*1.64)+6*fall))]
    for i,b in enumerate([T,P,R]):
        g,u,h,v,j,r=signal(.081*(2-i))
        wave=sin(phase-.943*i)
        pan=wave*((k=='idle')*(4+i*3)+run*(6+2*i))+4*g-3*u+4*h-4*v+6*fall+6*recoil-8*bite+6*coil
        lift=1.8*g+2*u+3*h+1*v+9*j+2*r+2*run+2*cry+2*recoil
        p[b]=[(X,lift-10*fall if i else 0),(Z,pan),(Y,(2*wave+j*(4+i*6)*sin(phase*22)) if i else 0)]
    return p
for name,length in dict(idle=3,walk=1.1,run=.74,swipe=1.52,smash=2,rush=3.25,
                        roar=1.75,flinch=1.5,topple=3,dead=4.6,sundial=5.2,shaded=5.2).items():
    K.key_action(name,length,lambda t:pose(name,t))
K.export(str(Path(__file__).resolve().parents[2]/'assets/monsters/SunCobra.glb'))
