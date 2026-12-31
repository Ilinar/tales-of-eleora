/**
 * Preparaty alchemiczne w walce z atutów (config.PREPARATY_ATUTOW): Podpalona Broń, Tatuaż Mazari: Salamandra i Ropucha.
 * Użycie atutu z listy akcji pyta o recepturę i zakłada na postać efekt czasowy z polem `preparat`. Póki trwa, okno
 * ataku ma pozycję preparatu (karta ataku pokazuje jego efekt na celu), a po obronie czat pokazuje efekt na atakującym.
 * Obliczenia: rules/skrypty.mjs.
 */
import { IKONY_PRZEDMIOTOW, PREPARATY_ATUTOW, RODZAJE_RECEPTUR, OBSZAR_PREPARATU } from "../config.mjs";
import { przypomnijLek, nazwyPreparatu } from "./polozenie-tury.mjs";
import { preparatyPostaci, preparatyObroncy } from "../rules/skrypty.mjs";
import { naCzat } from "../czat/wiadomosci.mjs";
import { daneNakladania } from "./efekty-czasowe.mjs";
import { truciznaNaBron } from "./trucizny.mjs";
import { atakuj } from "./atak.mjs";
import { daneObszaruKarty } from "./obszary.mjs";
import { zostawMine } from "./obszary-petardy.mjs";
import { napisObrazen } from "../apps/okno-testu.mjs";
import { przeprowadzTest, wierszeTestu } from "./testy.mjs";
import { zdarzenieUzycia, ZDARZENIE_PREPARATU } from "../rules/pamiec.mjs";
import { recepturyPodReka } from "../rules/obszary-zdolnosci.mjs";
import { obszarWybuchu } from "./obszary-zdolnosci.mjs";
import { bronRzutu, nakladaniePiromana, odchyleniePreparatu, KIERUNKI_K8, TRUDNOSC_RZUTU, PREMIA_WIECEJ_PROCHU, OBRAZENIA_AKADEMII } from "../rules/rzut.mjs";
import { oknoDialogu } from "../wyglad.mjs";
import { tatuazePostaci, aktywowaneTatuaze, zdarzeniaTatuazy } from "../rules/tatuaze.mjs";

const L = k => game.i18n.localize(k);
const F = (k, d) => game.i18n.format(k, d);
const e = s => foundry.utils.escapeHTML(s ?? "");

/** Opis receptury jako zwykły tekst (karta czatu ataku pokazuje go bez HTML). */
function samTekst(html) {
  const div = document.createElement("div");
  div.innerHTML = html ?? "";
  return div.textContent.replace(/\s+/g, " ").trim();
}

/** Okno wyboru receptury (gdy postać zna kilka pasujących). */
export async function wybierzRecepture(atut, receptury) {
  const opcje = receptury.map(r => `<option value="${r.id}">${e(r.name)}</option>`).join("");
  return foundry.applications.api.DialogV2.wait(oknoDialogu({
    window: { title: atut.name },
    content: `<label>${L("EL.Preparat.wybierz")} <select name="receptura">${opcje}</select></label>`,
    buttons: [{ action: "ok", label: L("EL.Zdolnosc.uzyj"), default: true, callback: (ev, przycisk) => przycisk.form?.elements.receptura?.value ?? null }],
    rejectClose: false
  }));
}

/**
 * Użycie atutu z preparatem: wybór receptury, koszt (śledzi, nie blokuje), efekt czasowy na postaci i wiadomość w czacie.
 * Ten sam atut użyty ponownie zastępuje poprzedni preparat.
 * @param {Actor} aktor
 * @param {Item} atut  atut ze skryptem z PREPARATY_ATUTOW
 * @param {{koszt?: "akcja"|"reakcja"|"darmowa", szybki?: boolean}} [o]
 */
