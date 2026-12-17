"""Q29 BellHare / dune carillon. Run with bpy 5; bell.py remains the fallback.
-Y faces hunter. Foot pads at 0, tuning forks reach ~5.15. Rigid debris
on top of a hand-weighted pelt. No textures, procedural or external at runtime.
"""
from math import atan2, acos, hypot, radians, degrees, pi, tau, sin, cos
from pathlib import Path
import bpy
import bmesh
from mathutils import Vector as V
import kit as K
from kit import X, Y, Z, seg

K.reset(35014)
bpy.data.objects.remove(K.state['mbo'], do_unlink=True)
sides = [(-1, 'L'), (1, 'R')]
K.bone('Hips', (0,0,1.57), (0,-.78,1.87))
K.bone('Spine', (0,-.02,1.67), (0,-1.14,2.08), 'Hips')
K.bone('Skull', (0,-1.14,2.08), (0,-2.45,1.86), 'Spine')
K.bone('Jaw', (0,-1.76,1.76), (0,-2.49,1.58), 'Skull')
K.bone('Bob', (0,1.5,1.56), (0,2.28,1.98), 'Hips')
K.bone('Bell', (0,2.3,1.89), (0,2.38,1.25), 'Bob')
K.bone('Bib', (0,-1.03,1.86), (0,-1.47,.88), 'Spine')
for s,n in sides:
    K.bone('Ear'+n,(s*.425,-1.47,2.48),(s*.77,-1,3.12),'Skull')
    K.bone('Cup'+n,(s*.77,-1,3.12),(s*1.88,.21,5.19),'Ear'+n)
    K.bone('Thigh'+n,(s*1,.94,1.68),(s*1.15,.03,.96),'Hips')
    K.bone('Shin'+n,(s*1.15,.03,.96),(s*1.16,1.5,.36),'Thigh'+n)
    K.bone('Heel'+n,(s*1.16,1.5,.36),(s*1.18,-.68,.23),'Shin'+n)
    K.bone('Arm'+n,(s*1.03,-.8,1.72),(s*1.29,-.54,.89),'Spine')
    K.bone('Wrist'+n,(s*1.29,-.54,.89),(s*1.42,-1.54,.37),'Arm'+n)
    K.bone('Fist'+n,(s*1.42,-1.54,.37),(s*1.45,-2.18,.2),'Wrist'+n)

# Surface painter. Each ring can have a different frame, pigment and weight.
def rgb(h):
    if not isinstance(h,str):
        return h
    return V(tuple((v/255)**2.2 for v in bytes.fromhex(h)))

def mix(a,b,t):
    return rgb(a).lerp(rgb(b),max(0,min(1,t)))

pelt=K.material('Dune fleece',(1,1,1),rough=.91)
metal=K.material('Sandcast',(1,1,1),rough=.34,metal=.62)
hot=K.material('Peal',(1,.45,.035),(1,.147,.008),.8)
eye=K.material('Fire opal',(1,1,1),rough=.2)
ink='211521'; bark='45202a'; umber='742c1b'; rust='b0451f'
sorrel='dc6323'; sand='ffab45'; oat='ffda91'; milk='fff2cc'
brass='ffad34'; glint='ffdf77'; tin='87502a'; teal='107876'; pool='032a36'
skin='BellHare'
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
        K.make_rig('Hare',obj)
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

def coat(i,a,p,c):
    up=sin(a)
    c=mix(c,oat,seg(-up,.41,.84))
    c=mix(c,bark,seg(up,.79,.99))
    return c*(.95+.07*cos(8*a+i*.5))

