/**
 * Wiadomość po nokaucie (rules/nokaut.mjs): przeciwnik stracił przytomność od obrażeń z karty ataku, a atakujący
 * (albo właściciel atakującego Zwierzęcego Towarzysza) ma skrypt, który coś mu wtedy daje. Postrach Bitwy oddaje
 * Reakcję od razu; przyciski „Atak Okazyjny” i „Celowanie na wszystkich” widzi MG i właściciel postaci.
 * System niczego nie blokuje: przycisk Ataku Okazyjnego można kliknąć mimo braku Reakcji (śledzi, nie blokuje).
 */
import { SYSTEM_ID } from "../config.mjs";
import { dzialaniaPoNokaucie, reakcjePoNokaucie, celowanieDoZrobienia } from "../rules/nokaut.mjs";
import { wlascicieleTowarzysza, uuidSwiata, aktorSwiata } from "../rules/towarzysze.mjs";
import { naCzat } from "../czat/wiadomosci.mjs";
import { wykonaj, zarejestruj, uprawniony, wykonajUMG, zarejestrujWKolejce, autorWiarygodny, wykonawcaMoze, wiadomoscDoZapisu } from "../czat/socket.mjs";
import { wrogieZetony, zetonWWalce, siatkaSceny, prostokat } from "./polozenie.mjs";
import { metryMiedzy } from "../rules/polozenie.mjs";

const L = k => game.i18n.localize(k);
const F = (k, d) => game.i18n.format(k, d);

/**
 * Po nokaucie z karty ataku (walka/pamiec.mjs → poTrafieniu): prośba o wiadomość do atakującego i do właścicieli,
 * gdy atakował Zwierzęcy Towarzysz (Znikające). Pisze ją właściciel postaci albo MG.
 * @param {Actor} atakujacy
 * @param {Actor} trafiony
 */
export async function poNokaucie(atakujacy, trafiony) {
  const prosby = [{ aktor: atakujacy, towarzysz: false }];
  if (atakujacy.type === "bestia" && game.actors) {
    for (const wl of wlascicieleTowarzysza(uuidSwiata(aktorSwiata(atakujacy, game.actors)), game.actors.contents)) prosby.push({ aktor: wl, towarzysz: true });
  }
  for (const p of prosby) {
    if (!dzialaniaPoNokaucie(p.aktor.system?.skrypty, { towarzysz: p.towarzysz }).length) continue;
    await wykonaj("poNokaucie", { aktor: p.aktor.uuid, trafiony: trafiony.uuid, towarzysz: p.towarzysz }, p.aktor.isOwner);
  }
}

/** Obsługa prośby: Postrach Bitwy oddaje Reakcję, a czat dostaje wiadomość z działaniami i przyciskami. */
async function wiadomoscPoNokaucie({ aktor, trafiony, towarzysz = false }, nadawca) {
  if (!uprawniony(nadawca, aktor, trafiony)) return;
  const a = await fromUuid(aktor);
  if (!a) return;
  const dzialania = dzialaniaPoNokaucie(a.system?.skrypty, { towarzysz });
  if (!dzialania.length) return;
  const reakcje = reakcjePoNokaucie(dzialania);
  if (reakcje && a.system?.reakcje) await a.update({ "system.reakcje.wartosc": (a.system.reakcje.wartosc ?? 0) + reakcje });
  const t = await fromUuid(trafiony);
  const e = foundry.utils.escapeHTML;
  const tytul = F(towarzysz ? "EL.Nokaut.tytulTowarzysz" : "EL.Nokaut.tytul", { nazwa: a.name, cel: t?.name ?? "" });
  const wiersze = dzialania.map(d => `<p><strong>${e(d.zrodlo)}</strong>: ${e(F(`EL.Nokaut.${d.skrypt}`, { nazwa: a.name, reakcje: a.system?.reakcje?.wartosc ?? 0 }))}${d.skrypt === "znikajace" ? ` ${e(zasiegKota(a))}` : ""}</p>`);
  const przyciski = dzialania.filter(d => d.przycisk).map(d => ({ przycisk: d.przycisk, zrodlo: d.zrodlo }));
  await naCzat(`<p>${e(tytul)}</p>${wiersze.join("")}`, { aktor: a, flagi: przyciski.length ? { poNokaucie: { aktor, przyciski } } : {} });
}

/**
 * Znikające: czy postać stoi w zasięgu Podstawowego Ruchu swojego Zwierzęcego Towarzysza (najbliższy towarzysz z żetonem
 * na scenie żetonu postaci, nie na scenie oglądanej przez klienta; metry między żetonami jak przy zasięgu: rules/polozenie.mjs → metryMiedzy). "" bez mapy, bez żetonów albo bez wartości Ruchu.
 */
