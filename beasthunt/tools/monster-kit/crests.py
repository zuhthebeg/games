"""bpy 5.3: python crests.py mammoth|hydra|pangolin OUT.glb
Run one draft intact per process. Vertex-painted layers use its rest coordinates
and rig, including the original detachable names. See art.py for mesh helpers.
"""
import runpy, sys
from pathlib import Path
import bpy
import kit
from art import V, X, Y, Z, sin, cos, tau, layers, paint, discard, eye, sides, rgb, ink, bone

def mammoth(d):
    discard('coat','beard','eye','tusk','frost')
    h=paint('Head')
    h.gem((0,-2.265,3.024),(.493,.386,.351),'7d3d31',12)
    bpy.data.materials['TuskIce'].node_tree.nodes['Principled BSDF'].inputs['Emission Strength'].default_value=.42
    # A broad woolly forehead. Curved side tufts frame the eyes, leaving the trunk free.
    mane=('392039','803b28','e68d44')
    umber=('28192a','552731','a45135')
    snow=('214269','58bded','dfffff')
    for s,n in sides:
        h.leaf((.43*s,-2.03,2.93),(1.14*s,-1.79,2.15),.47,umber,-Y,.14)
        h.leaf((.52*s,-2.16,2.81),(1.1*s,-1.93,2.22),.33,('4c2736','bd6645','632835'),-Y,.12)
        for i in range(4):
            x=.58+i*.159
            h.leaf((x*s,-2.04+i*.04,2.68-i*.04),((x+.18)*s,-1.95+i*.06,1.8+i*.085),.18,umber,-Y,.1)
        eye(h,(.433*s,-2.58,2.74),s,.119,'45eaff')
        h.leaf((.11*s,-2.734,2.78),(.72*s,-2.44,3.05),.136,('382436','9e4c33','ffc981'),-Y,.067)
        for i in range(4):
            h.leaf(((.36+.09*i)*s,-2.54+.05*i,2.59),((.52+.1*i)*s,-2.66+.072*i,1.8+.092*i),.151,mane,-Y,.103)
        pts=[V((x*s,y,z)) for x,y,z in [(.32,-2.42,2.15),(.42,-2.68,1.88),(.57,-3.02,1.64),(.72,-3.32,1.55),(.88,-3.62,1.65),(.946,-3.84,1.94),(.86,-3.97,2.34)]]
        h.stem(pts,[.225,.21,.21,.183,.154,.14,.115],['543342','a6744f','d7aa68','fff7cd','fffbe4','9dddfb','4486c7'],10)
        for j in range(3):
            a=pts[0].lerp(pts[1],j*.32)
            h.stem([a,a+(.13*(pts[1]-pts[0])),a+(.24*(pts[1]-pts[0]))],[.229,.249,.227],['5d2d37','dea65d','603232'],10)
        tip=paint('BRK_head_tip'+n+'0')
        tip.stem([pts[-1]-Z*.094,pts[-1]+Z*.11,pts[-1]+Z*.4-X*.06*s,pts[-1]+Z*.72-X*.255*s+Y*.05],[.133,.178,.119,.002],snow[:2]+('9bf6ff','ffffff'),6)
        for j in range(2):
            tip.leaf(pts[-1]+Z*.05,pts[-1]+V((s*(.29-.54*j),.07,.355-.07*j)),.083,snow,Y,.045)
        # Guard hairs over the front knees.
        for limb,y in [('ArmA.',-1.08),('LegA.',.72)]:
            a=paint(limb+n)
            for j in range(7):
                v=V((s*cos(j*.66-2.2),sin(j*.66-2.2),0))
                p=V((s*.79,y,1.64))+v*.34
                a.leaf(p,p+v*.17-Z*(.74+.13*sin(j*12)),.174,umber,v,.092)
    for i in range(-4,5):
        x=i*.109
        h.leaf((x,-2.08,3.14-.45*x*x),(x*1.35+.06,-2.82+.99*x*x,2.83+.36*abs(x)+.063*sin(i*8)),.14,mane,-Y,.154)
    for i in range(4):
        a,b=d['TRUNK'][i:i+2]
        for j in range(2):
            p=a.lerp(b,.32+j*.45);r=.278-.049*i-.017*j
            paint('Trunk'+str(i+1)).stem([p,p-.032*Z,p-.068*Z],[r,r+.012,r-.011],['452735','865646','653635'],10,normal=Y)
    # Rows of shag with alternating dark hollows, frost on the upper fibres.
    for i in range(26):
        ang=i*tau/26
        u=V((sin(ang),-cos(ang),0))
        p=V((.99*u.x,-.22+1.69*u.y,2.56-.18*u.y))
        m=paint('Chest' if p.y<-.44 else 'Hips')
        for j,colors in enumerate([umber,mane,('613536','c48258','e6cdac')]):
            base=p+Z*(j*.389-.19)-u*(.085*j*j)+X*(.07*sin(i*7+j))
            m.leaf(base,base+u*(.14+.045*j*j)+Y*.14-Z*(1.21+.17*sin(17*i+j*5)-j*.17),.249,colors,u,.146,.054*sin(i))
    for i in range(11):
        y=-1.62+i*.278
        m=paint('Chest' if y<-.38 else 'Hips')
        for j in (-1,0,1):
            p=V((j*.28,y,3.19-.255*abs(y+1.12)-.08*abs(j)))
            m.stem([p,p+Z*.29,p+V((j*.09,.113,.46)),p+V((.22*j,.31,.81-.26*abs(j)+.095*cos(i*2)))],[.105,.16,.126,.001],('222543','3978b0','74daff','faffff'),5)

