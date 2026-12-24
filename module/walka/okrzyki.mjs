/**
 * Okrzyki na postaciach w grze (rules/okrzyki.mjs): efekty Okrzyków na karcie, skutki skryptów Herolda po „Nałóż”
 * (Zagubienie, Rozbrojenie, Dorżnięcie) i Podtrzymanie po trafieniu. Zmiany na cudzych kartach robi ten, kto nakłada
 * efekt (aktywny MG, walka/efekty-czasowe.mjs), a Podtrzymanie prośbą do MG.
 */
import { SYSTEM_ID } from "../config.mjs";
import { okrzykiNaPostaci, skutkiOkrzyku, zdarzenieOkrzykuNa, okrzykiNaCeluWTurze, podtrzymaneEfekty } from "../rules/okrzyki.mjs";
import { stronaNastawienia } from "../rules/polozenie.mjs";
import { naCzat } from "../czat/wiadomosci.mjs";
import { wykonaj, wykonajUMG, zarejestruj, uprawniony } from "../czat/socket.mjs";

const L = k => game.i18n.localize(k);
const F = (k, d) => game.i18n.format(k, d);
const e = s => foundry.utils.escapeHTML(String(s ?? ""));
const skrypt = (a, nazwa) => (a?.system?.skrypty ?? []).find(s => s.skrypt === nazwa) ?? null;

/** Efekty czasowe postaci jako wpisy dla rules/okrzyki.mjs: klucz przedmiotu, który go nałożył, jego nazwa i czy to Okrzyk. */
export function efektyOkrzykow(aktor) {
  return (aktor?.items ?? []).filter(i => i.type === "efekt" && i.system.klucz).map(i => {
    const zrodlo = fromUuidSync(i.system.klucz, { strict: false });
    return { id: i.id, klucz: i.system.klucz, nazwa: zrodlo?.name ?? i.name, okrzyk: zrodlo?.type === "okrzyk", aktywna: i.system.aktywna, tury: i.system.tury };
  });
}

/** Strona postaci z nastawienia jej żetonu (żeton na scenie albo prototyp): 1 przyjazna, 0 neutralna, -1 wroga. */
const strona = a => stronaNastawienia((a?.token ?? a?.getActiveTokens?.(true)[0]?.document ?? a?.prototypeToken)?.disposition);

/** Czy dwie postacie są po tej samej stronie (obie przyjazne albo obie wrogie); neutralna nie jest niczyim sojusznikiem. */
export const poTejSamejStronie = (a, b) => strona(a) !== 0 && strona(a) === strona(b);

/** uuid Okrzyków z karty postaci (klucze efektów, które nałożyła). */
export const twojeOkrzyki = aktor => (aktor?.items ?? []).filter(i => i.type === "okrzyk").map(i => i.uuid);

/**
 * Po nałożeniu efektu Okrzyku na postać `cel` (walka/efekty-czasowe.mjs → nalozZmiany, w zapisie zmian celu, więc
 * cofnięcie prawym klikiem zdejmuje też Osłabienie i Oszołomienie). Liczy się Okrzyk z karty krzyczącego nałożony na
 * kogoś innego niż on sam, który nie jest jego sojusznikiem (żeton po tej samej stronie).
 * @param {{aktor: string, klucz: string}} d  dane nakładania (krzyczący i Okrzyk)
 * @param {Actor} cel
 */
