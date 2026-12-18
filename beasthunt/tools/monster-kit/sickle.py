"""SickleDrake — ice harvester. -Y forward, Z up, +Z forward in game.
Blender bpy. Section painter/armature assembly as in bat.py. Paired
scythes, comb and pennant snap independently. Toe targets in pose().
"""
from math import atan2, acos, hypot, degrees, pi, tau, sin, cos
from pathlib import Path
import bpy
import bmesh
from mathutils import Vector as V
import kit as K
from kit import X, Y, Z, seg

K.reset(34971)
bpy.data.objects.remove(K.state['mbo'], do_unlink=True)
sides = [(-1,'L'),(1,'R')]
H,B,C,N,J,T,P='Hips','Breast','Neck','Skull','Jaw','Train','Pennant'
K.bone(H,(0,.55,2),(0,.05,2))
K.bone(B,(0,.3,2.15),(0,-.79,2.76),H)
K.bone(C,(0,-.79,2.76),(0,-1.51,3.57),B)
K.bone(N,(0,-1.51,3.57),(0,-2.66,3.52),C)
K.bone(J,(0,-1.92,3.41),(0,-2.74,3.25),N)
K.bone(T,(0,1,2.19),(0,2.59,1.81),H)
K.bone(P,(0,2.59,1.81),(0,4.25,2.18),T)
for s,l in sides:
    K.bone('Arm'+l,(s*.75,-.81,2.71),(s*1.58,-.34,1.88),B)
    K.bone('Hand'+l,(s*1.58,-.34,1.88),(s*2.03,-1.81,1.85),'Arm'+l)
    K.bone('Knife'+l,(s*2.03,-1.81,1.85),(s*2.2,-2.98,.82),'Hand'+l)
    K.bone('Brow'+l,(s*.453,-2.12,3.81),(s*.453,-2.42,3.76),N)
    K.bone('Whisker'+l,(s*.48,-1.96,3.49),(s*.977,-.825,3.183),N)
    K.bone('Thigh'+l,(s*.63,.62,2.15),(s*.86,-.24,1.39),H)
    K.bone('Shin'+l,(s*.86,-.24,1.39),(s*.91,.88,.72),'Thigh'+l)
    K.bone('Heel'+l,(s*.91,.88,.72),(s*.93,.26,.22),'Shin'+l)
    K.bone('Toe'+l,(s*.93,.26,.22),(s*.93,-.67,.13),'Heel'+l)
# Surface painter. Each ring can have a different frame, pigment and weight.
def rgb(h):
    if not isinstance(h,str):
        return h
    return V(tuple((v/255)**2.2 for v in bytes.fromhex(h)))

def mix(a,b,t):
    return rgb(a).lerp(rgb(b),max(0,min(1,t)))

pelt=K.material('Hide',(1,1,1),(.023,.011,.033),1,rough=.77)
metal=K.material('Steel',(1,1,1),(.033,.01,.045),1,rough=.45,metal=.08)
hot=K.material('Glacial',(1,1,1),(.08,.82,.94),.69,rough=.24)
eye=K.material('Obsidian',(1,1,1),rough=.2)
iris=K.material('Amber',(1,1,1),(1,.411,.019),1.46,rough=.19)
silk=K.material('Velvet',(1,1,1),(.38,.019,.128),.79,rough=.47)
ivory=K.material('Pearl',(1,1,1),(.22,.31,.37),.85,rough=.32)
skin='SickleDrake'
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
        # across the folds, knuckles or adjacent plates.
        arm=bpy.data.armatures.new('Harvester')
        rig=bpy.data.objects.new('Harvester',arm)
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

navy,teal,blue,snow,clay,red,gold='162049','176485','639fb5','fff4d7','bd3522','f94219','ffc95b'
def shade(i,a,p,c):
    return mix(c,snow,(-sin(a)-.09)*1.29)*(.95+.08*cos(9*a+i*.31))

