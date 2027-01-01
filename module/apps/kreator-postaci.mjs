/**
 * Kreator postaci: prowadzi krok po kroku przez tworzenie (kolejność z podręcznika) i na bieżąco liczy PD.
 * Każdy wybór zapisuje się od razu na karcie, więc kreator można zamknąć i wrócić do niego później.
 * Przekroczone limity tylko ostrzegają. Sumy i uwagi liczy rules/tworzenie.mjs.
 */
import { SYSTEM_ID, ATRYBUTY, UMIEJETNOSCI, RODZAJE_CECH } from "../config.mjs";
import { kosztArchetypu, kosztAtrybutu, kosztUmiejetnosci, poziomyStartowe, grupaCechy, zmianyKosztu, pdZaPowtorzona } from "../rules/rozwoj.mjs";
import { sumyAtutow, sumaNegatywnych, TRYBY_LIMITU, uwagiTworzenia, niewydanePd, dopiszNiewydane, brakiPoziomow } from "../rules/tworzenie.mjs";
import { znaneDoWymagan, sprawdzaczWymagan, opisBrakuPoziomu, odnosnikiWymagan } from "../postac/wymagania.mjs";
import { archetypyPostaci, listaWyboru, listaPoczatku, dodajZListy, opisUmiejetnosci, zapytajOPoczatekStanu, dokonczWyborPlemienia, dokonczDarmowe, bezRzeczyStanu,
  powtorzoneNaPostaci, rozpakowanyZestaw, rozstrzygnijPowtorzonaStartowa } from "../postac/rozwoj.mjs";
import { czekajaceWybory, znacznikPoczatku } from "../rules/plemie.mjs";
import { czekajaceDarmowe } from "../rules/darmowe.mjs";
import { ukryjWarianty, wariantyPustego, kosztGrupy, czyPusty } from "../rules/warianty.mjs";
import { zakupy, parsujCene, formatCeny } from "../rules/zakupy.mjs";
import { sztukiZestawu, zestawRzeczy } from "../rules/miejsca.mjs";

const { HandlebarsApplicationMixin, DocumentSheetV2 } = foundry.applications.api;
const T = `systems/${SYSTEM_ID}/templates/kreator`;
const L = k => game.i18n.localize(k);
const F = (k, d) => game.i18n.format(k, d);

const KROKI = ["punkty", "plemie", "stan", "typ", "atuty", "atrybuty", "ekwipunek", "koniec"];

/** Grupy listy w kroku „Ekwipunek”: kompendium, typy przedmiotów i (broń) kategoria. */
const GRUPY_EKWIPUNKU = {
  lekka: { pack: "bron", typy: ["bron"], kategoria: "lekka" },
  ciezka: { pack: "bron", typy: ["bron"], kategoria: "ciezka" },
  dystansowa: { pack: "bron", typy: ["bron"], kategoria: "dystansowa" },
  pancerze: { pack: "pancerze", typy: ["pancerz", "tarcza"] },
  przedmioty: { pack: "przedmioty", typy: ["przedmiot"] },
  // Rzeczy bez ceny (niezwykła broń, artefakty, insygnia, wierzchowce): tylko za zgodą MG. Bez broni naturalnej z mutacji.
  bezCeny: { pack: ["bron", "pancerze", "przedmioty"], typy: ["bron", "pancerz", "tarcza", "przedmiot"], bezCeny: true }
};

/** Limity atutów w kroku „Punkty”: końcówki pól `limit…` i `tryb…` (rules/tworzenie.mjs). */
const LIMITY_ATUTOW = ["Cech", "Zdolnosci", "Atutow", "Negatywnych"];

/** Grupy kroku „Atuty” i rodzaj, z którym powstaje własny atut. */
const GRUPY_ATUTOW = { cechy: "pozytywna", zdolnosci: "bojowa", negatywne: "negatywna" };

export class KreatorPostaci extends HandlebarsApplicationMixin(DocumentSheetV2) {
  static DEFAULT_OPTIONS = {
    classes: ["eleora", "themed", "theme-light", "arkusz-postaci", "kreator-postaci"],
    position: { width: 960, height: 720 },
    window: { resizable: true, icon: "fa-solid fa-hat-wizard" },
    sheetConfig: false, ownershipConfig: false, canImport: false,
    form: { submitOnChange: true },
    actions: {
      krok: KreatorPostaci.#zmienKrok,
      opis: KreatorPostaci.#opis,
      wybierz: KreatorPostaci.#wybierz,
      poczatekStanu: KreatorPostaci.#poczatekStanu,
      wyborPlemienia: KreatorPostaci.#wyborPlemienia,
      wyborDarmowych: KreatorPostaci.#wyborDarmowych,
      powtorzona: KreatorPostaci.#powtorzona,
      dodajRzecz: KreatorPostaci.#dodajRzecz,
      dodajAtut: KreatorPostaci.#dodajAtut,
      wlasnyAtut: KreatorPostaci.#wlasnyAtut,
      usun: KreatorPostaci.#usun,
      poziom: KreatorPostaci.#poziom,
      zakoncz: KreatorPostaci.#zakoncz,
      wznow: KreatorPostaci.#wznow
    }
  };

