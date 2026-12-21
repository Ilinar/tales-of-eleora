/**
 * Kości Heroizmu: zwykłe (najwyżej tyle, ile Woli) i kości na sesję poza tym limitem z atutów (`statystyka: heroizmSesji`,
 * Szczęściarz). Bez globali Foundry.
 */

/**
 * Z której puli wydać Kość Heroizmu: najpierw kość na sesję (przepada z końcem sesji), potem zwykłe.
 * @param {{wartosc?: number, sesji?: number}} heroizm  dane postaci (system.heroizm)
 * @returns {{pole: string, wartosc: number}|null}  pole do zmiany i nowa wartość; null = brak kości
 */
export function wydajHeroizm({ wartosc = 0, sesji = 0 } = {}) {
  if ((Number(sesji) || 0) > 0) return { pole: "system.heroizm.sesji", wartosc: sesji - 1 };
  if ((Number(wartosc) || 0) > 0) return { pole: "system.heroizm.wartosc", wartosc: wartosc - 1 };
  return null;
}
