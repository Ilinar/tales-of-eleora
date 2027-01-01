/** Testy: umiejętności, atrybutu, Specjalne Rzuty, Odpoczynek. Wspólny przebieg: okno → rzut → karta czatu. */
import { SYSTEM_ID, ATRYBUTY, UMIEJETNOSCI, STATYSTYKI_TESTU } from "../config.mjs";
import { zrodlaTestu, zrodlaZeStanow, zakresyTestu, rozpiszZamiane, zamianyNaPoczatek, tylkoWybranyAtak } from "../rules/pule.mjs";
import { oknoTestu, bezOkna } from "../apps/okno-testu.mjs";
import { rzucPula } from "./rzut.mjs";
import { utworzKarte, ocenKarte, wynikAkcjiOkna } from "../czat/karty.mjs";
import { dopiszAkcje } from "../rules/dziennik-okna.mjs";
import { wierszePuliZAtutow, zamianyAtrybutu, puleAtrybutow, puleIPoziomy, wierszeHartuZAtutow, karaHartu, zamianyUmiejetnosciZAtutow,
  wierszeTrudnosciZAtutow, trudnoscPoAtutach, napisTrudnosci, karaCiemnosci, wlaczWarunki, jedenZGrupy } from "../rules/atuty.mjs";
import { celeSporu, kluczTestu, nazwaTestu, opcjeTestow, testZKlucza } from "./spor.mjs";
import { testyCiagleNa } from "../rules/ciagly.mjs";
import { odnowPoOdpoczynku, wierszLzySzczescia, wydajZasob } from "../rules/heroizm.mjs";
import { masciOdpoczynku, wybraneMasci } from "../rules/odpoczynek.mjs";
import { celeOkna, poOdpoczynku } from "../rules/okno.mjs";
import { naCzat } from "../czat/wiadomosci.mjs";
import { efektyRzutu } from "../rules/towarzysze.mjs";
import { dodajLiczbyPolozenia } from "../rules/polozenie.mjs";
import { pelneZatrucie } from "../rules/rany.mjs";
import { warunkiWlasne, wskazaneDalejNiz, uzbrojeniObok } from "./polozenie.mjs";
import { przyciskiOkazji } from "./zdarzenia-magii.mjs";
import { zasiegICeleOkrzyku, uwagiOkrzyku, wierszeOkrzykuBestii } from "../rules/okrzyki.mjs";
import { kosztZWierszy } from "../rules/ulgi.mjs";
import { wierszeUlg, zapiszDzialanie } from "./ulgi.mjs";
import { zdarzenieReakcji } from "../rules/zdarzenia-akcji.mjs";
import { nadpobudliwosc } from "./zdarzenia-akcji.mjs";

import { znacznikiJednorazowe, wierszZnacznikaTestu, zuzywaZnacznikTestu } from "../rules/znaczniki.mjs";

/** Modyfikator grupy atrybutu (Fizyczny/Psychiczny). */
export function modGrupy(aktor, atrybut) {
  const grupa = ATRYBUTY[atrybut].grupa;
  return { etykieta: `EL.Mod.${grupa}`, wartosc: aktor.system.modyfikatory[grupa] };
}

/** Wiersze stanów dla zakresów (np. ["wszystkie", "fizyczne"]). Stany zużywalne są zaznaczone. */
export function wierszeStanow(aktor, zakresy) {
  return zrodlaZeStanow(aktor.stany, zakresy, aktor.system.modDomyslne.stany);
}

/** Nazwane bonusy umiejętności jako nieaktywne wiersze do zaznaczenia w oknie. */
function wierszeBonusow(aktor, umiejetnosc) {
  return (aktor.system.umiejetnosci[umiejetnosc]?.bonusy ?? [])
    .filter(b => b.nazwa || b.wartosc)
    .map(b => ({ etykieta: b.nazwa || game.i18n.localize("EL.Test.bonus"), wartosc: b.wartosc, aktywne: false }));
}

/**
 * Wiersze testu umiejętności, samego atrybutu albo statystyki (`{statystyka}`: Hart, Zwinność, Odskok, Bieg).
 * Ten sam opis testu trafia do Wsparcia i do odpowiedzi w teście spornym.
 */
