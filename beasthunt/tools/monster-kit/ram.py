"""GaleRam • -Y forward / z=0. Fluted growth ridges trap mountain gales.
The two fronts collide at 2.6 s unless the horns are sheared off.
Ring painter and explicit skinning from opal.py, sagittal IK from forge.py.
"""
from math import atan2, acos, hypot, radians, degrees, pi, tau, sin, cos
from pathlib import Path
import bpy
import bmesh
from mathutils import Vector as V
import kit as K
from kit import X, Y, Z, seg

K.reset(34971)
bpy.data.objects.remove(K.state['mbo'], do_unlink=True)
sides = [(-1,'L'),(1,'R')]
H,B,N,S,J='Hips','Spine','Neck','Skull','Jaw'
K.bone(H,(0,0,2.43),(0,1.4,2.55))
K.bone(B,(0,0,2.43),(0,-1.13,2.94),H)
K.bone(N,(0,-1.08,2.85),(0,-1.94,3.82),B)
K.bone(S,(0,-1.9,3.74),(0,-3.13,3.05),N)
K.bone(J,(0,-2.13,3.41),(0,-3.04,2.83),S)
K.bone('Beard',(0,-2.83,2.95),(0,-2.62,2.22),J)
K.bone('Fringe',(0,-2.62,2.22),(0,-2.37,1.62),'Beard')
K.bone('Mantle',(0,-.94,3.53),(0,.34,3.76),B)
K.bone('Tail',(0,1.74,2.84),(0,2.41,3.18),H)
K.bone('Flag',(0,2.41,3.18),(0,3.1,3.12),'Tail')
for s,n in sides:
    K.bone('Ear'+n,(s*.5,-2.02,3.71),(s*1.23,-1.9,3.43),S)
    K.bone('Thigh'+n,(s*.65,1.28,2.48),(s*.73,.69,1.68),H)
    K.bone('Shin'+n,(s*.73,.69,1.68),(s*.76,1.68,.93),'Thigh'+n)
    K.bone('PadH'+n,(s*.76,1.68,.93),(s*.76,1.48,.19),'Shin'+n)
    K.bone('Arm'+n,(s*.82,-1.21,2.82),(s*.9,-.79,1.68),B)
    K.bone('Wrist'+n,(s*.9,-.79,1.68),(s*.9,-1.37,.79),'Arm'+n)
    K.bone('PadF'+n,(s*.9,-1.37,.79),(s*.9,-1.42,.19),'Wrist'+n)
# Surface painter. Each ring can have a different frame, pigment and weight.
def rgb(h):
    if not isinstance(h,str):
        return h
    return V(tuple((v/255)**2.2 for v in bytes.fromhex(h)))

def mix(a,b,t):
    return rgb(a).lerp(rgb(b),max(0,min(1,t)))

pelt=K.material('Fleece',(1,1,1),(.01,.019,.048),1,rough=.83)
metal=K.material('Keratin',(1,1,1),(.012,.033,.044),1,rough=.39,metal=.21)
hot=K.material('Gust',(1,1,1),(.03,.64,1),.69,rough=.24)
eye=K.material('Obsidian',(1,1,1),rough=.2)
iris=K.material('Amber',(1,1,1),(1,.297,.004),.88,rough=.19)
skin='GaleRam'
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
            ws.append(bone[i] if isinstance(bone,list) else bone)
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
        p.use_smooth=not (name.startswith('BRK_') and 'tip' in name)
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
        # across adjacent coils, cups or membranes.
        arm=bpy.data.armatures.new('Summit')
        rig=bpy.data.objects.new('Summit',arm)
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

def mirror(path,s):
    return [(x*s,*r) for x,*r in path]

