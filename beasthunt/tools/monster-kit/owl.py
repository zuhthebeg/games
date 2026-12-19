"""DriftOwl • the cornices of the upper snowfields.
Blender -Y forward. Shoulder, flexing wrist, sliding flight feathers;
broken brow, paired ice shelves and tail fan leave the inner coverts.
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
H,B,N,J,T='Hips','Breast','Skull','Beak','Fan'
K.bone(H,(0,.32,1.51),(0,-.28,1.51))
K.bone(B,(0,.32,1.51),(0,-.51,3.16),H)
K.bone(N,(0,-.51,3.16),(0,-1.88,3.68),B)
K.bone(J,(0,-1.73,3.57),(0,-2.06,3.12),N)
K.bone(T,(0,1.02,1.84),(0,3.21,1.34),H)
for s,l in sides:
    K.bone('Shoulder'+l,(s*.81,-.29,2.91),(s*1.98,-.52,2.63),B)
    K.bone('Wrist'+l,(s*1.98,-.52,2.63),(s*2.72,1.77,1.27),'Shoulder'+l)
    K.bone('Lid'+l,(s*.61,-1.989,3.74),(s*.63,-2.06,3.84),N)
    K.bone('Tuft'+l,(s*1,-.9,4.2),(s*1.62,-.34,5.4),N)
    K.bone('Thigh'+l,(s*.69,-.32,1.69),(s*1,-.32,.85),H)
    K.bone('Ankle'+l,(s*1,-.32,.85),(s*1.03,-.49,.29),'Thigh'+l)
# Surface painter. Each ring can have a different frame, pigment and weight.
def rgb(h):
    if not isinstance(h,str):
        return h
    return V(tuple((v/255)**2.2 for v in bytes.fromhex(h)))

def mix(a,b,t):
    return rgb(a).lerp(rgb(b),max(0,min(1,t)))

pelt=K.material('Velvet',(1,1,1),(.004,.014,.021),1,rough=.87)
metal=K.material('Rime',(1,1,1),(.014,.041,.071),1,rough=.36,metal=.39)
hot=K.material('Hoarfrost',(1,1,1),(.03,.64,1),.56,rough=.24)
eye=K.material('Obsidian',(1,1,1),rough=.2)
iris=K.material('Amber',(1,1,1),(1,.411,.019),1.46,rough=.19)
ivory=K.material('Pearl',(1,1,1),(.22,.31,.37),.43,rough=.32)
skin='DriftOwl'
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

black,ink,dusk,blue,grey,snow,white='090a18','161936','293455','405d7b','97b1c5','dadfd9','fff9df'
aqua,sky,amber,brass='39afcb','a2e4ee','ffab32','ad6125'
fur=(skin,pelt)
glaze=(skin,metal)
# Keel continuous through the scapulars up the nape.
form([H,H,blend(H,B,.34),B,B,B,blend(B,N,.5),N],[
 (0,.46,.88,.52,.67,dusk),(0,.56,1.23,.97,1.24,blue),(0,.45,1.62,1.24,1.46,dusk),
 (0,.18,2.12,1.39,1.56,grey),(0,.07,2.61,1.46,1.52,snow),(0,-.03,2.93,1.27,1.33,grey),
 (0,-.32,3.41,1.05,1.18,dusk),(0,-.55,3.98,.72,.72,blue)],20,axis='z')
form(N,[(0,-.88,2.83,.51,.49,grey),(0,-.91,3.11,1.12,.96,white),(0,-.92,3.63,1.427,1.15,snow),
        (0,-.98,4.06,1.46,1.06,snow),(0,-.85,4.45,1.29,.95,grey),(0,-.76,4.72,.93,.73,dusk),
        (0,-.71,4.81,.38,.38,ink)],20,axis='z')
flow(N,[(0,-1.83,3.93,.14,.12,brass),(0,-2.08,3.73,.229,.21,amber),
        (0,-2.31,3.52,.15,.15,brass),(0,-2.28,3.16,.018,.022,black)],10,glaze)
flow(J,[(0,-1.85,3.52,.21,.19,ink),(0,-2.07,3.36,.16,.12,brass),(0,-2.21,3.34,.06,.04,ink)],8)
for s,l in sides:
    def pts(rows):
        return [(x*s,y,z,w,h,c) for x,y,z,w,h,c in rows]
    def sweep(b,rows,n=9,key=fur,width=X):
        flow(b,pts(rows),n,key,width)
    u,w='Shoulder'+l,'Wrist'+l
    sweep('Tuft'+l,[(.83,-.92,4,.36,.41,ink),(1.15,-.87,4.59,.33,.31,dusk),
                     (1.38,-.62,5.08,.21,.17,blue),(1.8,-.32,5.53,.021,.01,snow)])
    form(N,pts([(.63,-1.46,3.74,.74,.83,dusk),(.61,-1.87,3.76,.692,.685,grey),
                (.61,-2.04,3.73,.49,.456,ink),(.61,-2.085,3.74,.323,.31,black)]),18)
    form(N,pts([(.61,-2.05,3.74,.31,.29,brass),(.61,-2.16,3.74,.268,.264,amber),
                (.61,-2.19,3.74,.168,.167,black)]),16,(skin,iris))
    # Tarsus and flexed toe pads
    a,b='Thigh'+l,'Ankle'+l
    form([a,a,blend(a,b,.52),b,b],pts([(.62,.24,1.87,.51,.52,dusk),(.8,-.04,1.35,.539,.71,grey),
         (.96,-.33,.88,.421,.449,snow),(1.03,-.26,.54,.29,.361,grey),(1,-.49,.18,.21,.27,ink)]),12,axis='z')
    for j in [-1,0,1]:
        x=1+j*.31
        form(b,pts([(1+j*.09,-.15,.236,.139,.173,ink),(1+j*.15,-.59,.234,.184,.215,brass),
              (x,-1.15+.14*abs(j),.163,.147,.144,amber),(x+j*.04,-1.49+.14*abs(j),.073,.027,.035,ink)]),8)
    form([B,u,u,blend(u,w,.32),w,w,w],pts([(.76,-.07,2.8,.68,.41,blue),(1.38,.13,2.74,1.12,.71,blue),
         (1.77,.16,2.51,1.234,.81,dusk),(2.14,.25,2.33,1.32,.81,grey),
         (2.49,.55,2.06,1.31,.704,dusk),(2.78,1.28,1.56,.91,.59,ink),(2.96,2.31,1.04,.19,.21,blue)]),13,axis='x')
    form(N,pts([(.61,-2.146,3.74,.154,.209,ink),(.61,-2.21,3.74,.151,.186,black),
                (.615,-2.241,3.75,.088,.113,black)]),14,(skin,eye))
    form(N,pts([(.549,-2.214,3.814,.049,.061,sky),(.55,-2.248,3.822,.043,.047,white)]),8,(skin,ivory))
    # The upper lid sweeps over the cornea; it does not sink through the iris.
    def lid(i,theta,a):
        r=.363 if sin(a)>=0 else .313
        span=.17+.83*abs(sin(a))
        t=theta+.057*sin(a)
        return (s*(.61+.375*cos(a)),-1.989-span*r*cos(t),
                3.74+span*r*sin(t)),mix(ink,blue,i/14)
    weave(fur,'Lid'+l,[.803+i*.264 for i in range(10)],12,lid)
    sweep(N,[(.205,-2.122,3.744,.062,.068,dusk),(.454,-2.19,3.925,.084,.088,ink),
           (.73,-2.159,4.045,.118,.091,ink),(1.148,-1.92,4.162,.053,.05,dusk)],10,fur,Z)
    sweep(N,[(.12,-2.078,3.709,.083,.06,ink),(.464,-2.113,4.009,.193,.103,dusk),
           (1.04,-1.798,4.259,.234,.174,blue),(1.489,-1.201,4.57,.018,.013,grey)],10,fur,Z)
    for j in [-1,0,1]:
        x=1+j*.31
        y=-1.14+.14*abs(j)
        sweep(b,[(x,y+.08,.179,.119,.12,brass),(x+.04*j,y-.136,.204,.127,.125,dusk),
             (x+.046*j,y-.33,.159,.093,.092,ink),(x+.029*j,y-.486,.043,.022,.021,black)],9,glaze)
    sweep(b,[(1,-.46,.29,.18,.132,dusk),(1,-.068,.294,.17,.164,brass),
             (.919,.251,.214,.142,.132,ink),(.823,.444,.066,.023,.038,black)],9,glaze)

# Keeled vanes: dusk bars and pale outer fringe run across the shaft.
def plume(bone,p,q,r,d,width=X,colors=(blue,grey,white),key=fur,arch=Z,camber=.09,bars=False):
    p,q=V(p),V(q)
    e=(q-p).normalized()
    g=e.cross(width).normalized()
    u=g.cross(e)
    shades=[colors[0],colors[1],colors[1],colors[2]]
    if bars:shades=[colors[0],colors[1],colors[0],colors[1],colors[0],colors[2]]
    def fn(i,v,a):
        t,w,h=v
        m=cos(a)
        f=t+(.041 if bars else .018)*abs(m)*(i>0 and i<len(shades)-1)
        base=p.lerp(q,f)+arch*camber*4*f*(1-f)
        pigment=mix(shades[i],white if m>.8 else ink,.21*abs(m))
        return base+u*r*m*w+g*(sin(a)*h*d),pigment*(.79+.21*abs(sin(a)))
    rows=[(0,.51,.72),(.32,1,1),(.58,.91,.77),(.716,.75,.58),(.83,.56,.38),(1,.049,.065)]
    weave(key,bone,rows if bars else [rows[i] for i in (0,1,3,5)],6 if not bars else 8,fn)
night=(ink,dusk,blue)
light=(grey,snow,white)
ice=(dusk,aqua,sky)
for s,l in sides:
    a,b='Thigh'+l,'Ankle'+l
    u,w='Shoulder'+l,'Wrist'+l
    ear='Tuft'+l
    # Facial ruff wraps around the ear opening instead of facing forward.
    for j in range(18):
        t=-2.14+j*.279
        x,z=cos(t),sin(t)
        p=(s*(.62+.402*x),-2.047+.071*x,3.78+.442*z)
        q=(s*(.68+(.887+.07*cos(3*j))*x),-1.756+.522*x,3.84+.821*z)
        plume(N,p,q,.179,.118,V((-s*z,0,x)),light if j<9 else (blue,grey,snow),arch=-Y,camber=.108)
    for j in range(4):
        for i in range(4):
            t=-.56+j*.524+.064*(i%2)
            p=(s*(1.18-.05*i)*cos(t),-.86+.872*sin(t),4.28-.214*i)
            q=(s*1.51*cos(t+.24),-.69+1.09*sin(t+.24),4.05-.272*i-.095*cos(j*3+i))
            plume(N,p,q,.246,.133,V((-s*sin(t),cos(t),0)),(ink,blue,grey) if i%2==0 else light,camber=.12)
    for i in range(5):
        plume(ear,(s*1.061,-1.159+.14*i,4.33),
              (s*(1.92-.122*i),-.842+.327*i,5.54-.122*i),.22,.092,Y,
              (ink,dusk,snow) if i<2 else (dusk,blue,grey),arch=X*s,camber=-.154,bars=True)
    for i in range(5):
        t=i*1.015-1.87
        plume(a,(s*(.876+.379*cos(t)),-.171+.477*sin(t),1.326),
              (s*(1.064+.448*cos(t)),-.29+.444*sin(t),.564+.082*sin(i*4)),
              .224,.119,V((-s*sin(t),cos(t),0)),light)
    # Inner primary coverts form a continuous wing even after losing the eave.
    for i in range(9):
        f=i/8
        p=(s*(2.21-.78*f),-.64+1.41*f,2.67+.12*f)
        q=(s*(3.46-1.88*f),1.49+1.64*f,.79+.24*f)
        plume(w,p,q,.346,.142,V((s*.66,-.71,-.14)),(ink,blue,snow),arch=X*s,camber=.255,bars=True)
    # Tiled rime shingles with dark central spines and beveled ice edges.
    tip='BRK_arms_tip'+l
    stub='BRK_arms_stub'+l
    for i in range(5):
        f=i/4
        p=(s*(2.18+.21*f),-.54+f*.873,2.56+.181*f)
        q=(s*(3.61-.37*f),-.09+2.57*f,.62+.234*f)
        v=V((s*.12,1,.12))
        plume(w,p,q,.351,.164,v,(blue,aqua,white),(tip,metal),X*s,.272,True)
        plume(w,p,V(p).lerp(V(q),.42),.215,.132,v,ice,(stub,metal),X*s,.22)
        plume(w,V(p).lerp(V(q),.34)+X*(s*.274),V(q)-Z*.12,.064,.062,v,ice,(tip,hot),X*s,.148)
    for i in range(3):
        for j in range(6):
            t=j/5
            x=1.07+.399*i
            p=(s*x,-.716+1.69*t,3.212-.199*i)
            q=(s*(x+.82-.39*t),-1.256+3.28*t,2.45-.386*i+.27*sin(pi*t)-.127*cos(j*3+i))
            plume([u,u,w][i],p,q,.34,.228,Y,[light,(dusk,grey,white),night][i],arch=Z,camber=.21,bars=True)
    # Icy diadem extending from the bridge to the ear.
    plume(N,(s*.027,-1.991,3.913),(s*.84,-1.793,4.489),.183,.112,Z,ice,('BRK_head_stub',metal),-Y,.174)
    for i in range(3):
        plume(N,(s*(.07+i*.272),-2.042+.133*i,3.902+.158*i),
              (s*(.967+.416*i),-1.781+.186*i,4.658+.135*i),.184,.107,Z,
              (dusk,aqua,white),('BRK_head_tip',metal),-Y,.193,True)
    plume(N,(s*.098,-2.13,3.947),(s*1.578,-1.62,4.749),.05,.048,Z,ice,('BRK_head_tip',hot),-Y,.193)
# Chest bib, falling scapulars, paired streaks down the flank.
for i in range(4):
    n=16-i
    for j in range(n):
        t=tau*(j+.49*(i%2))/n
        x,y=sin(t),-cos(t)
        z=3.144-.413*i+.119*y
        p=(1.174*x,.16*i-.14+1.179*y,z)
        q=((1.599-.061*i)*x,.17*i+.055+1.653*y,z-1.04+.133*cos(j*3+i)+.23*abs(x))
        col=light if y<-.4 and i!=1 else (ink,blue,grey) if y>.4 else (dusk,grey,snow)
        plume(B if i<3 else blend(H,B,.53),p,q,.323,.157,V((-y,x,0)),col,
              arch=V((x,y,0)),camber=.154,bars=(i+j)%3==0 or i==1)
for j in range(-4,5):
    f=j/4
    p=(.48*f,1.28,1.845)
    q=(1.396*f,3.909-.673*f*f,1.09+.258*abs(f))
    plume(T,p,V(p).lerp(V(q),.55),.24,.169,X,night,camber=.164)
    plume(T,V(p).lerp(V(q),.24),q,.218,.116,X,(dusk,aqua,white),('BRK_tail_tip',metal),Z,.187,True)
    plume(T,V(p).lerp(V(q),.25),V(p).lerp(V(q),.49),.134,.12,X,ice,('BRK_tail_stub',metal),Z,.169)
    if j%2==0:plume(T,V(p).lerp(V(q),.56)+Z*.092,V(q)+Z*.068,.06,.046,X,ice,('BRK_tail_tip',hot),Z,.111)
# Long interlocking nape streaks and brow speckles.
for j in range(-5,6):
    f=j/5
    plume(N,(.85*f,-.63,4.681-.133*f*f),(1.316*f,.66-.768*f*f,3.37+.154*cos(j*3)),
          .213,.1,X,night if j%2 else (ink,grey,white),arch=Y,camber=.311,bars=True)
    plume(N,(.636*f,-.794,4.691),(1.178*f,-1.793+.21*f*f,4.351+.102*cos(3*j)),
          .189,.107,X,(ink,blue,grey) if j%2 else (ink,dusk,snow),camber=.195)
# Deep V mantle fills the space between the shoulder blades when the head turns.
for j in range(-5,6):
    f=j/5
    plume(N,(1.016*f,-.478-.25*f*f,4.42),(1.387*f,.83-.826*f*f,3.056+.377*abs(f)),
          .216,.143,X,(dusk,grey,snow) if j%2 else night,arch=Y,camber=.394,bars=True)
    plume(B,(.863*f,.808-.218*f*f,3.213),(1.49*f,1.989-1.146*f*f,1.862+.402*abs(f)),
          .213,.145,X,(ink,blue,grey),arch=Y,camber=.283)
for s,l in sides:
    for i in range(6):
        p=(s*1.18,-1.29+.13*i,4.089-.166*i)
        q=(s*1.47,-.24+.081*i,3.92-.228*i)
        plume(N,p,q,.196,.109,Z,(ink,grey,snow) if i%3 else night,arch=X*s,camber=.213)
# Dark heart-shaped shaft marks, and a snow line over each leading edge.
for s,l in sides:
    for i in range(3):
        for j in range(3):
            x=.169+.384*j+.128*(i%2)
            z=2.714-.371*i-.073*j
            y=-1.4+.114*i+.35*x*x
            plume(B if i<2 else blend(H,B,.66),(s*x,y+.13,z),
                  (s*(x+.064),y-.185,z-.407),.105,.055,X,(ink,dusk,blue),arch=-Y,camber=.138)
    for j in range(7):
        f=j/6
        x=1.149+.183*j
        plume('Shoulder'+l if j<5 else 'Wrist'+l,(s*x,-.19,3.274-.476*f),
              (s*(x+.56),-1.281+.36*f,2.644-.883*f),
              .24,.141,X,light if j%3 else (dusk,grey,snow),arch=Z,camber=.223)
for name in dict.fromkeys(k[0] for k in batch):mesh(name)

def pose(k,t):
    def pulse(x,c,l,r):
        return K.seg(x,c-l,c)*(1-K.seg(x,c,c+r))
    def beat(name,c,l,r):
        return pulse(t,c,l,r) if k==name else 0
    def gust(delay=0):
        if k not in ('eaves','clipped'):return (0,)*6
        x=t*5.2-delay
        return (pulse(x,.548,.51,.593),pulse(x,1.327,.774,.424),pulse(x,1.797,.312,.676),
                pulse(x,2.546,.712,.302),pulse(x,2.897,.254,.661),pulse(x,3.604,.653,1.542))
    load,up,snowfall,fan,drop,low=gust()
    cry=beat('roar',.466,.46,.51)
    flinch=beat('flinch',.17,.165,.697)
    fall=K.seg(t,.029,.267)*(1 if k=='dead' else 1-K.seg(t,.65,.981)) if k in ('topple','dead') else 0
    bite=beat('swipe',.38,.132,.361)
    rear=beat('swipe',.23,.211,.149)+beat('smash',.274,.262,.16)
    slam=beat('smash',.431,.161,.47)
    fly=K.seg(t,.197,.339)*(1-K.seg(t,.656,.896)) if k=='rush' else 0
    run=1 if k=='run' else .66 if k=='walk' else fly
    f=tau*t*(5 if k=='rush' else 1)
    breath=sin(f)*(k=='idle')
    # Plant alternate feet. Counter-rotate the tarsus and compensate
    # for the lost vertical projection of the leg during stance.
    step=run*33*cos(f)
    crouch=24*load+13*snowfall+19*drop+29*low+31*fall+14*slam
    leg=abs(step)+crouch
    pitch=2*breath+14*load-13*up+19*snowfall-7*fan+23*drop+18*low
    pitch+=26*bite-17*rear+42*slam+42*fall-10*flinch-15*cry+run*(11+3*cos(2*f))+13*fly
    roll=5*breath+7*load-4*fan+7*drop+13*flinch+12*fall-17*bite+5*rear+run*6*sin(f)
    nod=-2*breath-9*load+6*up-9*snowfall+9*fan-11*drop+2*low
    nod+=7*bite+6*rear-9*slam-8*fall-14*flinch-8*cry-11*run
    gaze=16*breath-17*load+4*up-6*fan+4*low+14*bite-11*rear+17*flinch+17*fall
    gape=7*up+24*snowfall+13*fan+29*drop+6*low+31*cry+16*flinch+29*rear+9*bite+11*run
    p={'root':(0,0,.84*(cos(leg*pi/180)-1)),B:[(X,pitch),(Y,roll*.21)],
       N:[(X,nod),(Y,roll*.79),(Z,gaze)],J:[(X,gape)]}
    for s,l in sides:
        swing=max(0,s*sin(f))*run
        hip=step*s-crouch
        p['Thigh'+l]=[(X,hip),(Y,-s*22*swing)]
        p['Ankle'+l]=[(X,-hip-13*swing),(Y,s*22*swing)]
        p['Lid'+l]=[(X,110*beat('idle',.622,.07,.079)+111*fall+15*flinch+8*low+6*load-8*up)]
        a,b,c,d,e,g=gust(.095+.031*s)
        p['Tuft'+l]=[(X,-9*breath-17*a+9*b-16*c+10*d-17*e-10*g-22*fall-11*flinch+8*cry-19*run),
                      (Y,s*(6*breath+11*a-8*b+17*e+16*g+17*fall))]
        strength=.38 if k=='clipped' else 1
        fold=17*load-43*up-15*snowfall-26*fan+6*drop+8*low
        lift=-load-64*up-13*snowfall-36*fan-4*drop-6*low
        glide=run*(13+11*sin(f))+33*fly
        p['Shoulder'+l]=[(Z,s*(strength*fold-3*breath-14*cry-16*rear-23*slam-14*fall-glide*.5)),
                         (Y,s*(strength*lift+2*breath-16*cry-27*rear-22*slam-31*fall-12*bite-glide-8*flinch)),
                         (X,-pitch*.76)]
        p['Wrist'+l]=[(Z,s*(strength*(12*a-28*b-19*c-12*d+4*g)-12*cry-9*rear-19*slam-14*fall-glide*.51)),
                      (Y,s*(strength*(2*a+33*b+4*c+8*d-3*g)+2*breath-6*cry+2*fall-glide*.2))]
    a,b,c,d,e,g=gust(.16)
    p[T]=[(X,3*breath-6*a+9*b-8*c+31*fan-12*drop+8*g+10*run+14*fall+8*slam),
          (Z,5*breath-8*a+7*d+run*9*sin(f-.98)+4*flinch-12*fall)]
    return p
for name,length in dict(idle=3,walk=1.1,run=.74,swipe=1.52,smash=2,rush=3.25,
                        roar=1.75,flinch=1.5,topple=3,dead=4.6,eaves=5.2,clipped=5.2).items():
    K.key_action(name,length,lambda t:pose(name,t))
K.export(str(Path(__file__).resolve().parents[2]/'assets/monsters/DriftOwl.glb'))
