"""GlassRay / 유리너울. bpy 5, forward -Y (+Z glTF).
Two cephalic lanterns occupy the head and arms break slots respectively.
The fin cross sections, inlaid ribbing and tail share continuous skin weights.
"""
from math import sin, cos, pi, tau
from pathlib import Path
import bpy
import kit as K
from kit import X,Y,Z,seg,material,to_bone,horn,ico

K.reset(34971)
bpy.data.objects.remove(K.state['mbo'],do_unlink=True)
K.bone('Hips',(0,0,1),(0,-.8,1))
K.bone('Face',(0,-.8,1),(0,-1.9,1),'Hips')
sides=[(-1,'Azure','head'),(1,'Rose','arms')]
for s,n,_ in sides:
    for i in range(4):
        K.bone(n+str(i),(s*(.82+i*1.08),0,1),(s*(1.9+i*1.08),0,1),n+str(i-1) if i else 'Hips')
for i in range(6):
    K.bone('Whip'+str(i),(0,1+i*.8,1),(0,1.8+i*.8,1),'Whip'+str(i-1) if i else 'Hips')

ink=(.008,.016,.058)
blue=(.024,.094,.235)
jade=(.015,.48,.49)
opal=(.48,.96,.88)
lilac=(.39,.19,.72)
gold=(1,.48,.11)
verts,faces,colors,skin=[],[],[],[]
def blend(a,b,t):
    return tuple(x*(1-t)+y*t for x,y in zip(a,b))
def weights(prefix,t):
    i=int(t)
    return {prefix+str(i) if i>=0 else 'Hips':1-(t-i),prefix+str(i+1):t-i}
def surface(rows,cols,fn):
    base=len(verts)
    for i in range(rows+1):
        for j in range(cols):
            p,c,w=fn(i/rows,tau*j/cols)
            verts.append(p);colors.append((*c,1));skin.append(w)
            if i:
                k=base+i*cols+j
                l=base+i*cols+(j+1)%cols
                faces.append((k-cols,l-cols,l,k))

def mantle(t,a):
    r=sin(pi*t)**.56*(1.27-.47*t)
    y=-2.08+4.14*t
    h=1.04+.11*cos(pi*t)
    p=(r*cos(a),y,h+.71*r*sin(a))
    c=blend(opal,blue,seg(sin(a),-.58,.08))
    if sin(a)>.14:
        c=blend(ink,jade,abs(cos(a))*.74)
        if abs(cos(a))<.09 or abs(abs(cos(a))-.48-.14*sin(21*t))<.064:c=opal
    w=seg(-y,.65,1.38)
    return p,c,({'Face':w,'Hips':1-w} if y<=1 else weights('Whip',(y-1)/.8))
surface(36,32,mantle)

for s,n,_ in sides:
    def sail(t,a):
        v=(1+cos(a))/2
        x=.55+4.65*(t+.09*sin(pi*t)*(v-.54*sin(pi*v)))
        # swept leading edge, scalloped trailing silk, upswept tip
        front=-1.55+1.33*t+.99*t**4
        back=2.12-1.35*t-.36*sin(pi*t)**2+.13*sin(10*pi*t)*(1-t)
        y=front+(back-front)*v
        z=1.06+.2*sin(tau*t)+.98*t**4+.16*sin(pi*v)-.35*v*v*(1-t)
        z+=sin(a)*(.37*(1-t)**2+.048)
        c=blend(blue,jade,.27+.48*sin(pi*t))
        c=blend(c,lilac,v*v*.85)
        # fine paired ribs fanning out from the collar
        stripe=(t*8)%1
        if stripe<.098:c=blend(opal,jade,v*.55)
        elif stripe<.18:c=ink
        if v<.065:c=ink
        if v<.012 or v>.987:c=gold if t<.43 else opal
        if sin(a)<0:c=blend(c,opal,.32)
        f=seg(x,.66,1.56)
        return (s*x,y,z),c,({'Hips':1-f,n+'0':f} if x<1.56 else weights(n,min(2.999,(x-1.56)/1.08)))
    surface(64,24,sail)

def tail(t,a):
    r=.32*(1-t)**2+.062
    return (cos(a)*r,1.23+4.55*t,.96+.11*sin(2*pi*t)+sin(a)*r), (opal if abs(cos(a))<.32 else jade if int(26*t)%4==0 else ink),weights('Whip',min(4.999,5.65*t))
surface(48,10,tail)
mesh=bpy.data.meshes.new('Nacre')
mesh.from_pydata(verts,[],faces)
body=bpy.data.objects.new('GlassRay',mesh)
K.state['col'].objects.link(body)
K.state['body']=body
import bmesh
bm=bmesh.new();bm.from_mesh(mesh)
bmesh.ops.recalc_face_normals(bm,faces=list(bm.faces));bm.to_mesh(mesh);bm.free()
for f in mesh.polygons:f.use_smooth=True
attr=mesh.color_attributes.new(name='Pearl',type='FLOAT_COLOR',domain='POINT')
for i,c in enumerate(colors):attr.data[i].color=c
body.data.materials.append(material('Iridescence',(1,1,1),rough=.27,metal=.19))
rig=K.make_rig('Ray',body)
body.vertex_groups.clear()
groups={n:body.vertex_groups.new(name=n) for n in K.B}
for i,w in enumerate(skin):
    for n,k in w.items():
        if k>0:groups[n].add([i],k,'REPLACE')