export async function uzyjPreparatu(aktor, atut, { koszt = "akcja", szybki = false } = {}) {
  const cfg = PREPARATY_ATUTOW[atut?.system?.skrypt];
  if (!cfg) return null;
  const receptury = aktor.items.filter(i => i.type === "receptura" && i.system.rodzaj === cfg.rodzaj)
    .sort((a, b) => a.name.localeCompare(b.name, "pl"));
  if (!receptury.length) {
    ui.notifications.warn(F("EL.Preparat.brak", { rodzaj: L(RODZAJE_RECEPTUR[cfg.rodzaj]?.etykieta ?? "") }));
    return null;
  }
  let receptura = receptury[0];
  if (!szybki && receptury.length > 1) {
    const id = await wybierzRecepture(atut, receptury);
    if (!id) return null;
    receptura = aktor.items.get(id) ?? receptura;
  }
  if (koszt === "akcja") await aktor.uzyjAkcji();
  else if (koszt === "reakcja") await aktor.uzyjReakcji();

  const klucz = `preparat:${atut.id}`;
  const stare = aktor.items.filter(i => i.type === "efekt" && i.system.klucz === klucz).map(i => i.id);
  if (stare.length) await aktor.deleteEmbeddedDocuments("Item", stare);
  const preparat = { skrypt: atut.system.skrypt, zrodlo: atut.name, nazwa: receptura.name, opis: samTekst(receptura.system.opis), receptura: receptura.id };
  // „Do końca tury”: tury liczy ten, kto teraz ma turę w walce postaci (Podpalona Broń jako reakcja w cudzej turze).
  const walka = game.combats.find(c => c.started && c.combatants.some(x => x.actor?.uuid === aktor.uuid));
  const liczacy = (cfg.turaBiezaca && walka?.combatant?.actor?.uuid) || aktor.uuid;
  await aktor.createEmbeddedDocuments("Item", [{
    name: `${atut.name}: ${receptura.name}`, type: "efekt", img: receptura.img || IKONY_PRZEDMIOTOW.efekt,
    system: { efekty: [], stany: [], tury: cfg.tury, swiezy: false, zrodlo: `${aktor.name}: ${atut.name}`, klucz, aktywna: true,
      koniec: cfg.koniec, uzywajacy: liczacy, preparat }
  }]);
  // Tatuaż Mazari aktywowany tym preparatem (Salamandra, Ropucha): pamięć walki (Wyostrzone Zmysły, rules/tatuaze.mjs).
  const tatuaze = zdarzeniaTatuazy(aktywowaneTatuaze(tatuazePostaci(aktor.items), { preparat: atut.system.skrypt }));
  // Preparat użyty (Wycofanie: ruch po Preparacie).
  await aktor.zapiszZdarzenia([...tatuaze, ZDARZENIE_PREPARATU]);
  const czas = cfg.tury > 0 ? F("EL.Efekt.ileTur", { ile: cfg.tury }) : L("EL.Efekt.bezLimitu");
  // Tatuaż Salamandry: przycisk „Nałóż” efektu oliwy na zaznaczonych (Marsz Ognia: przeciwnicy, obok których postać
  // przejdzie), a z Wybuchem przycisk „Połóż obszar” podstawowej Oliwy (walka/obszary-zdolnosci.mjs).
  const salamandra = atut.system.skrypt === "salamandra";
  const oliwa = salamandra ? daneNakladania(aktor, receptura) : null;
  const obszar = salamandra ? obszarWybuchu(aktor, receptura) : null;
  return naCzat(`<h3>${e(atut.name)}: ${e(receptura.name)}</h3><p><em>${e(L(`EL.Zdolnosc.rodzaj.${koszt}`))} · ${e(czas)}</em></p>`
    + `<p>${e(F("EL.Preparat.czat", { nazwa: aktor.name, preparat: receptura.name }))}</p>${preparat.opis ? `<p>${e(preparat.opis)}</p>` : ""}`
    + (obszar ? `<p>${e(F("EL.Obszar.Oliwa.wybuch", { zrodlo: obszar.zrodlo }))}</p>` : ""),
  { aktor, ...(oliwa ? { nakladanie: { ...oliwa, cele: [] } } : {}), ...(obszar ? { flagi: { obszar } } : {}) });
}

