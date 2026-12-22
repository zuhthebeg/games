"""AshFrill / Q68 • volcanic agamid. Run with bpy alongside kit.py.
Forward -Y, soles at .02. Fan halves furl against the flanks;
bone sockets sit behind the jaw hinge. Break slots: nasal spur, both
frill webs and the tail radiator. Sunshade: brace / flare / cool.
Uses gulper.py's batched vertex colours and weighted section helpers.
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
H,B,C,J,R,T='Hips','Breast','Cranium','Chin','Sacrum','Whip'
K.bone(H,(0,0,1),(0,0,2))
K.bone(B,(0,.18,1.38),(0,-1.36,2.05),H)
K.bone(C,(0,-1.52,2.24),(0,-3.14,2.18),B)
K.bone(J,(0,-1.94,2.08),(0,-3,1.91),C)
K.bone(R,(0,1.27,1.17),(0,2.82,1),H)
K.bone(T,(.28,2.85,1.07),(.99,4.67,1.44),R)
for s,l in sides:
    K.bone('Parasol'+l,(s*.724,-1.74,2.4),(s*2.76,-1.64,2.55),C)
    for j,y in [('Fore',-1),('Hind',1)]:
        K.bone(j+l,(s*1.3,y,1),(s*1.72,y,.21),H)

def rgb(h):
    if not isinstance(h,str):
        return h
    return V(tuple((v/255)**2.2 for v in bytes.fromhex(h)))

def mix(a,b,t):
    return rgb(a).lerp(rgb(b),max(0,min(1,t)))

scales=K.material('Basalt',(1,1,1),rough=.415)
vent=K.material('Caldera',(1,1,1),(1,.082,.006),.39,rough=.32)
hot=K.material('Peridot',(1,1,1),(.28,1,.77),.41,rough=.42)
eye=K.material('Jet',(1,1,1),rough=.15)
satin=K.material('Glaze',(1,1,1),rough=.27,metal=.39)
skin='AshFrill'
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
        arm=bpy.data.armatures.new('AshFrillRig')
        rig=bpy.data.objects.new('AshFrillRig',arm)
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
        obj.modifiers.new('Spine','ARMATURE').object=rig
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

def duo(a,b,t):return {a:1-t,b:t}

coal,ink,iron,fog,pearl='181122','261e37','444257','77728a','ffebc1'
clay,rust,red,orange,honey='563047','9e382e','e24020','fc8529','ffcf58'
jade,foam='18636b','88ffbc'

# Continuous arch: deep hyoid, scooped waist, widening into the thighs.
back=[(0,-2.02,2.19,.58,.51,iron),(0,-1.73,2.21,.73,.72,rust),
 (0,-1.41,2.13,.814,.821,clay),(0,-1.07,1.94,.98,.978,iron),
 (0,-.73,1.76,1.071,1.03,iron),(0,-.38,1.64,1.14,1.036,clay),
 (0,.04,1.55,1.08,1.01,iron),(0,.51,1.45,.95,.885,iron),
 (0,1,1.36,.97,.809,clay),(0,1.36,1.32,.922,.769,iron),
 (0,1.73,1.22,.781,.662,ink),(0,2,1.12,.633,.593,clay),
 (.04,2.33,1.05,.513,.475,iron),(.14,2.64,1.02,.433,.392,iron),
 (.28,2.85,1.07,.411,.352,ink),(.41,3.09,1.13,.345,.313,rust),
 (.56,3.34,1.24,.281,.29,clay)]
weights=[C,duo(C,B,.3),duo(C,B,.61),B,B,duo(B,H,.17),duo(B,H,.41),duo(B,H,.75),
 H,H,duo(H,R,.49),R,R,duo(R,T,.17),duo(R,T,.39),duo(R,T,.81),T]

def coat(i,a,p,c):
    v=sin(a)
    ridge=.23*cos(12*a+i*.72)+.12*sin(17*a-i*.6)
    if v<-.44:return mix(clay,honey,(-v-.34)*(.69+.19*cos(i*3.1)))
    if -.4<v<.3:return mix(ink,orange,.26+.33*sin(i*2.63)+ridge)
    return mix(ink,fog,.36+ridge+.16*cos(i*2.1))

form(weights,back,24,tint=coat)
# Wedge with a projecting lower lip and heavy cheek muscle.
upper=[(-1.68,2.39,.581,.494),(-1.97,2.44,.86,.74),(-2.24,2.49,.948,.718),
 (-2.51,2.446,.88,.629),(-2.81,2.421,.68,.501),(-3.04,2.37,.56,.38),
 (-3.28,2.34,.499,.298),(-3.399,2.28,.417,.229),(-3.442,2.22,.298,.152)]
def snout(i,row,a):
    y,z,w,h=row
    d=sin(a)
    return (w*cos(a),y,z+(h*d if d>=0 else (z-2.04+.036*cos(i))*d)),mix(ink,iron,d+.4)
weave(hide,C,upper,20,snout)
form(J,[(0,-1.87,1.979,.543,.382,iron),(0,-2.16,1.889,.777,.327,clay),
 (0,-2.38,1.831,.792,.293,iron),(0,-2.78,1.849,.565,.212,rust),
 (0,-3.185,1.925,.451,.133,orange),(0,-3.39,1.96,.325,.092,honey)],16)
# Pyramidal nose & recurved caudal wedge
form(C,[(0,-3.08,2.48,.265,.25,clay),(0,-3.145,2.68,.244,.266,iron),
 (0,-3.188,2.777,.199,.212,orange)],key=('BRK_head_stub',satin),axis='z')
form(C,[(0,-3.162,2.676,.245,.245,coal),(0,-3.212,2.944,.213,.192,rust),
 (0,-3.292,3.248,.127,.124,honey),(0,-3.452,3.482,.009,.009,pearl)],
 key=('BRK_head_tip',satin),axis='z')
flow(T,[(.48,3.18,1.17,.296,.31,ink),(.63,3.478,1.29,.269,.288,iron),
 (.71,3.64,1.369,.248,.283,orange)],key=('BRK_tail_stub',satin))
flow(T,[(.63,3.456,1.28,.243,.27,rust),(.906,3.88,1.511,.367,.455,iron),
 (1,4.21,1.777,.309,.489,ink),(.939,4.56,2.189,.202,.279,orange),
 (.62,4.915,2.777,.023,.028,honey)],12,key=('BRK_tail_tip',satin))

for s,l in sides:
    # Folded splayed elbows, opposed knees. Anchor heel edges to the floor.
    for j,e in [('Fore',-1),('Hind',1)]:
        front=e<0
        foot=j+l
        shoulder=B if front else H
        path=[(.6,-.97,1.84,.433,.46),(.95,-.847,1.61,.487,.52),
              (1.42,-.66,1.3,.419,.38),(1.787,-.397,1.106,.326,.321),
              (1.94,-.506,.93,.317,.314),(2.025,-.792,.748,.394,.357),
              (1.973,-1.126,.467,.289,.271),(1.912,-1.39,.267,.258,.184)] if front else [
              (.529,1.32,1.304,.48,.502),(.98,1.15,1.28,.601,.66),
              (1.237,.837,1.11,.623,.542),(1.55,.52,.978,.441,.423),
              (1.773,.381,.834,.396,.368),(1.85,.799,.651,.322,.361),
              (1.776,1.373,.498,.277,.262),(1.74,1.736,.231,.201,.185)]
        flow([shoulder]+[duo(shoulder,foot,a) for a in [.19,.4,.55,.62,.72,.92]]+[foot],
             [(s*x,y,z,w,h,c) for (x,y,z,w,h),c in zip(path,[ink,iron,clay,iron,ink,iron,rust,clay])],12,width=Z)
        x,y=(1.91,-1.34) if front else (1.77,1.69)
        form(foot,[(s*(x+.044),y-.135,.02,.257,.22,coal),(s*(x+.054),y-.156,.086,.387,.343,clay),
             (s*x,y-.093,.244,.331,.296,iron),(s*x,y,.337,.219,.173,ink)],12,axis='z')
    # Separate halves, folding back at the paired hyoid rods.
    rod='Parasol'+l
    form(rod,[(s*.44,-1.704,2.446,.356,.473,coal),(s*.799,-1.719,2.433,.305,.567,rust),
           (s*1.197,-1.698,2.455,.144,.401,orange)],axis='x',key=('BRK_arms_stub'+l,scales))
    def web(a,r,dy=0):
        return (s*(.819+r*cos(a)), -1.718+.031*r*r+dy, 2.439+r*sin(a))
    angles=[1.538,1.208,.811,.466,.119,-.13,-.297]
    radii=[1.964,2.48,2.951,3.21,3.234,2.724,1.894]
    tip='BRK_arms_tip'+l
    for i,(a,r) in enumerate(zip(angles,radii)):
        flow(rod,[(*web(a,u*r,-.054),w,h,c) for u,w,h,c in [
             (.091,.121,.118,ink),(.389,.099,.097,red),(.78,.067,.091,ink),(.943,.092,.091,iron),(1.028,.057,.067,fog),(1.095,.009,.008,pearl)]],
             7,key=(tip,satin),width=Y)
        if i==0:continue
        def panel(j,row,t):
            u,c=row
            b=.5+.5*cos(t)
            v=b*r+(1-b)*radii[i-1]
            c=mix(c,coal,.59*(1-sin(pi*b)))
            return web(b*a+(1-b)*angles[i-1],v*u*(1-.096*sin(b*pi)),.046*sin(t)-.19*sin(pi*b)*u),c
        weave((tip,scales),rod,[(.075,ink),(.28,rust),(.408,orange),(.576,honey),(.684,red),(.703,ink),(.769,rust),(.846,orange),(.887,coal),(1,iron)],20,panel)

# Hood seams have a flame-shaped pupil at each pleat's widest point.
        for u,v,m in [(.55,.148,ink),(.56,.102,orange),(.57,.049,honey)]:
            a0=.5*(a+angles[i-1])
            r0=.454*(r+radii[i-1])
            flow(rod,[(*web(a0,r0*(u+t*v),-.216*u-.043-.026*j),w,.039,c)
                  for t,w,c in [(-1,.018,m),(0,v,m),(.71,v*.5,m),(1,.009,m)]
                  for j in [0 if m==ink else 1 if m==orange else 2]],7,key=(tip,scales if m!=honey else vent),width=V((s*sin(a0),0,-cos(a0))))

# Slit pupils canted forwards, exposed beneath a folded brow plate.
for s,l in sides:
    def socket(i,row,a):
        d,w,h,c=row
        return (s*(.719+.741*d+.635*w*cos(a)), -2.625-.671*d+.741*w*cos(a),
                2.544+h*sin(a)+.299*w*cos(a)),c
    weave(hide,C,[(-.155,.332,.32,clay),(.078,.331,.28,ink),(.141,.258,.216,coal),
          (.152,.237,.19,orange)],16,socket)
    weave(glass,C,[(.126,.233,.196,jade),(.176,.221,.174,jade),(.199,.154,.151,foam),
          (.203,.058,.151,foam),(.214,.041,.146,coal),(.218,.021,.098,coal)],20,socket)
    flow(C,[(s*x,y,z,w,h,c) for x,y,z,w,h,c in [
        (.448,-2.959,2.57,.121,.106,rust),(.645,-2.805,2.736,.146,.123,honey),
        (.832,-2.576,2.876,.194,.14,orange),(.961,-2.337,3.032,.166,.127,iron),
        (1.059,-2.168,3.221,.012,.013,pearl)]],10,key=shine,width=Z)
    for i in range(3):
        flow(C,[(s*x,y+.166*i,z-.074*i,w,h,c) for x,y,z,w,h,c in [
            (.56,-2.773,2.261,.119,.136,coal),(.781,-2.596,2.241,.162,.133,iron),
            (.945,-2.396,2.221,.109,.119,clay),(1.088,-2.249,2.323,.012,.009,honey)]],8,width=Z)
    flow(C,[(s*.282,-3.222,2.364,.108,.126,clay),(s*.381,-3.312,2.434,.095,.081,orange),
       (s*.416,-3.337,2.459,.063,.041,coal)],10,width=X)
    # raised edges of the lips stop at the jaw socket
    flow(J,[(s*x,y,z,w,h,c) for x,y,z,w,h,c in [
        (.546,-2.187,2.041,.097,.09,ink),(.729,-2.446,1.946,.093,.101,orange),
        (.544,-2.813,1.963,.081,.076,honey),(.416,-3.173,1.988,.069,.051,pearl),
        (.199,-3.336,1.997,.047,.039,clay)]],8,width=Z)
    for e,j in [(1,'Hind'),(-1,'Fore')]:
        x,y=(1.91,-1.34) if e<0 else (1.77,1.69)
        for i in range(4):
            a=(i-1.5)*.486+(.407 if e<0 else .983)
            r=1-.141*abs(i-1.42)
            def toe(d):return [s*(x+.031+d*sin(a)*r),y-.069-d*cos(a)*r]
            form(j+l,[( *toe(d),z,w,h,c) for d,z,w,h,c in [
                (.117,.161,.116,.141,iron),(.337,.148,.139,.129,fog),
                (.536,.146,.103,.124,ink),(.642,.132,.118,.108,iron),
                (.698,.157,.081,.088,clay)]],8,axis='x' if a>.83 else 'y')
            flow(j+l,[(*toe(d),z,w,h,c) for d,z,w,h,c in [
                (.636,.142,.082,.079,rust),(.755,.164,.097,.081,honey),
                (.897,.141,.069,.062,pearl),(1,.037,.007,.009,iron)]],7,key=shine,width=Z)
        flow(j+l,[(s*x1,y1*e,z,w,h,c) for x1,y1,z,w,h,c in [
            (1.74,1.06,.631,.18,.14,clay),(2.019,.958,.778,.161,.218,iron),
            (2.258,1.001,.937,.118,.176,ink),(2.483,1.153,1.24,.013,.012,honey)]],
            8,width=Y)
# Pleated throat and inflatable gular fringe.
form(J,[(0,-2.301,1.976,.541,.437,ink),(0,-2.354,1.669,.556,.39,clay),
    (0,-2.298,1.408,.421,.321,red),(0,-2.121,1.217,.147,.221,orange),
    (0,-1.858,1.046,.019,.072,ink)],16,axis='z',tint=lambda i,a,p,c:mix(c,ink,.34+.31*cos(a*8)))
for i in range(3,14):
    x,y,z,w,h,col=back[i]
    d=(.69-.023*i)*(.78 if i%2 else 1)
    flow(weights[i],[(x,y+v*d,z+h+u*d,a,b,c) for u,v,a,b,c in [
          (-.46,-.31,.182,.289,coal),(.18,0,.153,.246,iron),
          (.588,.356,.084,.161,rust),(1,.891,.009,.011,honey)]],8,key=shine,width=X)
    for s,l in sides:
        for j in range(2):
            a=.314+j*.53
            q=V((x+s*w*cos(a),y,z+h*sin(a)))
            u=V((s*cos(a),0,sin(a)))
            b=V((-s*sin(a),0,cos(a)))
            flow(weights[i], [(*(q+u*lift+Y*dy),d*r,f,c) for dy,lift,r,f,c in [
               (-.21,-.091,.4,.093,ink),(-.039,.028,.584,.105,iron),
               (.163,.084,.399,.083,clay if (i+j)%3 else rust),(.419,.188,.014,.011,fog if j else orange)]],7,key=shine,width=b)
for i in range(4):
    flow(T,[(x,y+.191*i,z+.159*i,w,h,c) for x,y,z,w,h,c in [
        (.75,3.685,1.367,.139,.132,coal),(.783,3.76,1.843,.116,.13,red),
        (.68,3.872,2.143,.079,.081,orange),(.411,4.054,2.616,.009,.012,honey)]],
        8,key=('BRK_tail_tip',vent))

# Spurs on the palate, lining and the folded floor of the mouth.
form(C,[(0,-2.064,2.151,.592,.271,coal),(0,-2.364,2.066,.69,.126,coal),
  (0,-2.737,2.079,.497,.133,rust),(0,-3.197,2.069,.398,.098,coal)],12)
form(J,[(0,-2.22,2.061,.563,.18,coal),(0,-2.53,2.011,.606,.139,rust),
    (0,-2.871,1.994,.455,.123,red),(0,-3.259,1.991,.22,.086,orange)],12,key=pith)
for s,l in sides:
    for i in range(5):
        y=-2.618-i*.167
        x=s*(.613-.074*i)
        form(C,[(x,y,2.145,.093,.107,clay),(x,y,2.031,.082,.079,honey),
                (x*.974,y+.035,1.981 if i==0 else 1.927 if i!=3 else 1.891,.009,.008,pearl)],7,key=shine,axis='z')
    for i in range(4):
        a=.451*i-.49
        flow('Parasol'+l,[(s*x,y,z,w,h,c) for x,y,z,w,h,c in [
             (.614,-1.764,2.441+.423*a,.136,.099,coal),(.883,-1.881,2.433+.515*a,.092,.119,iron),
             (1.16,-1.818,2.42+.727*a,.029,.031,honey)]],7,width=Y,key=('BRK_arms_stub'+l,satin))
    for j,e in [('Fore',-1),('Hind',1)]:
        for i in range(3):
            front=e<0
            x,y,z=(1.329+.154*i,-.75+.095*i,1.638-.116*i) if front else (1.199+.132*i,1.056-.19*i,1.704-.156*i)
            flow(duo(B if front else H,j+l,.38+i*.093),[
                 (s*x,y,z-.193,.229,.201,coal),(s*(x+.164),y,z,.226,.162,iron),
                 (s*(x+.304),y+.051,z+.069,.169,.122,rust),
                 (s*(x+.477),y+.197,z+.141,.013,.009,honey)],8,key=shine,width=Y)
    for i in range(3):
        flow(T,[(s*w+x,y+.185*i,z+.136*i,b,h,c) for x,w,y,z,b,h,c in [
         (.861,.132,3.71,1.513,.122,.123,coal),(.88,.337,3.886,1.566,.103,.121,rust),
         (.819,.314,4.145,1.831,.041,.07,orange),(.811,.23,4.33,1.99,.009,.01,ink)]],
         7,key=('BRK_tail_tip',satin),width=Z)
# Amber barring on the calf and triceps. Keep a shadow between plates.
for mat in (scales,satin):
    vs,fs,cs,ws=batch[skin,mat]
    for i,(x,y,z) in enumerate(vs):
        if z<.363 or z>1.641 or abs(x)<1.144 or abs(y)>1.925:continue
        if not any(n in str(ws[i]) for n in ('Fore','Hind')):continue
        stripe=cos(z*18+abs(x)*5-y*3)
        cs[i]=mix(cs[i],rust if stripe>.41 else ink,.45*abs(stripe))

# Notched cut through the spine of the spur and tail.
for name,base,n in [('head',24,12),('tail',18,9)]:
    vs=batch['BRK_'+name+'_stub',satin][0]
    for j in range(n):
        x,y,z=vs[base+j]
        vs[base+j]=(x,y+.049*cos(2*j),z+.061*sin(4*j))
for name in dict.fromkeys(k[0] for k in batch):mesh(name)


def pose(k,t):
    def pulse(key,c,a,b):
        u=t*5.1 if k=='sunshade' else t
        return K.seg(u,c-a,c)*(1-K.seg(u,c,c+b)) if k==key else 0
    def fire(*args):return pulse('sunshade',*args)
    # Two short inhales; stake the forefeet, let the membrane snap past
    # its equilibrium. Head droops while the tail vents the last heat.
    brace=fire(1.19,1.12,.636)
    rise=fire(1.844,.543,.602)
    heat=K.seg(t*5.1,1.56,2)*(1-K.seg(t*5.1,3.08,3.71)) if k=='sunshade' else 0
    cool=fire(3.934,.761,1.15)
    shake=sin((t*5.1-2)*21)*heat
    nip=pulse('swipe',.401,.14,.54)
    draw=pulse('swipe',.246,.24,.17)
    lift=pulse('smash',.293,.26,.162)
    stamp=pulse('smash',.476,.134,.473)
    flinch=pulse('flinch',.26,.24,.684)
    cry=pulse('roar',.513,.41,.45)
    dash=pulse('rush',.48,.461,.519)
    fall=(K.seg(t,0,.29)*(1-K.seg(t,.62,1)) if k=='topple' else K.seg(t,0,.34) if k=='dead' else 0)
    run=1 if k=='run' else .74 if k=='walk' else dash
    phase=t*tau*(5 if k=='rush' else 2 if k=='sunshade' else 1)
    def wave(a):return sin(phase-a)*(1-fall)
    gape=heat+.67*rise+1.16*draw+.91*lift+1.35*cry+.35*cool
    spread=heat+.389*rise+.673*cry+.62*stamp+.34*nip+.31*flinch
    x=.079*wave(0)+.171*draw-.151*nip+.184*flinch+.205*fall
    y=.269*brace-.226*heat-.359*nip+.142*draw+.221*lift+.299*flinch-.196*cool
    z=.068*wave(.69)-.32*brace+.263*rise+.19*heat-.396*cool+.523*lift-.357*stamp+.123*flinch-.505*fall
    p={B:V((x,y,z)),
       C:[(X,1.66*wave(.3)+6*brace-8*rise-4*heat+1.1*shake+10*cool-8*draw+
           4*nip-11*cry-9*lift+8*stamp-6*flinch+6*fall),
          (Z,2.16*wave(.62)+6*draw-6*nip+5*flinch+3*fall),
          (Y,1.86*wave(.13)-5*brace+1.46*shake-6*fall)],
       J:[(X,12.3+1.1*wave(.61)+14*gape+3*shake+3*fall)]}
    for i,b in enumerate([R,T]):
        p[b]=[(Z,(4+i*4+run*6)*wave(.76+1.17*i)+(-1)**i*(9*brace-8*heat+10*lift-6*stamp+12*fall)),
              (X,3.25*wave(1.911+i)+5*brace+5*rise+4*heat-6*cool+3*draw-4*nip-8*fall)]
    for s,l in sides:
        p['Parasol'+l]=[(Z,s*(39+2*wave(.46)+5*brace-38*spread+2.05*shake+4*run-30*fall)),
                         (Y,s*(-7+1.9*wave(.69)+6*heat-7*cool-1*fall))]
        for j,e in [('Fore',-1),('Hind',1)]:
            reach=1 if e<0 else -.37
            dy=e*s*wave(.023)*.416*run+(.114*brace-.137*heat+.112*cool-.128*stamp)*reach
            dz=run*.286*(max(0,s*e*wave(1.595)-.239)/.761)**2
            if e<0:dz+=.532*lift+.105*fire(1.517,.278,.202)
            p[j+l]=V((s*(.16*fall+.13*heat+.099*stamp),dy,dz))
    return p

def apply(pbs,k,t):
    for name,val in pose(k,t).items():
        b=pbs[name]
        if name in (B,) or name.startswith(('Fore','Hind')):b.location=K.REST[name].transposed()@val
        else:b.rotation_quaternion=K.qw(name,*val)
def key(k,length):
    rig=K.state['rig'];pbs=rig.pose.bones
    act=bpy.data.actions.new(k)
    rig.animation_data_create();rig.animation_data.action=act
    n=round(30*length)
    for f in range(n+1):
        apply(pbs,k,f/n)
        for b in pbs:
            if b.name!=H:b.keyframe_insert('location' if b.name in (B,) or b.name.startswith(('Fore','Hind')) else 'rotation_quaternion',frame=f+1)
    act.use_fake_user=True
    track=rig.animation_data.nla_tracks.new();track.name=k
    track.strips.new(k,1,act);rig.animation_data.action=None

for name,length in dict(idle=3.25,walk=.53333,run=.46667,swipe=1.4,smash=2,rush=3.25,
                        roar=1.75,flinch=1.42,topple=3,dead=4.5,sunshade=5.1).items():
    key(name,length)
K.export(str(Path(__file__).resolve().parents[2]/'assets/monsters/AshFrill.glb'))
