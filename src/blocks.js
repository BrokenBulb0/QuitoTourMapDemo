import {section,lift} from './sidewalk.js'
import {Pavement} from './walk.js'
import * as T from 'three'
import {gunzipSync} from 'fflate'
import ids from './districts.json' with {type:'json'}
const V=T.Vector3, {sin,cos,hypot,floor,round,min,max,atan2}=Math
// Local grid coordinates are in units of five centimetres.
export function decode(id,buffer){
 const a=new Int16Array(buffer),ox=id%9*2000-8000,oz=floor(id/9)*2000-18000
 const houses=[],roads=[]
 let i=0
 while(i<a.length){
  const kind=a[i++],n=a[i++],top=(a[i++]&65535)/20
  if(n<2||i+2*n>a.length)throw Error('Invalid district '+id)
  const p=[]
  for(let j=0;j<n;j++){
   const v=new V(ox+a[i++]/20,top,oz+a[i++]/20)
   if(j)for(let axis of ['x','z'])v[axis]+=3276.8*round((p[j-1][axis]-v[axis])/3276.8)
   p.push(v)
  }
  let seed=(Math.abs(Math.imul(i+id*7,2654435761))%65521)
  if(kind<100){houses.push({p,top,kind,seed});continue}
  let length=0
  for(let j=0;j<n;j++){
   const v=p[j];v.y=(a[i++]&65535)/20
   if(j)length+=hypot(v.x-p[j-1].x,v.z-p[j-1].z)
   v.d=length
  }
  if(length>18)roads.push({p,length,width:kind-100,seed})
 }
 return {houses,roads}
}
// Each 192 px bay repeats once per storey. The ground floor has doors.
function elevations(night){
 const canvas=document.createElement('canvas');canvas.width=1536;canvas.height=1536
 const c=canvas.getContext('2d')
 const palette=['#ead7b0','#e9ede3','#b96c50','#e0b36b','#c9dad6','#b9b8b0','#9babae','#727f83']
 for(let style=0;style<8;style++)for(let level=0;level<2;level++)for(let bay=0;bay<4;bay++){
  c.save();c.translate(bay*192+level*768,style*192)
  function rect(x,y,w,h,color){c.fillStyle=color;c.fillRect(x,y,w,h)}
  const modern=style>=5,door=level&&bay===1,lit=night&&((bay+style*2)%3===1||bay===style%4)
  rect(0,0,192,192,palette[style])
  if(style===2)for(let y=0;y<192;y+=8)for(let x=-(y%16);x<192;x+=19)rect(x,y,18,7,(x+y)%3?'#ad5c40':'#bc704d')
  rect(0,0,192,10,'#0002');rect(0,0,192,4,'#fff6')
  if(level)rect(0,165,192,27,'#554e4888')
  if(night)rect(0,0,192,192,'#11213acc')
  const x=modern?9:door?56:43,y=modern?17:34,w=192-2*x,h=door?158:modern?141:107
  rect(x-8,y-8,w+16,h+16,night?'#343945':modern?'#576367':'#f2e7d0')
  rect(x-3,y-4,w+6,h+8,'#343739')
  let g=c.createLinearGradient(0,y,0,y+h)
  g.addColorStop(0,lit?'#ffe8a4':night?'#182734':'#405666')
  g.addColorStop(.6,lit?'#ffbb57':night?'#0c1623':'#88a7ac')
  g.addColorStop(1,lit?'#f68e41':night?'#1d293a':'#364950')
  rect(x,y,w,h,g)
  if(door&&!modern){rect(x,y+30,w,h-30,'#5d3a2b');rect(x+7,y+38,w-14,h-49,'#785137');rect(x+10,117,6,6,'#e6bb6c')}
  else if(!modern&&bay%2)for(let j of [x,x+w-18])rect(j,y,18,h,'#fff8')
  rect(x,y,w,10,'#11212e55');rect(x,y,6,h,'#17202e44')
  rect(94,y,4,h,modern?'#1b3441':'#57483e');rect(x,y+29,w,4,'#373c40')
  if(!door){rect(x-11,y+h+7,w+22,7,'#46332655');rect(x-11,y+h+3,w+22,5,'#f1ead4')}
  c.restore()
 }
 const m=new T.CanvasTexture(canvas);m.colorSpace=T.SRGBColorSpace;m.anisotropy=4
 return night?new T.MeshBasicMaterial({map:m}):new T.MeshLambertMaterial({map:m,side:T.DoubleSide})
}
function architecture(scene,height){
 const day=elevations(false),night=elevations(true);night.color.setRGB(.95,.88,.78)
 const solid=new T.MeshStandardMaterial({roughness:.89}),cube=new T.BoxGeometry(),obj=new T.Object3D()
 const batch=new T.InstancedMesh(cube,solid,22000)
 batch.userData.fixed=true;batch.frustumCulled=false;batch.count=0;batch.receiveShadow=true;scene.add(batch)
 let walls=null,roofs=null,light=false
 const tile=document.createElement('canvas');tile.width=tile.height=256
 const ctx=tile.getContext('2d')
 for(let y=0;y<256;y+=32)for(let x=0;x<256;x+=16){
  let grad=ctx.createLinearGradient(x,y,x+16,y)
  grad.addColorStop(0,'#713324');grad.addColorStop(.35,'#c47049');grad.addColorStop(.79,'#ac5232');grad.addColorStop(1,'#853825')
  ctx.fillStyle=grad;ctx.fillRect(x,y,16,32)
  ctx.fillStyle='#52221288';ctx.fillRect(x,y,16,3)
 }
 const roofMap=new T.CanvasTexture(tile);roofMap.wrapS=roofMap.wrapT=T.RepeatWrapping;roofMap.colorSpace=T.SRGBColorSpace;roofMap.anisotropy=4
 const roofMat=new T.MeshStandardMaterial({map:roofMap,side:T.DoubleSide,flatShading:true})
 const lamp=new T.Color()
 function box(x,y,z,a,w,h,d,col){
  if(batch.count>=22000)return
  obj.position.set(x,y,z);obj.rotation.y=a;obj.scale.set(w,h,d);obj.updateMatrix()
  batch.setMatrixAt(batch.count,obj.matrix);batch.setColorAt(batch.count++,lamp.set(col))
 }
 function rebuild(houses,focus){
  const v=[],uv=[],color=[],rv=[],ru=[]
  if(roofs){scene.remove(roofs);roofs.geometry.dispose();roofs=null}
  batch.count=0
  if(walls){scene.remove(walls);walls.geometry.dispose();walls=null}
  for(const {p,top,kind,seed} of houses){
   const near=p[0].distanceToSquared(focus)<180**2
   let area=0
   for(let j=0;j<p.length;j++){let b=p[(j+1)%p.length];area+=p[j].x*b.z-b.x*p[j].z}
   if(Math.abs(area)<16)continue
   let sign=area<0?1:-1
   const base=height(p[0].x,p[0].z),style=top-base>20?5+seed%3:seed%6
   const trim=style>=5?0x60666a:kind===3?0x934733:0xd6c7ad
   for(let j=0;j<p.length;j++){
    let a=p[j],b=p[(j+1)%p.length],dx=b.x-a.x,dz=b.z-a.z,L=hypot(dx,dz)
    if(L<1.5||L>160)continue
    dx/=L;dz/=L
    let nx=-sign*dz,nz=sign*dx,angle=atan2(-dz,dx),x=(a.x+b.x)/2,z=(a.z+b.z)/2
    const H=top-height(x,z),floors=min(46,max(1,round(H/3.12))),rows=min(38,max(1,round(L/3.35))),pitch=L/rows
    if(H<2.25)continue
    const fh=H/floors,shade=.72+.22*max(0,nx*.8+nz*.6)+(seed%7)*.013
    box(x,top+.09,z,angle,L+.12,kind===3?.26:.38,.37,trim)
    if(!near&&L<2.3)continue
    for(let f=0;f<floors;f++){
     let y=top-f*fh-.075
     for(let k=0;k<rows;k++){
      let u=(k%4+(f===floors-1?4:0))/8
      for(let m of [0,1,2,2,1,3]){
       let dist=pitch*(k+(m&1)),yy=y-(m>1?fh:0)
       v.push(a.x+dx*dist+nx*.065,yy,a.z+dz*dist+nz*.065)
       uv.push(u+((m&1)?.124:.001),1-(style+(m>1?.994:.006))/8)
       color.push(shade,shade,shade)
      }
      if(!near||k%3!==1||pitch<2.3)continue
      let X=a.x+dx*pitch*(k+.5),Z=a.z+dz*pitch*(k+.5)
      const part=(offset,Y,w,h,d,c)=>box(X+nx*offset,Y,Z+nz*offset,angle,w,h,d,c)
      if(f===floors-1&&seed%4===1)part(.56,y-.42,pitch*.93,.19,1.16,[0x973f2b,0x215455,0xcd933c][j%3])
      if(f<floors-1&&seed%3!==0){
       part(.39,y-fh+.14,pitch*.88,.17,.94,trim)
       for(let r of [.49,1.03])part(.84,y-fh+r,pitch*.88,.065,.07,0x28383d)
       for(let t of [-.42,0,.42])box(X+nx*.84+t*dx*pitch,y-fh+.58,Z+nz*.84+t*dz*pitch,angle,.06,.94,.06,0x293740)
      }
     }
    }
   }
   if(p.length===4&&style<5&&(kind===3||seed%3===0)&&Math.abs(area)<1900){
    const center=p.reduce((s,v)=>s.add(v),new V()).multiplyScalar(.25)
    const len=p[0].distanceTo(p[1]),wide=p[1].distanceTo(p[2])
    const offset=len>wide?1:0
    const rise=min(3,min(len,wide)*.25)
    const apex=j=>p[j].clone().lerp(p[(j+1)%4],.5).lerp(center,.42).add(new V(0,rise+.23,0))
    const left=apex(offset),right=apex(offset+2)
    for(let j=0;j<4;j++){
     let a=p[j].clone(),b=p[(j+1)%4].clone()
     a.y=b.y=top+.25
     let c=j===offset||j===(offset+3)%4?left:right,d=j===offset||j===(offset+1)%4?left:right
     const axis=b.clone().sub(a).normalize()
     for(let pt of c===d?[a,b,c]:[a,b,c,a,c,d]){
      rv.push(pt.x,pt.y,pt.z)
      ru.push(pt.clone().sub(a).dot(axis)/3.4,(pt.y-a.y)/1.35)
     }
    }
   }else if(near&&seed%3&&Math.abs(area)>95){
    let center=p.reduce((s,v)=>s.add(v),new V()).multiplyScalar(1/p.length)
    box(center.x,top+.49,center.z,0,2.3,.98,1.8,0xb8aba0)
    box(center.x,top+1,center.z,0,2.45,.12,1.94,0x69696a)
   }
  }
  if(rv.length){
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute(rv,3));g.setAttribute('uv',new T.Float32BufferAttribute(ru,2))
   roofs=new T.Mesh(g,roofMat);roofs.receiveShadow=true;scene.add(roofs)
  }
  if(batch.count){batch.instanceMatrix.needsUpdate=true;batch.instanceColor.needsUpdate=true}
  if(v.length){
   const g=new T.BufferGeometry()
   for(const [name,data,n] of [['position',v,3],['uv',uv,2],['color',color,3]])g.setAttribute(name,new T.Float32BufferAttribute(data,n))
   g.computeVertexNormals();walls=new T.Mesh(g,light?night:day);walls.receiveShadow=true;scene.add(walls)
  }
 }
 for(let m of [day,night]){m.vertexColors=true;m.side=T.DoubleSide}
 return {rebuild,night(b){light=b;if(walls)walls.material=b?night:day}}
}
function traffic(scene,geo,mat,exclusion,pavement){
 const cars=[],skin=[0x925739,0xc38457,0xe1aa7e,0x78402c],coats=[0x902f32,0xebac36,0x116268,0x3b5773,0xf4e6ce,0x673963,0x22658b]
 function pool(g,m,n){
  const mesh=new T.InstancedMesh(g,m,n);mesh.count=0;mesh.frustumCulled=false;scene.add(mesh);return mesh
 }
 for(let k=12;k<=21;k++)cars.push(pool(geo[k],mat,320))
 cars.forEach(m=>m.name="Tráfico de barrio")
 const people=pool(new T.SphereGeometry(1,8,6),new T.MeshStandardMaterial(),4600)
 people.name="Peatones de barrio"
 const shade=pool(new T.CircleGeometry(1,10),new T.MeshBasicMaterial({color:0x1c1720,transparent:true,opacity:.32,depthWrite:false,side:T.DoubleSide}),700)
 const root=new T.Object3D(),part=new T.Object3D(),matrix=new T.Matrix4(),color=new T.Color(),up=new V(0,1,0),xAxis=new V(1,0,0),zAxis=new V(0,0,1)
 const turn=new T.Quaternion(),blender=new T.Quaternion().setFromAxisAngle(xAxis,-Math.PI/2)
 function add(mesh,x,y,z,w,h,d,col,angle=0){
  if(mesh.count>=mesh.instanceMatrix.count)return
  part.position.set(x,y,z);part.scale.set(w,h,d);part.rotation.set(0,0,angle)
  if(mesh===shade)part.rotation.x=-Math.PI/2
  part.updateMatrix();mesh.setMatrixAt(mesh.count,matrix.multiplyMatrices(root.matrix,part.matrix))
  if(col)mesh.setColorAt(mesh.count,color.set(col))
  mesh.count++
 }
 function walk(seed,t,scale){
  const phase=t*6.2+seed,coat=coats[seed%7],face=skin[seed%4],pants=seed%3?0x293546:0x604438
  const bounce=.029*cos(phase*2)
  root.scale.setScalar(scale);root.updateMatrix()
  add(shade,0,.025,0,.38,.22,1)
  add(people,0,1.16+bounce,0,.155,.37,.219,coat,.06)
  add(people,.025,1.601+bounce,0,.131,.169,.127,face)
  add(people,0,1.69+bounce,0,.146,.112,.14,0x302326)
  if(seed%3===0)add(people,-.16,1.2+bounce,0,.117,.235,.15,0x554032)
  for(let side of [-1,1]){
   let angle=.48*sin(phase)*side,knee=angle-.12-.69*max(0,-cos(phase)*side)
   let x=.41*sin(angle),y=.91+bounce-.41*cos(angle),z=side*.096
   add(people,x/2,.91+bounce-.205*cos(angle),z,.091,.256,.088,pants,angle)
   add(people,x+.204*sin(knee),y-.204*cos(knee),z,.074,.247,.067,pants,knee)
   add(people,x+.40*sin(knee)+.055,max(.068,y-.40*cos(knee)),z,.143,.069,.078,0x272226)
   let arm=-angle*.86,elbow=arm+.39
   let ax=.29*sin(arm),ay=1.389+bounce-.29*cos(arm)
   add(people,ax*.5,1.389+bounce-.145*cos(arm),side*.224,.074,.188,.071,coat,arm)
   add(people,ax+.143*sin(elbow),ay-.143*cos(elbow),side*.224,.059,.176,.059,coat,elbow)
   add(people,ax+.291*sin(elbow),ay-.291*cos(elbow),side*.224,.054,.081,.05,face,elbow)
  }
 }
 const all=[...cars,people,shade]
 return (roads,t,eye,opts)=>{
  for(let mesh of all)mesh.count=0
  let count=0,foot=0
  for(const road of roads){
   const {p,length,width,seed}=road
   for(let type=0;type<2;type++){
    if(type?!opts.Peatones||width>=20||foot>=245:!opts.Vehículos||width<6||count>=290)continue
    const n=max(1,round(length/(type?33:width>=10?38:71)))
    const speed=type?1.08+seed%48/100:width>=10?7+seed%5:3.6+seed%3
    for(let lane of [-1,1]){
     if(width<=6&&lane===1&&!type&&seed%3)continue
     for(let j=0;j<n;j++){
      const key=seed+j*13+(lane+1)*47
      let d=(t*speed+length*(j+((seed*31+lane*163)%997+997)%997/997)/n)%length
      if(lane<0)d=length-d
      let idx=1
      while(idx<p.length-1&&p[idx].d<d)idx++
      const a=p[idx-1],b=p[idx],l=b.d-a.d
      if(l<.01)continue
      const f=(d-a.d)/l
      root.position.lerpVectors(a,b,f)
      if(root.position.distanceToSquared(eye)>(type?330:650)**2)continue
      // Interpolate the heading through bends using the adjacent segments.
      const before=p[max(0,idx-2)],after=p[min(p.length-1,idx+1)]
      let dx=(b.x-a.x)/l,dz=(b.z-a.z)/l
      if(f<.5&&a.d>before.d){dx+=(.5-f)*((a.x-before.x)/(a.d-before.d)-dx);dz+=(.5-f)*((a.z-before.z)/(a.d-before.d)-dz)}
      if(f>.5&&after.d>b.d){dx+=(f-.5)*((after.x-b.x)/(after.d-b.d)-dx);dz+=(f-.5)*((after.z-b.z)/(after.d-b.d)-dz)}
      const yaw=atan2(-dz*lane,dx*lane),offset=type?section(width).walk:min(width*.22,3.6)
      root.position.x+=sin(yaw)*offset;root.position.z+=cos(yaw)*offset;root.position.y+=.055
      if(exclusion?.(root.position)||pavement.blocked(root.position.x,root.position.z))continue
      if(type)root.position.y+=lift(road,d)-.055
      root.quaternion.setFromAxisAngle(up,yaw)
      const fade=min(1,min(d,length-d)/(type?1.15:3.6))
      if(type){
       if(foot++>=245)break
       walk(key,t*speed/1.33,fade*(.89+key%16*.01))
      }else{
       if(count++>=290)break
       const bus=width>=10&&length>65&&key%6===0
       const mesh=cars[bus?6+(key%2):[0,1,2,3,4,4,5,8,9][key%9]]
       root.quaternion.multiply(turn.setFromAxisAngle(zAxis,atan2((b.y-a.y)*lane,l)))
       root.scale.setScalar(fade);root.updateMatrix();add(shade,0,.033,0,bus?5.65:2.47,bus?1.43:1.15,1)
       root.quaternion.multiply(blender);root.updateMatrix();mesh.setMatrixAt(mesh.count++,root.matrix)
      }
     }
    }
   }
  }
  for(let mesh of all){
   mesh.visible=mesh.count>0
   if(mesh.count){mesh.instanceMatrix.clearUpdateRanges();mesh.instanceMatrix.addUpdateRange(0,mesh.count*16);mesh.instanceMatrix.needsUpdate=true;if(mesh.instanceColor){mesh.instanceColor.clearUpdateRanges();mesh.instanceColor.addUpdateRange(0,mesh.count*3);mesh.instanceColor.needsUpdate=true}}
  }
 }
}
export function districts(scene,height,geo,mat,notice,garden,extra,exclude){
 const pavement=new Pavement(),buildings=architecture(scene,height),move=traffic(scene,geo,mat,exclude,pavement),cache=new Map()
 let last=new V(1e5,0,0),dirty=true,roads=[],before='',previous=-1
 function update(focus,eye,opts){
  const enabled=opts['Edificios y vías'],detail=enabled&&eye.distanceTo(focus)<940
  const infill=enabled&&opts['Manzanas recreadas']&&eye.distanceTo(focus)<2450
  let state=String(detail)+opts.Fachadas+opts['Paisaje urbano']+infill
  if(!extra?.dirty&&!dirty&&last.distanceTo(focus)<55&&before===state)return
  last.copy(focus);dirty=false;before=state
  let houses=[];roads=[]
  for(let id of ids){
   const dx=max(0,Math.abs(focus.x-(id%9*2000-8000))-1000),dz=max(0,Math.abs(focus.z-(floor(id/9)*2000-18000))-1000)
   if(!detail||hypot(dx,dz)>1540){cache.delete(id);continue}
   if(!cache.has(id)){
    cache.set(id,null)
    fetch('districts/'+id+'.gz').then(async r=>{
     if(!r.ok)throw Error(id)
     const a=new Uint8Array(await r.arrayBuffer())
     if(cache.has(id)){cache.set(id,decode(id,a[0]===31&&a[1]===139?gunzipSync(a).buffer:a.buffer));dirty=true}
    }).catch(()=>notice('No se pudieron cargar los detalles de la zona'))
   }
   let tile=cache.get(id)
   if(!tile)continue
   for(let h of tile.houses)if(h.p[0].distanceToSquared(focus)<385**2)houses.push(h)
   for(let road of tile.roads){
    let d=Infinity
    for(let pt of road.p)d=min(d,pt.distanceToSquared(focus))
    if(d<760**2){road.dist=d;roads.push(road)}
   }
  }
  roads.sort((a,b)=>a.dist-b.dist)
  extra?.build(focus,infill,detail,houses)
  pavement.rebuild(houses,roads)
  houses.sort((a,b)=>a.p[0].distanceToSquared(focus)-b.p[0].distanceToSquared(focus))
  garden?.fill(roads,focus,detail&&opts['Paisaje urbano'])
  buildings.rebuild(opts.Fachadas?houses.slice(0,850):[],focus)
  previous=-1
 }
 return {pavement,update,night:buildings.night,frame(t,eye,opts){
  if(previous>=0&&t-previous<.031&&t!==previous)return
  previous=t;move(roads,t,eye,opts)
 },street(point){
  let nearest=160**2,place=null
  for(let {p,width} of roads)if(width<=19)for(let i=1;i<p.length;i++){
   const a=p[i-1],b=p[i],dx=b.x-a.x,dz=b.z-a.z
   let t=Math.min(.91,Math.max(.09,((point.x-a.x)*dx+(point.z-a.z)*dz)/(dx*dx+dz*dz||1)))
   for(let sign of [1,-1]){
    let yaw=atan2(-dx,-dz)
    const pos=a.clone().lerp(b,t).add(new V(-cos(yaw)*sign*(section(width).walk),0,sin(yaw)*sign*(section(width).walk)))
    const d=(pos.x-point.x)**2+(pos.z-point.z)**2
    if(d>=nearest||pavement.blocked(pos.x,pos.z)||exclude?.(pos))continue
    nearest=d;pos.y+=1.84
    place={pos,yaw:Math.atan2(pos.x-point.x,pos.z-point.z)}
   }
  }
  return place
 }}
}