/**
 * Preparat z listy akcji (efekt „darmowe: preparatReakcja”, Alchemik: Zawsze pod ręką): wybór receptury postaci poza
 * rzucanymi (config.PREPARATY_RZUCANE: wymagają Ataku), koszt (śledzi, nie blokuje), −1 sztuka, gdy postać ma ich
 * kilka na karcie, i karta w czacie z opisem i przyciskiem „Nałóż” efektu receptury. Na kogo działa, decyduje gracz.
 * Bomba Dymna (Cień, skrypt `bombaDymna`): na liście są też Pyły, a wybrany Pył idzie do rzutu preparatem (rzucPreparat)
 * w ramach tej samej reakcji, z przyciskiem „Połóż obszar”. Wybrana trucizna idzie na broń albo dłoń (walka/trucizny.mjs).
 * @param {Actor} aktor
 * @param {{nazwa: string}} z  pozycja listy akcji
 * @param {{koszt?: "akcja"|"reakcja"|"darmowa", szybki?: boolean, ulga?: string}} [o]  `ulga`: źródło innego kosztu
 * @returns {Promise<ChatMessage|null>}  null: brak receptury albo zamknięte okno
 */
export async function uzyjReceptury(aktor, z, { koszt = "reakcja", szybki = false, ulga = "" } = {}) {
  const bombaDymna = (aktor.system.skrypty ?? []).some(x => x.skrypt === "bombaDymna");
  const receptury = recepturyPodReka(aktor.items.filter(i => i.type === "receptura"), { pyl: bombaDymna })
    .sort((a, b) => a.name.localeCompare(b.name, "pl"));
  if (!receptury.length) {
    ui.notifications.warn(L("EL.Preparat.brakDoUzycia"));
    return null;
  }
  let receptura = receptury[0];
  if (!szybki && receptury.length > 1) {
    const id = await wybierzRecepture({ name: z.nazwa }, receptury);
    if (!id) return null;
    receptura = aktor.items.get(id) ?? receptura;
  }
  // Bomba Dymna: Pył się rzuca (w przeciwnika albo w miejsce); koszt i sztukę liczy rzut.
  if (receptura.system.rodzaj === "pyl") return rzucPreparat(aktor, { receptura, z, szybki, koszt });
  // Trucizna idzie na broń albo dłoń (Szybkie Trucie, Truciciel): koszt i sztukę liczy nałożenie (walka/trucizny.mjs).
  if (receptura.system.rodzaj === "trucizna") return truciznaNaBron(aktor, receptura, { koszt, szybki, zrodlo: z.nazwa });
  if (koszt === "akcja") await aktor.uzyjAkcji();
  else if (koszt === "reakcja") await aktor.uzyjReakcji();
  // Lęk przed Alchemią: preparat użyty na polu postaci, więc przypomnienie dla tych, którzy stoją obok niej.
  await przypomnijLek(aktor, "lekPrzedAlchemia", nazwyPreparatu(receptura), { co: receptura.name });
  // Sztuki przy sobie: 0 znaczy, że postać ich nie liczy (śledzi, nie blokuje), więc nic nie ubywa.
  const ilosc = receptura.system.ilosc ?? 0;
  if (ilosc > 0) await receptura.update({ "system.ilosc": ilosc - 1 });
  await aktor.zapiszZdarzenia([ZDARZENIE_PREPARATU]);
  const nazwaKosztu = L(`EL.Zdolnosc.rodzaj.${koszt}`);
  const tekstKosztu = ulga ? F("EL.Ulga.wiersz", { zrodlo: ulga, koszt: nazwaKosztu }) : nazwaKosztu;
  const zostalo = ilosc > 0 ? F("EL.Preparat.zostalo", { ile: ilosc - 1 }) : "";
  const opis = samTekst(receptura.system.opis);
  const nakladanie = daneNakladania(aktor, receptura);
  return naCzat(`<h3>${e(z.nazwa)}: ${e(receptura.name)}</h3><p><em>${e([tekstKosztu, zostalo].filter(Boolean).join(" · "))}</em></p>`
    + `<p>${e(F("EL.Preparat.czat", { nazwa: aktor.name, preparat: receptura.name }))}</p>${opis ? `<p>${e(opis)}</p>` : ""}`,
  { aktor, ...(nakladanie ? { nakladanie: { ...nakladanie, uzycie: true } } : {}) });
}

