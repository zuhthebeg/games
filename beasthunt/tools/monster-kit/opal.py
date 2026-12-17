"""OpalNautilus. Spiral grazer of the crystal grotto. -Y forward, floor z=0.
The shell grows in logarithmic chambers. Hips stay between the planted
arms; the soft collar turns under the shell. The rear mirror, frontal
prism and hooked tips can fracture. Ring painter adapted from jade.py.
"""
from math import exp, pi, tau, sin, cos
from pathlib import Path
import bpy
import bmesh
from mathutils import Vector as V
import kit as K
from kit import X, Y, Z, seg

K.reset(34971)
bpy.data.objects.remove(K.state['mbo'], do_unlink=True)
sides = [(-1,'L'),(1,'R')]
H,B,R,S='Hips','Swivel','Spire','Skull'
K.bone(H,(0,0,1),(0,0,1.3))
K.bone('Piston',(0,2.65,1.31),(0,0,1.31),H)
K.bone(B,(0,0,1.31),(0,0,2.35),'Piston')
K.bone(R,(0,.39,2.44),(0,.39,3.78),B)
K.bone(S,(0,-.78,2.14),(0,-2.1,2.23),B)
for s,n in sides:
    K.bone('Arm'+n,(s*.68,-1,1.99),(s*1.94,-1.8,1.33),S)
    K.bone('Hook'+n,(s*1.94,-1.8,1.33),(s*2.75,-1.7,2.05),'Arm'+n)
    K.bone('Lip'+n,(s*.29,-1.91,1.84),(s*.46,-2.64,1.23),S)
    K.bone('Whisk'+n,(s*.46,-2.64,1.23),(s*.16,-3.28,1.61),'Lip'+n)
    for i,m in enumerate('FA'):
        K.bone('Foot'+m+n,(s*1.28,[-.34,1.18][i],.22),(s*1.79,[-1.06,1.91][i],.16),H)
        K.bone('Curl'+m+n,(s*1.79,[-1.06,1.91][i],.16),(s*2.04,[-1.9,2.64][i],.23),'Foot'+m+n)

# Surface painter. Each ring can have a different frame, pigment and weight.
def rgb(h):
    if not isinstance(h,str):
        return h
    return V(tuple((v/255)**2.2 for v in bytes.fromhex(h)))

def mix(a,b,t):
    return rgb(a).lerp(rgb(b),max(0,min(1,t)))

pelt=K.material('Cuttle',(1,1,1),(.01,.019,.048),1,rough=.83)
metal=K.material('Nacre',(1,1,1),(.012,.033,.044),1,rough=.39,metal=.21)
hot=K.material('Beam',(1,1,1),(.99,.16,.085),.38,rough=.24)
eye=K.material('Obsidian',(1,1,1),rough=.2)
iris=K.material('Amber',(1,1,1),(1,.297,.004),.35,rough=.19)
skin='OpalNautilus'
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
        p.use_smooth=not (name.startswith('BRK_') and 'tip' in name)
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
        # across adjacent coils, cups or membranes.
        arm=bpy.data.armatures.new('ChamberRig')
        rig=bpy.data.objects.new('ChamberRig',arm)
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

def mirror(path,s):
    return [(x*s,*r) for x,*r in path]

# Each growth increment wraps inside the lip of the last turn.
pole=V((0,.29,3.75))
def shell(t,a,scale=1):
    r=1.89*exp(-.171*(t+1.94))
    ray=V((0,cos(t),sin(t)))
    return pole+ray*r*(1+.528*scale*sin(a))+X*(.993*r**.57*scale*cos(a))

def tile(i,t,a):
    # Corrugated septa. The chevron turns back sharply at the keel;
    # raised edges catch light even in the dark cave.
    v=sin(a)
    phase=(i+.98*sin(a)+.78*cos(4*a))%9
    seam=abs(phase-4.5)
    p=shell(t+.046*sin(4*a),a,1+.048*max(0,1-seam/2.6))
    c=mix('21153e','006fa0',max(0,v+.74))
    c=mix(c,'ffebc2',max(0,.38+.49*sin(t*2+v*4)))
    c=mix(c,'700737',max(0,1-(seam-.87)/1.07)*(1.06+.19*v))
    c=mix(c,'392357',max(0,1-(abs(v)-.78)**2*33)*.31)
    if i>156: c=['502050','f9af57','feeec2','235275','191533'][i-157]
    return p,c

