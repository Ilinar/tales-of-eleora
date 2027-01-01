/**
 * Wartości wyliczane postaci (wzory z karty Roll20). Funkcja dopisuje pola do obiektu `system`.
 * Bez globali Foundry (testy w Node).
 */
import { ATRYBUTY, AKCJE_NA_TURE, REAKCJE_NA_TURE } from "../config.mjs";
import { kosciInicjatywy, turyBestii } from "./inicjatywa.mjs";
import { MAX_CELOWANIA } from "./celowanie.mjs";
import { premieStatystyk, premieLimitow, atrybutUnikuZAtutow, pancerzZamiastZbroi, mutacjeZAtutow, premieAtrybutow, atrybutyRowne } from "./atuty.mjs";
import { policzMagie, poziomAlchemii } from "./magia.mjs";
import { statystykiCoNajmniej, bezPremii } from "./efekty-rodzaje.mjs";

const n = v => Number(v) || 0;

/**
 * Tarcza zapisana przed poprawką (Kałkan, Tarcza, Pawęż z Parowaniem 0): premia tarczy działa tak samo w Zasłonie
 * i Parowaniu, więc Parowanie 0 przy premii Zasłony dostaje tę premię. Zmienia przekazany obiekt.
 * @param {{zaslona?: number, parowanie?: number}} dane  źródło danych tarczy
 */
export function migrujTarcze(dane) {
  if (dane && n(dane.zaslona) > 0 && "parowanie" in dane && n(dane.parowanie) === 0) dane.parowanie = n(dane.zaslona);
  return dane;
}
/**
 * Zasłona zapisana przed licznikiem (pole `uzyta`): `uzyta: true` to jedna Zasłona w tej turze. Zmienia przekazany
 * obiekt; dane z polem `ile` zostają bez zmian.
 * @param {{uzyta?: boolean, ile?: number}} zaslona  `system.zaslona` (źródło danych)
 */
export function migrujZaslone(zaslona) {
  if (!zaslona || typeof zaslona !== "object" || !("uzyta" in zaslona)) return zaslona;
  // Token niepołączony: Foundry składa jego stare `uzyta` z `ile: 0` aktora, więc `uzyta: true` wygrywa z zerem.
  if (!("ile" in zaslona) || (zaslona.uzyta && !Number(zaslona.ile))) zaslona.ile = zaslona.uzyta ? 1 : 0;
  delete zaslona.uzyta;
  return zaslona;
}

/** Czy postać się zasłania: Zasłona, Zasłona przeciw jednej postaci albo Falująca Zasłona (`bezPremii`). */
export const zaslaniaSie = zaslona => liczbaZaslon(zaslona) > 0 || !!zaslona?.przeciw || !!zaslona?.bezPremii;

/** Liczba Zasłon użytych w tej turze (stare `uzyta: true` = 1). */
export const liczbaZaslon = zaslona => Math.max(0, Math.floor(n(zaslona?.ile)) || (zaslona?.uzyta ? 1 : 0));

/**
 * Łączna premia kolejnych Zasłon w jednej turze. Pierwsza: `wartosc` (premia tarczy albo podstawa + reszta). Każda
 * następna: podstawa (1) + reszta, bo premię jednej tarczy dodaje się tylko raz na turę (walka.md). `reszta`: bonusy,
 * atrybuty, mod i premie z atutów (Zasłona Lewakiem), liczone przy każdej Zasłonie.
 * @param {{ile:number, wartosc:number, podstawa:number, reszta:number}} dane
 */
export function lacznaZaslona({ ile = 0, wartosc = 0, podstawa = 1, reszta = 0 } = {}) {
  const k = Math.max(0, Math.floor(n(ile)));
  return k ? n(wartosc) + (k - 1) * (n(podstawa) + n(reszta)) : 0;
}

/**
 * Zasłona przeciw jednej postaci (Przyjęcie, `system.zaslona.przeciw`: uuid aktora) jako pozycja okna obrony. Liczy się
 * jak kolejna Zasłona w tej turze: bez innych Zasłon pełna `wartosc`, po nich podstawa + reszta. Zaznaczona, gdy okno
 * zna atakującego i to ta postać; bez atakującego do zaznaczenia; przeciw innej postaci jej nie ma.
 * @param {{przeciw?: string, ile?: number, wartosc?: number, podstawa?: number, reszta?: number}} zaslona  `system.zaslona` po wyliczeniu
 * @param {string|null} atakujacy  uuid aktora atakującego albo null, gdy okno go nie zna
 * @returns {{wartosc: number, aktywne: boolean}|null}
 */
