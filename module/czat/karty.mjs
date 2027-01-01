/**
 * Karty czatu testów, ataków i obrony. Dane karty leżą we flagach wiadomości (`flags.tales-of-eleora.karta`),
 * a HTML jest z nich renderowany przy każdej zmianie. Zmiany idą jako „operacje” (op): wykonuje je właściciel
 * wiadomości albo, przez socket, aktywny MG.
 */
import { SYSTEM_ID, CZESCI_CIALA } from "../config.mjs";
import { ocenTest, odmianaSukcesow, zmienLiczbeKosci } from "../rules/wynik.mjs";
import { efektOkrzyku } from "../rules/magia.mjs";
import { rozstrzygnijAtak, rozstrzygnijSpor, premiaZaskoczenia } from "../rules/starcie.mjs";
import { policzObrazenia, stanyZBroni, stanyZAtutow, polaczStany, penetracjaZPrzebic, skladnikiObrazen } from "../rules/obrazenia.mjs";
import { cechyBroni } from "../rules/bron.mjs";
import { preparatyCelu, obrazeniaKontry, atakiOkazyjne, skutkiTrafien, obrazeniaKietlicza, stanyPrzyPudle, zatrucieZaFizyczne, kopiaPeka } from "../rules/skrypty.mjs";
import { ochronaZAtutow } from "../rules/atuty.mjs";
import { listaNakladania } from "../rules/efekty-czasowe.mjs";
import { wydajHeroizm, wydajZasob } from "../rules/heroizm.mjs";
import { wykonaj, zarejestruj, wykonajUMG, zarejestrujWKolejce, uprawniony, autorWiarygodny, wykonawcaMoze, wiadomoscDoZapisu } from "./socket.mjs";
import { zapiszZastosowanie, zarejestrujRodzajCofania, podepnijNapisy, oznaczCofnieteSamo, cofnietoSamo } from "./cofanie.mjs";
import { poTrafieniu, poPowaleniu } from "../walka/pamiec.mjs";
import { uuidSwiata } from "../rules/towarzysze.mjs";
import { obrazeniaNaLinii, obrazeniaAtakuNaWylot } from "../rules/linia.mjs";
import { leczenieOdpoczynku, skutekOdpoczynku } from "../rules/odpoczynek.mjs";
import { zmeczenieKarty, zmeczenieZTempa } from "../rules/podroz.mjs";
import { rozdzielLeczenie, zarobekPracy, walki, kradziez, dodajDoSakiewki } from "../rules/okno.mjs";
import { doliczPoZmianie, stanKartyCiaglego } from "../rules/ciagly.mjs";
import { znizkaTreningu, zebranaZnizka, dopiszZnizke, pdNaPoziom, treningNauki } from "../rules/trening.mjs";
import { FLAGA_TRENINGI } from "../rules/rozwoj.mjs";
import { zmienWynikAkcji } from "../rules/dziennik-okna.mjs";
import { opcjaPostaci, kupPoziom, cofnijZakup, potwierdzZakup, poprawCeneZakupu, zakupPonizej } from "../postac/wykup.mjs";
import { wynikiWobecCelu } from "../rules/celowanie.mjs";
import { opisKoncaStanu, silaPostaci } from "./koniec-stanu.mjs";
import { koniecStanu } from "../rules/koniec-stanu.mjs";

const SZABLON = `systems/${SYSTEM_ID}/templates/czat/karta.hbs`;

export function kartaZWiadomosci(message) {
  return foundry.utils.deepClone(message.getFlag(SYSTEM_ID, "karta") ?? null);
}

/* ---------- Wyliczenia na podstawie danych karty ---------- */

/**
 * Ocena karty: kości testu razem z kośćmi ze Wsparcia; krytyczna porażka wspierającego oblewa test.
 * Sukcesy spoza kości: Heroizm (`dodatkowe`), automatyczne (`auto`, np. okrzyk) i różnica do sukcesów wpisanych ręcznie
 * (`korekta`; ujemna wyklucza krytyczny sukces).
 * `nrCelu`: karta ataku jednym testem na kilka celów liczy wobec celu 2+ pulę bez kości z Celowania pierwszego celu
 * (`atak.kosciCelowania`, ostatnie kości puli; rules/celowanie.mjs → wynikiWobecCelu).
 */
export function ocenKarte(karta, nrCelu = 0) {
  const wsparcie = karta.wsparcie ?? [];
  return ocenTest({
    wyniki: [...wynikiWobecCelu(karta.wyniki, karta.atak?.kosciCelowania, nrCelu), ...wsparcie.flatMap(w => w.wyniki)], trudnosc: karta.trudnosc,
    dodatkowe: (Number(karta.dodatkowe) || 0) + (Number(karta.auto) || 0) + (Number(karta.korekta) || 0),
    prog: karta.prog ?? 4, krytycznySukces: karta.krytycznySukces && !(karta.korekta < 0), porazkaWsparcia: wsparcie.some(w => w.krytyczna)
  });
}

/** Czy na kartę można jeszcze dać Wsparcie (zwykły test umiejętności lub atrybutu, limit pomocników). */
export function moznaWesprzec(karta) {
  return karta.rodzaj === "test" && !!karta.test && !karta.odpowiedz && !karta.wspiera && !karta.odpoczynek && !karta.podroz
    && (karta.wsparcie?.length ?? 0) < game.settings.get(SYSTEM_ID, "limitWsparcia");
}

/**
 * Numer celu na karcie ataku. Cel może być kopią wpisu karty (z obroną podaną wprost), więc bez tego samego obiektu
 * szuka po żetonie i aktorze; -1, gdy celu nie ma.
 */
export function nrCeluKarty(karta, cel) {
  const cele = karta.atak?.cele ?? [];
  const i = cele.indexOf(cel);
  return i >= 0 ? i : cele.findIndex(c => (c.token ?? "") === (cel.token ?? "") && (c.aktor ?? "") === (cel.aktor ?? ""));
}

/**
 * Wynik ataku dla jednego celu (po obronie): trafienie, Przebicie, obrażenia, stany z broni.
 * @returns {null|{trafienie:boolean, przebicie:number, obrazenia?:object[], stany?:string[]}}
 */
export function wynikCelu(karta, cel, ocena = ocenKarte(karta)) {
  const o = cel.obrona;
  if (!o) return null;
  // Atak jednym testem na kilka celów: kości z Celowania pierwszego celu nie liczą się wobec pozostałych (odpowiedzi
  // graczy, gracze 3, docs/ODPOWIEDZI-GRACZY.md).
  // Postać na linii strzału nie rzuca obrony i nie zależy od sukcesów (Na Wylot liczy je dla głównego celu).
  if (cel.linia && karta.atak.efekty?.linia) return wynikNaLinii(karta, cel, ocena);
  const nrKosci = (karta.atak.kosciCelowania ?? 0) > 0 ? nrCeluKarty(karta, cel) : 0;
  if (nrKosci > 0) ocena = ocenKarte(karta, nrKosci);
  const r = rozstrzygnijAtak({ sukcesyAtaku: ocena.sukcesy, obrona: o.sukcesy, automatyczneTrafienie: o.automatyczne });
  const b = karta.atak.bron;
  const e = karta.atak.efekty ?? {};
  // Ataki Okazyjne z karty (Wystawienie, Kontratak, Trening Towarzysza, Riposta, Finta, Mistrz Wojny…): przyciski.
  const okazje = atakiOkazyjne(e, o.okazje, r.trafienie, { reakcja: o.reakcja, celowaniePrzed: cel.celowaniePrzed ?? 0, zeSceny: cel.okazjeZSceny });
  // Mordercza Celność: Odporność celu mniejsza za zużyte Celowanie (we wszystkich obrażeniach tego ataku).
  const minusOdpornosci = e.minusOdpornosci ?? 0;
  const zOkazji = okazje.length ? { okazje } : {};
  if (!r.trafienie) {
    // Chybienie: obrażenia dla atakującego ze zdolności obrońcy (Walnięcie Tarczą, Żółwia Przewaga) i przekierowanie
    // ataku po Uniku (Przekierowanie).
    const kontra = obrazeniaKontry(o.kontra ?? [], { reakcja: o.reakcja, sukcesyAtaku: ocena.sukcesy, sukcesyObrony: o.sukcesy, trafienie: false });
    const zObrony = { ...(kontra.length ? { kontra } : {}), ...(o.przekierowanie && o.reakcja === "unik" ? { przekierowanie: o.przekierowanie } : {}), ...zOkazji };
    // Litania Nieuniknionego Ognia (skrypt efektu na atakującym): chybiony atak i tak Podpala (przycisk na karcie).
    const przyPudle = stanyPrzyPudle(e);
    // Przytłaczająca Siła: chybiony atak i tak zadaje obrażenia Obuchowe (połowa Siły), przez Odporność.
    if (!(e.pudlo > 0)) return { ...r, ...zObrony, ...(przyPudle.length ? { stany: przyPudle } : {}) };
    const pudlo = policzObrazenia({ typ: "obuchowe", bazowe: e.pudlo, odpornosc: e.bezOchrony ? 0 : o.odpornosc, minusOdpornosci, oszolomiony: o.oszolomiony, ochrona: o.ochrona });
    return { ...r, obrazenia: [pudlo], stany: przyPudle, pudlo: true, ...zObrony };
  }
  // Rozpoznanie Gruntu: obrażenia broni 0 (zadają je tylko Przebicia i premie), a trafienie daje atakującemu Celowanie +1
  // na trafionym (przycisk na karcie). `bezObrazen`: zapis z kart ataku sprzed tej zmiany, liczony tak samo.
  const zerujBron = !!(e.zerujBron || e.bezObrazen);
  const celowanie = !!(e.celowaniePoTrafieniu || e.bezObrazen);
  // Przebicie Pancerza: z broni (rodzaje + pole „penetracjaMod”), z okna ataku (Precyzja, efekty atutów) i z Przebić
  // tego celu (Czyste Cięcia: efekt „bron: penetracjaPrzebic”, znany dopiero po obronie).
  const wspolne = {
    // Pierwsze otrzymane trafienie w walce: Pancerz z atutu (Rzemiosło: Garbarz, Płatnerz), zapisany przy obronie.
    // Atak, który pomija Pancerz i Odporność (efekt `bron: nieuniknione`, Litania Niepowstrzymanego Gniewu).
    pancerz: e.bezOchrony ? 0 : o.pancerz + (o.pierwszePancerz ?? 0), odpornosc: e.bezOchrony ? 0 : o.odpornosc, minusOdpornosci, oszolomiony: o.oszolomiony, ochrona: o.ochrona,
    penetracja: (b.penetracja ?? 0) + (e.premiaPenetracji ?? 0) + penetracjaZPrzebic(e.penetracjaPrzebic, r.przebicie),
    nadwyzka: (b.nadwyzka ?? 0) + (e.nadwyzka ?? 0)
  };
  // Odrzucenie: Przebicia nie zwiększają obrażeń, tylko przesuwają przeciwnika (1 metr za każde, jak Odepchnięcie).
  // Jedno Kłucie: gdy penetracja zdejmuje cały Pancerz celu, Przebicia liczą się podwójnie.
  const podwojne = !!e.podwojnePrzebicia && wspolne.pancerz <= wspolne.penetracja;
  // Rzut preparatem: Przebicia zadają obrażenia tylko przy Podpaleniu (rules/rzut.mjs → bronRzutu).
  // Schwytanie, Powalenie i Oślepienie z Brudnych Sztuczek: stan zamiast obrażeń z Przebić.
  const przebicieObrazen = e.odrzucenie || e.przebiciaBezObrazen || (e.rzut && !e.rzut.przebicia) ? 0 : r.przebicie * (podwojne ? 2 : 1);
  // Premia za pierwsze trafienie w walce (Rzemiosło: Miecznik): tylko pierwszy cel karty, któremu zadano obrażenia.
  const nrCelu = karta.atak.cele.indexOf(cel);
  const pierwszy = (e.premiaPierwszego ?? 0) > 0 && (karta.atak.pierwszyCel ?? nrCelu) === nrCelu ? e.premiaPierwszego : 0;
  const glowne = policzObrazenia({
    ...wspolne,
    typ: typAtaku(karta),
    // Dwa Sztychy, Tysiąc Cięć: obrażenia broni 0 bez względu na premie do obrażeń broni (Oburącz).
    bazowe: zerujBron ? 0 : b.obrazenia + (e.premiaBroni ?? 0),
    przebicie: przebicieObrazen,
    // Premia dla jednego celu karty (Zamach z Rosnącą Siłą: drugi cel).
    premia: (e.premiaObrazen ?? 0) + pierwszy + (e.premiaCelow?.[nrCelu] ?? 0) + premiaZaskoczenia(o)
  });
  const skladniki = skladnikiObrazen({ bron: b.obrazenia, zerujBron, przebicie: przebicieObrazen, efekty: e, pierwszy, drugiCel: e.premiaCelow?.[nrCelu], zaskoczony: premiaZaskoczenia(o) > 0 });
  const obrazenia = [glowne];
  if (!zerujBron && b.drugiTyp && b.drugieObrazenia > 0) obrazenia.push(policzObrazenia({ ...wspolne, nadwyzka: 0, typ: b.drugiTyp, bazowe: b.drugieObrazenia }));
  // Wyrwanie: osobne obrażenia Fizyczne (1 za każdy zużyty poziom Celowania); Pancerz zmniejsza je osobno, bez
  // Przebić, premii i penetracji broni.
  if (e.wyrwanie > 0) obrazenia.push({ ...policzObrazenia({ typ: "fizyczne", bazowe: e.wyrwanie, pancerz: wspolne.pancerz, ochrona: o.ochrona }), zrodlo: "wyrwanie" });
  // Akademia Wojenna w Żagwi: wybuch preparatu zadaje trafionemu osobne Obrażenie Fizyczne bez Pancerza.
  if (e.rzut?.akademia > 0) obrazenia.push({ ...policzObrazenia({ typ: "fizyczne", bazowe: e.rzut.akademia, odpornosc: o.odpornosc, minusOdpornosci, oszolomiony: o.oszolomiony, ochrona: o.ochrona }), zrodlo: "akademia" });
  // Skrzydła: każda broń rzucona razem z główną zadaje swoje podstawowe obrażenia, osobno przez Pancerz i ze swoim
  // Przebiciem Pancerza (Przebicia ataku tylko w głównej pozycji). Premia Oburącz dotyczy tylko broni, którą postać atakuje.
  if (!zerujBron) for (const x of e.kolejneBronie ?? []) {
    const swoje = { ...wspolne, penetracja: wspolne.penetracja - (b.penetracja ?? 0) + (x.penetracja ?? 0) };
    const pozycje = [policzObrazenia({ ...swoje, nadwyzka: (x.nadwyzka ?? 0) + (e.nadwyzka ?? 0), typ: e.plaz ? "obuchowe" : e.typ || x.typ, bazowe: x.obrazenia }),
      ...(x.drugiTyp && x.drugieObrazenia > 0 ? [policzObrazenia({ ...swoje, nadwyzka: 0, typ: x.drugiTyp, bazowe: x.drugieObrazenia })] : [])];
    for (let k = 0; k < x.ile; k++) obrazenia.push(...pozycje.map(p => ({ ...p, zrodlo: "skrzydla", bron: x.nazwa })));
  }
  // Karty sprzed wyboru broni w oknie: sama liczba, każda kolejna broń jak główna.
  if (!zerujBron && e.skrzydla > 0) {
    const kolejna = { ...policzObrazenia({ ...wspolne, typ: typAtaku(karta), bazowe: b.obrazenia + (e.premiaBroni ?? 0) }), zrodlo: "skrzydla" };
    for (let k = 0; k < e.skrzydla; k++) obrazenia.push({ ...kolejna });
  }
  // Krwawe Rany, W Punkt, Rozerwanie: skutek zależny od wcześniejszych trafień tego przeciwnika (pamięć walki obrońcy).
  const skutki = skutkiTrafien(e, o, { palna: (b.rodzaje ?? []).includes("palna"), petarda: b.rzut?.rodzaj === "petarda" });
  for (const x of skutki.obrazenia) {
    obrazenia.push({ ...policzObrazenia({ typ: typAtaku(karta), bazowe: x.bazowe, odpornosc: e.bezOchrony ? 0 : o.odpornosc, minusOdpornosci, oszolomiony: o.oszolomiony, ochrona: o.ochrona }), zrodlo: x.zrodlo });
  }
  // Kietlicz: dodatkowe bijaki za Przebicia, osobna pozycja bez Pancerza (atak bez ochrony: też bez Odporności).
  const bijaki = e.kietlicz ? obrazeniaKietlicza(r.przebicie) : 0;
  if (bijaki > 0) obrazenia.push({ ...policzObrazenia({ typ: typAtaku(karta), bazowe: bijaki, odpornosc: e.bezOchrony ? 0 : o.odpornosc, minusOdpornosci, oszolomiony: o.oszolomiony, ochrona: o.ochrona }), zrodlo: "kietlicz" });
  // Litania Wypalonej Ziemi: tyle Zatrucia, ile Obrażeń Fizycznych zadają wszystkie części ataku (po Pancerzu).
  const zatrucie = zatrucieZaFizyczne(o, obrazenia);
  if (zatrucie > 0) obrazenia.push({ ...policzObrazenia({ typ: "zatrucie", bazowe: zatrucie, nieuniknione: true }), zrodlo: "wypalonaZiemia" });
  const stany = polaczStany(
    stanyZBroni(b.rodzaje, glowne.wynik, b.progStanu, { wszystkie: b.poziomStanu ?? 0, ...(e.poziomyStanow ?? {}) }),
    stanyZAtutow(e.stanyAtutow, { zadane: glowne.wynik, typ: glowne.typDocelowy, przebicie: r.przebicie }), skutki.stany);
  return { ...r, obrazenia, skladniki, stany, ...(celowanie ? { celowanie: true } : {}),
    // Żabi Skok: Przebicia przesuwają atakującego, a nie cel.
    ...(e.odrzucenie ? { odrzucenie: r.przebicie, ...(e.odrzucenieWlasne ? { odrzucenieWlasne: true } : {}) } : {}), ...(podwojne ? { podwojnePrzebicia: true } : {}), ...zOkazji };
}