form([T,blend(H,T,.6),H,H,blend(H,B,.44),B,B,B,blend(B,C,.48)],[
    (0,1.64,2,.32,.36,teal),(0,1.32,2.09,.72,.55,navy),(0,.95,2.12,.91,.72,teal),
    (0,.47,2.16,.96,.88,teal),(0,-.07,2.24,.85,.88,teal),(0,-.68,2.43,.99,.99,blue),
    (0,-.99,2.55,.91,.96,blue),(0,-1.29,2.67,.69,.82,blue),(0,-1.48,2.9,.4,.52,snow)],20,tint=shade)
flow([B,C,C,C,blend(C,N,.55),N],[
    (0,-.81,2.48,.81,.71,blue),(0,-1.18,2.88,.716,.68,blue),
    (0,-1.25,3.18,.612,.631,blue),(0,-1.38,3.56,.534,.54,snow),
    (0,-1.65,3.65,.53,.53,snow),(0,-2,3.62,.45,.422,navy)],16)
form(N,[(0,-1.33,3.67,.27,.36,blue),(0,-1.63,3.65,.54,.53,teal),
    (0,-1.966,3.64,.584,.501,navy),(0,-2.26,3.634,.462,.38,navy),
    (0,-2.46,3.56,.414,.302,gold),(0,-2.81,3.47,.31,.26,'cf7424'),
    (0,-3.03,3.361,.135,.193,navy),(0,-3.12,3.17,.032,.047,navy)],16)
form(J,[(0,-1.76,3.32,.278,.163,navy),(0,-2.2,3.24,.431,.206,navy),
    (0,-2.59,3.19,.319,.144,clay),(0,-2.92,3.224,.12,.043,gold)])
form(N,[(0,-2.41,3.92,.13,.276,clay),(0,-2,4.09,.21,.424,red),
    (0,-1.61,4.311,.15,.385,red),(0,-.992,4.72,.02,.013,gold)],12,('BRK_head_tip',metal))
flow([H,T,T,blend(T,P,.27),P,P],[(0,.72,2.24,.65,.62,teal),(0,1.49,2.13,.512,.46,teal),
    (0,2,1.922,.39,.314,navy),(0,2.52,1.83,.236,.265,navy),
    (0,3,1.86,.176,.177,teal),(0,3.6,2.021,.092,.094,blue)],14)
for s,l in sides:
    flow(['Thigh'+l]*3+[blend('Thigh'+l,'Shin'+l,.38),'Shin'+l,'Shin'+l,blend('Shin'+l,'Heel'+l,.46),
          'Heel'+l,'Heel'+l,'Toe'+l],[
          (s*.614,.88,2.49,.484,.53,blue),(s*.77,.48,2.11,.625,.703,navy),
          (s*.82,.043,1.694,.56,.612,teal),(s*.865,-.196,1.391,.414,.42,blue),
          (s*.886,.24,1.11,.349,.322,teal),(s*.91,.706,.834,.227,.221,navy),
          (s*.91,.902,.72,.202,.195,clay),(s*.93,.711,.57,.147,.164,gold),
          (s*.93,.378,.289,.19,.141,clay),(s*.93,.15,.165,.248,.121,navy)],14)
    for j in [-1,0,1]:
        form('Toe'+l,[(s*.93,.379,.181,.19,.144,clay),(s*.93+j*.18,-.051,.164,.168,.146,gold),
             (s*.93+j*.28,-.441+abs(j)*.17,.137,.144,.121,clay),
             (s*.93+j*.36,-.673+abs(j)*.23,.146,.105,.11,navy),
             (s*.93+j*.448,-.944+abs(j)*.23,.041,.014,.024,navy)],10)
    flow([B,'Arm'+l,'Arm'+l,blend('Arm'+l,'Hand'+l,.6),'Hand'+l,'Hand'+l,'Knife'+l],[
        (s*.49,-.859,2.836,.41,.464,teal),(s*.96,-.726,2.6,.527,.537,blue),
        (s*1.34,-.49,2.22,.471,.439,navy),(s*1.593,-.36,1.918,.389,.37,navy),
        (s*1.79,-.899,1.812,.392,.428,teal),(s*2,-1.511,1.856,.294,.32,teal),
        (s*2.065,-2.074,1.81,.318,.245,navy)],16)
