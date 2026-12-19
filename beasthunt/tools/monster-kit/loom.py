"""HarpSteed: an abyssal seahorse playing the current with its paired fins.
Facing -Y (+Z game); footprint on rolled tail. BRK_head tuning prongs,
BRK_arms fretted harps, BRK_tail sounding flukes. Run with bpy.
Arpeggio 1.75 / 2.60 seconds; unplugged loses the answer.
"""
from math import pi,tau,sin,cos
from pathlib import Path
import bpy
import bmesh
from mathutils import Vector as V
import kit as K
from kit import X,Y,Z

K.reset(34971)
bpy.data.objects.remove(K.state['mbo'],do_unlink=True)
sides=[(-1,'L'),(1,'R')]
H,B,C,N,J,T,U='Hips','Keel','Neck','Skull','Jaw','Loop','Scroll'
K.bone(H,(0,0,.39),(0,.04,1.11))
K.bone(B,(0,.04,1.11),(0,.04,2.68),H)
K.bone(C,(0,.04,2.68),(0,.33,4.16),B)
K.bone(N,(0,.33,4.16),(0,-1.34,3.84),C)
K.bone(J,(0,-.71,3.78),(0,-2.19,3.15),N)
K.bone(T,(0,1.84,.28),(0,2.77,1.05),H)
K.bone(U,(0,2.77,1.05),(0,1.88,1.79),T)
for s,l in sides:
    K.bone('Pec'+l,(s*.53,-.13,2.52),(s*1.239,-.17,2.21),B)
    K.bone('Harp'+l,(s*1.239,-.17,2.21),(s*2.5,.12,2.91),'Pec'+l)
    K.bone('Tassel'+l,(s*.41,.08,4.31),(s*.64,1.12,4.59),N)
# Surface painter. Each ring can have a different frame, pigment and weight.
def rgb(h):
    if not isinstance(h,str):
        return h
    return V(tuple((v/255)**2.2 for v in bytes.fromhex(h)))

def mix(a,b,t):
    return rgb(a).lerp(rgb(b),max(0,min(1,t)))

scales=K.material('Deep',(1,1,1),(.004,.018,.044),.51,rough=.5)
metal=K.material('Verdigris',(1,1,1),(.014,.009,.033),.7,rough=.34,metal=.33)
hot=K.material('Strings',(1,1,1),(.12,.91,.76),.54,rough=.22,metal=.14)
eye=K.material('Glass',(1,1,1),rough=.14)
flesh=K.material('Coral',(1,1,1),(.68,.028,.108),.68,rough=.29)
satin=K.material('Nacre',(1,1,1),(.01,.035,.067),.7,rough=.27,metal=.13)
skin='HarpSteed'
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
        p.use_smooth=slots[ids[j]][0] not in (metal,hot)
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
        arm=bpy.data.armatures.new('HarpSteedRig')
        rig=bpy.data.objects.new('HarpSteedRig',arm)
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

ink,deep,stone,ash,ice='090729','16204d','24517c','42a9b2','a2fff1'
rust,red,fire,gold,bone='7b364d','e75566','ff9551','ffcc6b','ffeed1'
pearl,plum,teal='a6d7ce','492465','11787f'
lip=(skin,satin)
hide,shell,glow,spark=(skin,scales),(skin,metal),(skin,hot),(skin,flesh)
def oval(b,xyz,size,c,key=hide,n=12):
    x,y,z=xyz
    a,d,h=size
    form(b,[(x,y,z+h*sin(t),a*cos(t),d*cos(t),c) for t in [-1.51,-.87,0,.87,1.51]],n,key,'z')

