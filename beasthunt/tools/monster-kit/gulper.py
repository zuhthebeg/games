"""LanternEel / Q67, bpy + kit.py. Forward -Y.
Gulper eel that drags itself on two elbow fins in the littoral abyss.
The scissor jaws share a pivot and a pleated web, not two floating shells.
Breaks: angler lamp, sculling fins, caudal torch. Undertow 1.9/1.5/2.1; ebb omits the gulp after tail break.
Batch skinning and vertex paint adapted from yoke.py.
"""
from math import pi,tau,sin,cos,sqrt,degrees,atan2
from pathlib import Path
import bpy
import bmesh
from mathutils import Vector as V
import kit as K
from kit import X,Y,Z
K.reset(34971)
bpy.data.objects.remove(K.state['mbo'],do_unlink=True)
sides=[(-1,'L'),(1,'R')]
H,B,C,J,A,R,T,F='Hips','Gills','Cranium','Chin','Angler','Keel','Whip','Torch'
K.bone(H,(0,0,1),(0,0,2))
K.bone(B,(0,0,1.8),(0,-1,1.8),H)
for bone in [C,J]: K.bone(bone,(0,-.44,1.88),(0,-2.9,1.92),B)
K.bone(A,(0,-2,2.86),(0,-2.44,3.66),C)
K.bone(R,(0,.41,1.5),(0,1.71,1.5),H)
K.bone(T,(.42,2.18,1.11),(0,3.36,1.34),R)
K.bone(F,(-.63,3.78,1.52),(-1,4.32,2.32),T)
for s,l in sides:
    K.bone('Fan'+l,(s*1.03,-.42,1.86),(s*2,0,2.34),B)
    K.bone('Heel'+l,(s*.7,.52,.89),(s*1,1,.1),H)
def rgb(h):
    if not isinstance(h,str):
        return h
    return V(tuple((v/255)**2.2 for v in bytes.fromhex(h)))

def mix(a,b,t):
    return rgb(a).lerp(rgb(b),max(0,min(1,t)))

scales=K.material('Brine',(1,1,1),rough=.415)
vent=K.material('Candle',(1,1,1),(1,.037,.006),.39,rough=.32)
hot=K.material('Beacon',(1,1,1),(.18,.86,1),.41,rough=.42)
eye=K.material('Jet',(1,1,1),rough=.15)
satin=K.material('Glaze',(1,1,1),rough=.27,metal=.39)
skin='LanternEel'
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
        # across the articulations.
        arm=bpy.data.armatures.new('LanternEelRig')
        rig=bpy.data.objects.new('LanternEelRig',arm)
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
        obj.modifiers.new('Spine','ARMATURE').object=rig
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

hide,glow,glass,shine=[(skin,m) for m in [scales,hot,eye,satin]]
pith=(skin,vent)
ink,sea,mist,ash,snow,amber,bronze='17192d','135361','55bdbd','81a9b4','fff4ce','ffb836','864428'
def duo(a,b,t):return {a:1-t,b:t}
ink,deep,blue,sea,frost,ice='110d26','211f49','304c84','127a96','40cece','aaffef'
plum,red,blush,honey,bone='571840','c82d54','ff6651','ffb351','ffe9b8'

def coat(i,a,p,c):
    return mix(ink,c,.67+.25*sin(a)+.082*cos(8*a))

# Canted S, turning back up towards a small prey-mimicking torch.
back=[(0,-1.21,1.85,.79,.69,plum),(0,-.91,1.92,1.19,.92,deep),
 (0,-.59,1.93,1.39,1.17,sea),(0,-.22,1.87,1.45,1.28,blue),
 (0,.24,1.76,1.37,1.24,blue),(0,.65,1.61,1.19,1.16,sea),
 (.08,1.05,1.43,.97,.97,blue),(.23,1.49,1.23,.78,.82,deep),
 (.42,1.93,1.13,.67,.74,blue),(.48,2.26,1.09,.55,.66,blue),
 (.44,2.57,1.07,.45,.584,sea),(.27,2.91,1.08,.367,.49,blue),
 (-.05,3.23,1.17,.31,.421,blue),(-.46,3.57,1.33,.258,.374,sea),
 (-.79,3.91,1.62,.231,.32,sea),(-.91,4.16,1.96,.207,.25,sea),
 (-.91,4.29,2.28,.16,.19,frost)]
