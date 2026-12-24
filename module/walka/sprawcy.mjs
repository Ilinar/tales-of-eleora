/**
 * Kto Powalił i kto Unieruchomił, w walce (obliczenia: rules/sprawcy.mjs):
 * - Łowy (Łowca): gdy ktoś dostaje stan Powalenie, jego przeciwnicy z licznikiem `powaleniPrzeciwnicyRunda` zapisują
 *   w pamięci walki „powalony@<uuid>” (okno ataku liczy różnych Powalonych w rundzie);
 * - Uścisk Raka (Mazari, Rak): ostrzeżenie, gdy w tej turze było już tyle Uścisków, ile poziomów Unieruchomienia
 *   postać nałożyła na przeciwników (sprawcy zapisani w stanie przy „Nałóż” z karty ataku).
 */
import { wykonaj } from "../czat/socket.mjs";
import { zdarzeniePowalonego, limitUsciskuRaka } from "../rules/sprawcy.mjs";
import { zdarzenieUzycia } from "../rules/pamiec.mjs";
import { uuidSwiata } from "../rules/towarzysze.mjs";
import { wrogieZetony, wrogieNaScenie, zetonWWalce } from "./polozenie.mjs";

const F = (k, d) => game.i18n.format(k, d);

/** Ikona stanu Powalenie na postaci (ręcznie, z karty albo z efektu czasowego): zapis u jej przeciwników z Łowami. */
async function poPowaleniu(aktor) {
  if (!aktor?.idWalki) return;
  const ja = uuidSwiata(aktor);
  // Żetony z dokumentu sceny walki, nie z planszy klienta (stan mógł nałożyć MG oglądający inną scenę).
  for (const t of wrogieNaScenie(zetonWWalce(aktor))) {
    const g = t.actor;
    if (!g || !(g.system.atuty ?? []).some(e => e.zaKazde === "powaleniPrzeciwnicyRunda")) continue;
    await wykonaj("zapiszZdarzenia", { aktor: g.uuid, zdarzenia: [zdarzeniePowalonego(ja)] }, g.isOwner);
  }
}

/**
 * Uścisk Raka: ile razy w tej turze już był i ile poziomów Unieruchomienia postać nałożyła na przeciwników na scenie.
 * Śledzi, nie blokuje: tylko ostrzeżenie. Bez żetonu postaci na scenie nic nie sprawdza.
 */
export function ostrzezenieUsciskuRaka(aktor, z) {
  const wrogowie = wrogieZetony(aktor);
  if (!wrogowie || !aktor.pamiec) return;
  const cele = wrogowie.map(t => t.actor).filter(Boolean)
    .map(a => ({ sprawcy: a.sprawcyStanu?.("unieruchomienie") ?? {}, poziom: a.stany?.unieruchomienie ?? 0 }));
  const limit = limitUsciskuRaka(cele, uuidSwiata(aktor));
  const ile = aktor.licznikZdarzen()(zdarzenieUzycia(z.nazwa), "tura");
  if (ile >= limit) ui.notifications.warn(F("EL.Sprawcy.usciskRaka", { nazwa: z.nazwa, ile: ile + 1, limit }));
}

Hooks.on("createActiveEffect", (efekt, opcje, userId) => {
  if (userId !== game.user.id || !efekt.statuses?.has("powalenie") || !(efekt.parent instanceof Actor)) return;
  poPowaleniu(efekt.parent).catch(() => {});
});
