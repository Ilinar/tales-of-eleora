/**
 * Obszary kładzione na mapie (config.OBSZARY): gracz bierze kształt z karty czatu albo z karty postaci i kładzie go na
 * scenie jako Region Foundry. W trakcie kładzenia żetony w środku stają się celami (jak klawisz T), a obszar zostaje
 * na mapie. Efekt nakłada przycisk „Nałóż”, a przy ustawieniu „System nakłada sam” zaklęcie bez obrażeń trafia na
 * postacie w obszarze zaraz po położeniu (walka/efekty-czasowe.mjs → nalozPoObszarze).
 *
 * Kładzenie korzysta z wbudowanego w Foundry v14 kładzenia Regionu (canvas.regions.placeRegion): ruch myszy przesuwa
 * kształt z przyciąganiem do siatki, kółko z Ctrl albo Shift obraca, lewy przycisk kładzie, prawy anuluje. Region bez zachowań może
 * utworzyć gracz (prawo REGION_CREATE); bez tego prawa prośba idzie do aktywnego MG (czat/socket.mjs).
 * Czas: na początku tury tego, kto położył obszar, aktywny MG odlicza tury i usuwa skończone obszary z wpisem w czacie
 * (walka/walka.mjs → odliczObszaryTury). Obszar bez czasu (Mina, Sztandar) zostaje, aż ktoś go usunie.
 *
 * Rodzaje dopisują swoje działanie hakami (walka/obszary-haki.mjs), a obliczenia są w rules/obszary.mjs.
 * Skutki dla postaci w obszarze (pole `skutkiObszaru` źródła, we fladze Regionu `skutki`) wysyła kartą w czacie
 * walka/obszary-skutki.mjs: przy wejściu, ruchu, wyjściu oraz na początku i końcu tury.
 */
import { SYSTEM_ID, OBSZARY } from "../config.mjs";
import { SIATKA_KWADRATOWA } from "../rules/polozenie.mjs";
import {
  FLAGA_OBSZARU, rozmiarObszaru, strefyObszaru, czasObszaru, ksztaltObszaru, ksztaltyStref, flagaObszaru, odliczObszary,
  srodekKsztaltu, strefaCelu, daneRegionuZProsby, turyPoPrzedluzeniu, polaCelu, polaDoPolozenia,
  zPol, polaNaScenie, metryNaPola, kierunekZObrotu, krokObrotu, promienieZLinii, obszarDotyczy
} from "../rules/obszary.mjs";
import { puleAtrybutow } from "../rules/atuty.mjs";
import { skutkiDoFlagi } from "../rules/obszary-skutki.mjs";
import { relacjaZetonow } from "../rules/znaczniki.mjs";
import { siatkaSceny, prostokat } from "./polozenie.mjs";
import { naCzat } from "../czat/wiadomosci.mjs";
import { wykonaj, zarejestruj, wykonajUMG } from "../czat/socket.mjs";
import { hakiObszaru } from "./obszary-haki.mjs";
import { oknoDialogu } from "../wyglad.mjs";

const L = k => game.i18n.localize(k);
const F = (k, d) => game.i18n.format(k, d);
const e = s => foundry.utils.escapeHTML(String(s ?? ""));

/** Ścieżka liczby tur we flagach Regionu (zmiana bez nadpisywania reszty flagi). */
const POLE_TUR = `flags.${SYSTEM_ID}.${FLAGA_OBSZARU}.tury`;

/* ---------- Odczyt: obszary, żetony, strefy (dla innych plików) ---------- */

/** Flaga obszaru z Regionu (null: Region bez obszaru systemu). */
export const flagaRegionu = region => region?.getFlag?.(SYSTEM_ID, FLAGA_OBSZARU) ?? region?.flags?.[SYSTEM_ID]?.[FLAGA_OBSZARU] ?? null;

/**
 * Obszary systemu na scenie, opcjonalnie tylko danego rodzaju i postaci.
 * @param {{rodzaj?: string|string[], aktor?: Actor|string}} [o]  `aktor`: postać albo jej uuid
 * @param {Scene} [scena]  domyślnie bieżąca scena
 * @returns {RegionDocument[]}
 */
export function obszaryNaScenie({ rodzaj = null, aktor = null } = {}, scena = canvas?.scene) {
  const rodzaje = rodzaj ? [rodzaj].flat() : null;
  const uuid = typeof aktor === "string" ? aktor : aktor?.uuid ?? null;
  return (scena?.regions?.contents ?? []).filter(r => {
    const f = flagaRegionu(r);
    return f && (!rodzaje || rodzaje.includes(f.rodzaj)) && (!uuid || f.aktor === uuid);
  });
}

/** Obszary postaci na bieżącej scenie (panel „Obszary na mapie”). */
export const obszaryPostaci = (aktor, scena = canvas?.scene) => aktor ? obszaryNaScenie({ aktor }, scena) : [];

/** Dokument żetonu z żetonu na mapie albo z dokumentu. */
const dokumentZetonu = t => t?.document ?? t;

/**
 * Żetony stojące w obszarze (dokumenty żetonów tej samej sceny). Region może być niezapisany (podgląd przy kładzeniu).
 * @param {RegionDocument} region
 * @param {{widoczne?: boolean}} [o]  `widoczne`: bez żetonów ukrytych przez MG
 * @returns {TokenDocument[]}
 */
export function zetonyWObszarze(region, { widoczne = false } = {}) {
  const scena = region?.parent;
  if (!scena) return [];
  return scena.tokens.contents.filter(t => (!widoczne || !t.hidden) && wObszarze(t, region));
}

/** Czy żeton stoi w Regionie (błąd Foundry przy innej scenie znaczy „nie”). */
export function wObszarze(token, region) {
  try { return token.parent === region.parent && token.testInsideRegion(region); } catch { return false; }
}

/**
 * Kim jest żeton dla postaci obszaru: nastawienie jej żetonu na tej scenie (albo prototypu) i nastawienie żetonu.
 * @returns {"sojusznik"|"przeciwnik"|""}
 */
function relacjaZWlascicielem(token, region) {
  const uuid = flagaRegionu(region)?.aktor;
  const swoj = region?.parent?.tokens.find(t => t.actor?.uuid === uuid);
  return relacjaZetonow(swoj?.disposition ?? fromUuidSync(uuid ?? "", { strict: false })?.prototypeToken?.disposition ?? null, token.disposition);
}

