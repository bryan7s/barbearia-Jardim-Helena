const $ = selector => document.querySelector(selector)
const menu = $('#menu'), nav = $('nav'), grid = $('.grid'), modal = $('dialog'), photo = $('#photo')
const reduced = matchMedia('(prefers-reduced-motion: reduce)')
function toggleMenu(open) {
  menu.setAttribute('aria-expanded', String(open))
  nav.classList.toggle('active', open)
}
menu.onclick = () => toggleMenu(!nav.classList.contains('active'))
document.addEventListener('click', e => { if (!menu.contains(e.target)) toggleMenu(false) })
const cards = [...grid.children]
let selected = 0
function show(i) {
  selected = (i + cards.length) % cards.length
  const img = cards[selected].querySelector('img')
  photo.src = img.src
  photo.alt = img.alt
  $('dialog strong').textContent = cards[selected].innerText
  if (!modal.open) modal.showModal()
  if (!reduced.matches) photo.animate([{opacity:.4},{opacity:1}],{duration:280})
}
cards.forEach((card,i) => {
  const button = document.createElement('button')
  button.className = 'zoom'
  button.setAttribute('aria-label','Ampliar ' + card.innerText)
  button.append(card.querySelector('img'))
  card.prepend(button)
  button.onclick = () => show(i)
})
function step(delta) {
  if (modal.open) return show(selected + delta)
  const width = cards[1].offsetLeft - cards[0].offsetLeft
  const last = grid.scrollWidth - grid.clientWidth
  let left = grid.scrollLeft + width * delta
  if (delta > 0 && grid.scrollLeft >= last - 2) left = 0
  if (delta < 0 && grid.scrollLeft <= 2) left = last
  grid.scrollTo({left,behavior:reduced.matches ? 'instant':'smooth'})
}
document.querySelectorAll('[data-step]').forEach(b => b.onclick = () => step(Number(b.dataset.step)))
let start
photo.onpointerdown = e => {start=e.clientX;photo.setPointerCapture(e.pointerId)}
photo.onpointerup = e => {if(Math.abs(start-e.clientX)>45) step(Math.sign(start-e.clientX))}
photo.draggable = false
$('#close').onclick = () => modal.close()
modal.onclick = e => {if (e.target === modal) modal.close()}
document.addEventListener('keydown',e => {
  if(e.key === 'Escape') toggleMenu(false)
  if(modal.open && ['ArrowLeft','ArrowRight'].includes(e.key)) step(e.key === 'ArrowLeft' ? -1:1)
})
function hours(date = new Date()) {
  const fmt = new Intl.DateTimeFormat('en-GB',{timeZone:'America/Sao_Paulo',weekday:'short',hour:'2-digit',minute:'2-digit',hourCycle:'h23'})
  const {weekday,hour,minute} = Object.fromEntries(fmt.formatToParts(date).map(p=>[p.type,p.value]))
  const sunday = weekday === 'Sun', now = Number(hour)*60 + Number(minute)
  const from = sunday ? 600:570, until = sunday ? 900:1260
  const open = now >= from && now < until
  $('#status').classList.toggle('open',open)
  $('#status').textContent = open ? 'Aberto agora · Fecha às '+until/60+'h' :
    'Fechado · Abre '+(now < from ? 'hoje':'amanhã')+' às '+((now < from ? sunday : weekday==='Sat')?'10h':'9h30')
}
hours()
setInterval(hours,15000)
if ('IntersectionObserver' in window && !reduced.matches) {
  const observer = new IntersectionObserver(entries => entries.forEach(entry => {
    if(entry.isIntersecting){
      entry.target.classList.replace('waiting','shown')
      observer.unobserve(entry.target)
    }
  }))
  document.querySelectorAll('section,details,footer').forEach(el=>{
    el.classList.add('waiting')
    observer.observe(el)
  })
}
