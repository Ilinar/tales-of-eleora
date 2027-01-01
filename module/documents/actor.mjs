/** Dokument aktora: stany z poziomami, pasek Zdrowia, liczniki akcji, obrażenia. */
import { SYSTEM_ID, ATRYBUTY, STANY } from "../config.mjs";
import { zastosujObrazenia, rozdzielZatrucie, wylecz } from "../rules/obrazenia.mjs";
import { USTAWIENIA_TWORZENIA } from "../rules/tworzenie.mjs";
import { naCzat } from "../czat/wiadomosci.mjs";
import { byloFizyczne, najnizszeZdrowie } from "../rules/rany.mjs";
import { utworzKarteRany } from "../czat/rana.mjs";
import { daneKrwawienia, moznaNalozyc, obrazeniaKrwawienia, odejmijPoziom, trudnoscTamowania, podniesienieKrwawienia } from "../rules/krwawienie.mjs";
import { stanyEfektu, sumaStanow, zmienListeStanow, rozlozPoziom, znacznikiZostaja } from "../rules/efekty-czasowe.mjs";
import { dodajCelowanie, dodajCelowanieWielu, znajdzWpis, kosciPrecyzji, MAX_CELOWANIA } from "../rules/celowanie.mjs";
import { celowanieJakPrecyzja, celeZamachu, wieleOznaczen, celeAkcjiCelowania } from "../rules/atuty.mjs";
import { pamiecWalki, pierwszyStan, odczytajPamiec, kluczTury, kluczRundy, zapiszZdarzenia, ileZdarzen, zdarzeniaOkresu, potrzebujePamieci, warunekPamieci,
  przygotowaniaZeSkryptow, ustawWPamieci, zdarzeniaPochodne } from "../rules/pamiec.mjs";
import { partnerzyWiezi, wlascicieleTowarzysza, uuidSwiata, aktorSwiata } from "../rules/towarzysze.mjs";
import { pamiecTowarzysza } from "../rules/zaskoczenie.mjs";
import { poZaslonie } from "../rules/skrypty.mjs";
import { zaslonaPrzeciwWObronie, pulaTury, zuzywaDzialanie } from "../rules/pochodne.mjs";
import { metryZJednostekSceny } from "../rules/polozenie.mjs";
import { klucznikWRece } from "../rules/bron.mjs";
import { kluczDzialania } from "../rules/zdarzenia-akcji.mjs";
import { zdarzenieBojowe } from "../rules/reakcje-bojowe.mjs";
import { zapisZmian, odwrocenie, cofnijCelowanie, opisCofniecia } from "../rules/cofanie.mjs";
import { oknoDialogu } from "../wyglad.mjs";
import { konczySieZeStanem, odpornoscNaStan, stanyOdporne } from "../rules/efekty-rodzaje.mjs";
import { wspolnaTrudnosc, dodajZrodlo, przytnijZrodla, zrodlaZFlag, sprawcyZeZrodel, grupyStanu, planZdjecia, planTrudnosci, nazwaIluzji } from "../rules/wyzwolenie.mjs";

/** Zdarzenie pamięci walki za każdy położony znacznik Celowania (WARUNKI_GDY.dwaZnacznikiCelowania). */
const ZDARZENIE_ZNACZNIKA = "znacznikCelowania";

/** Kto nałożył efekt czasowy, gdy jego stan tego nie zapisał: właściciel przedmiotu, z którego jest, albo używający. */
const sprawcaEfektu = item => [fromUuidSync(item.system.klucz || "", { strict: false })?.parent, fromUuidSync(item.system.uzywajacy || "", { strict: false })]
  .find(a => a?.documentName === "Actor") ?? null;

export class EleoraActor extends Actor {

  /**
   * Żetony nowych aktorów, chyba że dane mówią inaczej. Postać gracza: żeton połączony z kartą (inaczej walka zmienia
   * stany i Zdrowie kopii na scenie, a karta ich nie pokazuje). BN-i i bestie: niepowiązane i numerowane („Wilk (1)”).
   */
  async _preCreate(data, options, user) {
    if ((await super._preCreate(data, options, user)) === false) return false;
    if (this.type !== "bestia") this.#ustawTworzenie(data);
    if (this.type === "postac") {
      if (data.prototypeToken?.actorLink === undefined) this.updateSource({ "prototypeToken.actorLink": true });
      // Foundry tworzy wrogie żetony; postać gracza stoi po przeciwnej stronie niż bestie (flanka, Osaczenie, Okrzyki).
      if (data.prototypeToken?.disposition === undefined) this.updateSource({ "prototypeToken.disposition": CONST.TOKEN_DISPOSITIONS.FRIENDLY });
      return;
    }
    const zmiany = {};
    if (data.prototypeToken?.appendNumber === undefined) zmiany["prototypeToken.appendNumber"] = true;
    if (data.prototypeToken?.actorLink === undefined) zmiany["prototypeToken.actorLink"] = false;
    if (Object.keys(zmiany).length) this.updateSource(zmiany);
  }

  /** Żeton nazywa się tak jak postać, dopóki ktoś nie nada mu innej nazwy (portret tak samo przenosi Foundry). */
  async _preUpdate(zmiany, opcje, user) {
    if ((await super._preUpdate(zmiany, opcje, user)) === false) return false;
    if (this.type === "postac" && zmiany.name && this.prototypeToken.name === this.name
      && !foundry.utils.hasProperty(zmiany, "prototypeToken.name")) foundry.utils.setProperty(zmiany, "prototypeToken.name", zmiany.name);
    // Paraliż: postać nie może wykonać akcji ani reakcji. Każde zużycie przechodzi przez tę zmianę, więc ostrzeżenie jest
    // w jednym miejscu (śledzi, nie blokuje). Nowa tura ustawia liczniki od nowa, więc go nie daje.
    if (!opcje.eleoraNowaTura && this.maStan("paraliz") && zuzywaDzialanie(this.system, {
      akcje: foundry.utils.getProperty(zmiany, "system.akcje.wartosc"), reakcje: foundry.utils.getProperty(zmiany, "system.reakcje.wartosc") }))
      ui.notifications.warn(game.i18n.format("EL.Uwaga.paraliz", { nazwa: this.name }));
  }

