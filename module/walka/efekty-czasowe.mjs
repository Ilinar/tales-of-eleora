/**
 * Efekty czasowe w grze: przyciski „Nałóż” na karcie czatu, osobny wpis na karcie postaci (Item „efekt”)
 * i odliczanie na końcu tury postaci, która ma efekt. Zasady odliczania: rules/efekty-czasowe.mjs.
 */
import { SYSTEM_ID, ATRYBUTY, IKONY_PRZEDMIOTOW, STANY, TYPY_OBRAZEN, WARTOSCI_UZYWAJACEGO, UMIEJETNOSCI, GRUPY_DARMOWEGO_POZIOMU } from "../config.mjs";
import {
  maCzasowy, zatrucieReceptury, poTurze, ktoOdlicza, celeNakladania, efektyRzucajacego, listaNakladania, kluczNalozenia, juzNalozono, nalozonoCoNajmniej, rosnie, ileRazy, przebicieSporuOkrzyku,
  liczbaRazy, licznikPola, pomnozEfekt, warunekZAtaku, wartosciUzywajacego, koniecPrzyUzyciu, razyDlaCelu, obrazeniaNakladane, razyZnane, nakladaSamo, stanyPoNalozeniu, zdrowieSpadloDoZera,
  obrazeniaRzucajacego, obrazeniaDlaCelu
} from "../rules/efekty-czasowe.mjs";
import { policzObrazenia } from "../rules/obrazenia.mjs";
import { znajdzWpis } from "../rules/celowanie.mjs";
import { ochronaZAtutow } from "../rules/atuty.mjs";
import { leczenieMagiczne } from "../rules/magia.mjs";
import { koniecZeSkryptow, obrazeniaFizyczne } from "../rules/skrypty.mjs";
import { daneKrwawienia } from "../rules/krwawienie.mjs";
import { puleAtrybutow } from "../rules/atuty.mjs";
import { rozstrzygnijSpor } from "../rules/starcie.mjs";
import { efektOkrzyku } from "../rules/magia.mjs";
import { etykietaCelu } from "../apps/arkusz-przedmiotu.mjs";
import { naCzat } from "../czat/wiadomosci.mjs";
import { dzialaPrzezEfekt } from "../rules/obszary-skutki.mjs";
import { poNalozeniuOkrzyku, okrzykJuzDziala, maPolaczenie, polaczenie } from "./okrzyki.mjs";
import { poNalozeniuTrucizny } from "./trucizny.mjs";
import { tatuazePostaci, aktywowaneTatuaze, mniejZatruciaTatuazu, obrazeniaPoTatuazu, zdarzeniaTatuazy } from "../rules/tatuaze.mjs";
import { opisKoncaStanu, silaPostaci } from "../czat/koniec-stanu.mjs";
import { kartaZWiadomosci, ocenKarte, wynikCelu, zadajZKarty } from "../czat/karty.mjs";
import { wykonaj, zarejestruj, wykonajUMG, zarejestrujWKolejce, wKolejceZastosowan, uprawniony, autorWiarygodny, wykonawcaMoze } from "../czat/socket.mjs";
import { zapiszZastosowanie, zarejestrujRodzajCofania, wpisyZastosowan, utworzNapis, oznaczCofnieteSamo, cofnietoSamo } from "../czat/cofanie.mjs";
import { kluczPowtorzenia, ilePowtorzen, maLaske, emocjaOdzyskana, relacjaZetonow, MOC_NIEUSTAJACEJ_RADOSCI } from "../rules/znaczniki.mjs";
import { czyWezwanie } from "../rules/wiara.mjs";
import { normalizuj } from "../rules/arkana.mjs";
import { EMOCJE, MAGIA, LECZENIA, ZDEJMOWANIE, SKRYPTY_ATUTOW } from "../config.mjs";
import { inicjatywaPoObnizeniu } from "../rules/inicjatywa.mjs";
import { oknoDialogu, zeStrzalkami } from "../wyglad.mjs";
import { uuidSwiata } from "../rules/towarzysze.mjs";
import { nazwaIluzji, NIEZNANY_SPRAWCA } from "../rules/wyzwolenie.mjs";
import { nalozeniaZPol, efektObszaru } from "../rules/obszary.mjs";
import { polaPostaciZKarty, obszaryKarty, postacieWObszarze, polozonoObszar, flagaRegionu } from "./obszary.mjs";
import { OBSZARY_ZAKLEC } from "../rules/obszary-skutki.mjs";
import { czekaNaOdskok } from "../rules/odskok.mjs";
import { atakZWiadomosci, obszarZWiadomosci } from "./atak-obszarowy.mjs";
import { zapiszTrafieniaObszaru } from "./zdarzenia-magii.mjs";
import { zetonWWalce, siatkaSceny, prostokat } from "./polozenie.mjs";
import { sasiaduja } from "../rules/polozenie.mjs";
import {
  wyboryEfektu, zastosujWyborAtrybutow, wyborStanow, planZdejmowania, zastosujLeczenie, przedluzeniaZeSkryptow, trwanieEfektu, efektyKonczace,
  odpornoscNaStan, planPodnoszenia, premiaObrazenZaklec, obrazeniaZPremia, utrataKoncentracji, dodanieSily, trwaToZaklecie, premiaSasiadow, trafiaCelWyladowania, oddajePremie, zaczepienieBezZnaku, SWIETLISTY_ZNAK
} from "../rules/efekty-rodzaje.mjs";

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
    case "odpornoscNaStan": return F("EL.Efekt.odpornosc", { stan: cel });
    case "statystykaCoNajmniej": return F("EL.Efekt.coNajmniej", { cel, ile: `${Math.abs(e.wartosc)}${razy}` });
    case "bezPremii": return F("EL.Efekt.bezPremii", { cel });
    case "obrazeniaZaklec": return `${L("EL.Atut.rodzaj.obrazeniaZaklec")} ${ile}`;
    case "atakWKsztalcie": return e.cel === "linia" ? L("EL.Efekt.atakNaLinii")
      : F("EL.Efekt.atakWStozku", { metry: e.wartosc > 0 ? `${e.wartosc} m` : L("EL.Efekt.zasiegBroni") });
    case "bron": return e.cel === "nieuniknione" ? cel : `${L("EL.Atut.rodzaj.bron")}: ${cel} ${ile}`;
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
    obrazenia: [...obrazeniaZPremia(obrazeniaRzucajacego(foundry.utils.deepClone(czasowy?.obrazenia ?? []), pule), TYPY_ZAKLEC.includes(item.type) ? premiaObrazenZaklec(aktor.system?.atuty ?? []) : 0),
      ...(zatrucie > 0 ? [{ typ: "zatrucie", wartosc: zatrucie, nieuniknione: false, rosnie: false }] : [])], ...(Number.isInteger(razy) ? { razy: Math.max(0, razy) } : {}),
    // Napis przy polu z liczbą: „Liczba Wzmocnień” zamiast „Ile razy”.
    ...(licznikPola(item) ? { licznik: licznikPola(item) } : {}),
    ...(item.type === "bron" ? { bron: true, prog: item.system.progEfektu } : {}),
    // Źródło ze skutkami na początku tury (skutkiObszaru: poczatekTuryEfektu i podobne): wpis zostaje jako znacznik.
    ...(znacznik ? { znacznik: true } : {}),
    // Receptura: rodzaj (Alchemiczna Skóra liczy efekty, które aktywowały tatuaż) i Tatuaże Mazari używającego (aktywacja
    // przy nałożeniu, Nowy Tatuaż: mniej Zatrucia na sobie; rules/tatuaze.mjs).
    ...(item.type === "receptura" ? daneTatuazy(aktor, item) : {}),
    // Jednorazowy znacznik, powtórne „Nałóż” i efekt bez liczb (rules/znaczniki.mjs).
    ...(czasowy?.jednorazowy ? { jednorazowy: czasowy.jednorazowy } : {}), ...(czasowy?.wielokrotny ? { wielokrotny: true } : {}),
    ...(czasowy?.znacznik ? { znacznik: true } : {}),
    // Skrypty efektu (Litanie: chybienie dotkniętego, atak na dotkniętego): działają u celu, dopóki trwa efekt.
    ...(czasowy?.skrypty?.length ? { skrypty: [...czasowy.skrypty] } : {}),
    // Zdejmowanie stanów przy nałożeniu, trwanie do końca zaklęcia albo walki i efekt, który znika ze stanem
    // (rules/efekty-rodzaje.mjs). Skrypt postaci może przedłużyć efekt zdolności (Pomazaniec Boży, Nieustająca Łaska).
    ...(czasowy?.zdejmij?.length ? { zdejmij: foundry.utils.deepClone(czasowy.zdejmij) } : {}),
    // Podniesienie poziomów stanów celu (Przeklinający Wrogów; rules/efekty-rodzaje.mjs → planPodnoszenia).
    ...(czasowy?.podnies?.length ? { podnies: foundry.utils.deepClone(czasowy.podnies) } : {}),
    ...(czasowy?.trwaDo ? { trwaDo: czasowy.trwaDo } : {}), ...(czasowy?.trwaZeStanem ? { trwaZeStanem: czasowy.trwaZeStanem } : {}),
    ...daneTrwania(aktor, item),
    // Wezwanie rzucającego ze Świętym Pasterzem albo Podwójnym Błogosławieństwem: postać z jego Łaską ma „Ile razy” + 1.
    ...daneLaski(aktor, item),
    cele: [...game.user.targets].filter(t => t.actor).map(t => ({ aktor: t.actor.uuid, nazwa: t.name }))
  };
}

/** Rodzaje przedmiotów, które są zaklęciami (premia do obrażeń zaklęć z efektu `obrazeniaZaklec`, Animusz). */
const TYPY_ZAKLEC = ["zaklecie", "slowo", "formula", "modlitwa", "litania", "emanacja", "piesn", "ciagly"];

