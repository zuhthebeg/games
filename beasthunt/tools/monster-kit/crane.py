"""Ember Crane. Hand-off: Blender Z up, faces -Y. Toe pads at zero.
Run: python crane.py assets/monsters/EmberCrane.glb
BRK_head_tipCrown, arms_tipL/R, tail_tipFan. Twelve clips below.
"""
import os,sys,math
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import kit
from kit import bone,ball,material,ico,horn,seg,X,Y,Z,S,C,V
kit.reset(482)
sides=[(1,'L'),(-1,'R')]
bone('Hips',(0,0,1.68),(0,-.67,1.97))
bone('Neck',(0,-.56,2),(0,-.44,2.94),'Hips')
bone('Skull',(0,-.44,2.94),(0,-1.23,3.16),'Neck')
bone('Bill',(0,-1.23,3.16),(0,-2.42,3.04),'Skull')
bone('Train',(0,.55,1.79),(0,2.2,1.58),'Hips')
for s,n in sides:
    bone('Wing'+n,(s*.42,-.4,2.07),(s*1.39,.05,2.49),'Hips')
    bone('Quill'+n,(s*1.39,.05,2.49),(s*2.87,1.51,1.17),'Wing'+n)
    bone('Shin'+n,(s*.32,.02,1.53),(s*.4,.28,.75),'Hips')
    bone('Foot'+n,(s*.4,.28,.75),(s*.4,-.07,.088),'Shin'+n)
ball((0,.06,1.8),.69,1,1.62,1)
ball((0,-.47,1.96),.5,1,1.1,1)
ball((0,.74,1.76),.42,1,1.3,.7)
body=kit.make_body('Ash silk',((.35,.24,.22),(.73,.55,.37),(.94,.85,.69),(.19,.12,.16)),voxel=.036,ratio=.22)
kit.make_rig('EmberCrane',body,[n for n in kit.B if n!='Hips'])
ink=material('Soot',(.012,.016,.042),metal=.2)
blue=material('Indigo',(.04,.062,.129),metal=.28)
silk=material('Porcelain',(.95,.848,.648))
peach=material('Dawn',(.82,.34,.164))
gold=material('Brass',(.98,.49,.058),(.9,.14,.015),.2,metal=.35)
red=material('Cinnabar',(.71,.022,.012),(.96,.02,.002),.22)
fire=material('Heartfire',(1,.25,.01),(1,.118,.002),1.68)
eye=material('Solar iris',(1,.92,.28),(1,.55,.026),2.1)
def egg(p,r,m):
    o=ico('Shell',p,1,m,2);o.scale=r;return o
def rod(a,b,r,t,m):
    return horn('Pin',[a,b],[r,t],m,8)
def plume(a,b,r,m,lift=.1):
    a,b=V(*a),V(*b)
    return horn('Plume',[a,a.lerp(b,.32)+V(0,0,lift),a.lerp(b,.73)+V(0,0,lift*.7),b],[r*.39,r,r*.68,.004],m,6)
