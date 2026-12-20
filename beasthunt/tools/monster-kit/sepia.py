"""InkSepia, a deep-water cuttlefish moving along the drowned road.
Blender -Y is game +Z. Body centred on the planted walking skirt.
Removable siphon nib (head), two ink brushes (arms), cuttlebone (tail).
"""
from math import pi,tau,sin,cos,sqrt
from pathlib import Path
import bpy
import bmesh
from mathutils import Vector as V
import kit as K
from kit import X,Y,Z

K.reset(34971)
bpy.data.objects.remove(K.state['mbo'],do_unlink=True)
sides=[(-1,'L'),(1,'R')]
H,B,C,J,T='Hips','Mantle','Mask','Siphon','Spire'
K.bone(H,(0,0,1.21),(0,0,2.1))
K.bone(B,(0,-.23,1.52),(0,2.21,2.58),H)
K.bone(T,K.B[B][1],(0,3.65,3.41),B)
K.bone(C,(0,-.42,1.6),(0,-1.53,1.62),H)
K.bone(J,(0,-1.47,1.47),(0,-2.61,1.22),C)
for s,l in sides:
    K.bone('Elbow'+l,(s*.84,-1.17,1.32),(s*2.43,-1.65,1.19),C)
    K.bone('Brush'+l,K.B['Elbow'+l][1],(s*2.85,-2.24,2.7),'Elbow'+l)
    for j in range(6):
        K.bone('Veil'+str(j)+l,(s*1.03,.55*j-.19,1.61+.22*j),
               (s*1.91,.55*j-.19,1.61+.22*j),B)
    for j in range(4):
        K.bone('Arm'+str(j)+l,(s*.69,-1.28+j*.72,.85),
            (s*1.38,-2.41+j*1.46,.18),H)
# Ring, skin and batching primitives adapted from porcupine.py.
# Surface painter. Each ring can have a different frame, pigment and weight.
def rgb(h):
    if not isinstance(h,str):
        return h
    return V(tuple((v/255)**2.2 for v in bytes.fromhex(h)))

def mix(a,b,t):
    return rgb(a).lerp(rgb(b),max(0,min(1,t)))

scales=K.material('Chromatophores',(1,1,1),(.009,.003,.012),.53,rough=.48)
vent=K.material('Wash',(1,1,1),(.91,.13,.034),.48,rough=.24)
hot=K.material('Iris',(1,1,1),(.04,.92,.88),.54,rough=.21)
eye=K.material('Jet',(1,1,1),rough=.19)
satin=K.material('Horn',(1,1,1),(.021,.003,.013),.73,rough=.28)
skin='InkSepia'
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
        p.use_smooth=slots[ids[j]][0] != hot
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
        # across the eyes, siphon or suckers.
        arm=bpy.data.armatures.new('InkSepiaRig')
        rig=bpy.data.objects.new('InkSepiaRig',arm)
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

hide,glow,glass,shine=[(skin,m) for m in [scales,hot,eye,satin]]
def oval(b,xyz,size,c,key=hide,n=12):
    x,y,z=xyz
    a,d,h=size
    form(b,[(x,y,z+h*sin(t),a*cos(t),d*cos(t),c) for t in [-1.51,-.87,0,.87,1.51]],n,key,'z')


black,deep,indigo,sea,blue,foam='100b26','221337','392453','165275','2299a2','66e9e5'
wine,red,orange,gold,bone='7a193e','c43033','ff6424','ffc155','fff2bf'
# A high camber above the buoyancy chamber, a low flat keel below.
mantle=[(-.98,1.66,.57,.52),(-.56,1.74,1.21,.83),(-.28,1.83,1.56,1.04),
         (.21,1.89,1.64,1.26),(.83,2,1.57,1.35),(1.36,2.15,1.43,1.32),
         (1.93,2.35,1.19,1.14),(2.34,2.57,.92,.93),(2.77,2.81,.58,.57),
         (3.06,2.97,.19,.23)]
