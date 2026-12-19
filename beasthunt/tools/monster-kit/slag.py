"""CinderSpine. The walking kiln. Head faces -Y (game +Z). Height 6.17, sole .024.
BRK_head horns, BRK_arms shoulder spurs, BRK_tail four stake tips.
caldera (5.45s) vents at 1.75, tail at 2.60; vent omits the split.
Other tracks: idle, walk, run, swipe, smash, rush, roar, flinch, topple, dead.
Paired radiators root on opposite sides of the midline. The tip of the
tail carries a splitting wedge; after it breaks the furnace vents early.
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
H,B,C,N,J,T,U,W='Hips','Ribs','Neck','Skull','Jaw','Tail','Flex','Wedge'
K.bone(H,(0,0,2.34),(0,1.83,2.31))
K.bone(B,(0,.53,2.14),(0,-1.53,1.89),H)
K.bone(C,(0,-1.49,1.91),(0,-2.75,1.61),B)
K.bone(N,(0,-2.75,1.61),(0,-4.02,1.29),C)
K.bone(J,(0,-3,1.36),(0,-4,1.12),N)
K.bone(T,(0,1.76,2.24),(0,3.16,1.86),H)
K.bone(U,(0,3.16,1.86),(0,4.44,1.71),T)
K.bone(W,(0,4.44,1.71),(0,5.67,1.74),U)
for s,l in sides:
    for rear,a,b,c,d in [
        (False,(1.06,-1.43,1.88),(1.06,-.91,1.14),(1.06,-1.56,.401),(1.06,-1.98,.13)),
        (True,(1.14,1.23,2.51),(1.14,.621,1.44),(1.14,1.391,.46),(1.14,.87,.17))]:
        r='Rear' if rear else 'Front'
        for i,(u,v) in enumerate([(a,b),(b,c),(c,d)]):
            K.bone(r+l+str(i),(s*u[0],*u[1:]),(s*v[0],*v[1:]),r+l+str(i-1) if i else H if rear else B)

# Surface painter. Each ring can have a different frame, pigment and weight.
def rgb(h):
    if not isinstance(h,str):
        return h
    return V(tuple((v/255)**2.2 for v in bytes.fromhex(h)))

def mix(a,b,t):
    return rgb(a).lerp(rgb(b),max(0,min(1,t)))

scales=K.material('Cinders',(1,1,1),(.008,.004,.014),1,rough=.63)
metal=K.material('Basalt',(1,1,1),(.033,.008,.002),1,rough=.38,metal=.45)
hot=K.material('Melt',(1,1,1),(.7,.061,.006),.57,rough=.19,metal=.18)
eye=K.material('Glass',(1,1,1),rough=.17)
flesh=K.material('Ember',(1,1,1),(.11,.008,.005),.55,rough=.43)
skin='CinderSpine'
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
        arm=bpy.data.armatures.new('CinderSpineRig')
        rig=bpy.data.objects.new('CinderSpineRig',arm)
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

ink,deep,stone,ash,ice='110f23','282138','3e425e','677490','a1c2c7'
rust,red,fire,gold,bone='713143','cc4222','ff7015','ffca53','ffedbb'
hide,shell,glow,spark=(skin,scales),(skin,metal),(skin,hot),(skin,flesh)
def oval(b,xyz,size,c,key=hide,n=12):
    x,y,z=xyz
    a,d,h=size
    form(b,[(x,y,z+h*sin(t),a*cos(t),d*cos(t),c) for t in [-1.51,-.87,0,.87,1.51]],n,key,'z')

back=[(-3.21,1.5,.33,.35),(-2.71,1.58,.46,.496),(-2.27,1.67,.546,.631),
      (-1.82,1.74,.812,.821),(-1.375,1.86,1.057,1.132),(-.88,1.942,1.192,1.368),
      (-.29,2.035,1.25,1.558),(.34,2.175,1.338,1.657),(.976,2.271,1.295,1.703),
      (1.47,2.341,1.188,1.556),(1.917,2.331,1.005,1.244),(2.427,2.152,.791,.908),
      (2.96,1.963,.602,.647),(3.44,1.772,.441,.473),(3.976,1.695,.342,.369),
      (4.47,1.707,.283,.281),(4.86,1.711,.319,.277),(5.282,1.738,.351,.328),
      (5.623,1.773,.234,.242),(5.94,1.829,.021,.037)]
ws=[C,C,C,blend(C,B,.61),B,B,B,blend(B,H,.48),H,H,blend(H,T,.23),T,blend(T,U,.21),U,U,blend(U,W,.62),W,W,W,W]
# Lateral cooling bands fade into oxide under the gut.
def stripe(i,a,p,c):
    z=sin(a)
    band=cos(2.97*i+1.61*sin(5*z))
    if z<-.35:return mix(deep,'c48357',-1.38*z-.42)
    if abs(z-.22-.11*sin(i*2.2))<.106:return rust if i%2 else fire
    return mix(mix('24233b','495071',.61+band*.5),ink,max(0,z)**2)
form(ws,[(0,y,z,w,h,stone) for y,z,w,h in back],40,tint=stripe)
# Hooked cropping beak and independently hinged throat.
form(N,[(0,-2.657,1.66,.403,.385,stone),(0,-2.901,1.711,.593,.517,deep),
    (0,-3.142,1.66,.714,.593,ash),(0,-3.413,1.568,.635,.478,stone),
    (0,-3.618,1.506,.531,.323,deep),(0,-3.892,1.446,.423,.278,stone),
    (0,-4.082,1.414,.394,.233,ash),(0,-4.163,1.354,.222,.144,deep)],18)
form(N,[(0,-3.853,1.389,.424,.226,ink),(0,-3.932,1.405,.472,.257,rust),
    (0,-4.119,1.342,.438,.219,'ec9959'),(0,-4.286,1.277,.296,.185,bone),
    (0,-4.312,1.137,.167,.129,'e2a65f'),(0,-4.289,1.053,.036,.077,deep)],14,shell)
form(J,[(0,-2.941,1.283,.388,.233,deep),(0,-3.138,1.214,.534,.291,stone),
    (0,-3.414,1.135,.548,.238,ash),(0,-3.642,1.086,.451,.165,stone),
    (0,-3.976,1.023,.346,.149,'c57c55'),(0,-4.178,1.059,.221,.092,bone)],14)
form(J,[(0,-3.103,1.296,.514,.171,ink),(0,-3.453,1.227,.528,.111,rust),
    (0,-3.711,1.19,.455,.063,'bb3344'),(0,-4.101,1.134,.35,.054,ink)],14,spark)
flow(N,[(0,-2.683,1.922,.188,.16,deep),(0,-3.141,2.217,.24,.171,ash),
      (0,-3.474,2.015,.216,.15,stone),(0,-3.664,1.849,.17,.107,red),
      (0,-3.918,1.702,.094,.078,gold),(0,-4.087,1.586,.019,.021,fire)],9,shell)
# Hollow-looking clinker fins: a stepped rim around a sunken hot panel,
# a high ridge on the exposed side, smaller windows on the inboard face.
for j in range(2,15):
    s=(-1)**j
    y,z,w,h=back[j]
    u=.193*w*s
    b='Sail'+str(j)
    x=z+h-.187
    a=[.623,.942,1.219,1.61,1.987,2.264,2.333,2.129,1.82,1.435,1.127,.816,.601][j-2]
    K.bone(b,(u,y,x),(u+s*a*.36,y+.24*a,x+a),[C,B,B,B,B,H,H,H,H,T,T,U,U][j-2])
    q=.27+.069*cos(1.31*j)+.116*abs(j-8)/6
    rake=.141+.067*(j-7)-(.161 if j==6 else .051 if j==5 else 0)
    def fin(i,row,t):
        f,d,r,c=row
        # Diamond section with a central keel and two recessed bands.
        p=cos(t)
        co=sin(t)
        out=(.51+.63*abs(co)**4)*co
        dist=.172+.053*a
        k=abs(p)
        col=mix(c,ink,k**5*.82)
        if i in [2,3,4,6] and k<.9:col=mix(c,red,.69*abs(co))
        return (u+s*(a*q*f+dist*r*out),y+a*(d+.47*rake*f+p*r*.248),x+a*f),col
    weave(shell,b,[(-.14,-.01,.34,ink),(.112,-.018,.432,deep),(.218,-.018,.519,'a45636'),
          (.27,-.018,.588,ink),(.491,-.011,.833,deep),(.718,.017,.956,ash),
          (.79,.104,.706,'27132c'),(.934,.251,.32,'dd8957'),(1.031,.347,.036,bone)],16,fin)
    # Veins follow the broad faces and meet underneath the burnt edge.
    for side in [-1,1]:
        for g in [-1,0,1]:
            path=[]
            for i,f,d,r,col in [(1,.112,-.018,.432,red),(2,.218,-.018,.519,fire),
                    (4,.491,-.011,.833,gold),(5,.718,.017,.956,'fff9ac'),(6,.79,.104,.706,fire),(7,.934,.251,.32,red)]:
                if g and i==7:break
                t=pi*.5+g*(.285+.498*f+.081*sin(j+i))
                pt,c=fin(i,(f,d,r,col),t*side)
                wr=(.011 if i in (1,7) or (i==6 and g) else .024+.018*a)*(1 if g==0 else .668)
                path.append((*pt,wr,wr*.74,col))
            flow(b,path,5,glow,Y)
for s,l in sides:
    def mirror(rows):
        return [(s*x,*r) for x,*r in rows]
    def line(b,rows,key=shell,axis=Y,n=8): flow(b,mirror(rows),n,key,axis)
    def boot(r,rows):
        a,b,c=[r+l+str(i) for i in range(3)]
        form([a,a,a,blend(a,b,.5),b,b,blend(b,c,.52),c,c,c],mirror(rows),16,hide,'z')
    boot('Front',[(.868,-1.295,2.607,.311,.321,stone),(.923,-1.363,2.251,.573,.632,ash),
        (1.071,-1.321,1.72,.573,.659,stone),(1.14,-1.032,1.162,.437,.49,deep),
        (1.137,-1.172,.936,.489,.499,ash),(1.091,-1.437,.644,.381,.42,stone),
        (1.06,-1.56,.401,.39,.405,stone),(1.065,-1.631,.296,.452,.483,stone),
        (1.07,-1.723,.106,.492,.541,deep),(1.07,-1.723,.024,.439,.502,ink)])
    boot('Rear',[(.891,1.348,3.32,.376,.45,stone),(.985,1.325,2.922,.671,.797,ash),
        (1.148,1.041,2.189,.767,.856,stone),(1.194,.756,1.487,.61,.687,stone),
        (1.169,1.068,1.122,.567,.601,deep),(1.154,1.407,.799,.442,.457,stone),
        (1.14,1.391,.46,.387,.432,stone),(1.14,1.316,.357,.518,.541,ash),
        (1.14,1.244,.084,.589,.661,stone),(1.14,1.244,.024,.538,.614,ink)])
    def pad(b,pos,size,c,key=hide,n=10):oval(b,(s*pos[0],*pos[1:]),size,c,key,n)
    pad(N,(.548,-3.433,1.732),(.185,.223,.213),ink,shell)
    pad(N,(.596,-3.51,1.725),(.139,.167,.123),'ffb21e',glow)
    pad(N,(.687,-3.607,1.734),(.035,.034,.102),ink,(skin,eye),8)
    pad(N,(.689,-3.63,1.791),(.027,.029,.024),bone,glow,7)
    pad(N,(.382,-3.805,1.542),(.065,.12,.074),ink)
    line(N,[(.224,-3.766,1.689,.088,.098,ash),(.541,-3.594,1.816,.171,.114,deep),
            (.716,-3.319,1.988,.222,.16,ash),(.839,-3.014,2.105,.187,.126,ice),
            (.962,-2.79,2.123,.02,.02,deep)],shell,Z)
    line(N,[(.318,-3.701,1.446,.086,.094,stone),(.638,-3.513,1.494,.179,.131,ash),
          (.749,-3.212,1.533,.232,.207,deep),(.897,-2.854,1.373,.141,.118,rust),
          (1.093,-2.614,1.252,.013,.015,gold)],shell,Z)
    for j in range(3):
        line(J,[(.339-j*.065,-3.23-j*.191,1.206,.161,.131,deep),
              (.501-j*.082,-3.132-j*.191,1.018,.112,.142,rust),
              (.61-j*.099,-2.94-j*.238,.814+j*.042,.031,.02,'d48454')],shell,X)
    for j in range(4):
        y=-3.713+j*.137
        line(N,[(.365+j*.036,y,1.36,.084,.08,'bd8c69'),(.397+j*.042,y,1.249,.059,.069,bone),
                (.409+j*.038,y+.031,1.129,.012,.009,ash)],shell,X,6)
    # Flared horns are glassy at the tips, rough at the break.
    def spur(b,id,rows):
        a,d=rows[:2]
        line(b,[a,d,(*d[:3],d[3]*.66,d[4]*.7,'b45942')],('BRK_'+id+'_stub'+l,metal))
        mid=tuple((i*.39+j*.61) for i,j in zip(a[:5],d[:5]))
        line(b,[(*mid,deep),d,*rows[2:]],('BRK_'+id+'_tip'+l,metal))
        line(b,[(x,y-w*.88,z,w*.161,h*.191,c) for x,y,z,w,h,c in [d,*rows[2:]]],('BRK_'+id+'_tip'+l,hot),Y,6)
    spur(N,'head',[(.253,-3.191,1.959,.241,.23,deep),(.571,-3.069,2.17,.223,.214,rust),
      (.783,-3.033,2.317,.246,.191,ink),(.946,-2.948,2.481,.191,.142,red),
      (1.172,-2.722,2.713,.119,.098,'f99e48'),(1.263,-2.432,2.924,.014,.014,bone)])
    arm='Front'+l+'0'
    spur(arm,'arms',[(1.061,-1.39,1.947,.453,.447,stone),(1.669,-1.369,2.032,.416,.397,rust),
       (1.913,-1.311,2.231,.462,.417,deep),(2.237,-1.228,2.559,.406,.314,ash),
       (2.388,-1.109,2.751,.24,.19,ink),(2.762,-.746,2.926,.014,.014,fire)])
    for j in range(2):
        y=4.829+j*.566
        spur(W,'tail',[(.131,y,1.726,.177,.183,deep),(.346,y+.066,1.759,.194,.192,rust),
           (.493,y+.109,1.858-j*.117,.213,.182,ink),(.869,y+.227,2.084-j*.554,.17,.111,ash),
           (1.235-.11*j,y+.337,2.302-j*.951,.102,.097,red),
           (1.591-.162*j,y+.617,2.675-j*1.541,.014,.021,bone)])
    # Directional osteoderms, interlocking down the folds of the neck,
    # shoulders and sacrum. Shorter spurs continue along the caudal ridge.
    for j in range(1,16):
        y,z,w,h=back[j]
        for k in range(4 if j<12 else 2):
            a=1.18-.341*k-.107*sin(j*4.2)
            d=V((cos(a),0,sin(a)))
            o=V((d.x*w,y+k*.073,d.z*h+z))
            r=(.134+.087*w)*(1 if k!=0 else 1.31)
            tip=(ice if j%3 else 'e17139') if k<2 else ash
            line(ws[j],[(*(o-d*r*.86),r,r*.77,ink),(*(o-d*r*.21),r*1.24,r,deep),
                (*(o+d*r*.432+Y*r*.39),r,r*.71,stone),
                (*(o+d*r*.84+Y*r*1.69),.016,.013,tip)],shell,Y,7)
    for j in range(3):
        y=1.927-j*.453
        x=1.418+j*.179
        line('Rear'+l+'0',[(x-.41,y-.341,2.398,.331,.279,deep),(x-.226,y-.231,2.806,.396,.314,stone),
             (x+.116,y-.114,3.114-j*.124,.298,.199,ash),
             (x+.443,y+.209,3.366-j*.209,.022,.014,'e49957')])
        for r,yy,xx,zz in [('Rear',.54,1.521,1.616),('Front',-1.589,1.364,1.846)]:
            line(r+l+'0',[(xx-.231,yy+.221*j,zz+.415,.196,.24,ink),
                (xx,yy+.191*j,zz+.129,.216,.261,stone),
                (xx+.153,yy+.242*j,zz-.091,.183,.24,ash),
                (xx+.149,yy+.339*j,zz-.312,.018,.019,deep)])
    for r,x,y,q in [('Rear',1.14,1.266,1),('Front',1.06,-1.641,.85)]:
        b=r+l+'2'
        for j in [-1,0,1]:
            u=x+.343*j*q
            line(b,[(u,y-.154,.28,.214*q,.151,deep),(u,y-.36*q,.296,.204*q,.213,stone),
                (u+.041*j,y-.554*q,.214,.197*q,.173,rust),
                (u+.062*j,y-.672*q,.156,.173*q,.129,'d89b65'),
                (u+.096*j,y-.849*q+.077*abs(j),.079,.091*q,.047,bone)],shell,X,9)
            line(r+l+'1',[(x+.213*j,y+.17,.472,.126,.092,stone),
                 (x+.341*j,y+.244,.672,.164,.114,ash),
                 (x+.353*j,y+.326,.916,.149,.142,stone),
                 (x+.231*j,y+.364,1.127,.092,.06,deep)],hide,X,7)
    # Chains of overlapping heels on the outside of the load-bearing limb.
    for r,x,y,z in [('Rear',1.806,1.051,2.354),('Front',1.567,-1.291,1.791)]:
        b=r+l+'0'
        for i in range(4):
            h=z+.396-.201*i
            v=x-.071*abs(i-1.37)
            line(b,[(v-.341,y-.161,h+.068,.256,.171,ink),(v-.082,y-.071,h,.411,.217,deep),
                (v+.092,y+.036,h-.044,.366,.173,ash),
                (v+.207,y+.319,h-.119,.179,.114,'bf7959' if i==1 else stone),
                (v+.277,y+.489,h-.14,.018,.013,deep)],shell,Y,9)
        for i in [-1,0,1]:
            line(b,[(x-.362,y+.312*i-.136,z+.287,.18,.151,rust),
                 (x-.061,y+.311*i-.201,z-.162,.114,.129,deep),
                 (x-.197,y+.183*i-(.444 if r=='Rear' else -.208),z-.619,.117,.154,stone),
                 (x-.278,y+.151*i-(.446 if r=='Rear' else -.257),z-.823,.052,.071,ash)],hide,Y)
    for r,x,y in [('Rear',1.14,1.247),('Front',1.06,-1.677)]:
        for i in [-1,0,1]:
            line(r+l+'2',[(x+.209*i,y-.14,.278,.142,.104,ink),
               (x+.258*i,y-.317,.421,.163,.116,stone),
               (x+.276*i,y-.458,.392,.141,.086,ash),
               (x+.319*i,y-.575,.346,.076,.026,deep)],shell,X,7)
for name in dict.fromkeys(k[0] for k in batch):mesh(name)

def pose(k,t):
    from math import atan2,acos,hypot,radians,degrees
    def pulse(x,c,l,r):return K.seg(x,c-l,c)*(1-K.seg(x,c,c+r))
    def beat(name,c,l,r):return pulse(t,c,l,r) if k==name else 0
    def furnace(delay=0):
        if k not in ('caldera','vent'):return (0,)*6
        u=t*5.45-delay
        split=k=='caldera'
        return (pulse(u,.59,.581,.597),pulse(u,1.287,.702,.443),pulse(u,1.761,.364,.615),
             pulse(u,2.278,.552,.289)*split,pulse(u,2.586,.233,.655)*split,
             pulse(u,3.677 if split else 2.719,1.068,1.768 if split else 2.729))
    sink,throw,land,raiseTail,crack,wilt=furnace()
    cry=beat('roar',.41,.383,.511)
    hit=beat('flinch',.21,.19,.711)
    fall=K.seg(t,.018,.279)*(1 if k=='dead' else 1-K.seg(t,.636,.98)) if k in ('topple','dead') else 0
    bite=beat('swipe',.389,.144,.337)
    rear=beat('swipe',.231,.208,.149)+beat('smash',.282,.265,.16)
    slam=beat('smash',.456,.161,.47)
    dash=K.seg(t,.179,.302)*(1-K.seg(t,.644,.846)) if k=='rush' else 0
    run=1 if k=='run' else .62 if k=='walk' else dash
    f=tau*t*(4 if k=='rush' else 1)
    breath=sin(f)*(k=='idle')
    drop=.032*(1-cos(f))*(k=='idle')+.247*sink+.153*land+.111*raiseTail+.176*crack+.159*wilt+.046*cry+.071*hit+.42*fall+.112*bite+.151*slam+run*(.102-.054*cos(2*f))
    pitch=1.31*breath+4*sink-11*throw+3*land-4*raiseTail+4*crack+3*wilt-6*cry-5*hit+1*fall+5*bite-12*rear+5*slam+run*2*cos(2*f)
    neck=2.1*breath+7*sink-21*throw+8*land+8*raiseTail+7*crack+7*wilt-22*cry-18*hit+8*fall+6*bite-8*rear+9*slam+run*(4-4*cos(2*f))
    nod=-3*breath-7*sink-4*throw-7*land-9*raiseTail-11*crack-4*wilt-11*cry+9*hit-7*fall-4*bite+18*rear-8*slam-4*run
    yaw=6*breath-4*sink+3*wilt+18*hit+34*fall+17*rear-17*bite+run*3*sin(f)
    gape=2+2*breath+24*throw+10*land+4*crack+8*wilt+26*cry+14*hit+27*rear-2*slam+4*run
    p={'root':(0,0,-drop),B:[(X,pitch)],C:[(X,neck),(Z,yaw*.31)],
        N:[(X,nod),(Z,yaw),(Y,-27*fall+9*hit-8*sink+4*bite)],J:[(X,gape)]}
    # Impact travels along the vertebrae; opposing rows open like bellows.
    for j in range(2,15):
        a,b,c,d,e,h=furnace(.026*(j-7))
        p['Sail'+str(j)]=[(Y,(-1)**j*(3*breath-5*a+24*b-5*c+13*d-4*e+9*h+21*cry+7*hit+15*fall+12*rear-6*slam+run*6*sin(f-j*.39))),
            (X,-2*breath+5*a-9*b+8*c-8*d+7*e+8*h-7*cry+7*fall+run*3*cos(f-j*.56))]
    a,b,c,_,_,h=furnace(.081)
    # Lead the distal recoil just enough for the lowest spike to plant
    # on the split tick, not after the fragments have started rolling.
    _,_,_,d,e,_=furnace(-.005)
    idle=k=='idle'
    p[T]=[(X,2*breath+4*sink+6*throw+1*land+24*raiseTail-11.34*crack-4*wilt+9*cry+6*hit-6*fall+8*slam+run*4),
          (Z,7*breath+5*hit-16*fall+run*7*sin(f-.711))]
    p[U]=[(X,2*sin(f-.67)*idle+5*b-6*c+13*d-4*e+4*h+6*cry+5*hit+7*fall),
          (Z,5*sin(f-.72)*idle-18*fall+run*6*sin(f-1.3))]
    p[W]=[(X,6*sin(f-1.27)*idle+7*b-7*c+13*d+12*crack+3*h+7*cry+14*fall),
          (Y,6*breath+14*raiseTail-9*crack+5*run*sin(f-1.57))]
    # Two-link sagittal IK. Hold the sole horizontal through the scoop,
    # the pitch of the chest, planted half-cycles and the tail strike.
    for s,l in sides:
        for r,side in [('Front',s),('Rear',-s)]:
            front=r=='Front'
            x,y,z=[r+l+str(i) for i in range(3)]
            hip,knee,_=K.B[x]
            foot=K.B[y][1]
            pitch0=pitch if front else 0
            u=radians(pitch0)
            axis=K.B[B][0]
            v=hip-axis
            hy=axis.y+cos(u)*v.y-sin(u)*v.z
            hz=axis.z+sin(u)*v.y+cos(u)*v.z-drop
            lift=run*max(0,side*sin(f))**2
            fy=foot.y+side*.481*run*cos(f)
            fz=foot.z+.41*lift
            if front:
                fy-=.26*throw+.24*rear
                fz+=.916*throw+.774*rear+.233*raiseTail+.143*cry+.17*hit
            l1,l2=(knee-hip).length,(foot-knee).length
            d=min(l1+l2,hypot(fy-hy,fz-hz))
            def angle(v):return atan2(v.y,-v.z)
            def bend(a,b):return acos(min(1,max(-1,(a*a+d*d-b*b)/(2*a*d))))*(1 if front else -1)
            alpha=atan2(fy-hy,hz-fz)
            thigh=degrees(alpha+bend(l1,l2)-angle(knee-hip))
            shin=degrees(alpha-bend(l2,l1)-angle(foot-knee))
            p[x]=[(X,thigh-pitch0)]
            p[y]=[(X,shin-thigh)]
            p[z]=[(X,-shin-12*lift-(18*throw+12*rear if front else 0))]
    return p

for name,length in dict(idle=3,walk=1.26,run=.84,swipe=1.52,smash=2,rush=3.25,
                        roar=1.75,flinch=1.5,topple=3,dead=4.6,caldera=5.45,vent=5.45).items():
    K.key_action(name,length,lambda t:pose(name,t))
K.export(str(Path(__file__).resolve().parents[2]/'assets/monsters/CinderSpine.glb'))
