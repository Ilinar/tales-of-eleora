/**
 * Arkana w Foundry (docs/MAGIA-PROJEKT.md, część 2 „Arkana”): Inkantacja Słowa Mocy w trwającej Formule, karta
 * efektów z przyciskami „Nałóż” i koniec formuły. Zasady (kolejność miejsc, koniec, karta efektów, Trudność,
 * obrażenia za porażkę, odchylenie) są w rules/arkana.mjs; wspólny stan Inkantacji, koszt, Zerwanie i koniec
 * zaklęcia w walka/magia.mjs.
 *
 * Przebieg: „Zacznij” przy formule wybiera formułę (flaga aktora `formulaArkanow`), a A/R przy słowie inkantuje je
 * w trwającej formule albo w wybranej. Każde słowo to osobny test Mocy z Trudnością słowa i polem Wzmocnień.
 * Po rzucie: −1 Akcji albo Reakcji, −1 Koncentracji, krok zapisany w `system.magia.inkantacja`. Słowo w złej
 * kolejności zrywa zaklęcie; gdy pasuje do pierwszego miejsca, zaczyna formułę od nowa. Po słowie, które wyzwala
 * formułę (i na jej końcu), czat dostaje kartę efektów: wszystkie słowa formuły, każde z ramką „Nałóż”, której pole
 * „Ile razy” ma Wzmocnienia tego słowa.
 */
import { ostrzezenieWymaganiaCelu } from "./wymagania-celu.mjs";
import { SYSTEM_ID, MAGIA, GRUPY_SLOW, SLOWO_WYLACZENIA } from "../config.mjs";
import { przeprowadzTest } from "./testy.mjs";
import { KLUCZ_OBRONY } from "./spor.mjs";
import { wierszeZaklecia, zerwijZaklecie, koniecZaklecia, kosztInkantacji, kartaObrazenZaBrak, poziomDlaPostaci, obszarNaKarte } from "./magia.mjs";
import { darmoweZWierszy, zachowujeKoncentracje } from "../rules/magia-zdolnosci.mjs";
import { poInkantacji } from "../rules/magia.mjs";
import {
  ocenSlowo, kartaWyzwolenia, trudnoscSlowa, trudnoscPodstawowa, obrazeniaZaPorazke, odchylenieSlowa, nastepneMiejsca, nazwaMiejsca,
  moznaZakonczyc, parsujBudowe, uwagiFormuly, opisWolnychSlow, obszarKarty, kosciPocisku, normalizuj
} from "../rules/arkana.mjs";
import { daneNakladania } from "./efekty-czasowe.mjs";
import { naCzat } from "../czat/wiadomosci.mjs";
import { oknoDialogu } from "../wyglad.mjs";
import { zapamietajPorazke } from "./heroizm-magii.mjs";
import { zapiszInkantacje, uwagiSlowa, ostatnieSlowa, poKarcieEfektow, trafieniaKarty } from "./zdarzenia-magii.mjs";

const L = k => game.i18n.localize(k);
const F = (k, d) => game.i18n.format(k, d);
const esc = t => foundry.utils.escapeHTML(String(t ?? ""));
const wzbogac = (html, item) => foundry.applications.ux.TextEditor.implementation.enrichHTML(html ?? "", { relativeTo: item });

/** Flaga aktora z id formuły wybranej przyciskiem „Zacznij” (albo ostatnio użytej). */
export const FLAGA_FORMULY = "formulaArkanow";

/** Miejsca formuły: z danych pochodnych, a gdy ich nie ma (dane surowe), z budowy. */
export const miejscaFormuly = formula => formula?.system?.miejsca ?? parsujBudowe(formula?.system?.budowa ?? "").miejsca;
const daneFormuly = formula => ({ miejsca: miejscaFormuly(formula), wyzwala: formula?.system?.wyzwala ?? "", przerwanie: !!formula?.system?.przerwanie });
const daneSlowa = item => ({ nazwa: item.name, grupa: item.system.grupa, pozaFormula: item.system.pozaFormula,
  formuly: item.system.formuly ?? [], wymagaSlow: item.system.wymagaSlow ?? [] });
