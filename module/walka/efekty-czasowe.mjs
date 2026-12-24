/**
 * Efekty czasowe w grze: przyciski „Nałóż” na karcie czatu, osobny wpis na karcie postaci (Item „efekt”)
 * i odliczanie na końcu tury postaci, która ma efekt. Zasady odliczania: rules/efekty-czasowe.mjs.
 */
import { SYSTEM_ID, ATRYBUTY, IKONY_PRZEDMIOTOW, STANY, TYPY_OBRAZEN, WARTOSCI_UZYWAJACEGO, UMIEJETNOSCI, GRUPY_DARMOWEGO_POZIOMU } from "../config.mjs";
import {
  maCzasowy, zatrucieReceptury, poTurze, ktoOdlicza, celeNakladania, efektyRzucajacego, listaNakladania, kluczNalozenia, juzNalozono, nalozonoCoNajmniej, rosnie, ileRazy, przebicieSporuOkrzyku,
  liczbaRazy, pomnozEfekt, warunekZAtaku, wartosciUzywajacego, koniecPrzyUzyciu, razyDlaCelu, obrazeniaNakladane, razyZnane, nakladaSamo, stanyPoNalozeniu
} from "../rules/efekty-czasowe.mjs";
import { policzObrazenia } from "../rules/obrazenia.mjs";
import { ochronaZAtutow } from "../rules/atuty.mjs";
import { leczenieMagiczne } from "../rules/magia.mjs";
import { koniecZeSkryptow } from "../rules/skrypty.mjs";
import { daneKrwawienia } from "../rules/krwawienie.mjs";
import { puleAtrybutow } from "../rules/atuty.mjs";
import { rozstrzygnijSpor } from "../rules/starcie.mjs";
import { efektOkrzyku } from "../rules/magia.mjs";
import { etykietaCelu } from "../apps/arkusz-przedmiotu.mjs";
import { naCzat } from "../czat/wiadomosci.mjs";
import { dzialaPrzezEfekt } from "../rules/obszary-skutki.mjs";
import { poNalozeniuOkrzyku } from "./okrzyki.mjs";
import { poNalozeniuTrucizny } from "./trucizny.mjs";
import { tatuazePostaci, aktywowaneTatuaze, mniejZatruciaTatuazu, obrazeniaPoTatuazu, zdarzeniaTatuazy } from "../rules/tatuaze.mjs";
import { opisKoncaStanu, silaPostaci } from "../czat/koniec-stanu.mjs";
import { kartaZWiadomosci, ocenKarte, wynikCelu, zadajZKarty } from "../czat/karty.mjs";
import { wykonaj, zarejestruj, wykonajUMG, zarejestrujWKolejce, wKolejceZastosowan, uprawniony, autorWiarygodny, wykonawcaMoze } from "../czat/socket.mjs";
import { zapiszZastosowanie, zarejestrujRodzajCofania, wpisyZastosowan, utworzNapis, oznaczCofnieteSamo, cofnietoSamo } from "../czat/cofanie.mjs";
import { kluczPowtorzenia, ilePowtorzen, maLaske, emocjaOdzyskana, relacjaZetonow, MOC_NIEUSTAJACEJ_RADOSCI } from "../rules/znaczniki.mjs";
import { czyWezwanie } from "../rules/wiara.mjs";
import { normalizuj } from "../rules/arkana.mjs";
import { EMOCJE } from "../config.mjs";

const L = k => game.i18n.localize(k);
const F = (k, d) => game.i18n.format(k, d);

/** Jeden efekt słowami: „Obrona −4”, „Atak +2 k6”. */
function opisEfektu(e) {
  const cel = e.cel ? L(etykietaCelu(e.cel, e.rodzaj)) : "";
  const mnoznik = ATRYBUTY[e.naPoziom] ?? WARTOSCI_UZYWAJACEGO[e.naPoziom];
  const razy = e.naPoziom && mnoznik ? ` × ${L(mnoznik.etykieta)}` : "";
  const ile = `${e.wartosc < 0 ? "−" : "+"}${Math.abs(e.wartosc)}${razy}`;
  switch (e.rodzaj) {
    case "pula": return `${cel} ${ile} k6`;
    case "statystyka": case "limit": return `${cel} ${ile}`;
    case "reakcja": return `${L("EL.Atut.rodzaj.reakcja")}: ${e.nazwa}`;
    case "darmowe": return `${L("EL.Atut.rodzaj.darmowe")}: ${e.nazwa || cel}`;
    case "obrazenia": return `${cel}: ${L(TYPY_OBRAZEN[e.typ] ?? "")}`;
    case "celowanie": return e.cel === "precyzja" ? cel : `${cel} ${ile}`;
    case "hartPrzeciwnika": return F("EL.Efekt.hart", { ile: e.wartosc, cel });
    case "kosztRozwoju": {
      // Koszt rozwoju: „Krzepa: +5 PD za poziom”, „Intuicja: 5 PD × nowy poziom”, „Nauka nowej umiejętności: +5 PD”,
      // „Darmowy poziom umiejętności: Broń Ciężka”.
      if (e.cel === "darmowyPoziom") return `${cel}: ${L(GRUPY_DARMOWEGO_POZIOMU[e.umiejetnosc] ? `EL.Rozwoj.grupaDarmowego.${e.umiejetnosc}` : UMIEJETNOSCI[e.umiejetnosc]?.etykieta ?? "")}`;
      const czesci = [];
      if (e.mnoznik > 0) czesci.push(F("EL.Efekt.kosztMnoznik", { mnoznik: e.mnoznik }));
      if (e.wartosc) czesci.push(F(e.cel === "nowaUmiejetnosc" ? "EL.Efekt.kosztNowej" : "EL.Efekt.koszt", { ile: `${e.wartosc < 0 ? "−" : "+"}${Math.abs(e.wartosc)}` }));
      return `${cel}: ${czesci.join(", ")}`;
    }
    case "stan": return F("EL.Efekt.stan", { stan: e.wartosc > 1 ? `${cel} ${e.wartosc}` : cel });
    case "zamiastZbroi": return F("EL.Efekt.zamiastZbroi", { cel, ile: `${Math.abs(e.wartosc)}${razy}` });
    case "zamiana": return `${cel}: ${L(ATRYBUTY[e.atrybut]?.etykieta ?? "")}`;
    // Ciemność: „Bez kary za Ciemność” albo „Mniejsza kara za Ciemność (o tyle) 1”.
    case "ciemnosc": return e.cel === "bezKary" ? cel : `${cel} ${Math.abs(e.wartosc)}`;
    // Inkantacja: „Bez Koncentracji”, „Darmowe Wzmocnienia 2”, „Niższy poziom zaklęcia 1”.
    case "inkantacja": return e.cel === "bezKoncentracji" ? cel : `${cel} ${Math.abs(e.wartosc)}${razy}`;
    // Akcje Okna: „Okno: Polowanie”, „Okno: Darmowe sukcesy w Alchemii 1”.
    case "okno": return `${L("EL.Atut.rodzaj.okno")}: ${cel}${e.cel === "sukcesAlchemii" ? ` ${Math.abs(e.wartosc)}` : ""}`;
    default: return `${L(`EL.Atut.rodzaj.${e.rodzaj}`)}: ${cel} ${ile}`;
  }
}

/** Lista efektów słowami (karta postaci i czat). Premia zależna od liczby dostaje dopisek „za: …”. */
export const opisEfektow = (efekty = []) => efekty
  .map(e => e.zaKazde ? `${opisEfektu(e)} ${F(e.coIle > 1 ? "EL.Efekt.zaKazdeIle" : "EL.Efekt.zaKazde", { co: e.zaKazde, coIle: e.coIle })}` : opisEfektu(e)).join(", ");

const opisTur = tury => tury > 0 ? F("EL.Efekt.ileTur", { ile: tury }) : L("EL.Efekt.bezLimitu");

