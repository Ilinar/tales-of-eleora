/**
 * Walka: początek tury resetuje Akcje/Reakcje, koniec tury zadaje obrażenia ze stanów (Krwawienie, Podpalenie).
 * Początek i koniec tury odliczają efekty czasowe (walka/efekty-czasowe.mjs, odliczEfekty), a początek tury także obszary
 * na mapie (walka/obszary.mjs, odliczObszaryTury). Foundry woła je też
 * dla pominiętych uczestników (np. martwych przy „pomijaj pokonanych”), więc ich tury dalej liczą.
 * Początek i koniec tury pilnują też Koncentracji trwającego zaklęcia (walka/magia.mjs: spadek w turze bez Inkantacji,
 * Zerwanie przy Koncentracji poniżej 0), a początek tury Kapłana z trwającą Litanią daje kartę „Wezwania trwają”
 * (walka/wiara.mjs).
 * Metody _onStartTurn/_onEndTurn wykonuje tylko aktywny MG (Foundry tak to wywołuje).
 * Tracker walki pokazuje liczniki Akcji i Reakcji; przekroczenie jest tylko podświetlone (śledzi, nie blokuje).
 *
 * Inicjatywa i Zaskoczenie (podręcznik, „Walka / Rozpoczęcie Walki”):
 * - kolejność: wyższy wynik, potem Intuicja, Zręczność, los (w trybie „roll20” sortowanie domyślne Foundry);
 * - zasada domowa (ustawienie „zaskoczenieNaStart”, domyślnie wyłączone): kto nie wykonał jeszcze w walce żadnej Tury,
 *   jest Zaskoczony (stan nakładany przy starcie, zdejmowany w jego turze);
 * - Tura Zaskoczenia (flaga walki, runda 1): przygotowani mają 1 Akcję i 1 Reakcję, nieprzygotowani nic nie robią
 *   i są Zaskoczeni do swojej następnej tury, niezależnie od zasady domowej.
 *
 * Oddanie inicjatywy (walka/oddanie.mjs, kolejność w rules/inicjatywa.mjs): flaga uczestnika `oddanie` przestawia go
 * w _sortCombatants zaraz za wybraną postać. Foundry v14 po zmianie kolejności zostawia numer tury, więc bieżącą turę
 * dostaje następny uczestnik, a Foundry woła _onEndTurn oddającego i _onStartTurn następnego. Koniec tury oddającego
 * i jego początek przy powrocie się nie liczą (rules/inicjatywa.turaCzeka): tura jeszcze trwa, Akcje nie wracają,
 * Krwawienie nie liczy się dwa razy. Po zmianie rundy kolejność liczy się od nowa bez starych oddań (_onUpdate),
 * a aktywny MG zdejmuje stare flagi na początku rundy.
 */
import { SYSTEM_ID, WARUNKI_GDY } from "../config.mjs";
import { ZDARZENIE_POCZATKU_TURY } from "../rules/pamiec.mjs";
import { policzObrazenia, obrazeniaStanuPoAtutach } from "../rules/obrazenia.mjs";
import { ochronaZAtutow } from "../rules/atuty.mjs";
import { preparatyPostaci, bezObrazenPodpalenia, efektParalizu } from "../rules/skrypty.mjs";
import { krwawieniePoTurze } from "../rules/krwawienie.mjs";
import { porownajInicjatywe, losRemisu, czyZaskoczony, idsDoRzutuInicjatywy, turaCzeka, kolejnoscZOddaniem } from "../rules/inicjatywa.mjs";
import { naCzat } from "../czat/wiadomosci.mjs";
import { wKolejceZastosowan } from "../czat/socket.mjs";
import { bezCelu } from "../rules/celowanie.mjs";
import { wrodzyUczestnicy } from "../rules/nokaut.mjs";
import { przytomny } from "./polozenie.mjs";
import { odliczEfekty, koniecEfektowWalki } from "./efekty-czasowe.mjs";
import { odliczObszaryTury } from "./obszary.mjs";
import { poczatekTurySztandaru } from "./obszary-okrzyki.mjs";
import { skutkiTury } from "./obszary-skutki.mjs";
import { poczatekTuryGniewuMorza } from "./zdarzenia-zapisane.mjs";
// Akcje i reakcje w pamięci walki: hooki ruchu żetonów i broni (moduł zapisuje je sam).
import "./zdarzenia-akcji.mjs";
import "./sprawcy.mjs";
import { poczatekTuryMagii, koniecTuryMagii } from "./magia.mjs";
import { mocNaKoniecTuryPostaci } from "./emocje.mjs";
import { poczatekTuryWiary } from "./wiara.mjs";
import { poczatekTuryZdarzenMagii } from "./zdarzenia-magii.mjs";
import { oddanieUczestnika, oddanieZTrackera, zaKimStoi } from "./oddanie.mjs";
import { widziReakcje } from "./znak-reakcji.mjs";
import { zarejestrujDrugaTure, uczestnicyInicjatywy, uczestnikZeZnacznikami, pierwszaTuraId } from "./druga-tura.mjs";
import { poczatekTuryPolozenia, koniecTuryPolozenia, FLAGA_BEZ_PRZECIWNIKA } from "./polozenie-tury.mjs";