/**
 * Wynik dla postaci na linii strzału (Na Przestrzał, Na Wylot; rules/linia.mjs): bez testu Obrony, obrażenia przez
 * Pancerz (z penetracją ataku), bez Przebić i premii. Na Wylot czeka na obronę głównego celu i działa, gdy go trafiono.
 * Krwawe Dziury: drugie trafienie Na Przestrzał w turze daje przycisk Krwawienia.
 */
function wynikNaLinii(karta, cel, ocena) {
  const o = cel.obrona, b = karta.atak.bron, e = karta.atak.efekty;
  let surowePierwszego = 0;
  if (cel.linia === "wylot") {
    const glowny = karta.atak.cele.find(c => !c.linia);
    const w = glowny ? wynikCelu(karta, glowny, ocena) : null;
    if (!w) return null;
    if (!w.trafienie) return { trafienie: false, przebicie: 0, linia: cel.linia };
    surowePierwszego = obrazeniaAtakuNaWylot(w.obrazenia[0]);
  }
  const bazowe = obrazeniaNaLinii(cel.linia, e.linia, { oznaczony: !!cel.oznaczony, obrazeniaBroni: b.obrazenia + (e.premiaBroni ?? 0), surowePierwszego });
  // Atak bez Pancerza i Odporności celu (`bron: nieuniknione`) także na linii, jak w wynikCelu.
  const obrazenia = [{ ...policzObrazenia({ typ: typAtaku(karta), bazowe, pancerz: e.bezOchrony ? 0 : o.pancerz + (o.pierwszePancerz ?? 0),
    odpornosc: e.bezOchrony ? 0 : o.odpornosc, oszolomiony: o.oszolomiony, ochrona: o.ochrona, penetracja: (b.penetracja ?? 0) + (e.premiaPenetracji ?? 0) }),
    // Bez Na Przestrzał linię daje broń (Błyskawica): inny podpis obrażeń.
    zrodlo: cel.linia === "wylot" ? "naWylot" : e.linia?.zBroni ? "liniaBroni" : "naPrzestrzal" }];
  const stany = cel.linia === "przestrzal" ? skutkiTrafien({ krwaweDziury: e.krwaweDziury }, o, { przestrzal: true }).stany : [];
  return { trafienie: true, przebicie: 0, obrazenia, stany, linia: cel.linia };
}

/** Typ głównych obrażeń ataku: płaz → Obuchowe, atut (np. Tatuaż Skorpiona) → jego typ, inaczej typ broni. */
export function typAtaku(karta) {
  const e = karta.atak.efekty ?? {};
  return e.plaz ? "obuchowe" : (e.typ || karta.atak.bron.typ);
}

/* ---------- Render ---------- */

/** Cechy broni z nazwą i opisem do dymka (szablon czat/cechy-broni.hbs). */
export const opisaneCechy = bron => cechyBroni(bron).map(c => ({
  nazwa: game.i18n.localize(c.etykieta), opis: game.i18n.format(c.opis, c.dane)
}));

const slowoSukces = ile => game.i18n.localize(`EL.Karta.sukces.${odmianaSukcesow(ile)}`);

/** Lista „Skąd te obrażenia” głównej pozycji trafienia: broń, Przebicia i premie, na końcu to, co odjęły Pancerz i atuty celu. */
function opisSkladnikow(wynik) {
  if (!wynik?.skladniki) return null;
  const g = wynik.obrazenia[0], L = k => game.i18n.localize(k);
  const liczba = v => `${v < 0 ? "−" : "+"}${Math.abs(v)}`;
  return [
    ...wynik.skladniki.map(s => ({ nazwa: s.klucz ? L(`EL.Karta.skladnik.${s.klucz}`) : s.nazwa, wartosc: liczba(s.wartosc) })),
    ...[[L("EL.Karta.skladnik.nadwyzka"), g.zNadwyzki], [L("EL.Karta.skladnik.atutCelu"), g.dodatekAtutu],
      [L(g.typ === "fizyczne" ? "EL.Pancerz.nazwa" : "EL.Odpornosc"), -g.redukcjaPancerza], [L("EL.Karta.skladnik.atutCelu"), -g.redukcjaAtutu]]
      .filter(([, v]) => v).map(([nazwa, v]) => ({ nazwa, wartosc: liczba(v) }))
  ];
}

/** Napisy karty testu tempa podróży (walka/podroz.mjs): Zmęczenie z drogi, z testu i razem. */
function kontekstPodrozy(podroz, ocena) {
  const zTestu = zmeczenieZTempa(ocena.sukcesy, ocena.trudnosc);
  const razem = zmeczenieKarty(podroz, ocena);
  return {
    razem,
    linie: [podroz.opis, podroz.zDrogi, game.i18n.format("EL.Podroz.zTestu", { ile: zTestu }),
      !razem && game.i18n.localize("EL.Podroz.bezZmeczenia"),
      (Number(podroz.teraz) || 0) + razem > 2 && game.i18n.localize("EL.Podroz.warta")].filter(Boolean)
  };
}

/**
 * Praca w Oknie (rules/okno.mjs): napisy z zarobkiem, obrażeniami albo karą oraz kwoty przycisków. Liczy się z sukcesów
 * w chwili wyświetlenia, więc Kość Heroizmu wydana po rzucie zwiększa zarobek (obrażeń z Walk nie zmniejsza).
 * @returns {{linie: string[], grosze: number, obrazenia: number, dodano: number, przyjete: number}}
 */
export function kontekstPracy(karta, ocena = ocenKarte(karta)) {
  const p = karta.praca;
  const F = (k, d) => game.i18n.format(k, d), L = k => game.i18n.localize(k);
  const sukcesy = Math.max(0, ocena.sukcesy);
  const linie = [];
  let grosze = 0, obrazenia = 0;
  const ileSukcesow = s => `${s} ${slowoSukces(s)}`;
  const zarobek = z => F("EL.Praca.zarobek", { sukcesy: ileSukcesow(z.sukcesy), zaSukces: z.zaSukces, grosze: z.grosze });
  if (p.rodzaj === "zarobkowa" || p.rodzaj === "polowanie") {
    const z = zarobekPracy(sukcesy, !!p.rzemioslo);
    if (p.rzemioslo) linie.push(F("EL.Praca.rzemiosloLinia", { nazwa: p.rzemioslo }));
    linie.push(zarobek(z));
    grosze = z.grosze;
  } else if (p.rodzaj === "walki") {
    const w = walki(karta.wyniki, karta.prog ?? 4, sukcesy);
    linie.push(zarobek(w), F("EL.Praca.obrazeniaWalk", { ile: w.obrazenia }));
    grosze = w.grosze; obrazenia = w.obrazenia;
  } else if (p.rodzaj === "kradziez") {
    const k = kradziez(p.miejsce, sukcesy, { trudnosc: karta.trudnosc > 0 ? karta.trudnosc : undefined, zdrowieMax: p.zdrowieMax });
    if (k.udana) { linie.push(F("EL.Praca.kradziezUdana", { sukcesy: ileSukcesow(sukcesy), grosze: k.grosze })); grosze = k.grosze; }
    else {
      linie.push(F("EL.Praca.kradziezNieudana", { brakuje: k.brakuje }));
      if (k.kara === "chlosta") { linie.push(F("EL.Praca.chlosta", { ile: k.obrazenia })); obrazenia = k.obrazenia; }
      else if (k.kara === "wiezienie") linie.push(F("EL.Praca.wiezienie", { okien: k.okien }));
      else linie.push(L("EL.Praca.reka"));
    }
  } else if (p.rodzaj === "alchemia") {
    linie.push(F("EL.Praca.alchemia", { poziom: sukcesy }));
    if (p.arcyalchemia) linie.push(L("EL.Praca.arcyalchemia"));
  }
  return { linie, grosze, obrazenia, dodano: Number(p.dodano) || 0, przyjete: Number(p.przyjete) || 0 };
}

