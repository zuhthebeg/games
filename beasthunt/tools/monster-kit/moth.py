"""Eclipse Moth • a living lunar calendar. Blender Z up, faces -Y.
Run with bpy 5.x like the other monster-kit scripts. No external textures."""
import sys, math, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import kit, bpy
from kit import V, X, Y, Z, S, C, bone, ball, seg, to_bone, horn, crystal, ico, material
from math import pi, tau
kit.reset(238)
sides=[(1,'L'),(-1,'R')]
bone('Hips',(0,.25,1.47),(0,-.3,1.65))
bone('Thorax',(0,-.3,1.65),(0,-.85,1.79),'Hips')
bone('Mask',(0,-.85,1.79),(0,-1.58,1.68),'Thorax')
bone('Abdomen',(0,.25,1.47),(0,1.8,1.16),'Hips')
legs={}
for s,n in sides:
    bone('Comb'+n,(.25*s,-1.20,2.03),(.68*s,-1.39,2.68),'Mask')
    bone('Sail'+n,(.27*s,-.22,1.82),(2.55*s,.2,3.2),'Thorax')
    bone('Fan'+n,(.27*s,.28,1.60),(1.82*s,.83,1.43),'Hips')
    bone('Silk'+n,(1.56*s,1.10,.89),(1.46*s,2.23,.53),'Fan'+n)
    bone('Kite'+n,(1.46*s,2.23,.53),(2.14*s,3.35,.88),'Silk'+n)
    for j in range(3):
        i=n+str(j)
        h=V(.36*s,j*.54-.65,1.53-j*.09)
        k=V((.96+.19*(j==1))*s,j*.85-.99,1.2-j*.09)
        a=V((1.3-.12*j)*s,j*1.13-1.31,.25)
        t=V((1.49-.11*j)*s,j*1.30-1.64,.04)
        legs[i]=h,k,a,t
        bone('Coxa'+i,h,k,'Hips');bone('Shin'+i,k,a,'Coxa'+i)
ball((0,-.20,1.6),.77,.93,1.36,.87)
ball((0,-1.14,1.77),.62,1.04,.96,.91)
for j in range(5): ball((0,.48+.33*j,1.43-.08*j),.53-.058*j,1,1.46,.95)
body=kit.make_body('Velvet',((.031,.028,.084),(.085,.055,.17),(.26,.15,.18),(.015,.012,.04)),ratio=.20,voxel=.033,groove=3)
kit.make_rig('Nocturne',body,[k for k in kit.B if k not in ('Hips','Thorax','Mask','Abdomen')])
ink=material('Obsidian',(.013,.012,.047),metal=.21)
shell=material('Oil slick',(.042,.077,.145),rough=.24,metal=.48)
gold=material('Antique gold',(.79,.39,.093),(.9,.28,.04),.17,metal=.45)
ivory=material('Silk',(.96,.77,.48),rough=.62)
lilac=material('Ruff shadow',(.42,.28,.42),rough=.68)
aqua=material('Cold fire',(.22,.99,.87),(.05,1,.76),1.65)
ember=material('Eclipse', (1,.51,.14),(1,.24,.015),1.5)
pupil=material('Void',(.005,.002,.018),rough=.18)
# Radial, cambered membranes. Angular ribs run from the ocellus to each scallop.
# The inside and outside of each wing share geometry, not a billboard or texture.
silk=material('Iridescent scales',(.22,.53,.65),rough=.39,metal=.19)
nt=silk.node_tree; col=nt.nodes.new('ShaderNodeVertexColor');col.layer_name='Col'
bs=nt.nodes['Principled BSDF']
nt.links.new(col.outputs['Color'],bs.inputs['Base Color'])
nt.links.new(col.outputs['Color'],bs.inputs['Emission Color']);bs.inputs['Emission Strength'].default_value=.22
def bind(items,name,b):
    return to_bone(kit.join(items,name) if len(items)>1 else items[0],b)
def oval(pt,r,m):
    o=ico('Scale',pt,1,m,2);o.scale=r;return o
def feather(a,b,r,m):
    a,b=V(*a),V(*b)
    return horn('Lock',[a,a.lerp(b,.38)+V(0,-.045,.025),a.lerp(b,.78),b],[r*.62,r,r*.54,0],m,5)
