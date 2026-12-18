/**
 * Efekty czasowe w grze: przyciski „Nałóż” na karcie czatu, osobny wpis na karcie postaci (Item „efekt”)
 * i odliczanie na końcu tury postaci, która ma efekt. Zasady odliczania: rules/efekty-czasowe.mjs.
 */
import { SYSTEM_ID, ATRYBUTY, IKONY_PRZEDMIOTOW, TYPY_OBRAZEN } from "../config.mjs";
import { maCzasowy, poTurze, celeNakladania, efektyRzucajacego } from "../rules/efekty-czasowe.mjs";
import { daneKrwawienia } from "../rules/krwawienie.mjs";
import { puleAtrybutow } from "../rules/atuty.mjs";
import { rozstrzygnijSpor } from "../rules/starcie.mjs";
import { efektOkrzyku } from "../rules/magia.mjs";
import { etykietaCelu } from "../apps/arkusz-przedmiotu.mjs";
import { naCzat } from "../czat/wiadomosci.mjs";
import { ocenKarte, wynikCelu } from "../czat/karty.mjs";
import { wykonaj, zarejestruj } from "../czat/socket.mjs";

const L = k => game.i18n.localize(k);
const F = (k, d) => game.i18n.format(k, d);

/** Jeden efekt słowami: „Obrona −4”, „Atak +2 k6”. */
function opisEfektu(e) {
  const cel = e.cel ? L(etykietaCelu(e.cel)) : "";
  const razy = e.naPoziom && ATRYBUTY[e.naPoziom] ? ` × ${L(ATRYBUTY[e.naPoziom].etykieta)}` : "";
  const ile = `${e.wartosc < 0 ? "−" : "+"}${Math.abs(e.wartosc)}${razy}`;
  switch (e.rodzaj) {
    case "pula": return `${cel} ${ile} k6`;
    case "statystyka": case "limit": return `${cel} ${ile}`;
    case "reakcja": return `${L("EL.Atut.rodzaj.reakcja")}: ${e.nazwa}`;
    case "obrazenia": return `${cel}: ${L(TYPY_OBRAZEN[e.typ] ?? "")}`;
    case "zamiana": return `${cel}: ${L(ATRYBUTY[e.atrybut]?.etykieta ?? "")}`;
    default: return `${L(`EL.Atut.rodzaj.${e.rodzaj}`)}: ${cel} ${ile}`;
  }
}

/** Lista efektów słowami (karta postaci i czat). */
export const opisEfektow = (efekty = []) => efekty.map(opisEfektu).join(", ");

const opisTur = tury => tury > 0 ? F("EL.Efekt.ileTur", { ile: tury }) : L("EL.Efekt.bezLimitu");

/**
 * Dane przycisków „Nałóż” dla zaklęcia, okrzyku, receptury, atutu albo zdolności: co nałożyć i na kogo (cele zaznaczone
 * w chwili użycia). Null, gdy przedmiot niczego nie nakłada.
 */
export function daneNakladania(aktor, item) {
  const czasowy = item?.system?.czasowy;
  if (!maCzasowy(czasowy)) return null;
  return {
    nazwa: czasowy.nazwa || item.name, img: item.img, klucz: item.uuid, aktor: aktor.uuid, zrodlo: `${aktor.name}: ${item.name}`,
    tury: czasowy.tury, efekty: efektyRzucajacego(foundry.utils.deepClone(czasowy.efekty), puleAtrybutow(aktor.system)), stany: foundry.utils.deepClone(czasowy.stany),
    cele: [...game.user.targets].filter(t => t.actor).map(t => ({ aktor: t.actor.uuid, nazwa: t.name }))
  };
}

/** Nakładany stan słowami. Krwawienie ma poziom i czas, inne stany sam poziom (przy 1 pominięty). */
function opisStanu({ stan, poziom, tury }) {
  const nazwa = L(`EL.Stan.${stan}.nazwa`);
  if (stan !== "krwawienie") return poziom > 1 ? `${nazwa} (${poziom})` : nazwa;
  const k = daneKrwawienia({ poziom, tury });
  return `${nazwa} (${k.poziom}), ${opisTur(k.tury)}`;
}

