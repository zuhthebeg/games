"""RimePenguin, breaker of the frozen lake. -Y bill, +Z crown.
Calving: gather on the heels, drive the ice wedge at 1.65 s,
row apart the two floes, catch breath with bill lowered.
Head = ice pick, arms = oar edges, tail = steering skeg.
Run in bpy with kit.py alongside. Paint & skin by ring, no texture fetches.
"""
from math import pi,tau,sin,cos,atan2,acos,degrees,radians,hypot
from pathlib import Path
import bpy
import bmesh
from mathutils import Vector as V
import kit as K
from kit import X,Y,Z

K.reset(34971)
bpy.data.objects.remove(K.state['mbo'],do_unlink=True)
sides=[(-1,'L'),(1,'R')]
H,B,C,N,J,T='Hips','Breast','Throat','Hood','Mandible','Keel'
K.bone(H,(0,0,.91),(0,0,1.51))
K.bone(B,(0,0,1.51),(0,-.21,3.14),H)
K.bone(C,(0,-.21,3.14),(0,-.64,3.94),B)
K.bone(N,(0,-.64,3.94),(0,-1.66,3.89),C)
K.bone(J,(0,-1.11,3.87),(0,-2.06,3.71),N)
K.bone(T,(0,.74,1.09),(0,2.04,.81),H)
for s,l in sides:
    K.bone('Quill'+l,(s*.57,-.95,4.39),(s*1.07,.31,4.84),N)
    K.bone('Fin'+l,(s*.89,-.03,2.98),(s*1.68,-.08,2.21),B)
    K.bone('Oar'+l,(s*1.68,-.08,2.21),(s*2.41,.23,.96),'Fin'+l)
    K.bone('Shank'+l,(s*.64,.08,1.04),(s*.75,.14,.32),H)
    K.bone('Foot'+l,(s*.75,.14,.32),(s*.88,-.79,.19),'Shank'+l)
# Surface painter. Each ring can have a different frame, pigment and weight.
def rgb(h):
    if not isinstance(h,str):
        return h
    return V(tuple((v/255)**2.2 for v in bytes.fromhex(h)))

def mix(a,b,t):
    return rgb(a).lerp(rgb(b),max(0,min(1,t)))

scales=K.material('Down',(1,1,1),(.009,.003,.012),.53,rough=.88)
metal=K.material('BlueIce',(1,1,1),(.006,.019,.028),.8,rough=.32,metal=.28)
hot=K.material('Brine',(1,1,1),(.035,.95,.82),.54,rough=.21)
eye=K.material('Jet',(1,1,1),rough=.19)
satin=K.material('Barbs',(1,1,1),(.021,.003,.013),.73,rough=.42)
skin='RimePenguin'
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
        arm=bpy.data.armatures.new('RimePenguinRig')
        rig=bpy.data.objects.new('RimePenguinRig',arm)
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

hide,shell,glow,glass,shine=[(skin,m) for m in [scales,metal,hot,eye,satin]]
def oval(b,xyz,size,c,key=hide,n=12):
    x,y,z=xyz
    a,d,h=size
    form(b,[(x,y,z+h*sin(t),a*cos(t),d*cos(t),c) for t in [-1.51,-.87,0,.87,1.51]],n,key,'z')

ink,coal,navy,lake,slate='0e0d24','14162e','1f2c50','155780','547da4'
red,tangerine,gold,lemon='98203a','ff6014','ffbb18','fff889'
frost,foam,mint,cyan,blue='b4d3ed','fff8e1','caffff','32e4ec','0970af'
def plumage(i,a,p,c):
    u=-sin(a)
    w=[.74,.607,.518,.469,.452,.492,.552,.665,.73,.69,.72,.966,1.1,1.1,1.1,1.1,1.1,1.1][i]
    edge=u-w+.034*cos(a*14+i*.73)
    light=[slate,slate,frost,'d4e3f1','e1edf8',foam,foam,'fff6ce',lemon,gold,tangerine,red]+[ink]*6
    c=mix(c,lake,.14+.12*cos(a*9+i*.81))
    return mix(c,light[i],.35+edge*10)*(.94+.071*cos(a*16+i*.49))
