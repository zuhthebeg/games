"""Vesper | bell warden, rigid armour over articulated bindings. Source units: metres, Y up +Z forward."""
import bpy as B, math, os, sys
from math import sin,cos,tau,pi,sqrt
from mathutils import Vector
B.ops.wm.read_factory_settings(use_empty=True)
out=os.path.dirname(__file__)
scene=B.context.scene
def rgb(h):return tuple((int(h[i:i+2],16)/255.)**2.2 for i in (0,2,4))+(1,)
def coat(n,c,metal=0,rough=.45,light=0):
 m=B.data.materials.new(n);m.use_nodes=True;bs=m.node_tree.nodes.get('Principled BSDF')
 bs.inputs['Base Color'].default_value=rgb(c);bs.inputs['Metallic'].default_value=metal;bs.inputs['Roughness'].default_value=rough
 if light:bs.inputs['Emission Color'].default_value=rgb(c);bs.inputs['Emission Strength'].default_value=light
 return m
black=coat('Tempered iron','304459',.72,.32)
steel=coat('Blue steel','657D8D',.79,.26)
bone=coat('Ivory porcelain','E8D7B4',.26,.31)
brass=coat('Old gold','D99D4A',.81,.27)
edge=coat('Cut brass','FFDB86',.72,.23)
pitch=coat('Mail','131925',.26,.58)
hide=coat('Oxblood leather','51272A',.05,.6)
silk=coat('Madder','AB1931',0,.65)
red=coat('Carmine','DD3741',.02,.55)
glow=coat('Votive','8FFFE5',.20,.21,3)
bright=coat('Moonsteel','C2D8E4',.73,.21)
def xyz(p):return Vector((p[0],-p[2],p[1]))
root={}
def node(n,pos,parent=None):
 ob=B.data.objects.new(n,None);scene.collection.objects.link(ob);root[ob]=xyz(pos);ob.parent=parent;ob.location=root[ob]-root.get(parent,Vector());return ob
# surfaces are batched by joint, retaining separate material slots
parts={}
def patch(j,m,points,faces,smooth=True):
 vs,fs,ms,ids,shade=parts.setdefault(j,([],[],[],[],[]));i=len(vs)
 if m not in ms:ms.append(m)
 vs.extend(xyz(p)-root[j] for p in points)
 fs.extend(tuple(i+k for k in f) for f in faces);ids.extend([ms.index(m)]*len(faces));shade.extend([smooth]*len(faces))
def sew(j,m,rs,caps=True,smooth=True):
 n=len(rs[0]);f=[]
 for i in range(len(rs)-1):
  for k in range(n):
   a=i*n+k;b=i*n+(k+1)%n
   f.append((a,b,b+n,a+n))
 if caps:f+=[tuple(range(n-1,-1,-1)),tuple(range((len(rs)-1)*n,len(rs)*n))]
 patch(j,m,[v for row in rs for v in row],f,smooth)
def shell(j,m,x,z,rows,N=20,relief=0,fn=None):
 rs=[]
 for i,(y,w,d,*rest) in enumerate(rows):
  X=x+(rest[0] if rest else 0);Z=z+(rest[1] if len(rest)>1 else 0);r=[]
  for k in range(N):
   a=tau*k/N;v=1+relief*cos(a*8)
   p=(X+w*sin(a)*v,y,Z+d*cos(a)*v)
   r.append(fn(p,a,i) if fn else p)
  rs.append(r)
 sew(j,m,rs)
def oval(j,m,p,r,N=12):
 x,y,z=p;w,h,d=r;shell(j,m,x,z,[(y+h*sin(a),w*cos(a),d*cos(a)) for a in [-1.52,-.92,-.47,0,.47,.92,1.52]],N)
def path(j,m,ps,w,N=7):
 rs=[];v=Vector((0,1,0));ps=list(map(Vector,ps))
 for i,p in enumerate(ps):
  t=(ps[min(i+1,len(ps)-1)]-ps[max(0,i-1)]).normalized()
  if abs(v.dot(t))>.998:v=Vector((1,0,0)) if abs(t.x)<.8 else Vector((0,0,1))
  u=t.cross(v).normalized();v=u.cross(t).normalized()
  r=w[i] if isinstance(w,list) else w
  rs.append([p+r*(v*cos(k*tau/N)+u*sin(k*tau/N)) for k in range(N)])
 sew(j,m,rs)