weave((skin,metal),R,[11.584-i*.084 for i in range(162)],28,tile)
# Embryonic chamber closes the umbilicus.
form(R,[(x,.29,3.75,w,w,c) for x,w,c in [
    (-.491,.034,'b4eaea'),(-.39,.193,'207e92'),(0,.34,'422553'),
    (.39,.193,'207e92'),(.491,.034,'b4eaea')]],14,(skin,metal),'x')
for s,n in sides:
    # Enamel ridge spiralling down either side.
    spiral=[]
    for j in range(95):
        t=10.38-j*.13
        p=shell(t,0 if s>0 else pi,1.017)
        h=.085*exp(-.126*(t+1.89))
        spiral.append((*p,h,h*1.36,'ffc76d' if j%6 else 'e78948'))
    flow(R,spiral,7,(skin,metal))
    for j in range(8):
        t=3.4-.52*j
        normal=V((0,cos(t),sin(t)))
        tangent=V((0,sin(t),-cos(t)))
        d=normal+X*s*.64
        root=shell(t,pi*.5-s*.52,.95)
        k=(.52+.45*sin(j*.4))*(1-.61*(j==7))
        flow(R,[(*(root+d*r*k+tangent*z*k),w*k,h*k,c) for r,z,w,h,c in [
            (-.11,-.099,.13,.23,'313353'),(.043,.003,.142,.226,'bf6444'),
            (.094,.07,.147,.193,'fee29f'),(.166,.152,.108,.124,'348699'),
            (.285,.364,.064,.087,'3acbd4'),(.401,.567,.007,.007,'baf6ed')]],8,(skin,metal))
form([B,B,B,B,B,S,S,S,S],[
    (0,1.48,1.91,.31,.39,'292046'),(0,1.06,1.91,.85,.82,'3c1f56'),
    (0,.4,1.99,1.15,1.09,'452652'),(0,-.25,2,1.25,1.04,'412557'),
    (0,-.73,2.03,1.31,1.07,'613464'),(0,-1.28,2.16,1.19,1.02,'9a3954'),
    (0,-1.78,2.24,.97,.86,'ad4054'),(0,-2.16,2.14,.77,.61,'631f52'),
    (0,-2.42,2.01,.41,.29,'231839')],20)
form(S,[(0,-1.09,2.85,.74,.32,'553255'),(0,-1.56,2.81,1.2,.55,'ad9db7'),
        (0,-2,2.74,.94,.38,'72c7d0'),(0,-2.48,2.56,.64,.22,'ffdbab'),
        (0,-2.79,2.43,.19,.067,'ffbd74')],14,(skin,metal))
