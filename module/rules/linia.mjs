/**
 * Strzał przez linię (Strzelec, poziom 8): Na Przestrzał zadaje obrażenia postaciom na linii strzału przed głównym
 * celem, a zdolności typów to zmieniają: Po nogach (Łowca), Krwawe Dziury (Stalomiot), Strzały z bliska (Zwiadowca),
 * Na Wylot (Snajper: postać za głównym celem). Czyste funkcje; użycie: walka/atak.mjs i czat/karty.mjs.
 */

/** Na Przestrzał: obrażenia dla każdej postaci na linii strzału. */
export const OBRAZENIA_NA_PRZESTRZAL = 1;
/** Strzały z bliska (Zwiadowca): obrażenia Na Przestrzał, gdy główny cel stoi nie dalej niż STRZALY_Z_BLISKA_METRY. */
export const OBRAZENIA_STRZALOW_Z_BLISKA = 2;
export const STRZALY_Z_BLISKA_METRY = 10;
/** Na Wylot (Snajper): postać za głównym celem najwyżej tyle metrów od niego dostaje połowę obrażeń. */
export const NA_WYLOT_METRY = 2;

const n = v => Number(v) || 0;

/**
 * Efekty strzału przez linię ze skryptów postaci (do efektów karty ataku). null bez Na Przestrzał, Na Wylot i broni
 * z linią strzału.
 * `przestrzal`: źródło Na Przestrzał (null bez niego: postacie przed głównym celem nie dostają obrażeń).
 * `bronLinii`: broń z `ksztaltAtaku: linia` (Błyskawica): postacie na linii strzału dostają jej podstawowe obrażenia,
 * także bez Na Przestrzał (z nim: większe z obu).
 * @param {object[]} skrypty  system.skrypty postaci
 * @param {{zrodlo: string, obrazenia: number}|null} [bronLinii]
 * @returns {null|{przestrzal: string|null, bazowe: number, poNogach?: string, naWylot?: string}}
 */
export function efektyLinii(skrypty = [], bronLinii = null) {
  const ma = nazwa => skrypty.find(s => s?.skrypt === nazwa) ?? null;
  const przestrzal = ma("naPrzestrzal"), naWylot = ma("naWylot"), poNogach = ma("poNogach");
  if (!przestrzal && !naWylot && !bronLinii) return null;
  const zrodloPrzestrzalu = [przestrzal ? przestrzal.zrodlo ?? "" : null, bronLinii?.zrodlo ?? null].filter(z => z !== null);
  return { przestrzal: zrodloPrzestrzalu.length ? zrodloPrzestrzalu.filter(Boolean).join(", ") : null,
    bazowe: Math.max(przestrzal ? OBRAZENIA_NA_PRZESTRZAL : 0, n(bronLinii?.obrazenia)),
    ...(bronLinii && !przestrzal ? { zBroni: true } : {}),
    ...(poNogach ? { poNogach: poNogach.zrodlo ?? "" } : {}), ...(naWylot ? { naWylot: naWylot.zrodlo ?? "" } : {}) };
}

/**
 * Obrażenia (przed Pancerzem) dla postaci na linii strzału.
 * - `przestrzal`: obrażenia Na Przestrzał (1, ze Strzałami z bliska 2); Oznaczony przy Po nogach dostaje podstawowe
 *   obrażenia broni, jeśli są większe.
 * - `wylot`: połowa (w dół) obrażeń głównego celu przed jego Pancerzem.
 * @param {"przestrzal"|"wylot"} rodzaj
 * @param {{bazowe: number, poNogach?: string}} linia  efekty z `efektyLinii` (bazowe po Strzałach z bliska)
 * @param {{oznaczony?: boolean, obrazeniaBroni?: number, surowePierwszego?: number}} o
 */
export function obrazeniaNaLinii(rodzaj, linia, { oznaczony = false, obrazeniaBroni = 0, surowePierwszego = 0 } = {}) {
  if (rodzaj === "wylot") return Math.floor(Math.max(0, n(surowePierwszego)) / 2);
  const zBroni = linia?.poNogach !== undefined && oznaczony ? n(obrazeniaBroni) : 0;
  return Math.max(n(linia?.bazowe), zBroni);
}

/**
 * Rola celów na karcie ataku z klas `celeNaLinii` (rules/polozenie.mjs): „przestrzal” zostaje tylko z Na Przestrzał,
 * „wylot” tylko z Na Wylot; główny cel i pozostali są atakowani zwykle ("").
 * @param {string[]} klasy
 * @param {object|null} linia  efekty z `efektyLinii`
 * @returns {string[]}
 */
export const roleNaLinii = (klasy = [], linia = null) => klasy.map(k =>
  (k === "przestrzal" && linia && linia.przestrzal !== null) || (k === "wylot" && linia?.naWylot !== undefined) ? k : "");

/**
 * Obrażenia ataku na głównym celu przed jego Pancerzem, z których Na Wylot bierze połowę: obrażenia broni, Przebicia
 * i premie, bez obrażeń z nadwyżki przebicia (liczonej z Pancerza głównego celu) i bez kar z atutów głównego celu.
 * @param {{surowe?: number, zNadwyzki?: number, dodatekAtutu?: number}} glowne  wynik policzObrazenia głównego celu
 */
export const obrazeniaAtakuNaWylot = (glowne = {}) => Math.max(0, n(glowne.surowe) - n(glowne.zNadwyzki) - n(glowne.dodatekAtutu));

/** Czy cel na linii strzału broni się zwykle: nie, rzut Obrony go nie dotyczy, więc ma tylko „Bez obrony”. */
export const reakcjaNaLinii = (linia, reakcja) => linia ? "brak" : reakcja;

/**
 * Czy odpowiedź na atak zużywa znacznik Rozproszenia: postać na linii strzału nie jest celem ataku i nie daje mu premii
 * z Rozproszenia, więc znacznik zostaje na następny atak.
 */
export const zuzywaRozproszenie = linia => !linia;

/**
 * Czy atak może iść przez linię strzału (Na Przestrzał, Na Wylot): strzał bronią dystansową w kilka celów. Rzut
 * preparatem („Rzuć”, Zmyłka) i atak wręcz nie mają linii strzału.
 * @param {{wrecz: boolean, rzut?: boolean, cele: number}} o
 */
export const strzalPrzezLinie = ({ wrecz, rzut = false, cele = 0 }) => !wrecz && !rzut && n(cele) > 1;
