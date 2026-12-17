"""BellHare / 종울토. bpy 5. -Y nose (+Z in game); floor 0, ear tips ~5.
Ear resonators = head, bronze knuckles = arms, pendulum = tail.
Chime beats at 1.55/2.15/2.75 seconds. Shared kit NLA export.
"""
import bpy
from math import sin, cos, pi, tau
from pathlib import Path
import kit as K
from kit import X,Y,Z,seg,material,horn,to_bone,join

K.reset(349712)
bpy.data.objects.remove(K.state['mbo'],do_unlink=True)
K.bone('Hips',(0,0,1.35),(0,-.7,1.7))
K.bone('Skull',(0,-.7,1.7),(0,-2,2),'Hips')
K.bone('Bob',(0,1.17,1.35),(0,2.25,1.82),'Hips')
sides=[(-1,'L'),(1,'R')]
for s,n in sides:
    K.bone('Ear'+n,(s*.46,-1.25,2.44),(s*1,-.76,3.47),'Skull')
    K.bone('Cup'+n,(s*1,-.76,3.47),(s*1.71,-.3,4.95),'Ear'+n)
    K.bone('Thigh'+n,(s*.84,.72,1.46),(s*1.08,.44,.44),'Hips')
    K.bone('Heel'+n,(s*1.08,.44,.44),(s*1.1,-.55,.28),'Thigh'+n)
    K.bone('Arm'+n,(s*.8,-.64,1.62),(s*1.24,-1.06,.88),'Hips')
    K.bone('Fist'+n,(s*1.24,-1.06,.88),(s*1.43,-1.66,.4),'Arm'+n)

fur=material('Cinnamon',(.52,.136,.046),rough=.9)
cream=material('Flax',(1,.78,.48),rough=.93)
coal=material('Soot',(.034,.011,.029),rough=.47)
gold=material('Hammered brass',(.97,.48,.087),rough=.32,metal=.64)
green=material('Verdigris',(.033,.29,.245),rough=.53,metal=.34)
lit=material('Peal',(1,.27,.019),(1,.12,.006),.88)
def ball(p,size,m,detail=2):
    o=K.ico('pad',p,1,m,detail);o.scale=size
    for f in o.data.polygons:f.use_smooth=True
    return o
# Bake low-gloss limb colours into one primitive per moving segment.
satin=material('Satin',(1,1,1),rough=.48,metal=.14)
def bind(name,bone,objs):
    obj=join(objs,name)
    if name.startswith(('Haunch','Foot','BRK_arms','BRK_head_stub','BRK_tail_tip')):
        mesh=obj.data
        tint=mesh.color_attributes.new(name='Pigment',type='FLOAT_COLOR',domain='POINT')
        for f in mesh.polygons:
            for v in f.vertices:tint.data[v].color=mesh.materials[f.material_index].node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value
        mesh.materials.clear();mesh.materials.append(satin)
    return to_bone(obj,bone)
def spike(pts,rs,m):
    return horn('ridge',pts,rs,m,8)

body=join([ball((0,.24,1.37),(1.18,1.61,1.19),fur,3),
           ball((0,-.69,1.29),(.99,.81,1.04),cream),
           ball((0,.23,2),(.92,1.26,.64),coal)],'BellHare')
K.state['body']=body
rig=K.make_rig('Hare',body)
body.vertex_groups.clear()
body.vertex_groups.new(name='Hips').add(list(range(len(body.data.vertices))),1,'REPLACE')
face=[ball((0,-1.49,2.09),(1.07,.98,.92),fur,3),
      ball((0,-2.43,1.91),(.19,.13,.128),coal),
      ball((0,-2.25,1.63),(.32,.16,.23),cream)]
