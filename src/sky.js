import * as T from 'three'
// Panoramic cloud bank derived from the same noise field for both renderers.
export function atmosphere(renderer,world,cloud){
 const canvas=document.createElement('canvas'),w=2048,h=512
 canvas.width=w;canvas.height=h
 const ctx=canvas.getContext('2d'),tex=new T.CanvasTexture(canvas)
 tex.colorSpace=T.SRGBColorSpace;tex.wrapS=T.RepeatWrapping
 let stamp='',mode=0
 function bake(){
  let key=cloud.version+'-'+mode
  if(key===stamp)return
  stamp=key
  const buffer=ctx.createImageData(w,h),out=buffer.data
  const {data,width:n}=cloud.image
  const [top,base,white]=[
   [[54,136,198],[224,234,226],[255,250,236]],
   [[80,95,157],[255,183,121],[255,213,171]],
   [[6,14,36],[48,68,91],[77,93,127]]
  ][mode]
  for(let j=0;j<h;j++)for(let i=0;i<w;i++){
   let y=j/h,x=i/w,level=Math.min(1,y*1.36)
   const noise=(u,v)=>data[((Math.floor(v*n)%n)*n+Math.floor(u*n)%n)*4]/255
   const p=noise(x*3,y*.84)*.86+noise(x*12,y*2.38)*.14
   const alpha=Math.min(1,Math.max(0,(p-.41)*2.9))*Math.min(1,level*2.8)*Math.min(1,(1-level)*4)
   let k=(i+w*j)*4
   const sun=Math.exp(-((x-.61)**2*970+(y-.55)**2*51))
   for(let c=0;c<3;c++){
    const col=top[c]+(base[c]-top[c])*level
    out[k+c]=col+(white[c]*(.78+.22*p)-col)*alpha+(mode<2?sun*(mode?83:61):0)
   }
   if(mode===2&&j<h*.53&&((Math.imul(i*17+j*w,1367131991)>>>0)%3467===0))out[k]=out[k+1]=out[k+2]=199
   out[k+3]=255
  }
  ctx.putImageData(buffer,0,0);tex.needsUpdate=true
 }
 function placement(cam){
  const direction=cam.getWorldDirection(new T.Vector3())
  const center=.5+Math.atan2(direction.x,-direction.z)/(2*Math.PI)
  const angle=T.MathUtils.degToRad(cam.fov),span=Math.min(.49,angle*cam.aspect/(2*Math.PI))
  return [center-span/2,.735-Math.asin(direction.y)/1.72-angle/3.44,span,angle/1.72]
 }
 if(renderer.soft)renderer.sky=(cam,c,width,height,pixels)=>{
  bake()
  const [u,v,s,t]=placement(cam)
  const horizon=Math.min(height,Math.max(0,Math.ceil((1-v)*height/t)))
  pixels.fill(mode===2?0xff5b4430:mode===1?0xff79b7ff:0xffe2eae0)
  if(!horizon)return
  const sw=width/s,sh=height/t
  c.fillStyle=mode===2?'#060e24':mode===1?'#505f9d':'#3688c6';c.fillRect(0,0,width,horizon)
  for(let i=-1;i<=1;i++)c.drawImage(canvas,(i-u)*sw,-v*sh,sw,sh)
  pixels.set(new Uint32Array(c.getImageData(0,0,width,horizon).data.buffer))
 }
 return {time(i){mode=i},apply(cam){
  if(renderer.soft)return
  bake()
  const [u,v,s,t]=placement(cam)
  tex.offset.set(u,1-v-t);tex.repeat.set(s,t);world.background=tex
 }}
}