/**
 * Czas efektu słowami: „tury: 2” albo „tury: 1 (do początku tury postaci Ilinar)”. `kto`: imię tego, kto użył;
 * bez niego (albo gdy liczy cel) sama liczba tur.
 */
export function opisCzasu({ tury, koniec = "turaCelu" }, kto = "") {
  const ile = opisTur(tury);
  if (!(tury > 0) || koniec === "turaCelu" || !kto) return ile;
  return `${ile} (${F(`EL.Efekt.koniecKto.${koniec}`, { nazwa: kto })})`;
}

/** Czas efektu na karcie postaci: imię tego, kto użył, tylko gdy to on liczy tury (jest w walce albo walki nie ma). */
export function opisCzasuEfektu(system) {
  const walka = game.combats.find(c => c.started && c.combatants.some(x => x.actor?.uuid === system.uzywajacy));
  const liczy = !game.combats.some(c => c.started) || (walka && ktoOdlicza(system, uczestnicyWalki(walka)).kto !== "cel");
  return opisCzasu(system, liczy ? nazwaAktora(system.uzywajacy) : "");
}

/**
 * Dane przycisków „Nałóż” dla zaklęcia, okrzyku, receptury, atutu, zdolności albo broni: co nałożyć i na kogo (cele zaznaczone
 * w chwili użycia). Null, gdy przedmiot niczego nie nakłada.
 * `naPoziom` liczy się z pul atrybutów używającego albo z jego Parowania i Zasłony (config.WARTOSCI_UZYWAJACEGO).
 * `liczy`: uuid postaci, której tura odlicza efekt. Przy `turaBiezaca` zostaje puste, bo tę postać (tę, która ma turę)
 * ustala dopiero kliknięcie „Nałóż” (koniecWChwiliNalozenia). Skrypt postaci może zmienić koniec efektu zdolności
 * (Mistrzowska Obrona).
 * `razy`: ile razy rośnie część z `rosnie`, zapisane przy rzucie (Wzmocnienia słowa, z sukcesów Wiary, przebicia
 * Pieśni); wypełnia pole „Ile razy”, które człowiek może poprawić. `obrazenia`: obrażenia i leczenie przy nałożeniu.
 * @param {Actor} aktor
 * @param {Item} item
 * @param {{razy?: number|null}} [o]
 */
export function daneNakladania(aktor, item, { razy = null } = {}) {
  const czasowy = item?.system?.czasowy;
  // Receptura dolicza celowi swoje Zatrucie jako obrażenia typu Zatrucie, więc „Nałóż” ma też receptura bez innych efektów.
  const zatrucie = item?.type === "receptura" ? zatrucieReceptury(item.system, aktor.system?.atuty ?? []) : 0;
  // Źródło, które działa na początku tury przez efekt na postaci (Mdłości, Śluz Damokosza): „Nałóż” zostawia wpis
  // efektu także bez stanów i efektów, bo karta w czacie go szuka (walka/obszary-skutki.mjs).
  const znacznik = dzialaPrzezEfekt(item?.system?.skutkiObszaru);
  if (!maCzasowy(czasowy) && !(zatrucie > 0) && !znacznik) return null;
  const zeSkryptu = item.type === "zdolnosc" ? koniecZeSkryptow(aktor.system?.skrypty ?? [], item.name) : null;
  const koniec = zeSkryptu ?? czasowy?.koniec ?? "turaCelu";
  const liczy = koniec === "turaBiezaca" ? "" : aktor.uuid;
  const pule = { ...puleAtrybutow(aktor.system), ...wartosciUzywajacego(aktor.system) };
  return {
    nazwa: czasowy?.nazwa || item.name, img: item.img, klucz: item.uuid, aktor: aktor.uuid, zrodlo: `${aktor.name}: ${item.name}`,
    // Sam znacznik (bez pola „czasowy” w treści) trwa do zdjęcia: domyślna 1 tura ze schematu by go od razu zdjęła.
    tury: maCzasowy(czasowy) ? czasowy?.tury ?? 0 : 0, koniec, liczy, coIle: czasowy?.coIle ?? 1, efekty: efektyRzucajacego(foundry.utils.deepClone(czasowy?.efekty ?? []), pule),
    stany: foundry.utils.deepClone(czasowy?.stany ?? []),
    obrazenia: [...foundry.utils.deepClone(czasowy?.obrazenia ?? []),
      ...(zatrucie > 0 ? [{ typ: "zatrucie", wartosc: zatrucie, nieuniknione: false, rosnie: false }] : [])], ...(Number.isInteger(razy) ? { razy: Math.max(0, razy) } : {}),
    ...(item.type === "bron" ? { bron: true, prog: item.system.progEfektu } : {}),
    // Źródło ze skutkami na początku tury (skutkiObszaru: poczatekTuryEfektu i podobne): wpis zostaje jako znacznik.
    ...(znacznik ? { znacznik: true } : {}),
    // Receptura: rodzaj (Alchemiczna Skóra liczy efekty, które aktywowały tatuaż) i Tatuaże Mazari używającego (aktywacja
    // przy nałożeniu, Nowy Tatuaż: mniej Zatrucia na sobie; rules/tatuaze.mjs).
    ...(item.type === "receptura" ? daneTatuazy(aktor, item) : {}),
    // Jednorazowy znacznik, powtórne „Nałóż” i efekt bez liczb (rules/znaczniki.mjs).
    ...(czasowy?.jednorazowy ? { jednorazowy: czasowy.jednorazowy } : {}), ...(czasowy?.wielokrotny ? { wielokrotny: true } : {}),
    ...(czasowy?.znacznik ? { znacznik: true } : {}),
    // Wezwanie rzucającego ze Świętym Pasterzem albo Podwójnym Błogosławieństwem: postać z jego Łaską ma „Ile razy” + 1.
    ...daneLaski(aktor, item),
    cele: [...game.user.targets].filter(t => t.actor).map(t => ({ aktor: t.actor.uuid, nazwa: t.name }))
  };
}

/** Zdolności, które dają postaci z Łaską rzucającego darmowe Wzmocnienie Wezwania (Kapelan 10, Żerca 6). */
const ZDOLNOSCI_LASKI = ["Święty Pasterz", "Podwójnie Błogosławiony"].map(normalizuj);
const NAZWA_LASKI = normalizuj("Łaska");

/**
 * Łaska przy Wezwaniu: uuid przedmiotów „Łaska” rzucającego (klucz efektu Łaski na celu), gdy ma Świętego Pasterza
 * albo Podwójne Błogosławieństwo i Wezwanie rośnie z Wzmocnieniami. Puste, gdy to nie ten przypadek.
 */
function daneLaski(aktor, item) {
  if (item?.type !== "modlitwa" || !czyWezwanie(item.system?.rodzajModlitwy)) return {};
  const items = [...(aktor.items ?? [])];
  if (!items.some(i => ["zdolnosc", "cecha"].includes(i.type) && ZDOLNOSCI_LASKI.includes(normalizuj(i.name)))) return {};
  const laski = items.filter(i => i.type === "zdolnosc" && normalizuj(i.name) === NAZWA_LASKI).map(i => i.uuid);
  return laski.length ? { laska: laski } : {};
}

/** Czy cel ma Łaskę rzucającego (efekt nałożony z jego zdolności „Łaska”). */
const celZLaska = (d, cel) => !!(d.laska?.length && cel && maLaske(d.laska, fromUuidSync(cel, { strict: false })?.items ?? []));

/** Rodzaj receptury i Tatuaże Mazari używającego dla „Nałóż” (puste, gdy postać tatuaży nie ma). */
function daneTatuazy(aktor, item) {
  const tatuaze = tatuazePostaci(aktor.items ?? []);
  return { rodzajPreparatu: item.system.rodzaj ?? "",
    ...(tatuaze.length ? { tatuaze, zatrucieTatuazu: mniejZatruciaTatuazu(aktor.system?.atuty ?? []) } : {}) };
}