const maSkrypt = (aktor, nazwa) => (aktor.system.skrypty ?? []).some(s => s.skrypt === nazwa);
/** Opcje oceny słowa z atutów postaci: Intencja Żywiołu (Słowo Żywiołu na miejscu Intencji). */
const opcjeOceny = aktor => ({ zywiolJakoIntencja: maSkrypt(aktor, "intencjaZywiolu") });
/** Ograniczenia formuły do uwagiFormuly (powtórzenia, dozwolone Projekcje). */
const ograniczeniaFormuly = formula => formula ? { nazwa: formula.name, bezPowtorzen: formula.system.bezPowtorzen ?? [],
  projekcje: formula.system.projekcje ?? [] } : null;

/**
 * Ostrzeżenia o ograniczeniach formuły i słowa (rules/arkana.mjs → uwagiFormuly): powtórzone słowo, Projekcja spoza
 * listy formuły, słowo spoza swoich formuł albo bez wymaganego słowa i za dużo Słów Żywiołów (Mieszanie Żywiołów).
 * Kroki dostają grupę słowa z przedmiotu na karcie. Słowo w złej kolejności ma już swoje ostrzeżenie.
 */
function uwagiOgraniczen(aktor, item, { formula, kroki, ocena, poza }) {
  if (ocena.wynik === "poza") return [];
  const krokiFormuly = ocena.wynik === "nowa" ? [] : kroki.map(k => ({ ...k, grupa: aktor.items.get(k.przedmiot)?.system?.grupa ?? "" }));
  const limitZywiolow = maSkrypt(aktor, "mieszanieZywiolow") ? MAGIA.arkana.slowaZywiolowMieszanie : MAGIA.arkana.slowaZywiolow;
  return uwagiFormuly(poza ? null : ograniczeniaFormuly(formula), krokiFormuly, daneSlowa(item), { rodzaj: ocena.rodzaj, limitZywiolow })
    .map(u => F(u.klucz, u.dane));
}

/** Trwająca formuła Arkanów (przedmiot na karcie) albo null. */
export function trwajacaFormula(aktor) {
  const ink = aktor.system.magia?.inkantacja;
  return ink?.forma === "arkana" ? aktor.items.get(ink.zrodlo) ?? null : null;
}

/** Formuła wybrana przyciskiem „Zacznij” albo ostatnio użyta (gdy nadal jest na karcie). */
export function wybranaFormula(aktor) {
  const item = aktor.items.get(aktor.getFlag(SYSTEM_ID, FLAGA_FORMULY) ?? "");
  return item?.type === "formula" ? item : null;
}

/** „Zacznij” przy formule: ta formuła obowiązuje przy następnym słowie (gdy nic nie trwa). */
export async function zacznijFormule(aktor, formula) {
  await aktor.setFlag(SYSTEM_ID, FLAGA_FORMULY, formula.id);
  ui.notifications.info(F("EL.Arkana.wybrana", { nazwa: formula.name }));
}

/**
 * Formuła dla słowa, gdy nic nie trwa: wybrana („Zacznij”, ostatnio użyta), jedyna na karcie albo z okna wyboru
 * (Shift: pierwsza z listy). Null: postać nie zna formuły albo zamknięto okno.
 */
async function formulaDlaSlowa(aktor, szybki) {
  const wybrana = wybranaFormula(aktor);
  if (wybrana) return wybrana;
  const formuly = aktor.items.filter(i => i.type === "formula").sort((a, b) => a.name.localeCompare(b.name, "pl"));
  if (!formuly.length) { ui.notifications.warn(L("EL.Arkana.brakFormuly")); return null; }
  if (formuly.length === 1 || szybki) return formuly[0];
  const opcje = formuly.map(i => `<option value="${i.id}">${esc(i.name)}</option>`).join("");
  const id = await foundry.applications.api.DialogV2.wait(oknoDialogu({
    window: { title: L("EL.Arkana.wybierzFormule") },
    content: `<label>${esc(L("TYPES.Item.formula"))} <select name="formula">${opcje}</select></label>`,
    buttons: [{ action: "ok", label: L("EL.Arkana.zacznij"), default: true, callback: (ev, b) => b.form?.elements.formula?.value ?? null }],
    rejectClose: false
  }));
  return id ? aktor.items.get(id) ?? null : null;
}