/** Czy obszar działa na postać tego żetonu (rules/obszary.mjs → obszarDotyczy). */
const dotyczyZetonu = (token, region) => obszarDotyczy(flagaRegionu(region), token.actor?.uuid ?? "", relacjaZWlascicielem(token, region));

/**
 * Postacie w obszarze, na które działa (bez pominiętych w oknie wyboru i spoza pola `dla`), każda raz.
 * @param {RegionDocument|RegionDocument[]} regiony
 * @param {{widoczne?: boolean}} [o]  `widoczne`: bez żetonów ukrytych przez MG
 * @returns {{aktor: string, nazwa: string}[]}
 */
export function postacieWObszarze(regiony, { widoczne = false } = {}) {
  const wynik = new Map();
  for (const region of [regiony].flat()) for (const t of zetonyWObszarze(region, { widoczne })) {
    if (t.actor && !wynik.has(t.actor.uuid) && dotyczyZetonu(t, region)) wynik.set(t.actor.uuid, { aktor: t.actor.uuid, nazwa: t.name });
  }
  return [...wynik.values()];
}

/**
 * Obszar danego rodzaju, w którym stoi żeton (np. Ostrze Pyłu: atakujący w Pyle), albo null.
 * @param {Token|TokenDocument} zeton
 * @param {string|string[]} rodzaj
 * @param {{aktor?: Actor|string}} [o]  tylko obszary tej postaci
 */
export function obszarZetonu(zeton, rodzaj, { aktor = null } = {}) {
  const d = dokumentZetonu(zeton);
  if (!d?.parent) return null;
  return obszaryNaScenie({ rodzaj, aktor }, d.parent).find(r => wObszarze(d, r)) ?? null;
}

/** Czy żeton stoi w obszarze danego rodzaju. */
export const zetonWObszarze = (zeton, rodzaj, o = {}) => !!obszarZetonu(zeton, rodzaj, o);

/** Siatka do kształtów obszaru: siatka sceny (walka/polozenie.mjs) z rozmiarem pola i kształtem pola środka. */
export function siatkaObszaru() {
  const s = siatkaSceny() ?? { typ: SIATKA_KWADRATOWA, metryNaPole: 1 };
  const T = CONST.TOKEN_SHAPES;
  return { ...s, rozmiar: canvas.grid.size, ksztaltPola: s.typ === SIATKA_KWADRATOWA ? T.RECTANGLE_1 : T.ELLIPSE_1 };
}

/**
 * Strefa, w której stoi żeton (1 = najbliższa środka), albo 0 poza strefami. Środek z pierwszego kształtu Regionu,
 * więc obszar przesunięty na mapie (albo przypięty do żetonu) liczy się z nowego miejsca.
 * @param {RegionDocument} region
 * @param {Token|TokenDocument} zeton
 */
export function strefaZetonu(region, zeton) {
  const f = flagaRegionu(region);
  const ksztalt = region?.shapes?.[0];
  if (!f?.strefy?.length || !ksztalt) return 0;
  const siatka = siatkaObszaru();
  const dane = typeof ksztalt.toObject === "function" ? ksztalt.toObject() : ksztalt;
  return strefaCelu(prostokat(dokumentZetonu(zeton), siatka), srodekKsztaltu(dane, siatka.rozmiar), f.strefy, siatka);
}

/**
 * Żetony w obszarze ze strefą każdego (Petarda: kto w której strefie), od najbliższej strefy.
 * @returns {{zeton: TokenDocument, strefa: number}[]}
 */
export function zetonyWStrefach(region, o = {}) {
  return zetonyWObszarze(region, o).map(zeton => ({ zeton, strefa: strefaZetonu(region, zeton) }))
    .sort((a, b) => (a.strefa || 99) - (b.strefa || 99));
}

/** Zaznacz jako cele żetony postaci, na które działa obszar (widoczne dla tego użytkownika). Region musi leżeć na bieżącej scenie. */
export function zaznaczZetonyObszaru(region) {
  if (!canvas?.ready || region?.parent !== canvas.scene) return [];
  const ids = canvas.tokens.placeables.filter(t => t.visible && wObszarze(t.document, region) && dotyczyZetonu(t.document, region)).map(t => t.id);
  canvas.tokens.setTargets(ids);
  return ids;
}

/** Obszary położone z danej karty czatu (flaga `wiadomosc`), ze wszystkich scen. */
export const obszaryKarty = wiadomosc => !wiadomosc ? []
  : (game.scenes?.contents ?? []).flatMap(s => obszaryNaScenie({}, s)).filter(r => flagaRegionu(r)?.wiadomosc === wiadomosc);

/**
 * Na ilu polach z danej karty stoi żeton postaci (Deszcz: osobne pola 1 × 1 m z jednej karty efektów formuły).
 * Położenie bierze z dokumentów scen (żetony i Regiony), nie z planszy klienta.
 * @param {string} wiadomosc  id karty czatu, z której położono pola
 * @param {string} cel  uuid postaci
 */
export function polaPostaciZKarty(wiadomosc, cel) {
  const pola = obszaryKarty(wiadomosc).map(r => ({ wiadomosc, aktorzy: zetonyWObszarze(r).map(t => t.actor?.uuid).filter(Boolean) }));
  return polaCelu(pola, wiadomosc, cel);
}

/** Zaznacz jako cele żetony ze wszystkich pól tej karty na bieżącej scenie (po kładzeniu kilku pól). */
function zaznaczZetonyPol(wiadomosc) {
  if (!canvas?.ready) return [];
  const regiony = obszaryKarty(wiadomosc).filter(r => r.parent === canvas.scene);
  const ids = canvas.tokens.placeables.filter(t => t.visible && regiony.some(r => wObszarze(t.document, r) && dotyczyZetonu(t.document, r))).map(t => t.id);
  canvas.tokens.setTargets(ids);
  return ids;
}

/* ---------- Kładzenie ---------- */

/** Właściciele obszaru: kto kładzie i kto ma postać (panel „+1 runda” i „Usuń” działa bez MG). */
function wlasnoscObszaru(aktor, kladzie = game.user.id) {
  const W = CONST.DOCUMENT_OWNERSHIP_LEVELS;
  const w = { default: W.NONE, [kladzie]: W.OWNER };
  for (const u of game.users) if (!u.isGM && aktor?.testUserPermission?.(u, "OWNER")) w[u.id] = W.OWNER;
  return w;
}

