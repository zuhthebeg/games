"""Spore Mandrill · knuckle-walking keeper of the bracket groves.
-Y forward, Z up. Carpal shelves, the nasal crest and a curled fertile
frond break away. Ring loft and pigment builder shared with caiman.py.
"""
from math import atan2, acos, hypot, degrees, pi, tau, sin, cos, sqrt, radians
from pathlib import Path
import bpy
import bmesh
from mathutils import Vector as V, Quaternion
import kit as K
from kit import X, Y, Z

K.reset(34971)
bpy.data.objects.remove(K.state['mbo'], do_unlink=True)
sides = [(-1,'L'),(1,'R')]
H,B,N,J,T,P,R,U='Hips','Breast','Skull','Jaw','Tail','Bend','Crozier','Beard'
pivot=V((0,.82,1.59))
K.bone(H,pivot,(0,.05,1.97))
K.bone(B,pivot,(0,-1.13,2.73),H)
K.bone(N,(0,-1.13,2.73),(0,-2.44,2.55),B)
K.bone(J,(0,-1.69,2.51),(0,-2.61,2.24),N)
K.bone(U,(0,-2.11,2.23),(0,-2.03,1.38),J)
K.bone(T,(0,1.34,1.66),(0,2.37,1.08),H)
K.bone(P,(0,2.37,1.08),(0,3.32,1.38),T)
K.bone(R,(0,3.32,1.38),(0,3.36,2.54),P)
legs={}
for s,l in sides:
    K.bone('Brow'+l,(s*.38,-1.91,3.09),(s*.5,-2.29,3.22),N)
    K.bone('Ruff'+l,(s*.78,-1,3.04),(s*1.49,-.69,3.54),B)
    for f,tag in [(1,'Fore'),(-1,'Hind')]:
        a,b,c=[tag+l+x for x in ('Upper','Lower','Foot')]
        base=V((s*1.12,-.74,2.68) if f>0 else (s*.58,.96,1.59))
        joint=V((s*2.14,.02,1.74) if f>0 else (s*.96,.28,.91))
        toe=V((s*2.28,-1.46,.54) if f>0 else (s*1.14,1.33,.275))
        K.bone(a,base,joint,B if f>0 else H)
        K.bone(b,joint,toe,a)
        K.bone(c,toe,toe+V((0,-.55,-.16)),b)
        legs[s,f]=(a,b,c,base,joint,toe)
# Surface painter. Each ring can have a different frame, pigment and weight.
def rgb(h):
    if not isinstance(h,str):
        return h
    return V(tuple((v/255)**2.2 for v in bytes.fromhex(h)))

def mix(a,b,t):
    return rgb(a).lerp(rgb(b),max(0,min(1,t)))

pelt=K.material('Hide',(1,1,1),(.004,.014,.021),1,rough=.62)
metal=K.material('Lacquer',(1,1,1),(.087,.009,.006),1,rough=.42,metal=.08)
hot=K.material('Spore',(1,1,1),(.99,.37,.038),.74,rough=.24)
eye=K.material('Obsidian',(1,1,1),rough=.2)
iris=K.material('Amber',(1,1,1),(1,.411,.019),1.46,rough=.19)
silk=K.material('Azure',(1,1,1),(.012,.17,.4),.79,rough=.47)
ivory=K.material('Pearl',(1,1,1),(.22,.31,.37),.85,rough=.32)
skin='SporeMandrill'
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
        arm=bpy.data.armatures.new('Grove')
        rig=bpy.data.objects.new('Grove',arm)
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

ink,deep,fir,pine,moss,lime='110e23','252a4e','154354','278473','82b53c','e1fa81'
clay,red,amber,gold,cream='632034','e33529','f8861b','ffd561','fff1b6'
blue,sky='2256ad','5ae0ff'
def fur(i,a,p,c):
    return rgb(c)*(.88+.26*cos(8*a-.59*i)+.11*sin(a*5+i))
def spine(b,rows,n=16,mat=pelt,name=skin):
    form(b,[(0,*r) for r in rows],n,(name,mat),tint=fur)
