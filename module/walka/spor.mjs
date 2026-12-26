/**
 * Test sporny poza walką. Inicjator rzuca test z zaznaczonymi celami i w oknie testu wybiera, czym odpowiadają
 * przeciwnicy (domyślnie tą samą umiejętnością). Karta inicjatora ma przy każdym celu przycisk „Odpowiedz”
 * i przyciski obrony dla właściciela celu; wynik odpowiedzi wraca na kartę (operacja „spor”), która pokazuje zwycięzcę.
 */
import { ATRYBUTY, UMIEJETNOSCI, STATYSTYKI_TESTU } from "../config.mjs";
import { kartaZWiadomosci, zmienKarte } from "../czat/karty.mjs";

/** Klucz odpowiedzi „Obrona celu”: cel broni się jak przed atakiem (Obrona, Unik, Parowanie), a nie testem. */
export const KLUCZ_OBRONY = "obrona";

/** Klucz testu: „u:<umiejętność>”, „a:<atrybut>” (sam atrybut) albo „s:<statystyka>” (Hart, Zwinność…). */
export const kluczTestu = ({ atrybut, umiejetnosc, statystyka }) =>
  (statystyka ? `s:${statystyka}` : umiejetnosc ? `u:${umiejetnosc}` : `a:${atrybut}`);

/** Klucz → {atrybut, umiejetnosc} albo {statystyka}. */
export function testZKlucza(klucz = "") {
  const [rodzaj, k] = klucz.split(":");
  if (rodzaj === "u" && UMIEJETNOSCI[k]) return { atrybut: UMIEJETNOSCI[k].atrybut, umiejetnosc: k };
  if (rodzaj === "a" && ATRYBUTY[k]) return { atrybut: k, umiejetnosc: null };
  if (rodzaj === "s" && STATYSTYKI_TESTU[k]) return { statystyka: k };
  return null;
}

/** Nazwa testu do wyświetlenia, np. „Atletyka” albo „Siła (sam atrybut)”. */
export function nazwaTestu(klucz) {
  if (klucz === KLUCZ_OBRONY) return game.i18n.localize("EL.Spor.obronaCelu");
  const t = testZKlucza(klucz);
  if (!t) return "";
  const L = k => game.i18n.localize(k);
  if (t.statystyka) return L(STATYSTYKI_TESTU[t.statystyka].etykieta);
  return t.umiejetnosc ? L(UMIEJETNOSCI[t.umiejetnosc].etykieta) : `${L(ATRYBUTY[t.atrybut].etykieta)} (${L("EL.Test.samAtrybut")})`;
}

/**
 * Opcje wyboru testu: umiejętności, same atrybuty, statystyki. `obrona`: na początku „Obrona celu”, tylko jako odpowiedź
 * przeciwnika (test ciągły bierze tę samą listę, a Obrony nie da się w nim rzucić).
 */
export function opcjeTestow({ obrona = false } = {}) {
  const o = obrona ? { [KLUCZ_OBRONY]: nazwaTestu(KLUCZ_OBRONY) } : {};
  for (const k of Object.keys(UMIEJETNOSCI)) o[`u:${k}`] = nazwaTestu(`u:${k}`);
  for (const k of Object.keys(ATRYBUTY)) o[`a:${k}`] = nazwaTestu(`a:${k}`);
  for (const k of Object.keys(STATYSTYKI_TESTU)) o[`s:${k}`] = nazwaTestu(`s:${k}`);
  return o;
}

/** Cele sporu: zaznaczone tokeny (bez własnego aktora). */
export function celeSporu(aktor) {
  return [...game.user.targets].filter(t => t.actor && t.actor !== aktor).map(t => ({
    token: t.document.uuid, aktor: t.actor.uuid, nazwa: t.name, img: t.document.texture.src, odpowiedz: null
  }));
}