spine=[B]*4+[duo(B,R,.24),duo(B,R,.49),duo(B,R,.8),R,R,duo(R,T,.42),duo(R,T,.79),T,T,duo(T,F,.24),duo(T,F,.65),F,F]
form(spine,back,24,tint=coat)
# Jaw profile: shared hem at sides, arched crown, scooped palate.
jaws=[(-.49,1.07,1.86,.68,.61),(-.93,1.37,1.89,.99,.97),
 (-1.36,1.51,1.91,1.17,1.18),(-1.81,1.55,1.95,1.12,1.25),
 (-2.19,1.47,2.02,.956,1.23),(-2.56,1.34,2.09,.76,1.07),
 (-2.92,1.11,2.15,.51,.831),(-3.2,.82,2.24,.314,.52),
 (-3.39,.48,2.31,.202,.297),(-3.49,.16,2.35,.12,.15)]
for j,b in [(1,C),(-1,J)]:
    def lip(i,row,a):
        y,w,z,h,d=row
        v=sin(a)
        q=(h if j>0 else d)
        base=mix(deep,sea,.47+.37*cos(a*6)) if j==1 else mix(plum,red,.71+.27*cos(12*a))
        c=mix(base,deep,.54*v) if v>0 else mix(plum,ink,-v)
        return (w*cos(a),y,z+j*(.12+v*q*(1 if v>0 else -.38)+min(0,v)*.087)),c
    weave(hide,b,jaws,32,lip)
for s,l in sides:
    def strip(b,rows,**kw):
        flow(b,[(s*x,*r) for x,*r in rows],**kw)
    # Folded pelvic paddles contact ground at the leading edge.
    form([B,duo(B,'Heel'+l,.52)]+['Heel'+l]*3,[
        (s*.74,.26,1.51,.41,.52,sea),(s*.93,.42,.89,.42,.49,deep),
        (s*1.12,.71,.46,.26,.632,blue),(s*1.23,.61,.113,.22,.82,sea),
        (s*1.24,.53,.021,.161,.697,frost)],12,axis='z')
    fan='Fan'+l
flow(A,[(0,-1.91,2.84,.19,.17,sea),(0,-2.13,3.59,.146,.128,blue),
    (0,-2.46,3.86,.127,.103,sea)],key=('BRK_head_stub',satin))
flow(A,[(0,-2.33,3.77,.116,.096,sea),(0,-2.76,4.06,.104,.09,sea),(0,-3.17,4.11,.083,.087,frost),
 (0,-3.53,3.95,.09,.082,ice),(0,-3.67,3.69,.17,.14,sea),
 (0,-3.68,3.51,.261,.24,frost),(0,-3.64,3.28,.152,.156,ice),(0,-3.6,3.17,.03,.05,ice)],12,key=('BRK_head_tip',hot))
flow(F,[(-.91,4.14,1.94,.193,.17,sea),(-.91,4.32,2.37,.218,.199,blue),(-.85,4.34,2.56,.19,.17,frost)],
     key=('BRK_tail_stub',satin))
flow(F,[(-.89,4.31,2.45,.192,.181,blue),(-.74,4.39,2.78,.391,.37,sea),
 (-.47,4.42,3.13,.339,.33,ice),(-.32,4.46,3.42,.14,.132,frost),(-.39,4.41,3.76,.03,.04,sea)],key=('BRK_tail_tip',hot))
