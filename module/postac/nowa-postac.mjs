/**
 * Przycisk „Stwórz postać” na liście aktorów: użytkownik dostaje własną postać i od razu otwiera się jej kreator.
 * Za gracza bez uprawnienia do tworzenia aktorów postać tworzy aktywny MG (prośba przez socket).
 */
import { SYSTEM_ID } from "../config.mjs";
import { oknoOdswiezania } from "../apps/odswiezanie.mjs";
import { KreatorPostaci } from "../apps/kreator-postaci.mjs";
import { wykonaj, zarejestruj } from "../czat/socket.mjs";

const PROSBA = "nowaPostac";
/** Flaga z id użytkownika, dla którego postać powstała przyciskiem. */
const FLAGA = "zPrzycisku";
const CZAS_OCZEKIWANIA = 10000;
const L = k => game.i18n.localize(k);

/** Postać jest już tworzona: następny klik nie może utworzyć drugiej. */
let trwa = false;

/** Użytkownicy, których postać właśnie powstaje: seria próśb nie może utworzyć kilku. */
const tworzone = new Set();

export function zarejestrujNowaPostac() {
  zarejestruj(PROSBA, utworz);
  Hooks.on("renderActorDirectory", (lista, html) => dodajPrzycisk(html));
}

function dodajPrzycisk(html) {
  const naglowek = html.querySelector(".header-actions");
  if (!naglowek || html.querySelector(".eleora-nowa-postac")) return;
  const pasek = document.createElement("div");
  pasek.className = "eleora-nowa-postac action-buttons flexrow";
  pasek.innerHTML = `<button type="button"><i class="fa-solid fa-hat-wizard" inert></i> <span>${L("EL.NowaPostac.przycisk")}</span></button>`;
  pasek.firstElementChild.disabled = trwa;
  pasek.firstElementChild.addEventListener("click", stworz);
  naglowek.after(pasek);
  if (!game.user.isGM) return;
  // MG: poprawki z kompendium dla wszystkich postaci, BN-ów i bestii naraz.
  const odswiez = document.createElement("div");
  odswiez.className = "eleora-odswiez-karty action-buttons flexrow";
  odswiez.innerHTML = `<button type="button" data-tooltip="EL.Odswiez.kartyOpis"><i class="fa-solid fa-book-open" inert></i> <span>${L("EL.Odswiez.karty")}</span></button>`;
  odswiez.firstElementChild.addEventListener("click", () => oknoOdswiezania(game.actors.contents));
  pasek.after(odswiez);
}

function ustawTrwa(wartosc) {
  trwa = wartosc;
  for (const b of document.querySelectorAll(".eleora-nowa-postac button")) b.disabled = wartosc;
}

/** Niedokończona postać gracza z tego przycisku. Gracz nie może usuwać aktorów, więc wraca do niej, zamiast mnożyć puste. */
function niedokonczona(user) {
  return game.actors.find(a => a.type === "postac" && a.getFlag(SYSTEM_ID, FLAGA) === user.id && a.testUserPermission(user, "OWNER")
    && !a.system.tworzenie.zakonczone && a.system.pd.zdobyte <= 0);
}

async function stworz() {
  if (trwa) return;
  const szkic = game.user.isGM ? null : niedokonczona(game.user);
  if (szkic) return KreatorPostaci.otworz(szkic);
  const samodzielnie = Actor.implementation.canUserCreate(game.user);
  if (!samodzielnie && !game.users.activeGM) return ui.notifications.warn(L("EL.NowaPostac.brakMG"));
  ustawTrwa(true);
  try {
    const id = foundry.utils.randomID();
    const czekanie = samodzielnie ? null : czekajNaAktora(id);
    const aktor = await wykonaj(PROSBA, { id }, samodzielnie) ?? await czekanie;
    if (aktor) await KreatorPostaci.otworz(aktor);
    else ui.notifications.error(L("EL.NowaPostac.blad"));
  } catch (e) {
    console.error(`${SYSTEM_ID} | nowa postać`, e);
    ui.notifications.error(L("EL.NowaPostac.blad"));
  } finally {
    ustawTrwa(false);
  }
}

/** Aktor o podanym id, gdy MG go utworzy, albo null po upływie czasu. */
function czekajNaAktora(id) {
  return new Promise(gotowe => {
    const zakoncz = aktor => {
      clearTimeout(zegar);
      Hooks.off("createActor", hook);
      gotowe(aktor);
    };
    const hook = Hooks.on("createActor", aktor => { if (aktor.id === id) zakoncz(aktor); });
    const zegar = setTimeout(() => zakoncz(null), CZAS_OCZEKIWANIA);
  });
}

/**
 * Utwórz postać dla użytkownika. U MG wykonuje się na prośbę gracza, więc z prośby bierze tylko id nowego aktora,
 * a właściciela ustala po nadawcy, którego podaje serwer.
 */
async function utworz({ id }, nadawca) {
  const user = game.users.get(nadawca);
  if (!user || !foundry.data.validators.isValidId(id) || game.actors.has(id)) return null;
  if (!user.isGM && niedokonczona(user)) return null;
  if (tworzone.has(user.id)) return null;
  tworzone.add(user.id);
  try {
    return await Actor.implementation.create({
      _id: id, type: "postac",
      name: user.isGM ? L("EL.NowaPostac.nazwa") : game.i18n.format("EL.NowaPostac.nazwaGracza", { gracz: user.name }),
      ownership: { default: CONST.DOCUMENT_OWNERSHIP_LEVELS.NONE, [user.id]: CONST.DOCUMENT_OWNERSHIP_LEVELS.OWNER },
      flags: { [SYSTEM_ID]: { [FLAGA]: user.id } }
    }, { keepId: true });
  } finally {
    tworzone.delete(user.id);
  }
}
