/**
 * Tales of Eleora: system dla Foundry VTT (v13+). Punkt wejścia: konfiguracja, modele danych, arkusze,
 * ustawienia, hooki czatu i walki. Działa bez dodatkowych modułów.
 */
import { SYSTEM_ID, CORE_ID, STANY } from "./config.mjs";
import { PostacData, BestiaData } from "./data/actor.mjs";
import {
  BronData, PancerzData, TarczaData, PrzedmiotData, CechaData, ZdolnoscData, EfektData, ArchetypData, TypData, PlemieData, StanData, ZaklecieData,
  RecepturaData, OkrzykData, AkcjaData, SlowoData, FormulaData, ModlitwaData, LitaniaData, EmanacjaData, PiesnData, CiaglyData
} from "./data/items.mjs";
import { zarejestrujRozwoj, uzgodnijZdolnosci } from "./postac/rozwoj.mjs";
import { zarejestrujNowaPostac } from "./postac/nowa-postac.mjs";
import { zarejestrujEksport } from "./apps/eksport-tresci.mjs";
import { EleoraActor } from "./documents/actor.mjs";
import { ArkuszPostaci } from "./apps/arkusz-postaci.mjs";
import { ArkuszBestii } from "./apps/arkusz-bestii.mjs";
import { ArkuszPrzedmiotu } from "./apps/arkusz-przedmiotu.mjs";
import { EleoraToken } from "./documents/token.mjs";
import { EleoraCombat, licznikiWTrackerze, zarejestrujHookiWalki } from "./walka/walka.mjs";
import { FORMULY_INICJATYWY, MIEJSCA_INICJATYWY } from "./rules/inicjatywa.mjs";
import { inicjujSocket } from "./czat/socket.mjs";
import { zarejestrujWyglad } from "./wyglad.mjs";
import { zarejestrujKarty, podepnijKarte } from "./czat/karty.mjs";
import { zarejestrujCofanie } from "./czat/cofanie.mjs";
import { zarejestrujKolczan } from "./walka/kolczan.mjs";
import { zarejestrujPodnoszenie } from "./walka/podnoszenie.mjs";
import { zarejestrujCechyPodnoszenia, podepnijPodniesienie } from "./walka/cechy-podnoszenia.mjs";
import { zarejestrujEkwipunek } from "./postac/ekwipunek.mjs";
import { zarejestrujMenuSporu } from "./czat/menu-sporu.mjs";
import { podepnijRane } from "./czat/rana.mjs";
import { wczytajPodstawoweAkcje } from "./walka/zdolnosci.mjs";
import { zarejestrujEfektyCzasowe, podepnijNakladanie, zarejestrujHookiEfektow } from "./walka/efekty-czasowe.mjs";
import { zarejestrujObszary, podepnijObszar } from "./walka/obszary.mjs";
import "./walka/obszary-petardy.mjs";
import { zarejestrujOdskok, podepnijOdskok } from "./walka/odskok.mjs";
import { zarejestrujPamiec } from "./walka/pamiec.mjs";
import { zarejestrujNokaut, podepnijPoNokaucie } from "./walka/nokaut.mjs";
import { zarejestrujOkrzyki, podepnijDorzniecie } from "./walka/okrzyki.mjs";
import { podepnijOkazjeMagii } from "./walka/zdarzenia-magii.mjs";
import { zarejestrujTowarzyszy, podepnijWiez, smiercWiezi, odnowWiez } from "./walka/towarzysze.mjs";
import { zarejestrujMagie, podepnijSkutekMagii, wczytajObszaryKompendiow } from "./walka/magia.mjs";
import { podepnijWybuchMocy, zarejestrujEmocje } from "./walka/emocje.mjs";
import { zarejestrujZnaczniki } from "./walka/znaczniki.mjs";
import { zarejestrujZnakReakcji } from "./walka/znak-reakcji.mjs";
import { zarejestrujOsaczenie } from "./walka/osaczenie.mjs";
import { zarejestrujOdswiezanie } from "./postac/odswiezanie.mjs";
import { zarejestrujNastawienie, poprawNastawienie } from "./postac/nastawienie.mjs";
import { zarejestrujKosciZnacznikow, poprawKosciZnacznikow } from "./postac/kosci-znacznikow.mjs";
import { TWORZENIE_DOMYSLNE, TRYBY_LIMITU } from "./rules/tworzenie.mjs";
import * as testy from "./walka/testy.mjs";
import * as atak from "./walka/atak.mjs";

