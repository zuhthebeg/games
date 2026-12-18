"""Kiln Hammer • a shovel-snouted shark that sleds down hot ash screes.
-Y forward, Z up. Hammer ridge, pectoral shears and caudal fork fracture.
Shares the ring loft and per-vertex paint method used in caiman.py.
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
H,B,N,J,T,P,R,U='Hips','Torso','Skull','Jaw','Tail','Peduncle','Fork','Sail'
K.bone(H,(0,0,1.26),(0,1,1.21))
K.bone(B,(0,0,1.26),(0,-1.51,1.63),H)
K.bone(N,(0,-1.51,1.63),(0,-3.26,1.75),B)
K.bone(J,(0,-1.96,1.64),(0,-3.01,1.15),N)
K.bone(U,(0,-.12,2.27),(0,.64,4.1),B)
K.bone(T,(0,.62,1.18),(0,1.95,1.15),H)
K.bone(P,(0,1.95,1.15),(0,3.07,1.23),T)
K.bone(R,(0,3.07,1.23),(0,4.22,2.84),P)
for s,l in sides:
    K.bone('Wing'+l,(s*.89,-.58,1.24),(s*2.29,.07,.49),H)
    K.bone('Tip'+l,(s*2.29,.07,.49),(s*3.28,.75,.74),'Wing'+l)
    K.bone('Lid'+l,(s*2.23,-2.78,2.12),(s*2.29,-3.06,2.11),N)
    K.bone('Gill'+l,(s*1.04,-1.23,1.65),(s*1.35,-.51,1.62),B)
# Surface painter. Each ring can have a different frame, pigment and weight.
def rgb(h):
    if not isinstance(h,str):
        return h
    return V(tuple((v/255)**2.2 for v in bytes.fromhex(h)))

def mix(a,b,t):
    return rgb(a).lerp(rgb(b),max(0,min(1,t)))

pelt=K.material('Hide',(1,1,1),(.004,.014,.021),1,rough=.62)
metal=K.material('Lacquer',(1,1,1),(.024,.008,.017),1,rough=.36,metal=.24)
hot=K.material('Melt',(1,1,1),(1,.14,.008),.74,rough=.24)
eye=K.material('Obsidian',(1,1,1),rough=.2)
iris=K.material('Amber',(1,1,1),(1,.411,.019),1.46,rough=.19)
silk=K.material('Azure',(1,1,1),(.012,.17,.4),.79,rough=.47)
ivory=K.material('Pearl',(1,1,1),(.22,.31,.37),.43,rough=.32)
skin='KilnHammer'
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
        arm=bpy.data.armatures.new('Furnace')
        rig=bpy.data.objects.new('Furnace',arm)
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

coal,ink,slate,sea,foam='141329','27233e','395273','538aa4','b6e1d7'
bone,ash,slag,rust,lava,amber='fff0bc','b2979a','5e2838','bd3924','ff6324','ffcd50'

def flank(i,a,p,c):
    return mix(c,foam,(-sin(a)-.39)*1.66)*(.93+.11*cos(6*a-.8*i)+.086*sin(13*a+.42*i))
# Low, flat ventral skids support the spine, not the tips of the fins.
form([N,N,blend(N,B,.34),blend(N,B,.79),B,B,blend(B,H,.36),H,blend(H,T,.19),blend(H,T,.78),T,
      blend(T,P,.46),P,blend(P,R,.22),R],[
 (0,-2.93,1.94,.45,.238,ink),(0,-2.59,1.91,.91,.521,slate),(0,-2.08,1.85,.99,.72,slate),
 (0,-1.56,1.68,1.12,.893,sea),(0,-1.11,1.53,1.24,1.125,slate),(0,-.62,1.36,1.315,1.231,slate),
 (0,-.27,1.31,1.34,1.271,sea),(0,.21,1.27,1.29,1.251,slate),(0,.63,1.21,1.11,1.166,slate),
 (0,1.1,1.17,.94,1,sea),(0,1.55,1.156,.74,.792,slate),(0,1.945,1.15,.55,.611,ink),
 (0,2.39,1.174,.404,.46,slate),(0,2.852,1.21,.278,.311,slate),(0,3.35,1.315,.21,.236,ink)],28,tint=flank)
# Hammer: scalloped leading edge rolls up to protect the wide-set eyes.
for s,l in sides:
    def side(b,rows,n=10,mat=pelt,name=skin,w=X):
        flow(b,[(x*s,*rest) for x,*rest in rows],n,(name,mat),w)
    def cross(b,rows,n=14,mat=pelt,name=skin):
        form(b,[(x*s,*rest) for x,*rest in rows],n,(name,mat),'x',flank)
    cross(N,[(0,-2.81,2.034,.629,.43,slate),(.41,-2.83,2.04,.684,.46,slate),
             (.874,-2.787,2.036,.67,.44,slate),(1.31,-2.84,2.018,.499,.311,sea),
             (1.79,-2.746,1.982,.527,.342,slate),(2.18,-2.584,1.946,.701,.484,slate),
             (2.515,-2.461,1.964,.56,.406,ink),(2.648,-2.381,1.99,.369,.247,sea)],20)
    side(N,[(2.207,-2.853,1.966,.279,.239,coal),(2.28,-3.073,1.962,.259,.221,amber),
            (2.31,-3.175,1.966,.111,.144,coal)],12,iris)
    side(N,[(.17,-3.136,2.204,.204,.116,rust),(.835,-3.356,2.186,.175,.178,amber),
            (1.76,-3.194,2.112,.136,.187,lava),(2.57,-2.977,2.266,.048,.14,slag)],10,metal,'BRK_head_tip',Y)
    side(N,[(.26,-3.173,2.179,.21,.101,slag),(1.32,-3.166,2.096,.172,.15,rust)],10,metal,'BRK_head_stub',Y)
    cross('Wing'+l,[(.734,-.46,1.41,.68,.486,slate),(1.31,-.537,1.09,.832,.551,sea),
        (1.73,-.362,.758,.773,.47,slate),(2.109,-.11,.461,.72,.318,ink),(2.45,.22,.33,.656,.31,sea),
        (2.66,.702,.304,.513,.217,ink)],16)
    cross('Tip'+l,[(2.21,.08,.445,.636,.209,ink),(2.793,.26,.522,.73,.211,slate),
        (3.177,.639,.666,.581,.16,sea),(3.62,1.465,.86,.062,.026,amber)],12,metal,'BRK_arms_tip'+l)
    cross('Wing'+l,[(1.91,-.326,.59,.37,.16,slag),(2.51,.01,.436,.544,.16,rust)],10,metal,'BRK_arms_stub'+l)
    cross(T,[(.451,1.16,.811,.605,.396,slate),(.86,1.309,.591,.607,.369,sea),
             (1.24,1.71,.347,.513,.239,slate),(1.48,2.437,.241,.07,.067,ink)])
form(J,[(0,-1.71,1.52,.83,.424,slate),(0,-2.17,1.354,.976,.453,ash),
        (0,-2.69,1.277,.874,.31,foam),(0,-3.056,1.253,.561,.174,bone),(0,-3.114,1.346,.39,.082,slag)],18)
form(N,[(0,-1.893,1.643,1.015,.386,coal),(0,-2.545,1.581,.97,.36,slag),
        (0,-2.979,1.623,.719,.189,coal)],18)
def sail(b,rows,name=skin,mat=pelt):
    form(b,[(0,*r) for r in rows],14,(name,mat),'z')
sail(U,[(.014,2.12,.495,1.17,ink),(.036,2.728,.412,.91,slate),(.035,3.19,.273,.547,sea),
        (.257,3.777,.178,.361,ink),(.537,4.218,.116,.21,rust),(1.042,4.68,.018,.026,amber)])
sail(R,[(2.98,1.146,.163,.29,slate),(3.434,1.698,.225,.441,ink),
        (3.765,2.27,.159,.441,sea),(4.262,3.193,.078,.283,rust),(4.796,3.868,.018,.021,amber)],'BRK_tail_tip')
sail(R,[(3.151,1.459,.132,.291,ink),(3.355,1.133,.172,.463,slate),(3.772,.664,.117,.494,rust),
        (4.573,.262,.014,.028,amber)],'BRK_tail_tip')
sail(R,[(3.067,1.021,.122,.196,ink),(3.259,1.242,.258,.364,slate),(3.286,1.542,.172,.256,rust)],'BRK_tail_stub')
# Counterpressure plates and live tissue.
# Countershaded hammer. A cutting seam of hot ore is visible between
# the black upper lip and the angled teeth of the breakable plough.
for s,l in sides:
    def fin(b,rows,n=9,mat=pelt,name=skin,w=X):
        flow(b,[(x*s,*rest) for x,*rest in rows],n,(name,mat),w)
    def across(b,rows,n=10,mat=pelt,name=skin):
        form(b,[(x*s,*rest) for x,*rest in rows],n,(name,mat),'x')
    def strake(b,rows,n=9,mat=pelt,name=skin):
        fin(b,rows,n,mat,name,Y)
    strake(N,[(0,-3.254,1.995,.134,.101,coal),(.418,-3.499,1.995,.123,.12,ink),
              (1.37,-3.294,1.925,.117,.09,coal),(2.148,-3.095,1.851,.19,.1,ink)],10)
    strake(N,[(0,-3.314,2.134,.193,.151,ink),(.54,-3.412,2.207,.177,.249,ink),
              (1.36,-3.286,2.234,.123,.172,slate),(2.078,-3.023,2.402,.16,.093,coal)],10,metal,'BRK_head_stub')
    # A split chisel, not round nodules: a broken rock face on a sloping
    # bedsill. The lower edge glows through the cleavage planes.
    for j in range(4):
        x=.008+.408*j
        z=2.174+.074*j
        y=-3.464+.058*j
        def ore(i,r,a):
            q,h=[(-1,0),(-1,.66),(-.63,1),(.74,.94),(1,.71),(1,0),(.77,-.34),(-.84,-.34)][round(8*a/tau)%8]
            d,offset,level,w,rise,tint=r
            u=x+offset+q*w
            return (s*u,y+d+.062*q,z+level+h*rise+.062*q),mix(tint,slate,.24*h)
        weave(('BRK_head_tip',metal),N,[(.422,.186,-.128,.213,.196,coal),(.104,.227,-.06,.202,.299,ink),
             (-.161,.287,.023,.197,.297,slag),(-.249,.33,.074,.159,.247,rust),
             (-.273,.347,.127,.144,.182,ink),(-.279,.362,.143,.117,.133,slate)],8,ore)
        fin(N,[(x+.087,y+.026,.032+z,.116,.163,rust),(x+.12,y-.196,.093+z,.092,.149,lava),
               (x+.213,y-.283,.119+z,.052,.098,amber),(x+.396,y-.29,.111+z,.022,.064,lava)],7,hot,w=Z,name='BRK_head_tip')
    # Far-set eyes sit in a hood of blue-black glass, pupil under a mobile lid.
    fin(N,[(2.288,-2.545,2.06,.426,.384,slate),(2.312,-2.999,1.99,.387,.367,ink),
           (2.338,-3.236,1.946,.358,.276,coal),(2.354,-3.276,1.95,.254,.21,slag)],16,eye)
    fin(N,[(2.318,-3.219,1.947,.244,.184,lava),(2.383,-3.311,1.95,.218,.174,amber),
           (2.415,-3.356,1.952,.106,.148,bone)],16,iris)
    fin(N,[(2.354,-3.255,1.972,.087,.161,ink),(2.392,-3.365,1.969,.067,.146,coal),
           (2.409,-3.391,1.969,.03,.071,coal)],10,eye)
    fin(N,[(2.446,-3.323,2.033,.041,.036,bone),(2.466,-3.397,2.049,.024,.026,bone)],8,ivory)
    strake('Lid'+l,[(1.815,-3.112,2.055,.114,.122,ink),(2.143,-3.301,2.079,.143,.118,coal),
               (2.559,-3.284,2.227,.161,.122,slate),(2.846,-3.069,2.373,.057,.031,sea)])
    across(N,[(2.238,-2.54,2.119,.571,.321,slate),(2.556,-2.421,2.112,.62,.336,ink),
              (2.741,-2.264,2.269,.456,.245,slate),(2.905,-1.828,2.591,.026,.056,sea)],10,metal)
    for i in range(3):
        h=.217*i
        fin(N,[(2.49,-2.833+h,1.987,.119,.24,coal),(2.682,-2.678+h,2,.069,.216,rust),
               (2.726,-2.517+h,2.183,.021,.052,amber)],7,hot,w=Y)
    fin(N,[(.817,-3.126,1.962,.198,.154,sea),(.929,-3.401,1.943,.167,.129,coal),
           (.926,-3.462,1.936,.089,.066,ink)],10,eye)
    # Recessed tooth bed; short teeth return along the edge of the mandible.
    for i in range(7):
        x=.081+.148*i
        y=-3.171+.631*x*x
        z=1.797-.116*x
        fin(N,[(x,y+.061,z+.131,.132,.152,ink),(x,y-.004,z,.105,.096,ash),
               (x+.029,y-.047,z-.114,.071,.054,bone),(x+.038,y-.029,z-.274-.054*(i%2),.009,.009,bone)],7,ivory)
        fin(J,[(x-.061,y+.176,1.296,.106,.099,slag),(x-.061,y+.096,1.354,.079,.079,bone),
               (x-.079,y+.011,1.52+.044*(i%2),.013,.02,foam)],7,ivory)
    fin(J,[(.087,-3.031,1.236,.129,.127,foam),(.635,-2.961,1.186,.163,.161,foam),
           (.92,-2.51,1.192,.144,.173,ash),(.998,-1.954,1.536,.127,.164,sea)],10,w=Z)
    # Gill covers, black-edged slits, and the thin trailing hot ribbons.
    for j in range(5):
        a=j*.235
        x=.97+.35*a
        y=-1.776+a
        z=1.792-.24*a
        fin('Gill'+l,[(x-.39,y+.29,z+.59,.257,.234,slate),(x+.035,y,z+.368,.251,.213,sea),
               (x+.127,y+.038,z-.034,.211,.232,ink),(x+.036,y+.115,z-.465,.186,.169,slate),
               (x-.12,y+.325,z-.801,.047,.074,foam)])
        fin('Gill'+l,[(x-.077,y+.029,z+.564,.079,.141,rust),(x+.247,y+.091,z+.204,.112,.058,amber),
                       (x+.277,y+.159,z-.145,.082,.062,lava),(x+.086,y+.254,z-.611,.036,.041,rust)],8,hot)
    # Layered basalt runners encase the wrist; outboard edges chip away.
    for i in range(4):
        a=i*.298
        fin('Wing'+l,[(1.153,-.941+a,1.186,.22,.211,sea),(1.64,-.956+a,1.102,.24,.221,slate),
                      (2.066,-.64+a,.67,.252,.198,ink),(2.489,-.164+a,.45,.073,.103,sea)],10,metal,w=Y)
        fin('Tip'+l,[(2.289,-.256+a,.426,.201,.167,slag),(2.906-.061*i,-.261+a,.616,.229,.209,ink),
               (3.443-.108*i,.011+1.22*a,.94,.203,.16,slate),
               (3.837-.182*i,.449+1.449*a,1.424-.09*i,.022,.018,amber)],8,metal,'BRK_arms_tip'+l,Y)
        fin('Tip'+l,[(2.432,-.398+a,.5,.067,.109,rust),(2.99-.061*i,-.391+a,.719,.087,.141,amber),
               (3.439-.108*i,-.122+1.22*a,1.046,.073,.121,lava),
               (3.788-.182*i,.367+1.449*a,1.401-.09*i,.014,.023,rust)],7,hot,'BRK_arms_tip'+l,Y)
    for j in range(4):
        h=.225*j
        fin(T,[(.604,1.09+h,.75,.225,.246,slate),(1.12,1.221+h,.458,.145,.153,ink),
               (1.49,1.46+h,.396,.11,.092,sea),(1.87-.28*h,1.81+h,.414,.021,.021,foam)],8,w=Y)
    # Fused scoria on the shoulders; a pale lateral line tapers at the keel.
    for j in range(8):
        a=j*.413
        y=-1.271+a
        x=.52+.212*sin(pi*j/7)
        z=[2.438,2.481,2.42,2.371,2.261,2.136,1.929,1.757][j]
        b=B if j<4 else T
        fin(b,[(x-.247,y-.228,z-.245,.24,.235,ink),(x,y,z-.031,.254,.18,slate),
               (x+.123,y+.291,z+.038,.166,.166,ink),(x+.127,y+.713,z-.036,.021,.023,sea)],7,metal)
    fin([H,H,T,T,P,P,R],[(1.21,.092,1.41,.107,.069,slate),(1.142,.642,1.291,.063,.058,foam),
        (.929,1.11,1.263,.055,.048,foam),(.745,1.547,1.213,.061,.043,sea),
        (.449,2.221,1.214,.044,.039,foam),(.303,2.772,1.233,.034,.038,foam),(.157,3.312,1.351,.019,.023,sea)])
    # Fumarole chimneys laid into the dorsal fin.
    for j in range(5):
        a=j*.236
        fin(U,[(.147,-.785+a,2.438,.203,.236,coal),(.307,-.511+a,2.854,.153,.178,slate),
               (.196,-.202+a*.98,3.584-.169*j,.134,.163,ink),
               (.115,.236+a,4.201-.265*j,.092,.144,slag),
               (.081,.515+a,4.548-.288*j,.036,.082,rust)],9,metal)
        fin(U,[(.274,-.528+a,2.69,.103,.101,rust),(.411,-.436+a,2.873,.065,.093,lava),
               (.298,-.136+a,3.609-.185*j,.062,.073,amber),
               (.176,.266+a,4.217-.269*j,.044,.098,lava),(.077,.553+a,4.572-.29*j,.023,.047,amber)],7,hot)
    for i in range(4):
        h=.428*i
        fin(R,[(.05,3.39+.61*h,1.582+h,.151,.224,slate),(.122,3.807+.539*h,1.955+h,.107,.235,ink),
               (.118,4.246+.32*h,2.146+h,.077,.132,rust),(.056,4.616+.231*h,2.152+1.163*h,.014,.023,amber)],8,metal,'BRK_tail_tip')
        fin(R,[(.172,3.44+.61*h,1.559+h,.051,.089,rust),(.192,3.859+.54*h,1.869+h,.038,.091,lava),
               (.148,4.214+.343*h,2.121+h,.034,.074,amber)],7,hot,'BRK_tail_tip')
    fin(R,[(.133,3.247,1.199,.084,.12,slate),(.145,3.819,.639,.064,.193,lava),
           (.021,4.48,.312,.014,.04,amber)],7,hot,'BRK_tail_tip')
sail(T,[(1.633,1.64,.226,.627,slate),(1.827,2.018,.161,.435,ink),
        (1.996,2.275,.094,.211,sea),(2.396,2.656,.011,.019,foam)])
# Dark gum line, tongue and membrane behind the hinge.
form(J,[(0,-2.231,1.596,.836,.129,coal),(0,-2.579,1.531,.83,.139,slag),
        (0,-2.967,1.377,.68,.119,slag),(0,-3.147,1.298,.36,.076,ash)],16)
form(J,[(0,-1.97,1.639,.754,.154,coal),(0,-2.41,1.604,.706,.164,slag),
        (0,-2.805,1.511,.471,.104,rust),(0,-2.951,1.452,.29,.039,slag)],16)
form([J,blend(J,N,.28),blend(J,N,.64),N],[(0,-2.233,1.317,.723,.46,ink),(0,-2.263,1.55,.812,.321,slag),
      (0,-2.268,1.686,.831,.268,slag),(0,-2.242,1.828,.787,.418,coal)],16,(skin,pelt),'z')
# Vent streaks bend backwards over a steel-blue mantle.
for s,l in sides:
    for j in range(4):
        y=.252*j+.066
        x=1.261-.298*y
        flow([H,T,T],[(s*(x-.088),y,1.83-.137*j,.097,.071,ink),
          (s*(x+.023),y+.066,1.623-.099*j,.071,.042,sea),
          (s*(x-.036),y+.29,1.364-.061*j,.025,.016,foam)],7,(skin,pelt),Y)
    for j in range(5):
        a=.217*j
        flow(B,[(s*(.19+a*.22),-1.649+a,2.436,.11,.118,ink),
             (s*(.575+a*.11),-1.519+a,2.496-.04*a,.159,.161,slate),
             (s*(.89+a*.082),-1.404+a,2.286-.118*a,.123,.102,sea),
             (s*(1.033+.171*a),-1.348+a,1.962-.08*a,.032,.061,foam)],8,(skin,metal),Y)
for name in dict.fromkeys(k[0] for k in batch):mesh(name)

def pose(k,t):
    def pulse(x,c,l,r):
        return K.seg(x,c-l,c)*(1-K.seg(x,c,c+r))
    def beat(name,c,l,r):
        return pulse(t,c,l,r) if k==name else 0
    def signal(delay):
        if k not in ('press','vented'):return (0,)*6
        v=t*4.8-delay
        return (pulse(v,.512,.509,.399),pulse(v,1.109,.621,.26),pulse(v,1.425,.205,.431),
                pulse(v,1.976,.474,.465)*(k=='press'),pulse(v,2.566,.551,.536)*(k=='press'),
                pulse(v,3.185,.615,1.54))
    load,rear,hit,open_,clamp,rest=signal(0)
    cry=beat('roar',.477,.454,.523)
    flinch=beat('flinch',.17,.162,.646)
    fall=K.seg(t,.021,.218)*(1 if k=='dead' else 1-K.seg(t,.642,.978)) if k in ('topple','dead') else 0
    bite=beat('swipe',.37,.119,.395)
    coil=beat('swipe',.217,.214,.151)+beat('rush',.221,.214,.155)
    hit+=beat('smash',.434,.159,.497)
    rear+=beat('smash',.278,.269,.159)
    dash=K.seg(t,.225,.369)*(1-K.seg(t,.681,.855)) if k=='rush' else 0
    run=1 if k=='run' else .66 if k=='walk' else dash
    phase=tau*t*(6 if k=='rush' else 1)
    air=sin(phase)*(k=='idle')
    pitch=2*load-25*rear+3*hit+1*rest+3*fall-14*cry-4*flinch+2*bite-6*coil-8*open_+1*clamp
    pitch-=1.21*air+run*(3+2*cos(2*phase))
    yaw=3*air+9*load-3*rear+9*flinch+24*fall+19*bite-16*coil+run*8*sin(phase)
    tilt=14*load-16*rear+40*hit+15*rest-14*cry-4*flinch+11*bite-9*coil-10*open_+14*clamp+23*fall
    roll=3*air-7*load+4*rear+18*flinch+6*fall+7*bite-11*coil
    jaw=9+3*air-5*load+29*rear-7*hit-3*rest+34*cry+16*flinch-5*fall+31*coil-7*bite+14*open_-6*clamp+6*run
    p={B:[(X,pitch),(Z,yaw*.22)],N:[(X,tilt),(Y,roll),(Z,yaw*.78)],J:[(X,jaw)]}
    g,u,h,v,j,r=signal(.117)
    p[U]=[(X,7*u-17*h-9*g+7*v-16*j-7*r-12*run-18*fall),(Y,4*air+8*g-7*h+7*v+13*flinch)]
    for s,l in sides:
        p['Lid'+l]=[(X,27*beat('idle',.744,.041,.065)+32*fall+11*load-11*rear+13*hit+9*flinch)]
        p['Gill'+l]=[(Z,-s*(5+5*air+9*g+14*u+7*v+11*r+16*cry+run*(6+5*sin(phase))))]
        # Turn up like hydrofoils, hold at full spread, then cut inwards.
        wave=run*(.5+.5*s*cos(phase))
        sweep=6*load+14*rear-5*hit+23*open_-40*clamp+14*fall+wave*31-11*run+5*air
        rise=3+3*air+11*load+41*rear-3*hit+46*open_+2*clamp-2*rest+13*cry+11*flinch+wave*18+4*fall
        p['Wing'+l]=[(Z,s*sweep),(Y,-s*rise)]
        p['Tip'+l]=[(Y,s*(6*air-19*g+23*u-34*h+21*v-21*j-9*wave)),(Z,s*(11*g-16*u+14*h+11*v-18*j))]
    for i,b in enumerate([T,P,R]):
        g,u,h,v,j,r=signal(.101*i)
        wave=sin(phase-.943*i)
        pan=wave*((k=='idle')*(5+i*4)+run*(14+4*i))+6*g-5*u+6*h-5*v+10*fall+9*flinch-12*bite+9*coil
        lift=2*g+5*u+6*h+1*v+3*j+3*r+3*run+2*cry+3*flinch+2*hit
        p[b]=[(X,lift),(Z,pan),(Y,2*wave+3*fall)]
    return p
for name,length in dict(idle=3,walk=1.1,run=.74,swipe=1.52,smash=2,rush=3.25,
                        roar=1.75,flinch=1.5,topple=3,dead=4.6,press=4.8,vented=4.8).items():
    K.key_action(name,length,lambda t:pose(name,t))
K.export(str(Path(__file__).resolve().parents[2]/'assets/monsters/KilnHammer.glb'))