# Vertical spine and the rolled holdfast. Tangent sections share an
# eight-sided keel from the nape into the eye of the scroll.
spine=[(.12,4.42,.34,.36),(.32,4.18,.58,.57),(.43,3.89,.54,.56),
       (.44,3.61,.49,.477),(.32,3.29,.52,.47),(.132,3.012,.64,.562),
       (-.079,2.739,.743,.688),(-.21,2.437,.832,.829),(-.26,2.12,.87,.911),
       (-.262,1.8,.839,.892),(-.207,1.49,.75,.806),(-.143,1.177,.63,.697),
       (-.048,.906,.521,.576),(.147,.665,.46,.49),(.417,.492,.414,.401),
       (.72,.393,.368,.36),(1.069,.351,.335,.325),(1.421,.321,.303,.299),
       (1.771,.318,.285,.275),(2.09,.383,.271,.262),(2.359,.49,.25,.24),
       (2.588,.696,.234,.222),(2.731,.97,.216,.204),(2.768,1.262,.195,.19),
       (2.677,1.546,.18,.175),(2.49,1.773,.168,.163),(2.204,1.897,.152,.147),
       (1.94,1.892,.136,.132),(1.683,1.795,.122,.119),(1.498,1.617,.113,.11),
       (1.457,1.376,.105,.101),(1.554,1.16,.094,.094),(1.764,1.049,.081,.08),
       (1.976,1.068,.07,.069),(2.127,1.21,.06,.06),(2.135,1.37,.041,.043),
       (2.046,1.454,.008,.01)]
weights=[blend(C,N,.62),blend(C,N,.39),C,C,C,blend(B,C,.74),blend(B,C,.51),
         blend(B,C,.21),B,B,B,blend(H,B,.61),blend(H,B,.31),blend(H,B,.104)]+[H]*4+[blend(H,T,.29),blend(H,T,.68),T,T,blend(T,U,.28),blend(T,U,.69)]+[U]*13

# Local transported basis, +v points towards the belly.
spine=[(y,z+.055*max(0,1-abs(16-i)/7),w,h) for i,(y,z,w,h) in enumerate(spine)]
centers=[V((0,y,z)) for y,z,w,h in spine]
def unit(i):
    return (centers[min(i+1,len(spine)-1)]-centers[max(i-1,0)]).normalized()
def section(i,a,r=1):
    y,z,w,h=spine[i]
    # Four ventral flutes; anticlastic sides and a strong dorsal ridge.
    v=unit(i).cross(X)
    return centers[i]+(X*w*cos(a)+v*h*sin(a))*r*(1+.034*cos(8*a))
def paint(i,row,a):
    v=sin(a)
    stripe=.5+.5*cos(pi*i+1.7*sin(4*a))
    c=mix(ink,teal,.29+stripe*.54)
    if v>.56:c=mix(stone,pearl,(v-.55)*2.04)
    if v<-.56:c=mix(deep,plum,stripe)
    return section(i,a,.972 if i<17 else 1),c
weave(hide,weights,spine,32,paint)
# Hollow-edged saddle plates over the dorsal flutes, and a
# smaller articulated ventral column. Ribs straddle two vertebrae.
for i in range(2,31):
    for side in [-1,1]:
        def patch(j,t,a):
            # closed lenticular cross-section over the fluted surface
            u=.5+.5*cos(a)
            ang=-1.578+u*(2.37 if i<14 else 2.77)
            if side<0:ang=pi-ang
            f=t+.28*u+.115*sin(u*2*pi)
            p=section(i,ang).lerp(section(i+1,ang),f)
            ridge=.5+.5*cos(5*ang+i*.42)
            c=mix(deep,ash,.22+.58*ridge)
            if j==0:c=ink
            if j==2:c=mix(teal,ice,.17+ridge*.55)
            if j==3:c=gold if i in (5,8,11,14,20,23,26) else stone
            if j==4:c=ink
            r=[.899,1.085,1.127,1.095,.94][j]+.108*sin(a)
            return p.lerp(centers[i].lerp(centers[i+1],f),1-r),c
        weave(shell,[weights[i],weights[i],weights[i+1],weights[i+1],weights[i+1]],
            [-.186,.36,.737,.856,.892],20 if i<17 else 14,patch)
    if 5<=i<=14:
        def bib(j,t,a):
            g=pi*.5+(.889-.115*t)*cos(a)
            f=t-.45*abs(cos(a))
            p=section(i,g).lerp(section(i+1,g),f)
            c=[teal,'6fbfbc',pearl,gold,rust][j]
            return p.lerp(centers[i].lerp(centers[i+1],f),1-([.923,1.041,1.085,1.062,.947][j]+.087*sin(a))),c
        weave(lip,[weights[i]]*2+[weights[i+1]]*3,[.097,.538,1,1.081,1.111],22,bib)
    if 3<=i<=12:
        def crest(j,t,a):
            d=[.843,1.07,1.46,1.735][j]
            p=section(i,-pi/2,d).lerp(section(i+1,-pi/2,d),t)
            return p+X*cos(a)*[.14,.121,.071,.006][j]+unit(i)*sin(a)*[.287,.218,.112,.009][j],[deep,teal,gold,bone][j]
        weave(shell,[weights[i]]*2+[weights[i+1]]*2,[.11,.223,.583,.867],9,crest)
