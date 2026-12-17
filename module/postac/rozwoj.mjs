/**
 * Archetypy, typy, plemię i stan na postaci. Hook createItem działa niezależnie od tego, skąd przyszedł przedmiot
 * (karta, kompendium, makro). Pyta tylko użytkownika, który go dodał:
 * - drugie plemię albo stan, drugi typ tego samego archetypu, ten sam archetyp → zastąpić stary?
 * - typ bez swojego archetypu → archetyp dochodzi sam z kompendium „Archetypy i Typy”;
 * - plemię → ustawić umiejętności startowe i premie?
 * - stan → dodać startowy ekwipunek i sakiewkę?
 */
import { SYSTEM_ID, UMIEJETNOSCI } from "../config.mjs";
import { kompendium } from "../kompendia.mjs";
import { kosztRozwoju, MNOZNIK_TYPU } from "../rules/rozwoj.mjs";

const L = k => game.i18n.localize(k);
const F = (k, d) => game.i18n.format(k, d);
const { DialogV2 } = foundry.applications.api;

/** Kompendia, w których szukamy startowego ekwipunku stanu (po nazwie). */
const KOMPENDIA_EKWIPUNKU = ["przedmioty", "bron", "pancerze"];

export function zarejestrujRozwoj() {
  Hooks.on("createItem", async (item, opcje, userId) => {
    const aktor = item.parent;
    if (userId !== game.user.id || !(aktor instanceof Actor) || aktor.type === "bestia") return;
    if (opcje?.eleoraBezPytan) return;
    try {
      switch (item.type) {
        case "plemie": return await poPlemieniu(aktor, item);
        case "stan": return await poStanie(aktor, item);
        case "typ": return await poTypie(aktor, item);
        case "archetyp": return await jedenNaAktorze(aktor, item, i => i.type === "archetyp" && i.name === item.name);
      }
    } catch (e) {
      console.error(`${SYSTEM_ID} | rozwój postaci`, e);
    }
  });
}

/** Gdy aktor ma już taki przedmiot: zapytaj, czy zastąpić. Tak → usuń stare; nie → usuń nowy. */
async function jedenNaAktorze(aktor, item, pasuje) {
  const stare = aktor.items.filter(i => i.id !== item.id && pasuje(i));
  if (!stare.length) return true;
  const zastap = await DialogV2.confirm({
    window: { title: L(`TYPES.Item.${item.type}`) },
    content: `<p>${F("EL.Rozwoj.zastapic", { stare: stare.map(i => i.name).join(", "), nowe: item.name })}</p>`
  });
  if (zastap) {
    await aktor.deleteEmbeddedDocuments("Item", stare.map(i => i.id));
    return { stare };
  }
  await item.delete();
  return false;
}

async function poPlemieniu(aktor, item) {
  if (!await jedenNaAktorze(aktor, item, i => i.type === "plemie")) return;
  const s = item.system;
  if (!s.umiejetnosci.length && !s.premie.length) return;
  const lista = s.umiejetnosci.map(u => `${L(UMIEJETNOSCI[u.umiejetnosc]?.etykieta ?? u.umiejetnosc)} ${u.poziom}`).join(", ");
  const ok = await DialogV2.confirm({
    window: { title: item.name },
    content: `<p>${F("EL.Rozwoj.umiejetnosciPlemienia", { lista: lista || "—" })}</p><p class="wskazowka">${L("EL.Rozwoj.premiePlemienia")}</p>`
  });
  if (ok) await zastosujPlemie(aktor, item);
}

/** Umiejętności startowe (podnosi do poziomu z plemienia, nie obniża) i nazwane premie bez powtórzeń. */
export async function zastosujPlemie(aktor, item) {
  const zmiany = {};
  const um = aktor.system.umiejetnosci;
  for (const u of item.system.umiejetnosci) {
    if (um[u.umiejetnosc] && um[u.umiejetnosc].poziom < u.poziom) zmiany[`system.umiejetnosci.${u.umiejetnosc}.poziom`] = u.poziom;
  }
  const premie = {};
  for (const p of item.system.premie) {
    if (!um[p.umiejetnosc]) continue;
    const bonusy = premie[p.umiejetnosc] ??= foundry.utils.deepClone(aktor._source.system.umiejetnosci[p.umiejetnosc].bonusy);
    if (!bonusy.some(b => b.nazwa === p.nazwa)) bonusy.push({ nazwa: p.nazwa, wartosc: p.wartosc });
  }
  for (const [k, bonusy] of Object.entries(premie)) zmiany[`system.umiejetnosci.${k}.bonusy`] = bonusy;
  if (Object.keys(zmiany).length) await aktor.update(zmiany);
}

