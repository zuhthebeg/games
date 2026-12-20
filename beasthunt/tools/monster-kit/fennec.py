"""MirageFox: a dusk fennec that hears through the dunes.
-Y nose, +Z up, feet centred around Hips. BRK_head snap-off ear sails,
BRK_arms glass spurs, BRK_tail brush. Paw print: toes at 1.65, heel at 2.65.
Rebuild with Blender's bpy; authored weights and two-link foot placement.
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
H,B,C,N,J,T,U='Hips','Withers','Ruff','Mask','Jaw','Brush','Flame'
K.bone(H,(0,0,1.67),(0,1.16,1.75))
K.bone(B,(0,0,1.67),(0,-.93,1.86),H)
K.bone(C,(0,-.93,1.86),(0,-1.56,2.28),B)
K.bone(N,(0,-1.56,2.28),(0,-2.68,2.14),C)
K.bone(J,(0,-1.93,2.09),(0,-2.75,1.97),N)
K.bone(T,(0,1.21,1.82),(0,2.44,1.41),H)
K.bone(U,(0,2.44,1.41),(0,3.62,2.4),T)
limbs={}
for s,l in sides:
    K.bone('Ear'+l,(s*.42,-1.76,2.54),(s*1.6,-1.28,4.18),N)
    K.bone('Ruff'+l,(s*.41,-1.14,1.8),(s*.88,-.14,1.72),C)
    for front in [True,False]:
        x=s*(.7 if front else .607)
        joints=[(-.94,1.83),(-.646,1.04),(-1.258,.354)] if front else [(1.02,1.8),(.46,1.133),(1.444,.344)]
        name=('Fore' if front else 'Rear')+l
        limbs[name]=(front,s,joints)
        a,b,c=[(x,y,z) for y,z in joints]
        K.bone(name,a,b,B if front else H)
        K.bone(name+'Lo',b,c,name)
        K.bone(name+'Pad',c,(x,c[1]-.473,.165),name+'Lo')
# Surface painter. Each ring can have a different frame, pigment and weight.
def rgb(h):
    if not isinstance(h,str):
        return h
    return V(tuple((v/255)**2.2 for v in bytes.fromhex(h)))

def mix(a,b,t):
    return rgb(a).lerp(rgb(b),max(0,min(1,t)))

scales=K.material('Cashmere',(1,1,1),(.009,.003,.012),.53,rough=.88)
metal=K.material('Sunstone',(1,1,1),(.026,.009,.013),.8,rough=.32,metal=.28)
hot=K.material('Echo',(1,1,1),(.035,.95,.82),.54,rough=.21)
eye=K.material('Obsidian',(1,1,1),rough=.19)
satin=K.material('Silk',(1,1,1),(.021,.003,.013),.73,rough=.42)
skin='MirageFox'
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
        arm=bpy.data.armatures.new('MirageFoxRig')
        rig=bpy.data.objects.new('MirageFoxRig',arm)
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

ink,dark,brown,rust,red,fox,gold,bone='160d29','2d1c41','593048','923d3d','c74828','f6792e','ffb947','fff5ce'
pale,sand,mid,teal,sea='ffe8ba','febb76','473572','137a86','80ffdf'
hide,shell,glow,glass,shine=[(skin,m) for m in [scales,metal,hot,eye,satin]]
def oval(b,xyz,size,c,key=hide,n=12):
    x,y,z=xyz
    a,d,h=size
    form(b,[(x,y,z+h*sin(t),a*cos(t),d*cos(t),c) for t in [-1.51,-.87,0,.87,1.51]],n,key,'z')

def coat(i,a,p,c):
    d=sin(a)
    base=mix(c,bone,(-d-.13)*3.2)
    return mix(base,rust,(d-.74)*2.84)*(.94+.06*cos(6*a))

form([C,C,blend(C,B,.5),B,B,blend(B,H,.47),H,H,H,H,H],[
 (0,-1.59,2.21,.39,.36,fox),(0,-1.38,1.98,.602,.62,fox),
 (0,-1.19,1.85,.743,.79,fox),(0,-.908,1.777,.839,.807,red),
 (0,-.53,1.716,.827,.749,red),(0,-.18,1.695,.676,.646,rust),
 (0,.267,1.776,.582,.522,fox),(0,.682,1.784,.668,.564,fox),
 (0,1.07,1.732,.746,.647,red),(0,1.413,1.712,.583,.511,red),
 (0,1.621,1.737,.306,.309,rust)],24,tint=coat)
# Skull planes run through the bridge of the muzzle.
form(N,[(0,-1.363,2.357,.331,.327,rust),(0,-1.629,2.364,.608,.561,fox),
 (0,-1.869,2.362,.709,.621,fox),(0,-2.117,2.334,.64,.554,fox),
 (0,-2.316,2.282,.466,.372,fox),(0,-2.442,2.215,.327,.222,fox),
 (0,-2.653,2.166,.244,.152,gold),(0,-2.823,2.166,.184,.128,bone),
 (0,-2.887,2.159,.115,.092,ink)],24,tint=coat)
oval(N,(0,-2.863,2.221),(.183,.127,.115),ink,glass)
form(J,[(0,-1.93,2.036,.39,.23,sand),(0,-2.263,2.024,.36,.159,pale),
        (0,-2.49,1.969,.27,.104,bone),(0,-2.76,1.977,.155,.069,pale)])
# Long tapered brush; the cut leaves a russet dark-tipped counterweight.
flow([H,T,T,T,blend(T,U,.45),U],[(0,1.277,1.816,.271,.262,rust),
 (0,1.58,1.636,.294,.291,red),(0,1.863,1.463,.374,.322,fox),
 (0,2.167,1.373,.464,.412,red),(0,2.45,1.419,.47,.444,rust),
 (0,2.78,1.553,.345,.313,dark)],20)
flow(U,[(0,2.54,1.454,.43,.37,dark),(0,2.83,1.613,.493,.457,brown)],14,('BRK_tail_stub',metal))
tipbrush=('BRK_tail_tip',scales)
flow(U,[(0,2.721,1.533,.473,.436,ink),(.051,3.037,1.729,.583,.577,brown),
 (.204,3.273,1.991,.678,.706,red),(.515,3.491,2.279,.684,.698,fox),
 (.823,3.572,2.491,.514,.504,pale),(1.109,3.52,2.675,.397,.374,bone),
 (1.441,3.375,2.971,.187,.206,pale),(1.55,3.131,3.347,.013,.012,bone)],20,tipbrush)
# Long locks peel off the spiral in two successive whorls.
for j in range(11):
    a=tau*j/11
    u=V((.637,-.07,-.765))*cos(a)+V((-.27,.91,-.29))*sin(a)
    def tuft(v,r,w,h,c):return (*tuple(V(v)+u*r),w,h,c)
    flow(U,[tuft((.04,2.981,1.754),.35,.161,.154,rust),
      tuft((.21,3.241,1.921),.548,.26,.198,red),
      tuft((.505,3.417,2.211),.608,.214,.183,fox),
      tuft((.821,3.518,2.485),.744+.081*cos(4*a),.084,.096,gold),
      tuft((1.036+.124*cos(3*a),3.512,2.629+.193*sin(5*a)),.741,.008,.009,pale)],8,tipbrush,u)
    flow(U,[tuft((.629,3.503,2.334),.447,.12,.166,fox),
      tuft((.861,3.546,2.509),.478,.214,.201,pale),
      tuft((1.115,3.53,2.717),.397,.189,.161,bone),
      tuft((1.417,3.435,2.987),.32,.085,.097,pale),
      tuft((1.633,3.314,3.166+.235*cos(4*a)),.443,.009,.011,bone)],9,tipbrush,u)
# Throat: a keel and a folded V under the chin
flow(C,[(0,-1.357,2.26,.494,.322,gold),(0,-1.433,1.899,.552,.345,pale),
        (0,-1.427,1.623,.517,.306,bone),(0,-1.352,1.323,.342,.258,sand),
        (0,-1.281,1.146,.157,.132,pale),(0,-1.333,.974,.009,.009,bone)],16)
# Mouth lining, lip and nose
form(J,[(0,-2.097,2.102,.258,.099,brown),(0,-2.387,2.069,.27,.078,ink),
        (0,-2.612,2.043,.22,.047,dark),(0,-2.811,2.047,.117,.026,ink)],14,glass)
form(N,[(0,-2.31,2.567,.122,.065,rust),(0,-2.46,2.411,.115,.067,red),
        (0,-2.66,2.315,.09,.029,fox),(0,-2.833,2.244,.068,.039,dark)],10)
# Crest sweeping the other way over the brow
flow(N,[(0,-2.311,2.456,.047,.028,sand),(0,-2.209,2.688,.155,.076,gold),
        (0,-1.991,2.885,.208,.107,gold),(0,-1.632,2.958,.177,.101,fox),
        (0,-1.252,3.068,.012,.009,red)],12)

for s,l in sides:
    def line(b,rows,key=hide,width=X,n=10):
        flow(b,[(s*x,*r) for x,*r in rows],n,key,width)
    def spot(b,p,v,c,key=hide,n=10):
        oval(b,(s*p[0],*p[1:]),v,c,key,n)
    E='Ear'+l
    base='BRK_head_stub'+l
    tip='BRK_head_tip'+l
    def ear(i,row,a):
        x,y,z,w,h,c=row
        u=w*cos(a)
        v=sin(a)
        shade=mix(brown,ink,(-v-.76)*4.17) if v<-.61 else mix(c,bone,.9) if v<-.38 else c
        if v>=.38:shade=mix(c,dark,.49+.439*cos(a*6))
        return (s*(x+u*.823),y+v*h+.29*u-.63*w*cos(a)**2,z-.57*u),shade
    rings=[(.387,-1.809,2.478,.215,.142,red),(.572,-1.705,2.714,.379,.192,fox),
           (.804,-1.624,2.948,.514,.213,red),(.98,-1.573,3.15,.558,.213,red),
           (1.198,-1.495,3.401,.57,.189,fox),(1.369,-1.409,3.69,.489,.164,fox),
           (1.495,-1.316,4.022,.351,.117,gold),(1.596,-1.224,4.329,.194,.079,dark),
           (1.728,-1.144,4.646,.015,.013,ink)]
    weave(hide,E,rings[:3],32,ear)
    weave((base,metal),E,rings[2:4],32,ear)
    weave((tip,scales),E,rings[3:],32,ear)
    # Rims and capillary veins terminate at the glassy fracture plane.
    for sign in [-1,1]:
        rim=[]; vein=[]; welt=[]
        for j,row in enumerate(rings):
            x,y,z,w,h,c=row
            for dst,q,d,m in [(rim,.942,-.007,1),(vein,.56,-.009,.60),(welt,.427,.005,.62)]:
                u=q*sign*w
                yy=y+(-1 if d<0 else 1)*h*(1-q*q)**.5+.29*u-.63*w*q*q+d
                r=max(.013,w*.159)*m
                dst.append((x+u*.823,yy,z-.57*u,r,r*1.09,gold if j<6 else pale))
        line(E,rim[1:4],hide)
        line(E,rim[3:],(tip,metal))
        line(E,vein[3:-1],(tip,hot),X,7)
        line(E,welt[3:-1],(tip,hot),X,8)
    for j in range(3):
        line(E,[(.609+j*.129,-1.783,2.757-j*.088,.077,.091,sand),
         (.672+j*.133,-1.838,2.896-j*.076,.122,.091,pale),
         (.713+j*.17,-1.827,3.041-j*.065,.071,.067,pale),
         (.7+j*.251,-1.831,3.246-j*.05,.011,.013,bone)])
    line(E,[(.954,-1.788,3.15,.033,.061,teal),(1.199,-1.681,3.403,.104,.048,sea),
            (1.361,-1.569,3.691,.043,.022,teal),(1.479,-1.435,3.976,.009,.008,sea)],(tip,hot))
    # Pearl cheeks, kohl and eyebrows; pupils pinched toward the muzzle.
    line(N,[(.208,-2.268,2.303,.078,.138,dark),(.362,-2.307,2.395,.176,.163,ink),
            (.574,-2.161,2.475,.124,.142,ink),(.739,-1.868,2.591,.018,.013,dark)],shine,Z,14)
    line(N,[(.222,-2.407,2.345,.01,.016,teal),(.335,-2.426,2.39,.065,.067,sea),
            (.442,-2.359,2.434,.077,.084,sea),(.562,-2.266,2.498,.014,.017,teal)],glow,Z,14)
    spot(N,(.359,-2.478,2.399),(.024,.036,.077),ink,glass)
    spot(N,(.345,-2.504,2.426),(.012,.014,.019),bone,shine,7)
    line(N,[(.167,-2.449,2.374,.027,.042,rust),(.303,-2.399,2.51,.087,.113,red),
            (.48,-2.283,2.635,.087,.137,fox),(.657,-2.056,2.731,.039,.058,gold),
            (.718,-1.789,2.778,.011,.013,pale)],hide,Z,12)
    line(N,[(.27,-2.461,2.277,.043,.028,pale),(.445,-2.319,2.213,.085,.114,bone),
            (.64,-2.097,2.218,.184,.113,bone),(.881,-1.841,2.312,.077,.061,pale),
            (1.037,-1.615,2.448,.013,.011,gold)],hide,Z)
    for j in range(3):
        line(N,[(.361,-2.166,2.164-j*.055,.107,.139,sand),
           (.592,-1.987,2.159-j*.081,.175,.146,pale),(.785,-1.816,2.139-j*.105,.117,.126,bone),
           (.98-j*.091,-1.502+j*.116,2.114-j*.147,.013,.009,pale)],hide,Z)
    line(N,[(.214,-2.497,2.117,.065,.064,bone),(.211,-2.503,2.007,.043,.051,pale),
            (.198,-2.483,1.895,.009,.012,bone)],shine)
    # Throat and scapular feathering
    for j in range(4):
        line('Ruff'+l,[(.396,-1.359,2.157-.147*j,.142,.173,fox),
          (.614,-1.245,2.12-j*.158,.244,.19,gold),(.826,-1.037,2.164-.194*j,.189,.206,pale),
          (.964,-.789,2.202-j*.247,.126,.11,bone),
          (1.055-j*.062,-.414-j*.04,2.287-j*.318,.01,.013,pale)])
        line(C,[(.117+j*.147,-1.589+j*.037,1.962,.136,.167,gold),
          (.128+j*.154,-1.613+j*.045,1.674,.171,.179,pale),
          (.142+j*.171,-1.527+j*.062,1.423,.093,.094,bone),
          (.178+j*.19,-1.506+j*.091,1.105+j*.071,.011,.015,pale)])
    line(B,[(.418,-1.025,2.356,.214,.192,fox),(.46,-.828,2.407,.217,.131,red),
         (.405,-.481,2.445,.124,.091,rust),(.242,-.088,2.442,.011,.012,dark)])
    for j in range(3):
        line([B,B,blend(B,H,.4),H],[(.317,-.913,2.173-j*.124,.113,.124,fox),
           (.672,-.566,2.074-j*.112,.169,.121,red),(.699,-.176,1.977-j*.143,.107,.093,rust),
           (.652,.247+j*.051,2.11-j*.208,.009,.009,brown)])

    for front in [True,False]:
        name=('Fore' if front else 'Rear')+l
        lo,pad=name+'Lo',name+'Pad'
        x=.7 if front else .607
        y=-1.258 if front else 1.444
        if front:
            rows=[(.49,-.79,2.306,.23,.237,red),(.618,-.958,2,.383,.396,fox),
                  (.69,-.918,1.61,.358,.399,fox),(.712,-.703,1.269,.284,.332,red),
                  (.7,-.646,1.059,.249,.273,rust),(.7,-.803,.865,.213,.214,dark),
                  (.7,-1.101,.59,.162,.166,ink),(.7,y,.356,.189,.169,dark),(.7,y,.22,.21,.19,dark)]
        else:
            rows=[(.39,1.02,2.191,.197,.239,red),(.529,1.019,1.951,.387,.434,fox),
                  (.607,.873,1.638,.395,.563,fox),(.611,.649,1.314,.349,.459,red),
                  (.613,.506,1.125,.294,.359,fox),(.607,.892,.927,.231,.324,rust),
                  (.607,1.327,.738,.197,.345,dark),(.607,1.576,.612,.169,.198,ink),(.607,y,.371,.171,.175,ink),(.607,y,.209,.187,.192,dark)]
        form([blend(B if front else H,name,.3),name,name,name,blend(name,lo,.52),lo,lo]+([] if front else [lo])+[blend(lo,pad,.39),pad],
             [(s*x0,*r) for x0,*r in rows],14,hide,'z')
        form(pad,[(s*x,y,.406,.163,.157,dark),(s*x,y-.067,.28,.255,.288,ink),
             (s*x,y-.151,.17,.302,.363,dark),(s*x,y-.161,.023,.298,.344,ink)],14,hide,'z')
        # Split the dark stocking with a cinnamon chevron on the hock.
        if not front:
            line(lo,[(.642,1.05,.85,.094,.071,brown),
               (.757,1.321,.791,.072,.093,rust),(.739,1.497,.751,.082,.085,red),
               (.713,1.851,.799,.009,.014,gold)],hide,Z)
            line(lo,[(.68,1.279,.711,.067,.086,dark),
               (.771,1.482,.642,.059,.068,rust),(.726,1.753,.639,.013,.009,fox)],hide,Z)
        for j in range(3):
            u=x+.14-j*.139
            line(pad,[(u,y+.057,.255,.051,.069,dark),
                 (u,y-.091,.294,.076,.053,brown),(u,y-.243,.253,.048,.044,mid),
                 (u,y-.386,.206,.009,.008,dark)],hide,X,8)
        for j in [-1,0,1]:
            u=x+j*.179
            v=y-.493+.071*abs(j)
            form(pad,[(s*u,v+.163,.261,.072,.107,dark),(s*u,v+.083,.215,.116,.157,brown),
                (s*u,v+.056,.135,.121,.167,dark),(s*u,v+.061,.019,.11,.146,ink)],10,hide,'z')
            line(pad,[(u,v,.149,.077,.067,rust),(u,v-.129,.137,.061,.061,gold),
                 (u,v-.234,.031,.009,.01,pale)],shell,X,8)
        if front:
            line(lo,[(.773,-.829,.892,.173,.185,ink),(.98,-.848,.823,.171,.159,gold)],('BRK_arms_stub'+l,metal),Y)
            line(lo,[(.956,-.874,.808,.164,.141,brown),(1.177,-.758,.926,.172,.153,fox),
                     (1.421,-.592,1.216,.017,.018,gold)],('BRK_arms_tip'+l,metal),Y)
            line(lo,[(.969,-.91,.849,.07,.076,teal),(1.158,-.866,.945,.061,.067,sea),
                 (1.411,-.607,1.201,.009,.011,gold)],('BRK_arms_tip'+l,hot),Y)
            line(lo,[(.926,-.828,.767,.071,.088,rust),(1.172,-.834,.793,.114,.082,gold),
                 (1.408,-.781,.903,.011,.013,pale)],('BRK_arms_tip'+l,metal),Y)
        else:
            for j in range(3):
                line(name,[(.534,1.102,2.14-.114*j,.178,.099,red),
                   (.75,1.174,2.027-.147*j,.182,.173,fox),
                   (.83,1.353,1.946-.168*j,.119,.108,gold),
                   (.803,1.57+.051*j,1.993-.261*j,.013,.011,pale)])
                line(name,[(.913,.976,1.931-j*.107,.056,.097,dark),
                   (.971,.828,1.789-j*.105,.062,.091,brown),
                   (.965,.625,1.705-j*.111,.063,.066,rust),
                   (.917,.411,1.683-j*.107,.011,.011,gold)])
    for j in range(4):
        line(N,[(.237,-2.567+.052*j,2.134+.023*j,.026,.013,brown),
           (.475,-2.495+.037*j,2.159+.011*j,.019,.012,bone),
           (.758,-2.432+.024*j,2.167-.026*j,.011,.01,pale),
           (1.003-.044*j,-2.244+.046*j,2.209-.054*j,.002,.002,pale)],shine,Z,6)
    for j in range(3):
        line(T,[(.174,1.651,1.604,.152,.149,red),(.277,1.869,1.604-j*.141,.161,.191,fox),
           (.376,2.131,1.673-j*.233,.147,.155,red),
           (.502,2.412,1.821-j*.338,.011,.012,dark)])
for j in range(6):
    b=B if j<3 else H
    y=-1.207+.349*j
    z=[2.444,2.511,2.373,2.262,2.222,2.235][j]
    flow(b,[(0,y,z-.139,.217,.163,rust),(0,y+.144,z,.238,.147,red),
        (0,y+.391,z+.069,.123,.074,fox),(0,y+.588,z+.152,.012,.014,gold)],10)
for name in dict.fromkeys(k[0] for k in batch):mesh(name)

def solve(p,name,joints,front,drop,pitch,slide,lift):
    # Planar IK: plant paws even when the shoulder pitches down. The elbow
    # points back, the stifle forward. Counter-rotate the toes at push-off.
    (y,z),(u,v),(r,h)=joints
    a,b=hypot(u-y,v-z),hypot(r-u,h-v)
    e=radians(pitch)
    dy=r+slide-(y*cos(e)-(z-1.67)*sin(e))
    dz=h+lift-(1.67+drop+y*sin(e)+(z-1.67)*cos(e))
    d=hypot(dy,dz)
    def angle(a,b):return degrees(acos(max(-1,min(1,(a*a+d*d-b*b)/(2*a*d)))))
    axis=degrees(atan2(dy,-dz))
    sign=1 if front else -1
    upper=axis+angle(a,b)*sign-degrees(atan2(u-y,z-v))
    lower=axis-angle(b,a)*sign-degrees(atan2(r-u,v-h))
    p[name]=[(X,upper-pitch)]
    p[name+'Lo']=[(X,lower-upper)]
    p[name+'Pad']=[(X,-lower+lift*19)]

def pose(k,t):
    def pulse(x,c,l,r):return K.seg(x,c-l,c)*(1-K.seg(x,c,c+r))
    def beat(name,c,l,r):return pulse(t,c,l,r) if k==name else 0
    def stamp(delay=0):
        if k not in ('spoor','scuff'):return (0,)*6
        u=t*5.4-delay
        second=k=='spoor'
        return (pulse(u,.68,.631,.619),pulse(u,1.31,.682,.332),pulse(u,1.67,.298,.464),
           pulse(u,2.31,.529,.307)*second,pulse(u,2.669,.291,.557)*second,
           pulse(u,3.61 if second else 2.633,.978 if second else .977,1.76 if second else 2.75))
    load,up,strike,coil,hit,rest=stamp()
    cry=beat('roar',.4,.37,.547)
    recoil=beat('flinch',.19,.17,.728)
    fall=K.seg(t,.018,.329)*(1 if k=='dead' else 1-K.seg(t,.637,.983)) if k in ('topple','dead') else 0
    lunge=beat('swipe',.381,.142,.364)
    pull=beat('swipe',.214,.203,.14)
    slam=beat('smash',.469,.16,.418)
    rear=beat('smash',.306,.284,.146)
    dash=K.seg(t,.219,.318)*(1-K.seg(t,.636,.744)) if k=='rush' else 0
    ready=beat('rush',.209,.204,.121)
    run=1 if k=='run' else .59 if k=='walk' else dash
    f=tau*t*(4 if k=='rush' else 1)
    idle=k=='idle'
    breath=sin(f)*idle
    def ripple(n):return run*sin(f-n)+idle*.63*sin(f-n)
    press=load+.67*ready
    bow=strike+.97*hit+.94*slam
    rise=up+.97*coil+.97*rear
    drop=.034*breath-.256*press-.137*rise-.249*bow-.194*rest-.081*lunge-.706*fall-.118*recoil+run*(-.154+.085*cos(f*2))
    pitch=breath+8*press-22*rise+14*bow+8*rest-6*pull+10*lunge-6*cry-7*recoil+5*fall+run*(3+4*cos(f))
    neck=-3*breath+17*press-5*rise+15*bow+11*rest+6*pull+14*lunge-15*cry-11*recoil+18*fall+run*(9+3*sin(f))
    tilt=2*breath-18*press+19*rise-11*bow-12*rest-9*pull-23*lunge-23*cry+6*recoil-11*fall+run*(-13+3*cos(f))
    yaw=5*breath+14*load-13*up+6*strike+14*coil-7*hit-13*rest+21*recoil-11*fall+13*pull-12*lunge+run*3*sin(f)
    p={'root':(0,0,drop),B:[(X,pitch)],C:[(X,neck),(Z,yaw*.26)],
       N:[(X,tilt),(Z,yaw),(Y,-14*fall+12*recoil+8*load-6*coil)],
       J:[(X,1+breath+7*rise+9*bow+6*rest+24*cry+23*pull+8*lunge+7*fall+4*run)]}
    for name,(front,s,joints) in limbs.items():
        g=f+(pi if s<0 else 0)+(0 if front else pi+.33)
        lift=run*.353*max(0,sin(g))**2
        slide=run*(.546 if front else .611)*cos(g)
        if front:
            lift+=.891*rise+.107*s*(up-coil)+.262*pull
            slide+=.199*rise-.348*bow-.217*lunge-.583*fall
        else:
            slide+=.212*fall+.149*rise
        solve(p,name,joints,front,drop,pitch if front else 0,slide,lift)
    for s,l in sides:
        a,b,c,d,e,h=stamp(.097+s*.043)
        p['Ear'+l]=[(Y,s*(5*ripple(.73)+9*a-18*b+27*c-17*d+21*e+15*h-13*cry+32*recoil+9*fall-12*rear+27*slam+11*run)),
                     (Z,s*(7*ripple(1.54)+10*a-10*b+24*c-14*d+28*e+17*h+6*fall+17*run+16*lunge)),
                     (X,-9*ripple(.42)-14*a-11*c-9*e-14*fall-12*run)]
        p['Ruff'+l]=[(X,7*ripple(.66)+12*a+11*b-17*c+12*d-16*e+9*cry-9*recoil-7*fall+7*rear-12*slam)]
    a,b,c,d,e,h=stamp(.114)
    p[T]=[(X,6*ripple(.41)+3*a+16*b-13*c+15*d-5.65*hit+6*h+11*recoil+11*cry+1*fall+6*run),
          (Z,11*ripple(1.1)+6*a+16*b-9*d+21*fall+14*recoil)]
    a,b,c,d,e,h=stamp(.271)
    p[U]=[(X,8*ripple(1.36)+13*a+8*b-17*c+11*d-49*hit-6*h-11*recoil-29*fall-18*run),
          (Y,11*ripple(1.47)+13*recoil-14*fall+18*c-11*e)]
    return p

for name,length in dict(idle=3,walk=1.12,run=.73,swipe=1.52,smash=2,rush=3.25,
                        roar=1.75,flinch=1.5,topple=3,dead=4.6,spoor=5.4,scuff=5.4).items():
    K.key_action(name,length,lambda t:pose(name,t))
K.export(str(Path(__file__).resolve().parents[2]/'assets/monsters/MirageFox.glb'))