/** Nakładany stan słowami. Krwawienie ma poziom i czas, inne stany sam poziom (przy 1 pominięty). */
function opisStanu({ stan, poziom, tury }) {
  const nazwa = L(`EL.Stan.${stan}.nazwa`);
  if (stan !== "krwawienie") return poziom > 1 ? `${nazwa} (${poziom})` : nazwa;
  const k = daneKrwawienia({ poziom, tury });
  return `${nazwa} (${k.poziom}), ${opisTur(k.tury)}`;
}

/** Lista stanów słowami (karta postaci i czat). */
export const opisStanow = (stany = []) => stany.map(opisStanu).join(", ");

const krwawi = s => s.stan === "krwawienie";
/** Stany, które trwają tyle co efekt. Krwawienie ma własny czas. */
const stanyZEfektem = d => d.stany.filter(s => !krwawi(s) && s.stan in STANY);

/** Obrażenia i leczenie efektu słowami: „2 Obuchowe, 3 Fizyczne (nieuniknione), Leczenie 2”. */
function opisObrazen(lista = []) {
  return (lista ?? []).filter(o => o.wartosc > 0 || o.rosnie).map(o => {
    if (o.typ === "leczenie") return F("EL.Efekt.leczenieOpis", { ile: o.wartosc });
    const tekst = `${o.wartosc} ${L(TYPY_OBRAZEN[o.typ] ?? o.typ)}`;
    return o.nieuniknione ? `${tekst} (${L("EL.Efekt.nieuniknione")})` : tekst;
  }).join(", ");
}

/** Co nakłada przedmiot, słowami: obrażenia, efekty i stany ze wspólnym czasem, potem Krwawienia. */
function opisNakladania(d, krwawienia = d.stany.filter(krwawi)) {
  const obrazenia = opisObrazen(d.obrazenia);
  const wspolne = [opisEfektow(d.efekty), opisStanow(stanyZEfektem(d))].filter(Boolean);
  // Przed kliknięciem „Nałóż” nie wiadomo, czyja tura odliczy `turaBiezaca`: opis mówi „na koniec bieżącej tury”.
  let czas = d.koniec === "turaBiezaca" && !d.liczy && d.tury > 0 ? `${opisTur(d.tury)} (${L("EL.Efekt.koniecOpcja.turaBiezaca")})`
    : opisCzasu(d, nazwaAktora(d.liczy || d.aktor));
  // Bez limitu tur: stany mówią, jak się kończą (same stany: zamiast „bez limitu tur”).
  const konce = d.tury > 0 ? "" : opisKoncowBezCzasu(d);
  if (konce) czas = d.efekty?.length ? `${czas}; ${konce}` : konce;
  return [obrazenia, wspolne.length ? [...wspolne, czas].join(", ") : "", ...krwawienia.map(opisStanu)].filter(Boolean).join("; ");
}

/**
 * Jak kończą się stany efektu bez limitu tur (odpowiedzi graczy, gracze 9, docs/ODPOWIEDZI-GRACZY.md): „do Wyzwolenia”
 * albo „dopóki postać go nie usunie”; Unieruchomienie podaje też Siłę (bez niej w źródle: Siła używającego; „przebicia”:
 * Przebicia ataku na ten cel, `d.przebicie` z przeliczDlaCelu).
 * Jeden stan bez innych efektów: sam opis końca, kilka: „Stan: koniec” po średnikach.
 */
function opisKoncowBezCzasu(d) {
  const stany = stanyZEfektem(d);
  const sila = silaPostaci(d.aktor);
  const wpisy = stany.map(s => ({ s, koniec: opisKoncaStanu(s.stan, { silaUnieruchomienia: s.silaUnieruchomienia ?? "", przebicie: d.przebicie ?? null, silaAtakujacego: sila }) }))
    .filter(w => w.koniec);
  if (stany.length === 1 && !d.efekty?.length) return wpisy[0]?.koniec ?? "";
  return wpisy.map(w => `${L(`EL.Stan.${w.s.stan}.nazwa`)}: ${w.koniec}`).join("; ");
}

/**
 * Koniec efektu i postać, która go odlicza, w chwili kliknięcia „Nałóż”: `turaBiezaca` liczy postać, która ma teraz turę
 * w walce używającego (gdy nikt nie ma tury albo walki nie ma: sam używający). Starsze wiadomości mają `liczy` już ustalone.
 */
function koniecWChwiliNalozenia(d) {
  if (d.koniec !== "turaBiezaca" || d.liczy) return d;
  const walka = game.combats?.find(c => c.started && c.combatants.some(x => x.actor?.uuid === d.aktor));
  return { ...d, ...koniecPrzyUzyciu("turaBiezaca", d.aktor ?? "", walka?.combatant?.actor?.uuid ?? "") };
}

/** Imię aktora z uuid (pusty tekst, gdy go już nie ma). */
const nazwaAktora = uuid => (uuid && fromUuidSync(uuid, { strict: false })?.name) || "";

const daneZWiadomosci = message =>
  listaNakladania(message?.getFlag(SYSTEM_ID, "karta")?.nakladanie ?? message?.getFlag(SYSTEM_ID, "nakladanie"));

/** Czy po przeliczeniu nie zostało nic do nałożenia (efekty, stany, obrażenia i leczenie). */
const pustyEfekt = d => !d.efekty?.length && !d.stany?.length && !obrazeniaNakladane(d.obrazenia).obrazenia.length && !obrazeniaNakladane(d.obrazenia).leczenie
  && !bezEfektow(d);
/** Efekt, który działa bez liczb: znacznik (Łaska, Szepty) albo jednorazowy znacznik testu lub obrony. */
const bezEfektow = d => !!(d.znacznik || d.jednorazowy === "test" || d.jednorazowy === "obrona");

/**
 * Efekt dla jednego celu po przeliczeniu rosnącej części według aktualnej karty (Zaliczenia, Wzmocnienia, przebicia).
 * `reczny`: karta nie mówi ile razy, więc liczy się liczba podana przez człowieka (`reczne`, bez niej 1).
 * `znany`: liczbę zna karta albo ramka (razyZnane), więc efekt może nałożyć się sam.
 * `klucz`: zapis „już nałożono”, ze znanym mnożnikiem, żeby mocniejszy wynik dało się nałożyć jeszcze raz.
 * @returns {{dane: object, razy: number|null, reczny: boolean, znany: boolean, klucz: string, pusty: boolean}}
 */
function przeliczDlaCelu(message, d, nr, cel, reczne = null) {
  // Unieruchomienie o Sile równej Przebiciom: opis końca stanu podaje Przebicia ataku na ten cel.
  const silaZPrzebic = stanyZEfektem(d).some(s => s.silaUnieruchomienia === "przebicia");
  if (!rosnie(d)) {
    const dane = silaZPrzebic ? { ...d, przebicie: przebicieCelu(message, cel) } : d;
    return { dane, razy: null, reczny: false, znany: true, klucz: kluczNalozenia(cel, nr), pusty: pustyEfekt(d) };
  }
  const karta = message?.getFlag(SYSTEM_ID, "karta") ?? null;
  const ocena = karta ? ocenKarte(karta) : null;
  let przebicie = null;
  const celAtaku = karta?.atak?.cele.find(c => c.aktor === cel);
  if (celAtaku) {
    const wynik = wynikCelu(karta, celAtaku, ocena);
    if (wynik) przebicie = wynik.trafienie ? wynik.przebicie : 0;
  }
  // Okrzyk „przebicia”: przebicia celu sporu (przewaga wygranego sporu).
  if (karta?.okrzyk?.przebicia) przebicie = przebicieSporuOkrzyku(karta, cel, ocena?.sukcesy ?? 0);
  const zKarty = ileRazy(karta, { sukcesy: ocena?.sukcesy ?? 0, przebicie, coIle: d.coIle }, d);
  // Liczba zapisana w ramce (`razy`) wypełnia pole „Ile razy”, ale człowiek może ją poprawić.
  const { razy: razyBez, reczny } = razyDlaCelu({ zKarty, ramka: d, reczne });
  // Łaska rzucającego na celu: jedno darmowe Wzmocnienie Wezwania (Święty Pasterz, Podwójnie Błogosławiony).
  const razy = celZLaska(d, cel) ? razyBez + 1 : razyBez;
  const pomnozony = pomnozEfekt(d, razy, STANY);
  // Bez karty ataku (reakcja Unieruchomienie, np. Gryfa) liczba wpisana w polu „Ile razy” to Przebicia.
  const dane = silaZPrzebic ? { ...pomnozony, przebicie: przebicie ?? razy } : pomnozony;
  const znany = razyZnane({ reczny }, d);
  return { dane, razy, reczny, znany, klucz: kluczNalozenia(cel, nr, znany ? razy : null), pusty: pustyEfekt(dane) };
}