export function wierszeTestu(aktor, { atrybut, umiejetnosc = null, statystyka = null, cele = [] }) {
  if (statystyka) return wierszeStatystyki(aktor, statystyka);
  const s = aktor.system;
  const wiersze = zrodlaTestu({
    atrybut: { etykieta: ATRYBUTY[atrybut].etykieta, ...s.atrybuty[atrybut] },
    umiejetnosc: umiejetnosc ? { etykieta: UMIEJETNOSCI[umiejetnosc].etykieta, ...s.umiejetnosci[umiejetnosc] } : null,
    modGrupy: modGrupy(aktor, atrybut),
    globalny: s.modyfikatory.globalny
  });
  wiersze.push(...wierszeStanow(aktor, zakresyTestu(ATRYBUTY[atrybut].grupa, umiejetnosc)));
  if (umiejetnosc) {
    // Atrybut, umiejętność i jej Bonus: te wiersze wyłącza zamiana umiejętności z atutu.
    for (const w of wiersze.slice(0, s.umiejetnosci[umiejetnosc].bonus ? 3 : 2)) w.zastepowany = true;
    wiersze.push(...wierszeBonusow(aktor, umiejetnosc));
  }
  // Ciemność utrudnia też wypatrywanie (zasady, „Ciemność”), gdy szukany cel jest w ciemności: do zaznaczenia.
  // Atut może zdjąć albo zmniejszyć karę (Nocny Łowca, Srebrnooki).
  if (umiejetnosc === "percepcja") {
    const c = karaCiemnosci(s.atuty ?? [], s.modDomyslne.ciemnosc);
    wiersze.push({ etykieta: "EL.Walka.ciemnosc", wartosc: c.wartosc, aktywne: false, ...(c.zrodlo ? { opis: c.zrodlo } : {}) });
  }
  const pule = puleAtrybutow(s);
  wiersze.push(...wierszeAtutowTestu(aktor, ["test", atrybut, umiejetnosc, ...cele].filter(Boolean)));
  if (umiejetnosc) {
    wiersze.push(...wierszeZamianyAtrybutu(s.atuty ?? [], { umiejetnosc, atrybut, pule }));
    wiersze.push(...wierszeZamianyUmiejetnosci(aktor, { umiejetnosc, atrybut }));
  }
  return zamianyNaPoczatek(jedenZGrupy(wiersze));
}

/** Kości z atutów w teście (efekty `pula` z podanymi celami), z warunkami, które system sprawdza sam. */
function wierszeAtutowTestu(aktor, cele) {
  const s = aktor.system;
  // U bestii także efekty właścicieli dla Zwierzęcego Towarzysza (Wyczucie Sterowania: Sterowanie do Biegania).
  // Warunki z położenia żetonu (Nogi za pas: przeciwnik obok) zaznaczają pozycję same.
  const wlasne = warunkiWlasne(aktor);
  // Pełny poziom Zatrucia (Gawędziarz): z karty postaci, także bez walki i mapy.
  const spelnione = { ...wlasne.spelnione, pelneZatrucie: pelneZatrucie(s.zatrucie) };
  return wierszePuliZAtutow(dodajLiczbyPolozenia(wlaczWarunki(efektyRzutu(aktor, game.actors), spelnione), wlasne.liczby), cele, puleIPoziomy(s));
}

/**
 * Wiersze Okrzyku bestii: tyle kości, ile ma Ataku (rules/okrzyki.mjs → wierszeOkrzykuBestii), modyfikatory z karty,
 * stany działające na Atak oraz premie i kary do każdego testu, Siły i Zręczności. Premie tylko do ataku
 * (Celowanie, Pikowanie) tu nie wchodzą.
 */
export function wierszeTestuOkrzykuBestii(aktor) {
  const wiersze = wierszeOkrzykuBestii(aktor.system);
  const grupa = modGrupy(aktor, "sila");
  if (grupa.wartosc) wiersze.push(grupa);
  const globalny = aktor.system.modyfikatory.globalny;
  if (globalny) wiersze.push({ etykieta: "EL.Mod.globalny", wartosc: globalny });
  return [...wiersze, ...wierszeStanow(aktor, ["wszystkie", "atak"]), ...wierszeAtutowTestu(aktor, ["test", "sila", "zrecznosc"])];
}

/**
 * Inna umiejętność zamiast zwykłej z atutów (efekt „zamianaUmiejetnosci”) jako wiersze okna: przełącznik z opisem
 * „rzut: Zręczność + Akrobatyka” i wiersze nowego atrybutu i umiejętności, które zastępują zwykłe
 * (rules/pule.mjs → rozpiszZamiane). Pula liczy atrybut, umiejętność z bonusem, modyfikator grupy, kości z atutów dla
 * tego atrybutu i umiejętności oraz (w teście, nie w ataku) stany zależne od grupy atrybutu. Używa jej też okno ataku
 * (walka/atak.mjs) z `bron`: wtedy działają też efekty z celem „atak” i zawężeniem do broni.
 */
