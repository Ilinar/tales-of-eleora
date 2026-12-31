/**
 * Pamięć walki po trafieniu (rules/pamiec.mjs): zapis trafień w pamięci trafionego, Rozpruwanie, Tysiąc Cięć
 * i zużycie premii za pierwsze trafienie po przygotowaniu (pole przy atucie się odznacza). Liczą się tylko obrażenia
 * zadane przyciskiem z karty ataku.
 */
import { kluczTury, kluczRundy, zapiszTrafienie, trafiliWTurze, zaleznyOdPamieci, ROZPRUWANIE, zPamieci, PROG_TRAFIENIA_Z_CELOWANIEM,
  ZDARZENIE_TRAFIENIA_Z_CELOWANIEM } from "../rules/pamiec.mjs";
import { zdarzeniePowalenia, seriaPoPowaleniu } from "../rules/sprawcy.mjs";
import { atutyPierwszegoTrafienia } from "../rules/atuty.mjs";
import { trafienieDystansowe } from "../rules/bron.mjs";
import { wlascicieleTowarzysza, uuidSwiata } from "../rules/towarzysze.mjs";
import { naCzat } from "../czat/wiadomosci.mjs";
import { poNokaucie } from "./nokaut.mjs";
import { podtrzymanieOkrzykow } from "./okrzyki.mjs";
import { wykonaj, zarejestruj, uprawniony } from "../czat/socket.mjs";

/**
 * Po zadaniu obrażeń z karty ataku. Wywołuje ten, kto zadaje obrażenia (ma prawo zmieniać trafionego).
 * @param {object} karta  karta ataku
 * @param {object} cel    wpis celu z karty (z obroną)
 * @param {Actor} aktor   trafiony
 * @param {{nokaut?: boolean}} [o]  `nokaut`: trafiony stracił przytomność od tych obrażeń (Cieniste przygotowanie;
 *   wiadomość po nokaucie z walka/nokaut.mjs: Postrach Bitwy, Zmysł Zabójcy, Znikające)
 */
export async function poTrafieniu(karta, cel, aktor, { nokaut = false } = {}) {
  const efekty = karta.atak.efekty ?? {};
  const atakujacy = karta.aktor ? fromUuidSync(karta.aktor, { strict: false }) : null;
  // Premia za pierwsze trafienie atakującego (Rzemiosło: Miecznik) zużywa się u niego: zapis przez jego właściciela albo MG.
  if (efekty.pierwszeTrafienie && atakujacy) await wykonaj("zuzyjPierwsze", { aktor: karta.aktor, cel: "obrazenia", trafiony: aktor.uuid }, atakujacy.isOwner);
  // Pancerz z przygotowanej zbroi (Garbarz, Płatnerz) zużywa się u trafionego, także poza walką w trackerze. Zapisuje ten,
  // kto zadaje obrażenia (ma prawo zmieniać trafionego).
  if (cel.obrona?.pierwszePancerz) await odznaczPrzygotowanie(aktor, "pancerz");

  // Pamięć atakującego: trafienie, trafiony przeciwnik, rodzaj broni i nokaut (Rozgromienie, Pióra, Przynęta…).
  const rodzaje = karta.atak.bron?.rodzaje ?? [];
  const dystans = trafienieDystansowe(karta.atak);
  if (atakujacy) {
    await wykonaj("zapiszZdarzenia", { aktor: karta.aktor, zdarzenia: ["trafienie", `trafienie@${aktor.uuid}`,
      ...(dystans ? ["trafienie:dystans"] : []), ...(nokaut ? ["nokaut"] : []),
      // Trafiony miał przed atakiem co najmniej 3 Celowania atakującego (Płynne ładowanie, Atak i Obrona).
      ...((cel.celowaniePrzed ?? 0) >= PROG_TRAFIENIA_Z_CELOWANIEM ? [ZDARZENIE_TRAFIENIA_Z_CELOWANIEM] : [])] }, atakujacy.isOwner);
    if (nokaut) await poNokaucie(atakujacy, aktor);
    // Podtrzymanie (Wichrzyciel): efekty Okrzyków atakującego trwają o turę dłużej (walka/okrzyki.mjs).
    await podtrzymanieOkrzykow(atakujacy);
  }

  const pamiec = aktor.pamiec;
  if (!pamiec) return;
  const walka = game.combats.get(pamiec.walka);
  const tura = kluczTury(walka);
  const w = zapiszTrafienie(pamiec, { od: karta.aktor, tura, runda: kluczRundy(walka), tysiacCiec: !!efekty.tysiacCiec,
    palna: rodzaje.includes("palna"), petarda: karta.atak.bron?.rzut?.rodzaj === "petarda", przestrzal: cel.linia === "przestrzal" });
  await aktor.zapiszPamiec(w.pamiec);
  if (atakujacy) await poTrafieniuTowarzysza(atakujacy, aktor, w, tura);

  const rozpruwanie = (atakujacy?.system?.skrypty ?? []).find(s => s.skrypt === "rozpruwanie");
  if (rozpruwanie && w.wTurze === ROZPRUWANIE.trafien) {
    const e = foundry.utils.escapeHTML;
    await naCzat(game.i18n.format("EL.Pamiec.rozpruwanie", { nazwa: e(aktor.name), zrodlo: e(rozpruwanie.zrodlo) }), { aktor: atakujacy });
    await aktor.nalozKrwawienie({ poziom: ROZPRUWANIE.poziom, tury: ROZPRUWANIE.tury });
  }
}