for s,n in sides:
    form(S,mirror([(.85,-1.26,2.27,.29,.21,'291432'),(1.02,-1.67,2.35,.348,.36,'160c24'),
        (1.06,-1.94,2.38,.249,.258,'ee7642'),(1.05,-2.02,2.38,.084,.13,'ffdc66')],s),12,(skin,iris))
    # Two prehensile hooks above the carpet of walking arms.
    arm='Arm'+n
    tip='Hook'+n
    flow([S,arm,arm,arm,blend(arm,tip,.55),tip,tip,tip],mirror([
        (.63,-1.31,1.98,.41,.49,'593159'),(.98,-1.47,1.72,.51,.44,'8b2e59'),
        (1.27,-1.59,1.44,.46,.43,'a53953'),(1.55,-1.71,1.32,.4,.38,'de604a'),
        (1.94,-1.8,1.33,.34,.31,'973653'),(2.32,-1.82,1.49,.3,.29,'671f4c'),
        (2.56,-1.81,1.82,.258,.26,'3c2151'),(2.71,-1.73,2.16,.23,.24,'261741')],s),11,width=Y)
    flow(tip,mirror([(2.61,-1.77,1.87,.187,.215,'ba654c'),(2.72,-1.74,2.23,.272,.218,'f8ba81'),
                       (2.74,-1.74,2.34,.21,.22,'ffeaa2')],s),8,('BRK_arms_stub'+n,metal),Y)
    flow(tip,mirror([(2.69,-1.74,2.16,.233,.227,'7ac1d9'),(2.83,-1.71,2.43,.313,.306,'1596b3'),
        (2.81,-1.83,2.82,.24,.23,'65ede3'),(2.54,-2.14,3.31,.013,.011,'ffefd5')],s),8,
        ('BRK_arms_tip'+n,metal),Y)
    a='Lip'+n
    b='Whisk'+n
    flow([S,a,a,a,blend(a,b,.5),b,b,b,b],mirror([
        (.29,-1.83,1.96,.27,.25,'50294e'),(.32,-2.21,1.87,.31,.29,'912751'),
        (.398,-2.4,1.67,.287,.26,'e9634a'),(.48,-2.55,1.45,.213,.211,'d74947'),
        (.46,-2.64,1.23,.181,.174,'97234f'),(.36,-2.91,1.14,.145,.14,'67245a'),
        (.24,-3.17,1.21,.116,.114,'311f53'),(.16,-3.28,1.48,.091,.085,'6bb7b4'),
        (.18,-3.17,1.72,.022,.021,'f6d78a')],s),9)
    # Foot skin stretches between the still contact patch and the collar.
    for i,m in enumerate('FA'):
        f='Foot'+m+n
        c='Curl'+m+n
        y=[-.34,1.18][i]
        d=2*i-1
        path=[(.48,y-d*.41,1.63,.59,.58,'542148'),(.68,y-d*.27,1.15,.59,.57,'99304c'),
            (.86,y-d*.18,.76,.497,.49,'bc4354'),(1.05,y-d*.094,.46,.439,.409,'b3324f'),
            (1.28,y,.372,.39,.358,'cd4754'),(1.47,y+d*.19,.325,.331,.318,'972051'),
            (1.61,y+d*.47,.269,.269,.266,'77154b'),(1.79,y+d*.73,.223,.218,.217,'542049')]
        path+=([(1.87,2.24,.196,.19,.189,'542054'),(1.8,2.51,.18,.164,.17,'912359'),
            (1.55,2.76,.192,.131,.123,'ad415a'),(1.21,2.91,.282,.105,.103,'cb5658'),
            (.96,2.94,.453,.078,.078,'f8ac75'),(.91,2.81,.667,.014,.013,'ffdbaa')] if i else [
            (2.13,-1.24,.191,.187,.186,'522048'),(2.52,-1.25,.166,.158,.16,'8c2250'),
            (2.85,-1.36,.185,.137,.134,'b53b50'),(3.05,-1.63,.294,.117,.116,'e6614f'),
            (3.04,-1.86,.506,.091,.082,'fa9653'),(2.86,-1.94,.687,.023,.02,'fff198')])
        weights=[B,blend(B,H,.42),blend(B,H,.82),H,blend(H,f,.58),f,f,blend(f,c,.7)]+[c]*6
        def web(j,row,a):
            x,y,z,w,h,color=row
            def centre(j):return V(path[j][:3])
            tangent=(centre(min(13,j+1))-centre(max(0,j-1))).normalized()
            u=tangent.cross(Z).normalized()
            v=u.cross(tangent)
            p=V((x,y,z))+u*w*cos(a)+v*h*sin(a)
            p.x*=s
            p.z=max(0,p.z-.018)
            shade=mix(color,'411533',.57*max(0,-sin(a)))
            if j<10 and sin(a)<-.26:shade=mix(shade,'ffaf6f',.82)
            return p,shade
        weave((skin,pelt),weights,path,12,web)

form(S,[(0,-1.59,3.11,.26,.31,'bc593b'),(0,-2.06,3.06,.345,.296,'ffb767'),
        (0,-2.28,3.03,.27,.24,'ffdd85')],9,('BRK_head_stub',metal))
