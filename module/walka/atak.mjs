/**
 * Atak → obrona (wzór WFRP4e). Atakujący zaznacza cele i rzuca; karta ataku ma przy każdym celu przyciski reakcji
 * dla właściciela celu. Wynik obrony wraca na kartę ataku, która liczy trafienie, Przebicie i obrażenia.
 */
import { SYSTEM_ID, ATRYBUTY, UMIEJETNOSCI, RODZAJE_BRONI, MIN_KOSCI_OBRONY, LICZNIKI_ZDARZEN, TRUCIZNA_W_USTACH, KSZTALTY_ZDOLNOSCI, SKRYPTY_ATUTOW } from "../config.mjs";
import { okrzykiNaPostaci, sojusznicyZOkrzykiem, TU_CIE_MAM_OKRZYKI } from "../rules/okrzyki.mjs";
import { efektyOkrzykow, twojeOkrzyki } from "./okrzyki.mjs";
import { sumaPuli, zamianyNaPoczatek, scalWariantyRzutu, wybranoRzut } from "../rules/pule.mjs";
import { oknoTestu, bezOkna, napisObrazen } from "../apps/okno-testu.mjs";
import { przeprowadzTest, wierszeStanow, modGrupy, wierszeZamianyAtrybutu, wierszeZamianyUmiejetnosci } from "./testy.mjs";
import { kartaZWiadomosci, zmienKarte, ocenKarte, wynikCelu } from "../czat/karty.mjs";
import { wierszeKarBroniKrotkiej, poUdanymParowaniu, wierszeTysiacaCiec, wierszeWynikuAtaku, obrazeniaRogow, atakBezCelowania, preparatyPostaci,
  wierszePreparatow, kontraObroncy, przekierowanieObroncy, celowanieOdInnych, wierszeObronyPrzeciw, okazjeObroncy, okazjeAtakujacego, efektyTrafien,
  okazjeZeSceny, bronPrzeladowana, SKRYPTY_OKAZJI_ZE_SCENY, PROG_KOPII, PROG_KOPIEJNIKA, daneKolejnejBroni, kolejneBronie } from "../rules/skrypty.mjs";
import { BRUDNE_SZTUCZKI, atakBrudnejSztuczki, wierszeBrudnychSztuczek, wierszUnieruchomienia, zdarzenieBojowe, szybkiePrzeladowanie } from "../rules/reakcje-bojowe.mjs";
import { nakladanieReceptury, preparatyPoObronie } from "./preparaty.mjs";
import { wierszeTrucizny, nakladanieTrucizny } from "./trucizny.mjs";
import { PREMIA_WIECEJ_PROCHU } from "../rules/rzut.mjs";
import { premiaPierwszegoTrafienia, trafieniaTysiacaCiec, trafieniaOd, kluczTury, kluczRundy, zdarzenieUzycia, zPamieci } from "../rules/pamiec.mjs";
import { wierszePuliZAtutow, celePuliAtaku, zmianyObrazen, ochronaZAtutow, wierszeBroniZAtutow, progZacieciaPoAtutach, wierszeStanowZAtutow, wierszeCelowaniaZAtutow,
  wierszeObronyZCelowania, puleAtrybutow, zamianyObrony, zamianyZaslony, puleIPoziomy, premiaSzermierczej, premiaPoteznegoAtaku,
  poteznyAtakNaTure, wlaczWarunki, celeZamachu, premiaDrugiegoCelu, limitCelowAtaku, osobnyTestNaCel, efektyAtaku, karaCiemnosci, premieStatystyk, jedenZGrupy } from "../rules/atuty.mjs";
import { sasiedniePola, zaskoczonyWObronie } from "../rules/starcie.mjs";
import { maRany } from "../rules/rany.mjs";
import { dopiszSkladniki } from "../rules/obrazenia.mjs";
import { daneNakladania } from "./efekty-czasowe.mjs";
import { naCzat } from "../czat/wiadomosci.mjs";
import { kosztDomyslny, wierszeUlg, zapiszDzialanie } from "./ulgi.mjs";
import { kosztZWierszy } from "../rules/ulgi.mjs";
import { znajdzWpis, premiaAtaku, poAtaku, kosciPrecyzji, kosciCelowaniaPuli, wierszeDlaCelu } from "../rules/celowanie.mjs";
import { wlascicieleTowarzysza, uuidSwiata, aktorSwiata, pozycjePrzeczucia, efektyRzutu } from "../rules/towarzysze.mjs";
import { widoczneZetony, zasiegBroni, zasiegZAtutow, wZasiegu, dodajLiczbyPolozenia, sasiaduja, celeBezSasiada, naLinii, celeNaLinii, flankaAtaku, flankaZBliska, metryZJednostekSceny, stronaNastawienia } from "../rules/polozenie.mjs";
import { polozenieWobecCelu, warunkiWlasne, osaczenieObroncy, uzbrojeniObok, strozeObok, tarczaNieOsaczona, sasiadujaZetony, zetonyWokol, zaslonieciaCelu, zetonyWKsztalcie, miedzyZetonami,
  obokZetonu, podZaklecieUmyslu, wskazaneDalejNiz, siatkaSceny, prostokat } from "./polozenie.mjs";
import { tatuazePostaci, liczbaAktywnychTatuazy } from "../rules/tatuaze.mjs";
import { postacWPyle } from "./obszary-zdolnosci.mjs";
import { zrodlaZPrzebiegu, skryptyPrzebiegu, pozycjaZaskoczenia, zdarzeniaAtakuNaCele, oznaczenieZKrwawienia, kluczCelu } from "../rules/zaskoczenie.mjs";
import { zaslonaPrzeciwWObronie, zaslaniaSie } from "../rules/pochodne.mjs";
import { zdarzenieReakcji, zdarzenieReakcjiAtaku, zdarzenieOkazjiBroni, zdarzenieAtakuBroni, limitAtakowBronia, bezLimituOkazji, darmowaOkazjaPozaLimitem, prowokacjaPrzeladowania } from "../rules/zdarzenia-akcji.mjs";
import { przyciskiOkazji } from "./zdarzenia-magii.mjs";
import { bronPrzewagi, warunkiZMetrow } from "./zdarzenia-akcji.mjs";
import { nalozylKtos, seriaPoAtaku, celPozaUraza } from "../rules/sprawcy.mjs";
import { zrodlaStanu } from "./sprawcy.mjs";
import { atakUstami, zuzyjZUst } from "../rules/tatuaze.mjs";
import { kolczanAtaku, pociskNaKarte, zabierzPocisk, znacznikPocisku } from "./kolczan.mjs";
import { zmianaPoRzucie, odswiezRzucona } from "./podnoszenie.mjs";
import { zuzywaSztuke, poZuzyciuSztuk } from "../rules/rzucona.mjs";
import { poUzyciuPreparatu, nakladaniePoTrafieniu, atakDoObrony } from "../rules/skrypty.mjs";
import { znacznikObrony, mocPoAtaku, wierszLaknienia, laknieniePoObronie, zaznaczAnalize } from "./znaczniki.mjs";
import { NA_WYLOT_METRY, STRZALY_Z_BLISKA_METRY, OBRAZENIA_STRZALOW_Z_BLISKA, efektyLinii, roleNaLinii, reakcjaNaLinii, strzalPrzezLinie, zuzywaRozproszenie } from "../rules/linia.mjs";
import { PIESCI, maObaAtrybuty, karaDrugiejBroni, karaDystansu, zamianyUmiejetnosci, ATAKI_IMPROWIZOWANEJ, poStrzale, poPrzeladowaniu, inneWRekach, brakujacaSila, zdarzeniaMlyna,
  mozliwyRzut, domyslnyRzut, zasiegRzutu, bronStrozyciela, efektParowaniaStrozyciela, premiaParowaniaStrozyciela, KLUCZ_PAROWANIA_STROZYCIELA } from "../rules/bron.mjs";

/** Czy to naturalny atak bestii (bestia bez wybranej broni). */
const atakBestii = (aktor, item) => !item && aktor.type === "bestia";

/** Bronie do Skrzydeł: ta, którą idzie rzut, i pozostałe miotane w ręku (rules/skrypty.mjs → wierszeWynikuAtaku). */
const rzucaneBronie = (aktor, item, bron) => ({ atakujaca: daneKolejnejBroni(bron, item?.system.amunicja),
  kolejne: aktor.items.filter(i => i.type === "bron" && i.id !== item?.id && i.system.zalozona && i.system.miejsce !== "rzucona" && !i.system.naturalna && mozliwyRzut(i.system))
    .map(i => daneKolejnejBroni(daneBroni(i, aktor), i.system.amunicja)) });

/** Dane broni zapisywane na karcie (kopia, żeby karta nie zależała od późniejszych zmian przedmiotu). */
export function daneBroni(item, aktor) {
  if (atakBestii(aktor, item)) {
    // Atak bestii (Księga Bestii): obrażenia Fizyczne równe Sile (+ Przebicie), pula Siła + Zręczność.
    return {
      nazwa: game.i18n.localize("EL.Bestia.atakNaturalny"), img: aktor.img,
      obrazenia: aktor.system.bestia.obrazenia, typ: "fizyczne", drugiTyp: "", drugieObrazenia: 0, rodzaje: [],
      penetracja: 0, progStanu: 0, bezParowania: false, zaciecie: 0, umiejetnosc: "", atrybut: "sila", bestia: true
    };
  }
  if (!item) {
    const p = PIESCI.system;
    return {
      nazwa: game.i18n.localize("EL.Bron.bezBroni"), img: PIESCI.img,
      obrazenia: p.obrazenia, typ: p.typ, drugiTyp: "", drugieObrazenia: 0, rodzaje: [], penetracja: 0, progStanu: 0,
      bezParowania: false, zaciecie: 0, umiejetnosc: p.umiejetnosc, atrybut: p.atrybut
    };
  }
  const s = item.system;
  return {
    nazwa: item.name, img: item.img, id: item.id,
    // Obrażenia równe atrybutowi (Szczypce, Niedźwiedzia Łapa: Siła) dochodzą do obrażeń broni.
    obrazenia: s.obrazenia + (s.obrazeniaAtrybut ? Number(aktor?.system?.atrybuty?.[s.obrazeniaAtrybut]?.pula) || 0 : 0),
    typ: s.typ, drugiTyp: s.drugiTyp, drugieObrazenia: s.drugieObrazenia,
    rodzaje: [...s.rodzaje], penetracja: s.penetracja, progStanu: s.progStanu, bezParowania: s.bezParowania,
    // Atak obszarowy (Garłacz): karta ataku pisze, że cele nie Unikają ani nie Parują.
    ...(s.obszarowy ? { obszarowy: true } : {}),
    poziomStanu: s.poziomStanu, nadwyzka: s.nadwyzkaPenetracji,
    zaciecie: s.rodzaje.includes("palna") ? (s.progZaciecia || RODZAJE_BRONI.palna.zaciecie) : 0,
    // Karta śledzi naładowanie i zacięcie tylko broni z Przeładowaniem u postaci (karta bestii go nie pokazuje).
    sledziLadowanie: s.przeladowanie > 0 && aktor?.type !== "bestia",
    umiejetnosc: s.umiejetnosc, atrybut: s.atrybut,
    // Rzut preparatem (rules/rzut.mjs → bronRzutu): karta ataku liczy jego skutek (walka/preparaty.mjs).
    ...(s.rzut?.rodzaj ? { rzut: s.rzut } : {})
  };
}

/**
 * Liczby z Okrzyków na postaciach dla `zaKazde` (LICZNIKI_ZDARZEN z polem `okno`): twoje Okrzyki na `uuidInnego` (cel ataku
 * albo atakujący w oknie obrony) i inne postacie na bieżącej scenie z twoim Okrzykiem Do Ataku albo Do Obrony. Puste, gdy
 * postać nie ma takich efektów.
 */
/**
 * Obrona bez karty ataku (okno Uniku albo Parowania z karty postaci): atakujący to postać, której tura trwa w walce
 * obrońcy (documents/actor.mjs → idWalki, nie walka widoku). null poza walką albo w jego własnej turze (Rozegranie).
 */
function atakujacyZWalki(aktor) {
  const kto = game.combats?.get(aktor?.idWalki ?? "")?.combatant?.actor;
  return kto && kto.uuid !== aktor.uuid ? kto.uuid : null;
}

function liczbyOkrzykow(aktor, uuidInnego) {
  const klucze = [...new Set((aktor.system.atuty ?? []).map(e => e.zaKazde).filter(k => LICZNIKI_ZDARZEN[k]?.okno))];
  if (!klucze.length) return {};
  const twoje = twojeOkrzyki(aktor);
  const liczby = {};
  if (klucze.includes("twojeOkrzykiNaCelu") && uuidInnego) {
    const inny = fromUuidSync(uuidInnego, { strict: false });
    if (inny) liczby.twojeOkrzykiNaCelu = okrzykiNaPostaci(efektyOkrzykow(inny), twoje).twoje;
  }
  const zOkrzykiem = klucze.filter(k => LICZNIKI_ZDARZEN[k].okrzyk);
  if (zOkrzykiem.length && canvas?.ready) {
    const widziani = new Set([aktor.uuid]);
    const postacie = [];
    for (const t of widoczneZetony(canvas.tokens?.placeables ?? [])) {
      if (!t.actor || widziani.has(t.actor.uuid)) continue;
      widziani.add(t.actor.uuid);
      postacie.push({ efekty: efektyOkrzykow(t.actor) });
    }
    for (const k of zOkrzykiem) liczby[k] = sojusznicyZOkrzykiem(postacie, twoje, LICZNIKI_ZDARZEN[k].okrzyk);
  }
  return liczby;
}

/** Tu cię mam (Prowokator): uwaga okna Ataku Okazyjnego, ile różnych Okrzyków działa na każdy cel. */
function uwagiTuCieMam(aktor, cele) {
  const s = (aktor.system.skrypty ?? []).find(x => x.skrypt === "tuCieMam");
  if (!s) return [];
  return cele.map(c => {
    const a = c.aktor ? fromUuidSync(c.aktor, { strict: false }) : null;
    return a ? game.i18n.format("EL.Uwaga.tuCieMam", { zrodlo: s.zrodlo, cel: c.nazwa ?? a.name,
      ile: okrzykiNaPostaci(efektyOkrzykow(a)).rozne, potrzeba: TU_CIE_MAM_OKRZYKI }) : "";
  });
}

/** Mordercze strzały (Stalomiot): czy cel Krwawi, a postać ma ten skrypt; wtedy cel liczy się jako Oznaczony. */
function oznaczonyZKrwawienia(aktor, cel) {
  const skrypty = aktor.system.skrypty ?? [];
  if (!cel?.aktor || !skrypty.some(s => s.skrypt === "morderczeStrzaly")) return false;
  return !!oznaczenieZKrwawienia(skrypty, !!fromUuidSync(cel.aktor, { strict: false })?.maStan?.("krwawienie"));
}

/** Czy atak idzie wręcz: bez broni, bestia albo broń inna niż dystansowa. `rzut`: rzut bronią miotaną, czyli atak dystansowy. */
function atakWrecz(item, bron, rzut = false) {
  if (rzut) return false;
  const bezBroni = item ? item.system.bezBroni : !bron.bestia;
  return bezBroni || !!bron.bestia || (item?.system.kategoria !== "dystansowa" && !(bron.rodzaje ?? []).includes("dystansowa"));
}

/** Czy ten atak może być Brudną Sztuczką (rules/reakcje-bojowe.mjs → atakBrudnejSztuczki). */
const sztuczkaMozliwa = (item, bron, zdolnosc) => atakBrudnejSztuczki({ bezBroni: item ? !!item.system.bezBroni : !bron.bestia,
  naturalna: !!item?.system.naturalna, bestia: !!bron.bestia, rzut: !!bron.rzut }, zdolnosc);

/** Dane przycisku „Nałóż” Oślepienia z Brudnych Sztuczek: jedna tura trafionego. */
function nakladanieOslepienia(aktor, cele) {
  const nazwa = game.i18n.localize(BRUDNE_SZTUCZKI.oslepienie.nazwa);
  return { nazwa, img: "icons/svg/blind.svg", klucz: `oslepienie:${aktor.uuid}`, aktor: aktor.uuid, zrodlo: `${aktor.name}: ${nazwa}`,
    tury: 1, koniec: "turaCelu", liczy: aktor.uuid, coIle: 1, efekty: [], stany: [{ stan: "oslepienie", poziom: 1 }], obrazenia: [],
    cele: cele.map(c => ({ aktor: c.aktor, nazwa: c.nazwa })), bron: true, prog: 0 };
}

/** Opis wiersza okna ataku, który zmienia działanie broni (przebicie, poziomy stanu, nadwyżka). */
function opisDzialania(w) {
  const f = (k, d) => game.i18n.format(k, d);
  if (w.stanAtutu) {
    const s = w.stanAtutu, stan = game.i18n.localize(`EL.Stan.${s.id}.nazwa`);
    const czesci = [s.poziom > 1 ? `${stan} ${s.poziom}` : stan];
    if (s.prog) czesci.push(f("EL.Walka.opisStanuProg", { ile: s.prog }));
    if (s.typ) czesci.push(f("EL.Walka.opisStanuTyp", { typ: game.i18n.localize(`EL.Obrazenia.${s.typ}`) }));
    if (s.coIlePrzebic) czesci.push(f("EL.Walka.opisStanuPrzebicia", { ile: s.coIlePrzebic }));
    return czesci.join(", ");
  }
  // Mordercza Celność: przebicie Pancerza i mniejsza Odporność w jednej pozycji.
  if (w.premiaPenetracji || w.minusOdpornosci) return [w.premiaPenetracji && f("EL.Walka.opisPrzebicia", { ile: w.premiaPenetracji }),
    w.minusOdpornosci && f("EL.Walka.opisOdpornosci", { ile: w.minusOdpornosci })].filter(Boolean).join(", ");
  if (w.penetracjaPrzebic) return f("EL.Walka.opisPrzebiciaZPrzebic", { ile: w.penetracjaPrzebic.wartosc, co: w.penetracjaPrzebic.coIle });
  if (w.nadwyzka) return f("EL.Walka.opisNadwyzki", { ile: w.nadwyzka });
  if (w.premiaObrazen) return napisObrazen(w.premiaObrazen);
  if (w.wyrwanie) return f("EL.Walka.opisWyrwania", { ile: w.wyrwanie });
  if (w.ulgaZaciecia) return f("EL.Walka.opisZaciecia", { ile: w.ulgaZaciecia });
  if (w.bezOchrony) return game.i18n.localize("EL.Walka.opisBezOchrony");
  const [stan, ile] = Object.entries(w.poziomStanu ?? {})[0] ?? [];
  return stan ? f("EL.Walka.opisPoziomuStanu", { stan: game.i18n.localize(`EL.Stan.${stan}.nazwa`), ile }) : "";
}

