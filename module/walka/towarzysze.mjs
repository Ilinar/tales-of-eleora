/**
 * Zwierzęcy Towarzysze w Foundry: Komendy z listy akcji właściciela i Więź Empatyczna w czacie.
 * Czyste reguły są w rules/towarzysze.mjs.
 */
import { SYSTEM_ID, IKONY_PRZEDMIOTOW, KOMENDY } from "../config.mjs";
import { naCzat } from "../czat/wiadomosci.mjs";
import { FLAGA_PRZY } from "./polozenie-ruchu.mjs";
import { wykonajUMG, zarejestrujWKolejce, uprawniony, autorWiarygodny, wykonawcaMoze, wiadomoscDoZapisu } from "../czat/socket.mjs";
import { zapiszZastosowanie, zarejestrujRodzajCofania, utworzNapis } from "../czat/cofanie.mjs";
import {
  policzAtakKomendy, efektyOdWlascicieli, kluczWiezi, odnowicSmierc, OBRAZENIA_WIEZI, CECHA_SMIERCI,
  TYGODNIE_BEZ_TOWARZYSZA, osieroceniWlasciciele, maCeche, sasiedniCzlonkowie
} from "../rules/towarzysze.mjs";
import { kompendium } from "../kompendia.mjs";
import { atakuj, polaZetonu } from "./atak.mjs";
import { daneNakladania } from "./efekty-czasowe.mjs";
import { efektyRzucajacego } from "../rules/efekty-czasowe.mjs";
import { puleAtrybutow } from "../rules/atuty.mjs";
import { kartaZdolnosci } from "./zdolnosci.mjs";
import { wybierzKoszt, zapiszDzialanie } from "./ulgi.mjs";
import { zdarzenieUzycia } from "../rules/pamiec.mjs";
import { oknoDialogu } from "../wyglad.mjs";
import { prostokat, siatkaSceny } from "./polozenie.mjs";
import { naTymPolu } from "../rules/polozenie.mjs";

const L = k => game.i18n.localize(k);
const F = (k, d) => game.i18n.format(k, d);
const e = s => foundry.utils.escapeHTML(String(s ?? ""));

/** Towarzysze postaci: aktorzy świata z listy `system.towarzysze` (usunięci aktorzy znikają z listy). */
export function towarzyszePostaci(aktor) {
  return (aktor?.system?.towarzysze ?? []).map(u => fromUuidSync(u, { strict: false })).filter(a => a instanceof Actor);
}

/** Wybór towarzysza, gdy jest kilku (Mistrz Stada). null: okno zamknięte. */
async function wybierzTowarzysza(towarzysze, nazwa) {
  if (towarzysze.length < 2) return towarzysze[0] ?? null;
  const opcje = towarzysze.map(t => `<option value="${t.uuid}">${e(t.name)}</option>`).join("");
  const uuid = await foundry.applications.api.DialogV2.wait(oknoDialogu({
    window: { title: nazwa },
    content: `<label>${L("EL.Towarzysz.ktory")} <select name="towarzysz">${opcje}</select></label>`,
    buttons: [{ action: "ok", label: L("EL.Zdolnosc.uzyj"), default: true, callback: (ev, b) => b.form.elements.towarzysz.value }],
    rejectClose: false
  }));
  return towarzysze.find(t => t.uuid === uuid) ?? null;
}

/** Chwila walki do liczenia ataków z Komendy: „walka:runda:tura”, poza walką pusta. */
function chwilaWalki() {
  const c = game.combat;
  return c?.started ? `${c.id}:${c.round}:${c.turn}` : "";
}

/** Koszt Komendy po stronie właściciela (śledzi, nie blokuje). */
async function zaplac(aktor, rodzaj) {
  if (rodzaj === "akcja") await aktor.uzyjAkcji();
  else if (rodzaj === "reakcja") await aktor.uzyjReakcji();
}