/** Napis przy rozmiarze w okienku według kształtu (inne kształty: promień). */
const NAPISY_ROZMIARU = { stozek: "dlugosc", linia: "dlugosc", trojzab: "dlugosc", gwiazda: "dlugosc", ciecie: "ramie", kwadrat: "bok" };
/** Kształty, które mają kierunek, więc obraca je kółko myszy. */
const Z_KIERUNKIEM = ["stozek", "linia", "ciecie", "kwadrat", "trojzab", "gwiazda"];

/** Okienko przed kładzeniem: rozmiar (albo strefy) i czas, do zmiany. Null po zamknięciu. */
async function oknoObszaru(dane) {
  const cfg = OBSZARY[dane.rodzaj];
  const pole = (nazwa, etykieta, wartosc, krok = 0.5) =>
    `<div class="form-group"><label>${e(etykieta)}</label><input type="number" name="${nazwa}" value="${wartosc}" min="0" step="${krok}"></div>`;
  const rozmiar = dane.strefy.length
    ? dane.strefy.map((m, i) => pole(`strefa${i}`, F("EL.Obszar.strefa", { nr: i + 1 }), m)).join("")
    : pole("metry", L(`EL.Obszar.${NAPISY_ROZMIARU[cfg.ksztalt] ?? "promien"}`), dane.metry);
  const content = `<p class="wskazowka">${e(L("EL.Obszar.jakKlasc"))}</p>${rozmiar}${pole("tury", L("EL.Obszar.tury"), dane.tury, 1)}`;
  const liczba = (v, d) => { const x = Number(v); return Number.isFinite(x) && x >= 0 ? x : d; };
  return foundry.applications.api.DialogV2.wait(oknoDialogu({
    window: { title: dane.nazwa },
    content,
    buttons: [{
      action: "ok", label: L("EL.Obszar.poloz"), default: true,
      callback: (ev, przycisk) => {
        const f = przycisk.form.elements;
        const strefy = dane.strefy.map((m, i) => liczba(f[`strefa${i}`]?.value, m));
        return { ...dane, strefy, metry: strefy.length ? Math.max(...strefy) : liczba(f.metry?.value, dane.metry), tury: Math.floor(liczba(f.tury?.value, dane.tury)) };
      }
    }],
    rejectClose: false
  }));
}

/**
 * Okno po położeniu obszaru, w którym mag wybiera, na kogo zaklęcie działa (pole `wybor`: Kontrolowana Sfera, formuła
 * z Wyłączeniem). `odpowiedzi`: wybory z poprzednich pól tej samej karty (Deszcz), o te postacie nie pyta drugi raz.
 * @returns {Promise<string[]|null>}  uuid wybranych postaci; null: okno zamknięte
 */
async function oknoWyboru(nazwa, postacie, odpowiedzi) {
  const nowe = postacie.filter(c => !odpowiedzi.has(c.aktor));
  if (nowe.length) {
    const pola = nowe.map(c => `<label><input type="checkbox" name="postac" value="${e(c.aktor)}" checked> ${e(c.nazwa)}</label>`).join("");
    const wybrane = await foundry.applications.api.DialogV2.wait(oknoDialogu({
      window: { title: F("EL.Obszar.Zaklecie.wyborTytul", { nazwa }) },
      content: `<p>${e(L("EL.Obszar.Zaklecie.wyborTresc"))}</p>${pola}`,
      buttons: [{ action: "ok", label: L("EL.Obszar.dalej"), default: true,
        callback: (ev, b) => [...(b.form?.querySelectorAll('input[name="postac"]:checked') ?? [])].map(x => x.value) }],
      rejectClose: false
    }));
    if (!Array.isArray(wybrane)) return null;
    for (const c of nowe) odpowiedzi.set(c.aktor, wybrane.includes(c.aktor));
  }
  return postacie.map(c => c.aktor).filter(uuid => odpowiedzi.get(uuid));
}

/**
 * Połóż obszar na bieżącej scenie: okienko rozmiaru, kładzenie myszą (albo od razu wokół żetonu `przypnij`), zapis
 * Regionu, zaznaczenie żetonów w środku i hak `poPolozeniu` rodzaju.
 * @param {Actor|null} aktor  postać, do której należy obszar (panel na jej karcie, tury liczy jej tura)
 * @param {object} o
 * @param {string} o.rodzaj  klucz config.OBSZARY
 * @param {string} [o.nazwa]  nazwa obszaru (domyślnie nazwa rodzaju), np. „Pył Oślepiający”
 * @param {string} [o.zrodlo]  skąd obszar (zdolność, receptura) — opis w panelu i w czacie
 * @param {object|object[]} [o.nakladanie]  dane przycisków „Nałóż” (efekty-czasowe.mjs → daneNakladania), bez celów
 * @param {number|null} [o.metry]  podstawowy rozmiar zamiast domyślnego (stożek: sukcesy); premie z efektów dochodzą
 * @param {number} [o.poziom]  poziom zdolności dla rozmiaru według poziomu (Sztandar)
 * @param {number|null} [o.tury]  czas zamiast liczonego z OBSZARY i efektów
 * @param {TokenDocument|null} [o.przypnij]  żeton: emanacja wokół niego, przypięta (jedzie z nim), bez kładzenia myszą
 * @param {number|null} [o.szerokosc]  szerokość linii w metrach zamiast domyślnej rodzaju (Fala: 5)
 * @param {boolean} [o.pytaj]  okienko rozmiaru przed kładzeniem
 * @param {string} [o.uzywajacy]  uuid postaci, której tura odlicza czas (domyślnie `aktor`)
 * @param {object|null} [o.skutki]  skutki dla postaci w obszarze (pole `skutkiObszaru` źródła, rules/obszary-skutki.mjs)
 * @param {number} [o.czesci]  z ilu kształtów składa się obszar (Szlak): gracz kładzie je po kolei, prawy przycisk pomija część
 * @param {boolean} [o.wybor]  po położeniu okno z postaciami w środku i pytaniem, na kogo zaklęcie działa
 * @param {Map<string, boolean>} [o.odpowiedzi]  wybory z poprzednich pól tej karty (Deszcz)
 * @param {object} [o.dodatki]  dodatkowe pola flagi (np. `wiadomosc`: id karty czatu, z której położono obszar, `dla`:
 *   config.DLA_KOGO_OBSZAR)
 * @returns {Promise<RegionDocument|null>}  null: anulowano albo MG nie utworzył obszaru
 */