dark=material('Midnight',ink,rough=.19)
rim=material('Filigree',gold,rough=.28,metal=.49)
white=material('ColdFire',opal,(.09,.75,.79),1.2)
eyes=material('Iris',gold,(1,.32,.04),1.6)
face=[]
def orb(p,xyz,m):
    o=ico('o',p,1,m,2);o.scale=xyz;return o
for s,n,part in sides:
    hue=(.02,.83,1) if s<0 else (1,.105,.33)
    lamp=material(n,hue,hue,.72,rough=.12)
    # Black eye surround, amber iris, knife pupil and white catchlight.
    face.extend([orb((s*.68,-1.578,1.32),(.32,.245,.25),dark),
                 orb((s*.704,-1.74,1.35),(.207,.136,.162),eyes),
                 orb((s*.705,-1.852,1.35),(.055,.041,.13),dark),
                 orb((s*.76,-1.875,1.42),(.042,)*3,white)])
    face.append(horn('Brow',[(s*x,y,z) for x,y,z in [(.3,-1.91,1.36),(.62,-1.74,1.49),(.92,-1.49,1.61),(1.14,-1,1.61)]],[.022,.076,.055,0],rim))
    for i in range(4):
        x=.78+.074*i;y=-1.1+i*.27
        face.append(horn('Gill',[(s*x,y,1.3),(s*(x+.19),y+.1,1.07),(s*x,y+.18,.76)],[.01,.044,0],white))
    # Curled cephalic fins cradle detachable luminous blades.
    bone=n+'0'
    to_bone(horn('BRK_'+part+'_stub',[(s*x,y,z) for x,y,z in [(1,-.68,1.12),(1.48,-1.24,1.19),(1.94,-1.6,1.23),(2.13,-1.86,1.33)]],[.36,.34,.29,.16],dark,10),bone)
    pieces=[orb((s*2.08,-1.76,1.39),(.37,.38,.34),lamp)]
    for j in [-1,1]:
        pieces.append(horn('Petal',[(s*x,y,z) for x,y,z in [(1.76,-1.41,1.34),(2.1+j*.28,-1.68,1.61),(2.21+j*.26,-1.86,1.89),(2.08+j*.18,-2.26,2.08)]],[.18,.14,.086,0],lamp,8))
    to_bone(K.join(pieces,'BRK_'+part+'_tip'),bone)
    rings=[]
    for i in range(6):
        rings.append(orb((s*(1.56+i*.128),-.67+i*.28,1.57-i*.038),(.061,)*3,lamp))
    to_bone(K.join(rings,'BRK_'+part+'_end'),bone)
face.append(horn('Smile',[(-.56,-1.8,.85),(-.36,-1.99,.89),(0,-2.047,.96),(.36,-1.99,.89),(.56,-1.8,.85)],[.02,.078,.081,.078,.02],dark))
to_bone(K.join(face,'Mask'),'Face')
to_bone(horn('Dorsal',[(0,.3,1.43),(0,.72,1.94),(0,1.34,2.38)],[.35,.19,0],dark,8),'Hips')
to_bone(ico('BRK_tail_stub',(0,5.62,.94),.14,rim,2),'Whip5')
to_bone(K.join([horn('Silk',[(0,5.6,.94),(s*.14,6.02,1.07),(s*.31,6.38,1.32),(s*.24,6.79,1.6)],[.095,.155,.106,0],white,7) for s in [-1,1]],'BRK_tail_tip'),'Whip5')

def pose(k,t):
    a=t*tau
    pulse=lambda x,w: max(0,1-abs(t-x)/w)**2
    settle=seg(t,.06,.32) if k=='dead' else seg(t,.05,.25)*(1-seg(t,.73,1)) if k=='topple' else 0
    fold=k=='refraction'
    rest=seg(t,.58,.69)*(1-seg(t,.88,1)) if fold else 0
    lift=.49*sin(pi*min(1,t/.65)) if fold else 0
    hit=pulse(.55,.27) if k=='smash' else pulse(.49,.27) if k=='swipe' else 0
    bob=.11*sin(a)*(1-settle)
    pitch=16*hit-11*pulse(.36,.32) if k in ('smash','swipe') else -12*sin(pi*t) if k=='roar' else 2*sin(a)
    p={'root':(0,0,bob+lift-.61*settle-.59*rest-.32*hit),
       'Hips':[(X,pitch),(Y,14*sin(a) if k=='flinch' else 5*sin(a) if k=='spin' else 0)],
       'Face':[(X,6*sin(a-.5)+11*hit),(Z,19*sin(a) if k=='swipe' else 0)]}
    for s,n,_ in sides:
        for i in range(4):
            amp=3 if k=='idle' else 6 if k in ('walk','run','rush') else 4
            tilt=amp*sin(a-.78*i)*(1-settle)
            if fold:
                u=t*4.6-(0 if s<0 else .72)-i*.09
                tilt+= (11 if i==0 else 5)*(seg(u,.04,1.29)-seg(u,1.52,2.36))
            tilt-= (9 if i==3 else 2)*(settle+rest)
            p[n+str(i)]=[(Y,-s*tilt),(X,3*sin(a-i*.52)*(1-settle))]
    for i in range(6):
        p['Whip'+str(i)]=[(Z,(5 if k!='spin' else 12)*sin(a-i*.79)*(1-settle)),(X,3*cos(a-i*.64)*(1-settle))]
    return p
for name,length in dict(idle=3,walk=2,run=1.3,swipe=1.7,smash=2,spin=2,rush=2,roar=1.75,flinch=1.5,topple=3,dead=4.6,refraction=4.6).items():
    K.key_action(name,length,lambda t:pose(name,t))
K.export(str(Path(__file__).resolve().parents[2]/'assets/monsters/GlassRay.glb'))