form(N,[(0,y,z,w,h,stone) for y,z,w,h in [
    (.65,4.18,.216,.23),(.48,4.27,.53,.518),(.12,4.24,.671,.721),
    (-.34,4.19,.726,.707),(-.74,4.125,.611,.576),(-1,4.028,.421,.387),
    (-1.34,3.886,.266,.243),(-1.81,3.665,.218,.184),
    (-2.084,3.521,.238,.185),(-2.305,3.407,.312,.203)]],24,tint=lambda i,a,p,c:mix(deep,ash,(sin(a)+1)*.42+.13*cos(4*a)))
# Trumpet lip with an inset jet.
form(N,[(0,y,z,w,h,c) for y,z,w,h,c in [
    (-2.064,3.533,.245,.169,deep),(-2.219,3.456,.292,.193,teal),
    (-2.353,3.398,.345,.234,gold),(-2.401,3.384,.3,.189,bone),
    (-2.379,3.388,.242,.146,rust),(-2.342,3.405,.214,.129,ink)]],18,shell)
oval(N,(0,-2.351,3.402),(.182,.028,.092),ink,(skin,eye))
flow(N,[(0,-.809,4.316,.313,.121,teal),(0,-1.102,4.286,.277,.134,ash),
        (0,-1.559,4.002,.145,.064,gold),(0,-2.214,3.614,.047,.027,bone)],11,shell)
flow(N,[(0,-.893,4.382,.106,.092,rust),(0,-.553,4.742,.173,.151,gold),
        (0,-.224,4.979,.137,.171,bone),(0,.109,5.279,.103,.114,gold),
        (0,.348,5.582,.01,.008,fire)],10,shell)

flow(J,[(0,-.56,3.94,.359,.29,ash),(0,-.95,3.797,.331,.234,ash),
      (0,-1.39,3.721,.189,.117,stone),(0,-1.97,3.379,.167,.091,ash),
      (0,-2.268,3.24,.263,.084,ash)],14)