def curve(j,m,fn,w,n=14,N=6):path(j,m,[fn(i/n) for i in range(n+1)],w,N)
def gem(j,m,x,y,z,w,h,d):
 p=[(x,y+h,z),(x-w,y,z),(x,y-h,z),(x+w,y,z),(x,y,z+d),(x,y,z-d)]
 patch(j,m,p,[(k,(k+1)%4,4) for k in range(4)]+[((k+1)%4,k,5) for k in range(4)],False)
def seal(j,x,y,z,r):
 for q,m,w in [(1,brass,.11),(.78,edge,.038)]:
  curve(j,m,lambda a:(x+cos(tau*a)*r*q,y+sin(tau*a)*r*q,z),w*r,24)
 for i in range(8):
  a=i*pi/4
  path(j,edge,[(x+cos(a)*r*.56,y+sin(a)*r*.56,z),(x+cos(a)*r*1.38,y+sin(a)*r*1.38,z)],[.11*r,.003],5)
 gem(j,glow,x,y,z,.29*r,.69*r,.38*r)
base=node('Warden',(0,0,0));hips=node('Hips',(0,.94,0),base);body=node('Spine',(0,1.07,0),hips);head=node('Helm',(0,1.655,.012),body)
# legs and sabatons
for s,label in [(-1,'R'),(1,'L')]:
 x=.154*s
 leg=node('Thigh'+label,(x,.945,0),hips);knee=node('Knee'+label,(x,.511,.035),leg);foot=node('Foot'+label,(x,.104,0),knee)
 shell(leg,pitch,x,0,[(.46,.085,.086,0,.05),(.55,.112,.113),(.81,.13,.146),(.97,.116,.115)],16)
 shell(foot,hide,x,.081,[(.002,.105,.191),(.033,.112,.205),(.065,.106,.192)],16)
 shell(foot,black,x,.055,[(.039,.11,.221),(.08,.111,.203),(.129,.096,.172,0,-.026),(.193,.086,.095,0,-.05)],16)
 for i in range(3):
  z=.104+i*.061;h=.14-i*.024
  curve(foot,brass if i==2 else steel,lambda t:(x+.092*cos(t*pi),.05+sin(pi*t)*(h-.05),z+.025*sin(t*pi)),.008)
 shell(knee,black,x,0,[(.12,.092,.094),(.19,.086,.088),(.336,.112,.122),(.45,.11,.118,0,.03),(.5,.096,.098,0,.034)],24,.045)
 for y,w in [(.173,.089),(.401,.113)]:
  shell(knee,brass,x,(y-.16)*.085,[(y,w,w+.006),(y+.015,w+.003,w+.018)],16)
 gem(knee,steel,x,.32,.118,.087,.166,.064)
 path(knee,edge,[(x,.155,.112),(x,.32,.185),(x,.461,.161)],[.003,.009,.006])
 oval(knee,black,(x,.509,.098),(.119,.126,.103))
 gem(knee,brass,x,.516,.194,.1,.122,.039);gem(knee,bone,x,.517,.208,.078,.102,.04)
# tabard with scalloped hems
for side in (-1,1):
 j=node('Mantle'+('Left' if side<0 else 'Right'),(side*.13,.958,-.054),hips)
 def fold(u,v):
  a=.81+.79*v+u*(2.37-.79*v)
  return (side*(.264+.185*v+.022*cos(19*u))*sin(a),.96-v*(.5+.21*u+.048*sin(13*u)),(.204+.143*v+.022*cos(19*u))*cos(a)-.16*v*v)
 rows=[[fold(i/20,k/9) for i in range(21)] for k in range(10)]
 for k in range(9):
  for i in range(20):
   q=[rows[k][i],rows[k][i+1],rows[k+1][i+1],rows[k+1][i]]
   patch(j,silk if i%5 else hide,q,[(0,1,2,3),(3,2,1,0)],False)
 for u in [.03,.11,.88]:curve(j,brass,lambda v:fold(u,v),.005)
 curve(j,edge,lambda u:fold(u,.967),.007,34)
 for i in range(3):
  x=side*(.194+i*.027)
  shell(hips,black if i!=1 else steel,x,.003,[(.755+i*.067,.117,.197),(.782+i*.067,.118,.207),(.87+i*.067,.088,.145,-side*.026,0)],16)
  shell(hips,brass,x,.003,[(.755+i*.067,.119,.198),(.769+i*.067,.12,.21)],16)