form(S,[(0,-2.16,3.04,.27,.25,'764553'),(0,-2.41,3.24,.345,.41,'fd5d33'),
        (0,-2.54,3.37,.24,.32,'ffab42'),(0,-2.66,3.42,.056,.087,'ffe58d')],7,('BRK_head_tip',hot))
form(R,[(0,1.44,2.71,.42,.41,'543478'),(0,2,2.67,.419,.4,'c86245'),
        (0,2.27,2.62,.351,.32,'ffc878')],10,('BRK_tail_stub',metal))
form(R,[(0,2.15,2.62,.35,.31,'98214c'),(0,2.46,2.69,.43,.51,'ee5641'),
    (0,2.8,2.83,.328,.37,'ff9842'),(0,3.16,3.05,.03,.058,'fff7a1')],8,('BRK_tail_tip',hot))

# A parrot beak made of two interlocking plates.
form(S,[(0,-2.14,2.01,.255,.24,'34122c'),(0,-2.47,1.966,.224,.211,'24132e'),
    (0,-2.58,1.84,.148,.157,'8b443d'),(0,-2.57,1.65,.018,.021,'ffb976')],10,(skin,eye))
# A flexible ventral mantle behind the walking arms
form([H,H,blend(H,B,.47),B,B],[(0,.29,.295,.39,.51,'242046'),(0,.31,.434,.738,.91,'632457'),
    (0,.34,.867,1.04,1.146,'962e4b'),(0,.28,1.327,1.146,1.309,'57264c'),
    (0,.27,1.882,.92,1.28,'401d48')],16,axis='z')
