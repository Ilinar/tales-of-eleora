/**
 * Model danych postaci (typy „postac” i „bn”). Pola odwzorowują kartę z Roll20.
 * Wartości wyliczane (pule, Zdrowie, Obrona…) dopisuje rules/pochodne.mjs w prepareDerivedData.
 */
import { SYSTEM_ID, ATRYBUTY, UMIEJETNOSCI, STANY, MODYFIKATORY_DOMYSLNE, AKCJE_NA_TURE, REAKCJE_NA_TURE, EMOCJE_PODSTAWOWE, dlaTowarzysza } from "../config.mjs";
import { policzPochodne, policzPochodneBestii, migrujZaslone, liczbaZaslon } from "../rules/pochodne.mjs";
import { efektyAtutow, dzialaPrzedmiot, wlaczWarunki } from "../rules/atuty.mjs";
import { liczbaLez } from "../rules/heroizm.mjs";
import { premiaInstrumentu } from "../rules/bard.mjs";
import { skryptyAtutow } from "../rules/skrypty.mjs";
import { stanPamieci, dodajLiczby, zPamieci } from "../rules/pamiec.mjs";
import { metryWRundzie } from "../rules/zdarzenia-akcji.mjs";
import { kosztPostaci, MNOZNIK_TYPU, FLAGA_TRENINGI } from "../rules/rozwoj.mjs";
import { sumaKorekt } from "../rules/wykup.mjs";
import { TWORZENIE_DOMYSLNE, TRYBY_LIMITU } from "../rules/tworzenie.mjs";
import { migrujCelowanie } from "../rules/celowanie.mjs";
import { obrazeniaImprowizowanej } from "../rules/bron.mjs";
import { liczbaSerii } from "../rules/sprawcy.mjs";
import { tatuazePostaci, liczbaAktywnychTatuazy } from "../rules/tatuaze.mjs";
import { poSzarzy } from "../rules/polozenie.mjs";
import { rozlozEkwipunek } from "../rules/miejsca.mjs";

const f = foundry.data.fields;
const liczba = (initial = 0, opcje = {}) => new f.NumberField({ required: true, nullable: false, integer: true, initial, ...opcje });
const ulamek = (initial = 0) => new f.NumberField({ required: true, nullable: false, initial });
const tekst = (initial = "") => new f.StringField({ required: true, blank: true, initial });
/** Tryb limitu atutów: PD, liczba sztuk albo bez limitu (rules/tworzenie.mjs). */
const trybLimitu = () => new f.StringField({ required: true, blank: false, initial: "pd", choices: TRYBY_LIMITU });
/** Lista nazwanych bonusów {nazwa, wartosc}, jak sloty „+ Dodaj bonus” w Roll20. */
const bonusy = () => new f.ArrayField(new f.SchemaField({ nazwa: tekst(), wartosc: liczba() }));
/** Trucizna na broni albo dłoni (rules/trucizny.mjs): id receptury postaci, nazwa trucizny i dawki, które zostały. */
export const trucizna = () => new f.SchemaField({ receptura: tekst(), nazwa: tekst(), dawki: liczba(0, { min: 0 }) });
/** Lista kluczy atrybutów dodawanych do wartości (sloty „+ Dodaj atrybut” w Roll20). */
const atrybutyBonusowe = () => new f.ArrayField(new f.StringField({ required: true, blank: true, initial: "" }));

/** Stałe modyfikatory postaci (zakładka „Ustawienia”): wartości początkowe z zasad, stany osobno dla każdego zakresu. */
function modDomyslne() {
  const pola = {}, stany = {};
  for (const [k, def] of Object.entries(MODYFIKATORY_DOMYSLNE)) pola[k] = liczba(def.wartosc);
  for (const [id, def] of Object.entries(STANY)) {
    if (def.kosci) stany[id] = new f.SchemaField(Object.fromEntries(def.kosci.map(k => [k.zakres, liczba(k.wartosc)])));
  }
  return new f.SchemaField({ ...pola, stany: new f.SchemaField(stany) });
}