# Layered vanes with a raised rachis and a scalloped trailing edge.
def plume(b,base,tip,w,axis=X,palette=(navy,teal,blue,snow),key=(skin,pelt),curl=.1):
    a=V(base); d=V(tip)-a
    n=d.cross(axis).normalized()
    u=n.cross(d.normalized())
    def point(i,row,t):
        f,r,j=row
        x=cos(t)
        ridge=(1-abs(x))**2
        off=(.024+.19*w)*sin(t)*(.63+ridge)*min(1,r*3)
        p=a+d*(f-.053*abs(x)*r)+n*(curl*sin(f*pi)+off)+u*r*w*x
        return p,rgb(palette[j])*(.68+.26*sin(t)**2+.4*ridge)
    weave(key,b,[(0,.32,0),(.28,.85,1),(.62,1,1),(.717,.902,2),(.79,.727,2),(.838,.67,3),(1,.038,3)],8,point)

# Front plate and split crown
form(N,[(0,-2.501,3.845,.127,.134,navy),(0,-2.32,3.979,.226,.192,clay),
    (0,-1.937,4.107,.261,.16,red),(0,-1.627,4.094,.135,.101,gold)],10,('BRK_head_stub',metal))
form(J,[(0,-2.01,3.35,.365,.12,'410e2d'),(0,-2.412,3.284,.374,.09,'bc193d'),
    (0,-2.84,3.255,.151,.054,'fd536a')],12)
