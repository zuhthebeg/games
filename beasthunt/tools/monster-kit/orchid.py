"""OrchidMantis · late swamp ambush hunter. Build with bpy and kit.
-Y faces hunter, z=0 at tarsi. Two sickles shear the flanks (1.50 s),
then the crown spears the corridor (2.45 s). BRK head / arms / tail.
"""
from math import degrees, pi, tau, sin, cos
from pathlib import Path
import bpy
import bmesh
from mathutils import Vector as V
import kit as K
from kit import X, Y, Z, seg

K.reset(34971)
bpy.data.objects.remove(K.state['mbo'], do_unlink=True)
sides=[(-1,'L'),(1,'R')]
K.bone('Hips',(0,0,1.22),(0,.78,1.43))
K.bone('Stem',(0,0,1.22),(0,-1.48,3.16),'Hips')
K.bone('Mask',(0,-1.48,3.16),(0,-2.32,3.17),'Stem')
K.bone('Bud',(0,.78,1.43),(0,2.14,2.11),'Hips')
K.bone('Sepal',(0,2.14,2.11),(0,2.52,3.4),'Bud')
legs=[]
for s,n in sides:
    K.bone('Coxa'+n,(s*.48,-1.08,2.5),(s*1.3,-1.28,1.68),'Stem')
    K.bone('Hook'+n,(s*1.3,-1.28,1.68),(s*2,-2.1,3.15),'Coxa'+n)
    K.bone('Blade'+n,(s*2,-2.1,3.15),(s*1.92,-2.24,1.23),'Hook'+n)
    K.bone('Feeler'+n,(s*.47,-1.96,3.74),(s*1.1,-1.2,4.9),'Mask')
    K.bone('Wing'+n,(s*.32,.08,1.72),(s*1.14,2.37,2.6),'Bud')
    for j,i in [(-1,'F'),(1,'H')]:
        a,b,c=[V((s*x,y,z)) for x,y,z in [
            (.44,.31+j*.47,1.27),(1.77,.41+j*1.34,1.98),(2.33,.54+j*1.64,.18)]]
        u,v,w=[k+i+n for k in ('Femur','Shin','Pad')]
        K.bone(u,a,b,'Hips')
        K.bone(v,b,c,u)
        K.bone(w,c,c+V((s*.27,j*.44,-.1)),v)
        legs.append((s,j,u,v,w,a,b,c))

def rgb(h):
    if not isinstance(h,str):
        return h
    return V(tuple((v/255)**2.2 for v in bytes.fromhex(h)))

def mix(a,b,t):
    return rgb(a).lerp(rgb(b),max(0,min(1,t)))

pelt=K.material('Verdigris',(1,1,1),rough=.32,metal=.27)
silk=K.material('Petal',(1,1,1),(1,.063,.094),.114,rough=.68)
glass=K.material('Ocelli',(1,1,1),(1,.28,.007),.105,rough=.14)
light=K.material('Pollen',(1,.65,.03),(1,.24,.004),.9)
frost=K.material('Nectar',(.36,1,.76),(.03,1,.59),.8)
skin='OrchidMantis'
ink='170e29'; plum='5a1638'; wine='97123e'; rose='ed2453'; coral='ff7169'
milk='fff2db'; blush='ffb8ae'; mint='9be9ae'; jade='16947d'; dark='073543'; gold='ffb732'
batch={}
def weave(key, bone, rows, count, fn, closed=False):
    vs,fs,cs,ws=batch.setdefault(key,([],[],[],[]))
    rings=[]
    for i,row in enumerate(rows):
        ring=[]
        for j in range(count):
            p,c=fn(i,row,tau*j/count)
            ring.append(len(vs))
            if '_stub' in key[0] and i>=1:
                p=V(p)+(V(rows[-1][:3])-V(rows[0][:3]))*(.131*sin(5*tau*j/count)+.078*cos(3*tau*j/count))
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
        K.make_rig('Orchid',obj)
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

