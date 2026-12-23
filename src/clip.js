// Clip in object space before perspective division. Preserve the UVs and
// vertex colors where a triangle crosses the camera's near plane.
export class NearPlane{
 constructor(){this.positions=[];this.colors=[];this.texcoords=[]}
 add(g,a,b,c,w0,w1,w2,near){
  const {position:p,color,uv}=g.attributes
  const indices=[a,b,c],dist=[w0-near,w1-near,w2-near]
  const poly=[]
  for(let i=0;i<3;i++){
   const j=(i+1)%3
   if(dist[i]>=0)poly.push([indices[i],indices[i],0])
   if((dist[i]<0)!==(dist[j]<0))poly.push([indices[i],indices[j],dist[i]/(dist[i]-dist[j])])
  }
  for(let k=2;k<poly.length;k++)for(let [i,j,t] of [poly[0],poly[k-1],poly[k]]){
   const h=1-t
   this.positions.push(p.getX(i)*h+p.getX(j)*t,p.getY(i)*h+p.getY(j)*t,p.getZ(i)*h+p.getZ(j)*t)
   if(color)this.colors.push(color.getX(i)*h+color.getX(j)*t,color.getY(i)*h+color.getY(j)*t,color.getZ(i)*h+color.getZ(j)*t)
   if(uv)this.texcoords.push(uv.getX(i)*h+uv.getX(j)*t,uv.getY(i)*h+uv.getY(j)*t)
  }
 }
 geometry(){
  const attributes={position:{array:this.positions,count:this.positions.length/3}}
  if(this.colors.length)attributes.color={array:this.colors}
  if(this.texcoords.length)attributes.uv={array:this.texcoords}
  return {attributes}
 }
}
