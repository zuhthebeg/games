"""BellowsNewt / a salamander from the return pipes under the forge.
-Y forward, ground z=0. Gills (arms) fire at 1.7, jaw (head) at 2.9.
Rigid authored breaks: fronds, upper lip and the blade of the tail.
"""
from math import pi,tau,sin,cos
from pathlib import Path
import bpy
import bmesh
from mathutils import Vector as V
import kit as K
from kit import X,Y,Z

K.reset(34971)
bpy.data.objects.remove(K.state['mbo'],do_unlink=True)
sides=[(-1,'L'),(1,'R')]
H,B,C,J,T,U='Hips','Chest','Skull','Jaw','Caudal','Blade'
K.bone(H,(0,0,.9),(0,0,1.7))
K.bone(B,(0,0,.94),(0,-1.27,1.17),H)
K.bone(C,K.B[B][1],(0,-2.76,1.27),B)
K.bone(J,(0,-1.84,1.13),(0,-3.07,1),C)
K.bone(T,(0,1.18,.94),(0,2.71,1),H)
K.bone(U,K.B[T][1],(0,4.52,1.62),T)
for s,l in sides:
    K.bone('Fan'+l,(s*.91,-1.7,1.48),(s*2.17,-1.21,2.47),C)
    for i in range(2):
        n=l+str(i)
        K.bone('Thigh'+n,(s*.66,-.706+1.756*i,1),(s*1.55,-.21+.96*i,.64),H)
        K.bone('Shank'+n,K.B['Thigh'+n][1],(s*1.86,-.97+2.7*i,.19),'Thigh'+n)
        K.bone('Foot'+n,K.B['Shank'+n][1],(s*2.08,-1.41+3.04*i,.1),'Shank'+n)
# Ring, skin and batching primitives adapted from weevil.py.
# Surface painter. Each ring can have a different frame, pigment and weight.
def rgb(h):
    if not isinstance(h,str):
        return h
    return V(tuple((v/255)**2.2 for v in bytes.fromhex(h)))

def mix(a,b,t):
    return rgb(a).lerp(rgb(b),max(0,min(1,t)))

scales=K.material('GillFold',(1,1,1),(.009,.003,.012),.53,rough=.88)
metal=K.material('Basalt',(1,1,1),(.006,.019,.028),.8,rough=.32,metal=.28)
vent=K.material('Gillfire',(1,1,1),(1,.36,.015),.48,rough=.24)
hot=K.material('Blaze',(1,1,1),(1,.22,.013),.54,rough=.21)
eye=K.material('Jet',(1,1,1),rough=.19)
satin=K.material('Wet',(1,1,1),(.021,.003,.013),.73,rough=.28)
skin='BellowsNewt'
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
        p.use_smooth=slots[ids[j]][0] not in (metal,hot)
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
        # across the eyes, fronds or toe pads.
        arm=bpy.data.armatures.new('BellowsNewtRig')
        rig=bpy.data.objects.new('BellowsNewtRig',arm)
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

hide,shell,glow,glass,shine=[(skin,m) for m in [scales,metal,hot,eye,satin]]
def oval(b,xyz,size,c,key=hide,n=12):
    x,y,z=xyz
    a,d,h=size
    form(b,[(x,y,z+h*sin(t),a*cos(t),d*cos(t),c) for t in [-1.51,-.87,0,.87,1.51]],n,key,'z')

ink,deep,violet,blue,sea,jade,glint='10102c','201c46','532266','1f5084','008490','14d6ab','cbffdb'
wine,red,sun,gold,ivory='72143e','da2732','ff6224','ffb936','fff5ae'
# Continuous axial muscle from the chin through the first caudal joint.
back=[(-2,1.32,.54,.36),(-1.51,1.24,.89,.61),(-1.12,1.17,.96,.81),
      (-.76,1.08,1.045,.861),(-.18,.98,1.091,.79),(.32,.92,1.07,.691),
      (.91,.94,.943,.655),(1.28,.96,.786,.561),(1.66,.95,.566,.451),
      (2.09,.93,.423,.381),(2.48,.99,.302,.331),(2.84,1,.217,.278)]
bones=[C,blend(C,B,.6),B,blend(B,H,.32),blend(B,H,.77),H,H,
       blend(H,T,.19),blend(H,T,.55),T,blend(T,U,.11),U]

cream='ffdb82'
coal,moss,pool,foam,peach='170f2d','163452','0e8391','9dffe2','ff9876'
def belly(i,t,p,c):
    a=sin(t)
    dark=mix(coal,blue,.13+.29*cos(2.2*i+7*abs(cos(t))))
    if a<-.3:return mix(pool,foam,(-a-.3)*1.4)
    if abs(a-.21)<.16:return mix(sun,gold,.38+.38*sin(i*4.1))
    return mix(dark,moss,.48+.42*cos(i*1.57))