shell(hips,pitch,0,0,[(.845,.259,.167),(1.12,.21,.14)])
shell(hips,hide,0,0,[(.98,.247,.189),(1.066,.232,.174)])
for y in [.978,1.06]:shell(hips,brass,0,0,[(y,.25,.189),(y+.012,.251,.19)])
seal(hips,0,1.018,.201,.06)
shell(body,pitch,0,0,[(1.01,.21,.161),(1.38,.285,.193),(1.52,.298,.17),(1.67,.124,.119)])
for i in range(4):
 y=1.075+.068*i;w=.226+.016*i;d=.17+.013*i
 cut=lambda p,a,k:(p[0],p[1]-.06*max(cos(a),0)**6,p[2])
 shell(body,black,0,0,[(y,w,d),(y+.03,w+.009,d+.012),(y+.109,w+.02,d+.014)],28,.012,cut)
 shell(body,brass,0,0,[(y,w+.002,d+.003),(y+.014,w+.009,d+.01)],28,.012,cut)
shell(body,black,0,0,[(1.285,.269,.214),(1.415,.333,.241),(1.505,.335,.199),(1.579,.184,.161)],36,.022)
for s in [-1,1]:
 for k in range(4):
  path(body,brass if k%2 else bone,[(s*.04,1.36+k*.031,.241),(s*.166,1.375+k*.035,.217),(s*.304,1.47+k*.03,.124)],[.018,.024,.002])
seal(body,0,1.425,.256,.093)
# gorget and scarf
for i in range(3):
 y=1.531+.045*i
 shell(body,[hide,silk,red][i],0,.004,[(y,.228,.183),(y+.034,.232,.201),(y+.065,.197,.162)],32,.018,lambda p,a,k:(p[0],p[1]+.036*sin(a+i*.56),p[2]))
# helmet: pointed visor, gilded comb, asymmetrical split horns
shell(head,pitch,0,.028,[(1.635,.075,.086),(1.714,.13,.144),(1.82,.151,.142),(1.913,.112,.108)],24)
shell(head,black,0,0,[(1.77,.156,.169),(1.84,.162,.178),(1.926,.13,.145),(1.989,.055,.075),(2,.009,.01)],32,.019)
for s in [-1,1]:
 curve(head,glow,lambda a:(s*(.012+.107*a),1.784+.022*a,.187-.056*a*a),.011)
 path(head,brass,[(0,1.805,.201),(.098*s,1.837,.154),(.157*s,1.816,.051),(.161*s,1.8,-.06)],[.015,.021,.017,.011])
 shell(head,bone,.072*s,.116,[(1.633,.02,.018,-s*.037,.041),(1.712,.073,.056,0,.017),(1.766,.081,.061),(1.78,.053,.038,.018*s,-.022)],8)
 for i in range(3):path(head,pitch,[(s*(.028+i*.024),1.692+i*.009,.19-i*.003),(s*(.035+i*.026),1.752,.189-.008*i)],.005)
 path(head,brass,[(s*.124,1.805,-.04),(s*.191,1.916,-.09),(s*.23,2.039,-.14),(s*.225,2.184,-.233)],[.062,.048,.026,.001],8)
 for i in range(3):
  path(head,bone,[(s*.136,1.747+i*.045,0),(s*.191,1.78+i*.062,-.108),(s*(.222+i*.007),1.82+i*.107,-.238)],[.026,.035,.001],6)
 gem(head,brass,s*.155,1.781,.029,.038,.102,.055)