# Barrel, high withers and sloping croup
form([H,H,H,H,blend(H,B,.34),blend(H,B,.7),B,B,B,B],[
 (0,2.02,2.49,.31,.38,'423440'),(0,1.81,2.53,.72,.74,'844848'),
 (0,1.24,2.56,.91,.9,'be6941'),(0,.65,2.5,.84,.87,'a85b3f'),
 (0,.19,2.51,1,.99,'894849'),(0,-.54,2.56,1.16,1.24,'9b5743'),
 (0,-1,2.65,1.25,1.38,'e5a062'),(0,-1.48,2.74,1.11,1.32,'ffdb91'),
 (0,-1.93,2.87,.77,1.07,'c28d67'),(0,-2.19,3,.35,.63,'593b42')],20)
flow([B,blend(B,N,.55),N,N,N,N],[(0,-.81,2.73,.96,1.01,'ac5740'),(0,-1.31,3.17,1.05,1.13,'faf0c1'),
 (0,-1.69,3.5,.89,.93,'ffdb99'),(0,-1.94,3.79,.82,.75,'c88953'),
 (0,-2.25,3.86,.59,.59,'6a3835'),(0,-2.48,3.83,.42,.42,'49293a')],16)
form(S,[(0,-1.75,3.72,.47,.51,'703649'),(0,-2.12,3.8,.79,.81,'422635'),
 (0,-2.47,3.84,.74,.75,'352534'),(0,-2.72,3.69,.59,.62,'492f39'),
 (0,-2.91,3.55,.48,.48,'382438'),(0,-3.25,3.22,.42,.34,'211e32'),
 (0,-3.41,3.1,.37,.24,'41333f'),(0,-3.49,3.13,.24,.14,'131722')],16)
flow(J,[(0,-2.04,3.56,.47,.4,'422537'),(0,-2.47,3.35,.63,.435,'3c2034'),(0,-2.89,3.03,.38,.26,'38243e'),
 (0,-3.16,2.87,.39,.183,'996449'),(0,-3.37,2.91,.27,.113,'423340')],12)
D='Beard';F='Fringe'
flow([D,D,blend(D,F,.5),F,F],[(0,-2.87,2.94,.32,.22,'f3ba6b'),(0,-2.94,2.6,.41,.299,'ed9552'),
 (0,-2.73,2.23,.33,.25,'b65333'),(0,-2.44,1.83,.21,.14,'742934'),(0,-2.41,1.43,.015,.01,'241731')])
flow(['Tail','Tail',blend('Tail','Flag',.42),'Flag','Flag'],[
 (0,1.65,2.83,.29,.3,'613444'),(0,2.14,2.95,.33,.35,'d87739'),(0,2.43,3.19,.41,.37,'ffa845'),
 (0,2.84,3.27,.29,.23,'ffdb95'),(0,3.32,3.16,.01,.01,'fffaae')])