form(bones,[(0,y,z,w,h,blue) for y,z,w,h in back],28,shine,tint=belly)
def brow(i,a,p,c):
    return mix(mix(coal,pool,.21+.14*cos(3*i-8*abs(cos(a)))),
               sea,max(0,-sin(a))**2)
form(C,[(0,y,z,w,h,sea) for y,z,w,h in [
    (-3.103,1.267,.461,.117),(-2.94,1.374,.946,.224),(-2.61,1.45,1.247,.369),
    (-2.19,1.5,1.385,.489),(-1.78,1.49,1.252,.561),(-1.4,1.415,.935,.536),
    (-1.17,1.31,.56,.392)]],24,shine,tint=brow)
form(J,[(0,y,z,w,h,glint) for y,z,w,h in [
   (-3.09,1.061,.358,.075),(-2.893,1.049,.896,.124),(-2.61,1.047,1.202,.163),
   (-2.181,1.035,1.311,.184),(-1.84,1.036,1.144,.204),(-1.57,1.12,.748,.218)]],20,hide,
   tint=lambda i,t,p,c:mix(pool,ivory,max(0,-sin(t))))
# Dark mouth lining folds about the hinge. The median tooth seals the nozzle.
oval(J,(0,-2.39,1.135),(1.167,.719,.118),wine,shine,20)
oval(C,(0,-2.321,1.228),(1.15,.737,.132),wine,hide,20)
oval(C,(0,-2.31,1.159),(.66,.578,.099),sun,glow)
form(C,[(0,-2.79,1.447,.437,.15,ink),(0,-2.935,1.393,.609,.166,moss),
    (0,-3.095,1.345,.485,.142,red)],16,('BRK_head_stub',metal))
form(C,[(0,-2.937,1.437,.493,.103,wine),(0,-3.109,1.39,.584,.16,sun),
    (0,-3.226,1.351,.37,.146,gold),(0,-3.31,1.242,.134,.124,cream),
    (0,-3.328,1.101,.022,.032,ivory)],16,('BRK_head_tip',satin))
# A continuous lateral fold rises into a fin, sweeping to a single long point.
ridge=[(0,-1.82,1.91,.104,.03,ink),(0,-1.43,2.11,.136,.21,pool),
    (0,-.93,2.18,.173,.352,sea),(0,-.68,2.097,.167,.345,red),
    (0,-.48,1.927,.132,.319,sun),(0,.03,1.815,.103,.293,red),
    (0,.75,1.669,.116,.26,wine),(0,1.32,1.584,.126,.236,red),
    (0,1.92,1.536,.115,.301,sun),(0,2.495,1.556,.108,.377,red),
    (0,2.912,1.601,.053,.344,peach)]
def edge(i,a,p,c):
    return mix(mix(coal,c,.39+sin(a)*.62),gold,max(0,sin(a))**6)
form(bones[:9]+[blend(T,U,.3),U],ridge,12,shine,tint=edge)
form(U,[(0,2.353,.972,.288,.323,ink),(0,2.712,1.096,.259,.33,pool),
        (0,2.99,1.171,.193,.356,sea)],14,('BRK_tail_stub',metal))
form(U,[(0,2.771,1.102,.209,.246,moss),(0,2.956,1.204,.224,.389,sea),
    (0,3.21,1.272,.201,.732,sun),(0,3.66,1.419,.173,.984,red),
    (0,4.126,1.639,.13,.827,peach),(0,4.46,1.93,.071,.528,sun),
    (0,4.915,2.78,.019,.044,ivory)],16,('BRK_tail_tip',satin),
    tint=lambda i,a,p,c:mix(mix(moss,c,abs(sin(a))**.8),gold,abs(sin(a))**6))
