/**
 * Okno testu (wzór WFRP4e): lista źródeł puli z nazwami, każde można odznaczyć albo zmienić,
 * dodatkowe kości, Trudność i Wsparcie. Shift+klik na karcie pomija okno.
 */
import { SYSTEM_ID } from "../config.mjs";
import { rozstrzygnijZamiany, wybranoRzut, sumaPuli, bezKosci, obrazeniaWiersza } from "../rules/pule.mjs";
import { trudnoscZaklecia } from "../rules/magia.mjs";
import { policzWiersz, jedenZGrupy, testNiepotrzebny } from "../rules/atuty.mjs";
import { odmianaSukcesow } from "../rules/wynik.mjs";
import { oknoDialogu, zeStrzalkami } from "../wyglad.mjs";

const zeZnakiem = v => `${v < 0 ? "−" : "+"}${Math.abs(v)}`;

/** „+1 obrażenie”, „+2 obrażenia”, „−5 obrażeń”. */
export const napisObrazen = ile => game.i18n.format(`EL.Walka.opisObrazen.${odmianaSukcesow(ile)}`, { ile: zeZnakiem(ile) });

/** Premie wiersza jako tekst: „+1 k6, +2 obrażeń”. `k6: false`: kości bez dopisku „k6” (prawa kolumna okna). */
function napisPremii(p, { k6 = true } = {}) {
  return [
    p.wartosc && (k6 ? `${zeZnakiem(p.wartosc)} k6` : zeZnakiem(p.wartosc)),
    p.premiaObrazen && napisObrazen(p.premiaObrazen),
    p.premiaPenetracji && game.i18n.format("EL.Walka.opisPrzebicia", { ile: p.premiaPenetracji }),
    p.nadwyzka && game.i18n.format("EL.Walka.opisNadwyzki", { ile: p.nadwyzka }),
    p.ulgaZaciecia && game.i18n.format("EL.Walka.opisZaciecia", { ile: p.ulgaZaciecia })
  ].filter(Boolean).join(", ");
}

/** „+1 k6 za każde 4 stracone punkty Zdrowia” – opis wiersza premii zależnej od liczby (rules/atuty.mjs, wierszZaLiczbe). */
function opisLiczby({ co, coIle, baza }) {
  return game.i18n.format(coIle > 1 ? "EL.Test.zaKazdeIle" : "EL.Test.zaKazde", { premia: napisPremii(baza), co: game.i18n.localize(co), coIle });
}

/** Prawa kolumna wiersza z liczbą: premia po wpisaniu liczby (kości ze znakiem, inne premie słownie), bez premii 0. */
const wynikLiczby = w => napisPremii(w, { k6: false }) || "0";

/**
 * Prawa kolumna wiersza bez kości: obrażenia, które dodaje („+1 obrażenie”), albo nic. Opis, który mówi tylko to samo, znika.
 */