# Continuous back, nape, collar, croup; the waist tucks above the hocks.
form([blend('Spine','Skull',k) for k in [.9,.75,.39,.13]]+
     [blend('Hips','Spine',k) for k in [1,.88,.57,.22,.06,0,0,0,0,0,0]],[
    (0,-1.75,2,.31,.38,rust),(0,-1.55,1.94,.53,.61,sorrel),
    (0,-1.28,1.78,.71,.81,sorrel),(0,-1.1,1.64,.85,.9,rust),
    (0,-.85,1.6,.99,1,rust),(0,-.56,1.61,1.05,.99,rust),
    (0,-.23,1.66,.93,.86,umber),(0,.15,1.64,.88,.83,rust),
    (0,.47,1.68,1.04,.94,sorrel),(0,.8,1.75,1.15,1.15,rust),
    (0,1.08,1.77,1.17,1.18,rust),(0,1.39,1.68,1.09,1.12,umber),
    (0,1.68,1.54,.9,.96,rust),(0,1.89,1.48,.59,.56,sorrel),
    (0,2.01,1.49,.19,.21,umber)],24,tint=coat)
head='Skull'
form(head,[
    (0,-2.8,1.85,.13,.11,bark),(0,-2.72,1.85,.32,.23,oat),
    (0,-2.58,1.91,.46,.31,sand),(0,-2.39,2,.58,.42,sorrel),
    (0,-2.17,2.08,.72,.54,sorrel),(0,-1.92,2.14,.86,.67,rust),
    (0,-1.68,2.17,.9,.71,rust),(0,-1.47,2.2,.84,.65,rust),
    (0,-1.25,2.22,.73,.53,umber),(0,-1,2.23,.46,.31,bark)],24,tint=coat)
form('Jaw',[(0,-2.69,1.57,.15,.06,bark),(0,-2.6,1.55,.32,.12,oat),
    (0,-2.25,1.57,.48,.19,milk),(0,-2,1.67,.55,.25,ink),
    (0,-1.74,1.75,.31,.2,bark)])
flow('Bob',[(0,1.54,1.51,.36,.34,rust),(0,1.99,1.77,.5,.49,oat),
    (0,2.26,2.04,.36,.34,milk),(0,2.54,2.33,.04,.04,sand)],14)
