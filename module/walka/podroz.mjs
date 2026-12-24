/**
 * Okno „Podróż” (zasady, „Podróż”; liczby w rules/podroz.mjs i PODROZ w config.mjs). Gracz albo MG wpisuje godziny
 * w drodze, wybiera sposób (pieszo, cudzy koń, pojazd albo wierzchowiec i pojazd postaci) i tempo. Zwykłe tempo:
 * karta czatu z przyciskiem „Przyjmij Zmęczenie” (ten sam co przy Świętokradztwie: walka/magia.mjs →
 * podepnijSkutekMagii). Szybsze tempo: test Krzepy z Trudnością tempa, a karta testu dolicza brakujące sukcesy
 * (czat/karty.mjs → zmeczenieZKarty). Zmęczenie idzie zwykłym stanem, więc sumuje się z innymi źródłami (np.
 * Wyczerpaniem) i przy 5 punktach razem postać traci przytomność. System niczego nie blokuje i Zmęczenia nie zdejmuje.
 */
import { SYSTEM_ID, PODROZ } from "../config.mjs";
import { sposobyPodrozy, podsumowaniePodrozy } from "../rules/podroz.mjs";
import { testAtrybutu } from "./testy.mjs";
import { naCzat } from "../czat/wiadomosci.mjs";
import { oknoDialogu } from "../wyglad.mjs";

const L = k => game.i18n.localize(k);
const F = (k, d) => game.i18n.format(k, d);
const esc = t => foundry.utils.escapeHTML(String(t ?? ""));

/** Pozycja listy sposobów w oknie: „Kolaska (8 godz. bez Zmęczenia)”, „Pojazdem jako pasażer (8 godz. bez Zmęczenia)”. */
function etykietaSposobu(s) {
  const bez = F("EL.Podroz.bezGodzin", { ile: s.bezZmeczenia });
  if (s.nazwa) return F(s.sposob === "woznica" ? "EL.Podroz.przedmiotWoznica" : "EL.Podroz.przedmiot", { nazwa: s.nazwa, bez });
  const sposob = L(`EL.Podroz.sposoby.${s.sposob}`);
  return s.bezZmeczenia ? F("EL.Podroz.sposobZBez", { sposob, bez }) : sposob;
}

/** Sposób na karcie czatu: nazwa przedmiotu albo „pieszo”, „pojazdem jako woźnica”. */
function sposobNaCzat(s) {
  if (!s.nazwa) return L(`EL.Podroz.sposobyCzat.${s.sposob}`);
  return s.sposob === "woznica" ? F("EL.Podroz.woznicaCzat", { nazwa: s.nazwa }) : s.nazwa;
}

/** „Zmęczenie: 3 (droga 2, Ciężar 1). Dystans: około 45 km.” i, przy szybszym tempie, zdanie o teście. */
function napisPodsumowania(w) {
  const ciezar = w.liczCiezar ? F("EL.Podroz.podsumowanieCiezar", { ile: w.ciezar }) : "";
  return F("EL.Podroz.podsumowanie", { zmeczenie: w.zmeczenie, droga: w.droga, ciezar, km: w.dystans })
    + (w.trudnosc ? F("EL.Podroz.podsumowanieTest", { trudnosc: w.trudnosc }) : "");
}

/**
 * Okno „Podróż” i jego skutek: karta czatu (zwykłe tempo) albo test Krzepy (Forsowny Marsz, Trucht, Bieg).
 * @param {Actor} aktor
 */
export async function podroz(aktor) {
  const sposoby = sposobyPodrozy(aktor.items.contents);
  const c = aktor.system.ciezar;
  const nadwyzka = Math.max(0, Math.round(((c?.wartosc ?? 0) - (c?.max ?? 0)) * 100) / 100);
  const zCiezarem = !!game.settings.get(SYSTEM_ID, "podrozCiezar");
  const teraz = aktor.stany?.zmeczenie ?? 0;
  const content = await foundry.applications.handlebars.renderTemplate(`systems/${SYSTEM_ID}/templates/okna/podroz.hbs`, {
    godziny: 8,
    sposoby: Object.fromEntries(sposoby.map(s => [s.klucz, etykietaSposobu(s)])),
    tempa: Object.fromEntries(Object.keys(PODROZ.tempa).map(k => [k, L(`EL.Podroz.tempa.${k}`)])),
    ciezar: zCiezarem ? { opis: F("EL.Podroz.ciezarOpis", { ile: nadwyzka }), zaznaczone: nadwyzka > 0 } : null,
    teraz: F("EL.Podroz.teraz", { teraz })
  });

  const odczytaj = form => {
    const d = new foundry.applications.ux.FormDataExtended(form).object;
    const sposob = sposoby.find(s => s.klucz === d.sposob) ?? sposoby[0];
    const tempo = d.tempo in PODROZ.tempa ? d.tempo : "zwykle";
    const liczCiezar = zCiezarem && !!d.ciezar;
    const godziny = Math.max(0, Math.floor(Number(d.godziny) || 0));
    return { sposob, tempo, liczCiezar, ...podsumowaniePodrozy({ godziny, bezZmeczenia: sposob.bezZmeczenia, tempo, nadwyzka, liczCiezar }) };
  };

  const w = await foundry.applications.api.DialogV2.prompt(oknoDialogu({
    window: { title: L("EL.Podroz.tytul") },
    classes: ["eleora", "eleora-okno-testu"],
    position: { width: 420 },
    content,
    rejectClose: false,
    ok: { label: L("EL.Podroz.ok"), icon: "fa-solid fa-route", callback: (ev, przycisk) => odczytaj(przycisk.form) },
    render: (ev, okno) => {
      const form = okno.element.tagName === "FORM" ? okno.element : okno.element.querySelector("form");
      const pole = form.querySelector("[data-podsumowanie]");
      const odswiez = () => { pole.textContent = napisPodsumowania(odczytaj(form)); };
      form.addEventListener("input", odswiez);
      form.addEventListener("change", odswiez);
      odswiez();
    }
  }));
  if (!w) return null;

  const tempo = L(`EL.Podroz.tempoNazwa.${w.tempo}`);
  const opis = F("EL.Podroz.czat", { godziny: w.godziny, sposob: sposobNaCzat(w.sposob), tempo, km: w.dystans });
  const zDrogi = F("EL.Podroz.czatZmeczenie", { droga: w.droga, ciezar: w.liczCiezar ? F("EL.Podroz.podsumowanieCiezar", { ile: w.ciezar }) : "" });

  if (w.trudnosc) {
    return testAtrybutu(aktor, "krzepa", {
      domyslnaTrudnosc: w.trudnosc,
      podtytul: F("EL.Podroz.testPodtytul", { godziny: w.godziny, sposob: sposobNaCzat(w.sposob) }),
      dodatki: { tytul: F("EL.Podroz.testTytul", { tempo }), podroz: { opis, zDrogi, zmeczenie: w.zmeczenie, teraz } }
    });
  }

  const linie = [opis, zDrogi, !w.zmeczenie && L("EL.Podroz.bezZmeczenia"), teraz + w.zmeczenie > 2 && L("EL.Podroz.warta")].filter(Boolean);
  // Przycisk „Przyjmij Zmęczenie (N)” z karty Zerwania (walka/magia.mjs): MG może go pominąć, prawy klik cofa.
  const flagi = w.zmeczenie ? { skutekMagii: { aktor: aktor.uuid, obrazenia: null, stan: { stan: "zmeczenie", poziom: w.zmeczenie } } } : {};
  return naCzat(linie.map(l => `<p>${esc(l)}</p>`).join(""), { aktor, flagi });
}