export async function polozObszar(aktor, { rodzaj, nazwa = "", zrodlo = "", nakladanie = [], metry = null, poziom = 0, tury = null, przypnij = null,
  szerokosc = null, pytaj = true, uzywajacy = "", skutki = null, dodatki = {}, rotacja = 0, czesci = 1, wybor = false, odpowiedzi = new Map() } = {}) {
  const cfg = OBSZARY[rodzaj];
  if (!cfg) return null;
  if (!canvas?.ready || !canvas.scene) {
    ui.notifications.warn(L("EL.Obszar.brakSceny"));
    return null;
  }
  const efekty = aktor?.system?.atuty ?? [];
  const pule = aktor?.system ? puleAtrybutow(aktor.system) : {};
  let dane = {
    rodzaj, nazwa: nazwa || L(cfg.etykieta), zrodlo, nakladanie: [nakladanie].flat().filter(Boolean), poziom, przypnij, rotacja, dodatki,
    metry: rozmiarObszaru(rodzaj, { efekty, pule, poziom, metry }), strefy: strefyObszaru(rodzaj, { efekty, pule }),
    tury: tury ?? czasObszaru(rodzaj, { efekty, pule })
  };
  if (pytaj) {
    dane = await oknoObszaru(dane);
    if (!dane) return null;
  }
  const haki = hakiObszaru(rodzaj);
  if (haki.przedPolozeniem) {
    dane = await haki.przedPolozeniem(dane, aktor);
    if (!dane) return null;
  }

  const siatka = siatkaObszaru();
  const zeton = dane.przypnij ? dokumentZetonu(dane.przypnij) : null;
  const flaga = flagaObszaru({
    aktor: aktor?.uuid ?? "", nazwa: dane.nazwa, rodzaj, zrodlo: dane.zrodlo, nakladanie: dane.nakladanie, tury: dane.tury,
    uzywajacy: uzywajacy || aktor?.uuid || "", strefy: dane.strefy, metry: dane.metry, klucz: foundry.utils.randomID(), skutki, dodatki: dane.dodatki
  });
  const ksztalt = ksztaltObszaru({ ksztalt: zeton ? "emanacja" : cfg.ksztalt, metry: dane.metry, kat: cfg.kat, szerokosc: szerokosc ?? cfg.szerokosc, rotacja: dane.rotacja },
    siatka, zeton ? { zeton: zeton._source ?? zeton } : {});
  const poziomSceny = canvas.level?.id ?? null;
  const ileCzesci = zeton ? 1 : Math.max(1, czesci);
  const dokument = {
    name: dane.nazwa, color: cfg.kolor, shapes: Array.from({ length: ileCzesci }, () => ({ ...ksztalt })), visibility: CONST.REGION_VISIBILITY.ALWAYS, highlightMode: "shapes",
    displayMeasurements: false, ownership: wlasnoscObszaru(aktor), flags: { [SYSTEM_ID]: { [FLAGA_OBSZARU]: flaga } },
    ...(zeton ? { attachment: { token: zeton.id }, hidden: !!zeton.hidden, ...(zeton.level ? { levels: [zeton.level] } : {}) }
      : poziomSceny ? { levels: [poziomSceny] } : {})
  };

  let polozone = [ksztalt];
  if (!zeton) {
    ui.notifications.info(ileCzesci > 1 ? F("EL.Obszar.Zaklecie.ileCzesci", { ile: ileCzesci }) : L("EL.Obszar.jakKlasc"));
    // Kształt z pól kratki obraca system co 45° (Foundry umie tylko co 90°): nowe pola wokół tego samego punktu.
    const polami = ksztalt.type === "grid", krok = krokObrotu(cfg.ksztalt);
    const kierunki = new Map();
    const podglad = await canvas.regions.placeRegion(dokument, {
      create: false, allowRotation: Z_KIERUNKIEM.includes(cfg.ksztalt) && !(polami && !krok),
      onRotate: ({ event, shape, shapeIndex }) => {
        if (!polami) return true;
        const kierunek = (kierunki.get(shapeIndex) ?? kierunekZObrotu(dane.rotacja)) + krok * Math.sign(event.delta);
        kierunki.set(shapeIndex, kierunek);
        shape.updateSource({ offsets: polaNaScenie({ ksztalt: cfg.ksztalt, pola: metryNaPola(dane.metry, siatka), szerokosc: metryNaPola(szerokosc ?? cfg.szerokosc ?? 1, siatka), kierunek },
          canvas.grid.getOffset(shape.origin)) });
        return false;
      },
      // Cele na żywo: żetony w podglądzie stają się zaznaczone.
      onChange: ({ document }) => zaznaczZetonyObszaru(document)
    });
    if (!podglad) return null;
    // Bez części pominiętych prawym przyciskiem.
    polozone = podglad.toObject().shapes;
    if (!polozone.length) return null;
  }
  dokument.shapes = haki.ksztalty ? await haki.ksztalty(polozone[0], dane, siatka)
    : dane.strefy.length ? ksztaltyStref(polozone[0], dane.strefy, siatka)
      : polozone.flatMap(k => promienieZLinii(cfg.ksztalt, k));

  if (wybor) {
    const podglad = new CONFIG.Region.documentClass(foundry.utils.deepClone(dokument), { parent: canvas.scene });
    const wSrodku = postacieWObszarze(podglad, { widoczne: !game.user.isGM });
    // Bez postaci w środku nie ma o co pytać, a kto wejdzie później, też nie jest wybrany.
    const wybrani = wSrodku.length ? await oknoWyboru(dane.nazwa, wSrodku, odpowiedzi) : [];
    if (!wybrani) return null;
    flaga.wybrani = wybrani;
  }

  // Po zapisie: cele, hak rodzaju i znak „położono” na karcie czatu. Region od MG po czasie prośby dostaje to samo.
  const poZapisie = async region => {
    zaznaczZetonyObszaru(region);
    if (haki.poPolozeniu) await haki.poPolozeniu(region, dane, aktor);
    if (dane.dodatki?.wiadomosc) await oznaczKarte(dane.dodatki.wiadomosc);
  };
  const region = await zapiszObszar(dokument, poZapisie);
  if (!region) return null;
  await poZapisie(region);
  return region;
}

/** Czekające prośby do MG: klucz obszaru → funkcja, która dostaje utworzony Region. */
const czekajace = new Map();
/** Prośby po czasie: klucz obszaru → co zrobić, gdy Region od MG jednak przyjdzie (cele i hak rodzaju). */
const spoznione = new Map();
const CZAS_PROSBY = 10000;
/** Jak długo czekać na spóźniony Region, zanim zapomnieć o prośbie. */
const CZAS_SPOZNIONYCH = 10 * 60 * 1000;