for s,l in sides:
    def tube(b,rows,key=hide,axis=X,num=9):
        flow(b,[(s*x,*rest) for x,*rest in rows],num,key,axis)
    def br(part,k,m=metal):
        return ('BRK_'+part+'_'+k+(l if part=='arms' else ''),m)

    # Sapphire eye hood and slit pupil. A small lip separates upper and lower jaw.
    tube(C,[(.43,-2.888,1.42,.083,.091,moss),(.663,-2.643,1.703,.15,.12,pool),
          (.839,-2.407,1.832,.27,.264,moss),(.95,-2.094,1.82,.311,.274,coal),
          (1.098,-1.71,2.229,.026,.015,sea)],shine)
    oval(C,(s*.891,-2.604,1.695),(.316,.241,.289),ink,glass)
    oval(C,(s*.914,-2.746,1.692),(.247,.118,.204),gold,glow)
    oval(C,(s*.93,-2.842,1.699),(.068,.042,.174),ink,glass,9)
    oval(C,(s*.992,-2.853,1.788),(.046,.028,.048),ivory,glass,8)
    tube(C,[(.514,-2.796,1.756,.05,.032,gold),(.804,-2.757,1.923,.1,.081,sun),
        (1.062,-2.527,1.948,.115,.115,red),(1.105,-2.23,1.912,.128,.141,wine),
        (1.34,-1.88,1.825,.018,.023,red)],shine,Z)
    tube(C,[(.325,-3.036,1.201,.061,.062,cream),(.912,-2.871,1.259,.089,.086,gold),
        (1.224,-2.61,1.322,.109,.104,sun),(1.33,-2.229,1.426,.143,.127,red),
        (1.168,-1.725,1.51,.126,.119,wine)],shine,Z)
    for i in range(4):
        x=.59+i*.196
        y=-2.988+.059*i+.021*i*i
        z=1.231+i*.024
        tube(C,[(x,y,z,.087,.078,red),(x+.03,y-.058,z-.099,.067,.064,cream),
            (x+.006,y-.107,z-.226+.023*i,.011,.008,ivory)],shell,X,7)
    tube([C,blend(C,J,.43),J],[(1.271,-2.191,1.502,.126,.195,pool),
         (1.232,-2.266,1.228,.169,.223,ink),(1.151,-2.25,1.01,.171,.236,sea)],shine)
    # Heat exchangers: three paired curved vanes, with combs on the outer edges.
    fan='Fan'+l
    tube(fan,[(.89,-1.784,1.583,.25,.236,ink),(1.193,-1.719,1.632,.391,.384,moss),
        (1.418,-1.681,1.743,.372,.347,pool),(1.681,-1.645,1.812,.297,.285,sun)],br('arms','stub'),Y,12)
    for j,(u,v) in enumerate([(.55,1.062),(.94,.594),(1.1,.124)]):
        def pt(t,across,r,h,c):
            return 1.453+t*u+v*across-.232*t*t,-1.63+.46*t-.09*j+.185*t*t,1.783+t*v-u*across+.119*t*t,r,h,c
        tube(fan,[pt(.015,0,.158,.14,ink),pt(.444,0,.214,.187,wine),
            pt(.982,0,.18,.132,red),pt(1.484,0,.094,.092,sun),pt(1.792,0,.012,.017,gold)],
            br('arms','tip',satin),Y,10)
        for k in range(5):
            t=.353+.231*k
            h=(.187+.117*sin(k*.72))*(1 if j==0 else .78)
            tube(fan,[pt(t,.055,.061,.103,wine),pt(t+.123,h,.093,.144,red),
                pt(t+.316,h+.055,.068,.108,sun),pt(t+.43,h+.15,.008,.011,gold)],
                br('arms','tip',satin),Y,7)
        # luminous artery
        tube(fan,[(x,y-.19*(1-t*.35),z,r,r,c) for t,r,c in
            [(.137,.056,red),(.519,.096,sun),(.963,.077,gold),(1.466,.026,cream)]
            for x,y,z,*_ in [pt(t,0,0,0,c)]],br('arms','tip',vent),Y,7)
    # The flame veins and trailing edge meet within the caudal blade.
    for r in range(3):
        tube(U,[(2e-3,2.949,1.151,.065,.078,sea),(.18,3.232,1.26+.21*r,.062,.054,red),
              (.131+.036*(2-r),3.656,1.305+.347*r,.061,.046,sun),
              (.121,4.135,1.537+.316*r,.044,.029,gold),(.022,4.573,2.13+.212*r,.01,.013,cream)],
              br('tail','tip',satin),X,7)
    # V-shaped shoulder blaze following the pull of the foreleg.
    for i in range(2,10):
        y,z,w,h=back[i]
        x=w*.824
        tube(bones[i],[(w*.47,y-.038,z+h*.816,.034,.048,wine),
             (w*.699,y+.067,z+h*.692,.081,.102,sun),
             (w*.866,y+.014,z+h*.479,.072,.133 if i%2 else .088,gold),
             (w*.977,y-.028,z+h*.212,.02,.034,sun)],shine,Y,7)
    for i in range(2):
        n=l+str(i)
        a,b,c='Thigh'+n,'Shank'+n,'Foot'+n
        y=-.706+1.756*i
        d=1-2*i
        tube([H,blend(H,a,.72),a,blend(a,b,.32),b,b,blend(b,c,.52),c],[
           (.36,y,1.044,.34,.352,ink),(.862,y+.087*d,.984,.482,.411,moss),
           (1.249,y+.33*d,.79,.49,.413,coal),(1.576,y+.46*d,.61,.34,.313,pool),
           (1.736,y+.224*d,.43,.279,.286,moss),(1.844,y-.13*d,.263,.186,.208,sea),
           (1.899,y-.28*d,.167,.122,.156,sun),(2.022,y-.433*d,.131,.102,.207,red)],shine,Z,12)
        oval(c,(s*2.02,y-.493*d,.128),(.259,.247,.111),red,shine)
        for k in [-1.5,-.5,.5,1.5]:
            x=2.278+.224*k
            v=y-(.984-.072*k*k-.072*k)*d
            tube(c,[(2+.081*k,y-.49*d,.117,.074,.092,wine),
                (2.12+.163*k,(v+y-.49*d)*.5,.094,.051,.074,sun),
                (x,v,.071,.049,.069,gold)],shine,Z,7)
            oval(c,(s*x,v,.071),(.092,.104,.055),cream,hide,7)