/**
 * Trening w Oknie (rules/trening.mjs): zniżka z tego treningu, zebrana razem i limit. Liczy się z sukcesów w chwili
 * wyświetlenia (Kość Heroizmu po rzucie się liczy); po zapisaniu karta pokazuje zapisaną zniżkę.
 * `cena`: cena poziomu po zebranej zniżce do przycisku „Wykup” (null: bez przycisku, bo trening się nie udał albo Stary
 * potrzebuje jeszcze jednego); `wykupiono`: napis po zakupie.
 * @returns {{linie: string[], ile: number, zapisano: number, cena: number|null, wykupiono: string}}
 */
export function kontekstTreningu(karta, ocena = ocenKarte(karta)) {
  const t = karta.trening;
  const F = (k, d) => game.i18n.format(k, d), L = k => game.i18n.localize(k);
  const zapisano = Number(t.zapisano) || 0;
  const w = znizkaTreningu({ koszt: t.koszt, dotychczas: t.dotychczas, sukcesy: ocena.sukcesy });
  const cel = { nazwa: t.nazwa, obecny: t.poziom - 1, poziom: t.poziom };
  const linie = [];
  if (zapisano) linie.push(F("EL.Trening.wynik", { ...cel, ile: zapisano, razem: Math.min(w.limit, (Number(t.dotychczas) || 0) + zapisano), limit: w.limit }));
  else if (!w.udany) linie.push(L("EL.Trening.nieudany"));
  else if (!w.ile) linie.push(F("EL.Trening.pelnyLimit", { ...cel, limit: w.limit }));
  else linie.push(F("EL.Trening.wynik", { ...cel, ile: w.ile, razem: w.razem, limit: w.limit }));
  // Stary: pierwszy poziom umiejętności wymaga dwóch udanych akcji Treningu.
  const nauka = t.dwaTreningi ? treningNauki({ poziom: t.poziom, udany: w.udany || zapisano > 0, dotychczas: t.dotychczas }) : "";
  if (nauka) linie.push(F(nauka === "pierwszy" ? "EL.Trening.pierwszyZDwoch" : "EL.Trening.kolejnyZDwoch", { ...cel, zrodlo: t.dwaTreningi }));
  const razem = zapisano ? Math.min(w.limit, (Number(t.dotychczas) || 0) + zapisano) : w.razem;
  const wykupiono = t.wykupiono ? F("EL.Wykup.wykupiono", { ...cel, cena: t.wykupiono.cena }) : "";
  // Wolne PD z chwili otwarcia okna (starsze karty ich nie mają: wtedy samo przypomnienie).
  // Po wykupie porównanie z wolnymi PD jest nieaktualne.
  const znaneWolne = t.wolne !== undefined && t.wolne !== null;
  if (!wykupiono && !znaneWolne && (w.udany || zapisano)) linie.push(F("EL.Trening.przypomnienie", cel));
  if (!wykupiono && znaneWolne) {
    const pd = pdNaPoziom({ koszt: t.koszt, zebrane: razem, wolne: t.wolne });
    linie.push(F(pd.brakuje ? "EL.Trening.brakPd" : "EL.Trening.maPd", { ...cel, ...pd, wolne: Number(t.wolne) || 0 }));
  }
  const doKupienia = (w.udany || zapisano > 0) && nauka !== "pierwszy" && !wykupiono;
  return { linie, ile: zapisano ? 0 : w.ile, zapisano, wykupiono, cena: doKupienia ? pdNaPoziom({ koszt: t.koszt, zebrane: razem, wolne: 0 }).cena : null };
}

/** Czy któryś gracz, do którego należy postać, nie widzi wyniku tej wiadomości (rzut ukryty albo tylko dla MG). */
function wynikUkryty(message, aktor) {
  if (!message) return false;
  if (message.blind) return true;
  if (!message.whisper?.length || !aktor) return false;
  return game.users.some(u => !u.isGM && u.id !== message.author?.id && !message.whisper.includes(u.id) && aktor.testUserPermission(u, "OWNER"));
}

/**
 * Wynik akcji Okna w jednej linijce na listę na karcie postaci (rules/dziennik-okna.mjs): sukcesy i to, co z nich wynika.
 * Wyniku rzutu, którego gracz nie widzi w czacie, lista nie zdradza.
 */
export function wynikAkcjiOkna(karta, message = null) {
  if (wynikUkryty(message, fromUuidSync(karta.aktor, { strict: false }))) return game.i18n.localize("EL.Okno.wynik.ukryty");
  const ocena = ocenKarte(karta);
  const F = (k, d) => game.i18n.format(k, d);
  const sukcesy = Math.max(0, ocena.sukcesy);
  const czesci = [`${sukcesy} ${slowoSukces(sukcesy)}`];
  if (karta.praca) {
    const p = kontekstPracy(karta, ocena);
    if (p.dodano || p.grosze) czesci.push(F(p.dodano ? "EL.Okno.wynik.dodano" : "EL.Okno.wynik.zarobek", { grosze: p.dodano || p.grosze }));
    if (p.przyjete || p.obrazenia) czesci.push(F("EL.Okno.wynik.obrazenia", { ile: p.przyjete || p.obrazenia }));
  }
  if (karta.trening) {
    const t = kontekstTreningu(karta, ocena);
    if (t.zapisano) czesci.push(F("EL.Okno.wynik.znizka", { ile: t.zapisano }));
    else if (t.ile) czesci.push(F("EL.Okno.wynik.znizkaDoZapisu", { ile: t.ile }));
    if (karta.trening.wykupiono) czesci.push(F("EL.Okno.wynik.wykupiono", { poziom: karta.trening.poziom }));
  }
  return czesci.join(", ");
}

/** Popraw wynik na liście akcji Okna po zmianie karty (Kość Heroizmu, Wsparcie, wynik ręczny, zapisana zniżka, zakup). */
async function poprawAkcjeOkna(karta, message) {
  if (!karta.okno?.wpis) return;
  const aktor = await fromUuid(karta.aktor);
  if (!aktor?.isOwner) return;
  const dziennik = zmienWynikAkcji(aktor._source.system.okno?.dziennik, karta.okno.wpis, wynikAkcjiOkna(karta, message));
  if (dziennik) await aktor.update({ "system.okno.dziennik": dziennik });
}

/** Opieka Medyczna: pula, ile zostało i pacjenci z kluczami wyleczonych punktów (każdy napis cofa jeden punkt). */
function kontekstOpieki(opieka, ocena) {
  const cele = (opieka.cele ?? []).map((c, i) => ({ i, nazwa: c.nazwa, klucze: c.klucze ?? [] }));
  const pula = Math.max(0, ocena.sukcesy);
  return { pula, zostalo: rozdzielLeczenie(pula, cele.map(c => c.klucze.length)).zostalo, cele };
}

function kontekst(karta) {
  const ocena = ocenKarte(karta);
  const prog = karta.prog ?? 4;
  const ctx = {
    karta, ocena,
    recznieOpis: karta.recznie ? game.i18n.format("EL.Recznie.naKarcie", karta.recznie) : "",
    sukcesySlowo: slowoSukces(ocena.sukcesy), heroizmSlowo: slowoSukces(karta.dodatkowe ?? 0),
    // Podpis wydanych kości: Heroizmu, Brawury i Łez Svara osobno.
    kosciDodatkowe: [karta.heroizm && game.i18n.format("EL.Karta.kosciHeroizmu", { ile: karta.heroizm }),
      karta.brawura && game.i18n.format("EL.Karta.kosciBrawury", { ile: karta.brawura }),
      karta.lzy && game.i18n.format("EL.Karta.kosciLez", { ile: karta.lzy })].filter(Boolean).join(", "),
    kosci: karta.wyniki.map(w => ({ w, sukces: w >= prog })),
    wsparcie: (karta.wsparcie ?? []).map(w => ({ ...w, kosci: w.wyniki.map(x => ({ w: x, sukces: x >= prog })) })),
    moznaWesprzec: moznaWesprzec(karta),
    pokazTrudnosc: karta.trudnosc > 0,
    rodzajObrona: karta.rodzaj === "obrona",
    // Atak Okazyjny za krytyczną porażkę (walka/testy.mjs → okazjePorazki): znika, gdy test przestaje nią być.
    ...(karta.okazjePorazki && ocena.krytycznaPorazka ? { okazjePorazki: { ...karta.okazjePorazki,
      wlasciciele: karta.okazjePorazki.przyciski.map(p => p.kto).join(",") } } : {}),
    trybProg: karta.trybProg,
    // Odpoczynek: sukcesy + premia z zaznaczonych receptur (Maść z Zakrzypu).
    ...(karta.odpoczynek ? { leczenie: leczenieOdpoczynku(ocena.sukcesy, karta.odpoczynek), leczenieZatrucia: Math.max(0, ocena.sukcesy) } : {}),
    // Podróż szybszym tempem: Zmęczenie z drogi i Ciężaru + brakujące sukcesy testu Krzepy (rules/podroz.mjs).
    ...(karta.podroz ? { podroz: kontekstPodrozy(karta.podroz, ocena) } : {}),
    // Opieka Medyczna: sukcesy testu Medycyny do rozdzielenia między pacjentów (rules/okno.mjs → rozdzielLeczenie).
    ...(karta.opieka ? { opieka: kontekstOpieki(karta.opieka, ocena) } : {}),
    // Praca w Oknie: zarobek, obrażenia z Walk, kara za Kradzież, poziomy substancji z Alchemii (rules/okno.mjs).
    ...(karta.praca ? { praca: kontekstPracy(karta, ocena) } : {}),
    // Trening w Oknie: zniżka PD na następny poziom (rules/trening.mjs).
    ...(karta.trening ? { trening: kontekstTreningu(karta, ocena) } : {}),
    // Próba testu ciągłego: dopisane sukcesy, suma i cel (rules/ciagly.mjs → stanKartyCiaglego).
    ...(karta.ciagly ? { ciagly: { ...karta.ciagly, ...stanKartyCiaglego(karta.ciagly), krytyczna: ocena.krytycznaPorazka } } : {})
  };
  // Okrzyk „przebicia”: zamiast Zaliczeń z sukcesów karta pokazuje przebicia każdego celu sporu.
  if (karta.okrzyk?.przebicia) ctx.przebiciaOkrzyku = true;
  else if (karta.okrzyk?.wymagane > 0) ctx.zaliczenia = efektOkrzyku(ocena.sukcesy, karta.okrzyk.wymagane);
  if (karta.spor) {
    ctx.spor = {
      ...karta.spor,
      // „Obrona celu”: cel tylko się broni (walka/spor.mjs → KLUCZ_OBRONY), bez przycisku „Odpowiedz”.
      tylkoObrona: karta.spor.test === "obrona",
      cele: karta.spor.cele.map((cel, i) => {
        const wynik = cel.odpowiedz ? rozstrzygnijSpor({ inicjator: ocena.sukcesy, przeciwnik: cel.odpowiedz.sukcesy }) : null;
        return { ...cel, i, wynik, wygralInicjator: wynik?.wygrywa === "inicjator" };
      })
    };
  }
  if (karta.atak) {
    const b = karta.atak.bron;
    ctx.atak = {
      ...karta.atak,
      miejsceNazwa: karta.atak.miejsce ? game.i18n.localize(CZESCI_CIALA[karta.atak.miejsce]) : "",
      typNazwa: game.i18n.localize(`EL.Obrazenia.${typAtaku(karta)}`),
      cechy: opisaneCechy(b),
      zaciecie: b.zaciecie && ocena.sukcesy < b.zaciecie,
      zaciecieSledzone: !!b.sledziLadowanie,
      // Header penetration: weapon + attack window (Precyzja, talents), same as in damage.
      penetracja: (b.penetracja ?? 0) + (karta.atak.efekty?.premiaPenetracji ?? 0),
      cele: karta.atak.cele.map((cel, i) => {
        const wynik = wynikCelu(karta, cel, ocena);
        // Cel 2+ ataku jednym testem: kości z Celowania pierwszego celu się nie liczą (odpowiedzi graczy, gracze 3).
        const bezKosci = i > 0 && !(cel.linia && karta.atak.efekty?.linia) ? karta.wyniki.length - wynikiWobecCelu(karta.wyniki, karta.atak.kosciCelowania, i).length : 0;
        // Zaskoczony: po obronie stan z chwili obrony, wcześniej z chwili ataku. +1 obrażenie tylko bez wolnej Reakcji.
        const zaskoczony = !cel.linia && !!(cel.obrona ?? cel).zaskoczony;
        const zaZaskoczenie = cel.linia ? 0 : premiaZaskoczenia(cel.obrona);
        return {
          ...cel, i, wynik, zaskoczony,
          bezKosciCelowania: bezKosci ? game.i18n.format("EL.Karta.bezKosciCelowania", { ile: bezKosci, sukcesy: ocenKarte(karta, i).sukcesy }) : "",
          bezParowania: b.bezParowania,
          obszarowy: !!b.obszarowy && !cel.linia,
          obrazeniaOpis: wynik?.obrazenia?.map((o, nr) => ({
            ...o,
            // Pierwsza pozycja trafienia to główne obrażenia: tylko do nich dochodzi +1 za Zaskoczenie (wynikCelu).
            zZaskoczenia: zaZaskoczenie > 0 && wynik.trafienie && nr === 0,
            nazwa: game.i18n.localize(`EL.Obrazenia.${o.typDocelowy}`),
            // Osobna pozycja z atutu (Wyrwanie): podpis przed liczbą.
            zrodloNazwa: o.zrodlo && o.bron ? game.i18n.format("EL.Karta.zrodloObrazen.skrzydlaBron", { bron: o.bron }) : o.zrodlo ? game.i18n.localize(`EL.Karta.zrodloObrazen.${o.zrodlo}`) : "",
            bazoweOpis: o.surowe - (o.zNadwyzki ?? 0) - (o.dodatekAtutu ?? 0) - (wynik.trafienie && nr === 0 ? zaZaskoczenie : 0),
            redukcjaNazwa: o.typ === "fizyczne" ? "EL.Pancerz.nazwa" : "EL.Odpornosc"
          })),
          skladnikiOpis: opisSkladnikow(wynik),
          stanyOpis: wynik?.stany?.map(s => ({
            id: s.id, poziom: s.poziom, zastosowano: cel.zastosowano?.[s.id],
            nazwa: game.i18n.localize(`EL.Stan.${s.id}.nazwa`) + (s.poziom > 1 ? ` (${s.poziom})` : ""),
            // Stan z broni i atutu nie ma własnego czasu: jak się kończy i (Unieruchomienie) jego Siła (gracze 9).
            koniec: opisKoncaStanu(s.id, { silaUnieruchomienia: s.silaUnieruchomienia ?? "", przebicie: s.przebicie ?? null,
              silaAtakujacego: silaPostaci(karta.aktor) })
          })),
          reakcjaNazwa: cel.obrona ? game.i18n.localize(`EL.Reakcja.${cel.obrona.reakcja}`) : "",
          // Preparaty z ataku (Podpalona Broń, Salamandra), które działają na ten cel: nazwa i opis receptury.
          preparaty: preparatyCelu(karta.atak.efekty, wynik),
          // Obrażenia dla atakującego z obrony (przed jego Pancerzem i Odpornością).
          kontraOpis: wynik?.kontra?.map(k => ({ ...k, nazwa: game.i18n.localize(`EL.Obrazenia.${k.typ}`) })),
          odrzucenieOpis: wynik?.odrzucenie ? game.i18n.format(wynik.odrzucenieWlasne ? "EL.Karta.odrzucenieWlasne" : "EL.Karta.odrzucenie", { ile: wynik.odrzucenie }) : "",
          // Atak Okazyjny na trafionego (Wystawienie, Wściekły Atak…), na atakującego (Kontratak, Riposta…) albo na
          // wskazanego przeciwnika (Mistrz Wojny). Przycisk z `kto` widzi MG i właściciel tej postaci.
          // Pozycja listy akcji z karty (`pozycja`: Oplucie, Wyzwanie, Natarcie…) i darmowy Atak Okazyjny (`darmowy`).
          okazjeOpis: wynik?.okazje?.map(x => {
            const nazwa = x.przeciw === "cel" ? cel.nazwa : x.przeciw === "dowolny" ? game.i18n.localize("EL.Karta.okazyjnyDowolny")
              : fromUuidSync(karta.aktor, { strict: false })?.name ?? "";
            const atakuje = x.kto ? fromUuidSync(x.kto, { strict: false })?.name ?? "" : "";
            const d = { nazwa, zrodlo: x.zrodlo, atakuje, pozycja: x.pozycja ?? "" };
            return { ...x, kto: x.kto ?? "", pozycja: x.pozycja ?? "", nazwa, atakuje,
              etykieta: game.i18n.format(x.pozycja ? "EL.Karta.pozycjaZKarty" : x.darmowy ? "EL.Karta.okazyjnyDarmowy" : "EL.Karta.okazyjnyZrodlo", d),
              podpowiedz: game.i18n.format(x.pozycja ? "EL.Karta.pozycjaZKartyOpis" : x.darmowy ? "EL.Karta.okazyjnyDarmowyOpis"
                : x.kto ? "EL.Karta.okazyjnyKtoOpis" : "EL.Karta.okazyjnyOpis", d) };
          })
        };
      })
    };
    // Kopia (skrypt broni `kopia`): po trafieniu przycisk rzutu k6 na złamanie; Kopiejnik obniża próg (czat/karty.mjs → kopiaZKarty).
    const kopia = karta.atak.efekty?.kopia;
    if (kopia && !karta.atak.kopiaRzucona && ctx.atak.cele.some(c => c.wynik?.trafienie)) ctx.atak.kopiaOpis = { ...kopia,
      podpowiedz: game.i18n.format("EL.Karta.kopiaOpis", { nazwa: kopia.nazwa, prog: kopia.prog }) };
  }
  return ctx;
}