export function wierszeZamianyUmiejetnosci(aktor, { umiejetnosc, atrybut, bron = null, wOkrzyku = false }) {
  const s = aktor.system, atuty = s.atuty ?? [];
  if (!atuty.some(e => e.rodzaj === "zamianaUmiejetnosci")) return [];
  const pule = puleAtrybutow(s);
  const suma = w => w.filter(x => x.aktywne !== false).reduce((a, x) => a + (Number(x.wartosc) || 0), 0);
  const pula = (atr, um) => (pule[atr] ?? 0) + (Number(s.umiejetnosci?.[um]?.poziom) || 0) + (Number(s.umiejetnosci?.[um]?.bonus) || 0)
    + (Number(modGrupy(aktor, atr).wartosc) || 0) + suma(wierszePuliZAtutow(atuty, [atr, um], pule))
    + (bron ? 0 : suma(wierszeStanow(aktor, zakresyTestu(ATRYBUTY[atr].grupa, um))));
  const L = k => game.i18n.localize(k);
  const poziom = um => Number(s.umiejetnosci?.[um]?.poziom) || 0, bonus = um => Number(s.umiejetnosci?.[um]?.bonus) || 0;
  return zamianyUmiejetnosciZAtutow(atuty, { umiejetnosc, atrybut, bron, pula, wOkrzyku }).flatMap((w, i) => {
    const nazwa = L(UMIEJETNOSCI[w.umiejetnosc].etykieta);
    const opis = game.i18n.format("EL.Atut.zamianaUmiejetnosciOpis", { atrybut: L(ATRYBUTY[w.atrybut].etykieta), umiejetnosc: nazwa });
    return rozpiszZamiane({ ...w, opis }, {
      klucz: `${umiejetnosc}:${wOkrzyku ? "okrzyk" : "test"}:${i}`, zwykla: (pule[atrybut] ?? 0) + poziom(umiejetnosc) + bonus(umiejetnosc),
      atrybut: { etykieta: ATRYBUTY[w.atrybut].etykieta, wartosc: pule[w.atrybut] ?? 0 },
      umiejetnosc: { etykieta: `${nazwa} (${w.etykieta})`, wartosc: poziom(w.umiejetnosc) },
      bonus: { etykieta: "EL.Test.bonusUmiejetnosci", wartosc: bonus(w.umiejetnosc) },
      reszta: L("EL.Atut.zamianaReszta") });
  });
}

/**
 * Zamiana atrybutu z atutów (efekt „zamiana”) jako wiersze okna: różnica pul z opisem „Siła zamiast Charyzmy”.
 * Używa jej też okno ataku (walka/atak.mjs).
 */
export function wierszeZamianyAtrybutu(efekty, test) {
  const L = k => game.i18n.localize(k);
  return zamianyAtrybutu(efekty, test).map(w => ({
    ...w, opis: game.i18n.format("EL.Atut.zamianaOpis", { nowy: L(ATRYBUTY[w.atrybut]?.etykieta ?? w.atrybut), stary: L(`EL.AtrybutDopelniacz.${w.zamiast}`) })
  }));
}

/**
 * Wspólny przebieg testu.
 * @param {Actor} aktor
 * @param {object} o
 * @param {string} o.tytul
 * @param {object[]} o.wiersze
 * @param {boolean} [o.szybki]        Shift: bez okna
 * @param {string} [o.rodzaj="test"]  test | atak | obrona
 * @param {number} [o.prog=4]
 * @param {boolean} [o.trudnosc=true] czy pytać o Trudność
 * @param {object} [o.dodatki]        pola dopisywane do danych karty (atak, odpowiedz, odpoczynek…)
 * @param {Function} [o.przedRzutem]  (wybor) => void|false; może zmienić wybór albo przerwać
 * @param {object[]} [o.dodatkoweRzuty]  np. rzut miejsca trafienia
 * @param {string} [o.spor]          klucz testu (kluczTestu); gdy są zaznaczone cele, okno proponuje test sporny
 * @param {{cios: string, rzut: string}|null} [o.uwagiRzutu]  uwagi okna zależne od pozycji „Rzut” (walka/atak.mjs)
 * @param {string} [o.umiejetnosc]   umiejętność testującego dla atutów obniżających Hart przeciwnika (domyślnie
 *   z `dodatki.test`; okrzyk podaje swoją)
 * @param {object} [o.gotowyWybor]   wybór bez okna, już ustalony (kolejny rzut Nacięcia: pozycje z okna pierwszego
 *   celu); `warunki` w nim to warunki na kartę
 * @param {Item} [o.ciagly]          próba tego testu ciągłego (rzut z ramki „Testy ciągłe”)
 * @param {boolean} [o.doliczCiagly] zwykły test z karty: okno ma pole „Dolicz do testu ciągłego”, gdy postać ma test
 *   ciągły na ten test (`dodatki.test`)
 * @param {() => object} [o.flagi]   dodatkowe flagi systemu na wiadomości z kartą, liczone po zamknięciu okna
 * @returns {Promise<{message: ChatMessage, karta: object, ocena: object, wybor: object}|null>}
 */
