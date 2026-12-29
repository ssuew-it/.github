// Sprawdza strony ze strony.json. Awaria zakłada zgłoszenie z etykietą „awaria”,
// a gdy strona wróci, strażnik sam je zamyka. Bez zależności i bez kluczy:
// wystarcza GITHUB_TOKEN, który GitHub daje każdemu uruchomieniu.
import { readFile } from 'node:fs/promises'
import { pathToFileURL } from 'node:url'

const PROBY = 3
const PRZERWA_MS = 20_000
const tytul = (projekt) => `Nie działa: ${projekt}`

/** Odmowa dla robota (401, 403, 429) znaczy, że serwer żyje. */
export const dziala = (status) => (status >= 200 && status < 400) || [401, 403, 429].includes(status)

/** `null` - działa; inaczej powód. Trzy próby, żeby chwilowa czkawka nie robiła alarmu. */
export async function sprawdz(url, { pobierz = fetch, czekaj = (ms) => new Promise((r) => setTimeout(r, ms)) } = {}) {
  let powod = null
  for (let i = 0; i < PROBY; i++) {
    if (i) await czekaj(PRZERWA_MS)
    try {
      const o = await pobierz(url, { redirect: 'follow', signal: AbortSignal.timeout(15_000), headers: { 'user-agent': 'ssuew-it-straznik' } })
      if (dziala(o.status)) return null
      powod = `odpowiedź ${o.status}`
    } catch (e) {
      powod = e.name === 'TimeoutError' ? 'brak odpowiedzi przez 15 sekund' : 'nie da się połączyć'
    }
  }
  return powod
}

/** Co zrobić po sprawdzeniu: nowe awarie i te, które się skończyły. */
export function decyzje(wyniki, otwarte) {
  return {
    zaloz: wyniki.filter((w) => w.powod && !otwarte.some((o) => o.title === tytul(w.projekt))),
    zamknij: otwarte.filter((o) => wyniki.some((w) => !w.powod && o.title === tytul(w.projekt))),
  }
}

async function main() {
  const strony = JSON.parse(await readFile(new URL('./strony.json', import.meta.url), 'utf8'))
  const wyniki = await Promise.all(Object.entries(strony).map(async ([projekt, url]) => ({ projekt, url, powod: await sprawdz(url) })))
  for (const w of wyniki) console.log(`${w.projekt}: ${w.powod ?? 'działa'}`)
  if (process.argv.includes('--na-sucho')) return

  const api = async (sciezka, method = 'GET', body) => {
    const o = await fetch(`https://api.github.com/repos/${process.env.GITHUB_REPOSITORY}${sciezka}`, {
      method, body: body && JSON.stringify(body),
      headers: { authorization: `Bearer ${process.env.GITHUB_TOKEN}`, accept: 'application/vnd.github+json' },
    })
    if (!o.ok) throw new Error(`GitHub ${method} ${sciezka}: ${o.status}`)
    return o.json()
  }
  const { zaloz, zamknij } = decyzje(wyniki, await api('/issues?labels=awaria&state=open&per_page=100'))
  for (const w of zaloz) {
    await api('/issues', 'POST', {
      title: tytul(w.projekt), labels: ['awaria'],
      body: `${w.url}: ${w.powod} (3 próby z rzędu).\n\nZgłoszenie zamknie się samo, gdy strona wróci. Dopisz w komentarzu, co było przyczyną i co pomogło.`,
    })
  }
  for (const o of zamknij) {
    await api(`/issues/${o.number}/comments`, 'POST', { body: 'Strona znowu odpowiada.' })
    await api(`/issues/${o.number}`, 'PATCH', { state: 'closed', state_reason: 'completed' })
  }
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) await main()