export class PostacData extends foundry.abstract.TypeDataModel {
  static defineSchema() {
    const atrybuty = {};
    for (const k of Object.keys(ATRYBUTY)) {
      atrybuty[k] = new f.SchemaField({ wartosc: liczba(1, { min: 0 }), mod: liczba() });
    }
    const umiejetnosci = {};
    for (const k of Object.keys(UMIEJETNOSCI)) {
      umiejetnosci[k] = new f.SchemaField({ poziom: liczba(0, { min: 0 }), bonus: liczba(), bonusy: bonusy() });
    }
    const wpisyPd = () => new f.ArrayField(new f.SchemaField({ nazwa: tekst(), wartosc: liczba(), opis: tekst() }));

    return {
      atrybuty: new f.SchemaField(atrybuty),
      umiejetnosci: new f.SchemaField(umiejetnosci),
      modyfikatory: new f.SchemaField({ fizyczny: liczba(), psychiczny: liczba(), globalny: liczba() }),
      modDomyslne: modDomyslne(),
      specjalneRzuty: new f.ArrayField(new f.SchemaField({ nazwa: tekst(), kosci: liczba(), prog: liczba(4, { min: 1, max: 6 }) })),
      // Czas wolny (rules/okno.mjs): akcje Okna w tym tygodniu, czy był już Odpoczynek, akcje w tym Oknie (Niespokojna dusza).
      okno: new f.SchemaField({
        akcje: liczba(0, { min: 0 }), odpoczynek: new f.BooleanField({ initial: false }),
        historia: new f.ArrayField(new f.StringField({ required: true, blank: false })),
        // Zapis akcji z wynikami (rules/dziennik-okna.mjs); `wybor`: co powtarza przycisk „Powtórz”, pusty = bez przycisku.
        dziennik: new f.ArrayField(new f.SchemaField({
          id: tekst(), akcja: tekst(), nazwa: tekst(), wynik: tekst(), poprzednie: new f.BooleanField({ initial: false }),
          liczy: new f.BooleanField({ initial: true }), wybor: new f.ObjectField()
        }))
      }),

      // Plemię, Stan, Archetypy i Typy to przedmioty (Itemy) na aktorze, nie pola tekstowe.
      opis: new f.SchemaField({ tekst: new f.HTMLField({ required: true, blank: true, initial: "" }) }),
      pd: new f.SchemaField({
        // PD z cech negatywnych i wydane PD liczą się z karty; `rozchody` to ręczne poprawki wydanych PD.
        start: liczba(TWORZENIE_DOMYSLNE.pdStart), bonus: liczba(),
        przychody: wpisyPd(), rozchody: wpisyPd(),
        // Poziomy kupione przyciskiem „Wykup” (rules/wykup.mjs). Do wydanych PD dolicza się tylko `korekta`:
        // różnica między kosztem wpisanym ręcznie a wyliczonym (`cena`); `powod`: dopisek człowieka.
        // `klucz`: atrybut, umiejętność albo id przedmiotu typu; `wiadomosc`: karta Treningu, z której był zakup.
        zakupy: new f.ArrayField(new f.SchemaField({
          id: tekst(), rodzaj: tekst("umiejetnosc"), klucz: tekst(), nazwa: tekst(), poziom: liczba(1, { min: 0 }),
          cena: liczba(0, { min: 0 }), znizka: liczba(0, { min: 0 }), wiadomosc: tekst(),
          korekta: liczba(), powod: tekst()
        }))
      }),
      // Limity na atuty w kreatorze: liczba PD albo sztuk, zależnie od trybu; nowa postać bierze je (i PD na start) z ustawień świata (documents/actor.mjs).
      tworzenie: new f.SchemaField({
        limitCech: liczba(TWORZENIE_DOMYSLNE.limitCech, { min: 0 }),
        limitZdolnosci: liczba(TWORZENIE_DOMYSLNE.limitZdolnosci, { min: 0 }),
        limitAtutow: liczba(TWORZENIE_DOMYSLNE.limitAtutow, { min: 0 }),
        limitNegatywnych: liczba(TWORZENIE_DOMYSLNE.limitNegatywnych, { min: 0 }),
        trybCech: trybLimitu(), trybZdolnosci: trybLimitu(), trybAtutow: trybLimitu(), trybNegatywnych: trybLimitu(),
        // Najwyższy atrybut, poziom typu i liczba archetypów przy tworzeniu (kreator tylko ostrzega).
        maxAtrybut: liczba(TWORZENIE_DOMYSLNE.maxAtrybut, { min: 0 }),
        maxPoziomTypu: liczba(TWORZENIE_DOMYSLNE.maxPoziomTypu, { min: 0 }),
        maxArchetypow: liczba(TWORZENIE_DOMYSLNE.maxArchetypow, { min: 0 }),
        zakonczone: new f.BooleanField({ initial: false })
      }),

      zdrowie: new f.SchemaField({
        fizyczne: liczba(0, { min: 0 }), obuchowe: liczba(0, { min: 0 }), magia: liczba(0, { min: 0 }),
        sposob: tekst("czlowiek"), atrybuty: atrybutyBonusowe(), bonusy: bonusy(),
        mutacje1: liczba(0, { min: 0 }), mutacje2: liczba(0, { min: 0 })
      }),
      zatrucie: new f.SchemaField({ wartosc: liczba(0, { min: 0 }), atrybuty: atrybutyBonusowe(), bonusy: bonusy() }),
      pancerz: new f.SchemaField({ mod: liczba() }),
      odpornosc: new f.SchemaField({ mod: liczba() }),
      // `warunkowe`: „Obrona Warunkowa” z Roll20 (kości do zaznaczenia w oknie obrony), `opis`: „Opis Obrony”.
      obrona: new f.SchemaField({ mod: liczba(), atrybuty: atrybutyBonusowe(), bonusy: bonusy(), warunkowe: bonusy(), opis: tekst() }),
      // `ile`: Zasłony użyte od początku tury (nowa tura zeruje); dawne pole `uzyta: true` = 1 (migrateData).
      // `przeciw`: uuid aktora, przeciw któremu działa Zasłona z Przyjęcia (nowa tura czyści; rules/pochodne.mjs).
      // `bezPremii`: Falująca Zasłona, która liczy się jak Zasłona, ale nie daje jej premii.
      zaslona: new f.SchemaField({ ile: liczba(0, { min: 0 }), przeciw: tekst(), bezPremii: new f.BooleanField(), podstawa: liczba(1), mod: liczba(), atrybuty: atrybutyBonusowe(), bonusy: bonusy() }),
      parowanie: new f.SchemaField({ podstawa: liczba(1), mod: liczba(), atrybuty: atrybutyBonusowe(), bonusy: bonusy() }),
      unik: new f.SchemaField({ atrybut: tekst("zrecznosc"), mod: liczba(), atrybuty: atrybutyBonusowe(), bonusy: bonusy() }),
      // Sekcja „Wyzwolenie” z Roll20: Hart (Intelekt + Wola + Splendor), Zwinność (Siła + Zręczność), Odskok (Zwinność).
      hart: new f.SchemaField({ mod: liczba(), atrybuty: atrybutyBonusowe(), bonusy: bonusy() }),
      zwinnosc: new f.SchemaField({ mod: liczba(), atrybuty: atrybutyBonusowe(), bonusy: bonusy() }),
      odskok: new f.SchemaField({ mod: liczba(), atrybuty: atrybutyBonusowe(), bonusy: bonusy() }),
      ruch: new f.SchemaField({ sposob: tekst("podstawowy"), atrybut: tekst(), bonusy: bonusy() }),
      // Limit ciężaru (udźwig) = Siła + poprawka; `mod` to ręczna poprawka limitu.
      ciezar: new f.SchemaField({ wlasny: ulamek(0), mod: ulamek(0) }),
      splendor: new f.SchemaField({ bazowy: liczba() }),
      // `sesji`: kości na tę sesję poza limitem z Woli (Szczęściarz, rules/heroizm.mjs).
      // `brawura`: Kości Brawury (Lwia Brawura), `lzyZuzyte`: wydane Łzy Svara (do wydania: `lzy`, rules/pochodne.mjs).
      heroizm: new f.SchemaField({ wartosc: liczba(0, { min: 0 }), sesji: liczba(0, { min: 0 }), brawura: liczba(), lzyZuzyte: liczba(0, { min: 0 }) }),

      akcje: new f.SchemaField({ wartosc: liczba(AKCJE_NA_TURE) }),
      reakcje: new f.SchemaField({ wartosc: liczba(REAKCJE_NA_TURE) }),
      walka: new f.SchemaField({
        modAtaku: liczba(),
        // Celowanie na wybranych przeciwnikach (rules/celowanie.mjs). Pusty token i aktor = „dowolny cel”.
        // Oznaczenie (Strzelec) i Precyzja (reakcja broni, przebicie Pancerza) dotyczą wpisu, nie każdego ataku.
        cele: new f.ArrayField(new f.SchemaField({
          token: tekst(), aktor: tekst(), nazwa: tekst(), img: tekst(),
          poziom: liczba(0, { min: 0 }), oznaczenie: new f.BooleanField({ initial: false }),
          precyzja: liczba(0, { min: 0 })
        })),
        // Reakcja broni Potężny Atak: obrażenia do następnego ataku w tej turze.
        poteznyAtak: liczba(0, { min: 0 }),
        // Reakcja broni Zamach: następny atak obejmuje kilka celów (rules/atuty.mjs, limitCelowAtaku).
        zamach: new f.BooleanField({ initial: false }),
        // Reakcja broni Unieruchomienie i wybrany efekt Brudnych Sztuczek: przygotowany następny atak (rules/reakcje-bojowe.mjs).
        unieruchomienie: new f.BooleanField({ initial: false }),
        brudnaSztuczka: tekst(),
        polFlankaAtak: liczba(1), flankaAtak: liczba(2), polFlankaObr: liczba(0), flankaObr: liczba(0),
        inicjatywaBonus: liczba(), biegMod: liczba(),
        // „Specjalne Właściwości Ataku” z Roll20: kości do zaznaczenia w oknie każdego ataku.
        wlasciwosci: bonusy()
      }),

      // Ustawienia Magii z Roll20. Zaklęcia to Itemy „zaklecie”; Moc i Koncentrację liczy rules/magia.mjs.
      magia: new f.SchemaField({
        atrybut: tekst("wola"), umiejetnosc: tekst(""), atrybuty: atrybutyBonusowe(),
        bonusyMocy: bonusy(), mocMod: liczba(),
        atrybutKoncentracji: tekst("wola"), bonusyKoncentracji: bonusy(),
        koncentracjaMod: liczba(),               // spada przy Inkantacji, wraca do 0 po końcu albo Zerwaniu zaklęcia
        gesty: bonusy(), adnotacje: tekst(),
        gestyGotowe: new f.BooleanField({ initial: false }),  // użyto reakcji Magiczne Gesty przed Inkantacją
        // Trwające zaklęcie (docs/MAGIA-PROJEKT.md, część 2; rules/magia.mjs, walka/magia.mjs). `forma`: „” = nic
        // nie trwa, inaczej klucz z config.FORMY_MAGII; `zrodlo`: id zaklęcia, formuły albo Inwokacji; `kroki`:
        // kolejne Inkantacje; `wTurze`: czy w tej turze postaci była Inkantacja; `karta`: ile kroków objęła ostatnia
        // karta efektów.
        inkantacja: new f.SchemaField({
          forma: tekst(""), zrodlo: tekst(), nazwa: tekst(),
          kroki: new f.ArrayField(new f.SchemaField({
            przedmiot: tekst(), nazwa: tekst(), rodzaj: tekst(), miejsce: liczba(0, { min: 0 }),
            wzmocnienia: liczba(0, { min: 0 }), sukcesy: liczba(0, { min: 0 }), trudnosc: liczba(0, { min: 0 }),
            udany: new f.BooleanField({ initial: true }), wiadomosc: tekst()
          })),
          wTurze: new f.BooleanField({ initial: false }),
          karta: liczba(0, { min: 0 })
        }),
        // Skupiona Moc Dzikiej Magii w każdej emocji (config.EMOCJE_PODSTAWOWE).
        emocje: new f.SchemaField(Object.fromEntries(EMOCJE_PODSTAWOWE.map(k => [k, liczba(0, { min: 0 })]))),
        // Pierwsza Emocja Dzikiego Maga (skrypt `pierwszaEmocja`): klucz z config.EMOCJE_PODSTAWOWE albo „”. Okno
        // Wyładowania zaznacza wtedy samo pozycję tej zdolności, a karta Ataku Okazyjnego pomija Inkantacje tej emocji.
        pierwszaEmocja: tekst("")
      }),
      alchemia: new f.SchemaField({ mod: liczba() }),
      // Trucizna na gołych dłoniach (Mazari, Tatuaż Skorpiona): receptura, nazwa i dawki każdej dłoni (rules/trucizny.mjs).
      dlonie: new f.SchemaField({ prawa: trucizna(), lewa: trucizna() }),
      // Trucizna w ustach (Tatuaż Mazari: Żaba, rules/tatuaze.mjs): `wziete` to dawki w chwili wzięcia do ust.
      usta: new f.SchemaField({ receptura: tekst(), nazwa: tekst(), dawki: liczba(0, { min: 0 }), wziete: liczba(0, { min: 0 }) }),

      // Zwierzęcy Towarzysze: uuid aktorów świata (rules/towarzysze.mjs). Bestia nie ma tego pola.
      towarzysze: new f.ArrayField(new f.StringField({ required: true, blank: false })),

      // Zapamiętane wybory gracza (rules/znaczniki.mjs): Okrzyk pozycji listy akcji (Wybrany Okrzyk; klucz to nazwa
      // pozycji, wartość to id Okrzyku), przeciwnicy Analizy (Alchemik 4, działa ostatni) i emocja, której Moc dopisują
      // na końcu tury Spokojne Skupienie i Wolność od Emocji.
      wybory: new f.SchemaField({
        okrzyki: new f.ObjectField(), analiza: new f.ArrayField(new f.StringField({ required: true, blank: false })),
        emocjaSpokoju: tekst("")
      }),
      sakiewka: new f.SchemaField({ gryfy: liczba(), grosze: liczba() }),
      notatki: new f.SchemaField({ ekwipunek: tekst(), schowek: tekst(), bn: tekst() })
    };
  }

