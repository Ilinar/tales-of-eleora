/**
 * Reakcje Bojowe, które przygotowują następny atak: Brudne Sztuczki i Unieruchomienie z broni, oraz zdarzenia pamięci
 * walki, z których liczą się premie „za każdą reakcję od ostatniego ataku” (Trofeum z Niedźwiedzia, Sprawności Bojowe).
 * Bez globali Foundry.
 */

const norm = s => String(s ?? "").replace(/\s+/g, " ").trim().toLocaleLowerCase("pl");

/** Efekty Brudnych Sztuczek w kolejności ze strony zasad (pole `walka.brudnaSztuczka` postaci; pierwszy jest domyślny). */
export const BRUDNE_SZTUCZKI = {
  odepchniecie: { nazwa: "EL.BrudnaSztuczka.odepchniecie.nazwa", wiersz: "EL.BrudnaSztuczka.odepchniecie.wiersz", opis: "EL.BrudnaSztuczka.odepchniecie.opis" },
  schwytanie: { nazwa: "EL.BrudnaSztuczka.schwytanie.nazwa", wiersz: "EL.BrudnaSztuczka.schwytanie.wiersz", opis: "EL.BrudnaSztuczka.schwytanie.opis" },
  powalenie: { nazwa: "EL.BrudnaSztuczka.powalenie.nazwa", wiersz: "EL.BrudnaSztuczka.powalenie.wiersz", opis: "EL.BrudnaSztuczka.powalenie.opis" },
  oslepienie: { nazwa: "EL.BrudnaSztuczka.oslepienie.nazwa", wiersz: "EL.BrudnaSztuczka.oslepienie.wiersz", opis: "EL.BrudnaSztuczka.oslepienie.opis" }
};

/**
 * Czy atak może być Brudną Sztuczką („Atak Wręcz bez broni”): bez broni, częścią ciała z mutacji albo naturalny atak
 * bestii. Rzut preparatem nie, a Z Bara! jest już Brudną Sztuczką i ma własną pozycję.
 */
export const atakBrudnejSztuczki = ({ bezBroni = false, naturalna = false, bestia = false, rzut = false } = {}, zdolnosc = null) =>
  !rzut && zdolnosc?.skrypt !== "zBara" && !!(bezBroni || naturalna || bestia);

/** Stan, który wybrana Brudna Sztuczka daje po trafieniu; Siła Unieruchomienia ze Schwytania to Przebicia ataku. */
const STANY_SZTUCZEK = {
  schwytanie: { id: "unieruchomienie", poziom: 1, silaUnieruchomienia: "przebicia" },
  powalenie: { id: "powalenie", poziom: 1 }
};

/**
 * Pozycje okna ataku z Brudnych Sztuczek: Przebicia nie zadają obrażeń, a obrażenia broni zostają. Są po reakcji
 * (`przygotowana`: jej efekt zaznaczony) i u Zbira od poziomu 3 (skrypt `brudnaSztuczkaAtakiem`: do zaznaczenia, a zaznaczona
 * zapisuje użycie Brudnych Sztuczek). Zaznaczona może być tylko jedna (`wyklucza`).
 * - Odepchnięcie: Przebicia to metry (`odrzucenie`);
 * - Schwytanie i Powalenie: stan po trafieniu; Chwyt Raka (skrypt `pelneSchwytanie`) zostawia przy Schwytaniu obrażenia z Przebić;
 * - Oślepienie na jedną turę: przycisk „Nałóż” dopisuje walka/atak.mjs (`oslepienieNaTure`).
 * @param {object[]} skrypty  skrypty postaci (skryptyAtutow)
 * @param {{przygotowana?: string, mozliwa?: boolean}} d  `mozliwa`: atakBrudnejSztuczki
 */