export function zaslonaPrzeciwWObronie(zaslona = {}, atakujacy = null) {
  if (!zaslona.przeciw || (atakujacy && atakujacy !== zaslona.przeciw)) return null;
  const ile = liczbaZaslon(zaslona);
  const dane = { wartosc: zaslona.wartosc, podstawa: zaslona.podstawa, reszta: zaslona.reszta };
  return { wartosc: lacznaZaslona({ ...dane, ile: ile + 1 }) - lacznaZaslona({ ...dane, ile }), aktywne: !!atakujacy };
}

const suma = lista => (lista ?? []).reduce((s, x) => s + n(typeof x === "object" ? x.wartosc : x), 0);

/**
 * Ruch w metrach po stanach: Zmrożenie odejmuje 1 m za każde nałożenie (nie poniżej 0), Powalenie zostawia najwyżej 1 m.
 * @param {number} ruch
 * @param {{zmrozenie?: number, powalenie?: number}} [stany]  stan → poziom
 */
export function ruchZeStanami(ruch, stany = {}) {
  const zmrozenie = n(stany?.zmrozenie);
  const poZmrozeniu = zmrozenie > 0 ? Math.max(Math.min(0, ruch), ruch - zmrozenie) : ruch;
  return n(stany?.powalenie) > 0 ? Math.min(1, poZmrozeniu) : poZmrozeniu;
}

/** Bazy Zdrowia z listy „Sposób naliczania Zdrowia”. */
export function bazaZdrowia(sposob, pule) {
  switch (sposob) {
    case "bestia": return 0;
    case "czlowiekSowa": return 9 + pule.sila + pule.wola;
    case "bestiaSowa": return pule.sila + pule.wola;
    default: return 9;
  }
}

/**
 * @param {object} s   system aktora (dane z DataModelu)
 * @param {object} [p] przedmioty: pancerze (założone), tarcze (używane), ciezar (suma ciężaru przedmiotów
 *                     liczonych do obciążenia), splendor (suma z ubioru i ozdób), atuty (efekty aktywnych
 *                     atutów z rules/atuty.efektyAtutow), rozwoj (wynik rules/rozwoj.kosztPostaci), lzy (liczba Łez Svara,
 *                     rules/heroizm.liczbaLez), instrument (premia Instrumentu Barda, rules/bard.premiaInstrumentu),
 *                     korektyPd (ręcznie zmienione koszty zakupów, rules/wykup.sumaKorekt),
 *                     stany (stan → poziom: Zmrożenie i Powalenie zmniejszają Ruch)
 * @returns {object}   ten sam `s` z dopisanymi wartościami
 */