# Membranes: a ribbed fin with long leading rays, deep clefts at the trailing edge.
for s,l in sides:
    fan='Fan'+l
    def strip(b,rows,**kw):
        flow(b,[(s*x,*r) for x,*r in rows],**kw)
    def blade(u,v):
        k=pi*v
        reach=u*(1-.135*sin(k*6)**2*u**3)
        x=1.17+reach*(2.46-.77*v)
        y=-.71+.55*v+reach*(.06+2.88*v)+reach**2*.43
        z=1.9+.39*cos(k)+reach*(1.39-2.16*v)+.38*sin(pi*reach)
        return V((s*x,y,z))
    def panel(i,u,a):
        v=(1-cos(a))/2
        p=blade(u,v)
        p.y+=sin(a)*(.212-.181*u)
        return p,mix(mix(ink,blue,.43+.25*cos(v*pi*12)),frost,u**4)
    weave(shine,fan,[-.05,.06,.167,.218],32,panel)
    weave(('BRK_arms_tip'+l,satin),fan,[.278,.41,.56,.72,.84,.93,1],48,panel)
    weave(('BRK_arms_stub'+l,scales),fan,[.183,.249,.289,.317],32,panel)
    for k in range(7):
        for a,b,part in [(.175,.355,'stub'),(.274,1,'tip')]:
            pts=[]
            for i in range(7):
                u=a+(b-a)*i/6
                p=blade(u,k/6)
                r=(.14 if k==0 else .091)*(1-u**2*.96)
                pts.append((*p,r,r*1.4,mix(blue if k else sea,ice if k else honey,u)))
            flow(fan,pts,7,key=('BRK_arms_'+part+l,satin),width=Z)
    for i in range(3):
        u=i*.15
        strip(B,[(1.06,-.86+u,2.32-u,.13,.3,blue),(1.478,-.68+u,2.43-1.4*u,.19,.33,sea),
            (1.59,-.34+u,2.39-1.63*u,.152,.22,blue),(1.604,.24+u,2.28-1.77*u,.021,.026,frost)],width=Z,key=shine)
    for i in range(3):
        u=i*.14
        strip('Heel'+l,[(1.08,.59,.48,.149,.32,blue),(1.18+u,.51,.27,.108,.249,sea),
            (1.12+u*1.4,.12,.143,.105,.099,blue),(1.06+u*1.73,-.47+.73*u,.084,.01,.009,frost)],width=X,key=shine)
    # Web across each corner changes length as jaws rotate.
    def pleat(i,v,a):
        u=(1+cos(a))*.5
        w=1.02+.437*sin(u*1.96)
        x=s*(w-.163+.055*cos(v*pi*8)-.191*sin(v*pi)*u+.028*sin(a))
        y=-.58-u*(1.31-.38*sin(v*pi))
        z=1.89+.062*u+(.5-v)*1.01
        return (x,y,z),mix(plum,blush,.52+.44*cos(v*pi*8))
    weave(hide,[duo(C,J,i/12) for i in range(13)],[i/12 for i in range(13)],24,pleat)
    # Supercilium and recessed, front-facing iris.
    strip(C,[(.52,-2.13,2.74,.29,.196,blue),(.98,-2.22,2.64,.389,.337,ink),
      (1.178,-2.423,2.593,.289,.267,ink),(1.24,-2.51,2.57,.19,.163,blue)],width=Z)
    strip(C,[(1.119,-2.29,2.561,.239,.245,ink),(1.219,-2.48,2.566,.245,.215,honey),
        (1.271,-2.549,2.569,.193,.169,'ffc644'),(1.278,-2.572,2.57,.09,.128,red)],width=Z,key=glass,count=18)
    strip(C,[(1.236,-2.51,2.568,.162,.08,plum),(1.28,-2.598,2.573,.151,.069,ink),
         (1.314,-2.621,2.575,.115,.037,ink)],width=Z,key=glass)
    strip(C,[(1.214,-2.596,2.63,.039,.04,ice),(1.24,-2.64,2.65,.021,.024,ice)],width=Z,key=glow)
    strip(C,[(.33,-2.98,2.57,.092,.082,blue),(.78,-2.786,2.651,.159,.114,sea),
        (1.19,-2.462,2.819,.205,.108,frost),(1.39,-2.062,2.973,.233,.14,blue),
        (1.342,-1.47,3.081,.189,.079,sea),(1.272,-.921,3.412,.015,.013,ice)],width=Z,key=shine)
    # Serrated hems and interlocking, recurved hyaline teeth.
    for j,b in [(1,C),(-1,J)]:
        strip(b,[(w*.983,y,z+.135*j,.098,.09,mix(plum,'fa9274',i/11)) for i,(y,w,z,h,d) in enumerate(jaws)],key=shine)
        for i in range(3,9):
            y,w,z,_,_=jaws[i]
            dy,dw,dz,_,_=jaws[i+1]
            for a in [0,.5]:
                t=a+(.229 if j<0 else 0)
                x=(w+(dw-w)*t)*(.982 if j==1 else .903)
                v=y+(dy-y)*t+(.084 if j<0 else -.017);u=z+(dz-z)*t
                r=.059 if i>4 else .044
                h=(.101+.19*(i-3)/5+.058*(i in [5,7] and not a))*(1-.49*a)
                # Offsets along the normal, not just Y, on the round snout.
                strip(b,[(x,v,u+j*(.178 if j==1 else .418 if i<7 else .297),r*1.27,r*1.53,red),
                 (x,v,u+j*.069,r,r*1.14,bone),
                 (x-.014,v,u-j*h*.46,r*.61,r*.72,'f6eed8'),
                 (x-(.072 if j<0 else .016),v+(.074 if j<0 else .016),u-j*h,.006,.007,ice)],count=7,key=shine)
    # Gill slashes and lines of photophores.
    for i in range(5):
        y,w,z,h,d=jaws[i+2]
        strip(C,[(w*.795,y,z+.52*h,.046,.039,blue),(w*.954,y-.049,z+.454*h,.063,.048,frost),
           (w*1.02,y+.008,z+.363*h,.031,.028,ice)],key=glow,count=7)
    for i in range(2,15):
        x,y,z,w,h,c=back[i]
        u=.215+.112*sin(i*.714)
        r=.046+.051*(1-i/17)
        flow(spine[i],[(x+s*w*.86,y,z+u*h,r*.85,r,sea),(x+s*w*.969,y,z+u*h,r,r,ice),
            (x+s*w*1.012,y,z+u*h,r*.42,r*.6,frost)],width=Z,key=glow,count=8)