function zasiegKota(a) {
  const moj = zetonWWalce(a);
  const siatka = moj?.parent ? siatkaSceny(moj.parent) : null;
  if (!siatka) return "";
  const uuidy = new Set(a.system?.towarzysze ?? []);
  const P = prostokat(moj, siatka);
  const koty = [...moj.parent.tokens].filter(t => t.actor && (uuidy.has(t.actor.uuid) || uuidy.has(`Actor.${t.actorId}`)))
    .map(t => ({ nazwa: t.name, ruch: Number(t.actor.system?.ruch?.wartosc) || 0, metry: metryMiedzy(P, prostokat(t, siatka), siatka) }))
    .filter(k => k.ruch > 0).sort((x, y) => x.metry - y.metry);
  const k = koty[0];
  if (!k) return "";
  return F(k.metry <= k.ruch + 1e-6 ? "EL.Nokaut.znikajaceWZasiegu" : "EL.Nokaut.znikajacePozaZasiegiem", { towarzysz: k.nazwa, metry: Math.round(k.metry * 10) / 10, ruch: k.ruch });
}

/**
 * Celowanie na wszystkich (Zmysł Zabójcy): wrogie żetony liczy klikający na swojej scenie, a znacznik „zrobione”
 * i Celowanie (1 znacznik na każdym, bez kosztu) robi MG w kolejce zastosowań (bez MG w grze sam klikający).
 * Wiadomość pisze zwykle MG, więc gracz nie zapisałby znacznika sam i przycisk wracałby po każdym kliknięciu.
 */
async function celowanieNaWszystkich(message, aktor) {
  const zetony = wrogieZetony(aktor);
  if (!zetony) return ui.notifications.warn(L("EL.Nokaut.bezZetonu"));
  if (!zetony.length) return ui.notifications.warn(L("EL.Nokaut.brakWrogow"));
  const cele = zetony.map(t => ({ token: t.document.uuid, aktor: t.actor.uuid, nazwa: t.name, img: t.document.texture?.src ?? "" }));
  await wykonajUMG("nokautCelowanie", { wiadomosc: message.id, cele });
}

/** Obsługa prośby (u aktywnego MG, w kolejce): znacznik czytany od nowa, zapis, potem Celowanie. */
async function nokautCelowanie({ wiadomosc, cele = [] }, nadawca) {
  const message = game.messages.get(wiadomosc);
  const dane = message?.getFlag(SYSTEM_ID, "poNokaucie");
  if (!dane?.aktor || !autorWiarygodny(message, dane.aktor) || !uprawniony(nadawca, dane.aktor)) return;
  const zrobione = message.getFlag(SYSTEM_ID, "nokautZrobione") ?? [];
  const zadanie = celowanieDoZrobienia(dane, zrobione);
  if (!zadanie || !wykonawcaMoze(dane.aktor) || !wiadomoscDoZapisu(message)) return;
  const aktor = await fromUuid(dane.aktor);
  const lista = (Array.isArray(cele) ? cele : []).filter(c => c?.aktor && fromUuidSync(c.aktor, { strict: false }));
  if (!aktor?.celowanieNaWielu || !lista.length) return;
  await message.setFlag(SYSTEM_ID, "nokautZrobione", [...zrobione, "celowanie"]);
  await aktor.celowanieNaWielu(lista, { zrodlo: zadanie.zrodlo });
}

/** Hook renderChatMessageHTML: przyciski wiadomości po nokaucie dla MG i właściciela postaci. */
export function podepnijPoNokaucie(message, html) {
  const dane = message.getFlag(SYSTEM_ID, "poNokaucie");
  if (!dane?.przyciski?.length) return;
  const aktor = fromUuidSync(dane.aktor, { strict: false });
  if (!aktor || !(game.user.isGM || aktor.isOwner)) return;
  const zrobione = message.getFlag(SYSTEM_ID, "nokautZrobione") ?? [];
  const div = document.createElement("div");
  div.className = "eleora-nakladanie";
  const rzad = document.createElement("div");
  rzad.className = "przyciski";
  for (const p of dane.przyciski) {
    if (p.przycisk === "celowanie" && zrobione.includes("celowanie")) {
      const napis = document.createElement("span");
      napis.textContent = L("EL.Nokaut.celowanieZrobione");
      rzad.append(napis);
      continue;
    }
    const b = document.createElement("button");
    b.type = "button";
    b.textContent = L(p.przycisk === "okazyjny" ? "EL.Nokaut.okazyjny" : "EL.Nokaut.celowanie");
    b.dataset.tooltip = p.zrodlo;
    b.addEventListener("click", async ev => {
      ev.preventDefault();
      if (!aktor.isOwner) return ui.notifications.warn(L("EL.Uwaga.brakUprawnien"));
      b.disabled = true;
      try {
        if (p.przycisk === "okazyjny") {
          const { atakOkazyjny } = await import("./zdolnosci.mjs");
          await atakOkazyjny(aktor, { szybki: ev.shiftKey });
        } else {
          await celowanieNaWszystkich(message, aktor);
        }
      } finally { b.disabled = false; }
    });
    rzad.append(b);
  }
  div.append(rzad);
  (html.querySelector(".eleora-info") ?? html.querySelector(".message-content") ?? html).append(div);
}

export function zarejestrujNokaut() {
  zarejestruj("poNokaucie", wiadomoscPoNokaucie);
  zarejestrujWKolejce("nokautCelowanie", nokautCelowanie);
}
