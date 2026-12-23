import {atmosphere} from './sky.js'
import {architecturalParts,surfaces,material,roadParts,vehicles,detailVehicle,enamel} from './materials.js'
import {trips,picker} from './routes.js'
import {neighborhoods,cover} from './neighborhoods.js'
import {landscape,finish,project} from './landscape.js'
import {Software} from './software.js'
import {districts} from './blocks.js'
import * as T from 'three'
import {OrbitControls} from 'three/addons/controls/OrbitControls.js'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {DRACOLoader} from 'three/addons/loaders/DRACOLoader.js'
import {gunzipSync} from 'fflate'
import places from './places.json' with {type:'json'}
const $=s=>document.querySelector(s),on=(id,fn)=>$('#'+id).onclick=fn,pad=n=>String(n).padStart(2,'0')
const paths={search:'M17 17l5 5M18 10a8 8 0 1 1-16 0 8 8 0 1 1 16 0',sun:'M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0M12 1v2m0 18v2M1 12h2m18 0h2M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2',layers:'M2 7l10-5 10 5-10 5zM2 12l10 5 10-5M2 17l10 5 10-5',full:'M9 3H3v6m12-6h6v6M3 15v6h6m6 0h6v-6',plus:'M4 12h16M12 4v16',minus:'M4 12h16',focus:'M12 1v5m0 12v5M1 12h5m12 0h5M20 12a8 8 0 1 1-16 0 8 8 0 1 1 16 0',walk:'M15 4a2 2 0 1 1-4 0 2 2 0 1 1 4 0M5 13l2-4 5-2 4 5 4 1M12 7l-2 8 5 2 1 5M10 15l-4 7',info:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M12 11v6m0-10v.3',play:'M6 3l14 9-14 9z',pause:'M8 4v16M16 4v16',left:'M15 6l-6 6 6 6',right:'M9 6l6 6-6 6',down:'M6 9l6 6 6-6',up:'M6 15l6-6 6 6',close:'M5 5l14 14M5 19L19 5',map:'M2 5l7-3 6 3 7-3v17l-7 3-6-3-7 3zM9 2v17M15 5v17'}
const icon=k=>'<svg viewBox="0 0 24 24">'+(k==='north'?'<path fill="#ef6436" d="M12 1L4 20l8-5z"/><path fill="currentColor" d="M12 1l8 19-8-5z"/>':'<path d="'+paths[k]+'"/>')+'</svg>'
document.querySelectorAll('i').forEach(i=>i.innerHTML=icon(i.dataset.i))
let route=null
let current=0,go=()=>{},tour=false,time=0,timer
const panel=$('#panel'),list=$('#list'),input=$('input')
function notice(t){$('#notice').textContent=t;$('#notice').className='on';clearTimeout(timer);timer=setTimeout(()=>$('#notice').className='',4200)}
function show(name,html){panel.hidden=false;panel.innerHTML='<button class="dismiss" aria-label="Cerrar">'+icon('close')+'</button><h2>'+name+'</h2>'+html;$('.dismiss').onclick=()=>panel.hidden=true}
document.addEventListener('pointerdown',e=>{if(!panel.contains(e.target))panel.hidden=true})
function play(b){tour=b;time=0;$('#tour span').textContent=b?'Pausar':'Recorrido';$('#tour i').innerHTML=icon(b?'pause':'play');$('#elapsed').style.width='0'}
function step(dir,auto=false){
 if(!route)return select(current+dir,auto)
 const index=route.ids.indexOf(current+1)+dir
 if(index===6&&auto){play(false);notice('Recorrido completo');return}
 select(route.ids[(index+6)%6]-1,auto)
}
picker(t=>{
 route=t
 if(t){select(t.ids[0]-1);play(true)}
 else{select(current);$('#search').click()}
})
on('clean',()=>{
 const hide=document.body.classList.toggle('clean')
 $('#clean').title=hide?'Mostrar controles':'Ocultar controles'
 $('#clean').setAttribute('aria-label',$('#clean').title)
})
function select(i,auto=false){
 if(!auto)play(false)
 current=(i+24)%24;let p=places[current]
 $('#title').textContent=p[0];$('#region').textContent=p[5];$('#num').textContent=pad(current+1);$('#count').textContent=pad(current+1)+' / 24'
 if(route&&!route.ids.includes(current+1))route=null
 const stops=$('#stops')
 stops.hidden=!route;stops.replaceChildren()
 if(route){
  $('#region').textContent=route.short
  $('#count').textContent=(route.ids.indexOf(current+1)+1)+' / 6'
  for(const n of route.ids){
   const dot=document.createElement('button')
   dot.title=places[n-1][0];dot.setAttribute('aria-label',dot.title);dot.classList.toggle('here',n===current+1);dot.onclick=()=>select(n-1);stops.append(dot)
  }
 }
 $('#cover img').src='art/'+pad(current+1)+'.webp';panel.hidden=true
 history.replaceState(null,'','#'+(current+1));go(current)
}
on('info',()=>{let [n,a,b,,,r]=places[current];show(n,'<p>'+r+' · Quito, Ecuador</p><p>'+a.toFixed(6)+', '+b.toFixed(6)+'</p><a target="_blank" rel="noopener" href="https://www.openstreetmap.org/?mlat='+a+'&mlon='+b+'#map=18/'+a+'/'+b+'">Ubicar en OpenStreetMap ↗</a>')})
on('credits',()=>show('Quito 3D','<p>Maqueta interpretativa de Blender. Las alturas, el movimiento y las manzanas complementarias son aproximados. Puedes ocultar las manzanas recreadas en Capas.</p><p>Cartografía © <a href="https://www.openstreetmap.org/copyright" target="_blank">OpenStreetMap y colaboradores</a> · ODbL. Relieve de <a href="https://github.com/tilezen/joerd/blob/master/docs/attribution.md" target="_blank">Mapzen Terrain</a>.</p>'))
on('previous',()=>step(-1));on('next',()=>step(1));on('tour',()=>{if(!tour)select(current);play(!tour)})
on('close',()=>list.close());on('search',()=>{input.value='';input.oninput();list.showModal();input.focus()})
const norm=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'')
input.oninput=()=>{let box=$('#items');box.replaceChildren();places.forEach(([n,,,,,r],i)=>{
 if(!norm(n+' '+r).includes(norm(input.value)))return
 const b=document.createElement('button');b.innerHTML='<img alt="" src="art/'+pad(i+1)+'.webp"><span>'+n+'<small>'+r+'</small></span><i>'+icon('right')+'</i>';b.onclick=()=>{list.close();route=null;select(i)};box.append(b)
});if(!box.children.length)box.textContent='Sin resultados'}
window.addEventListener('keydown',e=>{if($('#trips').open)return;if(e.key==='Escape'&&document.body.classList.contains('clean'))$('#clean').click();if(list.open){if(e.key==='Enter')$('#items button')?.click();return}if(e.key==='/'){e.preventDefault();$('#search').click()}if(e.key==='Escape')panel.hidden=true})
on('full',()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen())
if(!document.fullscreenEnabled)$('#full').hidden=true
select(Math.min(24,Math.max(1,parseInt(location.hash.slice(1))||1))-1)
async function get(name){let r=await fetch('data/'+name);if(!r.ok)throw Error(name);if(name.endsWith('json'))return r.json();const a=new Uint8Array(await r.arrayBuffer());return a[0]===31&&a[1]===139?gunzipSync(a).buffer:a.buffer}
const V=T.Vector3,rad=Math.PI/180,clamp=T.MathUtils.clamp
const mat=new T.MeshStandardMaterial({vertexColors:true,flatShading:true,side:T.DoubleSide,roughness:1})
const world=new T.Scene(),cam=new T.PerspectiveCamera(39,1,.3,60000)
async function animateCity(init,paint){
 const raw=await get('moving.gz'),size=new Int32Array(raw),geo=[]
 let pos=4*(1+size[0])
 for(let i=1;i<=size[0];i++){
  let g=new T.BufferGeometry(),b=new T.InterleavedBuffer(new Float32Array(raw,pos,size[i]*6),6)
  g.setAttribute('position',new T.InterleavedBufferAttribute(b,3,0));g.setAttribute('color',new T.InterleavedBufferAttribute(b,3,3));if(vehicles.has(i-1))detailVehicle(g,i-1);geo.push(g);pos+=size[i]*24
 }
 init(geo)
 const groups=[],q=new T.Quaternion(),q2=q.clone(),rot=q.clone().setFromAxisAngle(new V(1,0,0),-Math.PI/2),p=new V(),s=new V(),end=new V(),m=new T.Matrix4()
 await Promise.all([1,2,6,12,13,16,20].map(async id=>{
  const buff=await get('m'+id+'.gz'),h=new Int32Array(buff),a=new Float32Array(buff,(1+h[0])*4),batches=new Map()
  for(let i=0;i<h[0];i++){let k=h[i+1];if(!batches.has(k))batches.set(k,[]);batches.get(k).push(i*510)}
  for(const [k,ids] of batches){const mesh=new T.InstancedMesh(geo[k],vehicles.has(k)?paint:mat,ids.length);mesh.frustumCulled=false;mesh.count=0;world.add(mesh);groups.push({mesh,ids,a})}
 }))
 return t=>{
  let f=t*5%50,u=f%1
  for(let {mesh,ids,a} of groups){
   mesh.count=0
   for(let o of ids){
    let i=o+Math.floor(f)*10
    if(p.fromArray(a,i).distanceToSquared(cam.position)>750**2)continue
    p.lerp(end.fromArray(a,i+10),u);q.fromArray(a,i+3).slerp(q2.fromArray(a,i+13),u).premultiply(rot);s.fromArray(a,i+7).lerp(end.fromArray(a,i+17),u)
    mesh.setMatrixAt(mesh.count++,m.compose(p,q,s))
   }
   mesh.visible=mesh.count>0;mesh.instanceMatrix.needsUpdate=true
  }
 }
}
async function start(){
 let renderer
 try{renderer=new T.WebGLRenderer({antialias:true})}
 catch{renderer=new Software();document.body.classList.add('software')}
 const grain=finish()
 const maps=surfaces(get,world,grain)
 const skyView=atmosphere(renderer,world,maps.skyline)
 const masonry=material(maps.rock,.043),stone=material(maps.rock,.029,.87)
 const asphalt=material(maps.bitumen,.013,.92),grass=material(maps.meadow,.067)
 const paint=enamel(maps.coach)
 stone.emissive.set(0xffab52);stone.emissiveIntensity=0;stone.emissiveMap=maps.rock
 stone.userData.landmark=true
 
 $('#scene').append(renderer.domElement)
 const controls=new OrbitControls(cam,renderer.domElement),target=controls.target
 controls.minDistance=3;controls.maxDistance=54000;controls.maxPolarAngle=1.54;controls.screenSpacePanning=false
 function resize(){cam.aspect=innerWidth/innerHeight;cam.fov=document.body.classList.contains("walking")?68:cam.aspect<1?56:39;cam.updateProjectionMatrix();renderer.setPixelRatio(Math.min(1.5,devicePixelRatio));renderer.setSize(innerWidth,innerHeight)}
 resize();window.onresize=resize
 const sun=new T.DirectionalLight(0xffedd2,2.25),sky=new T.HemisphereLight(0xe6f6ff,0xeac5a7,1.65)
 world.add(sun,sky,sun.target);world.background=new T.Color(0xc6dfeb);world.fog=new T.FogExp2(0xc6dfeb,.00065)
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFShadowMap;renderer.shadowMap.autoUpdate=false
 sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-155,right:155,top:155,bottom:-155,near:5,far:900});sun.shadow.camera.updateProjectionMatrix();sun.shadow.normalBias=.12;sun.shadow.bias=-.00012
 const [bounds,routes,buf]=await Promise.all(['bounds.json','routes.json','relief.gz'].map(get))
 const centers=places.map((_,i)=>new V(...bounds[i+1][0]))
 const H=new Uint16Array(buf,0,721*1521),C=new Uint8Array(buf,H.length*2)
 function height(x,z){let i=clamp((x+9000)/25,0,719.999),j=clamp((19000-z)/25,0,1519.999),k=Math.floor(i)+721*Math.floor(j),u=i%1,v=j%1;return ((H[k]*(1-u)+H[k+1]*u)*(1-v)+(H[k+721]*(1-u)+H[k+722]*u)*v)/20}
 const exclusion=centers.map((c,i)=>{
  const [w,d]=[[64,154],[88,94],[29,67],[83,53],[86,59],[47,48],[80,75],[64,71],[54,67],[23,23],[39,39],[53,49],[30,48],[42,35],[49,43],[71,35],[53,41],[57,51],[57,53],[48,24],[153,236],[109,116],[100,78],[62,49]][i]
  const r=places[i][3]*rad
  return {c,u:Math.cos(r),v:Math.sin(r),w:w/2,d:d/2}
 })
 function protectedSite(point){
  for(const {c,u,v,w,d} of exclusion){
   const x=point.x-c.x,z=point.z-c.z
   if(Math.abs(x)>160||Math.abs(z)>160)continue
   if(Math.abs(x*u-z*v)<w&&Math.abs(x*v+z*u)<d)return true
  }
  return false
 }
 const garden=landscape(world,height,maps,get,renderer.soft),extra=neighborhoods(world,height,get,notice)
 const land=material(maps.slate,.031),upland=material(maps.meadow,.11)
 const farLand=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide,map:grain})
 get('cover.gz').then(buffer=>{garden.mask(new Uint8Array(buffer));farLand.map=cover(buffer);farLand.needsUpdate=true}).catch(()=>{})
 
 for(let j=0;j<1520;j+=80)for(let i=0;i<720;i+=80){
  let tile=new T.LOD()
  tile.position.set(i*25-8000,H[(j+40)*721+i+40]/20,18000-j*25)
  for(let step of [4,1]){
   const g=new T.BufferGeometry(),v=[],c=[],idx=[],w=80/step+1
   for(let y=0;y<=80;y+=step)for(let x=0;x<=80;x+=step){
    let k=(j+y)*721+i+x,l=v.length/3
    v.push(x*25-1000,H[k]/20-tile.position.y,1000-y*25);c.push(C[3*k],C[3*k+1],C[3*k+2])
    if(x<80&&y<80)idx.push(l,l+1,l+w+1,l,l+w+1,l+w)
   }
   g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setAttribute('color',new T.Uint8BufferAttribute(c,3,true));g.setIndex(idx);g.computeVertexNormals();project(g,10)
   if(step===1)for(let k=0;k<v.length;k+=3)g.attributes.uv.setXY(k/3,(v[k]+tile.position.x)/4.1,(v[k+2]+tile.position.z)/4.1)
   if(step===4)for(let k=0;k<v.length;k+=3)g.attributes.uv.setXY(k/3,(v[k]+tile.position.x+9000)/18000,(19000-v[k+2]-tile.position.z)/38000)
   if(step===4){
    const mesh=new T.Mesh(g,farLand);mesh.receiveShadow=true;tile.addLevel(mesh,3400)
   }else{
    // Share vertex buffers across surfaces. Preserve continuous UVs at tile edges.
    const level=new T.Group(),wild=[],paved=[]
    for(let n=0;n<idx.length;n+=3){
     const a=idx[n]*3,b=idx[n+1]*3,d=idx[n+2]*3
     const green=c[a+1]+c[b+1]+c[d+1],red=c[a]+c[b]+c[d]
     const surface=green>red*1.025||v[a+1]+tile.position.y>1050?wild:paved
     surface.push(idx[n],idx[n+1],idx[n+2])
    }
    for(const [indices,mat] of [[wild,upland],[paved,land]])if(indices.length){
     const part=new T.BufferGeometry()
     for(const [name,attr] of Object.entries(g.attributes))part.setAttribute(name,attr)
     part.setIndex(indices)
     const mesh=new T.Mesh(part,mat);mesh.receiveShadow=true;level.add(mesh)
    }
    tile.addLevel(level,0)
   }
  }
  world.add(tile)
 }
 $('#progress').textContent='Cargando la arquitectura…'
 const loader=new GLTFLoader().setDRACOLoader(new DRACOLoader().setDecoderPath('./lib/').setDecoderConfig({type:'wasm'}).setWorkerLimit(2))
 let cache=new Map(),wanted=new Set(),walking=false,flight,ready=false,move=()=>{},seconds=0
 let city,night=false
 const opts={'Manzanas recreadas':true,'Paisaje urbano':true,'Fachadas':true,'Peatones':true,'Vehículos':true,'Edificios y vías':true,'Nombres':true,'Movimiento':true,'Sombras':true}
 function load(k,i){
  if(cache.has(k))return
  cache.set(k,null)
  loader.load('city/'+k+'.glb',({scene})=>{
   if(!wanted.has(k)){scene.traverse(x=>x.geometry?.dispose());cache.delete(k);return}
   if(i!=null)scene.position.copy(centers[i])
   const surfaces=[]
   scene.traverse(x=>{if(x.isMesh){
    if(k.startsWith('t')){
     const c=x.geometry.getAttribute('color')
     if(c)for(let j=0;j<c.count;j++){
      let r=c.getX(j),g=c.getY(j),b=c.getZ(j)
      if((Math.abs(r-.67)<.006&&Math.abs(g-.419)<.006&&Math.abs(b-.176)<.006)||(Math.abs(r-.25)<.006&&Math.abs(g-.29)<.006&&Math.abs(b-.29)<.006))c.setXYZ(j,.115,.135,.15)
     }
    }
    if(k.startsWith('t')){garden.tile(k,x.geometry);project(x.geometry);x.material=masonry;surfaces.push(x)}
    else{project(x.geometry,7);x.material=stone}
    x.castShadow=x.receiveShadow=true}})
   for(const x of surfaces)roadParts(scene,x,asphalt,grass)
   if(k.startsWith('h')){
    architecturalParts(scene,scene.children[0],maps,places[i][3]*rad,i)
    for(let part of scene.children)if(part.userData.part&&part.material.userData.window)part.material.emissiveIntensity=night?1.05:.27
   }
   cache.set(k,scene);world.add(scene);renderer.shadowMap.needsUpdate=true
   if(renderer.soft&&k==='h01'){
    loader.load('city/l01.glb',({scene:light})=>{
     if(cache.get(k)!==scene){light.traverse(m=>m.geometry?.dispose());return}
     const proxy=light.children[0]
     if(proxy?.isMesh){proxy.material=stone;project(proxy.geometry,7);scene.children[0].userData.proxy=proxy}
    })
   }
   if(i===current){$('#cover').style.opacity=0;$('#cover').setAttribute('aria-hidden','true')}
  },undefined,e=>{console.error(k,e);cache.delete(k);$('#cover').style.opacity=0;notice('No se pudo cargar parte del mapa')})
 }
 function stream(){
  city?.update(target,cam.position,opts);garden.refresh()
  wanted=new Set()
  let dist=cam.position.distanceTo(target)
  if(dist<4200){
   let near=centers.map((c,i)=>[i,c.distanceTo(target)]).sort((a,b)=>a[1]-b[1])
   for(let [i,d] of near)if(d<(renderer.soft?680:1450)){
    let k=(d<175&&(dist<500||i===current&&dist<740)?'h':'l')+pad(i+1);wanted.add(k);load(k,i)
   }
   if(opts['Edificios y vías'])for(let id of routes.tiles){
    const dx=Math.abs(target.x-((id%9)*2000-8000)),dz=Math.abs(target.z-(Math.floor(id/9)*2000-18000))
    if(Math.hypot(Math.max(0,dx-1000),Math.max(0,dz-1000))<Math.min(2550,900+dist)){let k='t'+id;wanted.add(k);load(k)}
   }
  }else $('#cover').style.opacity=0
  for(let [k,s] of cache)if(s&&!wanted.has(k)){garden.drop(k);world.remove(s);s.traverse(x=>{x.userData.proxy?.geometry.dispose();x.geometry?.dispose();if(x.userData.part)x.material.dispose()});cache.delete(k);renderer.shadowMap.needsUpdate=true}
  sun.target.position.copy(target);sun.position.copy(target).add(new V(236,370,204))
  if(sun.target.position.distanceTo(lastShadow)>25){lastShadow.copy(target);renderer.shadowMap.needsUpdate=true}
 }
 const lastShadow=new V()
 function prepare(i,to){
  const key='h'+pad(i+1)
  wanted.add(key);load(key,i)
  if(opts['Edificios y vías'])for(const id of routes.tiles){
   let x=(id%9)*2000-8000,z=Math.floor(id/9)*2000-18000
   if(Math.abs(to.x-x)<1100&&Math.abs(to.z-z)<1100){
    wanted.add('t'+id);load('t'+id)
   }
  }
 }
 const canvas=$('#map canvas'),ctx=canvas.getContext('2d'),mini=ctx.createImageData(348,172)
 for(let y=0;y<172;y++)for(let x=0;x<348;x++){
  let k=721*Math.round(x*1520/347)+Math.round(y*720/171),l=4*(348*y+x)
  for(let j=0;j<3;j++)mini.data[l+j]=Math.sqrt(C[3*k+j]*255)*.86+24
  mini.data[l+3]=255
 }
 let baseMap
 function minimap(){
  if(!baseMap){ctx.putImageData(mini,0,0);ctx.lineWidth=1.2;ctx.strokeStyle='#ffffff88';ctx.beginPath()
  for(let path of routes.r)path.forEach(([x,z],i)=>ctx[i?'lineTo':'moveTo'](174+z*.00916,86+x*.00955))
  ctx.stroke();baseMap=ctx.getImageData(0,0,348,172)}else ctx.putImageData(baseMap,0,0)
  ctx.strokeStyle='#fff';ctx.lineWidth=4;ctx.fillStyle='#f45124';ctx.beginPath();ctx.arc(174-target.z*.00916,86+target.x*.00955,8,0,7);ctx.fill();ctx.stroke()
 }
 const pins=places.map(([name],i)=>{let b=document.createElement('button');b.className='pin';b.textContent=name;b.hidden=true;b.onclick=()=>select(i);$('#markers').append(b);return b})
 function labels(){
  let boxes=[],v=new V(),wide=cam.position.distanceTo(target)>4000
  pins.forEach((b,i)=>{
   b.hidden=true
   if(!opts.Nombres||flight||walking||(!wide&&(i===current||centers[i].distanceTo(target)>1400)))return
   v.copy(centers[i]);v.y+=bounds[i+1][2][1]+8;v.project(cam)
   if(Math.abs(v.z)>1)return
   let x=(1+v.x)*innerWidth/2,y=(1-v.y)*innerHeight/2
   if(x<80||x>innerWidth-85||y<95||y>innerHeight-55||boxes.some(([a,c])=>Math.abs(x-a)<165&&Math.abs(y-c)<35))return
   boxes.push([x,y]);b.hidden=false;b.style.left=x+'px';b.style.top=y+'px';b.style.transform='translate(-50%,-100%)'
  })
 }
 function walk(b){walking=b;document.body.classList.toggle('walking',b);cam.fov=b?68:(cam.aspect<1?56:39);controls.enabled=!b;$('#street').classList.toggle('active',b);$('#walknav').hidden=b===false;$('#card').hidden=b}
 function fly(to,offset){
  walk(false)
  flight={a:target.clone(),b:cam.position.clone().sub(target),to,offset,t:0}
  if(!ready||window.matchMedia?.('(prefers-reduced-motion: reduce)').matches){target.copy(to);cam.position.copy(to).add(offset);controls.update();flight=null;ready=true;stream()}
 }
 go=i=>{
  document.body.classList.remove('free')
  const angle=(places[i][3]+30)*rad,r=places[i][4]*(i===17?1.12:1)*(cam.aspect<1?Math.max(1.35,.77/cam.aspect):1),to=centers[i].clone()
  to.y+=bounds[i+1][2][1]*(cam.aspect<1?.13:i===17?.49:.36)
  if(!i)to.add(new V(-17,0,21))
  prepare(i,to)
  fly(to,new V().setFromSphericalCoords(r,(i===11?38:63)*rad,angle))
 }
 go(current)
 animateCity(geo=>{city=districts(world,height,geo,paint,notice,garden,extra,protectedSite);city.night(night);stream()},paint).then(f=>move=f).catch(()=>notice('Animaciones no disponibles'))
 controls.addEventListener('start',()=>{flight=null;play(false)})
 on('home',()=>select(current))
 on('map',()=>{if(document.body.classList.contains('free')&&cam.position.distanceTo(target)>4200)return select(current);document.body.classList.add('free');notice('Toca una zona del mapa para explorar sus calles');play(false);fly(new V(0,1000,0),cam.aspect>1?new V(9000,Math.max(30000,31000/cam.aspect),0):new V(0,Math.max(38000,18500/cam.aspect),8500))})
 for(let [name,factor] of [['plus',.66],['minus',1.52],['north',1]])on(name,()=>{
  play(false);let off=cam.position.clone().sub(target).multiplyScalar(factor)
  if(name==='north')off.applyAxisAngle(new V(0,1,0),-Math.atan2(off.x,off.z))
  fly(target.clone(),off)
 })
 let yaw=0,pitch=0,keys={},drag,pace=0,walkingFloor
 on('street',()=>{
  if(walking){fly(target.clone(),new V(56,95,83));return}
  play(false);flight=null;walk(true)
  const spot=city?.street(target)
  if(!spot&&target.distanceTo(centers[current])>300){walk(false);notice('Acércate a una calle para caminar');return}
  walkingFloor=null
  if(spot){yaw=spot.yaw;pitch=clamp(Math.atan2(target.y-spot.pos.y,Math.max(18,Math.hypot(spot.pos.x-target.x,spot.pos.z-target.z))),-.05,.47);cam.position.copy(spot.pos)}else{
  yaw=(places[current][3])*rad;pitch=.18
  cam.position.copy(centers[current]).add(new V(Math.sin(yaw),0,Math.cos(yaw)).multiplyScalar(places[current][4]*.39))
  }
  if(!window.matchMedia?.('(pointer: coarse)').matches)notice('WASD o flechas para caminar · Mayús para acelerar')
 })
 const view=renderer.domElement
 controls.addEventListener('start',()=>renderer.travelling=true)
 controls.addEventListener('end',()=>renderer.travelling=false)
 const ray=new T.Raycaster()
 function explore(e){
  if(walking)return
  ray.setFromCamera({x:e.clientX/innerWidth*2-1,y:1-e.clientY/innerHeight*2},cam)
  let d=ray.ray.direction
  if(d.y>-.055)return
  let pos=new V(),lo=0,hi=60000
  for(let i=0;i<21;i++){
   let t=(lo+hi)/2;ray.ray.at(t,pos)
   if(pos.y>height(pos.x,pos.z))lo=t
   else hi=t
  }
  if(Math.abs(pos.x)>9000||Math.abs(pos.z)>19000)return
  document.body.classList.add('free');play(false);fly(pos,new V(65,88,95))
 }
 view.ondblclick=explore
 view.onclick=e=>{if(cam.position.distanceTo(target)>4200&&!flight)explore(e)}
 view.onpointerdown=e=>{if(walking){drag=e.pointerId;view.setPointerCapture(drag)}}
 view.onpointermove=e=>{if(walking&&drag===e.pointerId){yaw-=e.movementX*.004;pitch=clamp(pitch-e.movementY*.004,-1.3,1.3)}}
 view.onlostpointercapture=()=>drag=null
 window.onkeydown=e=>{if(!document.querySelector('dialog[open]')){keys[e.key.toLowerCase()]=1;if(e.key==='Escape'&&walking)select(current)}}
 window.onkeyup=e=>keys[e.key.toLowerCase()]=0;window.onblur=()=>keys={}
 for(let [n,k] of [['forward','w'],['back','s']]){
  let b=$('#'+n);b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);keys[k]=1};b.onlostpointercapture=()=>keys[k]=0
 }
 on('leave',()=>$('#street').click())
 on('layers',()=>{
  show('Capas',Object.keys(opts).map(k=>'<label>'+k+'<input type="checkbox" '+(opts[k]?'checked':'')+'></label>').join(''))
  if(renderer.soft)panel.querySelectorAll('label')[8].hidden=true
  panel.querySelectorAll('input').forEach((el,i)=>el.onchange=()=>{opts[Object.keys(opts)[i]]=el.checked;sun.castShadow=opts.Sombras;renderer.shadowMap.needsUpdate=true;stream()})
 })
 let haze=1
 on('light',()=>{
  show('Luz y clima','<button>Día</button><button>Ocaso</button><button>Noche</button><label>Neblina<input type="checkbox" '+(haze>1?'checked':'')+'></label>')
  for(let b of panel.querySelectorAll('button:not(.dismiss)'))b.classList.toggle('active',b.textContent===$('#light span').textContent)
  panel.querySelector('input').onchange=e=>haze=e.target.checked?3:1
  panel.querySelectorAll('button:not(.dismiss)').forEach((b,i)=>b.onclick=()=>{
   night=i===2;garden.light(night);city?.night(night)
   cache.get('h01')?.traverse(o=>{if(o.material?.userData.window)o.material.emissiveIntensity=[.27,.5,1.05][i]})
   stone.emissiveIntensity=[0,.026,.082][i]
   document.body.classList.toggle('night',night)
   $('#light i').innerHTML=i===2?'<svg viewBox="0 0 24 24"><path d="M21 14A9.5 9.5 0 0 1 10 3a9.5 9.5 0 1 0 11 11Z"/></svg>':icon('sun')
   sun.intensity=[2.25,1.75,.44][i];sky.intensity=[1.65,1,.45][i];sky.color.set([0xe6f6ff,0xffc3a2,0x789eea][i]);sun.color.set([0xffedd2,0xff9958,0x91afff][i])
   skyView.time(i);world.fog.color.set([0xc6dfeb,0xffc29e,0x12233c][i]);if(renderer.soft)world.background.copy(world.fog.color);$('#light span').textContent=b.textContent;panel.hidden=true
  })
 })
 let last=performance.now(),check=-1
 renderer.setAnimationLoop(now=>{
  const dt=clamp((now-last)/1000,0,renderer.soft?.3:.1);last=now
  if(tour&&!document.querySelector('dialog[open]')&&panel.hidden){
   if(!flight&&(cache.get('h'+pad(current+1))||!cache.has('h'+pad(current+1))))time+=dt;$('#elapsed').style.width=time*100/9+'%'
   if(time>=9){time=0;step(1,true)}
   if(!flight&&!renderer.soft&&!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches)cam.position.sub(target).applyAxisAngle(new V(0,1,0),dt*.087).add(target)
  }
  if(flight){
   let f=flight,u=Math.min(1,f.t+=dt*(renderer.soft?1.18:.65)),v=u*u*(3-2*u)
   target.lerpVectors(f.a,f.to,v)
   cam.position.lerpVectors(f.b,f.offset,v).add(target);cam.position.y+=Math.sin(Math.PI*v)*Math.min(3200,f.a.distanceTo(f.to)*.4+Math.min(250,f.b.distanceTo(f.offset)*.22))
   if(u===1){flight=null;stream()}
  }
  let moving=false
  if(walking){
   let dz=((keys.w||keys.arrowup||0)-(keys.s||keys.arrowdown||0))*dt*6,dx=((keys.d||keys.arrowright||0)-(keys.a||keys.arrowleft||0))*dt*6
   const p=cam.position,magnitude=Math.hypot(dx,dz)
   moving=!!(magnitude||drag!=null)
   let stride=(keys.shift?4.25:1.9)*dt
   if(magnitude&&city){
    dx*=stride/magnitude;dz*=stride/magnitude
    const oldX=p.x,oldZ=p.z
    city.pavement.advance(p,dx*Math.cos(yaw)-dz*Math.sin(yaw),-dz*Math.cos(yaw)-dx*Math.sin(yaw),protectedSite)
    pace+=Math.hypot(p.x-oldX,p.z-oldZ)
   }
   const ground=height(p.x,p.z),road=city?.pavement.surface(p.x,p.z,ground)??ground
   const wantedY=Math.max(ground+.75,road)+1.69
   walkingFloor=walkingFloor==null?wantedY:T.MathUtils.damp(walkingFloor,wantedY,12,dt)
   p.y=walkingFloor+(magnitude&&!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches?.027*Math.sin(pace*8):0)
   target.setFromSphericalCoords(5,Math.PI/2-pitch,yaw+Math.PI).add(p);cam.lookAt(target)
  }else{
   controls.update()
   if(!flight){let p=cam.position;p.y=Math.max(p.y,height(p.x,p.z)+2);cam.lookAt(target)}
  }
  const dist=cam.position.distanceTo(target)
  cam.near=clamp(dist*.001,.12,20);cam.updateProjectionMatrix();world.fog.density=haze/Math.max(850,dist*3.45)
  if(now-check>350){if(!flight)stream();minimap();check=now}
  if(opts.Movimiento)seconds+=dt
  move(seconds);city?.frame(seconds,cam.position,opts)
  $('#north').style.transform='rotate('+(walking?yaw:controls.getAzimuthalAngle())+'rad)'
  renderer.walking=moving;renderer.transit=!!flight
  skyView.apply(cam);renderer.render(world,cam);labels()
 })
}
start().catch(err=>{
 console.error(err)
 $('#progress').textContent='Vista de imágenes · 3D no disponible'
 for(let k of ['nav','map','layers','light','tour'])$('#'+k).hidden=true
})