# Dorsal streamer shares weights with the entire backbone.
def crest(i,row,a):
    x,y,z,w,h,c=row
    t=(1-cos(a))*.5
    elev=(.816+.16*cos(i*pi))*(1-i/22)
    return (x+.131*sin(a)*w,y+t*t*.212,z+h-.16+t*(.15+elev)),mix(blue,frost,t**2)
weave(shine,spine[2:15],back[2:15],20,crest)
for i in range(3,14,2):
    x,y,z,w,h,c=back[i]
    u=(.816+.16)*(1-i/22)
    flow(spine[i],[(x,y,z+h-.276,.129,.14,deep),(x,y+.114,z+h+.29*u,.09,.094,sea),
          (x,y+.19,z+h+.734*u,.047,.061,frost),(x,y+.307,z+h+1.085*u,.008,.01,ice)],7,key=shine)
# A flexible fluted crop. Rust shadows between carmine ribs.
for s,l in sides:
    for j,b in [(1,C),(-1,J)]:
        strip(b,[(0,-3.495,2.35+j*.137,.08,.092,'f7a576'),(.24,-3.469,2.348+j*.129,.093,.088,'f7a576')],width=Z,key=shine)
        strip(b,[(.103,-3.464,2.35+j*.142,.104,.098,bone),
                (.089,-3.455+(.061 if j<0 else -.021),2.35+j*.047,.061,.074,bone),
                (.073,-3.441+(.074 if j<0 else -.021),2.35-j*.159,.007,.01,ice)],key=shine)
    for i in range(4):
        a=.23+i*.321
        strip(J,[(w*cos(a),y,z-.129-d*sin(a),.03 if t<1 else .05,.037,
                  mix(plum,'ff9746',sin(t*pi/10))) for t,(y,w,z,h,d) in enumerate(jaws[1:9])],count=7,key=shine)
    # Hooked cage around each lantern. Dark frame makes the glow legible at night.
    strip(A,[(.03,-3.4,4.019,.058,.067,sea),(.128,-3.563,3.825,.084,.092,blue),
        (.24,-3.642,3.623,.084,.069,honey),(.267,-3.662,3.487,.066,.052,red),
        (.14,-3.601,3.219,.009,.012,honey)],key=('BRK_head_tip',satin),width=Y)
    # Low frills over the hinge stay after a break.
    for i in range(4):
        v=.096+i*.246
        pts=[]
        for u in [.04,.17,.251,.306,.38]:
            p=blade(u,v)
            p.y-=.12
            pts.append((*p,.111*(1-u*2.5),.126*(1-u*2.46),mix(sea,honey,u*2.5)))
        flow('Fan'+l,pts,8,key=shine,width=Z)
    flow(F,[(-.92+s*.095,4.27,2.381,.085,.091,blue),(-.85+s*.24,4.247,2.69,.124,.118,sea),
        (-.664+s*.391,4.361,2.989,.118,.101,honey),(-.421+s*.313,4.418,3.274,.068,.074,red),
        (-.48+s*.226,4.433,3.625,.01,.01,honey)],key=('BRK_tail_tip',satin))
    # Tapered fins on either edge of the tail.
    flow(spine[6:15],[(x+s*w*.861,y,z-.18*h,.07,.054,sea) for x,y,z,w,h,c in back[6:15]],7,key=shine)