# Torso and head share one contour all the way up the nape.
trunk=[
 (0,.13,.51,.53,.53,ink),(0,.11,.67,.91,.87,coal),
 (0,.11,.99,1.14,1.12,navy),(0,.09,1.41,1.244,1.182,navy),
 (0,.058,1.87,1.278,1.159,lake),(0,0,2.29,1.251,1.144,navy),
 (0,-.011,2.67,1.209,1.087,navy),(0,-.027,2.983,1.127,1.002,coal),
 (0,-.094,3.192,.994,.921,navy),(0,-.188,3.42,.821,.858,navy),
 (0,-.312,3.615,.738,.811,coal),(0,-.477,3.82,.735,.821,ink),
 (0,-.596,3.997,.772,.893,coal),(0,-.633,4.229,.767,.88,coal),
 (0,-.614,4.44,.685,.756,navy),(0,-.563,4.63,.5,.548,navy),
 (0,-.541,4.744,.255,.31,lake),(0,-.54,4.773,.06,.078,navy)]
weights=[H,H,H,H,blend(H,B,.53),B,B,B,blend(B,C,.24),blend(B,C,.71),
         C,blend(C,N,.58),N,N,N,N,N,N]
form(weights,trunk,64,hide,'z',plumage)
form(N,[(0,-1.023,3.997,.45,.261,ink),(0,-1.395,3.98,.408,.242,navy),
        (0,-1.76,3.953,.297,.154,ink),(0,-2.123,3.871,.143,.083,tangerine),
        (0,-2.204,3.794,.06,.04,red)],14,shine)
form(J,[(0,-1.108,3.808,.372,.145,red),(0,-1.496,3.738,.327,.114,tangerine),
        (0,-1.818,3.727,.194,.071,gold),(0,-2.047,3.755,.048,.031,ink)],12,shine)
flow(T,[(0,.471,1.34,.72,.52,navy),(0,1.092,1.079,.809,.501,navy),
        (0,1.488,.888,.656,.36,coal),(0,2.03,.781,.283,.181,lake),
        (0,2.297,.714,.013,.014,slate)])