H='Hips'; N='Stem'; M='Mask'; B='Bud'; T='Sepal'
flow([H,H,H,blend(H,N,.38),N,N,N,N,N,N,N],[
 (0,.92,1.38,.38,.38,dark),(0,.55,1.36,.72,.63,jade),(0,.05,1.25,.82,.65,dark),
 (0,-.35,1.35,.67,.54,ink),(0,-.6,1.66,.47,.42,jade),(0,-.7,2,.38,.33,mint),
 (0,-.85,2.32,.52,.44,jade),(0,-1.1,2.54,.7,.52,dark),
 (0,-1.29,2.73,.61,.45,jade),(0,-1.46,3.08,.36,.32,mint),(0,-1.49,3.3,.31,.32,dark)],18)
flow(B,[(0,.38,1.35,.53,.48,ink),(0,.96,1.41,.84,.73,dark),
 (0,1.58,1.63,.94,.74,dark),(0,2.02,1.99,.827,.656,plum),
 (0,2.21,2.32,.67,.52,wine),(0,2.3,2.54,.26,.31,plum)],20)
flow(T,[(0,2.03,2,.65,.54,wine),(0,2.48,2.63,.79,.61,rose),
 (0,2.56,3.18,.59,.46,coral),(0,2.45,3.61,.26,.22,blush),
 (0,2.2,3.91,.02,.01,milk)],16,('BRK_tail_tip',silk))
flow(B,[(0,2.05,2.15,.65,.55,rose),(0,2.27,2.46,.55,.45,plum),
 (0,2.29,2.48,.25,.22,gold)],14,('BRK_tail_stub',silk))
form(M,[(0,-2.11,2.72,.12,.11,ink),(0,-2.08,2.88,.4,.29,plum),
 (0,-1.98,3.14,.68,.49,blush),(0,-1.87,3.42,.91,.58,milk),
 (0,-1.81,3.69,.83,.47,coral),(0,-1.78,3.83,.51,.36,rose),
 (0,-1.78,3.86,.28,.21,wine)],18,axis='z')
flow(M,[(0,-1.91,3.57,.34,.22,plum),(0,-2.06,3.93,.41,.24,wine),
 (0,-2.14,4.37,.38,.18,rose),(0,-2.38,4.81,.2,.1,blush),
 (0,-2.75,5.16,.01,.02,milk)],14,('BRK_head_tip',silk))
flow(M,[(0,-1.91,3.63,.34,.22,plum),(0,-2.03,3.94,.344,.185,rose),
 (0,-2.09,3.98,.29,.17,ink),(0,-2.04,3.86,.18,.1,plum)],12,('BRK_head_stub',silk))
for s,n in sides:
    def sweep(b,rows,*a,**kw):
        flow(b,mirror(rows,s),*a,**kw)
    C='Coxa'+n; F='Hook'+n; D='Blade'+n; A='Feeler'+n; W='Wing'+n
    sweep(M,[(.59,-1.72,3.53,.26,.22,wine),(.83,-2,3.54,.42,.43,rose),
      (.88,-2.25,3.51,.38,.315,coral),(.83,-2.43,3.46,.27,.232,gold),
      (.776,-2.508,3.425,.042,.151,ink)],14,(skin,glass))
    sweep(A,[(.47,-1.96,3.74,.1,.1,ink),(.63,-1.86,4.22,.06,.05,plum),
        (.97,-1.52,4.65,.053,.05,rose),(1.42,-.82,4.98,.031,.03,gold)],8)
    sweep(C,[(.38,-1.04,2.56,.3,.29,dark),(.76,-1.15,2.43,.38,.33,jade),
        (1.14,-1.23,1.98,.24,.23,mint),(1.31,-1.28,1.6,.18,.2,ink)],12)
    sweep(F,[(1.24,-1.22,1.58,.15,.2,ink),(1.44,-1.49,1.83,.3,.38,jade),
        (1.75,-1.83,2.37,.345,.397,jade),(1.94,-2,2.88,.328,.354,dark),
        (2,-2.12,3.22,.22,.27,dark),(2.03,-2.15,3.35,.1,.12,ink)],14)
    sweep(D,[(2,-2.11,3.13,.2,.21,ink),(2.09,-2.45,3.15,.26,.34,plum),
        (2.17,-2.77,2.96,.23,.37,wine),(2.21,-2.93,2.55,.19,.32,rose),
        (2.21,-2.94,2.07,.15,.23,coral),(2.12,-2.76,1.57,.11,.15,blush),
        (1.92,-2.24,1.23,.01,.025,milk)],14,('BRK_arms_tip'+n,silk))
    sweep(D,[(2,-2.05,3.14,.23,.24,ink),(2.09,-2.46,3.15,.228,.289,wine),
      (2.12,-2.52,3.09,.19,.19,plum),(2.1,-2.44,3.11,.116,.114,ink)],12,('BRK_arms_stub'+n,silk))