/** Uczestnik jako dane do porównania kolejności. */
function doPorownania(c) {
  const a = c.actor?.system?.atrybuty;
  return { inicjatywa: c.initiative, intuicja: a?.intuicja?.pula ?? 0, zrecznosc: a?.zrecznosc?.pula ?? 0, los: losRemisu(c.id) };
}

/** Uczestnik nieprzygotowany na Turę Zaskoczenia (znacznik MG w trackerze; druga tura bestii czyta znacznik pierwszej). */
const nieprzygotowany = c => !!uczestnikZeZnacznikami(c).getFlag(SYSTEM_ID, "nieprzygotowany");

/** Czy walka nakłada teraz uczestnikowi Zaskoczenie. `domowa` domyślnie z ustawienia świata. */
function zaskakuje(c, domowa = game.settings.get(SYSTEM_ID, "zaskoczenieNaStart")) {
  const walka = c.parent;
  return czyZaskoczony({
    domowa, turaZaskoczenia: walka.getFlag(SYSTEM_ID, "turaZaskoczenia"), nieprzygotowany: nieprzygotowany(c), runda: walka.round
  });
}

/**
 * MG zmienił Turę Zaskoczenia (wszyscy uczestnicy) albo znacznik „nieprzygotowany” (jeden) już w rundzie 1.
 * Zasada domowa zostawia Zaskoczenie tylko tym, którzy nie zaczęli jeszcze swojej pierwszej tury.
 */
async function odswiezZaskoczenie(walka, uczestnicy = walka.combatants) {
  if (!walka.started) return;
  for (const c of uczestnicy) {
    // Druga tura bestii to ten sam aktor: jego Zaskoczenie ustala pierwsza tura.
    if (pierwszaTuraId(c) && uczestnikZeZnacznikami(c) !== c) continue;
    const domowa = game.settings.get(SYSTEM_ID, "zaskoczenieNaStart") && walka.turns.indexOf(c) > walka.turn;
    if (zaskakuje(c, false)) await c.actor?.zaskoczPrzedTura?.();
    else if (!zaskakuje(c, domowa)) await c.actor?.zdejmijAutoZaskoczenie?.();
  }
}

/** Zwykła kolejność dwóch uczestników (bez oddań) w trybie inicjatywy z ustawień. */
function porownajBazowo(a, b) {
  if (game.settings.get(SYSTEM_ID, "trybInicjatywy") === "roll20") return Combat.prototype._sortCombatants(a, b);
  return porownajInicjatywe(doPorownania(a), doPorownania(b));
}

export class EleoraCombat extends Combat {
  /**
   * Foundry woła to bez `this` (sort(this._sortCombatants)), więc tylko argumenty. Walkę bierze z uczestnika (także
   * kopię walki, którą Foundry sortuje przed zapisem). Przy oddaniu inicjatywy kolejność całej walki liczy
   * rules/inicjatywa.kolejnoscZOddaniem.
   */
  _sortCombatants(a, b) {
    const walka = a.parent;
    const lista = walka?.combatants?.contents ?? [];
    if (!lista.some(c => oddanieUczestnika(c))) return porownajBazowo(a, b);
    const kolejnosc = kolejnoscZOddaniem(lista.map(c => ({ id: c.id, c, oddanie: oddanieUczestnika(c) })), (x, y) => porownajBazowo(x.c, y.c));
    return kolejnosc.indexOf(a.id) - kolejnosc.indexOf(b.id);
  }