for s,n in sides:
    def mir(path):return mirror(path,s)
    def sweep(b,rows,mat=pelt,axis=X,key=skin,num=9):
        flow(b,mir(rows),num,(key,mat),axis)
    A,W,P='Arm'+n,'Wrist'+n,'PadF'+n
    T,L,U='Thigh'+n,'Shin'+n,'PadH'+n
    for a,b,c,rows in [(T,L,U,[
        (.58,1.31,3.04,.36,.41,'7d4040'),(.65,1.26,2.59,.56,.75,'b75b37'),(.72,1.06,2.23,.52,.68,'b65837'),
        (.74,.76,1.88,.423,.55,'994438'),(.74,.7,1.62,.34,.43,'61303e'),(.75,1.03,1.42,.29,.42,'47283a'),
        (.759,1.5,1.13,.21,.34,'2b2134'),(.76,1.69,.95,.19,.266,'41253e'),(.76,1.664,.78,.154,.17,'281932'),
        (.76,1.52,.48,.14,.157,'54354a'),(.76,1.49,.31,.217,.204,'ac6747'),(.76,1.45,.16,.17,.164,'2e1d2a')]),
       (A,W,P,[
        (.79,-1.25,3.31,.34,.46,'cb7745'),(.87,-1.2,2.83,.55,.691,'ffdb99'),(.91,-1,2.33,.47,.632,'e89651'),
        (.92,-.84,1.98,.4,.492,'853936'),(.9,-.775,1.68,.329,.39,'4d263d'),(.9,-.967,1.46,.31,.39,'452435'),
        (.9,-1.26,1.12,.248,.321,'382039'),(.9,-1.37,.79,.207,.214,'321f35'),(.9,-1.36,.634,.167,.19,'2d192c'),
        (.9,-1.341,.465,.173,.16,'6d3841'),(.9,-1.41,.305,.232,.231,'bd6b42'),(.9,-1.49,.166,.195,.206,'402439')])]:
        form([blend(B if a==A else H,a,.52),a,a,blend(a,b,.14),blend(a,b,.51),b,b,blend(b,c,.5),c,c,c,c],mir(rows),12,axis='z')
        x,y=rows[-1][:2]
        for j in [-1,1]:
            form(c,mir([(x+j*.082,y,.351,.124,.17,'784436'),(x+j*.101,y-.033,.241,.139,.264,'302036'),
                (x+j*.129,y-.123,.07,.137,.323,'17182a'),(x+j*.136,y-.164,.015,.111,.289,'433449')]),9,(skin,metal),'z')
    sweep('Ear'+n,[(.49,-2.22,3.77,.169,.175,'512138'),(.847,-2.119,3.63,.154,.215,'ab473d'),
        (1.24,-2.03,3.39,.069,.159,'7b3a39'),(1.41,-2.08,3.38,.017,.017,'2f2233')],pelt,Y)
    # A pale lightning stripe down the nasal bridge.
    sweep(S,[(.071,-2.48,4.412,.134,.094,'914033'),(.186,-2.65,4.335,.146,.109,'ffca76'),
        (.147,-2.806,4.121,.081,.079,'ffe094'),(.059,-2.93,3.923,.07,.06,'ffce69'),
        (.05,-3.106,3.639,.057,.039,'f5a644'),(.017,-3.217,3.533,.018,.015,'c1673a')])
    for i in range(2):
        sweep(N,[(.13+i*.163,-2.13,4.08,.219,.303,'7b3331'),(.124+i*.258,-1.992,4.47,.242,.275,'db7335'),
            (.139+i*.213,-1.682,4.769-i*.197,.157,.211,'fff4bc'),
            (.096+i*.162,-1.331,5.146-i*.401,.006,.007,'fff5c9')])
    # Almond sockets under a scowling brow, horizontal goat pupils.
    def almond(x,y,z,w,d,h,c,mat):
        form(S,mir([(x+t*w,y+.64*w*t,z+t*h*.53,d*r,h*r,c) for t,r in
            [(-1,.06),(-.57,.88),(0,1),(.65,.78),(1,.05)]]),10,(skin,mat),'x')
    almond(.557,-2.735,3.799,.192,.14,.161,'130918',eye)
    almond(.584,-2.793,3.803,.137,.111,.092,'ffbd0d',iris)
    almond(.603,-2.894,3.81,.093,.022,.026,'2a0911',eye)
    sweep(S,[(.196,-2.971,3.842,.061,.053,'53313b'),(.413,-2.871,3.931,.146,.132,'dda550'),
        (.609,-2.714,4.025,.203,.148,'fff3c9'),(.799,-2.487,4.133,.083,.108,'e8934a'),
        (.847,-2.291,4.18,.021,.014,'ae5c40')],pelt,Z)
    sweep(S,[(.642,-2.621,3.679,.065,.07,'e78f37'),(.498,-2.848,3.624,.086,.074,'ffdd99'),
        (.36,-3.113,3.427,.056,.056,'ffe792'),(.204,-3.309,3.303,.024,.02,'e4a253')],pelt,Z)
    sweep(S,[(.089,-3.531,3.014,.061,.035,'0f1423'),(.236,-3.498,3.103,.108,.042,'090a16'),
        (.359,-3.352,3.198,.041,.018,'10091b')],eye,Z)
    sweep(J,[(.14,-3.389,2.964,.015,.019,'120c20'),(.312,-3.279,2.97,.024,.031,'090817'),
        (.447,-2.944,3.118,.024,.049,'261020'),(.577,-2.557,3.348,.01,.021,'651527')],eye,Z)
    sweep(S,[(.039,-3.469,3.049,.082,.061,'212039'),(.078,-3.519,3.074,.094,.081,'231522'),
        (.231,-3.443,3.161,.088,.093,'492734'),(.308,-3.321,3.22,.052,.055,'38202a')],pelt,Z)
    for i in range(3):
        x=.153*i
        sweep([D,D,blend(D,F,.35),F,F],[(x*.58,-3.094,2.865,.129,.131,'f3ebb0'),
            (x*.82,-3.09,2.591+.041*i,.182,.144,'fdc77b'),(x+.084,-2.91,2.297+.071*i,.151,.156,'ed8342'),
            (x+.068,-2.74+i*.124,1.824+.128*i,.082,.104,'a04438'),(x*.773,-2.619+i*.167,1.367+.262*i,.009,.012,'431937')])
    # A hooked sheath, corrugated with oblique annual ridges. The two
    # darker flutes are cut deeper than the pale outer face.
    arc=[(.36,-2.34,4.13,.419),(.764,-2.389,4.47,.548),(1.284,-2.059,4.848,.535),
        (1.72,-1.503,4.972,.491),(1.952,-.856,4.831,.429),(2.152,-.533,4.327,.392),
        (2.284,-.663,3.736,.334),(2.302,-1.14,3.31,.302),(2.171,-1.731,3.167,.259),
        (1.939,-2.295,3.313,.212),(1.557,-2.724,3.667,.147),(1.26,-2.876,4.141,.009)]
    def cat(t):
        i=min(10,max(0,int(t))); u=t-i
        a,b,c,d=[V(arc[min(11,max(0,i+j))]) for j in [-1,0,1,2]]
        return b+(.5*u)*((c-a)+u*((2*a-5*b+4*c-d)+u*(3*(b-c)+d-a)))
    def curl(t,a,r=1):
        x,y,z,w=cat(t)
        v=(cat(t+.01)-cat(t-.01)).to_3d().normalized()
        j=v.cross(X).normalized(); i=j.cross(v)
        ridge=(1+.064*cos(3*a)-.049*cos(5*a))
        return V((s,1,1))*(V((x,y,z))+w*r*ridge*(i*cos(a)+j*1.063*sin(a)))
    def shell(i,t,a):
        u=t+.113*cos(3*a)+.07*sin(a+t)
        l=(u*1.61)%1
        r=1.035-.15*l+.053*sin(pi*l)
        col=mix('69353b','264760',t*.75)
        col=mix(col,'238d9c',t/10)
        col=mix(col,'61ebdf',(t-7)/4)
        col=mix(col,'f4ffcd',t-10)
        # An uninterrupted glowing vein seats in the worn channel.
        if min(abs(a-.321),abs(a-2.407))<.25:r=min(r,.971)
        col=mix(col,'c58b3c',max(0,cos(3*a))**9*.71)
        if l<.225:col=mix(col,'ffd681',.55 if t<6 else .24)
        return curl(t,a,r),col*(.69+.47*(1-l))
    weave((skin,metal),S,[i/10 for i in range(17)],16,shell)
    weave(('BRK_head_tip'+n,metal),S,[1.47]+[i/10 for i in range(16,111)],16,shell)
    weave(('BRK_head_stub'+n,metal),S,[1.535,1.645,1.71],12,lambda i,t,a:(curl(t+.063*cos(5*a),a,[.872,.72,.27][i]),'844029'))
    for j in [0,1]:
        rows=[]
        for i in range(46):
            t=1.51+i*.204
            pos=curl(t,j*pi*.664+.321,.979)
            w=.077*(1-t/12)
            rows.append((*pos,w,w,'50fff8'))
        flow(S,rows,6,('BRK_head_tip'+n,hot))
    # Locks swept back from brisket, withers and flanks.
    def lock(b,o,d,w,c1,c2,c3,axis=X):
        x,y,z=o; dx,dy,dz=d
        sweep(b,[(x,y,z,w*.59,w*.52,c1),
            (x+dx*.29+w*.19,y+.31*dy,z+.26*dz+w*.46,w,w*.73,c2),
            (x+.64*dx+w*.16,y+.66*dy,z+.64*dz+w*.31,w*.69,w*.501,c2),
            (x+.88*dx,y+.862*dy,z+.89*dz,w*.35,w*.316,c3),
            (x+dx,y+dy,z+dz+.063,w*.03,w*.022,c3)],pelt,axis,num=8)
    for j in range(4):
        for i in range(5):
            a=.38*i+.136*(j%2)
            r=[.79,1.06,1.009,.85][j]
            x=r*sin(a)+.063
            z=3.084-.177*j+(1.072-.108*j)*cos(a)
            y=-1.69+j*.681-.148*cos(3*a)
            lock([B,B,'Mantle','Mantle','Mantle'] if j<2 and i<2 else B if j<3 else H,(x,y,z),
                (.33*sin(a),1.37-.118*j+.109*cos(i*4+j),.43*cos(a)-.386*sin(a)-.42*j/3+.114*sin(3*i+j)),
                [.39,.411,.355,.32][j],['673038','974333','682933','472038'][j],
                ['fff2c1','efb268','c46636','953935'][j],['fff3bb','ffd78c','f18c47','db6a33'][j],Z if i>2 else X)
    for j in range(3):
        for i in range(4):
            a=.14+.42*i+.077*(j%2)
            lock(B,(.93*sin(a),-.937-1.01*cos(a)+j*.102,3.23-j*.356),
                (.59*sin(a),-.46*cos(a)+.64*sin(a)+.19*j,-1.3+.3*sin(a)-.13*j),.349,
                ['904339','aa5634','763039'][j],['ffefc9','ffca83','cb733b'][j],['fff9ce','ffd784','faab55'][j])
    # Split tips beneath the coarser locks, brighter guard hairs.
    for j in range(3):
        for i in range(4):
            a=.225+i*.424
            r=[.905,1.146,1.05][j]
            y=-1.384+j*.667
            lock(B,(r*sin(a),y,3.103-j*.187+(1.13-.098*j)*cos(a)),
                (.396*sin(a),1.54-.087*j,.564*cos(a)-.462*sin(a)-.132*j),
                .189,'933831',['fff1ae','faba62','a03e2c'][j],['fffdda','ffd790','e7823a'][j],Z if i>2 else X)
        lock(T,(.769+.049*j,.766+j*.4,2.776),(.397,.83,-.924+.197*j),.317,'874339','c1663d','efa65a',Z)
        lock(A,(.901,-1.31+.282*j,2.59-.14*j),(.328,.627,-.86),.245,'963039','df7446','ffab51',Z)
        lock('Flag',(.124,2.36,3.137),(.275-.102*j,.713+.109*j,.599-.434*j),.214,'b95331','e8853b','fbeba0')
    # Sharp horn spurs grown from the outer forelegs, shatter independently.
    for j in range(2):
        y=-1.18+j*.293;z=1.27+.172*j
        sweep(W,[(.97,y,z-.253,.125,.178,'392238'),(1.154,y,z,.219,.262,'416281'),
            (1.347,y+.024,z+.217,.171,.183,'c89140')],metal,Y)
        sweep(W,[(1.264,y,z+.126,.185,.197,'432039'),(1.417,y+.026,z+.24,.144,.123,'bf7041')],metal,Y,'BRK_arms_stub'+n)
        sweep(W,[(1.244,y,z+.118,.186,.209,'d39e4b'),(1.483,y+.065,z+.304,.196,.181,'205977'),
            (1.696,y+.224,z+.539,.128,.13,'319899'),(1.802,y+.309,z+.839,.009,.012,'9dfff4')],metal,Y,'BRK_arms_tip'+n)
    for i in range(3):
        lock(T,(.58+i*.13,1.559-i*.182,2.805),(.1+i*.109,.52,-.893+.061*i),
             .262,'893038','c75e39','f3b165',Y)
    for b,x,y,z in [(P,.9,-1.407,.335),(U,.76,1.478,.327)]:
        form(b,mir([(x,y,z-.094,.241,.248,'463148'),(x,y,z-.021,.259,.248,'f6c06b'),
            (x,y+.028,z+.061,.212,.23,'874235')]),12,(skin,metal),'z')
        lock(b,(x,y+.084,z+.047),(.05,.346,.176),.145,'612636','a23e2c','ec9c4a')