def build(kind,scope):
    globals()[kind](scope)
    mat=kit.material('Rime',(1,1,1),rough=.53,metal=.08)
    nt=mat.node_tree
    color=nt.nodes.new('ShaderNodeVertexColor');color.layer_name='Col'
    nt.links.new(color.outputs['Color'],nt.nodes['Principled BSDF'].inputs['Base Color'])
    for key,layer in layers.items():
        layer.flush(key,mat)
    bpy.context.view_layer.update()

def main():
    kind=sys.argv.pop(1)
    if kind not in ('mammoth','hydra','pangolin'):raise SystemExit(__doc__)
    original=kit.key_action
    def first(*args,**kwargs):
        kit.key_action=original
        build(kind,sys._getframe(1).f_globals)
        return original(*args,**kwargs)
    kit.key_action=first
    runpy.run_path(str(Path(__file__).with_name(kind+'.py')))

def hydra(d):
    discard('eye','fang','throat','crack','horn','nplate','plate')
    coal=('170f28','45304b','896074')
    hot=('8a1c29','ff6a16','fff887')
    spines=('482136','ad3631','ffb03a')
    for name,(origin,snout) in d['HEADS'].items():
        f=(snout-origin).normalized()
        lateral=Z.cross(f).normalized()
        up=lateral.cross(-f)
        def P(x,y,z):return origin+lateral*x+f*y+up*z
        h=paint('Head'+name)
        jaw=paint('Jaw'+name)
        central=name=='C'
        # Upper and lower jaw scutes are independently rigid. Leave the mouth gap dark.
        h.stem([P(0,y,z) for y,z in [(-.19,.04),(.14,.04),(.37,.05),(.65,.016),(.86,.012),(.94,-.04)]],
               [.144,.38,.365,.24,.23,.163],['200e2b','451c31','703034','3a1e32','4b2834','251121'],9,.7)
        jaw.stem([P(0,y,z) for y,z in [(.025,-.19),(.3,-.245),(.68,-.259),(.88,-.21)]],
                 [.16,.268,.199,.128],['27142b','602137','ba3725','36172c'],8,.52)
        jaw.leaf(P(0,.16,-.2),P(0,.84,-.146),.16,hot,Z,.064)
        h.leaf(P(0,.73,.06),P(0,.15,.53 if central else .39),.136,spines,Z,.074)
        for k,s in enumerate((1,-1)):
            e=P(.281*s,.42,.084)
            eye(h,e,s,.081,'ff8a18')
            h.leaf(P(.136*s,.684,.121),P(.49*s,.008,.316),.099,spines,Z,.06)
            h.gem(P(s*.125,.856,.123),(.054,.066,.036),ink)
            for j in range(3):
                h.leaf(P(s*.206,.265,.09-.096*j),P(s*(.506+.036*j),-.27,.237-.21*j),.117,coal,lateral*s,.067)
            for j in range(5):
                a=P(s*(.258-.018*j),.442+.106*j,-.055)
                h.stem([a,a-.077*Z,a-(.24 if j in (0,3) else .145)*Z-.04*f],[.057,.045,.001],('8a4642','ffb953',bone),5)
            q=[P(x*s,y,z) for x,y,z in [(.155,.18,.156),(.282,-.042,.326),(.323,-.276,.39)]]
            h.stem(q,[.14,.142,.109],coal,8)
            t=paint(f'BRK_head_tip{name}{k}')
            t.stem([q[2]+f*.05,P(s*.369,-.614,.43),P(s*(.23 if central else .545),-.887,.52 if central else .45)],
                   [.12,.078,.001],('a4422d','ff932a','ffefa4'),7)
        neck=d['NECKS'][name]
        for j in range(3):
            a,b=neck[j:j+2]
            w=.36-j*.041
            m=paint(f'Neck{name}{j+1}')
            axis=(b-a).normalized()
            t=axis.cross(lateral).normalized()
            # Scale collars alternate dark faces and exposed molten seams.
            for i in range(2):
                p=a.lerp(b,.24+i*.49)
                m.stem([p-axis*.15,p,p+axis*.09,p+axis*.108],[w*.91,w*1.18,w*1.13,w*.92],
                       ('1a1022','472235','b3331a','ff9f16'),9,normal=lateral)
                for s in (-1,1):
                    o=s*lateral
                    m.leaf(p+o*w*.64,p+o*w*1.42+t*.21-axis*.13,w*.46,coal,o,.075)
                m.leaf(p+t*w*.7,p+t*w*1.61-axis*.144,w*.373,spines,t,.083)
    for j in range(11):
        y=-1.05+.293*j
        m=paint('Chest' if y<-.42 else 'Hips' if y<.79 else 'Tail1' if y<1.62 else 'Tail2')
        z=1.845-.145*abs(y)-max(y-.48,0)*.29
        for i in range(-2,3):
            p=V((i*.324*(1-max(0,y-.35)*.35),y,z-.097*i*i))
            m.leaf(p-Z*.14,p+Y*.59+Z*(.52-.097*abs(i))+X*.079*i,.201,spines if i==0 else coal,Z,.12)
            if i:
                m.leaf(p+Y*.08,p+Y*.32+Z*.194+X*.069*i,.046,hot,Z,.066)
    for s,n in sides:
        for j in range(3):
            m=paint('ArmA.'+n)
            p=d['ARM'][n][0].lerp(d['ARM'][n][1],.29*j)
            m.leaf(p,p+V((s*.55,.34,.25)),.26,coal,X*s,.17)
            m.leaf(p+X*s*.21,p+V((s*.55,.31,.25)),.046,hot,X*s,.155)
        for limb,limbs in [('Arm',d['ARM']),('Leg',d['LEG'])]:
            a,b,c,_=limbs[n]
            pa,pb=paint(limb+'A.'+n),paint(limb+'B.'+n)
            pa.stem([a,a.lerp(b,.49)+Z*.073,b],[.331,.392,.314],('301327','572637','211327'),7)
            for i in range(3):
                base=b.lerp(c,i*.29)
                pb.stem([base+Z*.088,base,base-Z*.085],[.286,.341-.023*i,.289-.021*i],('c33c21','392038','1c1228'),7,normal=X)
            pb.leaf(b+X*s*.19,b+V((s*.28,.37,.23)),.135,spines,X*s,.087)
    bpy.data.materials['HydraMagma'].node_tree.nodes['Principled BSDF'].inputs['Emission Strength'].default_value=1.35