/**
 * Zapisz Region na bieżącej scenie: sam, gdy użytkownik ma prawo tworzyć Regiony, inaczej prośba do aktywnego MG
 * i czekanie (do 10 s) na Region z tym samym kluczem. Po czasie prośba nie przepada: gdy Region przyjdzie później,
 * hak createRegion wykona `poSpoznieniu`.
 */
async function zapiszObszar(dane, poSpoznieniu = null) {
  const scena = canvas.scene;
  const klasa = CONFIG.Region.documentClass;
  if (klasa.canUserCreate(game.user)) return klasa.create(dane, { parent: scena });
  if (!game.users.activeGM) {
    ui.notifications.warn(L("EL.Uwaga.brakMG"));
    return null;
  }
  const klucz = dane.flags[SYSTEM_ID][FLAGA_OBSZARU].klucz;
  const czekaj = new Promise(resolve => {
    czekajace.set(klucz, resolve);
    setTimeout(() => {
      if (!czekajace.delete(klucz)) return;
      if (poSpoznieniu) {
        spoznione.set(klucz, poSpoznieniu);
        setTimeout(() => spoznione.delete(klucz), CZAS_SPOZNIONYCH);
      }
      resolve(null);
    }, CZAS_PROSBY);
  });
  ui.notifications.info(L("EL.Obszar.prosbaDoMG"));
  await wykonaj("utworzObszar", { scena: scena.id, dane }, false);
  const region = await czekaj;
  if (!region) ui.notifications.warn(L("EL.Obszar.niePolozono"));
  return region;
}

/**
 * U MG: utwórz Region z prośby gracza. Dane składa od nowa z białej listy (rules/obszary.mjs → daneRegionuZProsby):
 * bez zachowań, ograniczeń i cudzych flag. Własność liczy MG (proszący i właściciele postaci), przypięcie tylko do
 * żetonu tej sceny, którego postać ma proszący. Prośbę o obszar cudzej postaci odrzuca.
 */
async function utworzZProsby({ scena, dane }, nadawca) {
  const s = game.scenes.get(scena);
  const kto = game.users.get(nadawca);
  const f = dane?.flags?.[SYSTEM_ID]?.[FLAGA_OBSZARU];
  if (!s || !kto || !f) return;
  const aktor = typeof f.aktor === "string" && f.aktor ? fromUuidSync(f.aktor, { strict: false }) : null;
  if (!kto.isGM && !aktor?.testUserPermission?.(kto, "OWNER")) return;
  const zeton = typeof dane.attachment?.token === "string" ? s.tokens.get(dane.attachment.token) : null;
  const przypnij = zeton && (kto.isGM || zeton.actor?.testUserPermission?.(kto, "OWNER")) ? zeton : null;
  const czyste = daneRegionuZProsby(dane, {
    system: SYSTEM_ID, widocznosci: Object.values(CONST.REGION_VISIBILITY), widocznosc: CONST.REGION_VISIBILITY.ALWAYS,
    ownership: wlasnoscObszaru(aktor, kto.id), token: przypnij?.id ?? null, hidden: !!przypnij?.hidden,
    granica: 2 * Math.max(s.dimensions?.width ?? s.width, s.dimensions?.height ?? s.height) || undefined,
    poziomy: [...(s.levels?.keys?.() ?? [])]
  });
  if (czyste) await CONFIG.Region.documentClass.create(czyste, { parent: s });
}

/* ---------- Panel „Obszary na mapie”: zmiany i nakładanie ---------- */

/** Zmień czas albo usuń obszar: sam właściciel Regionu, inaczej prośba do MG. */
async function zmienObszar(region, zmiana) {
  const dane = { scena: region.parent.id, id: region.id, ...zmiana };
  return wykonaj("zmienObszar", dane, region.isOwner);
}

/** Obsługa zmiany (u właściciela albo u MG). MG sprawdza, czy proszący ma postać obszaru. */
async function zmienZProsby({ scena, id, tury = null, usun = false }, nadawca) {
  const region = game.scenes.get(scena)?.regions.get(id);
  const f = flagaRegionu(region);
  if (!f) return;
  const kto = game.users.get(nadawca);
  if (kto && !kto.isGM && !region.testUserPermission(kto, "OWNER") && !fromUuidSync(f.aktor, { strict: false })?.testUserPermission?.(kto, "OWNER")) return;
  if (usun) return region.delete();
  if (Number.isFinite(tury)) return region.update({ [POLE_TUR]: Math.max(0, Math.floor(tury)) });
}

/** „+1 runda”: obszar trwa o jedną turę rzucającego dłużej. Obszar bez czasu (Mina, Sztandar) zostaje bez czasu. */
export async function przedluzObszar(region, ile = 1) {
  const tury = turyPoPrzedluzeniu(flagaRegionu(region)?.tury, ile);
  if (tury !== null) return zmienObszar(region, { tury });
}

/** Usuń obszar z mapy. */
export async function usunObszar(region) {
  if (flagaRegionu(region)) return zmienObszar(region, { usun: true });
}

/**
 * „Nałóż na zaznaczone”: efekty zapisane w obszarze na zaznaczone żetony. Wpis w czacie z przyciskami „Nałóż”
 * (zostają jako ślad i do powtórki), a efekt od razu trafia na każdy zaznaczony cel (walka/efekty-czasowe.mjs).
 */
export async function nalozZObszaru(region) {
  const f = flagaRegionu(region);
  if (!f) return null;
  if (!f.nakladanie?.length) return ui.notifications.warn(L("EL.Obszar.brakEfektu"));
  const cele = [...game.user.targets].filter(t => t.actor);
  if (!cele.length) return ui.notifications.warn(L("EL.Efekt.brakCelu"));
  const aktor = fromUuidSync(f.aktor, { strict: false });
  const naCele = cele.map(t => ({ aktor: t.actor.uuid, nazwa: t.name }));
  const nakladanie = f.nakladanie.map(d => ({ ...d, cele: naCele }));
  const message = await naCzat(`<p>${e(F("EL.Obszar.nakladanie", { nazwa: f.nazwa, cele: naCele.map(c => c.nazwa).join(", ") }))}</p>`,
    { aktor: aktor ?? null, nakladanie });
  if (!message) return null;
  for (const nr of nakladanie.keys()) {
    // Jak przyciski „Nałóż”: nakłada aktywny MG (jedna kolejka z obrażeniami), a prawy klik na napisie cofa.
    for (const t of cele) await wykonajUMG("nalozEfekt", { wiadomosc: message.id, cel: t.actor.uuid, nr });
  }
  return message;
}