function wierszBezKosci(w) {
  const ile = obrazeniaWiersza(w), obrazenia = ile ? napisObrazen(ile) : "";
  return { bezKosci: true, obrazenia, opis: w.opis === obrazenia ? "" : w.opis };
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
 * @param {{cios:string, rzut:string}|null} [a.uwagiRzutu]  atak bronią, którą można rzucić: osobna uwaga dla ciosu i dla
 *                                     rzutu; okno pokazuje tę, która pasuje do pozycji „Rzut”
 * @param {{cele:string, opcje:object, domyslny:string}} [a.spor]  propozycja testu spornego z zaznaczonymi celami
 * @param {{wartosc:number, poziom:number, trudnosc:number}} [a.wzmocnienia]  zaklęcie: pole Wzmocnień, które
 *                                     przelicza Trudność (Trudność + Poziom × Wzmocnienia)
 * @param {Record<string, string>|null} [a.ciagle]  pole „Dolicz do testu ciągłego”: id testu ciągłego → napis („” = nie)
 * @returns {Promise<{wiersze:object[], trudnosc:number, wsparcie:number, kosci:number, spor:string|null, wzmocnienia:number|null, ciagly:string}|null>}
 */
export async function oknoTestu({ tytul, wiersze, trudnosc = true, domyslnaTrudnosc = 0, wsparcie = true, uwaga = "", uwagiRzutu = null, spor = null, wzmocnienia = null, ciagle = null }) {
  const lista = jedenZGrupy(wiersze).map(w => ({ ...w, aktywne: w.aktywne !== false, nazwa: game.i18n.localize(w.etykieta),
    ...(w.liczba ? { opisLiczby: opisLiczby(w.liczba), wynik: wynikLiczby(w) } : bezKosci(w) ? wierszBezKosci(w) : {}) }));
  const ukryte = rozstrzygnijZamiany(lista).map(w => !!w.ukryty);
  const content = await foundry.applications.handlebars.renderTemplate(`systems/${SYSTEM_ID}/templates/okna/test.hbs`, {
    wiersze: lista.map((w, i) => ({ ...w, ukryty: ukryte[i] })), trudnosc, domyslnaTrudnosc, wsparcie, uwaga, uwagiRzutu, spor, wzmocnienia, ciagle, suma: sumaPuli(lista)
  });

  const odczytaj = form => {
    const dane = new foundry.applications.ux.FormDataExtended(form).object;
    // Wiersz premii zależnej od liczby: gracz wpisuje liczbę, a premię liczy policzWiersz.
    const w = rozstrzygnijZamiany(lista.map((x, i) => x.liczba ? policzWiersz({ ...x, aktywne: !!dane[`w${i}a`] }, dane[`w${i}n`])
      : { ...x, aktywne: !!dane[`w${i}a`], wartosc: Number(dane[`w${i}v`]) || 0 }));
    const dodatkowe = Number(dane.dodatkowe) || 0;
    const wsp = Number(dane.wsparcie) || 0;
    if (dodatkowe) w.push({ etykieta: "EL.Test.dodatkoweKosci", nazwa: game.i18n.localize("EL.Test.dodatkoweKosci"), wartosc: dodatkowe, aktywne: true });
    if (wsp) w.push({ etykieta: "EL.Test.wsparcie", nazwa: game.i18n.localize("EL.Test.wsparcie"), wartosc: wsp, aktywne: true });
    return {
      wiersze: w, trudnosc: Number(dane.trudnosc) || 0, wsparcie: wsp, kosci: sumaPuli(w),
      spor: spor && dane.spor ? dane.sporTest : null,
      wzmocnienia: wzmocnienia ? Math.max(0, Number(dane.wzmocnienia) || 0) : null,
      ciagly: ciagle && dane.ciagly && Object.hasOwn(ciagle, dane.ciagly) ? dane.ciagly : ""
    };
  };

  return DialogV2.prompt(oknoDialogu({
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
        // Zamiana umiejętności (Taniec Ostrzy): widać albo zwykły atrybut i umiejętność, albo te z atutu.
        for (const tr of form.querySelectorAll("[data-wiersz]")) tr.hidden = !!w.wiersze[Number(tr.dataset.wiersz)]?.ukryty;
        // Wiersze z liczbą: premia po prawej liczy się od nowa po wpisaniu liczby w opisie.
        for (const pole of form.querySelectorAll("[data-wynik]")) {
          const x = w.wiersze[Number(pole.dataset.wynik)];
          if (x) pole.textContent = wynikLiczby(x);
        }
        // „Rzut” bronią miotaną: ostrzeżenia z mapy odpowiadają temu, co jest zaznaczone (rzut albo cios).
        const rzut = wybranoRzut(w.wiersze) ? "rzut" : "cios";
        for (const p of form.querySelectorAll("[data-uwaga-rzutu]")) p.hidden = p.dataset.uwagaRzutu !== rzut || !p.textContent;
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
      // Klik w dowolne miejsce wiersza działa jak klik w pole wyboru (oprócz pól do wpisywania).
      form.querySelector("table.zrodla")?.addEventListener("click", ev => {
        if (ev.target.closest("input, select, textarea, button, a, label")) return;
        ev.target.closest("[data-wiersz]")?.querySelector("input[type=checkbox]")?.click();
      });
      form.addEventListener("input", odswiez);
      form.addEventListener("change", odswiez);
      odswiez();
      for (const pole of form.querySelectorAll("[data-strzalki]")) zeStrzalkami(pole);
      // Zmiana Wzmocnień przelicza Trudność (gracz może ją potem jeszcze poprawić ręcznie).
      form.querySelector("[name=wzmocnienia]")?.addEventListener("input", ev => {
        const pole = form.querySelector("[name=trudnosc]");
        if (pole) pole.value = trudnoscZaklecia(wzmocnienia, Number(ev.target.value) || 0);
      });
    }
  }));
}

/** Wynik „bez okna” (Shift+klik): wszystkie źródła jak są. */
export function bezOkna(wiersze, trudnosc = 0, wzmocnienia = null) {
  const w = rozstrzygnijZamiany(jedenZGrupy(wiersze).map(x => ({ ...x, aktywne: x.aktywne !== false, nazwa: game.i18n.localize(x.etykieta) })));
  return { wiersze: w, trudnosc, wsparcie: 0, kosci: sumaPuli(w), spor: null, wzmocnienia: wzmocnienia?.wartosc ?? null, ciagly: "" };
}