export async function przeprowadzTest(aktor, { tytul, podtytul = "", wiersze, szybki = false, rodzaj = "test", prog = 4,
  trudnosc = true, domyslnaTrudnosc = 0, wzmocnienia = null, minimum = 0, dodatki = {}, przedRzutem = null,
  dodatkoweRzuty = [], uwaga = "", uwagiRzutu = null, spor = null, umiejetnosc = null, gotowyWybor = null, ciagly = null, doliczCiagly = false, dzialanie = null, flagi = null }) {
  // Nadpobudliwość: to samo działanie co ostatnio zaznacza karę z atutu (walka/zdarzenia-akcji.mjs).
  if (dzialanie && !gotowyWybor) {
    const n = nadpobudliwosc(aktor, wiersze, dzialanie);
    wiersze = n.wiersze;
    uwaga = [uwaga, n.uwaga].filter(Boolean).join(" ");
  }
  // Jednorazowy znacznik testu (Litania Wiekuistej Obecności, rules/znaczniki.mjs): okno ma pozycję „zużyj”, zaznaczoną;
  // gracz może ją odznaczyć (system śledzi, nie blokuje). Zaznaczona: karta go wymienia, a po rzucie znika.
  const znaczniki = gotowyWybor ? [] : znacznikiJednorazowe(aktor.items ?? [], "test");
  const wierszZnacznika = wierszZnacznikaTestu(znaczniki, {
    etykieta: game.i18n.format("EL.Znacznik.zuzyjTest", { nazwy: znaczniki.map(i => i.name).join(", ") }),
    opis: game.i18n.localize("EL.Znacznik.zuzyjTestOpis")
  });
  if (wierszZnacznika) wiersze = [...wiersze, wierszZnacznika];
  // Test ciągły (rules/ciagly.mjs): próba z ramki nie ma Trudności, a zwykły test może dopisać sukcesy do testu ciągłego.
  if (ciagly) { trudnosc = false; uwaga = [uwaga, napisCiaglego(ciagly)].filter(Boolean).join(" "); }
  // Test sporny: tylko z okna (Shift+klik rzuca zwykły test), gdy są zaznaczone cele inne niż testujący.
  const cele = spor && !szybki && !gotowyWybor ? celeSporu(aktor) : [];
  // Atuty obniżające Hart przeciwnika (Przekonujący…): tylko gdy jest z kim się spierać.
  if (cele.length) wiersze = [...wiersze, ...wierszeHartuZAtutow(aktor.system.atuty ?? [], umiejetnosc ?? dodatki.test?.umiejetnosc ?? null)
    .map(w => ({ ...w, opis: game.i18n.format("EL.Spor.hartOpis", { ile: w.hartPrzeciwnika }) }))];
  // Atuty ułatwiające test (Cyrulik: Medycyna o 1 łatwiejsza): tylko w teście z karty (umiejętność, atrybut, statystyka).
  if (trudnosc && dodatki.test) wiersze = [...wiersze, ...wierszeTrudnosciZAtutow(aktor.system.atuty ?? [], ["test", dodatki.test.umiejetnosc].filter(Boolean))
    .map(w => ({ ...w, opis: game.i18n.format(napisTrudnosci(w.ulgaTrudnosci), { ile: Math.abs(w.ulgaTrudnosci) }) }))];
  // Okno Okrzyku (dodatki.okrzyk, walka/magia.mjs → rzutOkrzyku): zamiany tylko dla Okrzyków i ostrzeżenia o celach.
  if (dodatki.okrzyk && !gotowyWybor) ({ wiersze, uwaga } = dodatkiOkrzyku(aktor, wiersze, uwaga, umiejetnosc, szybki, dodatki.okrzyk.wszyscy));
  // Łza Szczęścia: przed każdym testem (także atakiem i obroną) wydaje Łzę i dodaje Wola + 1 sukcesów.
  const lza = wierszLzySzczescia(aktor.system.skrypty, aktor.system.heroizm, aktor.system.atrybuty?.wola?.pula);
  if (lza) wiersze = [...wiersze, { ...lza, opis: game.i18n.format("EL.Test.lzaSzczesciaOpis", { ile: lza.lzaSzczescia, zostalo: aktor.system.heroizm.lzy }) }];
  const opcjeSporu = cele.length ? { cele: cele.map(c => c.nazwa).join(", "), opcje: opcjeTestow({ obrona: !dodatki.okrzyk }), domyslny: spor } : null;
  const ciagle = !ciagly && doliczCiagly && dodatki.test && !gotowyWybor ? testyCiagleNa(aktor.items, kluczTestu(dodatki.test)) : [];
  const opcjeCiaglych = ciagle.length ? { "": game.i18n.localize("EL.Ciagly.nieDoliczaj"),
    ...Object.fromEntries(ciagle.map(i => [i.id, game.i18n.format("EL.Ciagly.opcja", { nazwa: i.name, suma: i.system.suma, cel: i.system.cel })])) } : null;
  const wybor = gotowyWybor ? { ...gotowyWybor } : szybki ? bezOkna(wiersze, domyslnaTrudnosc, wzmocnienia)
    : await oknoTestu({ tytul, wiersze, trudnosc, domyslnaTrudnosc, wzmocnienia, uwaga, uwagiRzutu, wsparcie: rodzaj !== "obrona", spor: opcjeSporu, ciagle: opcjeCiaglych });
  if (!wybor) return null;
  const zuzyteZnaczniki = zuzywaZnacznikTestu(wybor.wiersze) ? znaczniki : [];
  const testCiagly = ciagly ?? (wybor.ciagly ? aktor.items.get(wybor.ciagly) ?? null : null);
  // Trudność z okna przed ulgami z atutów: od niej liczy się Wyzwolenie (walka/wyzwolenie.mjs).
  wybor.pelnaTrudnosc = wybor.trudnosc;
  wybor.trudnosc = trudnoscPoAtutach(wybor.trudnosc, wybor.wiersze);
  // Warunki zaznaczone w oknie (obrona warunkowa, właściwości ataku, bonusy, atuty „nie zawsze”): na kartę czatu.
  const warunki = gotowyWybor?.warunki ?? wybor.wiersze.filter((w, i) => w.aktywne && (w.rzutBronia || wiersze[i]?.aktywne === false) && !w.bezWarunku).map(w => w.nazwa);
  // Broń, którą można rzucić: dalej idą tylko pozycje wybranego ataku (rzut albo cios).
  wybor.wiersze = tylkoWybranyAtak(wybor.wiersze);
  if (wybor.spor) {
    // Kara do Hartu liczy się tylko wtedy, gdy przeciwnicy odpowiadają Hartem.
    const hart = wybor.spor === "s:hart" ? karaHartu(wybor.wiersze) : [];
    dodatki = { ...dodatki, spor: { test: wybor.spor, testNazwa: nazwaTestu(wybor.spor), inicjator: aktor.name, cele, ...(hart.length && { hart }) } };
  }
  if (przedRzutem && (await przedRzutem(wybor)) === false) return null;

  // Łza Szczęścia zaznaczona w oknie: wydaje Łzę dopiero teraz (zamknięte okno nic nie zabiera). Gdy w międzyczasie
  // Łez zabrakło, test idzie bez niej.
  let sukcesyLzy = 0;
  if (wybor.wiersze.some(w => w.aktywne && w.lzaSzczescia)) {
    const wydatek = wydajZasob(aktor.system.heroizm, "lza");
    if (wydatek) {
      await aktor.update({ [wydatek.pole]: wydatek.wartosc });
      sukcesyLzy = wybor.wiersze.find(w => w.lzaSzczescia).lzaSzczescia;
    } else ui.notifications.warn(game.i18n.localize("EL.Uwaga.brakLez"));
  }

  const kosci = Math.max(minimum, wybor.kosci);
  const { roll, wyniki } = await rzucPula(kosci, prog);

  // Inspiracja i Osłabienie: zużyj jeden znacznik za test.
  const zuzyte = wybor.wiersze.filter(w => w.aktywne && w.zuzywa && w.stan).map(w => w.stan);
  for (const id of zuzyte) await aktor.zmienStan(id, -1);

  const karta = {
    rodzaj, aktor: aktor.uuid, img: aktor.img, tytul, podtytul,
    wiersze: wybor.wiersze.filter(w => w.aktywne && w.wartosc).map(w => ({ nazwa: w.nazwa, wartosc: w.wartosc })),
    // Sukcesy z Łzy Szczęścia liczą się jak sukcesy z Kości Heroizmu (do wyniku i Przebić), z podpisem „Łzy Svara: 1”.
    wyniki, prog, trudnosc: wybor.trudnosc, dodatkowe: sukcesyLzy, heroizm: 0, ...(sukcesyLzy ? { lzy: 1 } : {}), warunki,
    krytycznySukces: game.settings.get(SYSTEM_ID, "krytycznySukces"),
    zuzyte, zuzyteNazwy: zuzyte.map(id => game.i18n.localize(`EL.Stan.${id}.nazwa`)).join(", "),
    ...dodatki
  };
  if (zuzyteZnaczniki.length) karta.warunki = [...(karta.warunki ?? []), ...zuzyteZnaczniki.map(i => game.i18n.format("EL.Znacznik.naKarcie", { nazwa: i.name }))];
  if (minimum > wybor.kosci) karta.wiersze.push({ nazwa: game.i18n.localize("EL.Test.minimum"), wartosc: minimum - wybor.kosci });
  // Próba testu ciągłego: karta pamięta sumę sprzed próby i ile dopisała (Heroizm po rzucie dopisze różnicę: czat/karty.mjs).
  if (testCiagly) {
    const s = testCiagly.system;
    karta.ciagly = { id: testCiagly.id, nazwa: testCiagly.name, cel: s.cel, sumaPrzed: s.suma, proba: s.proby + 1, okres: s.okres,
      doliczone: Math.max(0, ocenKarte(karta).sukcesy) };
  }
  if (ocenKarte(karta).krytycznaPorazka) {
    const okazje = okazjePorazki(aktor);
    if (okazje) karta.okazjePorazki = okazje;
  }
  const message = await utworzKarte(karta, { aktor, rolls: [roll, ...dodatkoweRzuty], flagi: flagi?.() });
  if (testCiagly) await testCiagly.update({ "system.suma": karta.ciagly.sumaPrzed + karta.ciagly.doliczone, "system.proby": karta.ciagly.proba });
  const zostale = zuzyteZnaczniki.filter(i => aktor.items.get(i.id)).map(i => i.id);
  if (zostale.length) await aktor.deleteEmbeddedDocuments("Item", zostale);
  return { message, karta, ocena: ocenKarte(karta), wybor };
}