/** Przebicia ataku z karty na cel (0 przy chybieniu, null bez karty ataku albo bez tego celu). */
function przebicieCelu(message, cel) {
  const karta = message?.getFlag(SYSTEM_ID, "karta");
  const celAtaku = karta?.atak?.cele.find(c => c.aktor === cel);
  if (!celAtaku) return null;
  const wynik = wynikCelu(karta, celAtaku, ocenKarte(karta));
  return wynik ? (wynik.trafienie ? wynik.przebicie : 0) : null;
}

/**
 * Czy efekt jest już na celu z wynikiem co najmniej takim jak teraz. Słabszy wynik po mocniejszym nie zastępuje
 * mocniejszego, a zapis bez mnożnika (bez części rosnącej, liczba wpisana ręcznie) wystarcza zawsze.
 */
const zrobioneNa = (nalozono, p, cel, nr) => nalozonoCoNajmniej(nalozono, cel, nr, p.znany ? p.razy : null);

/**
 * Prośby idą po kolei, a jedna wiadomość nakłada efekt na dany cel tylko raz (dwuklik nie podwaja stanów).
 * `wykonane`: zapisy „już nałożono” zrobione tutaj, zanim zdążyły trafić do wiadomości (zapisuje je MG przez socket).
 */
let kolejka = Promise.resolve();
const wykonane = new Map();
/** `nadawca`: id użytkownika, który kliknął (prawo do nałożenia: MG, używający albo właściciel celu). */
function naloz(dane, nadawca) {
  const praca = kolejka.then(async () => {
    const message = game.messages.get(dane.wiadomosc);
    const nr = dane.nr ?? 0;
    const d = daneZWiadomosci(message)[nr];
    if (!d || !zAtakuSpelniony(d)) return;
    // Samoczynne nakładanie: efekt cofnięty prawym klikiem nie wraca (sprawdzone tuż przed nałożeniem, w kolejce).
    if (dane.samo && cofnietoSamo(message, kluczNalozenia(dane.cel, nr))) return;
    // Dane efektu są we flagach wiadomości: liczą się tylko wiadomości MG albo właściciela używającego (albo celu).
    if (!autorWiarygodny(message, d.aktor, dane.cel)) return;
    const p0 = przeliczDlaCelu(message, d, nr, dane.cel, dane.razy);
    const nalozono = [...(message.getFlag(SYSTEM_ID, "nalozono") ?? []), ...(wykonane.get(message.id) ?? [])];
    // Efekt wielokrotny (Wybuch, Igły, odbicia Błyskawicy): każde kliknięcie to kolejne nałożenie z własnym zapisem.
    const p = d.wielokrotny ? { ...p0, klucz: kluczPowtorzenia(nalozono, kluczNalozenia(dane.cel, nr)) } : p0;
    if (p.pusty || (!d.wielokrotny && zrobioneNa(nalozono, p, dane.cel, nr))) return;
    // Samoczynnie efekt wielokrotny nakłada się tylko pierwszy raz; kolejne nałożenia to kliknięcia.
    if (d.wielokrotny && dane.samo && ilePowtorzen(nalozono, kluczNalozenia(dane.cel, nr))) return;
    // Bez MG w grze gracz nakłada u siebie i nie zmieni cudzego celu: przycisk zostaje.
    if (!uprawniony(nadawca, d.aktor, dane.cel) || !wykonawcaMoze(dane.cel)) return;
    if (await nalozNaAktora(message, { ...dane, nr }, p, !d.wielokrotny && juzNalozono(nalozono, dane.cel, nr), nadawca)) {
      wykonane.set(message.id, [...(wykonane.get(message.id) ?? []), p.klucz]);
    }
  });
  kolejka = praca.catch(() => {});
  return praca;
}

/**
 * Nałóż efekt z wiadomości na aktora. Działa u aktywnego MG (kolejka zastosowań), a bez MG w grze u klikającego.
 * `ponownie`: ten efekt z tej wiadomości już trafił na cel (słabszy wynik), więc wpis się wymienia, a Krwawienia,
 * które się sumują, drugi raz nie dochodzą.
 */
async function nalozNaAktora(message, { cel, nr, samo = false }, { dane, klucz: kluczWiadomosci, razy = null }, ponownie = false, nadawca = game.user.id) {
  const d0 = koniecWChwiliNalozenia(dane);
  const aktor = await fromUuid(cel);
  if (!aktor?.system?.zdrowie) return false;
  // Tatuaże Mazari używającego, które aktywuje ta receptura na tym celu (rules/tatuaze.mjs); na sobie Nowy Tatuaż
  // zmniejsza Zatrucie z preparatu.
  const tatuaze = d0.tatuaze?.length && !ponownie ? aktywowaneTatuaze(d0.tatuaze, { rodzaj: d0.rodzajPreparatu, naSobie: cel === d0.aktor }) : [];
  const d = tatuaze.length && cel === d0.aktor && d0.zatrucieTatuazu > 0
    ? { ...d0, obrazenia: obrazeniaPoTatuazu(d0.obrazenia, d0.zatrucieTatuazu) } : d0;
  // Zapis zmian celu (efekt, stany, Krwawienia, obrażenia i leczenie) do cofnięcia prawym klikiem (czat/cofanie.mjs).
  const { zmiany, wynik: nalozony } = await aktor.zapiszZmiany(() => nalozZmiany(message, aktor, d, { samo, ponownie }));
  if (!nalozony) return false;
  await zapiszZastosowanie(message, { klucz: `efekt:${kluczWiadomosci}`, rodzaj: "efekt", kto: nadawca, aktor, zmiany,
    dane: { cel, nr, klucz: kluczWiadomosci }, opis: F("EL.Karta.stanNalozony", { stan: d.nazwa }) });
  await wykonaj("nalozono", { wiadomosc: message.id, klucz: kluczWiadomosci }, message.isOwner);
  // Nieustająca Radość (Mnich 10): Emanacja wpłynęła na sojusznika, więc rzucający odzyskuje 2 punkty Mocy.
  if (!ponownie) await nieustajacaRadosc(d, aktor);
  // Trucizna z broni (walka/trucizny.mjs): dawki ubywają raz, przy pierwszym nałożeniu na ten cel z tej karty.
  if ((d.trucizna || d.wstrzas) && !ponownie) await poNalozeniuTrucizny(d, aktor, razy);
  // Aktywacja tatuażu w pamięci walki używającego (Wyostrzone Zmysły: jak Przygotowanie).
  if (tatuaze.length && d.aktor) {
    const uzywajacy = await fromUuid(d.aktor);
    if (uzywajacy) await wykonaj("zapiszZdarzenia", { aktor: d.aktor, zdarzenia: zdarzeniaTatuazy(tatuaze) }, uzywajacy.isOwner);
  }
  return true;
}