/** „2/3: Projekcja” albo opis słowa poza budową. */
function miejsceSlownie(ocena, miejsca) {
  if (ocena.wynik === "pozaFormula") return L("EL.Arkana.pozaFormula");
  if (ocena.miejsce > 0) return `${ocena.miejsce}/${miejsca.length}: ${nazwaMiejsca(miejsca[ocena.miejsce - 1])}`;
  if (ocena.wynik === "wolne") return L("EL.Arkana.wolneSlowo");
  if (ocena.wynik === "zamkniecie") return L("EL.Arkana.zamkniecie");
  return L("EL.Arkana.poKolei");
}

/** Ostrzeżenie w oknie testu przed słowem, które zerwie zaklęcie. */
function uwagaPrzedRzutem(ocena, formula, miejsca, kroki, inne) {
  if (inne) return F("EL.Magia.uwagaZerwanie", { nazwa: inne });
  const nastepne = nastepneMiejsca(miejsca, kroki).map(i => nazwaMiejsca(miejsca[i - 1])).join(L("EL.Arkana.albo"));
  if (ocena.wynik === "poza") return F("EL.Arkana.uwagaPoza", { formula: formula.name, nastepne: nastepne || L("EL.Arkana.nic") });
  if (ocena.wynik === "nowa") return F("EL.Arkana.uwagaNowa", { formula: formula.name });
  return "";
}

/**
 * Inkantacja Słowa Mocy z karty (A albo R przy słowie).
 * @param {Actor} aktor
 * @param {Item} item  Słowo Mocy
 * @param {{szybki?: boolean, koszt?: "akcja"|"reakcja"}} [o]
 */
