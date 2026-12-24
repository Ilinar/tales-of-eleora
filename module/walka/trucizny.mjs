/**
 * Dawki trucizny na broni i dłoniach w walce: „Nałóż na broń” z panelu Alchemii (albo z Zawsze pod ręką), pozycje
 * trucizny w oknie ataku, przycisk „Nałóż” trucizny na karcie ataku i zużycie dawek po nałożeniu. Obliczenia:
 * rules/trucizny.mjs.
 */
import { naCzat } from "../czat/wiadomosci.mjs";
import { wykonaj } from "../czat/socket.mjs";
import { daneNakladania } from "./efekty-czasowe.mjs";
import {
  DAWKI_BUTELKI, dawkiNaBron, nalozTrucizne, zuzyjDawki, dawkiAktywowane, zuzycieDawek, dawkaJadu, wstrzasTrucizn, zrodlaTrucizny,
  zdarzenieTrucizny, zdarzenieWstrzasu, ZDARZENIE_AKTYWACJI, OBRAZENIA_WSTRZASU, ZATRUCIE_DO_KRWIOBIEGU
} from "../rules/trucizny.mjs";
import { oknoDialogu } from "../wyglad.mjs";
import { zPamieci, ZDARZENIE_PREPARATU } from "../rules/pamiec.mjs";
import {
  tatuazePostaci, aktywowaneTatuaze, zdarzeniaTatuazy, wezDoUst, atakUstami, ugryzienieZmii, ZDARZENIE_NALOZENIA_TRUCIZNY
} from "../rules/tatuaze.mjs";

const L = k => game.i18n.localize(k);
const F = (k, d) => game.i18n.format(k, d);
const e = s => foundry.utils.escapeHTML(s ?? "");
const skrypt = (aktor, nazwa) => (aktor.system.skrypty ?? []).find(x => x.skrypt === nazwa) ?? null;
/** Nazwa miejsca trucizny („Prawa dłoń”, nazwa broni). */
const nazwaMiejsca = (aktor, gdzie, bronId = "") => gdzie === "bron" ? (aktor.items.get(bronId)?.name ?? "") : L(`EL.Trucizna.${gdzie}`);

/**
 * Nałóż truciznę na broń albo dłoń: wybór miejsca i liczby dawek (domyślnie buteleczka, 3 dawki), koszt (śledzi,
 * nie blokuje), −1 sztuka receptury, gdy postać je liczy, i wiadomość w czacie. Broń: założona, poza atakami bez broni.
 * Dłonie tylko ze skryptem `truciznaNaDlonie` (Tatuaż Skorpiona); z `jednomierne` druga dłoń dostaje tyle samo dawek.
 * Usta tylko z Tatuażem Mazari: Żaba (rules/tatuaze.mjs → wezDoUst). Pamięć walki dostaje nałożenie trucizny, ostatnią
 * truciznę (Ugryzienie Żmii) i aktywowane Tatuaże Mazari.
 * @param {Actor} aktor
 * @param {Item} receptura  trucizna
 * @param {{koszt?: "akcja"|"reakcja"|"darmowa", szybki?: boolean, zrodlo?: string}} [o]  `zrodlo`: nazwa pozycji listy
 *   akcji (Zawsze pod ręką), gdy to nie przycisk panelu
 * @returns {Promise<ChatMessage|null>}
 */