for s,l in sides:
    def line(bone,rows,key=hide,width=X,n=10):
        flow(bone,[(s*x,*r) for x,*r in rows],n,key,width)
    def ball(bone,p,size,color,key=hide,n=12):
        oval(bone,(s*p[0],*p[1:]),size,color,key,n)
    fin,oar,shin,foot,quill=[k+l for k in ('Fin','Oar','Shank','Foot','Quill')]
    line([fin,fin,fin,blend(fin,oar,.44),oar,oar,oar,oar],[
        (.747,.021,3.012,.421,.221,navy),(1.097,-.011,2.846,.548,.337,navy),
        (1.39,-.106,2.574,.568,.307,coal),(1.669,-.089,2.222,.538,.268,lake),
        (1.938,-.045,1.839,.481,.225,navy),(2.17,.098,1.449,.36,.157,coal),
        (2.372,.397,1.068,.209,.087,blue),(2.436,.627,.884,.019,.011,frost)],hide,Y,16)
    line(shin,[(.597,.013,1.356,.502,.696,ink),(.639,.028,.858,.557,.578,navy),
        (.712,.097,.522,.418,.433,coal),(.742,.152,.281,.27,.269,red)])
    line(foot,[(.74,.392,.223,.203,.134,red),(.777,.117,.234,.351,.186,tangerine),
        (.813,-.348,.155,.446,.132,gold),(.874,-.745,.132,.461,.101,tangerine)])
    for j in [-1,0,1]:
        line(foot,[(.81+.174*j,-.218,.19,.172,.137,red),
          (.872+.297*j,-.591,.15,.158,.139,tangerine),
          (.913+.406*j,-1.029+.142*abs(j),.118,.142,.107,gold),
          (.962+.479*j,-1.275+.17*abs(j),.068,.021,.029,ink)],shine)
    ball(N,(.519,-1.224,4.171),(.152,.124,.133),gold,glass)
    ball(N,(.571,-1.286,4.183),(.067,.069,.084),ink,glass)
    line(quill,[(.207,-1.423,4.219,.047,.044,red),(.535,-1.241,4.362,.132,.139,tangerine),
      (.793,-.686,4.583,.162,.178,gold),(1.027,.066,4.889,.126,.148,lemon),
      (1.277,.659,5.322,.012,.01,foam)],shine)
    # Lacquered ear patch, cheek flare, black cheek stripe above the bib.
    line([N,N,blend(C,N,.65),C,blend(B,C,.7)],[
      (.557,-1.081,4.053,.047,.027,ink),(.741,-.679,4.093,.159,.069,tangerine),
      (.717,-.409,3.869,.246,.069,gold),(.657,-.596,3.609,.169,.089,lemon),
      (.534,-.861,3.347,.019,.022,foam)],shine,Z,14)
    line(N,[(.171,-1.45,4.231,.043,.073,coal),(.452,-1.344,4.281,.094,.093,ink),
      (.667,-1.074,4.389,.102,.077,ink),(.816,-.581,4.416,.014,.013,blue)])
    ball(N,(.571,-1.363,4.217),(.032,.021,.029),mint,glow,8)
    # The long outer feather bows independently of the skull. Shorter
    # streamers are nested rather than meeting in a single point.
    for j in range(4):
        line(quill,[(.442,-1.314,4.317,.081,.067,red),
          (.741+j*.018,-.953,4.407-.018*j,.14,.131,tangerine),
          (.904+j*.061,-.432,4.443+.069*j,.121,.159,gold),
          (1.011+.123*j,.183,4.426+.141*j,.108,.101,[tangerine,gold,lemon,gold][j]),
          (1.211+.169*j,.691+.118*j,4.281+.25*j,.049,.072,[red,tangerine,gold,lemon][j]),
          (1.283+.224*j,1.039+.159*j,3.958+.357*j,.004,.009,[red,gold,lemon,foam][j])],shine)
    line(quill,[(.466,-1.311,4.378,.056,.046,tangerine),(.79,-1.019,4.46,.044,.061,lemon),
        (1.246,-.4,4.646,.043,.059,lemon),(1.757,.223,4.95,.009,.011,foam)],shine)
    # Down curls around the shoulder in pointed rows.
    for j in range(4):
        x=.42+.163*j
        line([blend(B,C,.49),blend(B,C,.11),B,B,B],[
           (x*.82,-.772+j*.105,3.388,.123,.147,gold),
           (x,-.968+j*.117,3.13+.041*j,.151,.142,lemon if j<2 else navy),
           (x+.064,-1.014+j*.097,2.929+.082*j,.132,.131,foam if j<2 else lake),
           (x+.043,-1.105+j*.104,2.667+.114*j,.093,.085,frost if j<2 else blue),
           (x-.011,-1.194+j*.108,2.415+.147*j,.009,.01,foam if j<2 else cyan)])
    # Folded primaries. White rail along the inner edge of velvet flippers.
    line([fin,fin,blend(fin,oar,.4),oar,oar,oar],[
       (.958,-.366,2.907,.077,.06,coal),(1.304,-.582,2.501,.091,.081,frost),
       (1.581,-.613,2.181,.093,.095,foam),(1.847,-.505,1.744,.089,.084,frost),
       (2.118,-.235,1.359,.058,.073,lake),(2.321,.152,1.118,.012,.019,ink)],shine,Y)
    for j in range(4):
        y=-.411+.231*j
        line([fin,fin,blend(fin,oar,.64),oar],[
          (1.193,y*.78,2.946,.172,.095,coal),(1.591,y,2.745-.047*j,.18,.118,navy),
          (1.887,y+.012,2.441-.058*j,.13,.086,lake),
          (2.187,y+.048,2.216-.072*j,.008,.01,slate)],shine,Y)
    # Wedge made of blue ice with internal growth lines.
    base=('BRK_arms_stub'+l,metal)
    tip='BRK_arms_tip'+l
    line(oar,[(1.808,-.09,1.998,.372,.11,navy),(2.081,-.089,1.891,.49,.211,blue),
       (2.282,-.086,1.804,.473,.182,cyan)],base,Y,7)
    line(oar,[(2.168,-.087,1.834,.46,.168,lake),(2.424,-.096,1.786,.53,.247,blue),
       (2.653,-.192,1.544,.489,.192,cyan),(2.851,-.368,1.194,.327,.099,mint),
       (2.961,-.593,.788,.051,.019,foam)],(tip,metal),Y,7)
    line(oar,[(2.239,.048,1.845,.209,.171,blue),(2.654,.242,1.772,.212,.151,blue),
       (2.934,.198,1.56,.159,.073,cyan),(3.212,.056,1.119,.021,.014,mint)],(tip,metal),Y,6)
    line(oar,[(2.298,-.461,1.769,.041,.052,cyan),(2.529,-.566,1.595,.059,.046,foam),
       (2.713,-.687,1.341,.029,.038,cyan),(2.92,-.667,.881,.01,.006,blue)],(tip,hot),Y,6)
    # Layered tail coverts and reticulate webbing, dark hook on each claw.
    for j in range(3):
        line(T,[(.138+j*.151,.792,1.338,.28,.223,coal),(.178+j*.176,1.201,1.295-.063*j,.272,.259,navy),
           (.122+j*.246,1.585,1.133-.07*j,.187,.138,lake),
           (.059+j*.347,1.951+.021*j,1.033-.131*j,.037,.021,cyan)])
        k=j-1
        line(foot,[(.889+.357*k,-.91+.123*abs(k),.155,.114,.087,red),
          (.93+.426*k,-1.067+.147*abs(k),.154,.114,.092,navy),
          (.949+.47*k,-1.221+.171*abs(k),.118,.078,.074,coal),
          (.982+.488*k,-1.343+.162*abs(k),.034,.012,.016,slate)],glass)
    # The back has imbricated contour feathers, their tips pulled
    # down toward the steering keel along the line of the spine.
    for row in [0,1,2,3]:
        for j in range(4):
            a=(j+.5)*.336
            def tile(i,off,r,h,c):
                x,y,z,rx,ry,_=trunk[i]
                return ((rx+off)*sin(a),y+(ry+off)*cos(a),z,r,h,c)
            i=10-row*2
            line([weights[i],weights[i-1],weights[i-2],weights[i-3]],[
              tile(i,-.061,.157,.132,ink),tile(i-1,.012,.224,.156,navy),
              tile(i-2,.104,.172,.115,[lake,'29436b',navy,lake][row]),
              tile(i-3,.191,.013,.009,[cyan,slate,'33567c',slate][row])],hide,V((cos(a),-s*sin(a),0)))
    line(T,[(.076,1.952,.81,.151,.115,navy),(.263,2.244,.836,.267,.218,blue),
        (.493,2.602,1.031,.195,.14,cyan),(.801,2.999,1.391,.01,.011,mint)],('BRK_tail_tip',metal),X,7)