  /**
   * Nowa runda: Foundry nie sortuje wtedy kolejki od nowa, więc oddania z poprzedniej rundy zostałyby w kolejności.
   * Kolejka liczy się tu bez nich, zanim Foundry ustali bieżącego uczestnika i zdarzenia tur (setupTurns ruszyłby też
   * zapamiętany stan tury, dlatego samo sortowanie).
   */
  _onUpdate(changed, options, userId) {
    if ("round" in changed && !("combatants" in changed) && this.turns?.length) {
      this.turns = this.combatants.contents.sort(this._sortCombatants);
      if (this.turn !== null) this.turns.forEach((c, i) => { c.turnNumber = i; });
    }
    return super._onUpdate(changed, options, userId);
  }

  /** Zdarzenia tur uruchomione ostatnio w tej przeglądarce (Foundry ich nie czeka; nextRound czeka przy oddaniach). */
  #zdarzeniaTur = null;

  _manageTurnEvents() {
    this.#zdarzeniaTur = super._manageTurnEvents();
    return this.#zdarzeniaTur;
  }

  /**
   * Następna runda, gdy w tej rundzie ktoś oddał inicjatywę. Foundry liczy numer pierwszej tury w kolejce z oddaniami,
   * a zdarzenia pominiętych tur według numerów, które po zmianie rundy wskazują już zwykłą kolejkę (_onUpdate). Dlatego:
   * najpierw tura przechodzi na ostatniego w kolejce z oddaniami (pominięci, także czekający po oddaniu, dostają swoje
   * zdarzenia jak przy przeskoku w Foundry), a potem runda zmienia się z numerem tury policzonym w zwykłej kolejce
   * (przy „pomijaj pokonanych” pierwszy niepokonany). Bez oddań działa zwykły nextRound z Foundry.
   */
  async nextRound() {
    if (!this.started || !this.combatants.some(c => oddanieUczestnika(c))) return super.nextRound();
    const ostatni = this.turns.length - 1;
    if (this.turn !== null && this.turn < ostatni) {
      this.#zdarzeniaTur = null;
      await this.update({ round: this.round, turn: ostatni }, { direction: 1 });
      await Promise.resolve(this.#zdarzeniaTur).catch(err => console.error(`${SYSTEM_ID} | zdarzenia tur przed nową rundą`, err));
    }
    let turn = this.turn === null || !this.turns.length ? null : 0;
    if (this.settings.skipDefeated && turn !== null) {
      turn = this.combatants.contents.sort(porownajBazowo).findIndex(t => !t.isDefeated);
      if (turn === -1) {
        ui.notifications.warn("COMBAT.NoneRemaining", { localize: true });
        turn = 0;
      }
    }
    const runda = this.round + 1;
    const updateData = { round: runda, turn };
    const updateOptions = { direction: 1, worldTime: { delta: this.getTimeDelta(this.round, this.turn, runda, turn) } };
    Hooks.callAll("combatRound", this, updateData, updateOptions);
    await this.update(updateData, updateOptions);
    return this;
  }

  /** Początek rundy: aktywny MG zdejmuje flagi oddania z poprzednich rund (kolejność ich już nie liczy). */
  async _onStartRound(context) {
    await super._onStartRound(context);
    const stare = this.combatants.filter(c => c.getFlag(SYSTEM_ID, "oddanie") && !oddanieUczestnika(c));
    if (stare.length) {
      await this.updateEmbeddedDocuments("Combatant", stare.map(c => ({ _id: c.id, [`flags.${SYSTEM_ID}.oddanie`]: null })), { turnEvents: false })
        .catch(err => console.error(`${SYSTEM_ID} | oddanie inicjatywy: czyszczenie flag`, err));
    }
  }

  /** Druga tura bestii (walka/druga-tura.mjs) nie rzuca sama: rzuca jej pierwsza tura, jeśli nie ma jeszcze wyniku. */
  async rollInitiative(ids, opcje = {}) {
    const doRzutu = idsDoRzutuInicjatywy(typeof ids === "string" ? [ids] : ids, uczestnicyInicjatywy(this));
    return doRzutu.length ? super.rollInitiative(doRzutu, opcje) : this;
  }

  /** Przed startem: Zaskoczenie do pierwszej Tury (wszyscy albo tylko nieprzygotowani, rules/inicjatywa.czyZaskoczony). */
  async startCombat() {
    if (game.user.isGM) {
      for (const c of this.combatants) if (zaskakuje(c)) await c.actor?.zaskoczPrzedTura?.();
      await this.#mistrzowskaSzermierka().catch(err => console.error(`${SYSTEM_ID} | Celowanie na starcie walki`, err));
      await this.#paralizBojowy().catch(err => console.error(`${SYSTEM_ID} | Paraliż Bojowy na starcie walki`, err));
    }
    return super.startCombat();
  }

  /**
   * Mistrzowska Szermierka (Fechmistrz, skrypt `mistrzowskaSzermierka`): każdy wrogi uczestnik walki (według
   * nastawienia żetonów, rules/nokaut.mjs → wrodzyUczestnicy) zaczyna ją z 1 poziomem Celowania postaci.
   */
  async #mistrzowskaSzermierka() {
    const uczestnicy = this.combatants.filter(c => c.actor).map(c => ({
      token: c.token?.uuid ?? "", aktor: c.actor.uuid, nazwa: c.token?.name ?? c.name, img: c.token?.texture?.src ?? c.img ?? "",
      nastawienie: c.token?.disposition ?? c.actor.prototypeToken?.disposition, ukryty: !!(c.hidden || c.token?.hidden),
      pokonany: !!c.isDefeated, nieprzytomny: !przytomny(c)
    }));
    const zrobieni = new Set();
    for (const c of this.combatants) {
      const aktor = c.actor;
      const s = (aktor?.system?.skrypty ?? []).find(x => x.skrypt === "mistrzowskaSzermierka");
      // Druga tura bestii to ta sama postać: Celowanie raz.
      if (!s || zrobieni.has(aktor.uuid)) continue;
      zrobieni.add(aktor.uuid);
      const nastawienie = c.token?.disposition ?? aktor.prototypeToken?.disposition;
      const cele = wrodzyUczestnicy(nastawienie, uczestnicy.filter(u => u.aktor !== aktor.uuid));
      await aktor.celowanieNaWielu(cele, { zrodlo: s.zrodlo });
    }
  }