for s,j,u,v,w,a,b,c in legs:
    def rod(k,o,d,rows):
        flow(k,[(*o.lerp(d,t),r,h,col) for t,r,h,col in rows],10,width=Y)
    rod(u,a,b,[(-.1,.19,.22,dark),(.17,.28,.32,jade),(.54,.19,.22,dark),(.9,.15,.16,jade),(1.08,.13,.12,ink)])
    rod(v,b,c,[(-.08,.1,.12,ink),(.07,.21,.21,rose),(.33,.17,.16,dark),(.82,.079,.086,jade),(1.05,.083,.079,ink)])
    flow(w,[(*c,.12,.12,plum),(s*2.49,c.y+j*.24,.11,.14,.1,rose),(s*2.7,c.y+j*.57,.036,.024,.024,ink)],9)
# Keeled, fluted leaf plates. The rim doubles back under the veins;
# the pale patches follow the ribs rather than world space.
def petal(b,key,rows,width,fold=.34,veins=5):
    centers=[V(r[:3]) for r in rows]
    def fn(i,row,a):
        d=(centers[min(i+1,len(rows)-1)]-centers[max(0,i-1)]).normalized()
        v=d.cross(width).normalized()
        u=v.cross(d)
        r,h=row[3:5]
        x=cos(a)
        rib=cos(x*pi*veins+.5*i*abs(x))
        curl=r*(fold*x*x-.12*abs(x)+.036*rib)
        p=centers[i]+u*r*x+v*(curl+sin(a)*h)
        streak=.5+.5*cos(x*17+i*.57)
        c=mix(row[5],milk,.72*abs(x)**9+.048*streak)
        c=mix(c,plum,.34*max(0,-rib))
        if abs(x)<.04:c=mix(c,gold,.42)
        if len(rows)>5 and i in (2,3) and .58<abs(x)<.68:
            c=mix(c,plum,.91)
        return p,c
    weave(key,b,rows,28,fn)

# Overlapping thoracic segments and breast shield.
for j in range(4):
    y=-.44-.147*j; z=1.52+.239*j
    r=[.58,.47,.43,.51][j]
    flow(N,[(0,y+.12,z-.14,r*.86,r*.77,ink),(0,y,z,r*1.08,r*.96,dark),
        (0,y-.064,z+.14,r,r*.95,jade),(0,y-.08,z+.17,r*.97,r*.88,mint)],16)
petal(N,(skin,pelt),[(0,-1.02,1.59,.018,.02,gold),(0,-1.18,1.84,.205,.08,jade),
 (0,-1.37,2.18,.36,.115,dark),(0,-1.58,2.52,.54,.16,plum),
 (0,-1.72,2.71,.4,.135,wine),(0,-1.7,2.91,.11,.08,rose)],X)
flow(N,[(0,-1.72,2.68,.04,.05,milk),(0,-1.762,2.52,.112,.06,milk),
 (0,-1.63,2.32,.05,.044,milk),(0,-1.47,2.21,.018,.02,milk)],8,(skin,frost))