spine([B]*5+[blend(B,H,.25),blend(B,H,.55)]+[H]*4,[
 (-1.64,2.79,.61,.66,pine),(-1.38,2.75,.94,.9,fir),(-.99,2.69,1.32,1.11,pine),
 (-.57,2.57,1.45,1.21,fir),(-.16,2.39,1.24,1.18,deep),(.19,2.23,1.03,1.03,fir),
 (.53,1.98,.89,.86,deep),(.92,1.8,.9,.79,fir),(1.26,1.69,.88,.77,pine),
 (1.58,1.61,.58,.56,fir),(1.73,1.61,.31,.34,deep)],24)
spine(N,[(-1.12,2.77,.61,.53,fir),(-1.5,2.89,.96,.97,pine),
         (-1.93,2.86,.9,.83,deep),(-2.12,2.78,.68,.57,ink),
         (-2.38,2.61,.45,.308,clay),(-2.73,2.523,.42,.217,ink),(-2.821,2.5,.298,.171,deep)])
spine(N,[(-1.91,3.28,.14,.176,clay),(-2.24,3.09,.117,.22,red),
         (-2.65,2.768,.151,.193,red),(-2.84,2.62,.267,.185,red),(-2.9,2.558,.201,.11,clay)],12,metal)
spine(J,[(-1.59,2.46,.45,.32,deep),(-1.99,2.36,.541,.28,clay),
         (-2.52,2.23,.456,.181,ink),(-2.79,2.24,.302,.117,deep)])
spine(J,[(-1.928,2.45,.27,.114,clay),(-2.287,2.402,.321,.095,clay),(-2.547,2.389,.244,.055,red),(-2.642,2.361,.122,.021,red)],12,metal)
flow(U,[(0,-2.22,2.22,.413,.226,amber),(0,-2.194,1.94,.473,.31,gold),
        (0,-2.063,1.57,.28,.24,amber),(0,-1.91,1.22,.038,.033,clay)],12)
flow(N,[(0,-1.97,3.38,.295,.263,red),(0,-1.762,3.856,.267,.315,amber),
        (0,-1.33,4.24,.132,.233,gold),(0,-.858,4.42,.025,.033,cream)],12,('BRK_head_tip',metal))
tail=[(1.37,1.67,.35,.376,fir),(1.828,1.402,.295,.31,deep),(2.37,1.08,.232,.248,pine),
      (2.83,1.055,.191,.23,moss),(3.32,1.38,.214,.212,lime),(3.49,1.719,.195,.184,pine)]
flow([H,T,blend(T,P,.5),P,blend(P,R,.5),R],[(0,*r) for r in tail],12)
def spiral(i):
    a=-.58+i*.402
    r=.918-.041*i
    return 2.813+r*cos(a),2.037+r*sin(a)
