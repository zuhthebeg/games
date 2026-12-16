"""bpy 5.3: python art.py stag|gale|lantern OUT.glb [--preview DIR]
Run the untouched draft, sculpting onto its rest rig just before the first key.
World coordinates are Blender Z-up. Batches share vertex paint, not a material
per plume. Replacing a break mesh preserves its existing node and bone parent.
"""
import sys, math, runpy
from pathlib import Path
import bpy
from mathutils import Vector as V
from math import sin, cos, tau
import kit
X,Y,Z=V((1,0,0)),V((0,1,0)),V((0,0,1))
sides=((1,'L'),(-1,'R'))
def rgb(h):
    return V(tuple((int(h[i:i+2],16)/255)**2.2 for i in (0,2,4)))
def basis(d,n):
    u=V(n).cross(d)
    if u.length<.0001: u=(Y if abs(d.y)<.9 else X).cross(d)
    u.normalize()
    return u,d.cross(u).normalized()
class Paint:
    def __init__(self):
        self.pts=[];self.faces=[];self.colors=[]
    def loft(self,rows):
        start=len(self.pts); count=len(rows[0])
        for j,row in enumerate(rows):
            for k,(p,c) in enumerate(row):
                self.pts.append(p);self.colors.append(c)
                if j:
                    i=start+j*count+k;l=start+j*count+(k+1)%count
                    self.faces.append((i-count,l-count,l,i))
        self.faces.extend([tuple(range(start+count-1,start-1,-1)),tuple(range(len(self.pts)-count,len(self.pts)))])
    def stem(self,pts,rs,cols,sides=7,flat=1,normal=Z):
        pts=list(map(V,pts)); rows=[]
        for j,(p,r,c) in enumerate(zip(pts,rs,cols,strict=True)):
            d=(pts[min(j+1,len(pts)-1)]-pts[max(j-1,0)]).normalized()
            u,v=basis(d,normal);normal=v
            rows.append([(p+max(.001,r)*(u*cos(k*tau/sides)+v*flat*sin(k*tau/sides)),rgb(c)) for k in range(sides)])
        self.loft(rows)
    def gem(self,p,r,c,n=8):
        self.loft([[(V(p)+V((r[0]*cos(k*tau/n)*cos(a),r[1]*sin(k*tau/n)*cos(a),r[2]*sin(a))),rgb(c)*(.91+.09*sin(a))) for k in range(n)] for a in (-1.49,-.78,0,.78,1.49)])
    def leaf(self,a,b,w,colors,n=Z,curl=0,rake=0):
        a,b=V(a),V(b);d=b-a;u,v=basis(d.normalized(),n)
        rows=[]
        for t,width in [(0,.16),(.28,.94),(.52,1),(.79,.52),(1,.018)]:
            q=a+d*t+v*(4*t*(1-t)*curl)+u*(t*t*rake)
            c=rgb(colors[0]).lerp(rgb(colors[1]),min(1,t*2))
            if t>.5:c=c.lerp(rgb(colors[2]),(t-.5)*2)
            rows.append([(q+u*x*w*width+v*y*w*width,c*h) for x,y,h in [(1,0,.75),(0,.34,1.25),(-1,0,.75),(0,-.18,.62)]])
        self.loft(rows)
    def flush(self,key,mat):
        me=bpy.data.meshes.new(key);me.from_pydata(self.pts,[],self.faces);me.update()
        col=me.color_attributes.new('Col','FLOAT_COLOR','POINT')
        for e,v in zip(col.data,self.colors): e.color=(*v,1)
        me.materials.append(mat)
        if key.startswith('BRK_'):
            node=bpy.data.objects[key]
            node.location=(0,0,0)  # old ico primitives used object-space centres
            node.data=me
        else:
            o=bpy.data.objects.new('Mantle_'+key,me);kit.state['col'].objects.link(o);kit.to_bone(o,key)
layers={}
def paint(key):return layers.setdefault(key,Paint())
def discard(*prefix):
    for o in list(kit.state['col'].objects):
        if o.type=='MESH' and o.name.startswith(prefix) and not o.name.startswith('BRK_'):
            bpy.data.objects.remove(o,do_unlink=True)
ink='15162c';bone='ffe9b8';gold='efa236';mint='93fdf0'
def eye(m,a,s,sz,hue):
    a=V(a);out=V((.68*s,-.75,.08))
    for d,r,c in [(0,1.35,ink),(.45,1,hue),(1,.63,'080922')]:
        m.gem(a+out*d*sz,(sz*r,sz*r,sz*r*.95),c,10)
    m.gem(a+out*1.47*sz+V((0,-.13,.32))*sz,(sz*.24,)*3,'ffffff')