export function policzPochodne(s, p = {}) {
  const pancerze = p.pancerze ?? [];
  const tarcze = p.tarcze ?? [];

  // Pule atrybutów = wartość + Mod + poziomy z atutów i efektów (Olbrzym, błogosławieństwa, mikstury). Efekt
  // `atrybutRowny` (Kształt Bestii) zastępuje wartość atrybutu liczbą.
  const zAtutow = premieAtrybutow(p.atuty ?? []);
  const rowne = atrybutyRowne(p.atuty ?? []);
  const pule = {};
  for (const k of Object.keys(ATRYBUTY)) {
    const a = s.atrybuty[k];
    a.pula = n(k in rowne ? rowne[k] : a.wartosc) + n(a.mod) + n(zAtutow[k]);
    pule[k] = a.pula;
  }
  const zAtrybutow = lista => (lista ?? []).reduce((acc, k) => acc + (pule[k] ?? 0), 0);
  // Premie z atutów (efekty „statystyka”), np. Gruba Skóra: Pancerz +1.
  const atut = premieStatystyk(p.atuty ?? [], pule);
  const za = k => n(atut[k]);
  // Mutacje z atutów (Dotknięty Mgłą): Zdrowie i Splendor niżej.
  s.mutacje = mutacjeZAtutow(p.atuty ?? []);

  // Zdrowie: Krzepa² + baza + atrybuty + bonusy − mutacje. Krzepa bez Moda, jak w Roll20, ale z poziomami z atutów
  // i efektów (Pot Jaryły: +2 Krzepy). Krzepa równa liczbie z Kształtu Bestii nie zmienia Zdrowia („Życie nie ulega zmianie”).
  const krzepa = n(s.atrybuty.krzepa.wartosc) + n(zAtutow.krzepa);
  // Ręczne pola mutacji (z Roll20) liczą się tylko u postaci bez atutów mutacji, żeby nie odjąć Zdrowia dwa razy.
  const z = s.zdrowie;
  const mutacjeReczne = s.mutacje.poziomy ? 0 : n(z.mutacje1) + 2 * n(z.mutacje2);
  z.max = krzepa ** 2 + bazaZdrowia(z.sposob, pule) + zAtrybutow(z.atrybuty)
    + suma(z.bonusy) - mutacjeReczne - s.mutacje.zdrowie + za("zdrowie");
  z.value = z.max - n(z.fizyczne) - n(z.obuchowe);

  // Zatrucie (Wytrzymałość): 2 × Krzepa + bonusy.
  s.zatrucie.max = 2 * krzepa + suma(s.zatrucie.bonusy) + zAtrybutow(s.zatrucie.atrybuty) + za("zatrucie");

  // Pancerz i Odporność: suma z założonych pancerzy + modyfikator ręczny.
  // Pancerz zamiast zbroi (Postawa Róży): zastępuje Pancerz z pancerzy, gdy jest wyższy.
  const zbroja = Math.max(pancerze.reduce((a, x) => a + n(x.pancerz), 0), pancerzZamiastZbroi(p.atuty ?? [], pule));
  s.pancerz.wartosc = zbroja + n(s.pancerz.mod) + za("pancerz");
  s.odpornosc.wartosc = pancerze.reduce((a, x) => a + n(x.odpornosc), 0) + n(s.odpornosc.mod) + za("odpornosc");
  // Efekty: Pancerz i Odporność co najmniej tyle co rzucającego (Lojalność), a bez nich w ogóle (Zemsta; wygrywa).
  const coNajmniej = statystykiCoNajmniej(p.atuty ?? [], pule);
  const bez = bezPremii(p.atuty ?? []);
  for (const k of ["pancerz", "odpornosc"]) {
    if (k in coNajmniej) s[k].wartosc = Math.max(s[k].wartosc, coNajmniej[k]);
    if (bez.has(k)) s[k].wartosc = 0;
  }

  // Obrona = Zręczność + Intuicja + Obrona pancerzy + bonusy + atrybuty + mod.
  // Bez premii do Obrony z Pancerza (Litania Pękniętej Ziemi).
  s.obrona.wartosc = pule.zrecznosc + pule.intuicja + (bez.has("obronaPancerza") ? 0 : pancerze.reduce((a, x) => a + n(x.obrona), 0))
    + suma(s.obrona.bonusy) + zAtrybutow(s.obrona.atrybuty) + n(s.obrona.mod) + za("obrona");

  // Zasłona i Parowanie: „1 lub bonus wynikający z Tarczy” (walka.md): bez tarczy podstawa (1), z używaną tarczą jej
  // premia zamiast podstawy; do tego bonusy + atrybuty + mod.
  // `tarcza`: sama premia z tarcz. `zastepowana`: część z zasady „1 lub bonus z Tarczy” (z tarczą jej premia, bez
  // tarczy podstawa); Charyzmatyczna Obrona zastępuje ją atrybutem w oknie obrony.
  const zTarcza = tarcze.length > 0;
  s.zaslona.tarcza = tarcze.reduce((a, x) => a + n(x.zaslona), 0);
  s.zaslona.zastepowana = zTarcza ? s.zaslona.tarcza : n(s.zaslona.podstawa);
  s.zaslona.reszta = suma(s.zaslona.bonusy) + zAtrybutow(s.zaslona.atrybuty) + n(s.zaslona.mod) + za("zaslona");
  s.zaslona.wartosc = s.zaslona.zastepowana + s.zaslona.reszta;
  // Kolejne Zasłony w tej turze: `ile` użyć, `uzyta` (czy działa), `laczna` (premia do Obrony ze wszystkich).
  s.zaslona.ile = liczbaZaslon(s.zaslona);
  s.zaslona.uzyta = s.zaslona.ile > 0;
  s.zaslona.laczna = lacznaZaslona({ ile: s.zaslona.ile, wartosc: s.zaslona.wartosc, podstawa: s.zaslona.podstawa, reszta: s.zaslona.reszta });
  s.parowanie.wartosc = (zTarcza ? tarcze.reduce((a, x) => a + n(x.parowanie), 0) : n(s.parowanie.podstawa))
    + suma(s.parowanie.bonusy) + zAtrybutow(s.parowanie.atrybuty) + n(s.parowanie.mod) + za("parowanie");

  // Unik: atrybut (domyślnie Zręczność, atut „zamiana: unik” go zastępuje) + bonusy + atrybuty + mod.
  const zamianaUniku = atrybutUnikuZAtutow(p.atuty ?? []);
  s.unik.atrybutAtutu = zamianaUniku ? { ...zamianaUniku, etykieta: `EL.AtrybutDopelniacz.${zamianaUniku.atrybut}` } : null;
  s.unik.atrybutRzutu = zamianaUniku?.atrybut ?? s.unik.atrybut;
  s.unik.wartosc = (pule[s.unik.atrybutRzutu] ?? 0) + suma(s.unik.bonusy) + zAtrybutow(s.unik.atrybuty) + n(s.unik.mod) + za("unik");

  // Prędkość: 3 m albo atrybut, + atrybut bonusowy + bonusy.
  const bazaRuchu = s.ruch.sposob in pule ? pule[s.ruch.sposob] : 3;
  s.ruch.bezStanow = bazaRuchu + (pule[s.ruch.atrybut] ?? 0) + suma(s.ruch.bonusy) + za("ruch");
  s.ruch.wartosc = ruchZeStanami(s.ruch.bezStanow, p.stany);

  // Ciężar: własny + przedmioty (bez schowka).
  // Atuty mogą zmniejszyć ciężar wyposażenia (statystyka „ciezar”, wartość ujemna), ale nie poniżej 0.
  // Limit (udźwig) zależy od Siły (ustalenie z autorem, 2026-12-16) + poprawka ręczna + atuty („udzwig”).
  // „ciezarPancerza” (Pancerny) zmienia ciężar każdego założonego pancerza osobno, nie poniżej 0.
  const zPancerzy = pancerze.reduce((a, x) => a + Math.max(-n(x.ciezar), za("ciezarPancerza")), 0);
  const wyposazenie = Math.max(0, n(p.ciezar) + zPancerzy + za("ciezar"));
  // Rzeczy ponad limit miejsc (rules/miejsca.mjs) dają po 1 Ciężaru; ulgi dotyczą ciężaru samych rzeczy, więc ich nie zmniejszają.
  const nadmiar = { bron: n(p.nadmiar?.bron), przedmioty: n(p.nadmiar?.przedmioty), plecak: n(p.nadmiar?.plecak) };
  const setne = x => Math.round(x * 100) / 100;
  s.ciezar.wartosc = setne(n(s.ciezar.wlasny) + wyposazenie + nadmiar.bron + nadmiar.przedmioty + nadmiar.plecak);
  // Z czego składa się Ciężar: suma pozycji to zawsze `wartosc`. „atuty” to tyle, ile ulga naprawdę odjęła.
  const pancerz = pancerze.reduce((a, x) => a + n(x.ciezar), 0) + zPancerzy;
  s.ciezar.rozbicie = [
    ["wlasny", n(s.ciezar.wlasny)], ["pancerz", pancerz], ["tarcza", n(p.niesie?.tarcze)], ["bron", n(p.niesie?.bron)],
    ["przedmioty", n(p.niesie?.przedmioty)], ["atuty", wyposazenie - n(p.ciezar) - zPancerzy],
    ["bronPonad", nadmiar.bron], ["przedmiotyPonad", nadmiar.przedmioty], ["plecakPonad", nadmiar.plecak]
  ].map(([klucz, wartosc]) => ({ klucz, wartosc: setne(wartosc) })).filter(x => x.wartosc);
  s.ciezar.max = Math.round((pule.sila + n(s.ciezar.mod) + za("udzwig")) * 100) / 100;
  s.ciezar.przeciazony = s.ciezar.wartosc > s.ciezar.max;

  // Splendor: bazowy + ubiór i ozdoby.
  s.splendor.wartosc = n(s.splendor.bazowy) + n(p.splendor) + za("splendor") - s.mutacje.splendor;

  // Hart = Intelekt + Wola + Splendor; Zwinność = Siła + Zręczność; Odskok = Zwinność (wzory z Roll20),
  // do każdej dochodzą bonusy, atrybuty i mod.
  s.hart ??= {}; s.zwinnosc ??= {}; s.odskok ??= {};
  s.hart.wartosc = pule.intelekt + pule.wola + s.splendor.wartosc + n(s.hart.mod)
    + zAtrybutow(s.hart.atrybuty) + suma(s.hart.bonusy) + za("hart");
  s.zwinnosc.wartosc = pule.sila + pule.zrecznosc + n(s.zwinnosc.mod)
    + zAtrybutow(s.zwinnosc.atrybuty) + suma(s.zwinnosc.bonusy) + za("zwinnosc");
  s.odskok.wartosc = s.zwinnosc.wartosc + n(s.odskok.mod)
    + zAtrybutow(s.odskok.atrybuty) + suma(s.odskok.bonusy) + za("odskok");

  // Magia (Moc, Koncentracja z premią „statystyka: koncentracja”) i Poziom Alchemii.
  policzMagie(s, { premiaKoncentracji: za("koncentracja"), premiaInstrumentu: p.instrument?.wartosc ?? 0 });
  s.alchemia ??= {};
  s.alchemia.poziom = poziomAlchemii(s);

  // Inicjatywa: tyle k6, ile wynosi Intuicja (bonus dochodzi do wyniku w formule).
  // Premia z atutów (np. Pierwsza Blizna +3) dochodzi do wyniku jak bonus z karty (FORMULY_INICJATYWY).
  s.inicjatywa = { kosci: kosciInicjatywy(pule.intuicja), premia: za("inicjatywa") };

  // Heroizm: maksymalnie tyle Kości, ile wynosi Wola.
  s.heroizm.max = pule.wola + za("heroizm");
  // Kości na sesję poza limitem z Woli (Szczęściarz): ile dostaje postać na początku sesji.
  s.heroizm.sesjiMax = Math.max(0, za("heroizmSesji"));
  // Bez atutu (np. usunięty Szczęściarz) zapisane kości na sesję przepadają: karta ich nie pokazuje, więc nie wolno ich wydać.
  if (typeof s.heroizm.sesji === "number") s.heroizm.sesji = Math.min(s.heroizm.sesji, s.heroizm.sesjiMax);
  // Kości Brawury (Lwia Brawura, `statystyka: brawura`): ile wraca po Odpoczynku; 0 = postać ich nie odnawia.
  s.heroizm.brawuraMax = Math.max(0, za("brawura"));
  // Łzy Svara: tyle, ile ich postać ma w ekwipunku (p.lzy), minus wydane od ostatniego odnowienia.
  s.heroizm.lzyMax = n(p.lzy);
  s.heroizm.lzy = Math.max(0, s.heroizm.lzyMax - n(s.heroizm.lzyZuzyte));

  // Limity ekonomii akcji na turę (atuty mogą je podnieść).
  const limity = premieLimitow(p.atuty ?? []);
  s.akcje ??= {}; s.reakcje ??= {};
  s.akcje.max = AKCJE_NA_TURE + limity.akcje;
  s.reakcje.max = REAKCJE_NA_TURE + limity.reakcje;
  // Najwięcej Celowania na jednym przeciwniku (zwykle 3; Celność +1, Utrata Oka −1).
  if (s.walka) s.walka.maxCelowania = Math.max(0, MAX_CELOWANIA + limity.celowanie);

  // Doświadczenie. Wydane PD = koszt tego, co jest na karcie + ręczne poprawki (ujemna zmniejsza wydatki).
  const pd = s.pd;
  pd.zdobyte = suma(pd.przychody);
  pd.koszty = p.rozwoj?.grupy ?? [];
  pd.poprawki = suma(pd.rozchody);
  // Ręcznie zmienione koszty wykupionych poziomów (rules/wykup.mjs → sumaKorekt).
  pd.korekty = n(p.korektyPd);
  pd.wydane = n(p.rozwoj?.razem) + pd.poprawki + pd.korekty;
  pd.negatywne = n(p.rozwoj?.negatywne);
  // Bez limitu: do ostrzeżeń w kreatorze i na zakładce Doświadczenie (rules/tworzenie.mjs → sumaNegatywnych).
  for (const k of ["negatywneRazem", "negatywneSztuk", "przepada"]) pd[k] = n(p.rozwoj?.[k]);
  // Zasada domowa: PD zamiast powtórzonej umiejętności startowej (rules/rozwoj.mjs → pdZPowtorzonych).
  pd.powtorzone = n(p.rozwoj?.powtorzone);
  pd.max = n(pd.start) + pd.negatywne + pd.powtorzone + n(pd.bonus) + pd.zdobyte;
  pd.wartosc = pd.max - pd.wydane;
  pd.poziom = Math.max(0, Math.floor((pd.max - 250) / 50));

  return s;
}

