import * as T from 'three'
const {min,max,hypot,abs}=Math
// Leave the existing vehicle lanes clear, extend toward the building line.
export function section(w){
 const inner=w*.5-(w>=9?1.12:w>=6?.72:.41)
 const span=w>=13?2.55:w>=9?2.15:w>=6?1.6:1.15
 return {inner,outer:inner+span,walk:inner+span*.41,furniture:inner+span-.34}
}
const key=p=>Math.round(p.x*20)+':'+Math.round(p.z*20)
export function intersections(roads){
 const nodes=new Map()
 for(const road of roads){
  if(road.dist>420**2||road.width>19)continue
  const {p}=road
  for(let i=0;i<p.length;i++){
   const k=key(p[i])
   if(!nodes.has(k))nodes.set(k,[])
   for(const q of [p[i-1],p[i+1]])if(q){
    const x=q.x-p[i].x,z=q.z-p[i].z,l=hypot(x,z)
    if(l>.1)nodes.get(k).push({x:x/l,z:z/l,w:road.width})
   }
  }
 }
 for(const road of roads){
  if(road.dist>420**2||road.width>19)continue
  const {p}=road
  road.cuts=p.map((v,i)=>{
   const links=nodes.get(key(v))
   if(links.length<3)return 0
   const q=p[i+1]||p[i-1],x=q.x-v.x,z=q.z-v.z,l=hypot(x,z)
   let trim=0
   for(const b of links){
    const s=abs(x*b.z-z*b.x)/l
    if(s>.5)trim=max(trim,section(b.w).inner/max(.79,s))
   }
   return trim
  })
 }
}
export function lift(road,d){
 if(!road.cuts)return .16
 let edge=Infinity
 for(let i=0;i<road.p.length;i++)if(road.cuts[i])edge=min(edge,abs(road.p[i].d-d)-road.cuts[i])
 return edge<0?0:.025+.135*min(1,edge/1.65)
}
export function sidewalks(scene,maps){
 const layers=[maps.paving,maps.rock,maps.warning].map((map,i)=>{
  const mat=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,map,bumpMap:map,bumpScale:i===2?.019:.011,roughness:.92,flatShading:true})
  const mesh=new T.Mesh(new T.BufferGeometry(),mat)
  mesh.visible=false;mesh.receiveShadow=true;scene.add(mesh)
  return {mesh,p:[],uv:[],colors:[],idx:[]}
 })
 function quad(layer,a,b,c,d,u,v,w,h,color){
  const g=layers[layer],k=g.p.length/3
  g.p.push(...a,...b,...c,...d)
  g.uv.push(u,v,w,v,w,h,u,h)
  for(let i=0;i<4;i++)g.colors.push(...color)
  g.idx.push(k,k+1,k+2,k,k+2,k+3)
 }
 function segment(road,j,side){
  const {p,width,cuts}=road,a=p[j-1],b=p[j],len=b.d-a.d
  const {inner,outer}=section(width),dx=(b.x-a.x)/len,dz=(b.z-a.z)/len
  const miter=(i,q)=>{
   if(!q||cuts[i])return [-dz,dx]
   const l=q.d-p[i].d
   if(abs(l)<.1)return [-dz,dx]
   const x=(q.x-p[i].x)/l,z=(q.z-p[i].z)/l,s=1+x*dx+z*dz
   return s<.88?[-dz,dx]:[-(dz+z)/s,(dx+x)/s]
  }
  const left=miter(j-1,p[j-2]),right=miter(j,p[j+1])
  const point=(d,r,h)=>{
   const t=(d-a.d)/len
   return [a.x+dx*(d-a.d)+side*r*(left[0]*(1-t)+right[0]*t),a.y+(b.y-a.y)*t+h,a.z+dz*(d-a.d)+side*r*(left[1]*(1-t)+right[1]*t)]
  }
  const steps=[a.d,b.d],warnings=[]
  for(let i=0;i<cuts.length;i++)if(cuts[i]&&abs(p[i].d-a.d)<len+14){
   for(const s of [-1,1]){
    const start=p[i].d+cuts[i]*s
    for(const offset of [0,.28,.88,1.65]){
     const d=start+s*offset
     if(d>a.d&&d<b.d)steps.push(d)
    }
    warnings.push(start+s*.58)
   }
  }
  steps.sort((a,b)=>a-b)
  const tone=road.seed%3===0?[.49,.45,.39]:[.56,.53,.48]
  for(let i=1;i<steps.length;i++){
   const u=steps[i-1],v=steps[i],mid=(u+v)*.5
   if(v-u<.004||!lift(road,mid))continue
   const h=max(.025,lift(road,u)),k=max(.025,lift(road,v))
   const A=point(u,inner,h),B=point(v,inner,k),C=point(v,outer,k),D=point(u,outer,h)
   const t=(outer-inner)/2.4
   quad(0,A,B,C,D,u/2.7,0,v/2.7,t,tone)
   quad(1,D,C,point(v,outer,-.21),point(u,outer,-.21),u,0,v,.28,[.31,.29,.25])
   const lip=inner-.145,rise=h+.009,end=k+.009
   const L=point(u,lip,rise),R=point(v,lip,end)
   quad(1,L,R,point(v,inner,end),point(u,inner,rise),u,.1,v,.28,[.61,.58,.51])
   quad(1,L,R,point(v,lip,-.08),point(u,lip,-.08),u,0,v,.25,[.36,.34,.31])
   if(warnings.some(d=>abs(mid-d)<.3)){
    const lo=inner+.09,hi=outer-.09
    quad(2,point(u,lo,h+.008),point(v,lo,k+.008),point(v,hi,k+.008),point(u,hi,h+.008),0,0,(v-u)/.6,(hi-lo)/.6,[.94,.58,.095])
   }
  }
 }
 function finish(){
  for(const layer of layers){
   const {mesh,p,colors,idx,uv}=layer
   mesh.geometry.dispose()
   const g=mesh.geometry=new T.BufferGeometry()
   mesh.visible=!!idx.length
   g.setIndex(idx)
   for(const [name,values,n] of [['position',p,3],['color',colors,3],['uv',uv,2]])g.setAttribute(name,new T.Float32BufferAttribute(values,n))
   layer.p=[];layer.colors=[];layer.idx=[];layer.uv=[]
  }
  scene.userData.revision=(scene.userData.revision||0)+1
 }
 return {segment,finish}
}
