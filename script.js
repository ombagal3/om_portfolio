const menu = document.querySelector('#menu')
const links = document.querySelector('nav')
const traveler = document.querySelector('#traveler')
function toggleMenu(open) {
  menu.setAttribute('aria-expanded',open)
  links.classList.toggle('open',open)
  menu.textContent = open ? '×' : '☰'
}
document.addEventListener('click',event=>{
  toggleMenu(event.target === menu && !links.classList.contains('open'))
})
document.addEventListener('keydown',event=>{
  if(event.key === 'Escape') {
    toggleMenu(false)
  }
})
const icons = [
 ['00000011000000','00001122110000','00112222221100','11222222222211','11111111111111','01331033103310','01441044104410','01331033103310','01331033103310','11111111111111','13333333333331','11111111111111'],
 ['11111111111111','13333333333331','13111111111131','13133333333131','13133333353131','13133335353131','13133535353131','13133535353131','13111111111131','13333333333331','11111111111111','00000144100000','00011111111000'],
 ['00000111100000','00000122100000','01111111111110','01333333333310','01331133333310','01312213111310','01312213333310','01331133111310','01316613333310','01333333333310','01111111111110'],
 ['01111111111000','01333333331060','01311111331666','01333333331060','01311113331000','01333333331000','01311111331000','01333333331000','01333111111000','01333122221000','01111122221000','00000111111000'],
 ['00001111110000','00001333310000','01111111111110','13333333333331','13333355333331','13333355333331','13335555553331','13335555553331','13333355333331','13333355333331','13333333333331','11111111111111']
]
document.querySelectorAll('.art').forEach((el,i)=>{
 const colors=['none','#132446','#ff675a','#fffbee','#82bcf6','#15955e','#ffda55']
 el.innerHTML='<svg aria-hidden="true" viewBox="0 0 14 '+icons[i].length+'" shape-rendering="crispEdges">'+icons[i].map((line,y)=>[...line].map((v,x)=>'<rect width="1" height="1" x="'+x+'" y="'+y+'" fill="'+colors[v]+'"/>').join('')).join('')+'</svg>'
})
const copyEmail=document.querySelector('#copy')
let copyTimer
copyEmail.addEventListener('click',async()=>{
  const email=document.querySelector('#email')
  try{
    await navigator.clipboard.writeText(email.textContent)
    copyEmail.textContent='copied ✓'
  }catch{
    const range=document.createRange()
    range.selectNodeContents(email)
    const selection=window.getSelection()
    selection.removeAllRanges()
    selection.addRange(range)
    copyEmail.textContent='select & copy'
  }
  clearTimeout(copyTimer)
  copyTimer=setTimeout(()=>copyEmail.textContent='copy email ⧉',2500)
})