for s,n in sides:
    # Golden canthus and a wavy horizontal slit.
    flow(S,mirror([(.994,-1.93,2.299,.083,.065,'1e102e'),(1.021,-2.016,2.335,.049,.058,'080820'),
        (1.085,-2.025,2.401,.038,.095,'120921'),(1.138,-2,2.381,.04,.058,'0d0623'),
        (1.233,-1.911,2.45,.02,.036,'12061f')],s),9,(skin,eye),Y)
    flow(S,mirror([(.812,-1.956,2.463,.118,.122,'352248'),(.97,-1.948,2.536,.112,.14,'451e41'),
        (1.236,-1.831,2.668,.133,.143,'c5484a'),(1.405,-1.63,2.781,.094,.093,'e77d51'),
        (1.527,-1.294,2.911,.013,.013,'ffcc78')],s),9,width=Z)
    # Sucker cups follow the same centreline interpolation as the arms.
    a='Arm'+n
    b='Hook'+n
    for j,(x,y,z,r,w) in enumerate([
        (1.21,-1.953,1.516,.143,a),(1.458,-2.02,1.406,.13,a),
        (1.677,-2.083,1.32,.115,blend(a,b,.21)),(1.903,-2.112,1.32,.107,blend(a,b,.53)),
        (2.118,-2.109,1.386,.097,blend(a,b,.82)),(2.315,-2.103,1.49,.082,b),
        (2.473,-2.082,1.65,.064,b)]):
        form(w,[(x*s,y+(d-.38)*r,z,r*h,r*h,c) for d,h,c in [
            (1.41,.74,'832345'),(0,1,'eca26f'),(-.341,.84,'ffe19e'),(-.32,.56,'d67161'),
            (-.19,.37,'74133c')]],8)
    # Small sail fins at the jet siphon.
    for j in range(3):
        flow(B,mirror([(.433+j*.16,1,1.64,.146,.187,'501d4e'),(.595+j*.159,1.59-j*.22,1.61,.21,.213,'9c3259'),
            (.66+j*.192,1.94-j*.169,1.56+j*.13,.156,.141,'f66752'),
            (.722+j*.28,2.23-j*.147,1.49+j*.194,.022,.017,'ffbd65')],s),8)
    for j in range(2):
        flow(R,mirror([(.187,1.712,2.51+j*.29,.239,.236,'2e315a'),
            (.379,2.08,2.4+j*.54,.199,.281,'296580'),(.414,2.421,2.306+j*.814,.159,.196,'eaa251'),
            (.338,2.643,2.215+j*1.02,.099,.116,'ffe69b'),(.231,2.81,2.194+j*1.19,.01,.01,'e47745')],s),8,(skin,metal))
    for j in range(3):
        # Bands of nacre over the hood.
        flow(S,mirror([(.089,-1.35+j*.196,2.94,.147,.239,'312350'),
            (.361+j*.12,-1.53+j*.23,3.2-j*.1,.227,.194,'224469'),
            (.641+j*.18,-1.65+j*.324,3.23-j*.074,.182,.166,'2c909a'),
            (.756+j*.236,-1.431+j*.411,3.528-j*.152,.104,.133,'55dbcf'),
            (.78+j*.317,-1.08+j*.39,3.746-j*.166,.009,.009,'f6f8a6')],s),8,(skin,metal),Y)
    # A ridge above the tasting arm and a dark gill fan below the lip.
    for j in range(3):
        y=-1.04+j*.203
        form(B,mirror([(1.003,y,2.504,.085,.081,'24305a'),
            (1.249,y-.067,2.29,.101,.135,'611944'),
            (1.264-.014*j,y,1.964,.127,.122,'c54b53'),
            (1.16-.026*j,y+.114,1.61,.112,.127,'faa46b'),
            (1.02-.018*j,y+.303,1.491,.037,.034,'4a234a')],s),8,axis='z')
    # The membrane tapers out just before the break seam.
    flow([a,a,blend(a,b,.47),b,b,b],mirror([
        (1.165,-1.503,1.72,.13,.21,'762657'),(1.635,-1.578,1.604,.116,.25,'9c3a58'),
        (1.954,-1.728,1.644,.093,.216,'f67848'),(2.219,-1.794,1.761,.094,.143,'ffcc74'),
        (2.421,-1.792,1.923,.064,.105,'2985a1'),(2.549,-1.797,2.171,.016,.026,'57ffc9')],s),9,(skin,metal),Y)
    flow(S,mirror([(.772,-1.995,2.09,.052,.049,'792758'),(1.016,-1.939,2.117,.041,.074,'ffe698'),
        (1.177,-1.842,2.138,.037,.057,'ff8846'),(1.335,-1.616,2.31,.015,.027,'fab469')],s),8,(skin,metal),Z)
    # Socket and bevel on the two sides of the frontal lens
    flow(S,mirror([(.135,-1.952,3.212,.104,.108,'562055'),(.269,-2.167,3.174,.148,.141,'22385e'),
        (.386,-2.347,3.033,.114,.099,'e99c49'),(.297,-2.578,2.851,.112,.086,'ffe696'),
        (.061,-2.694,2.602,.021,.016,'feb553')],s),9,(skin,metal),Y)
for name in dict.fromkeys(k[0] for k in batch):
    mesh(name)