for j in [-1,0,1]:
    y=2.56-abs(j)*.12
    def vane(k,rows):flow('Flag',[(j*x,y+u,z,r,d,c) for x,u,z,r,d,c in rows],9,('BRK_tail_'+k,metal))
    vane('stub',[(.11,-.17,3.24,.111,.17,'70412c'),(.28,.124,3.46,.161,.141,'a46333')])
    vane('tip',[(.13,-.129,3.28,.124,.129,'4c2637'),(.282,.107,3.46,.179,.201,'d8a24a'),
        (.43,.262,3.61,.174,.23,'245d78'),(.605,.492,3.839,.11,.128,'38adba'),
        (.67,.84,4.19-abs(j)*.29,.01,.01,'d0ffd8')])
for name in dict.fromkeys(k[0] for k in batch):mesh(name)
def offset(d,angle):
    a=radians(angle)
    return V((d.x,d.y*cos(a)-d.z*sin(a),d.z*cos(a)+d.y*sin(a)))

def solve(p,names,base,previous,move,tilt,bend):
    upper,lower,pad=names
    a,b,c=[K.B[k][0] for k in names]
    d=c+move-base
    u,v=b-a,c-b
    L,M,R=[hypot(i.y,i.z) for i in (u,v,d)]
    angle=lambda r: atan2(r.z,r.y)
    phi=angle(d)+bend*acos(max(-1,min(1,(L*L+R*R-M*M)/(2*R*L))))
    first=degrees(phi-angle(u))%360
    if first>180: first-=360
    second=degrees(angle(d-offset(u,first))-angle(v))%360
    if second>180: second-=360
    p[upper]=[(X,first-previous)]
    p[lower]=[(X,second-first)]
    p[pad]=[(X,tilt-second)]

