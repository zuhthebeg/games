"""ForgeBoar • a caldera rooter. Blender + kit.py, no external assets.
Forward -Y, four split hooves on Z=0. Shoulder bellows feed the iron
scoops: a downward strike at 1.4, an upward rip at 2.6. Broken scoops
leave the heated sockets in place but cannot throw the second fan.
Shares the ring painter and sagittal two-link solver with rime.py.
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
K.bone('Hips',(0,0,2.26),(0,1.4,2.2))
K.bone('Spine',(0,0,2.26),(0,-1.25,2.58),'Hips')
K.bone('Neck',(0,-1.22,2.48),(0,-1.89,2.28),'Spine')
K.bone('Skull',(0,-1.87,2.34),(0,-3.49,1.84),'Neck')
K.bone('Jaw',(0,-2.22,1.87),(0,-3.31,1.44),'Skull')
K.bone('Crown',(0,-1.05,3.21),(0,-.39,4.39),'Spine')
K.bone('Ridge',(0,-.12,3.2),(0,.71,4.08),'Spine')
trail=[(0,1.88,2.59),(0,2.55,2.77),(0,3.18,2.47),(0,3.39,1.39)]
for i in range(3):
    K.bone('Tail'+str(i),trail[i],trail[i+1],'Hips' if not i else 'Tail'+str(i-1))
for s,n in sides:
    K.bone('Ear'+n,(s*.71,-1.85,2.86),(s*1.47,-1.31,3.55),'Skull')
    K.bone('Thigh'+n,(s*.76,1.33,2.16),(s*.87,.74,1.46),'Hips')
    K.bone('Shin'+n,(s*.87,.74,1.46),(s*.86,1.707,.90),'Thigh'+n)
    K.bone('PadH'+n,(s*.86,1.707,.90),(s*.86,1.45,.15),'Shin'+n)
    K.bone('Arm'+n,(s*.96,-1.25,2.49),(s*1.09,-.788,1.53),'Spine')
    K.bone('Wrist'+n,(s*1.09,-.788,1.53),(s*1.14,-1.36,.73),'Arm'+n)
    K.bone('PadF'+n,(s*1.14,-1.36,.73),(s*1.14,-1.58,.15),'Wrist'+n)

# Surface painter. Each ring can have a different frame, pigment and weight.
def rgb(h):
    if not isinstance(h,str):
        return h
    return V(tuple((v/255)**2.2 for v in bytes.fromhex(h)))

def mix(a,b,t):
    return rgb(a).lerp(rgb(b),max(0,min(1,t)))

pelt=K.material('WireHair',(1,1,1),rough=.91)
metal=K.material('BluedIron',(1,1,1),rough=.39,metal=.56)
hot=K.material('Slag',(1,.49,.14),(1,.084,.001),1.16)
eye=K.material('Obsidian',(1,1,1),rough=.2)
iris=K.material('Amber',(1,1,1),(1,.273,.004),.68,rough=.19)
skin='ForgeBoar'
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
        K.make_rig('Foundry',obj)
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

coal='161421'; tar='321d2a'; peat='552332'; sienna='943529'; red='c44720'
steel='46536a'; blue='293141'; edge='8499ae'; glint='d4e4ee'
rust='bb642c'; copper='f29946'; gold='ffca60'; cream='fff3ca'
iron=(skin,metal); fire=(skin,hot)
H='Hips'; B='Spine'; N='Neck'; S='Skull'; J='Jaw'
def stripe(i,a,p,c):
    return mix(mix(c,coal,seg(-sin(a),.22,.88)),sienna,seg(sin(a),.54,.91))
form([S,blend(S,N,.75),N,blend(N,B,.7),B,B,blend(B,H,.37),H,H,H,H,H],[
 (0,-2.29,2.39,.5,.64,peat),(0,-1.99,2.44,.89,.86,tar),
 (0,-1.71,2.49,1.02,1.14,peat),(0,-1.32,2.51,1.19,1.39,peat),
 (0,-.94,2.55,1.29,1.51,tar),(0,-.45,2.53,1.34,1.47,peat),
 (0,.04,2.39,1.21,1.28,peat),(0,.61,2.28,1.12,1.08,tar),
 (0,1.15,2.24,1.11,1.03,peat),(0,1.68,2.24,1.02,.98,peat),
 (0,2.05,2.28,.75,.77,tar),(0,2.28,2.3,.31,.32,tar)],22,tint=stripe)
form(S,[(0,-1.66,2.41,.58,.61,tar),(0,-2.01,2.44,.96,.96,peat),
 (0,-2.31,2.36,1,.89,peat),(0,-2.59,2.23,.79,.71,sienna),
 (0,-2.91,2.05,.65,.47,tar),(0,-3.28,1.92,.61,.375,peat),
 (0,-3.54,1.89,.69,.41,tar)],18)
form(S,[(0,-3.39,1.91,.61,.38,blue),(0,-3.55,1.9,.736,.46,steel),
 (0,-3.71,1.92,.728,.434,blue),(0,-3.755,1.91,.62,.34,tar)],14,iron)
form(J,[(0,-2.02,2.01,.64,.46,tar),(0,-2.48,1.73,.848,.442,tar),
 (0,-3.02,1.49,.661,.267,peat),(0,-3.421,1.428,.501,.145,coal)],14)
for s,n in sides:
    flow('Ear'+n,mirror([(.56,-1.87,2.84,.26,.16,tar),(.957,-1.719,3.145,.421,.17,peat),
        (1.39,-1.428,3.593,.306,.081,sienna),(1.69,-1.176,3.95,.016,.01,coal)],s),10)
    flow(S,mirror([(.44,-2.742,2.435,.06,.04,cream),(.613,-2.643,2.543,.099,.145,gold),
        (.825,-2.461,2.63,.041,.041,copper)],s),10,(skin,iris),Z)
    flow(S,mirror([(.47,-2.867,1.63,.251,.23,tar),(.85,-2.967,1.57,.359,.353,steel),
        (1.21,-3,1.623,.328,.346,edge),(1.34,-3,1.679,.312,.322,rust),(1.362,-3,1.689,.223,.232,coal),(1.368,-3,1.694,.161,.171,red)],s),12,iron,Y)
    flow(S,mirror([(1.158,-3,1.61,.347,.347,rust),(1.448,-2.99,1.711,.338,.341,copper),
        (1.79,-2.982,1.986,.314,.309,cream),(1.941,-2.94,2.36,.251,.274,glint),
        (2.031,-2.82,2.718,.224,.189,copper),(2.003,-2.669,3.071,.102,.108,gold),
        (1.837,-2.506,3.486,.003,.004,cream)],s),11,('BRK_head_tip'+n,metal),Y)
    for f in (True,False):
        a,b,c=[k+n for k in (['Arm','Wrist','PadF'] if f else ['Thigh','Shin','PadH'])]
        x,y=(1.14,-1.36) if f else (.86,1.707)
        root=B if f else H
        form([blend(a,root,.58),a,a,blend(a,b,.26),blend(a,b,.8),b,b,c,c],
            mirror(([(.88,-.88,3.51,.33,.41,peat),(.98,-1,2.94,.64,.817,peat),
             (1,-1.07,2.39,.683,.78,tar),(1.07,-.88,1.86,.554,.69,peat),
             (1.09,-.91,1.536,.485,.664,tar),(1.13,-1.187,1.136,.407,.567,blue),
             (x,y,.73,.361,.431,steel)] if f else [
             (.73,1.42,3,.31,.414,peat),(.757,1.37,2.61,.614,.778,peat),
             (.819,1.37,2.124,.621,.767,tar),(.847,1.147,1.639,.524,.752,peat),
             (.88,1.299,1.36,.441,.657,tar),(.865,1.611,1.085,.331,.51,blue),
             (x,y,.9,.31,.351,steel)])+[
             (x,y-.029,.443,.335,.351,blue),(x,y-.18,.29,.337,.33,tar)],s),12,axis='z')
        for j in [-1,1]:
            form(c,mirror([(x+.107*j,y-.161,.381,.171,.295,blue),(x+.16*j,y-.24,.256,.201,.408,steel),
              (x+.202*j,y-.333,.076,.204,.49,blue),(x+.199*j,y-.339,0,.193,.471,coal)],s),9,iron,'z')
    flow('Arm'+n,mirror([(1.2,-1.29,2.33,.371,.481,blue),(1.581,-1.09,2.55,.414,.512,steel),
         (1.699,-.861,2.636,.314,.436,edge)],s),9,iron,Y)
    flow('Arm'+n,mirror([(1.52,-1.09,2.513,.361,.437,blue),(1.82,-.782,2.73,.326,.419,steel),
         (2.08,-.321,3.213,.084,.171,edge),(2.135,-.16,3.412,.006,.005,glint)],s),8,('BRK_arms_tip'+n,metal),Y)
flow(['Tail0','Tail0',blend('Tail0','Tail1',.7),'Tail1','Tail2','Tail2'],[
 (*trail[0],.372,.39,tar),(0,2.36,2.741,.261,.288,peat),(*trail[1],.211,.202,tar),
 (0,2.961,2.731,.163,.158,peat),(*trail[2],.166,.151,coal),(0,3.309,2.073,.201,.19,steel)],11)
form('Tail2',[(0,3.263,2.241,.181,.168,rust),(0,3.334,1.893,.377,.356,blue),
 (0,3.416,1.57,.378,.42,steel),(0,3.455,1.232,.036,.031,edge)],8,('BRK_tail_end',metal),'z')

# The kilns are oblique hollow extrusions. A hooked lip overhangs the
# black refractory lining; the visible bed of coals sits below the lip.
def kiln(b,o,d,w,h):
    p=V(o)
    u=V(d).normalized()
    ax=u.cross(Y).normalized()
    ay=u.cross(ax)
    def port(i,row,a):
        t,r,c=row
        bevel=(1+.036*cos(a*4))
        v=(ax*w*cos(a)+ay*h*sin(a))*r*bevel
        return p+V(d)*t+v+u*(.095*sin(3*a)*r*t),rgb(c)*(.86+.19*cos(3*a)+.118*sin(a))
    weave(iron,b,[(0,.91,coal),(.24,1.194,blue),(.44,1.114,steel),(.7,.861,blue),
        (.723,.876,rust),(.752,.921,copper),(.779,.912,blue),(.815,1,coal),
        (.968,1.063,steel),(1,1.017,edge),(1.001,.81,glint),(.974,.718,rust),
        (.77,.677,tar),(.58,.611,red)],12,port)
    weave(fire,b,[(.652,.723,red),(.798,.679,copper),(.82,.46,gold),(.833,.19,cream)],12,port)
    weave(fire,b,[(.485,1.093,red),(.531,1.073,copper)],12,port)
kiln('Crown',(0,-1.394,3.284),(0,.697,1.783),.601,.491)
kiln('Ridge',(0,-.547,3.411),(0,.953,1.282),.506,.429)
kiln(B,(0,.114,3.014),(0,1.121,1.01),.39,.33)
kiln(H,(0,.976,2.788),(0,1.022,.883),.312,.262)
for s,n in sides:
    kiln('Crown',(s*.495,-1.257,3.248),(s*.719,.723,1.267),.338,.344)
    kiln('Ridge',(s*.563,-.55,3.155),(s*.657,1.009,.721),.288,.279)

# Oxide crest, nose shield with inset nostrils and the scraping lower jaw.
form(S,[(0,-1.737,3.081,.32,.259,blue),(0,-2.113,3.156,.616,.357,steel),
    (0,-2.387,3.038,.585,.313,blue),(0,-2.693,2.712,.281,.292,steel),
    (0,-2.903,2.478,.053,.137,edge)],10,iron)
flow(S,[(0,-1.741,3.124,.234,.286,rust),(0,-2.171,3.395,.221,.184,red),
    (0,-2.469,3.232,.186,.162,gold),(0,-2.741,2.881,.026,.063,copper)],8,fire)
for j in range(3):
    y=-2.884-.205*j
    z=2.411-.111*j
    form(S,[(0,y+.13,z,.394,.114,blue),(0,y,z-.018,.339,.13,steel),
        (0,y-.14,z-.086,.26,.079,edge)],8,iron)
form(J,[(0,-2.476,1.76,.56,.24,coal),(0,-2.817,1.65,.684,.142,'49101f'),
    (0,-3.32,1.502,.494,.097,'79232f'),(0,-3.475,1.485,.404,.041,coal)],12)
form(J,[(0,-2.565,1.479,.423,.132,blue),(0,-2.98,1.296,.597,.21,steel),
    (0,-3.388,1.314,.533,.141,blue),(0,-3.512,1.389,.373,.088,edge)],11,iron)

for s,n in sides:
    def run(b,pts,k=iron,axis=X,nseg=8):
        flow(b,mirror(pts,s),nseg,k,axis)
    def hole(i,row,a):
        t,w,c=row
        return (s*(.306+w*(.163*cos(a)+.061*sin(a))),t+.062*(1-cos(a)),
            1.906+w*.232*sin(a)),c
    weave(iron,S,[(-3.624,1.52,coal),(-3.805,1.354,steel),(-3.883,1.067,edge),
        (-3.867,.925,rust),(-3.801,.833,coal),(-3.735,.484,coal)],12,hole)
    form(S,mirror([(.302,-3.688,1.896,.139,.172,coal),(.306,-3.789,1.901,.145,.199,coal)],s),10,(skin,eye))
    form(S,mirror([(.267,-3.772,1.852,.089,.077,red),(.267,-3.795,1.836,.083,.049,sienna)],s),8,(skin,pelt))
    # Black socket, pinpoint pupil, sloping eyebrow projecting over the canthus.
    run(S,[(.316,-2.721,2.401,.101,.082,coal),(.568,-2.598,2.477,.191,.193,coal),
        (.814,-2.399,2.605,.218,.182,coal),(.943,-2.181,2.679,.088,.101,blue)],(skin,eye),Z,10)
    run(S,[(.579,-2.747,2.491,.013,.016,coal),(.594,-2.745,2.538,.024,.024,coal),
        (.615,-2.71,2.61,.013,.026,coal)],(skin,eye))
    run(S,[(.198,-2.857,2.504,.081,.143,blue),(.464,-2.716,2.648,.125,.227,steel),
        (.749,-2.47,2.823,.171,.223,blue),(1.016,-2.156,3.057,.156,.187,steel),
        (1.25,-1.991,3.273,.015,.012,edge)],iron,Z)
    run(S,[(.275,-2.953,2.514,.027,.021,gold),(.53,-2.877,2.657,.056,.067,copper),
        (.819,-2.637,2.818,.047,.038,red),(1.065,-2.243,3.1,.012,.012,rust)],fire,Z)
    run(S,[(.54,-2.694,2.281,.056,.104,rust),(.722,-2.546,2.29,.139,.227,copper),
        (.975,-2.304,2.417,.158,.261,rust),(1.154,-1.818,2.55,.026,.021,coal)],iron,Z)
    run('Ear'+n,[(.693,-1.947,2.927,.139,.099,coal),(1.053,-1.832,3.247,.309,.099,tar),
        (1.349,-1.531,3.562,.178,.053,red),(1.537,-1.345,3.774,.01,.009,rust)],(skin,pelt))
    # Hot channels on the tusks and partial rings of unbroken ore on each root.
    run(S,[(.767,-2.931,1.587,.396,.38,tar),(.921,-2.975,1.569,.402,.394,rust),
         (1.003,-2.983,1.558,.403,.39,copper),(1.051,-3.001,1.56,.364,.368,blue)],iron,Y,12)
    run(S,[(.71,-2.906,1.704,.35,.352,blue),(.841,-2.956,1.702,.299,.336,edge),
        (.937,-2.861,1.94,.177,.204,rust),(1.107,-2.763,2.239,.016,.016,cream)],iron,Y)
    run(S,[(1.251,-2.996,1.66,.219,.226,red),(1.38,-2.997,1.701,.147,.162,copper)],('BRK_head_stub'+n,hot),Y)
    run(S,[(1.251,-3.301,1.623,.059,.073,red),(1.471,-3.29,1.701,.1,.111,gold),
        (1.796,-3.269,1.975,.078,.097,cream),(1.961,-3.163,2.361,.069,.066,gold),
        (2.029,-3.011,2.736,.038,.054,gold),(2.008,-2.754,3.079,.014,.014,cream)],
        ('BRK_head_tip'+n,hot),Y)
    for i in range(3):
        y=-2.892-.137*i
        run(J,[(.602-.04*i,y,1.414,.068,.081,rust),(.611-.039*i,y-.02,1.585,.068,.076,gold),
            (.596-.036*i,y-.025,1.751-.038*i,.009,.009,cream)])
    # Stacked iron leaves over the scapula. Vary the overhang, not just scale.
    for i in range(3):
        z=2.248+.393*i
        x=1.19-.147*i
        run('Arm'+n,[(x-.332,-1.594,z+.127,.361,.412,coal),(x+.185,-1.507,z+.08,.415,.488,blue),
            (x+.365,-1.138,z+.039,.383,.481,steel),(x+.462,-.691,z+.195,.301,.352,blue),
            (x+.511,-.351,z+.481,.071,.094,edge)],iron,Z)
        run('Arm'+n,[(x+.187,-1.886,z,.051,.042,red),(x+.555,-1.722,z,.071,.081,copper),
            (x+.823,-1.156,z+.097,.078,.058,gold),(x+.847,-.721,z+.197,.021,.026,red)],fire,Z)
    run('Arm'+n,[(1.566,-1.116,2.623,.264,.322,red),
        (1.738,-.859,2.664,.213,.268,copper)],('BRK_arms_stub'+n,hot),Y)
    # Fluted fetlocks with a second dewclaw above each hoof.
    for f in (True,False):
        c=('PadF' if f else 'PadH')+n
        x,y=(1.14,-1.36) if f else (.86,1.707)
        form(c,mirror([(x,y,.639,.341,.391,coal),(x,y,.583,.384,.398,steel),
            (x,y-.019,.417,.402,.441,blue),(x,y-.044,.364,.38,.411,rust)],s),10,iron,'z')
        for j in [-1,1]:
            run(c,[(x+.18*j,y+.153,.522,.114,.119,blue),(x+.19*j,y+.321,.425,.128,.14,steel),
                (x+.21*j,y+.437,.255,.026,.021,edge)])
        run(('Wrist' if f else 'Shin')+n,[(x,y-.208,.668,.251,.149,blue),
            (x,y-.331,.88,.347,.18,steel),(x,y-.238,1.217,.389,.272,blue),
            (x-.06,y-.219,1.456,.112,.109,edge)])
    # Coarse directional locks: long guard hair sweeps away from the face,
    # short rust-coloured wisps fold over the hip, elbow and lower jaw.
    def lock(b,a,d,w,col):
        o=V(a); v=V(d)
        rows=[]
        for t,r,c in [(0,.61,col[0]),(.31,1,col[1]),(.63,.74,col[2]),(1,.034,col[3])]:
            p=o+t*v+V((w*.431*sin(t*pi),0,w*.43*sin(t*pi)))
            rows.append((*p,w*r,w*.629*r,c))
        run(b,rows,(skin,pelt),Z if abs(d[1])>.33 else X,6)
    flame=(tar,sienna,red,copper); ash=(coal,tar,peat,red); dark=(tar,peat,sienna,rust)
    for i in range(7):
        u=i/6
        lock(S,(.553+.189*sin(pi*u),-2.457,1.823+.178*i),(.651+.041*sin(i),.786,-.615+.187*i),
            .204+.037*cos(i),dark if i%2 else ash)
    for i in range(8):
        u=i/7
        lock(N,(.599+.214*sin(pi*u),-1.916,1.784+.226*i),(.891+.172*sin(pi*u),.881,-.891+.266*i),
            .256,flame if i%3 else dark)
    for i in range(6):
        lock('Thigh'+n,(1.015,1.074,1.608+.223*i),(.361,1.363-.052*i,-.36+.101*i),
            .214,ash if i%2 else dark)
    for i in range(5):
        lock(B,(1.061,-.685,1.624+.285*i),(.247,.963,-.51+.134*i),.241,ash)
        lock('Arm'+n,(1.234,-1.013,1.395+.258*i),(.442,.921,-.517+.085*i),.207,dark)
    for i in range(4):
        lock(J,(.132*i,-2.925+.087*i,1.41),(.114,.467,-.439+.041*i),.149,ash)
        lock(H,(.789+.057*i,1.531,2.911-.271*i),(.131,.891,-.246),.211,dark)
    for i in range(8):
        b='Crown' if i<3 else 'Ridge' if i<5 else H
        lock(b,(.272+.076*sin(i),-1.689+.431*i,3.346+.253*sin(i*.8)-.063*i),
             (.329+.182*cos(i),.951,1.053-.077*i),.288,flame if i%2 else dark)
    for i in range(3):
        lock('Tail2',(.052,3.201,2.361-.127*i),(.294+.07*i,.21,-.342),.106,flame)
    run('Tail2',[(.231,3.392,1.987,.076,.179,red),(.367,3.411,1.723,.122,.304,copper),
        (.489,3.519,1.464,.141,.226,rust),(.552,3.662,1.201,.018,.021,coal)],('BRK_tail_end',metal))
    if s==1:
        form('Tail2',[(0,3.295,2.199,.22,.231,rust),(0,3.31,2.05,.245,.247,copper),
            (0,3.34,1.973,.221,.216,red)],8,('BRK_tail_stub',hot),'z')
    # The outer ham moves over the knee and receives the rump guard hairs.
    for i in range(4):
        lock('Thigh'+n,(.993,.692,1.783+.216*i),(.479+.016*i,.94,-.519+.114*i),
            .192,dark if i%2 else ash)
        lock(H,(.379+.083*i,1.86,2.745-.263*i),(.301,.533,-.422),.198,ash)
    run('Thigh'+n,[(.864,1.147,2.926,.433,.271,blue),(1.202,1.35,2.74,.44,.232,steel),
        (1.401,1.686,2.494,.33,.148,blue),(1.423,2.124,2.377,.026,.031,rust)],iron,Y)
    run('Thigh'+n,[(1.13,1.181,2.738,.218,.213,rust),(1.311,1.371,2.681,.243,.166,copper),
        (1.425,1.953,2.398,.06,.046,red)],iron,Y)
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
    def hump(q,c,l,r=None):
        return seg(q,c-l,c)*(1-seg(q,c,c+(r or l)))
    full=k=='smelting'
    cast=full or k=='quench'
    q=t*4.8
    draw=hump(q,.64,.624,.47) if cast else 0
    heave=hump(q,1.16,.426,.23) if cast else 0
    dig=seg(q,1.16,1.4)*(1-seg(q,2.325,2.61) if full else 1-seg(q,1.483,2.2)) if cast else 0
    grit=hump(q,1.4,.19,.283) if cast else 0
    throw=hump(q,2.6,.25,.579) if full else 0
    pant=(hump(q,3.671,.67,1.087) if full else hump(q,2.585,.729,2.158)) if cast else 0
    flinch=hump(t,.186,.18,.351) if k=='flinch' else 0
    fall=seg(t,.01,.31)*(1 if k=='dead' else 1-seg(t,.731,.991)) if k in ('topple','dead') else 0
    cry=hump(t,.407,.39,.539) if k=='roar' else 0
    chomp=hump(t,.353,.136,.342) if k=='swipe' else 0
    rear=hump(t,.321,.314,.115) if k=='smash' else 0
    slam=hump(t,.45,.094,.39) if k=='smash' else 0
    dash=k=='rush'
    tense=hump(t,.196,.189,.124) if dash or k=='swipe' else 0
    stride=1 if k=='run' else .59 if k=='walk' else seg(t,.28,.39)*(1-seg(t,.673,.84)) if dash else 0
    phase=tau*((t-.3)*5.84 if dash else t)
    breath=sin(phase) if k=='idle' else 0
    puff=sin(phase*4)*pant
    rise=.059*breath-.253*draw+.087*heave-.204*dig-.072*grit+.082*throw-.227*pant+.034*puff
    rise+=.061*cry-.155*tense-.385*fall-.286*slam-.114*stride+.077*stride*cos(2*phase)
    hip=1.81*breath-5*draw-4*heave+2*dig-3*throw+1.4*puff-6*rear-6*fall+2*stride*sin(phase)
    pitch=6*draw-5*heave+7*dig-6*throw+5*pant-6*cry+4*tense-15*rear+8*slam+9*fall-5*flinch+2*stride*sin(phase)
    neck=6*draw-9*heave+7*dig-16*throw+5*pant-13*cry+6*tense+4*chomp+8*slam-5*flinch+4*fall+1.8*breath
    nod=-5*draw-7*heave+3*dig+2*grit-17*throw+2*pant+2*puff-8*cry+9*tense-14*chomp-2*slam+1.9*breath
    turn=-9*draw+6*heave+4*dig*sin(phase*3)-8*throw+15*chomp-19*tense+27*flinch+31*fall+5*breath
    jaw=23*cry+14*heave+20*throw+11*pant+4*puff+19*tense+13*rear+4*fall
    p={'root':(0,0,rise),H:[(X,hip)],B:[(X,pitch-hip)],N:[(X,neck)],
        S:[(X,nod),(Z,turn),(Y,3*breath+11*flinch+8*chomp+9*fall)],J:[(X,jaw)]}
    # Delay travels backwards through the blast pipes, ears and tail.
    def kick(d):
        return (hump(q,1.4+d,.154,.249)+full*hump(q,2.6+d,.217,.281)) if cast else 0
    for i,b in enumerate(['Crown','Ridge']):
        p[b]=[(X,3*breath+14*draw+7*dig+9*cry-13*kick(.087*i)-7*stride-8*fall+3*puff)]
    for i in range(3):
        delay=.072*(i+1)
        flick=sin(phase-.55*i)
        p['Tail'+str(i)]=[(X,3.4*flick*(k=='idle')+6*stride*flick+6*draw+6*heave+
            9*kick(delay)+4*cry+3*puff-4*pant+5*rear+4*fall),
            (Z,8*flick*(k=='idle')+6*stride*flick+11*flinch-7*turn/24+7*sin(phase*2-i*.39)*dig)]
    base=K.B[H][0]+Z*rise
    for s,n in sides:
        twitch=hump(t,.51+.19*s,.117,.135) if k=='idle' else 0
        p['Ear'+n]=[(X,-12*draw-18*stride+12*heave-21*kick(.129)-17*tense+7*puff-14*flinch),
            (Y,s*(17*twitch+3*breath+10*draw-8*cry+13*pant+11*fall))]
        def step(angle):
            return .414*stride*cos(angle),.341*stride*max(0,sin(angle))**2
        x,z=step(phase+s*pi/2)
        solve(p,('Arm'+n,'Wrist'+n,'PadF'+n),base+offset(K.B['Arm'+n][0]-K.B[B][0],pitch),
              pitch,V((0,x-.266*rear-.485*fall,z+.961*rear)),13*rear+13*z,1)
        x,z=step(phase+s*pi/2+pi-.537)
        solve(p,('Thigh'+n,'Shin'+n,'PadH'+n),base+offset(K.B['Thigh'+n][0]-K.B[H][0],hip),
              hip,V((0,x+.217*fall,z)),13*z,-1)
    return p

for name,length in dict(idle=3,walk=1.1,run=.74,swipe=1.52,smash=2,rush=3.25,
                        roar=1.75,flinch=1.5,topple=3,dead=4.6,smelting=4.8,quench=4.8).items():
    K.key_action(name,length,lambda t:pose(name,t))
K.export(str(Path(__file__).resolve().parents[2]/'assets/monsters/ForgeBoar.glb'))
