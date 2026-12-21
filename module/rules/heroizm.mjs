/**
 * Kości Heroizmu: zwykłe (najwyżej tyle, ile Woli) i kości na sesję poza tym limitem z atutów (`statystyka: heroizmSesji`,
 * Szczęściarz). Bez globali Foundry.
 */

/**
 * Z której puli wydać Kość Heroizmu: najpierw kość na sesję (przepada z końcem sesji), potem zwykłe.
 * Kości na sesję liczą się najwyżej do `sesjiMax` (bez atutu przepadają).
 * @param {{wartosc?: number, sesji?: number, sesjiMax?: number}} heroizm  dane postaci (system.heroizm)
 * @returns {{pole: string, wartosc: number}|null}  pole do zmiany i nowa wartość; null = brak kości
 */
export function wydajHeroizm({ wartosc = 0, sesji = 0, sesjiMax = Infinity } = {}) {
  const naSesje = Math.min(Number(sesji) || 0, Number(sesjiMax ?? Infinity) || 0);
  if (naSesje > 0) return { pole: "system.heroizm.sesji", wartosc: naSesje - 1 };
  if ((Number(wartosc) || 0) > 0) return { pole: "system.heroizm.wartosc", wartosc: wartosc - 1 };
  return null;
}
