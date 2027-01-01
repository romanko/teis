// Shared across the portal, book and missions on romanko.github.io.
window.portalLanguage = (() => {
  const valid = l => ['uk', 'en', 'ru'].includes(l)
  function preferred() {
    try {
      const saved = document.cookie.match(/(?:^|; *)romanko_lang=(uk|en|ru)(?:;|$)/)
      if (saved) return saved[1]
    } catch {}
    const langs = navigator.languages?.length ? navigator.languages : [navigator.language]
    return langs.map(tag => (tag || '').toLowerCase().split(/[-_]/)[0]).find(valid) || 'en'
  }
  function remember(lang) {
    if (!valid(lang)) return
    try {
      document.cookie = 'romanko_lang=' + lang + '; Path=/; Max-Age=31536000; SameSite=Lax' +
        (location.protocol === 'https:' ? '; Secure' : '')
    } catch {}
  }
  document.addEventListener('click', event => {
    const link = event.target.closest?.('header a[hreflang], .languages a[hreflang]')
    if (link) remember(link.hreflang)
  }, true)
  return { preferred, remember }
})()
