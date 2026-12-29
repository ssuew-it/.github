// Czasy odpowiedzi stron: ostatnia doba co do pomiaru, wcześniejsze dni jako mediana.
const DOBA_MS = 24 * 3_600_000
const DNI = 60

const mediana = (l) => {
  const s = [...l].sort((a, b) => a - b)
  return s[Math.floor(s.length / 2)]
}

/** `wyniki`: `{ projekt, ms }`; `ms: null` przy awarii - w dobie zostaje dziura, w medianie nic. */
export function dopisz(stare, wyniki, teraz) {
  const nowe = { doba: {}, dni: {} }
  const dzis = new Date(teraz).toISOString().slice(0, 10)
  const granica = new Date(teraz - DNI * DOBA_MS).toISOString().slice(0, 10)
  // Tylko strony z bieżącej listy, więc usunięte znikają same.
  for (const { projekt, ms } of wyniki) {
    const doba = [...(stare?.doba?.[projekt] ?? []).filter(([t]) => teraz - t < DOBA_MS), [teraz, ms]]
    const dni = Object.fromEntries(Object.entries(stare?.dni?.[projekt] ?? {}).filter(([d]) => d > granica))
    const dzisiejsze = doba.filter(([t, m]) => m !== null && new Date(t).toISOString().startsWith(dzis)).map(([, m]) => m)
    if (dzisiejsze.length) dni[dzis] = mediana(dzisiejsze)
    nowe.doba[projekt] = doba
    nowe.dni[projekt] = dni
  }
  return nowe
}