def wing(s,n,high):
    if high:
        outline=[(.28,1.86),(.58,2.62),(1.15,3.34),(2.15,3.98),(3.25,4.26),(4.24,4.34),
                 (3.87,3.74),(3.99,3.47),(3.55,3.06),(3.72,2.86),(3.14,2.37),(3.24,2.15),
                 (2.65,1.94),(2.48,1.70),(1.75,1.73),(1.05,1.54),(.46,1.62)]
        cx,cz=2.26,2.85; bn='Sail'+n
    else:
        outline=[(.25,1.72),(.66,2.22),(1.5,2.44),(2.18,2.36),(2.98,2.12),(3.23,1.75),
                 (2.79,1.72),(2.94,1.28),(2.42,1.35),(2.48,.89),(1.98,.99),(1.56,.62),
                 (1.36,.88),(.89,.91),(.62,1.22),(.32,1.35)]
        cx,cz=1.65,1.61; bn='Fan'+n
    def P(x,z,push=0):
        y=(-.34+.128*x+.075*(x-1.74)**2+.08*(z-2)**2 if high else .19+.24*x+.3*(1.85-z))
        return V(x*s,y-push,z)
    def sample(i,t):
        a,b=outline[i],outline[(i+1)%len(outline)]
        x=a[0]*(1-t)+b[0]*t;z=a[1]*(1-t)+b[1]*t
        f=1+(.016 if i<5 else -.028)*S(pi*t)
        return cx+(x-cx)*f,cz+(z-cz)*f
    def pt(k,r):
        i,j=divmod(k,6);x,z=sample(i,j/6)
        return P(cx+(x-cx)*r,cz+(z-cz)*r,.037*S(pi*j/6)*r)
    N=len(outline)*6
    verts=[P(cx,cz)];faces=[];colors=[(.07,.04,.16,1)]
    rings=[(.16,(.12,.044,.21)),(.37,(.42,.15,.40)),(.48,(.19,.09,.35)),(.62,(.045,.34,.48)),
           (.69,(.04,.65,.63)),(.705,(.31,.83,.63)),(.724,(.025,.16,.24)),(.79,(.053,.032,.14)),
           (.84,(.10,.052,.18)),(.89,(.028,.014,.07)),(.936,(.013,.012,.049)),(.955,(.83,.44,.13)),(1,(.053,.027,.067))]
    for j,(r,color) in enumerate(rings):
        idx=len(verts)
        for k in range(N):
            verts.append(pt(k,r));a=idx+k;b=idx+(k+1)%N
            f=(a,b,0) if j==0 else (a,b,b-N,a-N)
            faces.append(f if s<0 else f[::-1])
            f=(.42 if k%6==0 else 1+.12*C(k*2.1))*(1 if high else .77)
            rgb=(1,.67,.28) if j==8 and k%6==3 else color
            colors.append(tuple(x*f for x in rgb)+(1,))
    me=bpy.data.meshes.new('Scalloped');me.from_pydata(verts,[],faces);me.update()
    o=bpy.data.objects.new('Forewing' if high else 'Hindwing',me);kit.state['col'].objects.link(o)
    me.materials.append(silk)
    attr=me.color_attributes.new('Col','FLOAT_COLOR','CORNER')
    for a,l in zip(attr.data,me.loops):a.color=colors[l.vertex_index]
    to_bone(o,bn)
    ribs=[]
    for i,(x,z) in enumerate(outline):
        if i in (0,1,len(outline)-1):continue
        ribs.append(horn('Ray',[pt(6*i,r)+V(0,-.012,0) for r in (.18,.46,.69,.90,1)],[.015,.019,.014,.009,0],ink,4))
    ribs.append(horn('Costa',[P(*v,.035) for v in outline[:6]],[.125,.107,.083,.06,.04,0],gold,7))
    bind(ribs,'Rays'+bn,bn)
    # Recessed eclipse medallion with an offset black moon and a bright crescent.
    r=.56 if high else .31
    disks=[]
    for j,(size,mat,off) in enumerate([(1.12,ink,0),(1,gold,0),(.91,shell,0),(.78,aqua,0),(.70,pupil,0),(.58,ember,0),(.52,pupil,.126),(.088,ivory,-.30)]):
        disks.append(oval(P(cx+r*off,cz+r*(.24 if j==7 else .06 if j==6 else 0),.105+.031*j),(r*size,.065,r*size*.89),mat))
    bind(disks,'BRK_arms_tip'+n if high else 'Moon'+n,bn)
    if high:
        stub=[oval(P(cx,cz,.063),(.38,.05,.25),shell),crystal('Spur',P(3.26,4.25),P(4.45,4.43),.092,gold)]
        bind(stub,'BRK_arms_stub'+n,bn)
        # Counterlight crescent on the reverse for hunters approaching from behind.
        bind([oval(P(cx,cz,-.11),(.51,.06,.46),gold),oval(P(cx+.085,cz+.028,-.15),(.46,.055,.417),ink)],'Dorsal'+n,bn)