/** Dane przycisku „Nałóż” ze zdolności przy rzucie recepturą (Piroman, Zmyłka): reszta pól z receptury i postaci. */
const pelneNakladanie = (aktor, receptura, cele, x) => ({ img: receptura.img, aktor: aktor.uuid, zrodlo: `${aktor.name}: ${x.nazwa}`,
  liczy: aktor.uuid, coIle: 1, efekty: [], stany: [], cele, ...x });

/**
 * Przyciski „Nałóż” rzutu recepturą: efekt receptury (null, gdy go nie ma) i przy Oliwie zdolności Piromana. Te same
 * dane trafiają do obszaru z karty rzutu i z panelu „Obszary na mapie” (walka/obszary.mjs → polozZKarty).
 * @param {Actor} aktor
 * @param {Item} receptura
 * @param {{aktor: string, nazwa: string}[]} [cele]  cele przycisków Piromana (efekt receptury ma zaznaczone żetony)
 * @returns {(object|null)[]}
 */
export function nakladanieRzutu(aktor, receptura, cele = []) {
  const efekt = daneNakladania(aktor, receptura);
  const piroman = receptura.system.rodzaj === "oliwa" ? nakladaniePiromana(efekt, aktor.system.skrypty ?? []) : [];
  return [efekt, ...piroman.map(x => pelneNakladanie(aktor, receptura, cele, x))];
}

/** Przyciski „Nałóż” z efektem receptury (pole `czasowy`), jeśli go ma. `cele`: na kogo. */
export function nakladanieReceptury(aktor, recepturaId, cele = null) {
  const d = daneNakladania(aktor, aktor.items.get(recepturaId));
  if (d && cele) d.cele = cele;
  return d;
}

/**
 * Po obronie: preparaty obrońcy, które działają na atakującego (Salamandra przy każdym ataku, Ropucha przy trafieniu),
 * jako wiadomość z opisem receptury i jej przyciskiem „Nałóż” na atakującego.
 */
export async function preparatyPoObronie(obronca, atakujacy, { trafienie = false, odnosnik = null, poZmianie = false } = {}) {
  for (const p of preparatyObroncy(preparatyPostaci(obronca.items.contents), { trafienie, tylkoZalezne: poZmianie })) {
    const nakladanie = nakladanieReceptury(obronca, p.receptura, [{ aktor: atakujacy.uuid, nazwa: atakujacy.name }]);
    // Ropucha (tylko przy trafieniu): przycisk liczy trafienie z aktualnej karty ataku.
    if (nakladanie && odnosnik && PREPARATY_ATUTOW[p.skrypt]?.gdyAtakowany === "trafienie") nakladanie.zAtaku = { ...odnosnik, warunek: "trafienie" };
    await naCzat(`<h3>${e(p.zrodlo)}: ${e(p.nazwa)}</h3>`
      + `<p>${e(F("EL.Preparat.naAtakujacego", { nazwa: obronca.name, cel: atakujacy.name, preparat: p.nazwa }))}</p>`
      + (p.warunek ? `<p><em>${e(L(p.warunek))}</em></p>` : "") + (p.opis ? `<p>${e(p.opis)}</p>` : ""),
    { aktor: obronca, ...(nakladanie ? { nakladanie } : {}) });
  }
}