export async function truciznaNaBron(aktor, receptura, { koszt = "akcja", szybki = false, zrodlo = "" } = {}) {
  if (!receptura) return null;
  const miejsca = aktor.items.filter(i => i.type === "bron" && i.system.zalozona && !i.system.bezBroni)
    .map(i => ({ klucz: `bron:${i.id}`, nazwa: i.name, stan: i.system.trucizna }));
  if (skrypt(aktor, "truciznaNaDlonie") && aktor.system.dlonie) {
    for (const k of ["prawa", "lewa"]) miejsca.push({ klucz: k, nazwa: L(`EL.Trucizna.${k}`), stan: aktor.system.dlonie[k] });
  }
  const drogi = tatuazePostaci(aktor.items);
  if (drogi.includes("Żaba") && aktor.system.usta) miejsca.push({ klucz: "usta", nazwa: L("EL.Trucizna.usta"), stan: aktor.system.usta });
  if (!miejsca.length) {
    ui.notifications.warn(L("EL.Trucizna.brakMiejsca"));
    return null;
  }
  let wybor = { gdzie: miejsca[0].klucz, dawki: DAWKI_BUTELKI };
  if (!szybki) {
    const opis = m => m.stan?.dawki > 0 ? `${m.nazwa} (${m.stan.nazwa}: ${m.stan.dawki})` : m.nazwa;
    wybor = await foundry.applications.api.DialogV2.wait(oknoDialogu({
      window: { title: `${zrodlo || L("EL.Trucizna.nalozNaBron")}: ${receptura.name}` },
      content: `<label>${L("EL.Trucizna.gdzie")} <select name="gdzie">${miejsca.map(m => `<option value="${m.klucz}">${e(opis(m))}</option>`).join("")}</select></label>`
        + `<label>${L("EL.Trucizna.dawki")} <input type="number" name="dawki" value="${DAWKI_BUTELKI}" min="1" max="99" step="1"></label>`
        + `<p class="wskazowka">${L("EL.Trucizna.wskazowka")}</p>`,
      buttons: [{ action: "ok", label: L("EL.Trucizna.naloz"), default: true,
        callback: (ev, przycisk) => ({ gdzie: przycisk.form?.elements.gdzie?.value ?? "", dawki: Number(przycisk.form?.elements.dawki?.value) || 0 }) }],
      rejectClose: false
    }));
    if (!wybor?.gdzie || !(wybor.dawki > 0)) return null;
  }
  const t = { receptura: receptura.id, nazwa: receptura.name };
  let dawki = Math.max(1, Math.floor(wybor.dawki));
  let gdzie;
  const miejsce = wybor.gdzie.startsWith("bron:") ? "bron" : wybor.gdzie;
  if (miejsce === "usta") {
    await aktor.update({ "system.usta": wezDoUst(aktor.system.usta, t, dawki) });
    gdzie = L("EL.Trucizna.usta");
  } else if (wybor.gdzie.startsWith("bron:")) {
    const bron = aktor.items.get(wybor.gdzie.slice(5));
    if (!bron) return null;
    dawki = dawkiNaBron(bron.name, dawki);
    await bron.update({ "system.trucizna": nalozTrucizne(bron.system.trucizna, t, dawki) });
    gdzie = bron.name;
  } else {
    const druga = wybor.gdzie === "prawa" ? "lewa" : "prawa";
    const jednomierne = skrypt(aktor, "jednomierne");
    const zmiany = { [`system.dlonie.${wybor.gdzie}`]: nalozTrucizne(aktor.system.dlonie[wybor.gdzie], t, dawki) };
    // Jednomierne nakładanie: druga dłoń „tak, jakbyś nałożył na nią tę samą liczbę dawek”.
    if (jednomierne) zmiany[`system.dlonie.${druga}`] = nalozTrucizne(aktor.system.dlonie[druga], t, dawki);
    await aktor.update(zmiany);
    gdzie = jednomierne ? `${L(`EL.Trucizna.${wybor.gdzie}`)} (${jednomierne.zrodlo}: ${L(`EL.Trucizna.${druga}`)})` : L(`EL.Trucizna.${wybor.gdzie}`);
  }
  if (koszt === "akcja") await aktor.uzyjAkcji();
  else if (koszt === "reakcja") await aktor.uzyjReakcji();
  // Pamięć walki: nałożenie trucizny i ostatnia trucizna (Ugryzienie Żmii) oraz Tatuaże Mazari, które to miejsce aktywuje.
  await aktor.zapiszZdarzenia([ZDARZENIE_NALOZENIA_TRUCIZNY, ZDARZENIE_PREPARATU, ...zdarzeniaTatuazy(aktywowaneTatuaze(drogi, { trucizna: miejsce }))],
    { wszystkie: drogi.length > 0, ostatnie: drogi.length ? { trucizna: t } : null });
  // Sztuki przy sobie: 0 znaczy, że postać ich nie liczy (śledzi, nie blokuje).
  const ilosc = receptura.system.ilosc ?? 0;
  if (ilosc > 0) await receptura.update({ "system.ilosc": ilosc - 1 });
  const naglowek = [L(`EL.Zdolnosc.rodzaj.${koszt}`), ilosc > 0 ? F("EL.Preparat.zostalo", { ile: ilosc - 1 }) : ""].filter(Boolean).join(" · ");
  return naCzat(`<h3>${e(zrodlo || L("EL.Trucizna.nalozNaBron"))}: ${e(receptura.name)}</h3><p><em>${e(naglowek)}</em></p>`
    + `<p>${e(F("EL.Trucizna.czat", { nazwa: aktor.name, trucizna: receptura.name, gdzie, ile: dawki }))}</p>`, { aktor });
}