/** Wiersze puli ataku: atrybut + umiejętność + modyfikatory z karty + sytuacyjne (do zaznaczenia). */
function wierszeAtaku(aktor, item, bron, cele = [], { okazyjny = false, zdolnosc = null, polozenie = null, zaskoczenie = null, rzut = false } = {}) {
  const s = aktor.system;
  const mody = s.modDomyslne; // stałe kary i premie z zakładki „Ustawienia”
  const zeZnakiem = n => n < 0 ? `−${-n}` : n > 0 ? `+${n}` : "0";
  const w = [];
  const L = k => game.i18n.localize(k);
  const atrybut = ATRYBUTY[bron.atrybut] ? bron.atrybut : "sila";
  w.push({ etykieta: ATRYBUTY[atrybut].etykieta, wartosc: s.atrybuty[atrybut].pula });
  if (bron.bestia) {
    // Bestia: Atak = Siła + Zręczność (+ poprawka MG z bloku bestii).
    w.push({ etykieta: ATRYBUTY.zrecznosc.etykieta, wartosc: s.atrybuty.zrecznosc.pula });
    if (s.bestia.modAtaku) w.push({ etykieta: "EL.Bestia.modAtaku", wartosc: s.bestia.modAtaku });
  }
  const um = UMIEJETNOSCI[bron.umiejetnosc] ? bron.umiejetnosc : null;
  if (um) {
    w.push({ etykieta: UMIEJETNOSCI[um].etykieta, wartosc: s.umiejetnosci[um].poziom });
    if (s.umiejetnosci[um].bonus) w.push({ etykieta: "EL.Test.bonusUmiejetnosci", wartosc: s.umiejetnosci[um].bonus });
    // Te wiersze wyłącza zamiana umiejętności z atutu (Taniec Ostrzy).
    if (!bron.bestia) for (const x of w) x.zastepowany = true;
  }
  // Litania Słusznej Odpowiedzi (skrypt efektu Doksologii): Atak (atrybut i umiejętność) rośnie do Obrony z premią
  // z użytej Zasłony; pozycja zaznaczona, gracz może ją odznaczyć (rules/skrypty.mjs → atakDoObrony).
  const sluszna = (s.skrypty ?? []).find(x => x.skrypt === "slusznaOdpowiedz");
  if (sluszna) {
    const zaslona = s.zaslona?.uzyta ? (s.zaslona.laczna ?? s.zaslona.wartosc ?? 0) : 0;
    const ile = atakDoObrony(w.reduce((a, x) => a + (Number(x.wartosc) || 0), 0), s.obrona?.wartosc ?? 0, zaslona);
    if (ile > 0) w.push({ etykieta: sluszna.zrodlo, wartosc: ile, aktywne: true, atut: true,
      opis: game.i18n.format("EL.Walka.slusznaOdpowiedz", { obrona: (s.obrona?.wartosc ?? 0) + zaslona }) });
  }
  const mg = modGrupy(aktor, atrybut);
  if (mg.wartosc) w.push(mg);
  if (s.modyfikatory.globalny) w.push({ etykieta: "EL.Mod.globalny", wartosc: s.modyfikatory.globalny });
  if (s.walka.modAtaku) w.push({ etykieta: "EL.Walka.modAtaku", wartosc: s.walka.modAtaku });
  // Celowanie, Precyzja i Odsłonięcie z wpisu pierwszego celu (pula ataku jest jedna dla wszystkich celów). Pozycje
  // `zCelowania` karta liczy tylko wobec pierwszego celu (odpowiedzi graczy, gracze 3, docs/ODPOWIEDZI-GRACZY.md;
  // rules/celowanie.mjs → kosciCelowaniaPuli), a Nacięcie liczy je osobno dla każdego celu (wierszeDlaCelu).
  const cel = cele[0] ?? { token: "", aktor: "" };
  const wpis = znajdzWpis(s.walka.cele ?? [], cel);
  // Rozpoznanie Gruntu: atak bez premii z Celowania (także Odsłonięcia, Precyzji i atutów przy Oznaczonym celu).
  const p = atakBezCelowania(zdolnosc) ? { ...premiaAtaku(wpis, 0, aktor.limitCelowania), celowanie: 0, odsloniecie: 0, precyzja: 0, oznaczenie: false }
    : premiaAtaku(wpis, cel.odsloniecie ?? 0, aktor.limitCelowania);
  // Mordercze strzały: Krwawiący cel liczy się jako Oznaczony (kości z atutów przy Oznaczonym celu).
  if (!atakBezCelowania(zdolnosc) && oznaczonyZKrwawienia(aktor, cel)) p.oznaczenie = true;
  const naKogo = wpis?.nazwa || (wpis ? L("EL.Celowanie.dowolnyCel") : "");
  if (p.celowanie) w.push({ etykieta: "EL.Walka.celowanie", wartosc: p.celowanie * mody.celowanie, opis: naKogo, zCelowania: true });
  if (p.odsloniecie) w.push({ etykieta: "EL.Stan.odsloniecie.nazwa", wartosc: p.odsloniecie * mody.celowanie, opis: cel.nazwa ?? "", zCelowania: true });
  // Celowanie innych postaci na tym celu: Oznaczenie Zwiadowcy (Wspólny Cel) i znaczniki właściciela towarzysza
  // (Sokolnik). Atak ich nie zużywa.
  if (!atakBezCelowania(zdolnosc)) {
    for (const x of celowanieOdInnych(celowanieInnych(aktor, cel), { wlasne: p.celowanie + p.odsloniecie, limit: aktor.limitCelowania })) {
      w.push({ etykieta: `${x.zrodlo} (${x.kto})`, wartosc: x.poziom * mody.celowanie, atut: true, zCelowania: true,
        opis: game.i18n.format("EL.Walka.opisCelowaniaInnych", { ile: x.poziom, cel: cel.nazwa ?? "" }) });
    }
  }
  // Reakcje broni przygotowane przed atakiem: zmieniają obrażenia. Precyzja daje też kości ponad limit Celowania,
  // jeśli postać ma ich więcej niż 1 (zakładka „Ustawienia”).
  if (p.precyzja) w.push({ etykieta: "EL.Walka.precyzja", wartosc: p.precyzja * kosciPrecyzji(mody.precyzja).ponadLimit, premiaPenetracji: p.precyzja, zCelowania: true,
    opis: game.i18n.format("EL.Walka.opisPrzebicia", { ile: p.precyzja }) });
  // Potężny Atak: połowa Siły zapisana przy reakcji; atut może dać całą Siłę (Specjalizacja w Broni: Dwuręczna).
  const potezny = premiaPoteznegoAtaku(s.atuty ?? [], { zapisana: s.walka.poteznyAtak, sila: s.atrybuty.sila?.pula ?? 0, rodzaje: bron.rodzaje });
  if (potezny.premia) w.push({ etykieta: "EL.Walka.poteznyAtak", wartosc: 0, premiaObrazen: potezny.premia,
    opis: potezny.zrodlo || napisObrazen(potezny.premia) });
  // Zamach (reakcja broni): ten atak obejmuje kilka celów; Rosnąca Siła dokłada obrażenia drugiemu celowi.
  if (s.walka.zamach) {
    const drugi = premiaDrugiegoCelu(s.atuty ?? []);
    w.push({ etykieta: "EL.Walka.zamach", wartosc: 0, bezLiczby: true, zamach: true, ...(drugi ? { premiaDrugiego: drugi } : {}),
      opis: [game.i18n.format("EL.Walka.opisZamachu", { ile: celeZamachu(s.atuty ?? []) }),
        drugi ? game.i18n.format("EL.Walka.opisDrugiegoCelu", { ile: drugi }) : ""].filter(Boolean).join(", ") });
  }
  // Unieruchomienie (reakcja broni): po trafieniu karta ma przycisk stanu z Siłą równą Przebiciom.
  if (s.walka.unieruchomienie) { const x = wierszUnieruchomienia(); w.push({ ...x, opis: L(x.opisKlucz) }); }
  if (item?.system.modStaly) w.push({ etykieta: "EL.Bron.modStaly", wartosc: item.system.modStaly });
  w.push(...wierszeStanow(aktor, ["wszystkie", "atak"]));

  // Modyfikatory warunkowe broni i nazwane bonusy umiejętności.
  for (const m of item?.system.modyfikatory ?? []) if (m.nazwa || m.wartosc) w.push({ etykieta: m.nazwa, wartosc: m.wartosc, aktywne: false });
  // Łaknienie Krwi (Krwiopijca): premia zapisana na broni, zaznaczona sama (walka/znaczniki.mjs).
  w.push(...wierszLaknienia(item));
  for (const b of (um ? s.umiejetnosci[um].bonusy : [])) if (b.nazwa || b.wartosc) w.push({ etykieta: b.nazwa, wartosc: b.wartosc, aktywne: false });
  // Specjalne właściwości ataku z karty (dla każdej broni), do zaznaczenia.
  for (const b of s.walka.wlasciwosci ?? []) if (b.nazwa || b.wartosc) w.push({ etykieta: b.nazwa, wartosc: b.wartosc, aktywne: false });

  // Uniwersalna (jako Lekka albo Ciężka) i Krótka (test Walki Wręcz): różnica poziomów umiejętności, do zaznaczenia.
  const r = bron.rodzaje;
  const poziomy = Object.fromEntries(["bronLekka", "bronCiezka", "walkaWrecz"]
    .map(k => [k, (s.umiejetnosci[k]?.poziom ?? 0) + (s.umiejetnosci[k]?.bonus ?? 0)]));
  // Test idzie atrybutem nowej umiejętności (Uniwersalna jako Ciężka: Siła), więc wiersz liczy też różnicę atrybutów.
  // Przedłużenie Pięści: broń improwizowana testem Walki Wręcz, bez kary za broń improwizowaną.
  const przedluzenie = !!item?.system.improwizowana && !!skryptPostaci(aktor, "przedluzeniePiesci");
  // Specjalizacja w Broni Uniwersalnej dodaje drugi z atrybutów (Siłę albo Zręczność), więc po zamianie liczą się te same dwa.
  const obaAtrybuty = maObaAtrybuty(s.atuty ?? [], um);
  for (const z of zamianyUmiejetnosci(um, r, poziomy, { atrybut, pule: puleAtrybutow(s), improwizowana: przedluzenie, obaAtrybuty })) w.push({ etykieta: z.etykieta, wartosc: z.wartosc, aktywne: !!z.aktywne, wyklucza: "zamiana",
    ...(z.atrybut ? { opis: game.i18n.format("EL.Walka.zamianaAtrybutu", { atrybut: L(ATRYBUTY[z.atrybut].etykieta) }) } : {}) });

  // Dystans: kara za każde pełne 20 m. Z pozycji żetonów (pierwszy cel), a bez nich do zaznaczenia ręcznie.
  // Atut może zwiększyć zasięg broni dystansowej i miotanej (statystyka „zasiegDystansowy”, Dystans): kara liczy się od
  // dalszej odległości. Broń miotana jest dystansowa tylko przy rzucie (rzutów bestii system nie rozróżnia).
  const dystansowa = !!item && !item.system.bezBroni && !bron.bestia
    && (item.system.kategoria === "dystansowa" || r.includes("dystansowa") || (r.includes("miotana") && (rzut || aktor.type === "bestia")));
  const zasieg = dystansowa ? Math.max(0, premieStatystyk(s.atuty ?? [], puleAtrybutow(s)).zasiegDystansowy ?? 0) : 0;
  const odleglosc = cele[0]?.odleglosc ?? null;
  const kara = odleglosc === null ? 0 : karaDystansu(odleglosc, mody.dystans, zasieg);
  const dystans = odleglosc === null
    ? [{ etykieta: "EL.Walka.dystans", wartosc: mody.dystans, aktywne: false, opis: [game.i18n.format("EL.Walka.dystansOpis", { ile: zeZnakiem(mody.dystans) }),
      zasieg ? game.i18n.format("EL.Walka.dystansZasieg", { ile: zasieg }) : ""].filter(Boolean).join(", ") }]
    : kara ? [{ etykieta: "EL.Walka.dystans", wartosc: kara, opis: [`${Math.round(odleglosc)} m`,
      zasieg ? game.i18n.format("EL.Walka.dystansZasieg", { ile: zasieg }) : ""].filter(Boolean).join(", ") }] : [];
  // Druga broń: kara zależy od broni ataku (bez broni walczysz każdą kończyną bez kar).
  const bezBroni = item ? item.system.bezBroni : !bron.bestia;
  // Rzut preparatem (udawany przedmiot z kategorią) nie jest atakiem drugą bronią.
  const drugaBron = item && !bezBroni && !bron.rzut ? [{ etykieta: "EL.Walka.drugaBron", wartosc: karaDrugiejBroni(item.system.kategoria, r, mody), aktywne: false,
    opis: game.i18n.format("EL.Walka.drugaBronOpis", {
      ciezka: zeZnakiem(mody.drugaBronCiezka), lekka: zeZnakiem(mody.drugaBronLekka), krotka: zeZnakiem(mody.drugaBronKrotka)
    }) }] : [];

  // Ciemność: atut może zdjąć albo zmniejszyć karę (Nocny Łowca, Srebrnooki); opis podaje, skąd.
  const ciemnosc = karaCiemnosci(s.atuty ?? [], mody.ciemnosc);
  // Przynęta (Sokolnik): właściciel trafił w tej turze, więc atak towarzysza liczy się jak z Pełnej Flanki.
  // Stan Flankowanie celu (Omamienie): każdy atak na niego liczy się jak z Pełnej Flanki.
  const pelnaZ = przynetaWlasciciela(aktor)
    || (cel.flankowanie ? `${L("EL.Stan.flankowanie.nazwa")}: ${cel.nazwa ?? ""}` : "");
  // Flanka z położenia żetonów (walka/polozenie.mjs): zaznaczona sama, opis mówi, kto flankuje albo który atut daje Pełną
  // Flankę. Bez mapy obie pozycje zostają do zaznaczenia. Przynęta i Flankowanie celu dają Pełną Flankę także wtedy, gdy
  // mapa pokazuje Półflankę (pozycje się wykluczają, więc zaznaczona może być tylko lepsza).
  const { rodzaj: fl, zPrzynety } = flankaAtaku(polozenie?.flanka ?? null, !!pelnaZ);
  const zMapy = opis => [L("EL.Walka.zMapy"), opis].filter(Boolean).join(": ");
  // Sytuacyjne (zasady walki). `efekt` zmienia obrażenia, `premiaObrazen` dodaje do obrażeń.
  w.push(
    { etykieta: "EL.Walka.polFlanka", wartosc: s.walka.polFlankaAtak, aktywne: fl === "pol", premiaObrazen: s.walka.polFlankaObr, wyklucza: "flanka",
      ...(fl === "pol" ? { opis: zMapy(polozenie.flankaOpis) } : {}) },
    { etykieta: "EL.Walka.flanka", wartosc: s.walka.flankaAtak, aktywne: fl === "pelna", premiaObrazen: s.walka.flankaObr, wyklucza: "flanka",
      ...(zPrzynety ? { opis: pelnaZ } : fl === "pelna" ? { opis: zMapy(polozenie.flankaOpis) } : {}) },
    ...dystans,
    ...wierszeZaslony(aktor, cel, dystansowa, mody, zMapy, ksztaltAtaku(item, zdolnosc, aktor) ? cele : []),
    { etykieta: "EL.Walka.ciemnosc", wartosc: ciemnosc.wartosc, aktywne: false, ...(ciemnosc.zrodlo ? { opis: ciemnosc.zrodlo } : {}) },
    { etykieta: "EL.Walka.plaz", wartosc: mody.plaz, aktywne: false, efekt: "plaz", opis: L("EL.Walka.plazOpis") },
    ...drugaBron
  );
  if (item?.system.improwizowana && !przedluzenie) w.push({ etykieta: "EL.Walka.improwizowana", wartosc: mody.improwizowana });
  // Szkoła Młyna: Puklerz w ręku nie odbiera premii Szermierczej, a atak Puklerzem (broń o tej nazwie) też ją dostaje.
  const mlyn = (s.skrypty ?? []).some(x => x.skrypt === "szkolaMlyna");
  const puklerz = n => /puklerz/i.test(n ?? "");
  if (r.includes("szermiercza") || (mlyn && puklerz(item?.name))) {
    // Atut może zastąpić premię Szermierczej atrybutem (Łabędzie Skrzydła: Intuicja).
    // Premia tylko bez innej broni i tarczy w ręku; inaczej pozycja odznaczona z listą, gracz może ją zaznaczyć
    // (szkoły fechtunku, które na to pozwalają).
    const z = premiaSzermierczej(s.atuty ?? [], puleAtrybutow(s));
    const inne = inneWRekach(aktor.items.contents ?? [...aktor.items], item?.id ?? "").filter(nazwa => !(mlyn && puklerz(nazwa)));
    const masz = inne.length ? game.i18n.format("EL.Walka.szermierczaMasz", { co: inne.join(", ") }) : "";
    w.push(z ? { etykieta: "EL.Rodzaj.szermiercza", wartosc: z.wartosc, aktywne: !inne.length, opis: [`${L(ATRYBUTY[z.atrybut].etykieta)} (${z.zrodlo})`, masz].filter(Boolean).join(", ") }
      : { etykieta: "EL.Rodzaj.szermiercza", wartosc: mody.szermiercza, aktywne: !inne.length, opis: masz || L("EL.Walka.szermierczaOpis") });
  }
  // System nie wie, czy atakujący siedzi na koniu: karę za walkę pieszo zaznacza gracz.
  if (r.includes("kawaleryjska")) w.push({ etykieta: "EL.Walka.pieszo", wartosc: mody.kawaleryjska, aktywne: false });
  if (r.includes("drzewcowa")) w.push({ etykieta: "EL.Walka.sasiedniePole", wartosc: mody.drzewcowa, aktywne: !!polozenie?.obok,
    ...(polozenie?.obok ? { opis: L("EL.Walka.zMapy") } : {}) });
  // Atak z Zaskoczenia z położenia (Cios w Plecy: z flanki, Przyczajona Czapla: na cel, który nie stoi obok) i z przebiegu
  // walki (Cios znikąd, Grad Ciosów Zbira…, rules/zaskoczenie.mjs): cel broni się jak Zaskoczony. Bez mapy i poza walką do zaznaczenia.
  if (zaskoczenie) w.push({ etykieta: "EL.Walka.zZaskoczenia", wartosc: 0, aktywne: !!zaskoczenie.aktywne, efekt: "zaskoczenie", atut: true,
    opis: [zaskoczenie.zrodlo, L("EL.Walka.zZaskoczeniaOpis")].join(": ") });
  if (r.includes("poltorareczna")) w.push({ etykieta: "EL.Walka.oburacz", wartosc: 0, aktywne: false, premiaBroni: mody.poltorareczna, opis: game.i18n.format("EL.Walka.oburaczOpis", { ile: zeZnakiem(mody.poltorareczna) }) });
  // Więcej Prochu (Saper) przy Broni Palnej: ta sama pozycja +2 obrażeń co przy Petardzie, zaznaczona po tej reakcji w tej turze.
  const prochu = r.includes("palna") ? (s.skrypty ?? []).find(x => x.skrypt === "wiecejProchu") : null;
  if (prochu) w.push({ etykieta: prochu.zrodlo || "Więcej Prochu", wartosc: 0, premiaObrazen: PREMIA_WIECEJ_PROCHU,
    aktywne: aktor.licznikZdarzen()(zdarzenieUzycia("Więcej Prochu"), "tura") > 0, opis: napisObrazen(PREMIA_WIECEJ_PROCHU) });
  // Dwugłos (skrypt broni `podwojnyStrzal`): dwie strzały naraz za dodatkowe Ładowanie. Pozycja do zaznaczenia: drugi raz
  // obrażenia podstawowe broni, a po ataku jedna Akcja więcej (atakuj → zaznaczone `podwojnyStrzal`).
  if (item?.system?.skrypt === "podwojnyStrzal") {
    const ile = Number(item.system.obrazenia) || 0;
    w.push({ etykieta: game.i18n.format("EL.Walka.podwojnyStrzalNazwa", { bron: item.name }), wartosc: 0, aktywne: false, premiaBroni: ile,
      podwojnyStrzal: true, opis: game.i18n.format("EL.Walka.podwojnyStrzal", { ile }) });
  }
  // Uraza: kara w ataku na kogoś innego niż jej źródło, zaznaczona sama, gdy źródło i cel są znane (walka/sprawcy.mjs).
  const pozaUraza = celPozaUraza(zrodlaStanu(aktor, "uraza"), cel.aktor ? uuidSwiata(fromUuidSync(cel.aktor, { strict: false })) : "");
  if (aktor.maStan("uraza")) w.push({ etykieta: "EL.Walka.uraza", wartosc: mody.uraza, aktywne: pozaUraza });

  // Atuty: kości do ataku (cel „atak”, umiejętność albo atrybut ataku), zamiana atrybutu umiejętności (Zręczny
  // Pięściarz) i umiejętności (Taniec Ostrzy), zmiana typu obrażeń (np. Tatuaż Skorpiona) i działanie broni (przebicie, stany, +obrażenia).
  // Automatyczne warunki celu (pole `gdy`): stan pierwszego celu (Powalony, Unieruchomiony, Krwawi, Zaskoczony albo Rozproszony), cel ma rany, cel to
  // bestia albo atakujący ma na nim Celowanie: pozycja atutu jest już zaznaczona.
  // Efekty Akcji Dodatkowej bestii tylko w ataku z jej przycisku (efektyAtaku).
  const celAktor = cel.aktor ? fromUuidSync(cel.aktor, { strict: false }) : null;
  // U bestii także efekty jej właścicieli dla Zwierzęcego Towarzysza (`towarzysz: rzut`, rules/towarzysze.mjs).
  // Położenie żetonów (walka/polozenie.mjs): flanka, sąsiedztwo z celem i własne otoczenie; bez mapy tych warunków nie ma.
  const wlasne = warunkiWlasne(aktor);
  const zPolozenia = polozenie ? { flanka: !!fl, pelnaFlanka: fl === "pelna", celObok: polozenie.obok, celNieObok: !polozenie.obok,
    celNieObokNaPoczatku: !!polozenie.nieObokNaPoczatku } : {};
  const atuty = dodajLiczbyPolozenia(wlaczWarunki(efektyAtaku(efektyRzutu(aktor, game.actors), zdolnosc), {
    celPowalony: !!celAktor?.maStan?.("powalenie"), celUnieruchomiony: !!celAktor?.maStan?.("unieruchomienie"),
    // Unieruchomienie nałożył Zwierzęcy Towarzysz (Wystawienie, Alfa): sprawcy zapisani w stanie (rules/sprawcy.mjs).
    celUnieruchomionyPrzezTowarzysza: !!celAktor?.maStan?.("unieruchomienie") && nalozylKtos(celAktor.sprawcyStanu?.("unieruchomienie"), uuidySfory(aktor)),
    celKrwawi: !!celAktor?.maStan?.("krwawienie"), celZraniony: maRany(celAktor?.system), celPozaUraza: pozaUraza,
    celZaskoczony: !!(celAktor?.maStan?.("zaskoczenie") || celAktor?.maStan?.("rozproszenie") || zaskoczenie?.aktywne),
    celBestia: celAktor?.type === "bestia", celCelowanie: (wpis?.poziom ?? 0) > 0, ...wlasne.spelnione, ...zPolozenia }),
    { ...wlasne.liczby, ...(polozenie ? { metryDoCelu: polozenie.metryMiedzy } : {}), ...liczbyOkrzykow(aktor, cel.aktor),
      // Poziom Podpalenia celu (Litania Palącego Wrogów).
      ...(celAktor ? { podpalenieCelu: Number(celAktor.stany?.podpalenie) || 0 } : {}) });
  const pule = puleAtrybutow(s);
  const wrecz = atakWrecz(item, bron, rzut);
  // `naturalna`: część ciała z mutacji (Kły, Szczypce, Łapa), atak bez broni białej (Szpony).
  // `nazwa`: efekty z `nazwaBroni` tylko przy tej broni (Dotknięty Mgłą: Rogi).
  const atak = { bezBroni, naturalna: !!item?.system.naturalna, wrecz, okazyjny, celowanie: p.celowanie, nazwa: item?.name ?? "" };
  // Kości z atutów tylko przy pasującym ataku i broni; `naPoziom` może wskazać poziom umiejętności (Specjalizacja: Uniwersalna).
  w.push(...wierszePuliZAtutow(atuty, celePuliAtaku({ atrybut, umiejetnosc: um, bestia: bron.bestia }), puleIPoziomy(s), { ...atak, rodzaje: r }));
  if (um) {
    w.push(...wierszeZamianyAtrybutu(atuty, { umiejetnosc: um, atrybut, pule }));
    // Inna umiejętność zamiast zwykłej (Taniec Ostrzy, Szkoła Dębu): tylko przy pasującej umiejętności i broni.
    if (!bron.bestia) w.push(...wierszeZamianyUmiejetnosci(aktor, { umiejetnosc: um, atrybut, bron }));
  }
  w.push(...zmianyObrazen(atuty, atak).map(x => ({ ...x, opis: `→ ${L(`EL.Obrazenia.${x.typ}`)}` })));
  // Próg Zacięcia z atutów tylko przy broni, która może się zaciąć.
  w.push(...wierszeBroniZAtutow(atuty, { ...atak, rodzaje: r, zaciecie: bron.zaciecie }, pule).map(x => ({ ...x, opis: opisDzialania(x) })));
  // Stany po trafieniu z atutów: tylko przy pasującym ataku i rodzaju broni.
  w.push(...wierszeStanowZAtutow(atuty, { ...atak, rodzaje: r }).map(x => ({ ...x, opis: opisDzialania(x) })));
  // Skrypty atutów celu: Specjalizacja w Broni: Krótka (kara dla atakującego bronią inną niż Krótka).
  w.push(...wierszeKarBroniKrotkiej(cele.map(c => {
    const a = fromUuidSync(c.aktor, { strict: false });
    return { nazwa: c.nazwa, skrypty: a?.system?.skrypty ?? [],
      bronieCelu: (a?.items ?? []).filter(i => i.type === "bron" && i.system.zalozona).map(i => i.system.rodzaje) };
  }), r));
  // Premia za pierwsze trafienie przygotowaną bronią (Rzemiosło: Miecznik): po zadaniu obrażeń pole przy atucie się odznacza.
  const pierwsze = premiaPierwszegoTrafienia(atuty, "obrazenia");
  // Premia trafia tylko do pierwszego celu karty, któremu zadano obrażenia (czat/karty.mjs, wynikCelu).
  if (pierwsze.wartosc) w.push({ etykieta: "EL.Pamiec.pierwszeTrafienie", wartosc: 0, atut: true, premiaPierwszego: pierwsze.wartosc,
    pierwszeTrafienie: true, opis: pierwsze.zrodlo });
  // Tysiąc Cięć (atak z ramki atutu): Intuicja do puli, obrażenia broni 0, +1 za każde wcześniejsze trafienie celu.
  if (zdolnosc?.skrypt === "tysiacCiec") {
    const trafienia = trafieniaTysiacaCiec(cel.aktor ? fromUuidSync(cel.aktor, { strict: false })?.pamiec : null, aktor.uuid);
    w.push(...wierszeTysiacaCiec({ zrodlo: zdolnosc.nazwa, intuicja: s.atrybuty.intuicja?.pula ?? 0, obrazeniaBroni: bron.obrazenia, trafienia })
      .map(x => x.tysiacCiec ? { ...x, opis: game.i18n.format("EL.Pamiec.tysiacCiecOpis", { ile: trafienia, nazwa: cel.nazwa ?? "" }) } : x));
  }
  // Skrypty zmieniające wynik ataku: obrażenia przy pudle, obrażenia z samych Przebić, Celowanie po trafieniu,
  // Przebicia zamiast obrażeń (Odrzucenie), podwójne Przebicia (Jedno Kłucie), kilka broni miotanych naraz (Skrzydła, tylko przy rzucie).
  // Rogi (Baran) zaznaczone same po Szarży (metry w tej turze, warunek `poSzarzy`); poza walką do zaznaczenia.
  w.push(...wierszeWynikuAtaku(s.skrypty ?? [], zdolnosc, { sila: s.atrybuty.sila?.pula ?? 0, obrazeniaBroni: bron.obrazenia,
    rzucane: rzut && !bron.bestia ? rzucaneBronie(aktor, item, bron) : null, bezBroni, poSzarzy: aktor.pamiec ? warunkiZMetrow(aktor).poSzarzy : false })
    .map(x => ({ ...x, ...(x.liczba ? { liczba: { ...x.liczba, co: L(x.liczba.co) } } : {}),
      opis: x.rogi ? game.i18n.format("EL.Walka.opisRogow", { ile: obrazeniaRogow(s.atrybuty.sila?.pula ?? 0) })
      : x.pudlo ? game.i18n.format("EL.Walka.opisPudla", { ile: x.pudlo })
      : x.celowaniePoTrafieniu ? L("EL.Walka.opisCelowaniaPoTrafieniu") : x.podwojnePrzebicia ? L("EL.Walka.opisJednegoKlucia")
      : x.zerujBron ? L("EL.Walka.opisZPrzebic") : x.odrzucenieWlasne ? L("EL.Walka.opisZabiSkok") : x.odrzucenie ? L("EL.Walka.opisOdrzucenia") : x.skrzydla ? (x.liczba ? game.i18n.format("EL.Walka.opisSkrzydelSztuk", { bron: x.kolejna.nazwa, ile: x.liczba.maks })
        : game.i18n.format("EL.Walka.opisSkrzydel", { zrodlo: x.zrodlo })) : "" })));
  // Brudne Sztuczki: przygotowane reakcją albo do zaznaczenia u Zbira (rules/reakcje-bojowe.mjs).
  w.push(...wierszeBrudnychSztuczek(s.skrypty ?? [], { przygotowana: s.walka.brudnaSztuczka, mozliwa: sztuczkaMozliwa(item, bron, zdolnosc) })
    .map(x => ({ ...x, opis: L(x.opisKlucz) })));
  // Preparaty nałożone atutem (Podpalona Broń, Salamandra): efekt receptury na celu ataku.
  w.push(...wierszePreparatow(preparatyPostaci(aktor.items.contents), atak)
    .map(x => ({ ...x, opis: game.i18n.format(x.preparat.zawsze ? "EL.Walka.opisPreparatuZawsze" : "EL.Walka.opisPreparatu", { zrodlo: x.preparat.zrodlo }) })));
  // Trucizna na broni albo dłoniach (walka/trucizny.mjs): pozycja z liczbą aktywowanych dawek i przyciskiem „Nałóż”.
  const trucizny = wierszeTrucizny(aktor, item, { bezBroni, cel, celowanie: wpis?.poziom ?? 0, zdolnosc });
  // Tatuaż Skorpiona: z trucizną na dłoniach atak bez broni zadaje Obrażenia Fizyczne, więc jego pozycja jest zaznaczona.
  const tatuaz = trucizny.some(x => x.trucizna && (x.trucizna.gdzie === "prawa" || x.trucizna.gdzie === "lewa")) ? skryptPostaci(aktor, "truciznaNaDlonie") : null;
  if (tatuaz) for (const x of w) if (x.efekt === "typObrazen" && x.etykieta === tatuaz.zrodlo) x.aktywne = true;
  w.push(...trucizny);
  // Celowanie z atutów: kości przy ataku na Oznaczony cel, obrażenia i przebicie za zużyte poziomy Celowania.
  // Pole `atak` efektu (Okazja do Strzału: tylko Atak Okazyjny) sprawdza rodzaj tego ataku.
  w.push(...wierszeCelowaniaZAtutow(atuty, { ...atak, oznaczony: p.oznaczenie })
    .map(x => ({ ...x, opis: x.premiaObrazen || x.premiaPenetracji || x.minusOdpornosci || x.wyrwanie ? opisDzialania(x)
      : x.jedenZnacznik ? L("EL.Walka.opisJednegoZnacznika") : L("EL.Walka.oznaczenie") })));
  return zamianyNaPoczatek(jedenZGrupy(w));
}

