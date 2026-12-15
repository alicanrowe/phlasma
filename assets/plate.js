const views=[
  ['hero','Assembly','Stinger chisel sharpener, assembled CAD model'],
  ['exploded','Exploded','Components of the Stinger assembly separated'],
  ['geneva','Drive','Geneva indexing drive for the chisel drum']
]
const picture=document.querySelector('.plate img')
let frame=0
document.querySelectorAll('.tools button').forEach((button,i)=>button.addEventListener('click',()=>{
  frame=(frame+(i?1:2))%3
  const [file,label,description]=views[frame]
  picture.src='/assets/stinger/'+file+'.jpg'
  picture.alt=description
  document.getElementById('caption').textContent='0'+(frame+1)+' / Stinger · '+label
}))
