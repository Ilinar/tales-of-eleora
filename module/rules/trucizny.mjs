/**
 * Dawki trucizny na broni i dłoniach (Alchemia: Trucizny; Truciciel, Mazari: Skorpion i Żmija). Bez globali Foundry:
 * okno, karta ataku i „Nałóż” są w walka/trucizny.mjs, walka/atak.mjs i walka/efekty-czasowe.mjs.
 *
 * Stan trucizny (pole `trucizna` broni, `dlonie.prawa` i `dlonie.lewa` postaci): { receptura: id receptury postaci,
 * nazwa: nazwa trucizny, dawki: ile dawek zostało }.
 *
 * Zasady (talesofeleora.com, Alchemia): trucizna działa, gdy posmarowana broń zada co najmniej 1 punkt Obrażeń
 * Fizycznych; buteleczka ma 3 dawki i całą można nałożyć na broń białą (pierwsze 3 trafienia).
 */

/** Dawki w jednej buteleczce trucizny: tyle domyślnie trafia na broń. */
export const DAWKI_BUTELKI = 3;

/** Broń, na którą nałożenie trucizny daje jedną dawkę więcej (Kieł: bruzdy lepiej trzymają truciznę). */
export const BRONIE_DODATKOWEJ_DAWKI = ["Kieł"];
/** Dawki trucizny na broni po nałożeniu `dawki` dawek: Kieł +1. */
export const dawkiNaBron = (nazwa, dawki) => dawki + (BRONIE_DODATKOWEJ_DAWKI.includes(String(nazwa ?? "").trim()) ? 1 : 0);

/** Pusty stan (broń albo dłoń bez trucizny). */
export const BEZ_TRUCIZNY = Object.freeze({ receptura: "", nazwa: "", dawki: 0 });

const n = v => Math.max(0, Math.floor(Number(v) || 0));
const norm = s => String(s ?? "").replace(/\s+/g, " ").trim().toLocaleLowerCase("pl");

/** Czy broń albo dłoń ma choć jedną dawkę trucizny. */
export const maTrucizne = stan => n(stan?.dawki) > 0;

/**
 * Nowy stan po nałożeniu trucizny: ta sama trucizna dokłada dawki, inna zastępuje starą (starej nie da się zmieszać).
 * @param {{receptura?: string, nazwa?: string, dawki?: number}|null} stan  obecny stan
 * @param {{receptura: string, nazwa: string}} trucizna
 * @param {number} dawki  ile dawek nakładasz
 */
export function nalozTrucizne(stan, { receptura = "", nazwa = "" } = {}, dawki = DAWKI_BUTELKI) {
  const ile = n(dawki);
  if (!ile) return { ...BEZ_TRUCIZNY, ...(stan ?? {}) };
  const ta = maTrucizne(stan) && (stan.receptura === receptura || norm(stan.nazwa) === norm(nazwa));
  return { receptura, nazwa, dawki: (ta ? n(stan.dawki) : 0) + ile };
}

/**
 * Stan po zużyciu dawek przy aktywacji. Inna trucizna (ktoś nałożył nową między atakiem a „Nałóż”) zostaje bez zmian;
 * po ostatniej dawce broń jest czysta.
 */
export function zuzyjDawki(stan, { receptura = "", nazwa = "" } = {}, ile = 1) {
  if (!maTrucizne(stan)) return { ...BEZ_TRUCIZNY };
  if (stan.receptura !== receptura && norm(stan.nazwa) !== norm(nazwa)) return { ...stan };
  const dawki = Math.max(0, n(stan.dawki) - n(ile));
  return dawki ? { ...stan, dawki } : { ...BEZ_TRUCIZNY };
}

/**
 * Ile dawek aktywuje trafienie. Zwykle 1; Szczypce (Mazari, Skorpion): trafienie gołymi dłońmi 2; Ukłucie (Truciciel):
 * +1 za każde 2 znaczniki Celowania na celu; Żądło (Mazari, Skorpion): wszystkie dawki tej dłoni. Nigdy więcej, niż jest.
 * @param {{dawki: number, bezBroni?: boolean, szczypce?: boolean, uklucie?: boolean, celowanie?: number, zadlo?: boolean}} o
 */
