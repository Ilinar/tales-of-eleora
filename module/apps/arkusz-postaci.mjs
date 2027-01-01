/**
 * Karta postaci wg układu z Roll20: zakładki Wszystko / Postać / Bitwa / Archetyp / Ekwipunek / Doświadczenie
 * i nasza zakładka Ustawienia.
 * Każda zakładka to osobna część (PART); „Wszystko” pokazuje wszystkie naraz.
 */
import {
  SYSTEM_ID, ATRYBUTY, UMIEJETNOSCI, STANY, MODYFIKATORY_DOMYSLNE, SPOSOBY_ZDROWIA, TYPY_OBRAZEN, RODZAJE_CECH,
  UMIEJETNOSCI_MAGII, IKONY_PRZEDMIOTOW, RODZAJE_RECEPTUR
} from "../config.mjs";
import { maSytuacje } from "../rules/atuty.mjs";
import { dodajBrawure, wydajZasob } from "../rules/heroizm.mjs";
import { zapamietajEdytory, przywrocEdytory, przewijajDoEdytora, zapiszOpis } from "./edytor-opisu.mjs";
import { rzutZaklecia, rzutOkrzyku, zerwijZaklecie, koniecZaklecia } from "../walka/magia.mjs";
import { inkantujSlowo, zacznijFormule, zakonczFormule, daneSekcjiArkanow } from "../walka/arkana.mjs";
import { inkantujModlitwe, doksologia, wywolanie, daneSekcjiWiary, maWiare } from "../walka/wiara.mjs";
import { skupienieMocy, wyladowanieMocy, rozladowanieMocy, oczyszczenie, wybuchReczny, inkantujPiesn, daneSekcjiEmocji, maEmocje } from "../walka/emocje.mjs";
import { testUmiejetnosci, testAtrybutu, testSpecjalny, testStatystyki, odpoczynek, testCiagly } from "../walka/testy.mjs";
import { wyzwolenie } from "../walka/wyzwolenie.mjs";
import { nazwaTestu } from "../walka/spor.mjs";
import { stanKartyCiaglego } from "../rules/ciagly.mjs";
import { podroz } from "../walka/podroz.mjs";
import { relacje, poszukiwania, opieka, praca, trening, nowyTydzienOkna, noweOknoPostaci, powtorzAkcje } from "../walka/okno.mjs";
import { dziennikNaKarte } from "../rules/dziennik-okna.mjs";
import { zebraneZnizki, kosztZakupu } from "../rules/wykup.mjs";
import { opcjePostaci, wykupZKartyPostaci, zmienZakup } from "../postac/wykup.mjs";
import { atakuj, rzutObrony, przeladuj } from "../walka/atak.mjs";
import { PIESCI, bronieDoAtaku, poPrzeladowaniu } from "../rules/bron.mjs";
import { naCzat } from "../czat/wiadomosci.mjs";
import { opisaneCechy, cofnijZakupZListy } from "../czat/karty.mjs";
import { BRUDNE_SZTUCZKI } from "../rules/reakcje-bojowe.mjs";
import { zdolnosciPostaci, grupujZdolnosci, rozdzielUlubione, WYWOLANIA_ZDOLNOSCI } from "../rules/zdolnosci.mjs";
import { zapiszAnalize } from "../walka/znaczniki.mjs";
import { uzyjZdolnosci, podstawoweAkcje, etykietaZrodla } from "../walka/zdolnosci.mjs";
import { poziomyTypu, stanPoziomu, maZdolnosc, darmowePoziomy, efektyDarmowegoPoziomu, podniesDarmowy, cofnijDarmowy, limitDarmowego } from "../rules/rozwoj.mjs";
import { moznaNalozyc, trudnoscTamowania } from "../rules/krwawienie.mjs";
import { daneNakladania, opisEfektow, opisStanow, opisCzasuEfektu } from "../walka/efekty-czasowe.mjs";
import { KreatorPostaci } from "./kreator-postaci.mjs";
import { oknoOdswiezania } from "./odswiezanie.mjs";
import { widokEkwipunku } from "./ekwipunek.mjs";
import { RAMKI, miejscePoUpuszczeniu, pojemnoscKolczanu } from "../rules/miejsca.mjs";
import { przenies, dobadz, zwroc, rozpakuj, wyrzucSztuke } from "../postac/ekwipunek.mjs";
import { podnies } from "../walka/podnoszenie.mjs";
import { archetypyPostaci, wolnaNazwaArchetypu, wybierzZListy, wybierzPrzedmiot } from "../postac/rozwoj.mjs";
import { uuidSwiata, dodajTowarzysza, usunTowarzysza, bezWlasnosci, kosztWiezi, limitTowarzyszy, TRUDNOSC_SFORY } from "../rules/towarzysze.mjs";
import { ARCHETYP_TOWARZYSZY, FORMY_MAGII, KOMPENDIA_DO_WYBORU, WARUNKI_GDY } from "../config.mjs";
import { zdarzenieUzycia } from "../rules/pamiec.mjs";
import { brakiPoziomow } from "../rules/tworzenie.mjs";
import { sprawdzaczWymagan, opisBrakuPoziomu, odnosnikiWymagan } from "../postac/wymagania.mjs";
import { PREPARATY_DO_RZUTU } from "../rules/rzut.mjs";
import { daneObszarow, regionObszaru, zaznaczZetonyObszaru, nalozZObszaru, przedluzObszar, usunObszar, polozZKarty } from "../walka/obszary.mjs";
import { oknoDialogu } from "../wyglad.mjs";
import { warunekPozycjiListy, dopisekWarunku } from "../walka/zdarzenia-akcji.mjs";

const { HandlebarsApplicationMixin } = foundry.applications.api;
const { ActorSheetV2 } = foundry.applications.sheets;
const T = `systems/${SYSTEM_ID}/templates/actor`;

const ZAKLADKI = ["wszystko", "postac", "bitwa", "archetyp", "ekwipunek", "pd", "ustawienia"];

/** Panele na górze zakładki Bitwa: widać jeden naraz. */
const PANELE_WALKI = { ataki: "EL.Ataki", magia: "EL.Magia.nazwa", alchemia: "EL.Receptura.alchemia", okrzyki: "EL.Okrzyk.lista" };

/** Pola zakładki „Ustawienia” w ramkach: ścieżka pola w `system` i nazwa. Wartości z zasad bierze się ze schematu. */
function ramkiUstawien() {
  const L = k => game.i18n.localize(k);
  const zGrupy = g => Object.entries(MODYFIKATORY_DOMYSLNE).filter(([, d]) => d.grupa === g)
    .map(([k, d]) => ({ pole: `modDomyslne.${k}`, nazwa: L(d.etykieta) }));
  const flanki = [["polFlankaAtak", "polFlanka", "kosci"], ["flankaAtak", "flanka", "kosci"], ["polFlankaObr", "polFlanka", "obrazen"], ["flankaObr", "flanka", "obrazen"]]
    .map(([k, nazwa, co]) => ({ pole: `walka.${k}`, nazwa: `${L(`EL.Walka.${nazwa}`)} (${L(`EL.Walka.${co}`)})` }));
  const stany = Object.entries(STANY).flatMap(([id, d]) => (d.kosci ?? []).map(k => ({
    pole: `modDomyslne.stany.${id}.${k.zakres}`, nazwa: `${L(`EL.Stan.${id}.nazwa`)} (${L(`EL.ModDomyslne.zakres.${k.zakres}`)})`
  })));
  return [
    { klucz: "okolicznosci", pola: [...zGrupy("okolicznosci"), ...flanki] },
    { klucz: "bron", pola: zGrupy("bron") },
    { klucz: "stany", pola: [...stany, ...zGrupy("stany")] }
  ];
}

/** Linia z danymi przedmiotu pod nazwą przy „Postuj” (receptura, zaklęcie, okrzyk). */
function infoPrzedmiotu(item) {
  const L = k => game.i18n.localize(k);
  const s = item.system;
  switch (item.type) {
    case "receptura": return [L(RODZAJE_RECEPTUR[s.rodzaj]?.etykieta ?? "EL.Receptura.rodzaj.inne"),
      `${L("EL.Zaklecie.poziom")} ${s.poziom}`, `${L("EL.Zatrucie.nazwa")} ${s.zatrucie}`,
      `${L("EL.Przedmiot.ilosc")} ${s.ilosc}`, s.cena].filter(Boolean).join(" · ");
    case "okrzyk": return [L(UMIEJETNOSCI[s.umiejetnosc]?.etykieta ?? ATRYBUTY[s.atrybut]?.etykieta ?? ""),
      s.wymagane > 0 ? `${L("EL.Okrzyk.wymagane")}: ${s.wymagane}` : "", s.przeciw === "hart" ? L("EL.Okrzyk.przeciwHart") : ""].filter(Boolean).join(" · ");
    case "zaklecie": return [s.typMagii, `${L("EL.Zaklecie.poziom")} ${s.poziom}`, `${L("EL.Test.trudnosc")} ${s.trudnosc}`].filter(Boolean).join(" · ");
    default: return "";
  }
}

/** Nazwa przełącznika sytuacji przy atucie albo zdolności („” = bez przełącznika, rules/atuty.mjs → maSytuacje). */
const sytuacjaPrzy = i => maSytuacje(i) ? (i.system.warunek || game.i18n.localize("EL.Atut.sytuacjaDomyslna")) : "";

export class ArkuszPostaci extends HandlebarsApplicationMixin(ActorSheetV2) {
  static DEFAULT_OPTIONS = {
    classes: ["eleora", "themed", "theme-light", "arkusz-postaci"],
    position: { width: 860, height: 820 },
    window: { resizable: true },
    form: { submitOnChange: true },
    actions: {
      zakladka: ArkuszPostaci.#zakladka,
      testUmiejetnosci: ArkuszPostaci.#testUmiejetnosci,
      testAtrybutu: ArkuszPostaci.#testAtrybutu,
      testSpecjalny: ArkuszPostaci.#testSpecjalny,
      testStatystyki: ArkuszPostaci.#testStatystyki,
      rzutZaklecia: ArkuszPostaci.#rzutZaklecia,
      inkantujSlowo: ArkuszPostaci.#inkantujSlowo,
      zacznijFormule: ArkuszPostaci.#zacznijFormule,
      zakonczFormule: ArkuszPostaci.#zakonczFormule,
      inkantujModlitwe: ArkuszPostaci.#inkantujModlitwe,
      doksologia: ArkuszPostaci.#doksologia,
      wywolanie: ArkuszPostaci.#wywolanie,
      skupienie: ArkuszPostaci.#skupienie,
      wyladowanie: ArkuszPostaci.#wyladowanie,
      rozladowanie: ArkuszPostaci.#rozladowanie,
      oczyszczenie: ArkuszPostaci.#oczyszczenie,
      wybuchMocy: ArkuszPostaci.#wybuchMocy,
      inkantujPiesn: ArkuszPostaci.#inkantujPiesn,
      rzutOkrzyku: ArkuszPostaci.#rzutOkrzyku,
      rzutCiaglego: ArkuszPostaci.#rzutCiaglego,
      rzucPreparat: ArkuszPostaci.#rzucPreparat,
      truciznaNaBron: ArkuszPostaci.#truciznaNaBron,
      zmyjTrucizne: ArkuszPostaci.#zmyjTrucizne,
      atak: ArkuszPostaci.#atak,
      naladuj: ArkuszPostaci.#naladuj,
      ladowanie: ArkuszPostaci.#ladowanie,
      piesciEdytuj: ArkuszPostaci.#piesciEdytuj,
      zapiszOpis,
      kreator: ArkuszPostaci.#kreator,
      dodajWpis: ArkuszPostaci.#dodajWpis,
      usunWpis: ArkuszPostaci.#usunWpis,
      powtorzOkno: ArkuszPostaci.#powtorzOkno,
      wykup: ArkuszPostaci.#wykup,
      cofnijZakup: ArkuszPostaci.#cofnijZakup,
      itemUtworz: ArkuszPostaci.#itemUtworz,
      itemDodaj: ArkuszPostaci.#itemDodaj,
      itemWybierz: ArkuszPostaci.#itemWybierz,
      itemEdytuj: ArkuszPostaci.#itemEdytuj,
      itemUsun: ArkuszPostaci.#itemUsun,
      itemPostuj: ArkuszPostaci.#itemPostuj,
      itemPrzelacz: ArkuszPostaci.#itemPrzelacz,
      rzeczDodaj: ArkuszPostaci.#rzeczDodaj,
      rzeczDobadz: ArkuszPostaci.#rzeczDobadz,
      rzeczPodnies: ArkuszPostaci.#rzeczPodnies,
      rzeczOdbierz: ArkuszPostaci.#rzeczPodnies,
      rzeczZwroc: ArkuszPostaci.#rzeczZwroc,
      rzeczRozpakuj: ArkuszPostaci.#rzeczRozpakuj,
      sztukaUsun: ArkuszPostaci.#sztukaUsun,
      darmowyPodnies: ArkuszPostaci.#darmowyPodnies,
      darmowyCofnij: ArkuszPostaci.#darmowyCofnij,
      poziomNaCzat: ArkuszPostaci.#poziomNaCzat,
      poziomEdytuj: ArkuszPostaci.#poziomEdytuj,
      efektTury: ArkuszPostaci.#efektTury,
      krwawienieDodaj: ArkuszPostaci.#krwawienieDodaj,
      krwawienieZmien: ArkuszPostaci.#krwawienieZmien,
      krwawienieUsun: ArkuszPostaci.#krwawienieUsun,
      krwawienieZatamuj: ArkuszPostaci.#krwawienieZatamuj,
      akcja: ArkuszPostaci.#akcja,
      stan: ArkuszPostaci.#stan,
      celPoziom: ArkuszPostaci.#celPoziom,
      celPokaz: ArkuszPostaci.#celPokaz,
      panelWalki: ArkuszPostaci.#panelWalki,
      ulubiona: ArkuszPostaci.#ulubiona,
      towarzyszOtworz: ArkuszPostaci.#towarzyszOtworz,
      towarzyszUsun: ArkuszPostaci.#towarzyszUsun,
      towarzyszWlasnosc: ArkuszPostaci.#towarzyszWlasnosc,
      obszarPoloz: ArkuszPostaci.#obszarPoloz,
      obszarZaznacz: ArkuszPostaci.#obszarZaznacz,
      obszarNaloz: ArkuszPostaci.#obszarNaloz,
      obszarTura: ArkuszPostaci.#obszarTura,
      obszarUsun: ArkuszPostaci.#obszarUsun,
      obszarWybuch: ArkuszPostaci.#obszarWybuch
    }
  };