  /** Stare pola Celowania (jedna liczba na każdy atak) → lista celów; stare pole Zasłony `uzyta` → licznik `ile`. */
  static migrateData(dane) {
    migrujCelowanie(dane?.walka);
    migrujZaslone(dane?.zaslona);
    return super.migrateData(dane);
  }

  /** Dane do formuł (inicjatywa itp.): system aktora z wartościami wyliczonymi. */
  prepareDerivedData() {
    const przedmioty = this.parent?.items ?? [];
    const pancerze = [], tarcze = [], zEfektami = [];
    let ciezar = 0, splendor = 0;
    // Miejsca na rzeczy (rules/miejsca.mjs) ma postać i BN, bestia nie.
    const uklad = this.parent?.type === "bestia" ? null : rozlozEkwipunek(przedmioty);
    // Ciężar tego, co postać niesie, w podziale na rodzaje (rozbicie na karcie, rules/pochodne.mjs).
    const niesie = { tarcze: 0, bron: 0, przedmioty: 0 };
    for (const i of przedmioty) {
      const s = i.system;
      const gdzie = uklad?.miejsca.get(i.id);
      const odlozone = gdzie === "schowek" || gdzie === "rzucone";
      // W ręku jest tylko broń i tarcza z uzbrojenia albo z pasa: z plecaka, schowka i z ziemi trzeba ją najpierw wziąć.
      if (odlozone || gdzie === "plecak") {
        if (i.type === "bron") s.zalozona = false;
        if (i.type === "tarcza") s.uzywana = false;
      }
      if (i.type === "przedmiot") s.wSchowku = gdzie === "schowek";
      if (odlozone && i.type !== "przedmiot") continue;
      if (["cecha", "zdolnosc", "plemie", "efekt"].includes(i.type)) zEfektami.push(i);
      else if (i.type === "pancerz") { if (s.zalozony) { pancerze.push(s); ciezar += s.ciezar; } }
      else if (i.type === "tarcza") { if (s.uzywana) { tarcze.push(s); niesie.tarcze += s.ciezar; } }
      else if (i.type === "bron") {
        niesie.bron += s.ciezar;
        // Efekty broni: w Ekwipunku (Skalpel, Karabela), z `efektyWRece` tylko założonej (Wąsata).
        if (s.efekty?.length && (!s.efektyWRece || s.zalozona)) zEfektami.push({ name: i.name, system: { efekty: s.efekty } });
      }
      else if (i.type === "przedmiot") {
        if (s.miejsce !== "schowek" && !s.wSchowku) niesie.przedmioty += s.ciezar * Math.max(1, s.ilosc);
        if ((s.miejsce === "ubior" || s.miejsce === "ozdoba") && dzialaPrzedmiot(s)) splendor += s.splendor;
        if (s.efekty.length && dzialaPrzedmiot(s)) zEfektami.push({ name: i.name, system: { efekty: s.efekty } });
      }
    }
    ciezar += niesie.tarcze + niesie.bron + niesie.przedmioty;
    // Efekty atutów, zdolności, plemienia, noszonych przedmiotów i efekty czasowe zostają w danych (wyliczone), korzystają z nich testy, atak i obrona.
    // Czytamy je z przedmiotów na aktorze, nie z kompendium.
    // Automatyczny warunek „w Szale” (pole `gdy`): stan postaci włącza efekty z `zawsze: false`.
    // Efekty dla Zwierzęcego Towarzysza (pole `towarzysz`) nie działają u właściciela: czyta je okno rzutu towarzysza
    // i Komenda Broń się (rules/towarzysze.mjs).
    // Pole „towarzysz” zostawione po zmianie rodzaju efektu (np. pula → limit) nie wyłącza efektu u właściciela.
    const efekty = efektyAtutow(zEfektami);
    // Pamięć walki (rules/pamiec.mjs): warunki „po Przygotowaniu”, „po Ataku”… i liczby dla `zaKazde` (Ataki w tej rundzie,
    // metry w tej turze). Poza walką warunki pamięci nie działają, a liczby z pamięci są 0.
    const walka = this.parent?.stanPamieciWalki?.() ?? null;
    const { spelnione, liczby } = stanPamieci(walka?.pamiec ?? null, walka?.klucze ?? {}, {
      metry: walka?.metry ?? 0,
      // Zawsze w ruchu: metry z całej rundy (zapis po każdym ruchu, walka/zdarzenia-akcji.mjs), co najmniej te z tej tury.
      metryRunda: Math.max(metryWRundzie(zPamieci(walka?.pamiec, "metryRundy"), walka?.klucze?.runda ?? null), walka?.metry ?? 0),
      straconeZdrowie: (Number(this.zdrowie?.fizyczne) || 0) + (Number(this.zdrowie?.obuchowe) || 0),
      // Używane tarcze, które mają Ciężar (Specjalizacja w Tarczy: −1 Ciężaru za każdą).
      tarczeZCiezarem: tarcze.filter(t => (Number(t.ciezar) || 0) > 0).length,
      // Kości z założonego Pancerza (Żelazne Skrzydła): Średni 2, Ciężki 3, najcięższy z założonych.
      koscPancerza: Math.max(0, ...pancerze.map(p => ({ sredni: 2, ciezki: 3 })[p.kategoria] ?? 0)),
      // Emocje ze skupioną Mocą w sekcji Dzika Magia (Przeładowanie Mocą: +1 m Ruchu za każdą).
      skupioneEmocje: Object.values(this.magia?.emocje ?? {}).filter(v => (Number(v) || 0) > 0).length,
      celowanie: (this.walka?.cele ?? []).filter(c => (Number(c.poziom) || 0) > 0).length,
      obrazeniaImprowizowanej: obrazeniaImprowizowanej(przedmioty),
      // Seria (Snajper): Powalenia z kolejnych ataków (rules/sprawcy.mjs).
      powaleniaSeria: liczbaSerii(zPamieci(walka?.pamiec, "seria")),
      // Tatuaże Mazari na karcie i te, które teraz działają (rules/tatuaze.mjs).
      ...this._tatuaze(przedmioty)
    });
    // Efekty dla towarzysza z warunkiem z pamięci właściciela (Wyczucie Sterowania: po Sterowaniu w tej rundzie) są
    // zaznaczone w oknie towarzysza, gdy warunek jest spełniony.
    this.atutyTowarzysza = wlaczWarunki(efekty.filter(dlaTowarzysza), spelnione);
    // Szarża i rozpęd z metrów przebytych w tej turze (rules/polozenie.mjs → poSzarzy; Trofeum z Dzika: skrypt `krotkaSzarza`)
    // i koniec ostatniej tury bez przeciwnika obok (flaga od MG, walka/polozenie-tury.mjs). Poza walką tych warunków nie ma.
    const krotka = przedmioty.some(i => i.type === "przedmiot" && i.system?.skrypt === "krotkaSzarza" && dzialaPrzedmiot(i.system));
    const zMetrow = walka ? { poSzarzy: poSzarzy(walka.metry, { krotka }), przebyteCzteryMetry: (Number(walka.metry) || 0) >= 4,
      koniecTuryBezPrzeciwnika: !!this.parent?.getFlag?.(SYSTEM_ID, "bezPrzeciwnikaNaKoniecTury") } : {};
    // Na postaci trwa efekt maści (receptura rodzaju „masc” z „Nałóż”), a postać nie używa tarczy: Tatuaż Raka.
    const mascBezTarczy = !tarcze.length && przedmioty.some(i => i.type === "efekt" && i.system?.aktywna !== false && i.flags?.[SYSTEM_ID]?.rodzajPreparatu === "masc");
    // Premia oddana innej postaci (Analiza Bitewna): dopóki tamta ma efekt, pozycja jest odznaczona. Wpis postaci, której
    // już nie ma (usunięty aktor albo żeton), się nie liczy; przed wczytaniem świata liczy się każdy.
    const premiaNieOddana = !Object.values(this.parent?.getFlag?.(SYSTEM_ID, "oddanePremie") ?? {})
      .some(uuid => !globalThis.game?.ready || !!globalThis.fromUuidSync?.(uuid, { strict: false }));
    this.atuty = dodajLiczby(wlaczWarunki(efekty.filter(e => !dlaTowarzysza(e)),
      { szal: !!this.parent?.stany?.szal, zaslona: liczbaZaslon(this.zaslona) > 0 || !!this.zaslona?.bezPremii, premiaNieOddana, mascBezTarczy,
        poUnieruchomieniu: !!this.walka?.unieruchomienie,
        bezSkupionejEmocji: !Object.values(this.magia?.emocje ?? {}).some(v => (Number(v) || 0) > 0), ...spelnione, ...zMetrow }), liczby);
    // Skrypty atutów i zdolności z poziomów (rules/skrypty.mjs), które działają stale: Specjalizacja w Broni: Krótka, Wybicie…
    // Noszony przedmiot też może mieć skrypt (Trofeum z Wilka); „aktywna” przedmiotu to „noszony”, więc liczy dzialaPrzedmiot.
    // Efekt nałożony (pole `czasowy.skrypty` źródła, Litanie) daje swoje skrypty, dopóki trwa.
    this.skrypty = skryptyAtutow([...przedmioty.filter(i => i.type === "cecha" || i.type === "zdolnosc"
      || (i.type === "przedmiot" && i.system.skrypt && dzialaPrzedmiot(i.system))).map(i => i.type === "przedmiot" ? { name: i.name, id: i.id, system: { skrypt: i.system.skrypt } } : i),
    ...przedmioty.filter(i => i.type === "efekt" && i.system.aktywna !== false)
      .flatMap(i => (i.system.skrypty ?? []).map(skrypt => ({ name: i.name, id: i.id, system: { skrypt } })))]);
    // Premia Instrumentu do Koncentracji Barda (Muzyka Duszy): najlepszy noszony Instrument albo głos z Pieśniarzem.
    this._policz({ pancerze, tarcze, ciezar, niesie, nadmiar: uklad?.nadmiar, splendor, atuty: this.atuty, lzy: liczbaLez(przedmioty), instrument: premiaInstrumentu(przedmioty),
      stany: this.parent?.stany ?? {} });
  }