export function wierszeBrudnychSztuczek(skrypty = [], { przygotowana = "", mozliwa = false } = {}) {
  const gotowa = !!BRUDNE_SZTUCZKI[przygotowana];
  if (!mozliwa || !(gotowa || skrypty.some(s => s.skrypt === "brudnaSztuczkaAtakiem"))) return [];
  const pelne = skrypty.some(s => s.skrypt === "pelneSchwytanie");
  return Object.entries(BRUDNE_SZTUCZKI).map(([id, s]) => {
    const zObrazeniami = id === "schwytanie" && pelne;
    return {
      etykieta: s.wiersz, wartosc: 0, bezLiczby: true, atut: true, aktywne: id === przygotowana, wyklucza: "brudnaSztuczka", sztuczka: id,
      opisKlucz: zObrazeniami ? "EL.BrudnaSztuczka.schwytanie.opisPelne" : s.opis,
      ...(id === "odepchniecie" ? { odrzucenie: true } : zObrazeniami ? {} : { przebiciaBezObrazen: true }),
      ...(STANY_SZTUCZEK[id] ? { stanAtutu: { ...STANY_SZTUCZEK[id] } } : {}),
      ...(id === "oslepienie" ? { oslepienieNaTure: true } : {}),
      ...(gotowa ? {} : { brudnaSztuczka: true })
    };
  });
}

/** Pozycja okna ataku po reakcji broni Unieruchomienie: stan po trafieniu, Siła równa Przebiciom ataku. */
export const wierszUnieruchomienia = () => ({ etykieta: "EL.Walka.unieruchomienie", wartosc: 0, bezLiczby: true, opisKlucz: "EL.Walka.opisUnieruchomienia",
  stanAtutu: { id: "unieruchomienie", poziom: 1, silaUnieruchomienia: "przebicia" } });

/* ---------- Reakcje Bojowe w pamięci walki ---------- */

/** Początek zdarzeń Reakcji Bojowych („bojowa:precyzja”); pamięć liczy je od ostatniego ataku (rules/pamiec.mjs, `odAtaku`). */
export const ZDARZENIE_BOJOWE = "bojowa:";

/** Reakcje z broni i Brudne Sztuczki; atut albo zdolność może dać reakcję o tej samej nazwie (Owinięcie: Unieruchomienie). */
const NAZWY = new Set(["brudne sztuczki", "chwytanie", "pchnięcie", "potężny atak", "potężny zamach", "precyzja", "szybkie przeładowanie",
  "unieruchomienie", "więcej prochu", "wymach", "zamach"]);

/** Zdarzenie Reakcji Bojowej o tej nazwie. */
export const zdarzenieBojowe = nazwa => `${ZDARZENIE_BOJOWE}${norm(nazwa)}`;

/**
 * Zdarzenia Reakcji Bojowej z pozycji listy akcji: reakcja broni w ręku albo reakcja o znanej nazwie, także darmowa.
 * Koszt „reakcja Bojowa” (Chirurgiczna Precyzja) mówi to wprost.
 * Zwykła reakcja postaci (Unik, Atak Okazyjny) i akcja daje pustą listę.
 * @param {{nazwa?: string, koszt?: {rodzaj?: string}}} z  pozycja z `zdolnosciPostaci`
 * @param {string} [typ]  typ przedmiotu, z którego jest pozycja
 */
export function zdarzeniaBojowe(z, typ = "") {
  const rodzaj = z?.koszt?.rodzaj;
  const bojowa = /^bojow/i.test(z?.koszt?.nazwa ?? "") || typ === "bron" ? rodzaj === "reakcja" : (rodzaj === "reakcja" || rodzaj === "darmowa") && NAZWY.has(norm(z?.nazwa));
  return bojowa ? [zdarzenieBojowe(z.nazwa)] : [];
}

/** Czy Przeładowanie to reakcja Szybkie Przeładowanie: pozycja o tej nazwie albo Reakcja przy broni, która ją ma. */
export const szybkiePrzeladowanie = ({ koszt = "", nazwa = "", reakcje = "" } = {}) =>
  norm(nazwa) === "szybkie przeładowanie" || (koszt === "reakcja" && norm(reakcje).includes("szybkie przeładowanie"));
