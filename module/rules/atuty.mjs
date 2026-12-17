/**
 * Atuty: punkty zaczepienia. Atut to Item „cecha” z listą efektów; tu są czyste funkcje, które zamieniają efekty
 * wszystkich aktywnych atutów postaci na premie do puli, statystyk, limitów akcji i obrażeń. Bez globali Foundry.
 *
 * Efekt: { rodzaj, cel, wartosc, naPoziom, typ, zawsze, nazwa, opis } (rodzaje w config.EFEKTY_ATUTOW).
 */
const n = v => Number(v) || 0;

/**
 * Efekty ze wszystkich aktywnych atutów.
 * @param {{name:string, system:{aktywna?:boolean, efekty?:object[]}}[]} cechy
 * @returns {object[]} efekty z polem `zrodlo` (nazwa atutu)
 */
export function efektyAtutow(cechy = []) {
  return cechy.filter(c => c.system?.aktywna !== false)
    .flatMap(c => (c.system?.efekty ?? []).map(e => ({ ...e, zrodlo: c.name })));
}

/**
 * Wiersze puli z efektów `pula` pasujących do któregoś z celów (np. ["test", "sila", "atletyka"]).
 * `zawsze: false` daje wiersz odznaczony, do zaznaczenia w oknie testu.
 */
export function wierszePuliZAtutow(efekty, cele) {
  return efekty.filter(e => e.rodzaj === "pula" && cele.includes(e.cel) && n(e.wartosc))
    .map(e => ({ etykieta: e.zrodlo, wartosc: n(e.wartosc), aktywne: e.zawsze !== false, atut: true }));
}

/**
 * Premie do statystyk. `naPoziom` mnoży wartość przez pulę atrybutu (np. 2 Zdrowia za poziom Krzepy).
 * @param {object[]} efekty
 * @param {Record<string, number>} pule   pule atrybutów
 * @returns {Record<string, number>}
 */
export function premieStatystyk(efekty, pule = {}) {
  const w = {};
  for (const e of efekty) {
    if (e.rodzaj !== "statystyka") continue;
    const mnoznik = e.naPoziom ? n(pule[e.naPoziom]) : 1;
    w[e.cel] = (w[e.cel] ?? 0) + n(e.wartosc) * mnoznik;
  }
  return w;
}

/** Dodatkowe Akcje i Reakcje na turę. */
export function premieLimitow(efekty) {
  const w = { akcje: 0, reakcje: 0 };
  for (const e of efekty) if (e.rodzaj === "limit" && e.cel in w) w[e.cel] += n(e.wartosc);
  return w;
}

/** Zmniejszenie otrzymywanych obrażeń wg typu (np. Mocna Głowa: obuchowe 1). */
export function ochronaZAtutow(efekty) {
  const w = {};
  for (const e of efekty) if (e.rodzaj === "ochrona") w[e.cel] = (w[e.cel] ?? 0) + n(e.wartosc);
  return w;
}

/**
 * Zmiany typu obrażeń dla danego ataku, jako wiersze okna ataku (wartość 0 kości, `efekt: "typObrazen"`).
 * @param {object[]} efekty
 * @param {{bezBroni:boolean, wrecz:boolean}} atak
 */
export function zmianyObrazen(efekty, { bezBroni = false, wrecz = false } = {}) {
  const pasuje = { bezBroni, wrecz: wrecz || bezBroni, wszystkie: true };
  return efekty.filter(e => e.rodzaj === "obrazenia" && pasuje[e.cel] && e.typ)
    .map(e => ({ etykieta: e.zrodlo, wartosc: 0, aktywne: e.zawsze !== false, efekt: "typObrazen", typ: e.typ, atut: true }));
}

/** Nowe reakcje z atutów: [{nazwa, opis, zrodlo}]. */
export function reakcjeAtutow(efekty) {
  return efekty.filter(e => e.rodzaj === "reakcja").map(e => ({ nazwa: e.nazwa || e.zrodlo, opis: e.opis ?? "", zrodlo: e.zrodlo }));
}

/**
 * Działanie broni z atutów (efekt `bron`) jako wiersze okna ataku (0 kości): dodatkowe przebicie Pancerza, poziomy
 * Krwawienia/Oszołomienia z broni, obrażenia za przebicie ponad Pancerz. `zawsze: false` = do zaznaczenia w oknie.
 */
export function wierszeBroniZAtutow(efekty) {
  return efekty.filter(e => e.rodzaj === "bron" && n(e.wartosc)).map(e => {
    const w = { etykieta: e.zrodlo, wartosc: 0, aktywne: e.zawsze !== false, atut: true };
    if (e.cel === "penetracja") w.premiaPenetracji = n(e.wartosc);
    else if (e.cel === "nadwyzka") w.nadwyzka = n(e.wartosc);
    else w.poziomStanu = { [e.cel]: n(e.wartosc) };
    return w;
  });
}