export async function renderujKarte(karta) {
  return foundry.applications.handlebars.renderTemplate(SZABLON, kontekst(karta));
}

/** Utwórz wiadomość z kartą; `flagi`: dodatkowe flagi systemu na tej wiadomości (np. znacznik pocisku do cofnięcia). */
export async function utworzKarte(karta, { aktor, rolls = [], rollMode, flagi = {} } = {}) {
  const dane = {
    speaker: ChatMessage.implementation.getSpeaker({ actor: aktor }),
    content: await renderujKarte(karta),
    rolls: rolls.filter(Boolean),
    flags: { [SYSTEM_ID]: { ...flagi, karta } }
  };
  if (dane.rolls.length) dane.sound = CONFIG.sounds.dice;
  // v14: applyMode (applyRollMode jest przestarzałe i zniknie w v16); v13 ma tylko applyRollMode.
  const CM = ChatMessage.implementation;
  if (typeof CM.applyMode === "function") CM.applyMode(dane, ...(rollMode ? [rollMode] : []));
  else CM.applyRollMode(dane, rollMode ?? game.settings.get("core", "rollMode"));
  return ChatMessage.implementation.create(dane);
}

/* ---------- Operacje na karcie ---------- */

/** Czy wynik obrony albo odpowiedzi pochodzi z karty `z` (starsze karty tego nie zapisują). */
const zTejKarty = (wynik, z) => !wynik.wiadomosc || !z || wynik.wiadomosc === z;

const OPERACJE = {
  /**
   * Kość Heroizmu, Kość Brawury (`brawura`) albo Łza Svara wydana jak Kość Heroizmu (`lza`): +sukcesy równe Woli;
   * karta liczy je osobno do podpisu.
   */
  heroizm(karta, { sukcesy, brawura = false, lza = false }) {
    karta.dodatkowe = (karta.dodatkowe ?? 0) + sukcesy;
    if (brawura) karta.brawura = (karta.brawura ?? 0) + 1;
    else if (lza) karta.lzy = (karta.lzy ?? 0) + 1;
    else karta.heroizm = (karta.heroizm ?? 0) + 1;
  },
  /**
   * Wynik wpisany ręcznie (czat/poprawki-karty.mjs): liczba kości, a gdy podano `sukcesy`, także liczba sukcesów.
   * Karta pamięta wynik sprzed pierwszej zmiany (`recznie`).
   */
  recznie(karta, { kosci, nowe = [], sukcesy = null }) {
    karta.recznie ??= { kosci: karta.wyniki.length, sukcesy: ocenKarte(karta).sukcesy };
    const z = zmienLiczbeKosci(karta.wyniki, kosci, nowe, karta.atak?.kosciCelowania ?? 0);
    karta.wyniki = z.wyniki;
    if (karta.atak?.kosciCelowania) karta.atak.kosciCelowania = z.zCelowania;
    karta.korekta = 0;
    if (sukcesy !== null) karta.korekta = Math.max(0, Number(sukcesy) || 0) - ocenKarte(karta).sukcesy;
  },
  /** Wynik obrony celu. Liczy się pierwsza obrona (druga mogła czekać w otwartym oknie), i tylko postaci `aktor`, która nadal jest tym celem. */
  obrona(karta, { cel, aktor, obrona }) {
    const c = karta.atak.cele[cel];
    if (!aktor || c.aktor === aktor) c.obrona ??= obrona;
  },
  /** Heroizm obrońcy dopisany do obrony na karcie ataku. */
  obronaPlus(karta, { cel, sukcesy, z }) {
    const o = karta.atak.cele[cel]?.obrona;
    if (o && zTejKarty(o, z)) o.sukcesy += sukcesy;
  },
  /** Wsparcie: kości dorzucone za sukcesy pomocnika (albo jego krytyczna porażka). */
  wsparcie(karta, { nazwa, sukcesy, wyniki, krytyczna }) {
    // Rzut połączony w międzyczasie z innym testem: jego wynik jest już na tamtej karcie.
    if (karta.odpowiedz) return;
    (karta.wsparcie ??= []).push({ nazwa, sukcesy, wyniki, krytyczna });
  },
  /** Wynik odpowiedzi przeciwnika w teście spornym. `test`: czym odpowiedział, gdy nie testem z karty (np. Unik). */
  spor(karta, { cel, aktor, sukcesy, wiadomosc, test }) {
    const c = karta.spor.cele[cel];
    if (!aktor || c.aktor === aktor) c.odpowiedz ??= { sukcesy, wiadomosc, test };
  },
  /** Heroizm przeciwnika dopisany do jego odpowiedzi na karcie sporu. */
  sporPlus(karta, { cel, sukcesy, z }) {
    const o = karta.spor?.cele[cel]?.odpowiedz;
    if (o && zTejKarty(o, z)) o.sukcesy += sukcesy;
  },
  /** Oznacz zastosowanie obrażeń albo stanu, żeby nie klikać dwa razy. */
  zastosowano(karta, { cel, klucz, cofnij = false }) {
    const c = karta.atak.cele[cel];
    c.zastosowano = { ...(c.zastosowano ?? {}), [klucz]: !cofnij };
    // Premia za pierwsze trafienie (Miecznik) zostaje przy pierwszym celu, któremu zadano obrażenia z trafienia.
    if (klucz === "obrazenia" && (karta.atak.efekty?.premiaPierwszego ?? 0) > 0) {
      if (cofnij) { if (karta.atak.pierwszyCel === cel) delete karta.atak.pierwszyCel; }
      else if (karta.atak.pierwszyCel === undefined && wynikCelu(karta, c)?.trafienie) karta.atak.pierwszyCel = cel;
    }
  },
  /** Kopia: rzut na złamanie już wykonany, przycisk znika. */
  kopiaRzucona(karta) {
    if (karta.atak) karta.atak.kopiaRzucona = true;
  },
  /** Pamięć walki po trafieniu tego celu już zapisana: po cofnięciu i ponownym zadaniu obrażeń nie liczy się drugi raz. */
  pamiecZapisana(karta, { cel }) {
    const c = karta.atak?.cele[cel];
    if (c) c.pamiecZapisana = true;
  },
  /**
   * Przekierowanie: nowy cel ataku (ten sam wynik ataku), który broni się jak zwykle. Jak przeciwnik dopisany z menu
   * czatu (czat/menu-sporu.mjs): podtytuł karty i przyciski „Nałóż” obejmują też jego.
   */
  dodajCel(karta, { cel }) {
    if (!cel?.aktor) return;
    karta.atak.cele.push(cel);
    karta.podtytul = karta.atak.cele.map(c => c.nazwa).join(", ");
    for (const n of listaNakladania(karta.nakladanie)) {
      if (!n.cele?.some(c => c.aktor === cel.aktor)) (n.cele ??= []).push({ aktor: cel.aktor, nazwa: cel.nazwa });
    }
  },
  /** Odpoczynek: leczenie wykonane (`cofnij`: cofnięte prawym klikiem, przycisk wraca). */
  wyleczono(karta, { cofnij = false } = {}) {
    karta.wyleczono = !cofnij;
  },
  /** Podróż: Zmęczenie przyjęte (liczba na napisie; `cofnij`: przycisk wraca). */
  zmeczeniePrzyjete(karta, { ile = 0, cofnij = false } = {}) {
    karta.zmeczeniePrzyjete = cofnij ? 0 : Math.max(0, Number(ile) || 0);
  },
  /** Test ciągły: próba cofnięta prawym klikiem (nic nie dopisuje) albo przywrócona z `doliczone` liczonym od nowa. */
  ciaglyCofniety(karta, { cofnij = true, doliczone = 0 } = {}) {
    if (!karta.ciagly) return;
    karta.ciagly.cofniete = cofnij;
    if (!cofnij) karta.ciagly.doliczone = Math.max(0, Number(doliczone) || 0);
  },
  /** Test ciągły po Krytycznej porażce: MG zaczął go od nowa (suma przedmiotu wyzerowana). */
  ciaglyOdNowa(karta) {
    if (karta.ciagly) karta.ciagly.odNowa = true;
  },
  /** Praca w Oknie: grosze dodane do sakiewki (`pole: "dodano"`) albo przyjęte obrażenia (`pole: "przyjete"`); `cofnij`: przycisk wraca. */
  praca(karta, { pole, ile = 0, cofnij = false } = {}) {
    if (!karta.praca || !["dodano", "przyjete"].includes(pole)) return;
    karta.praca[pole] = cofnij ? 0 : Math.max(0, Number(ile) || 0);
  },
  /** Trening w Oknie: zapisana zniżka (`cofnij`: przycisk wraca). */
  trening(karta, { ile = 0, cofnij = false } = {}) {
    if (karta.trening) karta.trening.zapisano = cofnij ? 0 : Math.max(0, Number(ile) || 0);
  },
  /** Trening w Oknie: poziom kupiony za PD z tej karty (`cofnij`: przycisk wraca). */
  wykup(karta, { id = "", cena = 0, cofnij = false } = {}) {
    if (karta.trening) karta.trening.wykupiono = cofnij ? null : { id, cena };
  },
  /** Opieka Medyczna: punkt wyleczony u pacjenta `cel` (`klucz`: numer kliknięcia; `cofnij`: napis znika, punkt wraca do puli). */
  opieka(karta, { cel, klucz, cofnij = false }) {
    const c = karta.opieka?.cele?.[cel];
    if (!c) return;
    const klucze = (c.klucze ?? []).filter(k => k !== klucz);
    c.klucze = cofnij ? klucze : [...klucze, klucz];
    if (!cofnij) karta.opieka.nastepny = Math.max(Number(karta.opieka.nastepny) || 0, klucz) + 1;
  }
};

