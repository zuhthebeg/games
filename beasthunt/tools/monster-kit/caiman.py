"""Volt Caiman: an ambush predator harvesting thunderstorms on its dorsal sail.
Blender bpy, -Y forward, origin under belly. Ribbon/rig builder from sickle.py.
A single skin from nose joint to paddle, rigid breakaways on skull, wrists
and rudder. The membrane leans with a delay; limbs solve to world targets.
"""
from math import atan2, acos, hypot, degrees, pi, tau, sin, cos, sqrt, radians
from pathlib import Path
import bpy
import bmesh
from mathutils import Vector as V, Quaternion
import kit as K
from kit import X, Y, Z

K.reset(34971)
bpy.data.objects.remove(K.state['mbo'], do_unlink=True)
sides = [(-1,'L'),(1,'R')]
H,B,N,J,T,P,R,U='Hips','Breast','Skull','Jaw','Tail','Scull','Paddle','Sail'
K.bone(H,(0,0,1.3),(0,-.74,1.3))
K.bone(B,(0,0,1.3),(0,-1.65,1.51),H)
K.bone(N,(0,-1.65,1.51),(0,-4.1,1.41),B)
K.bone(J,(0,-1.88,1.39),(0,-4.1,1.14),N)
K.bone(T,(0,1.44,1.35),(0,2.58,1.05),H)
K.bone(P,(0,2.58,1.05),(0,3.59,1.01),T)
K.bone(R,(0,3.59,1.01),(0,5.18,1.24),P)
K.bone(U,(0,-.46,2.05),(0,.13,3.94),H)
legs={}
for s,l in sides:
    K.bone('Lid'+l,(s*.68,-2.32,2.02),(s*.71,-2.69,1.97),N)
    K.bone('Gill'+l,(s*.83,-1.98,1.47),(s*1.54,-1.01,1.78),N)
    for f,tag in [(1,'Fore'),(-1,'Hind')]:
        a,b,c=[tag+l+x for x in ('Upper','Lower','Foot')]
        base=V((s*.77,-f*1.19,1.47))
        joint=V((s*(1.79 if f>0 else 1.65),-f*.69,.96))
        toe=V((s*(1.93 if f>0 else 2.066),-f*(1.59 if f>0 else 2.04),.257))
        K.bone(a,base,joint,B if f>0 else H)
        K.bone(b,joint,toe,a)
        K.bone(c,toe,toe+V((s*.18,-.73,-.13)),b)
        legs[s,f]=(a,b,c,base,joint,toe)
# Surface painter. Each ring can have a different frame, pigment and weight.
def rgb(h):
    if not isinstance(h,str):
        return h
    return V(tuple((v/255)**2.2 for v in bytes.fromhex(h)))

def mix(a,b,t):
    return rgb(a).lerp(rgb(b),max(0,min(1,t)))

pelt=K.material('Hide',(1,1,1),(.004,.014,.021),1,rough=.62)
metal=K.material('Steel',(1,1,1),(.008,.01,.028),1,rough=.42,metal=.08)
hot=K.material('Current',(1,1,1),(.54,1,.045),.74,rough=.24)
eye=K.material('Obsidian',(1,1,1),rough=.2)
iris=K.material('Amber',(1,1,1),(1,.411,.019),1.46,rough=.19)
silk=K.material('Velvet',(1,1,1),(.38,.019,.128),.79,rough=.47)
ivory=K.material('Pearl',(1,1,1),(.22,.31,.37),.85,rough=.32)
skin='VoltCaiman'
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
        # across the folds, knuckles or adjacent plates.
        arm=bpy.data.armatures.new('Marsh')
        rig=bpy.data.objects.new('Marsh',arm)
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

ink,dusk,reed,jade,mint,sand,clay,sun,bolt='0e1524','16364b','1c6560','32a189','96f4bf','ffc76d','bb4927','fff2bc','ccff4b'
def shade(i,a,p,c):
    return mix(c,sand,(-sin(a)-.21)*1.24)*(.87+.13*cos(10*a+i*.36))
def weight(y):
    for lim,b0,b1 in [(-1.65,N,B),(0,B,H),(1.46,H,T),(2.58,T,P),(3.59,P,R)]:
        if y<lim-.35:return b0
        if y<lim+.35:return blend(b0,b1,(y-lim+.35)/.7)
    return R