/** Cel nr `i`, który jeszcze czeka, i jego postać; null (z komunikatem), gdy nie wolno za niego odpowiedzieć. */
async function czekajacyCel(message, i) {
  const karta = kartaZWiadomosci(message);
  const cel = karta?.spor?.cele[i];
  if (!cel) return null;
  if (cel.odpowiedz) {
    ui.notifications.info(game.i18n.localize("EL.Spor.juzOdpowiedzial"));
    return null;
  }
  const aktor = await fromUuid(cel.aktor);
  if (!aktor?.isOwner) {
    ui.notifications.warn(game.i18n.localize("EL.Uwaga.brakUprawnien"));
    return null;
  }
  return { karta, aktor };
}

/** Kara do Hartu z atutów testującego (Przekonujący…), gdy cel odpowiada Hartem: wiersze okna odpowiedzi. */
function wierszeKaryHartu(spor, test) {
  if (test.statystyka !== "hart") return [];
  return (spor.hart ?? []).map(h => ({
    etykieta: h.nazwa, wartosc: -Math.abs(Number(h.wartosc) || 0), opis: game.i18n.format("EL.Spor.hartKara", { nazwa: spor.inicjator })
  }));
}

/** Czy cel nr `i` podmieniono, gdy okno odpowiedzi było otwarte (czat/poprawki-karty.mjs); wtedy ostrzeżenie. */
function celPodmieniony(message, i, karta) {
  if (kartaZWiadomosci(message)?.spor?.cele[i]?.aktor === karta.spor.cele[i].aktor) return false;
  ui.notifications.warn(game.i18n.localize("EL.ZmianaCelu.juzInny"));
  return true;
}

/**
 * Właściciel celu odpowiada na test sporny z karty `message` (cel nr `i`).
 */
export async function odpowiedzNaSpor(message, i, { szybki = false } = {}) {
  const { karta, aktor } = await czekajacyCel(message, i) ?? {};
  if (!aktor) return;
  const test = testZKlucza(karta.spor.test);
  if (!test) return;
  const { przeprowadzTest, wierszeTestu } = await import("./testy.mjs");
  const wynik = await przeprowadzTest(aktor, {
    tytul: `${nazwaTestu(karta.spor.test)}: ${aktor.name}`,
    podtytul: game.i18n.format("EL.Spor.odpowiedzNa", { nazwa: karta.tytul }),
    wiersze: [...wierszeTestu(aktor, test), ...wierszeKaryHartu(karta.spor, test)], szybki, trudnosc: false,
    dodatki: { test, odpowiedz: { wiadomosc: message.id, cel: i, spor: true } }
  });
  if (!wynik || celPodmieniony(message, i, karta)) return;
  await zmienKarte(message, { typ: "spor", cel: i, aktor: karta.spor.cele[i].aktor, sukcesy: wynik.ocena.sukcesy, wiadomosc: wynik.message.id });
}

/**
 * Cel nr `i` broni się przed testem z karty `message` (np. Alchemia) tak jak przed atakiem: Obroną, Unikiem albo
 * Parowaniem. „brak” = 0 sukcesów.
 */
export async function bronSieWSporze(message, i, reakcja, { szybki = false } = {}) {
  const { karta, aktor } = await czekajacyCel(message, i) ?? {};
  if (!aktor) return;
  const { odpowiedzObrona } = await import("./atak.mjs");
  // `zZaskoczenia`: Inkantacja Na Kogoś z Pewnym Chwytem (walka/arkana.mjs) liczy się jak atak z Zaskoczenia.
  const obrona = await odpowiedzObrona(aktor, reakcja, {
    podtytul: game.i18n.format("EL.Spor.odpowiedzNa", { nazwa: karta.tytul }),
    odpowiedz: { wiadomosc: message.id, cel: i, spor: true }, szybki, atak: false, zZaskoczenia: !!karta.zZaskoczenia
  });
  if (!obrona || celPodmieniony(message, i, karta)) return;
  // Bez rzutu (brak obrony, stały próg) też trzeba coś wpisać: inaczej Kość Heroizmu z porzuconego rzutu zmieniłaby wynik.
  await zmienKarte(message, {
    typ: "spor", cel: i, aktor: karta.spor.cele[i].aktor, sukcesy: obrona.sukcesy, wiadomosc: obrona.wiadomosc ?? "bezRzutu",
    test: game.i18n.localize(`EL.Reakcja.${obrona.reakcja}`)
  });
}