/**
 * Komenda z listy akcji właściciela (efekt „komenda”, config.KOMENDY). Atak otwiera okno ataku towarzysza z jego
 * żetonu, „obrona” nakłada na towarzysza efekt czasowy, reszta (Ruszaj, Szybkie Komendy) tylko karta w czacie.
 * Właściciel płaci koszt Komendy; atak towarzysza nie zużywa jego Akcji. Inny koszt z efektu „ulga” (Bez Słów, Trening
 * Obronny, Do nieba) działa sam albo do wyboru w oknie (walka/ulgi.mjs). Szybka Komenda to Komenda za Reakcję; liczy się
 * osobno dla każdego towarzysza.
 * @param {Actor} aktor  właściciel
 * @param {object} z     pozycja z listy (rules/zdolnosci.mjs, `komenda`: cel efektu)
 */
export async function uzyjKomendy(aktor, z, { szybki = false } = {}) {
  const towarzysze = towarzyszePostaci(aktor);
  if (!towarzysze.length) return ui.notifications.warn(L("EL.Towarzysz.brak"));
  // Towarzysz to aktor świata z żetonem powiązanym (arkusz-postaci.mjs, #dodajTowarzysza): Komenda działa na nim,
  // nigdy na niepowiązanym żetonie z tego samego wzoru.
  const towarzysz = await wybierzTowarzysza(towarzysze, z.nazwa);
  if (!towarzysz) return null;
  const def = KOMENDY[z.komenda] ?? {};
  const zwykly = z.koszt?.rodzaj ?? "akcja";
  // Komenda darmowa z natury (Kleszcze) nie liczy się do ulg „pierwsza w turze” (Bez Słów): pusta lista ulg.
  const co = zwykly === "darmowa" ? [] : [{ cel: "komenda", nazwa: z.nazwa },
    ...(zwykly === "reakcja" ? [{ cel: "szybkaKomenda", klucz: `szybkaKomenda:${towarzysz.uuid}` }] : [])];
  const wybrany = await wybierzKoszt(aktor, co, zwykly, { szybki });
  if (!wybrany) return null;
  const { koszt: rodzaj, zrodlo: ulga } = wybrany;
  const dopisek = F("EL.Towarzysz.komendaDla", { nazwa: towarzysz.name });
  // Użycie pozycji po nazwie (pamięć zdarzeń), także przy Komendzie darmowej z natury.
  const uzycie = [zdarzenieUzycia(z.nazwa)];

  if (def.atak) {
    if (!towarzysz.isOwner) return ui.notifications.warn(F("EL.Towarzysz.bezWlasnosci", { nazwa: towarzysz.name }));
    // Atakuj: jeden atak towarzysza z tej Komendy na turę (śledzi, nie blokuje).
    if (def.limit) {
      const { ile, zapis } = policzAtakKomendy(towarzysz.getFlag(SYSTEM_ID, "atakiKomend"), chwilaWalki(), z.nazwa);
      if (ile > 1) ui.notifications.warn(F("EL.Towarzysz.drugiAtak", { nazwa: towarzysz.name, komenda: z.nazwa }));
      if (zapis) await towarzysz.setFlag(SYSTEM_ID, "atakiKomend", zapis);
    }
    const wynik = await atakuj(towarzysz, null, {
      szybki, koszt: "darmowa", okazyjny: !!def.okazyjny,
      zdolnosc: { nazwa: z.nazwa, opis: z.opis, nakladanie: null, skrypt: "", itemId: "" }
    });
    if (wynik) {
      await zaplac(aktor, rodzaj);
      await zapiszDzialanie(aktor, co, uzycie);
    }
    return wynik;
  }

  if (z.komenda === "obrona") {
    if (!towarzysz.isOwner) return ui.notifications.warn(F("EL.Towarzysz.bezWlasnosci", { nazwa: towarzysz.name }));
    const skrypty = aktor.system.skrypty ?? [];
    // Taktyka Obronna (Mistrz Stada): także towarzysze, których żetony sąsiadują z żetonem wybranego (bieżąca scena).
    const taktyka = skrypty.find(x => x.skrypt === "taktykaObronna");
    const sasiedzi = taktyka ? sasiedniTowarzysze(towarzysz, towarzysze).filter(t => t.isOwner) : [];
    // Sąsiedzi dostają flagę `przy` (wybrany towarzysz): efekt znika, gdy odejdą od jego żetonu (walka/polozenie-ruchu.mjs).
    for (const t of [towarzysz, ...sasiedzi]) await bronSie(aktor, t, z.nazwa, t === towarzysz ? "" : towarzysz.uuid);
    // Pamięć towarzysza: Skrycie (Żmijołap) liczy jego pierwszy atak po Broń się (rules/zaskoczenie.mjs).
    for (const t of [towarzysz, ...sasiedzi]) await t.zapiszZdarzenia(uzycie);
    // Bezpieczny Splot (Żmijołap): przycisk „Nałóż” z premią Broń się dla oplatanej postaci (wskazanej).
    const splot = skrypty.find(x => x.skrypt === "bezpiecznySplot");
    if (splot) ostrzezenieOplatania(towarzysz, splot.zrodlo);
    await zaplac(aktor, rodzaj);
    await zapiszDzialanie(aktor, co, uzycie);
    const nalozone = [towarzysz, ...sasiedzi].map(t => t.name).join(", ");
    const tekst = F(sasiedzi.length ? "EL.Towarzysz.obronaNalozonaWielu" : "EL.Towarzysz.obronaNalozona", { nazwa: nalozone });
    return kartaZdolnosci(aktor, z, rodzaj, { ulga, dopisek: `${dopisek} ${tekst}`,
      nakladanie: splot ? [nakladanieSplotu(aktor, towarzysz, z, splot)] : [] });
  }

  await zaplac(aktor, rodzaj);
  await zapiszDzialanie(aktor, co, uzycie);
  // Pamięć towarzysza: Lot śmierci (Sokolnik) liczy jego pierwszy atak po Pikuj (rules/zaskoczenie.mjs). Zapisuje tylko
  // towarzysz, którego właściciel ma taki skrypt (actor.mjs → zapisujeZdarzenia).
  if (towarzysz.isOwner) await towarzysz.zapiszZdarzenia(uzycie);
  const przeczucie = z.komenda === "przeczucie" ? ` ${F("EL.Towarzysz.przeczucieWskazowka", { nazwa: towarzysz.name })}` : "";
  // Pomocne Przeczucie (Żmijołap): efekt nakładany atutu (Intuicja do Obrony oplatanego sojusznika) z przyciskiem „Nałóż”.
  const pomocne = z.komenda === "przeczucie" ? (aktor.system.skrypty ?? []).filter(x => x.skrypt === "pomocnePrzeczucie")
    .map(x => daneNakladania(aktor, aktor.items.get(x.id))).filter(Boolean) : [];
  if (pomocne.length) ostrzezenieOplatania(towarzysz, pomocne[0].nazwa);
  return kartaZdolnosci(aktor, z, rodzaj, { ulga, dopisek: `${dopisek}${przeczucie}`, nakladanie: pomocne });
}