/**
 * Atak Okazyjny za krytyczną porażkę („Prowokują go … i krytyczna porażka postaci w zasięgu twojego Ataku Wręcz”)
 * w walce obok uzbrojonych przeciwników: ich nazwy i przyciski na kartę testu. Karta pokazuje je, dopóki test jest
 * krytyczną porażką (czat/karty.mjs → kontekst), więc po Kości Heroizmu albo Wsparciu z sukcesem znikają. null poza
 * walką i bez takich przeciwników; błąd nie przerywa testu.
 * @returns {{nazwy: string, przyciski: {kto: string, token: string, etykieta: string}[]}|null}
 */
function okazjePorazki(aktor) {
  try {
    const obok = aktor.pamiec ? uzbrojeniObok(aktor) : null;
    return obok?.length ? { nazwy: obok.map(t => t.name).join(", "), przyciski: przyciskiOkazji(aktor, obok) } : null;
  } catch (err) {
    console.error(`${SYSTEM_ID} | Atak Okazyjny po krytycznej porażce`, err);
    return null;
  }
}

/**
 * Okno Okrzyku: zamiany umiejętności z `wOkrzyku` (Prawdziwy Muzyk, Rozdwojony Język; atrybutem umiejętności Okrzyku)
 * i ostrzeżenie, gdy wskazanych celów jest więcej niż limit albo cel stoi dalej niż zasięg (rules/okrzyki.mjs). Bez
 * ostrzeżeń, gdy Okrzyk idzie na obszar (zaznaczona Pieśń: cele bierze z obszaru) albo bez okna (Shift). Okrzyk na
 * wszystkich w zasięgu (`wszyscy`, Rozpraszający Krzyk) nie ma limitu celów.
 */
