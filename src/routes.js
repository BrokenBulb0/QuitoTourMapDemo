export const trips=[
 {name:'Cúpulas y campanarios',short:'Iglesias',path:'M3 21V6l3-5 3 5v15M15 21V6l3-5 3 5v15M9 12l3-3 3 3M3 21h18M6 9v3m12-3v3M11 21v-4a1 1 0 0 1 2 0v4',ids:[1,8,2,3,4,7]},
 {name:'Plazas y balcones',short:'Centro',path:'M2 8l10-5 10 5H2zm2 2v10h16V10M8 10v10m8-10v10m-5-1v-5h2v5',ids:[6,24,12,5,14,13]},
 {name:'Quito desde lo alto',short:'Miradores',path:'M1 20l8-14 4 7 3-5 7 12H1zm5-9 3 2 2-2M17 2v3m-4-1 1 1m6 0 1-1',ids:[10,17,9,19,20,11]},
 {name:'De la estación al estadio',short:'Ciudad',path:'M2 21h20M4 21V9h5v12M9 21V3h6v18m0-12h5v12M12 6v1m0 3v1m0 3v1',ids:[16,15,23,18,21,22]}
]
export function picker(choose){
 const dialog=document.querySelector('#trips'),open=document.querySelector('#routes')
 const art=i=>'art/'+String(i).padStart(2,'0')+'.webp'
 open.onclick=()=>dialog.showModal()
 dialog.querySelector('button').onclick=()=>dialog.close()
 for(let t of trips){
  const row=document.createElement('button')
  row.innerHTML='<img alt="" src="'+art(t.ids[0])+'"><span><small>6 paradas · 1 min</small>'+t.name+'</span><svg viewBox="0 0 24 24"><path d="'+t.path+'"/></svg>'
  row.onclick=()=>{dialog.close();choose(t)}
  dialog.querySelector('div').append(row)
 }
 document.querySelector('#all').onclick=()=>{dialog.close();choose(null)}
}