body=[
 (-2.11,1.52,.64,.49,dusk),(-1.74,1.45,.86,.63,reed),(-1.49,1.44,.93,.7,dusk),
 (-1.17,1.42,1.09,.79,jade),(-.72,1.42,1.2,.89,reed),(-.29,1.39,1.23,.91,dusk),
 (.23,1.4,1.21,.88,reed),(.84,1.41,1.14,.84,jade),(1.2,1.38,1.08,.81,reed),
 (1.55,1.34,.91,.74,dusk),(2,1.21,.732,.68,reed),(2.58,1.05,.56,.55,jade),
 (3,1,.393,.46,reed),(3.59,1.01,.297,.38,dusk),(4,1.1,.211,.32,jade),(4.26,1.16,.09,.16,ink)]
form([weight(r[0]) for r in body],[(0,*r) for r in body],20,tint=shade)

# Double festoon of the maxilla, broad hinge and raised nasal tip.
snout=[(-1.63,1.63,.59,.36,dusk),(-1.96,1.61,1,.499,reed),(-2.31,1.647,1.036,.557,dusk),
       (-2.62,1.585,.926,.407,reed),(-2.91,1.504,.753,.256,jade),(-3.19,1.507,.718,.202,dusk),
       (-3.53,1.493,.617,.249,reed),(-3.86,1.513,.586,.195,jade),
       (-4.17,1.512,.691,.296,reed),(-4.41,1.496,.583,.242,dusk),(-4.52,1.477,.352,.186,reed)]
def lip(i,a,p,c):
    return mix(c,clay if i%2 else sand,-sin(a)*1.5-.28)
form(N,[(0,*r) for r in snout],20,tint=lip)
form(J,[(0,-1.83,1.27,.584,.308,reed),(0,-2.11,1.169,.914,.39,dusk),
        (0,-2.63,1.093,.828,.266,sand),(0,-3.16,1.079,.672,.212,clay),
        (0,-3.64,1.043,.582,.197,sand),(0,-4.16,1.059,.598,.19,clay),
        (0,-4.42,1.127,.377,.115,sand)],18,tint=lambda i,a,p,c:mix(c,'671c35',sin(a)*1.43))
form(J,[(0,-2.07,1.34,.447,.203,ink),(0,-2.55,1.33,.642,.144,'8c163b'),
        (0,-3.13,1.261,.509,.121,'f45243'),(0,-4.16,1.214,.23,.048,'fc9069')],12)
# Spiny sail: a flexible, fluted ridge over the spine.
ribs=[(-1.62,-1.52,2.45),(-1.31,-1.18,2.99),(-1.04,-.68,3.64),(-.68,-.02,4.31),
      (-.26,.694,4.14),(.13,1.28,3.82),(.59,1.88,3.37),(1.05,2.34,2.79),(1.57,2.772,2.29),(2.02,3.17,1.94)]
def sail(i,row,a):
    y,u,h,mid=row
    r=.5+.5*sin(a)
    x=(.125+.086*mid)*cos(a)
    color=mix(dusk,reed,r*2)
    if r>.44:color=mix(ink,'5a1360',(r-.44)*2)
    if r>.79:color=mix('f34831',sand,(r-.79)*5)
    return (x,y+r*(u-y),1.67+r*(h-1.67)),color*(1+.06*cos(21*a))
panels=[]
for i,r in enumerate(ribs):
    if i:
        y,u,h=[(x+z)*.5 for x,z in zip(ribs[i-1],r)]
        panels.append((y,u,h-.179,1))
    panels.append((*r,0))
def panel_weight(i,j):
    w=weight(panels[i][0])
    t=.5+.5*sin(tau*j/24)
    if isinstance(w,str):w={w:1}
    return {**{k:v*(1-t) for k,v in w.items()},U:t}
weave((skin,pelt),panel_weight,panels,24,sail)
for i,(y,u,h) in enumerate(ribs):
    flow([weight(y),blend(U,H,.58),U,U,U],[(0,y,1.68,.189,.16,dusk),
        (0,.57*y+.43*u,.57*1.68+.43*h,.164,.131,reed),(0,u,h,.094,.079,ink),
        (0,u+.098,h+.195,.082,.063,clay),(0,u+.199,h+.361,.009,.012,sun)],9,(skin,metal))
    if i<1 or i>7:continue
    for s,l in sides:
        pts=[]
        for j,(r,v) in enumerate([(.316,-.087),(.49,.111),(.509,-.124),(.706,.092),(.844,.049)]):
            pts.append((s*(.089 if j in [0,4] else .162),y*(1-r)+u*r+v,1.68*(1-r)+h*r,.027,.043 if j in [1,2,3] else .008,bolt))
        flow([blend(U,H,1-r) for r in [.316,.49,.509,.706,.844]],pts,6,(skin,hot))