for s,n in sides:
    hip='Thigh'+n; shin='Shin'+n; heel='Heel'+n
    arm='Arm'+n; wrist='Wrist'+n; fist='Fist'+n
    def side(b,rows,*args,**kw): form(b,mirror(rows,s),*args,**kw)
    def sweep(b,rows,*args,**kw): flow(b,mirror(rows,s),*args,**kw)
    # Pelvic saddle blends into vastus, narrowing to kneecap and Achilles tendon.
    ham=[
        (.96,1.18,2.83,.13,.19,umber),(.98,1.17,2.77,.32,.46,rust),
        (1.03,.99,2.57,.48,.66,sorrel),(1.066,.97,2.33,.6,.82,sorrel),
        (1.09,.92,2.01,.67,.94,rust),(1.11,.84,1.69,.7,.99,rust),
        (1.13,.752,1.43,.69,.935,umber),(1.15,.586,1.186,.62,.824,umber),
        (1.15,.375,1,.54,.69,rust),(1.15,.235,.819,.438,.479,sorrel),
        (1.15,.16,.65,.33,.34,sand),(1.15,.13,.59,.17,.19,umber)]
    def streak(i,a,p,c):
        across=atan2(sin(a),s*cos(a))
        wave=across+.23*i
        c=mix(c,bark,.24+.18*sin(wave*3))
        return mix(c,sand,.23*max(0,cos(wave*7+.31*i))**5)*(.9+.09*cos(15*wave))
    flex=[.25,.45,.68,.83,.96,1,1,1,1,1,1,1]
    side([blend('Hips',hip,k) for k in flex],ham,32,axis='z',tint=streak)

    # Lay down curved, overlapping strokes that hug the changing elliptical
    # sections of the haunch, sharing their precise hip/knee blend.
    def hackle(start,theta,arc,width,length,dyes):
        rings=[]
        mixin=[]
        for u,w,d,c in zip([0,.24,.51,.78,1],[.38,1,.87,.53,.025],
                           [-.08,.031,.043,.054,.082],dyes):
            k=min(10.99,start+u*length)
            j=int(k); t=k-j
            x,y,z,rx,ry=[a+(b-a)*t for a,b in zip(ham[j][:5],ham[j+1][:5])]
            mixin.append(blend('Hips',hip,flex[j]*(1-t)+flex[j+1]*t))
            rings.append((x,y,z,rx,ry,theta+arc*(u+.22*sin(pi*u)),w*width,d,c))
        def sweep_coat(i,row,a):
            x,y,z,rx,ry,angle,w,d,c=row
            ca=angle+cos(a)*w
            v=d+.043*sin(a)
            return (s*(x+(rx+v)*cos(ca)),y+(ry+v)*sin(ca),z+.052*cos(a)),rgb(c)*(.84+.16*sin(a))
        weave((skin,pelt),mixin,rings,7,sweep_coat)
    for j in range(7):
        hackle(.64+.41*(j%2),-.99+.42*j,.42,.286,3.3+.53*cos(4*j),
               [umber,rust,sorrel,[sand,rust,sorrel][j%3],umber])
    for j in range(8):
        hackle(3.24+.51*cos(j*3),-1.285+.366*j,.928,.224,3.61+.53*sin(5*j),
               [bark,umber,[rust,sorrel,rust,bark][j%4],[sorrel,sand,rust,sorrel][j%4],rust])
    for j in range(6):
        hackle(6.064+.32*cos(2*j),-1.18+.45*j,.863,.228,2.36+.067*j,
               [bark,umber,rust if j%2 else umber,sorrel if j%2 else sand,umber])
    side([blend(hip,shin,k) for k in [.2,.55,.89,1,1,1,1,1]],[
        (1.17,-.135,.92,.26,.22,umber),(1.19,.04,.84,.44,.33,sand),
        (1.21,.34,.76,.42,.29,umber),(1.22,.69,.675,.327,.212,umber),
        (1.21,1.15,.522,.234,.176,rust),(1.18,1.48,.434,.217,.192,bark),
        (1.18,1.744,.398,.213,.192,ink),(1.18,1.864,.409,.114,.083,bark)])
    side(heel,[(1.16,1.72,.26,.16,.15,ink),(1.17,1.5,.245,.24,.225,bark),
        (1.17,.99,.16,.212,.155,bark),(1.16,.6,.14,.203,.135,umber),
        (1.16,.27,.15,.252,.145,rust),(1.17,-.05,.2,.34,.195,sand),
        (1.18,-.35,.21,.42,.205,sand),(1.18,-.57,.2,.38,.19,bark),
        (1.18,-.72,.15,.31,.09,ink)])
    # Foreleg: scapula over the rib cage, elbow behind wrist.
    side([blend('Spine',arm,k) for k in [.15,.38,.56,.73,.92,1,1,1,1]],[
        (.77,-.69,2.48,.15,.24,umber),(.85,-.74,2.34,.38,.46,rust),
        (.94,-.79,2.14,.48,.55,sorrel),(1.03,-.8,1.91,.47,.51,rust),
        (1.11,-.8,1.65,.435,.48,umber),(1.2,-.73,1.4,.37,.41,umber),
        (1.26,-.63,1.13,.31,.35,rust),(1.29,-.54,.88,.3,.31,umber),
        (1.29,-.54,.68,.18,.18,bark)],14,axis='z')
    sweep([blend(arm,wrist,k) for k in [.28,.68,.9,1,1,1,1]],[
        (1.29,-.41,1.02,.23,.24,umber),(1.3,-.56,.93,.3,.3,rust),
        (1.35,-.71,.84,.33,.33,sorrel),(1.39,-.93,.73,.33,.35,umber),
        (1.42,-1.1,.6,.3,.3,bark),(1.42,-1.38,.46,.32,.33,ink),
        (1.42,-1.61,.37,.26,.25,bark)],14)
    side(fist,[(1.42,-1.24,.34,.23,.21,bark),(1.42,-1.46,.32,.36,.31,ink),
        (1.44,-1.68,.32,.46,.31,bark),(1.45,-1.9,.27,.48,.26,umber),
        (1.45,-2.07,.23,.35,.2,bark)],16)

    # Sweep broad guard hairs over the seams in the direction of growth.
    def lock(b,a,m,t,w,h,c1,c2,c3,width=X):
        sweep(b,[(*a,w*.62,h*.76,c1),(*m,w,h,c2),
                 (*V(m).lerp(V(t),.55),w*.57,h*.51,c3),(*t,.009,.009,c3)],6,width=width)
    for j in range(4):
        x=.54+.2*j
        lock(blend('Spine',arm,j*.2), (x,-.97,2.09-j*.08),
             (x+.11,-.68,2.54-j*.16),(x+.25,-.03-j*.033,2.78-j*.26),
             .205,.15,umber,[rust,sorrel,sand,rust][j],[sand,oat,sorrel,umber][j])
        lock(arm,(1+j*.1,-1.02,1.87-j*.082),(1.234+j*.109,-.879,2.18-j*.16),
             (1.49+j*.086,-.262,2.24-j*.233),.177,.14,bark,
             [oat, milk, sand, rust][j],[sand,oat,rust,bark][j],Z)
    for j in range(3):
        lock(arm,(1.04+j*.082,-1.174,1.89-j*.116),
             (1.26+j*.116,-1.134+j*.066,1.78-j*.13),
             (1.6+j*.037,-.686,1.641-j*.156),.146,.128,
             bark,[sand,rust,bark][j],[oat,sorrel,umber][j],Z)
    for j in range(4):
        lock('Bib',(.1+j*.15,-1.16,1.84),(.11+j*.15,-1.46+j*.055,1.33+j*.06),
             (.055+j*.236,-1.376+j*.167,.548+j*.13),.2,.161,sand,milk,oat)
    for j in range(4):
        lock(hip,(.84+j*.18,.73,2.32-j*.09),(1.05+j*.185,1.19,2.77-j*.155),
             (1.12+j*.205,1.86,2.67-j*.22),.215,.145,
             umber,[bark,rust,sorrel,rust][j],[rust,sand,sand,umber][j])
    for j in range(2):
        lock(shin,(1.21,.88,.585),(1.22+j*.14,1.349,.576-j*.066),
             (1.13+j*.28,1.86,.618-j*.161),.154,.093,bark,rust,sand)
    # Hind toes flex under the folded shin. Front toes are exposed under the bracer.
    for j in (-1,0,1):
        for b,x,y,w in [(heel,1.18+j*.24,-.49,.147),(fist,1.45+j*.289,-1.806,.174)]:
            y+=.062*abs(j)
            side(b,[(x,y,.235,w*.73,.157,ink),(x+.023*j,y-.19,.222,w,.211,umber),
                    (x+.041*j,y-.33,.19,w*.92,.176,bark),
                    (x+.052*j,y-.407,.177,w*.45,.115,ink)],9)
            sweep(b,[(x+.038*j,y-.294,.212,w*.58,.075,bark),
                     (x+.054*j,y-.42,.191,w*.5,.078,oat),
                     (x+.067*j,y-.54,.117,w*.31,.053,milk),
                     (x+.076*j,y-.593,.043,.008,.006,sand)],7)
    # Face: almond eyes wrapped around the cheekbone. Raised inner lid and an
    # overhanging dark orbital ridge keep the gaze clear in the noon light.
    side(head,[(.165,-2.81,1.776,.143,.133,oat),(.228,-2.754,1.766,.241,.178,milk),
               (.266,-2.59,1.78,.306,.224,milk),(.336,-2.39,1.82,.305,.206,oat),
               (.44,-2.16,1.88,.23,.2,sand)],14)
    def iris(i,row,a):
        w,h,depth,paint=row
        u=w*cos(a)
        v=h*sin(a)*(1-.44*abs(cos(a)))
        return (s*(.625+u*.59+depth*.805),-2.312+u*.805-depth*.59,2.148+u*.41+v),paint
    weave((skin,eye),head,[(.445,.2,-.041,bark),(.396,.223,.009,ink),
        (.341,.201,.056,ink),(.227,.156,.091,'16091c'),(.194,.14,.103,'e64508'),
        (.15,.131,.122,'ffaa09'),(.098,.119,.136,'ffcf23'),(.054,.115,.144,'220f1c'),
        (.043,.101,.149,'160a18'),(.008,.016,.156,'110714')],16,iris)
    side(head,[(.713,-2.435,2.178,.019,.022,milk),(.724,-2.425,2.18,.033,.038,milk),
               (.719,-2.397,2.171,.029,.029,milk)],8,(skin,eye))
    lock(head,(.199,-2.534,2.146),(.54,-2.391,2.331),(1.033,-1.678,2.604),
         .114,.157,bark,ink,bark,Z)
    lock(head,(.17,-2.469,2.29),(.513,-2.299,2.47),(.91,-1.727,2.684),
         .104,.128,rust,sand,oat,Z)
    lock(head,(.37,-2.519,1.99),(.724,-2.266,1.954),(1.014,-1.759,2.132),
         .094,.098,ink,umber,bark,Z)
    # Swept cheek ruff, tufted crown, whiskers.
    for j in range(4):
        lock(head,(.57,-2.065,2.16-j*.117),(.859,-1.818,2.186-j*.147),
             (1.221-j*.037,-1.17,2.462-j*.259),.179,.171,
             [bark,umber,sand,oat][j],[rust,sand,milk,oat][j],[sand,milk,oat,sand][j],Z)
    for j in range(3):
        lock(head,(.095+j*.16,-2.055,2.365),(.12+j*.15,-1.779,2.822-j*.067),
             (.134+j*.235,-1.2,3.065-j*.147),.167,.122,rust,[sand,rust,bark][j],[oat,sorrel,rust][j])
        sweep(head,[(.394,-2.633,1.87-j*.066,.022,.02,ink),
                    (.637,-2.711,1.937-j*.137,.017,.018,bark),
                    (1.096,-2.65,2.045-j*.23,.014,.013,oat),
                    (1.437,-2.473,2.051-j*.296,.004,.004,milk)],5,width=Z)
    sweep('Jaw',[(.223,-2.578,1.587,.099,.061,ink),(.234,-2.639,1.603,.072,.064,oat),
                 (.259,-2.693,1.747,.012,.015,milk)],7)
    lock('Bob',(.105,1.791,1.46),(.273,2.101,1.752),(.42,2.434,2.076),
         .18,.243,rust,milk,oat)
    # Short asymmetric tail plume folds around the bell stem.
    lock('Bob',(.03,1.84,1.56),(.17,2.23,1.974),(.199,2.625,2.226),
         .174,.184,umber,oat,milk)
    lock('Bob',(.042,1.86,1.84),(.129,2.139,2.174),(.091,2.346,2.507),
         .153,.167,sand,milk,oat)
    # A real dish. Convex back, sunken face, rolled lip and interior sound ribs.
    ear='Ear'+n
    cup='Cup'+n
    sweep(ear,[(.39,-1.5,2.43,.3,.29,umber),(.53,-1.37,2.74,.34,.28,rust),
          (.68,-1.15,3,.24,.2,bark),(.79,-.96,3.16,.21,.17,ink)],14)
    for j in range(3):
        lock(ear,(.36+j*.152,-1.583,2.511),(.53+j*.178,-1.401,2.773-j*.07),
             (.653+j*.222,-1.206,3.1-j*.117),.112,.083,bark,rust,sand)
    tip='BRK_head_tip'+n
    stub='BRK_head_stub'+n
    profile=[(0,.176),(.11,.303),(.24,.458),(.39,.57),(.56,.615),
             (.69,.551),(.81,.423),(.93,.231),(1,.018)]
    def shell(t,x,d):
        return (.75+1.32*t-.22*t*t+x+.17*d,-1+1.55*t-.43*t*t+d-.34*x,3.1+2.1*t-.33*x-.48*d)
    def dish(i,row,a):
        t,w=row
        f=sin(a)
        d=w*(-.3+.84*f*f+.26*f)
        x,y,z=shell(t,w*cos(a),d)
        c=mix(teal,pool,seg(-f,.3,.95)) if f<0 else mix(tin,brass,abs(cos(a*3)))
        return (s*x,y,z),mix(c,ink,.46*(1-t))
    weave((tip,metal),cup,profile,28,dish)
    for sign in (-1,1):
        sweep(cup,[(*shell(t,w*sign,-.29*w),.058+.031*sin(pi*t),
                    .061+.033*sin(pi*t),[tin,brass,glint,brass,glint,brass,tin,brass,glint][j])
                   for j,(t,w) in enumerate(profile)],9,(tip,metal))
        # Gold ribs along the inner bowl with a stepped dark-green reverse.
        for reverse in [False,True]:
            sweep(cup,[(*shell(t,w*sign*.72,w*(.36 if reverse else -.12)),
                   .035 if j<6 else .022,.042,teal if reverse else brass)
                    for j,(t,w) in enumerate(profile[:-1])],6,(tip,metal))
        sweep(cup,[(*shell(t,w*sign*.43,w*.114),.035,.048,'ffffff')
                   for t,w in profile[1:-1]],6,(tip,hot))
    sweep(cup,[(*shell(t,0,w*.8),.13*sin(pi*t)+.024,.076,col)
               for (t,w),col in zip(profile,[tin,teal,pool,teal,pool,teal,pool,teal,brass])],
               8,(tip,metal))
    sweep(cup,[(*shell(t,0,d),w,h,c) for t,d,w,h,c in [
        (.03,-.05,.13,.13,tin),(.16,-.103,.145,.109,brass),
        (.38,-.141,.068,.062,glint),(.53,-.074,.153,.104,tin),
        (.66,-.046,.205,.1,brass),(.83,.01,.008,.017,glint)]],8,(tip,metal))
    sweep(cup,[(*shell(t,0,-.134),w,h,'ffffff') for t,w,h in [
        (.45,.024,.025),(.64,.138,.089),(.761,.013,.097)]],7,(tip,hot))
    # Jagged recessed socket remains after break. Bronze ferrule stays dark.
    sweep(ear,[(.575,-1.292,2.816,.289,.249,teal),(.609,-1.231,2.908,.324,.278,brass),
         (.67,-1.16,3.01,.278,.241,tin),(.703,-1.082,3.06,.305,.267,glint),
         (.749,-1.022,3.119,.294,.252,brass),(.754,-1.012,3.122,.224,.176,pool)],
         14,(skin,metal))
    def fracture(i,row,a):
        x,y,z=shell(row[0]+(.036*sin(a*5+.3)+.023*cos(a*3) if i in (2,3) else 0),
                    row[1]*cos(a),row[1]*sin(a)*.76)
        return (s*x,y,z),row[2]
    weave((stub,metal),ear,[(-.05,.203,pool),(0,.207,tin),(.058,.204,brass),
          (.058,.132,teal),(.016,.049,pool)],17,fracture)
    # Cuff and segmented knuckle shell. Broken armor exposes complete paws.
    sweep(wrist,[(1.386,-.809,.824,.308,.324,tin),(1.387,-.86,.785,.389,.388,glint),
          (1.399,-.975,.712,.416,.391,teal),(1.411,-1.173,.601,.427,.407,pool),
          (1.413,-1.22,.572,.438,.4,brass),(1.417,-1.259,.541,.341,.34,tin)],14,(skin,metal))
    sweep(wrist,[(1.42,-1.207,.553,.372,.356,teal),(1.42,-1.326,.503,.382,.356,tin),
                 (1.42,-1.368,.491,.354,.328,brass)],12,('BRK_arms_stub'+n,metal))
    guard=('BRK_arms_tip'+n,metal)
    side(fist,[(1.42,-1.255,.493,.369,.318,tin),(1.42,-1.41,.489,.472,.421,brass),
         (1.43,-1.521,.478,.489,.393,tin),(1.44,-1.635,.449,.511,.367,teal),
         (1.45,-1.771,.424,.514,.327,pool),(1.45,-1.895,.375,.451,.276,brass)],14,guard)
    for j in (-1,0,1):
        x=1.45+j*.284
        side(fist,[(x,-1.47,.75-.07*abs(j),.087,.059,tin),
             (x,-1.725,.673-.05*abs(j),.166,.153,glint),
             (x,-1.964,.519,.157,.197,brass),(x,-2.137,.383,.144,.152,tin),
             (x,-2.247,.22,.027,.049,brass)],8,guard)