Hooks.once("init", () => {
  console.log(`${SYSTEM_ID} | Inicjalizacja systemu Tales of Eleora`);

  CONFIG.Actor.documentClass = EleoraActor;
  CONFIG.Actor.dataModels = { postac: PostacData, bn: PostacData, bestia: BestiaData };
  CONFIG.Item.dataModels = {
    bron: BronData, pancerz: PancerzData, tarcza: TarczaData, przedmiot: PrzedmiotData, cecha: CechaData, zdolnosc: ZdolnoscData,
    archetyp: ArchetypData, typ: TypData, plemie: PlemieData, stan: StanData, zaklecie: ZaklecieData,
    receptura: RecepturaData, okrzyk: OkrzykData, akcja: AkcjaData, efekt: EfektData, slowo: SlowoData, formula: FormulaData,
    modlitwa: ModlitwaData, litania: LitaniaData, emanacja: EmanacjaData, piesn: PiesnData, ciagly: CiaglyData
  };
  CONFIG.Combat.documentClass = EleoraCombat;
  CONFIG.Token.documentClass = EleoraToken;
  CONFIG.Actor.trackableAttributes = {
    postac: { bar: ["zdrowie"], value: ["heroizm.wartosc", "akcje.wartosc", "reakcje.wartosc"] },
    bn: { bar: ["zdrowie"], value: ["heroizm.wartosc", "akcje.wartosc", "reakcje.wartosc"] },
    bestia: { bar: ["zdrowie"], value: ["akcje.wartosc", "reakcje.wartosc"] }
  };

  // Inicjatywa: (Intuicja)k6 + bonus. Formuła zależy od ustawienia „trybInicjatywy” (ustawiana w hooku setup).
  ustawInicjatywe("podrecznik");

  // Stany (Przypadłości z karty Roll20) zamiast domyślnych stanów Foundry.
  CONFIG.statusEffects = [
    ...Object.entries(STANY).map(([id, def]) => ({ id, name: `EL.Stan.${id}.nazwa`, img: def.ikona })),
    { id: "martwy", name: "EL.Stan.martwy.nazwa", img: "icons/svg/skull.svg" }
  ];
  CONFIG.specialStatusEffects.DEFEATED = "martwy";
  CONFIG.specialStatusEffects.BLIND = "oslepienie";

  const { DocumentSheetConfig } = foundry.applications.apps;
  DocumentSheetConfig.registerSheet(Actor, SYSTEM_ID, ArkuszPostaci, { types: ["postac", "bn"], makeDefault: true, label: "EL.Arkusz.postac" });
  DocumentSheetConfig.registerSheet(Actor, SYSTEM_ID, ArkuszBestii, { types: ["bestia"], makeDefault: true, label: "EL.Arkusz.bestia" });
  DocumentSheetConfig.registerSheet(Item, SYSTEM_ID, ArkuszPrzedmiotu, { makeDefault: true, label: "EL.Arkusz.przedmiot" });

  zarejestrujNastawienie();
  zarejestrujKosciZnacznikow();
  game.settings.register(SYSTEM_ID, "trybObrony", {
    name: "EL.Ustawienia.trybObrony", hint: "EL.Ustawienia.trybObronyOpis",
    scope: "world", config: true, type: String, default: "sporny",
    choices: { sporny: "EL.Ustawienia.trybSporny", prog: "EL.Ustawienia.trybProg" }
  });
  game.settings.register(SYSTEM_ID, "trybInicjatywy", {
    name: "EL.Ustawienia.trybInicjatywy", hint: "EL.Ustawienia.trybInicjatywyOpis",
    scope: "world", config: true, type: String, default: "podrecznik",
    choices: { podrecznik: "EL.Ustawienia.inicjatywaPodrecznik", roll20: "EL.Ustawienia.inicjatywaRoll20" },
    onChange: tryb => { ustawInicjatywe(tryb); game.combats?.forEach(c => c.setupTurns()); ui.combat?.render(); }
  });
  // Zasada domowa: powtórzona umiejętność startowa (odpowiedzi graczy, gracze 13, docs/ODPOWIEDZI-GRACZY.md).
  game.settings.register(SYSTEM_ID, "powtorzoneStartowe", {
    name: "EL.Ustawienia.powtorzoneStartowe", hint: "EL.Ustawienia.powtorzoneStartoweOpis",
    scope: "world", config: true, type: Boolean, default: false
  });
  game.settings.register(SYSTEM_ID, "zaskoczenieNaStart", {
    name: "EL.Ustawienia.zaskoczenieNaStart", hint: "EL.Ustawienia.zaskoczenieNaStartOpis",
    scope: "world", config: true, type: Boolean, default: false
  });
  game.settings.register(SYSTEM_ID, "krytycznySukces", {
    name: "EL.Ustawienia.krytycznySukces", hint: "EL.Ustawienia.krytycznySukcesOpis",
    scope: "world", config: true, type: Boolean, default: true
  });
  game.settings.register(SYSTEM_ID, "limitWsparcia", {
    name: "EL.Ustawienia.limitWsparcia", hint: "EL.Ustawienia.limitWsparciaOpis",
    scope: "world", config: true, type: Number, default: 1, range: { min: 0, max: 5, step: 1 }
  });
  game.settings.register(SYSTEM_ID, "tabelaRan", {
    name: "EL.Ustawienia.tabelaRan", hint: "EL.Ustawienia.tabelaRanOpis",
    scope: "world", config: true, type: Boolean, default: true
  });
  game.settings.register(SYSTEM_ID, "kosztPoziomuTypu", {
    name: "EL.Ustawienia.kosztPoziomuTypu", hint: "EL.Ustawienia.kosztPoziomuTypuOpis",
    scope: "world", config: true, type: Number, default: 10,
    choices: { 10: "EL.Ustawienia.kosztTypu10", 5: "EL.Ustawienia.kosztTypu5" },
    // Koszt jest w danych wyliczonych postaci, więc trzeba je przeliczyć, a potem odświeżyć otwarte karty.
    onChange: () => {
      for (const a of game.actors) {
        a.reset();
        for (const t of a.getDependentTokens()) if (!t.actorLink) t.actor?.reset();
      }
      foundry.applications.instances.forEach(a => {
        if (a.document?.documentName !== "Actor") return;
        if (a.document.pack) a.document.reset();
        a.render();
      });
    }
  });
  // Tworzenie postaci: wartości dla nowych postaci i BN-ów; na każdej z nich można je potem zmienić w kreatorze.
  for (const [klucz, wartosc] of Object.entries(TWORZENIE_DOMYSLNE)) {
    game.settings.register(SYSTEM_ID, klucz, {
      name: `EL.Ustawienia.${klucz}`, hint: `EL.Ustawienia.${klucz}Opis`,
      scope: "world", config: true, default: wartosc,
      ...(typeof wartosc === "string"
        ? { type: String, choices: Object.fromEntries(TRYBY_LIMITU.map(t => [t, `EL.Kreator.tryb.${t}`])) }
        : { type: new foundry.data.fields.NumberField({ required: true, nullable: false, integer: true, min: 0, initial: wartosc }) })
    });
  }
  game.settings.register(SYSTEM_ID, "stanyNaKoniecTury", {
    name: "EL.Ustawienia.stanyNaKoniecTury", hint: "EL.Ustawienia.stanyNaKoniecTuryOpis",
    scope: "world", config: true, type: Boolean, default: true
  });
  // Zasada alternatywna z „Podróży”: Ciężar po 8 godzinach i po każdych kolejnych rozpoczętych 4 (walka/podroz.mjs).
  game.settings.register(SYSTEM_ID, "podrozCiezar", {
    name: "EL.Ustawienia.podrozCiezar", hint: "EL.Ustawienia.podrozCiezarOpis",
    scope: "world", config: true, type: Boolean, default: false
  });

  // Akcje Okna w tygodniu (zasady, „Okna”: zwykle jedna, w bardziej intensywnej kampanii MG daje więcej).
  game.settings.register(SYSTEM_ID, "akcjeOkna", {
    name: "EL.Ustawienia.akcjeOkna", hint: "EL.Ustawienia.akcjeOknaOpis",
    scope: "world", config: true, type: Number, default: 1, range: { min: 1, max: 7, step: 1 }
  });

  game.settings.register(SYSTEM_ID, "nakladanieEfektow", {
    name: "EL.Ustawienia.nakladanieEfektow", hint: "EL.Ustawienia.nakladanieEfektowOpis",
    scope: "world", config: true, type: String, default: "recznie",
    choices: { recznie: "EL.Ustawienia.nakladanieRecznie", samo: "EL.Ustawienia.nakladanieSamo" }
  });

  foundry.applications.handlebars.loadTemplates([
    `systems/${SYSTEM_ID}/templates/actor/czesci/bonusy.hbs`,
    `systems/${SYSTEM_ID}/templates/actor/czesci/ekwipunek-siatka.hbs`,
    `systems/${SYSTEM_ID}/templates/actor/czesci/ekwipunek-lista.hbs`,
    `systems/${SYSTEM_ID}/templates/actor/czesci/celowanie.hbs`,
    `systems/${SYSTEM_ID}/templates/actor/czesci/atrybuty.hbs`,
    `systems/${SYSTEM_ID}/templates/actor/czesci/poziom.hbs`,
    `systems/${SYSTEM_ID}/templates/actor/czesci/akcja-okna.hbs`,
    `systems/${SYSTEM_ID}/templates/actor/czesci/znizki.hbs`,
    `systems/${SYSTEM_ID}/templates/actor/czesci/zdolnosci.hbs`,
    `systems/${SYSTEM_ID}/templates/actor/czesci/stany.hbs`,
    `systems/${SYSTEM_ID}/templates/actor/czesci/stan.hbs`,
    `systems/${SYSTEM_ID}/templates/actor/czesci/efekty-czasowe.hbs`,
    `systems/${SYSTEM_ID}/templates/actor/czesci/zdolnosci-luzem.hbs`,
    `systems/${SYSTEM_ID}/templates/actor/czesci/towarzysze.hbs`,
    `systems/${SYSTEM_ID}/templates/actor/czesci/akcje-cechy.hbs`,
    `systems/${SYSTEM_ID}/templates/actor/czesci/magia-arkana.hbs`,
    `systems/${SYSTEM_ID}/templates/actor/czesci/magia-wiara.hbs`,
    `systems/${SYSTEM_ID}/templates/actor/czesci/magia-emocje.hbs`,
    `systems/${SYSTEM_ID}/templates/item/efekty.hbs`,
    `systems/${SYSTEM_ID}/templates/item/nakladany.hbs`,
    `systems/${SYSTEM_ID}/templates/item/poczatek.hbs`,
    `systems/${SYSTEM_ID}/templates/item/stany.hbs`,
    `systems/${SYSTEM_ID}/templates/item/wymagania.hbs`,
    `systems/${SYSTEM_ID}/templates/czat/cechy-broni.hbs`
  ]);

  zarejestrujWyglad();
  zarejestrujKarty();
  zarejestrujCofanie();
  zarejestrujKolczan();
  zarejestrujPodnoszenie();
  zarejestrujCechyPodnoszenia();
  zarejestrujEkwipunek();
  zarejestrujMenuSporu();
  zarejestrujRozwoj();
  zarejestrujEfektyCzasowe();
  zarejestrujObszary();
  zarejestrujOdskok();
  zarejestrujPamiec();
  zarejestrujNokaut();
  zarejestrujOkrzyki();
  zarejestrujTowarzyszy();
  zarejestrujMagie();
  zarejestrujEmocje();
  zarejestrujZnaczniki();
  zarejestrujZnakReakcji();
  zarejestrujNowaPostac();
  zarejestrujEksport();
  zarejestrujOdswiezanie();

  // API dla makr: game.eleora.testy.testUmiejetnosci(actor, "atletyka") itp.
  game.eleora = { testy, atak };
});