const NIEUSTAJACA_RADOSC = normalizuj("Nieustająca Radość");

/** Nastawienie żetonu aktora na bieżącej scenie (albo z prototypu). */
function nastawienie(aktor) {
  const zeton = aktor?.getActiveTokens?.()?.[0]?.document ?? aktor?.token ?? null;
  return zeton?.disposition ?? aktor?.prototypeToken?.disposition ?? null;
}

/**
 * Nieustająca Radość: efekt Emanacji rzucającego z tą zdolnością trafił innego sojusznika (to samo nastawienie żetonu),
 * więc wraca mu 2 punkty Mocy emocji tej Emanacji (przy złożonej pierwszego składnika). Prośba idzie do właściciela
 * rzucającego albo MG (walka/emocje.mjs → dodajMocZdarzenia).
 */
async function nieustajacaRadosc(d, cel) {
  if (!d.aktor || d.aktor === cel.uuid) return;
  const item = fromUuidSync(d.klucz, { strict: false });
  if (item?.type !== "emanacja") return;
  const rzucajacy = fromUuidSync(d.aktor, { strict: false });
  if (!rzucajacy?.items?.some(i => ["zdolnosc", "cecha"].includes(i.type) && normalizuj(i.name) === NIEUSTAJACA_RADOSC)) return;
  if (relacjaZetonow(nastawienie(rzucajacy), nastawienie(cel)) !== "sojusznik") return;
  const emocja = emocjaOdzyskana(item.system.emocja, EMOCJE[item.system.emocja]?.z ?? []);
  if (!emocja) return;
  await wykonaj("dodajMoc", { aktor: d.aktor, emocja, ile: MOC_NIEUSTAJACEJ_RADOSCI, zrodlo: L("EL.Znacznik.nieustajacaRadosc") }, rzucajacy.isOwner);
}

/** Zmiany na celu przy nałożeniu efektu. Zwraca, czy coś nałożono (Krwawienie ponad limit się nie liczy). */
async function nalozZmiany(message, aktor, d, { samo, ponownie }) {
  // Ten sam efekt drugi raz (z innej wiadomości): liczy się od nowa, a stany z poziomami, które znikają same
  // (Odsłonięcie z drugiego „Tam!”), dodają poziom do starego (rules/efekty-czasowe.mjs → stanyPoNalozeniu).
  // Ponowne nałożenie z tej samej wiadomości (mocniejszy wynik) tylko wymienia wpis.
  const stareEfekty = aktor.items.filter(i => i.type === "efekt" && i.system.klucz === d.klucz);
  const stany = stanyPoNalozeniu(stanyZEfektem(d).map(({ stan, poziom }) => ({ stan, poziom })),
    ponownie ? [] : stareEfekty.map(i => i.system), STANY);
  // Znacznik (Łaska, Szepty, źródło kart na początku tury) i jednorazowy znacznik: wpis efektu bez stanów i efektów.
  const maWpis = d.efekty.length > 0 || stany.length > 0 || bezEfektow(d);
  if (maWpis) {
    // Nałożony w turze tego aktora: ta tura się nie liczy (gdy liczy cel).
    const swiezy = d.tury > 0 && game.combats.some(c => c.started && c.combatant?.actor?.uuid === aktor.uuid);
    const system = {
      efekty: d.efekty, stany, tury: d.tury, swiezy, zrodlo: d.zrodlo, klucz: d.klucz, aktywna: true,
      // Wiadomość sprzed pola „koniec”: wartość z przedmiotu, który nakłada efekt.
      // `liczy`: postać, której tura odlicza efekt (reakcja w cudzej turze: ta, która miała turę).
      koniec: d.koniec ?? fromUuidSync(d.klucz, { strict: false })?.system?.czasowy?.koniec ?? "turaCelu", uzywajacy: d.liczy || d.aktor || "",
      jednorazowy: d.jednorazowy ?? ""
    };
    const stare = stareEfekty.map(i => i.id);
    if (stare.length) await aktor.deleteEmbeddedDocuments("Item", stare);
    // Rodzaj receptury: Alchemiczna Skóra liczy tatuaże, które ten efekt aktywował (data/actor.mjs).
    await aktor.createEmbeddedDocuments("Item", [{ name: d.nazwa, type: "efekt", img: d.img || IKONY_PRZEDMIOTOW.efekt, system,
      ...(d.rodzajPreparatu ? { flags: { [SYSTEM_ID]: { rodzajPreparatu: d.rodzajPreparatu } } } : {}) }]);
  }
  // Czwarte Krwawienie się nie nakłada, więc nie trafia do opisu; gdy nic nie weszło, przycisk zostaje.
  const krwawienia = [];
  if (!ponownie) for (const s of d.stany.filter(krwawi)) if (await aktor.nalozKrwawienie(s)) krwawienia.push(s);
  // Obrażenia i leczenie (zaklęcia): od razu, bez wpisu na postaci. Przy ponownym nałożeniu mocniejszego wyniku
  // drugi raz nie dochodzą, tak jak Krwawienia.
  const zadane = ponownie ? false : await zadajObrazeniaEfektu(aktor, d);
  if (!maWpis && !krwawienia.length && !zadane && !ponownie) return false;
  if (maWpis || krwawienia.length) {
    const e = foundry.utils.escapeHTML;
    // Obrażenia mają własny komunikat (aktor.zadajObrazenia, Magiczne Leczenie).
    await naCzat(F("EL.Efekt.czat", { nazwa: e(aktor.name), efekt: e(d.nazwa), opis: e(opisNakladania({ ...d, obrazenia: [] }, krwawienia)) }),
      // Samoczynnie po rzucie ukrytym: komunikat widzą tylko ci, którzy widzą rzut.
      { aktor, whisper: samo && message.whisper.length ? [...message.whisper] : null });
    if (!ponownie) {
      await zapiszSojusznikaOkrzyku(d, aktor);
      // Zagubienie, Rozbrojenie, Dorżnięcie (walka/okrzyki.mjs): w zapisie zmian celu, więc cofają się razem z efektem.
      await poNalozeniuOkrzyku(d, aktor);
    }
  }
  return true;
}

/**
 * Obrażenia i leczenie z efektu nakładanego (pole `czasowy.obrazenia`). Obrażenia przechodzą przez Pancerz, Odporność
 * i ochronę z atutów celu (rules/obrazenia.mjs → policzObrazenia), chyba że są nieuniknione; potem aktor.zadajObrazenia.
 * Leczenie dolicza się do Magicznego Leczenia (rules/magia.mjs → leczenieMagiczne) i nie leczy ponad jego limit.
 * @returns {Promise<boolean>} czy coś zadano albo wyleczono (albo choć próbowano: limit leczenia też jest wynikiem)
 */
export async function zadajObrazeniaEfektu(aktor, d) {
  const { obrazenia, leczenie } = obrazeniaNakladane(d.obrazenia);
  if (!obrazenia.length && !leczenie) return false;
  const s = aktor.system;
  if (obrazenia.length) {
    const wspolne = { pancerz: s.pancerz?.wartosc ?? 0, odpornosc: s.odpornosc?.wartosc ?? 0, oszolomiony: aktor.maStan?.("oszolomienie") ?? false,
      ochrona: ochronaZAtutow(s.atuty ?? []) };
    const lista = obrazenia.map(o => policzObrazenia({ ...wspolne, typ: o.typ, bazowe: o.wartosc, nieuniknione: o.nieuniknione }));
    await aktor.zadajObrazenia(lista, { zrodlo: d.zrodlo ?? d.nazwa });
  }
  if (leczenie) {
    const z = aktor.system.zdrowie;
    const w = leczenieMagiczne({ max: z.max, magia: z.magia, fizyczne: z.fizyczne, obuchowe: z.obuchowe }, leczenie);
    if (w.wyleczone) await aktor.update({ "system.zdrowie.fizyczne": w.fizyczne, "system.zdrowie.obuchowe": w.obuchowe, "system.zdrowie.magia": w.magia });
    const e = foundry.utils.escapeHTML;
    await naCzat(F(w.wyleczone ? "EL.Efekt.leczenieCzat" : "EL.Efekt.leczenieLimit",
      { nazwa: e(aktor.name), ile: w.wyleczone, suma: w.magia, max: z.max, zrodlo: e(d.zrodlo ?? d.nazwa) }), { aktor });
  }
  return true;
}