# Central labrum and a spear edge down the forehead.
flow(M,[(0,-2.06,3.83,.23,.15,rose),(0,-2.39,3.46,.29,.127,wine),
 (0,-2.46,3.21,.145,.128,plum),(0,-2.43,2.87,.027,.037,gold)],10)
flow(M,[(0,-2.22,3.88,.05,.07,milk),(0,-2.35,4.2,.128,.05,milk),
 (0,-2.47,4.52,.082,.063,milk),(0,-2.75,5.12,.014,.013,milk)],8,('BRK_head_tip',frost))
for s,n in sides:
    def leaf(k,key,rows,w,fold=.34):
        petal(k,key,mirror(rows,s),V((w[0]*s,*w[1:])),s*fold)
    def sp(k,rows,*a,**kw):
        flow(k,mirror(rows,s),*a,**kw)
    C='Coxa'+n; F='Hook'+n; D='Blade'+n; A='Feeler'+n; W='Wing'+n
    # Floating water-lily mimicry: two veined tegmina over the tucked abdomen.
    leaf(W,(skin,silk),[(.23,.02,1.7,.16,.16,ink),(.55,.42,2.01,.48,.23,plum),
        (.76,.93,2.38,.65,.23,wine),(.96,1.46,2.63,.73,.185,rose),
        (1.21,2,2.87,.61,.136,coral),(1.42,2.39,2.91,.42,.102,blush),
        (1.68,2.71,2.83,.046,.04,milk)],(1,0,-.78),-.26)
    leaf(W,(skin,silk),[(.39,.17,1.84,.13,.09,plum),(.79,.71,2.24,.4,.14,rose),
        (1.19,1.04,2.48,.39,.11,coral),(1.52,1.35,2.74,.25,.09,blush),
        (1.9,1.46,2.91,.017,.02,milk)],(1,-.4,-.5))
    for j in range(4):
        y=.78+.32*j; z=1.4+.12*j
        sp(B,[(.61,y-.21,z+.43,.19,.19,ink),(.77+.044*j,y,z+.12,.23,.17,dark),
          (.75+.046*j,y+.05,z-.2,.21,.16,jade),(.57,y+.12,z-.47,.16,.16,mint),
          (.14,y+.16,z-.61,.125,.12,dark)],11,width=Y)
    # Cupped outer sepals shingle the underside; break off the flower,
    # not the receptacle.
    for j in range(3):
        y=1.44+.323*j
        z=1.3+.17*j
        sp(B,[(.71,y-.36,z+.37,.114,.095,ink),(.812,y-.1,z+.12,.215,.12,dark),
            (.747,y+.19,z-.15,.236,.139,jade),(.52,y+.39,z-.263,.215,.135,dark),
            (.31,y+.501,z-.277,.131,.112,jade),(.035,y+.567,z-.295,.037,.044,mint)],12,width=Y)
    leaf(B,(skin,silk),[(.11,2.25,1.55,.082,.074,wine),(.26,2.64,1.796,.26,.157,rose),
        (.334,2.799,2.067,.313,.159,coral),(.49,2.945,2.39,.192,.09,blush),
        (.63,3.08,2.61,.016,.025,milk)],(1,-.2,-.11))
    bud=('BRK_tail_tip',silk)
    leaf(T,bud,[(.17,2.19,2.12,.22,.21,ink),(.5,2.48,2.49,.46,.18,plum),
        (.7,2.77,2.94,.54,.18,wine),(.89,2.81,3.34,.43,.125,rose),
        (1.2,2.63,3.62,.26,.089,coral),(1.46,2.27,3.68,.028,.02,milk)],(.85,.54,-.2),-.46)
    leaf(T,bud,[(.08,2.55,2.12,.12,.1,plum),(.21,2.95,2.47,.35,.16,wine),
        (.35,3.11,2.85,.36,.106,rose),(.32,3.17,3.17,.24,.088,coral),
        (.16,3.22,3.45,.015,.025,milk)],(1,-.45,.14))
    leaf(M,(skin,pelt),[(.17,-1.82,3.21,.134,.125,ink),(.59,-1.71,3.32,.306,.217,wine),
        (.936,-1.761,3.598,.344,.224,rose),(1.173,-1.838,3.767,.191,.14,coral),
        (1.398,-1.989,3.89,.022,.015,milk)],(.03,.82,-.55))
    # Brow crests taper over the eyes. Occlusion and a narrow tilted pupil
    # keep a legible gaze when the breakable central spike is removed.
    leaf(M,(skin,silk),[(.14,-2.29,3.48,.15,.075,plum),(.53,-2.417,3.69,.23,.104,wine),
        (.96,-2.31,3.95,.29,.12,rose),(1.37,-2.02,4.123,.26,.09,coral),
        (1.76,-1.52,4.24,.016,.019,milk)],(-.38,0,1))
    sp(M,[(.51,-2.378,3.41,.065,.065,ink),(.78,-2.486,3.55,.08,.08,ink),
          (1.09,-2.363,3.78,.044,.054,plum)],9)
    sp(M,[(.65,-2.226,3.18,.135,.12,plum),(.44,-2.326,3.05,.19,.141,rose),
       (.258,-2.381,2.829,.125,.118,coral),(.063,-2.49,2.766,.015,.02,milk)],11,width=Y)
    sp(M,[(.443,-2.31,3.063,.106,.092,plum),(.404,-2.49,2.794,.084,.08,wine),
       (.27,-2.63,2.69,.047,.044,blush),(.162,-2.754,2.78,.01,.009,milk)],9)
    sp(A,[(1.29,-1.033,4.88,.04,.041,blush),(1.42,-.82,4.98,.078,.064,milk),
        (1.55,-.46,5.034,.012,.014,milk)],8,(skin,light))
    leaf(N,(skin,silk),[(.36,-.95,2.38,.17,.14,plum),(.71,-1.13,2.695,.43,.2,wine),
        (1.05,-1.11,2.97,.49,.17,rose),(1.32,-.91,3.18,.32,.11,blush),
        (1.59,-.59,3.32,.024,.03,milk)],(.15,1,.2))
    leaf(C,(skin,pelt),[(.68,-1.26,2.52,.21,.09,jade),(.883,-1.446,2.26,.244,.113,dark),
        (1.12,-1.43,1.92,.17,.101,plum),(1.27,-1.46,1.49,.025,.02,gold)],(1,.1,0))
    leaf(F,(skin,pelt),[(1.23,-1.27,1.63,.145,.143,ink),(1.331,-1.69,1.995,.255,.132,dark),
        (1.453,-1.973,2.314,.271,.138,jade),(1.658,-2.134,2.823,.146,.112,mint),
        (1.747,-2.246,3.22,.012,.03,gold)],(.18,1,.61))
    # Inner gripping teeth opposed to the incurved, luminous cutting edge.
    leaf(F,(skin,silk),[(1.33,-1.42,1.69,.16,.14,plum),(1.61,-1.73,1.89,.36,.2,rose),
        (1.94,-2.01,2.22,.49,.21,coral),(2.12,-2.21,2.59,.42,.18,blush),
        (2.32,-2.26,2.89,.21,.09,milk),(2.53,-2.12,3.12,.015,.022,milk)],(1,.37,-.32),-.37)
    for j in range(5):
        x=1.29+.13*j; y=-1.57-.146*j; z=1.85+.205*j
        sp(F,[(x,y,z,.112,.15,plum),(x-.117,y-.279,z-.084,.084,.098,wine),
              (x-.22,y-.537,z+.095,.008,.01,milk)],8)
    blade='BRK_arms_tip'+n
    sp(D,[(2,-2.19,3.12,.118,.11,milk),(2.063,-2.519,2.87,.146,.095,milk),
        (2.113,-2.641,2.54,.119,.105,milk),(2.13,-2.724,2.09,.084,.094,milk),
        (2.057,-2.641,1.66,.062,.085,milk),(1.92,-2.24,1.23,.012,.012,milk)],10,(blade,light))
    leaf(D,(blade,silk),[(2.08,-2.26,3.18,.155,.138,plum),(2.21,-2.59,3.263,.29,.165,rose),
        (2.32,-2.934,3.2,.244,.114,coral),(2.335,-3.25,3.039,.13,.085,blush),
        (2.3,-3.481,2.699,.01,.01,milk)],(.2,0,1))
    for j in range(3):
        x=2.16; y=-2.97-.057*j; z=2.85-.264*j
        sp(D,[(x,y,z,.14,.148,wine),(x+.113,y-.238,z+.1,.111,.136,rose),
          (x+.209,y-.51,z+.265,.01,.016,blush)],8,(blade,silk))