flow(B,[(0,-.85,1.86,.619,.654,plum),(0,-1.23,1.879,.62,.559,red),
    (0,-1.4,1.858,.49,.426,'fc592c'),(0,-1.44,1.845,.303,.294,honey)],key=pith,count=18)
form(B,[(0,-1.45,1.84,.29,.239,red),(0,-1.484,1.84,.254,.203,plum),
        (0,-1.505,1.84,.165,.156,ink)],key=glass)
# Paired fingerprint chevrons painted into the dorsal skin. On the flanks
# each breaks around a row of photophores instead of circling the animal.
for s,l in sides:
    for i in [3,4,5,6,7,8,9,10,11]:
        x,y,z,w,h,c=back[i]
        pts=[]
        for j,a in enumerate([1.42,1.23,1.039,.856,.659,.494,.39]):
            r=.057*w*(1-.18*abs(j-3))
            pts.append((x+s*w*.993*cos(a),y+.077*sin(j*.91),z+h*.985*sin(a),
               r*1.39,r,mix(blue,frost,.65*sin(j*.52)**2)))
        flow(spine[i],pts,6,key=shine,width=Y)
    # Smaller creases follow the brow to the base of the lure.
    for i in [2,3,4,5,6]:
        y,w,z,h,d=jaws[i]
        pts=[]
        for j,a in enumerate([1.456,1.331,1.161,1,.94]):
            r=.042*(1-.21*abs(j-2))
            pts.append((s*w*.992*cos(a),y-.067*j,z+.12+h*.977*sin(a),
               r*1.49,r,mix(blue,frost,.76*sin(j*.76)**2)))
        flow(C,pts,6,key=shine,width=Y)
# Splintered, uneven edges of the severed rays.
for (name,mat),(vs,fs,cs,ws) in batch.items():
    if name.startswith('BRK_arms_stub') and mat==scales:
        for j in range(32):
            x,y,z=vs[96+j]
            vs[96+j]=(x*(1+.047*sin(13*j)),y,z+.021*cos(j*2))
    if name in ('BRK_head_stub','BRK_tail_stub'):
        for j in range(9):
            x,y,z=vs[18+j]
            vs[18+j]=(x,y+.046*cos(3*j),z+.06*sin(j*4))
for name in dict.fromkeys(k[0] for k in batch):mesh(name)