/**
 * Ile Akcji i Reakcji postać dostaje na początku tury: Paraliż zabiera wszystkie, Oszołomienie zostawia najwyżej jedną
 * Akcję. `limitAkcji`, `limitReakcji`: Tura Zaskoczenia.
 */
export function pulaTury({ akcje = AKCJE_NA_TURE, reakcje = REAKCJE_NA_TURE, limitAkcji = Infinity, limitReakcji = Infinity, oszolomienie = false, paraliz = false } = {}) {
  if (paraliz) return { akcje: 0, reakcje: 0 };
  return { akcje: Math.min(akcje, limitAkcji, oszolomienie ? 1 : Infinity), reakcje: Math.min(reakcje, limitReakcji) };
}

/** Czy zmiana danych postaci zużywa Akcję albo Reakcję (licznik spada). `s`: system sprzed zmiany, `zmiany`: nowe liczniki. */
export const zuzywaDzialanie = (s, { akcje, reakcje } = {}) => (akcje !== undefined && Number(akcje) < Number(s.akcje?.wartosc))
  || (reakcje !== undefined && Number(reakcje) < Number(s.reakcje?.wartosc));

/**
 * Wartości wyliczane bestii (Księga Bestii, „Statystyki Bestii”). Najpierw liczy się jak postać
 * (Obrona = Zręczność + Intuicja, Pancerz, stany…), potem dochodzą zasady bestii:
 * - Atak (pula) = Siła + Zręczność, Obrażenia = Siła;
 * - Życie = Krzepa² (sposób naliczania „bestia”), Ruch = Krzepa (sposób ruchu „krzepa”) – ustawiane w danych;
 * - Poziom Umiejętności = Intelekt, więc pula każdej umiejętności = atrybut + Intelekt;
 * - limity Akcji i Reakcji z bloku bestii;
 * - tury w rundzie z Intuicji (Intuicja 6: dwie tury, walka/druga-tura.mjs).
 * @param {object} s   system bestii
 * @param {object} [p] jak w policzPochodne
 */
export function policzPochodneBestii(s, p = {}) {
  policzPochodne(s, p);
  const b = s.bestia;
  const pule = Object.fromEntries(Object.keys(ATRYBUTY).map(k => [k, s.atrybuty[k].pula]));
  b.atak = pule.sila + pule.zrecznosc + n(b.modAtaku);
  b.obrazenia = pule.sila + n(b.modObrazen);
  b.poziomUmiejetnosci = Math.max(0, pule.intelekt);
  for (const u of Object.values(s.umiejetnosci ?? {})) u.poziom = b.poziomUmiejetnosci;
  const limity = premieLimitow(p.atuty ?? []);
  s.akcje.max = n(b.akcje) + limity.akcje;
  s.reakcje.max = n(b.reakcje) + limity.reakcje;
  b.dzialaniaPoziom = Math.max(1, Math.min(3, pule.intelekt));
  b.tury = turyBestii(pule.intuicja);
  return s;
}
