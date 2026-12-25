const bar = document.querySelector('nav')
const menus = [...bar.querySelectorAll('.menu')]
const button = document.createElement('button')
button.className = 'mobile'
button.textContent = '☰ Меню'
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
const steps = ['top','preface','content','introduction','toc-1','toc-2','toc-3','toc-4','toc-5','conclusion','appendix-a','appendix-b','appendix-c','appendix-d','appendix-e','tm','dtm','toc-end'].map(id => document.getElementById(id))
const prev = document.getElementById('prev')
const next = document.getElementById('next')
function point(link, section, label) {
  if (section) {
    link.href = '#'+section.id
    link.removeAttribute('aria-disabled')
  } else {
    link.removeAttribute('href')
    link.setAttribute('aria-disabled','true')
  }
  link.title = label
}
let activeIndex = -1
function update() {
  let i = steps.findLastIndex(node => node.getBoundingClientRect().top <= 85)
  if (window.scrollY+innerHeight >= document.documentElement.scrollHeight-2) i = steps.length-1
  if (activeIndex === i) return
  activeIndex = i
  point(prev,steps[i-1],'Предыдущий раздел')
  point(next,steps[i+1],'Следующий раздел')
  for (const link of menus[0].querySelectorAll('a')) {
    if (link.hash === '#'+steps[i].id) link.setAttribute('aria-current','location')
    else link.removeAttribute('aria-current')
  }
}
for (const event of ['scroll','resize','load','hashchange']) window.addEventListener(event,update,{passive:true})
update()