async function poStanie(aktor, item) {
  if (!await jedenNaAktorze(aktor, item, i => i.type === "stan")) return;
  const s = item.system;
  if (!s.ekwipunek.length && !s.gryfy && !s.grosze) return;
  const ok = await DialogV2.confirm({
    window: { title: item.name },
    content: `<p>${F("EL.Rozwoj.ekwipunekStanu", { lista: s.ekwipunek.join(", ") || "—", gryfy: s.gryfy, grosze: s.grosze })}</p>`
  });
  if (ok) await zastosujStan(aktor, item);
}

/** Startowy ekwipunek z kompendiów (po nazwie) i sakiewka. Brakujące pozycje zgłasza ostrzeżeniem. */
export async function zastosujStan(aktor, item) {
  const s = item.system;
  const znalezione = [], brak = [];
  for (const nazwa of s.ekwipunek.filter(Boolean)) {
    const doc = await znajdzWKompendiach(nazwa);
    if (doc) znalezione.push(doc.toObject()); else brak.push(nazwa);
  }
  if (znalezione.length) await aktor.createEmbeddedDocuments("Item", znalezione, { eleoraBezPytan: true });
  await aktor.update({ "system.sakiewka.gryfy": s.gryfy, "system.sakiewka.grosze": s.grosze });
  if (brak.length) ui.notifications.warn(F("EL.Rozwoj.brakEkwipunku", { lista: brak.join(", ") }));
}

async function znajdzWKompendiach(nazwa, kompendia = KOMPENDIA_EKWIPUNKU) {
  for (const k of kompendia) {
    const pack = kompendium(k);
    const wpis = pack?.index.find(e => e.name.localeCompare(nazwa, "pl", { sensitivity: "base" }) === 0);
    if (wpis) return pack.getDocument(wpis._id);
  }
  return null;
}

async function poTypie(aktor, item) {
  const wynik = await jedenNaAktorze(aktor, item, i => i.type === "typ" && i.system.archetyp === item.system.archetyp);
  if (!wynik) return;
  // Zmiana typu w tym samym archetypie: poziom zostaje (poziom archetypu i typu jest wspólny).
  const stary = wynik.stare?.[0];
  if (stary && stary.system.poziom > item.system.poziom) await item.update({ "system.poziom": stary.system.poziom });
  const nazwa = item.system.archetyp;
  if (!nazwa || aktor.items.some(i => i.type === "archetyp" && i.name === nazwa)) return;
  const archetyp = await znajdzWKompendiach(nazwa, ["archetypy"]);
  if (archetyp?.type === "archetyp") await aktor.createEmbeddedDocuments("Item", [archetyp.toObject()], { eleoraBezPytan: true });
  else ui.notifications.info(F("EL.Rozwoj.brakArchetypu", { nazwa }));
}

/**
 * Archetypy postaci do karty: dla każdego typu jego archetyp (Item o nazwie z pola „archetyp”) i wspólny poziom.
 * Archetyp bez typu też jest na liście (poziom 0: trzeba jeszcze dodać typ).
 */
export function archetypyPostaci(aktor) {
  const items = aktor.items.contents.sort((a, b) => (a.sort - b.sort) || a.name.localeCompare(b.name));
  const archetypy = items.filter(i => i.type === "archetyp");
  const typy = items.filter(i => i.type === "typ");
  const wynik = typy.map(typ => ({ typ, archetyp: archetypy.find(a => a.name === typ.system.archetyp) ?? null, poziom: typ.system.poziom }));
  for (const a of archetypy) if (!wynik.some(w => w.archetyp === a)) wynik.push({ typ: null, archetyp: a, poziom: 0 });
  return wynik;
}

/** Koszt rozwoju postaci w PD (archetypy, poziomy typów, stan) według ustawienia mnożnika. */
export function kosztRozwojuPostaci(aktor) {
  const mnoznik = Number(game.settings.get(SYSTEM_ID, "kosztPoziomuTypu")) || MNOZNIK_TYPU;
  const poziomyTypow = aktor.items.filter(i => i.type === "typ").map(i => i.system.poziom);
  const kosztStanu = aktor.items.find(i => i.type === "stan")?.system.koszt ?? 0;
  return { ...kosztRozwoju({ poziomyTypow, kosztStanu, mnoznik }), mnoznik };
}