export async function inkantujSlowo(aktor, item, { szybki = false, koszt = "akcja" } = {}) {
  const z = item.system;
  const m = aktor.system.magia;
  const ink = m.inkantacja;
  const trwa = trwajacaFormula(aktor);
  const poza = !!z.pozaFormula;
  const formula = poza ? null : trwa ?? await formulaDlaSlowa(aktor, szybki);
  if (!poza && !formula) return null;
  const miejsca = formula ? miejscaFormuly(formula) : [];
  const kroki = trwa ? ink.kroki ?? [] : [];
  const ocena = ocenSlowo({ miejsca }, kroki, daneSlowa(item), opcjeOceny(aktor));
  // Inne zaklęcie (proste, Wiara…) trwa: słowo formuły je zrywa. Słowo poza formułą niczego nie zrywa.
  const inne = !poza && ink?.forma && ink.forma !== "arkana" ? (ink.nazwa || L("EL.Magia.zaklecie")) : "";
  const spor = z.spor === "obrona";
  const gesty = !!m.gestyGotowe;
  const opcje = { zachowaj: false };
  const info = { id: item.id, wzmocnienia: 0, gesty };
  const opis = [await wzbogac(z.opis, item)];
  const adnotacje = m.adnotacje?.trim();
  if (adnotacje) opis.push(`<p><em>${esc(adnotacje)}</em></p>`);
  const k8 = z.odchylenie ? await new Roll("1d8").evaluate() : null;
  // Zawężenie efektów (Wolne Słowa, Telekineza, Szkoła Iluzji): grupa i rodzaj słowa, rodzaj zaklęcia, nazwa.
  const kontekst = { forma: "arkana", nazwa: item.name, grupy: [z.grupa, z.rodzaj ?? GRUPY_SLOW[z.grupa]?.rodzaj].filter(Boolean),
    rodzajZaklecia: z.rodzajZaklecia ?? "" };
  const poziom = poziomDlaPostaci(aktor, z.poziom, kontekst);
  const zp = { ...z, poziom: poziom.poziom };
  // Słowo poza formułą działa od razu: jego „Nałóż” i obszar są na karcie testu (obszar zmieniany w przedRzutem).
  const nakladanie = poza ? daneNakladania(aktor, item) : null;
  // Wskazany cel bez stanu z `czasowy.wymagaCelu` (Kokon: 3 poziomy Unieruchomienia): tylko ostrzeżenie.
  ostrzezenieWymaganiaCelu(aktor, item);
  const obszar = poza ? obszarNaKarte(aktor, item, 0, nakladanie) : null;
  // Zdarzenia magii (walka/zdarzenia-magii.mjs): Inkantacja za Reakcję ze zdolności z warunkiem, Wodne Oko, Bryzar.
  const rodzaj = ocena.rodzaj || z.rodzaj || "";
  const uwagi = [...uwagiOgraniczen(aktor, item, { formula, kroki: inne ? [] : kroki, ocena, poza }), ...uwagiSlowa(aktor, item, { koszt, formula, rodzaj })];
  // Pewny Chwyt (Karmazynowi Magowie 8): Inkantacja Na Kogoś jak atak z Zaskoczenia, więc cel broni się jak Zaskoczony.
  const zZaskoczenia = spor && maSkrypt(aktor, "pewnyChwyt");
  if (zZaskoczenia) uwagi.push(L("EL.Arkana.pewnyChwyt"));
  // Poza Granice (Wolni Magowie 10): co 4 Wzmocnienia Poziom słowa niższy o 1, więc pole Wzmocnień liczy Trudność od niego.
  const pozaGranice = !spor && maSkrypt(aktor, "pozaGranice") ? MAGIA.arkana.pozaGranice : 0;
  if (pozaGranice) uwagi.push(F("EL.Arkana.pozaGranice", { ile: pozaGranice }));

  // Pocisk: kości za jego Wzmocnienia w teście Alokacji. Zerwana formuła (inne zaklęcie, nowa formuła) się nie liczy.
  const pocisk = !poza && rodzaj === "alokacja" && !inne && !["nowa", "poza"].includes(ocena.wynik) ? kosciPocisku(kroki) : 0;

  const wynik = await przeprowadzTest(aktor, {
    tytul: item.name,
    podtytul: [formula?.name, miejsceSlownie(ocena, miejsca), poziom.napis].filter(Boolean).join(" · "),
    wiersze: [...wierszeZaklecia(aktor, item, { kontekst }), ...(pocisk ? [{ etykieta: "EL.Arkana.wzmocnieniaPocisku", wartosc: pocisk }] : [])], szybki,
    uwaga: [uwagaPrzedRzutem(ocena, formula, miejsca, kroki, inne), ...uwagi].filter(Boolean).join(" "),
    // Na Kogoś: test sporny przeciw Obronie celu (cel odpowiada przyciskiem obrony na karcie), więc bez Trudności.
    domyslnaTrudnosc: spor ? 0 : trudnoscSlowa(zp, 0),
    wzmocnienia: { wartosc: 0, poziom: zp.poziom, trudnosc: spor ? 0 : trudnoscPodstawowa(zp),
      ...(pozaGranice ? { pozaGranice, zPoziomu: !(Number(zp.trudnosc) > 0) } : {}) },
    spor: spor ? KLUCZ_OBRONY : null,
    przedRzutem: wybor => {
      opcje.zachowaj = zachowujeKoncentracje(wybor.wiersze);
      // Darmowe Wzmocnienia (Telekineza…) dochodzą do wpisanych, ale nie podnoszą Trudności.
      info.darmowe = darmoweZWierszy(wybor.wiersze);
      info.wzmocnienia = (wybor.wzmocnienia ?? 0) + info.darmowe;
      info.zachowaj = opcje.zachowaj;
      if (obszar) Object.assign(obszar, obszarNaKarte(aktor, item, info.wzmocnienia, nakladanie));
    },
    dodatki: { img: item.img, opis: opis.join(""), zaklecie: info, ...(zZaskoczenia ? { zZaskoczenia: true } : {}),
      // Pole „Ile razy” bierze Wzmocnienia z karty testu (zaklecie.wzmocnienia).
      ...(poza ? { nakladanie } : {}), ...(obszar ? { obszar } : {}) },
    dodatkoweRzuty: k8 ? [k8] : []
  });
  if (!wynik) return null;

  const { sukcesy, trudnosc, zdany } = wynik.ocena;
  // Formuła z obszarem trafia tych, którzy staną w położonym obszarze, więc wskazani klawiszem T jeszcze się nie liczą.
  const wczesniejsze = !trwa || inne || ocena.wynik === "nowa" ? [] : kroki.map(k => aktor.items.get(k.przedmiot));
  const zObszarem = !!formula && [...wczesniejsze, item].some(i => i && obszarNaKarte(aktor, i));
  const ostatnie = ostatnieSlowa(aktor, item, { rodzaj, formula, obszar: zObszarem });
  const krok = { przedmiot: item.id, nazwa: item.name, rodzaj: ocena.rodzaj, miejsce: ocena.miejsce, wzmocnienia: info.wzmocnienia,
    sukcesy, trudnosc, udany: zdany, wiadomosc: wynik.message?.id ?? "" };

  // Inne zaklęcie albo poprzednia formuła (słowo zaczyna nową): najpierw Zerwanie, potem koszt tej Inkantacji.
  if (inne) await zerwijZaklecie(aktor, "nowe");
  else if (ocena.wynik === "nowa") await zerwijZaklecie(aktor, "kolejnosc");

  const s = aktor.system;
  const zmiany = { ...kosztInkantacji(s, koszt) };
  if (gesty) zmiany["system.magia.gestyGotowe"] = false;
  // Słowo spoza formuły, gdy nic nie trwa, to zaklęcie, które od razu się kończy: Koncentracja nie spada.
  else if (!opcje.zachowaj && !(poza && !s.magia.inkantacja?.forma)) zmiany["system.magia.koncentracjaMod"] = s.magia.koncentracjaMod - MAGIA.spadekZaInkantacje;
  let stan = null;
  if (poza) {
    if (s.magia.inkantacja?.forma) zmiany["system.magia.inkantacja.wTurze"] = true;
  } else if (ocena.wynik !== "poza") {
    const baza = ocena.wynik === "nowa" || inne || !trwa ? null : s.magia.inkantacja;
    stan = poInkantacji(baza, { forma: "arkana", zrodlo: formula.id, nazwa: formula.name, krok }).inkantacja;
    zmiany["system.magia.inkantacja"] = stan;
    zmiany[`flags.${SYSTEM_ID}.${FLAGA_FORMULY}`] = formula.id;
  }
  await aktor.update(zmiany);
  // Pamięć walki: Inkantacja słowa (Nowa Forma, Ciągłość…), zapamiętane wartości i karta Ataku Okazyjnego.
  await zapiszInkantacje(aktor, { forma: "arkana", rodzaj, grupa: z.grupa, rodzajZaklecia: z.rodzajZaklecia ?? "", koszt, ostatnie });
  // Słowo poza formułą działa od razu, więc to wyzwolenie zaklęcia (Taktyka Magiczna).
  if (poza) await poKarcieEfektow(aktor, null, [{ nazwa: item.name, rodzaj }]);

  // Nieudane słowo i tak działa; rzucający dostaje obrażenia za brakujące sukcesy (w sporze: do wyniku Obrony).
  const kartaBraku = !spor && !zdany ? await kartaObrazenZaBrak(aktor, item.name, obrazeniaZaPorazke(sukcesy, trudnosc)) : null;
  const odchylenie = z.odchylenie ? await kartaOdchylenia(aktor, item, { spor, sukcesy, trudnosc, k8: k8.total }) : null;
  // Kość Heroizmu wydana na ten test zmniejszy obrażenia i odchylenie (walka/magia.mjs, rodzaj „brak”).
  if (kartaBraku) await zapamietajPorazke(wynik.message, { rodzaj: "brak", aktor: aktor.uuid, nazwa: item.name, karta: kartaBraku.id,
    ...(odchylenie ? { odchylenie: { wiadomosc: odchylenie.id, k8: k8.total } } : {}) });
  // Inne zaklęcie już zerwało to słowo (wyżej), więc druga karta Zerwania nie powstaje.
  if (ocena.wynik === "poza") return inne ? wynik : zerwijZaklecie(aktor, "kolejnosc", { forma: "arkana" }).then(() => wynik);
  if (poza || !stan) return wynik;

  const karta = kartaWyzwolenia(daneFormuly(formula), stan.kroki, { karta: stan.karta ?? 0, koniec: ocena.koniec });
  if (karta) {
    await kartaEfektow(aktor, formula, karta);
    if (!ocena.koniec) await aktor.update({ "system.magia.inkantacja.karta": stan.kroki.length });
  }
  // Powrót do zdrowia (Brązowi Magowie): Zamknięcie Formuły Welesa leczy 1 punkt życia za każde Przebicie tego testu.
  if (ocena.koniec && formula.name === FORMULA_POWROTU_DO_ZDROWIA) await kartaPowrotuDoZdrowia(aktor, Math.max(0, sukcesy - trudnosc));
  if (ocena.koniec) await koniecZaklecia(aktor);
  return wynik;
}