/* ---------- Rzut preparatem (rules/rzut.mjs) ---------- */

/** Pozycja okna rzutu Petardą: Więcej Prochu (Saper), zaznaczona sama po tej reakcji w tej turze. */
function wierszWiecejProchu(aktor, rodzaj) {
  const wp = rodzaj === "petarda" ? (aktor.system.skrypty ?? []).find(x => x.skrypt === "wiecejProchu") : null;
  if (!wp) return [];
  const uzyte = aktor.licznikZdarzen()(zdarzenieUzycia(NAZWA_WIECEJ_PROCHU), "tura") > 0;
  return [{ etykieta: wp.zrodlo || NAZWA_WIECEJ_PROCHU, wartosc: 0, premiaObrazen: PREMIA_WIECEJ_PROCHU, aktywne: uzyte,
    opis: napisObrazen(PREMIA_WIECEJ_PROCHU) }];
}
const NAZWA_WIECEJ_PROCHU = "Więcej Prochu";

/**
 * Co robi Saper z Petardą: „rzut” (wybuch od razu), „mina” (rzut, a Petarda czeka jako Mina: Opóźniony zapłon) albo
 * „zostaw” (Mina na własnym polu: Mina). Bez tych zdolności i przy Shift: „rzut”. Null: zamknięte okno.
 */
async function wyborPetardy(receptura, skrypty, { szybki = false } = {}) {
  const mina = skrypty.some(x => x.skrypt === "mina");
  const zaplon = skrypty.some(x => x.skrypt === "opoznionyZaplon");
  if (szybki || (!mina && !zaplon)) return "rzut";
  const buttons = [{ action: "rzut", label: L("EL.Obszar.Mina.rzut"), default: true }];
  if (zaplon) buttons.push({ action: "mina", label: L("EL.Obszar.Mina.rzutMina") });
  if (mina) buttons.push({ action: "zostaw", label: L("EL.Obszar.Mina.zostaw") });
  return foundry.applications.api.DialogV2.wait(oknoDialogu({
    window: { title: receptura.name },
    content: `<p>${e(L("EL.Obszar.Mina.wybor"))}</p>`,
    buttons,
    rejectClose: false
  }));
}

/**
 * Rzut preparatem: przycisk „Rzuć” w panelu Alchemii, Podpalenie (Piroman) i Zmyłka (Saper) z listy akcji.
 * Ze wskazanym przeciwnikiem okno ataku Alchemią (spór z Obroną, karta z przyciskami obrony i „Nałóż” dla trafionych),
 * bez wskazanego test Alchemii w miejsce z Trudnością 4 i wpis w czacie, gdzie spadł preparat. Zużywa koszt (Akcję)
 * i jedną sztukę (gdy postać liczy sztuki). Karta ma przycisk „Połóż obszar” (Oliwa, Pył, Petarda; walka/obszary.mjs):
 * gracz kładzie obszar sam, a miejsce z odchylenia zostaje opisem. Efekt nakłada się na zaznaczone żetony.
 * @param {Actor} aktor
 * @param {object} o
 * @param {Item} [o.receptura]  bez niej wybór z receptur rodzaju `rodzaj`
 * @param {string} [o.rodzaj]   rodzaj receptury do wyboru (Podpalenie: oliwa, Zmyłka: petarda)
 * @param {object} [o.z]        pozycja listy akcji (nazwa, koszt, itemId), z której idzie rzut
 * @param {boolean} [o.podpalenie]  Podpalenie: Oliwa z ręki, wręcz, Przebicia zadają obrażenia
 * @param {boolean} [o.zmylka]  Zmyłka: trafieni są Zaskoczeni do końca tury rzucającego
 */
