const bar = document.querySelector('nav')
const menus = [...bar.querySelectorAll('.menu')]
const button = document.createElement('button')
button.className = 'mobile'
button.textContent = document.documentElement.lang === 'en' ? '☰ Menu' : '☰ Меню'
button.setAttribute('aria-expanded','false')
bar.querySelector('.home').after(button)
function closeMenu() {
  for (const menu of menus) menu.open = false
  bar.classList.remove('expanded')
  button.setAttribute('aria-expanded','false')
}
button.onclick = () => {
  if (bar.classList.contains('expanded')) return closeMenu()
  bar.classList.add('expanded')
  button.setAttribute('aria-expanded','true')
}
for (const menu of menus) {
  menu.querySelector('summary').onclick = () => {
    for (const other of menus) if (other !== menu) other.open = false
    if (!menu.open) bar.scrollTop = 0
  }
}
document.addEventListener('click', e => {
  if (!bar.contains(e.target) || e.target.closest('a')) closeMenu()
})
document.addEventListener('keydown', e => {
  if (e.key !== 'Escape') return
  const current = bar.querySelector('.menu[open]>summary')
  if (bar.classList.contains('expanded')) button.focus()
  else current?.focus()
  closeMenu()
})
// Keep the relative reading position between matching anchors in editions.
const languageLinks = bar.querySelectorAll('.languages a')
const markers = [document.body, ...document.querySelectorAll('main [id]')]
function positions() {
  return markers.map(node => ({
    id: node.id,
    y: node === document.body ? 0 : Math.max(0, node.getBoundingClientRect().top + scrollY - 58)
  })).sort((a,b) => a.y-b.y)
}
function prepareSwitch({currentTarget: languageLink}) {
  if (!languageLink.hasAttribute("href")) return
  const points = positions()
  const index = points.findLastIndex(p => p.y <= scrollY + 1)
  const start = points[index]
  const end = points[index+1]?.y ?? document.documentElement.scrollHeight
  const fraction = Math.min(1, Math.max(0,(scrollY-start.y)/Math.max(1,end-start.y)))
  languageLink.hash = start.id
  languageLink.search = fraction > 0.002 ? '?pos='+fraction.toFixed(5) : ''
}
for (const link of languageLinks) {
  link.addEventListener('pointerdown',prepareSwitch)
  link.addEventListener('click',event => {
    prepareSwitch(event)
    try { localStorage.setItem('teis.language',link.hreflang) } catch {}
  })
}
window.addEventListener('load', () => {
  const fraction = Number(new URLSearchParams(location.search).get('pos'))
  if (!(fraction > 0 && fraction <= 1)) return
  const points = positions()
  const i = points.findIndex(p => '#'+p.id === location.hash)
  if (i < 0) return
  const end = points[i+1]?.y ?? document.documentElement.scrollHeight
  history.replaceState(null,'',location.pathname+location.hash)
  requestAnimationFrame(() => scrollTo(0,points[i].y+fraction*(end-points[i].y)))
})

const lang = document.documentElement.lang
const partNumber = Number(document.documentElement.dataset.part)
const strings = {
  uk:['Продовжити читання','Збільшити рисунок','Закрити','Відкрити оригінал'],
  ru:['Продолжить чтение','Увеличить рисунок','Закрыть','Открыть оригинал'],
  en:['Continue reading','Enlarge image','Close','Open original']
}[lang]
const pathFor = n => n ? 'part-'+n+'.html' : 'index.html'
const sections = [...menus[0].querySelectorAll('a[href^="#"]')]
const boundaries = sections.map(a => [a,document.getElementById(a.hash.slice(1))]).filter(pair => pair[1])
function indicate() {
  const current = boundaries.filter(([,node]) => node.getBoundingClientRect().top <= 84).at(-1)
  for (const [a] of boundaries) {
    if (current?.[0] === a) a.setAttribute('aria-current','location')
    else a.removeAttribute('aria-current')
  }
}
function bookmark() {
  if (scrollY < 75 && !partNumber) return
  const list = positions()
  const i = list.findLastIndex(p => p.y <= scrollY + 1)
  if (i < 0) return
  const p = list[i]
  const end = list[i+1]?.y ?? document.documentElement.scrollHeight
  const fraction = Math.max(0,Math.min(1,(scrollY-p.y)/Math.max(1,end-p.y)))
  try { localStorage.setItem('teis.reading', JSON.stringify({partNumber,id:p.id,fraction})) } catch {}
}
if (!partNumber) {
  try {
    const b = JSON.parse(localStorage.getItem('teis.reading'))
    if (b && Number.isInteger(b.partNumber) && b.partNumber >= 0 && b.partNumber <= 6 &&
        /^[a-z0-9-]+$/.test(b.id) && b.fraction >= 0 && b.fraction <= 1) {
      const a = document.createElement('a')
      a.href = pathFor(b.partNumber)+'?pos='+Number(b.fraction).toFixed(5)+'#'+b.id
      a.textContent = strings[0]+' →'
      document.querySelector('.book-files').prepend(a)
    }
  } catch {}
}
let delay
addEventListener('scroll', () => {
  clearTimeout(delay)
  delay = setTimeout(()=>{indicate();bookmark()},180)
},{passive:true})
addEventListener('pagehide',bookmark)
addEventListener('load',indicate)

const viewer = document.createElement('dialog')
viewer.className='viewer'
viewer.innerHTML='<div><a target="_blank" rel="noopener"></a><button type="button"></button></div><figure><img alt=""></figure>'
const original = viewer.querySelector('a')
const close = viewer.querySelector('button')
const picture = viewer.querySelector('img')
close.textContent = strings[2]+' ×'
original.textContent = strings[3]+' ↗'
close.onclick = () => viewer.close()
viewer.onclick = e => { if (e.target === viewer) viewer.close() }
picture.onclick = () => picture.classList.toggle('actual')
document.body.append(viewer)
for (const image of document.querySelectorAll('main img')) {
  image.tabIndex=0
  image.role='button'
  image.setAttribute('aria-label',strings[1]+' · '+image.alt)
  function open() {
    picture.classList.remove('actual')
    original.href=picture.src=image.src
    picture.alt=image.alt
    viewer.setAttribute('aria-label',image.alt || strings[1])
    viewer.showModal()
    viewer.querySelector('figure').scrollTo(0,0)
    close.focus()
  }
  image.onclick=open
  image.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();open()}}
}