def pose(k,t):
    def beat(x,c,l,r=None):
        return seg(x,c-l,c)*(1-seg(x,c,c+(r or l)))
    cast=k in ('helix','dimcoil')
    q=t*4.8
    tuck=beat(q,.51,.504,.621) if cast else 0
    load=seg(q,.52,1.211)*(1-seg(q,2.91,3.45)) if cast else 0
    flash=beat(q,1.392,.22,.319) if cast else 0
    end=beat(q,3.121,.261,.472) if cast else 0
    rest=beat(q,3.608,.591,1.175) if cast else 0
    snap=beat(t,.381,.191,.302) if k=='swipe' else 0
    lift=beat(t,.291,.284,.158) if k=='smash' else 0
    slam=beat(t,.46,.16,.352) if k=='smash' else 0
    shock=beat(t,.194,.177,.489) if k=='flinch' else 0
    spill=seg(t,.014,.363)*(1 if k=='dead' else 1-seg(t,.651,.994)) if k in ('dead','topple') else 0
    roar=beat(t,.42,.402,.575) if k=='roar' else 0
    dash=k=='rush'
    step=1 if k=='run' else .63 if k=='walk' else seg(t,.175,.288)*(1-seg(t,.64,.856)) if dash else 0
    phase=tau*(t*5 if dash else t)
    breath=sin(phase)*(k=='idle')
    bob=step*sin(2*phase)
    # Counter-rotate the hydraulic collar. Only the moving girdle rises:
    # the floor pads remain fixed through compression and recoil.
    sink=9*tuck-3*load+3*flash+8*rest+9*spill-2*breath-2*roar+1.8*bob+4*step+5*slam-3*lift
    sweep=0
    if cast:
        if q<1.4:sweep=-54*seg(q,.25,1.4)
        elif q<2.9:sweep=-54+72*(q-1.4)
        else:sweep=54*(1-seg(q,2.9,3.85))
    swivel=sweep+5*breath+6*shock-7*lift+4*step*cos(phase)
    want=5*tuck-2*load+3*flash+7*rest+8*spill-2*breath-6*roar+3*step+7*slam-8*lift+8*snap-9*shock
    pendulum=4*breath+8*tuck-4*load+9*end-5*rest+3*roar+6*slam+3*bob-3*lift+9*spill
    nod=3*breath+8*tuck-4*load+8*flash+6*rest+4*spill-14*roar+6*bob+7*slam-5*lift+16*snap-6*shock
    pitch=13*shock+5*spill+3*step*sin(phase)-6*end
    if k=='dimcoil':
        pendulum+=12*rest+6*end
        nod+=3*rest
    p={'Piston':[(X,sink)],B:[(Y,pitch),(X,want),(Z,swivel),(X,-sink)],
        R:[(X,pendulum),(Y,-.31*pitch)],S:[(X,nod),(Y,-.35*pitch)]}
    for s,n in sides:
        wave=sin(phase-.544+s*.68)*((k=='idle')+step)
        flick=sin(q*6+s*.59)*(load+.69*rest)
        flail=sin(phase-1.04+s*.68)*((k=='idle')+step)
        fan=14*load-26*tuck-26*rest+22*lift-36*slam-44*snap-32*spill+13*roar-13*step
        flare=11*load+12*flash-12*end+13*lift+18*roar-6*rest-6*step-4*spill
        p['Arm'+n]=[(Z,s*(fan+4*wave)),(Y,-s*(flare+4*wave+2*flick)),(X,7*slam+6*snap)]
        p['Hook'+n]=[(Z,s*(9*flail+8*flick-22*rest-32*snap)),(Y,s*(14*load+16*tuck-8*flash+11*flail+43*slam+19*spill-16*lift-19*roar))]
        p['Lip'+n]=[(Z,s*(4*wave+11*load+12*roar+8*rest+8*snap)),(X,-14*tuck-14*rest-22*spill-19*slam-27*snap+6*wave+4*flick)]
        p['Whisk'+n]=[(X,-13*tuck+17*load+14*flash-20*rest+12*flail+12*flick-12*spill-24*slam-9*snap),
                     (Z,s*(6*wave+9*flick+12*rest))]
        for i,m in enumerate('FA'):
            stride=phase+pi*i+s*pi/2
            pad=step*max(0,sin(stride))**2
            p['Foot'+m+n]=[(Z,s*21*cos(stride)*step),(Y,-s*pad*16)]
            curl=sin(stride-.76)*(k=='idle')+sin(5*q+s)*load
            p['Curl'+m+n]=[(Z,s*(7*curl+15*tuck-16*rest+17*spill+9*step)),(X,(2*i-1)*(7*pad+5*load+6*tuck+9*shock))]
    return p

for name,length in dict(idle=3,walk=1.1,run=.74,swipe=1.52,smash=2,rush=3.25,
                        roar=1.75,flinch=1.5,topple=3,dead=4.6,helix=4.8,dimcoil=4.8).items():
    K.key_action(name,length,lambda t:pose(name,t))
K.export(str(Path(__file__).resolve().parents[2]/'assets/monsters/OpalNautilus.glb'))
