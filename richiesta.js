// Prepara il messaggio WhatsApp con date, persone e camere. Non salva e non invia niente da solo.
const m = document.getElementById('modulo'), { arrivo, partenza, adulti, bambini, camere } = m.elements
const iso = d => new Date(d - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10)
const dopo = v => { const d = new Date(v + 'T12:00'); d.setDate(d.getDate() + 1); return iso(d) }
const bella = v => new Date(v + 'T12:00').toLocaleDateString('it-IT', { day: 'numeric', month: 'long', year: 'numeric' })
arrivo.min = iso(new Date())
partenza.min = dopo(arrivo.min)
m.addEventListener('change', () => {
  if (!arrivo.value) return
  partenza.min = dopo(arrivo.value)
  if (partenza.value && partenza.value < partenza.min) partenza.value = partenza.min
})

// Persone e camere. "posti" dice quante persone entrano con 1, 2 e 3 camere: se non bastano, le camere aumentano da sole.
const posti = m.dataset.posti.split(',').map(Number), tutte = posti.length, massimo = posti[tutte - 1]
const voci = { adulti: 2, bambini: 0, camere: 1 }
let preferita = null // la camera scelta con "Chiedi la tripla"
const quanti = (n, uno, molti) => `${n} ${n === 1 ? uno : molti}`
const stato = () => {
  const persone = voci.adulti + voci.bambini, minime = posti.findIndex(p => persone <= p) + 1
  return { persone, minime, stanze: Math.min(Math.max(voci.camere, minime), Math.max(minime, Math.min(tutte, persone))) }
}
function mostra() {
  const { persone, minime, stanze } = stato()
  if (preferita && (stanze > 1 || persone > preferita.posti)) preferita = null
  adulti.value = voci.adulti
  bambini.value = voci.bambini
  camere.value = stanze
  const [chi, dove] = document.getElementById('quante').children
  chi.textContent = quanti(persone, 'persona', 'persone')
  dove.textContent = preferita ? preferita.nome : quanti(stanze, 'camera', 'camere')
  document.getElementById('nota').textContent = persone === massimo ? `${massimo} persone in ${tutte} camere: di più non ne entrano.`
    : minime > 1 ? `Per ${persone} persone servono almeno ${minime} camere.`
    : `La camera più grande ospita ${posti[0]} persone.`
  const fermo = { adulti: [voci.adulti === 1, persone === massimo], bambini: [voci.bambini === 0, persone === massimo], camere: [stanze === minime, stanze === Math.min(tutte, Math.max(minime, persone))] }
  for (const b of m.querySelectorAll('[data-conta]')) b.disabled = fermo[b.dataset.conta][b.dataset.passo > 0 ? 1 : 0]
}
const campo = document.getElementById('persone'), valore = campo.querySelector('.valore'), scelta = document.getElementById('scelta')
function apri(si) {
  scelta.hidden = !si
  valore.setAttribute('aria-expanded', si)
  if (!si) return
  const r = campo.getBoundingClientRect()
  scelta.classList.toggle('sotto', r.top < scelta.offsetHeight + 8 && innerHeight - r.bottom > r.top)
  scelta.scrollIntoView({ block: 'nearest' })
}
valore.addEventListener('click', () => apri(scelta.hidden))
scelta.addEventListener('click', e => {
  const b = e.target.closest('button')
  if (!b) return
  if (b.matches('.fatto')) { apri(false); valore.focus(); return }
  const { conta, passo } = b.dataset
  voci[conta] = (conta === 'camere' ? stato().stanze : voci[conta]) + Number(passo)
  mostra()
  if (b.disabled) b.parentElement.querySelector('button:enabled')?.focus() // arrivati al limite, la tastiera resta sulla riga
})
campo.addEventListener('keydown', e => { if (e.key === 'Escape' && !scelta.hidden) { apri(false); valore.focus() } })
document.addEventListener('pointerdown', e => { if (!campo.contains(e.target)) apri(false) })
campo.addEventListener('focusout', e => { if (e.relatedTarget && !campo.contains(e.relatedTarget)) apri(false) })

m.addEventListener('submit', e => {
  e.preventDefault()
  const { stanze } = stato(), date = `dal ${bella(arrivo.value)} al ${bella(partenza.value)}`
  const chi = quanti(voci.adulti, 'adulto', 'adulti') + (voci.bambini ? ` e ${quanti(voci.bambini, 'bambino', 'bambini')}` : '')
  const testo = preferita ? `Ciao, la camera ${preferita.nome} è libera ${date} per ${chi}?` : `Ciao, avete posto ${date} per ${chi}, in ${quanti(stanze, 'camera', 'camere')}?`
  window.open(`https://wa.me/${m.dataset.numero}?text=${encodeURIComponent(testo + ' (Prova dal sito dimostrativo La Vista)')}`, '_blank', 'noopener')
})
// "Chiedi la tripla" riporta alla richiesta con la camera e le persone già scelte.
for (const a of document.querySelectorAll('[data-camera]')) a.addEventListener('click', () => {
  preferita = { nome: a.dataset.camera, posti: Number(a.dataset.persone) }
  Object.assign(voci, { adulti: preferita.posti, bambini: 0, camere: 1 })
  mostra()
})
mostra()
// Il menu del telefono si chiude quando si sceglie una voce.
const menu = document.getElementById('menu')
menu.addEventListener('click', e => { if (e.target.closest('a') && menu.matches(':popover-open')) menu.hidePopover() })