def stag():
    discard('sprig','saddle','flower','eye','moss','beam')
    m=paint('Head')
    m.gem((0,-1.965,2.19),(.117,.08,.075),'39202b')
    m.leaf((0,-1.93,2.22),(0,-1.52,2.64),.084,('9d6740','fff0b4','fffccf'),-Y,.065)
    for s,n in sides:
        eye(m,(.181*s,-1.595,2.45),s,.061,'9cff9a')
        m.leaf((.08*s,-1.72,2.49),(.34*s,-1.31,2.66),.066,('552331','af6629',bone),Z,.03)
        for w,c,dy in [(.133,('472522','935438','f0bd68'),0),(.082,('7d3938','dd8551','ffe4b6'),-.065)]:
            m.leaf((.126*s,-1.39+dy,2.44),(.59*s,-1.22+dy,2.73),w,c,-Y,.04)
        beam=[V((s*x,y,z)) for x,y,z in [(.12,-1.42,2.59),(.32,-1.38,2.95),(.55,-1.25,3.3),(.72,-1.05,3.6),(.78,-.85,3.85)]]
        m.stem(beam,[.116,.09,.073,.058,.033],['472530','874d23','bd8037','e8af5b',bone],9,normal=-Y)
        for j,b in enumerate(beam):
            if j==0:b=b.lerp(beam[1],.42)
            d=V([(-.055*s,-.38,.22),(-.09*s,-.42,.4),(.18*s,-.42,.43),(.26*s,-.27,.43),(.12*s,0,.39)][j])
            twig=paint(f'BRK_head_tine{n}{j}')
            twig.stem([b,b+d*.46+V((.04*s,0,-.055)),b+d*.83,b+d],[.068,.051,.024,.003],['764622','d59b42','fff6b6',bone])
            if j==4:continue
            p=beam[j].lerp(beam[j+1],.54)
            branch=paint(f'BRK_head_bloom{n}{j}')
            for k in range(5):
                a=k*tau/5+.42*j
                branch.leaf(p,p+V((cos(a)*.21, .04, sin(a)*.18)),.056,('14352d','478432','b7db46'),-Y,.035)
            b=p-Y*.075
            for k in range(6):
                a=k*tau/6
                branch.leaf(b,b+V((cos(a),-.19,sin(a)))*(.14-.01*j),.049,('e47c24','fffbd5','fff099'),-Y,.024)
            branch.gem(b-Y*.029,(.048,)*3,'ffc534',6)
            if j>0:
                end=p+V((.12*s,.09,-.14-.09*j))
                branch.stem([p,p+V((.125*s,.06,-.1)),end],[.02,.013,.005],['39703e','b0b944','cda43e'])
                branch.gem(end,(.035,.035,.06),'ffb440',6)
        for j in range(3):
            for k in range(5):
                b=V((s*(.07+.11*k),-1.21+.095*j+.064*k,2.17-.14*j-.072*k))
                paint('Neck' if j==0 else 'Chest').leaf(b,b+V((s*(.042+.029*k),-.2+.073*k,-.46+.018*k)),.129,('70402a','f4b96a','fff5d1') if k<2 else ('113538','327749','b8c653'),(s*.5,-1,.1),.073)
        for j in range(8):
            y=-.84+j*.21;z=2.04-abs(y+.24)*.17
            cape=paint('Chest' if y<-.2 else 'Hips')
            for k in range(3):
                b=V((s*.135*k,y,z-.067*k))
                cape.leaf(b,b+V((s*(.35-.022*k),.19+.089*sin(j),.14-.282*k)),.154,('113834',['24734f','518e32','225f36'][k],'c0d953'),(s*.64,0,1),.097)
            if j%2==0:cape.gem((.16*s,y,z+.08),(.06,.07,.054),'ffbb3f',6)
        for k in range(3):
            p=V((s*.32,-.9,.74+k*.093))
            paint(f'BRK_arms_bark{n}{k}').leaf(p,p+V((s*(k-1)*.12,-.118,.31)),.099,('411d21','9c5427','e2a04b'),-Y,.06)

