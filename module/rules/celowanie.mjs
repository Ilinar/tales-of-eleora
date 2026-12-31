/**
 * Celowanie na wybranych przeciwnikach (czysta logika, bez Foundry).
 * Wpis listy: { token, aktor, nazwa, img, poziom, oznaczenie, precyzja }. `token` i `aktor` to uuid;
 * wpis bez obu to „dowolny cel” (gra bez żetonów): działa przy ataku na kogokolwiek.
 * Zasady: Celowanie +1 kość do ataku na wybranego przeciwnika, najwyżej +3, przepada po ataku na niego.
 * Oznaczenie (Strzelec): po ataku zostaje 1 Celowanie. Odsłonięcie celu wlicza się do limitu 3.
 */
export const MAX_CELOWANIA = 3;

/** Czy wpis to „dowolny cel”. */
export const dowolny = w => !w.token && !w.aktor;

/** Indeks wpisu dla celu ataku: po tokenie, potem po aktorze, na końcu „dowolny cel”; -1 = brak. */
export function indeksWpisu(lista, { token = "", aktor = "" } = {}) {
  let i = token ? lista.findIndex(w => w.token === token) : -1;
  if (i < 0 && aktor) i = lista.findIndex(w => w.aktor === aktor && (!w.token || !token));
  if (i < 0) i = lista.findIndex(dowolny);
  return i;
}

/** Wpis dla celu ataku (albo null). */
export function znajdzWpis(lista, cel) {
  const i = indeksWpisu(lista, cel);
  return i < 0 ? null : lista[i];
}

/** Indeks wpisu dokładnie tego celu (bez zastępowania „dowolnym”), do dodawania. */
function indeksDokladny(lista, { token = "", aktor = "" }) {
  if (!token && !aktor) return lista.findIndex(dowolny);
  if (token) return lista.findIndex(w => w.token === token);
  return lista.findIndex(w => !w.token && w.aktor === aktor);
}

/**
 * Dodaje Celowanie (+`ile`, najwyżej `limit`, zwykle 3; atuty go zmieniają: system.walka.maxCelowania) na cel. `oznaczenie`: oznacza cel (bez `wieleOznaczen` zdejmuje
 * Oznaczenie z innych wpisów). `precyzja`: +1 przebicia do następnego ataku na ten cel.
 * @returns {object[]} nowa lista
 */
export function dodajCelowanie(lista, cel, { ile = 1, oznaczenie = false, precyzja = 0, wieleOznaczen = false, limit = MAX_CELOWANIA } = {}) {
  const nowa = lista.map(w => ({ ...w }));
  let i = indeksDokladny(nowa, cel);
  if (i < 0) {
    nowa.push({ token: cel.token ?? "", aktor: cel.aktor ?? "", nazwa: cel.nazwa ?? "", img: cel.img ?? "", poziom: 0, oznaczenie: false, precyzja: 0 });
    i = nowa.length - 1;
  }
  const w = nowa[i];
  w.poziom = Math.min(Math.max(0, limit), Math.max(0, w.poziom + ile));
  if (precyzja) w.precyzja = (w.precyzja ?? 0) + precyzja;
  if (oznaczenie) {
    if (!wieleOznaczen) for (const x of nowa) x.oznaczenie = false;
    w.oznaczenie = true;
  }
  return nowa;
}

/**
 * Jedna akcja Celowania na kilku przeciwnikach (Podzielność Uwagi, Widzę was): dodajCelowanie po kolei na każdym celu.
 * Bez `wieleOznaczen` Oznaczenie zostaje tylko na ostatnim.
 * @returns {object[]} nowa lista
 */
export function dodajCelowanieWielu(lista, cele, opcje = {}) {
  return cele.reduce((l, cel) => dodajCelowanie(l, cel, opcje), lista);
}

/**
 * Kości z jednej Precyzji (ustawienie postaci, z zasad 1): pierwsza to zwykłe Celowanie (limit 3), następne
 * dochodzą do ataku ponad ten limit. 0 = samo przebicie Pancerza.
 */
export function kosciPrecyzji(ile = 1) {
  return { celowanie: ile > 0 ? 1 : 0, ponadLimit: Math.max(0, ile - 1) };
}

/**
 * Premia do ataku z wpisu i Odsłonięcia celu. Odsłonięcie wlicza się do limitu Celowania (razem najwyżej `limit`,
 * zwykle 3).
 * @returns {{celowanie: number, odsloniecie: number, precyzja: number, oznaczenie: boolean}}
 */
export function premiaAtaku(wpis, odsloniecie = 0, limit = MAX_CELOWANIA) {
  const max = Math.max(0, limit);
  const celowanie = Math.min(max, Math.max(0, wpis?.poziom ?? 0));
  const ods = Math.max(0, Math.min(odsloniecie, max - celowanie));
  return { celowanie, odsloniecie: ods, precyzja: Math.max(0, wpis?.precyzja ?? 0), oznaczenie: !!wpis?.oznaczenie };
}

/**
 * Lista po ataku na cel: wpis atakowanego traci Celowanie i Precyzję; z Oznaczeniem zostaje 1 Celowanie
 * (i wpis zostaje), bez — wpis znika. Inne wpisy bez zmian.
 * `jedenZnacznik` (Wybrana Ofiara): atak zużywa tylko ostatni znacznik, więc zostaje o 1 poziom mniej (z Oznaczeniem
 * co najmniej tyle, ile zostawia Oznaczenie); wpis bez Celowania i Oznaczenia znika.
 * `oznaczony`: cel liczy się jako Oznaczony bez znacznika Oznaczenia (Mordercze strzały: Krwawiący przeciwnik), więc też
 * zostaje mu 1 Celowanie, ale bez Celowania wpis znika.
 */