/** Zmiany kart idą po kolei: dwie naraz (obrona i samoczynnie nałożony stan) nie skasują sobie wyników. */
let kolejkaKart = Promise.resolve();
export function wKolejceKart(fn) {
  const praca = kolejkaKart.then(fn);
  kolejkaKart = praca.catch(() => {});
  return praca;
}
const wykonajOperacje = dane => wKolejceKart(() => zapiszOperacje(dane));

/** Zapisz dane karty i jej HTML na wiadomości. */
export async function zapiszKarte(message, karta) {
  return message.update({ content: await renderujKarte(karta), [`flags.${SYSTEM_ID}.karta`]: karta });
}

async function zapiszOperacje({ wiadomosc, op }) {
  const message = game.messages.get(wiadomosc);
  if (!message) return;
  const karta = kartaZWiadomosci(message);
  if (!karta || !OPERACJE[op.typ]) return;
  const sukcesyPrzed = ocenKarte(karta).sukcesy;
  OPERACJE[op.typ](karta, op);
  const roznica = dopiszDoCiaglego(karta, op);
  await zapiszKarte(message, karta);
  if (["heroizm", "recznie"].includes(op.typ)) await poprawZaciecie(karta, sukcesyPrzed);
  if (roznica) await zmienSumeCiaglego(karta, roznica);
  await poprawAkcjeOkna(karta, message);
}

/**
 * Próba testu ciągłego, której sukcesy zmieniły się po rzucie (Kość Heroizmu, Wsparcie, wynik ręczny): karta dopisuje różnicę
 * (rules/ciagly.mjs → doliczPoZmianie). Zwraca, o ile zmienić sumę przedmiotu. Cofnięta próba i próba po „Zacznij od
 * nowa” niczego nie dopisują.
 */
function dopiszDoCiaglego(karta, op) {
  const c = karta.ciagly;
  if (!c || c.cofniete || c.odNowa || op.typ.startsWith("ciagly")) return 0;
  const { doliczone, roznica } = doliczPoZmianie(c.doliczone, ocenKarte(karta).sukcesy);
  c.doliczone = doliczone;
  return roznica;
}

/** Zmień sumę przedmiotu „Test ciągły” z karty (nie mniej niż 0); `proby`: zmiana liczby prób. Usunięty test pomija. */
export async function zmienSumeCiaglego(karta, roznica, { proby = 0 } = {}) {
  const item = (await fromUuid(karta.aktor))?.items.get(karta.ciagly?.id);
  if (!item?.isOwner) return;
  await item.update({ "system.suma": Math.max(0, item.system.suma + roznica), ...(proby ? { "system.proby": Math.max(0, item.system.proby + proby) } : {}) });
}

/**
 * Kość Heroizmu albo wynik ręczny po strzale podniosły sukcesy z poniżej progu zacięcia do progu: ten strzał jednak nie
 * zaciął broni. Wynik ręczny może też zejść poniżej progu: broń, której nie naładowano od strzału, się zacina. Tylko karta, która przekroczyła próg (inna karta nie zdejmie zacięcia z późniejszego strzału).
 * Działa u właściciela wiadomości albo u MG.
 */
async function poprawZaciecie(karta, sukcesyPrzed) {
  const b = karta.atak?.bron;
  if (!b?.zaciecie || !b.id) return;
  const przed = sukcesyPrzed < b.zaciecie, po = ocenKarte(karta).sukcesy < b.zaciecie;
  if (przed === po) return;
  const item = (await fromUuid(karta.aktor))?.items.get(b.id);
  if (!item?.isOwner || !!item.system.zacieta === po) return;
  if (po && (!b.sledziLadowanie || item.system.naladowanie > 0)) return;
  await item.update({ "system.zacieta": po });
}

/** Zmień kartę: lokalnie, jeśli użytkownik jest właścicielem wiadomości, inaczej przez MG. */
export async function zmienKarte(message, op) {
  return wykonaj("karta", { wiadomosc: message.id, op }, message.isOwner);
}

/* ---------- Obrażenia i stany z karty ataku ---------- */

/**
 * Przyciski karty ataku, które działają raz na cel (obrażenia, stan, Celowanie z trafienia), zajęte w tym oknie
 * przeglądarki: drugi klik (dwuklik) odpada od razu, także zanim MG zapisze kartę, gdy zapis idzie przez niego.
 */
const zajete = new Set();
const kluczZajecia = (message, cel, klucz) => `${message.id}:${cel}:${klucz}`;

/**
 * Zajmij przycisk: karta jest oznaczona jako zastosowana, zanim cokolwiek się stanie. Zwraca kartę i cel z aktualnej
 * wiadomości albo null, gdy przycisk był już użyty (albo właśnie jest używany).
 */
async function zajmij(message, cel, klucz) {
  const id = kluczZajecia(message, cel, klucz);
  if (zajete.has(id)) return null;
  const karta = kartaZWiadomosci(message);
  const c = karta?.atak?.cele[cel];
  if (!c || c.zastosowano?.[klucz]) return null;
  zajete.add(id);
  await zmienKarte(message, { typ: "zastosowano", cel, klucz });
  return { karta, c };
}

/** Zwolnij przycisk, gdy działanie się nie udało (czwarte Krwawienie): wolno kliknąć znowu. */
async function zwolnij(message, cel, klucz) {
  zajete.delete(kluczZajecia(message, cel, klucz));
  return zmienKarte(message, { typ: "zastosowano", cel, klucz, cofnij: true });
}

/** Klucz wpisu zastosowania przycisku karty ataku (czat/cofanie.mjs). */
const kluczAtaku = (cel, klucz) => `atak:${cel}:${klucz}`;

/**
 * Obrażenia albo stan z karty ataku dla celu `cel`. Wykonuje aktywny MG (kolejka zastosowań), a bez MG w grze właściciel
 * celu. Zapis zmian trafia na postać celu, żeby prawy klik na napisie mógł je cofnąć. Pamięć walki po trafieniu liczy
 * się raz na cel: po cofnięciu i ponownym kliknięciu już nie (karta pamięta `pamiecZapisana`), więc cofnięcie jej nie zmienia.
 * @param {{wiadomosc: string, cel: number, stan?: string|null, samo?: boolean}} dane  `samo`: z samoczynnego nakładania
 *        (stan cofnięty prawym klikiem już się nie nałoży)
 * @param {string} nadawca  id użytkownika, który kliknął
 */
export async function zadajZKarty({ wiadomosc, cel, stan = null, samo = false }, nadawca) {
  const message = game.messages.get(wiadomosc);
  const przed = message && kartaZWiadomosci(message);
  const c0 = przed?.atak?.cele[cel];
  if (!c0) return;
  const klucz = stan ?? "obrazenia";
  if (c0.zastosowano?.[klucz]) return;
  if (samo && cofnietoSamo(message, `bron|${cel}|${klucz}`)) return;
  if (!autorWiarygodny(message, przed.aktor)) return;
  const aktor = await fromUuid(c0.aktor);
  if (!aktor) return;
  const wynik0 = wynikCelu(przed, c0);
  // Obrażenia przy pudle (Przytłaczająca Siła) i stan przy pudle (Litania Nieuniknionego Ognia) też idą z karty.
  if (!wynik0?.trafienie && !wynik0?.pudlo && !(stan && wynik0?.stany?.some(s => s.id === stan))) return;
  // Bez MG w grze gracz nie oznaczy cudzej karty: przycisk zostałby i obrażenia weszłyby drugi raz.
  if (!uprawniony(nadawca, c0.aktor) || !wiadomoscDoZapisu(message)) return;
  // Najpierw oznaczenie karty, potem obrażenia: dwuklik nie zadaje ich dwa razy ani nie liczy podwójnie pamięci walki.
  const zajety = await zajmij(message, cel, klucz);
  if (!zajety) return;
  const { karta, c } = zajety;
  const wynik = wynikCelu(karta, c);
  const wpisStanu = wynik.stany?.find(s => s.id === stan);
  const poziom = wpisStanu?.poziom ?? 1;
  const przytomny = !aktor.maStan("nieprzytomnosc");
  // Sprawca stanu (rules/sprawcy.mjs): kto Unieruchomił (Wystawienie, Alfa, Uścisk Raka).
  const atakujacy = karta.aktor ? fromUuidSync(karta.aktor, { strict: false }) : null;
  const { zmiany, wynik: nowyPoziom } = await aktor.zapiszZmiany(async () => {
    // Stan z broni: tyle poziomów, ile wynika z broni i atutów (np. 3 Krwawienia).
    // Unieruchomienie zapisuje też swoją Siłę: Trudność Wyzwolenia spod tej postaci (rules/wyzwolenie.mjs).
    if (stan) return aktor.zmienStan(stan, poziom, { autor: atakujacy ? uuidSwiata(atakujacy) : "",
      sila: koniecStanu(stan, { ...wpisStanu, silaAtakujacego: silaPostaci(karta.aktor) }).sila?.wartosc ?? 0 });
    await aktor.zadajObrazenia(wynik.obrazenia, { zrodlo: karta.atak.bron.nazwa, miejsce: karta.atak.miejsce });
  });
  // Czwarte Krwawienie się nie nakłada: przycisk zostaje do użycia.
  if (stan && nowyPoziom === false) return zwolnij(message, cel, klucz);
  // Powalenie z karty ataku: pamięć atakującego (Seria Snajpera; walka/pamiec.mjs).
  if (stan === "powalenie" && atakujacy) await poPowaleniu(karta.aktor, aktor, message.id);
  // Pamięć walki po trafieniu (pierwsze trafienie, Rozpruwanie, Tysiąc Cięć, trafienia atakującego): poza zapisem zmian,
  // raz na cel. Najpierw znacznik na karcie, potem pamięć: przerwane wywołanie nie policzy trafienia drugi raz.
  if (!stan && wynik.trafienie && !c.pamiecZapisana) {
    await zmienKarte(message, { typ: "pamiecZapisana", cel });
    await poTrafieniu(karta, c, aktor, { nokaut: przytomny && aktor.maStan("nieprzytomnosc") });
  }
  const nazwaStanu = stan ? game.i18n.localize(`EL.Stan.${stan}.nazwa`) + (poziom > 1 ? ` (${poziom})` : "") : "";
  await zapiszZastosowanie(message, {
    klucz: kluczAtaku(cel, klucz), rodzaj: "atak", kto: nadawca, aktor, zmiany, dane: { cel, klucz },
    opis: stan ? game.i18n.format("EL.Karta.stanNalozony", { stan: nazwaStanu }) : game.i18n.localize("EL.Karta.obrazeniaZadane")
  });
}

/**
 * Rozpoznanie Gruntu: atakujący dostaje Celowanie +1 na trafionym przeciwniku. Jak obrażenia: wykonuje aktywny MG,
 * a cofnięcie zdejmuje ten poziom Celowania z tego przeciwnika.
 */
async function celowanieZKarty({ wiadomosc, cel }, nadawca) {
  const message = game.messages.get(wiadomosc);
  const karta = message && kartaZWiadomosci(message);
  const c = karta?.atak?.cele[cel];
  if (!c || c.zastosowano?.celowanie || !wynikCelu(karta, c)?.celowanie) return;
  if (!autorWiarygodny(message, karta.aktor)) return;
  const aktor = await fromUuid(karta.aktor);
  if (!aktor || !uprawniony(nadawca, karta.aktor) || !wiadomoscDoZapisu(message)) return;
  if (!await zajmij(message, cel, "celowanie")) return;
  const { zmiany, wynik: ile } = await aktor.zapiszZmiany(() => aktor.celowanieZTrafienia(c));
  if (ile) zmiany.celowanie = { cel: { token: c.token ?? "", aktor: c.aktor ?? "" }, ile };
  await zapiszZastosowanie(message, { klucz: kluczAtaku(cel, "celowanie"), rodzaj: "atak", kto: nadawca, aktor, zmiany,
    dane: { cel, klucz: "celowanie" }, opis: game.i18n.localize("EL.Karta.celowanieDodane") });
}