/**
 * Trafienia towarzysza i właściciela w tej turze (wpisy w czacie, skutek nakłada gracz):
 * - Z dwóch nóg (Asan): drugie trafienie towarzysza w tego samego przeciwnika w turze, z przyciskiem „Nałóż”, gdy poziom
 *   ma efekt nakładany;
 * - Kleszcze (Pan Kotów): ty i towarzysz trafiliście tego samego przeciwnika w tej turze (darmowa reakcja Skoku);
 * - Gotowość! (Psubrat): to samo po akcji Kleszcze w tej turze; zdarzenie „kleszczeTrafione” daje Przygotowanie
 *   (skrypt `gotowosc`, rules/pamiec.mjs → przygotowaniaZeSkryptow).
 */
async function poTrafieniuTowarzysza(atakujacy, trafiony, w, tura) {
  const e = foundry.utils.escapeHTML;
  const skrypt = (a, nazwa) => (a?.system?.skrypty ?? []).find(s => s.skrypt === nazwa);
  const obaTrafili = async wl => {
    const kleszcze = skrypt(wl, "kleszcze");
    if (kleszcze) {
      await naCzat(game.i18n.format("EL.Pamiec.kleszcze", { nazwa: e(wl.name), cel: e(trafiony.name), zrodlo: e(kleszcze.zrodlo) }), { aktor: wl });
    }
    if (skrypt(wl, "gotowosc")) await wykonaj("zapiszZdarzenia", { aktor: wl.uuid, zdarzenia: ["kleszczeTrafione"] }, wl.isOwner);
  };
  const wlasciciele = wlascicieleTowarzysza(uuidSwiata(atakujacy), game.actors);
  for (const wl of wlasciciele) {
    const zDwoch = skrypt(wl, "zDwochNog");
    if (zDwoch && w.wTurze === 2) {
      // Przycisk „Nałóż” z efektem nakładanym tego poziomu (Oszołomienie) na trafionego.
      const { daneNakladania } = await import("./efekty-czasowe.mjs");
      const d = daneNakladania(wl, wl.items.get(zDwoch.id));
      if (d) d.cele = [{ aktor: trafiony.uuid, nazwa: trafiony.name }];
      await naCzat(game.i18n.format(d ? "EL.Pamiec.zDwochNogNaloz" : "EL.Pamiec.zDwochNog", { nazwa: e(trafiony.name), zrodlo: e(zDwoch.zrodlo) }),
        { aktor: wl, nakladanie: d });
    }
    if (w.wTurze === 1 && trafiliWTurze(w.pamiec, tura, [wl.uuid])) await obaTrafili(wl);
  }
  // Właściciel trafia po towarzyszu.
  if (w.wTurze === 1 && (atakujacy.system?.towarzysze ?? []).some(u => trafiliWTurze(w.pamiec, tura, [u]))) await obaTrafili(atakujacy);
}

/**
 * Zapisy pamięci jednej postaci po kolei. Każdy zapis czyta pamięć i zapisuje ją w całości, a prośby przez gniazdo
 * MG obsługuje równolegle: bez kolejki drugi zapis (np. „kleszczeTrafione” zaraz po trafieniu) nadpisałby pierwszy.
 */