  /**
   * Tatuaże Mazari: ile ich postać ma (Nowy Tatuaż) i ile działa (Alchemiczna Skóra): trwa efekt preparatu, który je
   * aktywował (receptura z „Nałóż”, preparat atutu), albo trucizna leży na broni, dłoni lub w ustach.
   */
  _tatuaze(przedmioty) {
    const drogi = tatuazePostaci(przedmioty);
    if (!drogi.length) return { tatuazeMazari: 0, tatuazeAktywne: 0 };
    const efekty = przedmioty.filter(i => i.type === "efekt" && i.system?.aktywna !== false);
    const miejsca = [
      ...(przedmioty.some(i => i.type === "bron" && i.system?.zalozona && (Number(i.system.trucizna?.dawki) || 0) > 0) ? ["bron"] : []),
      ...["prawa", "lewa"].filter(k => (Number(this.dlonie?.[k]?.dawki) || 0) > 0),
      ...((Number(this.usta?.dawki) || 0) > 0 ? ["usta"] : [])
    ];
    return { tatuazeMazari: drogi.length, tatuazeAktywne: liczbaAktywnychTatuazy(drogi, {
      rodzajeEfektow: efekty.map(i => i.flags?.[SYSTEM_ID]?.rodzajPreparatu).filter(Boolean),
      preparaty: efekty.map(i => i.system?.preparat?.skrypt).filter(Boolean), miejscaTrucizny: miejsca }) };
  }