/**
 * Siła grupy (Dowódca): sojusznik dotknięty Okrzykiem w tej turze trafia do pamięci krzyczącego. Liczy się efekt
 * Okrzyku nałożony na kogoś innego niż krzyczący; Okrzyk przeciw Hartowi (na wrogów) się nie liczy.
 */
async function zapiszSojusznikaOkrzyku(d, cel) {
  if (!d.aktor || d.aktor === cel.uuid) return;
  const item = fromUuidSync(d.klucz, { strict: false });
  if (item?.type !== "okrzyk" || item.system?.przeciw === "hart") return;
  const krzyczacy = fromUuidSync(d.aktor, { strict: false });
  if (krzyczacy) await wykonaj("zapiszZdarzenia", { aktor: d.aktor, zdarzenia: ["sojusznikOkrzyku"] }, krzyczacy.isOwner);
}

/** Zapamiętaj na wiadomości, kto już dostał efekt (przycisk się wyłącza). */
let kolejkaOznaczen = Promise.resolve();
function oznaczNalozony({ wiadomosc, klucz }) {
  // Po kolei, żeby dwa wpisy naraz się nie nadpisały.
  const praca = kolejkaOznaczen.then(async () => {
    const message = game.messages.get(wiadomosc);
    if (message) await message.setFlag(SYSTEM_ID, "nalozono", [...new Set([...(message.getFlag(SYSTEM_ID, "nalozono") ?? []), klucz])]);
  });
  kolejkaOznaczen = praca.catch(() => {});
  return praca;
}

export function zarejestrujEfektyCzasowe() {
  zarejestrujWKolejce("nalozEfekt", naloz);
  zarejestruj("nalozono", oznaczNalozony);
  // Cofnięcie prawym klikiem (czat/cofanie.mjs): zapis „już nałożono” znika i przycisk „Nałóż” wraca.
  // Znacznik samoczynnego nakładania przed zdjęciem „już nałożono”: zmiana wiadomości uruchamia nakładanie, które musi
  // go już widzieć.
  zarejestrujRodzajCofania("efekt", async (message, { dane }) => {
    wykonane.set(message.id, (wykonane.get(message.id) ?? []).filter(k => k !== dane.klucz));
    await oznaczCofnieteSamo(message, kluczNalozenia(dane.cel, dane.nr));
    await kolejkaOznaczen;
    if (message.isOwner) await message.setFlag(SYSTEM_ID, "nalozono", (message.getFlag(SYSTEM_ID, "nalozono") ?? []).filter(k => k !== dane.klucz));
  });
  // `wykonane` czeka tylko, aż zapis trafi do wiadomości. Potem liczy się sama wiadomość, więc cofnięcie (także
  // w innej przeglądarce) nie zostawia tu zapisu, który blokowałby ponowne nałożenie.
  Hooks.on("updateChatMessage", message => {
    const lista = wykonane.get(message.id);
    if (!lista) return;
    const wWiadomosci = message.getFlag(SYSTEM_ID, "nalozono") ?? [];
    const zostaja = lista.filter(k => !wWiadomosci.includes(k));
    if (zostaja.length) wykonane.set(message.id, zostaja);
    else wykonane.delete(message.id);
  });
}

/** Nałóż efekt z czatu na cel: wykonuje aktywny MG (jedna kolejka z obrażeniami, czat/socket.mjs). */
export const nalozZCzatu = dane => wykonajUMG("nalozEfekt", dane);

/**
 * Wiadomość po obronie (Wybicie, Ropucha) z odnośnikiem `zAtaku` do karty ataku: warunek liczony z aktualnej karty,
 * więc Kość Heroizmu, która odwróciła wynik, zabiera przycisk „Nałóż”. Bez odnośnika zawsze spełniony.
 */
function zAtakuSpelniony(d) {
  if (!d.zAtaku) return true;
  const m = game.messages.get(d.zAtaku.wiadomosc);
  const karta = m && kartaZWiadomosci(m);
  const c = karta?.atak?.cele[d.zAtaku.cel];
  return warunekZAtaku(d.zAtaku.warunek, c ? wynikCelu(karta, c) : null);
}

/** Cele, na które wolno teraz nałożyć efekt, i czy test się udał. Zwykła wiadomość (bez rzutu) zawsze pozwala. */
function stanKarty(message, d) {
  const karta = message.getFlag(SYSTEM_ID, "karta");
  if (!karta) return zAtakuSpelniony(d) ? { zdany: true, cele: d.cele } : { zdany: false, cele: [] };
  const ocena = ocenKarte(karta);
  // mimoPorazki: efekt działa niezależnie od wyniku testu (rzut preparatem w miejsce spada zawsze, tylko się odchyla).
  const zdanyTest = karta.atak || d.mimoPorazki ? true : ocena.zdany;
  // Okrzyk „za każde N sukcesów” bez choćby jednego Zaliczenia: działa tylko na cele, z którymi wygrał spór
  // (sama stała część efektu), bez „Nałóż na siebie” i „na zaznaczone”.
  // Okrzyk „przebicia” liczy efekt z przebić każdego celu, więc Zaliczeń z sukcesów nie sprawdza.
  const bezZaliczen = karta.okrzyk?.wymagane > 0 && !karta.okrzyk.przebicia && !efektOkrzyku(ocena.sukcesy, karta.okrzyk.wymagane);
  const zdany = zdanyTest && !bezZaliczen;
  if (!zdanyTest) return { zdany, cele: [] };
  const spor = karta.spor?.cele.map(c => ({
    aktor: c.aktor, wygrany: !!c.odpowiedz && rozstrzygnijSpor({ inicjator: ocena.sukcesy, przeciwnik: c.odpowiedz.sukcesy }).wygrywa === "inicjator"
  }));
  const atak = karta.atak?.cele.map(c => {
    const wynik = wynikCelu(karta, c, ocena);
    // `fizyczne`: Obrażenia Fizyczne po Pancerzu ze wszystkich części ataku (trucizna działa od 1).
    return { aktor: c.aktor, trafiony: !!wynik?.trafienie, obrazenia: wynik?.obrazenia?.[0]?.wynik ?? 0,
      fizyczne: (wynik?.obrazenia ?? []).filter(o => o.typ === "fizyczne").reduce((s, o) => s + (Number(o.wynik) || 0), 0) };
  });
  return { zdany, cele: celeNakladania({ zdany, spor, sporZMenu: !!karta.spor?.zMenu, atak, prog: d.prog, kazdyCel: !!d.kazdyCel, fizyczne: !!d.fizyczne }, d.cele) };
}

/* ---------- Samoczynne nakładanie (ustawienie świata „nakladanieEfektow”) ---------- */

/** Jedna próba na wiadomość, efekt i cel: odmowa (czwarte Krwawienie) nie powtarza się przy każdej zmianie karty. */
const probowane = new Set();
function pierwszaProba(klucz) {
  if (probowane.has(klucz)) return false;
  probowane.add(klucz);
  return true;
}

