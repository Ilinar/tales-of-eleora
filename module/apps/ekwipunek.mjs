/** Dane zakładki Ekwipunek dla szablonu templates/actor/ekwipunek.hbs. Układ rzeczy liczy rules/miejsca.mjs. */
import { rozlozEkwipunek, rodzajPojemnika, zawartoscZestawu, pociski, pojemnoscKolczanu } from "../rules/miejsca.mjs";
import { MIEJSCA_NA_RZECZY } from "../config.mjs";
import { odmianaSukcesow } from "../rules/wynik.mjs";
import { opisRzuconej } from "../walka/podnoszenie.mjs";

const L = k => game.i18n.localize(k);
const F = (k, d) => game.i18n.format(k, d);
/** Napis zależny od liczby: 1 obrażenie, 2 obrażenia, 5 obrażeń. */
const ile = (klucz, n) => F(`EL.Ekwipunek.${klucz}.${odmianaSukcesow(n)}`, { ile: n });
/** Części opisu po kropce; liczba nie odrywa się od słowa, gdy kafelek łamie wiersz. */
const linia = (...czesci) => czesci.filter(Boolean).map(c => c.replaceAll(" ", "\u00a0")).join(" · ");

/** Zasięg na kafelku: „40 m” przy broni dystansowej, „rzut 10 m” przy miotanej; przy pozostałej broni nic. */
function zasiegKrotko(s) {
  const rzut = String(s.zasieg ?? "").match(/rzut\s+(\d+)\s*m/i);
  if (rzut) return F("EL.Ekwipunek.rzut", { ile: rzut[1] });
  const dystansowa = s.kategoria === "dystansowa" || (s.rodzaje ?? []).includes("dystansowa");
  return dystansowa && /^\d+$/.test(String(s.zasieg).trim()) ? F("EL.Ekwipunek.zasieg", { ile: s.zasieg }) : "";
}

/**
 * @param {Actor} aktor
 * @param {(system: object) => number} obrazenia  obrażenia broni razem z atrybutem (arkusz-postaci.mjs)
 */
