/**
 * Wyzwolenie w grze (strona zasad, „Walka” → „Wyzwolenie”): Zwinność spod Unieruchomienia, Hart spod Przerażenia i Szału,
 * Percepcja spod Iluzji. Okno testu dostaje zapamiętaną Trudność, a karta czatu przyciski: po udanym teście zdjęcie
 * efektu, po nieudanym niższą Trudność następnej próby. Obliczenia: rules/wyzwolenie.mjs, zapis po kliknięciu:
 * walka/efekty-czasowe.mjs → poTescieWyzwolenia.
 */
import { SYSTEM_ID, UMIEJETNOSCI, ATRYBUTY } from "../config.mjs";
import { ramkiWyzwolenia } from "../rules/wyzwolenie.mjs";
import { zdarzenieReakcji } from "../rules/zdarzenia-akcji.mjs";
import { kluczTestu } from "./spor.mjs";
import { przeprowadzTest, testStatystyki, wierszeTestu } from "./testy.mjs";
import { zapiszDzialanie } from "./ulgi.mjs";
import { oknoDialogu } from "../wyglad.mjs";

const L = k => game.i18n.localize(k);
const F = (k, d) => game.i18n.format(k, d);
const esc = t => foundry.utils.escapeHTML(String(t ?? ""));

/**
 * Spod czego postać może się wyrwać tym testem, od najtrudniejszego.
 * @returns {{stan: string, sprawca: string, wpis: string, trudnosc: number, nazwa: string}[]}  `trudnosc` 0: nieznana
 */
function doWyboru(aktor, wariant) {
  const zStanu = stan => aktor.grupyStanu(stan).map(g => {
    const kto = g.sprawca ? fromUuidSync(g.sprawca, { strict: false })?.name : "";
    const nazwa = L(`EL.Stan.${stan}.nazwa`);
    return { stan, sprawca: g.sprawca, wpis: "", trudnosc: g.sila,
      nazwa: stan === "unieruchomienie" ? F("EL.Wyzwolenie.odKogo", { stan: nazwa, kto: kto || L("EL.Wyzwolenie.nieznany") }) : nazwa };
  });
  if (wariant === "zwinnosc") return zStanu("unieruchomienie");
  if (wariant === "hart") return [...zStanu("przerazenie"), ...zStanu("szal")].sort((a, b) => b.trudnosc - a.trudnosc);
  const iluzje = aktor.items.filter(i => i.type === "efekt" && Number(i.getFlag(SYSTEM_ID, "trudnoscIluzji")) > 0)
    .map(i => ({ stan: "iluzja", sprawca: "", wpis: i.id, trudnosc: Number(i.getFlag(SYSTEM_ID, "trudnoscIluzji")), nazwa: i.name.replace(/\s*\(Trudność \d+\)\s*$/, "") }))
    .sort((a, b) => b.trudnosc - a.trudnosc);
  return [...iluzje, { stan: "iluzja", sprawca: "", wpis: "", trudnosc: 0, nazwa: L(iluzje.length ? "EL.Wyzwolenie.innaIluzja" : "EL.Wyzwolenie.iluzja") }];
}

/** Okno „Spod czego się wyrywasz?”. Zamknięte: null. */
async function oknoWyboru(aktor, opcje) {
  const pola = opcje.map((o, i) => `<label><input type="radio" name="co" value="${i}"${i ? "" : " checked"}> ${esc(
    F(o.trudnosc > 0 ? "EL.Wyzwolenie.opcja" : "EL.Wyzwolenie.opcjaBez", { nazwa: o.nazwa, ile: o.trudnosc }))}</label>`).join("<br>");
  const nr = await foundry.applications.api.DialogV2.wait(oknoDialogu({
    window: { title: F("EL.Wyzwolenie.oknoTytul", { nazwa: aktor.name }) },
    content: `<p>${esc(L("EL.Wyzwolenie.oknoOpis"))}</p>${pola}`,
    buttons: [{ action: "ok", label: L("EL.Wyzwolenie.dalej"), default: true, callback: (ev, b) => String(b.form?.elements?.co?.value ?? "0") }],
    rejectClose: false
  }));
  return typeof nr === "string" ? opcje[Number(nr)] ?? null : null;
}