/**
 * Pozycje okna ataku z trucizną broni albo dłoni (przy ataku bez broni każda dłoń z dawkami osobno, zaznaczona pierwsza).
 * Każda pozycja niesie dane do „Nałóż” (walka/atak.mjs → przedRzutem): ile dawek aktywuje trafienie (Szczypce, Ukłucie,
 * Żądło), dodatkową dawkę z Jadu, Wstrząs i Do Krwiobiegu.
 * @param {Actor} aktor
 * @param {Item|null} item  broń ataku (null: atak bez broni z zasad)
 * @param {{bezBroni: boolean, cel: {aktor?: string, nazwa?: string}, celowanie: number, zdolnosc?: object|null}} o
 */
export function wierszeTrucizny(aktor, item, { bezBroni = false, cel = {}, celowanie = 0, zdolnosc = null } = {}) {
  const zrodla = zrodlaTrucizny({ bron: item && !bezBroni ? { id: item.id, trucizna: item.system.trucizna } : null,
    bezBroni, dlonie: skrypt(aktor, "truciznaNaDlonie") ? aktor.system.dlonie : null });
  // Trucizna w ustach (Żaba): atak Kłami albo Opluciem idzie nią, jedna dawka na atak (zużywa ją atakuj).
  const usta = aktor.system.usta;
  const ustami = (Number(usta?.dawki) || 0) > 0 && atakUstami({ bron: item ? { naturalna: !!item.system.naturalna, nazwa: item.name } : null, zdolnosc: zdolnosc?.nazwa ?? "" });
  if (ustami) zrodla.unshift({ gdzie: "usta", bron: "", receptura: usta.receptura, nazwa: usta.nazwa, dawki: 1 });
  // Ugryzienie Żmii: ostatnio nałożona trucizna, bez zużycia dawek; zaznaczone po nałożeniu trucizny w tej turze
  // albo z Gruczołami Jadowymi.
  const ostatnia = ugryzienieZmii(zdolnosc?.nazwa) ? zPamieci(aktor.pamiec, "trucizna") : null;
  const zmija = ostatnia?.nazwa ? { gdzie: "zmija", bron: "", receptura: ostatnia.receptura ?? "", nazwa: ostatnia.nazwa, dawki: 1,
    aktywne: !!skrypt(aktor, "gruczolyJadowe") || (aktor.zdarzeniaTury?.()[ZDARZENIE_NALOZENIA_TRUCIZNY] ?? 0) > 0 } : null;
  if (zmija) zrodla.unshift(zmija);
  if (!zrodla.length) return [];
  const szczypce = skrypt(aktor, "szczypce"), uklucie = skrypt(aktor, "uklucie"), jad = skrypt(aktor, "jad");
  const wstrzas = skrypt(aktor, "wstrzas"), krew = skrypt(aktor, "doKrwiobiegu"), mistrz = skrypt(aktor, "mistrzTrucia");
  const zadlo = zdolnosc?.skrypt === "zadlo" && bezBroni;
  const tura = (jad || wstrzas) && cel.aktor ? aktor.zdarzeniaTury() : {};
  const wiersze = zrodla.map((z, i) => {
    const zUst = z.gdzie === "usta" || z.gdzie === "zmija";
    const aktywowane = zUst ? 1 : dawkiAktywowane({ dawki: z.dawki, bezBroni, szczypce: !!szczypce, uklucie: !!uklucie, celowanie, zadlo });
    const dodatkowa = jad && cel.aktor ? dawkaJadu(tura[zdarzenieTrucizny(cel.aktor, z.nazwa)] ?? 0, aktywowane) : 0;
    const zWstrzasem = !!wstrzas && wstrzasTrucizn(tura, cel.aktor, z.nazwa);
    const skad = [szczypce && bezBroni && !zadlo ? szczypce.zrodlo : "", uklucie && celowanie >= 2 && !zadlo ? uklucie.zrodlo : "", zadlo ? zdolnosc.nazwa : "",
      dodatkowa ? jad.zrodlo : "", mistrz ? mistrz.zrodlo : ""].filter(Boolean);
    return {
      etykieta: F("EL.Trucizna.wiersz", { nazwa: z.nazwa, gdzie: nazwaMiejsca(aktor, z.gdzie, z.bron) }), wartosc: 0, atut: true,
      // Ugryzienie aktywuje tylko nakładaną truciznę (Żmija 1): przy zaznaczonej pozycji Żmii reszta zostaje odznaczona.
      aktywne: z.gdzie === "zmija" ? z.aktywne : !zmija?.aktywne && i === (zmija ? 1 : 0),
      trucizna: { ...z, aktywowane, jad: dodatkowa, mistrz: !!mistrz, wstrzas: zWstrzasem ? wstrzas.zrodlo : "" },
      opis: [F("EL.Trucizna.opisWiersza", { ile: aktywowane + dodatkowa, jest: z.dawki }), ...skad,
        zWstrzasem ? F("EL.Trucizna.opisWstrzasu", { zrodlo: wstrzas.zrodlo, ile: OBRAZENIA_WSTRZASU }) : ""].filter(Boolean).join(", ")
    };
  });
  // Do Krwiobiegu: pierwszy atak z trucizną po tej reakcji w tej turze (pamięć walki: „uzycie:do krwiobiegu”, a po nim
  // jeszcze bez aktywacji trucizny).
  if (krew) {
    const po = !!aktor.warunekZdarzen()({ po: "uzycie:do krwiobiegu", okres: "tura", przed: [ZDARZENIE_AKTYWACJI] });
    wiersze.push({ etykieta: krew.zrodlo, wartosc: 0, atut: true, aktywne: po, doKrwiobiegu: ZATRUCIE_DO_KRWIOBIEGU,
      opis: F("EL.Trucizna.opisDoKrwiobiegu", { ile: ZATRUCIE_DO_KRWIOBIEGU }) });
  }
  return wiersze;
}

