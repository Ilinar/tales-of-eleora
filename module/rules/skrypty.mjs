/**
 * Skrypty atutów (pole `skrypt`, config.SKRYPTY_ATUTOW): działania jednorazowe albo zbyt rozbudowane na efekty.
 * Tu tylko obliczenia, bez globali Foundry; wywołania są w walka/atak.mjs.
 */

/**
 * Skrypty z aktywnych atutów postaci.
 * @param {{id?: string, name: string, system: {aktywna?: boolean, skrypt?: string}}[]} cechy
 * @returns {{skrypt: string, zrodlo: string, id: string}[]}  `zrodlo`: nazwa atutu, `id`: jego id na postaci
 */
export function skryptyAtutow(cechy = []) {
  return cechy.filter(c => c.system?.skrypt && c.system.aktywna !== false)
    .map(c => ({ skrypt: c.system.skrypt, zrodlo: c.name, id: c.id ?? "" }));
}

/** Kara w kościach dla atakującego z Specjalizacji w Broni: Krótka. */
export const KARA_BRONI_KROTKIEJ = -1;

/**
 * Wiersze okna ataku z atutów celu (`karaBroniKrotkiej`): cel trzyma założoną broń Krótką, a atakujący nie atakuje
 * bronią Krótką (także bez broni). Jeden wiersz na cel z takim atutem.
 * @param {{nazwa: string, skrypty: object[], bronieCelu: string[][]}[]} cele  rodzaje założonych broni celu
 * @param {string[]} rodzajeAtakujacego  rodzaje broni, którą idzie atak
 */
export function wierszeKarBroniKrotkiej(cele, rodzajeAtakujacego = []) {
  if (rodzajeAtakujacego.includes("krotka")) return [];
  return cele.flatMap(c => {
    const s = (c.skrypty ?? []).find(x => x.skrypt === "karaBroniKrotkiej");
    if (!s || !(c.bronieCelu ?? []).some(r => r.includes("krotka"))) return [];
    // Przy kilku celach pula jest jedna: kara do zaznaczenia, bo dotyczy tylko ataku na ten cel.
    return [{ etykieta: `${s.zrodlo} (${c.nazwa})`, wartosc: KARA_BRONI_KROTKIEJ, atut: true, aktywne: cele.length <= 1 }];
  });
}

/**
 * Atuty obrońcy do nałożenia na atakującego po udanym Parowaniu (`poUdanymParowaniu`, Wybicie): tylko gdy obrońca
 * parował, a atak go nie trafił.
 * @param {object[]} skrypty  skrypty obrońcy (skryptyAtutow)
 * @param {{reakcja: string, trafienie: boolean}} wynik
 * @returns {object[]}  wpisy skryptów (z `id` atutu)
 */
export const poUdanymParowaniu = (skrypty = [], { reakcja, trafienie }) =>
  reakcja === "parowanie" && !trafienie ? skrypty.filter(s => s.skrypt === "poUdanymParowaniu") : [];

/**
 * Wiersze okna ataku z Tysiąca Cięć (`tysiacCiec`, atak z ramki atutu): Intuicja do puli, podstawowe obrażenia broni
 * spadają do 0, a każde wcześniejsze trafienie tego celu Tysiącem Cięć w tej walce daje +1 obrażeń.
 * @param {{zrodlo: string, intuicja: number, obrazeniaBroni: number, trafienia: number}} d
 */
export function wierszeTysiacaCiec({ zrodlo, intuicja, obrazeniaBroni, trafienia }) {
  return [
    { etykieta: "EL.Atrybut.intuicja", wartosc: Number(intuicja) || 0, atut: true, opis: zrodlo },
    { etykieta: "EL.Atut.skrypty.tysiacCiecObrazenia", wartosc: 0, atut: true, tysiacCiec: true,
      premiaBroni: -(Number(obrazeniaBroni) || 0), premiaObrazen: Number(trafienia) || 0 }
  ];
}