  static PARTS = {
    kroki: { template: `${T}/kroki.hbs` },
    tresc: { template: `${T}/tresc.hbs`, scrollable: [""] },
    budzet: { template: `${T}/budzet.hbs`, scrollable: [""] },
    stopka: { template: `${T}/stopka.hbs` }
  };

  #krok = KROKI[0];

  /** Listy z kompendiów (krok → lista), wczytywane od nowa po każdej zmianie kroku. */
  #listy = {};

  /** Stan nawigacji z ostatniego rysowania (zob. _configureRenderOptions). */
  #nawigacja = null;

  /** Otwarte sekcje <details data-id>, zachowane między odświeżeniami. */
  #otwarte = new Set();

  /** Pole „Niewydane PD przepadają”; null = jeszcze nieruszone (domyślnie tak, gdy postać nie zdobyła PD na sesjach). */
  #przepadaja = null;

  /** Przełącznik „Ukryj niedostępne” w kroku „Atuty”; trwa do zamknięcia okna. */
  #ukryjNiedostepne = false;

  /** Zmiany idą po kolei: szybkie kliknięcia nie czytają poziomu sprzed poprzedniego zapisu. */
  #kolejka = Promise.resolve();

  /** Otwórz kreator postaci (jeden na postać). */
  static otworz(aktor) {
    const otwarty = Object.values(aktor.apps).find(a => a instanceof KreatorPostaci);
    return (otwarty ?? new KreatorPostaci({ document: aktor })).render({ force: true });
  }

  get title() {
    return F("EL.Kreator.tytul", { nazwa: this.document.name });
  }

