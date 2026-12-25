/**
 * Utrata przytomności i tabela ran (podręcznik, „Utrata Przytomności, Okaleczenie i Śmierć”). Bez globali Foundry.
 *
 * - Zdrowie ≤ 0 tylko od Obrażeń Obuchowych (Ogłuszających): utrata przytomności, nic więcej.
 * - Zdrowie ≤ 0, a wśród obrażeń były Fizyczne: postać krwawi i umiera. Krwawienie nie mija samo
 *   (decyzja użytkownika 2026-12-16): trwa, dopóki ktoś go nie zatamuje albo nie uleczy postaci.
 * - Dopiero po zatamowaniu albo uleczeniu sprawdza się tabelę ran dla trafionej części ciała.
 */
import { GRUPY_CIALA } from "../config.mjs";

/** Wiersz tabeli ran, który oznacza Śmierć. */
export const SMIERC = 6;

/**
 * Wiersz tabeli ran z ujemnego Zdrowia. Podręcznik: „sprawdź, ile ujemnych punktów życia ma postać”.
 * Przy dokładnie 0 Zdrowia postać przeżywa bez rany z tabeli (wiersz 0); −1 → 1, −2 → 2 … −6 i niżej → 6 (Śmierć).
 * Źródło: odpowiedzi graczy, gracze 5 (docs/ODPOWIEDZI-GRACZY.md).
 */
export function wierszRany(zdrowie) {
  return Math.min(SMIERC, Math.max(0, -Math.trunc(Number(zdrowie) || 0)));
}

/** Grupa tabeli (glowa / tulow / rece / nogi) dla wyniku k6 trafionej części ciała. */
export function grupaCiala(miejsce) {
  return GRUPY_CIALA[miejsce] ?? "tulow";
}

/**
 * Przycisk MG na karcie rany: system sam nie oznacza postaci jako martwej (decyzja użytkownika), robi to MG.
 * @param {{wiersz: number, martwy: boolean}} o  wiersz tabeli ran z karty i czy postać ma stan „martwy”
 * @returns {"oznacz"|"zdejmij"|null}  null: wynik to nie Śmierć i nie ma czego zdejmować
 */
export function przyciskSmierci({ wiersz, martwy }) {
  if (martwy) return "zdejmij";
  return wiersz >= SMIERC ? "oznacz" : null;
}

/** Czy wśród zadanych obrażeń były Fizyczne (po konwersji u Oszołomionego też). */
export function byloFizyczne(obrazenia = []) {
  return obrazenia.some(o => o.typDocelowy === "fizyczne" && o.wynik > 0);
}

/**
 * Czy postać albo bestia jest zraniona (warunek `celZraniony`, Łaknienie Krwi): ma jakiekolwiek obrażenia Fizyczne
 * albo Obuchowe. Bez danych (brak celu) nie jest.
 */
export function maRany(system) {
  return (Number(system?.zdrowie?.fizyczne) || 0) > 0 || (Number(system?.zdrowie?.obuchowe) || 0) > 0;
}

/** Najniższe Zdrowie w czasie umierania (do wiersza tabeli ran, nawet gdy postać została potem uleczona). */
export function najnizszeZdrowie(dotychczas, teraz) {
  return Math.min(dotychczas ?? teraz, teraz);
}

/**
 * Czy postać ma pełny poziom Zatrucia (warunek `pelneZatrucie`, Gawędziarz): punkty Zatrucia sięgają maksimum z karty.
 * @param {{wartosc?: number, max?: number}} [zatrucie]  system.zatrucie postaci
 */
export const pelneZatrucie = zatrucie => (Number(zatrucie?.max) || 0) > 0 && (Number(zatrucie?.wartosc) || 0) >= Number(zatrucie.max);