/** Co nakłada przedmiot, słowami: efekty ze wspólnym czasem, potem stany. */
const opisNakladania = (d, stany = d.stany) =>
  [d.efekty.length ? `${opisEfektow(d.efekty)}, ${opisTur(d.tury)}` : "", ...stany.map(opisStanu)].filter(Boolean).join("; ");

const daneZWiadomosci = message => message?.getFlag(SYSTEM_ID, "karta")?.nakladanie ?? message?.getFlag(SYSTEM_ID, "nakladanie") ?? null;

/** Prośby idą po kolei, a jedna wiadomość nakłada efekt na dany cel tylko raz (dwuklik nie podwaja stanów). */
let kolejka = Promise.resolve();
const wykonane = new Set();
function naloz(dane) {
  const klucz = `${dane.wiadomosc}|${dane.cel}`;
  const praca = kolejka.then(async () => {
    const nalozono = game.messages.get(dane.wiadomosc)?.getFlag(SYSTEM_ID, "nalozono") ?? [];
    if (wykonane.has(klucz) || nalozono.includes(dane.cel)) return;
    if (await nalozNaAktora(dane)) wykonane.add(klucz);
  });
  kolejka = praca.catch(() => {});
  return praca;
}

/** Nałóż efekt z wiadomości na aktora. Działa u właściciela celu albo u MG. */
async function nalozNaAktora({ wiadomosc, cel }) {
  const message = game.messages.get(wiadomosc);
  const d = daneZWiadomosci(message);
  const aktor = d && await fromUuid(cel);
  if (!aktor?.system?.zdrowie) return false;
  if (d.efekty.length) {
    // Nałożony w turze tego aktora: ta tura się nie liczy.
    const swiezy = d.tury > 0 && game.combats.some(c => c.started && c.combatant?.actor?.uuid === aktor.uuid);
    const system = { efekty: d.efekty, tury: d.tury, swiezy, zrodlo: d.zrodlo, klucz: d.klucz, aktywna: true };
    // Ten sam efekt drugi raz: liczy się od nowa, zamiast się sumować.
    const stary = aktor.items.find(i => i.type === "efekt" && i.system.klucz === d.klucz);
    if (stary) await stary.update({ name: d.nazwa, system });
    else await aktor.createEmbeddedDocuments("Item", [{ name: d.nazwa, type: "efekt", img: d.img || IKONY_PRZEDMIOTOW.efekt, system }]);
  }
  // Stan, którego nie dało się nałożyć (czwarte Krwawienie), nie trafia do opisu; gdy nic nie weszło, przycisk zostaje.
  const nalozone = [];
  for (const s of d.stany) {
    const weszlo = s.stan === "krwawienie" ? await aktor.nalozKrwawienie(s) : await aktor.zmienStan(s.stan, s.poziom);
    if (weszlo) nalozone.push(s);
  }
  if (!d.efekty.length && !nalozone.length) return false;
  const e = foundry.utils.escapeHTML;
  await naCzat(F("EL.Efekt.czat", { nazwa: e(aktor.name), efekt: e(d.nazwa), opis: e(opisNakladania(d, nalozone)) }), { aktor });
  await wykonaj("nalozono", { wiadomosc, cel }, message.isOwner);
  return true;
}

/** Zapamiętaj na wiadomości, kto już dostał efekt (przycisk się wyłącza). */
async function oznaczNalozony({ wiadomosc, cel }) {
  const message = game.messages.get(wiadomosc);
  if (message) await message.setFlag(SYSTEM_ID, "nalozono", [...new Set([...(message.getFlag(SYSTEM_ID, "nalozono") ?? []), cel])]);
}

export function zarejestrujEfektyCzasowe() {
  zarejestruj("nalozEfekt", naloz);
  zarejestruj("nalozono", oznaczNalozony);
}