# Pigment bars follow curved transverse folds rather than UV planes.
def shellrow(t):
    i=min(int(t),8)
    return V(mantle[i]).lerp(V(mantle[i+1]),t-i)
def dorsal(i,t,a):
    y,z,w,h=shellrow(t)
    u=sin(a)
    d=(.17*cos(5*a+.5*pi)+.056*sin(11*a))*sin(t*pi/9)
    ridge=.031*cos(6*a)**4
    c=mix(black,indigo,.49+u)
    if u<-.12:
        c=mix(black,sea,.12+.44*(1+u))
        if i%5 in (1,2):c=mix(c,blue,.43+.34*sin(a*9+t))
        if -.39<u<-.22:c=mix(wine,gold,.46+.42*sin(t*9))
    if u>.06:
        c=mix(sea,deep,.67+.36*sin(9*a))
        if i%5==1:c=mix(blue,foam,.55*sin(5*a)+.15)
        if i%5==2:c=mix(foam,bone,.59+.48*cos(6*a+t))
        if i%5==3:c=mix(deep,blue,.56+.44*sin(7*a))
        if u>.96:c=mix(c,sea,.38)
    return ((w+ridge)*cos(a),y+d,z+(h+ridge)*u),c
def muscle(i,j):
    t=9*i/40
    if t<2:return blend(H,B,t*.5)
    return blend(B,T,min(1,max(0,(t-6.33)/1.68)))
weave(hide,muscle,[9*i/40 for i in range(41)],48,dorsal)
for s,l in sides:
    def membrane(i,t,a):
        u=.5+.5*cos(a)
        x=.82+.52*sin(pi*t)-.64*t+.18*sin(pi*t*2)
        w=.58+1.24*sin(pi*t)**.69+.073*cos(10*pi*t)
        h=1.72+1.22*t+u*(.24+.36*sin(14*t+.55))
        edge=sin(a)*(.058+.061*(1-u))
        c=mix(black,wine,u*1.53)
        if u>.32:c=mix(red,orange,.63*sin(43*t+u*3)+.45)
        if u>.78:c=mix(orange,gold,.56+.46*sin(14*t))
        if u>.97:c=bone
        return (s*(x+w*u),-.57+3.42*t+.25*u,h+edge),c
    def edge(i,j):
        m=min(4.9999,i/42*5)
        return blend('Veil'+str(int(m))+l,'Veil'+str(int(m)+1)+l,m%1)
    weave(hide,edge,[i/42 for i in range(43)],16,membrane)
    # Calcified keel with overlapping blades.
    key=('BRK_tail_tip',satin)
    flow(T,[(s*x,y,z,w,h,c) for x,y,z,w,h,c in [
        (.09,2.93,2.97,.294,.292,deep),(.19,3.27,3.21,.34,.48,wine),
        (.37,3.58,3.47,.25,.41,orange),(.45,3.8,3.71,.16,.31,gold),
        (.35,3.92,3.94,.097,.15,bone),(.17,4,4.21,.014,.03,foam)]],12,key)
    flow(T,[(s*.18,3.01,3.05,.213,.227,wine),(s*.54,3.29,3.29,.18,.31,orange),
            (s*.78,3.71,3.59,.046,.16,gold),(s*.74,3.94,3.88,.02,.01,bone)],8,key,Y)
form(T,[(0,2.59,2.73,.45,.42,red),(0,2.97,2.97,.45,.38,orange),
        (0,3.15,3.08,.31,.27,gold),(0,3.18,3.1,.17,.16,deep)],14,('BRK_tail_stub',satin))
flow(T,[(0,2.95,3.03,.18,.25,deep),(0,3.32,3.47,.21,.286,blue),
        (0,3.55,3.91,.147,.216,foam),(0,3.78,4.49,.017,.014,bone)],10,('BRK_tail_tip',hot))