/** Przedłużenia efektu zdolności ze skryptów postaci (pusto, gdy ich nie ma). */
function daneTrwania(aktor, item) {
  if (item?.type !== "zdolnosc") return {};
  const przedluzenia = przedluzeniaZeSkryptow(aktor.system?.skrypty ?? [], item.name);
  return przedluzenia.length ? { przedluzenia } : {};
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
/** Czy żeton celu stoi obok żetonu używającego (Dźwięk Emocji); null bez mapy, false dla samego używającego. */
function sasiadUzywajacego(d, cel) {
  if (!d.wzmocnienieSasiadow || !d.aktor || !cel || d.aktor === cel) return null;
  const uzywajacy = fromUuidSync(d.aktor, { strict: false }), celAktor = fromUuidSync(cel, { strict: false });
  // Żetony ze sceny, na której stoją (walka postaci), nie ze sceny oglądanej przez klikającego.
  const a = uzywajacy ? zetonWWalce(uzywajacy) : null, c = celAktor ? zetonWWalce(celAktor) : null;
  if (!a || !c || a.parent !== c.parent) return null;
  const siatka = siatkaSceny(a.parent);
  return siatka ? sasiaduja(prostokat(a, siatka), prostokat(c, siatka), siatka) : null;
}

const celZLaska = (d, cel) => !!(d.laska?.length && cel && maLaske(d.laska, fromUuidSync(cel, { strict: false })?.items ?? []));

/** Rodzaj receptury i Tatuaże Mazari używającego dla „Nałóż” (puste, gdy postać tatuaży nie ma). */
function daneTatuazy(aktor, item) {
  const tatuaze = tatuazePostaci(aktor.items ?? []);
  return { rodzajPreparatu: item.system.rodzaj ?? "",
    ...(tatuaze.length ? { tatuaze, zatrucieTatuazu: mniejZatruciaTatuazu(aktor.system?.atuty ?? []) } : {}) };
}

/** Nakładany stan słowami. Krwawienie ma poziom i czas, inne stany sam poziom (przy 1 pominięty). */
function opisStanu({ stan, poziom, tury, sila = 0 }) {
  const nazwa = L(`EL.Stan.${stan}.nazwa`);
  // Unieruchomienie z zapisaną Siłą (Trudność Wyzwolenia): „Unieruchomienie (Siła 4)”.
  if (stan === "unieruchomienie" && Number(sila) > 0) return F("EL.Efekt.stanZSila", { stan: poziom > 1 ? `${nazwa} ${poziom}` : nazwa, ile: sila });
  // Przerażenie i Szał z inną Trudnością niż zwykła (zaklęcie, nieudane Wyzwolenie): „Przerażenie (Trudność 1)”.
  if (["przerazenie", "szal"].includes(stan) && Number(sila) > 0) return F("EL.Efekt.stanZTrudnoscia", { stan: nazwa, ile: sila });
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
    if (o.typ in LECZENIA) return `${L(`EL.Leczenie.${o.typ}.nazwa`)} ${o.wartosc}`;
    // Obrażenia razy poziom stanu celu i pozycja tylko przy celu z tyloma poziomami stanu (obrazeniaDlaCelu).
    const typ = L(TYPY_OBRAZEN[o.typ] ?? o.typ);
    const tekst = o.zaStanCelu ? F("EL.Efekt.zaStanCelu", { ile: o.wartosc, typ, stan: L(`EL.Stan.${o.zaStanCelu}.nazwa`) }) + (o.dodatek ? ` + ${o.dodatek}` : "")
      : `${o.wartosc} ${typ}`;
    const gdy = o.gdyStanCelu ? ` ${F("EL.Efekt.gdyStanCelu", { stan: L(`EL.Stan.${o.gdyStanCelu}.nazwa`), poziom: Math.max(1, o.gdyPoziomCelu || 0) })}` : "";
    return (o.nieuniknione ? `${tekst} (${L("EL.Efekt.nieuniknione")})` : tekst) + gdy;
  }).join(", ");
}

/** Co nakłada przedmiot, słowami: obrażenia, efekty i stany ze wspólnym czasem, potem Krwawienia. */
function opisNakladania(d, krwawienia = d.stany.filter(krwawi)) {
  if (d.wyzwolenie && d.poPorazce) return opisZmianyTrudnosci(d);
  const obrazenia = [opisObrazen(d.obrazenia), opisZdejmowania(d.zdejmij), opisPodnoszenia(d.podnies)].filter(Boolean).join("; ");
  const wspolne = [opisEfektow(d.efekty), opisStanow(stanyZEfektem(d))].filter(Boolean);
  // Przed kliknięciem „Nałóż” nie wiadomo, czyja tura odliczy `turaBiezaca`: opis mówi „na koniec bieżącej tury”.
  let czas = d.koniec === "turaBiezaca" && !d.liczy && d.tury > 0 ? `${opisTur(d.tury)} (${L("EL.Efekt.koniecOpcja.turaBiezaca")})`
    : opisCzasu(d, nazwaAktora(d.liczy || d.aktor));
  // Bez limitu tur: stany mówią, jak się kończą (same stany: zamiast „bez limitu tur”).
  const konce = d.tury > 0 ? "" : opisKoncowBezCzasu(d);
  if (konce) czas = d.efekty?.length ? `${czas}; ${konce}` : konce;
  // Do końca zaklęcia albo walki; gdy nie ma czego się trzymać, zwykły czas (rules/efekty-rodzaje.mjs → trwanieEfektu).
  const trwaDo = d.trwaDo || d.przedluzenia?.[0]?.trwaDo;
  if (trwaDo) czas = F("EL.Efekt.trwaDoCzas", { do: L(`EL.Efekt.trwaDoOpcja.${trwaDo}`), czas });
  if (d.trwaZeStanem) czas = `${czas}, ${F("EL.Efekt.trwaZeStanemCzas", { stan: L(`EL.Stan.${d.trwaZeStanem}.nazwa`) })}`;
  return [obrazenia, wspolne.length ? [...wspolne, czas].join(", ") : "", ...krwawienia.map(opisStanu)].filter(Boolean).join("; ");
}

/** Podnoszone stany słowami: „podnosi o 1: każdą Przypadłość celu”. */
function opisPodnoszenia(lista = []) {
  const czesci = (lista ?? []).filter(x => x.poziom > 0).map(x => F("EL.Podnies.pozycja", { ile: x.poziom,
    co: x.stan === "posiadane" ? L("EL.Podnies.posiadane") : L(`EL.Stan.${x.stan}.nazwa`) }));
  return czesci.length ? F("EL.Podnies.opis", { stany: czesci.join(", ") }) : "";
}

/** Nieudane Wyzwolenie słowami: „Trudność niższa o 2”, a gdy liczy się Trudność z okna: „następna próba ma Trudność 2”. */
function opisZmianyTrudnosci(d) {
  const ile = Math.abs(Number(d.zmianaSily) || 0), trudnosc = Number(d.wyzwolenie?.trudnosc) || 0;
  if (!trudnosc) return F("EL.Wyzwolenie.opis", { ile });
  return trudnosc > ile ? F("EL.Wyzwolenie.opisZOkna", { trudnosc: trudnosc - ile }) : L("EL.Wyzwolenie.opisWolny");
}