/**
 * Bezpieczny Splot, Pomocne Przeczucie: ostrzeżenie, gdy wskazana postać (klawisz T, poza towarzyszem) nie stoi na polu
 * żetonu towarzysza na bieżącej scenie, czyli towarzysz nie jest wokół niej Opleciony (jak przy Wężowej Flance). Bez
 * żetonu towarzysza na tej scenie nic (śledzi, nie blokuje).
 */
function ostrzezenieOplatania(towarzysz, zrodlo) {
  if (!canvas?.scene) return;
  const siatka = siatkaSceny();
  const zeton = towarzysz.getActiveTokens(true).find(t => t.scene === canvas.scene);
  if (!zeton) return;
  const pole = prostokat(zeton.document, siatka);
  const nie = [...(game.user.targets ?? [])].filter(t => t.actor && t.actor.uuid !== towarzysz.uuid && t.scene === canvas.scene
    && !naTymPolu(prostokat(t.document, siatka), pole, siatka)).map(t => t.name);
  if (nie.length) ui.notifications.warn(F("EL.Towarzysz.nieOplatany", { zrodlo, towarzysz: towarzysz.name, cele: nie.join(", ") }));
}

/**
 * Efekt Komendy Broń się na towarzyszu: Obrona + Intuicja towarzysza do początku następnej tury właściciela.
 * Drugi raz zastępuje pierwszy. `przy`: uuid wybranego towarzysza, gdy efekt dostaje sąsiad z Taktyki Obronnej.
 */