export function widokEkwipunku(aktor, obrazenia) {
  const s = aktor.system;
  const u = rozlozEkwipunek(aktor.items);

  const info = (i, krotko = false) => {
    const d = i.system;
    switch (i.type) {
      case "bron": return krotko && /rzut/i.test(d.zasieg) ? zasiegKrotko(d) : linia(ile("obrazenia", obrazenia(d)), zasiegKrotko(d));
      case "tarcza": return linia(`${L("EL.Zaslona.nazwa")} ${d.zaslona}`, `${L("EL.Reakcja.parowanie")} ${d.parowanie}`);
      case "pancerz": return linia(`${L("EL.Obrona.nazwa")} ${d.obrona}`, `${L("EL.Pancerz.nazwa")} ${d.pancerz}`, d.odpornosc ? `${L("EL.Odpornosc")} ${d.odpornosc}` : "",
        d.ciezar ? `${L("EL.Ciezar.nazwa")} ${d.ciezar}` : "");
      case "receptura": return L("EL.Ekwipunek.preparat");
      default: return rodzajPojemnika(i) === "plecak" ? ile("wSrodku", MIEJSCA_NA_RZECZY.plecak)
        : linia(d.splendor ? `${L("EL.Splendor.nazwa")} ${d.splendor}` : "", d.ciezar ? `${L("EL.Ciezar.nazwa")} ${d.ciezar}` : "");
    }
  };

  /** Kafelek albo wiersz listy. `miejsce`: ramka, w której stoi. */
  const pozycja = (k, miejsce, { lista = false } = {}) => {
    const i = k.rzecz, d = i.system;
    const w = { id: i.id, img: i.img, nazwa: i.name, skad: k.skad, info: miejsce === "rzucone" ? opisRzuconej(i) : info(i, miejsce === "pasBroni" && !lista) };
    if (k.zajete) {
      return { ...w, zajete: true, nazwa: k.rzeczy.map(r => r.name).join(", "), info: L("EL.Ekwipunek.zajete") };
    }
    w.sztuka = i.type === "receptura";
    if (lista && k.ile > 1) w.nazwa += ` ×${k.ile}`;
    if ((i.type === "bron" || i.type === "tarcza") && !["schowek", "rzucone", "bezMiejsca"].includes(miejsce)) {
      w.dobywalna = true;
      w.reka = d[i.type === "tarcza" ? "uzywana" : "zalozona"] !== false;
    }
    if (rodzajPojemnika(i) === "kolczan") {
      const miesci = pojemnoscKolczanu(i), jest = pociski(i);
      w.kolczan = { jest, miesci, procent: Math.round(jest / miesci * 100) };
      w.info = "";
    }
    if (zawartoscZestawu(i).length && Number(d.ilosc) > 0) w.zestaw = true;
    // Przełącznik „noszone” tam, gdzie coś zmienia: pancerz, pasy, ubiór i ozdoby oraz przedmioty z efektami.
    const naSobie = miejsce === "naSobie";
    const pole = i.type === "pancerz" ? "zalozony" : miejsce === "bezMiejsca" ? (d.bezBroni ? "" : "zalozona")
      : i.type === "przedmiot" && miejsce !== "schowek" && !d.stale && (naSobie || d.efekty.length > 0) ? "aktywna" : "";
    if (pole) Object.assign(w, { pole, wlaczona: d[pole] !== false, nieaktywna: d[pole] === false,
      podpowiedz: { zalozony: "EL.Pancerz.zalozony", zalozona: "EL.Bron.zalozonaOpis", aktywna: "EL.Przedmiot.noszonyOpis" }[pole] });
    return w;
  };

  /** Siatka z licznikiem „4 / 3 · +1 Ciężaru” i listą „Ponad limit”. Pas nie dolicza Ciężaru sam: liczą go zajęte miejsca. */
  const ramka = (g, miejsce, { ciezar = true } = {}) => g && {
    klucz: miejsce, za: g.nadmiar > 0, licznik: linia(`${g.ile} / ${g.limit}`, ciezar && g.nadmiar ? F("EL.Ekwipunek.plusCiezaru", { ile: g.nadmiar }) : ""),
    kafelki: g.kafelki.map(k => pozycja(k, miejsce)),
    puste: Array.from({ length: g.puste }, () => ({ bron: miejsce === "uzbrojenie", maly: !["uzbrojenie", "podreczny"].includes(miejsce) })),
    ponad: g.ponad.map(k => ({ ...pozycja(k, miejsce, { lista: true }), plus: ciezar ? F("EL.Ekwipunek.plusCiezaru", { ile: k.ile }) : "" })),
    pojemnik: g.pojemnik ? { id: g.pojemnik.id, nazwa: g.pojemnik.name } : null
  };
  const lista = (l, miejsce) => l.map(k => pozycja(k, miejsce, { lista: true }));

  // Pasek Ciężaru: tyle pól, ile wynosi udźwig, a przy przeciążeniu tyle, ile postać dźwiga.
  const { wartosc, max } = s.ciezar;
  const pola = Math.min(30, Math.max(0, max, wartosc));
  return {
    uzbrojenie: ramka(u.uzbrojenie, "uzbrojenie"), uzytkowe: ramka(u.uzytkowe, "podreczny"), plecak: ramka(u.plecak, "plecak"),
    pasBroni: ramka(u.pasBroni, "pasBroni", { ciezar: false }), pasPreparatow: ramka(u.pasPreparatow, "pasPreparatow", { ciezar: false }),
    // Odebranie: drugi przycisk przy rzuconej broni, podniesienie bez Reakcji.
    odebranie: (s.skrypty ?? []).some(x => x.skrypt === "odebranie"),
    naSobie: lista(u.naSobie, "naSobie"), schowek: lista(u.schowek, "schowek"), rzucone: lista(u.rzucone, "rzucone"),
    bezMiejsca: lista(u.bezMiejsca, "bezMiejsca"), zuzyte: lista(u.zuzyte, "podreczny"),
    ciezar: {
      wartosc, max, za: s.ciezar.przeciazony,
      pola: Array.from({ length: pola }, (_, i) => i >= max ? "nadmiar" : i < wartosc ? "pelne" : ""),
      rozbicie: (s.ciezar.rozbicie ?? []).map(r => `${L(`EL.Ciezar.rozbicie.${r.klucz}`)} ${String(r.wartosc).replace("-", "−")}`).join(" · ")
    }
  };
}