/** Przyciski pod testem: po udanym i po nieudanym. */
function ramki(aktor, co) {
  const tytul = F("EL.Wyzwolenie.tytul", { nazwa: co.nazwa });
  return ramkiWyzwolenia({ uuid: aktor.uuid, nazwa: aktor.name, img: aktor.img, stan: co.stan, sprawca: co.sprawca, wpis: co.wpis,
    tytul, przycisk: F("EL.Wyzwolenie.zdejmij", { nazwa: co.nazwa }), napis: F("EL.Wyzwolenie.zdjeto", { nazwa: co.nazwa }),
    tytulPorazki: tytul, przyciskPorazki: L("EL.Wyzwolenie.obniz"), napisPorazki: L("EL.Wyzwolenie.obnizono") });
}

/**
 * Test Wyzwolenia. Gdy postać ma do wyboru kilka źródeł, najpierw okno, spod czego się wyrywa (z Shift: spod
 * najtrudniejszego). Zamknięte okno nie zużywa Reakcji.
 * @param {Actor} aktor
 * @param {"hart"|"zwinnosc"|"percepcja"} wariant
 * @param {{szybki?: boolean, reakcja?: boolean, podtytul?: string, spor?: boolean}} [o]  `spor`: okno testu proponuje
 *   test sporny przy wskazanych celach (rzut Zwinności z karty)
 * @returns {Promise<object|null>}  wynik testu albo null; `spod`: { stan, sprawca }, spod czego postać się wyrywała (null: nie wiadomo)
 */
export async function wyzwolenie(aktor, wariant, { szybki = false, reakcja = true, podtytul = "EL.Hart.wyzwolenie", spor = false } = {}) {
  const opcje = doWyboru(aktor, wariant);
  const co = opcje.length > 1 && !szybki ? await oknoWyboru(aktor, opcje) : opcje[0];
  if (opcje.length && !co) return null;
  const nakladanie = co ? ramki(aktor, co) : null;
  // Trudność wpisana w oknie, inna niż zapamiętana: przycisk po porażce liczy od niej.
  const przedRzutem = wybor => {
    const trudnosc = Math.max(0, Number(wybor.pelnaTrudnosc) || 0);
    for (const r of nakladanie ?? []) {
      if (!trudnosc) r.wyzwolenie.nieznana = true;
      else if (trudnosc !== co.trudnosc) r.wyzwolenie.trudnosc = trudnosc;
    }
  };
  const uwaga = co && !co.trudnosc ? L(co.stan === "iluzja" ? "EL.Wyzwolenie.uwagaIluzja" : "EL.Wyzwolenie.uwagaSila") : "";
  const spod = co ? { stan: co.stan, sprawca: co.sprawca } : null;
  if (wariant !== "percepcja") {
    const test = await testStatystyki(aktor, wariant, { szybki, reakcja, podtytul, spor, uwaga, trudnosc: co?.trudnosc ?? 0, nakladanie, przedRzutem });
    return test ? { ...test, spod } : null;
  }
  const { atrybut, etykieta } = UMIEJETNOSCI.percepcja;
  const wynik = await przeprowadzTest(aktor, {
    tytul: L(etykieta), podtytul: podtytul ? L(podtytul) : L(ATRYBUTY[atrybut].etykieta),
    wiersze: wierszeTestu(aktor, { atrybut, umiejetnosc: "percepcja" }), szybki, uwaga, domyslnaTrudnosc: co.trudnosc, przedRzutem,
    spor: spor ? kluczTestu({ atrybut, umiejetnosc: "percepcja" }) : null, doliczCiagly: true,
    dodatki: { test: { atrybut, umiejetnosc: "percepcja" }, nakladanie }, dzialanie: reakcja ? zdarzenieReakcji("wyzwolenie") : null
  });
  if (wynik && reakcja) {
    await aktor.uzyjReakcji(1, { wyzwolenie: true });
    await zapiszDzialanie(aktor, [], [zdarzenieReakcji("wyzwolenie")]);
  }
  return wynik ? { ...wynik, spod } : null;
}