/** Formuła, której Zamknięcie leczy ze zdolnością Powrót do zdrowia (skrypt `powrotDoZdrowia`). */
const FORMULA_POWROTU_DO_ZDROWIA = "Formuła Welesa";

/**
 * Karta „Nałóż” z leczeniem Powrotu do zdrowia: efekt czasowy zdolności, „Ile razy” równe Przebiciom testu Zamknięcia.
 * Leczenie idzie tylko na rzucającego.
 */
async function kartaPowrotuDoZdrowia(aktor, przebicia) {
  const x = (aktor.system.skrypty ?? []).find(k => k.skrypt === "powrotDoZdrowia");
  const item = x && aktor.items.get(x.id);
  if (!item || przebicia <= 0) return;
  const d0 = daneNakladania(aktor, item, { razy: przebicia });
  if (!d0) return;
  // Leczenie tylko na rzucającego, bez wyboru celu (jak Wezwanie Inwokacji na siebie, walka/wiara.mjs).
  const d = { ...d0, cele: [{ aktor: aktor.uuid, nazwa: aktor.name }], tylkoCele: true };
  await naCzat(`<p>${esc(F("EL.Arkana.powrotDoZdrowia", { zrodlo: item.name, ile: przebicia }))}</p>`, { aktor, nakladanie: [{ ...d, uzycie: true }] });
}