/**
 * Postacie świata ze skryptem Wspólnego Celu (Zwiadowca, Sokolnik), które mają wpis Celowania na celu ataku.
 * `wlasciciel`: to właściciel atakującego Zwierzęcego Towarzysza. Bez wskazanego celu nic.
 */
function celowanieInnych(aktor, cel) {
  if (!cel.aktor || !game.actors) return [];
  const swiat = aktor.type === "bestia" ? aktorSwiata(aktor, game.actors) : null;
  const wlasciciele = swiat ? wlascicieleTowarzysza(uuidSwiata(swiat), game.actors.contents) : [];
  return game.actors.contents
    .filter(a => a.uuid !== aktor.uuid && a.id !== aktor.id && a.uuid !== cel.aktor
      && (a.system?.skrypty ?? []).some(x => x.skrypt === "wspolneOznaczenie" || x.skrypt === "celowanieTowarzysza"))
    .map(a => ({ nazwa: a.name, skrypty: a.system.skrypty, wpis: znajdzWpis(a.system.walka?.cele ?? [], cel), wlasciciel: wlasciciele.includes(a) }))
    .filter(x => x.wpis);
}

/** Prostokąt żetonu w polach siatki (do sprawdzania sąsiedztwa). */
export function polaZetonu(t) {
  const d = t.document, rozmiar = canvas.grid.size;
  return { x: d.x / rozmiar, y: d.y / rozmiar, w: d.width, h: d.height };
}

/**
 * Cele: zaznaczone tokeny użytkownika. `niesasiedni`: żeton atakującego nie stoi na polu sąsiednim z celem
 * (bez żetonu atakującego na tej scenie = false). Potrzebne dla Oślepienia. Cel z Wyczulonymi Zmysłami (skrypt
 * `wyczuloneZmysly`) wyczuwa pola w odległości (w metrach) równej swojej Intuicji, więc atak z nich nie jest „z niesąsiedniego”.
 */
function zaznaczoneCele(aktor) {
  const moj = aktor.getActiveTokens(true).find(t => t.scene === canvas.scene) ?? null;
  // Odległość w metrach (pola × metry na pole; scena w stopach liczy 1 pole = 1 m), do kary za dystans; null bez
  // żetonu atakującego.
  const metry = t => moj ? metryZJednostekSceny(canvas.grid.measurePath([moj.center, t.center]).distance,
    canvas.grid.distance ?? canvas.scene?.grid?.distance, canvas.grid.units ?? canvas.scene?.grid?.units) : null;
  const wyczucie = t => (t.actor?.system?.skrypty ?? []).some(x => x.skrypt === "wyczuloneZmysly")
    ? Number(t.actor.system.atrybuty?.intuicja?.pula) || 0 : 0;
  return [...game.user.targets].map(t => ({
    token: t.document.uuid, aktor: t.actor?.uuid, nazwa: t.name, img: t.document.texture.src,
    niesasiedni: !!moj && !sasiedniePola(polaZetonu(moj), polaZetonu(t)) && !(metry(t) <= wyczucie(t)),
    odleglosc: metry(t),
    // Odsłonięcie celu działa jak Celowanie każdego atakującego (wlicza się do limitu 3).
    odsloniecie: t.actor?.stany?.odsloniecie ?? 0,
    // Flankowanie celu (Omamienie): atak jak z Pełnej Flanki.
    flankowanie: (t.actor?.stany?.flankowanie ?? 0) > 0,
    obrona: null, zastosowano: {}
  })).filter(c => c.aktor);
}

/** Czy cel ataku jest w tej chwili Zaskoczony albo traktowany jak Zaskoczony (napis przy nazwie celu na karcie). */
function celZaskoczony(cel) {
  const a = fromUuidSync(cel.aktor ?? "", { strict: false });
  return !!a?.maStan && (!!cel.zZaskoczenia || zaskoczonyWObronie({ zaskoczenie: a.maStan("zaskoczenie"), oslepienie: a.maStan("oslepienie"),
    niesasiedni: !!cel.niesasiedni, rozproszenie: a.maStan("rozproszenie") }));
}

/** Trzecie Oko (Strzyga) celu: nazwa źródła przycisku testu Hartu atakującego albo "". */
function trzecieOkoCelu(cel) {
  const s = (fromUuidSync(cel.aktor ?? "", { strict: false })?.system?.skrypty ?? []).find(x => x.skrypt === "trzecieOko");
  return s ? s.zrodlo || s.nazwa || "" : "";
}

/**
 * Nowy cel gotowej karty ataku w miejsce `stary` (menu czatu „Zmień cel na wskazany”, czat/poprawki-karty.mjs). Pula jest
 * już rzucona, więc Celowanie, Odsłonięcie i odległość nic w niej nie zmieniają; od nowa liczy się tylko to, od czego
 * zależy obrona: sąsiedztwo (Oślepienie), Zaskoczenie i Trzecie Oko.
 * @param {Actor} aktor   atakujący
 * @param {object} atak   dane ataku z karty
 * @param {Token} zeton   wskazany żeton
 */
export function nowyCelAtaku(aktor, atak, stary, zeton) {
  const zMapy = zaznaczoneCele(aktor).find(c => c.token === zeton.document.uuid);
  const nowy = { ...zMapy, odsloniecie: 0, celowaniePrzed: 0 };
  // Atak z Zaskoczenia: warunek wobec nowego celu. Gdy nie da się go ustalić (np. dała go zdolność), zostaje jak był.
  if (stary?.zZaskoczenia) {
    const { zaskoczenie } = polozenieAtaku(aktor, aktor.items.get(atak.itemId) ?? null, atak.bron, [nowy], null, { okazyjny: !!atak.efekty?.okazyjny, rzut: !!atak.rzutBronia });
    nowy.zZaskoczenia = !zaskoczenie?.bez?.has(0);
  }
  nowy.zaskoczony = celZaskoczony(nowy);
  const oko = trzecieOkoCelu(nowy);
  if (oko) nowy.trzecieOko = oko;
  return nowy;
}

/** Skrypty ataku na kilka celów na polach obok atakującego i obok siebie (Cięcie, Zamaszysty Atak). */
const ZAMASZYSTE = ["zamaszystyAtak", "zamaszystyAtakBestii", "chlust"];
/** Pozycje listy akcji z atakiem bronią dystansową na sąsiadującego przeciwnika (małymi literami). */
const KOLBA = ["walnięcie kolbą"];
/** Skrypty ataku na wszystkie postacie na linii od atakującego w zasięgu broni (Szpica, Przeszywające Pchnięcie). */
const NA_LINII = ["szpica", "przeszywajacePchniecie"];
/** Zdolności, które z zasady są atakiem wręcz: broń miotana domyślnie zadaje w nich cios, a nie rzut. */
const WRECZ_NA_WIELU = [...ZAMASZYSTE, ...NA_LINII, "mlyniec"];
const skryptPostaci = (aktor, nazwa) => (aktor.system.skrypty ?? []).find(x => x.skrypt === nazwa) ?? null;

/**
 * Zasięg broni białej w metrach wobec jednego celu: pole „zasięg” broni (bez liczby, bez broni i u bestii 1 m) + atuty
 * (Daleki Zasięg, Ciężka Kawaleria, Szyja Czapli) + Wypad: 1 m za każde 2 znaczniki Celowania na tym celu.
 * @param {{token?: string, aktor?: string}} cel
 */
function zasiegWrecz(aktor, item, bron, cel, zdolnosc = null) {
  const wypad = (aktor.system.skrypty ?? []).some(x => x.skrypt === "wypad");
  const znaczniki = wypad ? Math.floor((znajdzWpis(aktor.system.walka.cele ?? [], cel)?.poziom ?? 0) / 2) : 0;
  const zasieg = ((item && !item.system.bezBroni ? zasiegBroni(item.system.zasieg) : null) ?? 1)
    + zasiegZAtutow(aktor.system.atuty ?? [], bron.rodzaje ?? []) + znaczniki;
  // Trucizna w ustach (Żaba): atak Kłami z dawką w ustach i Oplucie sięgają 10 m (rules/tatuaze.mjs).
  return ustamiZDawka(aktor, item, zdolnosc) ? Math.max(zasieg, TRUCIZNA_W_USTACH.zasieg) : zasieg;
}

/** Atak trucizną z ust: Kły albo Oplucie, gdy w ustach jest dawka (Oplucie bez dawki: zasięg zwykły). */
function ustamiZDawka(aktor, item, zdolnosc = null) {
  return (Number(aktor.system.usta?.dawki) || 0) > 0
    && atakUstami({ bron: item ? { naturalna: !!item.system.naturalna, nazwa: item.name } : null, zdolnosc: zdolnosc?.nazwa ?? "" });
}

/**
 * Zasłonięcie i Zasłona Dymna z mapy (walka/polozenie.mjs → zaslonieciaCelu). Atak dystansowy: pozycja „Przeszkoda”
 * (kara za Zasłoniętego) zaznaczona sama, gdy na linii strzału stoi inna postać albo cel stoi w Pyle Węgielnym; Tatuaż
 * Sokoła (Mazari pod wpływem mikstury) ją odznacza. Każdy atak na postać w Zasłonie Dymnej: kara 3 kości zaznaczona sama.
 * Przeszkód terenu system nie zna, więc bez postaci na linii pozycja zostaje do zaznaczenia. `inneCele`: przy ataku
 * w kształcie (Błyskawica, Garłacz) wskazane cele tego samego ataku nie zasłaniają.
 */
function wierszeZaslony(aktor, cel, dystansowa, mody, zMapy, inneCele = []) {
  const z = cel?.token ? zaslonieciaCelu(aktor, cel) : null;
  const powody = dystansowa && z ? [...z.zetony.filter(t => !inneCele.some(c => c.token === t.token)).map(t => t.nazwa), ...(z.pyl ? ["Pył Węgielny"] : [])] : [];
  const sokol = dystansowa && sokoliWzrok(aktor);
  const w = [{ etykieta: "EL.Walka.przeszkoda", wartosc: mody.przeszkoda, aktywne: !!powody.length && !sokol,
    ...(sokol ? { opis: game.i18n.localize("EL.Walka.sokoliWzrok") } : powody.length ? { opis: zMapy(powody.join(", ")) } : {}) }];
  if (z?.dym) w.push({ etykieta: "EL.Walka.zaslonaDymna", wartosc: mody.przeszkoda, opis: zMapy(cel.nazwa ?? "") });
  return w;
}

/** Tatuaż Sokoła (Mazari): działa, gdy na postaci trwa efekt mikstury (rules/tatuaze.mjs). */
function sokoliWzrok(aktor) {
  const items = aktor.items?.contents ?? [...(aktor.items ?? [])];
  if (!tatuazePostaci(items).includes("Sokół")) return false;
  const rodzaje = items.filter(i => i.type === "efekt" && i.system?.aktywna !== false).map(i => i.flags?.[SYSTEM_ID]?.rodzajPreparatu).filter(Boolean);
  return liczbaAktywnychTatuazy(["Sokół"], { rodzajeEfektow: rodzaje }) > 0;
}

/**
 * Położenie żetonów przy ataku (walka/polozenie.mjs): `polozenie` wobec pierwszego celu (null bez mapy), `zaskoczenie`:
 * pozycja Ataku z Zaskoczenia (Cios w Plecy, Przyczajona Czapla, Ostrze Pyłu i warunki z przebiegu walki; null bez tych
 * skryptów) z celami, które według mapy i pamięci walki warunku nie spełniają (`bez`, numery celów), i `uwagi` do okna: cel poza zasięgiem broni białej, atak dystansowy
 * na cel obok, Półmiecz na cel, który nie stoi obok, Cięcie i Zamaszysty Atak na cele, które nie stoją obok ciebie albo
 * obok siebie (śledzi, nie blokuje). `rzut`: rzut bronią miotaną, liczony jak atak dystansowy.
 * `wZasiegu`: czy pierwszy cel stoi w zasięgu ciosu (tylko przy ataku wręcz; null bez mapy).
 */
function polozenieAtaku(aktor, item, bron, cele, zdolnosc = null, { okazyjny = false, rzut = false } = {}) {
  const wrecz = atakWrecz(item, bron, rzut);
  const zPolozenia = cele.map(c => polozenieWobecCelu(aktor, c, { wrecz }));
  const polozenie = zPolozenia[0] ?? null;
  const uwagi = [];
  let pierwszyWZasiegu = wrecz && polozenie ? true : null;
  const L = (k, d) => game.i18n.format(k, d);
  // Zasięg broni białej (zasiegWrecz, z Wypadem). Poza zasięgiem nie ma też flanki z mapy (flankuje się tylko z bliska).
  if (wrecz) {
    zPolozenia.forEach((p, i) => {
      if (!p) return;
      const zasieg = zasiegWrecz(aktor, item, bron, cele[i], zdolnosc);
      if (wZasiegu(p.A, p.C, zasieg, p.siatka)) return;
      if (i === 0) pierwszyWZasiegu = false;
      uwagi.push(L("EL.Uwaga.pozaZasiegiem", { cel: cele[i].nazwa, zasieg, odleglosc: p.metry }));
      p.flanka = null;
      p.flankaOpis = "";
    });
    // Półmiecz: po Precyzji Mieczem Dwuręcznym atak tylko na przeciwnika obok (Precyzja zapisana na celu).
    const polmiecz = (bron.rodzaje ?? []).includes("dwureczna") ? (aktor.system.skrypty ?? []).find(x => x.skrypt === "polmiecz") : null;
    zPolozenia.forEach((p, i) => {
      if (polmiecz && p && !p.obok && (znajdzWpis(aktor.system.walka.cele ?? [], cele[i])?.precyzja ?? 0) > 0) {
        uwagi.push(L("EL.Uwaga.polmiecz", { zrodlo: polmiecz.zrodlo, cel: cele[i].nazwa }));
      }
    });
    // Cięcie i Zamaszysty Atak: pola obok ciebie i obok siebie nawzajem.
    if (ZAMASZYSTE.includes(zdolnosc?.skrypt)) {
      const zMapy = zPolozenia.flatMap((p, i) => p ? [{ p, i }] : []);
      for (const { p, i } of zMapy) if (!p.obok) uwagi.push(L("EL.Uwaga.celNieObok", { zrodlo: zdolnosc.nazwa, cel: cele[i].nazwa }));
      const siatka = zMapy[0]?.p.siatka;
      for (const k of celeBezSasiada(zMapy.map(x => x.p.C), siatka)) {
        uwagi.push(L("EL.Uwaga.celBezSasiada", { zrodlo: zdolnosc.nazwa, cel: cele[zMapy[k].i].nazwa }));
      }
    }
  } else {
    // Walnięcie Kolbą (Strzelec Wyborowy): atak bronią dystansową na sąsiadującego przeciwnika, więc ostrzega odwrotnie.
    const kolba = KOLBA.includes(String(zdolnosc?.nazwa ?? "").trim().toLocaleLowerCase("pl"));
    // Stożek (Garłacz, Kosa) zaczyna się przy atakującym, więc cel obok nie budzi ostrzeżenia o ataku dystansowym.
    const stozek = ksztaltAtaku(item, zdolnosc, aktor)?.ksztalt === "stozek";
    for (const [i, p] of zPolozenia.entries()) {
      if (kolba && p && !p.obok) uwagi.push(L("EL.Uwaga.celNieObok", { zrodlo: zdolnosc.nazwa, cel: cele[i].nazwa }));
      if (!kolba && !stozek && p?.obok) uwagi.push(L("EL.Uwaga.dystansowyObok", { cel: cele[i].nazwa }));
    }
    // Zasięg broni dystansowej i miotanej (pole `zasieg`, z premią „zasiegDystansowy”): Odpowiedz strzałem!, Dobijający strzał.
    const maks = zasiegDystansowy(aktor, item, bron, rzut);
    if (maks) zPolozenia.forEach((p, i) => {
      if (p && p.metry > maks + 1e-6) uwagi.push(L("EL.Uwaga.pozaZasiegiemDystansowej", { cel: cele[i].nazwa, zasieg: maks, odleglosc: p.metry }));
    });
  }
  uwagi.push(...uwagiPolozenia(aktor, item, bron, cele, zPolozenia, wrecz, zdolnosc));
  // Młyniec, Szpica, Przeszywające Pchnięcie, Nacięcie (także bronią dystansową): podpowiedź z mapy, kogo jeszcze obejmuje
  // atak (gracz wskazuje cele sam) i ostrzeżenia o celach, które warunku nie spełniają.
  uwagi.push(...uwagiAtakuNaWielu(aktor, item, bron, cele, zPolozenia, zdolnosc, wrecz));
  // Na Przestrzał (Strzelec) i Na Wylot (Snajper): pierwszy wskazany cel jest główny, pozostali stoją na linii strzału
  // przed nim albo za nim (z mapy; bez mapy wszyscy pozostali są na linii strzału przed głównym). Tylko strzał bronią:
  // rzut preparatem („Rzuć”, Zmyłka) w kilku przeciwników nie ma linii strzału.
  let linia = null;
  const efLinii = strzalPrzezLinie({ wrecz, rzut: !!bron.rzut, cele: cele.length }) ? efektyLinii(aktor.system.skrypty ?? [], bronLinii(item, bron)) : null;
  if (efLinii) {
    const p0 = zPolozenia.find(Boolean);
    const klasy = celeNaLinii(p0?.A ?? null, zPolozenia.map(p => p?.C ?? null),
      { siatka: p0?.siatka, zaGlownymMetry: efLinii.naWylot !== undefined ? NA_WYLOT_METRY : null });
    linia = roleNaLinii(klasy, efLinii);
    const zrodlo = [efLinii.przestrzal, efLinii.naWylot].filter(Boolean).join(", ");
    linia.forEach((r, i) => { if (i && !r) uwagi.push(L("EL.Uwaga.pozaLiniaStrzalu", { zrodlo, cel: cele[i].nazwa })); });
  }
  const cios = wrecz ? (aktor.system.skrypty ?? []).find(x => x.skrypt === "ciosWPlecy") : null;
  const czapla = wrecz ? (aktor.system.skrypty ?? []).find(x => x.skrypt === "przyczajonaCzapla") : null;
  // Ostrze Pyłu (Cień): każdy atak postaci, której żeton stoi w obszarze Pyłu, jest z Zaskoczenia (walka/obszary-zdolnosci.mjs).
  // Warunek dotyczy atakującego, a nie celu: zaznaczona ręcznie pozycja działa na wszystkie cele.
  const ostrze = (aktor.system.skrypty ?? []).find(x => x.skrypt === "ostrzePylu") ?? null;
  const wPyle = !!ostrze && postacWPyle(aktor);
  // Ocena każdego celu: spełnia (true), nie spełnia (false), nie wiadomo bez mapy (null); rules/zaskoczenie.mjs.
  const wszystkieCele = zPolozenia.length ? zPolozenia : [null];
  const zMapy = ocena => wszystkieCele.map(p => p ? ocena(p) : null);
  const zrodla = [
    ...(cios ? [{ zrodlo: cios.zrodlo, cele: zMapy(p => !!p.flanka) }] : []),
    ...(czapla ? [{ zrodlo: czapla.zrodlo, cele: zMapy(p => !p.obok) }] : []),
    ...(ostrze ? [{ zrodlo: ostrze.zrodlo, cele: wszystkieCele.map(() => wPyle || null) }] : []),
    ...zaskoczenieZRuchu(aktor, wrecz, zMapy),
    ...zaskoczenieZPrzebiegu(aktor, item, cele, zdolnosc, { okazyjny, zPolozenia })
  ];
  return { polozenie, zaskoczenie: pozycjaZaskoczenia(zrodla), uwagi, linia, wZasiegu: pierwszyWZasiegu };
}