async function bronSie(aktor, towarzysz, nazwa, przy = "") {
  const klucz = `komenda:${aktor.uuid}:obrona`;
  const stare = towarzysz.items.filter(i => i.type === "efekt" && i.system.klucz === klucz).map(i => i.id);
  if (stare.length) await towarzysz.deleteEmbeddedDocuments("Item", stare);
  await towarzysz.createEmbeddedDocuments("Item", [{
    name: nazwa, type: "efekt", img: IKONY_PRZEDMIOTOW.efekt,
    system: {
      // Efekty właściciela z `towarzysz: bronSie` dochodzą do tego samego efektu (Napięcie Tresera: +2 Pancerza).
      efekty: [{ rodzaj: "statystyka", cel: "obrona", wartosc: 1, naPoziom: "intuicja" },
        ...efektyOdWlascicieli([aktor], "bronSie").map(({ zrodlo, ...e }) => e)], stany: [], tury: 1, swiezy: false,
      zrodlo: `${aktor.name}: ${nazwa}`, klucz, aktywna: true, koniec: "nastepnaTuraUzywajacego", uzywajacy: aktor.uuid
    },
    ...(przy ? { flags: { [SYSTEM_ID]: { [FLAGA_PRZY]: przy } } } : {})
  }]);
}

/** Taktyka Obronna: pozostali towarzysze, których żeton na bieżącej scenie sąsiaduje z żetonem wybranego. */
function sasiedniTowarzysze(towarzysz, towarzysze) {
  const zetony = a => canvas?.scene ? a.getActiveTokens(true).filter(t => t.scene === canvas.scene).map(polaZetonu) : [];
  const pola = zetony(towarzysz);
  if (!pola.length) return [];
  const inni = towarzysze.filter(t => t !== towarzysz);
  const uuidy = sasiedniCzlonkowie(pola, inni.map(t => ({ uuid: t.uuid, pola: zetony(t) })));
  return inni.filter(t => uuidy.includes(t.uuid));
}

/**
 * Bezpieczny Splot: dane przycisku „Nałóż” z premią Broń się (Intuicja towarzysza do Obrony) dla wskazanych postaci
 * innych niż towarzysz, do początku następnej tury właściciela. Wartość liczona z towarzysza, nie z celu.
 */
function nakladanieSplotu(aktor, towarzysz, z, splot) {
  return {
    nazwa: `${z.nazwa} (${splot.zrodlo})`, img: IKONY_PRZEDMIOTOW.efekt, klucz: `komenda:${aktor.uuid}:obrona:splot`, aktor: aktor.uuid,
    zrodlo: `${aktor.name}: ${splot.zrodlo}`, tury: 1, koniec: "nastepnaTuraUzywajacego", liczy: aktor.uuid, coIle: 1, stany: [],
    efekty: efektyRzucajacego([{ rodzaj: "statystyka", cel: "obrona", wartosc: 1, naPoziom: "intuicja" }], puleAtrybutow(towarzysz.system)),
    cele: [...game.user.targets].filter(t => t.actor && t.actor.uuid !== towarzysz.uuid).map(t => ({ aktor: t.actor.uuid, nazwa: t.name }))
  };
}

/* ---------- Więź Empatyczna ---------- */

/**
 * Prośba (u aktywnego MG, bez MG lokalnie): obrażenie z więzi albo cecha Osowiały po śmierci towarzysza. Klucz liczy
 * się tu. Prosić może MG albo właściciel tej drugiej strony. Najpierw zapis „zrobione”, potem obrażenia albo cecha,
 * a prośby idą po kolei (kolejka zastosowań, czat/socket.mjs), więc dwa kliknięcia naraz nie zrobią tego dwa razy.
 * Cel to aktor świata (towarzysz ma żeton powiązany), niezależnie od sceny, którą ogląda MG.
 */