def bind(b,name,objs):kit.to_bone(kit.join(objs,name),b)
bind('Neck','Arch',[horn('Throat',[(0,-.46,1.8),(0,-.76,2.29),(0,-.57,2.55),(0,-.42,2.79),(0,-.44,2.97)],[.37,.286,.21,.16,.174],ink,12)]+[plume((s*.14,-.63,2.32),(s*.12,-.43,3.02),.082,silk)for s,n in sides])
bind('Skull','Hood',[egg((0,-.99,3.155),(.299,.49,.254),ink),horn('Neck',[(0,-.44,2.91),(0,-.54,3.13),(0,-1.06,3.17)],[.175,.195,.22],ink,12)]+[plume((s*.214,-1.17,3.093),(s*.264,-.16,3.35),.094,silk) for s,n in sides])
bind('Skull','Eyes',[o for s,n in sides for o in (egg((s*.238,-1.226,3.166),(.069,.116,.083),red),egg((s*.259,-1.26,3.165),(.058,.084,.046),eye),egg((s*.285,-1.29,3.17),(.029,.034,.044),ink),plume((s*.148,-1.354,3.217),(s*.39,-.79,3.42),.055,gold))])
bind('Bill','Needle',[rod((0,-1.26,3.15),(0,-2.48,3.05),.16,.008,gold),rod((0,-1.26,3.09),(0,-2.41,3.012),.135,.004,ink),rod((0,-1.36,3.271),(0,-2.42,3.071),.042,.003,fire)])
bind('Skull','BRK_head_stubCap',[egg((0,-.88,3.35),(.239,.34,.128),red)])
bind('Skull','BRK_head_tipCrown',[plume((i*.054,-1,3.36),(i*.17,-.14+.096*abs(i),3.994-.106*abs(i)),.089,fire if i==0 else red,.03) for i in range(-2,3)])
ruff=[]
for s,n in sides:
    for j in range(6):
        k=j/5
        ruff.append(plume((s*.18,-.65,2.32),(s*(.24+.46*k),-.98+.81*k,1.28+.54*k),.153,silk if j%2==0 else peach))
    a=(s*.32,.02,1.53);k=(s*.4,.28,.75);f=(s*.4,-.07,.088)
    bind('Shin'+n,'Hose'+n,[rod(a,k,.107,.061,ink),egg(a,(.21,.28,.31),blue),egg(k,(.083,.083,.083),gold)])
    toes=[rod(k,f,.068,.057,blue),egg(f,(.091,.13,.078),ink)]
    for j in range(3):
        toes.append(horn('Toe',[f,(f[0]+(j-1)*.115,-.32,.055),(f[0]+(j-1)*.21,-.59+abs(j-1)*.129,.006)],[.06,.039,.003],gold,6))
    for j in [.19,.27,.63]:
        toes.append(rod(V(*k).lerp(V(*f),j),V(*k).lerp(V(*f),j+.051),.079,.079,gold))
    bind('Foot'+n,'Talon'+n,toes)
    shoulder=[egg((s*.71,-.12,2.064),(.47,.59,.372),silk),rod((s*.51,-.31,2.1),(s*1.42,.04,2.49),.29,.221,silk)]
    for j in range(7):
        u=j/6
        shoulder.append(plume((s*(.53+u*.79),-.34+u*.37,2.18+.34*u),(s*(.84+.83*u),1.16+.53*u,1.39+.32*u),.173,peach if j%2==1 else silk))
    bind('Wing'+n,'Mantle'+n,shoulder)
    bind('Quill'+n,'BRK_arms_stubElbow'+n,[egg((s*1.39,.05,2.49),(.25,.24,.23),blue),rod((s*1.39,.05,2.49),(s*2.37,.64,2.2),.21,.083,red)])
    tips=[];layers=[]
    for j in range(10):
        u=j/9;x=1.36+.94*u
        a=(s*x,.02+.56*u,2.5-.29*u);b=(s*(1.54+1.91*u),2.21-.89*u,1.1+.26*u+.32*S(u*3.14))
        c=V(*a).lerp(V(*b),.74)
        tips.extend([plume(a,b,.176,ink if j%2 else blue),plume(c+V(0,-.057,0),V(*b)+V(s*.12,-.04,-.035),.084,fire if j%3==0 else red,.018)])
        for k in range(2):
            layers.append(plume(V(*a)+V(0,-.12,.054),V(*a).lerp(V(*b),.62-.24*k)+V(0,-.23-.085*k,.06),.144-.023*k,red if k==0 else silk,.08))
    bind('Quill'+n,'BRK_arms_tip'+n,tips)
    bind('Quill'+n,'Flight'+n,layers)
bind('Hips','Ruff',ruff)
bind('Train','BRK_tail_stubCloud',[egg((0,.93,1.83),(.44,.57,.38),ink)])
train=[]
for i in range(-4,5):
    a=(i*.073,.82,1.84)
    b=(i*.24,3.36-.24*abs(i),.88+.13*abs(i))
    train.extend([plume(a,b,.174,red if i%2 else blue,.46),plume(V(*a).lerp(V(*b),.63)+V(0,0,.43),V(*b)+V(0,.23,.08),.1,gold if i%2 else fire,.091)])
bind('Train','BRK_tail_tipFan',train)
def pose(key,t):
    a=t*math.tau;p=S(a);step=p if key in ('run','walk','rush') else 0
    def hit(c,w):return seg(t,c-w,c)*(1-seg(t,c,c+w*1.48))
    jab=hit(.423,.096)+hit(.61,.087) if key=='twinpeck' else hit(.48,.14) if key=='swipe' else 0
    lift=seg(t,.01,.27)*(1-seg(t,.34,.49)) if key=='twinpeck' else 0
    flap=hit(.42,.31) if key in ('smash','spin','roar') else 0
    fall=seg(t,0,.21)*(1 if key=='dead' else 1-seg(t,.66,1)) if key in ('dead','topple') else 0
    turn=64*S(a*1.1)*hit(.49,.55) if key=='spin' else 0
    nod=hit(.2,.18) if key=='flinch' else 0
    d={'root':(0,0,.044*p+.048*step**2-.89*fall),'Hips':[(Z,turn),(X,7*step+11*jab-16*nod)],'Neck':[(X,4*p+42*jab-20*lift+42*fall)],'Skull':[(X,3*C(a)-17*jab+23*lift)],'Bill':[(X,-2*p-6*jab)],'Train':[(X,5*p+18*jab+21*fall),(Z,7*C(a))]}
    for s,n in sides:
        phase=step*s;raiseleg=lift if s==1 else 0
        d['Wing'+n]=[(Y,s*(4*p-39*flap-17*lift+22*jab)),(Z,s*(26-21*flap-19*lift+8*step))]
        d['Quill'+n]=[(Y,s*(6*C(a)-28*flap)),(Z,s*(11+7*p-10*jab))]
        d['Shin'+n]=[(X,-28*phase-79*raiseleg-55*fall)]
        d['Foot'+n]=[(X,31*max(0,phase)+104*raiseleg+105*fall)]
    return d
for key,dur in [('idle',3),('run',.7),('walk',1.2),('swipe',1.48),('smash',2.15),('spin',2.3),('rush',3),('twinpeck',3.2),('flinch',.7),('roar',1.68),('topple',3.3),('dead',4.3)]:
    kit.key_action(key,dur,lambda t:pose(key,t))
kit.export(sys.argv[1])
