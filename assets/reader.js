// Self-hosted PDF.js for browsers that lack a built-in PDF viewer, including mobile.
(() => {
  const root = new URL('.', document.currentScript.src)
  const reader = document.querySelector('.reader')
  const tools = reader.querySelector('.pdf-tools')
  const stage = reader.querySelector('.pdf-stage')
  const status = reader.querySelector('#pdf-status')
  const count = reader.querySelector('#page-count')
  const previous = reader.querySelector('#previous')
  const next = reader.querySelector('#next')
  const zoom = reader.querySelector('#zoom')
  const url = document.querySelector('#open-pdf').href
  let pdf, observer, task, request = 0, number = 1

  function fallback() {
    observer?.disconnect()
    reader.replaceChildren(document.querySelector('#native-pdf').content.cloneNode(true))
  }

  async function render(reset = false) {
    const id = ++request
    task?.cancel()
    task = null
    try {
      const page = await pdf.getPage(number)
      if (id !== request) return
      const width = stage.clientWidth - 2 * parseFloat(getComputedStyle(stage).paddingLeft)
      const scale = zoom.value === 'fit' ? width / page.getViewport({scale: 1}).width :
        Number(zoom.value) / 100 * 96 / 72
      const viewport = page.getViewport({scale})
      const ratio = Math.min(Math.max(window.devicePixelRatio, 2), 3,
        Math.sqrt(15000000 / (viewport.width * viewport.height)))
      const canvas = document.createElement('canvas')
      canvas.width = Math.round(viewport.width * ratio)
      canvas.height = Math.round(viewport.height * ratio)
      canvas.style.width = viewport.width + 'px'
      canvas.style.height = viewport.height + 'px'
      canvas.setAttribute('role', 'img')
      canvas.setAttribute('aria-label', stage.dataset.label + ' ' + number + ' / ' + pdf.numPages)
      task = page.render({canvas, viewport, transform: [ratio, 0, 0, ratio, 0, 0]})
      await task.promise
      if (id !== request) return
      task = null
      stage.replaceChildren(canvas)
      if (reset) stage.scrollTo(0, 0)
      status.hidden = true
      count.textContent = number + ' / ' + pdf.numPages
      previous.disabled = number === 1
      next.disabled = number === pdf.numPages
      previous.hidden = next.hidden = pdf.numPages < 2
      page.getTextContent().then(text => {
        const label = text.items.map(item => item.str).join(' ').trim()
        if (label) canvas.setAttribute('aria-label', label)
      }).catch(() => {})
    } catch (error) {
      if (id === request && error.name !== 'RenderingCancelledException') fallback()
    }
  }

  async function open() {
    // File URLs do not allow cross-file module imports in most browsers.
    if (location.protocol === 'file:') return fallback()
    status.hidden = false
    const lib = await import(new URL('pdfjs/pdf.js', root))
    lib.GlobalWorkerOptions.workerSrc = new URL('pdfjs/pdf.worker.js', root).href
    pdf = await lib.getDocument({url, isEvalSupported: false, useWasm: false}).promise
    tools.hidden = stage.hidden = false
    previous.disabled = next.disabled = true
    previous.onclick = () => { if (number > 1) { number--; render(true) } }
    next.onclick = () => { if (number < pdf.numPages) { number++; render(true) } }
    zoom.onchange = () => render()
    let width = reader.clientWidth
    observer = new ResizeObserver(() => {
      if (width === reader.clientWidth) return
      width = reader.clientWidth
      if (zoom.value === 'fit') render()
    })
    observer.observe(reader)
    await render()
  }

  open().catch(fallback)
})()