export async function rzucPreparat(aktor, { receptura = null, rodzaj = null, z = null, podpalenie = false, zmylka = false, szybki = false, koszt = "akcja" } = {}) {
  if (!receptura) {
    const receptury = aktor.items.filter(i => i.type === "receptura" && i.system.rodzaj === rodzaj).sort((a, b) => a.name.localeCompare(b.name, "pl"));
    if (!receptury.length) {
      ui.notifications.warn(F("EL.Preparat.brak", { rodzaj: L(RODZAJE_RECEPTUR[rodzaj]?.etykieta ?? "") }));
      return null;
    }
    receptura = receptury[0];
    if (!szybki && receptury.length > 1) {
      const id = await wybierzRecepture({ name: z?.nazwa ?? L("EL.Rzut.przycisk") }, receptury);
      if (!id) return null;
      receptura = aktor.items.get(id) ?? receptura;
    }
  }
  const r = receptura.system.rodzaj;
  const skrypty = aktor.system.skrypty ?? [];
  // Petarda Sapera: Opóźniony zapłon (rzut jako Mina) albo Mina (zostaw na swoim polu, bez rzutu). Zmyłka zawsze wybucha.
  let jakoMina = false;
  if (r === "petarda" && !zmylka) {
    const wybor = await wyborPetardy(receptura, skrypty, { szybki });
    if (!wybor) return null;
    if (wybor === "zostaw") return zostawMine(aktor, receptura, { zrodlo: z?.nazwa ?? "" });
    jakoMina = wybor === "mina";
  }
  const nazwa = z?.nazwa ? `${z.nazwa}: ${receptura.name}` : receptura.name;
  const k8 = await new Roll("1d8").evaluate();
  const cele = [...game.user.targets].filter(t => t.actor && t.actor !== aktor);
  // Lęk przed Alchemią: preparat rzucony w cele pada przy nich (rzut w miejsce: obszar kładzie się później, bez przypomnienia).
  if (cele.length) await przypomnijLek(aktor, "lekPrzedAlchemia", nazwyPreparatu(receptura), { miejsca: cele.map(t => t.document.uuid), co: receptura.name, bezSiebie: true });

  // Przyciski „Nałóż”: efekt receptury, zdolności Piromana przy Oliwie, Zaskoczenie ze Zmyłki.
  const naCele = cele.map(t => ({ aktor: t.actor.uuid, nazwa: t.name }));
  const pelne = x => pelneNakladanie(aktor, receptura, naCele, x);
  const nakladanie = nakladanieRzutu(aktor, receptura, naCele);
  if (zmylka) nakladanie.push(pelne({ nazwa: z?.nazwa ?? "", klucz: `zmylka:${receptura.uuid}`, tury: 1, koniec: "turaUzywajacego",
    stany: [{ stan: "zaskoczenie", poziom: 1 }] }));
  const opisReceptury = samTekst(receptura.system.opis);
  // Przycisk „Połóż obszar” z efektami receptury i Piromana; Zaskoczenie ze Zmyłki dotyczy tylko trafionych, więc nie
  // trafia do obszaru. Petarda (i Mina) niesie liczby wybuchu receptury: po położeniu karta stref (walka/obszary-petardy.mjs).
  const obszar = OBSZAR_PREPARATU[r] ? daneObszaruKarty(aktor, { rodzaj: jakoMina ? "mina" : OBSZAR_PREPARATU[r],
    nazwa: jakoMina ? F("EL.Obszar.Mina.nazwaMiny", { nazwa: receptura.name }) : receptura.name, zrodlo: nazwa,
    nakladanie: nakladanie.filter(d => d && !String(d.klucz ?? "").startsWith("zmylka:")), skutki: receptura.system.skutkiObszaru ?? null }) : null;
  if (obszar && r === "petarda") Object.assign(obszar, { wybuch: receptura.system.wybuch ?? null, receptura: receptura.uuid });
  // Obszar z rzutu preparatem: tylko po nim działa Akademia Wojenna w Żagwi (walka/obszary-petardy.mjs).
  if (obszar) obszar.rzut = true;
  // Rzut jako Mina: karta testu i ataku bez „Nałóż”; efekt receptury idzie dopiero z wybuchu Miny (flaga obszaru).
  const naKarte = jakoMina ? [] : nakladanie.filter(Boolean);
  const kierunek = L(`EL.Rzut.kierunek.${KIERUNKI_K8[(k8.total - 1) % 8]}`);
  const zostalo = async () => {
    const ilosc = receptura.system.ilosc ?? 0;
    if (ilosc > 0) await receptura.update({ "system.ilosc": ilosc - 1 });
    await aktor.zapiszZdarzenia([ZDARZENIE_PREPARATU]);
  };

  if (cele.length) {
    // Rzut w przeciwnika: karta ataku (spór z Obroną); efekty tylko na trafionych.
    const opis = [`<p>${e(F("EL.Rzut.odchylenieAtak", { kierunek, k8: k8.total }))}</p>`, opisReceptury ? `<p>${e(opisReceptury)}</p>` : ""].join("");
    const chlust = podpalenie && skrypty.some(x => x.skrypt === "chlust");
    const wynik = await atakuj(aktor, { id: receptura.id, name: receptura.name, img: receptura.img, system: bronRzutu({ rodzaj: r, skrypty, podpalenie }) }, {
      szybki, koszt, okazyjny: false, wiersze: wierszWiecejProchu(aktor, r),
      zdolnosc: { nazwa: z?.nazwa ?? L("EL.Rzut.tytul"), opis, nakladanie: naKarte.map(d => ({ ...d, bron: true, prog: 0 })), skrypt: chlust ? "chlust" : "", itemId: z?.itemId ?? "",
        ...(obszar ? { obszar } : {}) }
    });
    if (wynik) await zostalo();
    return wynik;
  }

  // Rzut w miejsce: test Alchemii z Trudnością 4, potem gdzie spadł preparat. Preparat spada zawsze (nieudany rzut
  // tylko go odchyla), więc „Nałóż” zostaje także po porażce (mimoPorazki, efekty-czasowe.mjs → stanKarty).
  const wynik = await przeprowadzTest(aktor, {
    tytul: nazwa, podtytul: L("EL.Rzut.wMiejsce"), szybki, domyslnaTrudnosc: TRUDNOSC_RZUTU,
    wiersze: wierszeTestu(aktor, { atrybut: "intelekt", umiejetnosc: "alchemia" }),
    dodatki: { img: receptura.img, opis: opisReceptury ? `<p>${e(opisReceptury)}</p>` : "", nakladanie: naKarte.map(d => ({ ...d, mimoPorazki: true })), test: { umiejetnosc: "alchemia" },
      ...(obszar ? { obszar } : {}) },
    dodatkoweRzuty: [k8]
  });
  if (!wynik) return null;
  if (koszt === "akcja") await aktor.uzyjAkcji();
  else if (koszt === "reakcja") await aktor.uzyjReakcji();
  await zostalo();
  await aktor.zapiszZdarzenia([zdarzenieUzycia(z?.nazwa ?? receptura.name)]);
  const o = odchyleniePreparatu(wynik.ocena.sukcesy, wynik.karta.trudnosc, k8.total);
  const akademia = skrypty.find(x => x.skrypt === "akademiaZagwi");
  const tekst = o.kierunek ? F("EL.Rzut.odchylenie", { metry: o.metry, kierunek: L(`EL.Rzut.kierunek.${o.kierunek}`), k8: k8.total }) : L("EL.Rzut.celnie");
  await naCzat(`<p><strong>${e(nazwa)}</strong>: ${e(tekst)}</p>`
    + (akademia ? `<p>${e(F("EL.Rzut.akademia", { zrodlo: akademia.zrodlo, ile: OBRAZENIA_AKADEMII }))}</p>` : ""), { aktor });
  return wynik;
}