/**
 * Odpoczynek: przycisk „Wylecz N Fizycznych i M Zatrucia” (aktywny MG albo, bez MG, właściciel postaci). Pula najpierw
 * zmniejsza „Wyleczone magicznie”, reszta leczy Fizyczne (rules/odpoczynek.mjs → skutekOdpoczynku). Maść zużyta
 * w teście nie wraca.
 */
async function wyleczZKarty({ wiadomosc }, nadawca) {
  const message = game.messages.get(wiadomosc);
  const karta = message && kartaZWiadomosci(message);
  if (!karta?.odpoczynek || karta.wyleczono) return;
  if (!autorWiarygodny(message, karta.aktor)) return;
  const aktor = await fromUuid(karta.aktor);
  if (!aktor || !uprawniony(nadawca, karta.aktor) || !wiadomoscDoZapisu(message)) return;
  const w = skutekOdpoczynku({ fizyczne: aktor.system.zdrowie.fizyczne, magia: aktor.system.zdrowie.magia, zatrucie: aktor.system.zatrucie?.wartosc },
    { sukcesy: ocenKarte(karta).sukcesy, premia: karta.odpoczynek?.premia });
  await zmienKarte(message, { typ: "wyleczono" });
  const { zmiany } = await aktor.zapiszZmiany(() => aktor.update({
    "system.zdrowie.fizyczne": w.fizyczne, "system.zdrowie.magia": w.magia, "system.zatrucie.wartosc": w.zatrucie }));
  await zapiszZastosowanie(message, { klucz: "wylecz", rodzaj: "wylecz", kto: nadawca, aktor, zmiany,
    opis: game.i18n.format("EL.Karta.wyleczonoOdpoczynek", { fizyczne: w.zFizycznych, magia: w.zMagii, zatrucie: w.zZatrucia }) });
}

/**
 * Podróż szybszym tempem: przycisk „Przyjmij Zmęczenie (N)”, N liczone przy kliknięciu (Heroizm po rzucie się liczy).
 * Zmęczenie idzie zwykłym stanem (zmienStan), więc sumuje się z innymi źródłami, a 5. punkt daje utratę przytomności.
 */
async function zmeczenieZKarty({ wiadomosc }, nadawca) {
  const message = game.messages.get(wiadomosc);
  const karta = message && kartaZWiadomosci(message);
  if (!karta?.podroz || karta.zmeczeniePrzyjete) return;
  if (!autorWiarygodny(message, karta.aktor)) return;
  const aktor = await fromUuid(karta.aktor);
  if (!aktor || !uprawniony(nadawca, karta.aktor) || !wiadomoscDoZapisu(message)) return;
  const ile = zmeczenieKarty(karta.podroz, ocenKarte(karta));
  if (!ile) return;
  await zmienKarte(message, { typ: "zmeczeniePrzyjete", ile });
  // Koszt własny postaci, nie stan od kogoś: odporność na Zmęczenie (Nadzieja Żaka, Lot Raroga) go nie zatrzymuje.
  const { zmiany } = await aktor.zapiszZmiany(() => aktor.zmienStan("zmeczenie", ile, { otrzymany: false }));
  await zapiszZastosowanie(message, { klucz: "zmeczeniePodrozy", rodzaj: "zmeczeniePodrozy", kto: nadawca, aktor, zmiany,
    opis: game.i18n.format("EL.Podroz.przyjeto", { ile }) });
}

/**
 * Praca w Oknie: przycisk „Dodaj do sakiewki”. Kwota liczy się przy kliknięciu (Heroizm po rzucie się liczy); grosze
 * ponad 100 zamieniają się w Gryfy (rules/okno.mjs → dodajDoSakiewki). Prawy klik na napisie cofa zmianę sakiewki.
 */
async function sakiewkaZKarty({ wiadomosc }, nadawca) {
  const message = game.messages.get(wiadomosc);
  const karta = message && kartaZWiadomosci(message);
  if (!karta?.praca || karta.praca.dodano) return;
  if (!autorWiarygodny(message, karta.aktor)) return;
  const aktor = await fromUuid(karta.aktor);
  if (!aktor?.system?.sakiewka || !uprawniony(nadawca, karta.aktor) || !wiadomoscDoZapisu(message)) return;
  const { grosze } = kontekstPracy(karta);
  if (!grosze) return;
  await zmienKarte(message, { typ: "praca", pole: "dodano", ile: grosze });
  // Sakiewki nie ma w migawce postaci: cofnięcie odejmuje grosze samo (rodzaj „sakiewka” niżej).
  await aktor.update({ "system.sakiewka": dodajDoSakiewki(aktor.system.sakiewka, grosze) });
  await zapiszZastosowanie(message, { klucz: "sakiewka", rodzaj: "sakiewka", kto: nadawca, aktor, dane: { grosze },
    opis: game.i18n.format("EL.Praca.dodano", { grosze }) });
}

/**
 * Trening w Oknie: przycisk „Zapisz zniżkę”. Zniżka liczy się przy kliknięciu z sukcesów karty i zniżki zebranej na ten
 * poziom we fladze postaci (inna karta mogła ją w międzyczasie zwiększyć), z limitem połowy kosztu poziomu. Koszt PD
 * zmniejsza rules/rozwoj.mjs → rabatyTreningu, gdy postać ma ten poziom. Prawy klik na napisie cofa zniżkę.
 */
async function treningZKarty({ wiadomosc }, nadawca) {
  const z = await kartaTreningu(wiadomosc, nadawca);
  if (z && !z.karta.trening.zapisano) await zapiszZnizke(z, nadawca);
}

/** Karta Treningu i jej postać, gdy `nadawca` może użyć przycisku; inaczej null. */
async function kartaTreningu(wiadomosc, nadawca) {
  const message = game.messages.get(wiadomosc);
  const karta = message && kartaZWiadomosci(message);
  if (!karta?.trening || !autorWiarygodny(message, karta.aktor)) return null;
  const aktor = await fromUuid(karta.aktor);
  if (!aktor?.system?.pd || !uprawniony(nadawca, karta.aktor) || !wiadomoscDoZapisu(message)) return null;
  return { message, karta, aktor };
}

async function zapiszZnizke({ message, karta, aktor }, nadawca) {
  const t = karta.trening;
  const cel = { rodzaj: t.rodzaj, klucz: t.klucz, poziom: t.poziom };
  const treningi = aktor.getFlag(SYSTEM_ID, FLAGA_TRENINGI) ?? [];
  const { ile } = znizkaTreningu({ koszt: t.koszt, dotychczas: zebranaZnizka(treningi, cel), sukcesy: ocenKarte(karta).sukcesy });
  if (!ile) return;
  await zmienKarte(message, { typ: "trening", ile });
  await aktor.setFlag(SYSTEM_ID, FLAGA_TRENINGI, dopiszZnizke(treningi, cel, ile));
  await poprawCeneZakupu(aktor, cel, ile);
  await zapiszZastosowanie(message, { klucz: "trening", rodzaj: "trening", kto: nadawca, aktor, dane: { ...cel, ile },
    opis: game.i18n.format("EL.Trening.zapisano", { ile }) });
}

/**
 * Trening w Oknie: przycisk „Wykup poziom”. Najpierw zapisuje zniżkę z tej karty (jeśli jeszcze jej nie zapisano), potem podnosi
 * poziom za obecną cenę (postac/wykup.mjs). Gdy postać nie jest już o poziom niżej, nic nie kupuje. Prawy klik na napisie
 * cofa zakup; zniżka zostaje zebrana.
 */
async function wykupZKarty({ wiadomosc }, nadawca) {
  const z = await kartaTreningu(wiadomosc, nadawca);
  if (!z) return;
  const { message, karta, aktor } = z, t = karta.trening;
  if (kontekstTreningu(karta).cena === null || !opcjaPostaci(aktor, t)) return;
  if (!t.zapisano) await zapiszZnizke(z, nadawca);
  const wpis = await kupPoziom(aktor, opcjaPostaci(aktor, t), { wiadomosc: message.id });
  await zmienKarte(message, { typ: "wykup", id: wpis.id, cena: wpis.cena });
  await zapiszZastosowanie(message, { klucz: "wykup", rodzaj: "wykup", kto: nadawca, aktor, dane: { id: wpis.id },
    opis: game.i18n.format("EL.Wykup.wykupiono", wpis) });
}

/** Klik „Wykup poziom”: pytanie z ceną, w której jest już zniżka z tej karty, a po zgodzie zakup u aktywnego MG. */
async function zapytajOWykup(message, karta) {
  const t = karta.trening;
  const aktor = await fromUuid(karta.aktor);
  const o = aktor && opcjaPostaci(aktor, t);
  if (!o) return ui.notifications.warn(game.i18n.localize("EL.Wykup.nieaktualne"));
  const znizka = t.zapisano ? o.znizka : znizkaTreningu({ koszt: o.koszt, dotychczas: o.znizka, sukcesy: ocenKarte(karta).sukcesy }).razem;
  const zeZnizka = { ...o, znizka, ...pdNaPoziom({ koszt: o.koszt, zebrane: znizka, wolne: aktor.system.pd.wartosc }) };
  if (await potwierdzZakup(aktor, zeZnizka)) return wykonajUMG("wykup", { wiadomosc: message.id });
}

/** „Cofnij” z listy „Wykupione poziomy” na karcie postaci: cofa zakup i przywraca przycisk na karcie w czacie. */
export async function cofnijZakupZListy(aktor, id) {
  const { stan, wpis } = await cofnijZakup(aktor, id);
  if (stan === "wyzszy") return ui.notifications.warn(game.i18n.format("EL.Wykup.wyzszy", wpis));
  if (!wpis) return;
  // Skopiowana postać ma te same wpisy: karta w czacie należy do oryginału.
  const message = game.messages.get(wpis.wiadomosc);
  const karta = message && kartaZWiadomosci(message);
  if (karta?.aktor === aktor.uuid && karta.trening?.wykupiono?.id === id) await zmienKarte(message, { typ: "wykup", cofnij: true });
}

/**
 * Praca w Oknie: przycisk „Przyjmij N obrażeń Fizycznych” (Walki, Chłosta za nieudaną Kradzież). Obrażenia idą bez
 * Pancerza i Odporności.
 */
async function obrazeniaPracyZKarty({ wiadomosc }, nadawca) {
  const message = game.messages.get(wiadomosc);
  const karta = message && kartaZWiadomosci(message);
  if (!karta?.praca || karta.praca.przyjete) return;
  if (!autorWiarygodny(message, karta.aktor)) return;
  const aktor = await fromUuid(karta.aktor);
  if (!aktor?.system?.zdrowie || !uprawniony(nadawca, karta.aktor) || !wiadomoscDoZapisu(message)) return;
  const { obrazenia } = kontekstPracy(karta);
  if (!obrazenia) return;
  await zmienKarte(message, { typ: "praca", pole: "przyjete", ile: obrazenia });
  const zmiany = await aktor.zadajObrazenia([policzObrazenia({ typ: "fizyczne", bazowe: obrazenia, nieuniknione: true })],
    { zrodlo: game.i18n.localize(`EL.Praca.rodzaj.${karta.praca.rodzaj}`) });
  await zapiszZastosowanie(message, { klucz: "obrazeniaPracy", rodzaj: "obrazeniaPracy", kto: nadawca, aktor, zmiany,
    opis: game.i18n.format("EL.Praca.przyjeto", { ile: obrazenia }) });
}

/**
 * Opieka Medyczna: przycisk „Wylecz 1” przy pacjencie leczy mu 1 obrażenie Fizyczne. Pula to sukcesy testu Medycyny
 * w chwili kliknięcia (Heroizm po rzucie się liczy); rozdziela ją opiekun (właściciel karty albo MG). Każde kliknięcie
 * ma własny napis, a prawy klik na nim cofa ten punkt. Że pacjent odpoczywa, system nie sprawdza.
 */
async function opiekaZKarty({ wiadomosc, cel }, nadawca) {
  const message = game.messages.get(wiadomosc);
  const karta = message && kartaZWiadomosci(message);
  const c = karta?.opieka?.cele?.[cel];
  if (!c) return;
  if (!autorWiarygodny(message, karta.aktor)) return;
  if (!uprawniony(nadawca, karta.aktor) || !wykonawcaMoze(c.aktor) || !wiadomoscDoZapisu(message)) return;
  const pula = Math.max(0, ocenKarte(karta).sukcesy);
  if (!rozdzielLeczenie(pula, karta.opieka.cele.map(x => (x.klucze ?? []).length)).zostalo) return;
  const pacjent = await fromUuid(c.aktor);
  if (!pacjent?.system?.zdrowie) return;
  if (!(pacjent.system.zdrowie.fizyczne > 0)) return ui.notifications.warn(game.i18n.format("EL.Okno.opiekaZdrowy", { nazwa: pacjent.name }));
  const klucz = Number(karta.opieka.nastepny) || 0;
  await zmienKarte(message, { typ: "opieka", cel, klucz });
  const { zmiany } = await pacjent.zapiszZmiany(() => pacjent.update({ "system.zdrowie.fizyczne": pacjent.system.zdrowie.fizyczne - 1 }));
  await zapiszZastosowanie(message, { klucz: `opieka:${klucz}`, rodzaj: "opieka", kto: nadawca, aktor: pacjent, zmiany, dane: { cel, klucz },
    opis: game.i18n.format("EL.Okno.opiekaOpis", { nazwa: pacjent.name }) });
}

