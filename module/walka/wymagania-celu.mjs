/**
 * Ostrzeżenie przy użyciu zdolności, gdy wskazany cel (klawisz T) nie spełnia warunku `czasowy.wymagaCelu`
 * (rules/wymagania-celu.mjs). Bez wskazanego celu nic się nie dzieje (cel wybiera się dopiero przy „Nałóż”).
 */
import { STANY, WYMAGANIA_CELU } from "../config.mjs";
import { spelniaWymaganie, REAKCJE_OBRONNE } from "../rules/wymagania-celu.mjs";

/** @param {Actor} aktor  używający @param {Item|null} item  zdolność, słowo albo cecha z polem `czasowy` */
export function ostrzezenieWymaganiaCelu(aktor, item) {
  const c = item?.system?.czasowy;
  const wymaga = c?.wymagaCelu;
  if (!wymaga || !game.user?.targets?.size) return;
  const poziom = Number(c.wymagaPoziomu) || 0;
  const bez = [];
  for (const t of game.user.targets) {
    const a = t.actor;
    if (!a || a.uuid === aktor.uuid) continue;
    const licznik = a.pamiec ? a.licznikZdarzen() : null;
    const ok = spelniaWymaganie(wymaga, poziom, {
      stany: a.stany ?? null,
      obronyWTurze: licznik ? REAKCJE_OBRONNE.reduce((s, z) => s + licznik(z, "tura"), 0) : null
    });
    if (ok === false) bez.push(t.name);
  }
  if (!bez.length) return;
  const warunek = STANY[wymaga]
    ? game.i18n.format("EL.WymaganiaCelu.stan", { stan: game.i18n.localize(`EL.Stan.${wymaga}.nazwa`), poziom: Math.max(1, poziom) })
    : game.i18n.localize(WYMAGANIA_CELU[wymaga]?.etykieta ?? "");
  ui.notifications.warn(game.i18n.format("EL.WymaganiaCelu.ostrzezenie", { zrodlo: item.name, cele: bez.join(", "), warunek }));
}