# Cephalic shield and W eyes
form(C,[(0,-.21,1.58,.87,.68,black),(0,-.71,1.59,1.48,1.09,indigo),
        (0,-1.31,1.61,1.51,1.05,sea),(0,-1.73,1.51,1.28,.95,blue),
        (0,-2.01,1.37,.76,.59,indigo),(0,-2.15,1.21,.24,.26,black)],24)
for s,l in sides:
    # Corneal dome; a W pupil bends around its surface.
    oval(C,(s*1.04,-1.59,1.93),(.59,.54,.56),black,shine,16)
    def iris(i,t,a):
        x=.487*cos(t)*cos(a)
        z=.374*cos(t)*sin(a)
        c=mix(orange,bone,.69+.34*sin(a))
        if i==4:c=red
        return (s*(1.11+x),-1.78-.411*sin(t)+x*.33,1.97+z+.2*x),c
    weave(shine,C,[-1.48,-.63,-.2,0,.16,.23,.49,.79,1.18,1.54],24,iris)
    pupil=[(-.409,.12),(-.295,-.018),(-.168,-.089),(0,.064),(.174,-.089),(.31,-.038),(.428,.127)]
    flow(C,[(s*(1.11+x),-1.78-.41*sqrt(1-(x/.487)**2-(z/.374)**2)+x*.33,
            1.97+z+.2*x,.035 if abs(x)>.4 else .088,.057,black) for x,z in pupil],9,glass,Z)
    oval(C,(s*.994,-2.19,2.046),(.053,.036,.052),bone,glow,8)
    # Hood skin, supraocular horns, swept-back chromatophore lines.
    flow(C,[(s*x,y,z,w,h,c) for x,y,z,w,h,c in [
        (.19,-1.86,1.86,.125,.07,deep),(.56,-1.877,2.087,.23,.16,blue),
        (.96,-1.839,2.329,.292,.19,sea),(1.32,-1.718,2.455,.32,.196,deep),
        (1.58,-1.415,2.63,.211,.15,wine),(1.79,-1.17,2.96,.017,.031,orange)]],12,width=Y)
    flow(C,[(s*.34,-2.01,1.92,.052,.03,gold),(s*.76,-2.114,2.19,.085,.046,orange),
            (s*1.22,-2.06,2.366,.074,.047,gold),(s*1.48,-1.8,2.57,.018,.029,foam)],9,shine,Y)
    flow(C,[(s*.42,-1.95,1.71,.081,.058,sea),(s*.86,-1.942,1.55,.16,.086,blue),
            (s*1.29,-1.789,1.585,.18,.09,foam),(s*1.56,-1.57,1.72,.092,.072,blue),
            (s*1.78,-1.24,2.08,.021,.034,sea)],9,hide,Y)
    flow(C,[(s*.08,-2.07,1.69,.126,.16,deep),(s*.22,-1.91,2.01,.19,.186,sea),
            (s*.47,-1.47,2.44,.197,.179,blue),(s*.72,-.91,2.72,.113,.113,foam),
            (s*.83,-.5,2.95,.012,.02,bone)],10)
    for j in range(3):
        oval(C,(s*(.29+.215*j),-1.793+.18*j,2.29+.145*j),(.061,.117,.094),foam,glow,8)

form(J,[(0,-1.77,1.44,.49,.38,wine),(0,-2.14,1.32,.47,.37,red),
        (0,-2.39,1.19,.32,.26,gold)],14,('BRK_head_stub',satin))
# Transverse lips keep their pigment; just the exposed core flares.
form(J,[(0,-1.85,1.39,.46,.349,black),(0,-2.09,1.346,.472,.373,indigo),
        (0,-2.19,1.294,.43,.334,sea),(0,-2.23,1.282,.411,.319,blue)],16,shine)
# The inner duct remains after the nib breaks.
form(J,[(0,-2.33,1.22,.234,.206,deep),(0,-2.45,1.22,.196,.171,blue),
        (0,-2.46,1.22,.145,.122,black),(0,-2.43,1.22,.141,.12,black)],14,shine)