def gale():
    discard('GaleEyes','cov','sec','ruff','arm','fore','hand','beak')
    m=paint('Head')
    m.stem([(0,-1.91,4.04),(0,-2.27,4.048),(0,-2.57,3.984),(0,-2.78,3.89),(0,-2.84,3.7)],[.204,.215,.138,.065,0],['34273a','f5ae30','ffde8a','ab5620',ink],9,.81)
    dusk=('10183c','154578','45ccdc');sky=('253478','248ed1','99ffee')
    pearl=('344973','afd9ef','fff9da')
    for s,n in sides:
        eye(m,(.245*s,-2.055,4.14),s,.083,'ff9308')
        m.leaf((s*.08,-2.32,4.11),(s*.42,-1.57,4.49),.102,(ink,'d77721','ffdc6b'),Z,.031)
        for i in range(3):
            p=V((.22*s,-2.02+.075*i,4.07-.073*i))
            m.leaf(p,p+V(((.34-.03*i)*s,.68,.17-.1*i)),.117,dusk if i!=1 else sky,(s,-.25,0),.08)
        for j in range(5):
            p=V((s*.19,-1.7+.16*j,3.965-.19*j))
            for i in range(3):
                b=p+V((s*(.08*i+.034*j),i*.098,-.042*i))
                paint('Neck2' if j<2 else 'Neck1').leaf(b,b+V((s*(.18+.084*i),.47+.16*i,-.31+.20*i)),.149,(dusk,sky,dusk)[i] if j!=3 else (ink,gold,bone),(s,-.55,.3),.114)
        for j in range(3):
            for i in range(4):
                p=V(((.045+i*.153)*s,-1.45-.055*j+.093*i,3.31-.239*j-.063*i))
                paint('Chest').leaf(p,p+V(((.06+.084*i)*s,-.035+.129*i,-.57+.048*i)),.172,pearl if i<2 else dusk,(s*.4,-1,.2),.12)
        sh,el,wr,tip=[V((x*s,y,z)) for x,y,z in [(.75,-.72,3),(1.95,-.38,3.25),(3.25,-.55,3.12),(4.65,-.2,2.9)]]
        for row,(a,b,key) in enumerate([(sh,el,'UpperArm.'),(el,wr,'Forearm.'),(wr,tip,'Hand.')]):
            wing=paint(key+n)
            wing.stem([a,a.lerp(b,.5)+Z*.085,b],[.196-.035*row,.17-.032*row,.137-.034*row],[ink,'224076','171e42'],9)
            for i in range(7):
                p=a.lerp(b,.025+.15*i)
                if row<2:
                    end=p+V((s*(.26+.083*i),1.46+.35*row-.064*i,-.43))
                    wing.leaf(p,end,.253,dusk,Z,.04)
                for k in range(2):
                    q=p+V((0,-.097,.085-.18*k))
                    wing.leaf(q,q+V(((.45+.024*i)*s,.61-.12*row,.22-.49*k)),.175,(ink,gold,'ffd690') if i==0 else (sky if i%3==0 else dusk),Z,.085-.136*k)
            wing.leaf(a-Y*.114,b-Y*.078,.073,('7d3724',gold,bone),-Y,.103)
        for i in range(5):
            b=wr.lerp(tip,.1+i*.2)
            a=math.radians(70-i*16)
            end=b+V((s*cos(a),sin(a),0))*(2.2-i*.12)-Z*.15
            f=paint(f'BRK_arms_tip{n}{i}')
            f.leaf(b,end,.283,('133574','2695c3','a3fffa'),Z,.134,s*.149)
            f.leaf(b+Z*.021,end+Z*.044,.044,('a06c32','fff2b5','ceffff'),Z,.215,s*.13)
        for i in range(4):
            b=V((.56*s,-.56+.2*i,1.44-.2*i))
            paint('Shin.'+n).leaf(b,b+V((.14*s,-.18,-.27)),.184,dusk,-Y,.053)
        for i in range(5):
            b=V((.12*s,.23+i*.76,2.62-.163*i))
            paint(f'Tail{i+1}').leaf(b,b+V((s*(.48-.06*i),.79,-.16)),.196,sky if i%2 else dusk,Z,.083)