form(head,[(0,-2.889,1.891,.073,.047,ink),(0,-2.855,1.929,.153,.087,ink),
           (0,-2.785,1.943,.192,.102,'452933'),(0,-2.704,1.949,.162,.076,ink)],12,(skin,eye))
flow('Bob',[(0,2.209,1.965,.181,.14,teal),(0,2.319,1.873,.174,.159,brass),
            (0,2.341,1.765,.138,.109,tin)],10,('BRK_tail_stub',metal))
form('Bell',[(0,2.38,1.87,.138,.138,tin),(0,2.38,1.744,.285,.285,glint),
    (0,2.38,1.659,.339,.339,brass),(0,2.38,1.59,.365,.365,pool),
    (0,2.38,1.414,.39,.39,teal),(0,2.38,1.326,.434,.434,tin),
    (0,2.38,1.243,.522,.522,brass),(0,2.38,1.159,.525,.525,glint),
    (0,2.38,1.145,.438,.438,tin),(0,2.38,1.537,.288,.288,ink)],
    16,('BRK_tail_tip',metal),axis='z')
form('Bell',[(0,2.38,1.6,.059,.059,'ffffff'),(0,2.38,1.212,.074,.074,'ffffff'),
    (0,2.38,1.122,.158,.158,'ffffff'),(0,2.38,.954,.045,.045,'ffffff')],
    9,('BRK_tail_tip',hot),axis='z')

