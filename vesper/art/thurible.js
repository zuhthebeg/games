// A reliquary maul. Octagonal striking shoes, chained brass bands and
// ember behind four pointed lancets. Only evaluated by the offline bake.
import * as T from 'three'
export function mount(group){
 const brass=0xde8b3a,edge=0xffe5a3,iron=0x323045,dark=0x191225,coal=0xfe5716
 function part(geometry,color,x,y,z){
  const m=new T.Mesh(geometry,new T.MeshStandardMaterial({color,roughness:.37,metalness:.61,emissive:color===coal?0xff4407:0}))
  m.position.set(x,y,z);group.add(m);return m
 }
 function shaft(z,r,len,col,end=r){
  part(new T.CylinderGeometry(end,r,len,10),col,0,0,z).rotation.x=Math.PI/2
 }
 shaft(.39,.048,1.68,iron)
 for(let i=0;i<14;i++)shaft(-.37+i*.064,.052,.021,i%3===0?edge:brass)
 shaft(-.46,.08,.14,brass,.046)
 part(new T.OctahedronGeometry(.088),coal,0,0,-.535)
 shaft(.7,.079,.41,brass,.045)
 shaft(1,.062,.34,iron,.155)
 for(let j of [.44,.53,.88,1,1.08])shaft(j,j>=1?.145:.084,.039,edge)
 const z=1.36
 function band(y,r,len,col,end=r){part(new T.CylinderGeometry(end,r,len,8),col,0,y,z).rotation.y=Math.PI/8}
 band(0,.242,.57,dark)
 band(0,.252,.354,coal)
 for(let s of [-1,1]){
  band(s*.218,.275,.102,brass)
  band(s*.28,.307,.043,edge)
  band(s*.339,.303,.086,iron)
  band(s*.384,.312,.047,brass)
  band(s*.42,.285,.034,edge)
  band(s*.445,.239,.03,dark)
  band(s*.46,.158,.016,brass)
  band(s*.47,.128,.016,iron)
  const jewel=part(new T.OctahedronGeometry(.088),coal,0,s*.48,z)
  jewel.scale.set(.87,.45,1.42)
  for(let i=0;i<8;i++){
   const a=i*Math.PI/4
   part(new T.OctahedronGeometry(.027),edge,.198*Math.sin(a),s*.46,z+.198*Math.cos(a))
   let rib=part(new T.OctahedronGeometry(.1),i%2?brass:iron,.239*Math.sin(a),s*.129,z+.239*Math.cos(a))
   rib.scale.set(.97,1.91,.77);rib.rotation.y=a
   part(new T.OctahedronGeometry(.036),edge,.302*Math.sin(a),s*.129,z+.302*Math.cos(a))
  }
 }
 shaft(1.64,.153,.17,brass,.077)
 shaft(1.79,.087,.17,coal,.002)
}