  /**
   * Paraliż Bojowy (atut, skrypt `paralizBojowy`): postać zaczyna walkę Unieruchomiona z Siłą z config.SKRYPTY_ATUTOW
   * (efekt bez limitu tur, do końca walki; wcześniej zdejmuje go Wyzwolenie albo gracz). Efekt z poprzedniej walki zastępuje nowy. Karta w czacie.
   */
  async #paralizBojowy() {
    const zrobieni = new Set();
    for (const c of this.combatants) {
      const aktor = c.actor;
      const s = (aktor?.system?.skrypty ?? []).find(x => x.skrypt === "paralizBojowy");
      if (!s || zrobieni.has(aktor.uuid)) continue;
      zrobieni.add(aktor.uuid);
      const dane = efektParalizu(s);
      const stare = aktor.items.filter(i => i.type === "efekt" && i.system.klucz === dane.system.klucz).map(i => i.id);
      if (stare.length) await aktor.deleteEmbeddedDocuments("Item", stare);
      await aktor.createEmbeddedDocuments("Item", [dane]);
      await naCzat(`<p>${foundry.utils.escapeHTML(game.i18n.format("EL.Atut.paralizNaStarcie", { nazwa: aktor.name, zrodlo: s.zrodlo, sila: dane.system.stany[0].sila }))}</p>`, { aktor });
    }
  }

  async _onStartTurn(combatant, context) {
    await super._onStartTurn(combatant, context);
    // Powrót po oddaniu inicjatywy: tura trwa dalej, więc bez odnowienia Akcji i bez efektów początku tury.
    if (turaCzeka(combatant.getFlag(SYSTEM_ID, "oddanie"), context?.round ?? this.round)) {
      await combatant.setFlag(SYSTEM_ID, "oddanie", { ...combatant.getFlag(SYSTEM_ID, "oddanie"), etap: "wrocil" });
      return;
    }
    const aktor = combatant.actor;
    // Błąd przy efektach nie może zatrzymać odnowienia Akcji.
    if (aktor) await odliczEfekty(this, aktor, "poczatek").catch(err => console.error(`${SYSTEM_ID} | efekty na początku tury`, err));
    // Obszary na mapie położone przez tę postać tracą turę, a skończone znikają (walka/obszary.mjs).
    if (aktor) await odliczObszaryTury(aktor).catch(err => console.error(`${SYSTEM_ID} | obszary na początku tury`, err));
    // Postać w obszarze (Pył, Oliwa, Topienie): karta skutków z przyciskami (walka/obszary-skutki.mjs); bez karty
    // w turze przeskoczonej (context.skipped) i u pokonanego.
    await skutkiTury(combatant, "poczatekTury", context).catch(err => console.error(`${SYSTEM_ID} | skutki obszarów na początku tury`, err));
    if (aktor) await poczatekTuryMagii(aktor).catch(err => console.error(`${SYSTEM_ID} | magia na początku tury`, err));
    // Kapłan z trwającą Litanią: karta „Wezwania trwają” (efekty Wezwań od nowa, bez Wzmocnień).
    if (aktor) await poczatekTuryWiary(aktor).catch(err => console.error(`${SYSTEM_ID} | Wezwania na początku tury`, err));
    // Wieczny Sztandar (Chorąży): karta z powtórzonym Okrzykiem na Sztandar (walka/obszary-okrzyki.mjs).
    if (aktor) await poczatekTurySztandaru(aktor).catch(err => console.error(`${SYSTEM_ID} | Wieczny Sztandar na początku tury`, err));
    // Echo (Lirnik) i przypomnienie o Iluzjach (Szarzy Magowie): walka/zdarzenia-magii.mjs. Tylko w pierwszej turze
    // postaci w rundzie (jak skutkiTury): druga tura bestii nie liczy Guseł od nowa i nie powtarza przypomnienia.
    if (aktor && !pierwszaTuraId(combatant)) await poczatekTuryZdarzenMagii(aktor).catch(err => console.error(`${SYSTEM_ID} | zdarzenia magii na początku tury`, err));
    // Położenie na początku tury (walka/polozenie-tury.mjs): Szkoła Łasicy, Smycz, Lęk przed bronią i Bestią.
    if (aktor) await poczatekTuryPolozenia(combatant).catch(err => console.error(`${SYSTEM_ID} | położenie na początku tury`, err));
    // Gniew Morza mija po rundzie bez ataku postaci (walka/zdarzenia-zapisane.mjs).
    if (aktor) await poczatekTuryGniewuMorza(this, aktor).catch(err => console.error(`${SYSTEM_ID} | Gniew Morza na początku tury`, err));
    // Zasiek: wpis tej tury w pamięci walki, żeby następna tura widziała ją jako poprzednią także wtedy, gdy nic w niej nie zaszło.
    if (aktor?.pamiec && (aktor.system.atuty ?? []).some(x => WARUNKI_GDY[x.gdy]?.pamiec?.okres === "poprzedniaWlasnaTura"))
      await aktor.zapiszZdarzenia([ZDARZENIE_POCZATKU_TURY], { wszystkie: true }).catch(err => console.error(`${SYSTEM_ID} | pamięć na początku tury`, err));
    if (!aktor?.system?.akcje) return;
    // Tura Zaskoczenia to runda 1 walki z włączoną flagą.
    if (this.getFlag(SYSTEM_ID, "turaZaskoczenia") && context?.round === 1) {
      if (nieprzygotowany(combatant)) {
        await aktor.nowaTura({ komunikat: false, limitAkcji: 0, limitReakcji: 0 });
        await naCzat(game.i18n.format("EL.Czat.zaskoczonyWTurze", { nazwa: aktor.name }), { aktor });
        return;
      }
      await aktor.zdejmijAutoZaskoczenie();
      await aktor.nowaTura({ komunikat: false, limitAkcji: 1, limitReakcji: 1 });
      return;
    }
    await aktor.zdejmijAutoZaskoczenie();
    await aktor.nowaTura({ komunikat: false });
  }

  async _onEndTurn(combatant, context) {
    await super._onEndTurn(combatant, context);
    // Oddanie inicjatywy: tura nie skończyła się, tylko czeka; koniec liczy się po powrocie.
    if (turaCzeka(combatant.getFlag(SYSTEM_ID, "oddanie"), context?.round ?? this.round)) return;
    const aktor = combatant.actor;
    if (!aktor) return;
    // Krwawienie i Podpalenie zmieniają pule jak przyciski z czatu: ta sama kolejka, żeby nie wpadły w środek ich zapisu
    // zmian albo cofania (czat/socket.mjs → wKolejceZastosowan).
    if (aktor.system?.akcje && game.settings.get(SYSTEM_ID, "stanyNaKoniecTury")) await wKolejceZastosowan(() => stanyNaKoniecTury(aktor));
    // Niewykorzystane znaczniki Inspiracji i Osłabienia znikają z końcem tury (documents/actor.mjs).
    if (aktor.system?.zdrowie) await wKolejceZastosowan(() => aktor.zdejmijZnacznikiPoTurze())
      .catch(err => console.error(`${SYSTEM_ID} | znaczniki na końcu tury`, err));
    await odliczEfekty(this, aktor, "koniec");
    // Błąd przy magii nie może zatrzymać tury.
    await koniecTuryMagii(aktor).catch(err => console.error(`${SYSTEM_ID} | magia na końcu tury`, err));
    // Spokojne Skupienie, Wolność od Emocji: 2 punkty Mocy wybranej emocji (walka/emocje.mjs).
    await mocNaKoniecTuryPostaci(aktor).catch(err => console.error(`${SYSTEM_ID} | Moc na końcu tury`, err));
    await skutkiTury(combatant, "koniecTury", context).catch(err => console.error(`${SYSTEM_ID} | skutki obszarów na końcu tury`, err));
    // Szkoła Łasicy: koniec tury bez przeciwnika obok (walka/polozenie-tury.mjs).
    await koniecTuryPolozenia(combatant).catch(err => console.error(`${SYSTEM_ID} | położenie na końcu tury`, err));
  }
}