/**
 * Obrażenia z obrony dla atakującego (Walnięcie Tarczą, Żółwia Przewaga): Pancerz, Odporność i atuty atakującego
 * z chwili kliknięcia (karta ataku nie zapisuje stanu atakującego).
 */
/**
 * Atak Okazyjny z przycisku na karcie ataku. Bez `kto` (Wystawienie, Kontratak, Trening Towarzysza) atakuje postać
 * z zaznaczonego żetonu użytkownika, a bez zaznaczenia jego postać: przycisk widzą wszyscy, bo system nie wie, kto
 * stoi obok przeciwnika. Z `kto` (Riposta, Finta, Karcenie…) atakuje ta postać. Celem jest trafiony (`cel`) albo
 * atakujący (`atakujacy`), którego żeton na bieżącej scenie zostaje wskazany; przy `dowolny` (Mistrz Wojny) cel
 * wskazuje gracz klawiszem T.
 */
async function atakOkazyjnyZKarty(karta, i, przeciw, { szybki = false, kto = "", zrodlo = "", pozycja = "" } = {}) {
  const c = karta.atak?.cele[i];
  // Kilka przycisków przeciw temu samemu (Kontratak i Trening Towarzysza): wybór po źródle przycisku.
  const pasuja = c ? (wynikCelu(karta, c)?.okazje ?? []).filter(x => x.przeciw === przeciw && (x.kto ?? "") === kto && (x.pozycja ?? "") === pozycja) : [];
  const okazja = pasuja.find(x => zrodlo && x.zrodlo === zrodlo) ?? pasuja[0] ?? null;
  if (!okazja) return;
  const uuid = przeciw === "cel" ? c.aktor : przeciw === "atakujacy" ? karta.aktor : "";
  const przeciwnik = uuid ? fromUuidSync(uuid, { strict: false }) : null;
  const aktor = kto ? fromUuidSync(kto, { strict: false })
    : canvas?.tokens?.controlled.find(t => t.actor && t.actor.uuid !== uuid)?.actor ?? game.user.character;
  if (!aktor || (uuid && aktor.uuid === uuid)) return ui.notifications.warn(game.i18n.localize("EL.Uwaga.okazyjnyBezPostaci"));
  if (!aktor.isOwner) return ui.notifications.warn(game.i18n.localize("EL.Uwaga.brakUprawnien"));
  // Wystawienie, Trening Towarzysza: atakuje ten, kto stoi obok celu karty (z mapy; bez mapy bez ostrzeżenia).
  if (okazja.obok && c.token) {
    const { sasiadujaZetony } = await import("../walka/polozenie.mjs");
    if (sasiadujaZetony(aktor, c.token) === false) ui.notifications.warn(game.i18n.format("EL.Uwaga.okazjaNieObok", { kto: aktor.name, cel: c.nazwa ?? "" }));
  }
  if (przeciwnik) {
    const zeton = (przeciw === "cel" ? fromUuidSync(c.token ?? "", { strict: false })?.object : null)
      ?? przeciwnik.getActiveTokens?.(true).find(t => t.scene === canvas?.scene);
    if (zeton) zeton.setTarget(true, { releaseOthers: true, groupSelection: false });
    else ui.notifications.warn(game.i18n.localize("EL.Uwaga.okazyjnyBezZetonu"));
  }
  const { atakOkazyjny, uzyjPozycjiZNazwy } = await import("../walka/zdolnosci.mjs");
  // Oplucie, Wyzwanie, Drwina, Natarcie, Okazja!: pozycja z listy akcji tej postaci, z jej kosztem i oknem.
  if (okazja.pozycja) return uzyjPozycjiZNazwy(aktor, okazja.pozycja, { szybki });
  return atakOkazyjny(aktor, { szybki, darmowy: !!okazja.darmowy });
}

/**
 * Kopia: rzut k6 po trafieniu; wynik do progu (3, z Kopiejnikiem 2) łamie kopię. Karta w czacie podaje wynik; złamaną
 * kopię gracz usuwa z ekwipunku sam (system jej nie kasuje).
 */
async function kopiaZKarty(message, karta) {
  const kopia = karta.atak?.efekty?.kopia;
  if (!kopia || karta.atak.kopiaRzucona || !karta.atak.cele.some(c => wynikCelu(karta, c)?.trafienie)) return;
  const aktor = await fromUuid(karta.aktor);
  if (!aktor?.isOwner) return;
  // Raz na kartę: znacznik przed rzutem, więc dwuklik nie rzuca dwa razy.
  const id = kluczZajecia(message, -1, "kopia");
  if (zajete.has(id)) return;
  zajete.add(id);
  await zmienKarte(message, { typ: "kopiaRzucona" });
  const rzut = await new Roll("1d6").evaluate();
  const zlamana = kopiaPeka(rzut.total, kopia.prog);
  await rzut.toMessage({ speaker: ChatMessage.implementation.getSpeaker({ actor: aktor }),
    flavor: game.i18n.format(zlamana ? "EL.Karta.kopiaZlamana" : "EL.Karta.kopiaCala", { nazwa: kopia.nazwa, prog: kopia.prog }) });
  return zlamana;
}

/**
 * Trzecie Oko (Strzyga, skrypt `trzecieOko`): atakujący bez Celowania na celu robi test Hartu o Trudności 2, a po porażce
 * traci Akcję (śledzi, nie blokuje: Akcję można przywrócić na karcie postaci). Raz na cel: po teście przycisk znika;
 * zamknięte okno testu go zostawia.
 */
async function trzecieOkoZKarty(message, karta, i, { szybki = false } = {}) {
  const c = karta.atak?.cele[i];
  if (!c?.trzecieOko || c.zastosowano?.trzecieOko) return;
  const id = kluczZajecia(message, i, "trzecieOko");
  if (zajete.has(id)) return;
  // Zajęcie przed pierwszym await: dwuklik w tej samej chwili nie robi drugiego testu.
  zajete.add(id);
  try {
    const aktor = await fromUuid(karta.aktor);
    if (!aktor?.isOwner) return;
    const { testStatystyki } = await import("../walka/testy.mjs");
    const wynik = await testStatystyki(aktor, "hart", { szybki, reakcja: false, trudnosc: 2, podtytul: "EL.Karta.trzecieOkoPodtytul" });
    if (!wynik) return null;
    await zmienKarte(message, { typ: "zastosowano", cel: i, klucz: "trzecieOko" });
    if (!wynik.ocena?.zdany) await aktor.uzyjAkcji();
    return wynik;
  } finally { zajete.delete(id); }
}

export async function zadajKontre({ wiadomosc, cel }, nadawca) {
  const message = game.messages.get(wiadomosc);
  const przed = message && kartaZWiadomosci(message);
  const c0 = przed?.atak?.cele[cel];
  if (!c0 || c0.zastosowano?.kontra || !wynikCelu(przed, c0)?.kontra) return;
  if (!autorWiarygodny(message, przed.aktor)) return;
  const atakujacy = await fromUuid(przed.aktor);
  if (!atakujacy) return;
  // Kontrę zadaje atakujący albo obrońca, który ma tę zdolność (jak przyciski na karcie). Bez MG w grze obrońca nie
  // zmieni cudzego atakującego: przycisk zostaje.
  if (!uprawniony(nadawca, przed.aktor, c0.aktor) || !wykonawcaMoze(przed.aktor) || !wiadomoscDoZapisu(message)) return;
  const zajety = await zajmij(message, cel, "kontra");
  if (!zajety) return;
  const kontra = wynikCelu(zajety.karta, zajety.c)?.kontra ?? [];
  const a = atakujacy.system;
  const obrazenia = kontra.map(k => policzObrazenia({ typ: k.typ, bazowe: k.bazowe, pancerz: a.pancerz?.wartosc ?? 0,
    odpornosc: a.odpornosc?.wartosc ?? 0, oszolomiony: atakujacy.maStan("oszolomienie"), ochrona: ochronaZAtutow(a.atuty ?? []) }));
  const zmiany = await atakujacy.zadajObrazenia(obrazenia, { zrodlo: [...new Set(kontra.map(k => k.zrodlo))].join(", ") });
  await zapiszZastosowanie(message, { klucz: kluczAtaku(cel, "kontra"), rodzaj: "atak", kto: nadawca, aktor: atakujacy, zmiany,
    dane: { cel, klucz: "kontra" }, opis: game.i18n.localize("EL.Karta.obrazeniaZadane") });
}

/* ---------- Rejestracja ---------- */

export function zarejestrujKarty() {
  zarejestruj("karta", wykonajOperacje);
  // Przyciski, które zmieniają postacie: jedna kolejka u aktywnego MG (czat/socket.mjs → wykonajUMG).
  zarejestrujWKolejce("zadaj", zadajZKarty);
  zarejestrujWKolejce("kontra", zadajKontre);
  zarejestrujWKolejce("celowanie", celowanieZKarty);
  zarejestrujWKolejce("wylecz", wyleczZKarty);
  zarejestrujWKolejce("zmeczeniePodrozy", zmeczenieZKarty);
  zarejestrujWKolejce("opieka", opiekaZKarty);
  zarejestrujWKolejce("sakiewka", sakiewkaZKarty);
  zarejestrujWKolejce("obrazeniaPracy", obrazeniaPracyZKarty);
  zarejestrujWKolejce("trening", treningZKarty);
  zarejestrujWKolejce("wykup", wykupZKarty);
  zarejestrujWKolejce("ciagly", przelaczCiagly);
  // Cofnięcie prawym klikiem (czat/cofanie.mjs): przycisk karty wraca do użycia.
  zarejestrujRodzajCofania("atak", async (message, { dane }) => {
    zajete.delete(kluczZajecia(message, dane.cel, dane.klucz));
    // Cofnięty stan z broni nie nałoży się znowu sam (walka/efekty-czasowe.mjs → nalozSamo). Znacznik przed odblokowaniem
    // przycisku: zmiana karty uruchamia samoczynne nakładanie, które musi go już widzieć.
    if (!["obrazenia", "kontra", "celowanie"].includes(dane.klucz)) await oznaczCofnieteSamo(message, `bron|${dane.cel}|${dane.klucz}`);
    await zmienKarte(message, { typ: "zastosowano", cel: dane.cel, klucz: dane.klucz, cofnij: true });
  });
  zarejestrujRodzajCofania("wylecz", message => zmienKarte(message, { typ: "wyleczono", cofnij: true }));
  zarejestrujRodzajCofania("zmeczeniePodrozy", message => zmienKarte(message, { typ: "zmeczeniePrzyjete", cofnij: true }));
  zarejestrujRodzajCofania("opieka", (message, { dane }) => zmienKarte(message, { typ: "opieka", cel: dane.cel, klucz: dane.klucz, cofnij: true }));
  // Sakiewka i zniżka z Treningu są poza migawką postaci: cofa je sam rodzaj i podaje napis do wiadomości o cofnięciu.
  zarejestrujRodzajCofania("sakiewka", async (message, { dane }, aktor) => {
    const grosze = Number(dane?.grosze ?? kartaZWiadomosci(message)?.praca?.dodano) || 0;
    await zmienKarte(message, { typ: "praca", pole: "dodano", cofnij: true });
    if (!grosze || !aktor?.system?.sakiewka) return;
    await aktor.update({ "system.sakiewka": dodajDoSakiewki(aktor.system.sakiewka, -grosze) });
    return game.i18n.format("EL.Praca.cofnietoSakiewke", { grosze });
  });
  zarejestrujRodzajCofania("trening", async (message, { dane }, aktor) => {
    await zmienKarte(message, { typ: "trening", cofnij: true });
    const ile = Number(dane?.ile) || 0;
    if (!ile || !aktor) return;
    await aktor.setFlag(SYSTEM_ID, FLAGA_TRENINGI, dopiszZnizke(aktor.getFlag(SYSTEM_ID, FLAGA_TRENINGI) ?? [], dane, -ile));
    await poprawCeneZakupu(aktor, dane, -ile);
    return game.i18n.format("EL.Trening.cofnieto", { ile });
  }, { przeszkoda: message => kartaZWiadomosci(message)?.trening?.wykupiono ? game.i18n.localize("EL.Wykup.najpierwWykup") : "" });
  zarejestrujRodzajCofania("wykup", async (message, { dane }, aktor) => {
    const { stan, wpis } = await cofnijZakup(aktor, dane?.id);
    await zmienKarte(message, { typ: "wykup", cofnij: true });
    return wpis ? game.i18n.format(stan === "obniz" ? "EL.Wykup.cofnieto" : "EL.Wykup.cofnietoWpis", wpis) : "";
  }, { przeszkoda: (message, { dane }, aktor) => {
    const wpis = zakupPonizej(aktor, dane?.id);
    return wpis ? game.i18n.format("EL.Wykup.wyzszy", wpis) : "";
  } });
  zarejestrujRodzajCofania("obrazeniaPracy", message => zmienKarte(message, { typ: "praca", pole: "przyjete", cofnij: true }));
}

