"""Tide Atlas / 해루귀. Blender Z up, -Y towards the hunter; toe origin.
Hand-off: 11.34 m at default size. BRK_head_tipReef*, BRK_arms_tipShelf*,
BRK_tail_tipRudder. Clips at the end. Run with bpy from beasthunt:
python tools/monster-kit/atlas.py assets/monsters/TideAtlas.glb
"""
import os,sys,math
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import kit
from kit import bone,ball,material,ico,horn,seg,X,Y,Z,S,C,V
kit.reset(859)
sides=[(1,'L'),(-1,'R')]
bone('Hips',(0,0,2.42),(0,-1,2.42))
bone('Neck',(0,-2.8,2.35),(0,-4.95,2.36),'Hips')
bone('Jaw',(0,-5,2.05),(0,-7,1.83),'Neck')
bone('Rudder',(0,3,2.3),(0,6.9,1.6),'Hips')
bone('Beacon',(0,.4,8.94),(0,.4,9.94),'Hips')
for s,n in sides:
    bone('Fin'+n,(s*2.38,-1.84,2.65),(s*4.46,-3.12,1.1),'Hips')
    bone('Leg'+n,(s*2,2,2.47),(s*3.52,3.1,.62),'Hips')
    bone('Ribbon'+n,(s*1.22,-6.22,2.04),(s*2.7,-4.2,1.6),'Neck')
ball((0,0,2.53),2.25,1.69,2,.83)
ball((0,-2.38,2.33),1.64,1.47,1.12,.82)
body=kit.make_body('Pelagic',((.012,.029,.087),(.026,.104,.16),(.12,.41,.39),(.018,.06,.129)),voxel=.098,ratio=.16)
kit.make_rig('TideAtlas',body,[n for n in kit.B if n!='Hips'])
ink=material('Ocean trench',(.009,.02,.06))
navy=material('Basalt',(.025,.061,.115),metal=.16)
jade=material('Verdigris',(.023,.24,.236),metal=.24)
sea=material('Lagoon',(.018,.45,.406),metal=.19)
sky=material('Sea glass',(.16,.89,.91),(.032,.88,1),1.42)
gold=material('Sunken gold',(.94,.444,.068),metal=.53)
sun=material('Signal', (1,.63,.18),(1,.4,.024),2.7)
ivory=material('Foam',(.94,.79,.49))
red=material('Fan coral',(.83,.044,.062),(.82,.022,.032),.15)
rose=material('Anemone',(1,.26,.128),(1,.085,.053),.38)
def egg(p,r,m,k=2):
    o=ico('Scute',p,1,m,k);o.scale=r;return o
def tube(a,b,r,t,m,k=8):return horn('Column',[a,b],[r,t],m,k)
paint=material('Reef enamel',(1,1,1),metal=.19,rough=.44)
def bind(b,name,objs):
    obj=kit.join(objs,name)
    me=obj.data
    if len(me.materials)>1:
        # Preserve signal lights as separate draw groups, tint everything else on the mesh.
        materials=list(me.materials)
        col=me.color_attributes.new('Col','FLOAT_COLOR','CORNER')
        keep=[paint,sky,sun]
        slots=[]
        for f in me.polygons:
            mat=materials[f.material_index]
            tint=(1,1,1,1) if mat in keep else mat.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value
            for i in f.loop_indices:col.data[i].color=tint
            slots.append(keep.index(mat) if mat in keep else 0)
        me.materials.clear()
        for mat in keep:me.materials.append(mat)
        for f,i in zip(me.polygons,slots):f.material_index=i
    kit.to_bone(obj,b)
def ring(x,y,z,r,h,t,m,k=12):return tube((x,y,z),(x,y,z+h),r,t,m,k)
def coral(p,u,d):
    # A fan growing out of a single arched root, with forked terminal polyps.
    def v(x,z,y=0):return V(*p)+V(d*x*u,y*u,z*u)
    a=[horn('Trunk',[v(0,0),v(.17,.6),v(.04,1.12),v(.14,1.58)],[u*.21,u*.16,u*.113,u*.04],red,6)]
    for j,s in enumerate([1,-1,1,-1]):
        z=.32+.21*j;x=.13 if j<3 else .06
        b=v(x+s*(.53-.065*j),z+.27,.12*s)
        c=b+V(.06*d*s,0,u*(.49-.04*j))
        a.extend([tube(v(x,z),b,.125*u,.096*u,red,6),tube(b,c,.11*u,.038*u,rose,6),tube(b.lerp(c,.36),c+V(s*d*.23*u,.06,-.11*u),.071*u,.024*u,rose,6),egg(c,(.072*u,)*3,rose,1)])
    return a