export async function poNalozeniuOkrzyku(d, cel) {
  if (!d.aktor || d.aktor === cel.uuid) return;
  const item = fromUuidSync(d.klucz, { strict: false });
  if (item?.type !== "okrzyk") return;
  const krzyczacy = fromUuidSync(d.aktor, { strict: false });
  const skrypty = krzyczacy?.system?.skrypty ?? [];
  if (!["zagubienie", "rozbrojenie", "dorzniecie"].some(k => skrypty.some(s => s.skrypt === k))) return;
  const sojusznik = poTejSamejStronie(krzyczacy, cel);
  if (sojusznik) return;
  const twoje = twojeOkrzyki(krzyczacy);
  const naCelu = okrzykiNaPostaci(efektyOkrzykow(cel), twoje);

  // Dorżnięcie: pamięć krzyczącego zapisuje, którym Okrzykiem dotknął tej postaci w tej turze (poza walką nic).
  let wTurze = 0, bylo = true;
  if (skrypt(krzyczacy, "dorzniecie") && krzyczacy.pamiec) {
    await wykonaj("zapiszZdarzenia", { aktor: krzyczacy.uuid, zdarzenia: [zdarzenieOkrzykuNa(cel.uuid, item.name)] }, krzyczacy.isOwner);
    const licznik = krzyczacy.licznikZdarzen();
    wTurze = okrzykiNaCeluWTurze(twoje.map(u => fromUuidSync(u, { strict: false })?.name), licznik, cel.uuid);
    bylo = licznik("dorzniecie", "tura") > 0;
  }

  const w = skutkiOkrzyku(skrypty, { ...naCelu, oslabienie: cel.stany?.oslabienie ?? 0, oszolomiony: !!cel.maStan?.("oszolomienie"), wTurze, bylo,
    sojusznik });
  if (w.oslabienie) {
    await cel.zmienStan("oslabienie", w.oslabienie.ile);
    await naCzat(F("EL.Okrzyk.zagubienie", { zrodlo: e(w.oslabienie.zrodlo), nazwa: e(cel.name), poziom: w.oslabienie.poziom }), { aktor: cel });
  }
  if (w.oszolomienie) {
    await cel.zmienStan("oszolomienie", 1);
    await naCzat(F("EL.Okrzyk.rozbrojenie", { zrodlo: e(w.oszolomienie.zrodlo), nazwa: e(cel.name) }), { aktor: cel });
  }
  if (w.dorzniecie) {
    await wykonaj("zapiszZdarzenia", { aktor: krzyczacy.uuid, zdarzenia: ["dorzniecie"] }, krzyczacy.isOwner);
    await naCzat(`<p>${F("EL.Okrzyk.dorzniecie", { zrodlo: e(w.dorzniecie.zrodlo), nazwa: e(krzyczacy.name), cel: e(cel.name) })}</p>`,
      { aktor: krzyczacy, flagi: { dorzniecie: { aktor: krzyczacy.uuid, cel: cel.uuid, zrodlo: w.dorzniecie.zrodlo } } });
  }
}

/**
 * Podtrzymanie (Wichrzyciel) po trafieniu z karty ataku (walka/pamiec.mjs → poTrafieniu): raz na turę efekty Okrzyków
 * atakującego na wszystkich postaciach trwają o turę dłużej. Tylko w walce (poza nią efekty nie odliczają tur).
 * @param {Actor} atakujacy
 */
export async function podtrzymanieOkrzykow(atakujacy) {
  if (!skrypt(atakujacy, "podtrzymanie") || !atakujacy.pamiec) return;
  if (atakujacy.licznikZdarzen()("podtrzymanie", "tura") > 0) return;
  await wykonaj("zapiszZdarzenia", { aktor: atakujacy.uuid, zdarzenia: ["podtrzymanie"] }, atakujacy.isOwner);
  await wykonajUMG("podtrzymajOkrzyki", { aktor: atakujacy.uuid });
}

/** Postacie świata i postacie żetonów niepowiązanych na scenach (efekty czasowe mogą być na każdej z nich). */
function wszystkiePostacie() {
  const lista = [...game.actors];
  for (const s of game.scenes) for (const t of s.tokens) if (!t.actorLink && t.actor) lista.push(t.actor);
  return lista;
}