def pangolin(d):
    discard('eye','plate','edge','hplate','clawglow')
    lapis=('101831','2f5894','7deafe')
    gold=('ae491b','ffb512','fff8ae')
    dark=('111126','1d2854','566397')
    h=paint('Head')
    for side,n in sides:
        for limb,legs in [('Arm',d['ARM']),('Leg',d['LEG'])]:
            a,b,c,_=legs[n]
            m=paint(limb+'B.'+n)
            m.stem([b,b.lerp(c,.24),b.lerp(c,.69),b.lerp(c,.78)],
                   [.211,.247,.199,.183],('131834','355282','39b9c7','f7b427'),8,normal=Y)
    h.gem((0,-2.48,.61),(.138,.114,.099),ink)
    for s,n in sides:
        h.gem((s*.07,-2.553,.634),(.035,.04,.019),'77607a')
        eye(h,(.252*s,-1.861,.959),s,.085,'ffcb1a')
        h.leaf((.13*s,-2.12,.922),(.451*s,-1.468,1.22),.118,lapis,Z,.056)
        h.leaf((.3*s,-1.901,1.047),(.468*s,-1.5,1.21),.041,gold,Z,.038)
        h.leaf((.12*s,-2.311,.6),(.317*s,-1.637,.69),.038,('170c24','391e2e','845a46'),s*X,.021)
        for i in range(3):
            h.leaf((.21*s,-1.84,.92-.066*i),((.53-.026*i)*s,-1.3,.98-.093*i),.099,dark if i%2 else lapis,X*s,.048)
        for i in range(3):
            m=paint('ArmA.'+n)
            p=V((s*(.63+.056*i),-.85-i*.067,.96-.166*i))
            m.leaf(p-Y*.305,p+V((s*.265,.18,-.033)),.188,lapis,X*s,.094)
            m.leaf(p-Y*.216+X*s*.089,p+V((s*.28,.175,-.02)),.029,gold,X*s,.092)
    for j in range(4):
        p=V((0,-1.55-j*.16,1.2-j*.06))
        m=paint('BRK_head_tip'+str(j))
        m.stem([p-Z*.071,p+Z*.11,p+Y*.19+Z*.29,p+Y*.35+Z*(.52-.083*j)],
               [.113,.132,.088,.002],('1f244a','386b9b','ffc638','fffbc7'),6,.59,normal=X)
    for row,(y,rx,rz,sz,bn) in enumerate(d['SPINE']):
        m=paint(bn)
        count=7 if rx>.5 else 5
        for j in range(count):
            a=(j/(count-1)-.5)*(2.64 if rx>.5 else 2.22)+(.095 if row%2 else -.045)
            u=V((cos(a),0,-sin(a)))
            v=V((sin(a),0,cos(a)))
            b=V((rx*sin(a),y,d['centre'](y)+(rz-.032)*cos(a)))
            w=sz*(.49 if count==7 else .455)
            def Q(x,t,o):return b+u*(x*w)+Y*(t*sz)+v*(o*sz*.79)
            color=lapis if (row+j)%2 else ('171e3b','293467','55bada')
            # Ridged kite scales, dark undersides, pale bevel on the distal edge.
            rings=[]
            for t,r,lift,c in [(-.29,.42,-.108,'101532'),(.04,.934,.1,color[0]),(.52,1,.263,color[1]),(.82,.61,.38,color[1]),(1.04,.047,.421,color[2])]:
                rings.append([(Q(x*r,t,lift+h*r),rgb(c)*light) for x,h,light in
                              [(1,0,.68),(.71,.081,1.2),(0,.178,1.35),(-.71,.081,1.13),(-1,0,.55),(0,-.192,.49)]])
            m.loft(rings)
            if j==count//2 or (j+row)%3==0:
                for s in (-1,1):
                    m.stem([Q(.91*s,.534,.296),Q(.54*s,.815,.431),Q(0,1.055,.427)],
                           [.009,.031,.014],gold,4,normal=v)
            if j==count//2:
                m.leaf(Q(0,.24,.32),Q(0,1.07,.54),sz*.088,gold,X,.004)
    for mat in ['PangStorm','PangCore','PangEdge']:
        bpy.data.materials[mat].node_tree.nodes['Principled BSDF'].inputs['Emission Strength'].default_value=.81

if __name__=='__main__':main()