/**
 * Dane przycisku „Nałóż” trucizny na karcie ataku: efekt receptury i jej Zatrucie za każdą aktywowaną dawkę (pole „Ile
 * razy” wypełnione liczbą dawek, gracz może je zmienić), tylko na cel, któremu atak zadał co najmniej 1 Obrażenie
 * Fizyczne. Z Do Krwiobiegu +2 Zatrucia raz. Drugi przycisk z Wstrząsem, gdy pozycja go niesie.
 * @param {Actor} aktor  atakujący
 * @param {object} t  pole `trucizna` pozycji okna (wierszeTrucizny)
 * @param {{doKrwiobiegu?: number}} [o]
 * @returns {object[]}
 */
export function nakladanieTrucizny(aktor, t, { doKrwiobiegu = 0 } = {}) {
  const receptura = aktor.items.get(t.receptura);
  const d = receptura ? daneNakladania(aktor, receptura) : null;
  const cele = [...game.user.targets].filter(x => x.actor).map(x => ({ aktor: x.actor.uuid, nazwa: x.name }));
  // Receptura usunięta z karty albo bez efektu i Zatrucia: sam opis, bez zmian na celu (przycisk się nie pokaże).
  const baza = d ?? { nazwa: t.nazwa, img: receptura?.img ?? "", klucz: receptura?.uuid ?? `trucizna:${aktor.uuid}:${t.nazwa}`, aktor: aktor.uuid,
    zrodlo: `${aktor.name}: ${t.nazwa}`, tury: 0, koniec: "turaCelu", liczy: aktor.uuid, coIle: 1, efekty: [], stany: [], obrazenia: [], cele };
  // Zatrucie receptury rośnie z liczbą dawek; Do Krwiobiegu dochodzi raz.
  const obrazenia = baza.obrazenia.map(o => o.typ === "zatrucie" ? { ...o, rosnie: true } : o);
  if (doKrwiobiegu > 0) obrazenia.push({ typ: "zatrucie", wartosc: doKrwiobiegu, nieuniknione: false, rosnie: false });
  const ile = t.aktywowane + (t.jad ?? 0);
  const lista = [{ ...baza, obrazenia, klucz: `${baza.klucz}#trucizna`, bron: true, prog: 0, fizyczne: true, razy: ile,
    trucizna: { gdzie: t.gdzie, bron: t.bron, receptura: t.receptura, nazwa: t.nazwa, jad: t.jad ?? 0, mistrz: !!t.mistrz } }];
  if (t.wstrzas) {
    lista.push({ nazwa: t.wstrzas, img: "", klucz: `wstrzas:${aktor.uuid}`, aktor: aktor.uuid, zrodlo: `${aktor.name}: ${t.wstrzas}`,
      tury: 0, koniec: "turaCelu", liczy: aktor.uuid, coIle: 1, efekty: [], stany: [], cele, bron: true, prog: 0, fizyczne: true,
      obrazenia: [{ typ: "obuchowe", wartosc: OBRAZENIA_WSTRZASU, nieuniknione: false, rosnie: false }], wstrzas: true });
  }
  return lista;
}