/** Obsługa prośby (u aktywnego MG albo bez MG u klikającego): przedłuż efekty Okrzyków postaci `aktor`. */
async function podtrzymajOkrzyki({ aktor }, nadawca) {
  if (!uprawniony(nadawca, aktor)) return;
  const a = await fromUuid(aktor);
  const zrodlo = skrypt(a, "podtrzymanie");
  if (!zrodlo) return;
  const twoje = twojeOkrzyki(a);
  let ile = 0;
  for (const p of wszystkiePostacie()) {
    const zmiany = podtrzymaneEfekty(efektyOkrzykow(p), twoje);
    if (!zmiany.length || !p.isOwner) continue;
    await p.updateEmbeddedDocuments("Item", zmiany);
    ile++;
  }
  if (ile) await naCzat(F("EL.Okrzyk.podtrzymanie", { zrodlo: e(zrodlo.zrodlo), nazwa: e(a.name), ile }), { aktor: a });
}

/** Hook renderChatMessageHTML: przycisk darmowego ataku w wiadomości o Dorżnięciu dla MG i właściciela krzyczącego. */
export function podepnijDorzniecie(message, html) {
  const dane = message.getFlag(SYSTEM_ID, "dorzniecie");
  if (!dane?.aktor) return;
  const aktor = fromUuidSync(dane.aktor, { strict: false });
  if (!aktor || !(game.user.isGM || aktor.isOwner)) return;
  const div = document.createElement("div");
  div.className = "eleora-nakladanie";
  const rzad = document.createElement("div");
  rzad.className = "przyciski";
  const b = document.createElement("button");
  b.type = "button";
  b.textContent = L("EL.Okrzyk.dorzniecieAtak");
  b.dataset.tooltip = dane.zrodlo ?? "";
  b.addEventListener("click", async ev => {
    ev.preventDefault();
    if (!aktor.isOwner) return ui.notifications.warn(L("EL.Uwaga.brakUprawnien"));
    b.disabled = true;
    try { await darmowyAtak(aktor, dane, { szybki: ev.shiftKey }); } finally { b.disabled = false; }
  });
  rzad.append(b);
  div.append(rzad);
  (html.querySelector(".eleora-info") ?? html.querySelector(".message-content") ?? html).append(div);
}

/**
 * Darmowy atak Dorżnięcia: wskazuje żeton przeciwnika i otwiera okno ataku pozycji „Dorżnięcie” z listy darmowych
 * działań (bez niej: zwykły atak bez kosztu). Czy to pierwszy taki atak w turze, system nie sprawdza.
 */
async function darmowyAtak(aktor, { cel, zrodlo }, { szybki = false } = {}) {
  const przeciwnik = fromUuidSync(cel, { strict: false });
  const zeton = przeciwnik?.getActiveTokens?.(true).find(t => t.scene === canvas?.scene);
  if (zeton) zeton.setTarget(true, { releaseOthers: true, groupSelection: false });
  else ui.notifications.warn(L("EL.Uwaga.okazyjnyBezZetonu"));
  const { zdolnosciPostaci, grupujZdolnosci } = await import("../rules/zdolnosci.mjs");
  const { uzyjZdolnosci, podstawoweAkcje } = await import("./zdolnosci.mjs");
  const { archetypyPostaci } = await import("../postac/rozwoj.mjs");
  const lista = zdolnosciPostaci({ archetypy: archetypyPostaci(aktor), items: aktor.items.contents, podstawowe: podstawoweAkcje() });
  const z = grupujZdolnosci(lista).darmowe.find(x => x.nazwa === zrodlo)
    ?? { nazwa: zrodlo, koszt: { rodzaj: "darmowa", nazwa: "", tekst: L("EL.Okrzyk.dorzniecieAtak") }, opis: "", grupa: "podstawowe", wywolanie: "atak" };
  return uzyjZdolnosci(aktor, z, { szybki });
}

export function zarejestrujOkrzyki() {
  zarejestruj("podtrzymajOkrzyki", podtrzymajOkrzyki);
}