  /** Wyliczenia właściwe dla typu (postać/BN albo bestia). */
  _policz(przedmioty) {
    const rozwoj = kosztPostaci({
      atrybuty: this.atrybuty, umiejetnosci: this.umiejetnosci, przedmioty: this.parent?.items ?? [], efekty: przedmioty.atuty ?? [],
      treningi: this.parent?.flags?.[SYSTEM_ID]?.[FLAGA_TRENINGI] ?? [],
      mnoznik: Number(game.settings.get(SYSTEM_ID, "kosztPoziomuTypu")) || MNOZNIK_TYPU,
      limitNegatywnych: this.tworzenie.limitNegatywnych, trybNegatywnych: this.tworzenie.trybNegatywnych
    });
    const korektyPd = sumaKorekt(this.pd.zakupy, z => z.rodzaj === "typ" ? this.parent?.items.get(z.klucz)?.system.poziom
      : z.rodzaj === "atrybut" ? this.atrybuty[z.klucz]?.wartosc : this.umiejetnosci[z.klucz]?.poziom);
    policzPochodne(this, { ...przedmioty, rozwoj, korektyPd });
  }
}

/**
 * Bestia: ten sam schemat co postać (dzięki temu walka, obrona, obrażenia i stany działają bez zmian)
 * plus blok z Bestiariusza. Inne wartości domyślne: Życie = Krzepa², Ruch = Krzepa, Wola i Charyzma 0.
 */
export class BestiaData extends PostacData {
  static defineSchema() {
    const schemat = super.defineSchema();
    const zmienDomyslne = (sciezka, wartosc) => { sciezka.split(".").reduce((pole, k) => pole.fields[k], { fields: schemat }).initial = wartosc; };
    zmienDomyslne("zdrowie.sposob", "bestia");
    zmienDomyslne("ruch.sposob", "krzepa");
    zmienDomyslne("pd.start", 0);
    zmienDomyslne("atrybuty.wola.wartosc", 0);
    zmienDomyslne("atrybuty.charyzma.wartosc", 0);
    delete schemat.towarzysze;
    schemat.bestia = new f.SchemaField({
      typ: tekst(), wystepowanie: tekst(),
      trudnosc: liczba(0, { min: 0 }),
      akcje: liczba(AKCJE_NA_TURE, { min: 0 }), reakcje: liczba(REAKCJE_NA_TURE, { min: 0 }),
      modAtaku: liczba(), modObrazen: liczba()
    });
    return schemat;
  }

  _policz(przedmioty) {
    policzPochodneBestii(this, przedmioty);
  }
}