for s,j,u,v,w,a,b,c in legs:
    def curl(k,rows,slot=(skin,silk),width=Y):
        flow(k,[(s*x,.54+j*y,z,r,h,c) for x,y,z,r,h,c in rows],9,slot,width)
    curl(v,[(1.759,1.17,1.99,.15,.12,ink),(1.81,1.243,2.123,.18,.186,jade),
        (1.856,1.32,2.257,.144,.11,mint),(1.87,1.48,2.427,.01,.012,gold)],(skin,pelt))
    petal(v,(skin,silk),[(s*x,.54+j*y,z,r,h,c) for x,y,z,r,h,c in [
        (1.8,1.27,1.87,.135,.086,plum),(2.01,1.44,1.56,.31,.14,wine),
        (2.23,1.62,1.29,.35,.116,rose),(2.39,1.78,1.09,.225,.087,coral),
        (2.53,2.06,.867,.02,.02,blush)]],V((s,j*.3,.86)),.22)
    curl(v,[(2.23,1.56,.57,.102,.093,plum),(2.263,1.595,.43,.135,.15,jade),
        (2.364,1.674,.16,.084,.084,ink)],(skin,pelt))
    for m in [-1,1]:
        curl(w,[(2.4,1.8,.121,.089,.086,dark),(2.51+m*.087,1.94,.128,.077,.094,mint),
          (2.59+m*.141,2.09,.111,.064,.064,gold),(2.62+m*.18,2.16,.015,.012,.016,ink)],(skin,pelt),X)

