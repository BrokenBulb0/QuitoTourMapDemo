// CPU texture pyramids for distant geometry. Generated once per source.
const cache=new WeakMap()
export function levels(data,w,h){
 let found=cache.get(data)
 if(found)return found
 const result=[{data,w,h}]
 while(w>=4&&h>=4&&w%2===0&&h%2===0){
  const next=new Uint8Array(w*h)
  let out=0
  for(let j=0;j<h;j+=2)for(let i=0;i<w;i+=2){
   let k=4*(j*w+i),t=k+w*4
   for(let c=0;c<4;c++)next[out++]=(data[k+c]+data[k+c+4]+data[t+c]+data[t+c+4]+2)>>2
  }
  data=next;w/=2;h/=2;result.push({data,w,h})
 }
 cache.set(result[0].data,result)
 return result
}
