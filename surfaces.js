// Deterministic, seamless maps baked once during the Pages build.
import fs from 'node:fs'
import {gzipSync} from 'node:zlib'
const {sin,cos,floor,abs,max,min,round,sqrt,PI,exp}=Math
let seed=13278
function random(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
function grid(w,h=w){
 const a=Float32Array.from({length:w*h},()=>random()-.5)
 return (u,v)=>{
  let x=u*w,y=v*h,i=floor(x),j=floor(y)
  x-=i;y-=j;x*=x*(3-2*x);y*=y*(3-2*y)
  i=(i%w+w)%w;j=(j%h+h)%h
  const k=(i+1)%w,l=(j+1)%h
  return (a[i+j*w]*(1-x)+a[k+j*w]*x)*(1-y)+(a[i+l*w]*(1-x)+a[k+l*w]*x)*y
 }
}
const wide=grid(6),cloud=grid(15),mid=grid(52),fine=grid(183),rings=grid(44,5),flute=grid(116,14)
function save(name,n,base,overlay){
 const bytes=new Uint8ClampedArray(n*n*4)
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){
  const u=x/n,v=y/n,k=4*(x+n*y)
  const rgb=base(u,v,wide(u,v),cloud(u,v),mid(u,v),fine(u,v),random()-.5)
  for(let i=0;i<3;i++)bytes[k+i]=round(rgb[i]/4)*4
  bytes[k+3]=255
 }
 function dab(cx,cy,len,w,angle,r,g,b,blend){
  const dx=cos(angle),dy=sin(angle)
  let ex=Math.ceil(abs(dx)*len+abs(dy)*w),ey=Math.ceil(abs(dy)*len+abs(dx)*w)
  for(let y=-ey;y<=ey;y++)for(let x=-ex;x<=ex;x++){
   const a=(dx*x+dy*y)/len,s=(-dy*x+dx*y)/w
   if(a*a+s*s>1)continue
   let k=4*(((round(cx)+x)&(n-1))+n*((round(cy)+y)&(n-1)))
   let alpha=blend*min(1,4*(1-a*a-s*s))
   bytes[k]+=alpha*(r-bytes[k]);bytes[k+1]+=alpha*(g-bytes[k+1]);bytes[k+2]+=alpha*(b-bytes[k+2])
  }
 }
 overlay?.(dab,n)
 fs.writeFileSync('dist/data/'+name+'.gz',gzipSync(bytes,{level:6}))
}
save('meadow',512,(u,v,a,b,c,d,e)=>{
 const light=183+80*a+71*b+50*c+62*d+48*e
 return [light+23*a,light+21-37*b,light-16+32*c]
},(dab,n)=>{
 for(let i=0;i<23000;i++){
  let x=random()*n,y=random()*n,m=random(),angle=1+1.8*wide(x/n,y/n)+random()
  dab(x,y,1+random()*5,.45+random()*.72,angle,75+m*182,120+m*145,46+m*142,.7)
 }
 for(let i=0;i<700;i++)dab(random()*n,random()*n,random()*1.7,1,random(),255,210,133,.72)
})
save('slate',512,(u,v,a,b,c,d,e)=>{
 const row=floor(v*14),x=u*9+.5*(row%2)+c*.015,y=v*14+d*.012
 let joint=min(abs(round(x)-x)*1.45,abs(round(y)-y))
 const cell=mid((floor(x)+.5)/9,(row+.5)/14)
 let f=205+a*29+b*24+cell*42+c*25+d*31+e*26
 if(joint<.022)f-=73
 else if(joint<.052)f+=19
 return [f+6,f+2,f-2]
})
save('rock',512,(u,v,a,b,c,d,e)=>{
 const l=225+a*21+b*25+c*21+d*30+e*26
 return [l+6,l+2,l-8+12*c]
})
save('bitumen',512,(u,v,a,b,c,d,e)=>{
 const q=192+19*a+28*b+28*c+39*d+78*e
 return [q,q+4,q+8]
},(dab,n)=>{
 for(let i=0;i<4700;i++){
  let col=random()<.42?86:248
  dab(random()*n,random()*n,1.45,.86,random()*PI,col,col,col,.5)
 }
 for(let j=0;j<6;j++){
  let x=random()*n,y=random()*n,a=random()*6
  for(let i=0;i<29;i++){
   a+=(random()-.5)*1.36
   dab(x,y,3.6,.92,a,65,60,58,.7);x+=cos(a)*4;y+=sin(a)*4
  }
 }
})
save('bark',256,(u,v,a,b,c,d,e)=>{
 const x=u+.052*a+.017*b+.008*c
 let r=rings(x,v),f=183+r*91+flute(x,v)*70+39*e+20*c
 if(r<-.26)f-=47
 return [f+8,f,f-7]
})
save('leaves',512,(u,v,a,b,c,d,e)=>{
 let f=116+69*a+57*b+68*c+48*d
 return [f,f+6,f-20]
},(dab,n)=>{
 for(let i=0;i<19000;i++){
  let x=random()*n,y=random()*n,a=random()*PI,l=2+random()*6,w=l*(.29+random()*.3),u=x/n,v=y/n
  const q=164+81*wide(u,v)+62*cloud(u,v)+57*mid(u,v)+100*(random()-.5)
  dab(x+1,y-2,l,w,a,38,52,29,.68)
  dab(x,y,l,w,a,q+12,q+21,q-15,.96)
  dab(x,y,l*.84,.48,a,q+44,q+53,q+17,.76)
 }
})
save('coach',256,(u,v,a,b,c,d,e)=>{
 // Four horizontal strips for enamel, windows, tyres and brushed metal.
 const band=floor(v*4),h=v*4-band
 let t=201+h*49+e*6
 if(!band){t-=52*exp(-h*8)+34*exp(-abs(h-.72)*61);return [t+3,t,t-1]}
 if(band===1){
  const skyline=.39+.27*gridline(u)+.05*sin(u*PI*6)
  let f=h<skyline?62+48*h:148+101*h
  if((u+.18*h)% .31<.038)f+=41
  return [f*.81,f*.95,f+12]
 }
 if(band===2){let f=134+e*38+c*32+26*sin((u+h*.16)*PI*48);return [f,f,f]}
 t=194+46*sin(h*12)+e*14
 return [t,t,t+4]
})
function gridline(u){return abs(sin(floor(u*39)*14.3))}
save('skyline',1024,(u,v,a,b,c,d,e)=>{
 const r=max(0,min(1,.38+a*.77+b*.39+c*.17+d*.07))
 const f=255*r*r*(3-2*r)
 return [f,f,f]
})
// Cut andesite with the 1.12 x 0.48 m joints used in the Blender basilica.
save('andesite',512,(u,v,a,b,c,d,e)=>{
 const y=8*v+.014*c,x=4*u+.5*(floor(y)%2)+.006*d
 const edge=min(abs(y-round(y))*.48,abs(x-round(x))*1.12)
 let value=224+37*a+22*b+26*c+25*d+23*e+36*wide((floor(x)+.5)/4,(floor(y)+.5)/8)
 if(edge<.011)value-=69
 else if(edge<.024)value+=17
 return [value+4,value+2,value-4]
})
save('tracery',256,(u,v,a,b,c,d,e)=>{
 const x=u-.5,y=v-.5,r=Math.hypot(x,y),theta=Math.atan2(y,x)
 const petal=.213+.077*cos(8*theta),gold=[228,149,56],ruby=[163,45,39],blue=[51,98,158],jade=[34,142,134]
 let pane=r<.086?gold:r<petal?(cos(theta*8)>-.3?ruby:gold):r<.35?blue:r<.43?jade:blue
 if(abs(r-petal)<.011||abs(r-.35)<.012||abs(r-.43)<.012||r>.083&&abs(sin(8*theta))*r<.032||abs(r-.086)<.012||abs(x)>.485||abs(y)>.485)pane=[18,25,36]
 else if(r>.424&&r<.459)pane=gold
 const light=.83+.27*b+.18*d+.14*e
 return pane.map(channel=>channel*light)
})
save('tower',512,(u,v,a,b,c,d,e)=>{
 const bay=u*6,h=v*2,i=floor(bay),j=floor(h),x=bay-i,y=h-j
 const shade=gridline(u)+.07*c+.08*d
 const line=.33+.18*shade
 const reflected=y<line?68+46*shade:128+86*y+21*b
 const q=reflected*(.84+.18*sin(i*19+j*7))+(abs(x-.75+y*.32)<.09?18:0)
 if(x<.033||x>.977||y<.023||y>.967||abs(y-.78)<.009)return [44,55,65]
 if(y<.046||x<.045)return [142,154,156]
 return [q*.68,q*.91,q]
})