/**
 * Hooki walki (tylko aktywny MG zmienia stany):
 * - uczestnik dodany do trwającej walki jest Zaskoczony do swojej pierwszej Tury (zasada domowa);
 * - usunięcie uczestnika albo całej walki zdejmuje Zaskoczenie nałożone przez walkę;
 * - koniec walki czyści listy celów Celowania, usunięcie żetonu zdejmuje go z tych list.
 */
export function zarejestrujHookiWalki() {
  zarejestrujDrugaTure();
  Hooks.on("createCombatant", c => {
    if (game.user.isActiveGM && c.parent?.started && zaskakuje(c)) c.actor?.zaskoczPrzedTura?.();
  });
  Hooks.on("deleteCombatant", c => {
    if (game.user.isActiveGM) c.actor?.zdejmijAutoZaskoczenie?.();
  });
  Hooks.on("deleteCombat", walka => {
    if (!game.user.isActiveGM) return;
    // Efekty „do końca walki” (Pomazaniec Boży: Łaska na sobie) znikają razem z walką.
    koniecEfektowWalki(walka).catch(err => console.error(`${SYSTEM_ID} | koniec efektów walki`, err));
    for (const c of walka.combatants) {
      c.actor?.zdejmijAutoZaskoczenie?.();
      // Celowanie i Oznaczenie trwają do końca walki, tak samo pamięć walki (atuty „pierwszy raz w walce”).
      c.actor?.wyczyscCele?.();
      c.actor?.wyczyscPamiec?.();
      // Analiza (Alchemik 4): wybrani przeciwnicy liczą się do końca walki.
      if (c.actor?.system?.wybory?.analiza?.length) c.actor.update({ "system.wybory.analiza": [] });
      // Szkoła Łasicy: koniec tury bez przeciwnika obok nie przechodzi do następnej walki.
      if (c.actor?.getFlag(SYSTEM_ID, FLAGA_BEZ_PRZECIWNIKA) !== undefined) c.actor.unsetFlag(SYSTEM_ID, FLAGA_BEZ_PRZECIWNIKA);
    }
  });
  // Usunięty żeton znika z list Celowania (aktorzy ze świata i niepowiązane żetony na scenach)
  // i z walki, jeśli rdzeń nie zdjął jego uczestnika.
  Hooks.on("deleteToken", async tok => {
    if (!game.user.isActiveGM) return;
    const aktorzy = [...game.actors, ...game.scenes.contents.flatMap(s => s.tokens.contents)
      .filter(t => !t.actorLink && t.actor).map(t => t.actor)];
    for (const a of aktorzy) {
      const cele = a.system?.walka?.cele;
      if (!cele?.length) continue;
      const po = bezCelu(cele, tok.uuid);
      if (po !== cele) await a.update({ "system.walka.cele": po });
    }
    for (const walka of game.combats) {
      const ids = walka.combatants.filter(c => c.sceneId === tok.parent?.id && c.tokenId === tok.id).map(c => c.id);
      if (ids.length) await walka.deleteEmbeddedDocuments("Combatant", ids).catch(() => {});
    }
  });
}