flow(R,[(.69*(3.5-spiral(i)[0]),*spiral(i),.221-.007*i,.207-.005*i,[fir,pine,moss,lime][i//4]) for i in range(15)],12,('BRK_tail_tip',pelt))
for s,l in sides:
    def pt(x,y,z):return V((s*x,y,z))
    def strip(b,rows,n=9,mat=pelt,name=skin,w=X):
        flow(b,[(s*x,*r) for x,*r in rows],n,(name,mat),w)
    def pod(b,x,y,z,w,d,h,c,mat=pelt,n=10):
        form(b,[(x*s,y+d*u,z,w*v,h*v,c) for u,v in [(-.99,.18),(-.68,.73),(0,1),(.68,.73),(.99,.18)]],n,(skin,mat))
    pod(N,.382,-2.136,3.039,.189,.169,.132,gold,iris)
    strip('Brow'+l,[(.059,-2.213,3.081,.107,.095,ink),(.462,-2.199,3.23,.155,.16,fir),
                    (.875,-1.87,3.421,.032,.05,pine)],w=Y)
    for j in range(3):
        i=j*.143
        strip(N,[(.213+i,-2.143,2.91,.081,.084,blue),(.271+i,-2.443+i*.69,2.782,.087,.155,blue),
                 (.332+i,-2.681+i*1.193,2.567,.051,.059,blue)],8,silk)
    strip('Ruff'+l,[(.71,-.91,2.921,.47,.54,fir),(1.22,-.754,3.371,.625,.5,pine),
                    (1.656,-.461,3.713,.379,.294,moss),(1.89,-.09,4.04,.033,.044,lime)],12,w=Y)
    for f in [1,-1]:
        a,b,c,start,elbow,foot=legs[s,f]
        fore=f>0
        widths=[.459,.721,.601,.497,.581,.638,.425,.341] if fore else [.44,.56,.51,.342,.327,.36,.238,.198]
        path=[start,start.lerp(elbow,.26),start.lerp(elbow,.68),elbow,elbow.lerp(foot,.25),
              elbow.lerp(foot,.55),elbow.lerp(foot,.857),foot]
        flow([a,a,a,blend(a,b,.5),b,b,b,c],[(*q,r,r*.954,col) for q,r,col in zip(path,widths,
            [fir,pine,deep,fir,pine,deep,fir,ink])],16,width=Y if fore else X)
        x,y,z=foot
        form(c,[(x,y+i,h,w,r,col) for i,h,w,r,col in (
            [(.36,.516,.28,.228,fir),(.08,.533,.49,.38,deep),(-.29,.435,.534,.383,ink),(-.54,.357,.451,.243,deep)]
            if fore else [(.229,.211,.189,.131,deep),(-.023,.217,.281,.197,fir),(-.46,.186,.379,.169,deep),(-.673,.126,.291,.108,ink)])])
        if fore:
            # Annual growth rings fold around the ulna, with gills radiating
            # from a narrow scar. Offset lobes make a fan rather than a disc.
            scar='BRK_arms_stub'+l
            cap='BRK_arms_tip'+l
            form(c,[(s*2.31,-1.26,h,w,d,col) for h,w,d,col in [
                (.614,.384,.365,clay),(.915,.479,.49,amber),(1.14,.344,.332,clay)]],12,(scar,pelt),'z')
            def shelf(i,row,a):
                r,h,col=row
                scallop=.076*cos(5*a+.29)+.052*cos(9*a)+.022*sin(14*a)
                f=r*(1+scallop+.44*cos(a)-.18*sin(a))
                x=2.237+f*cos(a)
                y=-1.192+f*.923*sin(a)
                z=h+f*(.247*cos(a)+.125*sin(a)+.066*sin(7*a))
                return (s*x,y,z),rgb(col)*(.887+1.52*scallop)
            weave((cap,metal),c,[(.264,.742,clay),(.64,.854,amber),(.948,.938,cream),
                    (1,.998,gold),(.973,1.052,cream),(.912,1.115,amber),(.861,1.131,red),
                    (.751,1.163,clay),(.689,1.192,red),(.602,1.269,amber),(.435,1.366,red),
                    (.245,1.397,clay),(.124,1.338,ink)],36,shelf)
            weave((cap,hot),c,[(.973,1.021,gold),(.99,1.056,cream),(.933,1.101,gold),(.909,1.085,amber)],36,shelf,True)
            for j in range(11):
                a=-2.21+.335*j
                flow(c,[(*shelf(0,(r,z,cream),a)[0],.033,.051,col) for r,z,col in [
                    (.325,.784,clay),(.596,.824,red),(.918,.945,gold)]],5,(cap,pelt),Z)
            # Radial amber streaks stop short of the luminous margin.
            for j in range(8):
                a=-1.961+.302*j
                rows=[(.44,1.352),(.54,1.297),(.674+.031*cos(j*7),1.188),(.754+.045*sin(j*9),1.156)]
                flow(c,[(*shelf(0,(r,z,red),a)[0],w,w*.73,col) for (r,z),w,col in zip(rows,
                     [.011,.037,.046,.005],[clay,amber,gold,red])],5,(cap,metal),Z)
            # Tucked thumb; the second joint of each folded finger bears the load.
            strip(c,[(1.95,-1.449,.633,.178,.189,deep),(1.731,-1.66,.473,.194,.193,clay),
                     (1.719,-1.886,.251,.145,.156,ink),(1.854,-2.057,.22,.078,.091,amber)])
            for j in range(4):
                u=1.912+.253*j
                d=.047*abs(j-1)
                strip(c,[(u,-1.731,.547,.156,.18,fir),(u,-1.972+d,.447,.157,.161,deep),
                         (u,-2.087+d,.245,.141,.134,clay),(u,-2.031+d,.122,.135,.113,deep),
                         (u,-1.837+d,.126,.114,.109,ink),(u,-1.779+d,.236,.09,.076,clay)],10)
            # Guard hairs sweep back from the elbow.
            for j in range(4):
                v=elbow.lerp(foot,.16+.142*j)
                flow(b,[(*(v+pt(.235,0,0)),.272,.271,fir),(*(v+pt(.48,.179,.177)),.296,.21,pine),
                        (*(v+pt(.579,.451,.32)),.18,.163,moss),(*(v+pt(.635,.687,.539)),.017,.019,lime)],8,width=Y)
            strip(legs[s,f][0],[(1.162,-.81,2.54,.36,.451,fir),(1.479,-.966,2.579,.347,.396,pine),
                     (1.843,-.857,2.371,.223,.287,fir),(2.119,-.568,2.071,.044,.046,deep)],11,w=Y)
        else:
            for j in range(4):
                u=.799+.211*j
                d=.077*abs(j-1)
                strip(c,[(u,1.116,.17,.099,.126,fir),(u,.716,.162,.136,.143,deep),
                         (u,.486+d,.129,.119,.116,clay),(u,.41+d,.093,.092,.072,ink),
                         (u,.353+d,.071,.032,.029,amber)],9)
            for j in range(3):
                v=start.lerp(elbow,.193+j*.235)
                flow(a,[(*(v+pt(.22,.117,.03)),.206,.28,deep),(*(v+pt(.476,.164,.149)),.189,.24,pine),
                        (*(v+pt(.547,.43,.222)),.124,.134,fir),(*(v+pt(.602,.674,.349)),.017,.014,lime)],8)
    # A fluted muzzle. The inner cheek is structural, not a painted strip.
    # Copper stripes frame the rump; light tips on the hamstrings and
    # deltoid seams carry the direction of the coat into each joint.
    a,b,c,start,elbow,foot=legs[s,-1]
    for j in range(5):
        h=.121*j
        strip(H,[(.157+h,1.296,1.264+h,.161,.142,deep),(.236+h,1.587-h*.39,1.452+h,.168,.21,fir),
                 (.294+h,1.771-h*.43,1.723+h,.104,.148,pine),(.362+h,1.979-h*.54,1.902+h,.018,.024,gold)],7)
    for j in range(3):
        v=elbow.lerp(foot,.346+.157*j)
        flow(b,[(*(v+pt(.111,.091,.046)),.121,.154,deep),(*(v+pt(.231,.197,.118)),.159,.134,fir),
                (*(v+pt(.331,.391,.246)),.026,.032,moss)],8)
    a,b,c,start,elbow,foot=legs[s,1]
    for j in range(4):
        v=start.lerp(elbow,.332+.135*j)
        flow(a,[(*(v+pt(-.25,.32,.113)),.181,.187,deep),(*(v+pt(.06,.54,.12)),.198,.179,fir),
                (*(v+pt(.361,.592,.13)),.116,.126,pine),(*(v+pt(.609,.633,.208)),.014,.015,lime)],8,width=Z)
        v=elbow.lerp(foot,.146+.148*j)
        flow(b,[(*(v+pt(.189,-.196,0)),.173,.181,deep),(*(v+pt(.419,-.319,.047)),.184,.155,fir),
                (*(v+pt(.581,-.267,.22)),.076,.109,pine),(*(v+pt(.718,-.1,.381)),.013,.016,gold)],8,width=Y)
    strip(N,[(.523,-1.877,2.775,.394,.36,deep),(.452,-2.096,2.619,.246,.212,fir),
             (.332,-2.364,2.544,.182,.152,blue),(.273,-2.564,2.485,.132,.117,deep)],12)
    pod(N,.152,-2.869,2.598,.073,.052,.055,ink,eye,8)
    pod(N,.377,-2.289,3.032,.073,.049,.091,ink,eye,8)
    pod(N,.411,-2.324,3.068,.027,.026,.032,cream,ivory,6)
    strip(N,[(.132,-2.56,2.517,.066,.053,clay),(.215,-2.459,2.69,.059,.049,red),
             (.178,-2.305,2.938,.044,.038,amber),(.143,-2.18,3.117,.013,.011,gold)],7,metal)
    strip('Brow'+l,[(.146,-2.173,3.127,.063,.055,deep),(.412,-2.297,3.145,.094,.048,ink),
                    (.625,-2.206,3.213,.078,.064,fir),(.873,-1.991,3.367,.012,.023,lime)],8,w=Y)
    strip(N,[(.46,-2.005,3.346,.136,.093,fir),(.597,-2.087,3.531,.124,.097,pine),
             (.789,-1.96,3.74,.05,.083,moss),(.938,-1.79,3.892,.013,.024,lime)],8)
    for j in range(3):
        x=.043+j*.075
        strip(N,[(x,-2.78,2.433,.04,.059,ink),(x,-2.784,2.348,.044,.049,cream),
                 (x,-2.771,2.302+.013*j,.03,.026,gold)],6,ivory)
    strip(N,[(.334,-2.468,2.536,.117,.144,clay),(.377,-2.549,2.41,.115,.115,cream),
             (.396,-2.617,2.241,.068,.08,gold),(.373,-2.734,2.072,.013,.014,cream)],9,ivory)
    strip(J,[(.222,-2.674,2.234,.078,.06,clay),(.227,-2.744,2.371,.055,.056,cream),
             (.241,-2.791,2.449,.013,.018,cream)],7,ivory)

    for j in range(4):
        h=.247*j
        strip(N,[(.542,-1.844,3.183-h,.211,.188,fir),(.87,-1.918,3.227-h,.267,.223,pine),
                 (1.157-h*.1,-1.709,3.302-h*1.45,.188,.176,moss),
                 (1.406-h*.136,-1.414,3.482-h*1.96,.019,.021,gold)],9,w=Y)
        strip(N,[(.443,-1.946,3.093-h,.154,.169,deep),(.677,-2.064,3.057-h,.186,.126,fir),
                 (.962,-2.001,3.122-h*1.36,.119,.136,pine),(1.19,-1.804,3.286-h*1.87,.015,.024,lime)],8,w=Y)
        x=.086+.091*j
        strip(U,[(x,-2.077,2.231,.135,.163,clay),(x+.034,-2.396,2.068,.132,.126,amber),
                 (x+.066,-2.381,1.803+.076*j,.077,.108,gold),(x+.031,-2.316,1.487+.11*j,.014,.013,cream)],8)
    # Outgrown side plates frame a broken crest.
    strip(N,[(.088,-1.963,3.319,.164,.205,clay),(.162,-1.917,3.573,.143,.219,red),
             (.131,-1.759,3.749,.117,.174,amber)],9,metal,'BRK_head_stub')
    for j in range(3):
        h=j*.197
        strip(N,[(.176,-1.857+h,3.457,.148,.147,clay),(.311+h*.4,-1.61+h,3.807,.154,.222,red),
                 (.438+h*.9,-1.288+h,4.069-h*.531,.114,.153,amber),
                 (.503+h*1.226,-.882+h,4.317-h*.713,.017,.023,cream)],9,metal,'BRK_head_tip')
    # Counterflow: long scapular mantle falls away from the sideburns.
    for j in range(6):
        h=j*.185
        strip('Ruff'+l,[(.719,-1.144+h,2.877,.362,.384,fir),(1.204,-1.038+h,3.31-.32*h,.369,.324,pine),
                         (1.743,-.886+h,3.433-.53*h,.232,.261,moss),
                         (2.234,-.548+h,3.689-.83*h,.013,.021,lime)],9,w=Y)
        strip('Ruff'+l,[(1.115,-1.116+h,2.712,.283,.271,deep),(1.579,-.96+h,3.004-.35*h,.263,.262,fir),
                         (1.982,-.793+h,3.091-.629*h,.151,.172,pine),
                         (2.293,-.465+h,3.171-.91*h,.016,.011,gold)],8,w=Y)
    for j in range(7):
        h=j*.286
        z=3.662-.605*h-.132*h*h
        x=.18+.158*sin(j*1.71)
        bone=B if j<4 else blend(B,H,.5) if j==4 else H
        strip(bone,[(x,-.734+h,z-.411,.293,.268,deep),(x+.06,-.52+h,z-.013,.32,.279,pine),
                    (x+.19,-.261+h,z+.193,.249,.191,moss),(x+.27,.258+h,z+.267,.019,.02,lime)])
    for j in range(6):
        y,z=spiral(j+1)
        x=.69*(3.5-y)
        a=-.58+.402*(j+1)
        v=V((x,y,z))
        d=V((-.69*cos(a),cos(a),sin(a)))
        n=V((.823,.567,0))
        flow(R,[(*v,.107,.114,fir),(*(v+.198*d+s*.146*n),.154,.153,pine),
                (*(v+.326*d+s*.22*n),.119,.125,moss),(*(v+.508*d+s*.233*n),.013,.017,lime)],8,('BRK_tail_tip',pelt),n)
flow(R,[(0,3.34,1.374,.195,.204,fir),(0,3.493,1.697,.216,.218,moss),
        (.017,3.55,1.766,.156,.141,amber)],11,('BRK_tail_stub',metal))
flow(R,[(.69*(3.5-spiral(i)[0]),*spiral(i),w,w,c) for i,w,c in [(11,.105,clay),(12,.159,amber),
        (13,.231,gold),(14,.206,amber),(15,.041,red)]],10,('BRK_tail_tip',hot))
for name in dict.fromkeys(k[0] for k in batch):mesh(name)

def pose(k,t):
    def pulse(x,c,l,r):
        return K.seg(x,c-l,c)*(1-K.seg(x,c,c+r))
    def beat(name,c,l,r):
        return pulse(t,c,l,r) if k==name else 0
    def signal(delay):
        if k not in ('drum','damped'):return (0,)*6
        v=t*4.8-delay
        return (pulse(v,.522,.516,.41),pulse(v,1.071,.565,.31),pulse(v,1.45,.203,.407),
                pulse(v,2.064,.514,.279)*(k=='drum'),pulse(v,2.399,.201,.368)*(k=='drum'),
                pulse(v,2.98,.578,1.764))
    load,rise,hit,rear,slam,rest=signal(0)
    cry=beat('roar',.477,.454,.523)
    flinch=beat('flinch',.17,.162,.646)
    fall=K.seg(t,.021,.381)*(1 if k=='dead' else 1-K.seg(t,.642,.978)) if k in ('topple','dead') else 0
    bite=beat('swipe',.37,.119,.395)
    coil=beat('swipe',.217,.214,.151)+beat('rush',.221,.214,.155)
    slam+=beat('smash',.434,.159,.497)
    rear+=beat('smash',.278,.269,.159)
    dash=K.seg(t,.225,.369)*(1-K.seg(t,.681,.855)) if k=='rush' else 0
    run=1 if k=='run' else .66 if k=='walk' else dash
    phase=tau*t*(6 if k=='rush' else 1)
    air=sin(phase)*(k=='idle')
    down=.327*load-.154*rise+.286*hit+.213*rest+.206*slam+.455*fall+.141*coil
    down+=run*(.13+.083*cos(2*phase))-.051*air
    pitch=7*load-14*rise+13*hit+9*rest+16*fall-8*cry-6*flinch+7*bite-5*coil-9*rear+11*slam
    pitch+=run*(4+3*cos(2*phase))+.98*air
    jaw=6+3*air-4*load+31*rise-5*hit+6*rest+39*cry+12*flinch-1*fall+26*coil-5*bite+24*rear-5*slam+6*run
    tilt=1.25*air+6*load-23*rise+5*hit+6*rest-25*cry-9*flinch+8*bite-12*coil-12*rear+9*slam-3*run+6*fall
    yaw=5*air-6*load+3*rise+9*flinch+24*fall+14*bite-17*coil+run*6*sin(phase)
    roll=3*air-7*load+5*rise+4*hit+19*flinch+18*fall+7*bite-11*coil
    p={'root':(0,0,-down),B:[(X,pitch)],N:[(X,tilt-pitch),(Y,roll),(Z,yaw)],J:[(X,jaw)]}
    g,u,h,v,j,r=signal(.103)
    p[U]=[(X,8*g-14*u+18*h-10*v+16*j-14*r+46*fall-11*cry+7*run+6*air),
          (Y,6*air+6*g-8*u+8*v+33*fall+9*flinch+run*11*sin(phase))]
    for s,l in sides:
        p['Brow'+l]=[(X,23*beat('idle',.744,.051,.066)+16*fall+9*load-11*rise+12*hit+9*flinch)]
        p['Ruff'+l]=[(Z,s*(3*air+11*g-14*u-9*h-9*cry+7*run+11*fall)),
                      (Y,s*(4*air+12*g-18*u+18*h-12*v+13*j+19*fall+6*run))]
        for f in (1,-1):
            a,b,c,start,elbow,foot=legs[s,f]
            step=phase+s*f*pi*.5
            high=run*max(0,cos(step))
            lift=(2.328*rise+1.245*rear+.512*cry+.349*flinch) if f>0 else 0
            spread=.41*fall+.368*rise-.286*rear if f>0 else .227*fall
            target=foot+V((s*(.064*high+spread),.485*run*sin(step)-lift*.163-.27*fall,.31*high+lift+down))
            parent=Quaternion(X,radians(pitch if f>0 else 0))
            shoulder=parent@(start-pivot)+pivot
            line=target-shoulder
            d=line.length
            e=line.normalized()
            upper=elbow-start; lower=foot-elbow
            l1,l2=upper.length,lower.length
            along=(d*d+l1*l1-l2*l2)/(2*d)
            pole=upper-e*upper.dot(e)
            reach=e*along+pole.normalized()*sqrt(max(0,l1*l1-along*along))
            q1=upper.rotation_difference(reach)
            q2=lower.rotation_difference(line-reach)
            q3=Quaternion(X,radians(12*high-19*lift))@Quaternion(Y,radians(s*13*lift))
            def rot(q):
                axis,angle=q.to_axis_angle()
                return [(axis,degrees(angle))]
            p[a]=rot(parent.inverted()@q1)
            p[b]=rot(q1.inverted()@q2)
            p[c]=rot(q2.inverted()@q3)
    for i,b in enumerate([T,P,R]):
        g,u,h,v,j,r=signal(.097*i)
        wave=sin(phase-.765*i)
        pan=wave*((k=='idle')*(5+i*2)+run*(6+3*i))+(6-i)*g-6*u+5*h-4*v+9*fall+9*flinch-12*bite+9*coil
        lift=4*g+6*u+7*h-4*v+9*j+3*r+5*run+3*air+4*cry+4*flinch+5*slam+3*fall
        p[b]=[(X,lift),(Z,pan)]
    return p
for name,length in dict(idle=3,walk=1.1,run=.74,swipe=1.52,smash=2,rush=3.25,
                        roar=1.75,flinch=1.5,topple=3,dead=4.6,drum=4.8,damped=4.8).items():
    K.key_action(name,length,lambda t:pose(name,t))
K.export(str(Path(__file__).resolve().parents[2]/'assets/monsters/SporeMandrill.glb'))