/**
 * Atak z Zaskoczenia z ruchu w tej turze: Otoczenie (Wilk: z flanki po ruchu) i Zaskakujący Skok (Pantera, Wargin:
 * pierwszy atak po Skoku na przeciwnika obok). Poza walką „nie wiadomo” (pozycja do zaznaczenia). Niespodziewany wypad:
 * atak wręcz na cel oddalony o co najmniej NIESPODZIEWANY_WYPAD_METRY (zasięg z Wypadu); liczy z mapy, także poza walką.
 */
const NIESPODZIEWANY_WYPAD_METRY = 2;

function zaskoczenieZRuchu(aktor, wrecz, zMapy) {
  const skr = k => (aktor.system.skrypty ?? []).find(x => x.skrypt === k) ?? null;
  const wynik = [];
  const otoczenie = wrecz ? skr("otoczenie") : null;
  if (otoczenie) {
    const ruch = aktor.pamiec ? (Number(aktor.metryWTurze) || 0) > 0 : null;
    wynik.push({ zrodlo: otoczenie.zrodlo, cele: zMapy(p => ruch === null ? null : ruch && !!p.flanka) });
  }
  const skok = skr("zaskakujacySkok");
  if (skok) {
    const poSkoku = aktor.pamiec ? aktor.warunekZdarzen()({ po: "uzycie:skok", okres: "tura", przed: ["atak"] }) : null;
    wynik.push({ zrodlo: skok.zrodlo, cele: zMapy(p => poSkoku === null ? null : poSkoku && p.obok) });
  }
  const wypad = wrecz ? skr("niespodziewanyWypad") : null;
  if (wypad) wynik.push({ zrodlo: wypad.zrodlo, cele: zMapy(p => p.metry >= NIESPODZIEWANY_WYPAD_METRY - 1e-6) });
  return wynik;
}

/**
 * Zasięg broni dystansowej albo rzutu bronią miotaną (`rzut`) w metrach, z premią „zasiegDystansowy”; 0 bez liczby w polu
 * `zasieg` broni dystansowej.
 */
function zasiegDystansowy(aktor, item, bron, rzut = false) {
  if (!item || item.system.bezBroni || bron.bestia) return 0;
  const z = rzut ? zasiegRzutu(item.system.zasieg, { tylkoRzut: mozliwyRzut(item.system) === "zawsze" }) : zasiegBroni(item.system.zasieg);
  if (!z || z <= 1) return 0;
  return z + Math.max(0, premieStatystyk(aktor.system.atuty ?? [], puleAtrybutow(aktor.system)).zasiegDystansowy ?? 0);
}

/**
 * Inne ostrzeżenia z mapy (śledzi, nie blokuje): Osamotnienie (bez flanki), Niewinność celu, Na Wylot przy Zasłoniętym
 * ataku, atak w kształcie broni (Garłacz, Kosa: stożek; Błyskawica: linia strzału), Szeroki Zamach (nic między celami),
 * Potężny Zamach (postacie wokół celu), Wyczulone Zmysły (Oślepiony atakuje w zasięgu Intuicji).
 */
function uwagiPolozenia(aktor, item, bron, cele, zPolozenia, wrecz, zdolnosc = null) {
  const F = (k, d) => game.i18n.format(k, d);
  const skr = (a, k) => (a?.system?.skrypty ?? []).find(x => x.skrypt === k) ?? null;
  const uwagi = [];
  if (wrecz && zPolozenia.some(p => p?.osamotnienie)) uwagi.push(F("EL.Uwaga.osamotnienie", { nazwa: aktor.name }));
  // Niewinność (Róża Cieni): cel stoi obok postaci pod jej Zaklęciem Umysłu, więc nie może być celem Ataku.
  for (const c of cele) {
    const a = c.aktor ? fromUuidSync(c.aktor, { strict: false }) : null;
    const niewinnosc = skr(a, "niewinnosc");
    const t = niewinnosc && c.token ? fromUuidSync(c.token, { strict: false }) : null;
    if (!t?.parent) continue;
    const siatka = siatkaSceny(t.parent);
    if (!siatka) continue;
    const obok = podZaklecieUmyslu(a, t).filter(x => sasiaduja(prostokat(x, siatka), prostokat(t, siatka), siatka));
    if (obok.length) uwagi.push(F("EL.Uwaga.niewinnosc", { zrodlo: niewinnosc.zrodlo, cel: c.nazwa, kto: obok.map(x => x.name).join(", ") }));
  }
  const p0 = zPolozenia[0], c0 = cele[0];
  // Na Wylot: atak Zasłonięty (postać na linii strzału albo Pył Węgielny przy celu).
  const naWylot = !wrecz ? skr(aktor, "naWylot") : null;
  if (naWylot && c0 && cele.length > 1) {
    const z = zaslonieciaCelu(aktor, c0);
    const powody = z ? [...z.zetony.filter(t => !cele.some(c => c.token === t.token)).map(t => t.nazwa), ...(z.pyl ? ["Pył Węgielny"] : [])] : [];
    if (powody.length) uwagi.push(F("EL.Uwaga.naWylotZasloniety", { zrodlo: naWylot.zrodlo, co: powody.join(", ") }));
  }
  // Atak w kształcie broni albo zdolności: kto jeszcze stoi w stożku albo na linii strzału, a kogo nie wskazano.
  const k = ksztaltAtaku(item, zdolnosc, aktor);
  if (k && p0 && c0) {
    const { ksztalt, metry, nazwa } = k;
    const w = zetonyWKsztalcie(aktor, c0, ksztalt, metry) ?? [];
    const pominieci = w.filter(t => !cele.some(c => c.token === t.token)).map(t => t.nazwa);
    // Linia z efektu (Litania Świętej Włóczni): postacie między atakującym a celem to zwykłe cele, bez obrażeń „Na linii”.
    if (pominieci.length) uwagi.push(F(ksztalt === "linia" ? (k.zEfektu ? "EL.Uwaga.naLiniiEfektu" : "EL.Uwaga.naLiniiBroni") : "EL.Uwaga.wStozkuBroni", { bron: nazwa, kto: pominieci.join(", "), metry, obrazenia: bron.obrazenia }));
    if (ksztalt === "stozek") cele.slice(1).forEach(c => { if (c.token && !w.some(t => t.token === c.token)) uwagi.push(F("EL.Uwaga.pozaStozkiem", { bron: nazwa, cel: c.nazwa })); });
  }
  // Szeroki Zamach: drugi cel w zasięgu (ostrzeżenie zasięgu wyżej), a między celami żadnej postaci.
  if (wrecz && aktor.system.walka?.zamach && skr(aktor, "szerokiZamach") && cele.length > 1) {
    const miedzy = miedzyZetonami(c0.token, cele[1].token);
    if (miedzy?.length) uwagi.push(F("EL.Uwaga.szerokiZamach", { zrodlo: skr(aktor, "szerokiZamach").zrodlo, kto: miedzy.join(", ") }));
  }
  // Potężny Zamach w tej turze: te same obrażenia dla postaci wokół celu.
  const zamach = skr(aktor, "poteznyZamach");
  if (zamach && c0?.token && aktor.pamiec && aktor.warunekZdarzen()({ po: zdarzenieUzycia("Potężny Zamach"), okres: "tura", przed: ["atak"] })) {
    const wokol = obokZetonu(aktor, c0.token);
    if (wokol?.length) uwagi.push(F("EL.Uwaga.poteznyZamach", { zrodlo: zamach.zrodlo, kto: wokol.join(", ") }));
  }
  return uwagi;
}

/**
 * Kształt ataku: zdolność ze skryptem z config.KSZTALTY_ZDOLNOSCI (Stożek Jadu bazyliszka), broń z polem
 * `ksztaltAtaku` (Garłacz, Kosa: stożek o długości `metryKsztaltu`, 0 = zasięg broni; Błyskawica: linia) albo efekt
 * `atakWKsztalcie` na postaci (Uderzenie Fali: stożek, `wartosc` w metrach; 0 = zasięg broni; Litania Świętej
 * Włóczni: linia, `zEfektu`). null bez kształtu.
 * @returns {{ksztalt: string, metry: number, nazwa: string, obrazenia?: number, zEfektu?: true}|null}
 */
function ksztaltAtaku(item, zdolnosc = null, aktor = null) {
  const z = KSZTALTY_ZDOLNOSCI[zdolnosc?.skrypt ?? ""];
  if (z) return { ksztalt: z.ksztalt, metry: z.metry, nazwa: zdolnosc.nazwa, ...(z.obrazenia !== undefined ? { obrazenia: z.obrazenia } : {}) };
  const k = item?.system?.ksztaltAtaku;
  if (k) return { ksztalt: k, metry: Number(item.system.metryKsztaltu) || zasiegBroni(item.system.zasieg) || 1, nazwa: item.name };
  const e = (aktor?.system?.atuty ?? []).find(x => x?.rodzaj === "atakWKsztalcie" && x.zawsze !== false && ["stozek", "linia"].includes(x.cel));
  return e ? { ksztalt: e.cel, metry: Number(e.wartosc) || zasiegBroni(item?.system?.zasieg) || 1, nazwa: e.zrodlo || item?.name || "", zEfektu: true } : null;
}

/**
 * Broń z linią strzału (`ksztaltAtaku: linia`, Błyskawica): postacie na linii strzału między atakującym a celem dostają
 * jej podstawowe obrażenia (rules/linia.mjs → efektyLinii). null przy innej broni.
 */
const bronLinii = (item, bron) => item?.system?.ksztaltAtaku === "linia" ? { zrodlo: item.name, obrazenia: Number(bron?.obrazenia) || 0 } : null;

/** W Niebo (Sokolnik): Komenda z końca tury właściciela; Pikuj sprowadza Ptasiego Towarzysza z powrotem. */
const W_NIEBO = { po: zdarzenieUzycia("W Niebo"), przed: [zdarzenieUzycia("Pikuj")] };

/**
 * W Niebo (skrypt `wNiebo` właściciela): ostrzeżenie przy ataku innym niż dystansowy na Zwierzęcego Towarzysza, którego
 * właściciel od początku swojej ostatniej tury użył W Niebo, a potem nie Pikuj (pamięć walki właściciela; bez niej nic). Śledzi, nie blokuje.
 */
function uwagiWNiebo(cele, wrecz) {
  if (!wrecz || !game.actors) return [];
  return cele.flatMap(c => {
    const a = c.aktor ? fromUuidSync(c.aktor, { strict: false }) : null;
    const swiat = a?.type === "bestia" ? aktorSwiata(a, game.actors) : null;
    const wl = swiat ? wlascicieleTowarzysza(uuidSwiata(swiat), game.actors.contents)
      .find(w => w.pamiec && (w.system?.skrypty ?? []).some(s => s.skrypt === "wNiebo") && w.warunekZdarzen()({ po: W_NIEBO.po, okres: "wlasnaTura", przed: W_NIEBO.przed })) : null;
    return wl ? [game.i18n.format("EL.Uwaga.wNiebo", { cel: c.nazwa, kto: wl.name })] : [];
  });
}

/** Idealny Moment (Snajper): darmowy Atak po położeniu trzeciego znacznika Celowania na przeciwniku. */
const IDEALNY_MOMENT = { nazwa: "idealny moment", znaczniki: 3 };

/**
 * Idealny Moment: ostrzeżenie, gdy na pierwszym celu leży mniej niż 3 twoje znaczniki Celowania (śledzi, nie blokuje).
 * Zasięg broni i przeładowanie sprawdza każdy atak dystansowy (ostrzeżenie zasięgu w oknie, napis na karcie).
 */
function uwagaIdealnegoMomentu(aktor, zdolnosc, cele) {
  if (String(zdolnosc?.nazwa ?? "").trim().toLocaleLowerCase("pl") !== IDEALNY_MOMENT.nazwa || !cele[0]) return "";
  const ile = znajdzWpis(aktor.system.walka?.cele ?? [], cele[0])?.poziom ?? 0;
  return ile < IDEALNY_MOMENT.znaczniki ? game.i18n.format("EL.Uwaga.idealnyMoment", { zrodlo: zdolnosc.nazwa, cel: cele[0].nazwa, ile, potrzeba: IDEALNY_MOMENT.znaczniki }) : "";
}

/**
 * Limit jednego Ataku Okazyjnego każdą bronią w rundzie (zasady walki): ostrzeżenie, gdy ta broń już go wykonała
 * (zapis w pamięci walki). Mam cię!, Prawo Róży i Szkoła Sowy znoszą limit, a bestie go nie mają.
 */
function uwagaDrugiejOkazji(aktor, item, zdolnosc) {
  if (!aktor.pamiec || aktor.type === "bestia" || bezLimituOkazji({ skrypty: aktor.system.skrypty, efekty: aktor.system.atuty, zdolnosc: zdolnosc?.nazwa })) return "";
  return aktor.licznikZdarzen()(zdarzenieOkazjiBroni(item?.id), "runda") > 0
    ? game.i18n.format("EL.ZdarzeniaAkcji.drugaOkazja", { bron: item?.name ?? game.i18n.localize("EL.Bron.bezBroni") }) : "";
}

/** Ile akcji Ataku w turze dopuszcza ta broń przy ciosie albo rzucie (Infinity: bez limitu). */
const limitBroni = (aktor, item, bron, rzut) => limitAtakowBronia(item?.system ?? null,
  { wrecz: atakWrecz(item, bron, rzut), bestia: aktor.type === "bestia" });

/** Jedna akcja Ataku każdą bronią w turze (zasady walki): ostrzeżenie, gdy ta broń wykorzystała już swój limit. */
function uwagaDrugiegoAtaku(aktor, item, bron, rzut) {
  const limit = limitBroni(aktor, item, bron, rzut);
  if (!Number.isFinite(limit) || aktor.licznikZdarzen()(zdarzenieAtakuBroni(item.id), "tura") < limit) return "";
  return game.i18n.format(limit > 1 ? "EL.ZdarzeniaAkcji.kolejnyAtakBroni" : "EL.ZdarzeniaAkcji.drugiAtakBroni", { bron: item.name, limit });
}

/**
 * Atak z Zaskoczenia z przebiegu walki (skrypty z polem `zaskoczenie`, rules/zaskoczenie.mjs): Cios znikąd, Przewaga,
 * Zaskakujący Cios, Niespodziewany Strzał, Błyskawiczne Natarcie, a w ataku Zwierzęcego Towarzysza Lot śmierci i Skrycie
 * jego właściciela. Warunki z pamięci walki atakującego; poza walką „nie wiadomo” (pozycja do zaznaczenia).
 * Do tego warunki celu: Nagły Atak (Atak Okazyjny), Rozwiązanie (cel Unieruchomiony), Sowia Pułapka (po Zasłonie cel obok,
 * z mapy) i skrypt broni (pole `skrypt`, Srebrny Księżyc: cel użył Zasłony).
 */
function zaskoczenieZPrzebiegu(aktor, item, cele, zdolnosc, { okazyjny = false, zPolozenia = [] } = {}) {
  const wlasciciele = aktor.type === "bestia" && game.actors
    ? wlascicieleTowarzysza(uuidSwiata(aktorSwiata(aktor, game.actors)), game.actors.contents).map(w => ({ nazwa: w.name, skrypty: w.system?.skrypty ?? [] }))
    : [];
  const zBroni = item?.type === "bron" && item.system.skrypt ? [{ skrypt: item.system.skrypt, zrodlo: item.name }] : [];
  const skrypty = skryptyPrzebiegu([...(aktor.system.skrypty ?? []), ...zBroni], wlasciciele);
  if (!skrypty.length) return [];
  const wWalce = !!aktor.pamiec;
  const celeZDanymi = cele.map((c, i) => {
    const a = c.aktor ? fromUuidSync(c.aktor, { strict: false }) : null;
    return { ...c, stany: a?.stany ?? null, zaslania: a ? zaslaniaSie(a.system?.zaslona) : null,
      obok: zPolozenia[i]?.obok ?? null };
  });
  return zrodlaZPrzebiegu(skrypty, { warunek: wWalce ? aktor.warunekZdarzen() : null, licznik: wWalce ? aktor.licznikZdarzen() : null,
    zdolnosc: zdolnosc?.nazwa ?? "", improwizowana: !!item?.system?.improwizowana && bronPrzewagi(aktor, item), okazyjny, cele: celeZDanymi });
}

/**
 * Ostrzeżenia i podpowiedzi z mapy dla ataków z ramki na wiele celów (śledzi, nie blokuje; cele wskazuje gracz):
 * - Młyniec (`mlyniec`): kto jeszcze stoi w zasięgu broni, także sojusznicy;
 * - Szpica, Przeszywające Pchnięcie (`szpica`, `przeszywajacePchniecie`): linia od ciebie przez pierwszy wskazany cel;
 *   cele poza nią i postacie na niej, których nie wskazano; Przeszywające Pchnięcie bez broni kawaleryjskiej;
 * - Nacięcie (`naciecie`): cel bez twojego znacznika Celowania, cel bez sąsiada wśród celów, nie wskazani przeciwnicy
 *   w zasięgu ze znacznikiem.
 * Zasięg podpowiedzi: przy ataku wręcz zasięg broni białej z Wypadem (zasiegWrecz), przy dystansowym bez ograniczenia.
 */
function uwagiAtakuNaWielu(aktor, item, bron, cele, zPolozenia, zdolnosc, wrecz = true) {
  const skrypt = zdolnosc?.skrypt;
  if (skrypt !== "mlyniec" && skrypt !== "naciecie" && !NA_LINII.includes(skrypt)) return [];
  const L = (k, d) => game.i18n.format(k, d);
  const zrodlo = zdolnosc.nazwa;
  const uwagi = [];
  if (skrypt === "przeszywajacePchniecie" && !(bron.rodzaje ?? []).includes("kawaleryjska")) uwagi.push(L("EL.Uwaga.bezKawaleryjskiej", { zrodlo }));
  const wpisy = aktor.system.walka.cele ?? [];
  const celowanie = c => (znajdzWpis(wpisy, c)?.poziom ?? 0) > 0;
  if (skrypt === "naciecie") {
    for (const c of cele) if (!celowanie(c)) uwagi.push(L("EL.Uwaga.bezCelowania", { zrodlo, cel: c.nazwa }));
    const zMapy = zPolozenia.flatMap((p, i) => p ? [{ p, i }] : []);
    for (const k of celeBezSasiada(zMapy.map(x => x.p.C), zMapy[0]?.p.siatka)) {
      uwagi.push(L("EL.Uwaga.celBezSasiada", { zrodlo, cel: cele[zMapy[k].i].nazwa }));
    }
  }
  const C0 = zPolozenia[0]?.C;
  if (NA_LINII.includes(skrypt) && C0) {
    zPolozenia.forEach((p, i) => { if (i && p && !naLinii(p.A, C0, p.C).naLinii) uwagi.push(L("EL.Uwaga.pozaLinia", { zrodlo, cel: cele[i].nazwa })); });
  }
  // Podpowiedź: postacie w zasięgu broni, których gracz nie wskazał.
  const wokol = zetonyWokol(aktor);
  if (!wokol) return uwagi;
  const wskazane = new Set(cele.map(c => c.token));
  let reszta = wokol.zetony.filter(z => !wskazane.has(z.token)
    && (!wrecz || wZasiegu(wokol.A, z.P, zasiegWrecz(aktor, item, bron, { token: z.token, aktor: z.aktor ?? "" }), wokol.siatka)));
  if (NA_LINII.includes(skrypt)) reszta = C0 ? reszta.filter(z => naLinii(wokol.A, C0, z.P).naLinii) : [];
  if (skrypt === "naciecie") reszta = reszta.filter(z => celowanie({ token: z.token }));
  if (reszta.length) uwagi.push(L("EL.Uwaga.jeszczeCele", { zrodlo, cele: reszta.map(z => z.nazwa).join(", ") }));
  return uwagi;
}