/**
 * Krwawienie: nieuniknione Fizyczne równe sumie poziomów wszystkich Krwawień, najwyżej 3; każde odlicza własne tury.
 * Wyjątek: postać umierająca (0 Zdrowia od Fizycznych) krwawi, dopóki ktoś jej nie opatrzy albo nie uleczy.
 * Podpalenie: nieuniknione Fizyczne równe poziomowi, potem poziom rośnie o 1.
 * Atuty z `ochrona: krwawienie|podpalenie` zmieniają te obrażenia (Utrata Nerki: o 1 większe z Krwawienia).
 * Aktywny Tatuaż Mazari: Salamandra (preparat z `bezPodpalenia`): Podpalenie nie zadaje obrażeń, ale dalej rośnie.
 */
export async function stanyNaKoniecTury(aktor) {
  const stany = aktor.stany;
  const ochrona = ochronaZAtutow(aktor.system.atuty ?? []);
  const obrazenia = [];
  const opisy = [];
  if (stany.krwawienie) {
    const po = krwawieniePoTurze(aktor.krwawienia, { umiera: !!aktor.umierajacy });
    obrazenia.push(policzObrazenia({ typ: "fizyczne", bazowe: obrazeniaStanuPoAtutach(po.obrazenia, ochrona, "krwawienie"), nieuniknione: true }));
    opisy.push(game.i18n.localize("EL.Stan.krwawienie.nazwa"));
    for (const { id, tury } of po.zmiany) await aktor.zmienKrwawienie(id, { tury });
    if (po.minely.length) await aktor.deleteEmbeddedDocuments("ActiveEffect", po.minely);
  }
  if (stany.podpalenie) {
    const bazowe = bezObrazenPodpalenia(preparatyPostaci(aktor.items.contents)) ? 0 : obrazeniaStanuPoAtutach(stany.podpalenie, ochrona, "podpalenie");
    obrazenia.push(policzObrazenia({ typ: "fizyczne", bazowe, nieuniknione: true }));
    opisy.push(game.i18n.localize("EL.Stan.podpalenie.nazwa"));
    await aktor.podsycPodpalenie();
  }
  if (obrazenia.length) await aktor.zadajObrazenia(obrazenia, { zrodlo: opisy.join(", ") });
}