function dodatkiOkrzyku(aktor, wiersze, uwaga, umiejetnosc, szybki, wszyscy = false) {
  const atrybut = UMIEJETNOSCI[umiejetnosc]?.atrybut;
  const zamiany = atrybut ? wierszeZamianyUmiejetnosci(aktor, { umiejetnosc, atrybut, wOkrzyku: true }) : [];
  if (szybki || wiersze.some(w => w.aktywne && w.obszarOkrzyku)) return { wiersze: [...wiersze, ...zamiany], uwaga };
  const { zasieg, cele } = zasiegICeleOkrzyku(aktor.system.atuty ?? []);
  const wskazane = [...(game.user?.targets ?? [])].filter(t => t.actor !== aktor).length;
  const uwagi = uwagiOkrzyku({ wskazane, daleko: wskazane ? wskazaneDalejNiz(aktor, zasieg) : [], zasieg, cele: wszyscy ? Infinity : cele })
    .map(u => game.i18n.format(u.klucz, u.dane));
  return { wiersze: [...wiersze, ...zamiany], uwaga: [uwaga, ...uwagi].filter(Boolean).join(" ") };
}

/** Test umiejętności; `spor: false`: zwykły test także przy wskazanych celach (Pogoń: Sterowanie, a cel to atak);
 * klucz: domyślna odpowiedź przeciwnika (Taranowanie: Obrona celu). */
export async function testUmiejetnosci(aktor, umiejetnosc, { szybki = false, spor = true } = {}) {
  const atrybut = UMIEJETNOSCI[umiejetnosc].atrybut;
  return przeprowadzTest(aktor, {
    tytul: game.i18n.localize(UMIEJETNOSCI[umiejetnosc].etykieta),
    podtytul: game.i18n.localize(ATRYBUTY[atrybut].etykieta),
    wiersze: wierszeTestu(aktor, { atrybut, umiejetnosc }),
    szybki, spor: spor === true ? kluczTestu({ atrybut, umiejetnosc }) : spor || null, doliczCiagly: true,
    dodatki: { test: { atrybut, umiejetnosc } }
  });
}

/**
 * Test atrybutu; `wiersze`: dodatkowe pozycje okna (Odpoczynek: receptury), `przedRzutem` jak w przeprowadzTest,
 * `cele`: dodatkowe cele efektów `pula` (akcje Okna, rules/okno.mjs → celeOkna).
 */
export async function testAtrybutu(aktor, atrybut, { szybki = false, dodatki = {}, domyslnaTrudnosc = 0, podtytul = "", wiersze = [], przedRzutem = null, cele = [] } = {}) {
  return przeprowadzTest(aktor, {
    tytul: game.i18n.localize(ATRYBUTY[atrybut].etykieta),
    podtytul: podtytul || game.i18n.localize("EL.Test.samAtrybut"), domyslnaTrudnosc,
    wiersze: [...wierszeTestu(aktor, { atrybut, cele }), ...wiersze], przedRzutem,
    szybki, spor: dodatki.odpoczynek || dodatki.podroz ? null : kluczTestu({ atrybut }),
    doliczCiagly: !dodatki.odpoczynek && !dodatki.podroz,
    dodatki: { test: { atrybut, umiejetnosc: null }, ...dodatki }
  });
}

/**
 * Wiersze statystyki: jej wartość (już z bonusami) + modyfikator grupy, globalny, stany i atuty „każdy test”.
 * Bieg: test Krzepy z Bieganiem + modyfikator Biegu (jak w Roll20).
 */
export function wierszeStatystyki(aktor, klucz) {
  const s = aktor.system;
  const def = STATYSTYKI_TESTU[klucz];
  if (klucz === "bieg") {
    const w = wierszeTestu(aktor, { atrybut: "krzepa", umiejetnosc: "bieganie" });
    if (s.walka.biegMod) w.push({ etykieta: "EL.Bieg.mod", wartosc: s.walka.biegMod });
    return w;
  }
  const w = [{ etykieta: def.etykieta, wartosc: s[klucz].wartosc }];
  if (s.modyfikatory[def.grupa]) w.push({ etykieta: `EL.Mod.${def.grupa}`, wartosc: s.modyfikatory[def.grupa] });
  if (s.modyfikatory.globalny) w.push({ etykieta: "EL.Mod.globalny", wartosc: s.modyfikatory.globalny });
  w.push(...wierszeStanow(aktor, ["wszystkie", def.grupa === "fizyczny" ? "fizyczne" : "psychiczne"]));
  w.push(...wierszePuliZAtutow(s.atuty ?? [], ["test", klucz], puleAtrybutow(s)));
  return w;
}