# Funnel with a recessed ink well, split lower lip and bright inner rim.
def funnel(i,row,a):
    y,w,h,c=row
    return (w*cos(a),y-.119*sin(a),1.24+h*sin(a)),c
weave(('BRK_head_tip',satin),J,[(-2.161,.374,.317,black),(-2.37,.42,.341,deep),
    (-2.54,.343,.291,blue),(-2.81,.432,.333,wine),(-2.906,.464,.36,red),
    (-2.971,.463,.36,orange),(-3.01,.368,.28,bone),(-2.91,.314,.245,black),
    (-2.61,.21,.17,deep)],20,funnel)
weave(('BRK_head_tip',vent),J,[(-2.716,.247,.192,red),(-2.75,.227,.175,gold),
    (-2.749,.163,.139,red),(-2.714,.143,.12,black)],16,funnel,closed=True)
for s,l in sides:
    flow(J,[(s*.16,-2.22,1.48,.22,.17,wine),(s*.22,-2.57,1.61,.17,.149,orange),
            (s*.15,-2.92,1.65,.121,.128,gold),(s*.076,-3.31,1.46,.012,.019,bone)],9,('BRK_head_tip',satin))

# Four pairs of crawling arms and two longer clubs.
for s,l in sides:
    for j,(x,y,u,v) in enumerate([(1.095,-2.62,1.46,-3.28),(1.72,-.95,2.44,-.83),
                                (1.83,.14,2.58,.41),(1.39,1.52,1.18,2.68)]):
        n='Arm'+str(j)+l
        d=-1.42+j*.69
        # A muscular heel flattens into a ventral pad. The terminal
        # curl turns back from the direction of travel.
        a=[-.53,.01,.49,1.36][j]
        dx,dy=cos(a),sin(a)
        def curl(k,r,a):
            x,y,z,w,h,c=r
            depth=sin(a)
            shade=mix(c,wine,max(0,-cos(a)))
            if abs(depth)>.95:shade=mix(c,foam,.64)
            direction=(V(arm[min(k+1,9)][:3])-V(arm[max(0,k-1)][:3])).normalized()
            lateral=direction.cross(Z).normalized() if k<5 else V((dy,-s*dx,0))
            return V((x,y,z))+lateral*w*depth+lateral.cross(direction)*h*cos(a),shade
        arm=[(s*.48,d,.96 if j else .795,.51,.49 if j else .38,deep),(s*(.77 if j else .913),d,.68 if j else .51,.51,.47 if j else .348,sea),
            (s*(x*.57+.43),(y+d)*.5,.41,.421,.38 if j else .31,blue),(s*x,y,.245,.36,.231,sea),
            (s*(x*.5+u*.5),.5*(y+v),.178,.238,.16,indigo),
            (s*u,v,.238,.173,.147,wine),
            (s*(u+dx*.218),v+dy*.218,.373,.126,.113,red),
            (s*(u+dx*.261),v+dy*.261,.55,.095,.089,orange),
            (s*(u+dx*.177),v+dy*.177,.671,.064,.055,gold),
            (s*(u+dx*.025),v+dy*.025,.717,.018,.011,bone)]
        weave(hide,[H,blend(H,n,.37)]+[n]*8,arm,12,curl)
        # Iridescent ocelli become a broken stripe at hunting distance.
        for step in (2.41,2.89,3.43,4.06,4.68):
            ind=int(step)
            start,end=[V(r[:3]) for r in arm[ind:ind+2]]
            tangent=(end-start).normalized()
            axis=tangent.cross(Z).normalized()
            normal=axis.cross(tangent)
            center=start.lerp(end,step-ind)
            w,h=[arm[ind][i]*(ind+1-step)+arm[ind+1][i]*(step-ind) for i in (3,4)]
            def spot(i,row,a):
                u,col=row
                pt=center+normal*h*(1.061-.224*u*u)
                return pt+(axis*cos(a)*w+tangent*sin(a)*.37)*.426*u,col
            weave(shine,n,[(1.22,deep),(.94,blue),(.69,foam),(.41,indigo)],8,spot)
    e,b='Elbow'+l,'Brush'+l
    flow([C,C,e,e,blend(e,b,.38),b],[
        (s*.65,-1.34,1.31,.46,.41,indigo),(s*1.19,-1.4,1.29,.43,.39,sea),
        (s*1.71,-1.49,1.226,.36,.34,blue),(s*2.13,-1.56,1.16,.317,.303,sea),
        (s*2.43,-1.65,1.19,.294,.27,indigo),(s*2.57,-1.89,1.52,.248,.229,wine)],14,width=Y)
    flow(b,[(s*2.46,-1.71,1.27,.263,.242,wine),(s*2.62,-1.94,1.69,.29,.27,red),
            (s*2.68,-2,1.91,.231,.208,gold)],12,('BRK_arms_stub'+l,satin))
    # Thin, scalloped sheath over a smaller fibrous break surface.
    def cuff(i,r,a):
        x,y,z,w,c=r
        return (s*(x+w*cos(a)),y+w*sin(a),z+.046*sin(4*a)+.058*cos(a)),mix(c,red,.17+.17*cos(8*a))
    weave(shine,b,[(2.46,-1.74,1.3,.248,sea),(2.575,-1.885,1.516,.305,indigo),
                    (2.625,-1.93,1.667,.312,black),(2.657,-1.971,1.805,.278,gold),
                    (2.66,-1.978,1.819,.243,wine)],16,cuff)
    flow(b,[(s*2.659,-2,1.883,.151,.15,deep),(s*2.687,-2.017,1.943,.119,.11,sea),
            (s*2.716,-2.031,1.991,.072,.069,black)],10,shine)
    # Flattened brush with a folded, ink-soaked point.
    key=('BRK_arms_tip'+l,satin)
    def club(i,row,a):
        x,y,z,w,h,c=row
        return (s*(x+w*cos(a)),y+h*sin(a)+.21*w*cos(a),z+.14*w*cos(a)),mix(c,black,.53*abs(cos(a)))
    weave(key,b,[(2.65,-1.96,1.78,.236,.221,deep),(2.83,-2.07,2.07,.45,.31,red),
        (2.96,-2.11,2.39,.516,.314,orange),(3.03,-2.21,2.72,.48,.25,gold),
        (3.03,-2.31,2.914,.37,.24,blue),(2.94,-2.39,3.161,.26,.197,deep),
        (2.73,-2.41,3.43,.154,.118,black),(2.42,-2.39,3.586,.015,.021,blue)],16,club)
    for j in [-1,1]:
        flow(b,[(s*(2.72+j*.08),-2.07,1.928,.156,.11,red),
                (s*(2.97+j*.45),-2.196,2.32,.129,.143,wine),
                (s*(3.039+j*.54),-2.29,2.65,.123,.11,red),
                (s*(3.024+j*.47),-2.346,2.89,.081,.073,gold),
                (s*(2.804+j*.43),-2.47,3.22,.012,.01,bone)],9,key,Y)
    for j in range(4):
        x=2.84+.162*sin(.79*j)
        y=-2.343-.068*j
        z=2.16+.276*j
        r=[.137,.178,.146,.091][j]
        def sucker(i,row,a):
            d,w,c=row
            return (s*(x+w*r*cos(a)),y-d*r+.22*r*cos(a),z+r*w*sin(a)),c
        weave(('BRK_arms_tip'+l,vent),b,[(-.7,.86,wine),(.36,1,orange),(.59,.81,bone),(.54,.54,red),(.16,.4,deep)],10,sucker,closed=True)

