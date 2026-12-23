import * as T from 'three'
// Quantized Blender export, metres in Y-up coordinates. Separate bark and leaf surfaces.
export function readTree(buffer){
 const bytes=new DataView(buffer)
 let k=0
 function read(signed=false){
  const n=signed?bytes.getInt16(k,true):bytes.getUint16(k,true)
  k+=2;return n
 }
 function mesh(){
  const n=read(),f=read(),p=[],uv=[],idx=[]
  for(let j=0;j<n;j++){
   p.push(read(true)/1000,read(true)/1000,read(true)/1000)
   uv.push(read()/8192,read()/8192)
  }
  for(let j=0;j<3*f;j++){
   const i=read()
   if(i>=n)throw Error('Tree index')
   idx.push(i)
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(p,3))
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  g.setIndex(idx);g.computeVertexNormals();return g
 }
 const pair=[mesh(),mesh()]
 if(k!==buffer.byteLength)throw Error('Extra tree data')
 return pair
}
export function plantModels(pool,maps,get,ready){
 const bark=new T.MeshStandardMaterial({map:maps.bark,bumpMap:maps.bark,bumpScale:.033,roughness:.96,side:T.DoubleSide})
 const leaf=new T.MeshLambertMaterial({map:maps.sprays,alphaTest:.26,side:T.DoubleSide})
 const models=[]
 Promise.all([0,1,2].map(i=>get('tree'+i+'.gz').then(readTree))).then(pairs=>{
  for(const [stem,spray] of pairs){
   const trunk=pool(stem,130,bark),canopy=pool(spray,130,leaf)
   for(const m of [trunk,canopy]){m.castShadow=true;m.userData.botanical=true}
   models.push([trunk,canopy])
  }
  ready()
 }).catch(()=>console.warn('Using distant vegetation'))
 return models
}
export function blades(){
 const p=[],rgb=[]
 for(let i=0;i<44;i++){
  const a=i*2.39996,r=.32*Math.sqrt(i/44),x=r*Math.cos(a),z=r*Math.sin(a)
  const w=.008+.005*Math.sin(i*9),h=.13+.063*Math.sin(i*16),u=w*Math.cos(6*a),v=w*Math.sin(6*a)
  p.push(x-u,0,z-v,x+u,0,z+v,x+.32*x+.035,h,z+.3*z)
  rgb.push(.045,.093,.013,.054,.108,.016,.41+.1*Math.cos(a),.59,.105)
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(p,3))
 g.setAttribute('color',new T.Float32BufferAttribute(rgb,3));g.computeVertexNormals()
 return g
}

// Add sprays to the foliage baked into landmark GLBs. Use a spatial grid
// so that dense tessellation doesn't produce disproportionate leaf counts.
export function plantedEdges(scene,geom,map){
 const p=geom.attributes.position
 const cells=new Map(),points=[],uv=[],idx=[],colors=[]
 for(let i=0;i<p.count;i++){
  const x=p.getX(i),y=p.getY(i),z=p.getZ(i)
  const k=[x,y,z].map(v=>Math.floor(v/.48)).join('/')
  if(!cells.has(k))cells.set(k,[x,y,z])
 }
 let j=0
 for(const [x,y,z] of cells.values()){
  const a=j*2.39996,r=.31+.1*Math.cos(j*13.18),tile=j%2?0:3
  const dx=Math.cos(a)*r,dz=Math.sin(a)*r
  const b=points.length/3
  points.push(x-dx,y-.17,z-dz,x+dx,y-.17,z+dz,x+dx-dz,y+.53,z+dz+dx,x-dx-dz,y+.53,z-dz+dx)
  for(const [u,v] of [[0,0],[1,0],[1,1],[0,1]]){
   uv.push((tile%2+.005+.99*u)*.5,(Math.floor(tile/2)+.005+.99*v)*.5)
   colors.push(.41+.22*v,.55+.21*v,.29+.18*v)
  }
  idx.push(b,b+1,b+2,b,b+2,b+3)
  if(++j===14000)break
 }
 const g=new T.BufferGeometry()
 g.setIndex(idx)
 for(const [name,list,n] of [['position',points,3],['uv',uv,2],['color',colors,3]])g.setAttribute(name,new T.Float32BufferAttribute(list,n))
 g.computeVertexNormals()
 const m=new T.MeshLambertMaterial({map,vertexColors:true,side:T.DoubleSide,alphaTest:.28})
 const o=new T.Mesh(g,m)
 o.userData.part=true;o.castShadow=o.receiveShadow=true
 scene.add(o)
}