  static PARTS = {
    naglowek: { template: `${T}/naglowek.hbs` },
    zakladki: { template: `${T}/zakladki.hbs` },
    postac: { template: `${T}/postac.hbs`, scrollable: [""] },
    bitwa: { template: `${T}/bitwa.hbs`, scrollable: [""] },
    archetyp: { template: `${T}/archetyp.hbs`, scrollable: [""] },
    ekwipunek: { template: `${T}/ekwipunek.hbs`, scrollable: [""] },
    pd: { template: `${T}/pd.hbs`, scrollable: [""] },
    ustawienia: { template: `${T}/ustawienia.hbs`, scrollable: [""] }
  };

  /** Aktywna zakładka (jak `attr_zakladka` w Roll20). */
  zakladka = "postac";

  /** Otwarte sekcje <details data-id> zachowane między odświeżeniami. */
  #otwarte = new Set();

  /* ---------- Kontekst ---------- */

  async _prepareContext(options) {
    const ctx = await super._prepareContext(options);
    const aktor = this.document;
    const s = aktor.system;
    const L = k => game.i18n.localize(k);
    const opcjeAtrybutow = Object.fromEntries(Object.entries(ATRYBUTY).map(([k, v]) => [k, L(v.etykieta)]));

    // Czerwona ikona przy poziomie, który nie spełnia zasad (tylko postać gracza; limit atrybutu tylko w trakcie tworzenia).
    const braki = aktor.type === "postac" ? brakiPoziomow({ atrybuty: s.atrybuty, umiejetnosci: s.umiejetnosci, definicje: UMIEJETNOSCI,
      maxAtrybut: !s.tworzenie.zakonczone && (Number(s.pd?.zdobyte) || 0) <= 0 ? s.tworzenie.maxAtrybut : null }) : null;
    const ostrzezenie = lista => (lista ?? []).map(opisBrakuPoziomu).join(" ");
    const atrybuty = Object.entries(ATRYBUTY).map(([k, def]) => {
      const a = s.atrybuty[k];
      const mg = s.modyfikatory[def.grupa];
      return {
        klucz: k, nazwa: L(def.etykieta), ...a, grupa: def.grupa,
        pulaTestu: a.pula * 2 + mg, ostrzezenie: ostrzezenie(braki?.atrybuty[k]),
        umiejetnosci: Object.entries(UMIEJETNOSCI).filter(([, u]) => u.atrybut === k).map(([uk, u]) => {
          const d = s.umiejetnosci[uk];
          return { klucz: uk, nazwa: L(u.etykieta), ...d, pula: a.pula + mg + d.poziom + d.bonus, otwarte: this.#otwarte.has(`u-${uk}`),
            ostrzezenie: ostrzezenie(braki?.umiejetnosci[uk]) };
        })
      };
    });

    const items = aktor.items.contents.sort((a, b) => (a.sort - b.sort) || a.name.localeCompare(b.name));
    const typ = t => items.filter(i => i.type === t);
    // „Akcje dodatkowe” należą do bestii: na karcie postaci pokazujemy je tylko wtedy, gdy coś w nich jest.
    // Atut z efektami zależnymi od sytuacji ma przełącznik z jej nazwą (np. „pod działaniem maści”).
    // Atut, którego wymagań postać nie spełnia: czerwona ikona z podpowiedzią (postac/wymagania.mjs), bez blokady.
    const niespelnione = aktor.type === "postac" && typ("cecha").some(i => i.system.wymagania) ? await sprawdzaczWymagan(aktor) : () => "";
    const cechy = Object.entries(RODZAJE_CECH).map(([k, l]) => ({ klucz: k, nazwa: L(l), lista: typ("cecha").filter(i => i.system.rodzaj === k)
      .map(i => ({ id: i.id, img: i.img, name: i.name, system: i.system,
        sytuacja: sytuacjaPrzy(i), niespelnione: i.system.wymagania ? niespelnione(i.system.wymagania) : "" })) }))
      .filter(c => c.klucz !== "akcja" || c.lista.length);
    // Jeden zapis obrażeń dla każdej broni: „3 + Przebicie Fizyczne”; drugi typ bez Przebicia („, 1 Podpalenie”).
    const F = (k, d) => game.i18n.format(k, d);
    const obrazeniaBroni = b => (b.obrazenia ?? 0) + (b.obrazeniaAtrybut ? s.atrybuty[b.obrazeniaAtrybut]?.pula ?? 0 : 0);
    const opisObrazen = b => [F("EL.Bron.obrazeniaOpis", { ile: obrazeniaBroni(b), typ: L(TYPY_OBRAZEN[b.typ] ?? "") }),
      ...(b.drugiTyp && b.drugieObrazenia > 0 ? [F("EL.Bron.obrazeniaDrugie", { ile: b.drugieObrazenia, typ: L(TYPY_OBRAZEN[b.drugiTyp] ?? "") })] : [])
    ].join(", ");
    const pulaBroni = b => (s.atrybuty[b.atrybut]?.pula ?? 0) + (s.umiejetnosci[b.umiejetnosc]?.poziom ?? 0)
      + (s.umiejetnosci[b.umiejetnosc]?.bonus ?? 0) + s.walka.modAtaku + (b.modStaly ?? 0);
    const bronie = typ("bron").map(i => ({
      item: i, typNazwa: L(TYPY_OBRAZEN[i.system.typ] ?? ""), obrazeniaTekst: opisObrazen(i.system),
      pula: pulaBroni(i.system)
    }));

    const aktywne = aktor.stany;
    // Krwawienia mają własne wpisy z poziomem i czasem w ramce „Efekty czasowe”.
    const stany = Object.entries(STANY).filter(([id]) => id !== "krwawienie").map(([id, def]) => ({
      id, max: def.max, poziom: aktywne[id] ?? 0, nazwa: L(`EL.Stan.${id}.nazwa`), opis: L(`EL.Stan.${id}.opis`), ikona: def.ikona
    }));
    // Nałożone stany zawsze widoczne na górze, reszta w zwijanej liście.
    const stanyAktywne = stany.filter(x => x.poziom > 0);
    const stanyPozostale = stany.filter(x => !x.poziom);

    // Zaklęcia pogrupowane według typu magii (jak osobne listy „Typ Magii” w Roll20).
    const grupy = new Map();
    for (const z of typ("zaklecie")) {
      const nazwa = z.system.typMagii.trim() || L("EL.Magia.bezTypu");
      if (!grupy.has(nazwa)) grupy.set(nazwa, []);
      grupy.get(nazwa).push(z);
    }
    const zaklecia = [...grupy].map(([nazwa, lista]) => ({ nazwa, lista }));
    // Trwające zaklęcie (pasek „Trwa” i „Zerwij” w panelu Magia).
    const ink = s.magia?.inkantacja;
    const trwaZaklecie = ink?.forma ? { nazwa: ink.nazwa || L("EL.Magia.zaklecie"), forma: L(FORMY_MAGII[ink.forma]?.etykieta ?? ""),
      inkantacje: ink.kroki?.length ?? 0, wTurze: ink.wTurze } : null;
    // Sekcja Arkanów: dla Maga albo postaci, która ma Słowo Mocy lub Formułę.
    const arkana = typ("slowo").length || typ("formula").length
      || archetypyPostaci(aktor).some(w => FORMY_MAGII.arkana.archetypy.includes(w.archetyp?.name)) ? daneSekcjiArkanow(aktor) : null;
    // Sekcja Wiary: dla Kapłana i Guślarza albo postaci, która ma modlitwę lub litanię.
    const wiara = maWiare(aktor) ? daneSekcjiWiary(aktor) : null;
    // Sekcja Dzikiej Magii: dla Czarownika albo postaci, która ma Emanację.
    const emocje = maEmocje(aktor) ? daneSekcjiEmocji(aktor) : null;
    const receptury = Object.entries(RODZAJE_RECEPTUR)
      .map(([k, r]) => ({ nazwa: L(r.etykieta), rzut: PREPARATY_DO_RZUTU.includes(k), trucizna: k === "trucizna", lista: typ("receptura").filter(i => (RODZAJE_RECEPTUR[i.system.rodzaj] ? i.system.rodzaj : "inne") === k) }))
      .filter(g => g.lista.length);

    const plemie = typ("plemie")[0] ?? null;
    const stan = typ("stan")[0] ?? null;
    const odnosniki = await odnosnikiWymagan();
    const archetypy = archetypyPostaci(aktor).map(w => ({ ...this.#blokArchetypu(w),
      archetypWymagania: odnosniki(w.archetyp?.system.wymagania), typWymagania: odnosniki(w.typ?.system.wymagania) }));
    const archetypyKrotko = archetypy.filter(b => b.typ).map(b => `${b.typ.system.archetyp} ${b.poziom} (${b.typ.name})`).join(", ");

    // Lista celów Celowania: żeton (jeśli jest) daje aktualną nazwę i Odsłonięcie; „dowolny cel” z celownikiem.
    const cele = (s.walka.cele ?? []).map((w, indeks) => {
      const zeton = w.token ? fromUuidSync(w.token) : null;
      const cel = zeton?.actor ?? (w.aktor ? fromUuidSync(w.aktor) : null);
      return {
        ...w, indeks,
        nazwaWidok: zeton?.name || w.nazwa || L("EL.Celowanie.dowolnyCel"),
        imgWidok: w.img || "icons/svg/target.svg",
        naScenie: !!zeton && zeton.parent === canvas.scene,
        brak: !!(w.token || w.aktor) && !cel,
        odsloniecie: cel?.stany?.odsloniecie ?? 0
      };
    });

    // Ramka Ataki: broń w ręku, na końcu ataki bez broni (własne Pięści albo wbudowany wiersz z zasad).
    const doAtaku = bronieDoAtaku(bronie.map(b => b.item));
    const bronieZalozone = doAtaku.bronie.map(i => bronie.find(b => b.item === i));
    const bezBroni = doAtaku.wbudowane
      ? { img: PIESCI.img, zasieg: PIESCI.system.zasieg, pula: pulaBroni(PIESCI.system), obrazenia: opisObrazen(PIESCI.system) } : null;
    const zwykleBronie = bronie.filter(b => !b.item.system.bezBroni);
    // Trucizna na dłoniach (Tatuaż Skorpiona) i w ustach (Tatuaż Żaby): przy atakach bez broni.
    const truciznaDloni = [...["prawa", "lewa"].filter(k => s.dlonie?.[k]?.dawki > 0)
      .map(k => ({ gdzie: k, tekst: `${L(`EL.Trucizna.${k}`)}: ${s.dlonie[k].nazwa} (${s.dlonie[k].dawki})` })),
    ...(s.usta?.dawki > 0 ? [{ gdzie: "usta", tekst: `${L("EL.Trucizna.usta")}: ${s.usta.nazwa} (${s.usta.dawki})` }] : [])];
    const okrzyki = typ("okrzyk").map(i => ({
      item: i, umiejetnosc: L(UMIEJETNOSCI[i.system.umiejetnosc]?.etykieta ?? ATRYBUTY[i.system.atrybut]?.etykieta ?? "")
    }));
    // Wybrany panel: najpierw stan arkusza (obserwator), potem flaga postaci.
    let panelWalki = this.#panel ?? aktor.getFlag(SYSTEM_ID, "panelWalki");
    if (!PANELE_WALKI[panelWalki]) panelWalki = "ataki";
    const liczby = { ataki: bronieZalozone.length + (bezBroni ? 1 : 0), magia: typ("zaklecie").length + typ("slowo").length + typ("formula").length + typ("modlitwa").length + typ("litania").length + typ("emanacja").length + typ("piesn").length, alchemia: typ("receptura").length, okrzyki: okrzyki.length };
    const panele = Object.entries(PANELE_WALKI).map(([klucz, etykieta]) => ({ klucz, nazwa: L(etykieta), liczba: liczby[klucz], aktywny: klucz === panelWalki }));

    const zZasad = pole => s.schema.getField(pole).getInitialValue({});
    const ustawienia = ramkiUstawien().map(r => ({
      nazwa: L(`EL.ModDomyslne.grupa.${r.klucz}`), opis: L(`EL.ModDomyslne.grupaOpis.${r.klucz}`),
      pola: r.pola.map(p => {
        const wartosc = foundry.utils.getProperty(s, p.pole), domyslna = zZasad(p.pole);
        return { ...p, wartosc, domyslna: String(domyslna).replace("-", "−"), zmienione: wartosc !== domyslna };
      })
    }));

    return Object.assign(ctx, {
      ustawienia,
      panelWalki, panele,
      plemie, stan, archetypy, archetypyKrotko, cele,
      towarzysze: this.#towarzysze(archetypy),
      krwawienia: aktor.krwawienia, ikonaKrwawienia: STANY.krwawienie.ikona,
      mozeKrwawic: moznaNalozyc(aktor.krwawienia),
      tamowanie: game.i18n.format("EL.Krwawienie.tamowanie", { trudnosc: trudnoscTamowania(aktor.krwawienia) }),
      efektyCzasowe: typ("efekt").map(i => ({
        item: i, opis: [opisEfektow(i.system.efekty), opisStanow(i.system.stany)].filter(Boolean).join(", "),
        // Gdy tury liczy ten, kto użył, liczba tur mówi to wprost: „tury: 1 (do początku tury Ilinara)”.
        czas: opisCzasuEfektu(i.system)
      })),
      // Obszary tej postaci na bieżącej scenie (walka/obszary.mjs).
      obszary: daneObszarow(aktor),
      zdolnosciLuzem: typ("zdolnosc").filter(i => !i.system.zrodlo).map(i => ({ id: i.id, img: i.img, name: i.name, system: i.system, sytuacja: sytuacjaPrzy(i) })),
      pdKoszty: this.#kosztyPd(),
      // Zniżki z Treningu, które czekają na wykup, i poziomy kupione przyciskiem „Wykup” od najnowszych (postac/wykup.mjs).
      znizki: aktor.type === "bestia" ? [] : zebraneZnizki(opcjePostaci(aktor)),
      zakupy: [...(s.pd?.zakupy ?? [])].reverse().map(z => ({ ...z, koszt: kosztZakupu(z), zmieniony: kosztZakupu(z) !== z.cena })),
      pdKlasa: aktor.type === "postac" && s.pd.wartosc < 0 ? "przekroczone" : "",
      aktor, s, system: s, zrodlo: aktor._source.system, zakladka: this.zakladka, zakladki: ZAKLADKI,
      bn: aktor.type === "bn",
      mg: game.user.isGM,
      umierajacy: !!aktor.umierajacy,
      edytowalny: this.isEditable,
      // Na zakładce Postać tylko w trakcie tworzenia; postać z PD z sesji jest już w grze.
      kreatorNaPostaci: this.isEditable && !s.tworzenie.zakonczone && s.pd.zdobyte <= 0,
      atrybuty, bronie, bronieZalozone, bezBroni, truciznaDloni,
      brakZalozonej: zwykleBronie.length > 0 && !zwykleBronie.some(b => b.item.system.zalozona), cechy, stany,
      ekwipunek: aktor.type === "bestia" ? null : widokEkwipunku(aktor, obrazeniaBroni), stanyAktywne, stanyPozostale, zaklecia, trwaZaklecie, arkana, wiara, emocje, sekcjeMagii: !!(arkana || wiara || emocje), receptury,
      okrzyki,
      opcjeUmiejetnosciMagii: { "": L("EL.Brak"), ...Object.fromEntries(UMIEJETNOSCI_MAGII.map(k => [k, L(UMIEJETNOSCI[k].etykieta)])) },
      ...this.#listaZdolnosci(items),
      pancerze: typ("pancerz"), tarcze: typ("tarcza"),
      opcjeAtrybutow,
      opcjeSztuczek: { "": L("EL.Brak"), ...Object.fromEntries(Object.entries(BRUDNE_SZTUCZKI).map(([k, s]) => [k, L(s.nazwa)])) },
      opcjeAtrybutowZBrakiem: { "": L("EL.Brak"), ...opcjeAtrybutow },
      opcjeRuchu: { podstawowy: L("EL.Ruch.podstawowy"), ...opcjeAtrybutow },
      opcjeZdrowia: Object.fromEntries(Object.entries(SPOSOBY_ZDROWIA).map(([k, v]) => [k, L(v)])),
      opisHTML: await foundry.applications.ux.TextEditor.implementation.enrichHTML(s.opis.tekst, { relativeTo: aktor, secrets: aktor.isOwner }),
      akcjeKlasa: s.akcje.wartosc < 0 ? "przekroczone" : "",
      reakcjeKlasa: s.reakcje.wartosc < 0 ? "przekroczone" : "",
      zdrowieKlasa: s.zdrowie.value <= 0 ? "krytyczne" : "",
      // Ramka „Testy ciągłe” (rules/ciagly.mjs): test, postęp „7 / 15”, liczba prób i czas jednej próby.
      testyCiagle: typ("ciagly").map(i => ({ item: i, test: nazwaTestu(i.system.test),
        osiagniety: stanKartyCiaglego({ sumaPrzed: i.system.suma, cel: i.system.cel }).osiagniety })),
      // Ramka „Czas wolny (Okno)” (walka/okno.mjs): licznik akcji w tygodniu wobec limitu z ustawień i akcje w tym Oknie.
      oknoCzasu: {
        akcje: s.okno?.akcje ?? 0, limit: game.settings.get(SYSTEM_ID, "akcjeOkna"),
        przekroczone: (s.okno?.akcje ?? 0) > game.settings.get(SYSTEM_ID, "akcjeOkna"),
        odpoczynek: !!s.okno?.odpoczynek,
        dziennik: dziennikNaKarte(s.okno?.dziennik),
        // Akcje sprzed zapisu wyników (świat zaktualizowany w trakcie Okna): same nazwy.
        dawne: (s.okno?.historia ?? []).map(k => L(`EL.Okno.akcje.${k}`)).join(", ")
      }
    });
  }