/** Karta odchylenia (Na Kogoś, Na Miejsce): metry i kierunek z 1k8. W sporze liczba zależy od wyniku Obrony celu. */
async function kartaOdchylenia(aktor, item, { spor, sukcesy, trudnosc, k8 }) {
  const kierunek = k => L(`EL.Rzut.kierunek.${k}`);
  if (spor) {
    const k = odchylenieSlowa(0, 1, k8).kierunek;
    return naCzat(`<p><strong>${esc(item.name)}</strong>: ${esc(F("EL.Arkana.odchylenieSpor", { kierunek: kierunek(k), k8 }))}</p>`, { aktor });
  }
  return naCzat(trescOdchylenia(item.name, { sukcesy, trudnosc, k8 }), { aktor });
}

/** Treść karty odchylenia poza sporem (Kość Heroizmu pisze ją jeszcze raz: walka/magia.mjs, rodzaj „brak”). */
export function trescOdchylenia(nazwa, { sukcesy, trudnosc, k8 }) {
  const o = odchylenieSlowa(sukcesy, trudnosc, k8);
  const tekst = o.kierunek ? F("EL.Arkana.odchylenie", { metry: o.metry, kierunek: L(`EL.Rzut.kierunek.${o.kierunek}`), k8 }) : L("EL.Arkana.celnie");
  return `<p><strong>${esc(nazwa)}</strong>: ${esc(tekst)}</p>`;
}

/**
 * Karta efektów formuły: lista słów (nowe od poprzedniej karty pogrubione) i ramka „Nałóż” przy każdym słowie, które
 * ma efekt; pole „Ile razy” ma Wzmocnienia słowa razem z darmowymi z atutów i zdolności (darmowe Wzmocnienia z innych
 * słów gracz dopisuje w tym polu). Słowo z obszarem (Projekcja Formy: pole `obszar`) daje przycisk „Połóż obszar”
 * z efektami, które w ten obszar trafiają (rules/arkana.mjs → obszarKarty); kolejna Alokacja bierze kształt ostatniej
 * Projekcji formuły. Przy kilku polach (Deszcz) „Nałóż” tych efektów liczy pola na każdym celu.
 */