for name in dict.fromkeys(k[0] for k in batch):mesh(name)

def pose(k,t):
    def pulse(u,c,l,r):return K.seg(u,c-l,c)*(1-K.seg(u,c,c+r))
    def beat(name,c,l,r):return pulse(t,c,l,r) if k==name else 0
    def cycle(delay=0):
        if k!='bellows':return (0,)*6
        u=5.4*t-delay
        return (pulse(u,.54,.54,.65),K.seg(u,.52,1.49)*(1-K.seg(u,1.563,1.79)),
                pulse(u,1.772,.199,.491),pulse(u,2.679,.532,.29),
                pulse(u,2.991,.159,.528),pulse(u,4.139,.72,1.254))
    crouch,open_,blast,gulp,jet,rest=cycle()
    call=beat('roar',.46,.433,.525)
    hurt=beat('flinch',.219,.207,.711)
    fall=K.seg(t,.021,.367)*(1 if k=='dead' else 1-K.seg(t,.691,.978)) if k in ('topple','dead') else 0
    rear=beat('smash',.304,.297,.138)
    slam=beat('smash',.479,.138,.449)
    pull=beat('swipe',.249,.23,.152)
    bite=beat('swipe',.412,.143,.49)
    run=1 if k=='run' else .52 if k=='walk' else beat('rush',.51,.328,.29)
    f=t*tau*(5 if k=='rush' else 1)
    breathe=sin(f)*(1 if k=='idle' else .32)
    p={}
    p[B]=[(X,-3*breathe+7*crouch-22*open_+5*blast-15*gulp-4*jet+9*rest-15*call-12*hurt+
           9*fall-25*rear+10*slam-14*pull+5*bite+3*run*cos(2*f)),
          (Z,3*breathe-8*hurt+7*fall+12*pull-7*bite+run*5*cos(f))]
    p[C]=[(X,2*breathe+3*crouch+12*open_-9*blast-4*gulp+6*jet+4*rest-9*call+7*hurt+
           5*fall+9*rear+3*slam-6*pull+8*bite+2*run),
          (Y,3*breathe+4*open_-4*blast-6*gulp+12*hurt-10*fall+6*pull-4*bite)]
    p[J]=[(X,6+2*breathe+7*open_+35*gulp+33*jet+4*hurt+32*call+13*rear+35*pull+3*run)]
    p[T]=[(Z,6*sin(f-.42)+5*crouch-6*open_+3*blast-6*jet+7*fall+6*run*sin(f)),
          (X,5*breathe+4*open_-4*blast+10*gulp+6*rear+6*run)]
    p[U]=[(Z,9*sin(f-1.14)+6*blast-8*jet+11*hurt-11*slam+6*run*sin(f-1.21)),
          (X,6*sin(f-.93)-6*crouch+7*blast-5*jet+7*call+7*rear-7*slam)]
    for s,l in sides:
        a,b,c,d,e,h=cycle(.08+.046*s)
        spread=5*breathe-17*a+12*b+23*c-16*d-8*e+9*h+12*call-9*hurt+7*rear+14*slam-6*pull+13*bite
        p['Fan'+l]=[(Y,s*spread),(Z,s*(5*sin(f-.58)+13*a-18*b-16*c+18*d+5*e+16*fall+11*run))]
        for i in range(2):
            n=l+str(i)
            phase=f+i*pi+s*pi*.5
            step=run*max(0,cos(phase))
            p['Thigh'+n]=[(Z,s*run*15*sin(phase)),(Y,-s*(11*step+3*fall))]
            p['Shank'+n]=[(Y,s*(9*step+1*fall))]
            p['Foot'+n]=[(Y,s*(2*step+2*fall)),(Z,-s*run*8*sin(phase))]
    p["root"]=(0,0,-.057*fall)
    return p

for name,length in dict(idle=3,walk=1,run=.7,swipe=1.52,smash=2,rush=3.25,
                        roar=1.75,flinch=1.5,topple=3,dead=4.6,bellows=5.4).items():
    K.key_action(name,length,lambda t:pose(name,t))
K.export(str(Path(__file__).resolve().parents[2]/'assets/monsters/BellowsNewt.glb'))