for s,l in sides:
    def line(b,rows,key=hide,width=Y,n=9):
        flow(b,[(s*x,*r) for x,*r in rows],n,key,width)
    def horn(b,part,rows):
        stub,tip=['BRK_'+part+i+l for i in ('_stub','_tip')]
        line(b,rows[:2],(stub,metal),X)
        rows[1]=(*rows[1][:5],rust)
        rows[2]=(*rows[2][:5],gold)
        rows[3]=(*rows[3][:5],bone)
        line(b,rows[1:],(tip,metal),X)
    # Scleral cuff, luminous iris, vertical slit and a wet glint.
    oval(N,(s*.545,-.658,4.209),(.196,.289,.269),ink,lip)
    oval(N,(s*.603,-.699,4.201),(.176,.225,.218),gold,shell)
    oval(N,(s*.652,-.734,4.201),(.163,.196,.187),red,spark)
    oval(N,(s*.746,-.809,4.211),(.093,.088,.156),ink,(skin,eye))
    oval(N,(s*.774,-.862,4.282),(.047,.037,.048),bone,glow,8)
    line(N,[(.263,-1.163,4.189,.092,.083,stone),(.535,-.966,4.298,.152,.098,teal),
            (.719,-.572,4.474,.161,.141,ash),(.74,-.079,4.718,.132,.119,gold),
            (.756,.404,5.093,.009,.011,bone)],shell,X)
    line(N,[(.32,-1.079,3.984,.098,.134,deep),(.615,-.717,3.924,.106,.106,gold),
            (.756,-.314,3.971,.125,.216,teal),(.747,.27,4.091,.077,.14,ash),
            (.667,.836,4.001,.007,.03,ice)],shell,X)
    for i in range(3):
        line(N,[(.603,-.471+i*.166,4.044,.083,.176,rust),
          (.731,-.226+i*.16,4.138,.076,.174,red),(.764,-.09+i*.171,4.224,.022,.187,plum)],lip,X)
    # Split petal crown.
    line(N,[(.27,-.49,4.561,.121,.18,plum),(.438,.026,4.968,.127,.153,rust),
            (.55,.405,5.198,.09,.11,fire),(.604,.668,5.553,.007,.011,gold)],shell,X)
    line(N,[(.242,-.49,4.566,.215,.233,stone),(.294,.08,4.96,.171,.241,ash),
            (.372,.482,5.288,.121,.164,ash),(.59,.66,5.552,.013,.008,ice)],hide,X)
    horn(N,'head',[(.209,-1.73,3.659,.128,.167,stone),(.345,-1.912,3.378,.128,.139,ash),
         (.412,-2.113,3.067,.086,.109,ash),(.51,-2.583,2.719,.012,.009,ice)])
    line('Tassel'+l,[(.41,.045,4.319,.197,.291,stone),(.71,.804,4.32,.102,.286,plum),(.798,1.152,4.093,.072,.269,red),
                     (.87,1.526,3.975,.049,.164,fire),(.835,1.935,4.276,.006,.012,ice)],hide,X)
    line('Tassel'+l,[(.572,.216,4.432,.084,.141,teal),(.738,.82,4.569,.069,.065,gold),
          (.836,1.214,4.342,.061,.056,bone),(.85,1.929,4.247,.009,.016,ice)],shell,X)
    line('Tassel'+l,[(.494,.241,4.29,.167,.183,deep),(.57,.864,4.165,.083,.171,teal),
             (.718,1.37,3.688,.083,.213,ash),(.758,1.695,3.638,.011,.017,ice)],lip,X)
    # Continue the nape scales into the tendril roots.
    for i in range(3):
        line(N,[(.187,.352,4.717-i*.173,.239,.139,deep),(.383,.731,4.544-i*.198,.185,.11,teal),
           (.527,1.088,4.373-i*.187,.01,.025,gold if i==0 else ice)],shell,X)
    horn(T,'tail',[(.046,2.524,.76,.097,.161,stone),(.193,2.828,.846,.138,.198,ash),
                   (.347,3.176,1.151,.122,.214,ash),(.439,3.462,1.616,.018,.013,ice)])
    line(T,[(.107,2.459,.616,.117,.169,ink),(.257,2.847,.63,.086,.213,plum),
            (.47,3.256,.777,.061,.179,red),(.649,3.614,1.017,.012,.013,gold)],('BRK_tail_tip'+l,satin),X)
    for i in range(3):
        line(B,[(.37,-.19,1.51+i*.133,.214,.291,deep),(.691,.227,1.333+i*.189,.131,.256,teal),
           (.941,.771,1.127+i*.234,.075,.18,ash),(1.063,1.187,1.03+i*.269,.009,.015,gold)],lip,X)
    P,A='Pec'+l,'Harp'+l
    line(P,[(.49,-.17,2.53,.392,.36,stone),(.86,-.204,2.317,.334,.339,ash),
            (1.264,-.17,2.21,.239,.267,stone)])
    for i in range(3):
        line(P,[(.522,-.354,2.508-i*.124,.23,.171,deep),
            (.879,-.4,2.521-i*.194,.158,.15,teal),
            (1.125,-.383,2.49-i*.204,.091,.099,ash),
            (1.435,-.297,2.544-i*.267,.009,.023,gold)],shell)
    stub='BRK_arms_stub'+l
    tip='BRK_arms_tip'+l
    line(A,[(1.084,-.17,2.244,.189,.19,stone),(1.444,-.147,2.183,.195,.227,ash)],(stub,metal))
    line(A,[(1.36,-.16,2.202,.18,.176,ash),(1.777,-.108,2.126,.166,.201,stone),
            (2.303,.077,2.223,.13,.174,ash),(2.79,.183,2.65,.109,.155,ash),
            (3.081,.331,3.276,.083,.119,ash),(3.147,.46,3.693,.007,.012,ice)],(tip,metal))
    line(A,[(1.422,-.146,2.193,.163,.177,ash),(1.524,-.114,2.869,.149,.154,ash),
            (1.758,-.036,3.231,.124,.136,ash),(2.231,.091,3.364,.086,.117,ash),
            (2.716,.243,3.296,.082,.084,stone),(3.064,.348,3.261,.067,.079,ash)],(tip,metal))
    # The dorsal sail continues past the string rail in five lobes.
    rails=[(1.548,-.099,2.96,3.746),(1.764,-.081,3.235,4.026),(2.047,-.006,3.319,4.176),
           (2.324,.073,3.339,4.253),(2.583,.17,3.31,4.333),(2.818,.25,3.289,4.086),(3.064,.348,3.261,3.71)]
    lace=[]
    for i,r in enumerate(rails):
        x,y,z,h=r
        h+=.277*sin(i*.91)-.025*i if i<6 else .11
        if i:
            u,v,w,k=lace[-1]
            lace.append(((u+x)*.5,(v+y)*.5,(w+z)*.5,(k+h)*.5-.142))
        lace.append((x,y,z,h))
    def sail(j,r,a):
        x,y,z,h=r
        t=.5+.5*cos(a)
        tone=mix(plum,red,t**1.45)
        if t>.90:tone=mix(tone,gold,(t-.9)*9)
        if t<.27:tone=mix(teal,plum,t*4)
        return (s*(x+.183*t*t),y+.258*t+.024*sin(a),z+(h-z)*t),tone
    weave((tip,satin),A,lace,20,sail)
    for x,y,z,h in lace[::2]:
        line(A,[(x,y,z,.051,.064,rust),(x+.037,y+.109,z+.45*(h-z),.047,.044,fire),
           (x+.17,y+.243,h-.029,.032,.034,gold),(x+.307,y+.357,h+.184,.007,.009,bone)],(tip,metal),X,7)
    for j in range(3):
        line(A,[(1.624+j*.34,-.084+.11*j,2.19+j*.018,.138,.139,ink),
            (1.816+j*.368,-.014+.11*j,1.998+.056*j,.084,.113,teal),
            (2.186+j*.397,.138+.112*j,1.731+.123*j,.05,.121,ash),
            (2.537+j*.376,.317+.139*j,1.843+.164*j,.007,.008,ice)],(tip,satin))
    line(A,[(1.406,-.249,2.227,.077,.082,gold),(1.854,-.23,2.152,.076,.079,bone),
          (2.33,-.035,2.28,.062,.065,gold),(2.789,.103,2.674,.053,.074,fire),
          (3.097,.256,3.28,.032,.061,gold)],(tip,metal))
    for i,(x,y,z,h) in enumerate([(1.764,-.081,2.131,3.235),(2.047,-.006,2.17,3.319),
             (2.324,.073,2.243,3.339),(2.583,.17,2.497,3.31),(2.818,.25,2.75,3.289)]):
        line(A,[(x,y,z,.047,.047,gold),(x,y,z+.128,.023,.023,bone),(x,y,h-.077,.02,.02,ice),(x,y,h,.055,.055,gold)],(tip,hot),X,6)