export async function kartaEfektow(aktor, formula, { slowa, nowe }) {
  const wiersze = slowa.map((k, i) => {
    const czesci = [esc(k.nazwa)];
    if (k.wzmocnienia) czesci.push(esc(F("EL.Arkana.zWzmocnieniami", { ile: k.wzmocnienia })));
    if (!k.udany) czesci.push(esc(L("EL.Arkana.nieudane")));
    const tekst = czesci.join(" · ");
    return `<li>${i >= nowe ? `<strong>${tekst}</strong>` : tekst}</li>`;
  });
  // `uzycie`: karta efektów to użycie słów (wiadomość bez karty testu), więc przy ustawieniu „System nakłada sam”
  // efekty trafiają na cele bez klikania (walka/efekty-czasowe.mjs → nalozSamo). Nieudane słowo też działa.
  // Tylko słowa nowe od poprzedniej karty: starsze już nałożyła tamta karta, a ponowne nałożenie liczyłoby czas
  // efektu od nowa i zadało obrażenia drugi raz. Ich „Nałóż” zostaje do kliknięcia. Wyjątek: starsze słowa, które ta
  // karta niesie w nowy obszar (kolejna Alokacja albo Projekcja): one działają na postacie w tym obszarze.
  const przedmioty = slowa.map(k => aktor.items.get(k.przedmiot) ?? null);
  const uklad = obszarKarty(slowa.map((k, i) => ({ rodzaj: k.rodzaj, grupa: przedmioty[i]?.system.grupa ?? "",
    maObszar: !!przedmioty[i] && !!obszarNaKarte(aktor, przedmioty[i]) })), nowe);
  const projekcja = uklad.zrodlo < 0 ? null : przedmioty[uklad.zrodlo];
  const ksztalt = projekcja ? obszarNaKarte(aktor, projekcja, slowa[uklad.zrodlo].wzmocnienia) : null;
  // Kilka pól z jednej karty (Deszcz: pole `obszar.pola`): efekt trafia cel tyle razy, ile pól na nim stoi, więc jego
  // „Nałóż” działa wiele razy i liczy pola z tej karty (walka/efekty-czasowe.mjs → ramkaNakladania).
  const zPol = (ksztalt?.pola ?? 0) > 1 ? { wielokrotny: true, zPol: true } : {};
  const ramki = slowa.map((k, i) => {
    const d = przedmioty[i] ? daneNakladania(aktor, przedmioty[i], { razy: k.wzmocnienia }) : null;
    if (!d) return null;
    const wObszarze = uklad.wObszarze.includes(i);
    return { wObszarze, d: { ...d, ...(i >= nowe || wObszarze ? { uzycie: true } : {}), ...(wObszarze ? zPol : {}) } };
  }).filter(Boolean);
  const nakladanie = ramki.map(r => r.d);
  const tekst = `<p>${esc(F("EL.Arkana.kartaEfektow", { nazwa: aktor.name, formula: formula.name }))}</p><ul>${wiersze.join("")}</ul>`
    + (nakladanie.length ? "" : `<p><em>${esc(L("EL.Arkana.bezEfektow"))}</em></p>`);
  const obszar = projekcja ? obszarNaKarte(aktor, projekcja, slowa[uklad.zrodlo].wzmocnienia, ramki.filter(r => r.wObszarze).map(({ d: { uzycie, ...d } }) => d)) : null;
  if (obszar) {
    // Słowo Wyłączenie: mag wskazuje w oknie po położeniu, na kogo zaklęcie działa.
    if (slowa.some(k => normalizuj(k.nazwa) === normalizuj(SLOWO_WYLACZENIA))) obszar.wybor = true;
    // Kogo ta formuła trafiła wcześniej w tej turze i co dopisać po położeniu (walka/zdarzenia-magii.mjs).
    const trafienia = trafieniaKarty(aktor, formula, slowa.slice(nowe), { pierwszaKarta: !nowe });
    if (trafienia) obszar.trafienia = trafienia;
  }
  const wiadomosc = await naCzat(tekst, { aktor, nakladanie: nakladanie.length ? nakladanie : null, flagi: obszar ? { obszar } : {} });
  // Wyzwolenie formuły, trafienia Projekcją i Iluzje w pamięci walki (walka/zdarzenia-magii.mjs).
  await poKarcieEfektow(aktor, formula, slowa.slice(nowe), { obszar: !!obszar });
  return wiadomosc;
}