for s,l in sides:
    A,D,F,U,I,E,O=['Arm'+l,'Hand'+l,'Knife'+l,'Thigh'+l,'Shin'+l,'Heel'+l,'Toe'+l]
    def pt(x,y,z):return (s*x,y,z)
    def path(b,rows,m=pelt,k=skin,w=X,c=8):
        flow(b,[(s*x,y,z,r,h,col) for x,y,z,r,h,col in rows],c,(k,m),w)
    # Knife-like carmine crest with a second, smaller backwards tine.
    for j in range(2):
        path(N,[(.09,-2.29+j*.3,3.91,.14,.166,navy),(.212,-2.06+j*.291,4.156,.154,.191,clay),
            (.32,-1.783+j*.367,4.402-j*.142,.121,.177,red),
            (.437,-1.399+j*.388,4.596-j*.24,.077,.116,'ff7c18'),
            (.57,-.914+j*.427,4.93-j*.436,.009,.014,gold)],metal,'BRK_head_tip')
    path(N,[(.184,-2.37,3.997,.04,.064,gold),(.273,-2.11,4.201,.071,.09,'fc9415'),
        (.398,-1.773,4.372,.046,.064,gold),(.545,-1.029,4.844,.012,.012,snow)],iris,'BRK_head_tip')
    # Mask, eye rim, slit and lid.
    def lens(b,x,y,z,r,h,m,c):
        form(b,[(s*(x-.081),y,z,r*.68,h*.58,c),(s*x,y,z,r,h,c),
            (s*(x+.045),y,z,r*.72,h*.73,c),(s*(x+.064),y,z,.012,.009,c)],12,(skin,m),'x')
    lens(N,.523,-2.147,3.7,.224,.176,eye,'080a1a')
    lens(N,.563,-2.205,3.704,.161,.118,iris,'ff9121')
    lens(N,.595,-2.258,3.701,.038,.092,eye,'230d21')
    path('Brow'+l,[(.282,-2.489,3.733,.067,.067,navy),(.489,-2.293,3.816,.097,.089,red),
        (.57,-2.036,3.885,.105,.093,gold),(.669,-1.639,4.115,.018,.016,snow)],metal)
    path(N,[(.326,-2.513,3.494,.093,.045,clay),(.539,-2.133,3.522,.072,.052,gold),
        (.595,-1.912,3.553,.032,.033,snow),(.724,-1.582,3.47,.01,.01,blue)])
    path(N,[(.298,-2.429,3.736,.069,.057,navy),(.298,-2.672,3.613,.072,.053,navy),
        (.256,-2.831,3.51,.033,.016,navy)],eye)
    for j in range(4):
        x=.358-.028*j; y=-2.366-.141*j
        path(N,[(x,y,3.422,.066,.071,gold),(x,y,3.311,.058,.064,snow),
            (x-.015,y+.042,3.144+.037*j,.005,.008,snow)],ivory,c=6)
        plume(N,pt(.376,-2.034,3.75-.128*j),pt(1.061-.043*j,-.492-.104*j,4.131-.34*j),
            .18,Z,(navy,teal,navy,snow),curl=-s*.096)
    # Ruffled neck: successive layers overlap the shoulder and collarbone.
    for j in range(6):
        a=pi*(j+.5)/6
        u=sin(a);v=-cos(a)
        axis=V((-v*s,u,0))
        plume(C,pt(.399*u,-1.226+.385*v,3.52),pt(.98*u,-.98+.92*v,2.325+.342*v+.064*(j%2)),
              .285,axis,(teal,blue,snow,snow),curl=-s*.17)
        plume(B,pt(.711*u,-.748+.666*v,2.873),pt(1.203*u,-.563+1.23*v,1.555+.239*v+.087*(j%2)),
              .347,axis,(teal,'a5d4df',snow,snow),curl=-s*.235)
    for j in range(4):
        plume(C,pt(.149+j*.122,-1.636+j*.117,3.293),pt(.19+.261*j,-1.991+j*.185,2.219+.118*j),
              .175,X,(navy,teal,blue,snow),curl=s*.214)
    # Folded shoulder cape and thigh coverts, swept to the rear.
    for j in range(5):
        x=.872+j*.127
        plume(A,pt(x,-.979,2.704-.125*j),pt(1.095+.262*j,1.241-j*.162,3.172-.34*j),
              .277,Z,(teal,navy,blue,snow),curl=s*.229)
        plume(U,pt(.74+j*.09,.199,2.403-.204*j),pt(.834+j*.149,1.747-j*.138,2.432-.259*j),
              .24,Z,(teal,navy,teal,blue),curl=s*.23)
    for j in range(3):
        plume(D,pt(1.663,-1.372+j*.336,1.921),pt(2.733-j*.217,.616+j*.253,2.414-.424*j),
              .222,Z,(navy,teal,blue,snow),curl=.15*s)
    path(D,[(1.597,-.399,1.86,.311,.283,navy),(1.951,-.86,2.054,.295,.283,teal),
        (2.05,-1.382,2.072,.235,.209,blue),(2.066,-1.68,1.962,.202,.161,navy)])
    for j in range(3):
        y=-1.835+.231*j
        path(D,[(1.721+.013*j,y,1.802,.082,.094,navy),(2.051,y-.062,2.19+.053*j,.126,.119,clay),
                (2.334,y,2.076+.071*j,.115,.12,gold),(2.328,y+.081,1.689,.051,.057,navy)],metal,w=Y)
    # Knuckles and opposing digit survive breakage.
    path(F,[(1.98,-1.711,1.883,.241,.274,teal),(2.123,-1.965,1.906,.365,.358,navy),
        (2.236,-2.228,1.903,.291,.26,clay),(2.308,-2.354,1.891,.21,.159,gold)],metal,c=12)
    path(F,[(1.97,-1.931,1.926,.133,.175,navy),(1.798,-2.214,1.746,.139,.127,clay),
        (1.833,-2.52,1.581,.073,.084,gold),(1.924,-2.678,1.349,.009,.013,snow)],metal)
    path(F,[(2.107,-2.117,1.959,.201,.196,navy),(2.301,-2.369,1.978,.241,.243,teal),
        (2.371,-2.48,1.882,.207,.169,snow)],metal,'BRK_arms_stub'+l)
    for j in range(2):
        k='BRK_arms_tip'+l
        x=.266*j; y=.363*j
        def edge(dx,dz,w,h,m):
            path(F,[(a+x+dx,b+y,c+dz,r*w,t*h,col) for a,b,c,r,t,col in [
                (2.182,-2.178,1.923,.173,.225,navy),(2.446,-2.514,2.001,.173,.35,teal),
                (2.729,-2.853,1.884,.14,.337,blue),(2.883,-3.123,1.513,.137,.238,teal),
                (2.821,-3.244,1.056,.094,.14,blue),(2.539,-3.214,.532,.011,.012,snow)]],m,k,c=10)
        edge(-.034,-.061,.97,.98,metal)
        edge(.121,.047,.324,.72,hot)
    # Scaled shins, ankles, dewclaw and segmented toes.
    for j in range(4):
        y=.316+.111*j; z=.266+.09*j
        path(E,[(.918,y-.11,z,.162,.14,navy),(.918,y-.012,z+.082,.205,.163,teal),
                 (.918,y+.044,z+.124,.16,.144,gold)],metal)
    path(E,[(.919,.784,.701,.124,.14,clay),(.925,1.067,.69,.09,.108,gold),
            (.938,1.268,.855,.008,.011,navy)],metal)
    for j in [-1,0,1]:
        for i in range(3):
            x=.93+j*(.14+.062*i); y=-.05-i*(.183-.041*abs(j))
            path(O,[(x,y,.191,.131,.096,clay),(x+.014*j,y-.075,.222,.144,.103,gold),
                (x+.04*j,y-.143,.202,.125,.086,navy)],metal,c=7)
    for j in range(4):
        plume(P,pt(.067,2.815,1.88),pt(.18+.363*j,4.813-.243*j,2.449-.188*j),
              .254,X,(navy,teal,blue,snow),('BRK_tail_tip',metal),curl=-.174)
        plume(T,pt(.174,1.384,2.168),pt(.518+.088*j,2.911-.152*j,2.469-.231*j),
              .168,Z,(navy,teal,navy,snow),curl=s*.24)
    plume(P,pt(.031,2.832,1.88),pt(.24,3.43,2.038),.224,X,(navy,red,clay,gold),('BRK_tail_stub',metal))
    # Overlapping flight coverts, with narrow winter barring. The trailing row
    # stays with the humerus even at full extension.
    for j in range(4):
        plume(A,pt(.645+j*.152,-.917,2.827-.058*j),
              pt(1.432+.242*j,-.568+.125*j,3.385-.33*j),.237,
              Y,(navy,teal,blue,snow),curl=-s*.103)
        plume(A,pt(.819+.134*j,-.998,2.644-.08*j),
              pt(1.409+.173*j,-1.028+.034*j,2.991-.262*j),.194,
              Y,(teal,navy,teal,'ffc672'),curl=-s*.146)
        plume(D,pt(1.755,-1.238+.199*j,1.883),
              pt(2.55+.061*j,-1.313+.346*j,2.326-.214*j),.186,
              Y,(navy,teal,blue,snow),curl=-s*.111)
    # Face: forward facing eye corners and lateral streamers behind the jaw.
    path(N,[(.315,-2.328,3.681,.088,.085,navy),(.462,-2.331,3.695,.093,.089,'ff9e1c'),
            (.58,-2.249,3.737,.041,.054,gold)],iris,w=Y)
    plume('Whisker'+l,pt(.428,-1.966,3.538),pt(1.262,-.653,3.11),.14,Z,(navy,clay,red,gold),curl=-s*.112)
    plume('Whisker'+l,pt(.389,-1.959,3.493),pt(1.19,-.88,2.993),.133,Z,(navy,teal,blue,snow),curl=-s*.107)
    # Split keratin nail beds, warm inner surfaces and icy dorsal ridges.
    for j in range(2):
        x=.266*j; y=.363*j
        path(F,[(2.178+x,-2.163+y,1.964,.103,.148,navy),(2.509+x,-2.48+y,2.262,.104,.107,blue),
                (2.762+x,-2.871+y,2.144,.086,.068,snow),(2.906+x,-3.199+y,1.602,.021,.013,blue)],
                ivory,'BRK_arms_tip'+l)
        path(F,[(2.137+x,-2.235+y,1.849,.089,.09,navy),(2.416+x,-2.563+y,1.712,.097,.11,navy),
                (2.641+x,-2.883+y,1.553,.07,.071,teal),(2.777+x,-3.128+y,1.188,.013,.009,blue)],
                metal,'BRK_arms_tip'+l)
    # Asymmetric copper shafts in the blue tail fan.
    for j in range(3):
        plume(P,pt(.067,2.835,1.89),pt(.086+.371*j,4.658-.23*j,2.518-.208*j),
              .067,X,(navy,clay,red,gold),('BRK_tail_tip',metal),curl=-.198)