/**
 * Odsłonienie (Treser, skrypt `odslonienieTowarzysza` właściciela): atak Zwierzęcego Towarzysza z flanki dostaje przycisk
 * „Nałóż” z efektem nakładanym tej zdolności właściciela (−1 do Obrony trafionego do początku tury właściciela).
 * Każdy taki atak obniża Obronę o kolejny 1 (odpowiedzi graczy, gracze 16, 20 i 23, docs/ODPOWIEDZI-GRACZY.md): efekt
 * z każdej karty ataku ma własny klucz, więc nie zastępuje efektu z wcześniejszego ataku, tylko dochodzi do niego.
 */
function dodajOdslonienie(aktor, nakladanie) {
  if (aktor.type !== "bestia" || !game.actors) return;
  for (const wl of wlascicieleTowarzysza(uuidSwiata(aktorSwiata(aktor, game.actors)), game.actors.contents)) {
    for (const s of (wl.system?.skrypty ?? []).filter(x => x.skrypt === "odslonienieTowarzysza")) {
      const d = daneNakladania(wl, wl.items.get(s.id));
      if (d && !nakladanie.some(x => x.klucz.startsWith(`${d.klucz}#`))) {
        nakladanie.push({ ...d, klucz: `${d.klucz}#${foundry.utils.randomID()}`, bron: true, prog: 0 });
      }
    }
  }
}

/**
 * Efekt nakładany cechy albo zdolności atakującego na karcie każdego jego ataku (rules/skrypty.mjs →
 * nakladaniePoTrafieniu): przycisk „Nałóż” na trafionego. `nalozPoZranieniu`: trafienie zadało co najmniej 1 Obrażenie
 * Fizyczne (Trucizna Kikimory); `nalozPoTrafieniuPreparatem`: rzut preparatem trafił cel (Bezpośrednie Trafienie);
 * `nalozNaOznaczonym`: trafiony jest Oznaczony przez atakującego (Wybicie z rytmu), „Ile razy” 1 do poprawienia, nie z przebić.
 */
function dodajNakladaniePoTrafieniu(aktor, nakladanie, { rzut = false } = {}) {
  for (const s of nakladaniePoTrafieniu(aktor.system?.skrypty ?? [], { rzut })) {
    const d = daneNakladania(aktor, aktor.items.get(s.id));
    if (d && !nakladanie.some(x => x.klucz === d.klucz)) nakladanie.push({ ...d, bron: true, prog: 0, ...(s.fizyczne ? { fizyczne: true } : {}), ...(s.oznaczony ? { oznaczony: true, razy: 1 } : {}) });
  }
}

/**
 * Atak policzony jako cios albo jako rzut bronią (`rzut`): położenie, pozycja Ataku z Zaskoczenia, role na linii strzału
 * i cała uwaga okna. Broń, której nie da się rzucić, ma tylko jeden wariant.
 */
function wariantAtaku({ aktor, item, bron, cele, zdolnosc, okazyjny, koszt, pozaLimitem, osobno, ksztalt, bezPocisku }, rzut) {
  // Położenie żetonów wobec pierwszego celu (flanka, sąsiedztwo, zasięg) i Atak z Zaskoczenia z położenia każdego celu.
  const { uwagi, ...z } = polozenieAtaku(aktor, item, bron, cele, zdolnosc, { okazyjny, rzut });
  const linia = osobno ? null : z.linia;
  // Najwięcej celów tego ataku (Zamach, Młyn): więcej zaznaczonych tylko ostrzega (śledzi, nie blokuje). Strzał przez
  // linię (Na Przestrzał, Na Wylot) obejmuje wszystkich na linii.
  // Atak w stożku (Garłacz, Kosa: pole `ksztaltAtaku` broni; Stożek Jadu: skrypt zdolności) obejmuje wszystkich w stożku.
  const limitCelow = linia?.some(Boolean) || ksztalt?.ksztalt === "stozek" || ksztalt?.zEfektu ? Infinity : limitCelowAtaku({ zamach: aktor.system.walka.zamach, efekty: aktor.system.atuty ?? [], skrypt: zdolnosc?.skrypt ?? "" });
  const uwaga = [!cele.length ? game.i18n.localize("EL.Atak.bezCeluUwaga")
    : cele.length > limitCelow ? game.i18n.format("EL.Atak.zaDuzoCelow", { ile: cele.length, limit: limitCelow }) : "",
  osobno ? game.i18n.format("EL.Atak.osobneTesty", { zrodlo: zdolnosc.nazwa, ile: cele.length }) : "", ...uwagi,
  // Wymagana Siła broni (Białe Łuki): ostrzeżenie, gdy Siła postaci jest za niska (śledzi, nie blokuje).
  brakujacaSila(item?.system?.wymaganaSila, aktor.system.atrybuty?.sila?.pula) ? game.i18n.format("EL.Uwaga.wymaganaSila", { bron: item.name, sila: item.system.wymaganaSila }) : "",
  // Kołczan: strzał bez pocisków tylko ostrzega (walka/kolczan.mjs).
  bezPocisku ? game.i18n.format("EL.Kolczan.brak", { bron: item.name }) : "",
  ...(okazyjny ? uwagiTuCieMam(aktor, cele) : []), okazyjny && !pozaLimitem ? uwagaDrugiejOkazji(aktor, item, zdolnosc) : "",
  koszt === "akcja" ? uwagaDrugiegoAtaku(aktor, item, bron, rzut) : "", uwagaIdealnegoMomentu(aktor, zdolnosc, cele), ...uwagiWNiebo(cele, atakWrecz(item, bron, rzut))].filter(Boolean).join(" ");
  return { ...z, linia, uwaga };
}

/** Pozycja „Rzut” w oknie ataku bronią, którą można rzucić albo zadać cios. */
function wierszRzutu({ aktor, item, bron, warianty, domyslnieRzut }) {
  const zMapy = domyslnieRzut && warianty.cios.wZasiegu === false;
  return { etykieta: "EL.Walka.rzut", wartosc: 0, bezLiczby: true, rzutBronia: true, aktywne: domyslnieRzut,
    opis: game.i18n.format(zMapy ? "EL.Walka.rzutZMapy" : "EL.Walka.rzutOpis", { zasieg: zasiegDystansowy(aktor, item, bron, true) }) };
}

/**
 * Atak bronią (albo bez broni, gdy `item` = null).
 * @param {Actor} aktor
 * @param {Item|null} item
 * @param {object} [o]
 * @param {"akcja"|"reakcja"|"darmowa"} [o.koszt]  co zużywa atak (Atak Okazyjny: reakcja)
 * @param {boolean} [o.okazyjny]  to Atak Okazyjny (atuty z warunkiem „okazyjny”); domyślnie, gdy kosztuje Reakcję
 * @param {{nazwa: string, opis: string, nakladanie?: object, obszar?: object}|null} [o.zdolnosc]  zdolność z listy akcji (tytuł, opis
 *   i efekt nakładany na trafiony cel; `obszar`: przycisk „Połóż obszar” na karcie, walka/obszary.mjs → daneObszaruKarty)
 * @param {{cel: string, nazwa?: string}[]} [o.ulgi]  działanie dla efektów „ulga” (rules/ulgi.mjs): pozycje kosztu
 *   w oknie, np. Wir Pięści dla Gradu Ciosów; zaznaczona zmienia to, co ubywa
 * @param {object[]} [o.wiersze]  dodatkowe pozycje okna (rzut preparatem: Więcej Prochu)
 * @param {""|"wrecz"|"dystans"} [o.zasieg]  zdolność wymaga ataku wręcz albo dystansowego (Pikujący Sokół): ustawia
 *   pozycję „Rzut” broni miotanej
 */
export async function atakuj(aktor, item = null, { szybki = false, koszt = "akcja", zdolnosc = null, okazyjny = koszt === "reakcja", ulgi = [], wiersze = [], zasieg = "" } = {}) {
  // Zdolność w kształcie ze stałymi obrażeniami (Stożek Jadu: 2) zastępuje podstawowe obrażenia broni.
  const ksztalt = ksztaltAtaku(item, zdolnosc, aktor);
  const bron = ksztalt?.obrazenia !== undefined ? { ...daneBroni(item, aktor), obrazenia: ksztalt.obrazenia } : daneBroni(item, aktor);
  const cele = zaznaczoneCele(aktor);
  // Do limitu Ataków Okazyjnych nie wlicza się pierwsze Pognębienie w turze (Rzeźnia, Oprawca) ani darmowy Atak Okazyjny
  // z Litanii Walki z Olbrzymami.
  const pozaLimitem = darmowaOkazjaPozaLimitem({ skrypty: aktor.system.skrypty ?? [], koszt, okazyjny })
    || (!!zdolnosc?.nazwa && (aktor.system.skrypty ?? []).some(x => x.skrypt === "rzeznia" && x.zrodlo === zdolnosc.nazwa)
      && !aktor.licznikZdarzen()(zdarzenieUzycia(zdolnosc.nazwa), "tura"));
  // Broń, która leży na ziemi albo utkwiła w przeciwniku: tylko ostrzeżenie.
  if (item?.system.miejsce === "rzucona" && aktor.type !== "bestia") ui.notifications.warn(game.i18n.format("EL.Rzucona.atak", { bron: item.name }));
  // Zakaz ataku po zdolności w tej turze (Turacka Zasłona): śledzi, nie blokuje, więc samo ostrzeżenie.
  for (const s of aktor.system.skrypty ?? []) {
    const zakaz = SKRYPTY_ATUTOW[s.skrypt]?.zakazAtaku;
    if (zakaz && aktor.pamiec && aktor.warunekZdarzen()(zakaz)) ui.notifications.warn(game.i18n.format("EL.Atak.zakazAtaku", { zrodlo: s.zrodlo }));
  }
  // Oślepiony atakuje tylko sąsiednie cele (śledzi, nie blokuje: samo ostrzeżenie).
  // Wyczulone Zmysły: Oślepiony wyczuwa pola w odległości (w metrach) równej Intuicji, więc ostrzeżenie dotyczy dalszych celów.
  const wyczulone = (aktor.system.skrypty ?? []).find(x => x.skrypt === "wyczuloneZmysly");
  if (aktor.maStan("oslepienie") && wyczulone) {
    const intuicja = Number(aktor.system.atrybuty?.intuicja?.pula) || 0;
    const dalej = wskazaneDalejNiz(aktor, intuicja);
    if (dalej.length) ui.notifications.warn(game.i18n.format("EL.Uwaga.oslepionyPozaWyczuciem", { zrodlo: wyczulone.zrodlo, metry: intuicja, cele: dalej.join(", ") }));
  } else if (aktor.maStan("oslepienie") && cele.some(c => c.niesasiedni)) {
    ui.notifications.warn(game.i18n.localize("EL.Uwaga.oslepionyNiesasiedni"));
  }
  // Nacięcie (Truciciel): osobny test Ataku na każdy cel, każdy z Celowaniem na tym celu; jedno okno i jedna Akcja
  // (odpowiedzi graczy, gracze 3, docs/ODPOWIEDZI-GRACZY.md). Inne ataki na kilka celów to jeden test.
  const osobno = osobnyTestNaCel(zdolnosc?.skrypt ?? "") && cele.length > 1;
  const { strzal: zPociskiem, kolczan } = kolczanAtaku(aktor, item);
  // Broń miotana: rzut albo cios. Oba ataki są policzone przed oknem, a pozycja „Rzut” przełącza między nimi pozycje
  // i ostrzeżenia (rules/pule.mjs → scalWariantyRzutu). Rzutów bestii system nie rozróżnia.
  const mozeRzucic = aktor.type === "bestia" ? "" : mozliwyRzut(item?.system);
  // Ostrzeżenie o limicie akcji Ataku liczy koszt z ulgą, którą okno zaznaczy samo (Krwawy Zew: trzeci skok za Reakcję).
  const dane = { aktor, item, bron, cele, zdolnosc, okazyjny, koszt: kosztDomyslny(aktor, ulgi, koszt), pozaLimitem, osobno, ksztalt, bezPocisku: zPociskiem && !kolczan };
  const warianty = { cios: mozeRzucic === "zawsze" ? null : wariantAtaku(dane, false), rzut: mozeRzucic ? wariantAtaku(dane, true) : null };
  const wymagany = zasieg || (WRECZ_NA_WIELU.includes(zdolnosc?.skrypt) ? "wrecz" : "");
  const wspolne = { aktor, item, bron, zdolnosc, okazyjny, koszt, ulgi, wiersze, wszystkieCele: cele, pocisk: pociskNaKarte(kolczan), kolczan,
    warianty, domyslnieRzut: domyslnyRzut({ wymagany, wZasiegu: warianty.cios?.wZasiegu ?? null }) };

  const pierwszy = await rzutAtaku(wspolne, osobno ? [cele[0]] : cele, {
    szybki,
    // Nacięcie: karta pierwszego rzutu dotyczy tylko pierwszego celu (okno wymienia w uwadze liczbę celów).
    podtytul: !cele.length ? game.i18n.localize("EL.Karta.brakCelu") : osobno ? cele[0].nazwa : cele.map(c => c.nazwa).join(", ") });
  if (!pierwszy) return null;
  const wynik = pierwszy.wynik;
  const rzuty = [pierwszy];
  // Nacięcie: kolejne cele bez okna, z pozycjami wybranymi dla pierwszego, ale z Celowaniem (Odsłonięciem, Precyzją…)
  // tego celu (rules/celowanie.mjs → wierszeDlaCelu).
  if (osobno) {
    for (const c of cele.slice(1)) {
      const w = wierszeDlaCelu(wynik.wybor?.wiersze ?? [], wierszeAtaku(aktor, item, bron, [c], { okazyjny, zdolnosc, rzut: pierwszy.rzut })).map(x => ({ ...x, nazwa: x.nazwa ?? game.i18n.localize(x.etykieta) }));
      const r = await rzutAtaku(wspolne, [c], { podtytul: c.nazwa,
        gotowyWybor: { wiersze: w, trudnosc: 0, wsparcie: 0, kosci: sumaPuli(w), spor: null, wzmocnienia: null, warunki: wynik.karta?.warunki ?? [] } });
      if (r) rzuty.push(r);
    }
  }

  // Po ataku: Akcja (albo Reakcja, albo nic po uldze), amunicja, Celowanie na atakowanym celu (z Oznaczeniem zostaje 1).
  // Nacięcie zużywa Celowanie na każdym zaatakowanym celu, a koszt raz.
  const zmiany = {};
  if (ulgi.length) koszt = kosztZWierszy(wynik.wybor?.wiersze ?? [], koszt).koszt;
  if (koszt === "akcja") zmiany["system.akcje.wartosc"] = aktor.system.akcje.wartosc - 1;
  else if (koszt === "reakcja") zmiany["system.reakcje.wartosc"] = aktor.system.reakcje.wartosc - 1;
  const cele0 = aktor.system.walka.cele ?? [];
  const celePo = atakBezCelowania(zdolnosc) ? cele0
    : rzuty.reduce((lista, r) => poAtaku(lista, r.cele[0] ?? { token: "", aktor: "" },
      { jedenZnacznik: r.jedenZnacznik, oznaczony: oznaczonyZKrwawienia(aktor, r.cele[0]) }), cele0);
  if (celePo !== cele0) zmiany["system.walka.cele"] = celePo;
  // Potężny Atak działa na jeden atak, a z Niegasnącą Potęgą do końca tury (zeruje go nowaTura).
  if (aktor.system.walka.poteznyAtak && !poteznyAtakNaTure(aktor.system.atuty ?? [])) zmiany["system.walka.poteznyAtak"] = 0;
  // Zamach działa na jeden atak.
  if (aktor.system.walka.zamach) zmiany["system.walka.zamach"] = false;
  // Unieruchomienie też, a Brudna Sztuczka czeka na atak bez broni.
  if (aktor.system.walka.unieruchomienie) zmiany["system.walka.unieruchomienie"] = false;
  if (aktor.system.walka.brudnaSztuczka && sztuczkaMozliwa(item, bron, zdolnosc)) zmiany["system.walka.brudnaSztuczka"] = "";
  // Trucizna w ustach (Żaba): atak z jej pozycją zużywa dawkę, także przy pudle.
  if (rzuty.some(r => (r.wynik.wybor?.wiersze ?? []).some(w => w.aktywne && w.trucizna?.gdzie === "usta"))) zmiany["system.usta"] = zuzyjZUst(aktor.system.usta);
  // Pamięć walki: Atak (Rozpęd, Błyskawiczne Ciosy…) i ulgi kosztu tej zdolności; jeden zapis razem z kosztem.
  // Atak na każdy cel (`atak@<cel>`): Niespodziewany Strzał liczy cele, których postać jeszcze nie atakowała.
  // Akcje i reakcje (walka/zdarzenia-akcji.mjs): Atak Okazyjny tą bronią, reakcja ataku, „W drzazgi!” (Mocne uderzenia)
  // i Brudna Sztuczka z okna ataku (Kombinacja).
  const zaznaczone = (wynik.wybor?.wiersze ?? []).filter(w => w.aktywne);
  // Podwójny strzał (Dwugłos): dodatkowe Ładowanie to jedna Akcja więcej (śledzi, nie blokuje).
  if (zaznaczone.some(w => w.podwojnyStrzal)) zmiany["system.akcje.wartosc"] = (zmiany["system.akcje.wartosc"] ?? aktor.system.akcje.wartosc) - 1;
  // Atak zapisuje każda postać (`wszystkie`): limity ataków jedną bronią dotyczą wszystkich, nie tylko postaci z atutem.
  // Atak dystansowy osobno (`atak:dystans`): Pikujący Sokół po dwóch takich atakach w turze (WARUNKI_GDY.dwaAtakiDystansowe).
  await zapiszDzialanie(aktor, ulgi, ["atak", ...(atakWrecz(item, bron, pierwszy.rzut) ? [] : ["atak:dystans"]), ...zdarzeniaMlyna(item?.name), ...(okazyjny ? ["atakOkazyjny", ...(pozaLimitem ? [] : [zdarzenieOkazjiBroni(item?.id)])] : []), ...(zdolnosc?.nazwa ? [zdarzenieUzycia(zdolnosc.nazwa)] : []),
    ...(koszt === "reakcja" ? [zdarzenieReakcjiAtaku(okazyjny, zdolnosc?.nazwa)] : []),
    ...(koszt === "akcja" && Number.isFinite(limitBroni(aktor, item, bron, pierwszy.rzut)) ? [zdarzenieAtakuBroni(item.id)] : []),
    ...(zaznaczone.some(w => w.rozpadImprowizowanej) ? ["wDrzazgi"] : []),
    ...(zaznaczone.some(w => w.brudnaSztuczka) ? [zdarzenieUzycia("Brudne Sztuczki")] : []),
    ...zdarzeniaAtakuNaCele(cele),
    // Zdolność na każdy cel (`uzycie:<zdolność>@<cel>`): Krwawy Zew liczy Krwawe Skoki na różnych przeciwników.
    ...(zdolnosc?.nazwa ? [...new Set(cele.map(kluczCelu).filter(Boolean))].map(k => `${zdarzenieUzycia(zdolnosc.nazwa)}@${k}`) : [])], { zmiany, ostatnie: ostatniePoAtaku(aktor, pierwszy), wszystkie: true });
  // Broń: amunicja −1 (Skrzydła: tyle, ile sztuk poleciało); broń ładowana się rozładowuje, palna zacina się przy mniej niż 3 sukcesach (z pierwszego rzutu).
  // Rzucona broń wychodzi z ręki (podnoszenie.mjs). Broni usuniętej w czasie ataku nie ma już co zmieniać.
  const naKarcie = !!item && aktor.items.has(item.id);
  // Broń z liczbą sztuk w polu „Amunicja” (np. 5 noży w jednym wpisie) traci tylko sztukę, a reszta zostaje w ręku.
  const wyrzucona = naKarcie && pierwszy.rzut && !item.system.naturalna && !(item.system.amunicja > 0);
  const poRzucie = pierwszy.rzut ? zmianaPoRzucie(rzuty.map(r => r.wynik)) : {};
  const zmianyBroni = wyrzucona ? { ...poRzucie } : {};
  // Skrzydła: zaznaczone bronie lecą razem z główną, z tej samej karty (podnoszenie.mjs).
  const razem = kolejneBronie(wynik.wybor?.wiersze);
  const sztuk = id => razem.filter(b => b.id === id).reduce((suma, b) => suma + b.ile, 0);
  if (item && zuzywaSztuke(item.system, warianty.rzut ? pierwszy.rzut : null)) Object.assign(zmianyBroni, poZuzyciuSztuk(item.system, 1 + sztuk(item.id), pierwszy.rzut));
  const pozostale = razem.map(b => aktor.items.get(b.id)).filter(i => i && i.id !== item?.id);
  const wyrzucone = [...(wyrzucona ? [item] : []), ...pozostale.filter(i => !(i.system.amunicja > 0))];
  const zmianyPozostalych = pozostale.map(i => ({ _id: i.id, ...(i.system.amunicja > 0 ? poZuzyciuSztuk(i.system, sztuk(i.id), true) : poRzucie) }));
  const strzal = pierwszy.bron.sledziLadowanie ? poStrzale(item.system, wynik.ocena.sukcesy, pierwszy.bron.zaciecie) : null;
  if (strzal) Object.assign(zmianyBroni, { "system.naladowanie": strzal.naladowanie, "system.zacieta": strzal.zacieta });
  const zapis = [...(naKarcie && Object.keys(zmianyBroni).length ? [{ _id: item.id, ...zmianyBroni }] : []), ...zmianyPozostalych];
  // Ostatnia sztuka z wpisu poleciała: broń wychodzi z ręki, więc gracz dostaje o tym znać.
  const wyczerpane = zapis.filter(z => z["system.amunicja"] === 0 && z["system.zalozona"] === false).map(z => aktor.items.get(z._id).name);
  if (zapis.length) await aktor.updateEmbeddedDocuments("Item", zapis);
  if (wyczerpane.length) ui.notifications.info(game.i18n.format("EL.Rzucona.ostatniaSztuka", { bron: wyczerpane.join(", ") }));
  // Cel mógł się obronić, zanim broń dostała zapis: stan liczy się jeszcze raz z aktualnej karty.
  for (const i of wyrzucone) await odswiezRzucona(i, wynik.message?.id);
  if (kolczan) await zabierzPocisk(aktor, kolczan, wynik.message);
  await przypomnijRozpad(aktor, wynik.wybor?.wiersze);
  await policzUzyciaPreparatow(aktor, zaznaczone);
  // Broń improwizowana rozpada się po 3 atakach (śledzi, nie usuwa: decyduje gracz albo MG).
  if (naKarcie && item.system.improwizowana) {
    const ataki = (item.system.ataki ?? 0) + 1;
    await item.update({ "system.ataki": ataki });
    if (ataki >= ATAKI_IMPROWIZOWANEJ) await naCzat(game.i18n.format("EL.Czat.improwizowanaRozpad", { bron: item.name }), { aktor });
  }
  return wynik;
}