/**
 * Obszary postaci na bieżącej scenie do panelu na karcie: nazwa, rodzaj, rozmiar, czas i czy ma co nakładać.
 * @param {Actor} aktor
 */
export function daneObszarow(aktor) {
  return obszaryPostaci(aktor).map(r => {
    const f = flagaRegionu(r);
    const cfg = OBSZARY[f.rodzaj] ?? {};
    const rozmiar = f.strefy?.length ? `${f.strefy.join(" / ")} m` : `${f.metry} m`;
    const czas = f.tury > 0 ? F("EL.Efekt.ileTur", { ile: f.tury }) : L("EL.Obszar.bezCzasu");
    return { id: r.id, nazwa: r.name, rodzaj: cfg.etykieta ? L(cfg.etykieta) : f.rodzaj, kolor: r.color?.css ?? cfg.kolor ?? "", rozmiar, czas,
      zrodlo: f.zrodlo, maNakladanie: (f.nakladanie?.length ?? 0) > 0, przypiety: !!r.attachment?.token,
      // „+1 runda” tylko przy obszarze z czasem: obszar bez czasu nie ma czego przedłużać.
      maCzas: turyPoPrzedluzeniu(f.tury) !== null,
      // Mina: przycisk „Wybuch” (walka/obszary-petardy.mjs → wybuchMiny).
      mina: f.rodzaj === "mina" };
  });
}

/** Region obszaru z bieżącej sceny po id (przyciski panelu). */
export const regionObszaru = id => canvas?.scene?.regions.get(id) ?? null;

/** Rodzaje obszarów, które panel kładzie z receptury postaci (Pył, Oliwa): efekt i skutki jak z karty rzutu. */
const Z_RECEPTURY = ["pyl", "oliwa"];

/**
 * Okno wyboru rodzaju i kładzenie obszaru z karty postaci. Przy Pyle i Oliwie drugie okno pyta o recepturę postaci
 * tego rodzaju: obszar dostaje jej nazwę, przyciski „Nałóż” i skutki dla postaci w obszarze, tak jak z karty rzutu
 * (walka/preparaty.mjs → nakladanieRzutu). „Bez receptury” kładzie pusty obszar.
 */
export async function polozZKarty(aktor) {
  const opcje = Object.entries(OBSZARY).map(([k, c]) => `<option value="${k}">${e(L(c.etykieta))}</option>`).join("");
  const rodzaj = await foundry.applications.api.DialogV2.wait(oknoDialogu({
    window: { title: L("EL.Obszar.nowy") },
    content: `<div class="form-group"><label>${e(L("EL.Obszar.rodzaj"))}</label><select name="rodzaj">${opcje}</select></div>`,
    buttons: [{ action: "ok", label: L("EL.Obszar.dalej"), default: true, callback: (ev, przycisk) => przycisk.form?.elements.rodzaj?.value ?? null }],
    rejectClose: false
  }));
  if (!rodzaj) return null;
  const receptury = Z_RECEPTURY.includes(rodzaj)
    ? (aktor?.items ?? []).filter(i => i.type === "receptura" && i.system.rodzaj === rodzaj).sort((a, b) => a.name.localeCompare(b.name, "pl")) : [];
  if (!receptury.length) return polozObszar(aktor, { rodzaj, zrodlo: aktor?.name ?? "" });
  const wybor = await foundry.applications.api.DialogV2.wait(oknoDialogu({
    window: { title: L(OBSZARY[rodzaj].etykieta) },
    content: `<div class="form-group"><label>${e(L("EL.Obszar.receptura"))}</label><select name="receptura">${
      receptury.map(r => `<option value="${r.id}">${e(r.name)}</option>`).join("")}<option value="">${e(L("EL.Obszar.bezReceptury"))}</option></select></div>`,
    buttons: [{ action: "ok", label: L("EL.Obszar.dalej"), default: true, callback: (ev, przycisk) => przycisk.form?.elements.receptura?.value ?? "" }],
    rejectClose: false
  }));
  if (wybor === null || wybor === undefined) return null;
  const receptura = wybor ? aktor.items.get(wybor) : null;
  if (!receptura) return polozObszar(aktor, { rodzaj, zrodlo: aktor?.name ?? "" });
  // Import w chwili użycia: preparaty.mjs sam importuje ten plik.
  const { nakladanieRzutu } = await import("./preparaty.mjs");
  const nakladanie = nakladanieRzutu(aktor, receptura).filter(Boolean).map(({ cele, ...d }) => ({ ...d, cele: [] }));
  return polozObszar(aktor, { rodzaj, nazwa: receptura.name, zrodlo: `${aktor.name}: ${receptura.name}`, nakladanie,
    skutki: receptura.system.skutkiObszaru ?? null });
}

/* ---------- Karta czatu: przycisk „Połóż obszar” ---------- */

/**
 * Dane przycisku „Połóż obszar” na karcie czatu: w `dodatki.obszar` testu, w `zdolnosc.obszar` ataku albo we flagach
 * `obszar` wiadomości z naCzat (`flagi: { obszar }`). `szerokosc`: szerokość linii zamiast domyślnej; `przypnij`:
 * obszar wokół żetonu postaci na scenie (aura zaklęcia), bez kładzenia myszą.
 * @param {Actor} aktor
 * @param {{rodzaj: string, nazwa?: string, zrodlo?: string, nakladanie?: object|object[], metry?: number|null, poziom?: number,
 *   szerokosc?: number|null, przypnij?: boolean, skutki?: object|null, pola?: number, czesci?: number, wybor?: boolean, dla?: string}} o  `skutki`: pole `skutkiObszaru` źródła (karta
 *   w czacie dla postaci, która w obszarze stoi, wchodzi albo z niego wychodzi: walka/obszary-skutki.mjs); `pola`: ile
 *   osobnych obszarów kładzie przycisk po kolei (Deszcz), gdy więcej niż 1; `czesci`: z ilu kształtów składa się obszar
 *   (Szlak); `wybor`: mag wskazuje, na kogo działa; `czeka`: efektu nie nakłada się sam po położeniu; `dla`: config.DLA_KOGO_OBSZAR
 */