for j in range(8):
    b=C if j<2 else B if j<4 else H if j<6 else T
    y=-1.194+j*.425; z=3.49-.164*j
    plume(b,(0,y,z-.45),(0,y+1.025,z+.759-j*.056),.195,X,(navy,teal,blue,snow),curl=-.17)
for name in dict.fromkeys(k[0] for k in batch):mesh(name)
def pose(k,t):
    def pulse(x,c,l,r):
        return seg(x,c-l,c)*(1-seg(x,c,c+r))
    def beat(a,c,l,r):
        return pulse(t,c,l,r) if k==a else 0
    q=t*4.8
    def rhythm(delay):
        x=q-delay
        if k not in ('floe','blunt'):return (0,)*5
        return (pulse(x,.39,.38,.45),pulse(x,1.061,.691,.328),pulse(x,1.4,.246,.592),
                pulse(x,2.187,.622,.309)*(k=='floe'),pulse(x,2.53,.26,.731)*(k=='floe'))
    crouch,up,first,lift,last=rhythm(0)
    rest=pulse(q,3.174,.729,1.623) if k=='floe' else pulse(q,2.37,.84,2.41) if k=='blunt' else 0
    cry=beat('roar',.474,.399,.526)
    flinch=beat('flinch',.182,.173,.533)
    fall=seg(t,.022,.343)*(1 if k=='dead' else 1-seg(t,.619,.986)) if k in ('topple','dead') else 0
    bite=beat('swipe',.37,.139,.346)
    ready=beat('swipe',.218,.194,.143)+beat('rush',.231,.216,.159)
    slam=beat('smash',.437,.152,.458)
    rear=beat('smash',.265,.252,.155)
    stride=1 if k=='run' else .64 if k=='walk' else seg(t,.201,.348)*(1-seg(t,.681,.843)) if k=='rush' else 0
    phase=tau*t*(6 if k=='rush' else 1)
    air=sin(phase)*(k=='idle')
    push=first+last+slam
    reach=up+lift+rear
    # Load the hips, throw the shoulder forward, keep looking at the ice.
    down=.237*crouch-.08*reach+.234*push+.117*rest+.104*bite+.733*fall+.087*ready
    down+=stride*(.104+.067*cos(2*phase))-.047*air
    breast=1.63*air+9*crouch-12*reach+10*push+13*rest+11*fall-7*cry-9*flinch+14*bite-11*ready+stride*(7+3*cos(2*phase))
    neck=6*crouch-3*reach+15*push+16*rest+48*fall+14*bite-8*cry+7*ready+stride*4
    yaw=4*air-4*up+6*lift+12*flinch+38*fall+8*(first-last)+13*bite-14*ready+stride*6*sin(phase)
    roll=4*air-4*up+7*lift+17*flinch+9*(last-first)+37*fall+5*bite-12*ready
    jaw=3+2*air-3*up+29*first+39*last+11*rest+38*cry+14*flinch+8*fall+33*ready-3*bite+22*rear
    p={'root':(0,0,-down),B:[(X,breast)],C:[(X,neck)],
       N:[(X,-.66*(neck+breast)-23*cry+25*fall+6*rest+5*push),(Y,roll),(Z,yaw)],J:[(X,jaw)]}
    for s,l in sides:
        step=stride*sin(phase+s*pi*.5)
        high=stride*max(0,cos(phase+s*pi*.5)-.14)/.86
        # Alternate which claw leads. Fold the wrists on the rebound.
        g,u,h,v,j=rhythm(.021*s)
        cast=.355*((1+s)*h+(1-s)*j)+(1-.376*s)*u+(1+.376*s)*v+rear
        drop=h+j+slam
        elbow=-24*cast-14*cry-19*flinch-11*ready-13*fall+9*step-13*g
        raise_hand=-22*cast-6*cry-7*ready-2.38*drop-5.8*fall-7*step-7*g-6.7*stride
        flare=1.7*air+6*cast+8*cry+25*fall+6*flinch+6*g
        p['Arm'+l]=[(X,elbow-breast),(Z,s*flare)]
        p['Hand'+l]=[(X,raise_hand-elbow),(Z,-s*.53*flare)]
        g,u,h,v,j=rhythm(.099+.025*s)
        p['Knife'+l]=[(X,2*air-5*(u+v)+3*(h+j)-8*rest-6*fall+6*step-11*cry-9*flinch),
                      (Z,s*(4*air+13*g+8*fall+9*cry+4*step))]
        lid=beat('idle',.687,.049,.064)
        p['Whisker'+l]=[(X,3*sin(phase-.764)*(k=='idle')+18*h-16*u+12*j-15*v+14*cry-14*step-23*fall),(Z,-s*(18*g+16*u+16*v+9*cry+8*flinch))]
        p['Brow'+l]=[(X,29*lid+27*fall+16*reach-12*drop+13*flinch+9*rest)]
        # Two-link knee solve. The ankle leans into a planted foot.
        theta=atan2(-.5,-.62)+.174*step-.34*high
        heel=hypot(.62,.5)
        y=-.36+.613*step-heel*cos(theta)
        z=-1.93+down+.413*high-heel*sin(theta)
        a,b=hypot(.86,.76),hypot(1.12,.67)
        c=hypot(y,z)
        alpha=atan2(z,y)-acos((a*a+c*c-b*b)/(2*a*c))
        thigh=degrees(alpha-atan2(-.76,-.86))
        shin=degrees(atan2(z-a*sin(alpha),y-a*cos(alpha))-atan2(-.67,1.12))
        ankle=degrees(theta-atan2(-.5,-.62))
        p['Thigh'+l]=[(X,thigh)]
        p['Shin'+l]=[(X,shin-thigh)]
        p['Heel'+l]=[(X,ankle-shin)]
        p['Toe'+l]=[(X,-ankle+13*high)]
    g,u,h,v,j=rhythm(.136)
    p[T]=[(X,2*air+9*g-12*(u+v)+13*(h+j)+9*rest-7*cry+6*flinch+8*stride-13*rear+15*slam-12*fall),
          (Z,4*air+11*fall-9*bite+6*stride*sin(phase))]
    g,u,h,v,j=rhythm(.297)
    p[P]=[(X,8*sin(phase-.76)*((k=='idle')+stride)+9*g-11*(u+v)+16*(h+j)-19*rest-9*cry+18*fall),
          (Z,7*air+13*stride*sin(phase-1.331)+22*fall)]
    return p

for name,length in dict(idle=3,walk=1.1,run=.74,swipe=1.52,smash=2,rush=3.25,
                        roar=1.75,flinch=1.5,topple=3,dead=4.6,floe=4.8,blunt=4.8).items():
    K.key_action(name,length,lambda t:pose(name,t))
K.export(str(Path(__file__).resolve().parents[2]/'assets/monsters/SickleDrake.glb'))