# Silhouette: a broad layered reef with a scalloped bronze waterline.
a=[egg((0,.14,3.53),(4.45,5.07,2.45),navy,3),egg((0,0,3.12),(4.62,5.28,.79),gold,3),egg((0,0,3.2),(4.72,5.4,.68),jade,3)]
for i in range(20):
    t=math.tau*i/20;x,y=C(t),S(t)
    for r,z,h,m in [(1,3.26,.35,navy),(.975,3.53,.31,sea if i%2 else jade),(.921,3.79,.105,gold)]:
        o=egg((4.26*x*r,4.89*y*r,z),(.96,.84,h),m);o.rotation_euler.z=t;a.append(o)
    a.append(egg((4.99*x,5.54*y,3.34),(.138,.138,.107),sky,1))
for j in range(12):
    t=math.tau*j/12
    for z,r,m in [(4.35,1.25,ink),(4.59,1.19,jade),(4.94,.83,sea)]:
        o=egg((3*C(t),3.58*S(t),z),(r,r*.88,r*.61),m);o.rotation_euler=(0,.49,t);a.append(o)
for j in range(9):
    t=math.tau*j/9;x,y=2.13*C(t),.42+2.29*S(t);z=5.74+.36*C(3*t)
    a.extend([ring(x,y,4.6,.99,z-4.6,.81,navy,6),ring(x,y,z-.07,.86,.22,.79,jade,6)])
    if j not in (2,6):a.extend(coral((x,y,z),.85+.38*C(t*5),1 if x>0 else -1))
bind('Hips','Reef',a)
# Lost tidal observatory, brass eaves and a suspended light.
a=[ring(0,.4,5,2.24,1.12,1.86,navy),ring(0,.4,6,1.88,.17,1.92,gold),ring(0,.4,6.17,1.7,2.12,.98,ivory)]
for z,r in [(6.22,2.21),(7.48,1.86),(8.48,1.52),(10.02,1.49)]:
    a.extend([ring(0,.4,z,r,.1,r,gold),ring(0,.4,z+.1,r,.41,r*.54,jade),ring(0,.4,z+.5,r*.56,.12,r*.53,navy)])
for j in range(8):
    t=math.tau*j/8
    for z,r,h in [(6.77,1.43,.69),(7.98,1.1,.5),(8.96,.82,1.12)]:
        x,y=r*C(t),.4+r*S(t)
        a.append(ring(x,y,z,.112,h,.091,gold,6))
    a.append(egg((1.37*C(t),.4+1.37*S(t),7.14),(.16,.16,.28),ink))
a.extend([ring(0,.4,10.48,.86,.53,.25,navy),ring(0,.4,10.9,.31,.44,.02,gold),egg((0,.4,9.52),(.61,.61,.64),sun)])
bind('Hips','Pagoda',a)
bind('Beacon','Orrery',[egg((s*1.36,.4,9.5),(.137,.15,.314),sky) for s,n in sides]+[tube((0,.4,9.51),(s*1.34,.4,9.51),.055,.041,gold) for s,n in sides])
# Low snapping jaw, ridged beak and luminous eyes.
a=[tube((0,-2.6,2.2),(0,-5.96,2.14),1.66,1.13,navy,12),egg((0,-5.76,2.56),(1.75,1.77,1.21),jade,3),egg((0,-6.39,2.39),(1.64,1.58,.72),navy),egg((0,-6.86,2.19),(1.39,1.22,.41),ivory),tube((0,-7.84,2.26),(0,-8.03,1.64),.31,.034,gold)]
for s,n in sides:
    a.extend([egg((s*1.18,-6.71,2.81),(.48,.47,.41),ink),egg((s*1.27,-6.91,2.82),(.316,.36,.267),sun),egg((s*1.33,-7.19,2.82),(.057,.088,.218),ink),horn('Brow',[(s*.38,-7.45,3),(s*1.14,-6.97,3.16),(s*1.77,-6.07,3.41),(s*2.17,-5.28,3.93)],[.23,.313,.28,.022],gold,7)])
    for j in range(4):a.append(egg((s*1.62,-6.24+j*.46,2.53-j*.05),(.28,.43,.35),sea if j%2 else jade))
    bind('Ribbon'+n,'TideSilk'+n,[horn('Wisp',[(s*1.21,-6.35,2.06),(s*2,-6.14,1.49),(s*2.68,-5.57,1.28),(s*3.01,-4.84,1.94),(s*2.97,-4.49,2.11)],[.143,.12,.102,.077,.01],sky,6)])
    bind('Neck','BRK_head_stub'+n,[egg((s*.82,-5.64,3.47),(.52,.62,.32),navy)])
    bind('Neck','BRK_head_tipReef'+n,coral((s*.82,-5.64,3.5),1.11,s))