/**
 * Rzut statystyki z karty. Odskok zużywa Reakcję, a Bieg Akcję (śledzi, nie blokuje).
 * `reakcja` nadpisuje zużycie Reakcji (Wyzwolenie z listy), `podtytul` to klucz tłumaczenia. `ulgi`: czym jest
 * działanie dla efektów „ulga” (Odskok z listy akcji: `{cel: "akcja", nazwa}`); okno dostaje pozycje kosztu, a po rzucie
 * działanie trafia do pamięci walki (które to w walce). `trudnosc`: domyślna Trudność w oknie (Trzecie Oko: Hart 2).
 * `spor: false`: zwykły test także przy wskazanych celach (Odskok z karty ataku obszarowego). `nakladanie`: ramki
 * z przyciskami pod wynikiem, `przedRzutem` jak w przeprowadzTest (Wyzwolenie, walka/wyzwolenie.mjs).
 */
export async function testStatystyki(aktor, klucz, { szybki = false, reakcja = null, podtytul = "", ulgi = [], uwaga = "", trudnosc = 0, spor = true,
  nakladanie = null, przedRzutem = null } = {}) {
  const def = STATYSTYKI_TESTU[klucz];
  if (!def) return null;
  const naReakcje = !!(reakcja ?? def.reakcja);
  const co = naReakcje ? ulgi ?? [] : [];

  const wynik = await przeprowadzTest(aktor, {
    tytul: game.i18n.localize(def.etykieta), podtytul: podtytul ? game.i18n.localize(podtytul) : "",
    wiersze: [...wierszeStatystyki(aktor, klucz), ...(co.length ? wierszeUlg(aktor, co, "reakcja") : [])],
    szybki, spor: spor ? kluczTestu({ statystyka: klucz }) : null, doliczCiagly: true, uwaga,
    domyslnaTrudnosc: trudnosc, przedRzutem, dodatki: { test: { statystyka: klucz }, ...(nakladanie ? { nakladanie } : {}) }, dzialanie: naReakcje ? zdarzenieReakcji(reakcjaStatystyki(klucz)) : null
  });
  if (wynik && naReakcje) {
    const { koszt } = kosztZWierszy(wynik.wybor?.wiersze ?? [], "reakcja");
    if (koszt === "reakcja") await aktor.uzyjReakcji(1, { wyzwolenie: reakcjaStatystyki(klucz) === "wyzwolenie" });
  }
  if (wynik && def.akcja) await aktor.uzyjAkcji();
  // Reakcja w pamięci walki (Sowia Strategia, Nadpobudliwość): „reakcja:odskok”, „reakcja:wyzwolenie”.
  if (wynik && (co.length || naReakcje)) await zapiszDzialanie(aktor, co, naReakcje ? [zdarzenieReakcji(reakcjaStatystyki(klucz))] : []);
  return wynik;
}

/** Nazwa reakcji testu statystyki w pamięci walki: Odskok albo Wyzwolenie (Hart, Zwinność). */
const reakcjaStatystyki = klucz => klucz === "odskok" ? "odskok" : "wyzwolenie";

/** „Test ciągły: 7 / 15 sukcesów, próba 4 (1 dzień).” pod listą w oknie próby. */
function napisCiaglego(item) {
  const s = item.system;
  return game.i18n.format("EL.Ciagly.wOknie", { suma: s.suma, cel: s.cel, proba: s.proby + 1,
    okres: s.okres ? game.i18n.format("EL.Ciagly.okresNawias", { okres: s.okres }) : "" });
}

/**
 * Próba testu ciągłego z ramki „Testy ciągłe” (zasady, „Test Ciągły”): zwykłe okno testu tej umiejętności, atrybutu
 * albo statystyki, bez Trudności. Sukcesy dopisują się do przedmiotu od razu po rzucie (przeprowadzTest).
 * @param {Actor} aktor
 * @param {Item} item  przedmiot „Test ciągły”
 */
export async function testCiagly(aktor, item, { szybki = false } = {}) {
  const t = testZKlucza(item.system.test);
  if (!t) return ui.notifications.warn(game.i18n.format("EL.Ciagly.bezTestu", { nazwa: item.name }));
  const wiersze = t.statystyka ? wierszeStatystyki(aktor, t.statystyka) : wierszeTestu(aktor, t);
  return przeprowadzTest(aktor, {
    tytul: game.i18n.format("EL.Ciagly.tytul", { nazwa: item.name }), podtytul: nazwaTestu(item.system.test),
    wiersze, szybki, spor: null, ciagly: item, dodatki: { test: t }
  });
}

