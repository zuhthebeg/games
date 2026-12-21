"""CloudYak Q66. Run with bpy + kit.py. Forward -Y, ground .02.
Breakable brow keel (head), plough horns (arms) and brush (tail).
cloudgate: scrape a hoof, dip one horn, shovel the cloud bank ahead,
then hang low. Mirror the tell at runtime. Bindings adapted from skip.py.
"""
from math import pi,tau,sin,cos,sqrt,degrees,atan2
from pathlib import Path
import bpy
import bmesh
from mathutils import Vector as V
import kit as K
from kit import X,Y,Z
K.reset(34971)
bpy.data.objects.remove(K.state['mbo'],do_unlink=True)
sides=[(-1,'L'),(1,'R')]
H,B,C,R,T='Hips','Withers','Skull','Rump','Switch'
K.bone(H,(0,0,1),(0,0,2))
K.bone(B,(0,-1,2.4),(0,-2,2.4),H)
K.bone(R,(0,1,2),(0,2,2),H)
K.bone(C,(0,-1.94,2.49),(0,-3,2.13),B)
K.bone(T,(0,2.21,2.51),(0,2.91,2.17),R)
K.bone('Beard',(0,-2.57,1.52),(0,-2.47,.93),C)
K.bone('Lip',(0,-2.56,1.81),(0,-3.46,1.41),C)
for s,l in sides:
    K.bone('Ear'+l,(s*.73,-2.36,2.29),(s*1.26,-2.21,2.15),C)
    for j,y in enumerate([-1.34,1.43]):
        K.bone('Skirt'+l+str(j),(s*.97,y,2.25),(s*1.17,y+.3,1.32),R if j else B)
        for joint in ['Knee','Toe']:
            K.bone(joint+l+str(j),(s*.9,y,1),(s*1.22,y,1),H)
def rgb(h):
    if not isinstance(h,str):
        return h
    return V(tuple((v/255)**2.2 for v in bytes.fromhex(h)))

def mix(a,b,t):
    return rgb(a).lerp(rgb(b),max(0,min(1,t)))

scales=K.material('Velvet',(1,1,1),rough=.78)
vent=K.material('Candle',(1,1,1),(1,.28,.01),.66,rough=.32)
hot=K.material('Zephyr',(1,1,1),(.18,.86,1),.41,rough=.42)
eye=K.material('Jet',(1,1,1),rough=.15)
satin=K.material('Glaze',(1,1,1),rough=.27,metal=.39)
skin='CloudYak'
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
        # across the articulations.
        arm=bpy.data.armatures.new('CloudYakRig')
        rig=bpy.data.objects.new('CloudYakRig',arm)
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
pith=(skin,vent)
ink,sea,mist,ash,snow,amber,bronze='17192d','135361','55bdbd','81a9b4','fff4ce','ffb836','864428'
def duo(a,b,t):return {a:1-t,b:t}
def coat(i,a,p,c):
    return mix(ink,c,.54+.35*sin(a)+.09*cos(10*a))
# Hump over the front legs, barrel, shallow loin and pitched croup.
form([C,duo(C,B,.6),B,B,B,B,B,B,duo(B,R,.23),duo(B,R,.57),R,R,R,R,R],[
(0,-2.36,2.37,.56,.54,sea),(0,-2.06,2.51,.87,.85,sea),(0,-1.78,2.58,1.06,1.13,ash),
(0,-1.51,2.64,1.21,1.47,snow),(0,-1.21,2.67,1.36,1.62,snow),(0,-.91,2.64,1.43,1.66,snow),
(0,-.54,2.49,1.4,1.53,ash),(0,-.18,2.33,1.36,1.29,sea),(0,.28,2.19,1.28,1.08,sea),
(0,.79,2.16,1.15,.92,sea),(0,1.24,2.24,1.09,.95,sea),(0,1.56,2.19,1.13,.96,sea),
(0,1.94,2.14,.99,.91,sea),(0,2.23,2.12,.71,.72,sea),(0,2.42,2.16,.26,.33,ink)],24,tint=coat)
form(C,[(0,-1.94,2.33,.55,.64,ink),(0,-2.22,2.4,.86,.87,sea),(0,-2.57,2.36,.93,.94,sea),
 (0,-2.87,2.28,.78,.85,sea),(0,-3.14,2.14,.63,.65,sea),(0,-3.3,1.97,.51,.52,sea),
 (0,-3.53,1.75,.49,.39,ash),(0,-3.71,1.73,.42,.27,ash)],20,tint=coat)
