// Native details and image links remain usable without this viewer.
(() => {
  const viewer = document.querySelector('.photo-viewer')
  if (!viewer || typeof viewer.showModal !== 'function') return
  const frame = viewer.querySelector('.full-photo')
  const caption = viewer.querySelector('#photo-caption')
  const position = viewer.querySelector('[data-position]')
  const prev = viewer.querySelector('[data-prev]')
  const next = viewer.querySelector('[data-next]')
  let pictures = []
  let index = 0

  function show(number) {
    index = (number + pictures.length) % pictures.length
    const link = pictures[index]
    const photo = new Image()
    photo.referrerPolicy = 'no-referrer'
    photo.alt = ''
    photo.onerror = () => {
      if (frame.contains(photo)) frame.textContent = viewer.dataset.error
    }
    frame.replaceChildren(photo)
    photo.src = link.href
    caption.textContent = link.closest('figure').querySelector('figcaption').textContent
    position.textContent = (index + 1) + ' / ' + pictures.length
    prev.hidden = next.hidden = pictures.length < 2
  }

  for (const link of document.querySelectorAll('.photo-link')) {
    const thumbnail = link.querySelector('img')
    function failed() { link.textContent = viewer.dataset.error }
    thumbnail.addEventListener('error', failed)
    if (thumbnail.complete && !thumbnail.naturalWidth) failed()
    link.addEventListener('click', event => {
      if (event.metaKey || event.ctrlKey || event.altKey || event.shiftKey || event.button !== 0) return
      event.preventDefault()
      pictures = Array.from(link.closest('.entry').querySelectorAll('.photo-link'))
      show(pictures.indexOf(link))
      viewer.showModal()
    })
  }

  next.onclick = () => show(index + 1)
  prev.onclick = () => show(index - 1)
  viewer.querySelector('[data-close]').onclick = () => viewer.close()
  viewer.addEventListener('keydown', event => {
    if (event.key === 'ArrowRight') show(index + 1)
    if (event.key === 'ArrowLeft') show(index - 1)
  })
  viewer.addEventListener('click', event => {
    if (event.target !== viewer) return
    const box = viewer.getBoundingClientRect()
    if (event.clientX < box.left || event.clientX > box.right ||
        event.clientY < box.top || event.clientY > box.bottom) viewer.close()
  })
  viewer.addEventListener('close', () => frame.replaceChildren())
})()