  /** PD na start i limity atutów z ustawień świata. Wartości podane w danych (import, kopia postaci) zostają. */
  #ustawTworzenie(data) {
    const zmiany = {};
    for (const [pole, ustawienie] of Object.entries(USTAWIENIA_TWORZENIA)) {
      const podane = foundry.utils.getProperty(data, `system.${pole}`) ?? data[`system.${pole}`];
      if (podane === undefined) zmiany[`system.${pole}`] = game.settings.get(SYSTEM_ID, ustawienie);
    }
    if (Object.keys(zmiany).length) this.updateSource(zmiany);
  }

  /* ---------- Stany ---------- */

  /** Poziom stanu z efektu (1 dla stanów bez poziomów). */
  static poziomEfektu(efekt) {
    return Number(efekt.getFlag(SYSTEM_ID, "poziom")) || 1;
  }

  /**
   * Aktywne stany: id → poziom, razem nałożone osobno i z efektów czasowych, najwyżej do limitu stanu.
   * Krwawienie: suma poziomów wszystkich Krwawień, najwyżej 3.
   */
  get stany() {
    const wynik = {};
    for (const e of this.effects) {
      if (e.disabled || e.getFlag(SYSTEM_ID, "efekt")) continue;
      for (const id of e.statuses) if (id in STANY) wynik[id] = Math.max(wynik[id] ?? 0, EleoraActor.poziomEfektu(e));
    }
    // Wpis `bezPoziomu` (Pętanie na już Unieruchomionym) nie dodaje poziomu, tylko trzyma stan.
    const { suma, minimum } = sumaStanow(this.items.filter(i => i.type === "efekt").map(i => i.system), STANY);
    for (const [id, p] of Object.entries(suma)) wynik[id] = Math.min(STANY[id].max, (wynik[id] ?? 0) + p);
    for (const [id, p] of Object.entries(minimum)) wynik[id] = Math.max(wynik[id] ?? 0, p);
    if (wynik.krwawienie) wynik.krwawienie = obrazeniaKrwawienia(this.krwawienia);
    return wynik;
  }

  /** Krwawienia postaci: każde to osobny efekt z własnym poziomem i czasem (rules/krwawienie.mjs). */
  get krwawienia() {
    return this.effects.filter(e => !e.disabled && e.statuses.has("krwawienie"))
      .map(e => ({ id: e.id, ...daneKrwawienia({ poziom: e.getFlag(SYSTEM_ID, "poziom"), tury: e.getFlag(SYSTEM_ID, "tury") }) }));
  }

  maStan(id) {
    return (this.stany[id] ?? 0) > 0;
  }

  /** Stan nałożony osobno, nie przez efekt czasowy (jeśli jest). */
  efektStanu(id) {
    return this.effects.find(e => e.statuses.has(id) && !e.getFlag(SYSTEM_ID, "efekt"));
  }

  /** Źródła stanu nałożonego osobno: [{ sprawca: uuid świata, ile: poziomów, sila }] (rules/wyzwolenie.mjs). */
  #zrodlaOsobnego(efekt) {
    return zrodlaZFlag(efekt?.getFlag(SYSTEM_ID, "zrodla"), efekt?.getFlag(SYSTEM_ID, "sprawcy"));
  }

  /** Kto nałożył stan nałożony osobno ({ uuid świata: ile poziomów }; rules/sprawcy.mjs); pusto, gdy nie wiadomo. */
  sprawcyStanu(id) {
    return sprawcyZeZrodel(this.#zrodlaOsobnego(this.efektStanu(id)));
  }

  /** Skąd postać ma ten stan, razem osobno i z efektów czasowych: dane dla rules/wyzwolenie.mjs. */
  #daneStanu(id) {
    const efekt = this.efektStanu(id);
    return {
      osobny: efekt ? { poziom: EleoraActor.poziomEfektu(efekt), zrodla: this.#zrodlaOsobnego(efekt) } : null,
      efekty: this.items.filter(i => i.type === "efekt").map(i => {
        const autor = sprawcaEfektu(i);
        return { id: i.id, sprawca: autor ? uuidSwiata(autor) : "", system: i.system.toObject() };
      })
    };
  }

  /** Kto trzyma postać w tym stanie i z jaką Trudnością Wyzwolenia, od najsilniejszego: [{ sprawca, sila }], 0 = nieznana. */
  grupyStanu(id) {
    return this.maStan(id) ? grupyStanu(id, this.#daneStanu(id)) : [];
  }

  /** Siła Unieruchomienia tego, kto trzyma najmocniej (0: nieznana albo postać nie jest Unieruchomiona). */
  get silaUnieruchomienia() {
    return this.grupyStanu("unieruchomienie")[0]?.sila ?? 0;
  }

  /** Udane Wyzwolenie: znika wszystko, co w tym stanie nałożył ten sprawca (Przerażenie i Szał: cały stan). */
  async wyzwolSpod(id, sprawca = "") {
    const plan = planZdjecia(id, this.#daneStanu(id), sprawca);
    if (!plan.osobny && !plan.efekty.length) return false;
    if (plan.osobny) await this.#ustawOsobny(id, plan.osobny.poziom, { zrodla: plan.osobny.zrodla });
    for (const e of plan.efekty) await this.#zmienStanEfektu(this.items.get(e.id), id, 0);
    return true;
  }

  /**
   * Nieudane Wyzwolenie: Trudność spod tego sprawcy spada o `ile` (`trudnosc`: Trudność podana w oknie, gdy inna niż
   * zapamiętana). Trudność 0: postać się wyzwala.
   * @returns {Promise<{przed: number, po: number}|null>}  null: nie ma czego obniżyć albo Trudność nieznana
   */
  async zmienTrudnosc(id, sprawca = "", { ile = 0, trudnosc = 0 } = {}) {
    const plan = planTrudnosci(id, this.#daneStanu(id), sprawca, { ile, trudnosc });
    if (!plan) return null;
    if (plan.po <= 0) await this.wyzwolSpod(id, sprawca);
    else {
      if (plan.osobny) await this.#ustawOsobny(id, plan.osobny.poziom, { zrodla: plan.osobny.zrodla });
      if (plan.efekty.length) await this.updateEmbeddedDocuments("Item", plan.efekty.map(e => ({ _id: e.id, "system.stany": e.stany })));
    }
    return { przed: plan.przed, po: plan.po };
  }

  /** Efekty czasowe, które dają ten stan: { id przedmiotu, poziom, tury }. */
  #stanZEfektow(id) {
    return this.items.filter(i => i.type === "efekt")
      .map(i => ({ id: i.id, poziom: stanyEfektu(i.system, STANY)[id] ?? 0, tury: i.system.tury })).filter(e => e.poziom);
  }

  /**
   * Ustaw poziom stanu. 0 usuwa go w całości, także z efektów czasowych. Poziom jest ograniczony limitem stanu.
   * Krwawienie: 0 usuwa wszystkie, inna wartość dokłada albo odejmuje różnicę.
   * @returns {Promise<number>} nowy poziom
   */
  async ustawStan(id, poziom, { auto = false } = {}) {
    const def = STANY[id];
    if (!def) return 0;
    if (id === "krwawienie") {
      if (poziom > 0) return (await this.zmienStan(id, poziom - (this.stany[id] ?? 0))) || 0;
      const ids = this.effects.filter(e => e.statuses.has(id)).map(e => e.id);
      if (ids.length) await this.deleteEmbeddedDocuments("ActiveEffect", ids);
      return 0;
    }
    const p = Math.max(0, Math.min(def.max, Math.floor(poziom)));
    if (p === 0) await this.#usunOsieroconeIkony(id);
    // Na limicie suma źródeł może być większa niż poziom stanu: ten sam poziom niczego nie zmienia.
    if (p !== (this.stany[id] ?? 0)) {
      const efekt = this.efektStanu(id);
      const reczny = efekt ? EleoraActor.poziomEfektu(efekt) : 0;
      const nowe = rozlozPoziom({ reczny, zEfektow: this.#stanZEfektow(id) }, p);
      if (nowe.reczny !== reczny) await this.#ustawOsobny(id, nowe.reczny, { auto });
      for (const z of nowe.zEfektow) await this.#zmienStanEfektu(this.items.get(z.id), id, z.poziom);
    }
    if (id === "zmeczenie" && p >= 5) await this.#omdlejZeZmeczenia();
    return p;
  }

  /**
   * Stan nałożony osobno (ręcznie, przez walkę albo obrażenia): ustaw poziom, 0 usuwa. `autor`, `ile`, `sila`: kto dokłada
   * ile poziomów i z jaką Trudnością Wyzwolenia; `zrodla`: gotowa lista źródeł.
   */
  async #ustawOsobny(id, p, { auto = false, autor = "", ile = 0, sila = 0, zrodla = null } = {}) {
    const efekt = this.efektStanu(id);
    if (p <= 0) return efekt?.delete();
    const flagi = { [`flags.${SYSTEM_ID}.poziom`]: p };
    // Kto nałożył ile poziomów i z jaką Siłą (rules/wyzwolenie.mjs): Wyzwolenie, Wystawienie, Alfa, Uścisk Raka. Lista, a nie
    // mapa: Foundry rozbija w zapisie klucze z kropką, a uuid ma kropki. Nowe Przerażenie i Szał mają znów pełną Trudność.
    const byly = this.#zrodlaOsobnego(efekt);
    const nowe = zrodla ?? (ile > 0 && (autor || sila > 0 || wspolnaTrudnosc(id))
      ? dodajZrodlo(wspolnaTrudnosc(id) ? byly.map(z => ({ ...z, sila })) : byly, { sprawca: autor, ile, sila })
      : ile > 0 ? byly : przytnijZrodla(byly, p));
    if (nowe.length || byly.length) flagi[`flags.${SYSTEM_ID}.zrodla`] = nowe;
    // Stan nałożony automatycznie przez walkę (np. Zaskoczenie przed pierwszą turą) walka też sama zdejmie.
    if (auto && !efekt) flagi[`flags.${SYSTEM_ID}.auto`] = true;
    if (efekt) {
      await efekt.update({ ...flagi, name: this.#nazwaStanu(id, p) });
    } else {
      const dane = await ActiveEffect.implementation.fromStatusEffect(id);
      dane.updateSource({ name: this.#nazwaStanu(id, p), ...flagi });
      await ActiveEffect.implementation.create(dane, { parent: this });
    }
  }

  /**
   * Koniec tury postaci: niewykorzystane znaczniki Inspiracji i Osłabienia znikają (config.STANY → `znikaPoTurze`), także
   * nałożone w tej turze. Zostają w efektach, które same trwają dłużej (rules/efekty-czasowe.mjs → znacznikiZostaja).
   */
  async zdejmijZnacznikiPoTurze() {
    for (const id of Object.keys(STANY).filter(k => STANY[k].znikaPoTurze)) {
      if (this.efektStanu(id)) await this.#ustawOsobny(id, 0);
      const efekty = this.items.filter(i => i.type === "efekt" && !znacznikiZostaja(i.system) && (i.system.stany ?? []).some(s => s.stan === id));
      for (const i of efekty) await this.#zmienStanEfektu(i, id, 0);
    }
  }

  /** Zmęczenie na 5. poziomie: utrata przytomności. Osobna, więc nie minie z efektem, który też ją daje. */
  async #omdlejZeZmeczenia() {
    if (!this.efektStanu("nieprzytomnosc")) await this.#ustawOsobny("nieprzytomnosc", 1);
  }

  /**
   * Zmień poziom stanu w efekcie czasowym. Efekt, w którym nic nie zostało, znika; efekt z `trwaZeStanem` znika razem
   * z tym stanem (Oliwa po ugaszeniu Podpalenia).
   */
  async #zmienStanEfektu(item, id, poziom) {
    if (!item) return;
    const stany = zmienListeStanow(item.system.toObject().stany, id, poziom);
    if ((!stany.length && !item.system.efekty.length) || konczySieZeStanem(item.system, id, poziom)) return item.delete();
    return item.update({ "system.stany": stany });
  }

  /** Podpalenie rośnie o 1 na koniec tury. Pochodzące z efektu czasowego rośnie w nim i razem z nim znika. */
  async podsycPodpalenie() {
    const [z] = this.efektStanu("podpalenie") ? [] : this.#stanZEfektow("podpalenie");
    return z ? this.#zmienStanEfektu(this.items.get(z.id), "podpalenie", z.poziom + 1) : this.zmienStan("podpalenie", 1, { otrzymany: false });
  }

  /** Ikony stanów z efektów czasowych wyrównują się po kolei: szybkie zmiany nie zrobią dwóch takich samych. */
  #kolejkaIkon = Promise.resolve();

  /**
   * Ikony na żetonie (ActiveEffect z flagą `efekt`) zgodne z listą stanów efektu czasowego. O samych stanach decyduje
   * przedmiot „efekt” (getter `stany`). Wołają to hooki przedmiotu u użytkownika, który go zmienił.
   */
  wyrownajIkonyEfektu(itemId) {
    const praca = this.#kolejkaIkon.then(() => this.#wyrownajIkony(itemId));
    this.#kolejkaIkon = praca.catch(() => {});
    return praca;
  }

  async #wyrownajIkony(itemId) {
    const trzeba = stanyEfektu(this.items.get(itemId)?.system ?? {}, STANY);
    const zbedne = [], zmiany = [], nowe = [];
    let wzrostZmeczenia = !!trzeba.zmeczenie;
    for (const e of this.effects) {
      if (e.getFlag(SYSTEM_ID, "efekt") !== itemId) continue;
      const id = [...e.statuses].find(s => s in STANY);
      const poziom = trzeba[id];
      if (!poziom) { zbedne.push(e.id); continue; }
      const stary = EleoraActor.poziomEfektu(e);
      if (id === "zmeczenie") wzrostZmeczenia = poziom > stary;
      if (poziom !== stary) zmiany.push({ _id: e.id, name: this.#nazwaStanu(id, poziom), flags: { [SYSTEM_ID]: { poziom } } });
      delete trzeba[id];
    }
    for (const [id, poziom] of Object.entries(trzeba)) {
      const efekt = await ActiveEffect.implementation.fromStatusEffect(id);
      efekt.updateSource({ name: this.#nazwaStanu(id, poziom), flags: { [SYSTEM_ID]: { poziom, efekt: itemId } } });
      nowe.push(efekt.toObject());
    }
    if (zbedne.length) await this.deleteEmbeddedDocuments("ActiveEffect", zbedne, { eleoraWyrownanie: true });
    if (zmiany.length) await this.updateEmbeddedDocuments("ActiveEffect", zmiany);
    if (nowe.length) await this.createEmbeddedDocuments("ActiveEffect", nowe);
    if (wzrostZmeczenia && this.stany.zmeczenie >= 5) await this.#omdlejZeZmeczenia();
  }

  /** Ikona stanu usunięta ręcznie: efekt czasowy też traci ten stan. Po kolei, bo ikony mogą zniknąć kilka naraz. */
  usunStanEfektu(itemId, id) {
    const praca = this.#kolejkaIkon.then(async () => {
      const item = this.items.get(itemId);
      if (item && stanyEfektu(item.system, STANY)[id]) await this.#zmienStanEfektu(item, id, 0);
    });
    this.#kolejkaIkon = praca.catch(() => {});
    return praca;
  }

  /** Ikony, których efektu czasowego już nie ma (np. ktoś stracił połączenie w trakcie usuwania). */
  async #usunOsieroconeIkony(id) {
    const ids = this.effects.filter(e => {
      const itemId = e.getFlag(SYSTEM_ID, "efekt");
      return itemId && e.statuses.has(id) && !this.items.has(itemId);
    }).map(e => e.id);
    if (ids.length) await this.deleteEmbeddedDocuments("ActiveEffect", ids, { eleoraWyrownanie: true });
  }

  /**
   * Zaskoczenie przed pierwszą turą („Jeśli postać nie wykonała jeszcze w tej walce żadnej Tury, jest traktowana,
   * jakby była Zaskoczona”). Ręcznie nałożonego Zaskoczenia nie dotyka.
   */
  async zaskoczPrzedTura() {
    // Odporność na Zaskoczenie (Litania Światła w Mroku): walka go nie nakłada.
    if (!this.maStan("zaskoczenie") && !odpornoscNaStan(this.system.atuty ?? [], "zaskoczenie")) await this.ustawStan("zaskoczenie", 1, { auto: true });
  }

  /** Zdejmij Zaskoczenie, jeśli nałożyła je walka (ręczne zostaje). */
  async zdejmijAutoZaskoczenie() {
    const ids = this.effects.filter(e => e.statuses.has("zaskoczenie") && e.getFlag(SYSTEM_ID, "auto")).map(e => e.id);
    if (ids.length) await this.deleteEmbeddedDocuments("ActiveEffect", ids);
  }

  /**
   * Zmień poziom stanu o `zmiana` (np. +1 z HUD, −1 prawym klikiem). Krwawienie: plus nakłada jedno nowe o takim
   * poziomie, minus odejmuje poziomy od tych, które skończą się najwcześniej.
   * `otrzymany`: stan przychodzi z zewnątrz (nie np. Podpalenie rosnące na koniec tury), więc liczą się atuty
   * `pierwszyStan`. Poziomy, które przepadły przez atut, też liczą się jako nałożone.
   * Stan otrzymany, na który postać ma odporność (efekt `odpornoscNaStan`), nie wchodzi; czat o tym pisze. `reczny`:
   * zmiana z HUD żetonu, decyzja MG, więc odporność jej nie zatrzymuje. `autor`: uuid świata tego, kto nałożył, `sila`:
   * Trudność Wyzwolenia (0: nieznana albo zwykła).
   * @returns {Promise<number|false>} nowy poziom; false, gdy Krwawienia nie da się już nałożyć
   */
  async zmienStan(id, zmiana, { otrzymany = true, autor = "", reczny = false, sila = 0 } = {}) {
    if (otrzymany && !reczny && zmiana > 0 && await this.odpornyNa(id)) return this.stany[id] ?? 0;
    // Pierwsze poziomy stanu w walce mogą przepaść (Zaszczytne Blizny); Krwawienie sprawdza nalozKrwawienie.
    if (otrzymany && id !== "krwawienie" && zmiana > 0) {
      zmiana = await this.#pominPierwszyStan(id, zmiana);
      if (!zmiana) return this.stany[id] ?? 0;
    }
    if (id !== "krwawienie" && zmiana > 0) {
      // Nowy stan nakłada się osobno, nawet gdy taki sam daje już efekt czasowy: zostaje, kiedy tamten minie.
      if (!STANY[id]) return 0;
      const efekt = this.efektStanu(id);
      await this.#ustawOsobny(id, Math.min(STANY[id].max, (efekt ? EleoraActor.poziomEfektu(efekt) : 0) + zmiana), { autor, ile: zmiana, sila });
      if (id === "zmeczenie" && this.stany.zmeczenie >= 5) await this.#omdlejZeZmeczenia();
      return this.stany[id] ?? 0;
    }
    if (id !== "krwawienie") return this.ustawStan(id, (this.stany[id] ?? 0) + zmiana);
    if (zmiana > 0) return await this.nalozKrwawienie({ poziom: zmiana, ...(reczny ? { reczny: true } : {}) }) ? this.stany[id] ?? 0 : false;
    for (let i = 0; i < -zmiana; i++) {
      const po = odejmijPoziom(this.krwawienia);
      if (!po) break;
      await this.zmienKrwawienie(po.id, { poziom: po.poziom });
    }
    return this.stany[id] ?? 0;
  }

  /** Krwawienia nakładają się po kolei: szybki dwuklik nie ominie limitu. */
  #kolejkaKrwawien = Promise.resolve();

  /**
   * Nałóż jedno Krwawienie (domyślnie poziom 1 na 3 tury). Czwarte się nie nakłada. Pierwsze poziomy w walce mogą
   * przepaść przez atut (`pierwszyStan`), chyba że `bezAtutow`.
   * @returns {Promise<boolean>} czy nałożono (przepadłe przez atut też się liczą)
   */
  nalozKrwawienie(dane = {}) {
    const praca = this.#kolejkaKrwawien.then(() => this.#nalozKrwawienie(dane));
    this.#kolejkaKrwawien = praca.catch(() => {});
    return praca;
  }

  async #nalozKrwawienie(dane) {
    // Odporność na Krwawienie (Maść ze Śluzu Salamandry, Litania Gładzącego Rany): Krwawienie nie wchodzi, ale liczy się
    // jak nałożone (przycisk nie zostaje). Ręcznie z HUD żetonu wchodzi.
    if (!dane.bezAtutow && !dane.reczny && await this.odpornyNa("krwawienie")) return true;
    if (!dane.bezAtutow) {
      const poziom = await this.#pominPierwszyStan("krwawienie", daneKrwawienia(dane).poziom);
      if (!poziom) return true;
      dane = { ...dane, poziom };
    }
    // `podnosi` (Rozszarpanie wilka): rośnie Krwawienie, które postać już ma; przy 3 poziomach nic się nie zmienia.
    const podniesienie = dane.podnosi ? podniesienieKrwawienia(this.krwawienia, daneKrwawienia(dane).poziom) : null;
    if (podniesienie?.pelne) return true;
    if (podniesienie) {
      await this.zmienKrwawienie(podniesienie.id, { poziom: podniesienie.poziom });
      return true;
    }
    if (!moznaNalozyc(this.krwawienia)) {
      await naCzat(game.i18n.format("EL.Krwawienie.zaDuzo", { nazwa: foundry.utils.escapeHTML(this.name) }), { aktor: this });
      return false;
    }
    const { poziom, tury } = daneKrwawienia(dane);
    const efekt = await ActiveEffect.implementation.fromStatusEffect("krwawienie");
    efekt.updateSource({ name: this.#nazwaStanu("krwawienie", poziom), flags: { [SYSTEM_ID]: { poziom, tury } } });
    await ActiveEffect.implementation.create(efekt, { parent: this });
    return true;
  }

  /** Zmień poziom albo czas jednego Krwawienia. Zejście do zera je kończy. */
  async zmienKrwawienie(id, zmiany) {
    const jest = this.krwawienia.find(k => k.id === id);
    if (!jest) return;
    const nowe = { poziom: jest.poziom, tury: jest.tury, ...zmiany };
    if (nowe.poziom < 1 || nowe.tury < 1) return this.deleteEmbeddedDocuments("ActiveEffect", [id]);
    const { poziom, tury } = daneKrwawienia(nowe);
    return this.updateEmbeddedDocuments("ActiveEffect", [{ _id: id, name: this.#nazwaStanu("krwawienie", poziom), flags: { [SYSTEM_ID]: { poziom, tury } } }]);
  }

  #nazwaStanu(id, poziom) {
    const nazwa = game.i18n.localize(`EL.Stan.${id}.nazwa`);
    return STANY[id].max > 1 ? `${nazwa} (${poziom})` : nazwa;
  }

  /**
   * HUD tokena: lewy klik podnosi poziom stanu, prawy obniża (dla stanów z poziomami).
   * Stany bez poziomów przełączają się normalnie.
   */
  async toggleStatusEffect(statusId, { active, overlay = false } = {}) {
    const def = STANY[statusId];
    if (!def) return super.toggleStatusEffect(statusId, { active, overlay });
    if (def.max > 1) return this.zmienStan(statusId, overlay ? -1 : 1, { reczny: true });
    await this.#usunOsieroconeIkony(statusId);
    const jest = this.maStan(statusId);
    const cel = active ?? !jest;
    if (cel === jest) return;
    return this.ustawStan(statusId, cel ? 1 : 0);
  }

  /* ---------- Zdrowie ---------- */

  /**
   * Zmiana paska Zdrowia z tokena: ubytek idzie do Obrażeń Fizycznych, przyrost leczy (najpierw Fizyczne),
   * jak w karcie Roll20.
   */
  async modifyTokenAttribute(attribute, value, isDelta = false, isBar = true) {
    if (attribute !== "zdrowie") return super.modifyTokenAttribute(attribute, value, isDelta, isBar);
    const z = this.system.zdrowie;
    const zmiana = isDelta ? value : value - z.value;
    if (!zmiana) return this;
    if (zmiana < 0) return this.update({ "system.zdrowie.fizyczne": z.fizyczne - zmiana });
    const w = wylecz(z, zmiana);
    return this.update({ "system.zdrowie.fizyczne": w.fizyczne, "system.zdrowie.obuchowe": w.obuchowe });
  }

  /**
   * Zadaj obrażenia (lista z rules/obrazenia.policzObrazenia). Fizyczne/Obuchowe → liczniki, Zatrucie → tor,
   * Podpalenie → poziom stanu, Krwawienie → jedno nowe o takim poziomie. Zatrucie ponad limit zamienia się w Fizyczne.
   * Przy Zdrowiu ≤ 0 nakłada Nieprzytomność, a jeśli były Fizyczne, postać zaczyna umierać (rules/rany.mjs).
   * @param {{typDocelowy:string, wynik:number}[]} obrazenia
   * @param {{stany?:string[], zrodlo?:string, miejsce?:number, wiez?:boolean}} [opcje]  dodatkowe stany (np. z broni),
   *        miejsce = wynik k6 trafionej części ciała z karty ataku (do tabeli ran); `wiez: false`: obrażenia z samej
   *        więzi, bez przycisków dla drugiej strony (inaczej więź odbijałaby się bez końca)
   * @returns {Promise<object>} zapis zmian do cofnięcia z czatu (rules/cofanie.mjs → zapisZmian): różnice pul, dodane
   *          stany i Krwawienia, czy zaczęła się Nieprzytomność, umieranie albo śmierć
   */
  async zadajObrazenia(obrazenia, { stany = [], zrodlo = "", miejsce = null, wiez = true } = {}) {
    const przed = this.migawka();
    const z = this.system.zdrowie;
    obrazenia = rozdzielZatrucie(obrazenia, this.system.zatrucie);
    const w = zastosujObrazenia({ fizyczne: z.fizyczne, obuchowe: z.obuchowe, zatrucie: this.system.zatrucie.wartosc }, obrazenia);
    await this.update({
      "system.zdrowie.fizyczne": w.fizyczne,
      "system.zdrowie.obuchowe": w.obuchowe,
      "system.zatrucie.wartosc": w.zatrucie
    });
    for (const [id, ile] of Object.entries(w.stany)) await this.zmienStan(id, ile);
    for (const id of stany) await this.zmienStan(id, 1);

    const opis = obrazenia.filter(o => o.wynik > 0)
      .map(o => `${o.wynik} ${game.i18n.localize(`EL.Obrazenia.${o.typDocelowy}`)}${o.nadmiarZatrucia ? ` (${game.i18n.localize("EL.Zatrucie.nadmiar")})` : ""}`).join(", ");
    let tekst = game.i18n.format("EL.Czat.otrzymal", { nazwa: this.name, opis: opis || "0" });
    if (zrodlo) tekst += ` (${zrodlo})`;
    const zdrowie = this.system.zdrowie.value;
    // Osobno od Nieprzytomności z efektu czasowego, żeby postać nie ocknęła się, gdy efekt minie.
    if (zdrowie <= 0 && !this.efektStanu("nieprzytomnosc")) {
      const byla = this.maStan("nieprzytomnosc");
      await this.#ustawOsobny("nieprzytomnosc", 1);
      if (!byla) tekst += `<br><strong>${game.i18n.format("EL.Czat.tracePrzytomnosc", { nazwa: this.name })}</strong>`;
    }
    // Same Obuchowe: tylko utrata przytomności. Fizyczne przy Zdrowiu ≤ 0: krwawienie i umieranie.
    if (zdrowie <= 0 && byloFizyczne(obrazenia)) {
      const komunikat = await this.#umieraj(zdrowie, miejsce);
      if (komunikat) tekst += `<br><strong>${komunikat}</strong>`;
    }
    // Więź Empatyczna: druga strona dostaje w czacie przycisk 1 obrażenia Ogłuszającego (walka/towarzysze.mjs).
    const partnerzy = wiez && obrazenia.some(o => o.wynik > 0) ? partnerzyWiezi(this, game.actors) : [];
    await naCzat(tekst, { aktor: this, flagi: partnerzy.length ? { wiez: { od: this.uuid, partnerzy } } : {} });
    return zapisZmian(przed, this.migawka());
  }

  /* ---------- Zapis zmian i cofanie (rules/cofanie.mjs) ---------- */

  /**
   * Migawka tego, co mogą zmienić przyciski z czatu: Zdrowie maksymalne, pule, stany nałożone osobno, Zmęczenie,
   * Krwawienia, efekty czasowe, umieranie (z jego Krwawieniem), śmierć i pamięć walki. Same dane, bez dokumentów.
   */
  migawka() {
    const z = this.system.zdrowie ?? {};
    const osobne = {}, osobneZrodla = {};
    for (const id of Object.keys(STANY)) {
      if (id === "krwawienie") continue;
      const efekt = this.efektStanu(id);
      if (!efekt) continue;
      osobne[id] = EleoraActor.poziomEfektu(efekt);
      const zrodla = this.#zrodlaOsobnego(efekt);
      if (zrodla.length) osobneZrodla[id] = zrodla.map(({ sprawca, ile, sila }) => ({ sprawca, ile, sila }));
    }
    const efekty = {};
    for (const i of this.items) if (i.type === "efekt") efekty[i.id] = i.toObject();
    const pamiec = this.getFlag(SYSTEM_ID, "pamiec");
    return {
      max: z.max ?? 0,
      fizyczne: z.fizyczne ?? 0, obuchowe: z.obuchowe ?? 0, zatrucie: this.system.zatrucie?.wartosc ?? 0, magia: z.magia ?? 0,
      osobne, osobneZrodla, zmeczenie: this.stany.zmeczenie ?? 0, krwawienia: this.krwawienia.map(k => k.id),
      krwawieniaDane: Object.fromEntries(this.krwawienia.map(k => [k.id, { poziom: k.poziom, tury: k.tury }])), efekty,
      umierajacy: !!this.umierajacy, krwawienieUmierania: this.umierajacy?.krwawienie ?? null,
      martwy: !!this.statuses?.has("martwy"),
      pamiec: pamiec === undefined || pamiec === null ? null : String(pamiec),
      koncentracjaMod: this.system.magia?.koncentracjaMod ?? 0
    };
  }

  /**
   * Wykonaj `fn` i zwróć zapis zmian tej postaci (rules/cofanie.mjs → zapisZmian) razem z wynikiem `fn`.
   * `zdjecie`: `fn` może zdejmować stany, więc zapis pamięta też, co zdjęto (cofnięcie przywraca).
   * @returns {Promise<{zmiany: object, wynik: any}>}
   */
  async zapiszZmiany(fn, { zdjecie = false } = {}) {
    const przed = this.migawka();
    const wynik = await fn();
    return { zmiany: zapisZmian(przed, this.migawka(), { zdjecie }), wynik };
  }

  /**
   * Cofnij zapis zmian z przycisku czatu: pule o tyle, ile zmieniło kliknięcie, stany i Krwawienia dodane kliknięciem,
   * efekty czasowe (zastąpiony wraca, jeśli zastępca jeszcze był), Celowanie o tyle poziomów, ile dodało kliknięcie.
   * Nieprzytomność i umieranie po cofnięciu zgadzają się ze Zdrowiem. Pamięć walki wraca tylko wtedy, gdy od kliknięcia
   * nikt jej nie zmienił. Rzutu na tabelę ran nie cofa. Każdy krok idzie osobno: błąd jednego nie zatrzymuje reszty.
   * @returns {Promise<{o: object, opis: object, bledy: string[]}>} plan cofnięcia (rules/cofanie.mjs → odwrocenie), opis
   *          tego, co naprawdę cofnięto (opisCofniecia), i kroki, które się nie udały
   */
  async cofnijZmiany(zapis) {
    const obecna = this.migawka();
    const o = odwrocenie(zapis, obecna);
    const bledy = [];
    const krok = async (nazwa, fn) => {
      try { await fn(); } catch (err) { console.error(`${SYSTEM_ID} | cofanie: ${nazwa}`, err); bledy.push(nazwa); }
    };
    const pola = { fizyczne: "system.zdrowie.fizyczne", obuchowe: "system.zdrowie.obuchowe", zatrucie: "system.zatrucie.wartosc", magia: "system.zdrowie.magia" };
    const zmiany = {};
    for (const [k, v] of Object.entries(o.pule)) if (pola[k]) zmiany[pola[k]] = v;
    let celowanie = 0;
    if (zapis.celowanie) {
      const c = cofnijCelowanie(this.system.walka?.cele ?? [], zapis.celowanie.cel, zapis.celowanie.ile);
      if (c.cofniete) { zmiany["system.walka.cele"] = c.lista; celowanie = c.cofniete; }
    }
    if (o.pamiec?.wartosc) zmiany[`flags.${SYSTEM_ID}.pamiec`] = o.pamiec.wartosc;
    if ("koncentracjaMod" in o && this.system.magia) zmiany["system.magia.koncentracjaMod"] = o.koncentracjaMod;
    // Umieranie znika przed Zdrowiem i Krwawieniami: inaczej hooki uznają postać za uleczoną albo zatamowaną
    // (tales-of-eleora.mjs) i zdejmują Krwawienia z broni oraz rzucają na tabelę ran.
    if (o.zdejmijUmieranie) await krok("umieranie", () => this.unsetFlag(SYSTEM_ID, "umierajacy"));
    if (Object.keys(zmiany).length) await krok("pule", () => this.update(zmiany));
    if (o.pamiec && !o.pamiec.wartosc) await krok("pamiec", () => this.unsetFlag(SYSTEM_ID, "pamiec"));
    for (const [id, p] of Object.entries(o.stany)) {
      const efekt = this.efektStanu(id);
      if ((efekt ? EleoraActor.poziomEfektu(efekt) : 0) !== p) await krok("stany", () => this.#ustawOsobny(id, p));
    }
    // Kto nałożył stan i jaka jest Trudność Wyzwolenia: jak przed kliknięciem.
    for (const [id, zrodla] of Object.entries(o.zrodla)) {
      const efekt = this.efektStanu(id);
      if (efekt) await krok("stany", () => this.#ustawOsobny(id, EleoraActor.poziomEfektu(efekt), { zrodla }));
    }
    const iluzje = Object.entries(o.iluzje).filter(([id]) => this.items.has(id))
      .map(([id, t]) => ({ _id: id, name: nazwaIluzji(this.items.get(id).name, t), [`flags.${SYSTEM_ID}.trudnoscIluzji`]: t }));
    if (iluzje.length) await krok("efekty", () => this.updateEmbeddedDocuments("Item", iluzje));
    if (o.zdejmijNieprzytomnosc) await krok("nieprzytomnosc", () => this.#ustawOsobny("nieprzytomnosc", 0));
    const krwawienia = o.usunKrwawienia.filter(id => this.effects.has(id));
    if (krwawienia.length) await krok("krwawienie", () => this.deleteEmbeddedDocuments("ActiveEffect", krwawienia));
    if (o.usunEfekty.length) await krok("efekty", () => this.deleteEmbeddedDocuments("Item", o.usunEfekty));
    if (o.przywrocEfekty.length) await krok("efekty", () => this.createEmbeddedDocuments("Item", o.przywrocEfekty, { keepId: true }));
    // Zdjęte kliknięciem (efekt z polem „zdejmij”): efekty dostają stany sprzed kliknięcia, Krwawienia wracają.
    const zmienEfekty = o.zmienEfekty.filter(e => this.items.has(e.id)).map(e => ({ _id: e.id, "system.stany": e.stany }));
    if (zmienEfekty.length) await krok("efekty", () => this.updateEmbeddedDocuments("Item", zmienEfekty));
    for (const k of o.przywrocKrwawienia) {
      await krok("krwawienie", () => (k.id && this.effects.has(k.id) ? this.zmienKrwawienie(k.id, { poziom: k.poziom, tury: k.tury })
        : this.nalozKrwawienie({ poziom: k.poziom, tury: k.tury, bezAtutow: true })));
    }
    if (o.zdejmijMartwy) await krok("martwy", () => this.toggleStatusEffect("martwy", { active: false }));
    return { o, opis: opisCofniecia(o, obecna, zapis, { celowanie }), bledy };
  }

  /* ---------- Umieranie i tabela ran ---------- */

  /** Dane umierania (flaga): {miejsce, najnizsze} albo null. */
  get umierajacy() {
    return this.getFlag(SYSTEM_ID, "umierajacy") ?? null;
  }

  /**
   * Postać spada do 0 Zdrowia od Fizycznych: krwawi, dopóki ktoś jej nie opatrzy albo nie uleczy
   * (czas Krwawień umierającego stoi). Kolejne obrażenia tylko zapisują najniższe Zdrowie.
   * Z wyłączoną tabelą ran (wariant dla początkujących) postać od razu ginie.
   * @returns {Promise<string>} komunikat do czatu (pusty, gdy postać już umierała)
   */
  async #umieraj(zdrowie, miejsce) {
    const um = this.umierajacy;
    if (um) {
      await this.setFlag(SYSTEM_ID, "umierajacy", { ...um, najnizsze: najnizszeZdrowie(um.najnizsze, zdrowie), miejsce: um.miejsce ?? miejsce });
      return "";
    }
    if (!game.settings.get(SYSTEM_ID, "tabelaRan")) {
      await this.toggleStatusEffect("martwy", { active: true, overlay: true });
      return game.i18n.format("EL.Rana.umieraBezTabeli", { nazwa: this.name });
    }
    await this.setFlag(SYSTEM_ID, "umierajacy", { miejsce: miejsce ?? null, najnizsze: zdrowie });
    // Krwawienie umierającego to nie otrzymany stan: atuty go nie zatrzymają. Jego id zostaje przy umieraniu, żeby
    // cofnięcie z czatu (rules/cofanie.mjs) zdjęło je razem z umieraniem.
    if (!this.maStan("krwawienie")) {
      const byly = new Set(this.krwawienia.map(k => k.id));
      await this.nalozKrwawienie({ poziom: 1, bezAtutow: true });
      const nowe = this.krwawienia.find(k => !byly.has(k.id));
      if (nowe) await this.setFlag(SYSTEM_ID, "umierajacy", { ...this.umierajacy, krwawienie: nowe.id });
    }
    return game.i18n.format("EL.Rana.umiera", { nazwa: this.name, trudnosc: trudnoscTamowania(this.krwawienia) });
  }

  /**
   * Tabela ran: po zatamowaniu Krwawienia albo uleczeniu umierającej postaci (albo ręcznie przez MG).
   * Część ciała z karty ataku, inaczej nowy rzut k6; wiersz z najniższego Zdrowia w czasie umierania.
   */
  async sprawdzRane() {
    const um = this.umierajacy ?? {};
    const najnizsze = najnizszeZdrowie(um.najnizsze, this.system.zdrowie.value);
    if (this.umierajacy) await this.unsetFlag(SYSTEM_ID, "umierajacy");
    return utworzKarteRany(this, { miejsce: um.miejsce, najnizsze });
  }

  /* ---------- Ekonomia akcji (śledzi, nie blokuje) ---------- */

  /** Zmiana danych za koszt działania: „akcja” −1 Akcja, „reakcja” −1 Reakcja, „darmowa” nic (śledzi, nie blokuje). */
  #zuzycie(koszt) {
    if (koszt === "akcja") return { "system.akcje.wartosc": this.system.akcje.wartosc - 1 };
    if (koszt === "reakcja") return { "system.reakcje.wartosc": this.system.reakcje.wartosc - 1 };
    return {};
  }

  async uzyjAkcji(ile = 1) {
    return this.update({ "system.akcje.wartosc": this.system.akcje.wartosc - ile });
  }

  /** `wyzwolenie`: reakcja Wyzwolenia, którą postać z Paraliżem może wykonać mimo licznika 0, więc niczego nie zużywa. */
  async uzyjReakcji(ile = 1, { wyzwolenie = false } = {}) {
    if (wyzwolenie && this.maStan("paraliz")) return this;
    return this.update({ "system.reakcje.wartosc": this.system.reakcje.wartosc - ile });
  }

  /**
   * Nowa tura: 2 Akcje (Oszołomienie: 1) + 1 Reakcja, przy Paraliżu nic (z wpisem w czacie); Zasłona przestaje działać.
   * Bestie mają własne limity z Bestiariusza (system.akcje.max / reakcje.max).
   */
  async nowaTura({ komunikat = true, limitAkcji = Infinity, limitReakcji = Infinity } = {}) {
    const paraliz = this.maStan("paraliz");
    const { akcje, reakcje } = pulaTury({ akcje: this.system.akcje.max, reakcje: this.system.reakcje.max, limitAkcji, limitReakcji,
      oszolomienie: this.maStan("oszolomienie"), paraliz });
    await this.update({
      "system.akcje.wartosc": akcje,
      "system.reakcje.wartosc": reakcje,
      "system.zaslona.ile": 0,
      "system.zaslona.przeciw": "",
      "system.zaslona.bezPremii": false,
      "system.walka.poteznyAtak": 0,
      "system.walka.zamach": false,
      "system.walka.unieruchomienie": false,
      "system.walka.brudnaSztuczka": "",
      ...(this.system.magia ? { "system.magia.gestyGotowe": false } : {})
    }, { eleoraNowaTura: true });
    if (paraliz) await naCzat(game.i18n.format("EL.Czat.paralizTura", { nazwa: foundry.utils.escapeHTML(this.name) }), { aktor: this });
    else if (komunikat) await naCzat(game.i18n.format("EL.Czat.nowaTura", { nazwa: this.name, akcje }), { aktor: this });
  }

  /**
   * Reakcja Magiczne Gesty (Mag, poziom 1): następna Inkantacja nie zmniejsza Koncentracji. Zużywa Reakcję.
   * Drugie kliknięcie przed Inkantacją cofa reakcję (śledzi, nie blokuje).
   */
  async magiczneGesty() {
    const gotowe = !this.system.magia.gestyGotowe;
    await this.update({
      "system.magia.gestyGotowe": gotowe,
      "system.reakcje.wartosc": this.system.reakcje.wartosc + (gotowe ? -1 : 1)
    });
    await naCzat(game.i18n.format(gotowe ? "EL.Magia.gestyCzat" : "EL.Magia.gestyCofniete", { nazwa: this.name }), { aktor: this });
  }

  /** Przygotowanie: zamienia Akcję na Reakcję; `akcja: false` (darmowe Przygotowanie z Litanii) tylko dodaje Reakcję. */
  async przygotowanie({ akcja = true } = {}) {
    await this.update({
      ...(akcja ? { "system.akcje.wartosc": this.system.akcje.wartosc - 1 } : {}),
      "system.reakcje.wartosc": this.system.reakcje.wartosc + 1
    });
    await naCzat(game.i18n.format(akcja ? "EL.Czat.przygotowanie" : "EL.Czat.przygotowanieDarmowe", { nazwa: this.name }), { aktor: this });
    await this.zapiszZdarzenia(["przygotowanie"]);
  }

  /* ---------- Celowanie (lista celów, rules/celowanie.mjs) ---------- */

  /**
   * Cele Celowania z zaznaczonych żetonów: brak → „dowolny cel”, najwyżej `maks` → wszystkie, więcej → okno wyboru
   * (zwykle jedna akcja Celowania = jeden przeciwnik; Podzielność Uwagi: dwóch). null = anulowano.
   * Wybór ponad `maks` tylko ostrzega i bierze pierwszych `maks` (śledzi, nie blokuje).
   * @returns {Promise<object[]|null>}
   */
  async wybierzCeleCelowania(maks = 1) {
    const zetony = [...game.user.targets].filter(t => t.actor && t.actor !== this);
    const cel = t => ({ token: t.document.uuid, aktor: t.actor.uuid, nazwa: t.name, img: t.document.texture.src });
    if (!zetony.length) return [{ token: "", aktor: "", nazwa: "", img: "" }];
    if (zetony.length <= maks) return zetony.map(cel);
    const e = foundry.utils.escapeHTML;
    const jeden = maks === 1;
    const pola = jeden
      ? `<select name="cel">${zetony.map((t, i) => `<option value="${i}">${e(t.name)}</option>`).join("")}</select>`
      : zetony.map((t, i) => `<label><input type="checkbox" name="cel${i}"${i < maks ? " checked" : ""}> ${e(t.name)}</label>`).join("<br>");
    const opis = jeden ? game.i18n.localize("EL.Celowanie.wybierzCelOpis") : game.i18n.format("EL.Celowanie.wybierzCeleOpis", { ile: maks });
    const wybrane = await foundry.applications.api.DialogV2.prompt(oknoDialogu({
      window: { title: game.i18n.localize("EL.Celowanie.wybierzCel") },
      content: `<p>${opis}</p>${pola}`,
      ok: { label: game.i18n.localize("EL.Celowanie.celuj"), callback: (ev, przycisk) => jeden ? [Number(przycisk.form.elements.cel.value)]
        : zetony.map((_, i) => i).filter(i => przycisk.form.elements[`cel${i}`].checked) },
      rejectClose: false
    }));
    if (!wybrane?.length) return null;
    if (wybrane.length > maks) ui.notifications.warn(game.i18n.format("EL.Celowanie.zaDuzoCelow", { ile: maks }));
    return wybrane.slice(0, maks).map(i => cel(zetony[i]));
  }

  /** Jeden cel Celowania (Precyzja): jak wybierzCeleCelowania(1). null = anulowano. */
  async wybierzCelCelowania() {
    return (await this.wybierzCeleCelowania(1))?.[0] ?? null;
  }

  /** Nazwa celu do komunikatów („dowolny cel” dla wpisu bez żetonu). */
  static nazwaCelu(cel) {
    return cel.nazwa || game.i18n.localize("EL.Celowanie.dowolnyCel");
  }

  /**
   * Celowanie: Akcja, +1 kość do ataku na wybranego przeciwnika (najwyżej limitCelowania, zwykle 3).
   * `oznaczenie`: Oznaczenie Strzelca (akcja Celowania, po ataku zostaje 1).
   * `koszt`: co zużywa (Łowca robi Oznaczenie w ramach reakcji).
   * Wieczna Precyzja (atut): przy założonej broni z Precyzją Celowanie daje też +1 przebicia Pancerza jak Precyzja.
   * `ile`: ile znaczników naraz (Widzę twój słaby punkt!: 3). Zwraca true, gdy wybrano cel.
   * Zwykła akcja Celowania (`ile` 1) z efektem `celowanie: drugiCel` kładzie znacznik na dwóch przeciwnikach
   * (Podzielność Uwagi). `wszystkie`: samo Oznaczenie wszystkich wskazanych, bez znacznika Celowania (Widzę was).
   * Z efektem `celowanie: wieleOznaczen` nowe Oznaczenie nie zdejmuje poprzednich (Polowanie, Widzę was).
   */
  async celuj({ oznaczenie = false, koszt = "akcja", ile = 1, wszystkie = false } = {}) {
    const atuty = this.system.atuty ?? [];
    // Oznaczenie wszystkich wskazanych bez wskazanych żetonów nie ma kogo Oznaczyć: ostrzeżenie, bez kosztu.
    if (wszystkie && ![...game.user.targets].some(t => t.actor && t.actor !== this)) {
      ui.notifications.warn(game.i18n.localize("EL.Uwaga.brakWskazanychCelow"));
      return false;
    }
    const wybrane = await this.wybierzCeleCelowania(wszystkie ? Infinity : ile === 1 ? celeAkcjiCelowania(atuty) : 1);
    if (!wybrane) return false;
    const precyzja = !wszystkie && celowanieJakPrecyzja(atuty) && this.#maBronZPrecyzja() ? 1 : 0;
    const przed = this.system.walka.cele ?? [];
    const cele = dodajCelowanieWielu(przed, wybrane,
      { ile: wszystkie ? 0 : ile, oznaczenie: oznaczenie || wszystkie, precyzja, wieleOznaczen: wieleOznaczen(atuty), limit: this.limitCelowania });
    await this.update({ "system.walka.cele": cele, ...this.#zuzycie(koszt) });
    // Położone znaczniki Celowania w pamięci walki (Magiczne Celowanie: dwa znaczniki w turze).
    const polozone = wszystkie ? 0 : wybrane.reduce((a, c) => a + Math.max(0, (znajdzWpis(cele, c)?.poziom ?? 0) - (znajdzWpis(przed, c)?.poziom ?? 0)), 0);
    if (polozone) await this.zapiszZdarzenia(Array.from({ length: polozone }, () => ZDARZENIE_ZNACZNIKA));
    const zPoziomem = cel => game.i18n.format("EL.Czat.celZPoziomem", { cel: EleoraActor.nazwaCelu(cel), poziom: znajdzWpis(cele, cel).poziom });
    const opisCelu = cel => wszystkie ? EleoraActor.nazwaCelu(cel) : zPoziomem(cel);
    let tekst;
    if (wybrane.length === 1 && !wszystkie) {
      tekst = game.i18n.format(oznaczenie ? "EL.Czat.oznaczenie" : "EL.Czat.celowanie",
        { nazwa: this.name, cel: EleoraActor.nazwaCelu(wybrane[0]), poziom: znajdzWpis(cele, wybrane[0]).poziom });
    } else if (oznaczenie || wszystkie) {
      // Bez „wieleOznaczen” Oznaczony zostaje tylko ostatni cel: czat wymienia jako Oznaczone tylko te, które nimi są.
      const oznaczone = wybrane.filter(c => znajdzWpis(cele, c)?.oznaczenie);
      const reszta = wybrane.filter(c => !znajdzWpis(cele, c)?.oznaczenie);
      tekst = [oznaczone.length && game.i18n.format("EL.Czat.oznaczenieWiele", { nazwa: this.name, cele: oznaczone.map(opisCelu).join(", ") }),
        reszta.length && game.i18n.format("EL.Czat.celowanieWiele", { nazwa: this.name, cele: reszta.map(zPoziomem).join(", ") })]
        .filter(Boolean).join(" ");
    } else tekst = game.i18n.format("EL.Czat.celowanieWiele", { nazwa: this.name, cele: wybrane.map(opisCelu).join(", ") });
    if (precyzja) tekst += ` ${game.i18n.localize("EL.Czat.jakPrecyzja")}`;
    await naCzat(tekst, { aktor: this });
    return true;
  }

  /**
   * Celowanie +1 na przeciwniku z karty ataku, bez kosztu (Rozpoznanie Gruntu). `cel`: wpis celu z karty ataku.
   * @returns {Promise<number>} o ile poziomów urosło Celowanie (0 na limicie), do cofnięcia z czatu
   */
  async celowanieZTrafienia(cel) {
    const bylo = znajdzWpis(this.system.walka.cele, cel)?.poziom ?? 0;
    const cele = dodajCelowanie(this.system.walka.cele, cel, { limit: this.limitCelowania });
    const poziom = znajdzWpis(cele, cel).poziom;
    await this.update({ "system.walka.cele": cele });
    await naCzat(game.i18n.format("EL.Czat.celowanie", { nazwa: this.name, cel: EleoraActor.nazwaCelu(cel), poziom }), { aktor: this });
    return Math.max(0, poziom - bylo);
  }

  /**
   * Celowanie +1 na każdym z podanych przeciwników, bez kosztu (Mistrzowska Szermierka na początku walki, Zmysł Zabójcy
   * po nokaucie). `cele`: wpisy {token, aktor, nazwa, img}; `zrodlo`: nazwa zdolności do wiadomości w czacie.
   * @returns {Promise<boolean>} false bez celów
   */
  async celowanieNaWielu(cele, { zrodlo = "" } = {}) {
    if (!cele?.length) return false;
    const lista = dodajCelowanieWielu(this.system.walka.cele, cele, { limit: this.limitCelowania });
    await this.update({ "system.walka.cele": lista });
    const opis = cele.map(cel => game.i18n.format("EL.Czat.celZPoziomem", { cel: EleoraActor.nazwaCelu(cel), poziom: znajdzWpis(lista, cel).poziom }));
    await naCzat(foundry.utils.escapeHTML(game.i18n.format("EL.Czat.celowanieZeZdolnosci", { zrodlo, nazwa: this.name, cele: opis.join(", ") })), { aktor: this });
    return true;
  }

  /** Najwięcej Celowania na jednym przeciwniku (zwykle 3, atuty zmieniają: limit „celowanie”). */
  get limitCelowania() {
    return this.system.walka?.maxCelowania ?? MAX_CELOWANIA;
  }

  /** Czy postać ma założoną broń z reakcją Precyzja (opis reakcji broni). */
  #maBronZPrecyzja() {
    return this.items.some(i => i.type === "bron" && i.system.zalozona && /precyzj/i.test(i.system.reakcje ?? ""));
  }

  /**
   * Reakcja broni Precyzja (reakcja Celowania): na wybranym przeciwniku Celowanie +1 (najwyżej limitCelowania) i następny atak
   * na niego omija 1 punkt Pancerza więcej. Zużywa Reakcję. Liczba kości jest w ustawieniach postaci; kości ponad
   * pierwszą dolicza okno ataku. `koszt`: „darmowa” nie zużywa Reakcji (Kwiat, Kogucia Szarża).
   * Zwraca true, gdy wybrano cel.
   */
  async precyzja({ koszt = "reakcja" } = {}) {
    const cel = await this.wybierzCelCelowania();
    if (!cel) return false;
    const { celowanie, ponadLimit } = kosciPrecyzji(this.system.modDomyslne.precyzja);
    const cele = dodajCelowanie(this.system.walka.cele, cel, { ile: celowanie, precyzja: 1, limit: this.limitCelowania });
    const poziom = znajdzWpis(cele, cel).poziom;
    await this.update({ "system.walka.cele": cele, ...this.#zuzycie(koszt) });
    await naCzat(game.i18n.format(ponadLimit ? "EL.Czat.precyzjaKosci" : "EL.Czat.precyzja",
      { nazwa: this.name, cel: EleoraActor.nazwaCelu(cel), poziom, ile: ponadLimit }), { aktor: this });
    return true;
  }

  /** Dodaje przeciwnika na listę bez Celowania (przeciągnięcie aktora na kartę). */
  async dodajCel(cel) {
    // Wpis, który już jest, zostaje bez zmian (dodanie 0 poziomów).
    return this.update({ "system.walka.cele": dodajCelowanie(this.system.walka.cele, cel, { ile: 0, limit: this.limitCelowania }) });
  }

  /* ---------- Pamięć walki (rules/pamiec.mjs) ---------- */

  /** Id trwającej walki, w której bierze udział postać („” poza walką). */
  get idWalki() {
    return game.combats?.find(c => c.started && c.combatants.some(k => this.jestWalczacym(k)))?.id ?? "";
  }

  /**
   * Czy walczący (Combatant) to ta postać. Porównuje dane walczącego (żeton, scena, aktor), a nie `combatant.actor`:
   * ten tworzy na żądanie aktora żetonu niepołączonego, a nowy aktor od razu liczy swoją kartę. Odczyt idzie
   * z prepareDerivedData (pamięć walki), więc przez `combatant.actor` karty liczyłyby się nawzajem, a w złym
   * przypadku w kółko.
   */
  jestWalczacym(k) {
    const zeton = this.token;
    if (zeton) return k.tokenId === zeton.id && k.sceneId === zeton.parent?.id;
    if (k.actorId !== this.id) return false;
    // Żeton niepołączony ma własnego aktora, więc walczący z takim żetonem to nie ta postać.
    const jegoZeton = k.token;
    return !jegoZeton || !!jegoZeton.actorLink;
  }

  /** Pamięć tej walki (null poza walką). */
  get pamiec() {
    return pamiecWalki(odczytajPamiec(this.getFlag(SYSTEM_ID, "pamiec")), this.idWalki);
  }

  /** Zapisz pamięć walki w całości: jako tekst JSON, bo obiekt we fladze setFlag scaliłby ze starym. */
  async zapiszPamiec(pamiec) {
    if (pamiec) await this.setFlag(SYSTEM_ID, "pamiec", JSON.stringify(pamiec));
  }

  /**
   * Klucze tury i rundy walki z pamięci (do liczenia zdarzeń); puste poza walką. Nie metoda prywatna (#): Foundry woła
   * prepareDerivedData już w konstruktorze bazowym (żeton niepowiązany, ActorDelta.applyDelta), zanim klasa doda swoje
   * metody prywatne.
   */
  _kluczeZdarzen(pamiec) {
    const walka = pamiec ? game.combats.get(pamiec.walka) : null;
    // Własna tura: walczący w tej turze to ta postać.
    const wlasna = walka?.combatant && this.jestWalczacym(walka.combatant) ? kluczTury(walka) : null;
    return { tura: kluczTury(walka), runda: kluczRundy(walka), wlasna };
  }

  /**
   * Licznik własnych zdarzeń w tej turze i rundzie (rules/pamiec.mjs, ileZdarzen): funkcja (zdarzenie, okres) => liczba.
   * Poza walką zawsze 0.
   */
  licznikZdarzen() {
    const pamiec = this.pamiec;
    const klucze = this._kluczeZdarzen(pamiec);
    return (zdarzenie, okres) => ileZdarzen(pamiec, zdarzenie, okres, klucze);
  }

  /** Liczniki wszystkich zdarzeń tej tury ({zdarzenie: ile}); pusto poza walką (rules/pamiec.mjs → zdarzeniaOkresu). */
  zdarzeniaTury() {
    const pamiec = this.pamiec;
    return zdarzeniaOkresu(pamiec, "tura", this._kluczeZdarzen(pamiec));
  }

  /** Warunek pamięci (rules/pamiec.mjs → warunekPamieci) jako funkcja (warunek, przed) => tak/nie; poza walką nie. */
  warunekZdarzen() {
    const pamiec = this.pamiec;
    const klucze = this._kluczeZdarzen(pamiec);
    return (w, przed = []) => warunekPamieci(pamiec, klucze, w, przed);
  }

  /**
   * Pamięć walki do liczenia karty (data/actor.mjs): pamięć, klucze tury i rundy oraz metry przebyte w tej turze.
   * null poza walką albo przed wczytaniem walk.
   */
  stanPamieciWalki() {
    if (!game.combats) return null;
    const pamiec = this.pamiec;
    if (!pamiec) return null;
    return { pamiec, klucze: this._kluczeZdarzen(pamiec), metry: this.metryWTurze };
  }

  /**
   * Metry przebyte w tej turze: droga żetonu z historii ruchu Foundry (Foundry czyści ją na początku każdej tury
   * w walce). Żeton postaci na bieżącej scenie; 0, gdy go nie ma. Droga jest w jednostkach sceny, więc przeliczamy ją
   * na metry (scena w stopach: 1 pole = 1 m, rules/polozenie.mjs → metryZJednostekSceny).
   */
  get metryWTurze() {
    const t = this.token ?? this.getActiveTokens(false, true)[0];
    const historia = t?.movementHistory;
    if (!historia?.length) return 0;
    try {
      const siatka = t.parent?.grid ?? {};
      const metry = metryZJednostekSceny(Number(t.measureMovementPath(historia).distance) || 0, siatka.distance, siatka.units);
      return Math.round(metry * 10) / 10;
    } catch { return 0; }
  }

  /**
   * Czy postać zapisuje własne zdarzenia w pamięci walki (rules/pamiec.mjs → potrzebujePamieci; też z efektów dla
   * towarzysza z warunkiem, Wyczucie Sterowania). Zwierzęcy Towarzysz także
   * wtedy, gdy właściciel ma skrypt z warunkiem z jego pamięci (Lot śmierci, Skrycie: rules/zaskoczenie.mjs).
   */
  get zapisujeZdarzenia() {
    if (potrzebujePamieci([...(this.system.atuty ?? []), ...(this.system.atutyTowarzysza ?? [])], this.system.skrypty ?? [])) return true;
    if (this.type !== "bestia" || !game.actors) return false;
    return wlascicieleTowarzysza(uuidSwiata(aktorSwiata(this, game.actors)), game.actors.contents)
      .some(w => pamiecTowarzysza(w.system?.skrypty ?? []));
  }

  /**
   * Zapisz własne zdarzenia w pamięci walki (np. „okrzyk”, „unik”); poza walką i u postaci, która z nich nie korzysta,
   * nic. „Jesteś traktowany tak, jakbyś wykonał Przygotowanie” (Potrzask, Rozbrajacz…): po zdarzeniu pamięć dostaje też
   * Przygotowanie, z wpisem w czacie. `wszystkie`: zapis bez sprawdzania, czy postać korzysta (trafienia dla Przynęty).
   * `zmiany`: inne zmiany postaci (np. koszt ataku) zapisane jednym update razem z pamięcią; zapisują się też wtedy,
   * gdy pamięci nie ma czego zapisać. `ostatnie`: zapamiętane wartości w tym samym zapisie (rules/pamiec.mjs →
   * ustawWPamieci: ostatnie Wezwanie, cele Intencji, Iluzje).
   */
  async zapiszZdarzenia(zdarzenia, { wszystkie = false, zmiany = null, ostatnie = null } = {}) {
    const pamiec = this.pamiec;
    const coZapisac = zdarzenia?.length || Object.keys(ostatnie ?? {}).length;
    if (!pamiec || !coZapisac || !(wszystkie || this.zapisujeZdarzenia)) {
      if (zmiany) await this.update(zmiany);
      return;
    }
    const klucze = this._kluczeZdarzen(pamiec);
    // Nadpobudliwość: ostatnie działanie postaci (rules/zdarzenia-akcji.mjs → kluczDzialania).
    const dzialanie = (this.system.skrypty ?? []).some(s => s.skrypt === "nadpobudliwosc") ? kluczDzialania(zdarzenia ?? []) : null;
    // Zdarzenia pochodne (config.ZDARZENIA_POCHODNE): Przygotowanie po Analizie (Ofensywna Analiza).
    const wszystkieZdarzenia = [...(zdarzenia ?? []), ...zdarzeniaPochodne(zdarzenia ?? [], pamiec, klucze)];
    let nowa = ustawWPamieci(zapiszZdarzenia(pamiec, wszystkieZdarzenia, klucze), { ...(ostatnie ?? {}), ...(dzialanie ? { dzialanie } : {}) });
    // Poziomy archetypów (typ zapisuje archetyp i poziom): skrypty „jak Przygotowanie” od poziomu (Szkolenie Bojowe).
    const poziomy = {};
    for (const t of this.items) if (t.type === "typ" && t.system.archetyp) poziomy[t.system.archetyp] = Math.max(poziomy[t.system.archetyp] ?? 0, Number(t.system.poziom) || 0);
    const jak = przygotowaniaZeSkryptow(this.system.skrypty ?? [], wszystkieZdarzenia, nowa, klucze, poziomy);
    if (jak.length) nowa = zapiszZdarzenia(nowa, ["przygotowanie", ...zdarzeniaPochodne(["przygotowanie"], nowa, klucze)], klucze);
    // Pamięć jako tekst JSON, tak jak w zapiszPamiec.
    if (zmiany) await this.update({ ...zmiany, [`flags.${SYSTEM_ID}.pamiec`]: JSON.stringify(nowa) });
    else await this.zapiszPamiec(nowa);
    if (jak.length) {
      await naCzat(game.i18n.format("EL.Pamiec.jakPrzygotowanie", { nazwa: this.name, zrodlo: jak.map(x => x.zrodlo).join(", ") }), { aktor: this });
    }
  }

  /** Koniec walki: pamięć znika. */
  async wyczyscPamiec() {
    if (this.getFlag(SYSTEM_ID, "pamiec")) await this.unsetFlag(SYSTEM_ID, "pamiec");
  }

  /**
   * Co chroni postać przed stanem: nazwy efektów `odpornoscNaStan` i stanów z polem `odpornosc` (Szał przed Przerażeniem).
   * null: nic.
   */
  zrodlaOdpornosci(id) {
    const zEfektow = odpornoscNaStan(this.system.atuty ?? [], id);
    const zeStanow = stanyOdporne(this.stany, id).map(s => game.i18n.localize(`EL.Stan.${s}.nazwa`));
    return zEfektow || zeStanow.length ? [...(zEfektow ?? []), ...zeStanow] : null;
  }

  /**
   * Efekt `pierwszyStan` (Zaszczytne Blizny): pierwsze poziomy stanu w walce przepadają, z wpisem na czacie.
   * @returns {Promise<number>} ile poziomów nałożyć
   */
  /**
   * Czy postać jest odporna na stan (zrodlaOdpornosci). Gdy tak, czat pisze, że stan nie
   * wszedł i dlaczego.
   */
  async odpornyNa(id) {
    const zrodla = this.zrodlaOdpornosci(id);
    if (!zrodla) return false;
    const e = foundry.utils.escapeHTML;
    await naCzat(game.i18n.format("EL.OdpornoscNaStan.czat", { nazwa: e(this.name), stan: game.i18n.localize(`EL.Stan.${id}.nazwa`),
      zrodlo: e(zrodla.join(", ") || game.i18n.localize("EL.OdpornoscNaStan.efekt")) }), { aktor: this });
    return true;
  }


  async #pominPierwszyStan(id, poziom) {
    const w = pierwszyStan(this.system.atuty ?? [], this.pamiec, id, poziom);
    if (!w.zignorowane) return poziom;
    await this.zapiszPamiec(w.pamiec);
    const e = foundry.utils.escapeHTML;
    await naCzat(game.i18n.format("EL.Pamiec.pierwszyStan", {
      nazwa: e(this.name), ile: w.zignorowane, stan: game.i18n.localize(`EL.Stan.${id}.nazwa`), zrodlo: e(w.zrodlo)
    }), { aktor: this });
    return w.poziom;
  }

  /** Czyści listę celów (koniec walki, reset). */
  async wyczyscCele() {
    if (this.system.walka?.cele?.length) await this.update({ "system.walka.cele": [] });
  }

  /**
   * Reakcja broni Potężny Atak: następny atak w tej turze +połowa Siły (w górę) obrażeń. Zużywa Reakcję,
   * a z `koszt: "darmowa"` nic (Miecznik).
   */
  async poteznyAtak({ koszt = "reakcja" } = {}) {
    const premia = Math.ceil((this.system.atrybuty.sila?.pula ?? 0) / 2);
    await this.update({ "system.walka.poteznyAtak": premia, ...this.#zuzycie(koszt) });
    await naCzat(game.i18n.format("EL.Czat.poteznyAtak", { nazwa: this.name, premia }), { aktor: this });
    // Klucznik w ręku: razem z Potężnym Atakiem darmowa Precyzja (wybór celu).
    if (klucznikWRece(this.items.contents) && await this.precyzja({ koszt: "darmowa" })) await this.zapiszZdarzenia([zdarzenieBojowe("Precyzja")]);
  }

  /** Reakcja broni Zamach: następny atak w tej turze obejmuje kilka celów (`koszt: "darmowa"`: Miecznik, Mam Was!). */
  async zamach({ koszt = "reakcja" } = {}) {
    await this.update({ "system.walka.zamach": true, ...this.#zuzycie(koszt) });
    await naCzat(game.i18n.format("EL.Czat.zamach", { nazwa: this.name, ile: celeZamachu(this.system.atuty ?? []) }), { aktor: this });
  }

  /**
   * Zasłona: Akcja (`koszt: "darmowa"`: nic, Odruch Obronny), do początku następnej tury dodaje Zasłonę do Obrony.
   * Zdolności ze skryptem `poZaslonie` (Bezpieczeństwo, Osłanianie) dają w wiadomości przycisk „Nałóż” dla wskazanych.
   * `zdarzenia`: dalsze zdarzenia pamięci walki zapisane razem z „zaslona” (lista akcji: ulgi i „uzycie:<nazwa>”).
   */
  async uzyjZaslony({ koszt = "akcja", zdarzenia = [] } = {}) {
    // Kolejna Zasłona w tej samej turze dodaje się do poprzednich (rules/pochodne.mjs → lacznaZaslona).
    await this.update({ "system.zaslona.ile": (this.system.zaslona.ile ?? 0) + 1, ...this.#zuzycie(koszt) });
    // Charyzmatyczna Obrona: okno obrony może policzyć atrybut zamiast premii Tarczy, więc czat o tym przypomina.
    const zamiana = (this.system.atuty ?? []).find(e => e.rodzaj === "zamiana" && e.cel === "zaslona" && ATRYBUTY[e.atrybut]);
    const z = this.system.zaslona;
    const tekst = (z.ile > 1
      ? game.i18n.format("EL.Czat.zaslonaKolejna", { nazwa: this.name, ile: z.ile, wartosc: (Number(z.podstawa) || 0) + (Number(z.reszta) || 0), razem: z.laczna })
      : game.i18n.format("EL.Czat.zaslona", { nazwa: this.name, wartosc: z.wartosc }))
      + (zamiana ? ` ${game.i18n.format("EL.Czat.zaslonaZamiana", { atut: zamiana.zrodlo ?? "", atrybut: game.i18n.localize(ATRYBUTY[zamiana.atrybut].etykieta) })}` : "");
    const nakladanie = await this.#nakladaniePoZaslonie();
    await naCzat(tekst, { aktor: this, ...(nakladanie.length ? { nakladanie } : {}) });
    await this.zapiszZdarzenia(["zaslona", ...zdarzenia]);
  }

  /** Przyciski „Nałóż” zdolności ze skryptem `poZaslonie`. */
  async #nakladaniePoZaslonie() {
    const skrypty = poZaslonie(this.system.skrypty ?? []);
    // Import w chwili użycia: walka/efekty-czasowe.mjs sięga do kart czatu, które importują dokumenty.
    const { daneNakladania } = skrypty.length ? await import("../walka/efekty-czasowe.mjs") : {};
    return skrypty.map(x => daneNakladania(this, this.items.get(x.id))).filter(Boolean).map(d => ({ ...d, uzycie: true }));
  }

  /**
   * Falująca Zasłona po teście Występów: liczy się jak Zasłona dla atutów i pamięci walki, ale nie daje jej premii.
   * Wiadomość jest tylko wtedy, gdy po Zasłonie jest co nałożyć (skrypt `poZaslonie`).
   */
  async zaslonaBezPremii({ koszt = "akcja", nazwa = "" } = {}) {
    await this.update({ "system.zaslona.bezPremii": true, ...this.#zuzycie(koszt) });
    const nakladanie = await this.#nakladaniePoZaslonie();
    if (nakladanie.length) await naCzat(game.i18n.format("EL.FalujacaZaslona.czat", { nazwa: this.name, zdolnosc: nazwa }), { aktor: this, nakladanie });
    await this.zapiszZdarzenia(["zaslona"]);
  }

  /**
   * Zasłona przeciw jednej postaci (Przyjęcie): do początku następnej tury okno obrony dodaje ją tylko przy ataku tej
   * postaci (rules/pochodne.mjs → zaslonaPrzeciwWObronie). Kolejne użycie zmienia postać. Liczy się jak Zasłona
   * dla pamięci walki (np. Balans).
   * @param {{koszt?: string, zdarzenia?: string[], cel: {uuid: string, name: string}}} o
   */
  async uzyjZaslonyPrzeciw({ koszt = "darmowa", zdarzenia = [], cel }) {
    await this.update({ "system.zaslona.przeciw": cel.uuid, ...this.#zuzycie(koszt) });
    const z = this.system.zaslona;
    const premia = zaslonaPrzeciwWObronie(z, cel.uuid)?.wartosc ?? z.wartosc;
    await naCzat(game.i18n.format("EL.Czat.zaslonaPrzeciw", { nazwa: this.name, cel: cel.name, wartosc: premia }), { aktor: this });
    await this.zapiszZdarzenia(["zaslona", ...zdarzenia]);
  }

  /* ---------- Dane do formuł ---------- */

  getRollData() {
    return { ...super.getRollData(), ...this.system };
  }
}