form(R,[(0,3.6,1.05,.22,.26,ink),(0,4.06,1.14,.247,.579,reed),
        (0,4.53,1.387,.181,.72,jade),(0,5.18,1.766,.081,.47,dusk),
        (0,5.56,2.13,.013,.019,sand)],12,('BRK_tail_tip',metal))
form(R,[(0,3.65,1.06,.273,.312,reed),(0,4.1,1.13,.24,.328,clay),
        (0,4.27,1.17,.126,.188,sand)],10,('BRK_tail_stub',pelt))

for s,l in sides:
    def pt(x,y,z):return V((s*x,y,z))
    def path(b,rows,mat=metal,group=skin,w=X,count=9):
        flow(b,[(s*x,*r) for x,*r in rows],count,(group,mat),w)
    path(N,[(.588,-2.09,1.805,.216,.178,ink),(.725,-2.395,1.944,.296,.275,ink),
            (.597,-2.723,1.849,.151,.082,dusk)],eye)
    path('Lid'+l,[(.716,-1.839,1.94,.088,.052,sand),(.735,-2.227,2.205,.306,.167,jade),
            (.731,-2.527,2.162,.26,.126,reed),(.524,-2.847,1.838,.129,.078,dusk)])
    # Paired voltage tusks.
    path(N,[(.475,-3.33,1.444,.184,.211,dusk),(.776,-3.219,1.746,.195,.189,reed),
            (1.174,-2.96,2.334,.093,.108,sand),(1.427,-2.648,2.55,.015,.012,sun)],metal,'BRK_head_tip')
    path(N,[(.489,-3.286,1.49,.201,.216,reed),(.79,-3.21,1.832,.107,.101,clay)],pelt,'BRK_head_stub')
    for f in (1,-1):
        a,b,c,start,elbow,foot=legs[s,f]
        flow([a,a,a,blend(a,b,.38),b,b,b,blend(b,c,.52)],[
             (*start,.47,.531,dusk),(*start.lerp(elbow,.34),.514,.526,jade),
             (*start.lerp(elbow,.77),.414,.393,reed),(*elbow,.346,.353,dusk),
             (*elbow.lerp(foot,.22),.392,.382,reed),(*elbow.lerp(foot,.6),.31,.291,jade),
             (*elbow.lerp(foot,.9),.244,.222,reed),(*foot,.186,.166,dusk)],12,width=V((s,f*.37,.14)))
        x,y,z=foot
        form(c,[(x,y+.201,.228,.18,.151,dusk),(x,y,.251,.314,.219,reed),
                (x+.134*s,y-.297,.195,.436,.178,jade),(x+.177*s,y-.49,.184,.325,.129,dusk)])
        for j in (-1,0,1):
            p=foot+pt(.137+.212*j,-.286,-.06)
            flow(c,[(*p,.158,.105,reed),(*(p+pt(.083+.103*j,-.332,-.043)),.128,.107,dusk),
                 (*(p+pt(.165+.176*j,-.602+.133*abs(j),-.137)),.016,.023,sand)],8,(skin,metal))
        if f==1:
            path(c,[(1.938,-1.658,.313,.211,.186,dusk),(2.263,-1.673,.648,.203,.176,jade),
                 (2.634,-1.542,1.159,.047,.021,sand)],metal,'BRK_arms_tip'+l,w=Y)
            path(c,[(1.963,-1.643,.329,.229,.221,reed),(2.251,-1.683,.637,.168,.134,clay)],pelt,'BRK_arms_stub'+l,w=Y)
    # Recessed nares with raised edges. Slitted pupils in a forward-facing corner.
    path(N,[(.253,-4.027,1.671,.21,.119,dusk),(.313,-4.234,1.771,.192,.168,reed),
            (.303,-4.426,1.669,.144,.123,jade)])
    path(N,[(.302,-4.163,1.777,.052,.077,ink),(.325,-4.31,1.829,.094,.094,ink),(.29,-4.436,1.718,.077,.078,ink)],eye)
    path(N,[(.491,-2.926,1.707,.141,.111,reed),(.608,-2.706,2.069,.116,.092,reed),
            (.871,-2.366,2.27,.225,.143,jade),(.838,-1.95,2.333,.08,.047,sand)])
    # Interlocking sockets. The fourth mandibular tooth juts above the upper lip.
    for j,(x,y,z,h) in enumerate([(.842,2.61,1.51,.25),(.774,2.81,1.494,.204),(.686,3.065,1.469,.327),
                    (.607,3.298,1.436,.185),(.573,3.53,1.398,.235),(.539,3.784,1.439,.211),
                    (.597,4.014,1.43,.344),(.607,4.223,1.419,.231),(.44,4.403,1.43,.243),(.164,4.488,1.435,.189)]):
        r=.064+h*.123
        path(N,[(x,-y,z+.045,r*.8,r,clay),(x+.013,-y,z-.083,r,.091,sand),
                (x+.034,-y+.043,z-h-.085,.011,.008,sun)],ivory,count=7)
        if j==9:continue
        hh=.426 if j==4 else .219 if j!=1 else .307
        x+=-.033 if j<7 else -.146
        path(J,[(x-.107,-y-.103,1.096,.129,.128,clay),(x+.041,-y-.134,1.22,.073,.076,sand),
                (x+.083,-y-.173,1.164+hh,.009,.011,sun)],ivory,count=7)
    path(N,[(.379,-3.37,1.634,.059,.064,bolt),(.658,-3.359,1.708,.054,.044,bolt),
            (1.014,-3.179,2.023,.044,.048,sun),(1.174,-2.984,2.302,.022,.014,sun)],hot,'BRK_head_tip')
    # Ear flaps and whisker filaments frame the head from underwater.
    for j in range(3):
        z=1.79-.249*j
        path('Gill'+l,[(.775,-2.303,z,.121,.178,dusk),(1.117,-1.902,z+.08,.171,.225,reed),
               (1.558,-1.343,z+.449-.187*j,.112,.155,jade),(1.624,-.76,z+.717-.351*j,.017,.02,sand)],w=Z)
    path('Gill'+l,[(.869,-2.189,1.548,.088,.092,clay),(1.42,-1.821,1.618,.071,.064,sand),
          (1.793,-1.244,1.652,.053,.04,clay),(1.9,-.659,1.469,.012,.011,sand)],silk)
    # Keeled hide: fan out from the spine and lengthen toward the rudder.
    for j,(y,z,w,h,color) in enumerate(body[1:-1],1):
        for k,ang in enumerate([.37,.771,1.18]):
            a=ang-.1*(j%2)
            x=w*sin(a);zz=z+h*cos(a)
            v=V((s*sin(a),0,cos(a)))
            o=V((s*x,y-.124,zz))
            size=.132 if j<3 or j>11 else .191
            flow(weight(y),[(*(o-v*.133-Y*.156),size*.85,.134,dusk),
                  (*(o+v*.029),size,.144,reed if k else dusk),
                  (*(o+v*(.21-.061*k)+Y*.248),size*.61,.08,jade),
                  (*(o+v*(.337-.129*k)+Y*.526),.01,.012,sand if (j+k)%3==0 else mint)],7,width=v.cross(Y))
    for j in range(3):
        y=3.621+j*.207;z=1.08+j*.181
        path(R,[(.013,y,z,.124,.153,dusk),(.283,y+.44,z+.203,.121,.184,reed),
             (.518,y+.877,z+.22,.073,.102,jade),(.545+j*.107,y+1.304,z+.053,.01,.01,sand)],metal,'BRK_tail_tip')
    path(R,[(.094,3.637,1.201,.043,.047,bolt),(.227,4.201,1.385,.044,.063,bolt),
          (.127,4.841,1.968,.044,.055,bolt),(.042,5.129,2.029,.01,.023,bolt)],hot,'BRK_tail_tip')
    for f in (1,-1):
        a,b,c,start,elbow,foot=legs[s,f]
        # Scalloped elbow shields, dorsal bands and tendon into foot.
        for j in range(3):
            r=.187+.238*j
            v=start.lerp(elbow,r)
            flow(a,[(*(v+Z*.126),.258,.212,dusk),(*(v+Z*(.529-.058*j)),.291,.192,reed),
                (*(v+pt(.281,.235,.581-.069*j)),.167,.091,jade),
                (*(v+pt(.526,.417,.611-.081*j)),.012,.012,sand)],8,width=Y)
            v=elbow.lerp(foot,r)
            flow(b,[(*(v+pt(.108,0,.068)),.258,.179,dusk),(*(v+pt(.349-.038*j,0,.151)),.206,.157,reed),
                    (*(v+pt(.534-.046*j,.184,.283)),.012,.013,mint)],8,width=Y)
        for j in (-1,0,1):
            v=foot+pt(.167+.189*j,-.339,-.01)
            flow(c,[(*(foot+pt(.079*j,0,.062)),.142,.112,ink),(*v,.114,.088,jade),
                 (*(v+pt(.118+.126*j,-.327,-.048)),.083,.061,clay),
                 (*(v+pt(.188+.21*j,-.619+.142*abs(j),-.186)),.012,.016,sun)],8,(skin,metal))
        if f==1:
            path(c,[(1.996,-1.709,.311,.072,.034,bolt),(2.374,-1.845,.806,.099,.061,bolt),
                  (2.57,-1.564,1.103,.039,.027,bolt)],hot,'BRK_arms_tip'+l,w=Y)
            path(c,[(1.979,-1.853,.339,.153,.139,dusk),(2.348,-2.034,.585,.157,.117,reed),
                  (2.687,-2.076,.827,.021,.022,sand)],metal,'BRK_arms_tip'+l,w=Y)
    # A second pair of short, bifurcated collecting vanes. Rake outward
    # from the sail's leading edge so its charge reads even from dead ahead.
    for j in range(2):
        w=[B,blend(B,U,.54),U,U,U]
        y=-1.166+.61*j
        path(w,[(.238,y,1.934,.224,.179,dusk),(.402,y+.064,2.487,.156,.226,reed),
              (.64,y+.203,2.977+.365*j,.114,.174,ink),
              (.472,y+.366,3.126+.447*j,.076,.107,clay),
              (.72,y+.549,3.635+.514*j,.009,.012,sun)],w=Y)
        path(w,[(.212,y-.162,1.959,.088,.048,bolt),(.41,y-.087,2.44,.067,.07,bolt),
              (.62,y+.082,2.95+.365*j,.044,.062,bolt),
              (.47,y+.289,3.13+.447*j,.037,.034,bolt),
              (.669,y+.494,3.52+.514*j,.012,.018,sun)],hot,w=Y,count=6)
    # The inner orbit sits higher than the nostril humps.
    path(N,[(.342,-2.516,1.825,.195,.213,dusk),(.527,-2.686,1.996,.248,.197,ink),
          (.388,-2.923,1.913,.121,.127,reed)])
    path(N,[(.901,-2.414,1.967,.092,.043,sand),(.921,-2.582,2.007,.105,.108,sun),
          (.766,-2.781,2.046,.112,.125,sun),(.577,-2.854,2.064,.106,.112,sun),
          (.351,-2.937,1.985,.021,.021,sand)],iris,w=Z,count=12)
    path(N,[(.735,-2.815,1.927,.035,.03,ink),(.788,-2.901,2.047,.062,.061,ink),
          (.737,-2.846,2.161,.03,.03,ink)],eye,w=Y)
    path('Lid'+l,[(.869,-2.39,2.211,.126,.111,reed),(.664,-2.692,2.222,.164,.116,jade),
          (.293,-2.934,2.024,.085,.068,reed),(.206,-3.144,1.655,.066,.034,jade)])
    # Broken ochre bands on the jaw and ridged snout.
    for j in range(4):
        x=.713-.051*j
        path(J,[(x-.116,-2.589-.321*j,1.14,.134,.112,clay),
                (x+.062,-2.534-.321*j,1.07,.186,.13,sand),
                (x+.042,-2.419-.321*j,.942,.077,.044,dusk)],pelt,w=Y,count=7)
        path(N,[(.114,-3.179-.201*j,1.626,.141,.101,dusk),
               (.312,-3.163-.201*j,1.719,.089,.081,reed),
               (.496,-3.127-.201*j,1.637,.036,.037,jade)],metal,w=Y,count=7)
    # Pebbled ankle and carpal scutes. Straps on the outer knee remain
    # skinned to the shin instead of drifting as the legs extend.
    for f in (1,-1):
        a,b,c,start,elbow,foot=legs[s,f]
        for j in range(4):
            v=elbow.lerp(foot,.121+.21*j)
            flow(b,[(*(v+pt(.187,.097,-.052)),.14,.074,dusk),
                (*(v+pt(.348-.032*j,.045,-.079)),.154,.104,jade if j%2 else reed),
                (*(v+pt(.449-.041*j,-.057,-.121)),.036,.064,sand)],7,width=Y)
            o=foot+pt(.122*(j-1),.079,.027)
            flow(c,[(*o,.136,.121,dusk),(*(o+pt(0,.081,.073)),.093,.104,reed),
                (*(o+pt(.063,.225,.064)),.041,.069,jade)],7,width=X)
    # Overlapping mandibular plates wrap the chin; shaded edge between adjacent teeth.
    for j in range(6):
        y=-2.18-.36*j
        x=.753-.046*j
        z=1.001-.014*j
        path(J,[(x-.088,y-.289,z+.123,.143,.118,dusk),(x+.01,y-.162,z,.176,.126,reed),
                (x+.112,y+.043,z+.049,.064,.059,sand)],pelt,count=7)
    # Pinna on the tail, scalloped lower edge (distinct from the unbroken spine).
    for j in range(3):
        x=.152*j
        path(R,[(.04,3.866+.113*j,1.15,.12,.136,dusk),(.243+x,4.379+.093*j,1.058+.122*j,.138,.182,reed),
                (.386+x,4.942+.042*j,1.141+.229*j,.096,.149,clay),
                (.345+x,5.38-.077*j,1.012+.246*j,.014,.017,sand)],metal,'BRK_tail_tip')
    # Pale ochre cross-bands along the flanks and a run of keeled heel shields.
    for j in range(6):
        o=pt(1.114-.059*abs(j-2),-.699+j*.294,1.287)
        flow(weight(o.y),[(*(o+pt(-.078,-.188,-.347)),.134,.162,clay),
            (*(o+pt(.121,0,0)),.156,.149,reed),(*(o+pt(.217,.129,.201)),.079,.089,dusk),
            (*(o+pt(.31,.271,.43)),.018,.024,sand)],7,width=Y)
    a,b,c,start,elbow,foot=legs[s,-1]
    for j in range(3):
        v=start.lerp(elbow,.255+.17*j)
        flow(a,[(*(v+pt(0,.191,-.172)),.144,.241,dusk),
                (*(v+pt(.104,.379,-.073)),.21,.183,reed),
                (*(v+pt(.266,.534,.011)),.131,.079,jade),
                (*(v+pt(.282,.763,.144)),.019,.016,sand)],8,width=X)
        v=elbow.lerp(foot,.643+.135*j)
        flow(b,[(*(v+pt(.076,.076,.084)),.153,.115,dusk),
                (*(v+pt(.132,.208,.134)),.158,.128,reed),
                (*(v+pt(.177,.346,.241)),.024,.019,clay)],7,width=X)