  /** Wydane PD w rozwijanych grupach (Atrybuty, Umiejętności…); puste grupy odpadają. */
  #kosztyPd() {
    const L = k => game.i18n.localize(k);
    const nazwy = { atrybuty: ATRYBUTY, umiejetnosci: UMIEJETNOSCI };
    return this.document.system.pd.koszty.filter(g => g.pozycje.length).map(g => ({
      klucz: g.klucz, nazwa: L(`EL.PD.grupa.${g.klucz}`), razem: g.razem,
      pozycje: g.pozycje.map(p => ({ nazwa: `${p.nazwa ?? L(nazwy[g.klucz][p.klucz].etykieta)} ${p.poziom ?? ""}`.trim(), koszt: p.koszt, trening: p.trening ?? 0 }))
    }));
  }

  /** Zdolności z tej chwili (lista żywa) w grupach karty, po filtrze źródła. */
  #zdolnosci = [];
  filtrZdolnosci = "";

  #listaZdolnosci(items) {
    const aktor = this.document;
    const s = aktor.system;
    const L = k => game.i18n.localize(k);
    // Komendy (efekty „komenda”) są na liście tylko u postaci z Zwierzęcym Towarzyszem.
    const lista = zdolnosciPostaci({ archetypy: archetypyPostaci(aktor), items, podstawowe: podstawoweAkcje(), towarzysz: (s.towarzysze?.length ?? 0) > 0 });
    // Magiczne Gesty także bez poziomu Maga, gdy w ustawieniach magii są kości Gestów.
    if ((s.magia?.gesty?.length ?? 0) > 0 && !lista.some(z => z.wywolanie === "magiczneGesty")) {
      const nazwa = Object.keys(WYWOLANIA_ZDOLNOSCI).find(k => WYWOLANIA_ZDOLNOSCI[k] === "magiczneGesty");
      lista.push({ klucz: "gesty", nazwa, koszt: { rodzaj: "reakcja", nazwa: "", tekst: "reakcja" }, opis: "",
        opisTekst: L("EL.Magia.gestyReakcjaOpis"), zrodlo: L("EL.Magia.nazwa"), grupa: "magia", wywolanie: "magiczneGesty" });
    }
    this.#zdolnosci = lista;
    const filtr = this.filtrZdolnosci;
    const klucze = aktor.getFlag(SYSTEM_ID, "ulubione") ?? [];
    const warunekPozycji = warunekPozycjiListy(aktor);
    const wszystkie = lista.map((z, indeks) => ({
      ...z, indeks, zrodloTekst: etykietaZrodla(z),
      ikona: { akcja: "A", reakcja: "R", darmowa: "◇", wybor: "A/R" }[z.koszt.rodzaj],
      wlaczona: (z.wywolanie === "magiczneGesty" && s.magia?.gestyGotowe) || warunekPozycji(z) === true,
      ...(warunekPozycji(z) === true ? { opisTekst: `${game.i18n.format("EL.ZdarzeniaAkcji.warunekSpelniony", { warunek: L(WARUNKI_GDY[z.gdy].etykieta) })} ${dopisekWarunku(aktor, z)} ${z.opisTekst ?? ""}` } : {}),
      ulubiona: klucze.includes(z.klucz),
      // Wyzwolenie: osobne przyciski rzutu Hartu, Zwinności i Percepcji (zużywają Reakcję).
      warianty: z.wywolanie === "wyzwolenie"
        ? [{ klucz: "hart", nazwa: L("EL.Hart.nazwa") }, { klucz: "zwinnosc", nazwa: L("EL.Zwinnosc.nazwa") },
          { klucz: "percepcja", nazwa: L("EL.Umiejetnosc.percepcja") }] : null
    }));
    // Przypięte stoją na górze bez filtra i nie powtarzają się niżej.
    const { ulubione, reszta } = rozdzielUlubione(wszystkie, klucze);
    const widok = reszta.filter(z => !filtr || z.grupa === filtr || (filtr === "inne" && ["postac", "wlasne"].includes(z.grupa)));
    const grupyUlubionych = grupujZdolnosci(ulubione);
    const grupy = grupujZdolnosci(widok);
    const kolumny = podstawowe => ["akcje", "reakcje", "darmowe"].map(k => ({
      klucz: k, nazwa: L(`EL.Zdolnosc.grupa.${k}`), lista: grupy[k].filter(z => (z.grupa === "podstawowe") === podstawowe)
    }));
    const grupyFiltra = ["podstawowe", "archetyp", "atut", "ekwipunek", "magia", "inne"];
    return {
      zdolnosci: kolumny(false), zdolnosciPodstawowe: kolumny(true),
      zdolnosciUlubione: ["akcje", "reakcje", "darmowe"].map(k => ({ klucz: k, nazwa: L(`EL.Zdolnosc.grupa.${k}`), lista: grupyUlubionych[k] }))
        .filter(k => k.lista.length),
      maUlubione: ulubione.length > 0,
      maPodstawowe: widok.some(z => z.grupa === "podstawowe"),
      maZdolnosci: widok.some(z => z.grupa !== "podstawowe"),
      filtrZdolnosci: filtr,
      opcjeFiltruZdolnosci: { "": L("EL.Zdolnosc.filtr.wszystkie"), ...Object.fromEntries(grupyFiltra.map(g => [g, L(`EL.Zdolnosc.filtr.${g}`)])) }
    };
  }

  /**
   * Ramka „Towarzysze” (zakładka Archetyp): bestie z `system.towarzysze`. Widać ją, gdy postać ma towarzysza,
   * zna Komendę (efekt „komenda”) albo ma archetyp Władca Bestii. Bestia i karta bez pola jej nie mają.
   */
  #towarzysze(archetypy) {
    const aktor = this.document;
    const s = aktor.system;
    if (!Array.isArray(s.towarzysze)) return null;
    const komendy = (s.atuty ?? []).some(e => e.rodzaj === "komenda");
    const wladca = archetypy.some(b => (b.archetyp?.name ?? b.typ?.system?.archetyp) === ARCHETYP_TOWARZYSZY);
    if (!s.towarzysze.length && !komendy && !wladca) return null;
    const zwierzeta = (Number(s.umiejetnosci?.zwierzeta?.poziom) || 0) + (Number(s.umiejetnosci?.zwierzeta?.bonus) || 0);
    const wlasciciel = CONST.DOCUMENT_OWNERSHIP_LEVELS.OWNER;
    const lista = s.towarzysze.map(uuid => {
      const b = fromUuidSync(uuid, { strict: false });
      if (!(b instanceof Actor)) return { uuid, brak: true, nazwa: game.i18n.localize("EL.Towarzysz.usuniety") };
      const gracze = bezWlasnosci(aktor.ownership, b.ownership, game.users.contents, wlasciciel).map(id => game.users.get(id)?.name).filter(Boolean);
      const koszt = kosztWiezi(b.system.bestia?.trudnosc, zwierzeta);
      return {
        uuid, nazwa: b.name, img: b.img, trudnosc: Number(b.system.bestia?.trudnosc) || 0, zdrowie: b.system.zdrowie?.value ?? 0, zdrowieMax: b.system.zdrowie?.max ?? 0,
        bezWlasnosci: gracze.join(", "),
        koszt: game.i18n.format("EL.Towarzysz.koszt", { trudnosc: b.system.bestia?.trudnosc ?? 0, pd: koszt.pd }),
        zaMaloZwierzat: koszt.zaMaloZwierzat ? game.i18n.format("EL.Towarzysz.zaMaloZwierzat", { trudnosc: b.system.bestia?.trudnosc ?? 0, poziom: zwierzeta }) : ""
      };
    });
    // Limit z poziomu Intuicji bez premii z efektów (Więź Stada, Sfora; jak limit umiejętności): ostrzeżenie, nie blokada.
    const lim = limitTowarzyszy({ skrypty: s.skrypty ?? [], intuicja: s.atrybuty?.intuicja?.wartosc,
      trudnosci: lista.filter(b => !b.brak).map(b => b.trudnosc) });
    const uwagi = [lim.ponadLimit ? game.i18n.format("EL.Towarzysz.ponadLimit", { ile: lista.filter(b => !b.brak).length, limit: lim.limit }) : "",
      lim.zaTrudne ? game.i18n.format("EL.Towarzysz.zaTrudne", { ile: lim.zaTrudne, trudnosc: TRUDNOSC_SFORY }) : ""].filter(Boolean);
    return { lista, uwagi };
  }

  /** Darmowe poziomy umiejętności przy zdolności (Trening Bojowy, Wzrost Mocy): przycisk „Podnieś” albo wybrana umiejętność. */
  #darmowePrzy(zdolnosc) {
    const nazwa = k => game.i18n.localize(UMIEJETNOSCI[k]?.etykieta ?? k);
    const s = this.document.system;
    return darmowePoziomy(zdolnosc.system).filter(d => d.opcje.length).map(d => {
      // Limit z poziomu atrybutu: przycisk dostaje ikonę ostrzeżenia, a podpowiedź mówi, która umiejętność go przekroczy.
      const ponad = d.poziom ? [] : d.opcje.map(k => ({ k, ...limitDarmowego(k, s.umiejetnosci[k]?.poziom, s.atrybuty) })).filter(x => x.ponad)
        .map(x => game.i18n.format("EL.Rozwoj.ponadLimit", { umiejetnosc: nazwa(x.k), poziom: x.poziom, limit: x.limit }));
      return { nr: d.nr, poziom: d.poziom,
        podpis: d.poziom ? game.i18n.format("EL.Rozwoj.podniesiona", { umiejetnosc: nazwa(d.umiejetnosc), poziom: d.poziom }) : "",
        // Przy jednej umiejętności (Kawalerzysta: dwa przyciski) jej nazwa stoi na przycisku.
        etykieta: d.opcje.length === 1 ? `${game.i18n.localize("EL.Rozwoj.podnies")}: ${nazwa(d.opcje[0])}` : game.i18n.localize("EL.Rozwoj.podnies"),
        ponadLimit: ponad.length > 0,
        opis: [d.opcje.map(nazwa).join(", "), ...ponad].join(" ") };
    });
  }

  /** Blok zakładki Archetyp: kolumny poziomów archetypu i typu z oznaczeniem osiągniętych. */
  #blokArchetypu({ typ, archetyp, poziom }) {
    const id = typ?.id ?? archetyp.id;
    // Osiągnięty poziom ma na karcie osobny przedmiot „zdolnosc”; dalsze są tylko wpisem w archetypie albo typie.
    // Zdolność z efektami zależnymi od sytuacji ma przełącznik z jej nazwą, jak atut.
    const kolumna = item => poziomyTypu(item.system).filter(maZdolnosc).map(p => {
      const zdolnosc = this.document.items.find(i => i.type === "zdolnosc" && i.system.zrodlo === item.id && i.system.poziom === p.numer) ?? null;
      return { numer: p.numer, nazwa: p.nazwa, opis: foundry.utils.cleanHTML(p.opis), stan: stanPoziomu(p.numer, poziom), itemId: item.id,
        bezEdycji: p.droga && p.numer > poziom, zdolnosc, sytuacja: zdolnosc ? sytuacjaPrzy(zdolnosc) : "",
        // Przełącznik efektów tylko przy efektach, które działają na karcie; darmowy poziom ma własny przycisk „Podnieś”.
        przelacznik: !!zdolnosc && zdolnosc.system.efekty.length > efektyDarmowegoPoziomu(zdolnosc.system.efekty).length,
        darmowe: zdolnosc ? this.#darmowePrzy(zdolnosc) : [] };
    });
    const kolA = archetyp ? kolumna(archetyp) : [];
    const kolT = typ ? kolumna(typ) : [];
    const dalsze = k => k.filter(p => p.stan === "dalszy");
    return {
      id, typ, archetyp, poziom,
      drogi: typ?.system.drogi.length ? { "": game.i18n.localize("EL.Archetyp.wybierzDroge"), ...Object.fromEntries(typ.system.drogi.map(d => [d.nazwa, d.nazwa])) } : null,
      archetypPoziomy: kolA.filter(p => p.stan !== "dalszy"), archetypDalsze: dalsze(kolA),
      typPoziomy: kolT.filter(p => p.stan !== "dalszy"), typDalsze: dalsze(kolT),
      maDalsze: dalsze(kolA).length + dalsze(kolT).length > 0,
      otwarteDalsze: this.#otwarte.has(`dalsze-${id}`)
    };
  }

  async _preparePartContext(partId, ctx, options) {
    ctx = await super._preparePartContext(partId, ctx, options);
    ctx.czesc = partId;
    ctx.widoczna = this.zakladka === "wszystko" || this.zakladka === partId;
    return ctx;
  }

  _preSyncPartState(partId, nowy, poprzedni, stan) {
    super._preSyncPartState(partId, nowy, poprzedni, stan);
    zapamietajEdytory(poprzedni, stan);
  }

  _syncPartState(partId, nowy, poprzedni, stan) {
    // Rozwinięte części otwieramy, zanim Foundry odda kursor: pole w zwiniętej części by go nie przyjęło.
    for (const d of nowy.querySelectorAll("details[data-id]")) if (this.#otwarte.has(d.dataset.id)) d.open = true;
    super._syncPartState(partId, nowy, poprzedni, stan);
    przywrocEdytory(this, nowy, stan);
  }

  _attachPartListeners(partId, html, options) {
    super._attachPartListeners(partId, html, options);
    przewijajDoEdytora(html);
  }

  _onRender(ctx, options) {
    super._onRender(ctx, options);
    this.element.classList.toggle("widok-wszystko", this.zakladka === "wszystko");
    // Zachowaj otwarte <details> między odświeżeniami.
    for (const d of this.element.querySelectorAll("details[data-id]")) {
      if (this.#otwarte.has(d.dataset.id)) d.open = true;
      d.addEventListener("toggle", () => { d.open ? this.#otwarte.add(d.dataset.id) : this.#otwarte.delete(d.dataset.id); });
    }
    // Pola przedmiotów (poziom typu, droga): zmiana zapisuje się w przedmiocie, nie w aktorze.
    for (const el of this.element.querySelectorAll("[data-pole-itemu]")) {
      el.addEventListener("change", ev => {
        ev.stopPropagation();
        const item = this.document.items.get(el.dataset.itemId);
        // Liczby: zakres z data-min/data-max (domyślnie 1–10, poziom typu).
        const min = Number(el.dataset.min ?? 1), max = Number(el.dataset.max ?? 10);
        const wartosc = el.type === "number" ? Math.max(min, Math.min(max, Number(el.value) || min)) : el.value;
        item?.update({ [el.dataset.poleItemu]: wartosc });
      });
    }
    // Koszt i powód wykupionego poziomu: zapis po id wpisu, bo lista na karcie jest odwrócona.
    for (const el of this.element.querySelectorAll("[data-zakup]")) {
      el.addEventListener("change", ev => {
        ev.stopPropagation();
        return zmienZakup(this.document, el.dataset.zakup, { [el.dataset.pole]: el.value.trim() });
      });
    }
    // Pociski w Kołczanie: liczba na kafelku zapisuje się w przedmiocie.
    for (const el of this.element.querySelectorAll("[data-pociski]")) {
      el.addEventListener("change", ev => {
        ev.stopPropagation();
        const item = this.document.items.get(el.closest("[data-item-id]").dataset.itemId);
        item?.update({ "system.pociski": Math.max(0, Math.min(pojemnoscKolczanu(item), Math.floor(Number(el.value) || 0))) });
      });
    }
    // Wyczyszczone pole ustawień znaczy 0. Bez tego schemat wstawiłby po cichu wartość z zasad.
    for (const el of this.element.querySelectorAll(".siatka-ustawien input")) {
      el.addEventListener("change", () => { if (el.value === "") el.value = "0"; });
    }
    // Filtr listy akcji i reakcji: stan arkusza, nie pole aktora.
    this.element.querySelector(".filtr-zdolnosci")?.addEventListener("change", ev => {
      ev.stopPropagation();
      this.filtrZdolnosci = ev.target.value;
      this.render();
    });
    // Znaczek ładowania broni: prawy klik cofa jedną akcję ładowania.
    for (const el of this.element.querySelectorAll("[data-action='ladowanie']")) {
      el.addEventListener("contextmenu", ev => {
        ev.preventDefault();
        ArkuszPostaci.#ladowanie.call(this, ev, el, -1);
      });
    }
    // Liczniki Akcji i Reakcji: lewy klik odejmuje (data-action), prawy dodaje.
    for (const metoda of ["uzyjAkcji", "uzyjReakcji"]) {
      for (const el of this.element.querySelectorAll(`[data-akcja='${metoda}']`)) {
        el.addEventListener("contextmenu", ev => {
          ev.preventDefault();
          if (this.isEditable) this.document[metoda](-1);
        });
      }
    }
    // Przeciąganie przedmiotów z karty.
    for (const li of this.element.querySelectorAll("[data-item-id].draggable")) {
      li.setAttribute("draggable", "true");
    }
  }

  /** Zmiany pola Zatrucia zapisują się po kolei: strzałki w polu wysyłają je szybciej, niż odpowiada serwer. */
  #zapisZatrucia = Promise.resolve();

  /** Pole Zatrucia zapisuje się osobno (#zmienZatrucie), reszta formularza zwyczajnie. */
  async _processSubmitData(event, form, submitData, options) {
    const wpisane = submitData.system?.zatrucie?.wartosc;
    if (wpisane === undefined) return super._processSubmitData(event, form, submitData, options);
    delete submitData.system.zatrucie.wartosc;
    if (event?.target?.name !== "system.zatrucie.wartosc") return super._processSubmitData(event, form, submitData, options);
    const { wartosc, max } = this.document.system.zatrucie;
    // Od razu pokaż licznik po zmianie, żeby następny krok w górę był znów jednym punktem ponad limit.
    event.target.value = Math.min(wpisane, Math.max(wartosc, max));
    const zapis = this.#zapisZatrucia.then(() => this.#zmienZatrucie(wpisane));
    this.#zapisZatrucia = zapis.catch(() => {});
    await zapis;
    return {};
  }

  /**
   * Zatrucie wpisane na karcie. Ponad limit (np. po wypiciu mikstury) przybyłe punkty idą przez zadajObrazenia,
   * które nadmiar zamienia w obrażenia Fizyczne.
   */
  async #zmienZatrucie(wpisane) {
    const { wartosc, max } = this.document.system.zatrucie;
    if (wpisane > max && wpisane > wartosc) {
      return this.document.zadajObrazenia([{ typ: "zatrucie", typDocelowy: "zatrucie", wynik: wpisane - wartosc }]);
    }
    return this.document.update({ "system.zatrucie.wartosc": wpisane });
  }

  /* ---------- Akcje ---------- */

  static #zakladka(ev, el) {
    this.zakladka = el.dataset.zakladka;
    this.render();
  }

  static #kreator() {
    return KreatorPostaci.otworz(this.document);
  }

  static #testUmiejetnosci(ev, el) {
    return testUmiejetnosci(this.document, el.dataset.klucz, { szybki: ev.shiftKey });
  }

  static #testAtrybutu(ev, el) {
    return testAtrybutu(this.document, el.dataset.klucz, { szybki: ev.shiftKey });
  }

  static #testSpecjalny(ev, el) {
    return testSpecjalny(this.document, Number(el.dataset.indeks), { szybki: ev.shiftKey });
  }

  static #testStatystyki(ev, el) {
    // Zwinność Unieruchomionej postaci to próba wyrwania się, z Trudnością i przyciskami, ale bez Reakcji (tę zabiera lista).
    if (el.dataset.klucz === "zwinnosc" && this.document.maStan("unieruchomienie"))
      return wyzwolenie(this.document, "zwinnosc", { szybki: ev.shiftKey, reakcja: false, podtytul: "", spor: true });
    return testStatystyki(this.document, el.dataset.klucz, { szybki: ev.shiftKey });
  }

  static #rzutZaklecia(ev, el) {
    const item = this.document.items.get(el.closest("[data-item-id]").dataset.itemId);
    return item && rzutZaklecia(this.document, item, { szybki: ev.shiftKey, koszt: el.dataset.koszt === "reakcja" ? "reakcja" : "akcja" });
  }

  /** A albo R przy Słowie Mocy (walka/arkana.mjs → inkantujSlowo). */
  static #inkantujSlowo(ev, el) {
    const item = this.document.items.get(el.closest("[data-item-id]").dataset.itemId);
    return item && inkantujSlowo(this.document, item, { szybki: ev.shiftKey, koszt: el.dataset.koszt === "reakcja" ? "reakcja" : "akcja" });
  }

  /** „Zacznij” przy formule: następne słowo zaczyna tę formułę. */
  static #zacznijFormule(ev, el) {
    const item = this.document.items.get(el.closest("[data-item-id]").dataset.itemId);
    return item && zacznijFormule(this.document, item);
  }

  /** „Zakończ” przy trwającej formule: karta efektów i koniec zaklęcia. */
  static #zakonczFormule() {
    return zakonczFormule(this.document);
  }

  /** A albo R przy Inwokacji i Wezwaniu (walka/wiara.mjs → inkantujModlitwe). */
  static #inkantujModlitwe(ev, el) {
    const item = this.document.items.get(el.closest("[data-item-id]").dataset.itemId);
    return item && inkantujModlitwe(this.document, item, { szybki: ev.shiftKey, koszt: el.dataset.koszt === "reakcja" ? "reakcja" : "akcja" });
  }

  /** „Doksologia” (A albo R) przy Litanii: zamyka Litanię jej Doksologią. */
  static #doksologia(ev, el) {
    const item = this.document.items.get(el.closest("[data-item-id]").dataset.itemId);
    return item && doksologia(this.document, item, { szybki: ev.shiftKey, koszt: el.dataset.koszt === "reakcja" ? "reakcja" : "akcja" });
  }

  /** „Wywołanie” (A albo R) w sekcji Wiary: Guślarz zamyka Litanię, ponawiając każde Wezwanie bez Wzmocnień. */
  static #wywolanie(ev, el) {
    return wywolanie(this.document, { szybki: ev.shiftKey, koszt: el.dataset.koszt === "reakcja" ? "reakcja" : "akcja" });
  }

  /** A albo R przy emocji w sekcji Dzikiej Magii: Skupienie Mocy (walka/emocje.mjs → skupienieMocy). */
  static #skupienie(ev, el) {
    return skupienieMocy(this.document, el.dataset.emocja, { szybki: ev.shiftKey, koszt: el.dataset.koszt === "reakcja" ? "reakcja" : "akcja" });
  }

  /** „Wyładowanie” (A albo R): wybór pasującej Emanacji i test przeciw Trudności równej skupionej Mocy. */
  static #wyladowanie(ev, el) {
    return wyladowanieMocy(this.document, { szybki: ev.shiftKey, koszt: el.dataset.koszt === "reakcja" ? "reakcja" : "akcja" });
  }

  /** „Rozładowanie” (reakcja Czarownika): zdejmuje punkty Mocy jednej emocji. */
  static #rozladowanie() {
    return rozladowanieMocy(this.document);
  }

  /** „Oczyszczenie” (reakcja Czarownika): Moc wybranej emocji wraca do 0. */
  static #oczyszczenie() {
    return oczyszczenie(this.document);
  }

  /** „Wybuch Mocy”: ręczny rzut na tabelę Wybuchu wybranej emocji. */
  static #wybuchMocy() {
    return wybuchReczny(this.document);
  }

  /** A albo R przy Pieśni Barda: test Magii z Występami przeciw Trudności Pieśni (walka/emocje.mjs → inkantujPiesn). */
  static #inkantujPiesn(ev, el) {
    const item = this.document.items.get(el.closest("[data-item-id]")?.dataset.itemId);
    return inkantujPiesn(this.document, item, { szybki: ev.shiftKey, koszt: el.dataset.koszt === "reakcja" ? "reakcja" : "akcja" });
  }

  /** „Rzuć” przy Oliwie, Pyle i Petardzie w panelu Alchemii (walka/preparaty.mjs → rzucPreparat). */
  static async #rzucPreparat(ev, el) {
    const item = this.document.items.get(el.closest("[data-item-id]")?.dataset.itemId);
    if (!item) return;
    const { rzucPreparat } = await import("../walka/preparaty.mjs");
    // Przyciski A i R (data-koszt); bez kosztu na przycisku: Akcja.
    return rzucPreparat(this.document, { receptura: item, szybki: ev.shiftKey, koszt: el.dataset.koszt === "reakcja" ? "reakcja" : "akcja" });
  }

  /** „Nałóż na broń” przy truciźnie w panelu Alchemii (walka/trucizny.mjs → truciznaNaBron). */
  static async #truciznaNaBron(ev, el) {
    const item = this.document.items.get(el.closest("[data-item-id]")?.dataset.itemId);
    if (!item) return;
    const { truciznaNaBron } = await import("../walka/trucizny.mjs");
    return truciznaNaBron(this.document, item, { szybki: ev.shiftKey, koszt: el.dataset.koszt === "reakcja" ? "reakcja" : "akcja" });
  }

  /** Klik w truciznę przy broni albo dłoni w ramce Ataki: po potwierdzeniu broń (dłoń) jest czysta. */
  static async #zmyjTrucizne(ev, el) {
    const gdzie = el.dataset.gdzie;
    const bron = gdzie === "bron" ? this.document.items.get(el.dataset.itemId) : null;
    const stan = bron ? bron.system.trucizna : gdzie === "usta" ? this.document.system.usta : this.document.system.dlonie?.[gdzie];
    if (!stan?.dawki) return;
    const ok = await foundry.applications.api.DialogV2.confirm(oknoDialogu({ window: { title: stan.nazwa || game.i18n.localize("EL.Trucizna.nazwa") },
      content: `<p>${foundry.utils.escapeHTML(game.i18n.format("EL.Trucizna.zmyjPytanie", { nazwa: stan.nazwa, ile: stan.dawki }))}</p>`, rejectClose: false }));
    if (!ok) return;
    const pusty = { receptura: "", nazwa: "", dawki: 0 };
    if (bron) await bron.update({ "system.trucizna": pusty });
    else if (gdzie === "usta") await this.document.update({ "system.usta": { ...pusty, wziete: 0 } });
    else await this.document.update({ [`system.dlonie.${gdzie}`]: pusty });
  }

  /** Próba testu ciągłego z ramki „Testy ciągłe” (walka/testy.mjs → testCiagly). */
  static #rzutCiaglego(ev, el) {
    const item = this.document.items.get(el.closest("[data-item-id]").dataset.itemId);
    return item && testCiagly(this.document, item, { szybki: ev.shiftKey });
  }

  static #rzutOkrzyku(ev, el) {
    const item = this.document.items.get(el.closest("[data-item-id]").dataset.itemId);
    // Przyciski A i R (data-koszt); bez kosztu na przycisku koszt z okrzyku.
    const koszt = ["akcja", "reakcja"].includes(el.dataset.koszt) ? el.dataset.koszt : null;
    return item && rzutOkrzyku(this.document, item, { szybki: ev.shiftKey, koszt });
  }

  /** Przyciski ataku: A zużywa Akcję, R (Atak Okazyjny) Reakcję. Karta bestii nie podaje kosztu: Akcja. */
  static #atak(ev, el) {
    const item = el.dataset.itemId ? this.document.items.get(el.dataset.itemId) : null;
    return atakuj(this.document, item, { szybki: ev.shiftKey, koszt: el.dataset.koszt ?? "akcja" });
  }

  /** Przyciski ładowania w wierszu broni: jeden krok Przeładowania za Akcję (A) albo Reakcję (R), karta w czacie. */
  static #naladuj(ev, el) {
    const item = this.document.items.get(el.dataset.itemId);
    return item && przeladuj(this.document, item, { koszt: el.dataset.koszt ?? "akcja" });
  }

  /**
   * Znaczek stanu ładowania: ręczne ustawienie bez kosztu. Lewy klik +1 (naładowana wraca do 0), prawy klik −1
   * (podpięty w _onRender).
   */
  static async #ladowanie(ev, el, zmiana = 1) {
    const item = this.document.items.get(el.dataset.itemId);
    if (!item) return;
    const s = item.system;
    const nowe = zmiana > 0 && s.ladowanie.naladowana ? { naladowanie: 0, zacieta: false } : poPrzeladowaniu(s, zmiana);
    return item.update({ "system.naladowanie": nowe.naladowanie, "system.zacieta": nowe.zacieta });
  }

  /** Trwa tworzenie Pięści (drugi klik nie tworzy drugich). */
  #tworzyPiesci = false;

  /** Nazwa „Atak bez broni”: tworzy na karcie Pięści z wartościami z zasad i otwiera je do edycji. */
  static async #piesciEdytuj() {
    if (!this.isEditable || this.#tworzyPiesci) return;
    this.#tworzyPiesci = true;
    try {
      const jest = this.document.items.find(i => i.type === "bron" && i.system.bezBroni);
      const piesci = jest ?? (await this.document.createEmbeddedDocuments("Item", [{
        name: game.i18n.localize("EL.Bron.piesci"), type: "bron", img: PIESCI.img, system: { ...PIESCI.system }
      }]))[0];
      piesci?.sheet.render(true);
    } finally {
      this.#tworzyPiesci = false;
    }
  }

  /** Dodaj wpis do listy (bonusy, archetypy, PD…). Domyślny wpis bierze się ze schematu pola. */
  static async #dodajWpis(ev, el) {
    const sciezka = el.dataset.sciezka;
    const pole = this.document.system.schema.getField(sciezka.replace(/^system\./, ""));
    const lista = foundry.utils.deepClone(foundry.utils.getProperty(this.document._source, sciezka) ?? []);
    lista.push(pole.element.getInitialValue());
    if (sciezka.endsWith("atrybuty")) lista[lista.length - 1] = "sila";
    await this.document.update({ [sciezka]: lista });
  }

  static async #usunWpis(ev, el) {
    // Krzyżyk w nagłówku rozwijanego wpisu: klik nie ma go przy okazji rozwinąć ani zwinąć.
    ev.preventDefault();
    const sciezka = el.dataset.sciezka;
    const lista = foundry.utils.deepClone(foundry.utils.getProperty(this.document._source, sciezka) ?? []);
    const indeks = Number(el.dataset.indeks);
    lista.splice(indeks, 1);
    // Rozwinięte wpisy PD pamiętają swój numer: po usunięciu wpisu następne przesuwają się o jeden.
    const przed = `wpis-${sciezka.split(".").at(-1)}-`;
    const otwarte = [...this.#otwarte].filter(id => id.startsWith(przed)).map(id => Number(id.slice(przed.length)));
    for (const i of otwarte) this.#otwarte.delete(`${przed}${i}`);
    for (const i of otwarte) if (i !== indeks) this.#otwarte.add(`${przed}${i > indeks ? i - 1 : i}`);
    await this.document.update({ [sciezka]: lista });
  }

  /** „Powtórz” na liście akcji Okna. */
  static #powtorzOkno(ev, el) {
    if (this.isEditable) return powtorzAkcje(this.document, el.dataset.wpis);
  }

  /** „Wykup” przy zebranej zniżce (dane w przycisku) albo „Wykup za PD” z listą do wyboru. */
  static #wykup(ev, el) {
    if (!this.isEditable) return;
    const { rodzaj, klucz, poziom } = el.dataset;
    return wykupZKartyPostaci(this.document, rodzaj ? { rodzaj, klucz, poziom } : null);
  }

  static #cofnijZakup(ev, el) {
    if (this.isEditable) return cofnijZakupZListy(this.document, el.dataset.wpis);
  }

  /** „+” na karcie: lista z kompendium, a z niej przycisk do własnego wpisu. `data-nowy`: jaki typ ma własny wpis, gdy inny niż na liście. */
  static async #itemDodaj(ev, el) {
    if (!this.isEditable) return;
    // Kopia: zanim użytkownik wybierze, karta może się odświeżyć i podmienić przycisk.
    const dane = { ...el.dataset };
    if (await wybierzPrzedmiot(this.document, dane.typ, dane)) await this.#utworz({ ...dane, typ: dane.nowy ?? dane.typ });
  }

  static #itemUtworz(ev, el) {
    return this.#utworz(el.dataset);
  }

  /** Pusty przedmiot na kartę, od razu otwarty do edycji. */
  async #utworz({ typ, rodzaj, miejsce, typMagii, archetyp, typId }) {
    const system = {};
    if (rodzaj) system.rodzaj = rodzaj;
    if (miejsce) system.miejsce = miejsce;
    if (typMagii) system.typMagii = typMagii;
    // Modlitwa z „+” przy Inwokacjach, Błogosławieństwach albo Przekleństwach dostaje ten rodzaj.
    const poleRodzaju = KOMPENDIA_DO_WYBORU[typ]?.poleRodzaju;
    if (poleRodzaju && rodzaj) { delete system.rodzaj; system[poleRodzaju] = rodzaj; }
    if (typ === "typ") system.archetyp = archetyp;
    let name = game.i18n.localize(`TYPES.Item.${typ}`);
    // Archetyp, którego brakuje typowi, bierze nazwę z typu.
    if (typ === "archetyp") name = wolnaNazwaArchetypu(this.document, archetyp || game.i18n.localize("EL.Archetyp.nowyArchetyp"));
    else if (typ === "typ") name = game.i18n.localize("EL.Archetyp.nowyTyp");
    const [item] = await this.document.createEmbeddedDocuments("Item", [{
      name, type: typ, system,
      ...(IKONY_PRZEDMIOTOW[typ] ? { img: IKONY_PRZEDMIOTOW[typ] } : {})
    }]);
    if (typId && item) await this.document.items.get(typId)?.update({ "system.archetyp": item.name });
    item?.sheet.render(true);
  }

  /** Plemię albo stan z listy. */
  static #itemWybierz(ev, el) {
    return this.isEditable && wybierzZListy(this.document, el.dataset.typ);
  }

  static #itemEdytuj(ev, el) {
    this.document.items.get(el.closest("[data-item-id]").dataset.itemId)?.sheet.render(true);
  }

  static async #itemUsun(ev, el) {
    const item = this.document.items.get(el.closest("[data-item-id]").dataset.itemId);
    if (!item) return;
    const ok = await foundry.applications.api.DialogV2.confirm(oknoDialogu({
      window: { title: game.i18n.localize("EL.Usun") },
      content: `<p>${game.i18n.format("EL.UsunPytanie", { nazwa: foundry.utils.escapeHTML(item.name) })}</p>`
        + (["archetyp", "typ"].includes(item.type) ? `<p class="wskazowka">${game.i18n.localize("EL.Archetyp.usunZdolnosci")}</p>` : "")
        + (["plemie", "stan"].includes(item.type) ? `<p class="wskazowka">${game.i18n.localize(`EL.Rozwoj.usunPoczatek.${item.type}`)}</p>` : "")
    }));
    if (ok) await item.delete();
  }

  /** „Postuj” z Roll20: opis przedmiotu/cechy na czat. */
  static async #itemPostuj(ev, el) {
    const item = this.document.items.get(el.closest("[data-item-id]").dataset.itemId);
    if (!item) return;
    const opis = await foundry.applications.ux.TextEditor.implementation.enrichHTML(item.system.opis ?? "", { relativeTo: item });
    const info = infoPrzedmiotu(item);
    const wymagania = item.system.wymagania
      ? `<p><strong>${game.i18n.localize("EL.Atut.wymagania")}:</strong> ${(await odnosnikiWymagan())(item.system.wymagania)}</p>` : "";
    const cechy = item.type === "bron" ? await foundry.applications.handlebars.renderTemplate(
      `systems/${SYSTEM_ID}/templates/czat/cechy-broni.hbs`,
      { cechy: opisaneCechy({ rodzaje: item.system.rodzaje, progStanu: item.system.progStanu, zaciecie: item.system.progZaciecia }) }
    ) : "";
    await naCzat(`<h3>${foundry.utils.escapeHTML(item.name)}</h3>${info ? `<p><em>${foundry.utils.escapeHTML(info)}</em></p>` : ""}${wymagania}${cechy}${opis}`,
      { aktor: this.document, nakladanie: item.type === "bron" ? null : daneNakladania(this.document, item) });
  }

  /** Zdolność z poziomu archetypu albo typu na czat. */
  static async #poziomNaCzat(ev, el) {
    ev.preventDefault(); // klik w ikonę nie rozwija opisu
    const item = this.document.items.get(el.closest("[data-item-id]").dataset.itemId);
    if (!item) return;
    const numer = Number(el.dataset.numer);
    const p = poziomyTypu(item.system)[numer - 1];
    if (!p) return;
    const tytul = foundry.utils.escapeHTML(`${item.name}: ${game.i18n.format("EL.Archetyp.poziomN", { numer })} – ${p.nazwa}`);
    const opis = await foundry.applications.ux.TextEditor.implementation.enrichHTML(p.opis ?? "", { relativeTo: item });
    const zdolnosc = this.document.items.find(i => i.type === "zdolnosc" && i.system.zrodlo === item.id && i.system.poziom === numer);
    await naCzat(`<h3>${tytul}</h3>${opis}`, { aktor: this.document, nakladanie: daneNakladania(this.document, zdolnosc) });
    // Zdolność bez ramki (Miraż, Analiza) gracz „używa”, pokazując ją na czacie: pamięć walki zapisuje to użycie.
    await this.document.zapiszZdarzenia?.([zdarzenieUzycia(p.nazwa)]);
    // Analiza (Alchemik 4): wskazany przeciwnik zostaje zapamiętany dla okna obrony (walka/znaczniki.mjs).
    await zapiszAnalize(this.document, p.nazwa);
  }

  /**
   * Ołówek przy poziomie: osiągnięty otwiera zdolność z karty, dalszy otwiera arkusz archetypu albo typu na tym poziomie.
   * Bez numeru („+” nad kolumną): pierwszy pusty poziom.
   */
  static #poziomEdytuj(ev, el) {
    ev.preventDefault();
    const items = this.document.items;
    const zdolnosc = items.get(el.dataset.zdolnosc);
    if (zdolnosc) return zdolnosc.sheet.render(true);
    return items.get(el.closest("[data-item-id]").dataset.itemId)?.sheet.pokazPoziom(Number(el.dataset.numer) || null);
  }

  /** Plus i minus przy efekcie czasowym. Zejście poniżej jednej tury kończy efekt. */
  static async #efektTury(ev, el) {
    const item = this.document.items.get(el.closest("[data-item-id]").dataset.itemId);
    if (!item) return;
    const tury = item.system.tury + Number(el.dataset.zmiana);
    return tury > 0 ? item.update({ "system.tury": tury }) : item.delete();
  }

  /* ---------- Obszary na mapie (walka/obszary.mjs) ---------- */

  static #obszarPoloz() {
    return polozZKarty(this.document);
  }

  /** Region obszaru z wiersza panelu (null, gdy zniknął albo scena się zmieniła). */
  static #obszar(el) {
    const region = regionObszaru(el.closest("[data-obszar]")?.dataset.obszar);
    if (!region) ui.notifications.warn(game.i18n.localize("EL.Obszar.brakSceny"));
    return region;
  }

  static #obszarZaznacz(ev, el) {
    const region = ArkuszPostaci.#obszar(el);
    if (region) zaznaczZetonyObszaru(region);
  }

  static #obszarNaloz(ev, el) {
    const region = ArkuszPostaci.#obszar(el);
    if (region) return nalozZObszaru(region);
  }

  static #obszarTura(ev, el) {
    const region = ArkuszPostaci.#obszar(el);
    if (region) return przedluzObszar(region, 1);
  }

  static #obszarUsun(ev, el) {
    const region = ArkuszPostaci.#obszar(el);
    if (region) return usunObszar(region);
  }

  /** „Wybuch” przy Minie: ktoś wszedł na Minę (karta wybuchu, Mina znika; walka/obszary-petardy.mjs). */
  static async #obszarWybuch(ev, el) {
    const region = ArkuszPostaci.#obszar(el);
    if (!region) return;
    const { wybuchMiny } = await import("../walka/obszary-petardy.mjs");
    return wybuchMiny(region);
  }

  static async #krwawienieDodaj() {
    return this.document.nalozKrwawienie({ reczny: true });
  }

  /** Plus i minus przy poziomie albo czasie jednego Krwawienia (data-pole: poziom albo tury). */
  static async #krwawienieZmien(ev, el) {
    const k = this.document.krwawienia.find(x => x.id === el.closest("[data-krwawienie]").dataset.krwawienie);
    const { pole, zmiana } = el.dataset;
    if (k) return this.document.zmienKrwawienie(k.id, { [pole]: k[pole] + Number(zmiana) });
  }

  static async #krwawienieUsun(ev, el) {
    return this.document.zmienKrwawienie(el.closest("[data-krwawienie]").dataset.krwawienie, { poziom: 0 });
  }

  /**
   * „Zatamuj”: jeden udany test Medycyny tamuje wszystkie Krwawienia naraz (odpowiedzi graczy, gracze 7,
   * docs/ODPOWIEDZI-GRACZY.md). U umierającej postaci zniknięcie ostatniego Krwawienia uruchamia kartę rany
   * (hook deleteActiveEffect w tales-of-eleora.mjs).
   */
  static async #krwawienieZatamuj() {
    const aktor = this.document;
    const ile = aktor.krwawienia.length;
    if (!ile) return;
    await naCzat(game.i18n.format("EL.Krwawienie.zatamowane", { nazwa: foundry.utils.escapeHTML(aktor.name), ile }), { aktor });
    return aktor.ustawStan("krwawienie", 0);
  }

  static async #itemPrzelacz(ev, el) {
    ev.preventDefault();
    const item = this.document.items.get(el.closest("[data-item-id]").dataset.itemId);
    const pole = el.dataset.pole;
    if (item) await item.update({ [`system.${pole}`]: !foundry.utils.getProperty(item.system, pole) });
  }

  /* ---------- Ekwipunek (postac/ekwipunek.mjs) ---------- */

  #rzecz(el) {
    return this.isEditable ? this.document.items.get(el.closest("[data-item-id]")?.dataset.itemId) : null;
  }

  /** „+” przy ramce, do której pasuje kilka rodzajów rzeczy: najpierw pytanie, co dodać, potem lista z kompendium. */
  static async #rzeczDodaj(ev, el) {
    if (!this.isEditable) return;
    const opcje = {
      uzbrojenie: { bron: {}, tarcza: {}, kolczanPas: { typ: "przedmiot" } },
      naSobie: { pancerz: {}, ubior: { typ: "przedmiot", wlasne: "ubior" }, ozdoba: { typ: "przedmiot", wlasne: "ozdoba" } },
      schowek: { przedmiot: { miejsce: "schowek" }, bron: { miejsce: "schowek" }, tarcza: { miejsce: "schowek" } }
    }[el.dataset.ramka];
    const co = await foundry.applications.api.DialogV2.wait(oknoDialogu({
      window: { title: game.i18n.localize("EL.Ekwipunek.coDodac") }, content: "", rejectClose: false,
      buttons: Object.keys(opcje).map((k, nr) => ({ action: k, label: game.i18n.localize(`EL.Ekwipunek.dodaj.${k}`), default: !nr }))
    }));
    if (!opcje[co]) return;
    // Rzecz z kompendium zna swoje miejsce; własny wpis trafia do ramki, przy której kliknięto „+”.
    const { typ = co, miejsce, wlasne } = opcje[co];
    if (await wybierzPrzedmiot(this.document, typ, { miejsce })) await this.#utworz({ typ, miejsce: miejsce ?? wlasne });
  }

  /** „Dobądź” i „W ręku”: Dobycie za Reakcję; z Shiftem sama zmiana, bez Reakcji. */
  static #rzeczDobadz(ev, el) {
    const item = this.#rzecz(el);
    if (!item || ArkuszPostaci.#wTrakcie.has(item.uuid)) return;
    // Szybki drugi klik nie zużyje drugiej Reakcji.
    ArkuszPostaci.#wTrakcie.add(item.uuid);
    return dobadz(this.document, item, { bezReakcji: ev.shiftKey }).finally(() => ArkuszPostaci.#wTrakcie.delete(item.uuid));
  }

  /** „Podnieś” przy rzuconej broni: Dobycie za Reakcję, a „Odebranie”: darmowe; z Shiftem sama zmiana, bez Reakcji. */
  static #rzeczPodnies(ev, el) {
    const item = this.#rzecz(el);
    if (!item || ArkuszPostaci.#wTrakcie.has(item.uuid)) return;
    ArkuszPostaci.#wTrakcie.add(item.uuid);
    return podnies(this.document, item, { koszt: ev.shiftKey ? "brak" : el.dataset.action === "rzeczOdbierz" ? "darmowa" : "reakcja" }).finally(() => ArkuszPostaci.#wTrakcie.delete(item.uuid));
  }

  static #rzeczZwroc(ev, el) {
    const item = this.#rzecz(el);
    return item && zwroc(item);
  }

  static #rzeczRozpakuj(ev, el) {
    const item = this.#rzecz(el);
    if (!item || ArkuszPostaci.#wTrakcie.has(item.uuid)) return;
    // Szybki drugi klik nie rozpakuje zestawu jeszcze raz.
    ArkuszPostaci.#wTrakcie.add(item.uuid);
    return rozpakuj(this.document, item).finally(() => ArkuszPostaci.#wTrakcie.delete(item.uuid));
  }

  static #wTrakcie = new Set();

  /** Kosz przy preparacie: jedna sztuka, a receptura zostaje. */
  static async #sztukaUsun(ev, el) {
    const item = this.#rzecz(el), skad = el.closest("[data-item-id]").dataset.skad;
    if (!item) return;
    const ok = await foundry.applications.api.DialogV2.confirm(oknoDialogu({
      window: { title: game.i18n.localize("EL.Usun") },
      content: `<p>${game.i18n.format("EL.Ekwipunek.usunSztuke", { nazwa: foundry.utils.escapeHTML(item.name) })}</p>`
    }));
    if (ok) await wyrzucSztuke(item, skad);
  }

  /**
   * „Podnieś” przy zdolności z darmowym poziomem (Trening Bojowy, Wzrost Mocy): przy kilku umiejętnościach okno wyboru,
   * potem umiejętność o 1 poziom wyżej, a zdolność zapamiętuje wybór; koszt PD liczy kosztPostaci. Limitu z poziomu
   * atrybutu karta nie sprawdza.
   */
  static async #darmowyPodnies(ev, el) {
    ev.preventDefault(); // klik nie rozwija opisu poziomu
    const aktor = this.document;
    const item = aktor.items.get(el.closest("[data-zdolnosc-id]")?.dataset.zdolnoscId);
    if (!item) return;
    const nr = Number(el.dataset.nr);
    const d = darmowePoziomy(item.system)[nr];
    if (!d || d.poziom > 0) return;
    let umiejetnosc = d.umiejetnosc;
    if (!umiejetnosc) {
      const e = foundry.utils.escapeHTML;
      umiejetnosc = await foundry.applications.api.DialogV2.prompt(oknoDialogu({
        window: { title: `${item.name}: ${game.i18n.localize("EL.Rozwoj.wybierzUmiejetnosc")}` },
        content: `<p>${e(game.i18n.localize("EL.Rozwoj.podniesOpis"))}</p><select name="umiejetnosc">${d.opcje.map(k =>
          `<option value="${k}">${e(game.i18n.localize(UMIEJETNOSCI[k]?.etykieta ?? k))} (${aktor.system.umiejetnosci[k]?.poziom ?? 0})${
            limitDarmowego(k, aktor.system.umiejetnosci[k]?.poziom, aktor.system.atrybuty).ponad ? `, ${e(game.i18n.localize("EL.Rozwoj.ponadLimitKrotko"))}` : ""}</option>`).join("")}</select>`,
        ok: { label: game.i18n.localize("EL.Rozwoj.podnies"), callback: (_, przycisk) => przycisk.form.elements.umiejetnosc.value },
        rejectClose: false
      }));
      if (!umiejetnosc) return;
    }
    // Szybki podwójny klik: drugi czeka, aż skończy się pierwszy zapis, i nie podnosi drugi raz (zajęty poziom).
    const klucz = `${item.uuid}:${nr}`;
    if (ArkuszPostaci.#podnoszone.has(klucz)) return;
    ArkuszPostaci.#podnoszone.add(klucz);
    try {
      // Po oknie wyboru stan mógł się zmienić: sprawdź jeszcze raz, czy poziom jest wolny.
      if (darmowePoziomy(item.system)[nr]?.poziom > 0) return;
      const wynik = podniesDarmowy(item.system, nr, umiejetnosc, aktor.system.umiejetnosci[umiejetnosc]?.poziom);
      if (!wynik) return;
      // Najpierw zapamiętaj wybór, potem podnieś umiejętność.
      await item.update({ "system.wybor": wynik.wybor });
      await aktor.update({ [`system.umiejetnosci.${umiejetnosc}.poziom`]: wynik.poziom });
      // Limit z poziomu atrybutu: ostrzeżenie, nie blokada (karta i tak oznaczy umiejętność czerwoną ikoną).
      const limit = limitDarmowego(umiejetnosc, wynik.poziom - 1, aktor.system.atrybuty);
      if (limit.ponad) ui.notifications.warn(game.i18n.format("EL.Rozwoj.ponadLimit", {
        umiejetnosc: game.i18n.localize(UMIEJETNOSCI[umiejetnosc]?.etykieta ?? umiejetnosc), poziom: limit.poziom, limit: limit.limit }));
    } finally {
      ArkuszPostaci.#podnoszone.delete(klucz);
    }
  }

  /** Darmowe poziomy, które właśnie się zapisują (`uuid zdolności:nr`). */
  static #podnoszone = new Set();

  /** Cofnięcie darmowego poziomu: umiejętność traci ten poziom (jeśli wciąż go ma), a „Podnieś” wraca. */
  static async #darmowyCofnij(ev, el) {
    ev.preventDefault();
    const aktor = this.document;
    const item = aktor.items.get(el.closest("[data-zdolnosc-id]")?.dataset.zdolnoscId);
    if (!item) return;
    const nr = Number(el.dataset.nr);
    const d = darmowePoziomy(item.system)[nr];
    if (!d?.umiejetnosc) return;
    const wynik = cofnijDarmowy(item.system, nr, aktor.system.umiejetnosci[d.umiejetnosc]?.poziom);
    if (!wynik) return;
    await item.update({ "system.wybor": wynik.wybor });
    if (wynik.poziom !== null) await aktor.update({ [`system.umiejetnosci.${wynik.umiejetnosc}.poziom`]: wynik.poziom });
  }

  /** Przyciski z sekcji Bitwa (akcje, Zasłona, Odpoczynek, resety…). */
  static async #akcja(ev, el) {
    const a = this.document;
    switch (el.dataset.akcja) {
      case "uzyjAkcji": return a.uzyjAkcji();
      case "uzyjReakcji": return a.uzyjReakcji();
      case "nowaTura": return a.nowaTura();
      case "przygotowanie": return a.przygotowanie();
      case "zaslona": return a.uzyjZaslony();
      case "celowanie": return a.celuj();
      case "oznaczenie": return a.celuj({ oznaczenie: true });
      case "wyczyscCele": return a.wyczyscCele();
      case "odpoczynek": return odpoczynek(a);
      case "podroz": return podroz(a);
      case "relacje": return relacje(a);
      case "poszukiwania": return poszukiwania(a);
      case "praca": return praca(a);
      case "trening": return trening(a);
      case "opieka": return opieka(a);
      case "nowyTydzien": return nowyTydzienOkna(a);
      case "noweOkno": return noweOknoPostaci(a);
      case "inicjatywa": return a.rollInitiative({ createCombatants: true });
      case "atakBezBroni": return atakuj(a, null, { szybki: ev.shiftKey, koszt: el.dataset.koszt ?? "akcja" });
      case "magiczneGesty": return a.magiczneGesty();
      // Początek sesji: kości poza limitem z Woli (Szczęściarz) wracają do pełna.
      case "heroizmSesji": return a.update({ "system.heroizm.sesji": a.system.heroizm.sesjiMax });
      // Kości Brawury: początek tygodnia (do limitu z Lwiej Brawury) i +1 za obronę dobrego imienia.
      // Nowy tydzień: dokładnie limit; niewykorzystane kości przepadają.
      case "odnowBrawure": return a.update({ "system.heroizm.brawura": a.system.heroizm.brawuraMax });
      case "zdobadzBrawure": return a.update({ "system.heroizm.brawura": dodajBrawure(a.system.heroizm.brawura, a.system.heroizm.brawuraMax) });
      // Łzy Svara: ręczne wydanie (−1) i odnowienie (licznik Odpoczynków od nowa).
      case "wydajLze": {
        const w = wydajZasob(a.system.heroizm, "lza");
        return w && a.update({ [w.pole]: w.wartosc });
      }
      case "odnowLzy": return a.update({ "system.heroizm.lzyZuzyte": 0, [`flags.${SYSTEM_ID}.odpoczynkiLez`]: 0 });
      case "zdolnosc": {
        // Pozycja z listy akcji i reakcji (indeks z ostatniego renderu).
        const z = this.#zdolnosci[Number(el.dataset.indeks)];
        return z && uzyjZdolnosci(a, z, { szybki: ev.shiftKey, wariant: el.dataset.wariant ?? null });
      }
      case "rzutObrony": return rzutObrony(a, el.dataset.reakcja, { szybki: ev.shiftKey });
      case "tabelaRan": return a.sprawdzRane();
      // Koniec trwającego zaklęcia (bez niego sam reset Koncentracji) i Zerwanie (walka/magia.mjs).
      case "resetKoncentracji": return koniecZaklecia(a);
      case "zerwijZaklecie": return zerwijZaklecie(a, "reczne");
      case "resetZdrowia":
        await a.update({ "system.zdrowie.fizyczne": 0, "system.zdrowie.obuchowe": 0, "system.zdrowie.magia": 0, "system.zatrucie.wartosc": 0 });
        return naCzat(game.i18n.format("EL.Czat.resetZdrowia", { nazwa: a.name }), { aktor: a });
      case "odswiezKompendium": return oknoOdswiezania([a]);
      case "przywrocUstawienia": {
        const ok = await foundry.applications.api.DialogV2.confirm(oknoDialogu({
          window: { title: game.i18n.localize("EL.ModDomyslne.przywroc") },
          content: `<p>${game.i18n.localize("EL.ModDomyslne.przywrocPytanie")}</p>`
        }));
        if (!ok) return;
        const pola = ramkiUstawien().flatMap(r => r.pola);
        return a.update(Object.fromEntries(pola.map(p => [`system.${p.pole}`, a.system.schema.getField(p.pole).getInitialValue({})])));
      }
      case "resetModyfikatorow": {
        // Jak „Resetowanie Modyfikatorów” w Roll20: modyfikatory grup, atrybutów, walki i statystyk.
        const zm = { "system.modyfikatory.fizyczny": 0, "system.modyfikatory.psychiczny": 0, "system.modyfikatory.globalny": 0 };
        for (const k of ["obrona", "zaslona", "parowanie", "unik", "pancerz", "odpornosc", "hart", "zwinnosc", "odskok"]) zm[`system.${k}.mod`] = 0;
        zm["system.walka.modAtaku"] = 0;
        zm["system.walka.cele"] = [];
        zm["system.walka.poteznyAtak"] = 0;
        zm["system.walka.zamach"] = false;
        zm["system.walka.unieruchomienie"] = false;
        zm["system.walka.brudnaSztuczka"] = "";
        zm["system.magia.mocMod"] = 0;
        zm["system.magia.koncentracjaMod"] = 0;
        for (const k of Object.keys(ATRYBUTY)) zm[`system.atrybuty.${k}.mod`] = 0;
        await a.update(zm);
        await a.ustawStan("zmeczenie", 0);
        return naCzat(game.i18n.format("EL.Czat.resetModyfikatorow", { nazwa: a.name }), { aktor: a });
      }
    }
  }

  /** Przełącznik panelu Ataki / Magia / Alchemia / Okrzyki; wybór zapamiętuje postać. */
  #panel = null;

  static async #panelWalki(ev, el) {
    const panel = el.dataset.panel;
    if (!PANELE_WALKI[panel]) return;
    if (this.isEditable) {
      this.#panel = null;
      return this.document.setFlag(SYSTEM_ID, "panelWalki", panel);
    }
    this.#panel = panel;
    return this.render();
  }

  /** Gwiazdka przy akcji: przypnij na górze listy albo odepnij. */
  static async #ulubiona(ev, el) {
    if (!this.isEditable) return;
    const klucz = el.dataset.klucz;
    const klucze = [...(this.document.getFlag(SYSTEM_ID, "ulubione") ?? [])];
    const i = klucze.indexOf(klucz);
    if (i >= 0) klucze.splice(i, 1); else klucze.push(klucz);
    return this.document.setFlag(SYSTEM_ID, "ulubione", klucze);
  }

  /** Lewy klik: +1 poziom stanu, prawy (contextmenu) obsługiwany w _onRender przez data-action też. */
  static async #stan(ev, el) {
    const zmiana = Number(el.dataset.zmiana) || 1;
    // Klik na karcie to decyzja gracza albo MG: odporność na stan (efekt `odpornoscNaStan`) go nie zatrzymuje.
    return this.document.zmienStan(el.dataset.stan, zmiana, { reczny: true });
  }

  /** Ręczna zmiana poziomu Celowania na wpisie listy celów (0–3, bez kosztu akcji). */
  static async #celPoziom(ev, el) {
    const cele = foundry.utils.deepClone(this.document._source.system.walka.cele ?? []);
    const w = cele[Number(el.closest("[data-indeks]").dataset.indeks)];
    if (!w) return;
    w.poziom = Math.max(0, Math.min(this.document.limitCelowania, w.poziom + Number(el.dataset.zmiana)));
    await this.document.update({ "system.walka.cele": cele });
  }

  /** Klik w nazwę celu: pokaż jego żeton na scenie (przesunięcie widoku i ping). */
  static async #celPokaz(ev, el) {
    const w = this.document.system.walka.cele[Number(el.closest("[data-indeks]").dataset.indeks)];
    const zeton = w?.token ? fromUuidSync(w.token)?.object : null;
    if (!zeton || zeton.scene !== canvas.scene) return;
    await canvas.animatePan({ x: zeton.center.x, y: zeton.center.y });
    canvas.ping(zeton.center);
  }

  /* ---------- Przeciąganie ---------- */

  /**
   * Aktor upuszczony na kartę trafia na listę celów Celowania (z poziomem 0), a bestia upuszczona na ramkę
   * „Towarzysze” zostaje Zwierzęcym Towarzyszem.
   */
  async _onDropActor(event, actor) {
    if (!this.isEditable || !actor || actor === this.document) return null;
    if (event.target?.closest?.("[data-strefa=\"towarzysze\"]") && Array.isArray(this.document.system.towarzysze)) return this.#dodajTowarzysza(actor);
    return this.document.dodajCel({
      token: actor.isToken ? actor.token.uuid : "", aktor: actor.uuid,
      nazwa: actor.isToken ? actor.token.name : actor.name, img: actor.isToken ? actor.token.texture.src : actor.img
    });
  }

  /**
   * Rzecz upuszczona na inną ramkę Ekwipunku zmienia miejsce, a w swojej ramce tylko kolejność (postac/ekwipunek.mjs → przenies).
   * Rzecz spoza karty trafia do schowka, gdy upuszczono ją na ramkę schowka; w innych ramkach zostaje przy swoim miejscu.
   */
  async _onDropItem(event, item) {
    const ramka = event.target?.closest?.("[data-ramka-miejsca]")?.dataset.ramkaMiejsca;
    if (!this.isEditable || !RAMKI.includes(ramka) || !["bron", "pancerz", "tarcza", "przedmiot", "receptura"].includes(item.type)) return super._onDropItem(event, item);
    if (item.parent?.uuid === this.document.uuid) {
      const { skad } = foundry.applications.ux.TextEditor.implementation.getDragEventData(event) ?? {};
      const cel = this.document.items.get(event.target.closest("[data-item-id]")?.dataset.itemId) ?? null;
      return przenies(this.document, item, ramka, { skad, cel });
    }
    const nowy = await super._onDropItem(event, item);
    // Pojedyncza rzecz z rozpakowanego zestawu innej postaci nie liczy się w zakupach jako cały zestaw.
    if (nowy?.flags?.[SYSTEM_ID]?.zestaw) await nowy.update({ [`flags.${SYSTEM_ID}.zestaw`]: null });
    const miejsce = ramka === "schowek" && nowy ? miejscePoUpuszczeniu(nowy, ramka) : null;
    if (miejsce) await nowy.update(nowy.type === "receptura" ? { "system.wSchowku": nowy.system.ilosc, "system.wPasie": 0, "system.wPlecaku": 0 } : { "system.miejsce": miejsce });
    return nowy;
  }

  /**
   * Bestia na listę towarzyszy. Towarzysz to zawsze osobny aktor świata z żetonem powiązanym, żeby obrażenia, efekty
   * i więź trafiały w tę jedną bestię: bestia z kompendium jest importowana, a bestia z listy aktorów albo z żetonu
   * kopiowana; nazwa mówi czyja (np. „Wilk (Ala)”). Oryginał zostaje bez zmian: MG dalej
   * stawia z niego wrogie, niepowiązane żetony, które nie dostają premii właściciela ani więzi. Bestia, która już jest towarzyszem tej postaci, nie robi kopii.
   */
  async #dodajTowarzysza(actor) {
    const L = k => game.i18n.localize(k);
    if (actor.type !== "bestia") return ui.notifications.warn(L("EL.Towarzysz.tylkoBestia"));
    const postac = this.document;
    if (!actor.pack && !actor.isToken && (postac.system.towarzysze ?? []).includes(uuidSwiata(actor))) return null;
    if (!game.user.can("ACTOR_CREATE")) return ui.notifications.warn(L("EL.Towarzysz.brakImportu"));
    const nazwa = game.i18n.format("EL.Towarzysz.nazwaKopii", { bestia: actor.isToken ? actor.token.name : actor.name, postac: postac.name });
    // Towarzysz stoi po stronie właściciela (flanka, Osaczenie), a bestia ma zwykle żeton wrogi.
    const { disposition } = postac.prototypeToken;
    let bestia;
    if (actor.pack) {
      // keepId: false, bo Foundry domyślnie zostawia id z kompendium i drugi import podmieniłby towarzysza innej postaci.
      bestia = await game.actors.importFromCompendium(game.packs.get(actor.pack), actor.id, {}, { keepId: false });
      if (!bestia) return null;
      await bestia.update({ name: nazwa, "prototypeToken.name": nazwa, "prototypeToken.actorLink": true, "prototypeToken.appendNumber": false,
        "prototypeToken.disposition": disposition });
    } else {
      // Żeton niepowiązany: kopia jego stanu (Zdrowie, efekty); toObject daje dane aktora żetonu.
      const dane = actor.toObject();
      delete dane._id;
      // Liczniki Komend i ogłoszona śmierć więzi dotyczą oryginału, nie nowego towarzysza.
      for (const f of ["atakiKomend", "smiercWiezi"]) delete dane.flags?.[SYSTEM_ID]?.[f];
      Object.assign(dane, { name: nazwa, folder: game.actors.get(actor.id)?.folder?.id ?? null });
      dane.prototypeToken = { ...(dane.prototypeToken ?? {}), name: nazwa, actorLink: true, appendNumber: false, disposition };
      bestia = await Actor.implementation.create(dane);
      if (!bestia) return null;
    }
    return postac.update({ "system.towarzysze": dodajTowarzysza(postac.system.towarzysze, uuidSwiata(bestia)) });
  }

  static async #towarzyszOtworz(ev, el) {
    const b = fromUuidSync(el.closest("[data-uuid]").dataset.uuid, { strict: false });
    return b?.sheet?.render(true);
  }

  static async #towarzyszUsun(ev, el) {
    const uuid = el.closest("[data-uuid]").dataset.uuid;
    return this.document.update({ "system.towarzysze": usunTowarzysza(this.document.system.towarzysze, uuid) });
  }

  /** MG: gracze tej postaci dostają prawa właściciela do towarzysza (rzuty, ruch żetonu). */
  static async #towarzyszWlasnosc(ev, el) {
    if (!game.user.isGM) return;
    const b = fromUuidSync(el.closest("[data-uuid]").dataset.uuid, { strict: false });
    if (!b) return;
    const wlasciciel = CONST.DOCUMENT_OWNERSHIP_LEVELS.OWNER;
    const ids = bezWlasnosci(this.document.ownership, b.ownership, game.users.contents, wlasciciel);
    if (ids.length) await b.update(Object.fromEntries(ids.map(id => [`ownership.${id}`, wlasciciel])));
  }

  async _onDragStart(event) {
    const li = event.currentTarget.closest?.("[data-item-id]") ?? event.target.closest("[data-item-id]");
    const item = li && this.document.items.get(li.dataset.itemId);
    if (!item) return super._onDragStart(event);
    event.dataTransfer.setData("text/plain", JSON.stringify({ ...item.toDragData(), ...(li.dataset.skad ? { skad: li.dataset.skad } : {}) }));
  }
}