# Ice buckler carried on the upper bill; the mandible can still open.
form(N,[(0,-1.347,4.096,.294,.138,navy),(0,-1.612,4.104,.401,.236,blue),
        (0,-1.918,4.071,.351,.193,cyan)],8,('BRK_head_stub',metal))
form(N,[(0,-1.831,4.102,.337,.186,lake),(0,-2.074,4.034,.397,.242,blue),
        (0,-2.459,3.869,.301,.199,cyan),(0,-2.774,3.592,.207,.121,mint),
        (0,-2.935,3.261,.112,.023,foam)],8,('BRK_head_tip',metal))
flow(N,[(0,-1.875,4.219,.084,.093,lake),(0,-2.036,4.264,.093,.061,foam),
        (0,-2.436,4.041,.063,.051,cyan),(0,-2.761,3.642,.016,.013,blue)],6,('BRK_head_tip',hot))
flow(T,[(0,1.423,.887,.381,.277,navy),(0,1.83,.826,.443,.346,lake),
        (0,2.091,.827,.351,.312,blue)],8,('BRK_tail_stub',metal))
flow(T,[(0,1.976,.852,.338,.273,navy),(0,2.303,.953,.411,.337,lake),
        (0,2.641,1.243,.289,.234,cyan),(0,2.871,1.692,.143,.139,mint),
        (0,2.946,2.071,.026,.012,foam)],8,('BRK_tail_tip',metal))
flow(T,[(0,2.054,1.079,.081,.063,blue),(0,2.257,1.324,.092,.071,mint),
        (0,2.568,1.502,.056,.05,mint),(0,2.888,1.923,.016,.013,blue)],6,('BRK_tail_tip',hot))
for name in dict.fromkeys(k[0] for k in batch):mesh(name)
# Cache only the rigid web and claw points. Counter-rotation of the
# toes changes which one contacts the ice on a passing step.
soles={l:[] for _,l in sides}
for vs,_,_,ws in batch.values():
    for (_,y,z),bone in zip(vs,ws):
        if isinstance(bone,str) and bone.startswith("Foot"):
            soles[bone[-1]].append((y-.14,z-.32))