/** Warunki na karcie spełnione: nałóż efekty i stany z broni na zaznaczone cele. Wykonuje tylko aktywny MG. */
async function nalozSamo(message) {
  if (!game.user.isActiveGM || game.settings.get(SYSTEM_ID, "nakladanieEfektow") !== "samo") return;
  const karta = message.getFlag(SYSTEM_ID, "karta") ? kartaZWiadomosci(message) : null;
  for (const [nr, d] of daneZWiadomosci(message).entries()) {
    // Sam opis wysłany na czat to jeszcze nie użycie (karty Arkanów i Wiary mają znacznik `uzycie`).
    if (!karta && !d.uzycie) continue;
    for (const c of stanKarty(message, d).cele) {
      // Ile razy wie tylko człowiek: efekt czeka na kliknięcie z wpisaną liczbą. Liczba zapisana przy rzucie
      // (Wzmocnienia słowa, Wiary) wystarcza (rules/efekty-czasowe.mjs → nakladaSamo).
      const p = przeliczDlaCelu(message, d, nr, c.aktor);
      if (!nakladaSamo(d, p, { karta: !!karta })) continue;
      // Efekt cofnięty prawym klikiem nie wraca sam (czat/cofanie.mjs).
      if (cofnietoSamo(message, kluczNalozenia(c.aktor, nr))) continue;
      if (pierwszaProba(`${message.id}|${p.klucz}`)) {
        await wKolejceZastosowan(() => naloz({ wiadomosc: message.id, cel: c.aktor, nr, samo: true }, game.user.id));
      }
    }
  }
  for (const [cel, c] of (karta?.atak?.cele ?? []).entries()) {
    for (const { id } of wynikCelu(karta, c)?.stany ?? []) {
      if (c.zastosowano?.[id] || cofnietoSamo(message, `bron|${cel}|${id}`)) continue;
      if (pierwszaProba(`${message.id}|bron|${cel}|${id}`)) {
        await wKolejceZastosowan(() => zadajZKarty({ wiadomosc: message.id, cel, stan: id, samo: true }, game.user.id));
      }
    }
  }
}

export function zarejestrujHookiEfektow() {
  const samo = message => nalozSamo(message).catch(err => console.error(`${SYSTEM_ID} | samoczynne nakładanie`, err));
  Hooks.on("createChatMessage", samo);
  Hooks.on("updateChatMessage", (message, zmiany) => {
    if (!foundry.utils.hasProperty(zmiany, `flags.${SYSTEM_ID}.karta`)) return;
    samo(message);
    // Wiadomości po obronie z odnośnikiem do tej karty ataku: przycisk „Nałóż” zależy od jej wyniku.
    for (const m of game.messages.contents.slice(-50)) {
      if (daneZWiadomosci(m).some(d => d.zAtaku?.wiadomosc === message.id)) ui.chat?.updateMessage?.(m);
    }
  });

  // Stany z efektu czasowego: ikony na żetonie idą za przedmiotem „efekt”. Robi to ten, kto go zmienił.
  const ikony = (item, userId) => {
    if (userId === game.user.id && item.type === "efekt" && item.parent instanceof Actor) {
      item.parent.wyrownajIkonyEfektu(item.id).catch(err => console.error(`${SYSTEM_ID} | ikony stanów`, err));
    }
  };
  Hooks.on("createItem", (item, opcje, userId) => ikony(item, userId));
  Hooks.on("updateItem", (item, zmiany, opcje, userId) => ikony(item, userId));
  Hooks.on("deleteItem", (item, opcje, userId) => ikony(item, userId));
  Hooks.on("deleteActiveEffect", (efekt, opcje, userId) => {
    const itemId = efekt.getFlag(SYSTEM_ID, "efekt");
    if (!itemId || opcje.eleoraWyrownanie || userId !== game.user.id || !(efekt.parent instanceof Actor)) return;
    for (const id of efekt.statuses) efekt.parent.usunStanEfektu(itemId, id);
  });
}

/** Hook renderChatMessageHTML: opis efektu i przyciski „Nałóż” pod kartą. */
export function podepnijNakladanie(message, html) {
  // Rzut ukryty przed tym użytkownikiem: ramka zdradziłaby efekt i wynik.
  if (!message.isContentVisible) return;
  daneZWiadomosci(message).forEach((d, nr) => ramkaNakladania(message, html, d, nr));
}

/**
 * Ramka jednego efektu: opis i przyciski. Efekt rosnący z wynikiem ma opis już przeliczony; przy ataku każdy cel ma
 * swój (inne przebicia). Gdy wynik nie mówi, ile razy, jest pole „Ile razy”, a opis zmienia się razem z nim.
 */