const kolejki = new Map();
function wKolejceAktora(uuid, fn) {
  const nastepna = (kolejki.get(uuid) ?? Promise.resolve()).catch(() => {}).then(fn);
  kolejki.set(uuid, nastepna);
  nastepna.catch(() => {}).finally(() => { if (kolejki.get(uuid) === nastepna) kolejki.delete(uuid); });
  return nastepna;
}

/** Zapisz zdarzenia postaci (prośba do MG, gdy nie ma prawa do atakującego): trafienia z karty ataku. */
function zapiszZdarzeniaAktora({ aktor, zdarzenia, ostatnie = null }) {
  return wKolejceAktora(aktor, async () => {
    const a = await fromUuid(aktor);
    await a?.zapiszZdarzenia(zdarzenia, { wszystkie: false, ostatnie });
  });
}

/**
 * Powalenie z karty ataku (czat/karty.mjs → zadajZKarty): pamięć atakującego dostaje „powalenie” i „powalenie@<cel>”,
 * a Seria (Snajper, rules/sprawcy.mjs) rośnie, gdy to Powalenie z jego ostatniego ataku. Zapis przez właściciela
 * atakującego albo MG, w kolejce jego zapisów.
 * @param {string} aktor  uuid atakującego
 * @param {Actor} cel     Powalony
 * @param {string} wiadomosc  id karty ataku
 */
export async function poPowaleniu(aktor, cel, wiadomosc) {
  const a = fromUuidSync(aktor, { strict: false });
  if (a) await wykonaj("powalenieZKarty", { aktor, cel: cel.uuid, wiadomosc }, a.isOwner);
}

function zapiszPowalenie({ aktor, cel, wiadomosc }) {
  return wKolejceAktora(aktor, async () => {
    const a = await fromUuid(aktor);
    if (!a) return;
    const seria = seriaPoPowaleniu(zPamieci(a.pamiec, "seria"), wiadomosc);
    await a.zapiszZdarzenia(["powalenie", zdarzeniePowalenia(cel)], { ostatnie: seria ? { seria } : null });
  });
}

/**
 * Premia za pierwsze trafienie po przygotowaniu się zużyła: pola przygotowania przy atutach z tą premią się odznaczają
 * (rules/atuty.mjs → atutyPierwszegoTrafienia). Gracz zaznacza je znowu po kolejnym przygotowaniu.
 */
async function odznaczPrzygotowanie(aktor, cel) {
  const ids = atutyPierwszegoTrafienia(aktor?.items ?? [], cel);
  if (ids.length) await aktor.updateEmbeddedDocuments("Item", ids.map(_id => ({ _id, "system.sytuacja": false })));
}

/**
 * Zużyj premię za pierwsze trafienie przygotowaną bronią (prośba do MG, gdy nie ma prawa do atakującego). Prosić może
 * MG albo właściciel atakującego albo trafionego (obrażenia zadaje ten, kto może zmieniać trafionego).
 */
function zuzyj({ aktor, cel, trafiony }, nadawca) {
  if (!uprawniony(nadawca, aktor, trafiony)) return;
  return wKolejceAktora(aktor, async () => odznaczPrzygotowanie(await fromUuid(aktor), cel));
}

/**
 * Liczby i warunki z pamięci zależą od tury i od drogi żetonu, a te zmiany nie przeliczają karty postaci same:
 * przeliczenie kart postaci, które z pamięci korzystają (rules/pamiec.mjs → zaleznyOdPamieci).
 */
function odswiez(aktorzy) {
  for (const a of new Set(aktorzy.filter(Boolean))) {
    if (!zaleznyOdPamieci(a.system?.atuty ?? [])) continue;
    a.reset();
    if (a.sheet?.rendered) a.sheet.render();
  }
}

export function zarejestrujPamiec() {
  zarejestruj("zuzyjPierwsze", zuzyj);
  zarejestruj("zapiszZdarzenia", zapiszZdarzeniaAktora);
  zarejestruj("powalenieZKarty", zapiszPowalenie);
  Hooks.on("updateCombat", (walka, zmiany) => {
    if ("turn" in zmiany || "round" in zmiany) odswiez(walka.combatants.map(c => c.actor));
  });
  // Ruch żetonu i wyczyszczona historia ruchu (Foundry czyści ją na początku tury): metry w tej turze.
  Hooks.on("updateToken", (zeton, zmiany) => {
    if ("x" in zmiany || "y" in zmiany || "_movementHistory" in zmiany) odswiez([zeton.actor]);
  });
}