/** Przycisk-ikona do trackera (kliknięcie nie zaznacza uczestnika). */
function przycisk({ ikona, tooltip, aktywny, akcja }) {
  const b = document.createElement("button");
  b.type = "button";
  b.className = `inline-control icon fa-solid ${ikona} eleora-zaskoczenie${aktywny ? " aktywny" : ""}`;
  b.dataset.tooltip = game.i18n.localize(tooltip);
  b.setAttribute("aria-label", b.dataset.tooltip);
  b.setAttribute("aria-pressed", String(aktywny));
  b.addEventListener("click", ev => { ev.preventDefault(); ev.stopPropagation(); akcja(); });
  return b;
}

/**
 * Hook renderCombatTracker: liczniki Akcji/Reakcji przy uczestnikach oraz (dla MG) przełącznik Tury Zaskoczenia
 * i znaczniki „Nieprzygotowany”, dostępne przed startem walki i w rundzie 1. Przy uczestniku, który oddał inicjatywę,
 * ikona „Oddał inicjatywę: po …”; MG ma przy bieżącym uczestniku przycisk oddania inicjatywy.
 */
export function licznikiWTrackerze(app, html) {
  const root = html instanceof HTMLElement ? html : html[0];
  const walka = app.viewed;
  if (!root || !walka) return;

  const flagaTury = !!walka.getFlag(SYSTEM_ID, "turaZaskoczenia");
  const edycjaZaskoczenia = game.user.isGM && walka.round <= 1;

  if (flagaTury && walka.round === 1) {
    const tytul = root.querySelector(".encounter-title");
    if (tytul) tytul.textContent = game.i18n.localize("EL.Walka.turaZaskoczenia");
  }
  if (edycjaZaskoczenia) {
    root.querySelector(".eleora-zaskoczenie[data-cel='walka']")?.remove();
    const b = przycisk({
      ikona: "fa-bolt", tooltip: "EL.Walka.turaZaskoczeniaOpis", aktywny: flagaTury,
      akcja: async () => { await walka.setFlag(SYSTEM_ID, "turaZaskoczenia", !flagaTury); await odswiezZaskoczenie(walka); }
    });
    b.dataset.cel = "walka";
    root.querySelector(".encounter-controls .control-buttons.left")?.append(b);
  }

  for (const li of root.querySelectorAll("[data-combatant-id]")) {
    const c = walka.combatants.get(li.dataset.combatantId);
    if (!c) continue;
    const s = c.actor?.system;
    // Akcje widzi ten, kto może podejrzeć kartę; Reakcje wszyscy, gdy pozwala ustawienie świata (walka/znak-reakcji.mjs).
    const podglad = !!s?.akcje && c.actor.testUserPermission(game.user, "OBSERVER");
    li.querySelector(".eleora-liczniki")?.remove();
    if (podglad || (s?.reakcje && !c.token?.isSecret && widziReakcje())) {
      const el = document.createElement("div");
      el.className = "eleora-liczniki";
      const kl = v => (v < 0 ? "przekroczone" : v === 0 ? "zero" : "");
      el.innerHTML = (podglad ? `<span class="${kl(s.akcje.wartosc)}" data-tooltip="${game.i18n.localize("EL.Akcje.akcje")}">A ${s.akcje.wartosc}</span>` : "")
        + `<span class="reakcja ${kl(s.reakcje.wartosc)}" data-tooltip="${game.i18n.localize(s.reakcje.wartosc > 0 ? "EL.Akcje.maReakcje" : "EL.Akcje.bezReakcji")}"><i class="fa-solid fa-shield-halved"></i> R ${s.reakcje.wartosc}</span>`;
      (li.querySelector(".token-name") ?? li).append(el);
    }
    // Oddanie inicjatywy: ikona z celem (widzą wszyscy) i przycisk MG przy bieżącym uczestniku.
    li.querySelector(".eleora-oddanie")?.remove();
    const za = zaKimStoi(c);
    if (za) {
      const ik = document.createElement("i");
      ik.className = "fa-solid fa-hourglass-half eleora-oddanie";
      ik.dataset.tooltip = game.i18n.format("EL.Oddanie.ikona", { cel: za.hidden && !game.user.isGM ? "?" : za.name });
      (li.querySelector(".token-name") ?? li).append(ik);
    }
    if (game.user.isGM && walka.started && walka.combatant?.id === c.id) {
      const b = przycisk({ ikona: "fa-forward", tooltip: "EL.Oddanie.przyciskMG", aktywny: false, akcja: () => oddanieZTrackera(walka, c) });
      b.classList.add("eleora-oddanie");
      (li.querySelector(".combatant-controls") ?? li.querySelector(".token-name") ?? li).prepend(b);
    }
    // Druga tura bestii nie ma własnego znacznika: liczy się znacznik pierwszej.
    if (edycjaZaskoczenia && flagaTury && uczestnikZeZnacznikami(c) === c) {
      li.querySelector(".eleora-zaskoczenie:not(.eleora-oddanie)")?.remove();
      const np = nieprzygotowany(c);
      const b = przycisk({
        ikona: "fa-user-clock", tooltip: "EL.Walka.nieprzygotowanyOpis", aktywny: np,
        akcja: async () => { await c.setFlag(SYSTEM_ID, "nieprzygotowany", !np); await odswiezZaskoczenie(walka, [c]); }
      });
      (li.querySelector(".combatant-controls") ?? li.querySelector(".token-name") ?? li).prepend(b);
    }
  }
}