/** Zdejmowane stany słowami: „zdejmuje: Krwawienie, Zmrożenie −2, 1 wybraną Przypadłość, efekty mikstur”. */
function opisZdejmowania(lista = []) {
  const czesci = (lista ?? []).map(z => {
    const def = ZDEJMOWANIE[z.stan];
    if (def?.efekty) return L(`EL.Zdejmij.${z.stan}`);
    if (def?.wybor) return F("EL.Zdejmij.wyborIle", { ile: Math.max(1, z.poziom || 0), co: L(`EL.Zdejmij.${z.stan}`) });
    if (!(z.stan in STANY)) return "";
    const nazwa = L(`EL.Stan.${z.stan}.nazwa`);
    return z.poziom > 0 ? `${nazwa} −${z.poziom}` : nazwa;
  }).filter(Boolean);
  return czesci.length ? F("EL.Zdejmij.opis", { stany: czesci.join(", ") }) : "";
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
  const wpisy = stany.map(s => ({ s, koniec: opisKoncaStanu(s.stan, { silaUnieruchomienia: s.silaUnieruchomienia ?? "", przebicie: d.przebicie ?? null, silaAtakujacego: sila, sila: s.sila ?? 0 }) }))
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
const pustyEfekt = d => {
  // Nieudane Wyzwolenie bez sukcesów nic nie obniża, chyba że trzeba zapamiętać Trudność podaną w oknie. Nieznanej
  // Trudności nie ma od czego odjąć. Udane zawsze ma co zdjąć.
  if (d.wyzwolenie) {
    if (!d.poPorazce || d.wyzwolenie.trudnosc > 0) return false;
    return !(Number(d.zmianaSily) || 0) || (d.wyzwolenie.stan === "iluzja" && !d.wyzwolenie.wpis);
  }
  const o = obrazeniaNakladane(d.obrazenia);
  return !d.efekty?.length && !d.stany?.length && !o.obrazenia.length && !o.leczenie && !o.leczenia.length && !d.zdejmij?.length && !bezEfektow(d)
    && !(d.podnies ?? []).some(x => x.poziom > 0);
};
/** Efekt, który działa bez liczb: znacznik (Łaska, Szepty) albo jednorazowy znacznik testu lub obrony. */
// Skrypty efektu (`czasowy.skrypty`, Litanie) też zostawiają wpis na postaci: działają, dopóki trwa efekt.
const bezEfektow = d => !!(d.znacznik || d.jednorazowy === "test" || d.jednorazowy === "obrona" || d.skrypty?.length);

/**
 * Efekt dla jednego celu po przeliczeniu rosnącej części według aktualnej karty (Zaliczenia, Wzmocnienia, przebicia).
 * `reczny`: karta nie mówi ile razy, więc liczy się liczba podana przez człowieka (`reczne`, bez niej 1).
 * `znany`: liczbę zna karta albo ramka (razyZnane), więc efekt może nałożyć się sam.
 * `klucz`: zapis „już nałożono”, ze znanym mnożnikiem, żeby mocniejszy wynik dało się nałożyć jeszcze raz.
 * @returns {{dane: object, razy: number|null, reczny: boolean, znany: boolean, klucz: string, pusty: boolean}}
 */
function przeliczDlaCelu(message, d, nr, cel, reczne = null) {
  // Wyzwolenie po porażce (walka/wyzwolenie.mjs): Trudność spada o sukcesy nieudanego testu. Karta sprzed pola
  // `wyzwolenie` dotyczy Unieruchomienia: liczy się ten, kto trzyma najmocniej (sprawca null).
  if (d.zmianaSily === "sukcesy") {
    const karta = message?.getFlag(SYSTEM_ID, "karta");
    d = { ...d, wyzwolenie: d.wyzwolenie ?? { stan: "unieruchomienie", sprawca: null, wpis: "", trudnosc: 0 },
      zmianaSily: -(karta ? ocenKarte(karta).sukcesy ?? 0 : 0) };
  }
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
  // Kontrczarowanie przeciw postaci z Własnym Językiem: kara dopiero co MAGIA.arkana.wlasnyJezyk sukcesy.
  const coIle = karta?.kontrczarowanie && maSkryptCelu(cel, "wlasnyJezyk") ? MAGIA.arkana.wlasnyJezyk : d.coIle;
  const zKarty = ileRazy(karta, { sukcesy: ocena?.sukcesy ?? 0, przebicie, coIle }, d);
  // Liczba zapisana w ramce (`razy`) wypełnia pole „Ile razy”, ale człowiek może ją poprawić.
  const { razy: razyBez, reczny } = razyDlaCelu({ zKarty, ramka: d, reczne });
  // Łaska rzucającego na celu: jedno darmowe Wzmocnienie Wezwania (Święty Pasterz, Podwójnie Błogosławiony).
  // Dźwięk Emocji (Bard): postać obok rzucającego dostaje z Wyładowania jedno Wzmocnienie więcej.
  const razy = razyBez + (celZLaska(d, cel) ? 1 : 0) + premiaSasiadow(d, sasiadUzywajacego(d, cel))
    // Rozjuszenie (Oprawca): darmowe Wzmocnienia zapisane przy celu w chwili Okrzyku (walka/magia.mjs → rozjuszenie).
    + (Number(d.cele?.find(c => c.aktor === cel)?.wzmocnienia) || 0);
  const pomnozony = pomnozEfekt(d, razy, STANY);
  // Bez karty ataku (reakcja Unieruchomienie, np. Gryfa) liczba wpisana w polu „Ile razy” to Przebicia.
  const dane = silaZPrzebic ? { ...pomnozony, przebicie: przebicie ?? razy } : pomnozony;
  const znany = razyZnane({ reczny }, d);
  return { dane, razy, reczny, znany, klucz: kluczNalozenia(cel, nr, znany ? razy : null), pusty: pustyEfekt(dane) };
}

/**
 * Wybór klikającego (atrybut efektu, Przypadłości do zdjęcia; rules/efekty-rodzaje.mjs) w przeliczonym efekcie.
 * Null, gdy efekt wymaga wyboru, a prośba go nie ma.
 */
function zWyborem(p, { cel, wybor = null }) {
  const potrzeba = potrzebnyWybor(p.dane, cel);
  if (!potrzeba) return p;
  if (!wybor) return null;
  const efekty = zastosujWyborAtrybutow(p.dane.efekty, wybor.atrybuty ?? {});
  const dane = { ...p.dane, efekty, wybraneStany: Array.isArray(wybor.stany) ? wybor.stany : [] };
  return { ...p, dane, pusty: pustyEfekt(dane) };
}

/** Wiadomość dla klikającego i MG: efekt nie trafił na cel, bo przy kliknięciu nie było potrzebnego wyboru. */
async function brakWyboru(d, cel, nadawca) {
  const komu = [...new Set([nadawca, ...ChatMessage.implementation.getWhisperRecipients("GM").map(u => u.id)].filter(Boolean))];
  await naCzat(F("EL.Efekt.wyborBrak", { efekt: esc(d.nazwa), cel: esc(nazwaAktora(cel)) }), { whisper: komu });
}

/**
 * Zaczepienie w Znaku (Biali Magowie 9): zaklęcie z Alokacją Na Siebie (słowo „Na Siebie” w trwającej Inkantacji
 * rzucającego) nałożone na kogoś innego niż rzucający, kto nie ma jego Świetlistego Znaku: wiadomość dla klikającego
 * i MG (śledzi, nie blokuje). Po końcu Inkantacji system nie zna już jej słów, więc nic nie pisze.
 */
async function ostrzezenieZaczepienia(d, celUuid, nadawca) {
  if (!d.aktor || d.aktor === celUuid) return;
  const rzucajacy = fromUuidSync(d.aktor, { strict: false });
  if (!(rzucajacy?.system?.skrypty ?? []).some(x => x.skrypt === "zaczepienieWZnaku")) return;
  const cel = fromUuidSync(celUuid, { strict: false });
  const zeZnakiem = !!cel?.items?.some(i => i.type === "efekt" && normalizuj(i.name) === normalizuj(SWIETLISTY_ZNAK)
    && fromUuidSync(i.system.klucz ?? "", { strict: false })?.parent?.uuid === d.aktor);
  if (!zaczepienieBezZnaku(rzucajacy.system.magia?.inkantacja?.kroki ?? [], zeZnakiem)) return;
  const komu = [...new Set([nadawca, ...ChatMessage.implementation.getWhisperRecipients("GM").map(u => u.id)].filter(Boolean))];
  await naCzat(F("EL.Efekt.zaczepienieBezZnaku", { efekt: esc(d.nazwa), cel: esc(cel?.name ?? ""), znak: esc(SWIETLISTY_ZNAK) }), { whisper: komu });
}

/** O co trzeba zapytać przy nałożeniu na cel: wybory atrybutów i Przypadłości celu do wyboru (null: o nic). */
function potrzebnyWybor(dane, cel) {
  const atrybuty = wyboryEfektu(dane.efekty);
  const stany = dane.zdejmij?.length ? wyborStanow(dane.zdejmij, fromUuidSync(cel, { strict: false })?.stany ?? {}) : { ile: 0, dostepne: [] };
  const zeStanami = stany.ile > 0 && stany.dostepne.length > 0;
  return atrybuty.length || zeStanami ? { atrybuty, stany: zeStanami ? stany : null } : null;
}

const esc = s => foundry.utils.escapeHTML(String(s ?? ""));

/**
 * Okna wyboru przed „Nałóż” (u klikającego). `pamiec.atrybuty`: wybór atrybutów raz na kilka celów („na zaznaczone”).
 * @returns {Promise<object|null|undefined>} wybór, null przy anulowaniu, undefined, gdy nie trzeba pytać
 */
async function wyborPrzyNalozeniu(dane, cel, pamiec = {}) {
  const potrzeba = potrzebnyWybor(dane, cel);
  if (!potrzeba) return undefined;
  if (potrzeba.atrybuty.length && !pamiec.atrybuty) {
    pamiec.atrybuty = await oknoAtrybutow(dane.nazwa, potrzeba.atrybuty);
    if (!pamiec.atrybuty) return null;
  }
  let stany = [];
  if (potrzeba.stany) {
    stany = await oknoStanow(dane.nazwa, nazwaAktora(cel), potrzeba.stany);
    if (!stany) return null;
  }
  return { atrybuty: pamiec.atrybuty ?? {}, stany };
}

/** Okno wyboru atrybutów: jeden atrybut z listy albo liczba przy każdym (Wzmocniona Przemiana, Kształt Bestii). */
async function oknoAtrybutow(nazwa, wybory) {
  const pola = wybory.map((w, i) => {
    const etykieta = esc(`${L(`EL.Atut.rodzaj.${w.rodzaj}`)}${["poziomAtrybutu", "pula"].includes(w.rodzaj) ? ` ${w.wartosc < 0 ? "−" : "+"}${Math.abs(w.wartosc)}${w.rodzaj === "pula" ? " k6" : ""}` : ""}`);
    if (w.tryb === "jeden") {
      const opcje = w.atrybuty.map(a => `<option value="${a}">${esc(L(ATRYBUTY[a].etykieta))}</option>`).join("");
      return `<label>${etykieta} <select name="w${i}">${opcje}</select></label>`;
    }
    const podpowiedz = w.rodzaj === "poziomAtrybutu" ? F("EL.Efekt.wyborRozdziel", { ile: Math.abs(w.wartosc) }) : L("EL.Efekt.wyborLiczby");
    const liczby = w.atrybuty.map(a => `<label>${esc(L(ATRYBUTY[a].etykieta))} <input type="number" name="w${i}-${a}" value="0" min="0" max="99"></label>`).join("");
    return `<fieldset><legend>${etykieta}</legend><p class="wskazowka">${esc(podpowiedz)}</p><div class="siatka-pol">${liczby}</div></fieldset>`;
  }).join("");
  return foundry.applications.api.DialogV2.wait(oknoDialogu({
    window: { title: F("EL.Efekt.wyborTytul", { nazwa }) },
    content: pola,
    buttons: [{ action: "ok", label: L("EL.Efekt.nalozWybor"), default: true, callback: (ev, b) => {
      const el = b.form?.elements;
      return Object.fromEntries(wybory.map((w, i) => [w.klucz, w.tryb === "jeden" ? el?.[`w${i}`]?.value
        : Object.fromEntries(w.atrybuty.map(a => [a, Math.max(0, Math.floor(Number(el?.[`w${i}-${a}`]?.value) || 0))]))]));
    } }],
    rejectClose: false
  }));
}

/** Okno wyboru Przypadłości do zdjęcia z celu (najwyżej `ile`). */
async function oknoStanow(nazwa, celNazwa, { ile, dostepne }) {
  const pola = dostepne.map(id => `<label><input type="checkbox" name="stan" value="${id}"> ${esc(L(`EL.Stan.${id}.nazwa`))}</label>`).join("<br>");
  return foundry.applications.api.DialogV2.wait(oknoDialogu({
    window: { title: F("EL.Efekt.wyborTytul", { nazwa }) },
    content: `<p>${esc(F("EL.Zdejmij.wyborOpis", { ile, nazwa: celNazwa }))}</p>${pola}`,
    buttons: [{ action: "ok", label: L("EL.Efekt.nalozWybor"), default: true,
      callback: (ev, b) => [...(b.form?.querySelectorAll('input[name="stan"]:checked') ?? [])].map(x => x.value).slice(0, ile) }],
    rejectClose: false
  }));
}

/** Czy postać celu (uuid aktora) ma skrypt zdolności. */
const maSkryptCelu = (cel, skrypt) => (fromUuidSync(cel)?.system?.skrypty ?? []).some(s => s.skrypt === skrypt);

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
    // Radosna Ofiara (Mnich): Wyładowanie tylko na sojuszników, więc przeciwnicy z zaznaczenia albo obszaru odpadają.
    if (d.tylkoSojusznicy && !trafiaCelWyladowania(d, relacjaZetonow(nastawienie(fromUuidSync(d.aktor, { strict: false })),
      nastawienie(fromUuidSync(dane.cel, { strict: false }))), d.aktor === dane.cel)) return;
    const p0 = zWyborem(przeliczDlaCelu(message, d, nr, dane.cel, dane.razy), dane);
    // Wybór atrybutu albo Przypadłości zna tylko klikający: bez niego (samoczynnie, z obszaru) przycisk zostaje.
    // Kliknięcie bez wyboru, choć wybór jest potrzebny (cel zmienił stany, zanim prośba doszła do MG): klikający i MG
    // dostają wiadomość, żeby kliknąć jeszcze raz.
    if (!p0) {
      if (!dane.samo) await brakWyboru(d, dane.cel, nadawca);
      return;
    }
    const nalozono = [...(message.getFlag(SYSTEM_ID, "nalozono") ?? []), ...(wykonane.get(message.id) ?? [])];
    // Efekt wielokrotny (Wybuch, Igły, odbicia Błyskawicy): każde kliknięcie to kolejne nałożenie z własnym zapisem.
    const p = d.wielokrotny ? { ...p0, klucz: kluczPowtorzenia(nalozono, kluczNalozenia(dane.cel, nr)) } : p0;
    if (p.pusty || (!d.wielokrotny && zrobioneNa(nalozono, p, dane.cel, nr))) return;
    // Samoczynnie efekt wielokrotny nakłada się tylko pierwszy raz; kolejne nałożenia to kliknięcia. Z pól Deszczu tyle
    // razy, na ilu polach z tej karty stoi cel (liczy MG).
    if (d.wielokrotny && dane.samo && ilePowtorzen(nalozono, kluczNalozenia(dane.cel, nr)) >= (d.zPol ? polaPostaciZKarty(message.id, dane.cel) : 1)) return;
    // Bez MG w grze gracz nakłada u siebie i nie zmieni cudzego celu: przycisk zostaje.
    if (!uprawniony(nadawca, d.aktor, dane.cel) || !wykonawcaMoze(dane.cel)) return;
    if (await nalozNaAktora(message, { ...dane, nr }, p, !d.wielokrotny && juzNalozono(nalozono, dane.cel, nr), nadawca)) {
      wykonane.set(message.id, [...(wykonane.get(message.id) ?? []), p.klucz]);
      if (!dane.samo) await ostrzezenieZaczepienia(d, dane.cel, nadawca);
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
  const { zmiany, wynik: nalozony } = await aktor.zapiszZmiany(() => nalozZmiany(message, aktor, d, { samo, ponownie }), { zdjecie: !!(d.zdejmij?.length || d.wyzwolenie) });
  if (!nalozony) return false;
  await zapiszZastosowanie(message, { klucz: `efekt:${kluczWiadomosci}`, rodzaj: "efekt", kto: nadawca, aktor, zmiany,
    dane: { cel, nr, klucz: kluczWiadomosci }, opis: d.napis ?? F("EL.Karta.stanNalozony", { stan: d.nazwa }) });
  await wykonaj("nalozono", { wiadomosc: message.id, klucz: kluczWiadomosci }, message.isOwner);
  // Nieustająca Radość (Mnich 10): Emanacja wpłynęła na sojusznika, więc rzucający odzyskuje 2 punkty Mocy.
  if (!ponownie) await nieustajacaRadosc(d, aktor);
  // Pierwszy i Ostatni (skrypt efektu `obnizenieInicjatywy`): wynik Inicjatywy celu w trackerze spada.
  if (!ponownie && (d.skrypty ?? []).includes("obnizenieInicjatywy")) await obnizInicjatywe(aktor, d, `${message.id}:${kluczWiadomosci}`);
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

/**
 * Obniżenie Inicjatywy celu (Pierwszy i Ostatni): o 1 i o 1 więcej za każde Wzmocnienie z karty (`razy` ramki), w walce,
 * w której cel jest (po scenie jego żetonu). Bez walki albo bez wyniku Inicjatywy nic. Tracker sam ustawia nową
 * kolejność; prawy klik „Cofnij” na karcie tej zmiany nie cofa, a ponowne „Nałóż” z tej samej karty (`zKarty`: wiadomość
 * i ramka) drugi raz Inicjatywy nie obniża (znacznik we fladze walczącego).
 */
async function obnizInicjatywe(aktor, d, zKarty = "") {
  const walka = walkaAktora(aktor);
  const uczestnicy = walka ? walka.combatants.filter(c => Number.isFinite(c.initiative) && (aktor.jestWalczacym?.(c) ?? c.actor?.uuid === aktor.uuid)
    && !(zKarty && (c.getFlag(SYSTEM_ID, "obnizonaInicjatywa") ?? []).includes(zKarty))) : [];
  if (!uczestnicy.length) return;
  const podstawa = SKRYPTY_ATUTOW.obnizenieInicjatywy?.inicjatywa ?? 1;
  const zmiany = uczestnicy.map(c => ({ c, przed: c.initiative, ...inicjatywaPoObnizeniu(c.initiative, d.razy ?? 0, podstawa) }));
  await walka.updateEmbeddedDocuments("Combatant", zmiany.map(z => ({ _id: z.c.id, initiative: z.po,
    ...(zKarty ? { [`flags.${SYSTEM_ID}.obnizonaInicjatywa`]: [...(z.c.getFlag(SYSTEM_ID, "obnizonaInicjatywa") ?? []), zKarty] } : {}) })));
  const e = foundry.utils.escapeHTML;
  await naCzat(F("EL.Efekt.obnizenieInicjatywy", { nazwa: e(aktor.name), efekt: e(d.nazwa), przed: zmiany[0].przed, po: zmiany[0].po, ile: zmiany[0].ile }), { aktor });
}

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
  if (d.wyzwolenie) return poTescieWyzwolenia(message, aktor, d, samo && message.whisper.length ? [...message.whisper] : null);
  // Poziomy stanów celu sprzed nałożenia: obrażenia zależne od stanu celu (rules/efekty-czasowe.mjs → obrazeniaDlaCelu).
  const poziomyPrzed = { ...aktor.stany };
  // Ten sam efekt drugi raz (z innej wiadomości): liczy się od nowa, a stany z poziomami, które znikają same
  // (Odsłonięcie z drugiego „Tam!”), dodają poziom do starego (rules/efekty-czasowe.mjs → stanyPoNalozeniu).
  // Ponowne nałożenie z tej samej wiadomości (mocniejszy wynik) tylko wymienia wpis.
  const stareEfekty = aktor.items.filter(i => i.type === "efekt" && i.system.klucz === d.klucz);
  // Dwa takie same Okrzyki na jednej postaci: działa tylko silniejszy, od kogokolwiek jest (walka/okrzyki.mjs).
  const takiSam = okrzykJuzDziala(d, aktor);
  if (takiSam?.silniejszy) {
    await naCzat(F("EL.Okrzyk.silniejszy", { nazwa: esc(aktor.name), okrzyk: esc(d.nazwa) }), { aktor, whisper: samo && message.whisper.length ? [...message.whisper] : null });
    return true;
  }
  // Odporność celu na stan (efekt `odpornoscNaStan`): ten stan nie wchodzi, a czat mówi dlaczego (actor.odpornyNa).
  const odporne = new Set(d.stany.map(s => s.stan).filter(id => odpornoscNaStan(aktor.system.atuty ?? [], id)));
  if (!ponownie) for (const id of odporne) await aktor.odpornyNa(id);
  // Siła Unieruchomienia (Trudność Wyzwolenia) zapisana w stanie efektu (actor.silaUnieruchomienia).
  const sila = s => silaStanu(s, d);
  // silaDodaj: cel już Unieruchomiony, więc Siła rośnie (Pętanie, Poprawa Chwytu, Nić Zwątpienia). Wzmacnia Unieruchomienie
  // tej samej postaci, a gdy ona celu nie trzyma, najsilniejsze; nowy wpis należy wtedy do tego, kto trzyma, więc jedno
  // Wyzwolenie zdejmuje oba. Wpis dostaje całą Siłę (dotychczasową i dodaną), bo Siła jednej postaci to najwyższa liczba
  // z jej źródeł: gdy starsze źródło minie, dodana Siła zostaje z tym efektem. `bezPoziomu`: poziom stanu się nie podnosi
  // (actor.stany). Gdy Siła jest nieznana, stan wchodzi zwykle, z własną Siłą.
  const nakladajacy = d.aktor ? fromUuidSync(d.aktor, { strict: false }) : null;
  const sprawca = nakladajacy ? uuidSwiata(nakladajacy) : "";
  const trzymaja = ponownie ? [] : aktor.grupyStanu("unieruchomienie");
  const trzyma = trzymaja.find(g => g.sprawca === sprawca) ?? trzymaja[0];
  const dodanaSila = dodanieSily(stanyZEfektem(d).filter(s => !odporne.has(s.stan)), trzyma?.sila ?? 0, sila);
  const doDodania = dodanaSila?.stan ?? null;
  const stany = stanyPoNalozeniu(stanyZEfektem(d).filter(s => !odporne.has(s.stan))
    .map(s => ({ stan: s.stan, poziom: s.poziom, sprawca: s === doDodania ? trzyma.sprawca || NIEZNANY_SPRAWCA : sprawca, ...(s === doDodania ? { sila: dodanaSila.po, bezPoziomu: true } : sila(s) > 0 ? { sila: sila(s) } : {}) })),
    ponownie || (takiSam && !takiSam.sumuje) ? [] : stareEfekty.map(i => i.system), STANY);

  // Podniesienie poziomów stanów celu (Przeklinający Wrogów): jak każdy otrzymany stan, więc odporność też działa.
  const podniesione = ponownie ? [] : await podniesStany(aktor, d);
  // Znacznik (Łaska, Szepty, źródło kart na początku tury) i jednorazowy znacznik: wpis efektu bez stanów i efektów.
  const maWpis = d.efekty.length > 0 || stany.length > 0 || bezEfektow(d);
  // Zdejmowanie stanów (przed nowym wpisem, żeby nie zdjąć tego, co właśnie nakłada). Przy ponownym nałożeniu
  // mocniejszego wyniku drugi raz nie zdejmuje.
  const zdjete = ponownie ? [] : await zdejmijStany(aktor, d);
  if (maWpis) {
    // Do końca zaklęcia albo walki używającego: bez liczenia tur (rules/efekty-rodzaje.mjs → trwanieEfektu).
    const trwanie = trwanieEfektu(d, warunkiTrwania(aktor, d, message));
    // Nałożony w turze tego aktora: ta tura się nie liczy (gdy liczy cel).
    const swiezy = trwanie.tury > 0 && game.combats.some(c => c.started && c.combatant?.actor?.uuid === aktor.uuid);
    const system = {
      efekty: d.efekty, stany, tury: trwanie.tury, swiezy, zrodlo: d.zrodlo, klucz: d.klucz, aktywna: true,
      // Wiadomość sprzed pola „koniec”: wartość z przedmiotu, który nakłada efekt.
      // `liczy`: postać, której tura odlicza efekt (reakcja w cudzej turze: ta, która miała turę). Efekt do końca
      // zaklęcia pamięta rzucającego, bo kończy go jego zaklęcie.
      koniec: d.koniec ?? fromUuidSync(d.klucz, { strict: false })?.system?.czasowy?.koniec ?? "turaCelu",
      uzywajacy: (trwanie.trwaDo ? d.aktor : d.liczy || d.aktor) || "",
      jednorazowy: d.jednorazowy ?? "", trwaDo: trwanie.trwaDo, trwaZeStanem: d.trwaZeStanem ?? "", skrypty: d.skrypty ?? []
    };
    const stare = [...new Set([...stareEfekty.map(i => i.id), ...(takiSam?.zastap ?? [])])];
    if (stare.length) await aktor.deleteEmbeddedDocuments("Item", stare);
    // Rodzaj receptury: Alchemiczna Skóra liczy tatuaże, które ten efekt aktywował (data/actor.mjs).
    await aktor.createEmbeddedDocuments("Item", [{ name: d.nazwa, type: "efekt", img: d.img || IKONY_PRZEDMIOTOW.efekt, system,
      ...(d.rodzajPreparatu ? { flags: { [SYSTEM_ID]: { rodzajPreparatu: d.rodzajPreparatu } } } : {}) }]);
    await zapiszOddanie(aktor, d);
  }
  // Czwarte Krwawienie się nie nakłada, więc nie trafia do opisu; gdy nic nie weszło, przycisk zostaje.
  const krwawienia = [];
  // Krwawienie z `podnosi` (Rozszarpanie wilka) podnosi to, które cel już ma (actor.nalozKrwawienie).
  if (!ponownie) for (const s of d.stany.filter(krwawi)) if (!odporne.has(s.stan) && await aktor.nalozKrwawienie(s)) krwawienia.push(s);
  // Obrażenia i leczenie (zaklęcia): od razu, bez wpisu na postaci. Przy ponownym nałożeniu mocniejszego wyniku
  // drugi raz nie dochodzą, tak jak Krwawienia.
  const zadane = ponownie ? false : await zadajObrazeniaEfektu(aktor, d, poziomyPrzed);
  if (d.zdejmij?.length && !ponownie) {
    const e = foundry.utils.escapeHTML;
    await naCzat(F(zdjete.length ? "EL.Zdejmij.czat" : "EL.Zdejmij.brak", { nazwa: e(aktor.name), efekt: e(d.nazwa), stany: e(zdjete.join(", ")) }),
      { aktor, whisper: samo && message.whisper.length ? [...message.whisper] : null });
  }
  const e = foundry.utils.escapeHTML;
  const ukryte = samo && message.whisper.length ? [...message.whisper] : null;
  if (dodanaSila) await naCzat(F("EL.Sila.czat", { nazwa: e(aktor.name), efekt: e(d.nazwa), przed: dodanaSila.przed, po: dodanaSila.po }), { aktor, whisper: ukryte });
  if (podniesione.length) await naCzat(F("EL.Podnies.czat", { nazwa: e(aktor.name), efekt: e(d.nazwa), stany: e(podniesione.join(", ")) }), { aktor, whisper: ukryte });
  const cosZmienione = dodanaSila || podniesione.length || odporne.size;
  if (!maWpis && !krwawienia.length && !zadane && !zdjete.length && !ponownie && !cosZmienione) return false;
  if (maWpis || krwawienia.length) {
    // Obrażenia mają własny komunikat (aktor.zadajObrazenia, Magiczne Leczenie).
    await naCzat(F("EL.Efekt.czat", { nazwa: e(aktor.name), efekt: e(d.nazwa), opis: e(opisNakladania({ ...d, obrazenia: [], podnies: [],
      // Bez stanów, na które cel jest odporny, i bez Siły dodanej do istniejącego Unieruchomienia (mają własny komunikat).
      stany: d.stany.filter(s => !odporne.has(s.stan) && !(dodanaSila && s === doDodania)) }, krwawienia)) }),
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
 * Przycisk pod testem Wyzwolenia (rules/wyzwolenie.mjs → ramkiWyzwolenia): po udanym znika to, spod czego postać się
 * wyrywała, po nieudanym spada Trudność następnej próby. Trudność 0: postać się wyzwala.
 * @param {string[]|null} whisper  dla kogo komunikat (null: dla wszystkich)
 * @returns {Promise<boolean>}  false: nic się nie zmieniło, przycisk zostaje
 */
async function poTescieWyzwolenia(message, aktor, d, whisper = null) {
  const { stan, wpis, trudnosc } = d.wyzwolenie, iluzja = stan === "iluzja";
  const sprawca = d.wyzwolenie.sprawca ?? aktor.grupyStanu(stan)[0]?.sprawca ?? "";
  const ile = d.poPorazce ? Math.abs(Number(d.zmianaSily) || 0) : 0;
  const item = iluzja ? wpisIluzji(message, aktor, wpis) : null;
  let wynik;
  if (!d.poPorazce) {
    wynik = iluzja ? !!await item?.delete() : await aktor.wyzwolSpod(stan, sprawca);
  } else if (iluzja) {
    const przed = Number(trudnosc) || Number(item?.getFlag(SYSTEM_ID, "trudnoscIluzji")) || 0;
    const po = Math.max(0, przed - ile);
    wynik = przed ? { przed, po } : null;
    if (przed && item) await (po > 0 ? item.update({ name: nazwaIluzji(item.name, po), [`flags.${SYSTEM_ID}.trudnoscIluzji`]: po }) : item.delete());
    else if (po > 0) await aktor.createEmbeddedDocuments("Item", [{ name: nazwaIluzji(L("EL.Wyzwolenie.iluzja"), po), type: "efekt", img: IKONA_ILUZJI,
      system: { efekty: [], stany: [], tury: 0, koniec: "turaCelu", zrodlo: L("EL.Hart.wyzwolenie"), aktywna: true },
      // Karta, która zapisała wpis: znajdzie go, gdy jej wynik zmieni się na udany (Kość Heroizmu).
      flags: { [SYSTEM_ID]: { trudnoscIluzji: po, iluzjaZKarty: message.id } } }]);
  } else wynik = await aktor.zmienTrudnosc(stan, sprawca, { ile, trudnosc });
  const dane = { nazwa: esc(aktor.name), stan: esc(iluzja ? L("EL.Wyzwolenie.iluzja") : L(`EL.Stan.${stan}.nazwa`)), od: esc(opisSprawcy(stan, sprawca)) };
  const klucz = !wynik ? "brak" : !d.poPorazce || wynik.po <= 0 ? "wolny" : "nizsza";
  await naCzat(F(`EL.Wyzwolenie.${klucz}`, { ...dane, przed: wynik?.przed ?? 0, po: wynik?.po ?? 0 }), { aktor, whisper });
  return !!wynik;
}

/** Wpis „Iluzja” na postaci: ten, od którego był test, albo zapisany po pierwszej próbie z tej karty. */
const wpisIluzji = (message, aktor, id) => aktor?.items.get(id)
  ?? aktor?.items.find(i => i.type === "efekt" && i.getFlag(SYSTEM_ID, "iluzjaZKarty") === message.id) ?? null;

const IKONA_ILUZJI = "icons/svg/eye.svg";

/** „ (Gryf)” przy Unieruchomieniu od znanej postaci, inaczej pusto. */
const opisSprawcy = (stan, sprawca) => {
  const nazwa = stan === "unieruchomienie" && nazwaAktora(sprawca);
  return nazwa ? ` (${nazwa})` : "";
};

/**
 * Siła Unieruchomienia nakładanego stanu: liczba z treści (`sila`, po pomnożeniu), Przebicia ataku („przebicia”) albo
 * Siła używającego (źródło jej nie podaje). „opis”: Siłę zna tylko opis, więc 0 (pamięta ją MG). Przy Przerażeniu i Szale
 * Trudność Hartu z treści (0: zwykła).
 */
function silaStanu(s, d) {
  if (["przerazenie", "szal"].includes(s.stan)) return Math.max(0, Number(s.sila) || 0);
  if (s.stan !== "unieruchomienie") return 0;
  if (Number(s.sila) > 0) return Number(s.sila);
  if (s.silaUnieruchomienia === "opis") return 0;
  if (s.silaUnieruchomienia === "przebicia") return Math.max(0, Number(d.przebicie) || 0);
  return Math.max(0, Number(silaPostaci(d.aktor)) || 0);
}

/** Podnieś stany celu z pola `podnies` (rules/efekty-rodzaje.mjs → planPodnoszenia). Zwraca zmiany słowami. */
async function podniesStany(aktor, d) {
  if (!d.podnies?.length) return [];
  const opisy = [];
  for (const [id, ile] of Object.entries(planPodnoszenia(d.podnies, aktor.stany))) {
    const przed = aktor.stany[id] ?? 0;
    // Stan do Wyzwolenia rośnie u tego, kto trzyma najmocniej, i Trudność się nie zmienia: nikt nowy postaci nie trzyma.
    const trzyma = STANY[id]?.koniec === "wyzwolenie" ? aktor.grupyStanu(id)[0] : null;
    await aktor.zmienStan(id, ile, { otrzymany: true, autor: trzyma ? trzyma.sprawca : d.aktor ?? "", sila: trzyma?.sila ?? 0 });
    const po = aktor.stany[id] ?? 0;
    if (po > przed) opisy.push(`${L(`EL.Stan.${id}.nazwa`)} ${przed} → ${po}`);
  }
  return opisy;
}

/**
 * Warunki trwania efektu na celu: czy to postać, która użyła, czy jej zaklęcie trwa (Inkantacja) i czy jest w walce
 * (walka szukana po scenie jej żetonu, nie przez game.combat).
 */
function warunkiTrwania(aktor, d, message) {
  const uzywajacy = d.aktor ? fromUuidSync(d.aktor, { strict: false }) : null;
  return {
    naSiebie: !!d.aktor && d.aktor === aktor.uuid,
    // Efekt zaklęcia: tylko to zaklęcie, z którego jest, nie dowolna trwająca Inkantacja rzucającego. Efekt zdolności
    // albo atutu (Wzmocniona Przemiana) nie ma własnego zaklęcia, więc liczy się każde trwające zaklęcie używającego.
    zaklecie: TYPY_ZAKLEC.includes(fromUuidSync(d.klucz ?? "", { strict: false })?.type)
      ? trwaToZaklecie(uzywajacy?.system?.magia?.inkantacja, { wiadomosc: message?.id, klucz: d.klucz })
      : !!uzywajacy?.system?.magia?.inkantacja?.forma,
    walka: !!uzywajacy && walkaAktora(uzywajacy) !== null
  };
}

/** Trwająca walka, w której jest aktor: najpierw ta na scenie jego żetonu, potem każda inna, w której ma uczestnika. */
function walkaAktora(aktor) {
  const scena = aktor.token?.parent?.id ?? aktor.getActiveTokens?.()?.[0]?.document?.parent?.id ?? null;
  const jest = c => c.started && c.combatants.some(x => x.actor?.uuid === aktor.uuid);
  return game.combats.find(c => jest(c) && (!scena || c.scene?.id === scena)) ?? game.combats.find(jest) ?? null;
}

/**
 * Zdejmij stany z pola „zdejmij” (rules/efekty-rodzaje.mjs → planZdejmowania): poziomy stanów ze wszystkich źródeł
 * (actor.ustawStan) i efekty mikstur. Zwraca zdjęte rzeczy słowami do czatu.
 */
async function zdejmijStany(aktor, d) {
  if (!d.zdejmij?.length) return [];
  const przed = aktor.stany;
  const plan = planZdejmowania(d.zdejmij, przed, d.wybraneStany ?? []);
  const opisy = [];
  for (const [id, p] of Object.entries(plan.stany)) {
    await aktor.ustawStan(id, p);
    const po = aktor.stany[id] ?? 0;
    if (po < przed[id]) opisy.push(po > 0 ? `${L(`EL.Stan.${id}.nazwa`)} ${przed[id]} → ${po}` : L(`EL.Stan.${id}.nazwa`));
  }
  for (const rodzaj of plan.efekty) {
    const efekty = aktor.items.filter(i => i.type === "efekt" && i.getFlag(SYSTEM_ID, "rodzajPreparatu") === rodzaj && i.system.klucz !== d.klucz);
    if (!efekty.length) continue;
    await aktor.deleteEmbeddedDocuments("Item", efekty.map(i => i.id));
    opisy.push(...efekty.map(i => i.name));
  }
  return opisy;
}

/**
 * Obrażenia i leczenie z efektu nakładanego (pole `czasowy.obrazenia`). Obrażenia przechodzą przez Pancerz, Odporność
 * i ochronę z atutów celu (rules/obrazenia.mjs → policzObrazenia), chyba że są nieuniknione; potem aktor.zadajObrazenia.
 * Leczenie dolicza się do Magicznego Leczenia (rules/magia.mjs → leczenieMagiczne) i nie leczy ponad jego limit.
 * @returns {Promise<boolean>} czy coś zadano albo wyleczono (albo choć próbowano: limit leczenia też jest wynikiem)
 */
export async function zadajObrazeniaEfektu(aktor, d, poziomy = aktor.stany) {
  // `poziomy`: stany celu sprzed nałożenia, z których liczą się obrażenia zależne od stanu celu (obrazeniaDlaCelu).
  const { obrazenia, leczenie, leczenia } = obrazeniaNakladane(obrazeniaDlaCelu(d.obrazenia, poziomy));
  if (!obrazenia.length && !leczenie && !leczenia.length) return false;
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
  for (const l of leczenia) await leczRodzaj(aktor, l, d);
  return true;
}

/**
 * Leczenie jednego rodzaju z config.LECZENIA (Ogłuszające, mikstury, Zatrucie; rules/efekty-rodzaje.mjs → zastosujLeczenie)
 * z komunikatem w czacie: ile wyleczono, a gdy nic, czemu (limit Magicznego Leczenia albo nie ma czego leczyć).
 */
async function leczRodzaj(aktor, { typ, wartosc }, d) {
  const def = LECZENIA[typ];
  if (def?.koncentracja) return odbierzKoncentracje(aktor, wartosc, d);
  const s = aktor.system;
  const z = s.zdrowie;
  const w = zastosujLeczenie({ max: z.max, magia: z.magia, fizyczne: z.fizyczne, obuchowe: z.obuchowe, zatrucie: s.zatrucie?.wartosc ?? 0 }, typ, wartosc);
  if (w.wyleczone) {
    await aktor.update(def.zatrucie ? { "system.zatrucie.wartosc": w.zatrucie }
      : { "system.zdrowie.fizyczne": w.fizyczne, "system.zdrowie.obuchowe": w.obuchowe, "system.zdrowie.magia": w.magia });
  }
  const e = foundry.utils.escapeHTML;
  const limit = !w.wyleczone && def.magiczne && (z.fizyczne || z.obuchowe) && n(z.magia) >= n(z.max);
  const klucz = w.wyleczone ? "EL.Leczenie.czat" : limit ? "EL.Efekt.leczenieLimit" : "EL.Leczenie.brak";
  await naCzat(F(klucz, { nazwa: e(aktor.name), ile: w.wyleczone, co: L(`EL.Leczenie.${typ}.co`), suma: w.magia, max: z.max,
    zrodlo: e(d.zrodlo ?? d.nazwa) }), { aktor });
}

const n = v => Number(v) || 0;

/**
 * Utrata punktów Koncentracji (Niepojęty Majestacie): spada `koncentracjaMod`, więc punkty wracają z końcem albo
 * Zerwaniem zaklęcia postaci, a Koncentracja nie spada poniżej 0 (rules/efekty-rodzaje.mjs → utrataKoncentracji).
 */
async function odbierzKoncentracje(aktor, wartosc, d) {
  const m = aktor.system.magia;
  const e = foundry.utils.escapeHTML;
  const ile = m ? utrataKoncentracji(m.koncentracja, wartosc) : 0;
  if (ile) await aktor.update({ "system.magia.koncentracjaMod": n(m.koncentracjaMod) - ile });
  await naCzat(F(ile ? "EL.Leczenie.utrataKoncentracji.czat" : "EL.Leczenie.utrataKoncentracji.brak",
    { nazwa: e(aktor.name), ile, zrodlo: e(d.zrodlo ?? d.nazwa) }), { aktor });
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
  zarejestruj("zdejmijTrwajace", zdejmijTrwajace);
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

/**
 * Zdejmij efekty, które trwają do końca zaklęcia albo walki (pole „trwaDo”, rules/efekty-rodzaje.mjs → efektyKonczace).
 * Zaklęcie: efekty, które nałożył ten rzucający (`uzywajacy`), u wszystkich postaci. Walka: efekty uczestników
 * (`aktorzy`: uuid) i efekty, które nałożył któryś z nich. Wykonuje aktywny MG; zdjęte trafiają do czatu.
 */
async function zdejmijTrwajace({ trwaDo, uzywajacy = "", aktorzy = [], zwrot = "" }, nadawca = game.user.id) {
  if (trwaDo === "zaklecie" && !uprawniony(nadawca, uzywajacy)) return;
  if (trwaDo === "walka" && !game.users.get(nadawca)?.isGM) return;
  const uczestnicy = new Set(aktorzy);
  const zdjete = [];
  for (const a of wszyscyAktorzy()) {
    const efekty = a.items.filter(i => i.type === "efekt");
    const ids = trwaDo === "zaklecie" ? efektyKonczace(efekty, { trwaDo, uzywajacy })
      : efektyKonczace(efekty, { trwaDo }).filter(id => uczestnicy.has(a.uuid) || uczestnicy.has(a.items.get(id)?.system.uzywajacy));
    if (!ids.length) continue;
    const nazwy = ids.map(id => a.items.get(id)?.name).filter(Boolean).join(", ");
    if (zwrot) zdjete.push(...ids.map(id => ({ aktor: a.uuid, dane: a.items.get(id).toObject() })));
    await a.deleteEmbeddedDocuments("Item", ids);
    const e = foundry.utils.escapeHTML;
    await naCzat(F("EL.Efekt.minal", { nazwa: e(a.name), efekty: e(nazwy) }), { aktor: a });
  }
  // Kość Heroizmu może jeszcze odwrócić nieudany test (walka/heroizm-magii.mjs): efekty czekają na karcie testu.
  const karta = zdjete.length ? game.messages.get(zwrot) : null;
  if (karta?.isOwner) await karta.setFlag(SYSTEM_ID, "zdjeteEfekty", zdjete);
}

/**
 * Koniec zaklęcia postaci (walka/magia.mjs): jej efekty „do końca zaklęcia” znikają (u aktywnego MG). `zwrot`: id karty
 * nieudanego testu, na której zostaje ich zapis do przywrócenia.
 */
export const koniecEfektowZaklecia = (aktor, zwrot = "") =>
  wykonajUMG("zdejmijTrwajace", { trwaDo: "zaklecie", uzywajacy: aktor.uuid, zwrot });

/** Koniec walki (walka/walka.mjs, u aktywnego MG): efekty „do końca walki” jej uczestników znikają. */
export const koniecEfektowWalki = walka => zdejmijTrwajace({ trwaDo: "walka", aktorzy: uczestnicyWalki(walka) });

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
  // Cel podmieniony na karcie (czat/poprawki-karty.mjs): efekt po obronie starego celu już nie działa.
  if (c && d.zAtaku.obronca && c.aktor !== d.zAtaku.obronca) return false;
  return warunekZAtaku(d.zAtaku.warunek, c ? wynikCelu(karta, c) : null);
}

/** Cele, na które wolno teraz nałożyć efekt, i czy test się udał. Zwykła wiadomość (bez rzutu) zawsze pozwala. */
function stanKarty(message, d) {
  const karta = message.getFlag(SYSTEM_ID, "karta");
  if (!karta) return zAtakuSpelniony(d) ? { zdany: true, cele: d.cele } : { zdany: false, cele: [] };
  const ocena = ocenKarte(karta);
  // mimoPorazki: efekt działa niezależnie od wyniku testu (rzut preparatem w miejsce spada zawsze, tylko się odchyla).
  // poPorazce: efekt nieudanego testu (Wyzwolenie obniża Trudność o sukcesy porażki).
  // Okrzyk bez wymaganych sukcesów (`wymagane: 0`, Tam!) działa także bez sukcesu, bo zasady nie każą rzucać.
  const zdanyTest = karta.atak || d.mimoPorazki || karta.okrzyk?.wymagane === 0 ? true : d.poPorazce ? !ocena.zdany : ocena.zdany;
  // Efekt na samego używającego bez względu na wynik (Okrzyk Obronny na karcie Okrzyku): bez sporu i Zaliczeń.
  if (d.mimoPorazki && d.tylkoCele && !karta.atak) return { zdany: true, cele: d.cele };
  // Okrzyk „za każde N sukcesów” bez choćby jednego Zaliczenia: działa tylko na cele, z którymi wygrał spór
  // (sama stała część efektu), bez „Nałóż na siebie” i „na zaznaczone”.
  // Okrzyk „przebicia” liczy efekt z przebić każdego celu, więc Zaliczeń z sukcesów nie sprawdza.
  const bezZaliczen = karta.okrzyk?.wymagane > 0 && !karta.okrzyk.przebicia && !efektOkrzyku(ocena.sukcesy, karta.okrzyk.wymagane);
  const zdany = zdanyTest && !bezZaliczen;
  if (!zdanyTest) return { zdany, cele: [] };
  // Udana próba z Iluzją, której postać nie ma zapisanej: nie ma czego zdjąć, więc bez przycisku.
  if (d.wyzwolenie?.stan === "iluzja" && !d.poPorazce && !d.wyzwolenie.wpis && !wpisIluzji(message, fromUuidSync(d.aktor, { strict: false }), "")) return { zdany: false, cele: [] };
  const spor = karta.spor?.cele.map(c => ({
    aktor: c.aktor, wygrany: !!c.odpowiedz && rozstrzygnijSpor({ inicjator: ocena.sukcesy, przeciwnik: c.odpowiedz.sukcesy }).wygrywa === "inicjator"
  }));
  // Oznaczenie trafionego przez używającego (Wybicie z rytmu), z jego Celowania w chwili kliknięcia.
  const celeUzywajacego = d.oznaczony ? fromUuidSync(d.aktor ?? "", { strict: false })?.system?.walka?.cele ?? [] : [];
  const atak = karta.atak?.cele.map(c => {
    const wynik = wynikCelu(karta, c, ocena);
    // `fizyczne`: Obrażenia Fizyczne po Pancerzu ze wszystkich części ataku (trucizna działa od 1).
    return { aktor: c.aktor, trafiony: !!wynik?.trafienie, obrazenia: wynik?.obrazenia?.[0]?.wynik ?? 0,
      fizyczne: obrazeniaFizyczne(wynik?.obrazenia),
      ...(d.oznaczony ? { oznaczony: !!znajdzWpis(celeUzywajacego, c)?.oznaczenie } : {}) };
  });
  return { zdany, cele: celeNakladania({ zdany, spor, sporZMenu: !!karta.spor?.zMenu, atak, prog: d.prog, kazdyCel: !!d.kazdyCel, fizyczne: !!d.fizyczne,
    oznaczony: !!d.oznaczony }, d.cele) };
}

/* ---------- Samoczynne nakładanie (ustawienie świata „nakladanieEfektow”) ---------- */

/** Jedna próba na wiadomość, efekt i cel: odmowa (czwarte Krwawienie) nie powtarza się przy każdej zmianie karty. */
const probowane = new Set();
function pierwszaProba(klucz) {
  if (probowane.has(klucz)) return false;
  probowane.add(klucz);
  return true;
}

/** Czy efekt zaklęcia czeka na położenie obszaru: na kogo działa, wiadomo dopiero z miejsca obszaru na mapie. */
const czekaNaObszar = (d, obszar) => OBSZARY_ZAKLEC.includes(obszar?.rodzaj) && efektObszaru(d, obszar);

/**
 * Warunki na karcie spełnione: nałóż efekty i stany z broni na zaznaczone cele. Wykonuje tylko aktywny MG. Atak obszarowy
 * czeka na kliknięcie, bo postać może najpierw odskoczyć (rules/odskok.mjs → czekaNaOdskok), a efekt zaklęcia z obszarem
 * na położenie obszaru (nalozPoObszarze).
 */
async function nalozSamo(message) {
  if (!game.user.isActiveGM || game.settings.get(SYSTEM_ID, "nakladanieEfektow") !== "samo") return;
  const karta = message.getFlag(SYSTEM_ID, "karta") ? kartaZWiadomosci(message) : null;
  const obszarowy = atakZWiadomosci(message), obszar = obszarZWiadomosci(message);
  for (const [nr, d] of daneZWiadomosci(message).entries()) {
    // Sam opis wysłany na czat to jeszcze nie użycie (karty Arkanów i Wiary mają znacznik `uzycie`).
    if (!karta && !d.uzycie) continue;
    // Wyzwolenie bez podanej Trudności: czy test się udał, wie człowiek.
    if (d.wyzwolenie?.nieznana) continue;
    if (czekaNaObszar(d, obszar)) continue;
    for (const c of stanKarty(message, d).cele) {
      if (czekaNaOdskok(obszarowy, c.aktor, { ramka: d, obszar })) continue;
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
    if (czekaNaOdskok(obszarowy, c.aktor)) continue;
    for (const { id } of wynikCelu(karta, c)?.stany ?? []) {
      if (c.zastosowano?.[id] || cofnietoSamo(message, `bron|${cel}|${id}`)) continue;
      if (pierwszaProba(`${message.id}|bron|${cel}|${c.aktor}|${id}`)) {
        await wKolejceZastosowan(() => zadajZKarty({ wiadomosc: message.id, cel, stan: id, samo: true }, game.user.id));
      }
    }
  }
}

/**
 * Obszar zaklęcia położony na mapie (hook createRegion, u aktywnego MG, raz na Region, także spóźniony). Przy ustawieniu
 * „System nakłada sam” efekty karty trafiają na postacie w środku. Zaklęcie z obrażeniami to atak obszarowy: jego karta
 * czeka na kliknięcie „Nałóż”, żeby postacie zdążyły odskoczyć. Później przesunięty obszar niczego nie nakłada.
 *
 * Region mógł utworzyć gracz, więc MG niczego z niego nie bierze poza miejscem i zawężeniem postaci: efekty są z karty
 * czatu, postacie liczy sam (bez ukrytych żetonów), a twórca Regionu musi mieć postać z karty.
 * @param {RegionDocument} region
 * @param {string} tworca  id użytkownika, który utworzył Region
 */
async function nalozPoObszarze(region, tworca) {
  if (!game.user.isActiveGM) return;
  const f = flagaRegionu(region);
  const message = game.messages.get(f?.wiadomosc ?? "");
  const obszar = message ? obszarZWiadomosci(message) : null;
  if (!OBSZARY_ZAKLEC.includes(obszar?.rodzaj) || f.rodzaj !== obszar.rodzaj || f.aktor !== obszar.aktor) return;
  if (!uprawniony(tworca, obszar.aktor) || !autorWiarygodny(message, obszar.aktor)) return;
  const cele = postacieWObszarze(region, { widoczne: true });
  await zapiszTrafieniaObszaru(message, obszar, cele);
  // Efekt, który działa dopiero przy ruchu w obszarze, na początku tury albo po reakcji (Żar, Grzęzawisko, Senność), czeka na „Nałóż”.
  if (game.settings.get(SYSTEM_ID, "nakladanieEfektow") !== "samo" || atakZWiadomosci(message) || obszar.czeka) return;
  // Drugi zestaw pól tej samej karty (wszystkie leżały, a gracz kładzie od nowa): liczbę nałożeń zna tylko człowiek.
  if (obszar.pola > 1 && obszaryKarty(message.id).length > obszar.pola) return;
  const karta = message.getFlag(SYSTEM_ID, "karta") ? kartaZWiadomosci(message) : null;
  const trafieni = new Set(obszar.trafienia?.wczesniej ?? []);
  for (const [nr, d] of daneZWiadomosci(message).entries()) {
    if ((!karta && !d.uzycie) || !efektObszaru(d, obszar) || !stanKarty(message, d).zdany) continue;
    for (const c of cele) {
      // Formuła, która działa na postać raz na turę (Bryzara, Mokoszy): kto dostał już jej efekt, zostaje bez drugiego.
      if (trafieni.has(c.aktor)) continue;
      const p = przeliczDlaCelu(message, d, nr, c.aktor);
      if (!nakladaSamo(d, p, { karta: !!karta }) || cofnietoSamo(message, kluczNalozenia(c.aktor, nr))) continue;
      if (pierwszaProba(`${message.id}|${region.id}|${kluczNalozenia(c.aktor, nr)}`)) {
        await wKolejceZastosowan(() => naloz({ wiadomosc: message.id, cel: c.aktor, nr, samo: true }, game.user.id));
      }
    }
  }
}

export function zarejestrujHookiEfektow() {
  Hooks.on("createRegion", (region, opcje, tworca) => {
    nalozPoObszarze(region, tworca).catch(err => console.error(`${SYSTEM_ID} | nakładanie po położeniu obszaru`, err));
  });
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
  Hooks.on("updateItem", (item, zmiany, opcje, userId) => { ikony(item, userId); poZmianieZdrowia(item, userId); });
  Hooks.on("deleteItem", (item, opcje, userId) => { ikony(item, userId); poZmianieZdrowia(item, userId); zwolnijOddanie(item, userId); });
  // Zdrowie sprzed zmiany efektu (koniec Potu Jaryły obniża Krzepę, a z nią Zdrowie maksymalne).
  const zapamietaj = item => { if (item.type === "efekt" && item.parent instanceof Actor) zdrowiePrzedZmiana.set(item.uuid, item.parent.system.zdrowie?.value); };
  Hooks.on("preUpdateItem", item => { zapamietaj(item); });
  Hooks.on("preDeleteItem", item => { zapamietaj(item); });
  Hooks.on("deleteActiveEffect", (efekt, opcje, userId) => {
    const itemId = efekt.getFlag(SYSTEM_ID, "efekt");
    if (!itemId || opcje.eleoraWyrownanie || userId !== game.user.id || !(efekt.parent instanceof Actor)) return;
    for (const id of efekt.statuses) efekt.parent.usunStanEfektu(itemId, id);
  });
}

/**
 * Premia oddana innej postaci (Analiza Bitewna): używający ma efekt z `gdy: premiaNieOddana` z tego samego przedmiotu,
 * który nałożył efekt na kogoś innego. Flaga `oddanePremie` (id przedmiotu → uuid postaci z premią) odznacza jego
 * pozycję w oknie obrony (data/actor.mjs), dopóki tamta postać ma efekt.
 */
async function zapiszOddanie(aktor, d) {
  if (!d.aktor || d.aktor === aktor.uuid) return;
  const zrodlo = fromUuidSync(d.klucz ?? "", { strict: false });
  const uzywajacy = zrodlo?.parent;
  if (!(uzywajacy instanceof Actor) || !oddajePremie(uzywajacy.system?.atuty ?? [], zrodlo.name)) return;
  await uzywajacy.setFlag(SYSTEM_ID, "oddanePremie", { [zrodlo.id]: aktor.uuid });
}

/** Koniec efektu z oddaną premią: wraca do używającego (aktywny MG zdejmuje flagę, gdy wskazuje tę postać). */
function zwolnijOddanie(item, userId) {
  if (item.type !== "efekt" || !item.system?.klucz || !(item.parent instanceof Actor)) return;
  if (!(game.users.activeGM?.isSelf ?? userId === game.user.id)) return;
  const zrodlo = fromUuidSync(item.system.klucz, { strict: false });
  const uzywajacy = zrodlo?.parent;
  if (!(uzywajacy instanceof Actor) || uzywajacy.getFlag(SYSTEM_ID, "oddanePremie")?.[zrodlo.id] !== item.parent.uuid) return;
  uzywajacy.unsetFlag(SYSTEM_ID, `oddanePremie.${zrodlo.id}`).catch(err => console.error(`${SYSTEM_ID} | Oddana premia`, err));
}

/** Zdrowie postaci sprzed zmiany albo usunięcia efektu: uuid przedmiotu → Zdrowie. */
const zdrowiePrzedZmiana = new Map();

/**
 * Po końcu albo zmianie efektu, który podnosił Krzepę (Pot Jaryły, Maść Perunowa, Ojcze Wszechmocny), Zdrowie mogło
 * spaść do 0 albo niżej. System nie kładzie postaci sam: MG dostaje przypomnienie, żeby rozstrzygnął przytomność.
 * Postać przelicza się po zakończeniu obsługi zmiany, więc sprawdzenie idzie po niej.
 */
function poZmianieZdrowia(item, userId) {
  if (!zdrowiePrzedZmiana.has(item.uuid)) return;
  const przed = zdrowiePrzedZmiana.get(item.uuid);
  zdrowiePrzedZmiana.delete(item.uuid);
  const aktor = item.parent;
  if (userId !== game.user.id || !(aktor instanceof Actor)) return;
  setTimeout(() => {
    const po = aktor.system.zdrowie?.value;
    if (!zdrowieSpadloDoZera(przed, po) || aktor.umierajacy) return;
    const e = foundry.utils.escapeHTML;
    naCzat(F("EL.Efekt.zdrowiePoKoncu", { nazwa: e(aktor.name), efekt: e(item.name), zdrowie: po }),
      { aktor, whisper: ChatMessage.implementation.getWhisperRecipients("GM").map(u => u.id) })
      .catch(err => console.error(`${SYSTEM_ID} | Zdrowie po końcu efektu`, err));
  }, 0);
}

/** Hook renderChatMessageHTML: opis efektu i przyciski „Nałóż” pod kartą. */
export function podepnijNakladanie(message, html) {
  // Rzut ukryty przed tym użytkownikiem: ramka zdradziłaby efekt i wynik.
  if (!message.isContentVisible) return;
  daneZWiadomosci(message).forEach((d, nr) => ramkaNakladania(message, html, d, nr));
}

/** Liczby wpisane w polu „Ile razy” na kartach (tylko u tego użytkownika, do przeładowania strony). */
const wpisaneRazy = new Map();

/**
 * Postacie w obszarze położonym z tej karty, na które działa ten efekt (gracz nie widzi żetonów ukrytych przez MG).
 * Aura, która jest atakiem, omija rzucającego. Karta ataku ma cele trafienia, więc obszar ich nie zmienia (Prószenie).
 * @returns {{aktor: string, nazwa: string}[]|null}  null: efekt bez obszaru albo obszaru jeszcze nie położono
 */
function celeZObszaru(message, d) {
  const obszar = obszarZWiadomosci(message);
  if (!efektObszaru(d, obszar) || message.getFlag(SYSTEM_ID, "karta")?.atak) return null;
  const regiony = obszaryKarty(message.id);
  if (!regiony.length && !polozonoObszar(message)) return null;
  const pomin = atakZWiadomosci(message)?.pomin;
  return postacieWObszarze(regiony, { widoczne: !game.user.isGM }).filter(c => c.aktor !== pomin);
}

/**
 * Ramka jednego efektu: opis i przyciski. Efekt rosnący z wynikiem ma opis już przeliczony; przy ataku każdy cel ma
 * swój (inne przebicia). Gdy wynik nie mówi, ile razy, jest pole „Ile razy”, a opis zmienia się razem z nim.
 */
function ramkaNakladania(message, html, d, nr) {
  const stan = stanKarty(message, d), zdany = stan.zdany;
  // Obszar z tej karty już położono: „Nałóż” dotyczy tych, którzy w nim stoją, a nie zaznaczonych przed rzutem. Gdy
  // obszar zniknął z mapy, zostaje „Nałóż na zaznaczone”.
  const wObszarze = zdany ? celeZObszaru(message, d) : null;
  const dozwolone = wObszarze ?? stan.cele;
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
  // Karta rysuje się od nowa, gdy ktoś wejdzie w obszar albo z niego wyjdzie: liczba wpisana przez gracza zostaje.
  const kluczPola = `${message.id}|${nr}|${d.razy ?? ""}`;
  pole.value = wpisaneRazy.get(kluczPola) ?? String(Number.isInteger(d.razy) ? d.razy : 1);
  pole.addEventListener("input", () => wpisaneRazy.set(kluczPola, pole.value));
  const razyZPola = () => liczbaRazy(pole.value);
  const dlaCelu = uuid => przeliczDlaCelu(message, d, nr, uuid, razyZPola());

  // Cele z niepustym efektem (0 przebić albo 0 Zaliczeń może nie zostawić nic).
  const cele = dozwolone.filter(c => !dlaCelu(c.aktor).pusty);
  // Przyciski bez celu z karty: widzą je tylko ci, którzy używają przedmiotu, ale opis widzą wszyscy.
  const bezCelu = zdany && (!!wObszarze || !d.cele.length);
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
    etykieta.dataset.tooltip = d.licznik ? `EL.Efekt.licznikOpis.${d.licznik}` : "EL.Efekt.ileRazyOpis";
    etykieta.append(`${L(d.licznik ? `EL.Efekt.licznik.${d.licznik}` : "EL.Efekt.ileRazy")} `, zeStrzalkami(pole));
    div.append(etykieta);
  }
  div.append(przyciski);

  // Opisy, które zależą od liczby w polu, odświeżają się po jej zmianie.
  const odswiez = [];
  // Atak i okrzyk „przebicia”: każdy cel ma swoje przebicia, więc opis wymienia efekt każdego celu (widzą go też ci
  // bez przycisków).
  const pokazOpis = () => {
    let tekst;
    if (!rosnacy && !silaZPrzebic) tekst = opisNakladania(d.zmianaSily ? dlaCelu("").dane : d);
    else if (poCelach && cele.length) tekst = cele.map(c => `${c.nazwa} (${opisNakladania(dlaCelu(c.aktor).dane)})`).join("; ");
    else tekst = opisNakladania(dlaCelu("").dane);
    opisTekst.textContent = tekst ? `: ${tekst}` : "";
  };
  odswiez.push(pokazOpis);
  pole.addEventListener("input", () => odswiez.forEach(f => f()));

  // Efekt z wyborem (atrybut, Przypadłości do zdjęcia): okno przed nałożeniem; `pamiec` trzyma wybór atrybutów dla
  // kolejnych celów „na zaznaczone”.
  // Efekt z kilku pól (Deszcz, `zPol`): jedno kliknięcie nakłada efekt tyle razy, ile pól z tej karty stoi na żetonie
  // celu, licząc nałożenia, które już są (rules/obszary.mjs → nalozeniaZPol).
  const naCel = async (uuid, pamiec = {}) => {
    const wybor = await wyborPrzyNalozeniu(dlaCelu(uuid).dane, uuid, pamiec);
    if (wybor === null) return;
    const ile = d.zPol ? nalozeniaZPol(polaPostaciZKarty(message.id, uuid), ilePowtorzen(nalozono, kluczNalozenia(uuid, nr))) : 1;
    for (let i = 0; i < ile; i++) await nalozZCzatu({ wiadomosc: message.id, cel: uuid, nr, razy: razyZPola(), ...(wybor ? { wybor } : {}) });
  };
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
    if (uzywa || wlasciciel(c.aktor)) dodaj(d.przycisk ?? F("EL.Efekt.nalozNa", { nazwa: c.nazwa }), () => naCel(c.aktor), c.aktor, d.napis ?? F("EL.Efekt.nalozonoNa", { nazwa: c.nazwa }));
  }
  if (zaznaczone) {
    dodaj(L("EL.Efekt.nalozZaznaczone"), async () => {
      const wybrane = [...game.user.targets].filter(t => t.actor);
      if (!wybrane.length) return ui.notifications.warn(L("EL.Efekt.brakCelu"));
      const pamiec = {};
      for (const t of wybrane) await naCel(t.actor.uuid, pamiec);
    });
  }
  if (naSiebie) dodaj(L("EL.Efekt.nalozNaSiebie"), () => naCel(d.aktor), d.aktor, L("EL.Efekt.nalozonoNaSiebie"));
  // Połączenie (Wichrzyciel 8): Okrzyk na co najmniej dwóch celach, kopia efektu z jednego na pozostałe (walka/okrzyki.mjs).
  if (uzywa && maPolaczenie(d, cele.length)) dodaj(L("EL.Okrzyk.polaczenie"), () => polaczenie(d, cele));
  // Nałożone bez własnego przycisku (na zaznaczone cele, samoczynnie, z obszaru): też napis, który cofa prawy klik.
  for (const w of wpisy) {
    if (zNapisem.has(w.dane?.cel) || wpisCelu(w.dane?.cel) !== w) continue;
    przyciski.append(utworzNapis(message, d.napis ?? F("EL.Efekt.nalozonoNa", { nazwa: w.nazwa }), w.klucz));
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