// Four cutout sprays. Keep green RGB in empty texels to avoid dark mip fringes.
{
 const n=1024, data=new Uint8ClampedArray(n*n*4)
 for(let k=0;k<data.length;k+=4){data[k]=153;data[k+1]=186;data[k+2]=110}
 for(let species=0;species<4;species++){
  const ox=species%2*512,oy=floor(species/2)*512
  function mark(x,y,a,l,w,light,stem=false,flower=false){
   const dx=cos(a),dy=sin(a),r=Math.ceil(l+w)
   for(let i=-r;i<=r;i++)for(let j=-r;j<=r;j++){
    const X=round(x)+i,Y=round(y)+j
    if(X<2||Y<2||X>509||Y>509)continue
    const u=(i*dx+j*dy)/l,v=(j*dx-i*dy)/w
    if(abs(u)>1||abs(v)>(stem?1:(1-u*u)**.74))continue
    const k=4*(X+ox+n*(Y+oy))
    let f=light+v*28+u*11+(abs(v)<.07?33:0)+7*sin(u*22-abs(v)*5)+random()*10
    const rgb=stem?[131,112,68]:flower?[f*1.16,f*.68,249]:[[f*.81,f,f*.43],[f*.68,f,f*.71],[f*.84,f,f*.5],[f*.86,f,f*.44]][species]
    for(let c=0;c<3;c++)data[k+c]=rgb[c]
    data[k+3]=255
   }
  }
  for(let b=0;b<6;b++){
   let x=256,y=6,ang=PI/2+(b-2.5)*.23,len=440-abs(b-2.5)*42
   for(let j=1;j<=13;j++){
    const t=j/13,step=len/13
    ang+=(random()-.5)*.26
    mark(x+cos(ang)*step/2,y+sin(ang)*step/2,ang,step*.54,3.5-t*2,0,true)
    x+=cos(ang)*step;y+=sin(ang)*step
    if(j<3)continue
    for(let s of [-1,1]){
     const a=ang+s*(.45+random()*.94),l=(species===1?40:27)*(.62+random()*.69)
     const cx=x+cos(a)*l,cy=y+sin(a)*l
     mark(cx,cy,a,l,l*[.5,.21,.33,.49][species],103+random()*79+t*60)
     if(species===2&&j>9&&random()<.44)for(let k=0;k<8;k++)mark(cx+random()*36-18,cy+random()*36-18,k,9,6,134+random()*73,false,true)
    }
   }
  }
 }
 fs.writeFileSync('dist/data/sprays.gz',gzipSync(data))
}
save('paving',1024,(u,v,a,b,c,d,e)=>{
 const row=floor(v*8),x=u*6+(row%2)*.5+.009*c+.008*d,y=v*8+.008*d+.01*c
 const seam=min(abs(x-round(x))*1.34,abs(y-round(y)))
 const tone=mid((floor(x)+.5)/6,(row+.5)/8)
 const f=201+tone*57+a*27+b*18+c*29+d*37+e*37
 const l=seam<.014?76+d*44+e*45:seam<.038?f+((x%1<.022||y%1<.03)?24:-31):f
 return [l+7+tone*18,l+2,l-6-tone*17]
},(dab,n)=>{
 for(let i=0;i<9200;i++){
  const q=random()<.67?78:254
  dab(random()*n,random()*n,.6+random()*2,.5+random(),random()*PI,q,q,q,.47)
 }
})
save('warning',256,(u,v,a,b,c,d,e)=>{
 const x=u*10%1-.5,y=v*10%1-.5,r=sqrt(x*x+y*y)
 const q=min(u,v,1-u,1-v,abs(u-.5),abs(v-.5))
 const f=(q<.007?88:r<.18?234:r<.245?187+235*(x-y):r<.3?127:189)+23*d+24*e+17*c
 return [f+8,f,f-19]
})
