import {sidewalks,section,lift} from './sidewalk.js'
import {plantModels,blades} from './trees.js'
import * as T from 'three'
const {sin,cos,abs,hypot,floor,max,min,PI,atan2}=Math
const V=T.Vector3
function hash(n){const q=sin(n*13.2187)*43758.5423;return q-floor(q)}
// A repeatable, seamlessly tiled mix of aggregate, fine grit and broad patches.
export function finish(size=512){
 const bytes=new Uint8Array(size*size*4)
 const layers=[4,16,64,256].map(n=>Float32Array.from({length:n*n},(_,i)=>hash(i+n)))
 for(let j=0;j<size;j++)for(let i=0;i<size;i++){
  let value=211+hash(i+j*size)*29
  for(let a of layers){
   let n=Math.sqrt(a.length),x=i*n/size,y=j*n/size,u=x%1,v=y%1
   const get=(dx,dy)=>a[(floor(x)+dx)%n+((floor(y)+dy)%n)*n]
   value+=(((1-u)*get(0,0)+u*get(1,0))*(1-v)+((1-u)*get(0,1)+u*get(1,1))*v-.5)*36
  }
  let k=(j*size+i)*4
  bytes[k]=bytes[k+1]=bytes[k+2]=min(255,value);bytes[k+3]=255
 }
 const map=new T.DataTexture(bytes,size,size)
 map.wrapS=map.wrapT=T.RepeatWrapping;map.magFilter=T.LinearFilter;map.minFilter=T.LinearMipMapLinearFilter;map.generateMipmaps=true;map.needsUpdate=true
 return map
}
export function project(g,span=17){
 const p=g.attributes.position,uv=new Float32Array(2*p.count)
 for(let i=0;i<p.count;i++){
  uv[2*i]=(p.getX(i)+p.getY(i)*.41)/span;uv[2*i+1]=(p.getZ(i)+p.getY(i)*.77)/span
 }
 g.setAttribute('uv',new T.BufferAttribute(uv,2))
}
// Group repeated street objects by shape. Coordinates are metres, Y up.
export function landscape(scene,height,maps,get,soft){
 const solid=new T.MeshLambertMaterial(),glow=new T.MeshBasicMaterial({color:0xffeba9})
 const pools=[],obj=new T.Object3D(),tint=new T.Color()
 function pool(shape,n,material=solid){
  const m=new T.InstancedMesh(shape,material,n)
  m.count=0;m.frustumCulled=false;m.receiveShadow=true;m.userData.fixed=true
  pools.push(m);scene.add(m);return m
 }
 const wood=pool(new T.BoxGeometry(),16000),pole=pool(new T.CylinderGeometry(.72,1,1,7),7600)
 const models=plantModels(pool,maps,get,()=>{dirty=true})
 const tuft=pool(blades(),1700,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}))
 const paths=sidewalks(scene,maps)
 const coverPlate=pool(new T.CylinderGeometry(.32,.32,.012,24),420)
 const grate=pool(new T.BoxGeometry(),3800)
 const trunks=pool(new T.CylinderGeometry(.58,1,1,8),6200,new T.MeshStandardMaterial({map:maps.bark,bumpMap:maps.bark,bumpScale:.027}))
 trunks.castShadow=true
 const leaf=new T.IcosahedronGeometry(1,1),p=leaf.attributes.position
 for(let i=0;i<p.count;i++){
  let q=.8+hash(p.getX(i)*4+p.getY(i)+p.getZ(i)*8)*.36
  p.setXYZ(i,p.getX(i)*q,p.getY(i)*q,p.getZ(i)*q)
 }
 leaf.computeVertexNormals()
 const normal=leaf.attributes.normal
 for(let i=0;i<p.count;i++){
  const q=new V().fromBufferAttribute(p,i).normalize()
  q.lerp(new V().fromBufferAttribute(normal,i),.23).normalize()
  normal.setXYZ(i,q.x,q.y,q.z)
 }
 const crowns=pool(leaf,8000,new T.MeshStandardMaterial({map:maps.leaves,bumpMap:maps.leaves,bumpScale:.045,roughness:.91})),bulbs=pool(new T.SphereGeometry(1,6,4),750,glow)
 pole.castShadow=true;crowns.castShadow=true
 const glowDisc=new T.MeshBasicMaterial({color:0xffbc5a,transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide,opacity:.33})
 const beam=pool(new T.CircleGeometry(1,16),1300,glowDisc)
 const falloff=new Uint8Array(64*64*4)
 for(let i=0;i<4096;i++){
  let r=hypot((i%64-31.5)/32,(floor(i/64)-31.5)/32)
  falloff.fill(255,i*4,i*4+3);falloff[4*i+3]=255*max(0,1-r)**1.6
 }
 const spot=new T.DataTexture(falloff,64,64)
 spot.magFilter=T.LinearFilter;spot.needsUpdate=true;glowDisc.map=spot
 beam.userData.light=true;bulbs.userData.bulb=true
 let night=false
 const disc=pool(new T.CircleGeometry(1,10),3200,new T.MeshBasicMaterial({color:0x211f11,transparent:true,opacity:.23,depthWrite:false,side:T.DoubleSide}))
 function put(m,x,y,z,w,h,d,c,a=0,pitch=0,roll=0){
  if(m.count>=m.instanceMatrix.count)return
  obj.position.set(x,y,z);obj.rotation.set(pitch,a,roll,'YXZ');obj.scale.set(w,h,d);obj.updateMatrix()
  m.setMatrixAt(m.count,obj.matrix)
  if(c)m.setColorAt(m.count,tint.set(c))
  m.count++
 }
 const bark=0x70503a,metal=0x374844
 function tree(x,y,z,seed,scale,close){
  const focus=previous[1],distance=(x-focus.x)**2+(z-focus.z)**2
  const kind=seed%11===0?2:seed%3===1?1:0
  const model=models[kind]
  if(model&&maps.sprays.image.width===1024&&distance<(soft?102:169)**2&&model[0].count<(soft?43:130)){
   const sy=scale*(.77+hash(seed+3)*.41),sx=sy*(.83+.26*hash(seed+15)),a=hash(seed+11)*2*PI
   put(model[0],x,y,z,sx,sy,sx,0x87694e,a)
   put(model[1],x,y,z,sx,sy,sx,[0xb0bc9e,0x99b49b,0xd1ddcc,0xa9c783][seed%4],a)
   put(disc,x-.27*sx,y+.036,z-.26*sx,2.38*sx,1.84*sx,1,0,0,-PI/2)
   return
  }
  if(crowns.count>=crowns.instanceMatrix.count||trunks.count>=trunks.instanceMatrix.count)return
  const h=(3.8+hash(seed)*5.5)*scale,r=h*(seed%4===0?.15:.27)
  const colors=[0x799751,0x8da85b,0x95bb59,0x659e66,0x9abe60,0x609870]
  let col=colors[seed%6]
  put(trunks,x,y+h*.26,z,h*.028,h*.66,h*.028,bark)
  put(crowns,x,y+h*.75,z,r,h*.35,r,col)
  if(!close)return
  if(scale>.44&&crowns.count<4400)for(let i=0;i<6;i++){
   const a=i*2.398+seed,b=.35+hash(seed+i)*.41
   const s=r*(.24+hash(seed+2*i)*.28)
   put(crowns,x+cos(a)*r*b,y+h*(.69+hash(i+seed*3)*.31),z+sin(a)*r*b,s,s*1.12,s*.87,i%4===0?colors[(seed+2)%6]:col,a)
  }
  put(disc,x-.25*r,y+.06,z-.2*r,r*1.24,r*.9,1,0,0,-PI/2)
  for(let k=0;k<4;k++){
   let a=k*2.39+seed,dx=cos(a)*r*.61,dz=sin(a)*r*.61
   if(crowns.count>=crowns.instanceMatrix.count||trunks.count>=trunks.instanceMatrix.count)break
   put(trunks,x+.45*dx,y+h*.47,z+.45*dz,.061,h*.39,.061,bark,-a,0,-.42)
   put(crowns,x+dx,y+h*(.58+k*.065),z+dz,r*.73,r*.92,r*.73,k===3&&seed%13===0?0xb28cc3:colors[(seed+(k%2))%6])
  }
 }
 function street(road,focus){
  const {p,width,seed}=road
  if(width<4)return
  for(let j=1;j<p.length;j++){
   const a=p[j-1],b=p[j],len=b.d-a.d
   if(len<.2||a.distanceToSquared(focus)>330**2)continue
   let dx=(b.x-a.x)/len,dz=(b.z-a.z)/len,yaw=atan2(-dz,dx),rise=atan2(b.y-a.y,len)
   const at=(pool,t,off,y,w,h,d,c,angle=0,slope=false)=>{
    put(pool,a.x+dx*t-dz*off,a.y+y+(b.y-a.y)*t/len,a.z+dz*t+dx*off,w,h,d,c,yaw+angle,0,slope?rise:0)
   }
   const line=(t,off,w,d,c)=>at(wood,t,off,.069,w,.034,d,c,0,true)
   if(width>=8){
    for(let s=0;s<len;s+=6)line(s+min(1.35,(len-s)*.5),0,min(2.7,len-s),.135,0xf0d093)
    for(let side of [-1,1])line(len/2,side*(width*.5-1.37),len,.10,0xe8e3d6)
   }
   if(width>6&&j===1&&len>9&&seed%3===0)for(let n=-width/2+1.6;n<width/2-1.45;n+=.86)line(4,n,2.6,.48,0xf6eee1)
   if(width>19)continue
   for(let side of [-1,1]){
    const {inner,furniture}=section(width)
    let edge=side*furniture,k=seed+j*31+side*13
    paths.segment(road,j,side)
    if(len<6||width<6)continue
    let t=len*.55,y=a.y+(b.y-a.y)*.55+.13,k2=abs(k)
    if(lift(road,a.d+t)<.159)continue
    if(road.dist<145**2&&len>9&&lift(road,a.d+len*.28)>.159){
     const u=len*.28
     if(k2%4===0){
      at(grate,u,side*(inner-.35),.032,.86,.019,.36,0x303535,0,true)
      for(let i=-5;i<=5;i++)at(grate,u+i*.071,side*(inner-.35),.046,.032,.014,.334,0x737571,0,true)
     }else if(k2%5===2){
      at(coverPlate,u,side*(inner+.55),.163,1,1,1,0x373d3e,0,true)
      at(coverPlate,u,side*(inner+.55),.17,.88,1,.88,0x64635b,0,true)
      for(let i=-3;i<=3;i++)at(grate,u+i*.06,side*(inner+.55),.179,.024,.008,.39-.015*i*i,0x414342,0,true)
     }
    }
    if(k2%5===0){
     const ht=width>=10?6.2:4.15
     at(pole,t,edge,ht*.5,.09,ht,.09,metal)
     at(pole,t,edge,.35,.16,.62,.16,metal)
     at(wood,t,edge-.44*side,ht,.11,.11,1,metal)
     at(wood,t,edge-side*.98,ht,.38,.16,.7,metal)
     at(bulbs,t,edge-side*.98,ht-.095,.21,.12,.36,0)
     const b=edge-side*1.55
     put(beam,a.x+dx*t-dz*b,y+.14,a.z+dz*t+dx*b,4.3,3.05,1,0,yaw,-PI/2,rise)
    }else if(k2%3===1&&width>=9){
     tree(a.x+dx*t-dz*edge,y,a.z+dz*t+dx*edge,k2,.7,true)
    }else if(k2%7===2&&width>=8){
     for(let h of [.53,.85,1.05])at(wood,t,edge+(h>.6?.2*side:0),h,1.8,h>.6?.15:.10,h>.6?.07:.46,0xa16339)
     for(let s of [-.68,.68])at(wood,t+s,edge,.32,.09,.45,.37,metal)
    }else if(k2%11===1){
     at(wood,t,edge,.39,1.36,.52,.57,0x9c5941)
     for(let h of [-.44,0,.44])at(crowns,t+h,edge,.79,.38,.34,.28,h?0x4e7b42:0xb53c5d)
    }
   }
  }
 }
 // Parks are identified from the green polygons exported by Blender.
 let mask=null,parks=new Map(),dirty=false,previous=null
 function tile(key,g){
  const {position:p,color:c}=g.attributes,idx=g.index,points=[]
  if(!c||!idx)return
  for(let i=0;i<idx.count;i+=3){
   const a=idx.getX(i)
   if(abs(c.getY(a)-.46)>.009||abs(c.getX(a)-.14)>.006)continue
   const b=idx.getX(i+1),d=idx.getX(i+2)
   let x=p.getX(a),z=p.getZ(a),dx=p.getX(b)-x,dz=p.getZ(b)-z,ex=p.getX(d)-x,ez=p.getZ(d)-z
   let n=min(24,floor(abs(dx*ez-dz*ex)/168+hash(i)))
   for(let j=0;j<n;j++){
    const k=i*29+j,u=hash(k+7),v=hash(k+61)*(1-u)
    const y=p.getY(a),dy=p.getY(b)-y,ey=p.getY(d)-y
    points.push([x+dx*u+ex*v,z+dz*u+ez*v,k,y+dy*u+ey*v,[x,y,z,dx,dy,dz,ex,ey,ez]])
   }
  }
  for(let i=0;i<c.count;i++)if(abs(c.getY(i)-.46)<.009&&abs(c.getX(i)-.14)<.006)c.setXYZ(i,.11,.292,.097)
  parks.set(key,points);dirty=true
 }
 function fill(roads,focus,enabled){
  previous=[roads,focus.clone(),enabled];dirty=false
  for(let m of pools)m.count=0
  if(enabled){
   for(const r of roads)if(r.dist<340**2)street(r,focus)
   const trees=[]
   for(let points of parks.values())for(let [x,z,k,y,plane] of points){
    const d=(focus.x-x)**2+(focus.z-z)**2
    if(d<650**2)trees.push([d,x,z,k,y,plane])
   }
   trees.sort((a,b)=>a[0]-b[0])
   for(const [d,x,z,k,y,plane] of trees){
    if(d>260**2&&k%2)continue
    if(crowns.count>=6400||trunks.count>=5500)break
    tree(x,y,z,k,.6+hash(k+4)*.6,d<130**2)
    if(d<76**2&&tuft.count<1700){
     const [ox,oy,oz,dx,dy,dz,ex,ey,ez]=plane
     for(let j=0;j<18;j++){
      const a=k*73+j,r=Math.sqrt(hash(a)),u=hash(a+34)*r,v=r-u
      const size=.55+hash(a+74)*1.2
      put(tuft,ox+dx*u+ex*v,oy+dy*u+ey*v-.012,oz+dz*u+ez*v,size,size,size,0,6.28*hash(a+71))
     }
    }
   }
   // Keep open courtyards between buildings and put planted edges in vacant lots.
   if(mask)for(let i=floor((focus.x+9000)/10)-47;i<=floor((focus.x+9000)/10)+47;i++)for(let j=floor((focus.z+19000)/10)-47;j<=floor((focus.z+19000)/10)+47;j++){
    let k=i+j*1800
    if(i<1||i>=1799||j<1||j>=3799||mask[k]!==0||hash(k)<.56)continue
    const x=i*10-9000,z=j*10-19000,y=height(x,z)
    if(y>1070)continue
    const close=(focus.x-x)**2+(focus.z-z)**2<265**2
    if(hash(k+24)<.46){
     tree(x,y-.1,z,k,.6+hash(k+7)*.44,close)
     if(close)for(let u=0;u<3;u++)put(crowns,x+cos(u*2)*1.2,y+.3,z+sin(u*2)*1.2,.78,.77,.76,u===1&&k%3===0?0xbc4d58:0x568346)
    }else if(close&&k%3){
     const a=hash(k)*PI
     put(wood,x,y+.09,z,4.2,.42,2.82,0x9f8971,a)
     put(wood,x,y+.32,z,4,.12,2.6,0x788d4d,a)
     for(let u=-1;u<=1;u++)put(crowns,x+cos(a)*u,y+.61,z-sin(a)*u,1,.66,1.14,u===0?0x527640:0x69984f)
    }
   }
   // Native scrub on exposed slopes, kept out of the built-up valley.
   for(let i=floor(focus.x/19)-28;i<=floor(focus.x/19)+28;i++)for(let j=floor(focus.z/19)-28;j<=floor(focus.z/19)+28;j++){
    let k=abs(i*397+j*117),x=i*19+hash(k)*17,z=j*19+hash(k+6)*17,y=height(x,z)
    if(y<1070||y>1760||abs(x)>9000||abs(z)>19000||hash(k+30)>.34)continue
    tree(x,y-.23,z,k,.32+hash(k+9)*.69,false)
   }
  }
  paths.finish()
  for(let m of pools){m.visible=m.count>0&&(m!==beam||night);if(m.count){m.instanceMatrix.needsUpdate=true;if(m.instanceColor)m.instanceColor.needsUpdate=true}}
 }
 return {mask(data){mask=data;dirty=true},tile,drop(k){if(parks.delete(k))dirty=true},fill,refresh(){if(models.length&&!models.ready&&maps.sprays.image.width===1024){models.ready=true;dirty=true}if(dirty&&previous)fill(...previous)},light(n){night=n;beam.visible=n&&beam.count>0;glow.color.set(n?0xffcc6e:0xf2efdb)}}
}