export function daneObszaruKarty(aktor, { rodzaj, nazwa = "", zrodlo = "", nakladanie = [], metry = null, poziom = 0, szerokosc = null, przypnij = false,
  skutki = null, pola = 0, czesci = 0, wybor = false, czeka = false, dla = "" } = {}) {
  if (!OBSZARY[rodzaj]) return null;
  const s = skutkiDoFlagi(skutki);
  return { aktor: aktor.uuid, rodzaj, nazwa, zrodlo, metry, poziom, ...(szerokosc ? { szerokosc } : {}), ...(przypnij ? { przypnij: true } : {}),
    ...(pola > 1 ? { pola } : {}), ...(czesci > 1 ? { czesci } : {}), ...(wybor ? { wybor: true } : {}), ...(czeka ? { czeka: true } : {}), ...(dla ? { dla } : {}),
    ...(s ? { skutki: s } : {}),
    nakladanie: [nakladanie].flat().filter(Boolean).map(({ cele, ...d }) => ({ ...d, cele: [] })) };
}

/** Dane przycisku „Połóż obszar” z wiadomości (null: karta bez obszaru). */
const obszarWiadomosci = message => message?.getFlag(SYSTEM_ID, "karta")?.obszar ?? message?.getFlag(SYSTEM_ID, "obszar") ?? null;

/** Flaga wiadomości: obszar z tej karty już położono (przycisk „Połóż obszar” ma „✓” i pyta przed drugim). */
const FLAGA_POLOZONO = "obszarPolozony";
/** Czy z karty położono już obszar (także gdy zdążył zniknąć z mapy). */
export const polozonoObszar = message => !!message.getFlag(SYSTEM_ID, FLAGA_POLOZONO);

/** Opcje polozObszar z danych karty. */
const opcjeZKarty = (o, message) => ({ rodzaj: o.rodzaj, nazwa: o.nazwa, zrodlo: o.zrodlo, nakladanie: o.nakladanie ?? [], poziom: o.poziom ?? 0,
  szerokosc: o.szerokosc ?? null, skutki: o.skutki ?? null, czesci: o.czesci ?? 1, wybor: !!o.wybor,
  dodatki: { wiadomosc: message.id, ...(o.dla ? { dla: o.dla } : {}) } });

/** Zapisz na karcie czatu, że obszar z niej położono: sam autor albo właściciel wiadomości, inaczej prośba do MG. */
async function oznaczKarte(wiadomosc) {
  const message = game.messages.get(wiadomosc);
  if (!message || message.getFlag(SYSTEM_ID, FLAGA_POLOZONO)) return;
  return wykonaj("obszarPolozony", { wiadomosc }, message.isOwner);
}

/** Obsługa znaku „położono” (u właściciela wiadomości albo u MG): MG sprawdza, czy proszący ma postać z karty. */
async function oznaczZProsby({ wiadomosc }, nadawca) {
  const message = game.messages.get(wiadomosc);
  const o = obszarWiadomosci(message);
  const kto = game.users.get(nadawca);
  if (!o || !kto || message.getFlag(SYSTEM_ID, FLAGA_POLOZONO)) return;
  if (!kto.isGM && message.author?.id !== kto.id && !fromUuidSync(o.aktor, { strict: false })?.testUserPermission?.(kto, "OWNER")) return;
  await message.setFlag(SYSTEM_ID, FLAGA_POLOZONO, true);
}

/**
 * Hook renderChatMessageHTML: przycisk „Połóż obszar” dla tego, kto rzucał (i dla MG). Po położeniu przycisk ma „✓”,
 * ale działa dalej (śledzi, nie blokuje); kolejne kliknięcie pyta, bo np. Petarda robi wtedy drugą kartę wybuchu.
 */
export function podepnijObszar(message, html) {
  const o = obszarWiadomosci(message);
  if (!o?.rodzaj || !OBSZARY[o.rodzaj] || !message.isContentVisible) return;
  const aktor = fromUuidSync(o.aktor, { strict: false });
  if (!game.user.isGM && !aktor?.isOwner) return;
  const div = document.createElement("div");
  div.className = "eleora-nakladanie eleora-obszar";
  const przyciski = document.createElement("div");
  przyciski.className = "przyciski";
  const b = document.createElement("button");
  b.type = "button";
  const polozono = !!message.getFlag(SYSTEM_ID, FLAGA_POLOZONO);
  const wielePol = o.pola > 1;
  b.textContent = `${L(wielePol ? "EL.Obszar.polozPola" : "EL.Obszar.polozPrzycisk")}${polozono ? " ✓" : ""}`;
  const opis = wielePol ? F("EL.Obszar.polaOpis", { ile: o.pola }) : L("EL.Obszar.polozOpis");
  b.dataset.tooltip = polozono ? `${opis} ${L("EL.Obszar.polozonoOpis")}` : opis;
  b.addEventListener("click", async ev => {
    ev.preventDefault();
    // Kilka pól (Deszcz): bez pytania, dopóki brakuje pól z tej karty (kładzenie przerwane prawym przyciskiem).
    const brakujePol = wielePol && obszaryKarty(message.id).length < o.pola;
    if (message.getFlag(SYSTEM_ID, FLAGA_POLOZONO) && !brakujePol) {
      const dalej = await foundry.applications.api.DialogV2.confirm(oknoDialogu({
        window: { title: L("EL.Obszar.ponownieTytul") }, content: `<p>${e(L("EL.Obszar.ponownieTresc"))}</p>`, rejectClose: false
      }));
      if (!dalej) return;
    }
    b.disabled = true;
    try {
      // Aura zaklęcia: wokół żetonu postaci na tej scenie (bez żetonu: kładzenie myszą).
      const zeton = o.przypnij ? aktor?.getActiveTokens?.(false, true)?.[0] ?? null : null;
      if (wielePol) return await polozPola(aktor ?? null, o, message);
      await polozObszar(aktor ?? null, { ...opcjeZKarty(o, message), metry: o.metry ?? null, przypnij: zeton });
    } catch (err) { console.error(err); ui.notifications.error(err.message); } finally { b.disabled = false; }
  });
  przyciski.append(b);
  div.append(przyciski);
  (html.querySelector(".message-content") ?? html).append(div);
}