def lantern():
    discard('eye','organ','memb','spine','jaw','stalk')
    deep=('0b133a','283bad','40fff1')
    coral=('431764','c345ae','ffbb80')
    m=paint('Head');j=paint('Jaw')
    j.stem([(0,-.1,2.34),(0,-.95,2.11),(0,-1.74,1.94),(0,-2.18,2.16),(0,-2.32,2.22)],[.78,.98,.81,.54,.12],['111a44','312e74','47378b','764687','ed688a'],14,.56)
    m.gem((0,-1.865,2.66),(.84,.431,.585),'0e0823',14)
    for s,n in sides:
        eye(m,(.811*s,-1.87,3.35),s,.21,'48fef9')
        m.leaf((s*.2,-2.17,3.32),(s*1.43,-1.015,3.96),.19,deep,Z,.16)
        for i in range(4):
            b=V((.91*s,-1.75+i*.286,3.2+.068*i))
            m.leaf(b,b+V((s*(.64-.046*i),.72,.39+.135*i)),.253,coral if i==1 else deep,(s,-1,0),.143)
            b=V((s*1.024,-1.463+i*.25,3.42))
            m.stem([b,b+V((s*.348,.28,-.527)),b+V((.15*s,.55,-.97))],[.045,.076,.004],['245796','57ffe8','623992'])
        for k in range(5):
            f=k/4;x=(.11+.638*f)*s;y=-2.29+.51*f*f
            for up,key in [(True,'U'),(False,'J')]:
                p=V((x,y,3.013+.136*f if up else 2.22-.09*f))
                z=(-1 if up else 1)*(.49+.16*(k%2)-.075*f)
                paint(f'BRK_head_tip{key}{s}{k}').stem([p,p+V((.015*s,-.122,z*.44)),p+V((-.057*s,-.08,z))],[.105,.071,.002],['5166ad','99eefe','ffffff'],6)
        for i in range(12):
            a=i*.26
            m.gem(((.14+.76*sin(.17*i))*s,-2.15+.029*i,3.14+.267*sin(a)),(.036,)*3,'62fffe',6)
        root=paint('Fin.'+n)
        a,b=V((s*1.05,-.25,2.45)),V((s*2.2,.1,2.4))
        for k in range(5):
            p=a.lerp(b,.09*k)
            root.leaf(p,p+V((s*1.09,-.75+.5*k,.59-.227*k)),.324,deep if k%2==0 else coral,Z,.09)
        for i in range(4):
            fin=paint(f'BRK_arms_tip{n}{i}')
            if i==1:
                stub=paint(f'BRK_arms_stub{n}')
                stub.gem((s*2.24,.1,2.39),(.148,.155,.167),mint)
            end=V(([3.63,4.14,4,3.32][i]*s,[-.83,.19,1.21,2.14][i],[2.98,2.63,2.07,1.62][i]))
            fin.leaf(b,end,.544,deep,Z,.22,.092*s)
            fin.leaf(b+Z*.1,end+Z*.02,.062,('113665','55fff1','fffdae'),Z,.346,.092*s)
        for i in range(4):
            x,y,z=[(.86,.72,2.89),(.62,1.5,2.82),(.45,2.31,2.74),(.29,3.21,2.74)][i]
            fin=paint(['Hips','Tail1','Tail2','Tail3'][i])
            fin.leaf((s*x*.75,y,z),(s*(x+.21),y+.84,z+.27),.18,deep,(s,0,1),.042)
            fin.gem((s*x,y,z),(.068,.145,.095),'76ffeb')
    for i in range(7):
        p=V((0,-.46+.529*i,[4.03,3.88,3.48,3.22,3.06,2.99,2.89][i]))
        paint(['Head','Head','Hips','Tail1','Tail1','Tail2','Tail2'][i]).leaf(p,p+V((0,.82,.88-.059*i)),.36,coral,X,.02)
    path=[V(p) for p in [(0,-.9,3.95),(0,-1.15,4.75),(0,-1.75,5.25),(0,-2.55,5.15),(0,-3.05,4.6)]]
    for i,(a,b) in enumerate(zip(path,path[1:])):
        p=paint('Lure'+str(i+1));q=a.lerp(b,.5)+V((0,.074-.04*i,.048))
        p.stem([a,q,b],[.13-i*.018,.115-i*.017,.112-i*.019],['0b1947','275499','61c6cc'])
        p.gem(a,(.126,)*3,'47eddc')
    bulb=V((0,-3.2,4.35))
    for i in range(6):
        a=i*tau/6;d=V((cos(a),.12*sin(a),sin(a)))
        f=paint('BRK_head_tipL'+str(i))
        f.leaf(bulb+d*.24,bulb+d*.734,.173,('823455','ff8123','ffffbd'),-Y,.134,.142)
    mat=bpy.data.materials['LanternSun'].node_tree.nodes['Principled BSDF']
    mat.inputs['Emission Strength'].default_value=1.1
    mat.inputs['Emission Color'].default_value=(1,.26,.008,1)

def build(kind):
    globals()[kind]()
    mat=kit.material('Aurora',(1,1,1),rough=.43,metal=.13)
    nt=mat.node_tree;v=nt.nodes.new('ShaderNodeVertexColor'); v.layer_name='Col'
    nt.links.new(v.outputs['Color'],nt.nodes['Principled BSDF'].inputs['Base Color'])
    for key,p in layers.items():p.flush(key,mat)
    bpy.context.view_layer.update()

if __name__=='__main__':
    kind=sys.argv.pop(1)
    if kind not in ('gale','stag','lantern'):raise SystemExit(__doc__)
    original=kit.key_action
    def first_key(*args,**kwargs):
        kit.key_action=original
        build(kind)
        return original(*args,**kwargs)
    kit.key_action=first_key
    runpy.run_path(str(Path(__file__).with_name(kind+'.py')))