async function zadajZWiezi({ wiadomosc, uuid }, nadawca) {
  const message = game.messages.get(wiadomosc);
  const dane = message?.getFlag(SYSTEM_ID, "wiez");
  if (!dane?.partnerzy?.some(p => p.uuid === uuid)) return;
  const klucz = kluczWiezi(uuid, dane.smierc);
  const zrobione = message.getFlag(SYSTEM_ID, "wiezZrobione") ?? [];
  if (zrobione.includes(klucz)) return;
  const cel = await fromUuid(uuid);
  // Dane więzi są we flagach wiadomości: liczą się tylko wiadomości MG albo właściciela strony, która dostała obrażenia.
  if (!autorWiarygodny(message, dane.od)) return;
  // Bez MG w grze gracz zadaje u siebie: musi móc zmienić postać i wiadomość, inaczej przycisk zostaje.
  if (!cel?.zadajObrazenia || !uprawniony(nadawca, uuid) || !wykonawcaMoze(uuid) || !wiadomoscDoZapisu(message)) return;
  // Śmierć: cecha tylko dla postaci (wiadomości sprzed zmiany zasad miały przyciski też dla towarzysza zmarłej postaci).
  if (dane.smierc && cel.type === "bestia") return;
  await message.setFlag(SYSTEM_ID, "wiezZrobione", [...zrobione, klucz]);
  if (dane.smierc) return nadajOsowialy(cel);
  // Więź: nieuniknione Ogłuszające (licznik Obuchowych), bez Pancerza i Odporności.
  const typ = "obuchowe";
  const zmiany = await cel.zadajObrazenia([{ typ, typDocelowy: typ, wynik: OBRAZENIA_WIEZI }], { zrodlo: L("EL.Towarzysz.wiez"), wiez: false });
  await zapiszZastosowanie(message, { klucz: `wiez:${klucz}`, rodzaj: "wiez", kto: nadawca, aktor: cel, zmiany, dane: { klucz },
    opis: F("EL.Towarzysz.zadanoWiez", { nazwa: cel.name }) });
}

/**
 * Cecha Osowiały na postaci po śmierci jej towarzysza: wpis z kompendium atutów (Intuicja −1 poziom), a bez kompendium
 * (moduł z treścią wyłączony) ta sama cecha zbudowana tutaj. Postać, która już ją ma, nie dostaje drugiej.
 */
async function nadajOsowialy(cel) {
  if (maCeche(cel.items, CECHA_SMIERCI)) return;
  const pack = kompendium("atuty");
  const wpis = pack ? (await pack.getIndex()).find(e => e.type === "cecha" && e.name === CECHA_SMIERCI) : null;
  const dane = wpis ? (await pack.getDocument(wpis._id))?.toObject() : null;
  if (dane) delete dane._id;
  await cel.createEmbeddedDocuments("Item", [dane ?? {
    name: CECHA_SMIERCI, type: "cecha", img: "icons/svg/downgrade.svg",
    system: { rodzaj: "negatywna", koszt: 0, efekty: [{ rodzaj: "poziomAtrybutu", cel: "intuicja", wartosc: -1 }] }
  }]);
}

export function zarejestrujTowarzyszy() {
  // Jedna kolejka z innymi obrażeniami z czatu, u aktywnego MG (czat/socket.mjs → wykonajUMG).
  zarejestrujWKolejce("wiez", zadajZWiezi);
  // Cofnięcie prawym klikiem (czat/cofanie.mjs): przycisk więzi wraca.
  zarejestrujRodzajCofania("wiez", (message, { dane }) =>
    message.setFlag(SYSTEM_ID, "wiezZrobione", (message.getFlag(SYSTEM_ID, "wiezZrobione") ?? []).filter(k => k !== dane.klucz)));
}

/**
 * Wiadomość o obrażeniach jednej strony więzi albo o śmierci towarzysza: przyciski dla drugiej strony (widzi je MG
 * i właściciel drugiej strony). System sam nic nie zadaje ani nie dodaje: decyduje gracz albo MG.
 */
