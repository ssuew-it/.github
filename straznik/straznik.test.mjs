import assert from 'node:assert/strict'
import { test } from 'node:test'
import { decyzje, dziala, sprawdz } from './straznik.mjs'

const czekaj = async () => {}

test('odmowa dla robota to nie awaria, brak wdrożenia już tak', () => {
  for (const s of [200, 308, 401, 403, 429]) assert.equal(dziala(s), true)
  for (const s of [402, 404, 500, 503]) assert.equal(dziala(s), false)
})

test('jedna czkawka nie robi alarmu, trzy z rzędu tak', async () => {
  let n = 0
  assert.equal(await sprawdz('x', { czekaj, pobierz: async () => ({ status: n++ ? 200 : 500 }) }), null)
  assert.equal(await sprawdz('x', { czekaj, pobierz: async () => ({ status: 503 }) }), 'odpowiedź 503')
  assert.equal(await sprawdz('x', { czekaj, pobierz: async () => { throw new Error() } }), 'nie da się połączyć')
})

test('nie dubluje trwającej awarii, zamyka zakończoną, cudzych nie rusza', () => {
  const otwarte = [{ number: 1, title: 'Nie działa: a' }, { number: 2, title: 'Nie działa: b' }, { number: 3, title: 'Inne' }]
  const d = decyzje([{ projekt: 'a', powod: 'x' }, { projekt: 'b', powod: null }, { projekt: 'c', powod: 'x' }], otwarte)
  assert.deepEqual(d.zaloz.map((w) => w.projekt), ['c'])
  assert.deepEqual(d.zamknij.map((o) => o.number), [2])
})