gem(head,edge,0,1.797,.192,.029,.187,.047)
gem(head,glow,0,1.87,.197,.014,.032,.021)
path(head,brass,[(0,1.834,.182),(0,1.966,.099),(0,2.005,.004),(0,1.984,-.122),(0,1.87,-.181)],.019)
path(head,silk,[(0,1.963,-.066),(0,2.081,-.091),(.023,2.112,-.236),(.048,2.02,-.418),(.066,1.859,-.572)],[.028,.078,.071,.053,.002],10)
for s,l in [(-1,'R'),(1,'L')]:
 x=.391*s
 arm=node('Shoulder'+l,(x,1.477,0),body)
 elbow=node('Elbow'+l,(x,1.16,.015),arm)
 fist=node('Hand'+l,(x,.898,.085),elbow)
 shell(arm,pitch,x,0,[(1.114,.07,.08),(1.18,.09,.105),(1.43,.11,.106),(1.56,.095,.077)],16)
 # nested flanges, with heraldic rank crown on shield side
 for i in range(3):
  y=1.252+i*.091;r=.133+i*.033+(.026 if s==1 else 0);z=-.015
  lift=lambda p,a,k:(p[0],p[1]+.061*sin(a)*s,p[2])
  shell(arm,[steel,black,bone][i],x,z,[(y,r,r),(y+.036,r*.97,r*.96),(y+.126,r*.82,r*.86),(y+.195,r*.52,r*.55),(y+.21,.036,.032)],24,.014,lift)
  shell(arm,brass,x,z,[(y-.004,r*1.008,r*1.018),(y+.016,r*1.02,r*1.02),(y+.023,r*.966,r*.975)],24,.014,lift)
 for k in range(3):
  # Engraved bronze arcs break up the open shoulder surface
  r=.198+(.026 if s==1 else 0)-.005*k
  curve(arm,edge,lambda u:(x+s*r*sin(u*1.34),1.468+.061*sin(u*1.34)+.016*k,-.015+r*cos(u*1.34)),.0038)
 seal(arm,x,1.501,.201 if s==1 else .175,.056)
 if s==1:
  for k in range(4):
   path(arm,brass,[(x+.064,1.555,.098-.076*k),(x+.198,1.661,.098-.079*k),(x+.235+.021*k,1.851-.039*k,-.047-.084*k)],[.05,.042,.001])
 oval(elbow,hide,(x,1.16,0),(.101,.104,.103))
 shell(elbow,steel,x,.057,[(.864,.081,.077,0,.051),(.938,.077,.081,0,.026),(1.079,.123,.131),(1.159,.11,.089,0,-.018)],24,.035)
 for i in range(3):
  y=.902+i*.05;r=.09+i*.011
  shell(elbow,brass if i==0 else black,x,.083,[(y,r,r),(y+.026,r+.006,r+.008)],16)
 gem(elbow,brass,x,1.074,.18,.082,.127,.043)
 gem(elbow,black,x,1.078,.192,.061,.112,.036)
 oval(fist,pitch,(x,.833,.107),(.086,.116,.086))
 for i in range(4):
  oval(fist,steel,(x+.027*s,.762+i*.041,.161),(.059,.024,.041),8)
 gem(fist,brass,x+.071*s,.834,.109,.034,.077,.067)
 if s==1:continue
 wep=node('Weapon',(x,.826,.127),fist)
 # Sword rests pointing forward, roll X negative for an overhead swing.
 def tip(y,z,dx=0):return (x+dx,.826+y,.127+z)
 path(wep,hide,[tip(0,-.331),tip(0,.217)],.04,10)
 for i in range(12):
  v=-.279+i*.041
  path(wep,brass,[tip(0,v),tip(0,v+.013)],.042,8)
 oval(wep,brass,tip(0,-.34),(.068,.068,.09))
 for d in [-1,1]:
  path(wep,brass,[tip(0,.17),tip(.218*d,.145),tip(.317*d,.25),tip(.332*d,.374)],[.074,.05,.034,.001])
  path(wep,edge,[tip(0,.18),tip(.155*d,.32),tip(.151*d,.521)],[.061,.036,.001])
 oval(wep,black,tip(0,.223),(.098,.124,.103))
 gem(wep,glow,*tip(0,.218,-.088),.049,.083,.026)
 rs=[]
 for z,w,t in [(.205,.071,.036),(.32,.122,.044),(.49,.098,.042),(1.19,.089,.036),(1.51,.063,.029),(1.77,.001,.002)]:
  rs.append([tip(w*dy,z,t*dx) for dx,dy in [(0,-1),(.77,-.61),(1,0),(.77,.61),(0,1),(-.77,.61),(-1,0),(-.77,-.61)]])
 for k in range(len(rs)-1):
  for i in range(8):
   r=(i+1)%8
   patch(wep,steel if i in [1,2,5,6] else bright,[rs[k][i],rs[k][r],rs[k+1][r],rs[k+1][i]],[(0,1,2,3)],False)
 for sd in [-1,1]:
  path(wep,glow,[tip(0,.3,.044*sd),tip(0,1.19,.036*sd),tip(0,1.56,.027*sd)],[.012,.009,.001],5)
  for i in range(5):
   for d in [-1,1]:path(wep,edge,[tip(.061*d,.376+i*.104,.026*sd),tip(0,.451+i*.104,.045*sd)],[.005,.009],4)
 node('BladeStart',tip(0,.24),wep);node('BladeTip',tip(0,1.77),wep)
# Heraldic apron with an inlaid leaf motif and split hems
bib=node('Pennant',(0,.976,.186),hips)
def fabric(u,v):
 return (u*(.115-.024*v),.975-v*(.408-.076*abs(u)**1.6),.191+.058*v+.018*sin(6*u+2*v)+.035*sin(pi*v))