for name in dict.fromkeys(k[0] for k in batch):mesh(name)
def pose(k,t):
    def pulse(u,c,l,r):return K.seg(u,c-l,c)*(1-K.seg(u,c,c+r))
    def beat(name,c,l,r):return pulse(t,c,l,r) if name==k else 0
    def paint(lag):
        u=t*5.8-lag
        if k!='inkwash':return (0,)*5
        return (pulse(u,.67,.65,.67),pulse(u,1.46,.74,.32),pulse(u,1.83,.232,.53),
                K.seg(u,1.7,2)*(1-K.seg(u,3.18,3.66))*sin((u-1.7)*tau/1.76),
                pulse(u,4.35,1.14,1.36))
    tuck,load,jet,arc,rest=paint(0)
    roar=beat('roar',.44,.42,.52)
    hit=beat('flinch',.232,.21,.66)
    fall=K.seg(t,.04,.36)*(1 if k=='dead' else 1-K.seg(t,.66,.978)) if k in ('dead','topple') else 0
    rear=beat('smash',.318,.291,.14)
    slam=beat('smash',.48,.145,.43)
    twist=beat('swipe',.25,.227,.14)
    bite=beat('swipe',.421,.158,.487)
    run=1 if k=='run' else .68 if k=='walk' else beat('rush',.49,.37,.384)
    f=t*tau*(4 if k=='rush' else 2 if k=='inkwash' else 1)
    breath=sin(f)*(.23 if k!='idle' else 1)
    p={B:[(X,2*breath-9*tuck+9*load-7*jet+3*arc-11*rest+8*roar-6*hit-23*fall-12*rear+7*slam-8*run),
          (Z,2*sin(f-.42)+3*arc-4*hit+5*twist)],
       T:[(X,4*sin(f-.78)+6*load+6*roar-7*fall-3*rest+8*jet),(Z,5*cos(f-.58)+4*hit-4*jet)],
       C:[(X,-2*breath+8*tuck-9*load+5*jet+6*rest-13*roar-11*hit+10*fall-22*rear+9*slam-11*twist+8*bite+3*run),
          (Y,2*breath+5*arc+7*hit+3*fall),(Z,4*arc+9*twist-4*bite)],
       J:[(X,4*breath-9*tuck-10*load-3*jet-1*arc-7*rest-15*roar+12*hit-9*fall-9*slam+8*twist-6*bite),
          (Z,6*arc)]}
    for s,l in sides:
        a,b,c,d,e=paint(.033+.031*s)
        p['Elbow'+l]=[(Y,s*(3*sin(f-.3)+6*a-16*b+4*c+4*e-12*roar+4*hit-6*fall-11*rear+6*slam-2*run)-3*d),
                      (Z,s*(-6*a+7*b-6*c+6*e+13*fall+5*roar-6*slam+13*run))]
        p['Brush'+l]=[(Y,s*(4*sin(f-.75)-21*a+6*b+18*c+16*e+26*fall+14*roar+12*rear+11*slam+6*run)),
                      (X,4*cos(f-.67)-7*a+7*b+18*c+9*d-2*e-13*roar+21*hit-13*fall-18*rear+28*slam-27*run)]
        for j in range(6):
            wave=sin(f*2-j*1.45+s*.63)
            p['Veil'+str(j)+l]=[(Y,s*(wave*(11+6*run)+9*a-13*b+11*c+9*fall-12*roar+4*hit))]
        for j in range(4):
            phase=f+s*pi*.5+j*pi*.49
            step=run*max(0,cos(phase))
            p['Arm'+str(j)+l]=[(Z,s*(8*run*sin(phase)+(.62-j*.39)*(2*a+2*e+4*fall+2*slam)+2*sin(f-j))),
                                (Y,-s*step*(10 if j in (1,2) else 6)),(X,(1 if j==3 else -1)*step*6)]
    return p

for name,length in dict(idle=3,walk=1,run=.7,swipe=1.52,smash=2,rush=3.25,
                        roar=1.75,flinch=1.5,topple=3,dead=4.6,inkwash=5.8).items():
    K.key_action(name,length,lambda t:pose(name,t))
K.export(str(Path(__file__).resolve().parents[2]/'assets/monsters/InkSepia.glb'))
