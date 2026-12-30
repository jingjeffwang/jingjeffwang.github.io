document.documentElement.classList.add('enhanced')
const header = document.querySelector('.masthead')
const menu = header.querySelector('.menu')
function setMenu(open) {
  header.classList.toggle('expanded', open)
  menu.setAttribute('aria-expanded', String(open))
  menu.textContent = open ? menu.dataset.close : menu.dataset.open
}
function trackScroll() {
  header.classList.toggle('scrolled', window.scrollY > 0)
}
trackScroll()
window.addEventListener('scroll', trackScroll, {passive: true})
window.addEventListener('pageshow', trackScroll)
menu.addEventListener('click', () => setMenu(!header.classList.contains('expanded')))
document.addEventListener('click', e => {
  if (!header.contains(e.target) || e.target.closest('a')) setMenu(false)
})
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && header.classList.contains('expanded')) {
    setMenu(false)
    menu.focus()
  }
})
header.addEventListener('focusout', e => {
  if (e.relatedTarget && !header.contains(e.relatedTarget)) setMenu(false)
})
matchMedia('(max-width: 767px)').addEventListener('change', () => setMenu(false))

// Explicit index files also work when opening a saved copy from disk.
if (location.protocol !== 'file:') {
  for (const a of document.querySelectorAll('a[href]')) {
    if (a.origin === location.origin && a.pathname.endsWith('/index.html')) {
      a.pathname = a.pathname.slice(0, -'index.html'.length)
    }
  }
}

function followSection() {
  const fragment = location.hash
  const switcher = document.querySelector('.switch')
  if (switcher) switcher.hash = fragment
}
followSection()
window.addEventListener('hashchange', followSection)
