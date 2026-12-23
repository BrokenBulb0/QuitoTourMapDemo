import {intersections,section,lift} from './sidewalk.js'
// Footprints are indexed locally. A single walk step is split into small
// distances, allowing the camera to slide parallel to a wall on contact.
export function inside(x,z,points){
 let hit=false
 for(let i=0,j=points.length-1;i<points.length;j=i++){
  const a=points[i],b=points[j]
  if((a.z>z)!==(b.z>z)&&x<(b.x-a.x)*(z-a.z)/(b.z-a.z)+a.x)hit=!hit
 }
 return hit
}
export class Pavement {
 cells=new Map()
 rebuild(houses,roads){
  this.cells.clear()
  const add=(x0,z0,x1,z1,o)=>{
   for(let x=Math.floor(x0/12);x<=Math.floor(x1/12);x++)for(let z=Math.floor(z0/12);z<=Math.floor(z1/12);z++){
    let k=x*8192+z
    if(!this.cells.has(k))this.cells.set(k,[])
    this.cells.get(k).push(o)
   }
  }
  for(let {p} of houses){
   let x0=Infinity,x1=-Infinity,z0=Infinity,z1=-Infinity
   for(let a of p){x0=Math.min(x0,a.x);z0=Math.min(z0,a.z);x1=Math.max(x1,a.x);z1=Math.max(z1,a.z)}
   if(x1-x0<700&&z1-z0<700)add(x0-.35,z0-.35,x1+.35,z1+.35,{p})
  }
  intersections(roads)
  for(let road of roads){
   const {p,width,dist}=road
   if(dist>200**2)continue
   const {inner,outer}=section(width),r=width>19?width/2:outer
   for(let i=1;i<p.length;i++){
    let a=p[i-1],b=p[i]
    add(Math.min(a.x,b.x)-r,Math.min(a.z,b.z)-r,Math.max(a.x,b.x)+r,Math.max(a.z,b.z)+r,{a,b,r,inner,road})
   }
  }
 }
 cell(x,z){return this.cells.get(Math.floor(x/12)*8192+Math.floor(z/12))||[]}
 blocked(x,z){
  if(Math.abs(x)>8997||Math.abs(z)>18997)return true
  for(let {p} of this.cell(x,z))if(p&&inside(x,z,p))return true
  return false
 }
 surface(x,z,ground){
  let h=ground
  for(let {a,b,r,inner,road} of this.cell(x,z)){
   if(!a)continue
   const dx=b.x-a.x,dz=b.z-a.z
   let t=Math.min(1,Math.max(0,((x-a.x)*dx+(z-a.z)*dz)/(dx*dx+dz*dz||1)))
   let d=Math.hypot(x-a.x-dx*t,z-a.z-dz*t)
   if(d<r)h=Math.max(h,a.y+(b.y-a.y)*t+(d>=inner&&road.width<=19?lift(road,(a.d||0)+Math.hypot(dx,dz)*t):0))
  }
  return h
 }
 advance(point,dx,dz,exclude){
  const steps=Math.ceil(Math.hypot(dx,dz)/.16)
  if(!steps)return
  const can=(x,z)=>{
   for(const [u,v] of [[.26,0],[-.26,0],[0,.26],[0,-.26]])if(this.blocked(x+u,z+v)||exclude?.({x:x+u,z:z+v}))return false
   return true
  }
  for(let j=0;j<steps;j++){
   if(can(point.x+dx/steps,point.z))point.x+=dx/steps
   if(can(point.x,point.z+dz/steps))point.z+=dz/steps
  }
 }
}