for name in dict.fromkeys(k[0] for k in batch):
    mesh(name)

# Solve the two planar chains per side in body space, then convert the
# absolute angles back to local bone rotations. Feet stay on the sand as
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
    def peak(q,c,left,right=None):
        return seg(q,c-left,c)*(1-seg(q,c,c+(right or left)))
    def trip(delay):
        q=t*4.6-delay
        # Plant on 1.55 / 2.15 / 2.75. The missing third beat freezes at
        # 2.41 s in the actor, before the final lift.
        lift=hit=settle=0
        for i,c in enumerate([1.55,2.15,2.75]):
            amp=[1,.79,1.07][i]
            lift+=amp*peak(q,c-.177,.565 if not i else .159,.15)
            hit+=amp*peak(q,c+.052,.109,.18)
            settle+=peak(q,c+.199,.11,.092)
        return lift,hit,settle
    ch=k=='chime'
    smash=k=='smash'
    nip=k=='swipe'
    idle=k=='idle'
    dash=k=='rush'
    roar=k=='roar'
    breath=sin(t*tau) if idle else 0
    down=seg(t,.025,.31)*(1 if k=='dead' else 1-seg(t,.64,.977)) if k in ('dead','topple') else 0
    flinch=peak(t,.153,.153,.48) if k=='flinch' else 0
    snarl=peak(t,.48,.4,.505) if roar else 0
    snap=peak(t,.41,.099,.255) if nip else 0
    prowl=peak(t,.244,.232,.114) if nip else 0
    pant=peak(t,.777,.134,.209) if ch else 0
    crouch=peak(t*4.6,.56,.54,.36) if ch else peak(t,.18,.18,.22) if dash or smash else 0
    def slam(delay=0):
        if ch: return trip(delay)
        if not smash: return 0,0,0
        q=t-delay*.5
        return 1.12*peak(q,.336,.158,.095),1.09*peak(q,.48,.073,.165),0
    lift,hit,catch=slam()
    lag,shudder,_=slam(.104)
    rebound,shake,_=slam(.177)
    stride=1 if k=='run' else .55 if k=='walk' else seg(t,.26,.335)*(1-seg(t,.68,.82)) if dash else 0
    a=tau*(t if not dash else (t-.31)*5.33)
    flight=max(0,sin(a))**2*stride
    sink=.24*crouch+.124*hit+.143*pant+.45*down+.065*stride
    rise=.044*breath+.105*lift+.243*flight+.096*snarl-sink
    pelvis=-4.5*lift+2*hit+3*snarl-4*down+stride*5*sin(a-.48)
    pitch=pelvis-15*lift+6*hit+6*crouch+5*pant+10*down-10*snarl+3*catch+4*prowl+9*snap-8*flinch
    nod=6*lift+2.7*hit+4*crouch+6*pant+12*down-19*snarl-13*prowl+7*snap-12*flinch+1.5*breath
    jaw=27*snarl+22*peak(t,.32,.19,.067)*nip+12*hit+7*pant+10*down
    p={'root':(0,0,rise),'Hips':[(X,pelvis)],'Spine':[(X,pitch-pelvis)],
       'Skull':[(X,nod),(Z,6*breath-14*prowl+10*snap+21*down),(Y,4*breath+17*down)],
       'Jaw':[(X,jaw)],'Bib':[(X,10*lag-13*shudder+5*breath+11*flight+26*down)],
       'Bob':[(X,-18*lag+17*shudder+7*sin(a-.4)*stride+8*breath+11*down),(Z,9*breath+13*down)],
       'Bell':[(X,23*rebound-28*shake-12*breath+21*stride*cos(a)),(Z,10*breath)]}
    origin=K.B['Hips'][0]
    base=origin+Z*rise
    pivot=K.B['Spine'][0]
    chest=base+offset(pivot-origin,pelvis)
    for s,n in sides:
        twitch=peak(t,.51+s*.213,.064,.136) if idle else 0
        # Sound bowls trail the head then overshoot. The first coil splays
        # both ears sideways so it reads differently from the recovery.
        fan=16*crouch-9*lift+9*lag+9*shudder+8*pant+10*stride+30*down
        fold=-31*crouch-8*prowl-24*snap-22*stride-32*down+17*snarl-21*pant
        p['Ear'+n]=[(X,fold+3*breath+13*twitch+6*lift-10*lag+15*hit-12*shudder),
                    (Y,s*(fan+9*twitch+2*breath)),(Z,s*(7*twitch-6*shudder))]
        p['Cup'+n]=[(X,6*sin(a-.8)*idle+8*twitch+14*lag-9*rebound+16*shudder-14*shake-8*stride),
                    (Y,s*(4*cos(a)*idle-6*twitch+7*shake))]
        phase=a+.19*s
        leap=max(0,sin(phase+.57))**2*stride
        push=max(0,sin(phase-.7))**2*stride
        front=chest+offset(K.B['Arm'+n][0]-pivot,pitch)
        rear=base+offset(K.B['Thigh'+n][0]-origin,pelvis)
        solve(p,('Arm'+n,'Wrist'+n,'Fist'+n),front,pitch,
              V((0,-.441*lift-.165*snap+.38*cos(phase+.57)*stride-.28*down,
                 1.34*lift+.034*catch+.51*leap+.18*flight+.096*snarl)),
              12*lift+11*leap,1)
        solve(p,('Thigh'+n,'Shin'+n,'Heel'+n),rear,pelvis,
              V((0,.414*cos(phase-.7)*stride,.37*push+.165*flight)),9*push,-1)
    return p

for name,length in dict(idle=3,walk=1.1,run=.73,swipe=1.7,smash=2,rush=1.6,
                        roar=1.75,flinch=1.5,topple=3,dead=4.6,chime=4.6).items():
    K.key_action(name,length,lambda t:pose(name,t))
K.export(str(Path(__file__).resolve().parents[2]/'assets/monsters/BellHare.glb'))