for i in range(18):
 for k in range(9):
  u,v=i/9-1,k/9
  q=[fabric(u,v),fabric(u+1/9,v),fabric(u+1/9,v+1/9),fabric(u,v+1/9)]
  patch(bib,silk if i not in [1,16] else hide,q,[(0,3,2,1),(0,1,2,3)],False)
for d in (-1,1):
 for a in [.79,.96]:curve(bib,brass,lambda v:fabric(d*a,v),.0035)
 for i in range(4):
  path(bib,edge,[fabric(0,.57+i*.069),fabric(.41*d,.405+i*.092),fabric(.48*d,.293+i*.105)],[.003,.007,.002])
curve(bib,brass,lambda u:fabric(2*u-1,.958),.0055,22)
gem(bib,brass,0,.826,.261,.044,.074,.016)
gem(bib,black,0,.826,.267,.027,.058,.018)
for d,l in [(-1,'R'),(1,'L')]:
 arm=next(a for a in root if a.name=='Shoulder'+l)
 # fine filigree follows the white pauldron
 for i in range(8):
  a=pi*(i+.22)/8;r=.19+(.025 if d==1 else 0)
  p=(d*(.391+r*sin(a)),1.478+.061*sin(a),r*cos(a)-.015)
  oval(arm,edge,p,(.011,.011,.011),6)
 for i in range(3):
  path(head,edge,[(d*.149,1.858,-.024+i*.027),(d*.109,1.942,-.043+i*.033),(d*.045,1.985,-.071+i*.043)],[.006,.005,.001],5)
for j,(vs,fs,ms,ids,shade) in parts.items():
 geo=B.data.meshes.new(j.name+'Armour');geo.from_pydata(vs,[],fs);geo.update()
 ob=B.data.objects.new(j.name+'Plate',geo);scene.collection.objects.link(ob);ob.parent=j
 for m in ms:geo.materials.append(m)
 for f,mi,q in zip(geo.polygons,ids,shade):f.material_index=mi;f.use_smooth=q
print('Tri',sum(len(f)-2 for vs,fs,*_ in parts.values() for f in fs))
B.ops.export_scene.gltf(filepath=os.path.join(out,'keeper.glb'),export_format='GLB',export_animations=False)
if 'render' in sys.argv:
 def orient(obj,target):obj.rotation_euler=(xyz(target)-obj.location).to_track_quat('-Z','Y').to_euler()
 def light(p,h,e,r):
  B.ops.object.light_add(type='AREA',location=xyz(p));l=B.context.object;l.data.energy=e;l.data.color=rgb(h)[:3];l.data.shape='DISK';l.data.size=r;orient(l,(0,1,0))
 scene.render.engine='CYCLES';scene.cycles.samples=12;scene.cycles.use_denoising=True
 scene.world=B.data.worlds.new('Night');scene.world.color=(.044,.061,.103)
 B.ops.object.camera_add(location=xyz((1.8,2.45,6.5)));c=B.context.object;scene.camera=c;c.data.type='ORTHO';c.data.ortho_scale=3.12;orient(c,(-.57,1.11,.08))
 B.ops.mesh.primitive_plane_add(size=200);B.context.object.data.materials.append(coat('Floor','233039',.17,.67))
 light((-3,4,2),'FFE4BA',440,3);light((2,2,-3),'91D7FF',660,2);light((3,4,3),'FFD1A4',260,1.3)
 for ob in root:
  if ob.name=='ShoulderR':ob.rotation_euler.x=.25;ob.rotation_euler.y=.34
  if ob.name=='ElbowR':ob.rotation_euler.x=-1.07
  if ob.name=='Weapon':ob.rotation_euler.x=.18;ob.rotation_euler.z=-.81
  if ob.name=='ShoulderL':ob.rotation_euler.y=-.28;ob.rotation_euler.x=.24
  if ob.name=='ThighL':ob.rotation_euler.y=-.195;ob.rotation_euler.x=.21
  if ob.name=='ThighR':ob.rotation_euler.y=.22;ob.rotation_euler.x=-.18
  if ob.name=='Helm':ob.rotation_euler.z=.32
  if ob.name=='Hips':ob.location.z-=.018
  if ob.name=='FootL':ob.rotation_euler.x=-.21;ob.rotation_euler.y=.195
  if ob.name=='FootR':ob.rotation_euler.x=.18;ob.rotation_euler.y=-.22
  if ob.name=='ElbowL':ob.rotation_euler.x=-.84
 scene.render.resolution_percentage=100;scene.render.resolution_x=720;scene.render.resolution_y=720
 scene.render.filepath=os.path.join(out,'front.png');B.ops.render.render(write_still=True)
