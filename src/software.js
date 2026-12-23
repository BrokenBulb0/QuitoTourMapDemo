import {levels} from './mips.js'
import {NearPlane} from './clip.js'
import * as T from 'three'
// CPU depth buffer for devices without WebGL 2. Cache the static scene while
// the camera is still so only moving instances need to be redrawn.
export class Software {
 domElement=document.createElement('canvas')
 shadowMap={}
 soft=true
 setPixelRatio(){}
 setSize(w,h){
  this.viewport=[w,h]
  const limit=this.fast?340000:1220000
  const ratio=Math.min(this.fast?.72:1.25,Math.sqrt(limit/(w*h))),canvas=this.domElement
  this.w=canvas.width=Math.floor(w*ratio);this.h=canvas.height=Math.floor(h*ratio)
  canvas.style.width=w+'px';canvas.style.height=h+'px'
  this.ctx=canvas.getContext('2d',{alpha:false})
  this.frame=this.ctx.createImageData(this.w,this.h)
  this.pixels=new Uint32Array(this.frame.data.buffer);this.z=new Float32Array(this.pixels.length)
  this.base=this.pixels.slice();this.depth=this.z.slice();this.key=''
 }
 setAnimationLoop(fn){
  let last=-100
  const tick=t=>{requestAnimationFrame(tick);if(t-last>=50){last=t;fn(t)}}
  requestAnimationFrame(tick)
 }
 render(world,cam){
  let fast=!!(this.travelling||this.transit||this.walking)
  if(fast!==this.fast){this.fast=fast;this.setSize(...this.viewport)}
  this.near=cam.near
  world.updateMatrixWorld();cam.updateMatrixWorld()
  const vp=new T.Matrix4().multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse)
  const clip=new T.Frustum().setFromProjectionMatrix(vp)
  let fixed=[],live=[],key=String(!!(this.transit||this.travelling))+vp.elements.map(v=>v.toFixed(5)).join(',')+world.background.getHex()+world.fog.density
  world.traverse(o=>{if(o.isLOD)o.update(cam)})
  world.traverseVisible(o=>{
   if(!o.isMesh||o.count===0||(!o.isInstancedMesh&&!clip.intersectsObject(o)))return
   if(o.isInstancedMesh&&!o.userData.fixed)live.push(o)
   else{fixed.push(o);key+=':'+o.id+'-'+o.material.id+'-'+(o.instanceMatrix?.version||0)}
  })
  const obj=new T.Matrix4(),m=new T.Matrix4(),v=new T.Vector3(),color=new T.Color()
  const draw=o=>{
   if(this.fast&&o.userData.part&&o.parent?.children[0]?.userData.proxy)return
   if(this.fast&&o.userData.proxy){this.mesh(o.userData.proxy,m.multiplyMatrices(vp,o.matrixWorld).elements,o.material.color);return}
   if(!o.isInstancedMesh){this.mesh(o,m.multiplyMatrices(vp,o.matrixWorld).elements,o.material.color);return}
   for(let i=0;i<o.count;i++){
    o.getMatrixAt(i,obj);v.setFromMatrixPosition(obj)
    if(o.userData.botanical&&!clip.intersectsSphere(new T.Sphere(v,14)))continue
    if(o.userData.fixed&&o.count>2000&&!clip.containsPoint(v)&&v.distanceToSquared(cam.position)>170**2)continue
    if(!o.userData.fixed){
     let d2=v.distanceToSquared(cam.position)
     if(d2>360**2||d2>20**2&&!clip.containsPoint(v))continue
     if(d2>35**2){
      v.project(cam)
      const sx=Math.floor((v.x+1)*this.w*.5),sy=Math.floor((1-v.y)*this.h*.5)
      if(this.z[sy*this.w+sx]>1/(Math.sqrt(d2)*.72-6))continue
     }
    }
    if(o.instanceColor)o.getColorAt(i,color);else color.copy(o.material.color)
    this.mesh(o,m.multiplyMatrices(vp,obj).elements,color)
   }
  }
  key+=world.userData.revision||0
  if(this.key!==key){
   this.key=key;this.z.fill(0)
   let bg=world.background.clone().convertLinearToSRGB()
   this.bg=[bg.r*255,bg.g*255,bg.b*255];this.fog=world.fog.density
   this.level=bg.b<.4?.34:bg.g<.84?.84:1
   if(this.sky)this.sky(cam,this.ctx,this.w,this.h,this.pixels)
   else for(let y=0;y<this.h;y++){
    let t=y/this.h
    this.pixels.fill(rgb(this.bg[0]*(.77+.42*t),this.bg[1]*(.88+.26*t),this.bg[2]*(1+.08*t)),y*this.w,(y+1)*this.w)
   }
   for(let o of fixed)if(!o.userData.light&&(!this.transit||!o.isInstancedMesh||o.count<4000))draw(o)
   if(this.level<.5)for(let o of fixed)if(o.userData.light)draw(o)
   // Short-range ambient occlusion anchored to the static depth buffer.
   const w=this.w,h=this.h,z=this.z
   if(!this.fast)for(let i=8*w;i<z.length-8*w;i++){
    if(!z[i])continue
    let shade=0
    for(let shift of [-3,3,-3*w,3*w,-7,7,-7*w,7*w]){
     let q=(z[i+shift]-z[i])/z[i]
     if(q>.009&&q<.21)shade+=.063*(1-q*4)
    }
    const a=this.pixels[i],v=1-shade
    this.pixels[i]=rgb((a&255)*v,((a>>8)&255)*v,((a>>16)&255)*v)
   }
   this.base.set(this.pixels);this.depth.set(this.z)
  }else{this.pixels.set(this.base);this.z.set(this.depth)}
  if(!this.transit)for(let o of live)draw(o)
  this.ctx.putImageData(this.frame,0,0)
 }
 mesh(o,m,col,clipped=false){
  let cut=null
  const g=o.geometry,p=g.attributes.position,c=g.attributes.color,idx=g.index?.array,uv=g.attributes.uv?.array
  const count=p.count,pa=p.array,ca=c?.array,stride=p.data?.stride||3,offset=c?.offset||0,cs=c?.data?.stride||3,mul=c?.normalized?1/255:1
  if(!this.xyz||this.xyz.length<count*3)this.xyz=new Float32Array(count*3)
  const xyz=this.xyz,W=this.w,H=this.h,buffer=this.pixels,depth=this.z
  for(let j=0,k=0;j<count;j++,k+=stride){
   let x=pa[k],y=pa[k+1],z=pa[k+2],iz=1/(m[3]*x+m[7]*y+m[11]*z+m[15])
   xyz[j*3]=(1+iz*(m[0]*x+m[4]*y+m[8]*z+m[12]))*.5*W
   xyz[j*3+1]=(1-iz*(m[1]*x+m[5]*y+m[9]*z+m[13]))*.5*H
   xyz[j*3+2]=iz
  }
  const map=o.material.map,img=map?.image
  if(img&&!img.data&&!map.userData.bytes)map.userData.bytes=img.getContext('2d').getImageData(0,0,img.width,img.height).data
  const pixels=img?.data||map?.userData.bytes
  const pyramid=pixels&&uv?levels(pixels,img.width,img.height):null
  const bg=this.bg,far=this.fog/2.1
  for(let i=0,n=idx?idx.length:count;i<n;i+=3){
   let a=idx?idx[i]:i,b=idx?idx[i+1]:i+1,d=idx?idx[i+2]:i+2
   let A=a*3,B=b*3,D=d*3,ia=xyz[A+2],ib=xyz[B+2],id=xyz[D+2]
   if(ia<=0&&ib<=0&&id<=0)continue
   const limit=1/this.near
   if(!clipped&&(ia<=0||ib<=0||id<=0||ia>limit||ib>limit||id>limit)){
    if((ia>0&&ia<=limit)||(ib>0&&ib<=limit)||(id>0&&id<=limit)){
     cut??=new NearPlane()
     cut.add(g,a,b,d,1/ia,1/ib,1/id,this.near)
    }
    continue
   }
   if(Math.max(ia,ib,id)<far)continue
   let x=xyz[A],y=xyz[A+1],bx=xyz[B],by=xyz[B+1],dx=xyz[D],dy=xyz[D+1]
   let l=Math.max(0,Math.ceil(Math.min(x,bx,dx))),r=Math.min(W-1,Math.floor(Math.max(x,bx,dx)))
   if(l>r)continue
   let t=Math.max(0,Math.ceil(Math.min(y,by,dy))),s=Math.min(H-1,Math.floor(Math.max(y,by,dy)))
   if(t>s)continue
   bx-=x;by-=y;dx-=x;dy-=y
   const det=bx*dy-by*dx
   if(Math.abs(det)<.07)continue
   let tex,tw,th
   if(pyramid){
    let du=uv[b*2]-uv[a*2],dv=uv[b*2+1]-uv[a*2+1]
    let eu=uv[d*2]-uv[a*2],ev=uv[d*2+1]-uv[a*2+1]
    let footprint=Math.abs((du*ev-dv*eu)*img.width*img.height/det)
    let mip=0
    while(footprint>3.75&&mip<pyramid.length-1){footprint*=.25;mip++}
    const level=pyramid[mip];tex=level.data;tw=level.w;th=level.h
   }
   let u0=dy/det,u1=-dx/det,v0=-by/det,v1=bx/det
   let ka=a*stride,kb=b*stride,kd=d*stride
   let ex=pa[kb]-pa[ka],ey=pa[kb+1]-pa[ka+1],ez=pa[kb+2]-pa[ka+2]
   let fx=pa[kd]-pa[ka],fy=pa[kd+1]-pa[ka+1],fz=pa[kd+2]-pa[ka+2]
   let nx=ey*fz-ez*fy,ny=ez*fx-ex*fz,nz=ex*fy-ey*fx
   let light=(.41+.75*Math.max(0,(det<0?1:-1)*(.52*nx+.75*ny+.41*nz)/Math.sqrt(nx*nx+ny*ny+nz*nz+1e-14)))*this.level
   if(this.level<.5&&o.material.isMeshBasicMaterial)light=.8
   if(o.material.userData.window)light=this.level<.5?1.4:1.02
   let f=3*this.fog/(ia+ib+id),fog=1-Math.exp(-f*f)
   let coeff=(1-fog)*255*Math.sqrt(light*mul)
   let R=coeff*Math.sqrt(ca?ca[a*cs+offset]:col.r),G=coeff*Math.sqrt(ca?ca[a*cs+offset+1]:col.g),L=coeff*Math.sqrt(ca?ca[a*cs+offset+2]:col.b)
   if(this.level<.5){
    if(o.material.userData.landmark&&!o.material.userData.window){R=R*1.15+41;G=G*1.08+20;L+=5}
    else if(!o.material.isMeshBasicMaterial){R*=.57;G*=.77;L*=.99}
    if(o.userData.bulb){R=255;G=223;L=146}
   }
   let fr=fog*bg[0],fg=fog*bg[1],fb=fog*bg[2],solid=rgb(R+fr,G+fg,L+fb)
   for(let j=t;j<=s;j++){
    let u=(l-x)*u0+(j-y)*u1,v=(l-x)*v0+(j-y)*v1
    for(let k=l,q=j*W+l;k<=r;k++,q++,u+=u0,v+=v0){
     if(u<-.00001||v<-.00001||u+v>1.00001)continue
     let wa=(1-u-v)*ia,wb=u*ib,wc=v*id,z=wa+wb+wc
     if(z<=depth[q])continue
     if(o.userData.light){
      const tx=(wa*uv[a*2]+wb*uv[b*2]+wc*uv[d*2])/z-.5,ty=(wa*uv[a*2+1]+wb*uv[b*2+1]+wc*uv[d*2+1])/z-.5
      const q=buffer[k+j*W],f=Math.max(0,1-2*Math.sqrt(tx*tx+ty*ty))
      buffer[k+j*W]=rgb((q&255)+126*f,((q>>8)&255)+80*f,((q>>16)&255)+20*f);continue
     }
     if(o.material.transparent){buffer[q]=((buffer[q]&0xfefefe)>>>1)+((buffer[q]&0xfcfcfc)>>>2)|0xff000000;continue}

     if(tex&&uv){
      let tx=(wa*uv[a*2]+wb*uv[b*2]+wc*uv[d*2])/z,ty=(wa*uv[a*2+1]+wb*uv[b*2+1]+wc*uv[d*2+1])/z
      let point=4*(Math.floor((tx-Math.floor(tx))*tw)+tw*(map.flipY?th-1-Math.floor((ty-Math.floor(ty))*th):Math.floor((ty-Math.floor(ty))*th)))
      if(o.material.alphaTest&&tex[point+3]<255*o.material.alphaTest)continue
      depth[q]=z
      const warm=this.level<.5&&o.material.isMeshBasicMaterial&&tex[point]>=246&&tex[point+1]>100&&tex[point+2]<171
      if(o.material.userData.enamel&&ca&&ca[a*cs+offset+2]>.45&&ca[a*cs+offset]<.36&&ca[a*cs+offset+1]>.32){
       buffer[q]=rgb(19+tex[point]*.37+fr,27+tex[point+1]*.58+fg,34+tex[point+2]*.66+fb);continue
      }
      buffer[q]=warm?rgb(255,190,95):rgb(R*tex[point]/255+fr,G*tex[point+1]/255+fg,L*tex[point+2]/255+fb)
     }else {depth[q]=z;buffer[q]=solid}
    }
   }
  }
  if(cut?.positions.length)this.mesh({geometry:cut.geometry(),material:o.material,userData:o.userData},m,col,true)
 }
}
function rgb(r,g,b){return Math.min(255,r)|Math.min(255,g)<<8|Math.min(255,b)<<16|0xff000000}