for j in range(3):a.append(egg((0,-6.98+j*.53,3.33+j*.13),(.42,.61,.29),gold if j==0 else jade))
bind('Neck','Mask',a)
bind('Jaw','Chin',[egg((0,-6.24,1.7),(1.44,1.57,.56),ink),egg((0,-6.34,1.54),(1.45,1.49,.46),ivory)]+[tube((i*.31,-7.32+.024*i*i,1.39),(i*.39,-7.46+.031*i*i,.72+.09*abs(i)),.174,.01,sea) for i in range(-3,4)])
for s,n in sides:
    for front in (True,False):
        x,y=(4.52*s,-3.09) if front else (3.35*s,3.18)
        b=('Fin' if front else 'Leg')+n
        a=[tube((s*2,-1.8 if front else 2,2.4),(x,y,1),1.32,1.25,navy,10),egg((x,y,1.2),(1.36,1.46,1.19),jade),egg((x,y,.59),(1.39,1.48,.59),navy)]
        for i in range(-2,3):
            a.append(tube((x+i*.46,y-.74,.62),(x+i*.65,y-1.95+abs(i)*.3,.14),.326,.057,ivory))
            a.append(egg((x+i*.45,y-.93+.09*abs(i),1.44),(.41,.58,.58),sea))
        if front:
            bind(b,'BRK_arms_stub'+n,[egg((x,y,2.02),(1.57,1.58,.59),gold)])
            bind(b,'BRK_arms_tipShelf'+n,[egg((x,y,2.24),(1.64,1.71,.71),navy)]+[kit.crystal('Spur',(x+s*.57,y+i*.69,2.14),(x+s*(2.35-.3*abs(i)),y+i*.99,3.8-.48*abs(i)),.54,sky if not i else sea) for i in [-1,0,1]])
        bind(b,'Foot'+b,a)
bind('Rudder','BRK_tail_stubBase',[tube((0,3,2.22),(0,5.6,1.72),1.21,.86,navy,10)])
bind('Rudder','BRK_tail_tipRudder',[horn('Keel',[(0,4.9,1.97),(0,7,1.26),(0,9,1.4)],[.95,.61,.026],jade,10)]+[kit.crystal('Fan',(0,6.13,1.35),(i*.71,9.39-.63*abs(i),2.52-.3*abs(i)),.6,sky if i%2 else sea) for i in range(-3,4)])
def pose(key,t):
    def pulse(c,w):return seg(t,c-w,c)*(1-seg(t,c,c+w))
    p=S(t*math.tau);walk=p if key in ('walk','run','rush') else 0
    crush=pulse(.29,.17) if key=='smash' else 0
    tide=pulse(.357,.25) if key=='highwater' else 0
    slam=pulse(.53,.132) if key in ('smash','highwater') else 0
    snap=pulse(.436,.22) if key=='swipe' else 0
    roar=pulse(.49,.4) if key=='roar' else 0
    fall=seg(t,0,.24)*(1 if key=='dead' else 1-seg(t,.68,1)) if key in ('dead','topple') else 0
    shake=pulse(.21,.21) if key=='flinch' else 0
    turn=p if key=='spin' else 0
    lift=tide*(1-seg(t,.4,.53))+crush*.66
    d={'root':(0,0,.054*p-.94*fall),'Hips':[(Y,1.5*walk+7*fall),(X,1.1*p-8*lift+3*slam+5*shake)],'Neck':[(X,-3*p+9*snap-19*roar-13*lift+6*fall),(Z,5*p+11*turn)],'Jaw':[(X,1+1*p+12*roar+18*pulse(.25,.21)*(key=='swipe')+9*lift)],'Rudder':[(Z,12*p+42*turn),(X,12*lift)],'Beacon':[(Z,360*t)]}
    for s,n in sides:
        d['Ribbon'+n]=[(Z,s*(9*S(t*math.tau+.4)+9*roar)),(X,6*p)]
        d['Fin'+n]=[(Y,s*(-32*lift+12*fall-18*max(0,s*walk))),(X,17*s*walk-11*lift-14*max(0,s*walk))]
        d['Leg'+n]=[(X,-16*s*walk-9*fall),(Y,-16*s*max(0,-s*walk))]
    return d
for key,dur in [('idle',4),('run',1.25),('walk',2),('swipe',1.52),('smash',2),('spin',2.25),('rush',3),('highwater',3.6),('flinch',.7),('roar',1.75),('topple',3.3),('dead',4.6)]:
    kit.key_action(key,dur,lambda t:pose(key,t))
kit.export(sys.argv[1])