for name in dict.fromkeys(k[0] for k in batch):mesh(name)
def pose(k,t):
    def pulse(x,c,l,r):return K.seg(x,c-l,c)*(1-K.seg(x,c,c+r))
    def beat(name,c,l,r):return pulse(t,c,l,r) if k==name else 0
    def music(d=0):
        if k not in ('arpeggio','unplugged'):return (0,)*6
        u=t*5.45-d
        echo=k=='arpeggio'
        return (pulse(u,.59,.563,.67),pulse(u,1.31,.722,.411),pulse(u,1.768,.364,.581),
           pulse(u,2.276,.463,.312)*echo,pulse(u,2.627,.298,.627)*echo,
           pulse(u,3.781 if echo else 2.816,1.14,1.568 if echo else 2.508))
    tuck,open1,pluck,open2,answer,rest=music()
    cry=beat('roar',.41,.383,.511)
    hit=beat('flinch',.21,.19,.711)
    fall=K.seg(t,.018,.287)*(1 if k=='dead' else 1-K.seg(t,.636,.98)) if k in ('topple','dead') else 0
    bite=beat('swipe',.389,.144,.337)
    raiseHead=beat('swipe',.231,.208,.149)+beat('smash',.282,.265,.16)
    slam=beat('smash',.456,.161,.47)
    dash=K.seg(t,.179,.302)*(1-K.seg(t,.644,.846)) if k=='rush' else 0
    run=1 if k=='run' else .62 if k=='walk' else dash
    f=tau*t*(4 if k=='rush' else 1)
    idle=k=='idle'
    breath=sin(f)*idle
    def ripple(n):return run*sin(f-n)+idle*.63*sin(f-n)
    # Curls compress in opposition, throwing the mouth forward but
    # keeping the base of the instrument pinned to the seabed.
    bow=1.97*breath+7*tuck-5*open1+7*pluck-4*open2+7*answer+11*rest-4*cry-5*hit+45*fall+12*bite-7*raiseHead+19*slam+run*(10+4*sin(f))
    neck=-3*breath-10*tuck-7*open1+4*pluck-6*open2+5*answer+6*rest-6*cry-7*hit+13*fall+24*bite-11*raiseHead+29*slam+run*(12+4*cos(f))
    tilt=2*breath+24*tuck-11*open1+6*pluck-11*open2+4*answer+5*rest-18*cry+14*hit-43*fall-25*bite+6*raiseHead-26*slam+run*(-24+3*sin(f))
    yaw=5*breath+3*tuck-6*open1+6*open2-5*rest+22*hit-43*fall+18*raiseHead-13*bite+run*4*sin(f)
    p={B:[(X,bow),(Y,-7*fall+3*ripple(.35))],C:[(X,neck),(Z,yaw*.29)],
       N:[(X,tilt),(Z,yaw),(Y,-26*fall+11*hit+5*pluck-5*answer)],
       J:[(X,2+2*breath+12*open1+8*open2+14*cry+10*raiseHead+8*bite+5*fall+3*run)]}
    for s,l in sides:
        a,b,c,d,e,h=music(.044*s)
        p['Pec'+l]=[(Y,s*(4*breath+27*a-33*b+19*c-26*d+17*e+22*h-19*cry-12*hit+15*fall-18*raiseHead+21*slam+6*run*cos(f))),
                     (Z,s*(3*ripple(.56)+6*tuck+7*b-11*c+4*d-9*e+19*fall+14*run))]
        p['Harp'+l]=[(Y,s*(6*ripple(.66)+14*a+13*b+14*c+8*d+15*e+9*h+17*cry-7*hit-26*fall+7*raiseHead-19*slam)),
                      (Z,s*(7*ripple(.96)+12*a-17*b-6*c-8*d-12*e+18*h+3*cry+6*hit+14*fall+21*run)),
                      (X,-bow+6*breath-8*a+12*b-14*c+11*d-13*e+3*run)]
        a,b,c,d,e,h=music(.131)
        p['Tassel'+l]=[(X,9*ripple(.91)-13*a+11*b-19*c+11*d-18*e-13*h+9*cry+24*hit-16*fall+13*run),
                        (Z,-s*(8*ripple(1.21)+11*b+21*c+8*d+19*e+16*cry+9*hit+19*fall))]
    a,b,c,d,e,h=music(.139)
    p[T]=[(X,3*ripple(.39)-3*a+4*b-4*c+6*d-4*e+7*hit+8*cry-6*fall+3*run),
          (Z,13*ripple(1.1)+8*b-9*d+22*fall+16*hit)]
    p[U]=[(X,7*ripple(1.36)+8*a-6*b+7*c-5*d+6*e+6*h-4*hit+8*fall),
          (Y,12*ripple(1.47)+21*hit-19*fall+13*c-11*e)]
    return p
for name,length in dict(idle=3,walk=1.26,run=.84,swipe=1.52,smash=2,rush=3.25,
                        roar=1.75,flinch=1.5,topple=3,dead=4.6,arpeggio=5.45,unplugged=5.45).items():
    K.key_action(name,length,lambda t:pose(name,t))
K.export(str(Path(__file__).resolve().parents[2]/'assets/monsters/HarpSteed.glb'))