Hooks.once("setup", () => {
  ustawInicjatywe(game.settings.get(SYSTEM_ID, "trybInicjatywy"));
});

Hooks.once("ready", async () => {
  inicjujSocket();
  // Bez modułu z treścią system działa, ale kompendia atutów, archetypów i ekwipunku są puste: mówimy o tym MG.
  if (game.user.isGM && !game.modules.get(CORE_ID)?.active) {
    ui.notifications.warn("EL.Kompendia.brakModulu", { localize: true, permanent: true });
  }
  // Postacie, których archetypy nie mają jeszcze zdolności jako osobnych przedmiotów.
  if (game.users.activeGM?.isSelf) for (const a of game.actors) uzgodnijZdolnosci(a);
  await poprawNastawienie().catch(err => console.error(`${SYSTEM_ID} | nastawienie żetonów`, err));
  await poprawKosciZnacznikow().catch(err => console.error(`${SYSTEM_ID} | kości znaczników`, err));
  // Podstawowe akcje do listy akcji i reakcji na karcie; otwarte karty dostają je po odświeżeniu.
  await wczytajPodstawoweAkcje();
  // Obszary zaklęć z kompendiów dla starszych kopii zaklęć na kartach postaci.
  await wczytajObszaryKompendiow().catch(err => console.error(`${SYSTEM_ID} | obszary zaklęć`, err));
  for (const app of foundry.applications.instances.values()) if (app instanceof ArkuszPostaci && app.rendered) app.render();
});