form(C,[(0,-3.44,1.76,.44,.25,ink),(0,-3.63,1.67,.56,.29,'473847'),(0,-3.83,1.64,.51,.25,'66505b'),(0,-3.94,1.62,.37,.15,'282033')],16)
form('Lip',[(0,-2.56,1.82,.57,.32,sea),(0,-3.12,1.51,.49,.27,ink),(0,-3.56,1.36,.46,.16,ash),(0,-3.79,1.39,.34,.092,snow)])
for s,l in sides:
    def strip(bone,rows,**kw):
        flow(bone,[(s*x,*a) for x,*a in rows],**kw)
    for j in [0,1]:
        k='Knee'+l+str(j);t='Toe'+l+str(j)
        base=R if j else B
        # Scapula to bent carpus / hind thigh, stifle and hock.
        leg=([
        (.69,-1.06,3.1,.47,.51),(.83,-1.21,2.55,.63,.77),(.9,-1.22,1.92,.59,.64),
        (.92,-1.06,1.53,.42,.41),(.93,-1.24,1.14,.31,.37),(.93,-1.39,.94,.302,.34),
        (.94,-1.34,.63,.229,.21),(.94,-1.39,.38,.25,.24),(.94,-1.46,.21,.26,.25)] if not j else [
        (.66,1.49,2.79,.39,.47),(.74,1.54,2.31,.51,.68),(.8,1.36,1.87,.54,.63),
        (.82,1.15,1.46,.43,.45),(.84,1.56,1.18,.33,.39),(.86,1.79,.99,.28,.34),
        (.87,1.67,.69,.21,.24),(.87,1.55,.4,.23,.23),(.87,1.5,.22,.24,.25)])
        form([base,base,duo(base,k,.4),duo(base,k,.62),k,k,duo(k,t,.62),t,t],
          [(s*x,y,z,w,h,c) for (x,y,z,w,h),c in zip(leg,[sea,sea,ink,ink,sea,ash,sea,ink,ink])],12,axis='z')
        x,y=leg[-1][:2]
        for a in [-1,1]:
            form(t,[(s*(x+a*u),y+v,z,w,h,c) for z,u,v,w,h,c in [
            (.39,.089,.032,.143,.186,ink),(.284,.13,-.02,.165,.29,bronze),
            (.23,.143,-.053,.191,.317,amber),(.074,.164,-.12,.19,.38,'393447'),(.022,.168,-.14,.188,.38,ink)]],10,shine,'z')
    # Forked plough horns: undercut into a tall backward hook.
    strip(C,[(.59,-2.51,2.78,.34,.35,ink),(.83,-2.49,2.81,.46,.49,bronze),
      (1.05,-2.46,2.78,.44,.46,amber),(1.18,-2.46,2.735,.41,.416,bronze)],key=shine,width=Y,count=16)
    strip(C,[(1.11,-2.46,2.75,.35,.36,bronze),(1.28,-2.46,2.71,.42,.41,bronze),
      (1.36,-2.49,2.69,.38,.34,snow)],key=('BRK_arms_stub'+l,satin),width=Y,count=16)
    strip(C,[(1.21,-2.46,2.72,.406,.41,bronze),(1.43,-2.5,2.66,.405,.398,amber),
      (1.86,-2.57,2.57,.383,.36,amber),(2.25,-2.66,2.63,.34,.33,bronze),
      (2.61,-2.72,2.89,.27,.31,sea),(2.85,-2.73,3.29,.21,.25,sea),
      (2.92,-2.67,3.7,.14,.16,mist),(2.83,-2.51,4.09,.07,.08,snow),
      (2.61,-2.33,4.46,.01,.01,snow)],key=('BRK_arms_tip'+l,satin),width=Y,count=16)
    strip('Ear'+l,[(.59,-2.24,2.28,.09,.15,sea),(.96,-2.27,2.14,.185,.21,sea),
      (1.23,-2.24,2.03,.111,.214,bronze),(1.58,-2.11,2.13,.018,.023,snow)],width=Y)
    strip(C,[(.44,-3.26,2.31,.034,.026,amber),(.594,-3.1,2.36,.126,.11,amber),
      (.766,-2.92,2.4,.05,.027,amber)],key=pith,width=Y)