for s,n in sides:
    def b(x,y,z,rx,ry,rz,m,detail=2):
        return ball((s*x,y,z),(rx,ry,rz),m,detail)
    def tuft(pts,r,m):
        return spike([(s*x,y,z) for x,y,z in pts],r,m)
    face += [b(.36,-2.12,1.83,.54,.39,.398,cream),
             b(.62,-2.14,2.22,.34,.228,.298,coal),
             b(.64,-2.328,2.23,.166,.085,.183,lit),
             b(.64,-2.392,2.237,.077,.046,.143,coal),
             b(.694,-2.428,2.32,.044,.03,.05,cream),
             tuft([(.18,-2.39,2.26),(.65,-2.25,2.47),(1.14,-1.6,2.6)],[.042,.123,0],coal),
             tuft([(.21,-1.78,2.81),(.36,-1.55,3.19),(.51,-1.2,3.36)],[.21,.128,0],cream)]
    for j in range(3):
        face += [tuft([(.78,-1.61,2.1-j*.19),(1.04,-1.36,2.22-j*.21),(1.33,-1.05,2.32-j*.29)],[.25,.22,0],cream),
                 tuft([(.56,-2.38,1.91-j*.08),(1,-2.42,2-j*.16),(1.57,-2.23,2.16-j*.26)],[.022,.017,0],coal)]
    # Flared hollow ears. A rolled brass lip surrounds a dark patinated dish.
    bind('BRK_head_stub'+n,'Ear'+n,[
        tuft([(.45,-1.27,2.36),(.75,-1,2.92),(1,-.76,3.54)],[.26,.38,.29],coal),
        tuft([(.72,-1.04,2.9),(.8,-.98,3.06),(.86,-.94,3.16)],[.39,.41,.35],gold)])
    def cup(t,a,r):
        u=cos(a)*r
        return (s*(.91+.88*t+u),-.81+.57*t+.21*sin(a)*r,3.26+1.84*t-.48*u)
    profile=[(0,.22),(.29,.51),(.61,.62),(.86,.44),(1,.04)]
    rim=[cup(t,0,r) for t,r in profile]+[cup(t,pi,r) for t,r in profile[::-1]]
    shell=[spike(rim+[rim[0]],[.079]*11,gold),
           tuft([(.91,-.81,3.26),(1.15,-.64,3.79),(1.45,-.46,4.38),(1.67,-.32,4.84),(1.79,-.24,5.1)],[.23,.49,.57,.39,.028],green)]
    for j in range(3):
        shell.append(b(1.18+.149*j,-1.142+.063*j,3.83+.31*j,.19-.034*j,.079,.185-.03*j,lit))
    bind('BRK_head_tip'+n,'Cup'+n,shell)
    bind('Haunch'+n,'Thigh'+n,[b(.97,.73,1.08,.766,.986,1.04,fur,3),
        b(1.48,.81,1.22,.29,.64,.68,coal),b(1.71,.82,1.23,.12,.43,.46,green),
        b(1.8,.82,1.23,.08,.23,.25,gold)])
    bind('Foot'+n,'Heel'+n,[b(1.16,.21,.32,.55,1.12,.32,cream)]+[
        b(1.16+j*.25,-.69,.26,.184,.35,.227,coal) for j in (-1,0,1)])
    bind('BRK_arms_stub'+n,'Arm'+n,[tuft([(.74,-.52,1.64),(1.24,-1.04,.88),(1.41,-1.42,.54)],[.44,.41,.36],fur)])
    bind('Paw'+n,'Fist'+n,[b(1.42,-1.55,.48,.46,.57,.44,coal)])
    bind('BRK_arms_tip'+n,'Fist'+n,[b(1.42,-1.54,.69,.58,.6,.48,green),
        b(1.42,-1.71,.67,.61,.54,.39,gold)]+[
        b(1.42+j*.28,-2.01,.42,.188,.29,.31,gold) for j in (-1,0,1)])
bind('Mask','Skull',face)
bind('BRK_tail_stub','Bob',[ball((0,1.69,1.49),(.59,.66,.58),cream)])
bind('BRK_tail_tip','Bob',[ball((0,2.29,1.79),(.56,.54,.62),gold),
    ball((0,2.31,1.66),(.605,.58,.13),green),ball((0,2.34,1.19),(.196,)*3,lit)])

def pose(k,t):
    a=t*tau
    def pulse(c,w):
        return seg(t,c-w,c)*(1-seg(t,c,c+w))
    down=seg(t,.04,.31)*(1 if k=='dead' else 1-seg(t,.69,.99)) if k in ('dead','topple') else 0
    ch=k=='chime'
    def beat(offset):
        return sum(pulse((x+offset)/4.6,.051) for x in (1.55,2.15,2.75)) if ch else 0
    wind=beat(-.29) if ch else pulse(.31,.3) if k in ('smash','swipe') else 0
    hit=beat(0) if ch else pulse(.53,.19) if k in ('smash','swipe') else 0
    rest=pulse(.81,.175) if ch else 0
    pace=k in ('run','walk','rush')
    stride=1 if k in ('run','rush') else .61 if pace else 0
    bob=.045*sin(a)+stride*.19*(1-cos(a))-.48*down-.14*rest
    pitch=6*hit-16*wind+8*rest+5*down+stride*7*sin(a)
    nod=7*hit-7*wind+2*sin(a)+13*rest+17*down
    if k=='roar':nod-=29*sin(pi*t)
    if k=='flinch':nod-=19*sin(a)
    p={'root':(0,0,bob),'Hips':[(X,pitch),(Y,23*down),(Z,16*sin(a) if k=='swipe' else 0)],
       'Skull':[(X,nod),(Z,4*sin(a) if k=='idle' else 0)],
       'Bob':[(X,14*sin(a-.72)-15*hit),(Z,13*sin(a))]}
    for s,n in sides:
        flick=12*pulse(.35+s*.15,.12) if k=='idle' else 0
        p['Ear'+n]=[(Y,s*(flick+28*down+13*rest-15*wind)),(X,6*sin(a+s*.4)-36*stride+18*hit-18*down)]
        p['Cup'+n]=[(X,9*sin(a-.76)+21*beat(.1)-13*stride),(Y,s*(5*cos(a)-flick))]
        p['Arm'+n]=[(X,-43*wind-12*hit-32*down+stride*34*sin(a+.32)-32*rest),(Y,-s*(24*down+11*wind))]
        p['Fist'+n]=[(X,20*wind+stride*21*sin(a-.35))]
        p['Thigh'+n]=[(X,-stride*34*sin(a)+26*down+13*rest+9*wind)]
        p['Heel'+n]=[(X,stride*24*sin(a-.63)-pitch-24*down-12*rest)]
    return p
for name,length in dict(idle=3,walk=1.1,run=.73,swipe=1.7,smash=2,rush=1.6,roar=1.75,flinch=1.5,topple=3,dead=4.6,chime=4.6).items():
    K.key_action(name,length,lambda t:pose(name,t))
K.export(str(Path(__file__).resolve().parents[2]/'assets/monsters/BellHare.glb'))
