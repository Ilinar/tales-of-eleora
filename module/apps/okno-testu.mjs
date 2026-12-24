/**
 * Okno testu (wzór WFRP4e): lista źródeł puli z nazwami, każde można odznaczyć albo zmienić,
 * dodatkowe kości, Trudność i Wsparcie. Shift+klik na karcie pomija okno.
 */
import { SYSTEM_ID } from "../config.mjs";
import { sumaPuli } from "../rules/pule.mjs";
import { trudnoscZaklecia } from "../rules/magia.mjs";
import { policzWiersz, jedenZGrupy, testNiepotrzebny } from "../rules/atuty.mjs";

/** „+1 k6 za każde 2: metry Szarży” – opis wiersza premii zależnej od liczby (rules/atuty.mjs, wierszZaLiczbe). */
function opisLiczby({ co, coIle, baza }) {
  const zeZnakiem = v => `${v < 0 ? "−" : "+"}${Math.abs(v)}`;
  const premie = [
    baza.wartosc && `${zeZnakiem(baza.wartosc)} k6`,
    baza.premiaObrazen && game.i18n.format("EL.Walka.opisObrazen", { ile: baza.premiaObrazen }),
    baza.premiaPenetracji && game.i18n.format("EL.Walka.opisPrzebicia", { ile: baza.premiaPenetracji }),
    baza.nadwyzka && game.i18n.format("EL.Walka.opisNadwyzki", { ile: baza.nadwyzka })
  ].filter(Boolean).join(", ");
  return game.i18n.format(coIle > 1 ? "EL.Test.zaKazdeIle" : "EL.Test.zaKazde", { premia: premie, co: game.i18n.localize(co), coIle });
}

const { DialogV2 } = foundry.applications.api;

/**
 * @param {object} a
 * @param {string} a.tytul
 * @param {{etykieta:string, wartosc:number, aktywne?:boolean}[]} a.wiersze
 * @param {boolean} [a.trudnosc=true]  pokaż pole Trudności
 * @param {number} [a.domyslnaTrudnosc=0]
 * @param {boolean} [a.wsparcie=true]  pokaż pole Wsparcia
 * @param {string} [a.uwaga]           dodatkowa informacja pod listą
 * @param {{cele:string, opcje:object, domyslny:string}} [a.spor]  propozycja testu spornego z zaznaczonymi celami
 * @param {{wartosc:number, poziom:number, trudnosc:number}} [a.wzmocnienia]  zaklęcie: pole Wzmocnień, które
 *                                     przelicza Trudność (Trudność + Poziom × Wzmocnienia)
 * @returns {Promise<{wiersze:object[], trudnosc:number, wsparcie:number, kosci:number, spor:string|null, wzmocnienia:number|null}|null>}
 */
export async function oknoTestu({ tytul, wiersze, trudnosc = true, domyslnaTrudnosc = 0, wsparcie = true, uwaga = "", spor = null, wzmocnienia = null }) {
  const lista = jedenZGrupy(wiersze).map(w => ({ ...w, aktywne: w.aktywne !== false, nazwa: game.i18n.localize(w.etykieta),
    ...(w.liczba ? { opis: [opisLiczby(w.liczba), w.opis].filter(Boolean).join(", ") } : {}) }));
  const content = await foundry.applications.handlebars.renderTemplate(`systems/${SYSTEM_ID}/templates/okna/test.hbs`, {
    wiersze: lista, trudnosc, domyslnaTrudnosc, wsparcie, uwaga, spor, wzmocnienia, suma: sumaPuli(lista)
  });

  const odczytaj = form => {
    const dane = new foundry.applications.ux.FormDataExtended(form).object;
    // Wiersz premii zależnej od liczby: gracz wpisuje liczbę, a premię liczy policzWiersz.
    const w = lista.map((x, i) => x.liczba ? policzWiersz({ ...x, aktywne: !!dane[`w${i}a`] }, dane[`w${i}n`])
      : { ...x, aktywne: !!dane[`w${i}a`], wartosc: Number(dane[`w${i}v`]) || 0 });
    const dodatkowe = Number(dane.dodatkowe) || 0;
    const wsp = Number(dane.wsparcie) || 0;
    if (dodatkowe) w.push({ etykieta: "EL.Test.dodatkoweKosci", nazwa: game.i18n.localize("EL.Test.dodatkoweKosci"), wartosc: dodatkowe, aktywne: true });
    if (wsp) w.push({ etykieta: "EL.Test.wsparcie", nazwa: game.i18n.localize("EL.Test.wsparcie"), wartosc: wsp, aktywne: true });
    return {
      wiersze: w, trudnosc: Number(dane.trudnosc) || 0, wsparcie: wsp, kosci: sumaPuli(w),
      spor: spor && dane.spor ? dane.sporTest : null,
      wzmocnienia: wzmocnienia ? Math.max(0, Number(dane.wzmocnienia) || 0) : null
    };
  };

  return DialogV2.prompt({
    window: { title: tytul },
    classes: ["eleora", "eleora-okno-testu"],
    position: { width: 380 },
    content,
    rejectClose: false,
    ok: { label: game.i18n.localize("EL.Test.rzuc"), icon: "fa-solid fa-dice-d6", callback: (event, button) => odczytaj(button.form) },
    render: (event, dialog) => {
      const form = dialog.element.tagName === "FORM" ? dialog.element : dialog.element.querySelector("form");
      const odswiez = () => {
        const w = odczytaj(form);
        form.querySelector("[data-suma]").textContent = w.kosci;
        // Atut zbił Trudność do 0 (Cyrulik, Dorożkarz): okno pisze, że test nie jest potrzebny.
        const bez = form.querySelector("[data-bez-testu]");
        if (bez) bez.hidden = !testNiepotrzebny(w.trudnosc, w.wiersze);
      };
      // Zamiany jednego rzutu (atrybut, umiejętność, broń Uniwersalna) wykluczają się: zaznaczenie jednej odznacza resztę.
      form.addEventListener("change", ev => {
        const grupa = ev.target.dataset?.wyklucza;
        if (!grupa || !ev.target.checked) return;
        for (const p of form.querySelectorAll(`input[data-wyklucza="${grupa}"]`)) if (p !== ev.target) p.checked = false;
      });
      form.addEventListener("input", odswiez);
      form.addEventListener("change", odswiez);
      odswiez();
      // Zmiana Wzmocnień przelicza Trudność (gracz może ją potem jeszcze poprawić ręcznie).
      form.querySelector("[name=wzmocnienia]")?.addEventListener("input", ev => {
        const pole = form.querySelector("[name=trudnosc]");
        if (pole) pole.value = trudnoscZaklecia(wzmocnienia, Number(ev.target.value) || 0);
      });
    }
  });
}

/** Wynik „bez okna” (Shift+klik): wszystkie źródła jak są. */
export function bezOkna(wiersze, trudnosc = 0, wzmocnienia = null) {
  const w = jedenZGrupy(wiersze).map(x => ({ ...x, aktywne: x.aktywne !== false, nazwa: game.i18n.localize(x.etykieta) }));
  return { wiersze: w, trudnosc, wsparcie: 0, kosci: sumaPuli(w), spor: null, wzmocnienia: wzmocnienia?.wartosc ?? null };
}