for s,n in sides:
    wing(s,n,True);wing(s,n,False)
    # Jointed swallowtails with an expanding terminal spindle.
    def line(points):return [(x*s,y,z) for x,y,z in points]
    a=line([(1.55,1,.98),(1.68,1.37,.67),(1.54,1.83,.50),(1.46,2.23,.53)])
    b=line([(1.46,2.23,.53),(1.58,2.59,.62),(1.94,3.02,.73),(2.14,3.35,.88),(2.15,3.86,1.18)])
    bind([horn('Silk',a,[.18,.13,.089,.083],shell),horn('Stripe',[(x,y,z+.076) for x,y,z in a],[.05,.038,.022,.018],aqua)],'BRK_tail_stub'+n,'Silk'+n)
    bind([horn('Kite',b,[.092,.12,.245,.19,0],gold,8),horn('Inlay',[(x,y,z+.09) for x,y,z in b],[.032,.078,.182,.13,0],shell),
          crystal('Fire',b[1],(2.16*s,3.6,1.3),.125,aqua)],'BRK_tail_tip'+n,'Kite'+n)
    crown=line([(.25,-1.19,2.04),(.35,-1.38,2.46),(.56,-1.39,2.78),(.92,-1.34,3.12),(1.14,-1.25,3.18)])
    bind([oval(crown[0],(.155,.12,.22),gold),oval(crown[1],(.077,.08,.087),aqua)],'BRK_head_stub'+n,'Mask')
    comb=[horn('Wand',crown,[.084,.064,.052,.036,0],gold)]
    for j in range(10):
        t=j/10;v=V(*crown[1]).lerp(V(*crown[3]),t)+V(-.08*s*S(pi*t),0,.07*S(pi*t))
        comb.append(feather(v,v+V(-s*.09,.01,.12+.27*S(pi*t)),.043,aqua if j%3==0 else ivory))
    bind(comb,'BRK_head_tip'+n,'Comb'+n)
    face=[oval((.32*s,-1.55,1.79),(.243,.174,.276),ink),oval((.34*s,-1.68,1.8),(.154,.084,.183),aqua),
          oval((.345*s,-1.755,1.79),(.043,.022,.13),pupil),oval((.29*s,-1.765,1.875),(.036,.025,.039),ivory),
          feather((.06*s,-1.65,1.88),(.69*s,-1.45,2.23),.118,gold),
          horn('Mandible',line([(.31,-1.46,1.49),(.32,-1.79,1.34),(.105,-1.94,1.46)]),[.135,.095,0],shell)]
    bind(face,'Visor'+n,'Mask')
    for j in range(3):
        i=n+str(j);h,k,a,t=legs[i]
        bind([horn('Thigh',[h,h.lerp(k,.5)+V(0,0,.08),k],[.135,.148,.09],shell),oval(k,(.126,.127,.13),gold)],'Thigh'+i,'Coxa'+i)
        bind([horn('Greave',[k,k.lerp(a,.33),a,t],[.095,.133,.047,0],ink),feather(k,k.lerp(a,.83)+V(.085*s,-.075,0),.067,gold),
              horn('Talons',[a,t,t+V(-.15*s,-.1,-.035)],[.072,.053,0],ivory)],'Greave'+i,'Shin'+i)
ruff=[]
for j in range(36):
    a=tau*j/36;v=V(.48*C(a),-.77,1.71+.455*S(a))
    ruff.append(feather(v,v+V(.41*C(a),.28+.17*C(j*5),.4*S(a)),.166,ivory if j%3 else lilac))
