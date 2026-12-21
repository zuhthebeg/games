"""ReedDarter Q65. bpy + kit.py. Forward -Y (+Z exported), feet at .02.
Skim: tail primes the charge; four wings scull, the mask spits a fan of
skipping sparks. Break crown, leading sails and final abdominal paddles.
Continuous leg bindings; colour batching adapted from silk.py.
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
H,C,T='Hips','Mask','Fork'
K.bone(H,(0,0,1),(0,0,2))
B='Breast'
K.bone(B,(0,0,1.66),(0,-1,1.66),H)
K.bone(C,(0,-1.12,1.72),(0,-2,1.73),B)
for i in range(4):
    K.bone('Reed'+str(i),(0,.68+i*.89,1.64),(0,1.57+i*.89,1.64),'Reed'+str(i-1) if i else B)
for s,l in sides:
    K.bone('Jaw'+l,(s*.41,-1.92,1.42),(s*.46,-2.63,1.17),C)
    for j in range(2):
        K.bone('Foil'+l+str(j),(s*.63,-.32+j*.72,2.17),(s*2.36,-1.16+j*2.25,2.53),B)
    for j in range(3):
        for joint in ['Knee','Toe']:
            K.bone(joint+l+str(j),(s,-1+j,1),(s*1.32,-1+j,1),H)
def rgb(h):
    if not isinstance(h,str):
        return h
    return V(tuple((v/255)**2.2 for v in bytes.fromhex(h)))

def mix(a,b,t):
    return rgb(a).lerp(rgb(b),max(0,min(1,t)))

scales=K.material('Velvet',(1,1,1),rough=.78)
vent=K.material('Candle',(1,1,1),(1,.28,.01),.66,rough=.32)
hot=K.material('Ion',(1,1,1),(.16,.95,.65),.41,rough=.42)
eye=K.material('Jet',(1,1,1),rough=.15)
satin=K.material('Glaze',(1,1,1),rough=.27,metal=.39)
skin='ReedDarter'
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
        arm=bpy.data.armatures.new('ReedDarterRig')
        rig=bpy.data.objects.new('ReedDarterRig',arm)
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
coal='111127'; oil='16314a'; lake='166478';pool='2ec8b0';ice='beffe1'
brass='cb682d';amber='ffb633'; cream='fff0a6';red='88203a';opal='6952b7'
def colors(i,a,p,c):
    return rgb(c)*(.64+.32*sin(a)+.17*cos(4*a))
def section(b,rows,key=shine,n=16):
    form(b,[(0,*r) for r in rows],n,key,tint=colors)
section(B,[(-1.49,1.74,.29,.26,oil),(-1.16,1.71,.61,.57,lake),(-.99,1.7,.69,.64,coal),
    (-.75,1.71,.86,.8,lake),(-.22,1.7,1.01,.96,pool),(.18,1.69,.99,.94,lake),
    (.62,1.67,.86,.8,oil),(.87,1.63,.56,.47,brass),(1,1.64,.32,.29,coal)])
section(C,[(-2.58,1.63,.27,.15,lake),(-2.44,1.67,.64,.42,pool),(-2.07,1.76,.99,.61,oil),
    (-1.67,1.89,.93,.55,lake),(-1.34,1.81,.62,.47,oil),(-1.17,1.79,.27,.28,coal)])
def iris(i,a,p,c):
    x,y,z=p;x=abs(x)
    # Dark pseudopupil; small facets catch different amounts of skylight
    d=((x-.744)/.24)**2+((z-1.986)/.342)**2
    if y < -2.22 and d<1.3:return mix(coal,red,d*.48)
    lum=.82+.18*cos(11*a+i*pi)
    return mix(c,cream,.48*max(0,z-1.81))*lum

for s,l in sides:
    form(C,[(s*x,y,z,w,h,c) for x,y,z,w,h,c in [
        (.731,-2.483,1.98,.07,.107,coal),(.74,-2.457,1.99,.179,.272,coal),(.74,-2.42,2,.24,.341,brass),(.738,-2.34,2.02,.36,.438,amber),(.75,-2.08,2.04,.495,.597,brass),
        (.79,-1.75,2.08,.52,.65,amber),(.75,-1.46,2.14,.44,.54,amber),(.69,-1.27,2.14,.27,.34,red),(.67,-1.23,2.1,.13,.18,coal)]],24,glass,tint=iris)
    flow('Jaw'+l,[(s*x,y,z,w,h,c) for x,y,z,w,h,c in [
        (.42,-1.91,1.4,.19,.2,lake),(.56,-2.16,1.32,.235,.21,oil),(.49,-2.41,1.18,.16,.17,coal),
        (.28,-2.57,1.1,.099,.11,brass),(.061,-2.66,1.19,.009,.01,cream)]],10,shine,Z)

# Flexure between the paired half tergites at each dark annulus
rows=[];bones=[]
for i in range(8):
    w=[.49,.42,.37,.332,.3,.295,.34,.39][i]
    for y,r,c in [(0,.76,coal),(.052,1,lake),(.26,.95,pool),(.35,.82,oil),(.39,.79,amber),(.43,.71,coal)]:
        u=.84+i*.433+y
        rows.append((u,1.64+.025*(u-1),r*w,r*w*.95,c))
        k=(u-.68)/.89
        m=min(3,int(k+.5))
        blend=K.sm((k-m+.25)*2) if m else 1
        bones.append({'Reed'+str(m):blend,'Reed'+str(m-1):1-blend} if m else 'Reed0')
section(bones,rows,shine,12)
section('Reed3',[(4.12,1.74,.24,.21,coal),(4.32,1.75,.32,.22,brass),(4.45,1.75,.24,.14,amber)],('BRK_tail_stub',satin),10)
for s,l in sides:
    flow('Reed3',[(s*x,y,z,w,h,c) for x,y,z,w,h,c in [
        (.12,4.21,1.74,.099,.09,coal),(.24,4.46,1.75,.2,.21,lake),(.43,4.79,1.79,.28,.228,pool),
        (.36,5.12,1.97,.175,.12,amber),(.141,5.39,2.22,.005,.009,cream)]],10,('BRK_tail_tip',satin))

# Three articulated pairs: mantling forelegs, load-bearing cross and outriggers.
for s,l in sides:
    for j in range(3):
        knee='Knee'+l+str(j); toe='Toe'+l+str(j)
        dy=j-1; y=-.12+.69*dy
        a=V((s*.46,y,1.41)); b=V((s*(1.42+.16*j),dy*1.43-.17,1.4+.16*dy))
        d=V((s*(1.14+.32*j),dy*1.94-.12,.18))
        def limb(p,w,h,c):return (*p,w,h,c)
        flow([B,B,B,{B:.53,knee:.47},knee,knee,knee,knee,knee,{knee:.5,toe:.5},toe,toe],[
            limb(a,.19,.2,coal),limb(a.lerp(b,.21)-Z*.26,.21,.24,oil),limb(a.lerp(b,.34)-Z*.27,.16,.19,coal),
            limb(a.lerp(b,.46)-Z*.16,.18,.21,pool),limb(a.lerp(b,.84),.128,.149,lake),limb(b,.125,.149,coal),
            limb(b.lerp(d,.059)+s*.094*X,.132,.12,amber),limb(b.lerp(d,.18)+s*.13*X,.1,.125,oil),
            limb(b.lerp(d,.38)+s*.13*X,.09,.119,oil),limb(b.lerp(d,.59)+s*.062*X,.063,.105,pool),
            limb(d+Z*.143,.069,.092,coal),limb(d,.097,.1,oil)],9,shine,Y)
        for u in (.18,.28,.38):
            joint=b.lerp(d,u)+X*s*.107
            flow(knee,[limb(joint,.069,.069,coal),limb(joint+s*.11*X+.037*Y,.043,.058,brass),
                limb(joint+s*.18*X+.054*Y-.127*Z,.002,.008,amber)],6,shine,Y)
        flow(toe,[limb(d,.062,.075,coal),limb(d-.12*s*X-.13*Y,.066,.078,lake),
            limb(d-.21*s*X-.28*Y-.065*Z,.034,.035,brass),
            limb(d-.24*s*X-.29*Y-.151*Z,.005,.005,amber)],7,shine)
        form(toe,[(d.x+s*x,d.y-u,z,w,h,c) for x,u,z,w,h,c in [
            (0,-.12,.179,.04,.06,lake),(0,0,.177,.15,.137,brass),(.029,.17,.123,.113,.106,oil),
            (.08,.37,.095,.075,.072,coal),(.1,.461,.041,.009,.017,amber)]],10,shine)

# Cambered membranes: each station has a leading edge, chord, camber and tint.
for s,l in sides:
    for j in [0,1]:
        bn='Foil'+l+str(j)
        tag='BRK_arms_tip'+l if not j else skin
        def foil(x,u):
            r=(x-.63)/(4.77 if j==0 else 4.35)
            chord=.148+(1.38 if not j else 1.8)*max(0,sin(pi*r))**.63*(.68+.57*r if not j else 1.23-.5*r)
            y=(.4+1.89*r if j else -.35-1.79*r)+chord*(u-.32)
            z=2.16+(.46 if j else 1.43)*r+.22*sin(pi*r)+(-.59 if j else .93)*(.47-u)*sin(pi*r)+.098*sin(pi*u)
            return V((s*x,y,z))
        def membrane(i,r,a):
            u=.5+.5*cos(a);x=.63+(4.77 if not j else 4.35)*r
            p=foil(x,u)+Z*.036*sin(a)
            h=r+.09*(u-.43)**2-.045*u
            c=mix(oil,pool,min(1,r*2))
            if h>.34:c=mix(pool,ice,1.6*u)
            if h>.68:c=mix(opal,oil,u)
            if h>.85:c=mix(amber,red,u)
            if h>.935:c=oil
            # A broken swallowtail band identifies the pair that still works.
            if j:
                bar=r-.108*sin(pi*u*1.41)
                if .17<bar<.56:c=mix(ice,pool,1-u)
                if .39<bar<.53:c=oil
                if .433<bar<.481:c=amber
                if .59<bar<.71:c=mix(opal,red,u)
            elif .33<h<.68:
                c=mix(ice,pool,abs(2*u-1))
                if .45<h<.6 and u<.34:c=amber
            if u<.053:c=brass if h<.68 else cream
            if u>.97:c=oil
            return p,c
        weave((tag,satin),bn,[i/32 for i in range(33)],24,membrane)
        def vein(coords,radius,palette):
            rows=[]
            for k,(r,u) in enumerate(coords):
                pt=foil(.63+(4.77 if not j else 4.35)*r,u)
                rows.append((*pt,radius,radius,palette[min(k,len(palette)-1)]))
            flow(bn,rows,5,(tag,satin),Z)
        for a in [.03,.32,.68]:
            vein([(i/16,a-.07*sin(pi*i/16)) for i in range(17)],.049 if a<.1 else .038,
                 [coal,brass,amber]+[oil if a>.1 else brass]*9+[cream,red,amber,amber,oil])
        for i in range(2,12):
            r=i/13
            vein([(r,.018),(r+.037,.26),(r+.016,.601),(r+.063,.984)],.039,[oil,lake,oil,lake])
        # Thick median hinge, left attached at the fracture.
        key=('BRK_arms_stub'+l,satin) if not j else shine
        flow(bn,[(*foil(.63+u,.33),v,v*.77,c) for u,v,c in [
            (-.13,.173,oil),(.074,.231,brass),(.217,.2,amber),(.377,.138,oil),(.59,.072,pool)]],10,key,Y)
# Cheek plates and forked lightning rod. Centre line remains after both tines snap.
section(C,[(-2.774,1.635,.077,.094,cream),(-2.69,1.68,.3,.156,amber),
    (-2.53,1.73,.491,.234,brass),(-2.28,1.71,.56,.262,coal)],shine,10)
for s,l in sides:
    def stripe(b,rows,key=shine,n=9,normal=X):
        flow(b,[(x*s,y,z,w,h,c) for x,y,z,w,h,c in rows],n,key,normal)
    stripe(C,[(.12,-2.47,1.84,.07,.11,coal),(.22,-2.36,2.1,.177,.143,brass),
        (.248,-2.206,2.32,.165,.14,amber),(.188,-1.92,2.482,.143,.102,pool),
        (.19,-1.49,2.384,.016,.016,coal)],shine)
    stripe(C,[(.14,-2.41,1.994,.061,.115,amber),(.16,-2.336,2.226,.154,.147,brass),
        (.219,-2.327,2.412,.134,.117,coal)],('BRK_head_stub'+l,satin))
    horn=('BRK_head_tip'+l,satin)
    stripe(C,[(.18,-2.297,2.271,.116,.108,coal),(.242,-2.39,2.457,.15,.15,lake),
        (.329,-2.573,2.658,.166,.156,pool),(.433,-2.71,2.87,.103,.119,amber),
        (.54,-2.78,3.18,.039,.072,brass),(.61,-2.76,3.397,.006,.008,cream)],horn,8)
    stripe(C,[(.282,-2.539,2.584,.087,.08,brass),(.31,-2.787,2.658,.092,.085,amber),
        (.32,-3.061,2.867,.006,.007,cream)],horn,7)
    stripe(C,[(.43,-2.291,1.42,.117,.12,lake),(.68,-2.107,1.428,.18,.128,oil),
        (.87,-1.838,1.449,.158,.109,pool),(1.021,-1.264,1.61,.01,.01,cream)])
    # Reflective crescent on the compound eye
    stripe(C,[(.796,-2.433,2.13,.025,.025,cream),(.856,-2.433,2.203,.061,.047,cream),
        (.94,-2.381,2.267,.013,.013,ice)],pith,7,Y)
    stripe(C,[(.065,-2.599,1.68,.028,.081,red),(.129,-2.663,1.729,.059,.045,coal),
        (.271,-2.628,1.778,.011,.016,red)],shine,7,Y)
    for i in range(3):
        y=-.82+i*.376; z=.14*sin(i*pi/2)
        stripe(B,[(.078,y,2.359+z,.12,.085,coal),(.35,y+.12,2.472+z,.215,.153,lake),
            (.639,y+.254,2.38+z,.157,.133,oil),(.81,y+.48,2.192+z,.031,.04,brass)],shine,10,Y)
        stripe(B,[(.56,y-.19,1.192,.063,.071,coal),(.76,y-.126,1.262,.122,.11,brass),
            (.89+z,y,1.612,.109,.113,amber),(.79+z,y+.135,2.07,.057,.039,pool)],shine,8,Y)
    for i in range(2):
        stripe(B,[(.14,-.73+i*.46,2.43,.054,.077,lake),(.18,-.48+i*.46,2.712,.129,.107,pool),
            (.26,-.08+i*.46,2.847,.078,.079,amber),(.34,.24+i*.46,2.971,.003,.004,cream)])
    stripe(B,[(.195,-1.181,2.067,.078,.068,oil),(.113,-.87,2.344,.131,.09,pool),
        (.139,-.5,2.536,.072,.061,ice),(.116,.33,2.591,.107,.071,pool),(.145,.73,2.27,.033,.061,lake)],glow)
    for i in range(4):
        y=.91+i*.885
        w=[.442,.333,.27,.326][i]
        stripe('Reed'+str(i),[(w*.58,y,1.718,.045,.056,lake),(w*.945,y+.136,1.782,.069,.077,pool),
            (w*.692,y+.31,1.83,.04,.053,ice),(w*.536,y+.57,1.84,.019,.026,oil)],glow,7)
for name in dict.fromkeys(k[0] for k in batch):mesh(name)

def pose(k,t):
    def beat(name,c,a,b):
        v=t*5 if name=='skimmer' else t
        return K.seg(v,c-a,c)*(1-K.seg(v,c,c+b)) if name==k else 0
    def skim(*a):return beat('skimmer',*a)
    crouch=skim(.527,.512,.649)
    load=skim(1.487,.937,.419)
    strike=sum(skim(1.885+i*.49,.245,.229) for i in range(3))
    ankle=skim(3.61,.615,1.33)
    rush=beat('rush',.529,.504,.466)
    stride=1 if k=='run' else .72 if k=='walk' else rush
    rise=beat('smash',.278,.244,.149)
    smash=beat('smash',.459,.147,.46)
    coil=beat('swipe',.218,.202,.168)
    bite=beat('swipe',.413,.192,.439)
    recoil=beat('flinch',.223,.215,.58)
    down=K.seg(t,0,.307)*(1-K.seg(t,.681,1)) if k=='topple' else 0
    fall=down+(K.seg(t,0,.349) if k=='dead' else 0)
    roar=beat('roar',.387,.38,.579)
    f=t*tau*(5 if k=='rush' else 1)
    live=1-fall
    sway=sin(f)*live
    low=.26*crouch+.387*ankle+.541*smash+.611*fall+.17*bite
    lift=.51*rise+.46*load+.225*roar+.18*coil+.067*sway+.24*recoil
    slip=.274*coil-.537*bite+.167*crouch-.183*strike-.14*rush+.19*recoil
    p={B:V((.163*fall+.084*sway,slip,lift-low+.075*stride*cos(f*2)))}
    p[C]=[(X,2*sway+8*crouch-17*load+10*strike+6*ankle-19*rise+12*smash-9*coil+8*bite-24*roar-13*recoil+8*fall),
          (Z,4*sway+9*coil-8*bite+9*fall+6*recoil),(Y,3*live*cos(f)+7*roar-11*fall)]
    for i in range(4):
        # Propagate a ripple from thorax to paddle, not one rigid rod.
        a=i*.095
        flex=skim(.79+a,.682,.44)*4+skim(1.53+a*.61,.637,.465)*6
        tap=sum(skim(1.88+a*.32+.49*j,.221,.284) for j in range(3))
        p['Reed'+str(i)]=[(X,2.22*live*sin(f-.61*i)+flex-3.4*tap+3*rise-3*smash+
            3.2*coil-2*bite+3*stride-3.9*fall-2*ankle+3*recoil),
            (Z,2*live*sin(f-.52*i)+2*stride*sin(f-.6*i)+3*fall+3*coil-3*bite)]
    for s,l in sides:
        p['Jaw'+l]=[(Z,s*(4+3*sway+14*load+13*strike+21*coil+17*rise+9*fall+24*roar))]
        for j in range(2):
            delay=.086*j
            flap=sum(skim(1.868+delay+.49*i,.213,.247) for i in range(3))
            fan=skim(1.513+delay,.949,.293)
            buzz=(5*sin(3*f-j*1.72)+2.3*sway)*live+16*stride*sin(2*f-j*1.65)
            roll=buzz+(24+9*j)*fan-(22 if not j else 14)*flap-5*ankle+21*rise-14*smash+11*coil-7*bite+16*roar+14*recoil-(14 if not j else 11)*fall
            p['Foil'+l+str(j)]=[(Y,-s*roll),(X,3*sway+5*fan-6*flap),
                (Z,s*(5*crouch+4*fan-3*flap+6*recoil+5*roar+5*coil+7*ankle+4*rise-4*smash+8*fall+5*stride))]
        for j in range(3):
            # Tripod gait. Plant one set as its opposite crosses the body.
            phase=(f/tau+(.5 if s*(-1)**j>0 else 0))%1
            step=stride*(4*abs(phase-.5)-1)
            high=stride*max(0,sin(phase*tau))**2
            plant=0 if j else .71*rise+.45*load+.38*coil+.19*roar
            p['Toe'+l+str(j)]=V((s*(.18*plant+.174*fall),.59*step-.52*plant,.37*high+plant))
            p['Knee'+l+str(j)]=V((s*(.16*low-.09*lift+.17*fall),.35*step-.27*plant+.42*slip,.36*lift-.48*low+.28*high+.56*plant))
    return p

def apply(pbs,k,t):
    for name,val in pose(k,t).items():
        b=pbs[name]
        if name==B or name.startswith(('Knee','Toe')):b.location=K.REST[name].transposed()@val
        else:b.rotation_quaternion=K.qw(name,*val)
def key(k,length):
    rig=K.state['rig'];pbs=rig.pose.bones
    act=bpy.data.actions.new(k)
    rig.animation_data_create();rig.animation_data.action=act
    n=round(30*length)
    for f in range(n+1):
        apply(pbs,k,f/n)
        for b in pbs:
            if b.name!=H:b.keyframe_insert('location' if b.name==B or b.name.startswith(('Knee','Toe')) else 'rotation_quaternion',frame=f+1)
    act.use_fake_user=True
    track=rig.animation_data.nla_tracks.new();track.name=k
    track.strips.new(k,1,act);rig.animation_data.action=None

for name,length in dict(idle=3.25,walk=.53333,run=.46667,swipe=1.4,smash=2,rush=3.25,
                        roar=1.75,flinch=1.42,topple=3,dead=4.5,skimmer=5).items():
    key(name,length)
K.export(str(Path(__file__).resolve().parents[2]/'assets/monsters/ReedDarter.glb'))
