import assert from 'node:assert/strict'
import { test } from 'node:test'
import { dopisz } from './pomiary.mjs'
import { decyzje, dziala, sprawdz } from './straznik.mjs'

const czekaj = async () => {}

test('odmowa dla robota to nie awaria, brak wdrożenia już tak', () => {
  for (const s of [200, 308, 401, 403, 429]) assert.equal(dziala(s), true)
  for (const s of [402, 404, 500, 503]) assert.equal(dziala(s), false)
})

test('jedna czkawka nie robi alarmu, trzy z rzędu tak', async () => {
  let n = 0
  const ok = await sprawdz('x', { czekaj, pobierz: async () => ({ status: n++ ? 200 : 500 }) })
  assert.equal(ok.powod, null)
  assert.equal(typeof ok.ms, 'number')
  assert.deepEqual(await sprawdz('x', { czekaj, pobierz: async () => ({ status: 503 }) }), { powod: 'odpowiedź 503', ms: null })
  assert.equal((await sprawdz('x', { czekaj, pobierz: async () => { throw new Error() } })).powod, 'nie da się połączyć')
})

test('nie dubluje trwającej awarii, zamyka zakończoną, cudzych nie rusza', () => {
  const otwarte = [{ number: 1, title: 'Nie działa: a' }, { number: 2, title: 'Nie działa: b' }, { number: 3, title: 'Inne' }]
  const d = decyzje([{ projekt: 'a', powod: 'x' }, { projekt: 'b', powod: null }, { projekt: 'c', powod: 'x' }], otwarte)
  assert.deepEqual(d.zaloz.map((w) => w.projekt), ['c'])
  assert.deepEqual(d.zamknij.map((o) => o.number), [2])
})

test('pomiary: doba dokładnie, starsze dni jako mediana, awaria bez czasu', () => {
  const T = Date.parse('2026-12-29T12:00:00Z')
  let p = null
  for (const [min, ms] of [[0, 100], [15, 900], [30, 200]]) p = dopisz(p, [{ projekt: 'a', ms }, { projekt: 'b', ms: null }], T + min * 60_000)
  assert.deepEqual(p.doba.a.map((x) => x[1]), [100, 900, 200])
  assert.equal(p.dni.a['2026-12-29'], 200)
  assert.deepEqual(p.dni.b, {})
  p = dopisz(p, [{ projekt: 'a', ms: 300 }], T + 25 * 3_600_000)
  assert.deepEqual(p.doba.a.map((x) => x[1]), [300])
  assert.deepEqual(p.dni.a, { '2026-12-29': 200, '2026-12-30': 300 })
  assert.equal(p.doba.b, undefined)
})