  #poKolei(praca) {
    this.#kolejka = this.#kolejka.then(() => this.isEditable ? praca() : null)
      .catch(e => { console.error(`${SYSTEM_ID} | kreator postaci`, e); ui.notifications.error(L("EL.Kreator.blad")); });
    return this.#kolejka;
  }

  /** Lista kroku. Krok może się zmienić w trakcie wczytywania, dlatego każda lista ma własny klucz. */
  async #lista(krok, wczytaj) {
    const listy = this.#listy;
    return listy[krok] ??= await wczytaj();
  }

  /* ---------- Kontekst ---------- */

  async _prepareContext(options) {
    const ctx = await super._prepareContext(options);
    const numer = KROKI.indexOf(this.#krok);
    Object.assign(ctx, {
      s: this.document.system, aktor: this.document, edytowalny: this.isEditable,
      portretDoZmiany: this.isEditable && game.user.can("FILES_BROWSE"),
      krok: this.#krok,
      kroki: KROKI.map((klucz, i) => ({ klucz, numer: i + 1, nazwa: L(`EL.Kreator.krok.${klucz}`), aktywny: klucz === this.#krok })),
      opisKroku: L(`EL.Kreator.opis.${this.#krok}`),
      poprzedni: KROKI[numer - 1], nastepny: KROKI[numer + 1],
      budzet: this.#budzet()
    });
    return Object.assign(ctx, await this.#kontekstKroku());
  }

  #kontekstKroku() {
    switch (this.#krok) {
      case "plemie": case "stan": return this.#poczatek(this.#krok);
      case "typ": return this.#typy();
      case "atuty": return this.#atuty();
      case "atrybuty": return { atrybuty: this.#atrybuty() };
      case "ekwipunek": return this.#ekwipunek();
      case "koniec": return this.#koniec();
      case "punkty": return this.#limity();
      default: return {};
    }
  }

  /** Limity atutów w kroku „Punkty”: liczba i to, co ona liczy (PD, sztuki albo bez limitu). */
  #limity() {
    const t = this.document.system.tworzenie;
    return {
      opcjeTrybu: Object.fromEntries(TRYBY_LIMITU.map(k => [k, L(`EL.Kreator.tryb.${k}`)])),
      limityAtutow: LIMITY_ATUTOW.map(k => ({ etykieta: `EL.Kreator.limit${k}`, pole: `limit${k}`, limit: t[`limit${k}`],
        poleTrybu: `tryb${k}`, tryb: t[`tryb${k}`], bezLimitu: t[`tryb${k}`] === "brak" }))
    };
  }

  /** Napis w podsumowaniu: „30 / 50”, „2 / 3 szt.” albo „30 (bez limitu)”. */
  #sumaZLimitem({ suma, sztuk, limit, tryb }) {
    if (tryb === "pd") return `${suma} / ${limit}`;
    return F(`EL.Kreator.zTrybem.${tryb}`, { suma, sztuk, limit });
  }

  /** PD w podziale jak na karcie z Roll20 (skąd się wzięły) i wydatki według grup, atuty z limitami. */
  #budzet() {
    const { pd, tworzenie } = this.document.system;
    const grupa = klucz => ({ nazwa: L(`EL.PD.grupa.${klucz}`), suma: pd.koszty.find(g => g.klucz === klucz)?.razem ?? 0 });
    const negatywne = sumaNegatywnych(pd, tworzenie);
    return {
      zrodla: [["start", pd.start], ["negatywne", pd.negatywne], ...(pd.powtorzone ? [["powtorzone", pd.powtorzone]] : []),
        ["bonus", pd.bonus], ["zdobyte", pd.zdobyte]]
        .map(([k, ile]) => ({ nazwa: L(`EL.Kreator.zrodlo.${k}`), ile })),
      negatywne: negatywne.przekroczony ? (negatywne.tryb === "sztuki"
        ? F("EL.Kreator.uwaga.limitSztuk", { grupa: L("EL.Kreator.suma.negatywne"), suma: negatywne.sztuk, limit: negatywne.limit })
        : F("EL.Kreator.uwaga.przepada", { suma: negatywne.suma, limit: negatywne.limit, ile: negatywne.przepada })) : "",
      wydatki: [
        ...["stan", "archetypy", "typy"].map(grupa),
        ...sumyAtutow(pd.koszty, tworzenie).map(x => ({
          nazwa: L(`EL.Kreator.suma.${x.klucz}`), suma: this.#sumaZLimitem(x), przekroczony: x.przekroczony, wspolny: x.klucz === "atuty"
        })),
        ...["atrybuty", "umiejetnosci"].map(grupa),
        ...(pd.poprawki || pd.korekty ? [{ nazwa: L("EL.PD.poprawki"), suma: pd.poprawki + pd.korekty }] : [])
      ],
      dostepne: pd.max, wydane: pd.wydane, zostalo: pd.wartosc, brakuje: pd.wartosc < 0
    };
  }

  #posiadane(typ) {
    return this.document.items.filter(i => i.type === typ);
  }

  /** Czego gracz nie wybrał jeszcze od tego stanu albo atutu: „Specjalizacja w Broni, zaklęcia (2)”; pusty tekst = wszystko jest. */
  #doDokonczenia(item) {
    return this.#opisDarmowych(czekajaceDarmowe(item, this.document.items));
  }

  #opisDarmowych({ atuty, zaklecia }) {
    return [...atuty, ...(zaklecia ? [F("EL.Kreator.zakleciaDoWyboru", { ile: zaklecia })] : [])].join(", ");
  }

  async #poczatek(typ) {
    const lista = await this.#lista(typ, () => listaPoczatku(typ));
    const wybrany = this.#posiadane(typ)[0] ?? null;
    return {
      poczatek: typ, wybrany, zKosztem: typ === "stan", pustaLista: !lista.length,
      doWyboruZeStanu: typ === "stan" && this.isEditable && wybrany?.system.wyborPoziom > 0,
      doWyboruDarmowych: typ === "stan" && this.isEditable && wybrany ? this.#doDokonczenia(wybrany) : "",
      doWyboruZPlemienia: typ === "plemie" && this.isEditable && !!wybrany && czekajaceWybory(wybrany, this.document.items).length > 0,
      // Zasada domowa (ustawienie świata): plemię i stan dają tę samą umiejętność (odpowiedzi graczy, gracze 13).
      powtorzone: this.isEditable ? powtorzoneNaPostaci(this.document).map(w => ({
        umiejetnosc: w.umiejetnosc,
        tekst: F("EL.Kreator.powtorzone.opis", { nazwa: L(UMIEJETNOSCI[w.umiejetnosc]?.etykieta ?? w.umiejetnosc), wyzszy: w.wyzszy, poziom: w.poziom }),
        opcje: [
          ...w.opcje.map(k => ({ wartosc: k, nazwa: F("EL.Kreator.powtorzone.umiejetnosc", { nazwa: L(UMIEJETNOSCI[k].etykieta), poziom: w.poziom }) })),
          { wartosc: "", nazwa: F("EL.Kreator.powtorzone.pd", { pd: pdZaPowtorzona(w.poziom) }) }
        ]
      })) : [],
      odPoczatkuNaglowek: typ === "stan" ? "EL.Kreator.odStanu" : "EL.Kreator.odPlemienia",
      // Od stanu tylko atuty: jego ekwipunek jest w kroku „Ekwipunek”.
      odPlemienia: wybrany
        ? this.document.items.filter(i => znacznikPoczatku(i)?.zrodlo === wybrany.id && (typ === "plemie" || i.type === "cecha")).map(i => ({ id: i.id, nazwa: i.name, img: i.img, doZmiany: this.isEditable && !!znacznikPoczatku(i).wybor })) : [],
      lista: lista.filter(x => x.nazwa !== wybrany?.name).map(x => ({ ...x, daje: this.#coDaje(x.system) })),
      opisWybranego: wybrany ? await foundry.applications.ux.TextEditor.implementation.enrichHTML(wybrany.system.opis, { relativeTo: wybrany }) : ""
    };
  }

  /** Krótko, co daje plemię albo stan: umiejętności startowe, przedmioty plemienia, rzeczy do wyboru, limit zakupów. */
  #coDaje({ umiejetnosci = [], wyborPoziom = 0, limitGryfow = 0, ekwipunek = [], atuty = [], wybory = [], wyborEkwipunku = [], recepturyPoziom = 0, koszt }) {
    const doWyboru = [...wybory, ...wyborEkwipunku.filter(w => !w.gdy)].map(w => w.nazwa).join(", ");
    return [
      opisUmiejetnosci(umiejetnosci), atuty.filter(Boolean).join(", "),
      koszt === undefined ? ekwipunek.join(", ") : "", // koszt ma tylko stan, a jego ekwipunek pokazuje osobne okno
      recepturyPoziom ? F("EL.Kreator.daje.receptury", { poziom: recepturyPoziom }) : "",
      doWyboru ? F("EL.Kreator.daje.doWyboru", { lista: doWyboru }) : "",
      wyborPoziom ? F("EL.Kreator.daje.wybor", { poziom: wyborPoziom }) : "",
      limitGryfow ? F("EL.Kreator.daje.zakupy", { gryfy: limitGryfow }) : ""
    ].filter(Boolean).join(" · ");
  }

  async #typy() {
    const lista = await this.#lista("typ", () => listaWyboru("archetypy", "typ", ["archetyp"]));
    const posiadane = archetypyPostaci(this.document).map(w => ({ ...w, nazwa: w.typ?.system.archetyp || w.archetyp?.name || "" }));
    const nastepnyKoszt = kosztArchetypu(posiadane.length);
    const grupy = new Map();
    for (const x of lista) {
      const archetyp = x.system.archetyp || "";
      if (!grupy.has(archetyp)) grupy.set(archetyp, []);
      grupy.get(archetyp).push(x);
    }
    const porownaj = (a, b) => a.localeCompare(b, "pl");
    return {
      pustaLista: !lista.length,
      wybrane: posiadane.map(w => ({ id: (w.typ ?? w.archetyp).id, nazwa: w.typ?.name ?? L("EL.Kreator.brakTypu"), archetyp: w.nazwa })),
      grupy: [...grupy].sort(([a], [b]) => porownaj(a, b)).map(([archetyp, lista]) => {
        const moj = posiadane.find(w => w.nazwa === archetyp);
        const przycisk = moj?.typ ? L("EL.Kreator.zamien")
          : moj || !posiadane.length ? L("EL.Rozwoj.wybierz.ok") : F("EL.Kreator.dodajZa", { koszt: nastepnyKoszt });
        return {
          archetyp, przycisk,
          lista: lista.filter(x => x.nazwa !== moj?.typ?.name).sort((a, b) => porownaj(a.nazwa, b.nazwa))
        };
      }).filter(g => g.lista.length)
    };
  }

  async #atuty() {
    const lista = await this.#lista("atuty", () => listaWyboru("atuty", "cecha", ["rodzaj", "koszt", "wymagania", "warianty"]));
    // Niespełnione wymagania: czerwona ikona z podpowiedzią, bez blokady (rules/wymagania.mjs).
    const niespelnione = await sprawdzaczWymagan(this.document);
    const odnosniki = await odnosnikiWymagan();
    const opisz = (system, reszta) => ({
      ...reszta, koszt: Math.abs(system.koszt ?? 0), wymagania: odnosniki(system.wymagania), rodzaj: L(RODZAJE_CECH[system.rodzaj] ?? RODZAJE_CECH.pozytywna),
      niespelnione: system.wymagania ? niespelnione(system.wymagania) : ""
    });
    // Cechy od plemienia i stanu nic nie kosztują i są w krokach „Plemię” i „Stan”. Na liście do dodania też ich nie ma.
    const cechy = this.#posiadane("cecha").filter(i => i.system.rodzaj !== "akcja");
    const odPoczatku = i => ["plemie", "stan"].includes(this.document.items.get(znacznikPoczatku(i)?.zrodlo)?.type);
    // Wyjątek: Rzemiosło: Skryba od stanu, gdy brakuje atutu, który daje. Inaczej nie byłoby gdzie dokończyć wyboru.
    const posiadane = cechy.filter(i => !odPoczatku(i) || this.#doDokonczenia(i));
    const odAtutu = id => this.document.items.filter(i => znacznikPoczatku(i)?.zrodlo === id).map(i => i.name).join(", ");
    const nazwy = new Set(cechy.map(i => i.name));
    // Atut z dopiskiem w nazwie („Mentor (Siła)”) poznajemy po wpisie kompendium, z którego powstał.
    const zrodla = new Set(cechy.map(i => i._stats?.compendiumSource).filter(Boolean));
    // Pusty atut zamiast swoich wariantów (rules/warianty.mjs); jego koszt to zakres kosztów wariantów.
    const wolne = ukryjWarianty(lista).filter(x => x.system.rodzaj !== "akcja" && !nazwy.has(x.nazwa) && !zrodla.has(x.uuid))
      .map(x => czyPusty(x) ? { ...x, kosztTekst: kosztGrupy(wariantyPustego(lista, x)) } : x);
    const porownaj = (a, b) => a.nazwa.localeCompare(b.nazwa, "pl");
    return {
      ukryjNiedostepne: this.#ukryjNiedostepne,
      grupyAtutow: Object.keys(GRUPY_ATUTOW).map(klucz => ({
        klucz, nazwa: L(`EL.Kreator.atuty.${klucz}`), negatywne: klucz === "negatywne",
        posiadane: posiadane.filter(i => grupaCechy(i.system.rodzaj) === klucz)
          .map(i => opisz(i.system, { id: i.id, nazwa: i.name, img: i.img, daje: odAtutu(i.id), doDokonczenia: this.isEditable ? this.#doDokonczenia(i) : "" })).sort(porownaj),
        lista: wolne.filter(x => grupaCechy(x.system.rodzaj) === klucz).map(x => opisz(x.system, x))
          .filter(x => !this.#ukryjNiedostepne || !x.niespelnione).sort(porownaj)
      }))
    };
  }

  #atrybuty() {
    const s = this.document.system;
    const startowe = poziomyStartowe(this.document.items);
    // Czerwony wiersz: atrybut ponad limit albo bez umiejętności do swojego poziomu, umiejętność ponad 2 × atrybut.
    const braki = brakiPoziomow({ atrybuty: s.atrybuty, umiejetnosci: s.umiejetnosci, definicje: UMIEJETNOSCI, maxAtrybut: s.tworzenie.maxAtrybut });
    const powod = lista => lista.map(opisBrakuPoziomu).join(" ");
    // Atuty zmieniające koszt rozwoju (Delikatny, Łabędziej Krwi, Stary).
    const zmiany = zmianyKosztu(s.atuty ?? []);
    return Object.entries(ATRYBUTY).map(([klucz, def]) => {
      const { wartosc } = s.atrybuty[klucz];
      const z = zmiany.atrybuty[klucz], start = startowe[klucz] ?? 1;
      return {
        klucz, nazwa: L(def.etykieta), poziom: wartosc, start: start > 1 ? start : 0, minimum: wartosc <= start, ponad: braki.atrybuty[klucz].length > 0, powod: powod(braki.atrybuty[klucz]),
        koszt: kosztAtrybutu(klucz, wartosc + 1, z) - kosztAtrybutu(klucz, wartosc, z),
        umiejetnosci: Object.entries(UMIEJETNOSCI).filter(([, u]) => u.atrybut === klucz).map(([k, u]) => {
          const { poziom } = s.umiejetnosci[k], start = startowe[k] ?? 0;
          return {
            klucz: k, nazwa: L(u.etykieta), poziom, start, minimum: poziom <= start, ponad: braki.umiejetnosci[k].length > 0, powod: powod(braki.umiejetnosci[k]),
            koszt: kosztUmiejetnosci(poziom + 1, start, { nowa: zmiany.nowaUmiejetnosc }) - kosztUmiejetnosci(poziom, start, { nowa: zmiany.nowaUmiejetnosc })
          };
        })
      };
    });
  }

  /** Rzeczy postaci z cenami, wydana suma z limitem stanu i lista rzeczy do dodania (bez ceny w osobnej grupie, za zgodą MG). */
  async #ekwipunek() {
    const listy = await this.#lista("ekwipunek", async () => Object.fromEntries(await Promise.all(
      Object.entries(GRUPY_EKWIPUNKU).map(async ([klucz, { pack, typy, kategoria, bezCeny = false }]) => {
        const paczki = [pack].flat();
        // Jeden typ może leżeć w kilku kompendiach; przedmiot świata przychodzi z każdego wywołania, więc liczy się raz.
        const wszystkie = (await Promise.all(paczki.flatMap(p => typy.map(t => listaWyboru(p, t, ["cena", "kategoria", "naturalna", "bezBroni"]))))).flat();
        const lista = [...new Map(wszystkie.map(x => [x.uuid, x])).values()];
        const pasuje = x => bezCeny ? parsujCene(x.system.cena) === 0 && !x.system.naturalna && !x.system.bezBroni
          : parsujCene(x.system.cena) !== 0 && (!kategoria || x.system.kategoria === kategoria);
        return [klucz, lista.filter(pasuje)
          .map(x => ({ ...x, cena: bezCeny ? L("EL.Kreator.bezCeny") : x.system.cena })).sort((a, b) => a.nazwa.localeCompare(b.nazwa, "pl"))];
      }))));
    const { suma, limit, przekroczony, pozycje } = zakupy(this.document.items);
    return {
      zakupyPostaci: {
        suma: formatCeny(suma), limit: limit === null ? "" : formatCeny(limit), przekroczony,
        pozycje: pozycje.map(p => ({ ...p, koszt: formatCeny(p.koszt) })).sort((a, b) => a.nazwa.localeCompare(b.nazwa, "pl"))
      },
      pustaLista: !Object.values(listy).some(l => l.length),
      grupyEkwipunku: Object.entries(listy).filter(([, l]) => l.length).map(([klucz, lista]) => ({
        klucz, nazwa: L(`EL.Kreator.ekwipunek.${klucz}`), lista, wskazowka: GRUPY_EKWIPUNKU[klucz].bezCeny ? L("EL.Kreator.bezCenyWskazowka") : ""
      }))
    };
  }

  async #koniec() {
    const s = this.document.system;
    const opisy = {
      brak: u => L(`EL.Kreator.uwaga.brak.${u.typ}`),
      wybor: u => F("EL.Kreator.uwaga.wybor", u),
      wyborPlemienia: u => F("EL.Kreator.uwaga.wyborPlemienia", u),
      darmowe: u => F(`EL.Kreator.uwaga.darmowe.${u.typ}`, { nazwa: u.nazwa, lista: this.#opisDarmowych(u) }),
      zakupy: u => F("EL.Kreator.uwaga.zakupy", { suma: formatCeny(u.suma), limit: formatCeny(u.limit) }),
      pd: u => F("EL.Kreator.uwaga.pd", u),
      limit: u => F("EL.Kreator.uwaga.limit", { ...u, grupa: L(`EL.Kreator.suma.${u.grupa}`) }),
      limitSztuk: u => F("EL.Kreator.uwaga.limitSztuk", { ...u, grupa: L(`EL.Kreator.suma.${u.grupa}`) }),
      przepada: u => F("EL.Kreator.uwaga.przepada", u),
      atrybut: u => F("EL.Kreator.uwaga.atrybut", { ...u, nazwa: L(ATRYBUTY[u.atrybut].etykieta) }),
      podniesienie: u => F("EL.Kreator.uwaga.podniesienie", { ...u, nazwa: L(ATRYBUTY[u.atrybut].etykieta) }),
      umiejetnosc: u => F("EL.Kreator.uwaga.umiejetnosc", { ...u, nazwa: L(UMIEJETNOSCI[u.umiejetnosc].etykieta) }),
      typ: u => F("EL.Kreator.uwaga.typ", u),
      archetypy: u => F("EL.Kreator.uwaga.archetypy", u),
      wymagania: u => F("EL.Kreator.uwaga.wymagania", u)
    };
    const niewydane = niewydanePd(s.pd);
    return {
      zakonczone: s.tworzenie.zakonczone,
      uwagi: uwagiTworzenia({
        pd: s.pd, limity: s.tworzenie, atrybuty: s.atrybuty, umiejetnosci: s.umiejetnosci, definicje: UMIEJETNOSCI, przedmioty: this.document.items,
        znane: await znaneDoWymagan().catch(() => null)
      }).map(u => opisy[u.klucz](u)),
      niewydane, przepadaja: this.#przepadajaPd,
      niewydaneOpis: F("EL.Kreator.niewydane", { ile: niewydane })
    };
  }

  get #przepadajaPd() {
    return this.#przepadaja ?? this.document.system.pd.zdobyte <= 0;
  }

  /* ---------- Okno ---------- */

  /** Co pokazują pasek kroków i stopka: zależą tylko od kroku i zakończenia tworzenia. */
  get #stanNawigacji() {
    return `${this.#krok}|${this.document.system.tworzenie.zakonczone}`;
  }

  /**
   * Zapis pola odświeża okno w chwili, gdy gracz wciska już „Dalej”. Podmieniony przycisk nie dostałby kliknięcia,
   * więc pasek kroków i stopkę rysujemy tylko wtedy, gdy mają się zmienić.
   */
  _configureRenderOptions(options) {
    super._configureRenderOptions(options);
    if (this.rendered && this.#nawigacja === this.#stanNawigacji) options.parts = options.parts.filter(p => p !== "kroki" && p !== "stopka");
  }

  async _onRender(ctx, options) {
    await super._onRender(ctx, options);
    if (options.parts.includes("stopka")) this.#nawigacja = `${ctx.krok}|${ctx.s.tworzenie.zakonczone}`;
    for (const d of this.element.querySelectorAll("details[data-id]")) {
      d.open = this.#otwarte.has(d.dataset.id);
      d.addEventListener("toggle", () => { d.open ? this.#otwarte.add(d.dataset.id) : this.#otwarte.delete(d.dataset.id); });
    }
    // Wyczyszczone pole znaczy 0. Bez tego schemat wstawiłby po cichu wartość z zasad.
    for (const el of this.element.querySelectorAll(".pola-punktow input")) {
      el.addEventListener("change", () => { if (el.value === "") el.value = "0"; });
    }
    // Postać musi mieć imię: puste pole wraca do poprzedniego.
    const imie = this.element.querySelector("input[name=name]");
    imie?.addEventListener("change", () => { if (!imie.value.trim()) imie.value = this.document.name; });
    // Wybór przy powtórzonej umiejętności zapisuje dopiero przycisk, nie formularz postaci.
    for (const el of this.element.querySelectorAll("select[data-powtorzona]")) el.addEventListener("change", ev => ev.stopPropagation());
    // Te pola należą do okna, nie do postaci.
    this.element.querySelector(".ukryj-niedostepne input")?.addEventListener("change", ev => {
      ev.stopPropagation();
      this.#ukryjNiedostepne = ev.target.checked;
      this.render({ parts: ["tresc"] });
    });
    this.element.querySelector(".przepadaja")?.addEventListener("change", ev => {
      ev.stopPropagation();
      this.#przepadaja = ev.target.checked;
    });
  }

  /* ---------- Akcje ---------- */

  static async #zmienKrok(ev, el) {
    if (!KROKI.includes(el.dataset.krok)) return;
    this.#krok = el.dataset.krok;
    this.#listy = {};
    await this.render();
    const tresc = this.element?.querySelector(".kreator-tresc");
    if (tresc) tresc.scrollTop = 0;
  }

  /** Klik w nazwę: opis przedmiotu z listy (uuid) albo z karty (id). */
  static async #opis(ev, el) {
    const item = el.dataset.uuid ? await fromUuid(el.dataset.uuid) : this.document.items.get(el.dataset.itemId);
    item?.sheet.render(true);
  }

  /** Plemię, stan albo typ z listy; drugi klik w ten sam niczego nie dodaje. */
  static #wybierz(ev, el) {
    return this.#poKolei(async () => {
      const item = await fromUuid(el.dataset.uuid);
      if (!item || this.#posiadane(item.type).some(i => i.name === item.name && i.system.archetyp === item.system.archetyp)) return;
      await dodajZListy(this.document, el.dataset.uuid);
    });
  }

  /** Jeszcze raz okno z tym, co daje stan. */
  static #poczatekStanu() {
    const stan = this.#posiadane("stan")[0];
    if (!this.isEditable || !stan) return;
    return zapytajOPoczatekStanu(this.document, stan, bezRzeczyStanu(this.document, [stan]));
  }

  /** Jeszcze raz pytania o to, co gracz wybiera w plemieniu. */
  static #wyborPlemienia() {
    const plemie = this.#posiadane("plemie")[0];
    if (this.isEditable && plemie) return dokonczWyborPlemienia(this.document, plemie);
  }

  /** Jeszcze raz pytania o darmowe atuty i zaklęcia od stanu albo atutu. */
  static #wyborDarmowych(ev, el) {
    const item = this.document.items.get(el.dataset.itemId);
    if (this.isEditable && item) return dokonczDarmowe(this.document, item);
  }

  /** Zasada domowa: zamiast powtórzonej umiejętności startowej inna umiejętność albo PD (wybór z listy obok przycisku). */
  static #powtorzona(ev, el) {
    if (!this.isEditable) return;
    const zamiast = el.dataset.umiejetnosc;
    const umiejetnosc = this.element.querySelector(`select[data-powtorzona="${zamiast}"]`)?.value ?? "";
    return this.#poKolei(() => rozstrzygnijPowtorzonaStartowa(this.document, { zamiast, umiejetnosc }));
  }

  /** Rzecz z listy. Następna sztuka kupionego przedmiotu zwiększa ilość; rzecz od stanu albo plemienia zostaje osobno. */
  static #dodajRzecz(ev, el) {
    return this.#poKolei(async () => {
      const item = await fromUuid(el.dataset.uuid);
      if (!item) return;
      const ten = item.type === "przedmiot"
        && this.document.items.find(i => i.type === "przedmiot" && i.name === item.name && i.system.cena === item.system.cena && !znacznikPoczatku(i) && !zestawRzeczy(i));
      const dane = game.items.fromCompendium(item);
      // Zestaw Podróżny rozkłada się od razu; w zakupach zostaje jedną pozycją z ceną zestawu.
      const zestaw = await rozpakowanyZestaw(dane);
      if (zestaw) await this.document.createEmbeddedDocuments("Item", zestaw);
      else if (ten) await ten.update({ "system.ilosc": ten.system.ilosc + 1 });
      else await this.document.createEmbeddedDocuments("Item", [dane]);
    });
  }

  /**
   * Atut z listy; drugi klik w ten sam atut niczego nie dodaje. Pusty atut można dodać znowu, bo daje kolejny wariant
   * (rules/warianty.mjs); atut z dopiskiem w nazwie poznajemy po wpisie kompendium.
   */
  static #dodajAtut(ev, el) {
    return this.#poKolei(async () => {
      const item = await fromUuid(el.dataset.uuid);
      if (!item || this.#posiadane("cecha").some(i => i.name === item.name || i._stats?.compendiumSource === item.uuid)) return;
      await this.document.createEmbeddedDocuments("Item", [game.items.fromCompendium(item)]);
    });
  }

  static #wlasnyAtut(ev, el) {
    return this.#poKolei(async () => {
      const [item] = await this.document.createEmbeddedDocuments("Item", [{
        name: L("EL.Kreator.nowyAtut"), type: "cecha", system: { rodzaj: GRUPY_ATUTOW[el.dataset.grupa] }
      }]);
      item?.sheet.render(true);
    });
  }

  /** Usuń przedmiot z karty. Typ znika razem ze swoim archetypem, bo archetyp bez typu dalej liczyłby się do kosztu. */
  static #usun(ev, el) {
    return this.#poKolei(async () => {
      const item = this.document.items.get(el.dataset.itemId);
      if (!item) return;
      const ids = [item.id];
      // Zestaw to jedna pozycja zakupów, więc znika w całości; dokupiona sztuka rzeczy z zestawu znika sama.
      const zestaw = el.dataset.zestaw;
      if (zestaw) ids.push(...this.document.items.filter(i => i !== item && zestawRzeczy(i)?.id === zestaw).map(i => i.id));
      else if (zestawRzeczy(item)) return item.update({ "system.ilosc": sztukiZestawu(item) });
      if (item.type === "typ") {
        const archetyp = archetypyPostaci(this.document).find(w => w.typ === item)?.archetyp;
        if (archetyp) ids.push(archetyp.id);
      }
      await this.document.deleteEmbeddedDocuments("Item", ids);
    });
  }

  /** Plus i minus przy atrybucie i umiejętności, nie niżej niż poziom startowy (atrybut bez niego: 1). */
  static #poziom(ev, el) {
    const { atrybut, umiejetnosc } = el.dataset;
    const zmiana = Number(el.dataset.zmiana);
    return this.#poKolei(() => {
      const zrodlo = this.document._source.system;
      const teraz = atrybut ? zrodlo.atrybuty[atrybut].wartosc : zrodlo.umiejetnosci[umiejetnosc].poziom;
      const minimum = poziomyStartowe(this.document.items)[atrybut || umiejetnosc] ?? (atrybut ? 1 : 0);
      if (zmiana < 0 && teraz <= minimum) return;
      const pole = atrybut ? `system.atrybuty.${atrybut}.wartosc` : `system.umiejetnosci.${umiejetnosc}.poziom`;
      return this.document.update({ [pole]: teraz + zmiana });
    });
  }

  static #zakoncz() {
    return this.#poKolei(async () => {
      const { pd, tworzenie } = this.document.system;
      if (tworzenie.zakonczone) return; // drugi klik nie może zabrać PD ponownie
      const zmiany = { "system.tworzenie.zakonczone": true };
      if (this.#przepadajaPd) {
        const rozchody = foundry.utils.deepClone(this.document._source.system.pd.rozchody);
        zmiany["system.pd.rozchody"] = dopiszNiewydane(rozchody, L("EL.Kreator.wpisNiewydane"), niewydanePd(pd));
      }
      await this.document.update(zmiany);
      await this.close();
      this.document.sheet.render(true);
    });
  }

  /** Powrót do tworzenia. Przepadłe PD wracają, dopóki postać nie zdobyła niczego na sesjach. */
  static #wznow() {
    return this.#poKolei(() => {
      const zmiany = { "system.tworzenie.zakonczone": false };
      if (this.document.system.pd.zdobyte <= 0) {
        zmiany["system.pd.rozchody"] = this.document._source.system.pd.rozchody.filter(r => r.nazwa !== L("EL.Kreator.wpisNiewydane"));
      }
      return this.document.update(zmiany);
    });
  }
}