for name in dict.fromkeys(k[0] for k in batch):
    mesh(name)

# Foot targets stay in world space. Solve each knee in its own oblique
# plane and express the two rotations relative to their parent bones.
def plant(p,leg,sink,step,height):
    s,j,u,v,w,a,b,c=leg
    upper=b-a
    lower=c-b
    delta=c+V((0,step,height))-a+Z*sink
    axis=delta.normalized()
    pole=(upper-axis*axis.dot(upper)).normalized()
    r=delta.length
    x=(upper.length_squared+r*r-lower.length_squared)/(2*r)
    mid=axis*x+pole*max(0,upper.length_squared-x*x)**.5
    first=upper.rotation_difference(mid)
    second=lower.rotation_difference(delta-mid)
    for k,q in [(u,first),(v,first.inverted()@second),(w,second.inverted())]:
        p[k]=[(q.axis,degrees(q.angle))]

def pose(k,t):
    def pulse(x,at,left,right):
        return seg(x,at-left,at)*(1-seg(x,at,at+right))
    shear=k=='shear'
    slam=k=='smash'
    nip=k=='swipe'
    dash=k=='rush'
    idle=k=='idle'
    topple=k in ('dead','topple')
    fall=seg(t,0,.29)*(1-seg(t,.62,.97) if k=='topple' else 1) if topple else 0
    flinch=pulse(t,.156,.151,.59) if k=='flinch' else 0
    roar=pulse(t,.47,.36,.51) if k=='roar' else 0
    pause=pulse(t,.798,.13,.192) if shear else 0
    stride=1 if k=='run' else .64 if k=='walk' else seg(t,.21,.3)*(1-seg(t,.71,.88)) if dash else 0
    phase=tau*(t if not dash else t*5)
    breath=sin(phase)*idle
    def beats(delay):
        q=t*4.5-delay
        if shear:
            return (pulse(q,.58,.58,.52),pulse(q,1.29,.69,.18),
                    pulse(q,1.499,.143,.48),pulse(q,2.228,.22,.195),
                    pulse(q,2.476,.168,.365))
        q=t-delay*.42
        if slam:return 0,pulse(q,.341,.31,.102),pulse(q,.46,.11,.36),0,0
        if nip:return 0,0,0,pulse(q,.253,.243,.098),pulse(q,.38,.109,.39)*.78
        return 0,0,0,0,0
    coil,open_,hit,reel,stab=beats(0)
    ca,oa,ha,ra,sa=beats(.103)
    cb,ob,hb,rb,sb=beats(.212)
    bounce=stride*(.09*cos(2*phase)-.085)
    sink=.29*coil-.047*open_+.12*hit+.14*pause+.18*stab+.59*fall+.16*flinch-.052*breath-bounce
    tilt=10*coil-12*open_+8*hit-7*reel+27*stab+7*pause+8*stride+19*fall-14*flinch-9*roar+2*breath
    nod=-7*coil+14*open_-9*hit-12*reel+32*stab+8*pause+23*fall+9*stride-7*roar
    p={'root':(0,0,-sink),'Stem':[(X,tilt)],'Mask':[(X,nod),(Z,9*breath-12*flinch+17*fall),(Y,5*breath+9*roar)],
       'Bud':[(X,-12*ca+9*oa-9*ha+8*ra-12*sa-11*fall+3*breath+5*stride*cos(phase)),(Z,5*breath)],
       'Sepal':[(X,11*cb-15*ob+18*hb-8*rb+14*sb+7*idle*sin(phase-.8)-11*stride-21*fall),
                (Z,7*stride*sin(phase)+6*idle*cos(phase))]}
    for s,n in sides:
        twitch=pulse(t,.52+s*.2,.047,.128)*idle
        lunge=sin(phase)*stride*s
        lift=14*coil+13*open_-6*hit-9*stab+14*roar-12*pause-14*fall
        # Set absolute pitch of each link; curl the cutting edge out
        # from under the femur just before the paired blows land.
        hum=lift+6*lunge+5*breath
        elbow=65*hit-28*open_+20*coil+11*stab+10*pause+12*fall-13*roar+7*lunge
        edge=-46*hit-14*open_+17*coil-37*stab-21*fall-8*pause+11*lunge-8*roar
        fan=6+17*open_+5*hit+8*stab-11*coil+7*fall+16*roar
        p['Coxa'+n]=[(X,hum-tilt),(Y,-s*fan)]
        p['Hook'+n]=[(Y,s*fan),(X,elbow-hum),(Y,s*(8*open_+6*hit+9*stab-6*coil+2*breath))]
        p['Blade'+n]=[(X,edge-elbow+4*breath+3*ha-4*hb),(Z,s*(6*idle*cos(phase)+7*oa))]
        p['Feeler'+n]=[(X,6*idle*cos(phase+s*.4)+19*twitch-16*ha+11*hb-37*sa+19*sb-17*stride-24*fall),
                        (Y,s*(11*ha-7*hb+13*roar+7*breath+11*twitch))]
        p['Wing'+n]=[(X,8*open_+6*ha-6*hb+9*sa+8*roar+6*stride+4*breath),
                      (Z,-s*(22*open_+10*ha+17*reel+14*sa+28*roar+11*fall+4*breath+6*twitch))]
    for leg in legs:
        s,j=leg[:2]
        a=phase+pi*(s*j<0)
        plant(p,leg,sink,.43*stride*cos(a),.38*stride*max(0,sin(a))**2)
    return p

for name,length in dict(idle=3,walk=1.2,run=.8,swipe=1.53,smash=2,rush=3.25,
                        roar=1.8,flinch=1.4,topple=3,dead=4.6,shear=4.5).items():
    K.key_action(name,length,lambda t:pose(name,t))
K.export(str(Path(__file__).resolve().parents[2]/'assets/monsters/OrchidMantis.glb'))