/**
 * Preparat atutu z limitem ataków (Podpalona Broń: oliwa na 3 Podpalenia): atak z zaznaczoną pozycją liczy się w efekcie,
 * a po ostatnim efekt znika z karty i czat o tym pisze (rules/skrypty.mjs → poUzyciuPreparatu).
 */
async function policzUzyciaPreparatow(aktor, zaznaczone) {
  for (const w of zaznaczone.filter(x => x.preparat?.uzycia > 0 && x.preparat.efekt)) {
    const efekt = aktor.items.get(w.preparat.efekt);
    if (!efekt) continue;
    const { uzycia, koniec } = poUzyciuPreparatu(efekt.getFlag(SYSTEM_ID, "uzycia"), w.preparat.uzycia);
    if (koniec) {
      await efekt.delete();
      await naCzat(game.i18n.format("EL.Preparat.koniecUzyc", { nazwa: efekt.name, ile: w.preparat.uzycia }), { aktor });
    } else await efekt.setFlag(SYSTEM_ID, "uzycia", uzycia);
  }
}

/**
 * Uuid świata Zwierzęcych Towarzyszy postaci; u towarzysza on sam i inni towarzysze jego właścicieli (Sfora: Alfa).
 */
function uuidySfory(aktor) {
  if (aktor.type !== "bestia") return aktor.system.towarzysze ?? [];
  const ja = uuidSwiata(aktor);
  return [ja, ...wlascicieleTowarzysza(ja, game.actors).flatMap(w => w.system?.towarzysze ?? [])];
}

/** Wartości zapamiętane po ataku: Seria Snajpera zaczyna się od nowa albo trwa (rules/sprawcy.mjs). */
function ostatniePoAtaku(aktor, pierwszy) {
  const o = {};
  const id = pierwszy.wynik.message?.id;
  if (id && (aktor.system.atuty ?? []).some(e => e.zaKazde === "powaleniaSeria")) o.seria = seriaPoAtaku(zPamieci(aktor.pamiec, "seria"), id);
  return Object.keys(o).length ? o : null;
}

/**
 * Jeden rzut ataku na `cele` i jego karta: okno (albo `gotowyWybor`), efekty z zaznaczonych pozycji, przyciski
 * „Nałóż”. Bez kosztu i zużycia Celowania (robi to atakuj). `wspolne.wszystkieCele`: wszystkie cele ataku (numery celów
 * z Ataku z Zaskoczenia dotyczą tej listy).
 * @returns {Promise<{wynik: object, cele: object[], bron: object, jedenZnacznik: boolean, rzut: boolean}|null>}
 *   `rzut`: ostateczny wybór z okna, czy to rzut bronią
 */
async function rzutAtaku(wspolne, cele, { szybki = false, podtytul = "", gotowyWybor = null } = {}) {
  const { aktor, item, zdolnosc, okazyjny, koszt, ulgi, wiersze, wszystkieCele, warianty } = wspolne;
  // Rzut albo cios: ostatecznie rozstrzyga to dopiero wybór z okna (przedRzutem).
  let rzut = !warianty.cios;
  // Kopia broni: próg Zacięcia po atutach liczy się w każdym rzucie od nowa.
  const bron = { ...wspolne.bron };
  const miejsce = await new Roll("1d6").evaluate();
  const efekty = { plaz: false, premiaObrazen: 0, premiaBroni: 0, typ: "", premiaPenetracji: 0, nadwyzka: 0, poziomyStanow: {}, stanyAtutow: [], preparaty: [] };
  // Atak Okazyjny: trafienie z Wystawieniem daje innym przycisk Ataku Okazyjnego na trafionego (czat/karty.mjs).
  if (okazyjny) {
    efekty.okazyjny = true;
    const wystawienie = (aktor.system.skrypty ?? []).find(x => x.skrypt === "wystawienie");
    if (wystawienie) efekty.wystawienie = wystawienie.zrodlo;
  }
  // Wściekły Atak, Finta, Mistrz Wojny, Przygotowany Atak: przyciski Ataku Okazyjnego na karcie (czat/karty.mjs).
  const okazje = okazjeAtaku(aktor, cele, { koszt, okazyjny, zdolnosc });
  if (okazje.length) efekty.okazjeAtakujacego = okazje;
  // Krwawe Rany, W Punkt, Rozerwanie: karta liczy skutek z trafień zapisanych u przeciwnika.
  Object.assign(efekty, efektyTrafien(aktor.system.skrypty ?? []));
  // Rzut preparatem: Przebicia bez obrażeń (poza Podpaleniem), Akademia w Żagwi (karty.mjs → wynikCelu).
  if (bron.rzut) efekty.rzut = bron.rzut;
  // Kietlicz: dodatkowe bijaki za Przebicia (rules/skrypty.mjs → obrazeniaKietlicza).
  if (item?.system?.skrypt === "kietlicz") efekty.kietlicz = item.name;
  // Kopia: po trafieniu przycisk rzutu na złamanie; Kopiejnik (Elear) łamie ją tylko przy 1 i 2 (czat/karty.mjs → kopiaZKarty).
  if (item?.system?.skrypt === "kopia") efekty.kopia = { nazwa: item.name, prog: skryptPostaci(aktor, "kopiejnik") ? PROG_KOPIEJNIKA : PROG_KOPII };
  // Na Przestrzał, Na Wylot: role celów na linii strzału i ich obrażenia (karty.mjs → wynikCelu, rules/linia.mjs).
  // Po nogach: Oznaczenie celu z listy Celowania atakującego.
  const zapiszLinie = linia => {
    if (!linia?.some(Boolean)) return;
    efekty.linia = efektyLinii(aktor.system.skrypty ?? [], bronLinii(item, bron));
    cele.forEach((c, i) => {
      if (!linia[i]) return;
      c.linia = linia[i];
      if (efekty.linia.poNogach !== undefined) c.oznaczony = !!znajdzWpis(aktor.system.walka.cele ?? [], c)?.oznaczenie || oznaczonyZKrwawienia(aktor, c);
    });
  };
  // Strzały z bliska (Zwiadowca): pozycja okna, zaznaczona, gdy główny cel stoi według mapy nie dalej niż 10 m.
  const wierszeLinii = ({ linia, polozenie }) => {
    const bliska = linia?.includes("przestrzal") ? skryptPostaci(aktor, "strzalyZBliska") : null;
    return bliska ? [{ etykieta: bliska.zrodlo, wartosc: 0, bezLiczby: true, efekt: "strzalyZBliska",
      aktywne: !!polozenie && polozenie.metry <= STRZALY_Z_BLISKA_METRY,
      opis: game.i18n.format("EL.Atut.skrypty.strzalyZBliskaOpis", { ile: OBRAZENIA_STRZALOW_Z_BLISKA, metry: STRZALY_Z_BLISKA_METRY }) }] : [];
  };
  const wierszeWariantu = (w, rzucona) => [...wierszeAtaku(aktor, item, bron, cele, { okazyjny, zdolnosc, polozenie: w.polozenie, zaskoczenie: w.zaskoczenie, rzut: rzucona }),
    ...wiersze, ...wierszeLinii(w), ...(ulgi.length ? wierszeUlg(aktor, ulgi, koszt) : [])];
  const doWyboru = !!warianty.cios && !!warianty.rzut;
  const jedyny = doWyboru ? null : warianty.cios ?? warianty.rzut;
  // Przyciski „Nałóż” na karcie: zdolność, broń i receptury zaznaczonych preparatów (dopisywane przed rzutem).
  // `zdolnosc.nakladanie` może być listą (rzut preparatem: efekt receptury i zdolności Piromana).
  const nakladanie = [zdolnosc?.nakladanie, item?.uuid ? daneNakladania(aktor, item) : null].flat().filter(Boolean);
  dodajNakladaniePoTrafieniu(aktor, nakladanie, { rzut: !!bron.rzut });
  // Wybrana Ofiara: zaznaczona pozycja sprawia, że atak zużywa tylko ostatni znacznik Celowania.
  let jedenZnacznik = false;
  const atak = { bron, efekty, cele, miejsce: miejsce.total, itemId: item?.id ?? "",
    amunicja: item?.system.amunicja > 0 ? String(item.system.amunicja - 1) : null,
    ...(wspolne.pocisk ? { pocisk: wspolne.pocisk } : {}),
    nienaladowana: !!bron.sledziLadowanie && !item.system.ladowanie.naladowana,
    // Wzbicie: atak obszarowy zdolnością, a nie bronią (przycisk „Odskok”, rules/odskok.mjs).
    ...(zdolnosc?.skrypt === "atakObszarowyZAkcji" ? { obszarowy: true } : {}) };

  const wynik = await przeprowadzTest(aktor, {
    tytul: `${zdolnosc?.nazwa ?? game.i18n.localize(koszt === "reakcja" ? "EL.Atak.okazyjny" : "EL.Atak.tytul")}: ${bron.nazwa}`,
    podtytul,
    wiersze: gotowyWybor ? gotowyWybor.wiersze
      : doWyboru ? scalWariantyRzutu(wierszRzutu(wspolne), wierszeWariantu(warianty.cios, false), wierszeWariantu(warianty.rzut, true))
      : wierszeWariantu(jedyny, rzut),
    szybki, rodzaj: "atak", trudnosc: false, gotowyWybor, uwaga: jedyny?.uwaga ?? "",
    uwagiRzutu: doWyboru ? { cios: warianty.cios.uwaga, rzut: warianty.rzut.uwaga } : null,
    // Pocisk oddaje karta pierwszego rzutu, tak jak go zabiera (`gotowyWybor`: kolejne rzuty Nacięcia).
    // Kołczan mógł zniknąć z karty, gdy okno było otwarte.
    flagi: () => wspolne.kolczan && !gotowyWybor && aktor.items.has(wspolne.kolczan.id) ? { zastosowania: [znacznikPocisku(aktor, wspolne.kolczan)] } : {},
    dzialanie: koszt === "reakcja" ? zdarzenieReakcjiAtaku(okazyjny, zdolnosc?.nazwa) : "atak",
    przedRzutem: wybor => {
      if (doWyboru) rzut = wybranoRzut(wybor.wiersze);
      if (warianty.rzut) atak.rzutBronia = rzut;
      if (!zuzywaSztuke(item?.system, warianty.rzut ? rzut : null)) atak.amunicja = null;
      const { zaskoczenie, linia } = rzut ? warianty.rzut : warianty.cios;
      zapiszLinie(linia);
      // Zawiązanie Walką, Odpowiedz strzałem!, Dobijający strzał: Ataki Okazyjne postaci spoza ataku (pole celu `okazjeZSceny`).
      okazjeZeScenyAtaku(aktor, cele, { koszt, okazyjny, item, bron, zdolnosc, rzut });
      const trucizny = [];
      let doKrwiobiegu = 0;
      for (const w of wybor.wiersze.filter(x => x.aktywne)) {
        // Trucizna broni albo dłoni: przyciski „Nałóż” dopisane po pętli (Do Krwiobiegu dochodzi do pierwszej).
        if (w.trucizna) trucizny.push(w.trucizna);
        if (w.doKrwiobiegu) doKrwiobiegu = w.doKrwiobiegu;
        if (w.efekt === "plaz") efekty.plaz = true;
        if (w.efekt === "strzalyZBliska" && efekty.linia) efekty.linia.bazowe = Math.max(efekty.linia.bazowe, OBRAZENIA_STRZALOW_Z_BLISKA);
        // Atak z Zaskoczenia: cele, które według mapy nie spełniają warunku, bronią się zwykle.
        if (w.efekt === "zaskoczenie") cele.forEach(c => { if (!zaskoczenie?.bez?.has(wszystkieCele.indexOf(c))) c.zZaskoczenia = true; });
        // Odsłonienie (Treser): atak towarzysza z flanki daje przycisk „Nałóż” z efektem zdolności właściciela.
        if (w.etykieta === "EL.Walka.flanka" || w.etykieta === "EL.Walka.polFlanka") dodajOdslonienie(aktor, nakladanie);
        if (w.efekt === "typObrazen") efekty.typ = w.typ;
        dopiszSkladniki(efekty, w);
        efekty.premiaObrazen += w.premiaObrazen ?? 0;
        efekty.premiaBroni += w.premiaBroni ?? 0;
        efekty.premiaPenetracji += w.premiaPenetracji ?? 0;
        // Czyste Cięcia: przebicie za Przebicia wobec każdego celu; Mordercza Celność: mniejsza Odporność celu (karty.mjs → wynikCelu).
        if (w.penetracjaPrzebic) (efekty.penetracjaPrzebic ??= []).push(w.penetracjaPrzebic);
        if (w.minusOdpornosci) efekty.minusOdpornosci = (efekty.minusOdpornosci ?? 0) + w.minusOdpornosci;
        // Litania Niepowstrzymanego Gniewu: atak pomija Pancerz i Odporność celu (karty.mjs → wynikCelu).
        if (w.bezOchrony) efekty.bezOchrony = true;
        efekty.nadwyzka += w.nadwyzka ?? 0;
        // Wyrwanie: osobne obrażenia Fizyczne po trafieniu (karty.mjs → wynikCelu).
        if (w.wyrwanie) efekty.wyrwanie = (efekty.wyrwanie ?? 0) + w.wyrwanie;
        if (w.stanAtutu) efekty.stanyAtutow.push(w.stanAtutu);
        // Pamięć walki: po zadaniu obrażeń zużywa premię za pierwsze trafienie albo liczy trafienie Tysiącem Cięć.
        if (w.pierwszeTrafienie) {
          efekty.pierwszeTrafienie = true;
          efekty.premiaPierwszego = (efekty.premiaPierwszego ?? 0) + (w.premiaPierwszego ?? 0);
        }
        // Dwa Sztychy, Tysiąc Cięć: obrażenia broni 0, bez drugiego typu obrażeń broni i premii Oburącz.
        if (w.zerujBron) efekty.zerujBron = true;
        // Zamach: drugi cel na karcie (nr 1) dostaje premię Rosnącej Siły.
        if (w.zamach) {
          efekty.zamach = true;
          if (w.premiaDrugiego) efekty.premiaCelow = { 1: w.premiaDrugiego };
        }
        if (w.tysiacCiec) efekty.tysiacCiec = true;
        // Inny wynik ataku: obrażenia przy pudle (Przytłaczająca Siła), Celowanie +1 po trafieniu (Rozpoznanie Gruntu).
        if (w.pudlo) efekty.pudlo = Math.max(efekty.pudlo ?? 0, w.pudlo);
        if (w.celowaniePoTrafieniu) efekty.celowaniePoTrafieniu = true;
        // Odrzucenie: Przebicia przesuwają przeciwnika zamiast zwiększać obrażenia; Jedno Kłucie: Przebicia podwójnie,
        // gdy atak omija cały Pancerz.
        if (w.odrzucenie) efekty.odrzucenie = true;
        // Schwytanie, Powalenie, Oślepienie (Brudne Sztuczki): Przebicia nie zadają obrażeń; Oślepienie trwa jedną turę celu.
        if (w.przebiciaBezObrazen) efekty.przebiciaBezObrazen = true;
        if (w.oslepienieNaTure) nakladanie.push(nakladanieOslepienia(aktor, cele));
        // Żabi Skok: o tyle metrów przesuwa się atakujący, a nie cel.
        if (w.odrzucenieWlasne) efekty.odrzucenieWlasne = true;
        if (w.podwojnePrzebicia) efekty.podwojnePrzebicia = true;
        if (w.jedenZnacznik) jedenZnacznik = true;
        // Preparat (Podpalona Broń, Salamandra): opis na karcie, a efekt receptury jak efekt broni (na trafionym).
        if (w.preparat) {
          efekty.preparaty.push(w.preparat);
          const d = nakladanieReceptury(aktor, w.preparat.receptura);
          // Salamandra (`zawsze`): efekt oliwy na każdym celu ataku, także chybionym.
          if (d) nakladanie.push({ ...d, bron: true, prog: 0, ...(w.preparat.zawsze ? { kazdyCel: true } : {}) });
        }
        for (const [stan, ile] of Object.entries(w.poziomStanu ?? {})) {
          efekty.poziomyStanow[stan] = Math.max(efekty.poziomyStanow[stan] ?? 0, ile);
        }
      }
      trucizny.forEach((t, i) => nakladanie.push(...nakladanieTrucizny(aktor, t, { doKrwiobiegu: i === 0 ? doKrwiobiegu : 0 })));
      // Atuty obniżające próg Zacięcia (Rusznikarz): karta ataku i stan broni po strzale liczą się z nowym progiem.
      bron.zaciecie = progZacieciaPoAtutach(bron.zaciecie, wybor.wiersze);
      // Atak jednym testem na kilka celów: kości z Celowania pierwszego celu (ostatnie kości puli) karta liczy tylko wobec
      // niego (odpowiedzi graczy, gracze 3, docs/ODPOWIEDZI-GRACZY.md; czat/karty.mjs → wynikCelu).
      const kosciCelowania = kosciCelowaniaPuli(wybor.wiersze, wybor.kosci);
      // Skrzydła: bronie rzucone razem z główną (karty.mjs → wynikCelu) i sztuki, które ubyły z głównego wpisu.
      const razem = rzut ? kolejneBronie(wybor.wiersze) : [];
      if (razem.length) efekty.kolejneBronie = razem;
      const sztuki = razem.filter(b => b.id === item?.id).reduce((suma, b) => suma + b.ile, 0);
      if (sztuki) atak.amunicja = String(Math.max(0, item.system.amunicja - 1 - sztuki));
      if (kosciCelowania > 0) atak.kosciCelowania = kosciCelowania;
      for (const c of cele) c.zaskoczony = celZaskoczony(c);
    },
    dodatki: { img: bron.img, ...(zdolnosc?.opis ? { opis: zdolnosc.opis } : {}), ...(zdolnosc?.obszar ? { obszar: zdolnosc.obszar } : {}), nakladanie, atak },
    dodatkoweRzuty: [miejsce]
  });
  return wynik ? { wynik, cele, bron, jedenZnacznik, rzut } : null;
}

/* ---------- Przeładowanie ---------- */

/**
 * Jedna akcja ładowania broni dystansowej: +1 do naładowania, zużyty koszt (śledzi, nie blokuje), karta w czacie.
 * @param {Actor} aktor
 * @param {Item} item                     broń z `przeladowanie` > 0
 * @param {object} [o]
 * @param {"akcja"|"reakcja"|"darmowa"} [o.koszt]  co zużywa (np. Szybkie Przeładowanie łuków: reakcja)
 * @param {string} [o.nazwa]  nazwa pozycji listy akcji (Szybkie Przeładowanie liczy się jako Reakcja Bojowa)
 * @param {boolean} [o.odStartu]  Atak Okazyjny z pola, na którym zaczął się ruch (Przeładowanie w Biegu)
 */
export async function przeladuj(aktor, item, { koszt = "akcja", odStartu = false, nazwa = "" } = {}) {
  const przed = item.system.ladowanie;
  const zmiana = poPrzeladowaniu(item.system, 1);
  await item.update({ "system.naladowanie": zmiana.naladowanie, "system.zacieta": zmiana.zacieta });
  if (koszt === "akcja") await aktor.uzyjAkcji();
  else if (koszt === "reakcja") await aktor.uzyjReakcji();
  await aktor.zapiszZdarzenia(["przeladowanie", ...(szybkiePrzeladowanie({ koszt, nazwa, reakcje: item.system.reakcje }) ? [zdarzenieBojowe("Szybkie Przeładowanie")] : [])]);
  const po = item.system.ladowanie;
  const L = k => game.i18n.localize(k);
  const stan = !po.naladowana ? game.i18n.format("EL.Bron.postepLadowania", { ile: po.ile, potrzeba: po.potrzeba })
    : L(przed.zacieta ? "EL.Bron.oczyszczona" : "EL.Bron.gotowa");
  const e = foundry.utils.escapeHTML;
  const okazja = okazjaPrzeladowania(aktor, { odStartu });
  return naCzat(`<h3>${e(game.i18n.format("EL.Bron.przeladowanieKarta", { bron: item.name }))}</h3>`
    + `<p><em>${L(`EL.Zdolnosc.rodzaj.${koszt}`)}</em></p><p>${e(stan)}</p>${okazja.tekst}`, { aktor, flagi: okazja.flagi });
}

/**
 * Atak Okazyjny za Przeładowanie w walce obok uzbrojonych przeciwników: dopisek do karty i przycisk dla każdego z nich
 * (jak po Inkantacji, zdarzenia-magii.mjs → podepnijOkazjeMagii); z Bezpiecznym Ładowaniem samo zdanie dlaczego nie.
 * Poza walką i bez żetonów na mapie nic. Błąd nie przerywa Przeładowania, bo koszt jest już zapłacony.
 * @returns {{tekst: string, flagi: object}}
 */
