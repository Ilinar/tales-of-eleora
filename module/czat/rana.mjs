/**
 * Karta rany w czacie: trafiona część ciała, wiersz tabeli ran (z najniższego Zdrowia), nazwa i skutek.
 * MG może przesunąć wiersz strzałkami. Wiersz 6 to Śmierć, ale stan „Martwy” nakłada dopiero MG przyciskiem na
 * karcie: system tylko liczy Zdrowie i podaje wynik. Wiersz 0 (dokładnie 0 Zdrowia):
 * postać przeżyła bez trwałej rany, karta nie podaje wyniku z tabeli (odpowiedzi graczy, gracze 5,
 * docs/ODPOWIEDZI-GRACZY.md).
 * Dane leżą we flagach wiadomości (`flags.tales-of-eleora.rana`).
 */
import { SYSTEM_ID, CZESCI_CIALA } from "../config.mjs";
import { wierszRany, grupaCiala, przyciskSmierci, SMIERC } from "../rules/rany.mjs";

const SZABLON = `systems/${SYSTEM_ID}/templates/czat/rana.hbs`;
const BEZ_RANY = 0;

function kontekst(rana) {
  const L = k => game.i18n.localize(k);
  const bezRany = rana.wiersz <= BEZ_RANY;
  const klucz = `EL.Rana.${rana.grupa}.${rana.wiersz}`;
  return {
    ...rana,
    bezRany,
    znaneMiejsce: !!CZESCI_CIALA[rana.miejsce],
    czescNazwa: CZESCI_CIALA[rana.miejsce] ? L(CZESCI_CIALA[rana.miejsce]) : "",
    grupaNazwa: L(`EL.Rana.grupa.${rana.grupa}`),
    nazwaRany: bezRany ? "" : L(`${klucz}.nazwa`),
    skutek: bezRany ? "" : L(`${klucz}.skutek`),
    smierc: rana.wiersz >= SMIERC,
    mozeNizej: rana.wiersz > BEZ_RANY,
    mozeWyzej: rana.wiersz < SMIERC
  };
}

const renderuj = rana => foundry.applications.handlebars.renderTemplate(SZABLON, kontekst(rana));

/** Nałóż albo zdejmij „Martwy”. */
async function ustawSmierc(aktor, smierc) {
  if (!aktor) return;
  const jest = aktor.statuses?.has("martwy");
  if (smierc !== !!jest) await aktor.toggleStatusEffect("martwy", { active: smierc, overlay: true });
}

/** Rzut k6 na trafioną część ciała. */
const rzutMiejsca = () => new Roll("1d6").evaluate();

/**
 * Utwórz kartę rany. Bez rany z tabeli (wiersz 0) nie rzuca na część ciała; rzuci, gdy MG przesunie wiersz.
 * @param {Actor} aktor
 * @param {{miejsce?:number|null, najnizsze:number}} o
 */
export async function utworzKarteRany(aktor, { miejsce = null, najnizsze }) {
  const rolls = [];
  const wiersz = wierszRany(najnizsze);
  if (!CZESCI_CIALA[miejsce] && wiersz > BEZ_RANY) {
    const rzut = await rzutMiejsca();
    rolls.push(rzut);
    miejsce = rzut.total;
  }
  const rana = { aktor: aktor.uuid, nazwa: aktor.name, miejsce, grupa: grupaCiala(miejsce), wiersz, najnizsze };
  const dane = {
    speaker: ChatMessage.implementation.getSpeaker({ actor: aktor }),
    content: await renderuj(rana),
    rolls,
    flags: { [SYSTEM_ID]: { rana } }
  };
  if (rolls.length) dane.sound = CONFIG.sounds.dice;
  const message = await ChatMessage.implementation.create(dane);
  return message;
}

/**
 * Przycisk MG „Oznacz jako martwą” albo „Zdejmij oznaczenie śmierci”. Klik robi to, co mówi napis, także gdy stan
 * zmienił się w międzyczasie (np. z HUD żetonu), a potem napis zgadza się ze stanem postaci.
 */
function dodajPrzyciskSmierci(rana, html) {
  const miejsce = html.querySelector(".eleora-rana .przyciski");
  const aktor = fromUuidSync(rana.aktor, { strict: false });
  if (!miejsce || !aktor) return;
  const b = document.createElement("button");
  b.type = "button";
  b.className = "oznacz-smierc";
  const odswiez = () => {
    const rodzaj = przyciskSmierci({ wiersz: rana.wiersz, martwy: !!aktor.statuses?.has("martwy") });
    b.style.display = rodzaj ? "" : "none";
    b.dataset.rodzaj = rodzaj ?? "";
    if (rodzaj) b.textContent = game.i18n.localize(`EL.Rana.${rodzaj}Smierc`);
  };
  b.addEventListener("click", async ev => {
    ev.preventDefault();
    b.disabled = true;
    try { await ustawSmierc(aktor, b.dataset.rodzaj === "oznacz"); } finally { b.disabled = false; odswiez(); }
  });
  odswiez();
  miejsce.append(b);
}

/** Hook renderChatMessageHTML: przyciski MG do zmiany wiersza i oznaczenia śmierci (inni ich nie widzą). */
export function podepnijRane(message, html) {
  const rana = message.getFlag(SYSTEM_ID, "rana");
  if (!rana) return;
  if (!game.user.isGM) {
    html.querySelectorAll("[data-tylko-mg]").forEach(el => el.remove());
    return;
  }
  dodajPrzyciskSmierci(rana, html);
  html.querySelectorAll("[data-zmiana-wiersza]").forEach(el => el.addEventListener("click", async ev => {
    ev.preventDefault();
    const nowa = { ...rana, wiersz: Math.min(SMIERC, Math.max(BEZ_RANY, rana.wiersz + Number(el.dataset.zmianaWiersza))) };
    if (nowa.wiersz === rana.wiersz) return;
    // Karta bez rany nie miała rzutu na część ciała: rzuca dopiero teraz.
    if (nowa.wiersz > BEZ_RANY && !CZESCI_CIALA[nowa.miejsce]) {
      nowa.miejsce = (await rzutMiejsca()).total;
      nowa.grupa = grupaCiala(nowa.miejsce);
    }
    await message.update({ content: await renderuj(nowa), [`flags.${SYSTEM_ID}.rana`]: nowa });
  }));
}