export function dawkiAktywowane({ dawki = 0, bezBroni = false, szczypce = false, uklucie = false, celowanie = 0, zadlo = false } = {}) {
  const jest = n(dawki);
  if (!jest) return 0;
  if (zadlo) return jest;
  const ile = (szczypce && bezBroni ? 2 : 1) + (uklucie ? Math.floor(n(celowanie) / 2) : 0);
  return Math.min(jest, ile);
}

/**
 * Ile dawek ubywa z broni po aktywacji. Mistrz Trucia (Truciciel): „zużywasz o jedną dawkę mniej, niż powinieneś”,
 * więc jedna aktywowana dawka nie ubywa wcale.
 */
export const zuzycieDawek = (aktywowane, { mistrzTrucia = false } = {}) => Math.max(0, n(aktywowane) - (mistrzTrucia ? 1 : 0));

/** Zdarzenie pamięci walki: dawka tej trucizny na tym celu (licznik w turze: Jad, Wstrząs). */
export const zdarzenieTrucizny = (cel, nazwa) => `trucizna@${cel}|${norm(nazwa)}`;
/** Zdarzenie pamięci walki: Wstrząs na tym celu już był w tej turze. */
export const zdarzenieWstrzasu = cel => `wstrzas@${cel}`;
/** Zdarzenie pamięci walki: atak aktywował truciznę (kończy Do Krwiobiegu). */
export const ZDARZENIE_AKTYWACJI = "trucizna";

/**
 * Jad (Mazari, Żmija): „gdy w jednej turze nałożysz jednemu przeciwnikowi dwie dawki tej samej Trucizny, jest on
 * traktowany tak, jakby otrzymał też trzecią”. Dodatkowa dawka (1), gdy ten atak dobija do dwóch dawek w turze.
 * @param {number} przed  dawki tej trucizny na tym celu wcześniej w tej turze
 * @param {number} teraz  dawki aktywowane tym atakiem
 */
export const dawkaJadu = (przed, teraz) => (n(przed) < 2 && n(przed) + n(teraz) >= 2 ? 1 : 0);

/**
 * Wstrząs (Truciciel): cel dostał w tej turze twoją inną truciznę, a Wstrząsu na nim jeszcze nie było.
 * @param {Record<string, number>} zdarzenia  liczniki zdarzeń tej tury (rules/pamiec.mjs → zdarzeniaOkresu)
 * @param {string} cel  uuid celu
 * @param {string} nazwa  nazwa trucizny tego ataku
 */
export function wstrzasTrucizn(zdarzenia = {}, cel = "", nazwa = "") {
  if (!cel || n(zdarzenia[zdarzenieWstrzasu(cel)]) > 0) return false;
  const ta = zdarzenieTrucizny(cel, nazwa);
  const przedrostek = `trucizna@${cel}|`;
  return Object.entries(zdarzenia).some(([k, ile]) => k.startsWith(przedrostek) && k !== ta && n(ile) > 0);
}

/** Obrażenia Wstrząsu (Truciciel, poziom 8): 3 Ogłuszające. */
export const OBRAZENIA_WSTRZASU = 3;
/** Zatrucie z Do Krwiobiegu (Truciciel, poziom 3). */
export const ZATRUCIE_DO_KRWIOBIEGU = 2;

/**
 * Gdzie trucizna działa przy tym ataku: broń (jej pole `trucizna`) albo dłonie przy ataku bez broni (najpierw prawa).
 * @param {{bron?: {id: string, trucizna?: object}|null, bezBroni?: boolean, dlonie?: {prawa?: object, lewa?: object}|null}} o
 * @returns {{gdzie: "bron"|"prawa"|"lewa", bron: string, receptura: string, nazwa: string, dawki: number}[]}
 */
export function zrodlaTrucizny({ bron = null, bezBroni = false, dlonie = null } = {}) {
  if (!bezBroni) return bron && maTrucizne(bron.trucizna) ? [{ gdzie: "bron", bron: bron.id, ...wybierz(bron.trucizna) }] : [];
  return ["prawa", "lewa"].filter(k => maTrucizne(dlonie?.[k])).map(k => ({ gdzie: k, bron: "", ...wybierz(dlonie[k]) }));
}
const wybierz = s => ({ receptura: s.receptura ?? "", nazwa: s.nazwa ?? "", dawki: n(s.dawki) });