function okazjaPrzeladowania(aktor, { odStartu = false } = {}) {
  const nic = { tekst: "", flagi: {} };
  try {
    const obok = aktor.pamiec ? uzbrojeniObok(aktor, { odStartu }) : null;
    if (!obok?.length) return nic;
    const akapit = (klucz, dane = {}) => `<p>${foundry.utils.escapeHTML(game.i18n.format(`EL.Bron.${klucz}`, dane))}</p>`;
    const tekst = akapit(odStartu ? "okazjaObokStartu" : "okazjaObok", { nazwa: aktor.name, przeciwnicy: obok.map(t => t.name).join(", ") });
    const p = prowokacjaPrzeladowania(aktor.system.skrypty ?? []);
    if (!p.prowokuje) return { tekst: tekst + akapit("okazjaWykluczona", { zrodlo: p.zrodla.join(", ") }), flagi: {} };
    return { tekst: tekst + akapit("okazjaProwokuje"), flagi: { okazjeMagii: { przyciski: przyciskiOkazji(aktor, obok) } } };
  } catch (err) {
    console.error(`${SYSTEM_ID} | Atak Okazyjny po Przeładowaniu`, err);
    return nic;
  }
}

/* ---------- Obrona ---------- */

/**
 * Wiersze puli obrony: Obrona + Zasłona (jeśli użyta) + reakcja + mody Fizyczny i Psychiczny (jak w Roll20).
 * `atakujacy` ({token, aktor} uuid): Celna Obrona i Pojedynek liczą Celowanie obrońcy na atakującym, a Niewyczuwalna
 * obecność atakującego zabiera Intuicję (zaznaczona, gdy obrońca jest `zaskoczony`).
 */
function wierszeObrony(aktor, reakcja, atakujacy = null, { zaskoczony = false } = {}) {
  const s = aktor.system;
  const w = [{ etykieta: "EL.Obrona.nazwa", wartosc: s.obrona.wartosc }];
  // Kolejne Zasłony w tej turze sumują się (rules/pochodne.mjs → lacznaZaslona); opis podaje liczbę użyć.
  if (s.zaslona.uzyta) w.push({ etykieta: "EL.Zaslona.nazwa", wartosc: s.zaslona.laczna ?? s.zaslona.wartosc,
    ...(s.zaslona.ile > 1 ? { opis: game.i18n.format("EL.Zaslona.ileRazy", { ile: s.zaslona.ile }) } : {}) });
  // Przyjęcie: Zasłona tylko przeciw jednej postaci; zaznaczona przy jej ataku, bez znanego atakującego do zaznaczenia.
  const przeciw = zaslonaPrzeciwWObronie(s.zaslona, atakujacy?.aktor || null);
  if (przeciw) w.push({ etykieta: "EL.Zaslona.przeciw", wartosc: przeciw.wartosc, aktywne: przeciw.aktywne,
    opis: fromUuidSync(s.zaslona.przeciw, { strict: false })?.name ?? "" });
  if (reakcja === "unik") w.push({ etykieta: "EL.Reakcja.unik", wartosc: s.unik.wartosc });
  if (reakcja === "parowanie") w.push({ etykieta: "EL.Reakcja.parowanie", wartosc: s.parowanie.wartosc });
  // Stróżyciel: premia z Parowania tą bronią trwa do początku następnej tury postaci; nowe Parowanie daje swoją
  // (rules/bron.mjs → premiaParowaniaStrozyciela, parowanieStrozyciela niżej).
  const strozyciel = premiaParowaniaStrozyciela(aktor.items.contents ?? [...aktor.items], reakcja, SYSTEM_ID);
  if (strozyciel) w.push({ etykieta: strozyciel.zrodlo, wartosc: strozyciel.wartosc, aktywne: true, atut: true,
    opis: game.i18n.localize("EL.Walka.parowanieStrozyciela") });
  if (s.modyfikatory.fizyczny) w.push({ etykieta: "EL.Mod.fizyczny", wartosc: s.modyfikatory.fizyczny });
  if (s.modyfikatory.psychiczny) w.push({ etykieta: "EL.Mod.psychiczny", wartosc: s.modyfikatory.psychiczny });
  if (s.modyfikatory.globalny) w.push({ etykieta: "EL.Mod.globalny", wartosc: s.modyfikatory.globalny });
  w.push(...wierszeStanow(aktor, ["wszystkie", "obrona"]));
  // Osaczenie z położenia żetonów (walka/polozenie.mjs): co najmniej 4 przeciwników obok albo atut przeciwnika
  // (Rzezimieszek, Psubrat). Zaznaczone samo; ze stanem Osaczenie z HUD kara już jest wyżej.
  if (!aktor.maStan("osaczenie")) {
    const o = osaczenieObroncy(aktor);
    if (o?.osaczony) w.push({ etykieta: "EL.Stan.osaczenie.nazwa", wartosc: s.modDomyslne.stany?.osaczenie?.obrona ?? -2,
      opis: [game.i18n.localize("EL.Walka.zMapy"), o.zrodlo || game.i18n.format("EL.Walka.opisOsaczenia", { ile: o.ile })].join(": ") });
  }
  // Kaczątko (tarcza ze skryptem `nieOsaczony`): użyta Zasłona daje 1 kość Obrony więcej za każdego przeciwnika obok.
  const kaczatko = s.zaslona.uzyta ? tarczaNieOsaczona(aktor) : "";
  const obokKaczatka = kaczatko ? osaczenieObroncy(aktor)?.ile ?? 0 : 0;
  if (obokKaczatka) w.push({ etykieta: kaczatko, wartosc: obokKaczatka, aktywne: true,
    opis: [game.i18n.localize("EL.Walka.zMapy"), game.i18n.format("EL.Walka.opisOsaczenia", { ile: obokKaczatka })].join(": ") });
  // Stróż (Brzeżyk Stróżujący): 1 kość Obrony od każdej bestii z tą cechą na sąsiednim polu, zaznaczone z mapy.
  for (const st of strozeObok(aktor) ?? []) w.push({ etykieta: st.zrodlo, wartosc: 1, aktywne: true,
    opis: [game.i18n.localize("EL.Walka.zMapy"), st.nazwa].join(": ") });
  // Kości z atutów do każdej obrony albo tylko do tej reakcji; `rodzajBroni`: gdy postać ma założoną taką broń.
  // Warunki i liczby z położenia postaci (Ławica, Zasłona za towarzyszem: sojusznicy obok).
  const rodzaje = aktor.items.filter(i => i.type === "bron" && i.system.zalozona).flatMap(i => i.system.rodzaje ?? []);
  const wlasne = warunkiWlasne(aktor);
  // Okrzyki na postaciach (Rozegranie: twoje Okrzyki na atakującym, Blask Odbity: sojusznicy z twoim Okrzykiem Do Obrony).
  w.push(...wierszePuliZAtutow(dodajLiczbyPolozenia(wlaczWarunki(efektyRzutu(aktor, game.actors), wlasne.spelnione),
    { ...wlasne.liczby, ...liczbyOkrzykow(aktor, atakujacy?.aktor || atakujacyZWalki(aktor)) }),
    ["obrona", reakcja], puleIPoziomy(s), { rodzaje }));
  // Inny atrybut albo osobny test zamiast zwykłej premii Uniku lub Parowania (Zastawa, Wyślizg), do zaznaczenia.
  w.push(...zamianyObrony(s.atuty ?? [], { reakcja, pule: puleAtrybutow(s), atrybutUniku: s.unik?.atrybutRzutu ?? s.unik?.atrybut, parowanie: s.parowanie?.wartosc })
    .map(x => ({ ...x, opis: opisZamianyObrony(x), ...(x.liczba ? { liczba: { ...x.liczba,
      co: game.i18n.format("EL.Atut.sukcesyTestu", { umiejetnosc: game.i18n.localize(UMIEJETNOSCI[x.umiejetnosc]?.etykieta ?? x.umiejetnosc) }) } } : {}) })));
  // Atrybut zamiast premii Tarczy w użytej Zasłonie (Charyzmatyczna Obrona).
  if (s.zaslona.uzyta) w.push(...zamianyZaslony(s.atuty ?? [], { pule: puleAtrybutow(s), tarcza: s.zaslona.zastepowana ?? s.zaslona.tarcza })
    .map(x => ({ ...x, opis: opisZamianyObrony(x) })));
  if (atakujacy) {
    const poziom = Math.min(aktor.limitCelowania, znajdzWpis(s.walka?.cele ?? [], atakujacy)?.poziom ?? 0);
    w.push(...wierszeObronyZCelowania(s.atuty ?? [], poziom)
      .map(x => ({ ...x, opis: game.i18n.format("EL.Walka.opisCelnejObrony", { ile: poziom }) })));
    const kto = fromUuidSync(atakujacy.aktor, { strict: false });
    w.push(...wierszeObronyPrzeciw({ skryptyObroncy: s.skrypty ?? [], skryptyAtakujacego: kto?.system?.skrypty ?? [], reakcja, celowanie: poziom,
      intuicja: s.atrybuty?.intuicja?.pula ?? 0, zaskoczony, atakujacy: kto?.name ?? "" })
      .map(x => ({ ...x, opis: x.pojedynek ? game.i18n.format("EL.Walka.opisPojedynku", { ile: x.pojedynek })
        : game.i18n.localize("EL.Walka.opisBezIntuicji") })));
  }
  // Analiza (Alchemik 4): pozycja zaznacza się sama przy ataku zapamiętanego przeciwnika (walka/znaczniki.mjs).
  if (atakujacy) w.splice(0, w.length, ...zaznaczAnalize(aktor, w, atakujacy.aktor));
  // Obrona warunkowa z karty (np. „przeciw strzałom +2”), do zaznaczenia.
  for (const b of s.obrona.warunkowe ?? []) if (b.nazwa || b.wartosc) w.push({ etykieta: b.nazwa, wartosc: b.wartosc, aktywne: false });
  // Przeczucie (Szybka Komenda właściciela towarzysza): + Intuicja właściciela, do zaznaczenia po wydaniu jego Reakcji.
  if (aktor.type === "bestia" && game.actors) {
    const wlasciciele = wlascicieleTowarzysza(uuidSwiata(aktorSwiata(aktor, game.actors)), game.actors.contents);
    for (const p of pozycjePrzeczucia(wlasciciele)) w.push({ etykieta: `${p.nazwa} (${p.wlasciciel})`, wartosc: p.wartosc, aktywne: false });
  }
  return w;
}

/** Opis wiersza zamiany w obronie: „Siła zamiast Parowania” albo „sukcesy testu Akrobatyki zamiast Zręczności”. */
function opisZamianyObrony(x) {
  const L = k => game.i18n.localize(k);
  const stary = x.zamiast === "parowanie" ? L("EL.Atut.zamiastParowania") : x.zamiast === "tarcza" ? L("EL.Atut.zamiastTarczy")
    : L(`EL.AtrybutDopelniacz.${x.zamiast}`);
  return x.umiejetnosc
    ? game.i18n.format("EL.Atut.zamianaObronyTest", { stary })
    : game.i18n.format("EL.Atut.zamianaOpis", { nowy: L(ATRYBUTY[x.atrybut]?.etykieta ?? x.atrybut), stary });
}

/** „Opis Obrony” z karty jako akapit na karcie czatu obrony. */
const opisObrony = aktor => {
  const t = aktor.system.obrona.opis?.trim();
  return t ? `<p>${foundry.utils.escapeHTML(t)}</p>` : "";
};

/** Najmniejsza pula obrony: 2 kości, niezależnie od modyfikatorów; nieprzytomny się nie broni. */
export function minimumObrony(aktor) {
  return aktor.maStan("nieprzytomnosc") ? 0 : MIN_KOSCI_OBRONY;
}

/**
 * Stan obrońcy potrzebny do policzenia obrażeń, zapisywany na karcie ataku razem z wynikiem obrony.
 * Oślepiony atakowany z niesąsiedniego pola i Rozproszony przy ataku (`atak`): jak Zaskoczony (bez Uniku i Parowania,
 * a bez wolnej Reakcji +1 obrażenie: `bezReakcji`, rules/starcie.mjs → premiaZaskoczenia).
 */
export function migawkaObrony(aktor, reakcja, niesasiedni = false, atak = true, atakujacy = "", zZaskoczenia = false) {
  return {
    reakcja, pancerz: aktor.system.pancerz.wartosc, odpornosc: aktor.system.odpornosc.wartosc,
    oszolomiony: aktor.maStan("oszolomienie"),
    // `zZaskoczenia`: atakujący zaatakował z Zaskoczenia (Cios w Plecy, Przyczajona Czapla).
    zaskoczony: zZaskoczenia || zaskoczonyWObronie({
      zaskoczenie: aktor.maStan("zaskoczenie"), oslepienie: aktor.maStan("oslepienie"), niesasiedni,
      rozproszenie: aktor.maStan("rozproszenie"), atak
    }),
    bezReakcji: !((Number(aktor.system.reakcje?.wartosc) || 0) > 0),
    ochrona: ochronaZAtutow(aktor.system.atuty ?? []),
    // Pancerz przy pierwszym trafieniu w przygotowanej zbroi (Rzemiosło: Garbarz, Płatnerz); zużywa się po zadaniu obrażeń.
    pierwszePancerz: premiaPierwszegoTrafienia(aktor.system.atuty ?? [], "pancerz").wartosc,
    // Zdolności obrońcy po chybionym ataku: obrażenia dla atakującego (Walnięcie Tarczą, Żółwia Przewaga) i przycisk
    // przekierowania po Uniku (Przekierowanie). Karta ataku liczy je z wyniku (czat/karty.mjs → wynikCelu).
    ...kontraMigawki(aktor),
    // Ataki Okazyjne innych na atakującego (Kontratak, Trening Towarzysza): skrypty obrońcy i właścicieli towarzysza.
    ...okazjeMigawki(aktor),
    // Wcześniejsze trafienia od tego atakującego i poziom Krwawienia (Krwawe Rany, W Punkt, Rozerwanie).
    ...trafieniaMigawki(aktor, atakujacy),
    // Litania Wypalonej Ziemi (skrypt efektu na obrońcy): Zatrucie za każde otrzymane Obrażenie Fizyczne.
    ...zatrucieMigawki(aktor)
  };
}

/** Skrypt `zatruciePoFizycznych` obrońcy (efekt Litanii): nazwa źródła w migawce, karta dolicza Zatrucie. */
function zatrucieMigawki(aktor) {
  const s = (aktor.system.skrypty ?? []).find(x => x.skrypt === "zatruciePoFizycznych");
  return s ? { zatruciePoFizycznych: s.zrodlo } : {};
}

/** Przynęta: nazwa zdolności właściciela, który trafił Atakiem w tej turze (towarzysz atakuje jak z Pełnej Flanki); "" bez niej. */
function przynetaWlasciciela(aktor) {
  if (aktor.type !== "bestia" || !game.actors) return "";
  for (const wl of wlascicieleTowarzysza(uuidSwiata(aktorSwiata(aktor, game.actors)), game.actors.contents)) {
    const s = (wl.system?.skrypty ?? []).find(x => x.skrypt === "przyneta");
    if (s && wl.licznikZdarzen()("trafienie", "tura") > 0) return s.zrodlo;
  }
  return "";
}

/**
 * Wcześniejsze trafienia obrońcy od atakującego (uuid) i poziom Krwawienia (Krwawe Rany, W Punkt, Rozerwanie). Menu
 * sporu liczy je przy łączeniu rzutu obrony z karty postaci z atakiem, bo w chwili rzutu atakujący nie był znany.
 */
export function trafieniaMigawki(aktor, atakujacy) {
  const pamiec = atakujacy ? aktor.pamiec : null;
  if (!pamiec) return {};
  const walka = game.combats.get(pamiec.walka);
  return { trafienia: trafieniaOd(pamiec, atakujacy, { tura: kluczTury(walka), runda: kluczRundy(walka) }), krwawienie: aktor.stany.krwawienie ?? 0 };
}

/**
 * Ataki Okazyjne po obronie (rules/skrypty.mjs → okazjeObroncy): Kontratak, Trening Towarzysza, Riposta, Odpowiedź
 * (Zasłona użyta w tej turze) i Karcenie (na towarzyszu działa Komenda Broń się właściciela, walka/towarzysze.mjs).
 */
const PRZYGOTOWANIE_KONTRATAKU = { po: "przygotowanie", okres: "wlasnaTura" };
function okazjeMigawki(aktor) {
  const wlasciciele = aktor.type === "bestia" && game.actors
    ? wlascicieleTowarzysza(uuidSwiata(aktorSwiata(aktor, game.actors)), game.actors.contents) : [];
  const zaslona = zaslaniaSie(aktor.system.zaslona);
  const bronSie = wlasciciele.filter(w => aktor.items.some(i => i.type === "efekt" && i.system.aktywna !== false
    && i.system.klucz === `komenda:${w.uuid}:obrona`)).map(w => w.uuid);
  // Kontratak (Mistrz Stada) działa po Przygotowaniu właściciela skryptu w jego ostatniej turze (do początku następnej);
  // poza walką bez sprawdzania.
  const skryptyGotowe = a => (a.system?.skrypty ?? []).filter(x => x.skrypt !== "kontratak" || !a.pamiec
    || a.warunekZdarzen()(PRZYGOTOWANIE_KONTRATAKU));
  const okazje = okazjeObroncy(skryptyGotowe(aktor), wlasciciele.map(skryptyGotowe),
    { obronca: aktor.uuid, wlasciciele: wlasciciele.map(w => w.uuid), zaslona, bronSie });
  return okazje.length ? { okazje } : {};
}

/**
 * Ataki Okazyjne z karty po stronie atakującego (rules/skrypty.mjs → okazjeAtakujacego): Wściekły Atak, Finta, Mistrz
 * Wojny i Przygotowany Atak właściciela atakującego towarzysza (Przygotowanie w tej turze). Finta potrzebuje Celowania
 * sprzed ataku na każdym celu: pole celu `celowaniePrzed`.
 */
function okazjeAtaku(aktor, cele, { koszt, okazyjny, zdolnosc = null }) {
  const wlasciciele = aktor.type === "bestia" && game.actors
    ? wlascicieleTowarzysza(uuidSwiata(aktorSwiata(aktor, game.actors)), game.actors.contents)
      .filter(wl => (wl.system?.skrypty ?? []).some(x => x.skrypt === "przygotowanyAtak"))
      .map(wl => ({ uuid: wl.uuid, skrypty: wl.system.skrypty, przygotowanie: wl.licznikZdarzen()("przygotowanie", "tura") > 0 }))
    : [];
  const skrypty = aktor.system.skrypty ?? [];
  // Przygotowane Natarcie (Pan Kotów): Natarcie także po chybieniu, gdy postać użyła w tej turze Przygotowania.
  const przygotowanie = skrypty.some(x => x.skrypt === "przygotowaneNatarcie") && aktor.licznikZdarzen()("przygotowanie", "tura") > 0;
  const okazje = okazjeAtakujacego(skrypty, { aktor: aktor.uuid, akcjaAtaku: koszt === "akcja" && !okazyjny, wlasciciele,
    skryptZdolnosci: zdolnosc?.skrypt ?? "", przygotowanie });
  // Celowanie sprzed ataku na każdym celu: Finta, a po trafieniu zdarzenie „trafienie:celowanie3” (walka/pamiec.mjs →
  // poTrafieniu; Płynne ładowanie, Atak i Obrona).
  for (const c of cele) {
    c.celowaniePrzed = znajdzWpis(aktor.system.walka?.cele ?? [], c)?.poziom ?? 0;
    // Trzecie Oko (Strzyga): bez Celowania na celu przycisk testu Hartu na karcie ataku (czat/karty.mjs → trzecieOkoZKarty).
    const oko = c.celowaniePrzed > 0 ? "" : trzecieOkoCelu(c);
    if (oko) c.trzecieOko = oko;
  }
  return okazje;
}

/**
 * Ataki Okazyjne postaci spoza ataku z żetonami na bieżącej scenie (rules/skrypty.mjs → okazjeZeSceny): Zawiązanie
 * Walką, Odpowiedz strzałem!, Dobijający strzał, Szansa i Karniak. Wynik w polu celu `okazjeZSceny` (karta ataku robi z niego przyciski
 * po obronie). Bez mapy tylko Odpowiedz strzałem!, bo nie zależy od położenia.
 */
function okazjeZeScenyAtaku(aktor, cele, { koszt, okazyjny, item = null, bron = {}, zdolnosc = null, rzut = false }) {
  if (!canvas?.ready || !cele.length) return;
  const zetony = widoczneZetony(canvas.tokens?.placeables ?? []).filter(t => t.actor && !t.actor.maStan?.("nieprzytomnosc")
    && (t.actor.system?.skrypty ?? []).some(s => SKRYPTY_OKAZJI_ZE_SCENY.includes(s.skrypt)));
  if (!zetony.length) return;
  const moj = aktor.getActiveTokens?.(true).find(t => t.scene === canvas.scene) ?? null;
  const dystansowa = i => i.system.kategoria === "dystansowa" || (i.system.rodzaje ?? []).includes("dystansowa");
  // Ta sama strona według nastawienia żetonów (neutralny nie jest niczyim sojusznikiem).
  const strona = doc => stronaNastawienia(doc?.disposition);
  const sojusz = (a, b) => !!a && !!b && strona(a) !== 0 && strona(a) === strona(b);
  const celeDoc = cele.map(c => (c.token ? fromUuidSync(c.token, { strict: false }) : null));
  const siatka = siatkaSceny();
  // Okazja: atak dystansowy nikogo nie flankuje, a wręcz tylko z celem w zasięgu broni białej (z Wypadem).
  const wrecz = atakWrecz(item, bron, rzut);
  // Efekty Okrzyków na atakującym (tylko włączone): uuid postaci, która rzuciła Okrzyk (Karniak).
  const okrzykiNaAtakujacym = new Set(aktor.items.filter(i => i.type === "efekt" && i.system.aktywna !== false).map(i => String(i.system.klucz ?? "").split("#")[0])
    .filter(k => k.includes(".Item.") && fromUuidSync(k, { strict: false })?.type === "okrzyk").map(k => k.replace(/\.Item\.[^.]+$/, "")));
  const widziani = new Set();
  const postacie = [];
  for (const t of zetony) {
    const a = t.actor;
    if (a.uuid === aktor.uuid || widziani.has(a.uuid)) continue;
    widziani.add(a.uuid);
    const wpisy = a.system.walka?.cele ?? [];
    postacie.push({
      kto: a.uuid, skrypty: a.system.skrypty ?? [],
      celem: cele.map(c => c.aktor === a.uuid || c.token === t.document.uuid),
      obokAtakujacego: moj ? polozenieWobecCelu(a, { token: moj.document.uuid }, { wrecz: false })?.obok ?? null : null,
      zaslona: zaslaniaSie(a.system.zaslona),
      oznaczylAtakujacego: wpisy.some(w => w.oznaczenie && ((!!moj && w.token === moj.document.uuid) || (!!w.aktor && w.aktor === aktor.uuid))),
      przeladowana: bronPrzeladowana(a.items.filter(i => i.type === "bron" && i.system.zalozona && dystansowa(i))
        .map(i => ({ przeladowanie: i.system.przeladowanie, naladowana: i.system.ladowanie?.naladowana }))),
      metryDoCelow: cele.map(c => polozenieWobecCelu(a, c, { wrecz: false })?.metry ?? null),
      // Zasięg najdalszej założonej broni dystansowej (Odpowiedz strzałem!, Dobijający strzał) i metry do atakującego.
      zasieg: Math.max(0, ...a.items.filter(i => i.type === "bron" && i.system.zalozona && dystansowa(i)).map(i => zasiegBroni(i.system.zasieg) ?? 0))
        + Math.max(0, premieStatystyk(a.system.atuty ?? [], puleAtrybutow(a.system)).zasiegDystansowy ?? 0) || null,
      metryDoAtakujacego: moj ? polozenieWobecCelu(a, { token: moj.document.uuid }, { wrecz: false })?.metry ?? null : null,
      sojusznikAtakujacego: sojusz(t.document, moj?.document),
      sojusznicyCelow: celeDoc.map(d => sojusz(t.document, d)),
      okrzykNaAtakujacym: okrzykiNaAtakujacym.has(a.uuid),
      // Okazja (Rzezimieszek): postać stoi z atakującym we flance wobec celu, a atakujący ma cel w zasięgu broni białej
      // (null bez żetonów na tej scenie).
      flankaZAtakujacym: celeDoc.map((d, i) => (siatka && moj && d?.object && d.parent === canvas.scene
        ? wrecz && !!flankaZBliska(prostokat(moj.document, siatka), prostokat(d, siatka), [prostokat(t.document, siatka)], siatka,
          zasiegWrecz(aktor, item, bron, cele[i], zdolnosc)).rodzaj : null))
    });
  }
  okazjeZeSceny(postacie, { akcjaAtaku: koszt === "akcja" && !okazyjny, ileCelow: cele.length })
    .forEach((lista, i) => { if (lista.length) cele[i].okazjeZSceny = lista; });
}