/**
 * „Zakończ” przy trwającej formule (gdy wolno ją już skończyć albo ma przerwanie): karta efektów słów, których
 * jeszcze nie pokazała, i koniec zaklęcia.
 */
export async function zakonczFormule(aktor) {
  const formula = trwajacaFormula(aktor);
  if (!formula) return koniecZaklecia(aktor);
  const ink = aktor.system.magia.inkantacja;
  const karta = kartaWyzwolenia(daneFormuly(formula), ink.kroki ?? [], { karta: ink.karta ?? 0, koniec: true });
  if (karta) await kartaEfektow(aktor, formula, karta);
  return koniecZaklecia(aktor);
}

/**
 * Dane sekcji „Arkana” na karcie postaci: formuły z budową jako rzędem okienek (trwająca pokazuje wypowiedziane słowa
 * i następne miejsce) i Słowa Mocy według rodzaju; słowa, które nie pasują do następnego miejsca, są wyszarzone.
 * @returns {{formuly: object[], rodzaje: object[], trwa: boolean}}
 */
export function daneSekcjiArkanow(aktor) {
  const ink = aktor.system.magia?.inkantacja ?? {};
  const trwa = trwajacaFormula(aktor);
  const wybrana = trwa ?? wybranaFormula(aktor);
  const kroki = trwa ? ink.kroki ?? [] : [];
  const formuly = aktor.items.filter(i => i.type === "formula").sort((a, b) => a.name.localeCompare(b.name, "pl")).map(f => {
    const miejsca = miejscaFormuly(f);
    const tej = trwa?.id === f.id;
    const nastepne = tej ? nastepneMiejsca(miejsca, kroki) : [1];
    return {
      id: f.id, name: f.name, img: f.img, trwa: tej, wybrana: wybrana?.id === f.id && !trwa,
      mozeZakonczyc: tej && moznaZakonczyc(daneFormuly(f), kroki),
      bledy: (f.system.bledyBudowy ?? []).join(" "),
      miejsca: miejsca.map((mm, i) => ({
        nazwa: nazwaMiejsca(mm), wiele: mm.wiele, nastepne: (tej || wybrana?.id === f.id) && nastepne.includes(i + 1),
        slowa: tej ? kroki.filter(k => k.miejsce === i + 1).map(k => ({ nazwa: k.nazwa, wzmocnienia: k.wzmocnienia, udany: k.udany })) : []
      })),
      wolne: tej ? opisWolnychSlow(kroki) : ""
    };
  });
  const miejsca = wybrana ? miejscaFormuly(wybrana) : null;
  const rodzaje = ["intencja", "projekcja", "alokacja", "wolne"].map(r => ({
    rodzaj: r, etykieta: `EL.Arkana.rodzaj.${r}`,
    lista: aktor.items.filter(i => i.type === "slowo" && (GRUPY_SLOW[i.system.grupa]?.rodzaj ?? "wolne") === r)
      .sort((a, b) => a.system.poziom - b.system.poziom || a.name.localeCompare(b.name, "pl"))
      .map(i => {
        const wynik = miejsca ? ocenSlowo({ miejsca }, kroki, daneSlowa(i), opcjeOceny(aktor)).wynik : "pasuje";
        return {
          id: i.id, name: i.name, img: i.img, poziom: i.system.poziom, trudnosc: trudnoscPodstawowa(i.system),
          grupa: GRUPY_SLOW[i.system.grupa] ? `EL.Arkana.grupa.${i.system.grupa}` : "", spor: i.system.spor === "obrona",
          niePasuje: wynik === "poza" || wynik === "nowa"
        };
      })
  })).filter(g => g.lista.length);
  return { formuly, rodzaje, trwa: !!trwa };
}