form(C,[(0,-2.7,2.75,.35,.34,ink),(0,-2.95,2.96,.34,.33,bronze)],9,shine)
form(C,[(0,-2.87,2.913,.31,.3,bronze),
 (0,-3.076,3.05,.295,.26,amber)],9,('BRK_head_stub',satin))
flow(C,[(0,-3,3,.319,.32,bronze),(0,-3.2,3.26,.29,.23,amber),
 (0,-3.21,3.56,.17,.19,mist),(0,-3.04,3.98,.012,.012,snow)],11,('BRK_head_tip',satin))
flow(T,[(0,1.9,2.64,.26,.25,ink),(0,2.33,2.53,.23,.23,sea),
 (0,2.69,2.32,.18,.18,amber),(0,2.83,2.08,.16,.16,bronze)],11,('BRK_tail_stub',scales))
flow(T,[(0,2.74,2.26,.16,.16,bronze),(0,2.87,1.89,.28,.23,sea),(0,3,1.36,.45,.38,mist),
 (0,3.13,.89,.33,.31,ash),(0,3.46,.56,.03,.03,snow)],13,('BRK_tail_tip',scales))
# Long guard hairs: compressed root, folded ridge, swept tip.
def lock(b,start,mid,end,w,h,pal,width=X,n=8,key=hide):
    a,m,e=map(V,[start,mid,end])
    def tuft(i,r,t):
        j,u,v,c=r
        d=((m-a)*(1-j)+(e-m)*j).normalized()
        y=d.cross(width).normalized()
        x=y.cross(d)
        p=a*(1-j)**2+2*m*j*(1-j)+e*j*j
        return p+x*(w*u*cos(t))+y*(h*v*sin(t)*(1-.33*abs(cos(t)))),rgb(c)*(.81+.13*cos(3*t)+.19*sin(t))
    weave(key,b,[(0,.54,.54,pal[0]),(.28,1,.98,pal[1]),(.56,.854,1,pal[1]),
          (.82,.4,.62,pal[2]),(1,.016,.021,pal[2])],n,tuft)

