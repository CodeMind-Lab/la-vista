// La guida funziona anche senza questo file: qui ci sono la copia della password e il tasto "indietro" del telefono.
const momenti = [...document.querySelectorAll('details')]
history.scrollRestoration = 'manual'
let fermo = false // vero quando la pagina si sposta da sola su una sezione precisa

// Aprire un momento vale come cambiare pagina: il tasto indietro torna alle tre foto invece di uscire dalla guida.
function allinea() {
  const aperto = momenti.find(m => m.open)?.id, prima = history.state?.m
  if (aperto === prima) return
  if (!aperto) history.back()
  else history[prima ? 'replaceState' : 'pushState']({ m: aperto }, '', '#' + aperto)
}
for (const m of momenti) m.addEventListener('toggle', () => {
  if (m.open && !fermo) m.scrollIntoView({ block: 'start' })
  fermo = false
  allinea()
})
addEventListener('popstate', () => {
  const id = history.state?.m
  for (const m of momenti) m.open = m.id === id
  if (!id) scrollTo(0, 0)
})
for (const a of document.querySelectorAll('.salti a')) a.addEventListener('click', e => {
  e.preventDefault()
  document.querySelector(a.hash).scrollIntoView({ block: 'start', behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'instant' : 'smooth' })
})
// Indirizzo con una sezione, per esempio guida/#mangiare: si apre già al punto giusto.
const cercata = location.hash.length > 1 && document.getElementById(location.hash.slice(1)), dentro = cercata && cercata.closest('details')
if (dentro) {
  history.replaceState(null, '', location.pathname)
  fermo = cercata !== dentro
  dentro.open = true
  cercata.scrollIntoView({ block: 'start' })
}

for (const b of document.querySelectorAll('[data-copia]')) b.addEventListener('click', async () => {
  const testo = b.dataset.testo ??= b.textContent
  try { await navigator.clipboard.writeText(b.dataset.copia); b.textContent = b.dataset.fatto } catch { b.textContent = b.dataset.copia }
  setTimeout(() => { b.textContent = testo }, 2500)
})