export function poAtaku(lista, cel, { jedenZnacznik = false, oznaczony = false } = {}) {
  const i = indeksWpisu(lista, cel);
  if (i < 0) return lista;
  const w = lista[i];
  const zostaje = w.oznaczenie || oznaczony ? Math.min(w.poziom, 1) : 0;
  const poziom = jedenZnacznik ? Math.max(zostaje, w.poziom - 1) : zostaje;
  if (!w.oznaczenie && poziom <= 0) return lista.filter((_, j) => j !== i);
  return lista.map((x, j) => j === i ? { ...x, poziom, precyzja: 0 } : x);
}

/** Migracja starych pól `walka.celowanie/oznaczenie/precyzja` na wpis „dowolny cel”. */
export function migrujCelowanie(walka) {
  // Tylko dane ze starymi polami (częściowe aktualizacje bez nich nie mogą wyczyścić listy).
  if (!walka || walka.cele || !("celowanie" in walka || "precyzja" in walka)) return walka;
  const poziom = Number(walka.celowanie) || 0, precyzja = Number(walka.precyzja) || 0;
  walka.cele = poziom > 0 || precyzja > 0
    ? [{ token: "", aktor: "", nazwa: "", img: "", poziom: Math.min(MAX_CELOWANIA, poziom), oznaczenie: !!walka.oznaczenie, precyzja }]
    : [];
  return walka;
}

/** Lista bez wpisów usuniętego żetonu (ta sama referencja, gdy nic nie usunięto). */
export function bezCelu(lista, token) {
  if (!token || !lista.some(w => w.token === token)) return lista;
  return lista.filter(w => w.token !== token);
}

/**
 * Atak jednym testem na kilka celów (Zamach, Młyniec, Szpica, Cięcie…): kości z Celowania pierwszego celu liczą się
 * tylko wobec niego (odpowiedzi graczy, gracze 3, docs/ODPOWIEDZI-GRACZY.md). To suma zaznaczonych pozycji okna ataku
 * oznaczonych `zCelowania` (Celowanie, Odsłonięcie, Celowanie innych postaci, kości Precyzji, kości atutów przy
 * Oznaczonym celu albo z warunkiem Celowania), najwyżej tyle, ile kości rzucono.
 * @param {{aktywne?: boolean, zCelowania?: boolean, wartosc?: number}[]} wiersze  pozycje wybrane w oknie ataku
 * @param {number} [kosci]  liczba rzuconych kości
 */
export function kosciCelowaniaPuli(wiersze = [], kosci = Infinity) {
  const suma = wiersze.filter(w => w.aktywne !== false && w.zCelowania).reduce((s, w) => s + Math.max(0, Number(w.wartosc) || 0), 0);
  return Math.max(0, Math.min(suma, kosci));
}

/**
 * Kości ataku liczone wobec celu nr `nr` karty: kości z Celowania rzucają się na końcu puli, więc pierwszy cel (0)
 * liczy całą pulę, a każdy następny pomija `kosciCelowania` ostatnich kości (odpowiedzi graczy, gracze 3,
 * docs/ODPOWIEDZI-GRACZY.md).
 * @param {number[]} wyniki
 * @param {number} [kosciCelowania]
 * @param {number} [nr]
 */
export function wynikiWobecCelu(wyniki, kosciCelowania = 0, nr = 0) {
  const k = nr > 0 ? Math.min(wyniki.length, Math.max(0, Math.floor(Number(kosciCelowania) || 0))) : 0;
  return k ? wyniki.slice(0, wyniki.length - k) : wyniki;
}

/**
 * Pozycje rzutu na kolejny cel ataku z osobnym testem na każdy cel (Nacięcie): wybór z okna pierwszego celu, ale
 * pozycje z Celowania (`zCelowania`) liczone dla tego celu (`wierszeCelu`). Pozycję z Celowania odznaczoną w oknie
 * gracz odznaczył też dla pozostałych celów. Stan zużywany przez test (Inspiracja, Osłabienie) ma tyle kości, ile
 * znaczników zostało po poprzednim rzucie (z `wierszeCelu`), a bez znaczników znika.
 * @param {object[]} wybrane      pozycje wybrane w oknie (pierwszy cel)
 * @param {object[]} wierszeCelu  pozycje okna ataku policzone dla tego celu
 * @returns {object[]}
 */
export function wierszeDlaCelu(wybrane, wierszeCelu) {
  const odznaczone = new Set(wybrane.filter(w => w.zCelowania && w.aktywne === false).map(w => w.etykieta));
  // Łza Szczęścia (jedna Łza na jeden test) i premia za pierwsze trafienie po przygotowaniu (raz po przygotowaniu,
  // gracze 28) liczą się tylko w rzucie na pierwszy cel.
  const jednorazowa = w => w.lzaSzczescia || w.pierwszeTrafienie;
  const wspolne = wybrane.filter(w => !w.zCelowania).map(w => {
    if (!w.aktywne) return w;
    if (jednorazowa(w)) return { ...w, aktywne: false };
    if (!w.zuzywa || !w.stan) return w;
    const teraz = wierszeCelu.find(x => x.stan === w.stan && x.zuzywa);
    return teraz ? { ...w, wartosc: teraz.wartosc } : { ...w, aktywne: false };
  });
  const celowanie = wierszeCelu.filter(w => w.zCelowania)
    .map(w => ({ ...w, aktywne: w.aktywne !== false && !odznaczone.has(w.etykieta) }));
  return [...wspolne, ...celowanie];
}