def pose(k,t):
    ebb=k=='ebb'
    if ebb:k='undertow'
    def beat(kind,c,a,b):
        u=t*5.5 if k=='undertow' else t
        return K.seg(u,c-a,c)*(1-K.seg(u,c,c+b)) if k==kind else 0
    def jaw(*args):return beat('undertow',*args)
    load=jaw(1.624,1.477,.321)
    snap=jaw(1.991,.231,.466)
    swell=jaw(2.85,.663,.322)
    gulp=jaw(3.184,.207,.506)
    if ebb:swell=gulp=0
    hang=jaw(4.119,.767,1.319)
    lunge=beat('swipe',.411,.168,.521)
    recoil=beat('flinch',.29,.224,.656)
    coil=beat('swipe',.236,.22,.18)
    rear=beat('smash',.316,.296,.165)
    slam=beat('smash',.496,.151,.46)
    rush=beat('rush',.527,.498,.466)
    roar=beat('roar',.484,.448,.489)
    down=K.seg(t,0,.319)*(1-K.seg(t,.659,1)) if k=='topple' else 0
    fall=down+(K.seg(t,0,.35) if k=='dead' else 0)
    step=1 if k=='run' else .72 if k=='walk' else rush
    f=t*tau*(5 if k=='rush' else 2 if k=='undertow' else 1)
    def wave(offset):return (1-fall)*sin(f-offset)
    gape=load+.66*swell+.77*roar+.52*coil+.734*rear
    snap+=.74*lunge
    y=.191*load-.299*snap+.168*swell-.129*gulp+.226*coil+.207*recoil-.16*slam
    h=.066*wave(0)+.59*gape-.116*hang-.176*snap-.281*slam-.129*fall+.22*rear+.137*recoil
    p={B:V((.091*wave(0)+.302*fall+.13*coil,y,h))}
    lean=1.8*wave(.31)+4.21*hang+1*fall+4*slam-9*recoil-3.97*rear
    for j,b in [(-1,C),(1,J)]:
        p[b]=[(X,lean+j*(4.16+.71*wave(1.1)+(36 if j<0 else 17)*gape-1.14*snap-1.26*gulp+3*hang+3*fall)),
              (Z,1.77*wave(.34)+12*coil-9*lunge+11*recoil+8*fall),
              (Y,1.74*wave(0)-4.55*load+6*gulp-17*fall)]
    p[A]=[(X,6*wave(.77)+18*jaw(1.78,1.349,.392)-13*jaw(2.167,.249,.638)+14*jaw(3,.7,.39)*(not ebb)
              +10*roar+12*coil+14*rear+9*step-6*hang),
          (Y,8*wave(.92)+12*recoil+8*coil-11*fall)]
    for i,b in enumerate((R,T,F)):
        p[b]=[(Z,4+(2.5+2*i+5*step)*wave(.98+i*.91)+(-1)**i*(3*load-5*snap+9*rear+8*coil)+4*fall),
              (X,(2.31+1.69*i)*wave(1.6+.819*i)+4*load-3.6*jaw(2.24+.112*i,.449,.55)+2*slam-2*fall+3*step)]
    for s,l in sides:
        p['Fan'+l]=[(Z,s*(4*wave(.46)+27*step-17*gape+16*snap+12*hang-17*gulp+23*fall)),
                     (Y,s*(6*wave(1.3)+12*step-15*gape+3*snap-7*jaw(3.334,.4,.66)+9*fall)),
                     (X,7*wave(.45)+9*rear-7*fall)]
        p['Heel'+l]=V((s*.12*fall,s*.38*wave(.2)*step,.26*max(0,s*wave(1.77))**2*step))
    return p

def apply(pbs,k,t):
    for name,val in pose(k,t).items():
        b=pbs[name]
        if name in (B,) or name.startswith('Heel'):b.location=K.REST[name].transposed()@val
        else:b.rotation_quaternion=K.qw(name,*val)
def key(k,length):
    rig=K.state['rig'];pbs=rig.pose.bones
    act=bpy.data.actions.new(k)
    rig.animation_data_create();rig.animation_data.action=act
    n=round(30*length)
    for f in range(n+1):
        apply(pbs,k,f/n)
        for b in pbs:
            if b.name!=H:b.keyframe_insert('location' if b.name in (B,) or b.name.startswith('Heel') else 'rotation_quaternion',frame=f+1)
    act.use_fake_user=True
    track=rig.animation_data.nla_tracks.new();track.name=k
    track.strips.new(k,1,act);rig.animation_data.action=None

for name,length in dict(idle=3.25,walk=.53333,run=.46667,swipe=1.4,smash=2,rush=3.25,
                        roar=1.75,flinch=1.42,topple=3,dead=4.5,undertow=5.5,ebb=5.5).items():
    key(name,length)
K.export(str(Path(__file__).resolve().parents[2]/'assets/monsters/LanternEel.glb'))