/**
 * Po nałożeniu trucizny z karty ataku na cel (walka/efekty-czasowe.mjs → nalozNaAktora): ubywa dawek z broni albo
 * dłoni atakującego (Mistrz Trucia: o 1 mniej; dawka z Jadu nie ubywa), a pamięć walki atakującego dostaje dawki tej
 * trucizny na celu i aktywację (Jad, Wstrząs, Do Krwiobiegu). Wstrząs zapisuje tylko, że już był. Zmienia atakującego
 * jego właściciel albo MG (ten, kto nakłada, zwykle MG).
 * @param {object} d  dane „Nałóż” (z polem `trucizna` albo `wstrzas`)
 * @param {Actor} cel
 * @param {number|null} razy  ile dawek nałożono (pole „Ile razy”)
 */
export async function poNalozeniuTrucizny(d, cel, razy) {
  const atakujacy = d.aktor ? await fromUuid(d.aktor) : null;
  if (!atakujacy) return;
  if (d.wstrzas) {
    await wykonaj("zapiszZdarzenia", { aktor: d.aktor, zdarzenia: [zdarzenieWstrzasu(cel.uuid)] }, atakujacy.isOwner);
    return;
  }
  const t = d.trucizna;
  if (!t) return;
  // Bez rosnącej części (receptura bez Zatrucia) karta nie liczy „Ile razy”: liczba dawek z okna ataku.
  const ile = Math.max(0, Number.isInteger(razy) ? razy : Number.isInteger(d.razy) ? d.razy : 1);
  const zuzyte = zuzycieDawek(Math.max(0, ile - (t.jad ?? 0)), { mistrzTrucia: t.mistrz });
  // Trucizna z ust (dawkę zużył już atak) i Ugryzienie Żmii (pozostałość w tatuażu) dawek nie zużywają.
  if (zuzyte > 0 && atakujacy.isOwner && t.gdzie !== "usta" && t.gdzie !== "zmija") {
    if (t.gdzie === "bron") {
      const bron = atakujacy.items.get(t.bron);
      if (bron) await bron.update({ "system.trucizna": zuzyjDawki(bron.system.trucizna, t, zuzyte) });
    } else if (atakujacy.system.dlonie?.[t.gdzie]) {
      await atakujacy.update({ [`system.dlonie.${t.gdzie}`]: zuzyjDawki(atakujacy.system.dlonie[t.gdzie], t, zuzyte) });
    }
  }
  const zdarzenia = [ZDARZENIE_AKTYWACJI, ...Array.from({ length: ile }, () => zdarzenieTrucizny(cel.uuid, t.nazwa))];
  await wykonaj("zapiszZdarzenia", { aktor: d.aktor, zdarzenia }, atakujacy.isOwner);
}