marine='243a52';fir='246c79';aqua='74d7d4';cream='ffe2a6'
for s,l in sides:
    def tuft(b,a,m,e,*args,**kwargs):
        lock(b,*[(s*x,y,z) for x,y,z in [a,m,e]],*args,**kwargs)
    # Mantle rolls over the withers and peels back at the shoulder.
    for i,(x,y,z,reach) in enumerate([
      (.49,-1.83,3.24,1.53),(.84,-1.59,3.21,1.78),(.99,-1.32,3.27,1.87),
      (1.07,-.97,3.34,1.88),(1.02,-.61,3.12,1.54),(.99,-.39,2.9,1.55),
      (.99,-.12,2.77,1.45),(1.01,.25,2.71,1.31),(.97,.63,2.71,1.33),
      (.89,1.01,2.68,1.28),(.91,1.41,2.72,1.45),(.81,1.72,2.65,1.52),(.59,2,2.6,1.47)]):
        ax='Skirt'+l+str(int(i>6))
        base=B if i<=6 else R
        b=[base,duo(base,ax,.43),ax,ax,ax]
        sweep=.43+.13*sin(i*1.31)
        out=.61 if i<6 else .41
        # Deep navy undercoat, longest near the knees.
        tuft(b,(x,y-.16,z-.61),(x+out,y-.29,z-1.47),(x+.38,y+.22,z-reach-.58-.14*sin(4*i)+(.214 if i in (1,2,3,10,11,12) else 0)),
             .357,.19,(ink,marine,sea),Y)
        tuft(b,(x,y-.21,z-.14),(x+out+.21,y-.16,z-.95),(x+.41,y+sweep,z-reach-.16),
             .389,.24,(ink,sea,mist if i<6 else fir),Y)
        tuft(b,(x*.87,y-.18,z+.04),(x+out+.12,y-.16,z-.22),(x+.55,y+sweep,z-reach*.79),
             .346,.245,[(ash,snow,cream),(snow,'caece0',snow),(ash,'98c2c9',aqua),
             (sea,fir,aqua)][min(3,i//2)],Y)
    for i in range(5):
        y=-1.83+.293*i
        z=[3.4,3.83,4.03,4.06,3.85][i]
        tuft(B,(.13,y,z-.23),(.81,y-.17,z+.42),(1.49,y+.42,z-1.23),
             .418,.264,(ash,snow,snow if i<3 else ash),Y)
        tuft(B,(.04,y,z-.29),(.267,y+.18,z+.5),(.43,y+.94,z+.16),
             .32,.25,(ash,snow,cream))
    # Gorget follows the breast, inner beard hangs on the lower jaw.
    for i in range(3):
        x=.21+i*.31
        tuft(B,(x,-1.49,2.52),(x+.23,-2.17,1.42),(x+.3,-1.74,.72+.21*i),
             .372,.31,(sea,marine,fir))
        tuft(C,(x*.64,-2.54,2.16),(x+.29,-2.68,1.71),(x+.59,-2.26,1.26+.12*i),
             .307,.248,(ink,fir,ash))
        tuft('Beard',(x*.43,-2.91,1.73),(x*.81,-2.95,1.13),(x*.8,-2.43,.82+.15*i),
             .188,.167,(sea,ash,snow))
    # Growing horn sheath; fluting wraps, never flat discs.
    for i,(x,y,z,r,dy,dz) in enumerate([
        (1.02,-2.487,2.78,.475,0,-.22),(1.44,-2.51,2.65,.424,-.14,-.21),
        (1.63,-2.54,2.61,.405,-.14,-.21),(1.83,-2.57,2.57,.39,-.17,-.05),
        (2.04,-2.61,2.58,.375,-.21,.16),(2.23,-2.66,2.629,.353,-.21,.43)]):
        key=('BRK_arms_tip'+l,satin) if i else shine
        flow(C,[(s*(x+u),y+dy*u,z+dz*u,r*f,r*f,c) for u,f,c in [
            (-.104,.88,bronze),(-.031,1,bronze),(.034,1.058,cream),(.056,.938,bronze)]],16,key,Y)
    tuft(C,(2.23,-2.985,2.63),(2.92,-3.21,3.04),(2.91,-2.766,3.84),.093,.081,
        (sea,aqua,snow),X,key=('BRK_arms_tip'+l,satin))
    # Recessed nostril, orbital arch, tapered lashes, split brow.
    tuft(C,(.131,-3.844,1.59),(.308,-4.031,1.79),(.481,-3.793,1.71),
        .057,.077,('291831','120f26',ink),Z,key=glass)
    tuft(C,(.352,-3.14,2.27),(.632,-3.23,2.32),(.812,-2.845,2.54),
        .171,.145,(ink,'100f22',ink),Z,key=glass)
    tuft(C,(.414,-3.342,2.299),(.658,-3.233,2.35),(.759,-3.01,2.443),
        .08,.08,(bronze,'ffb52b',snow),Z,key=pith)
    tuft(C,(.232,-3.243,2.467),(.63,-3.29,2.52),(.906,-2.86,2.782),
        .129,.187,(ink,ash,snow),Z)
    tuft(C,(.256,-3.274,2.248),(.662,-3.256,2.098),(.959,-2.72,2.182),
        .077,.116,(marine,sea,mist),Z)
    tuft(C,(.054,-2.12,2.91),(.56,-2.58,3.656),(.562,-3.292,2.633),
        .28,.265,(ash,snow,cream))
    tuft(C,(.066,-2.21,3.11),(.236,-2.737,3.83),(.473,-3.051,3.04),
        .222,.169,(ash,snow,cream))
    tuft(C,(.211,-3.222,2.887),(.263,-3.481,2.41),(.074,-3.686,1.936),
        .119,.111,(sea,ash,snow))
    for i in range(3):
        a=.32+i*.18
        tuft(T,(.077,2.76,2.146),(a,2.83+i*.21,1.44),(.26+.15*i,3.18+.23*i,.68+.18*i),
          .204,.181,(ink,sea,aqua),key=('BRK_tail_tip',scales))
lock('Beard',(0,-3.1,1.61),(0,-3.12,1),(0,-2.61,.706),.231,.166,(sea,snow,cream))
lock(C,(0,-3.26,3.13),(0,-3.614,3.39),(0,-3.168,3.843),.133,.123,(fir,aqua,snow),key=('BRK_head_tip',satin))
lock(C,(0,-3.016,2.83),(0,-3.555,2.706),(0,-3.17,2.329),.115,.085,(ash,aqua,snow),key=glow)
# Shorter directional nap on the saddle; long feather at the hock.
for s,l in sides:
    for i,(y,z) in enumerate([(-.43,3.61),(-.13,3.44),(.21,3.24),(.55,3.05),(.91,3.03),
                               (1.22,3.09),(1.55,3.01),(1.88,2.92)]):
        b=B if i<3 else R
        w=1.51-.048*i
        pal=(ash,snow,ash) if i<3 else (marine,fir,mist if i%3==0 else sea)
        tuft(b,(.19,y-.14,z-.13),(.956,y+.15,z+.24),(w,y+.57,z-.91),.343,.208,pal,Y)
        tuft(b,(.11,y-.23,z-.13),(.246,y+.29,z+.314),(.53,y+.77,z-.11),.297,.208,pal)
    for j in [0,1]:
        for i in [0,1]:
            y=1.82 if j else -1.27
            tuft('Knee'+l+str(j),(.95,y,1.18),(1.24-i*.24,y+.37,.88),
                 (1.13-.22*i,y+.29+.18*i,.55+.1*i),.166,.133,(sea,ash,snow))
    tuft(R,(.41,1.75,2.69),(.56,2.46,2.74),(.77,2.401,1.61),.356,.225,(marine,sea,fir))
    tuft(R,(.18,1.99,2.74),(.47,2.42,2.58),(.58,2.62,2.11),.28,.17,(sea,fir,mist))
    tuft(B,(.068,-1.81,3.42),(.39,-2.25,4.16),(.786,-1.36,4.35),.314,.283,(ash,snow,snow))
    tuft(C,(.51,-3.16,2.27),(.637,-3.305,2.349),(.734,-3.056,2.37),.032,.036,(ink,ink,ink),Z,key=glass)
# Bend the yoke forward clear of the shoulder through the scoop.
for (name,mat),(vs,_,_,_) in batch.items():
    if name.startswith('BRK_arms'):
        for i,(x,y,z) in enumerate(vs):
            vs[i]=(x,y-min(.511,max(0,abs(x)-.601)*.79),z)
# The intact collar is separate from the splintered, recessed core.
# Sweep only the two basal cuffs which remain golden when broken.
vs=batch[shine][0]
for i,(x,y,z) in enumerate(vs):
    if abs(x)>.58 and z>2.1:
        vs[i]=(x,y-min(.511,max(0,abs(x)-.601)*.79),z)
for (name,_),(vs,_,_,_) in batch.items():
    if name.startswith('BRK_arms_stub'):
        for j in range(16):
            x,y,z=vs[32+j]
            vs[32+j]=(x*(.93+.07*sin(j*3)),y,z)
    if name=='BRK_head_stub':
        for j in range(9):
            x,y,z=vs[9+j]
            vs[9+j]=(x,y+.074*sin(4*j),z)
# Ripples of pale underfur showing through the falling guard hair.
for s,l in sides:
    for i,(y,z) in enumerate([(-1.42,2.36),(-1.06,2.164),(-.71,1.93),(-.36,1.73)]):
        tuft('Skirt'+l+'0',(1.41,y-.18,z+.397),(1.884,y+.03,z+.034),
             (1.606,y+.314,z-.24),.13,.109,(sea,ash,cream),Y)
    tuft(T,(.08,2.912,1.81),(.34,3.462,1.29),(.14,3.664,.762),
         .176,.124,(sea,ash,snow),key=('BRK_tail_tip',scales))
for name in dict.fromkeys(k[0] for k in batch):mesh(name)

def pose(k,t):
    wind=k in ('cloudgate','westgate')
    side=1 if k=='cloudgate' else -1
    def pulse(c,a,b):
        u=5.5*t if wind else t
        return K.seg(u,c-a,c)*(1-K.seg(u,c,c+b))
    def gate(*a):return pulse(*a) if wind else 0
    def beat(m,*a):return pulse(*a) if m==k else 0
    paw=gate(.796,.73,.41)
    load=gate(1.644,1.18,.346)
    shovel=gate(2.069,.355,.69)
    droop=gate(3.894,1.19,1.57)
    rush=beat('rush',.54,.52,.451)
    stride=1 if k=='run' else .72 if k=='walk' else rush
    rise=beat('smash',.286,.264,.151)
    slam=beat('smash',.477,.146,.489)
    coil=beat('swipe',.218,.202,.171)
    gore=beat('swipe',.406,.187,.459)
    recoil=beat('flinch',.241,.224,.592)
    down=K.seg(t,0,.319)*(1-K.seg(t,.659,1)) if k=='topple' else 0
    fall=down+(K.seg(t,0,.35) if k=='dead' else 0)
    roar=beat('roar',.423,.392,.534)
    f=t*tau*(5 if k=='rush' else 1)
    live=1-fall
    sway=sin(f)*live
    low=.13*paw+.286*load+.29*droop+.351*slam+.428*fall+.137*gore
    high=.434*rise+.24*roar+.283*shovel+.063*sway+.19*recoil
    slide=.165*paw+.12*load-.283*shovel+.251*coil-.273*gore+.153*recoil
    tilt=side*gate(1.61,1.38,.458)
    p={B:V((.148*fall+.048*sway+.075*tilt,slide,high-low+.082*stride*cos(f*2))),
       R:V((.093*sway+.13*fall,-slide*.36,.043*sway-.266*fall-.113*rise-.11*shovel-.066*stride*cos(2*f)))}
    p[C]=[(X,2.3*sway+9*load-24*shovel+8*droop+7*slam-14*rise+6*coil-10*gore-27*roar-12*recoil+6*fall+3*rush),
          (Z,2*sway+13*coil-14*gore+9*fall+8*recoil-5*tilt),
          (Y,1.8*live*sin(f*2)+17*tilt-6*side*shovel+7*coil-8*gore+5*roar-16*fall)]
    p['Beard']=[(X,-5*sway-19*load+27*gate(2.31,.45,.573)-17*droop-18*slam+17*rise-8*stride-14*fall),
                (Y,3*sway-9*tilt-6*fall)]
    p['Lip']=[(X,2+1.5*sway+15*shovel+8*droop+14*gore+32*roar+11*rise+9*fall)]
    p[T]=[(Z,14*live*sin(f-.9)+13*stride*sin(f-1.16)+13*tilt+13*coil+11*fall),
          (X,4+3*sway+15*stride+19*paw+17*load+23*gate(2.374,.548,.729)+13*rise+11*roar+8*fall)]
    for s,l in sides:
        p['Ear'+l]=[(Y,s*(6*sin(f*2+s)*live+13*load-19*shovel+14*droop-19*roar+17*fall)),
                   (Z,s*(4*sway+16*load+26*stride-7*shovel+11*recoil))]
        for j in [0,1]:
            phase=(f/tau+(.5 if s*(-1)**j>0 else 0))%1
            step=stride*(4*abs(phase-.5)-1)
            lift=stride*max(0,sin(phase*tau))**2
            scrape=paw if s==side and not j else 0
            plant=0 if j else .648*rise+.247*shovel+.178*coil+.316*scrape
            p['Toe'+l+str(j)]=V((s*(.13*plant+.116*fall),.58*step-.364*plant-.31*scrape,.353*lift+plant))
            p['Knee'+l+str(j)]=V((s*(.14*low+.181*fall),.39*step-.4*plant+.35*slide+(.31 if j else -.39)*fall,
                 (.29*high-.4*low)*(1-j)+.24*lift+.51*plant-.196*fall*j))
            p['Skirt'+l+str(j)]=[(X,3*sway+9*stride+15*gate(2.334+.14*j,.46,.76)+6*rise+10*gore-4*load+7*fall),
               (Y,-s*(2+2.2*sway+6*stride+9*gate(2.211+.19*j,.33,.66)+5*slam+13*fall))]
    return p

def apply(pbs,k,t):
    for name,val in pose(k,t).items():
        b=pbs[name]
        if name in (B,R) or name.startswith(('Knee','Toe')):b.location=K.REST[name].transposed()@val
        else:b.rotation_quaternion=K.qw(name,*val)
def key(k,length):
    rig=K.state['rig'];pbs=rig.pose.bones
    act=bpy.data.actions.new(k)
    rig.animation_data_create();rig.animation_data.action=act
    n=round(30*length)
    for f in range(n+1):
        apply(pbs,k,f/n)
        for b in pbs:
            if b.name!=H:b.keyframe_insert('location' if b.name in (B,R) or b.name.startswith(('Knee','Toe')) else 'rotation_quaternion',frame=f+1)
    act.use_fake_user=True
    track=rig.animation_data.nla_tracks.new();track.name=k
    track.strips.new(k,1,act);rig.animation_data.action=None

for name,length in dict(idle=3.25,walk=.53333,run=.46667,swipe=1.4,smash=2,rush=3.25,
                        roar=1.75,flinch=1.42,topple=3,dead=4.5,cloudgate=5.5,westgate=5.5).items():
    key(name,length)
K.export(str(Path(__file__).resolve().parents[2]/'assets/monsters/CloudYak.glb'))
