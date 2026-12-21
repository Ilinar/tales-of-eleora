/**
 * Pamięć walki po trafieniu (rules/pamiec.mjs): zapis trafień w pamięci trafionego, Rozpruwanie, Tysiąc Cięć
 * i zużycie premii za pierwsze trafienie. Liczą się tylko obrażenia zadane przyciskiem z karty ataku.
 */
import { kluczTury, zapiszTrafienie, zuzyjPierwsze, ROZPRUWANIE } from "../rules/pamiec.mjs";
import { naCzat } from "../czat/wiadomosci.mjs";
import { wykonaj, zarejestruj } from "../czat/socket.mjs";

/**
 * Po zadaniu obrażeń z karty ataku. Wywołuje ten, kto zadaje obrażenia (ma prawo zmieniać trafionego).
 * @param {object} karta  karta ataku
 * @param {object} cel    wpis celu z karty (z obroną)
 * @param {Actor} aktor   trafiony
 */
export async function poTrafieniu(karta, cel, aktor) {
  const efekty = karta.atak.efekty ?? {};
  const atakujacy = karta.aktor ? fromUuidSync(karta.aktor, { strict: false }) : null;
  // Premia za pierwsze trafienie atakującego (Rzemiosło: Miecznik) zużywa się u niego: zapis przez jego właściciela albo MG.
  if (efekty.pierwszeTrafienie && atakujacy) await wykonaj("zuzyjPierwsze", { aktor: karta.aktor, cel: "obrazenia" }, atakujacy.isOwner);

  let pamiec = aktor.pamiec;
  if (!pamiec) return;
  if (cel.obrona?.pierwszePancerz) pamiec = zuzyjPierwsze(pamiec, "pancerz");
  const w = zapiszTrafienie(pamiec, { od: karta.aktor, tura: kluczTury(game.combats.get(pamiec.walka)), tysiacCiec: !!efekty.tysiacCiec });
  await aktor.zapiszPamiec(w.pamiec);

  const rozpruwanie = (atakujacy?.system?.skrypty ?? []).find(s => s.skrypt === "rozpruwanie");
  if (rozpruwanie && w.wTurze === ROZPRUWANIE.trafien) {
    const e = foundry.utils.escapeHTML;
    await naCzat(game.i18n.format("EL.Pamiec.rozpruwanie", { nazwa: e(aktor.name), zrodlo: e(rozpruwanie.zrodlo) }), { aktor: atakujacy });
    await aktor.nalozKrwawienie({ poziom: ROZPRUWANIE.poziom, tury: ROZPRUWANIE.tury });
  }
}

/** Zużyj premię za pierwsze trafienie w walce (prośba do MG, gdy nie ma prawa do atakującego). */
async function zuzyj({ aktor, cel }) {
  const a = await fromUuid(aktor);
  const pamiec = a?.pamiec;
  if (pamiec) await a.zapiszPamiec(zuzyjPierwsze(pamiec, cel));
}

export function zarejestrujPamiec() {
  zarejestruj("zuzyjPierwsze", zuzyj);
}
