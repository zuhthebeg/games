"""RimeLynx • snowfield tracker. bpy 5 + kit.py, no runtime textures.
Negative Y is forward. Plant the four pads at z=0. Shoulders +/-0.95,
muzzle y=-3.2, plume y=4.1. Ice sabres, carpal spurs and tail fan are
rigid BRK tips. trace: three calls, then an exposed, panting recovery.
Surface batching and sagittal IK based on bell_remaster.py.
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
K.bone('Hips',(0,0,2),(0,1.28,2))
K.bone('Spine',(0,0,2),(0,-1.24,2.16),'Hips')
K.bone('Neck',(0,-1.23,2.16),(0,-1.96,2.56),'Spine')
K.bone('Skull',(0,-1.94,2.52),(0,-3.1,2.33),'Neck')
K.bone('Jaw',(0,-2.21,2.16),(0,-3.09,2.04),'Skull')
trail=[(0,1.55,2.07),(-.17,2.47,1.77),(-.3,3.27,1.85),
       (-.05,3.87,2.36),(.43,4,2.98),(1,3.78,3.36),(1.78,3.23,3.32)]
for i in range(6):
    K.bone('Plume'+str(i),trail[i],trail[i+1],'Hips' if not i else 'Plume'+str(i-1))
for s,n in sides:
    K.bone('Ear'+n,(s*.5,-2,2.96),(s*.92,-1.89,3.72),'Skull')
    K.bone('Thigh'+n,(s*.74,1.24,1.95),(s*.82,.52,1.16),'Hips')
    K.bone('Shin'+n,(s*.82,.52,1.16),(s*.83,1.55,.67),'Thigh'+n)
    K.bone('PadH'+n,(s*.83,1.55,.67),(s*.85,.99,.17),'Shin'+n)
    K.bone('Arm'+n,(s*.89,-1.24,2.18),(s*1,-.67,1.18),'Spine')
    K.bone('Wrist'+n,(s*1,-.67,1.18),(s*1.09,-1.5,.45),'Arm'+n)
    K.bone('PadF'+n,(s*1.09,-1.5,.45),(s*1.12,-1.95,.14),'Wrist'+n)

# Surface painter. Each ring can have a different frame, pigment and weight.
def rgb(h):
    if not isinstance(h,str):
        return h
    return V(tuple((v/255)**2.2 for v in bytes.fromhex(h)))

def mix(a,b,t):
    return rgb(a).lerp(rgb(b),max(0,min(1,t)))

pelt=K.material('Ermine',(1,1,1),rough=.91)
metal=K.material('Glacier',(1,1,1),(.006,.064,.12),.67,rough=.34,metal=.36)
hot=K.material('ColdFire',(0.05,.68,1),(.03,.82,1),.92)
eye=K.material('Obsidian',(1,1,1),rough=.2)
iris=K.material('Amber',(1,1,1),(1,.273,.004),.68,rough=.19)
skin='RimeLynx'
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
        K.make_rig('Lynx',obj)
        obj.vertex_groups.clear()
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

ink='0b1125'; slate='22324e'; shadow='425473'; smoke='7588a3'
blue='9fafc3'; snow='e4edf6'; cream='fff6db'; white='ffffff'
aqua='54e9fa'; sun='ffac19'; steel='067cb1'; deep='0c3156'

def coat(i,a,p,c):
    return mix(mix(c,snow,seg(-sin(a),.32,.76)),shadow,seg(sin(a),.74,.99))

def sculpt(b,rows,n=14,**kw):
    # Subdivide the pelt longitudinally for its broken indigo rosettes.
    if n<14 or not isinstance(b,list):
        return form(b,rows,n,**kw)
    def lerp(a,b,t):
        a={a:1} if isinstance(a,str) else a
        b={b:1} if isinstance(b,str) else b
        return {k:(1-t)*a.get(k,0)+t*b.get(k,0) for k in a.keys()|b.keys()}
    rr=[];ww=[]
    for i,(r,u) in enumerate(zip(rows,rows[1:])):
        for j in range(3):
            f=j/3
            rr.append((*V(r[:3]).lerp(V(u[:3]),f),r[3]*(1-f)+u[3]*f,
                       r[4]*(1-f)+u[4]*f,mix(r[5],u[5],f)))
            ww.append(lerp(b[i],b[i+1],f))
    base=kw.pop('tint',None)
    def spots(i,a,p,c):
        x,y,z=p
        if base: c=base(i,a,p,c)
        # Warp staggered cells around the rib cage. Some rosettes open
        # into chevrons where they fall along the shoulders.
        u=2.38*y+1.51*abs(x)+.29*sin(z*5)+.08*cos(14*y)
        v=2.48*z+.21*sin(8*y)+.11*cos(5*x)
        v0=round(v)
        u+=.5*(v0%2)
        w=cos(round(u)*17+v0*3)
        d=hypot(u-round(u),v-v0)
        band=seg(d,.082+.1*w,.172+.092*w)*(1-seg(d,.27+.072*w,.402+.042*w))
        return mix(c,ink,band*seg(z,.96,1.44)*seg(abs(x),.12,.47))
    form(ww+[b[-1]],rr+[rows[-1]],36 if base else 28,tint=spots,**kw)

# Prowling line from the nape, over the scapulae, into the tucked flank.
sculpt([blend('Neck','Skull',.57),'Neck',blend('Spine','Neck',.56),'Spine']+
       [blend('Hips','Spine',k) for k in [.9,.72,.49,.22,0,0,0,0,0,0]],[
    (0,-2.25,2.44,.47,.55,blue),(0,-1.9,2.22,.67,.74,blue),
    (0,-1.51,2.08,.81,.92,smoke),(0,-1.22,1.96,.87,1.05,smoke),
    (0,-.9,1.94,.92,1.01,smoke),(0,-.48,1.93,.88,.93,blue),
    (0,-.13,1.94,.77,.83,blue),(0,.36,1.98,.66,.69,blue),
    (0,.74,2.04,.69,.67,smoke),(0,1.13,2.06,.78,.77,smoke),
    (0,1.42,2.05,.73,.76,smoke),(0,1.67,1.98,.62,.65,smoke),
    (0,1.87,1.95,.44,.46,blue),(0,1.97,1.95,.2,.28,blue)],18,tint=coat)
for s,n in sides:
    def flank(b,rows,count=14,**opts):
        sculpt(b,mirror(rows,s),count,axis='z',**opts)
    u,v,f='Arm'+n,'Wrist'+n,'PadF'+n
    h,l,g='Thigh'+n,'Shin'+n,'PadH'+n
    flank(['Spine',blend('Spine',u,.55),u,u,u,u,blend(u,v,.39),v,v,v,v,blend(v,f,.56),f],[
        (.61,-1.01,2.87,.16,.29,smoke),(.71,-1.11,2.69,.38,.52,blue),
        (.84,-1.15,2.38,.48,.68,blue),(.86,-1.14,2.04,.52,.64,blue),
        (.91,-1.03,1.73,.47,.57,smoke),(.96,-.86,1.43,.4,.49,smoke),
        (1,-.76,1.18,.33,.39,slate),(1.03,-.95,1.08,.35,.45,smoke),
        (1.06,-1.19,.85,.36,.39,blue),(1.08,-1.4,.63,.299,.32,snow),
        (1.09,-1.49,.48,.274,.3,smoke),(1.09,-1.52,.33,.28,.26,snow),
        (1.11,-1.58,.2,.29,.28,blue)])
    flank(['Hips',blend('Hips',h,.6),h,h,h,h,h,blend(h,l,.46),l,l,l,blend(l,g,.5),g,g,g],[
        (.54,1.23,2.72,.17,.28,shadow),(.6,1.22,2.56,.41,.55,smoke),
        (.65,1.2,2.33,.549,.72,blue),(.7,1.15,1.99,.57,.82,blue),
        (.72,1.03,1.68,.56,.79,blue),(.75,.81,1.4,.497,.66,smoke),
        (.79,.61,1.23,.423,.54,blue),(.82,.57,1.02,.36,.332,snow),
        (.82,.82,.94,.376,.5,smoke),(.83,1.14,.84,.31,.47,shadow),
        (.83,1.41,.762,.257,.36,blue),(.83,1.54,.67,.21,.246,smoke),
        (.83,1.47,.49,.18,.24,smoke),(.83,1.36,.34,.202,.21,blue),
        (.83,1.26,.19,.22,.23,snow)])
    # Bulging calf narrows into a distinct Achilles tendon above the heel.
    flow([blend(h,l,.61),l,l,l,blend(l,g,.53)],mirror([
        (.823,.557,1.167,.304,.253,slate),(.813,.774,1.071,.346,.278,smoke),
        (.82,1.057,1.011,.302,.289,blue),(.832,1.358,.876,.237,.227,smoke),
        (.834,1.562,.672,.182,.166,slate)],s),12)
    for b,x,y,w in [(f,1.1,-1.68,.44),(g,.84,1.12,.353)]:
        flank(b,[(x,y+.075,.415,.52*w,.236,blue),(x,y,.31,.86*w,.36,snow),
                 (x,y-.08,.184,w,.41,snow),(x,y-.1,.055,w,.404,smoke),
                 (x,y-.1,0,.88*w,.377,slate)],12)
        for j in range(-1,3):
            a=j-.5
            u=x+w*a*.444
            z=y-.409+abs(a)*.045
            paw=(skin,pelt)
            flow(b,mirror([(u,z+.1,.161,w*.286,.16,blue),(u,z-.071,.154,w*.296,.151,snow),
                (u,z-.215,.129,w*.25,.122,cream),(u,z-.279,.09,w*.14,.068,smoke)],s),9,paw)
            flow(b,mirror([(u,z-.19,.14,.061,.072,slate),(u,z-.272,.116,.046,.052,ink),
                (u+.015*a,z-.352,.032,.004,.004,slate)],s),6,(skin,metal))
    # Carpal ice spur on the lateral wrist.
    path=[(1.27,-1.28,.66,.139,.16,deep),(1.37,-1.11,.89,.171,.197,steel),
          (1.44,-.94,1.01,.13,.14,aqua)]
    flow(v,mirror(path,s),7,('BRK_arms_stub'+n,metal))
    flow(v,mirror([path[-2],path[-1],(1.63,-.55,1.52,.014,.014,white)],s),7,('BRK_arms_tip'+n,metal))

# Broad zygomatic arch narrowing rapidly at the muzzle.
form('Skull',[(0,-1.74,2.56,.34,.43,smoke),(0,-1.96,2.54,.63,.64,blue),
    (0,-2.25,2.55,.8,.71,blue),(0,-2.51,2.52,.8,.655,blue),
    (0,-2.68,2.49,.678,.541,blue),(0,-2.85,2.43,.439,.398,snow),
    (0,-3.13,2.34,.304,.237,smoke),(0,-3.19,2.31,.209,.137,ink)],18,tint=coat)
form('Jaw',[(0,-2.24,2.12,.42,.212,slate),(0,-2.67,2.02,.474,.22,slate),
    (0,-3,2,.339,.176,snow),(0,-3.114,2.02,.2,.12,cream)])
for s,n in sides:
    def face(b,rows,count=9,key=(skin,pelt),width=X):
        flow(b,mirror(rows,s),count,key,width)
    face('Skull',[(.21,-2.72,2.22,.297,.221,blue),(.226,-2.975,2.21,.294,.208,snow),
                  (.192,-3.144,2.204,.187,.146,cream),(.14,-3.192,2.21,.068,.06,white)])
    face('Skull',[(.265,-2.963,2.203,.12,.125,deep),(.344,-3,2,.125,.125,steel)],
         9,('BRK_head_stub',metal))
    face('Skull',[(.32,-2.999,2.054,.124,.13,steel),(.373,-3,1.84,.108,.132,aqua),
                  (.412,-2.94,1.58,.078,.1,snow),(.419,-2.805,1.352,.009,.009,white)],
         9,('BRK_head_tip',metal))
    face('Ear'+n,[(.438,-2.15,2.816,.31,.203,blue),(.647,-2.053,3.192,.274,.179,smoke),
                  (.813,-1.95,3.483,.158,.104,slate),(1,-1.796,3.801,.012,.012,ink)])
    # Pinna lining, tufts, descending cheek ruff and whisker pads.
    face('Ear'+n,[(.45,-2.327,3.016,.113,.051,ink),(.616,-2.218,3.196,.193,.049,slate),
                  (.809,-2.053,3.491,.032,.019,ink)])
    face('Ear'+n,[(.53,-2.341,3.088,.052,.04,smoke),(.617,-2.249,3.227,.118,.043,cream),
                  (.816,-2.064,3.51,.012,.011,smoke)])
    for i in range(3):
        face('Ear'+n,[(.82,-1.919,3.494,.095,.071,slate),(.94+i*.032,-1.82,3.689,.055,.042,ink),
            (.91+i*.137,-1.52-i*.09,4.126-i*.132,.005,.007,ink)],6)
    for j in range(3):
        z=2.626-.204*j
        face('Skull',[(.46,-2.63,z,.161,.186,smoke),(.74,-2.406,z-.043,.233,.187,cream),
            (.91,-2.21,z-.136,.176,.136,snow),(1.186-.092*j,-1.969,z-.167-.104*j,.005,.008,shadow)],9,width=Z)
        face('Skull',[(.489,-2.791,z+.071,.092,.102,ink),(.69,-2.609,z+.041,.077,.092,slate),
            (1.004-.016*j,-2.209,z-.097,.007,.006,shadow)],8,width=Z)
    # Tear lines, raised white eyebrows, dark rim and slit pupil.
    face('Skull',[(.21,-2.946,2.552,.041,.034,ink),(.421,-2.832,2.61,.126,.136,ink),
        (.582,-2.744,2.674,.127,.124,ink),(.754,-2.587,2.823,.016,.018,ink)],12,width=Z)
    face('Skull',[(.27,-2.946,2.587,.047,.063,ink),(.331,-2.952,2.421,.055,.062,ink),
                  (.477,-2.914,2.246,.024,.026,ink)],8)
    face('Skull',[(.139,-2.861,2.632,.047,.054,shadow),(.348,-2.857,2.729,.118,.108,snow),
        (.526,-2.713,2.817,.142,.099,cream),(.719,-2.411,2.964,.027,.023,shadow)],10,width=Z)
    face('Skull',[(.278,-3.002,2.563,.014,.023,sun),(.415,-2.951,2.602,.066,.057,sun),
        (.527,-2.883,2.647,.084,.063,'ff8000'),(.651,-2.777,2.726,.009,.013,sun)],10,(skin,iris),Z)
    face('Skull',[(.438,-2.983,2.561,.004,.006,ink),(.443,-2.996,2.619,.023,.016,ink),
                  (.448,-2.973,2.683,.003,.003,ink)],7,(skin,eye))
    for j in range(3):
        face('Skull',[(.124,-2.854+.158*j,2.756+.16*j,.038,.043,slate),
            (.265,-2.769+.149*j,2.863+.146*j,.087,.082,ink),
            (.424,-2.597+.154*j,3.021+.091*j,.036,.024,smoke)],8,width=Z)
        face('Skull',[(.277,-3.111,2.268-.049*j,.022,.023,slate),
                      (.565,-3.118+.05*j,2.292-.058*j,.016,.018,snow),
                      (1.021-j*.044,-3.007+.046*j,2.218-.088*j,.003,.003,white)],5)
    # Shoulder streamers and the chest bib are anchored to the same
    # skeleton as the guard hairs under them.
    for j in range(3):
        z=2.817-.259*j
        face(['Spine','Arm'+n,'Arm'+n,'Arm'+n],
             [(.72,-1.317,z-.027,.156,.206,slate),(.985,-1.039,z,.247,.234,blue),
              (1.111,-.769,z+.071,.219,.176,slate),(1.28,-.289,z+.182,.008,.006,deep)],9,width=Z)
        face('Neck',[(.12+j*.181,-1.858,2.216,.217,.181,smoke),
            (.15+j*.213,-1.879,1.813+.058*j,.213,.19,snow),
            (.168+j*.226,-1.702,1.414+j*.131,.191,.164,cream),
            (.174+j*.265,-1.47,.698+.201*j,.008,.009,shadow)])
        face('Thigh'+n,[(.808,1.316,2.311-.237*j,.184,.22,shadow),
            (1.047,1.546,2.217-.227*j,.171,.158,blue),
            (1.011,2.033,2.167-.257*j,.007,.006,slate)],9,width=Z)
    face('Wrist'+n,[(1.293,-1.31,.78,.105,.122,steel),(1.409,-1.174,.936,.104,.131,deep),
                   (1.628,-.933,1.444,.01,.01,aqua)],7,('BRK_arms_tip'+n,metal))
    face('Wrist'+n,[(1.303,-1.305,.719,.067,.074,white),(1.473,-1.098,.937,.049,.054,white),
                   (1.565,-.897,1.093,.01,.01,white)],7,('BRK_arms_tip'+n,hot))
    face('Skull',[(.377,-3.102,2.01,.041,.05,white),(.417,-3.099,1.814,.045,.04,white),
                  (.447,-2.982,1.603,.009,.009,white)],7,('BRK_head_tip',hot))
form('Skull',[(0,-3.078,2.331,.246,.111,slate),(0,-3.201,2.331,.221,.112,ink),
              (0,-3.276,2.357,.151,.064,ink)],9,(skin,eye))
form('Skull',[(0,-2.919,2.649,.028,.021,slate),(0,-2.758,2.926,.071,.053,ink),
              (0,-2.511,3.121,.103,.08,slate),(0,-2.207,3.225,.078,.048,slate)],8)
for j in range(6):
    y=-1.89+.38*j
    z=[2.897,2.886,2.858,2.771,2.69,2.577][j]
    flow('Neck' if not j else 'Spine',[(0,y,z-.1,.37,.202,slate),(0,y+.219,z+.124,.307,.179,blue),
         (0,y+.719,z+.414-.04*j,.016,.012,deep)],9)
# Dense winter brush with a reversed hook at its end.
flow(['Hips','Plume0',blend('Plume0','Plume1',.5),'Plume1',
      blend('Plume1','Plume2',.5),'Plume2',blend('Plume2','Plume3',.5),'Plume3',
      blend('Plume3','Plume4',.5),'Plume4',blend('Plume4','Plume5',.5),'Plume5'],[
    (0,1.52,2.07,.232,.25,shadow),(-.08,2.15,1.84,.267,.255,blue),
    (-.17,2.47,1.77,.265,.265,ink),(-.25,2.83,1.727,.288,.3,snow),
    (-.3,3.27,1.85,.324,.334,ink),(-.24,3.61,2.06,.34,.36,blue),
    (-.05,3.87,2.36,.358,.36,ink),(.17,4,2.67,.36,.36,blue),
    (.43,4,2.98,.344,.35,ink),(.72,3.92,3.242,.32,.33,snow),
    (1,3.78,3.36,.29,.31,shadow),(1.23,3.654,3.38,.19,.2,slate)],14)
flow('Plume5',[(1,3.78,3.36,.28,.284,deep),(1.28,3.61,3.38,.261,.26,aqua)],9,('BRK_tail_stub',metal),Z)
flow('Plume5',[(1.13,3.7,3.377,.268,.26,steel),(1.534,3.392,3.372,.352,.302,aqua),
               (2.08,2.914,3.22,.01,.01,white)],10,('BRK_tail_tip',metal),Z)

for i in range(5):
    u=i-2
    flow('Plume5',[(1.02,3.78,3.383,.15,.18,deep),(1.398,3.63,3.386+u*.164,.142,.13,steel),
        (1.795-.058*abs(u),3.446+.058*u,3.372+.268*u,.107,.096,aqua),
        (2.44-.126*abs(u),3.135+.116*u,3.249+.408*u,.005,.005,white)],7,('BRK_tail_tip',metal),Z)
    flow('Plume5',[(1.184,3.775,3.38,.078,.078,white),(1.531,3.481,3.385+.208*u,.072,.077,white),
        (1.921,3.223+.067*u,3.351+.302*u,.006,.006,white)],6,('BRK_tail_tip',hot),Z)

# Layered vanes, rooted along the curve, carry the dark bands into
# a paler, translucent-looking fringe, including when the tip has gone.
for j in range(1,5):
    a,b=V(trail[j]),V(trail[j+1])
    d=(b-a).normalized()
    v=d.cross(X).normalized()
    u=v.cross(d)
    for i in range(7):
        z=tau*(i+.5*(j%2))/7
        axis=cos(z)*u+sin(z)*v
        def ring(t,w,r,c):
            return (*(a.lerp(b,t)+axis*w),r,.79*r,c)
        flow([blend('Plume'+str(j-1),'Plume'+str(j),.59),'Plume'+str(j),
              blend('Plume'+str(j),'Plume'+str(j+1),.29)],
             [ring(.08,.079,.093,ink),ring(.46,.292,.117,slate),
              ring(.97,.437+.05*cos(z),.006,blue)],7,width=axis)
# The dark mouth and warm tongue sit behind the pair of ice canines.
form('Jaw',[(0,-2.47,2.171,.322,.088,ink),(0,-2.745,2.154,.391,.101,'441c39'),
    (0,-2.991,2.128,.282,.079,'88314a'),(0,-3.128,2.08,.124,.036,ink)],12)
form('Jaw',[(0,-2.631,2.24,.147,.041,'8d2031'),(0,-2.892,2.219,.204,.053,'e14e67'),
            (0,-3.077,2.167,.122,.045,'eb8592')],10)
for s,n in sides:
    flow('Jaw',mirror([(.24,-2.971,2.096,.047,.046,cream),
         (.25,-2.984,2.226,.017,.014,white)],s),7)
for name in dict.fromkeys(k[0] for k in batch):
    mesh(name)

# Solve the two planar chains per side in body space, then convert the
# absolute angles back to local bone rotations. Feet stay in snow as
# the spine breathes/curls; no ankle sliders or per-frame runtime IK.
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
    def hump(q,c,l,r=None):
        return seg(q,c-l,c)*(1-seg(q,c,c+(r or l)))
    def beat(delay):
        return sum(hump(t*4.8-delay,c,.158,.346) for c in ([1.4] if k=='tracecut' else [1.4,2.1,2.8])) if k in ('trace','tracecut') else 0
    strike=beat(0)
    hunt=k in ('trace','tracecut')
    trace=seg(t,.012,.189)*(1-seg(t,.588,.694) if k=='trace' else 1-seg(t,.324,.411)) if hunt else 0
    close=hump(t*4.8,.61,.6,.531) if hunt else 0
    tired=(hump(t*4.8,2.467,.77,2.273) if k=='tracecut' else hump(t*4.8,3.616,.636,1.124)) if hunt else 0
    bite=k=='swipe'
    dash=k=='rush'
    smash=k=='smash'
    breath=sin(t*tau) if k=='idle' else 0
    recoil=hump(t,.154,.153,.39) if k=='flinch' else 0
    fall=seg(t,.013,.286)*(1 if k=='dead' else 1-seg(t,.67,.989)) if k in ('dead','topple') else 0
    howl=hump(t,.47,.423,.517) if k=='roar' else 0
    lunge=hump(t,.376,.099,.261) if bite else 0
    rear=hump(t,.303,.176,.115) if smash else 0
    slam=hump(t,.459,.072,.246) if smash else 0
    tense=hump(t,.211,.204,.14) if bite or dash else 0
    stride=1 if k=='run' else .63 if k=='walk' else seg(t,.194,.314)*(1-seg(t,.675,.854)) if dash else 0
    phase=tau*((t-.29)*5.2 if dash else t)
    sink=.061*stride+.23*close+.224*tired+.196*tense+.36*fall+.216*slam
    rise=.042*breath+.092*howl+.09*rear+.074*strike+.073*stride*cos(phase*2)-sink
    pelvis=2.3*breath+2*howl-4*rear-4*close-5*fall+3*strike+3*stride*cos(phase)
    pitch=-6*howl+6*close+5*tired-5*strike+6*lunge-4*recoil+3*stride*sin(phase)-16*rear+7*slam+9*fall
    neck=5*close+6*tired-14*howl-6*strike+2.1*breath-8*recoil+4*tense+8*fall+6*slam
    nod=-16*howl-12*strike+3*tired-5*close+1.8*breath-7*recoil+5*lunge+8*fall-4*slam+8*rear
    turn=7*breath+trace*13*sin(phase*2.7-1)-15*tense+7*lunge+16*recoil+31*fall
    jaw=25*howl+16*strike+10*tired+23*hump(t,.281,.176,.091)*bite+8*fall+9*slam+9*trace
    p={'root':(0,0,rise),'Hips':[(X,pelvis)],'Spine':[(X,pitch-pelvis)],
       'Neck':[(X,neck)],'Skull':[(X,nod),(Z,turn),(Y,4*breath+11*recoil+18*fall)],
       'Jaw':[(X,jaw)]}
    for j in range(6):
        drift=sin(phase-.69*j)
        lift=beat(.051*j)
        curl=[4,4,1,-5,-7,-4][j]
        p['Plume'+str(j)]=[(X,(4*drift*(k=='idle')+2*stride*drift+trace*curl+
            (6-2*j)*lift+(2*j-5)*tired+(-4+j)*fall+2.7*recoil-3*rear)),
            (Z,5*drift*(k=='idle')+(8-2*j)*sin(phase*2.5-.54*j)*trace+
             3*stride*drift-3*fall+3*howl),
            (Y,5*drift*(k=='idle')+4.2*trace*sin(phase*3-.5*j))]
    for s,n in sides:
        flick=hump(t,.49+s*.191,.089,.154) if k=='idle' else 0
        fold=-16*stride-22*close-21*tense-13*fall-17*recoil-16*slam+5*strike-12*beat(.119)
        p['Ear'+n]=[(X,fold+12*flick+2*breath),(Y,s*(12*trace+9*flick+13*fall+4*breath+8*tired))]
        a=phase+s*pi/2
        d=phase+s*pi/2+pi-.82
        def gait(theta):
            return .533*stride*cos(theta),.438*stride*max(0,sin(theta))**2
        x,z=gait(a)
        arm=V((0,-.35*rear-.31*lunge-.41*fall+x,z+1.02*rear))
        base=K.B['Hips'][0]+Z*rise
        solve(p,('Arm'+n,'Wrist'+n,'PadF'+n),base+offset(K.B['Arm'+n][0]-K.B['Spine'][0],pitch),
              pitch,arm,16*rear+9*z,1)
        x,z=gait(d)
        solve(p,('Thigh'+n,'Shin'+n,'PadH'+n),base+offset(K.B['Thigh'+n][0]-K.B['Hips'][0],pelvis),
              pelvis,V((0,x+.19*fall,z)),9*z,-1)
    return p

for name,length in dict(idle=3,walk=1.1,run=.74,swipe=1.7,smash=2,rush=1.6,
                        roar=1.75,flinch=1.5,topple=3,dead=4.6,trace=4.8,tracecut=4.8).items():
    K.key_action(name,length,lambda t:pose(name,t))
K.export(str(Path(__file__).resolve().parents[2]/'assets/monsters/RimeLynx.glb'))