function kontraMigawki(aktor) {
  const skrypty = aktor.system.skrypty ?? [];
  const kontra = kontraObroncy(skrypty, { parowanie: aktor.system.parowanie?.wartosc ?? 0 });
  const przekierowanie = przekierowanieObroncy(skrypty);
  return { ...(kontra.length ? { kontra } : {}), ...(przekierowanie ? { przekierowanie } : {}) };
}

/**
 * Przekierowanie (Awanturnik): po udanym Uniku obrońca (cel nr `i`) kieruje atak na przeciwnika, którego wskazał
 * (klawisz T). Karta ataku dostaje nowy cel z tym samym wynikiem ataku, a ten cel broni się jak zwykle. Gdy na mapie
 * przeciwnik nie stoi obok obrońcy, system tylko ostrzega (śledzi, nie blokuje).
 */
export async function przekierujAtak(message, i) {
  const karta = kartaZWiadomosci(message);
  const cel = karta?.atak?.cele[i];
  if (!cel || cel.zastosowano?.przekierowanie || !wynikCelu(karta, cel)?.przekierowanie) return;
  const obronca = await fromUuid(cel.aktor);
  if (!obronca?.isOwner) return ui.notifications.warn(game.i18n.localize("EL.Uwaga.brakUprawnien"));
  const t = [...game.user.targets].find(x => x.actor && ![cel.aktor, karta.aktor].includes(x.actor.uuid));
  if (!t) return ui.notifications.warn(game.i18n.localize("EL.Uwaga.przekierowanieBezCelu"));
  if (sasiadujaZetony(obronca, t.document.uuid) === false) ui.notifications.warn(game.i18n.format("EL.Uwaga.przekierowanieNieObok", { cel: t.name }));
  const nowy = { token: t.document.uuid, aktor: t.actor.uuid, nazwa: t.name, img: t.document.texture.src,
    niesasiedni: false, odleglosc: null, odsloniecie: 0, obrona: null, zastosowano: {}, przekierowanyOd: cel.nazwa ?? obronca.name };
  nowy.zaskoczony = celZaskoczony(nowy);
  await zmienKarte(message, { typ: "zastosowano", cel: i, klucz: "przekierowanie" });
  await zmienKarte(message, { typ: "dodajCel", cel: nowy });
  await naCzat(game.i18n.format("EL.Czat.przekierowanie", { nazwa: obronca.name, cel: t.name, zrodlo: cel.obrona.przekierowanie }), { aktor: obronca });
}

/** Stan obrońcy z chwili rzutu obrony z karty postaci: rzut można połączyć z atakiem później (czat/menu-sporu.mjs). */
export const stanObroncy = (aktor, reakcja) => ({
  migawka: migawkaObrony(aktor, reakcja), nieprzytomny: aktor.maStan("nieprzytomnosc"), oslepiony: aktor.maStan("oslepienie")
});

/**
 * Odsłonięcie zużywa pierwszy atak, który z niego skorzystał (premia liczy się dla pierwszego celu ataku).
 * Wywołuj przed zmianą karty ataku, bo po niej ten sam atak może od razu nałożyć nowe Odsłonięcie.
 */
export async function zuzyjOdsloniecie(aktor, cel, i) {
  if (i === 0 && cel.odsloniecie && aktor.maStan("odsloniecie")) await aktor.ustawStan("odsloniecie", 0);
}

/**
 * Rozproszenie działa „przy następnym ataku” na postać (podręcznik, „Rozproszenie”): znika, gdy postać odpowie na atak
 * (także bez obrony). Test sporny bez ataku go nie zużywa.
 */
export async function zuzyjRozproszenie(aktor) {
  if (aktor.maStan("rozproszenie")) await aktor.ustawStan("rozproszenie", 0);
}

/**
 * Rzut obrony z karty postaci: zwykły test puli obrony, bez ataku i bez testu spornego
 * (z atakiem można go połączyć z menu czatu, czat/menu-sporu.mjs). Zawsze rzut, także w trybie „stały próg”.
 * Unik i Parowanie zużywają Reakcję (śledzi, nie blokuje), chyba że w oknie zaznaczono ulgę (efekt „ulga”: Odruch,
 * Gotowość).
 * @param {"obrona"|"unik"|"parowanie"} reakcja
 */
export async function rzutObrony(aktor, reakcja = "obrona", { szybki = false } = {}) {
  if (!["obrona", "unik", "parowanie"].includes(reakcja)) reakcja = "obrona";
  const reakcjaZuzywa = reakcja === "unik" || reakcja === "parowanie";
  if (reakcjaZuzywa && zaskoczonyWObronie({ zaskoczenie: aktor.maStan("zaskoczenie"), rozproszenie: aktor.maStan("rozproszenie") })) {
    return ui.notifications.warn(game.i18n.localize("EL.Uwaga.zaskoczonyBezReakcji"));
  }
  const wynik = await przeprowadzTest(aktor, {
    tytul: game.i18n.localize("EL.Reakcja." + reakcja), wiersze: [...wierszeObrony(aktor, reakcja), ...wierszeUlgObrony(aktor, reakcja)], szybki,
    rodzaj: "obrona", trudnosc: false, minimum: minimumObrony(aktor), dzialanie: reakcjaZuzywa ? zdarzenieReakcji(reakcja) : null,
    dodatki: { opis: opisObrony(aktor), reakcja, obronca: stanObroncy(aktor, reakcja) }
  });
  if (wynik && reakcjaZuzywa) await zaplacZaObrone(aktor, reakcja, wynik.wybor?.wiersze);
  if (wynik) await przypomnijRozpad(aktor, wynik.wybor?.wiersze);
  return wynik;
}

/** Działanie Uniku albo Parowania dla efektów „ulga” (cel unik | parowanie albo obrona: każda Reakcja Obronna). */
const ulgiObrony = reakcja => [{ cel: reakcja }, { cel: "obrona" }];

/** Pozycje kosztu w oknie obrony: tylko Unik i Parowanie zużywają Reakcję. */
const wierszeUlgObrony = (aktor, reakcja) =>
  reakcja === "unik" || reakcja === "parowanie" ? wierszeUlg(aktor, ulgiObrony(reakcja), "reakcja") : [];

/** Reakcja za Unik albo Parowanie (nic, gdy w oknie zaznaczono ulgę) i zapis w pamięci walki. */
async function zaplacZaObrone(aktor, reakcja, wiersze = []) {
  if (kosztZWierszy(wiersze, "reakcja").koszt === "reakcja") await aktor.uzyjReakcji();
  // „reakcja:unik” także przy darmowym Uniku z ulgi: to ta sama reakcja (Sowia Strategia, Nadpobudliwość).
  await zapiszDzialanie(aktor, ulgiObrony(reakcja), [zdarzenieReakcji(reakcja)]);
  if (reakcja === "parowanie") await parowanieStrozyciela(aktor);
}

/**
 * Parowanie ze Stróżycielem w ręku (skrypt broni `strozyciel`) w trwającej walce: efekt-znacznik z premią Parowania
 * do początku następnej tury postaci; poprzedni znika. System nie wie, którą bronią postać parowała: liczy się
 * założony Stróżyciel.
 */
async function parowanieStrozyciela(aktor) {
  const bron = bronStrozyciela(aktor.items.contents ?? [...aktor.items]);
  if (!bron || !aktor.idWalki) return;
  const stare = aktor.items.filter(i => i.type === "efekt" && i.system.klucz === KLUCZ_PAROWANIA_STROZYCIELA).map(i => i.id);
  if (stare.length) await aktor.deleteEmbeddedDocuments("Item", stare);
  await aktor.createEmbeddedDocuments("Item", [efektParowaniaStrozyciela({ nazwa: `${bron.name}: ${game.i18n.localize("EL.Reakcja.parowanie")}`,
    zrodlo: bron.name, wartosc: aktor.system.parowanie?.wartosc ?? 0, uzywajacy: aktor.uuid, flaga: SYSTEM_ID })]);
}

/**
 * Obrońca odpowiada Obroną, Unikiem albo Parowaniem: rzut (albo stały próg) i zużyta Reakcja. Wspólne dla ataku
 * i testu spornego (walka/spor.mjs); wynik zapisuje na karcie ten, kto woła.
 * @param {Actor} aktor
 * @param {"obrona"|"unik"|"parowanie"|"brak"} reakcja   „brak” = bez obrony (tak samo Nieprzytomny)
 * @param {object} o
 * @param {string} o.podtytul        przed czym się broni (podtytuł karty obrony)
 * @param {object} o.odpowiedz       {wiadomosc, cel, spor?}: gdzie Kość Heroizmu obrońcy poprawi wynik
 * @param {boolean} [o.niesasiedni]  atak z niesąsiedniego pola (Oślepienie)
 * @param {boolean} [o.zZaskoczenia] atak z Zaskoczenia (Cios w Plecy, Przyczajona Czapla): obrońca jak Zaskoczony
 * @param {{token?: string, aktor: string}|null} [o.atakujacy]  kto atakuje (Celna Obrona: Celowanie na nim)
 * @param {boolean} [o.atak]         odpowiedź na atak (false: test sporny, w którym Rozproszenie nie działa)
 * @returns {Promise<object|null>} migawka obrony z sukcesami; null = zamknięte okno albo niedozwolona reakcja
 */
export async function odpowiedzObrona(aktor, reakcja, { podtytul, odpowiedz, niesasiedni = false, zZaskoczenia = false, szybki = false, atakujacy = null, atak = true }) {
  // Nieprzytomny się nie broni: każda reakcja działa jak „Bez obrony”.
  const nieprzytomny = aktor.maStan("nieprzytomnosc");
  if (nieprzytomny) reakcja = "brak";
  const migawka = migawkaObrony(aktor, reakcja, niesasiedni, atak, atakujacy?.aktor ?? "", zZaskoczenia);
  const zuzywaReakcje = reakcja === "unik" || reakcja === "parowanie";
  if (migawka.zaskoczony && zuzywaReakcje) {
    ui.notifications.warn(game.i18n.localize("EL.Uwaga.zaskoczonyBezReakcji"));
    return null;
  }
  // Jednorazowy znacznik obrony (Litania Uświęcenia 5: ten Atak chybia) znika dopiero, gdy obrona się odbyła;
  // zamknięte okno i niedozwolona reakcja (null) go zostawiają (walka/znaczniki.mjs).
  if (reakcja === "brak") {
    // „Trafia automatycznie” dotyczy tylko ataku; w teście spornym brak obrony to 0 sukcesów.
    const klucz = nieprzytomny && !odpowiedz.spor ? "EL.Czat.nieprzytomnyBezObrony" : "EL.Czat.bezObrony";
    await naCzat(game.i18n.format(klucz, { nazwa: aktor.name }), { aktor });
    if (atak) await znacznikObrony(aktor);
    return { ...migawka, sukcesy: 0, automatyczne: true };
  }

  let obrona;
  let wybraneWiersze = [];
  const tytul = `${game.i18n.localize("EL.Reakcja." + reakcja)}: ${aktor.name}`;
  const wiersze = [...wierszeObrony(aktor, reakcja, atakujacy, { zaskoczony: migawka.zaskoczony }), ...wierszeUlgObrony(aktor, reakcja)];
  const minimum = minimumObrony(aktor);
  if (game.settings.get(SYSTEM_ID, "trybObrony") === "prog") {
    // Stały próg: bez rzutu, karta obrony pokazuje próg z rozbiciem.
    const wybor = szybki ? bezOkna(wiersze) : await oknoTestu({ tytul, wiersze, trudnosc: false, wsparcie: false });
    if (!wybor) return null;
    wybraneWiersze = wybor.wiersze;
    const suma = sumaPuli(wybor.wiersze);
    const prog = Math.max(minimum, suma);
    obrona = { ...migawka, sukcesy: prog };
    const wierszeKarty = wybor.wiersze.filter(w => w.aktywne && w.wartosc).map(w => ({ nazwa: w.nazwa, wartosc: w.wartosc }));
    if (prog > suma) wierszeKarty.push({ nazwa: game.i18n.localize("EL.Test.minimum"), wartosc: prog - suma });
    const { utworzKarte } = await import("../czat/karty.mjs");
    await utworzKarte({
      rodzaj: "obrona", trybProg: true, aktor: aktor.uuid, img: aktor.img, tytul, podtytul,
      wiersze: wierszeKarty,
      wyniki: [], dodatkowe: prog, heroizm: 0, trudnosc: 0, krytycznySukces: false, opis: opisObrony(aktor)
    }, { aktor });
  } else {
    const wynik = await przeprowadzTest(aktor, {
      tytul, podtytul, wiersze, szybki, rodzaj: "obrona", trudnosc: false, minimum, dzialanie: zuzywaReakcje ? zdarzenieReakcji(reakcja) : null,
      dodatki: { odpowiedz, opis: opisObrony(aktor) }
    });
    if (!wynik) return null;
    wybraneWiersze = wynik.wybor?.wiersze ?? [];
    obrona = { ...migawka, sukcesy: wynik.ocena.sukcesy, wiadomosc: wynik.message.id };
  }
  if (zuzywaReakcje) await zaplacZaObrone(aktor, reakcja, wybraneWiersze);
  await przypomnijRozpad(aktor, wybraneWiersze);
  if (atak) await znacznikObrony(aktor);
  return obrona;
}

/**
 * W drzazgi!: zaznaczona pozycja z premią z broni improwizowanej (licznik z `rozpad`, rules/atuty.mjs → wierszZaLiczbe)
 * niszczy tę broń. Czat przypomina o tym po rzucie; broni nie usuwa (decyduje gracz albo MG).
 */
async function przypomnijRozpad(aktor, wiersze = []) {
  if (!(wiersze ?? []).some(w => w.aktywne && w.rozpadImprowizowanej)) return;
  const bronie = aktor.items.filter(i => i.type === "bron" && i.system.improwizowana && i.system.zalozona !== false).map(i => i.name);
  await naCzat(game.i18n.format("EL.Czat.wDrzazgi", { nazwa: aktor.name, bron: bronie.join(", ") || game.i18n.localize("EL.Walka.improwizowana") }), { aktor });
}

/**
 * Obrońca reaguje na atak z karty `message` (cel nr `i`).
 * @param {"obrona"|"unik"|"parowanie"|"brak"} reakcja   „brak” = bez obrony (np. Nieprzytomny), atak trafia
 */
export async function bronSie(message, i, reakcja, { szybki = false } = {}) {
  const karta = kartaZWiadomosci(message);
  const cel = karta?.atak?.cele[i];
  if (!cel) return;
  if (cel.obrona) return ui.notifications.info(game.i18n.localize("EL.Uwaga.juzObroniony"));
  // Postać na linii strzału nie broni się: obrona się nie liczy, więc nie zabiera Reakcji.
  reakcja = reakcjaNaLinii(cel.linia, reakcja);
  const aktor = await fromUuid(cel.aktor);
  if (!aktor?.isOwner) return ui.notifications.warn(game.i18n.localize("EL.Uwaga.brakUprawnien"));
  // Atak obszarowy (Garłacz): Unik i Parowanie tylko ostrzegają; system śledzi, nie blokuje.
  if (karta.atak.bron.obszarowy && ["unik", "parowanie"].includes(reakcja)) ui.notifications.warn(game.i18n.format("EL.Uwaga.obszarowyBezUniku", { bron: karta.atak.bron.nazwa }));
  const obrona = await odpowiedzObrona(aktor, reakcja, {
    podtytul: karta.atak.bron.nazwa, odpowiedz: { wiadomosc: message.id, cel: i }, niesasiedni: cel.niesasiedni, zZaskoczenia: !!cel.zZaskoczenia, szybki,
    atakujacy: { token: karta.token ?? "", aktor: karta.aktor }
  });
  if (!obrona) return;
  // Cel mógł zostać podmieniony, gdy okno obrony było otwarte (czat/poprawki-karty.mjs).
  if (kartaZWiadomosci(message)?.atak?.cele[i]?.aktor !== cel.aktor) return ui.notifications.warn(game.i18n.localize("EL.ZmianaCelu.juzInny"));
  // Odsłonięcie zdejmuje właściciel celu, bo to on odpowiada na atak.
  await zuzyjOdsloniecie(aktor, cel, i);
  // Rozproszenie zużywa tylko cel ataku; postać na linii strzału zachowuje znacznik.
  if (zuzywaRozproszenie(cel.linia)) await zuzyjRozproszenie(aktor);
  await zmienKarte(message, { typ: "obrona", cel: i, aktor: cel.aktor, obrona });
  await poObronie(aktor, karta, { ...cel, obrona }, obrona.reakcja ?? reakcja, { wiadomosc: message.id, cel: i, obronca: cel.aktor });
}

/**
 * Skrypty atutów obrońcy po obronie: po udanym Parowaniu (atak chybił) wiadomość z przyciskiem „Nałóż” z efektem
 * atutu na atakującego (Wybicie: −2 kości Obrony do końca rundy). `odnosnik` ({wiadomosc, cel, obronca}): karta ataku, z której
 * przycisk „Nałóż” liczy warunek na bieżąco (walka/efekty-czasowe.mjs). `poZmianie`: wynik odwróciła Kość Heroizmu,
 * więc pomija preparaty działające przy każdym ataku (ich wiadomość już jest).
 */
async function poObronie(aktor, karta, cel, reakcja, odnosnik, { poZmianie = false } = {}) {
  // Wynik liczony z obroną podaną wprost: zapis na karcie może jeszcze iść przez MG (gniazdo).
  const wynik = wynikCelu(karta, cel, ocenKarte(karta));
  const atakujacy = fromUuidSync(karta.aktor, { strict: false });
  if (!wynik || !atakujacy) return;
  for (const s of poUdanymParowaniu(aktor.system.skrypty ?? [], { reakcja, trafienie: !!wynik.trafienie })) {
    const d = daneNakladania(aktor, aktor.items.get(s.id));
    if (!d) continue;
    d.cele = [{ aktor: atakujacy.uuid, nazwa: atakujacy.name }];
    d.zAtaku = { ...odnosnik, warunek: "chybienie" };
    await naCzat(`<h3>${foundry.utils.escapeHTML(s.zrodlo)}</h3><p>${foundry.utils.escapeHTML(game.i18n.format(s.skrypt === "poChybieniu" ? "EL.Atut.skrypty.poChybieniuCzat" : "EL.Atut.skrypty.poParowaniuCzat", { nazwa: aktor.name, cel: atakujacy.name }))}</p>`,
      { aktor, nakladanie: d });
  }
  // Preparaty obrońcy działające na atakującego (Tatuaż Mazari: Salamandra, Ropucha).
  await preparatyPoObronie(aktor, atakujacy, { trafienie: !!wynik.trafienie, odnosnik, poZmianie });
  // Empatyczne Skupienie (Moc po Ataku) i Łaknienie Krwi liczą się raz, przy pierwszym wyniku (walka/znaczniki.mjs).
  if (!poZmianie) {
    await mocPoAtaku(aktor, !!wynik.trafienie);
    if (karta.atak?.itemId) await laknieniePoObronie(atakujacy, karta.atak.itemId, !!wynik.trafienie);
  }
}

/**
 * Kość Heroizmu zmieniła kartę ataku (`przed` → `po`): u celów, którym trafienie się odwróciło, wiadomości obrońcy
 * zależne od wyniku (Wybicie po udanym Parowaniu, Ropucha po trafieniu) idą jeszcze raz, dla nowego wyniku.
 * Stare wiadomości tracą przycisk „Nałóż” same, bo liczą warunek z karty.
 */
export async function poZmianieWyniku(message, przed, po) {
  for (const [i, c] of (po.atak?.cele ?? []).entries()) {
    const stary = przed.atak?.cele[i];
    if (!c.obrona || !stary?.obrona) continue;
    const a = wynikCelu(przed, stary), b = wynikCelu(po, c);
    if (!a || !b || !!a.trafienie === !!b.trafienie) continue;
    const obronca = fromUuidSync(c.aktor, { strict: false });
    if (obronca) await poObronie(obronca, po, c, c.obrona.reakcja, { wiadomosc: message.id, cel: i, obronca: c.aktor }, { poZmianie: true });
  }
}