export function podepnijWiez(message, html) {
  const dane = message.getFlag(SYSTEM_ID, "wiez");
  if (!dane?.partnerzy?.length) return;
  const zrobione = message.getFlag(SYSTEM_ID, "wiezZrobione") ?? [];
  const div = document.createElement("div");
  div.className = "eleora-nakladanie";
  const przyciski = document.createElement("div");
  przyciski.className = "przyciski";
  const dodaj = (tekst, klucz, akcja, napis = "") => {
    // Po zadaniu: napis „Zadano…”, a prawy klik na nim cofa (czat/cofanie.mjs).
    if (klucz && zrobione.includes(klucz)) return przyciski.append(utworzNapis(message, napis, `wiez:${klucz}`));
    const b = document.createElement("button");
    b.type = "button";
    b.textContent = tekst;
    b.addEventListener("click", async ev => {
      ev.preventDefault();
      b.disabled = true;
      // Wykonane tutaj i odrzucone (bez MG, cudza wiadomość): przycisk wraca. Po zadaniu wiadomość i tak rysuje się od nowa.
      try { await akcja(); } finally { if (!klucz || game.user.isActiveGM || !game.users.activeGM) b.disabled = false; }
    });
    przyciski.append(b);
  };
  for (const p of dane.partnerzy) {
    const partner = fromUuidSync(p.uuid, { strict: false });
    if (!game.user.isGM && !partner?.isOwner) continue;
    const zadaj = () => wykonajUMG("wiez", { wiadomosc: message.id, uuid: p.uuid });
    const klucz = kluczWiezi(p.uuid, dane.smierc);
    if (dane.smierc) {
      // Wiadomości sprzed zmiany zasad: śmierć postaci nie daje niczego jej towarzyszowi.
      if (partner?.type === "bestia") continue;
      dodaj(F("EL.Towarzysz.przyciskOsowialy", { nazwa: p.nazwa }), klucz, zadaj, F("EL.Towarzysz.dodanoOsowialy", { nazwa: p.nazwa }));
    } else {
      dodaj(F("EL.Towarzysz.przyciskWiezi", { ile: OBRAZENIA_WIEZI, nazwa: p.nazwa }), klucz, zadaj, F("EL.Towarzysz.zadanoWiez", { nazwa: p.nazwa }));
    }
  }
  if (!przyciski.children.length) return;
  div.append(przyciski);
  (html.querySelector(".eleora-info") ?? html.querySelector(".message-content") ?? html).append(div);
}

/**
 * Śmierć Zwierzęcego Towarzysza (stan „martwy”: przycisk MG na karcie rany, umieranie bez tabeli, HUD): wiadomość z przyciskiem
 * „Osowiały” dla żyjących właścicieli i przypomnieniem o 2 tygodniach bez nowego towarzysza. Śmierć właściciela nie
 * daje wiadomości. Pisze ją użytkownik, który oznaczył śmierć. Flaga „smiercWiezi” na zmarłym nie pozwala ogłosić tej
 * samej śmierci drugi raz (zdjęcie i ponowne nałożenie stanu); znika dopiero po uleczeniu (odnowWiez).
 */
export async function smiercWiezi(efekt, opcje, userId) {
  if (userId !== game.user.id || !efekt.statuses?.has("martwy")) return;
  const aktor = efekt.parent;
  if (!(aktor instanceof Actor) || aktor.getFlag(SYSTEM_ID, "smiercWiezi")) return;
  const partnerzy = osieroceniWlasciciele(aktor, game.actors)
    .filter(p => !fromUuidSync(p.uuid, { strict: false })?.statuses?.has("martwy"));
  if (!partnerzy.length) return;
  await aktor.setFlag(SYSTEM_ID, "smiercWiezi", true);
  await naCzat(`<p>${e(F("EL.Towarzysz.smierc", { nazwa: aktor.name }))}</p><p><em>${e(F("EL.Towarzysz.smiercWskazowka", { cecha: CECHA_SMIERCI, tygodnie: TYGODNIE_BEZ_TOWARZYSZA }))}</em></p>`,
    { aktor, flagi: { wiez: { od: aktor.uuid, partnerzy, smierc: true } } });
}

/** Uleczony aktor (bez stanu „martwy”, Zdrowie powyżej 0) znów może zginąć z ogłoszeniem więzi. */
export async function odnowWiez(aktor, userId) {
  if (userId !== game.user.id || !(aktor instanceof Actor) || aktor.isToken) return;
  const ogloszona = aktor.getFlag(SYSTEM_ID, "smiercWiezi");
  if (odnowicSmierc({ ogloszona, martwy: !!aktor.statuses?.has("martwy"), zdrowie: aktor.system?.zdrowie?.value }))
    await aktor.unsetFlag(SYSTEM_ID, "smiercWiezi");
}