/**
 * Hook renderChatMessageHTML: ukryj przyciski, do których użytkownik nie ma prawa, i podepnij akcje.
 * @param {ChatMessage} message
 * @param {HTMLElement} html
 */
export function podepnijKarte(message, html) {
  const karta = message.getFlag(SYSTEM_ID, "karta");
  if (!karta) return;
  // `data-wlasciciel`: jeden albo kilka UUID po przecinku; przyciski widzi MG i właściciel któregokolwiek z nich.
  for (const el of html.querySelectorAll("[data-wlasciciel]")) {
    const wlasciciel = el.dataset.wlasciciel.split(",").some(u => u && fromUuidSync(u, { strict: false })?.isOwner);
    if (!game.user.isGM && !wlasciciel) el.remove();
  }
  // Wiadomości sprzed przeniesienia Kości Heroizmu do menu mają ten przycisk zapisany w treści.
  html.querySelectorAll('[data-akcja="heroizm"]').forEach(el => el.remove());
  // Przyciski tylko dla MG (test ciągły: „Zacznij od nowa”).
  if (!game.user.isGM) html.querySelectorAll("[data-tylko-mg]").forEach(el => el.remove());
  // Napisy „Zadano obrażenia”, „Nałożono: …”: prawy klik cofa (czat/cofanie.mjs).
  podepnijNapisy(message, html);
  // Wiersz próby testu ciągłego: prawy klik cofa dopisane sukcesy, drugi prawy klik dopisuje je znowu.
  html.querySelectorAll("[data-ciagly]").forEach(el => el.addEventListener("contextmenu", ev => {
    ev.preventDefault();
    ev.stopPropagation();
    const c = kartaZWiadomosci(message)?.ciagly;
    if (!c || c.odNowa) return;
    // Kierunek z tego, co widzi klikający: dwa kliknięcia naraz (gracz i MG, podwójny prawy klik) zmieniają raz.
    wykonajUMG("ciagly", { wiadomosc: message.id, cofnij: !c.cofniete }).catch(err => {
      console.error(err);
      ui.notifications.error(err.message);
    });
  }));
  html.querySelectorAll("[data-akcja]").forEach(el => el.addEventListener("click", ev => {
    ev.preventDefault();
    obsluzAkcje(message, el.dataset, ev).catch(err => {
      console.error(err);
      ui.notifications.error(err.message);
    });
  }));
}

/**
 * Wydaj Kość Heroizmu na rzut z tej karty (menu prawego przycisku, czat/menu-sporu.mjs). `brawura`: zamiast niej
 * Kość Brawury (Lwia Brawura: działa tak jak Kość Heroizmu). `lza`: zamiast niej Łza Svara z licznika Łez, poza
 * limitem z Woli („Łzy to kości Heroizmu poza limitem, jak Brawura”: odpowiedzi graczy, gracze 12 i 35,
 * docs/ODPOWIEDZI-GRACZY.md). Gracz sam wybiera w menu, którą kość wydaje.
 */
export async function uzyjHeroizmu(message, { brawura = false, lza = false } = {}) {
  const karta = kartaZWiadomosci(message);
  const aktor = await fromUuid(karta?.aktor);
  if (!aktor?.isOwner) return;
  // Cudzą kartę zmienia MG: bez niego kość przepadłaby bez skutku.
  if (!message.isOwner && !game.users.activeGM) return ui.notifications.warn(game.i18n.localize("EL.Uwaga.brakMG"));
  // Najpierw kość na sesję poza limitem (Szczęściarz), potem zwykła.
  const zasob = brawura ? "brawura" : lza ? "lza" : null;
  const wydatek = zasob ? wydajZasob(aktor.system.heroizm, zasob) : wydajHeroizm(aktor.system.heroizm);
  if (!wydatek) {
    return ui.notifications.warn(game.i18n.localize(brawura ? "EL.Uwaga.brakBrawury" : lza ? "EL.Uwaga.brakLez" : "EL.Uwaga.brakHeroizmu"));
  }
  const sukcesy = aktor.system.atrybuty.wola.pula;
  await aktor.update({ [wydatek.pole]: wydatek.wartosc });
  await zmienWynik(message, { typ: "heroizm", sukcesy, brawura, lza });
}

/**
 * Zmień wynik rzutu z tej karty (`op`: `heroizm` albo `recznie`) razem ze wszystkim, co od niego zależy: obroną na karcie
 * ataku, odpowiedzią w teście spornym i nieudaną Inkantacją. Zadanych już obrażeń nie przelicza.
 */
export async function zmienWynik(message, op) {
  const karta = kartaZWiadomosci(message);
  const nowa = foundry.utils.deepClone(karta);
  OPERACJE[op.typ](nowa, op);
  const [ocenaPrzed, ocenaPo] = [ocenKarte(karta), ocenKarte(nowa)];
  const sukcesy = ocenaPo.sukcesy - ocenaPrzed.sukcesy;
  // Karta ataku przed zmianą i po niej (liczona tu, bo zapis może iść przez MG): odwrócone trafienie wysyła
  // jeszcze raz wiadomości obrońcy zależne od wyniku (Wybicie, Ropucha).
  let atakMsg = null, opAtaku = null;
  if (karta.atak) { atakMsg = message; opAtaku = op; }
  else if (karta.odpowiedz && !karta.odpowiedz.spor) {
    atakMsg = game.messages.get(karta.odpowiedz.wiadomosc) ?? null;
    opAtaku = { typ: "obronaPlus", cel: karta.odpowiedz.cel, sukcesy, z: message.id };
  }
  const przed = atakMsg && kartaZWiadomosci(atakMsg);
  await zmienKarte(message, op);
  // Nieudana Inkantacja: dodatkowe sukcesy cofają skutki porażki (walka/heroizm-magii.mjs).
  if (message.getFlag(SYSTEM_ID, "porazkaMagii")) {
    const { dokonczMagie } = await import("../walka/heroizm-magii.mjs");
    await dokonczMagie(message, ocenaPrzed, ocenaPo);
  }
  // Zmiana na karcie obrony zmienia też obronę na karcie ataku.
  if (karta.odpowiedz && sukcesy) {
    const atak = game.messages.get(karta.odpowiedz.wiadomosc);
    if (atak) await zmienKarte(atak, { typ: karta.odpowiedz.spor ? "sporPlus" : "obronaPlus", cel: karta.odpowiedz.cel, sukcesy, z: message.id });
  }
  if (przed?.atak) {
    const po = foundry.utils.deepClone(przed);
    OPERACJE[opAtaku.typ](po, opAtaku);
    const { poZmianieWyniku } = await import("../walka/atak.mjs");
    await poZmianieWyniku(atakMsg, przed, po);
  }
}

/**
 * Prawy klik na wierszu próby testu ciągłego (właściciel postaci albo MG; kolejka zastosowań u aktywnego MG): cofa
 * dopisane sukcesy i próbę (`cofnij`) albo dopisuje je z powrotem według obecnych sukcesów karty. Gdy karta jest już
 * w żądanym stanie, nic nie robi.
 */
async function przelaczCiagly({ wiadomosc, cofnij }, nadawca) {
  const message = game.messages.get(wiadomosc);
  const karta = message && kartaZWiadomosci(message);
  const c = karta?.ciagly;
  if (!c || c.odNowa || !!c.cofniete === !!cofnij) return;
  if (!autorWiarygodny(message, karta.aktor) || !uprawniony(nadawca, karta.aktor) || !wiadomoscDoZapisu(message)) return;
  if (cofnij) {
    await zmienKarte(message, { typ: "ciaglyCofniety", cofnij: true });
    return zmienSumeCiaglego(karta, -(Number(c.doliczone) || 0), { proby: -1 });
  }
  const doliczone = Math.max(0, ocenKarte(karta).sukcesy);
  await zmienKarte(message, { typ: "ciaglyCofniety", cofnij: false, doliczone });
  return zmienSumeCiaglego(karta, doliczone, { proby: 1 });
}

/** „Zacznij od nowa” po Krytycznej porażce (MG): suma testu ciągłego wraca do 0, liczba prób zostaje. */
async function ciaglyOdNowa(message) {
  const karta = kartaZWiadomosci(message);
  if (!game.user.isGM || !karta?.ciagly || karta.ciagly.odNowa) return;
  const item = (await fromUuid(karta.aktor))?.items.get(karta.ciagly.id);
  await zmienKarte(message, { typ: "ciaglyOdNowa" });
  if (item) await item.update({ "system.suma": 0 });
}

async function obsluzAkcje(message, d, ev) {
  const karta = kartaZWiadomosci(message);
  switch (d.akcja) {
    case "wesprzyj": {
      const { wesprzyj } = await import("../walka/wsparcie.mjs");
      return wesprzyj(message, { szybki: ev.shiftKey });
    }
    case "spor": {
      const { odpowiedzNaSpor } = await import("../walka/spor.mjs");
      return odpowiedzNaSpor(message, Number(d.cel), { szybki: ev.shiftKey });
    }
    case "sporObrona": {
      const { bronSieWSporze } = await import("../walka/spor.mjs");
      return bronSieWSporze(message, Number(d.cel), d.reakcja, { szybki: ev.shiftKey });
    }
    case "obrona": {
      const { bronSie } = await import("../walka/atak.mjs");
      return bronSie(message, Number(d.cel), d.reakcja, { szybki: ev.shiftKey });
    }
    case "obrazenia":
    case "stan": {
      // Obrażenia, stany, leczenie i Celowanie z karty wykonuje aktywny MG (jedna kolejka, czat/socket.mjs).
      const dane = { wiadomosc: message.id, cel: Number(d.cel), stan: d.akcja === "stan" ? d.stan : null };
      return wykonajUMG("zadaj", dane);
    }
    case "wylecz": {
      if (karta.wyleczono) return;
      return wykonajUMG("wylecz", { wiadomosc: message.id });
    }
    case "zmeczeniePodrozy": {
      if (karta.zmeczeniePrzyjete) return;
      return wykonajUMG("zmeczeniePodrozy", { wiadomosc: message.id });
    }
    case "opieka": return wykonajUMG("opieka", { wiadomosc: message.id, cel: Number(d.cel) });
    case "ciaglyOdNowa": return ciaglyOdNowa(message);
    case "sakiewka": return karta.praca?.dodano ? undefined : wykonajUMG("sakiewka", { wiadomosc: message.id });
    case "obrazeniaPracy": return karta.praca?.przyjete ? undefined : wykonajUMG("obrazeniaPracy", { wiadomosc: message.id });
    case "trening": return karta.trening?.zapisano ? undefined : wykonajUMG("trening", { wiadomosc: message.id });
    case "wykup": return karta.trening?.wykupiono ? undefined : zapytajOWykup(message, karta);
    case "kontra": return wykonajUMG("kontra", { wiadomosc: message.id, cel: Number(d.cel) });
    case "przekieruj": {
      const { przekierujAtak } = await import("../walka/atak.mjs");
      return przekierujAtak(message, Number(d.cel));
    }
    case "kopia": return kopiaZKarty(message, karta);
    case "trzecieOko": return trzecieOkoZKarty(message, karta, Number(d.cel), { szybki: ev.shiftKey });
    case "okazyjny": return atakOkazyjnyZKarty(karta, Number(d.cel), d.przeciw, { szybki: ev.shiftKey, kto: d.kto ?? "", zrodlo: d.zrodlo ?? "", pozycja: d.pozycja ?? "" });
    case "okazjaPorazki": {
      // Przycisk zablokowany od razu i do końca ataku: drugi klik zabrałby drugą Reakcję.
      const przycisk = ev.currentTarget;
      przycisk.disabled = true;
      try {
        const { wykonajOkazje } = await import("../walka/zdarzenia-magii.mjs");
        return await wykonajOkazje(karta.okazjePorazki?.przyciski[Number(d.nr)], { szybki: ev.shiftKey });
      } finally { przycisk.disabled = false; }
    }
    case "celowanie": {
      // Rozpoznanie Gruntu: atakujący dostaje Celowanie +1 na trafionym przeciwniku.
      const c = karta.atak?.cele[Number(d.cel)];
      if (!c || c.zastosowano?.celowanie) return;
      return wykonajUMG("celowanie", { wiadomosc: message.id, cel: Number(d.cel) });
    }
    case "cel": {
      const token = fromUuidSync(d.token, { strict: false })?.object;
      if (token) canvas.animatePan({ x: token.center.x, y: token.center.y });
      return;
    }
  }
}
