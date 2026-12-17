/**
 * Magia z karty Roll20: Moc, Koncentracja, Trudność zaklęcia, Poziom Alchemii i efekt okrzyku.
 * Bez globali Foundry (testy w Node).
 */
const n = v => Number(v) || 0;
const suma = lista => (lista ?? []).reduce((s, x) => s + n(typeof x === "object" ? x.wartosc : x), 0);
const pula = (s, k) => n(s.atrybuty?.[k]?.pula);
const poziomUmiejetnosci = (s, k) => (s.umiejetnosci?.[k] ? n(s.umiejetnosci[k].poziom) + n(s.umiejetnosci[k].bonus) : 0);

/**
 * Dopisuje do `s.magia`: `koncentracja`, `umiejetnoscPoziom`, `moc`. Pule atrybutów muszą być już policzone.
 * - Koncentracja = atrybut Koncentracji (zwykle Wola) + bonusy + `koncentracjaMod` (spada o 1 przy Inkantacji);
 * - Moc = atrybut magii + umiejętność magii (poziom + bonus) + atrybuty dodatkowe + bonusy Mocy + `mocMod` + Koncentracja.
 */
export function policzMagie(s) {
  const m = s.magia;
  if (!m) return null;
  m.koncentracja = pula(s, m.atrybutKoncentracji) + suma(m.bonusyKoncentracji) + n(m.koncentracjaMod);
  m.umiejetnoscPoziom = poziomUmiejetnosci(s, m.umiejetnosc);
  m.moc = pula(s, m.atrybut) + m.umiejetnoscPoziom + (m.atrybuty ?? []).reduce((a, k) => a + pula(s, k), 0)
    + suma(m.bonusyMocy) + n(m.mocMod) + m.koncentracja;
  return m;
}

/** Trudność Inkantacji = Trudność zaklęcia + Poziom × Wzmocnienia (jak w Roll20). */
export function trudnoscZaklecia({ trudnosc = 0, poziom = 0 } = {}, wzmocnienia = 0) {
  return Math.max(0, n(trudnosc) + n(poziom) * Math.max(0, n(wzmocnienia)));
}

/** Poziom Alchemii = Intelekt (pula) + Alchemia (poziom + bonus) + modyfikator. */
export function poziomAlchemii(s) {
  return pula(s, "intelekt") + poziomUmiejetnosci(s, "alchemia") + n(s.alchemia?.mod);
}

/** Efekt okrzyku: „za każde N sukcesów” → ⌊sukcesy / N⌋ (N ≤ 0: bez liczenia). */
export function efektOkrzyku(sukcesy, wymagane) {
  return n(wymagane) > 0 ? Math.floor(Math.max(0, n(sukcesy)) / n(wymagane)) : 0;
}