/**
 * Kładzenie kilku pól z jednej karty (Deszcz): każde pole to osobny obszar, kładziony myszą po kolei. Okienko rozmiaru
 * i czasu tylko przy pierwszym, następne biorą jego rozmiar i czas. Prawy przycisk kończy kładzenie; kolejne
 * kliknięcie „Połóż pola” kładzie brakujące, a gdy leżą już wszystkie, cały zestaw od nowa. Na koniec celami są żetony
 * ze wszystkich pól tej karty.
 */
async function polozPola(aktor, o, message) {
  const lezace = obszaryKarty(message.id);
  const ile = polaDoPolozenia(o.pola, lezace.length);
  const dokladanie = ile < o.pola;
  let wzor = dokladanie ? flagaRegionu(lezace[0]) : null;
  const odpowiedzi = new Map();
  for (let i = 0; i < ile; i++) {
    ui.notifications.info(F("EL.Obszar.poleZ", { nr: (dokladanie ? lezace.length : 0) + i + 1, ile: o.pola }));
    const region = await polozObszar(aktor, { ...opcjeZKarty(o, message), metry: wzor?.metry ?? o.metry ?? null, tury: wzor?.tury ?? null,
      pytaj: !wzor, odpowiedzi });
    if (!region) break;
    wzor ??= flagaRegionu(region);
  }
  zaznaczZetonyPol(message.id);
}

/* ---------- Czas ---------- */

/**
 * Początek tury postaci (woła aktywny MG, walka/walka.mjs): obszary, których czas liczy ta postać, tracą turę, a te,
 * którym czas minął, znikają z mapy z wpisem w czacie (np. „pył się rozwiał”). Obszar bez czasu zostaje.
 * @param {Actor} aktor
 */
export async function odliczObszaryTury(aktor) {
  if (!game.user.isActiveGM || !aktor) return;
  for (const scena of game.scenes) {
    const obszary = scena.regions.contents.map(r => ({ id: r.id, flaga: flagaRegionu(r) })).filter(o => o.flaga);
    const { zmiany, koniec } = odliczObszary(obszary, aktor.uuid);
    for (const { id, tury } of zmiany) {
      await scena.regions.get(id).update({ [POLE_TUR]: tury });
    }
    for (const id of koniec) {
      const r = scena.regions.get(id);
      const f = flagaRegionu(r);
      const wlasny = await hakiObszaru(f.rodzaj).naKoniec?.(r);
      const tekst = wlasny ?? F(OBSZARY[f.rodzaj]?.koniec ?? "EL.Obszar.koniec", { nazwa: r.name });
      await r.delete();
      await naCzat(`<p>${e(tekst)}</p>`, { aktor });
    }
  }
}

/* ---------- Rejestracja ---------- */

/** Otwarte karty postaci obszaru odświeżają panel po zmianie Regionu; po zmianie sceny wszystkie karty postaci. */
function odswiezKarty(uuid = null) {
  for (const app of foundry.applications.instances.values()) {
    const d = app.document;
    if (!app.rendered || !(d instanceof Actor) || !["postac", "bn"].includes(d.type)) continue;
    if (!uuid || d.uuid === uuid) app.render();
  }
}

/**
 * Karty, z których położono obszar na tej scenie, rysują się od nowa, gdy zmieniła się lista postaci w środku: przyciski
 * „Nałóż: …” i „Odskok: …” są dla tych, którzy teraz stoją w obszarze.
 */
const wSrodkuKart = new Map();
function odswiezKartyObszarow(scena) {
  for (const wiadomosc of new Set(obszaryNaScenie({}, scena).map(r => flagaRegionu(r).wiadomosc).filter(Boolean))) {
    const message = game.messages.get(wiadomosc);
    if (!message) continue;
    const lista = postacieWObszarze(obszaryKarty(wiadomosc), { widoczne: !game.user.isGM }).map(c => `${c.aktor} ${c.nazwa}`).join("|");
    if (wSrodkuKart.get(wiadomosc) === lista) continue;
    wSrodkuKart.set(wiadomosc, lista);
    ui.chat?.updateMessage?.(message);
  }
}

export function zarejestrujObszary() {
  // Żetony mogą ruszyć się na kilku scenach naraz: karty każdej z nich rysują się od nowa.
  const sceny = new Set();
  const odswiezSceny = foundry.utils.debounce(() => { const lista = [...sceny]; sceny.clear(); lista.forEach(odswiezKartyObszarow); }, 250);
  const poRuchu = scena => { if (scena) { sceny.add(scena); odswiezSceny(); } };
  zarejestruj("utworzObszar", utworzZProsby);
  zarejestruj("zmienObszar", zmienZProsby);
  zarejestruj("obszarPolozony", oznaczZProsby);
  const poZmianie = region => {
    const f = flagaRegionu(region);
    if (f && region.parent === canvas?.scene) odswiezKarty(f.aktor);
  };
  Hooks.on("createRegion", region => {
    poZmianie(region);
    // Karta, z której położono obszar, rysuje się od nowa: przyciski „Nałóż” i „Odskok” dla postaci w środku.
    const karta = game.messages.get(flagaRegionu(region)?.wiadomosc ?? "");
    if (karta) ui.chat?.updateMessage?.(karta);
    // Prośba do MG: Region z kluczem, na który czeka ten użytkownik.
    const klucz = flagaRegionu(region)?.klucz;
    const czeka = klucz && czekajace.get(klucz);
    if (czeka) {
      czekajace.delete(klucz);
      czeka(region);
      return;
    }
    // Region od MG po czasie prośby: cele i hak rodzaju jak przy zwykłym położeniu.
    const spozniony = klucz && spoznione.get(klucz);
    if (spozniony) {
      spoznione.delete(klucz);
      spozniony(region).catch(err => console.error(err));
    }
  });
  Hooks.on("updateRegion", region => { poZmianie(region); if (flagaRegionu(region)?.wiadomosc) poRuchu(region.parent); });
  Hooks.on("deleteRegion", region => {
    poZmianie(region);
    const karta = game.messages.get(flagaRegionu(region)?.wiadomosc ?? "");
    if (karta) ui.chat?.updateMessage?.(karta);
  });
  for (const hak of ["createToken", "updateToken", "deleteToken"]) {
    Hooks.on(hak, (token, zmiany) => {
      if (hak === "updateToken" && !["x", "y", "elevation", "width", "height", "hidden", "disposition", "level"].some(k => k in zmiany)) return;
      if (token.parent?.regions.size) poRuchu(token.parent);
    });
  }
  Hooks.on("canvasReady", () => odswiezKarty());
}