/** Cele, na które wolno teraz nałożyć efekt, i czy test się udał. Zwykła wiadomość (bez rzutu) zawsze pozwala. */
function stanKarty(message, d) {
  const karta = message.getFlag(SYSTEM_ID, "karta");
  if (!karta) return { zdany: true, cele: d.cele };
  const ocena = ocenKarte(karta);
  // Okrzyk „za każde N sukcesów”: bez choćby jednego Zaliczenia nic nie działa.
  const bezZaliczen = karta.okrzyk?.wymagane > 0 && !efektOkrzyku(ocena.sukcesy, karta.okrzyk.wymagane);
  const zdany = karta.atak ? true : ocena.zdany && !bezZaliczen;
  const spor = karta.spor?.cele.map(c => ({
    aktor: c.aktor, wygrany: !!c.odpowiedz && rozstrzygnijSpor({ inicjator: ocena.sukcesy, przeciwnik: c.odpowiedz.sukcesy }).wygrywa === "inicjator"
  }));
  const atak = karta.atak?.cele.map(c => ({ aktor: c.aktor, trafiony: !!wynikCelu(karta, c, ocena)?.trafienie }));
  return { zdany, cele: celeNakladania({ zdany, spor, atak }, d.cele) };
}

/** Hook renderChatMessageHTML: opis efektu i przyciski „Nałóż” pod kartą. */
export function podepnijNakladanie(message, html) {
  const d = daneZWiadomosci(message);
  // Rzut ukryty przed tym użytkownikiem: ramka zdradziłaby efekt i wynik.
  if (!d || !message.isContentVisible) return;
  const { zdany, cele } = stanKarty(message, d);
  if (!zdany) return;
  const wlasciciel = uuid => !!fromUuidSync(uuid, { strict: false })?.isOwner;
  const uzywa = game.user.isGM || wlasciciel(d.aktor);
  const nalozono = new Set(message.getFlag(SYSTEM_ID, "nalozono") ?? []);

  const div = document.createElement("div");
  div.className = "eleora-nakladanie";
  const opis = document.createElement("p");
  const nazwa = document.createElement("strong");
  nazwa.textContent = d.nazwa;
  opis.append(nazwa, `: ${opisNakladania(d)}`);
  const przyciski = document.createElement("div");
  przyciski.className = "przyciski";
  div.append(opis, przyciski);

  const naCel = async uuid => wykonaj("nalozEfekt", { wiadomosc: message.id, cel: uuid }, wlasciciel(uuid));
  const dodaj = (tekst, akcja, zrobione = false) => {
    const b = document.createElement("button");
    b.type = "button";
    b.textContent = zrobione ? `${tekst} ✓` : tekst;
    b.disabled = zrobione;
    b.addEventListener("click", async ev => {
      ev.preventDefault();
      b.disabled = true;
      try { await akcja(); } catch (err) { console.error(err); ui.notifications.error(err.message); } finally { b.disabled = zrobione; }
    });
    przyciski.append(b);
  };
  for (const c of cele) {
    if (uzywa || wlasciciel(c.aktor)) dodaj(F("EL.Efekt.nalozNa", { nazwa: c.nazwa }), () => naCel(c.aktor), nalozono.has(c.aktor));
  }
  if (uzywa && !d.cele.length) {
    dodaj(L("EL.Efekt.nalozZaznaczone"), async () => {
      const zaznaczone = [...game.user.targets].filter(t => t.actor);
      if (!zaznaczone.length) return ui.notifications.warn(L("EL.Efekt.brakCelu"));
      for (const t of zaznaczone) await naCel(t.actor.uuid);
    });
  }
  if (uzywa && !cele.some(c => c.aktor === d.aktor)) dodaj(L("EL.Efekt.nalozNaSiebie"), () => naCel(d.aktor), nalozono.has(d.aktor));
  (html.querySelector(".message-content") ?? html).append(div);
}

/** Koniec tury postaci (woła aktywny MG): odlicz jej efekty, zakończone usuń i napisz o tym w czacie. */
export async function efektyNaKoniecTury(aktor) {
  const minely = [], zmiany = [];
  for (const i of aktor.items) {
    if (i.type !== "efekt") continue;
    const po = poTurze(i.system);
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
