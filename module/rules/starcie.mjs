/**
 * Rozstrzygnięcie ataku. Dwa tryby (ustawienie świata):
 * - "sporny": obrońca rzuca pulą Obrony (+ reakcja), trafienie gdy sukcesy ataku ≥ sukcesy obrony;
 * - "prog":   Obrona to stały próg, trafienie gdy sukcesy ataku ≥ Obrona (+ premia reakcji).
 * Remis wygrywa atakujący (jak w teście spornym: remis wygrywa inicjator), ale potrzebny jest co najmniej
 * 1 sukces ataku — 0 : 0 to chybienie.
 * Przebicie = nadwyżka sukcesów ataku nad obroną (przy remisie 0). Obie wartości liczy się tak samo, różni się tylko
 * pochodzenie liczby `obrona` (sukcesy z rzutu albo próg).
 * Automatyczne trafienie (np. cel Nieprzytomny): trafia zawsze, Przebicie = wszystkie sukcesy ataku.
 */
export function rozstrzygnijAtak({ sukcesyAtaku, obrona, automatyczneTrafienie = false }) {
  const a = Number(sukcesyAtaku) || 0;
  if (automatyczneTrafienie) return { trafienie: true, przebicie: a };
  const o = Number(obrona) || 0;
  const trafienie = a > 0 && a >= o;
  return { trafienie, przebicie: trafienie ? a - o : 0 };
}

/** Próg Obrony w trybie „prog”: Obrona + Zasłona (jeśli użyta) + wartość reakcji. */
export function progObrony({ obrona = 0, zaslona = 0, reakcja = 0, minimum = 0 }) {
  return Math.max(minimum, (Number(obrona) || 0) + (Number(zaslona) || 0) + (Number(reakcja) || 0));
}

/**
 * Test sporny poza walką (podręcznik, „Rodzaje Testów”): inicjatorowi wystarczy tyle samo sukcesów co przeciwnik.
 * Jak przy ataku, 0 : 0 nie daje wygranej inicjatorowi (założenie spójne z decyzją dla ataku, do potwierdzenia z autorem).
 * @returns {{wygrywa:"inicjator"|"przeciwnik", przewaga:number}} przewaga = różnica sukcesów zwycięzcy (≥ 0)
 */
export function rozstrzygnijSpor({ inicjator, przeciwnik }) {
  const a = Number(inicjator) || 0;
  const b = Number(przeciwnik) || 0;
  const wygrywaInicjator = a > 0 && a >= b;
  return { wygrywa: wygrywaInicjator ? "inicjator" : "przeciwnik", przewaga: Math.abs(a - b) };
}

/** Rzut, którego nie można zestawić z innym: Wsparcie, Odpoczynek, użyty już jako odpowiedź, stały próg bez rzutu. */
const poZaSporem = karta => !!(karta.trybProg || karta.wspiera || karta.odpoczynek || karta.odpowiedz);

/** Czy od karty czatu można rozpocząć test sporny (zwykły test albo atak). */
export const moznaRozpoczacSpor = karta => !!karta && !poZaSporem(karta) && ["test", "atak"].includes(karta.rodzaj);

/** Czy rzutem z karty `odpowiedz` można odpowiedzieć na test z `karta`. Na atak odpowiada tylko rzut obrony. */
export function moznaBronicSie(karta, odpowiedz) {
  if (!moznaRozpoczacSpor(karta) || !odpowiedz || poZaSporem(odpowiedz) || odpowiedz.aktor === karta.aktor) return false;
  return odpowiedz.rodzaj === "obrona" || (odpowiedz.rodzaj === "test" && karta.rodzaj === "test");
}

/**
 * Czy dwa żetony stoją na sąsiednich polach (siatka kwadratowa, także po skosie). Prostokąty w polach siatki:
 * `{x, y, w, h}` – lewy górny róg i rozmiar. Nakładające się żetony też liczą się jako sąsiednie.
 */
export function sasiedniePola(a, b) {
  const odstep = (p1, d1, p2, d2) => Math.max(0, p2 - (p1 + d1), p1 - (p2 + d2));
  return Math.round(odstep(a.x, a.w, b.x, b.w)) === 0 && Math.round(odstep(a.y, a.h, b.y, b.h)) === 0;
}

/**
 * Czy obrońca jest traktowany jak Zaskoczony (bez Uniku i Parowania, a bez wolnej Reakcji +1 obrażenie):
 * - Oślepiony cel atakowany z niesąsiedniego pola (lista zmian zasad, grudzień 2026);
 * - Rozproszony przy następnym ataku na niego (podręcznik, „Rozproszenie”). W teście spornym bez ataku (`atak: false`)
 *   Rozproszenie nie działa. Znacznik zużywa ten atak (walka/atak.mjs → zuzyjRozproszenie).
 */
export function zaskoczonyWObronie({ zaskoczenie = false, oslepienie = false, niesasiedni = false, rozproszenie = false, atak = true }) {
  return zaskoczenie || (oslepienie && niesasiedni) || (rozproszenie && atak);
}

/**
 * „Jeśli Zaskoczona postać nie posiada wolnej reakcji, ataki przeciw niej zadają dodatkowy punkt Obrażeń” (strona,
 * „Zaskoczenie”). Migawka obrony bez pola `bezReakcji` jest sprzed tej zasady: premia zostaje, żeby wynik się nie zmienił.
 * @param {{zaskoczony?: boolean, bezReakcji?: boolean}|null} obrona
 * @returns {0|1}
 */
export const premiaZaskoczenia = obrona => obrona?.zaskoczony && obrona.bezReakcji !== false ? 1 : 0;