/** Specjalne Rzuty z Roll20: stała liczba kości i własny próg sukcesu. Zmęczenie i stany nadal działają. */
export async function testSpecjalny(aktor, indeks, { szybki = false } = {}) {
  const r = aktor.system.specjalneRzuty[indeks];
  if (!r) return null;
  const wiersze = [{ etykieta: r.nazwa || game.i18n.localize("EL.Specjalne.rzut"), wartosc: r.kosci }];
  if (aktor.system.modyfikatory.globalny) wiersze.push({ etykieta: "EL.Mod.globalny", wartosc: aktor.system.modyfikatory.globalny });
  wiersze.push(...wierszeStanow(aktor, ["wszystkie"]));
  return przeprowadzTest(aktor, {
    tytul: r.nazwa || game.i18n.localize("EL.Specjalne.rzut"),
    podtytul: game.i18n.format("EL.Specjalne.prog", { prog: r.prog }),
    wiersze, szybki, prog: r.prog
  });
}

/**
 * Odpoczynek: kasuje Obuchowe, test Krzepy; karta pokazuje przycisk „Wylecz N Fizycznych i M Zatrucia” (N = sukcesy +
 * premia receptur, najpierw zmniejsza „Wyleczone magicznie”; M = sukcesy; rules/odpoczynek.mjs → skutekOdpoczynku).
 * Ustawia znacznik „Odpoczynek w tym tygodniu” (rules/okno.mjs).
 * Odnawia też Kości Brawury (do limitu) i co drugi Odpoczynek Łzy Svara (licznik we fladze `odpoczynkiLez`).
 * Receptury z polem `odpoczynek` (Maść z Zakrzypu) są pozycjami okna do zaznaczenia: leczenie jest większe o ich
 * premię (karta.odpoczynek.premia), a każdej zaznaczonej ubywa jedna sztuka po teście (rules/odpoczynek.mjs).
 * Wszystko to dopiero po odbytym teście: zamknięte okno testu niczego nie zmienia.
 */
export async function odpoczynek(aktor) {
  const wiersze = masciOdpoczynku(aktor.items.contents).map(m => ({
    etykieta: m.ilosc > 0 ? game.i18n.format("EL.Odpoczynek.masc", { nazwa: m.nazwa, ile: m.ilosc }) : m.nazwa,
    wartosc: 0, bezLiczby: true, aktywne: false, mascOdpoczynku: m, opis: game.i18n.format("EL.Odpoczynek.mascOpis", { ile: m.premia })
  }));
  // Premię zaznaczonych receptur karta dostaje w przedRzutem, zanim powstanie (pole `odpoczynek` jest obiektem).
  const naKarte = { premia: 0 };
  const wpis = foundry.utils.randomID();
  let wybrane = null;
  const wynik = await testAtrybutu(aktor, "krzepa", { wiersze, cele: celeOkna(aktor.system.okno, "odpoczynek"),
    przedRzutem: wybor => { wybrane = wybraneMasci(wybor.wiersze); naKarte.premia = wybrane.premia; },
    dodatki: { odpoczynek: naKarte, okno: { wpis, linie: [] }, tytul: game.i18n.localize("EL.Odpoczynek.tytul") } });
  if (!wynik) return wynik;
  // Maść zużywa się przy teście, nie przy kliknięciu leczenia.
  for (const z of wybrane?.zmiany ?? []) {
    await aktor.items.get(z.id)?.update({ "system.ilosc": z.ilosc });
    await naCzat(`<p>${foundry.utils.escapeHTML([game.i18n.format("EL.Odpoczynek.zuzyte", { nazwa: z.nazwa }),
      game.i18n.format("EL.Preparat.zostalo", { ile: z.ilosc })].join(" · "))}</p>`, { aktor });
  }
  const odnowa = odnowPoOdpoczynku(aktor.system.heroizm, aktor.getFlag(SYSTEM_ID, "odpoczynkiLez") ?? 0);
  // Lista akcji na karcie (rules/dziennik-okna.mjs) i znacznik „Odpoczynek w tym tygodniu” (rules/okno.mjs); drugi
  // Odpoczynek w tygodniu tylko przypomina, że nie jest darmowy.
  const okno = poOdpoczynku(aktor.system.okno);
  await aktor.update({ "system.zdrowie.obuchowe": 0, ...odnowa.zmiany, [`flags.${SYSTEM_ID}.odpoczynkiLez`]: odnowa.licznik,
    "system.okno": { ...okno.okno, dziennik: dopiszAkcje(aktor._source.system.okno?.dziennik, { id: wpis, akcja: "odpoczynek",
      nazwa: game.i18n.localize("EL.Odpoczynek.tytul"), wynik: wynikAkcjiOkna(wynik.karta, wynik.message), poprzednie: false, liczy: false, wybor: { rodzaj: "odpoczynek" } },
    game.settings.get(SYSTEM_ID, "akcjeOkna")) } });
  if (okno.kolejny) await naCzat(`<p>${foundry.utils.escapeHTML(game.i18n.localize("EL.Okno.kolejnyOdpoczynek"))}</p>`, { aktor });
  const wrocilo = [odnowa.brawura && "EL.Zasob.odnowionaBrawura", odnowa.lzy && "EL.Zasob.odnowioneLzy"].filter(Boolean);
  if (wrocilo.length) await naCzat(wrocilo.map(k => `<p>${game.i18n.localize(k)}</p>`).join(""), { aktor });
  return wynik;
}