/** Formuła i zapis wyniku inicjatywy dla wybranego trybu („podrecznik” albo „roll20”). */
function ustawInicjatywe(tryb) {
  const t = tryb in FORMULY_INICJATYWY ? tryb : "podrecznik";
  CONFIG.Combat.initiative = { formula: FORMULY_INICJATYWY[t], decimals: MIEJSCA_INICJATYWY[t] };
}

Hooks.on("renderChatMessageHTML", podepnijKarte);
Hooks.on("renderChatMessageHTML", podepnijRane);
// Przyciski „Odskok” na kartach ataków obszarowych, nad „Nałóż” (walka/odskok.mjs).
Hooks.on("renderChatMessageHTML", podepnijOdskok);
Hooks.on("renderChatMessageHTML", podepnijNakladanie);
// Przycisk „Połóż obszar” na karcie rzutu preparatem i innych kartach z obszarem (walka/obszary.mjs).
Hooks.on("renderChatMessageHTML", podepnijObszar);
Hooks.on("renderChatMessageHTML", podepnijWiez);
// Przyciski wiadomości po nokaucie: Postrach Bitwy, Zmysł Zabójcy (walka/nokaut.mjs).
Hooks.on("renderChatMessageHTML", podepnijPoNokaucie);
// Przycisk darmowego ataku w wiadomości o Dorżnięciu (walka/okrzyki.mjs).
Hooks.on("renderChatMessageHTML", podepnijDorzniecie);
// Przyciski Ataku Okazyjnego po Inkantacji i przy Świętym Ferworze (walka/zdarzenia-magii.mjs).
Hooks.on("renderChatMessageHTML", podepnijOkazjeMagii);
// Przyciski na karcie Dobycia po podniesieniu rzuconej broni (walka/cechy-podnoszenia.mjs).
Hooks.on("renderChatMessageHTML", podepnijPodniesienie);
// Przyciski skutku Zerwania zaklęcia i nieudanego słowa (walka/magia.mjs).
Hooks.on("renderChatMessageHTML", podepnijSkutekMagii);
// Przyciski „Rzuć na Wybuch Mocy” na karcie Zerwania Dzikiej Magii (walka/emocje.mjs).
Hooks.on("renderChatMessageHTML", podepnijWybuchMocy);
// Śmierć jednej strony Więzi Empatycznej: przyciski obrażeń i testu Woli dla drugiej (walka/towarzysze.mjs).
Hooks.on("createActiveEffect", smiercWiezi);
// Uleczona strona więzi znów może zginąć z ogłoszeniem (flaga „smiercWiezi”).
Hooks.on("updateActor", (aktor, zmiany, opcje, userId) => { if (foundry.utils.hasProperty(zmiany, "system.zdrowie")) odnowWiez(aktor, userId); });
Hooks.on("deleteActiveEffect", (efekt, opcje, userId) => { if (efekt.statuses?.has("martwy")) odnowWiez(efekt.parent, userId); });
// Ramka „Zwierzęcy Towarzysze” pokazuje prawa, imię, portret i Zdrowie bestii: otwarta karta właściciela odświeża się po ich zmianie.
Hooks.on("updateActor", (bestia, zmiany) => {
  if (bestia.type !== "bestia" || bestia.isToken) return;
  if (!["ownership", "system.zdrowie", "name", "img"].some(k => foundry.utils.hasProperty(zmiany, k))) return;
  for (const app of foundry.applications.instances.values()) {
    if (app.rendered && app.document?.system?.towarzysze?.includes(bestia.uuid)) app.render();
  }
});