for name in dict.fromkeys(k[0] for k in batch):mesh(name)

def pose(k,t):
    def pulse(x,c,l,r):
        return K.seg(x,c-l,c)*(1-K.seg(x,c,c+r))
    def beat(name,c,l,r):
        return pulse(t,c,l,r) if k==name else 0
    q=t*4.8
    def signal(delay):
        if k not in ('fork','drained'):return (0,)*5
        v=q-delay
        return (pulse(v,.61,.603,.386),pulse(v,1.082,.465,.278),pulse(v,1.401,.237,.489),
                pulse(v,2.234,.685,.48)*(k=='fork'),pulse(v,3.014,.622,1.524))
    load,rise,hit,flick,rest=signal(0)
    cry=beat('roar',.477,.454,.523)
    flinch=beat('flinch',.17,.162,.646)
    fall=K.seg(t,.021,.381)*(1 if k=='dead' else 1-K.seg(t,.642,.978)) if k in ('topple','dead') else 0
    bite=beat('swipe',.37,.119,.395)
    coil=beat('swipe',.217,.214,.151)+beat('rush',.221,.214,.155)
    slam=beat('smash',.434,.159,.497)
    rear=beat('smash',.278,.269,.159)
    dash=K.seg(t,.225,.369)*(1-K.seg(t,.681,.855)) if k=='rush' else 0
    run=1 if k=='run' else .66 if k=='walk' else dash
    phase=tau*t*(6 if k=='rush' else 1)
    air=sin(phase)*(k=='idle')
    down=.263*load-.135*rise+.211*hit+.116*rest+.156*slam+.333*fall+.131*coil
    down+=run*(.083+.065*cos(2*phase))-.041*air
    # Shoulder torque lifts the open jaws; return stroke lands on the chin.
    pitch=2*load-12*rise+5*hit+5*rest+6*fall-7*cry-9*flinch+6*bite-7*coil-11*rear+7*slam
    pitch+=run*(3+2*cos(2*phase))+.88*air
    jaw=6+2*air-4*load+37*rise-5*hit+4*rest+47*cry+12*flinch-1*fall+31*coil-5*bite+25*rear-5*slam+6*run
    tilt=1.25*air+4*load-24*rise+4*hit-4*flick+3*rest-31*cry-9*flinch+4*bite-18*coil-14*rear+7*slam-3*run+1.2*fall
    yaw=3*air-5*load+5*rise+2*flick+6*flinch+27*fall+15*bite-15*coil+run*6*sin(phase)
    roll=3*air-7*load+4*rise+4*hit+19*flinch+9*fall+7*bite-10*coil
    p={'root':(0,0,-down),B:[(X,pitch)],
       N:[(X,tilt-pitch),(Y,roll),(Z,yaw)],J:[(X,jaw)]}
    g,u,h,v,j=signal(.109)
    p[U]=[(X,-17*g+13*u+8*h-11*v-14*j-21*fall-13*flinch+9*cry-12*run+4*air),
          (Y,3*air+6*g-7*u+11*v+38*fall+9*flinch+run*7*sin(phase))]
    for s,l in sides:
        p['Lid'+l]=[(X,32*beat('idle',.744,.051,.066)+18*fall+19*load-9*rise+12*hit+15*flinch)]
        g,u,h,v,j=signal(.073)
        p['Gill'+l]=[(Z,s*(4*air+14*g-22*u-12*h-12*cry+12*run+15*fall)),(X,5*air+16*u-17*h+9*cry-14*fall)]
        for f in (1,-1):
            a,b,c,start,elbow,foot=legs[s,f]
            # Sprawling two-link IK, with elbows and knees folding opposite ways.
            step=phase+s*f*pi*.5
            high=run*max(0,cos(step))
            lift=(.182*rise+.413*rear+.213*cry) if f>0 else 0
            target=foot+V((s*(.064*high+.113*fall),.431*run*sin(step)-lift*.413,.28*high+lift+down))
            parent=Quaternion(X,radians(pitch if f>0 else 0))
            shoulder=parent@(start-V((0,0,1.3)))+V((0,0,1.3))
            line=target-shoulder
            d=line.length
            e=line.normalized()
            upper=elbow-start; lower=foot-elbow
            l1,l2=upper.length,lower.length
            along=(d*d+l1*l1-l2*l2)/(2*d)
            pole=upper-e*upper.dot(e)
            reach=e*along+pole.normalized()*sqrt(max(0,l1*l1-along*along))
            q1=upper.rotation_difference(reach)
            q2=lower.rotation_difference(line-reach)
            q3=Quaternion(X,radians(12*high+18*lift))
            def rot(q):
                axis,angle=q.to_axis_angle()
                return [(axis,degrees(angle))]
            p[a]=rot(parent.inverted()@q1)
            p[b]=rot(q1.inverted()@q2)
            p[c]=rot(q2.inverted()@q3)
    for i,b in enumerate([T,P,R]):
        g,u,h,v,j=signal(.094*i)
        wave=sin(phase-.765*i)
        pan=wave*((k=='idle')*(4+i*2)+run*(8+6*i))+(6-i)*g-6*u+5*h-4*v+13*fall+11*flinch-12*bite+8*coil
        lift=6*g-4*u+6*h+13*v-4*j+4*run+3*air-5*cry+4*flinch-4*rear+9*slam-1*fall
        p[b]=[(X,lift),(Z,pan)]
    return p
for name,length in dict(idle=3,walk=1.1,run=.74,swipe=1.52,smash=2,rush=3.25,
                        roar=1.75,flinch=1.5,topple=3,dead=4.6,fork=4.8,drained=4.8).items():
    K.key_action(name,length,lambda t:pose(name,t))
K.export(str(Path(__file__).resolve().parents[2]/'assets/monsters/VoltCaiman.glb'))