def pose(k,t):
    def beat(x,c,l,r=None):
        return seg(x,c-l,c)*(1-seg(x,c,c+(r or l)))
    q=4.8*t
    full=k=='crosswind'
    cast=full or k=='breeze'
    bow=beat(q,.63,.614,.473) if cast else 0
    spring=beat(q,1.078,.397,.325) if cast else 0
    plant=beat(q,1.4,.31,.39) if cast else 0
    wind=seg(q,1.131,1.544)*(1-seg(q,2.397,2.68)) if cast else 0
    clash=beat(q,2.6,.266,.396) if full else 0
    spent=(beat(q,3.43,.706,1.34) if full else beat(q,2.961,.62,1.79)) if cast else 0
    fall=seg(t,.03,.323)*(1 if k=='dead' else 1-seg(t,.667,.985)) if k in ('dead','topple') else 0
    cry=beat(t,.437,.429,.52) if k=='roar' else 0
    recoil=beat(t,.17,.161,.483) if k=='flinch' else 0
    toss=beat(t,.344,.163,.381) if k=='swipe' else 0
    smash=beat(t,.448,.139,.464) if k=='smash' else 0
    rear=spring+(beat(t,.304,.297,.142) if k=='smash' else 0)
    dash=k=='rush'
    ready=beat(t,.217,.201,.123) if dash or k=='swipe' else 0
    run=1 if k=='run' else .54 if k=='walk' else seg(t,.26,.367)*(1-seg(t,.653,.84)) if dash else 0
    phase=tau*(t*6 if dash else t)
    air=sin(phase)*(k=='idle')
    shiver=sin(q*11)*wind
    pant=sin(q*6)*spent
    rise=.045*air-.264*bow-.139*plant-.146*wind-.299*clash-.221*spent+.046*pant
    rise+=-.589*fall-.241*smash-.173*ready-.109*run+.089*run*sin(2*phase)
    hip=.98*air-4*bow-3*rear+1*plant-4*clash-2*spent-2*fall+1.85*run*cos(phase)
    pitch=6*bow-23*rear+8*plant+3*wind+8*clash+4*spent+12*fall-4*cry+7*smash+3*ready+2*run*sin(phase)
    neck=13*bow+4*rear+13*plant+7*wind+16*clash+8*spent+16*fall-9*cry-9*recoil+11*smash+7*ready+6*toss+9*run+1.51*air
    nod=11*bow+6*rear+23*plant+6*wind+29*clash+5*spent+2*pant+12*fall-9*cry-8*recoil+13*smash+18*ready-17*toss+11*run+2*air
    twist=-6*bow+3*shiver+8*spent+26*fall+17*recoil+27*toss-15*ready+4*air
    jaw=17*cry+6*spent+3*pant+10*rear+8*wind+6*recoil
    p={'root':(0,0,rise),H:[(X,hip)],B:[(X,pitch-hip)],N:[(X,neck)],
       S:[(X,nod),(Z,twist),(Y,2*air+9*toss+11*fall+4*shiver)],J:[(X,jaw)]}
    # Beard overshoots by two beats, mantle continues rising after landing.
    def lag(d):
        return (beat(q,1.4+d,.244,.347)+full*beat(q,2.6+d,.237,.375)) if cast else 0
    wave=sin(phase-.64)*((k=='idle')+run)
    p[D]=[(X,-.82*(pitch+neck+nod+jaw)-12*rear+8*lag(.09)-14*wind-14*run+4*wave-53*fall),(Y,twist*.34)]
    p[F]=[(X,8*wave-16*wind-23*lag(.19)-21*run-30*fall-7*bow),(Y,11*shiver-17*toss)]
    p['Mantle']=[(X,5*wave+12*bow+11*lag(.11)+10*wind+7*cry+7*recoil-8*spent)]
    for j,b in enumerate(['Tail','Flag']):
        flick=sin(phase-.91*j)
        p[b]=[(X,6*flick*(k=='idle')+6*run*flick+7*bow+5*rear-8*lag(.12+j*.063)+4*cry+5*pant-9*spent-11*fall),
              (Z,9*flick*(k=='idle')+9*run*flick+10*recoil+7*toss+7*shiver)]
    base=K.B[H][0]+Z*rise
    for s,n in sides:
        ear=beat(t,.48+s*.238,.076,.137) if k=='idle' else 0
        p['Ear'+n]=[(X,13*bow-16*rear-17*lag(.106)-23*run+8*pant),(Y,s*(21*ear+5*air-17*cry+5*shiver))]
        def step(a):
            return run*.524*cos(a),run*.432*max(0,sin(a))**2
        x,z=step(phase+s*pi/2)
        solve(p,('Arm'+n,'Wrist'+n,'PadF'+n),base+offset(K.B['Arm'+n][0]-K.B[B][0],pitch),
            pitch,V((0,x-.145*rear-.52*fall,z+1.23*rear)),21*rear+16*z,1)
        x,z=step(phase+s*pi/2+pi-.46)
        solve(p,('Thigh'+n,'Shin'+n,'PadH'+n),base+offset(K.B['Thigh'+n][0]-K.B[H][0],hip),
            hip,V((0,x+.251*fall,z)),15*z,-1)
    return p

for name,length in dict(idle=3,walk=1.1,run=.74,swipe=1.52,smash=2,rush=3.25,
                        roar=1.75,flinch=1.5,topple=3,dead=4.6,crosswind=4.8,breeze=4.8).items():
    K.key_action(name,length,lambda t:pose(name,t))
K.export(str(Path(__file__).resolve().parents[2]/'assets/monsters/GaleRam.glb'))