/**
 * Tabela ran: gdy z umierającej postaci zniknie ostatnie Krwawienie (zatamowanie, HUD, karta), sprawdza się ranę.
 * Kilka Krwawień usuniętych naraz wywołuje hook kilka razy, a rana ma być jedna.
 * Wykonuje to użytkownik, który usunął efekt (ma uprawnienia do aktora).
 */
const sprawdzane = new Set();
Hooks.on("deleteActiveEffect", async (efekt, opcje, userId) => {
  if (userId !== game.user.id || !efekt.statuses?.has("krwawienie")) return;
  const aktor = efekt.parent;
  if (!(aktor instanceof Actor) || !aktor.umierajacy || aktor.maStan("krwawienie") || sprawdzane.has(aktor.uuid)) return;
  sprawdzane.add(aktor.uuid);
  try { await aktor.sprawdzRane(); } finally { sprawdzane.delete(aktor.uuid); }
});

/** Uleczenie umierającej postaci powyżej 0 Zdrowia kończy Krwawienie (a to uruchamia tabelę ran). */
Hooks.on("updateActor", (aktor, zmiany, opcje, userId) => {
  if (userId !== game.user.id || !aktor.umierajacy || !foundry.utils.hasProperty(zmiany, "system.zdrowie")) return;
  if (aktor.system.zdrowie.value > 0 && aktor.maStan("krwawienie")) aktor.ustawStan("krwawienie", 0);
});
Hooks.on("renderCombatTracker", licznikiWTrackerze);
zarejestrujHookiWalki();
zarejestrujOsaczenie();
zarejestrujHookiEfektow();

/** Odśwież tracker, gdy zmieniają się liczniki akcji aktora w walce. */
Hooks.on("updateActor", (aktor, zmiany) => {
  if (foundry.utils.hasProperty(zmiany, "system.akcje") || foundry.utils.hasProperty(zmiany, "system.reakcje")) {
    if (game.combat?.combatants.some(c => c.actor === aktor)) ui.combat?.render();
  }
});

/** HUD tokena: poziom stanu jako liczba na ikonie. */
Hooks.on("renderTokenHUD", (hud, html) => {
  const root = html instanceof HTMLElement ? html : html[0];
  const stany = hud.actor?.stany ?? {};
  for (const el of root.querySelectorAll("[data-status-id]")) {
    const p = stany[el.dataset.statusId];
    if (p > 1) el.dataset.poziom = p;
  }
});