bind(ruff,'Ermine','Thorax')
bind([crystal('Keystone',(0,-1.64,1.65),(0,-1.79,2.24),.16,gold),oval((0,-1.812,2.02),(.061,.047,.095),ember)],'Diadem','Mask')
abd=[]
for j in range(5):
    r=.494-.054*j;y=.49+.324*j;z=1.45-.075*j
    abd.extend([oval((0,y,z),(r,.30,r*.93),shell),oval((0,y+.115,z),(.96*r,.13,.96*r),gold),
                oval((0,y,z+.92*r),(.115,.147,.061),aqua)])
bind(abd,'Lantern train','Abdomen')
# Separately phased fore/hind wings, feathered antennae, alternating tripod gait.
def animate(key,t):
    a=t*tau; pulse=S(a);beat=S(2*a);lift=.045*pulse;roll=0;pitch=0;yaw=0;fan=0;fold=0;bow=0;limp=0
    walk=key in ('walk','run')
    if walk: lift=.065*S(2*a);yaw=4*pulse;pitch=5
    if key in ('eclipse','shuttle','swipe','spin','smash','roar','flinch'):
        at={'eclipse':.30,'shuttle':.32,'swipe':.44,'spin':.38,'smash':.46,'roar':.45,'flinch':.10}[key]
        rear=seg(t,0,at)*(1-seg(t,at,at+.13))
        strike=seg(t,at-.025,at+.12)*(1-seg(t,.69,1))
        if key=='eclipse': fan=21*rear-16*strike;fold=48*rear-11*strike;pitch=-12*rear;lift=.15*rear;beat=S(6*a)*strike
        if key=='shuttle': roll=21*rear-19*strike;fold=26*rear-16*strike;fan=-11*strike;bow=16*strike
        if key=='swipe': yaw=26*rear-36*strike;pitch=-11*rear+18*strike;fold=-24*strike;bow=14*strike
        if key=='spin': yaw=-33*rear+23*strike;fan=23*strike;fold=-22*strike;roll=11*strike
        if key=='smash': pitch=-27*rear+24*strike;lift=.4*rear-.25*strike;fan=15*rear;fold=-30*strike
        if key=='roar': pitch=-18*rear;fan=-18*rear;fold=21*rear;beat=S(a*5)
        if key=='flinch': pitch=-14*rear;roll=10*rear;fold=28*rear
    if key in ('dead','topple'):
        limp=seg(t,0,.21)*(1 if key=='dead' else 1-seg(t,.68,1))
        roll=27*limp;pitch=13*limp;lift=-.8*limp;fan=19*limp;fold=36*limp;bow=18*limp
    p={'root':(0,0,lift),'Hips':[(X,pitch),(Y,roll),(Z,yaw)],'Mask':[(X,bow+3*pulse)],'Abdomen':[(X,6*beat+8*limp),(Z,6*pulse)]}
    for s,n in sides:
        p['Sail'+n]=[(Y,s*(fan+4*pulse)),(Z,s*(fold+8*beat))]
        p['Fan'+n]=[(Y,s*(.36*fan+4*S(a-.4))),(Z,s*(fold*.5+11*S(2*a-.75)))]
        p['Comb'+n]=[(Y,s*(6*S(a-.5)+bow)),(X,5*beat)]
        p['Silk'+n]=[(Z,s*(8*S(a-.6)-8)),(X,5*S(a-.8))]
        p['Kite'+n]=[(Z,16*s*S(a-1.35)),(X,9*S(a-1.55))]
        for j in range(3):
            k=s*(-1)**j; step=k*pulse if walk else 0
            p['Coxa'+n+str(j)]=[(Z,24*s*step),(Y,-s*(22*max(0,k*C(a)) if walk else 0)+s*32*limp)]
            p['Shin'+n+str(j)]=[(X,14*step-34*limp)]
    return p
for key,dur in [('idle',3.4),('walk',1.1),('run',.71),('swipe',1.52),('smash',2.1),('spin',2.3),('eclipse',3.9),('shuttle',3.1),('roar',1.5),('flinch',.56),('topple',3.4),('dead',3.6)]:
    kit.key_action(key,dur,lambda t:animate(key,t))
kit.export(sys.argv[1],sys.argv[sys.argv.index('--preview')+1] if '--preview' in sys.argv else None,'moth.blend')