def pose(k,t):
    def pulse(x,c,l,r):return K.seg(x,c-l,c)*(1-K.seg(x,c,c+r))
    def beat(name,c,l,r):return pulse(t,c,l,r) if k==name else 0
    def quarry(delay=0):
        u=t*5.4-delay
        if k!='calving':return (0,)*5
        return (pulse(u,.68,.67,.544),pulse(u,1.287,.534,.356),
            pulse(u,1.665,.324,.601),pulse(u,2.497,.607,1.113),
            pulse(u,3.832,1.223,1.536))
    load,up,hit,row,tired=quarry()
    cry=beat('roar',.437,.409,.529)
    blink=beat('flinch',.184,.172,.713)
    fall=K.seg(t,.024,.348)*(1 if k=='dead' else 1-K.seg(t,.681,.978)) if k in ('topple','dead') else 0
    peck=beat('swipe',.382,.149,.413)
    pull=beat('swipe',.214,.198,.163)
    slam=beat('smash',.467,.15,.446)
    rear=beat('smash',.302,.264,.162)
    skid=K.seg(t,.201,.322)*(1-K.seg(t,.629,.748)) if k=='rush' else 0
    ready=beat('rush',.203,.191,.119)
    run=1 if k=='run' else .572 if k=='walk' else skid
    f=tau*t*(4 if k=='rush' else 1)
    idle=k=='idle'
    breath=sin(f)*idle
    load+=.76*ready
    up+=.92*rear
    hit+=.98*slam
    pitch=1.53*breath+11*load-13*up+39*hit+16*row+21*tired-7*cry-9*blink+27*peck-8*pull+63*fall+27*skid+run*(8+3*cos(f*2))
    throat=-3*breath+14*load-6*up+34*hit-4*row+18*tired-9*cry-3*blink+26*peck-6*pull+11*fall+run*(6-3*cos(f*2))
    chin=3*breath-9*load-19*up+5*hit-18*row-7*tired-22*cry+13*blink-26*peck-6*pull-46*fall-24*skid-run*(11+3*sin(f*2))
    yaw=6*breath+9*load-6*up-7*row+8*tired+19*blink+11*pull-8*peck-32*fall+run*3*sin(f)
    p={B:[(X,pitch),(Y,run*7*sin(f)+3*load-4*row+2*breath)],
       C:[(X,throat)],N:[(X,chin),(Z,yaw),(Y,2*breath+9*blink-8*tired+23*fall)],
       J:[(X,1.6+1.4*breath+9*load+22*up+10*row+7*tired+25*cry+13*blink+23*pull+6*peck+5*run)],
       T:[(X,-8*load+14*up-12*hit+7*row-6*tired+5*fall+10*cry+11*blink+3*breath+run*(5+6*sin(f*2-.61))),
          (Z,6*breath+8*load-11*row+39*fall+run*9*sin(f-.33))]}
    lowest=1
    for s,l in sides:
        g=f+(pi if s<0 else 0)
        step=run*31*cos(g)+42*fall
        p['Shank'+l]=[(X,step)]
        toe=-run*11*max(0,sin(g))
        p['Foot'+l]=[(X,-step+toe)]
        if run or fall:
            ankle=1.04+.06*sin(radians(step))-.72*cos(radians(step))
            u,v=sin(radians(toe)),cos(radians(toe))
            lowest=min(lowest,ankle+min(y*u+z*v for y,z in soles[l]))
        a,b,c,d,e=quarry(.127+s*.023)
        p['Quill'+l]=[(X,6*sin(f-.85)*idle+9*a-16*b+28*c-12*d-4*e+18*slam-9*rear-9*cry+17*blink+14*peck+run*(14+5*sin(f*2-.882))),
                        (Z,s*(5*breath+11*a-7*b+13*c+8*d+16*fall+7*blink-12*peck+run*9))]
        openWing=-2*breath-7*load+61*up+14*hit+48*row-6*tired+29*cry+19*blink+11*peck+16*pull+39*fall+run*(26+11*cos(g))
        stroke=4*breath+16*load+23*up-36*hit-14*row+6*tired-13*cry-11*blink+13*pull-23*peck-22*fall+run*(21+13*sin(g))
        p['Fin'+l]=[(Y,-s*openWing),(X,stroke)]
        p['Oar'+l]=[(Y,s*(3*breath+4*a+23*b+5*c-14*d-9*rear+6*fall+run*11*sin(g-.65))),
                     (X,6*breath+10*a+26*b-4*c+13*d+7*tired-9*cry-17*blink+9*peck+run*(16+7*cos(g)))]
    if run or fall:p["root"]=(0,0,.014-lowest)
    return p

for name,length in dict(idle=3,walk=1,run=.7,swipe=1.52,smash=2,rush=3.25,
                        roar=1.75,flinch=1.5,topple=3,dead=4.6,calving=5.4).items():
    K.key_action(name,length,lambda t:pose(name,t))
K.export(str(Path(__file__).resolve().parents[2]/'assets/monsters/RimePenguin.glb'))