function ramkaNakladania(message, html, d, nr) {
  const { zdany, cele: dozwolone } = stanKarty(message, d);
  // Efekt broni: dopiero gdy któryś cel spełnia warunek (trafienie, próg obrażeń) albo gdy celu nie zaznaczono.
  if (!dozwolone.length && (!zdany || (d.bron && d.cele.length))) return;
  const wlasciciel = uuid => !!fromUuidSync(uuid, { strict: false })?.isOwner;
  const uzywa = game.user.isGM || wlasciciel(d.aktor);
  const nalozono = message.getFlag(SYSTEM_ID, "nalozono") ?? [];
  const naAtak = !!message.getFlag(SYSTEM_ID, "karta")?.atak;
  // Okrzyk „przebicia”: jak atak, każdy cel ma swoje przebicia.
  const poCelach = naAtak || !!message.getFlag(SYSTEM_ID, "karta")?.okrzyk?.przebicia;
  const rosnacy = rosnie(d);
  // Unieruchomienie o Sile równej Przebiciom: na karcie ataku opis podaje Przebicia każdego celu.
  const silaZPrzebic = naAtak && stanyZEfektem(d).some(s => s.silaUnieruchomienia === "przebicia");

  const pole = document.createElement("input");
  pole.type = "number";
  pole.min = "0";
  pole.max = "99";
  // Liczba zapisana przy rzucie (Wzmocnienia słowa) wypełnia pole; człowiek dopisuje darmowe Wzmocnienia.
  pole.value = String(Number.isInteger(d.razy) ? d.razy : 1);
  const razyZPola = () => liczbaRazy(pole.value);
  const dlaCelu = uuid => przeliczDlaCelu(message, d, nr, uuid, razyZPola());

  // Cele z niepustym efektem (0 przebić albo 0 Zaliczeń może nie zostawić nic).
  const cele = dozwolone.filter(c => !dlaCelu(c.aktor).pusty);
  // Przyciski bez celu z karty: widzą je tylko ci, którzy używają przedmiotu, ale opis widzą wszyscy.
  const bezCelu = zdany && !d.cele.length;
  // `tylkoCele`: efekt z karty skutków obszaru (walka/obszary-skutki.mjs) działa tylko na postać z karty.
  const naSiebieMozna = zdany && !d.bron && !d.tylkoCele && !dozwolone.some(c => c.aktor === d.aktor);
  // Efekt wielokrotny (odbicia Błyskawicy, kolejne drzazgi): „Nałóż na zaznaczone” także przy celach z rzutu.
  const zaznaczone = uzywa && (bezCelu || (zdany && !!d.wielokrotny && !naAtak && !d.tylkoCele));
  const naSiebie = uzywa && naSiebieMozna;
  // Opis ogólny: wynik spoza celów ataku (okrzyk, zaklęcie) albo liczba z pola.
  const ogolny = dlaCelu("");
  const maPrzycisk = c => uzywa || wlasciciel(c.aktor);
  // Pole „Ile razy” tylko dla kogoś, kto ma przycisk, którego wynik nie mówi, ile razy.
  const reczne = rosnacy && (ogolny.reczny && (zaznaczone || naSiebie) || cele.some(c => maPrzycisk(c) && dlaCelu(c.aktor).reczny));
  if (!cele.length && !bezCelu && !naSiebieMozna) return;
  if (!naAtak && ogolny.pusty && !reczne) return;

  const div = document.createElement("div");
  div.className = "eleora-nakladanie";
  const opis = document.createElement("p");
  const nazwa = document.createElement("strong");
  nazwa.textContent = d.nazwa;
  const opisTekst = document.createElement("span");
  opis.append(nazwa, opisTekst);
  const przyciski = document.createElement("div");
  przyciski.className = "przyciski";
  div.append(opis);
  if (reczne) {
    const etykieta = document.createElement("label");
    etykieta.className = "ile-razy";
    etykieta.dataset.tooltip = "EL.Efekt.ileRazyOpis";
    etykieta.append(`${L("EL.Efekt.ileRazy")} `, pole);
    div.append(etykieta);
  }
  div.append(przyciski);

  // Opisy, które zależą od liczby w polu, odświeżają się po jej zmianie.
  const odswiez = [];
  // Atak i okrzyk „przebicia”: każdy cel ma swoje przebicia, więc opis wymienia efekt każdego celu (widzą go też ci
  // bez przycisków).
  const pokazOpis = () => {
    let tekst;
    if (!rosnacy && !silaZPrzebic) tekst = opisNakladania(d);
    else if (poCelach && cele.length) tekst = cele.map(c => `${c.nazwa} (${opisNakladania(dlaCelu(c.aktor).dane)})`).join("; ");
    else tekst = opisNakladania(dlaCelu("").dane);
    opisTekst.textContent = tekst ? `: ${tekst}` : "";
  };
  odswiez.push(pokazOpis);
  pole.addEventListener("input", () => odswiez.forEach(f => f()));

  const naCel = async uuid => nalozZCzatu({ wiadomosc: message.id, cel: uuid, nr, razy: razyZPola() });
  // Wpisy zastosowań tego efektu (czat/cofanie.mjs): po nałożeniu przycisk zmienia się w napis, a prawy klik go cofa.
  const wpisy = wpisyZastosowan(message).filter(w => w.rodzaj === "efekt" && (w.dane?.nr ?? 0) === nr);
  const wpisCelu = uuid => wpisy.filter(w => w.dane?.cel === uuid).at(-1) ?? null;
  const zNapisem = new Set();
  const dodaj = (tekst, akcja, uuid = null, napisTekst = "") => {
    const b = document.createElement("button");
    b.type = "button";
    b.textContent = tekst;
    const napis = uuid ? utworzNapis(message, napisTekst, wpisCelu(uuid)?.klucz ?? "") : null;
    if (uuid) zNapisem.add(uuid);
    const zrobione = () => !!uuid && zrobioneNa(nalozono, dlaCelu(uuid), uuid, nr);
    const pokaz = () => {
      const z = zrobione();
      b.disabled = z;
      b.style.display = z ? "none" : "";
      // Efekt wielokrotny: przycisk zostaje, a napis (prawy klik cofa ostatnie) pokazuje liczbę nałożeń.
      const ile = d.wielokrotny && uuid ? ilePowtorzen(nalozono, kluczNalozenia(uuid, nr)) : 0;
      if (napis && ile) napis.textContent = `${napisTekst} (×${ile})`;
      if (napis) napis.style.display = z || ile ? "" : "none";
    };
    pokaz();
    odswiez.push(pokaz);
    b.addEventListener("click", async ev => {
      ev.preventDefault();
      b.disabled = true;
      try { await akcja(); } catch (err) { console.error(err); ui.notifications.error(err.message); } finally { b.disabled = zrobione(); }
    });
    przyciski.append(b);
    if (napis) przyciski.append(napis);
  };
  for (const c of cele) {
    if (uzywa || wlasciciel(c.aktor)) dodaj(F("EL.Efekt.nalozNa", { nazwa: c.nazwa }), () => naCel(c.aktor), c.aktor, F("EL.Efekt.nalozonoNa", { nazwa: c.nazwa }));
  }
  if (zaznaczone) {
    dodaj(L("EL.Efekt.nalozZaznaczone"), async () => {
      const wybrane = [...game.user.targets].filter(t => t.actor);
      if (!wybrane.length) return ui.notifications.warn(L("EL.Efekt.brakCelu"));
      for (const t of wybrane) await naCel(t.actor.uuid);
    });
  }
  if (naSiebie) dodaj(L("EL.Efekt.nalozNaSiebie"), () => naCel(d.aktor), d.aktor, L("EL.Efekt.nalozonoNaSiebie"));
  // Nałożone bez własnego przycisku (na zaznaczone cele, samoczynnie, z obszaru): też napis, który cofa prawy klik.
  for (const w of wpisy) {
    if (zNapisem.has(w.dane?.cel) || wpisCelu(w.dane?.cel) !== w) continue;
    przyciski.append(utworzNapis(message, F("EL.Efekt.nalozonoNa", { nazwa: w.nazwa }), w.klucz));
  }
  pokazOpis();
  (html.querySelector(".message-content") ?? html).append(div);
}

/** Aktorzy świata i niepowiązanych żetonów na scenach. */
const wszyscyAktorzy = () => [...game.actors, ...game.scenes.contents.flatMap(s => s.tokens.contents).filter(t => !t.actorLink && t.actor).map(t => t.actor)];

/** Uuid aktorów w walce (martwi też, bo zostają w inicjatywie). */
const uczestnicyWalki = walka => walka.combatants.map(c => c.actor?.uuid).filter(Boolean);

/**
 * Tura się zaczęła albo skończyła (woła aktywny MG): odlicz efekty, które liczą tę turę, zakończone usuń i napisz
 * o tym w czacie. U samego aktora liczą się efekty liczone turami celu (na końcu tury), u wszystkich uczestników
 * te, które nałożył ten aktor i które liczą jego turami (rules/efekty-czasowe.mjs, ktoOdlicza).
 * @param {Combat} walka
 * @param {Actor} aktor  ten, czyja tura się zaczęła albo skończyła
 * @param {"poczatek"|"koniec"} moment
 */
export async function odliczEfekty(walka, aktor, moment) {
  const uczestnicy = uczestnicyWalki(walka);
  const aktorzy = new Map();
  for (const c of walka.combatants) if (c.actor) aktorzy.set(c.actor.uuid, c.actor);
  // Efekt mógł trafić na postać spoza walki (sojusznik bez inicjatywy): ona też traci efekt z turą tego, kto go użył.
  for (const a of wszyscyAktorzy()) if (!aktorzy.has(a.uuid) && a.items.some(i => i.type === "efekt" && i.system.uzywajacy === aktor.uuid)) aktorzy.set(a.uuid, a);
  aktorzy.set(aktor.uuid, aktor);
  for (const posiadacz of aktorzy.values()) {
    await odliczU(posiadacz, i => {
      const { kto, moment: kiedy } = ktoOdlicza(i.system, uczestnicy);
      if (kiedy !== moment) return null;
      if (kto === "cel") return posiadacz.uuid === aktor.uuid ? i.system : null;
      // Licząc turami tego, kto użył, tura celu nie ma znaczenia.
      return kto === aktor.uuid ? { ...i.system, swiezy: false } : null;
    });
  }
}

/**
 * Odlicz efekty jednej postaci. `liczy(item)` daje dane do poTurze albo null, gdy ten efekt teraz się nie liczy.
 */
async function odliczU(aktor, liczy) {
  const minely = [], zmiany = [];
  for (const i of aktor.items) {
    if (i.type !== "efekt") continue;
    const dane = liczy(i);
    if (!dane) continue;
    const po = poTurze(dane);
    if (po === "minal") minely.push(i);
    else if (po !== "bezZmian") zmiany.push({ _id: i.id, system: po });
  }
  if (zmiany.length) await aktor.updateEmbeddedDocuments("Item", zmiany);
  if (!minely.length) return;
  const nazwy = minely.map(i => i.name).join(", ");
  await aktor.deleteEmbeddedDocuments("Item", minely.map(i => i.id));
  const e = foundry.utils.escapeHTML;
  await naCzat(F("EL.Efekt.minal", { nazwa: e(aktor.name), efekty: e(nazwy) }), { aktor });
}
