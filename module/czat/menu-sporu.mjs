/**
 * Menu prawego przycisku na kartach czatu: Kość Heroizmu, test sporny i poprawki karty (czat/poprawki-karty.mjs).
 *
 * Test sporny z dwóch gotowych rzutów (wzór WFRP4e): prawy przycisk na teście albo ataku → „Rozpocznij test sporny”,
 * potem na rzucie przeciwnika → „Broń się tym testem”. Wynik pokazuje karta pierwszego rzutu, tak samo jak przy celu
 * zaznaczonym przed rzutem. Rozpoczęty test pamięta tylko komputer, na którym go kliknięto.
 */
import { SYSTEM_ID } from "../config.mjs";
import { moznaRozpoczacSpor, moznaBronicSie } from "../rules/starcie.mjs";
import { listaNakladania } from "../rules/efekty-czasowe.mjs";
import { zuzywaRozproszenie } from "../rules/linia.mjs";
import { stanObroncy, zuzyjOdsloniecie, zuzyjRozproszenie, trafieniaMigawki } from "../walka/atak.mjs";
import { kartaZWiadomosci, ocenKarte, uzyjHeroizmu, wKolejceKart, zapiszKarte } from "./karty.mjs";
import { zarejestrujPoprawkiKart, zmienCelNaWskazany, zmienWynikRecznie } from "./poprawki-karty.mjs";
import { wykonaj, zarejestruj } from "./socket.mjs";

const KLASA = "eleora-spor-start";
let rozpoczety = null;

/** Wiadomość, od której zaczęto test sporny (null po jej usunięciu). */
const rozpoczeta = () => (rozpoczety && game.messages.get(rozpoczety)) || null;

/** Karta wiadomości; rzut ukryty przed użytkownikiem nie ma karty, żeby menu go nie zdradzało. */
const widocznaKarta = message => (message?.isContentVisible && message.getFlag(SYSTEM_ID, "karta")) || null;

const wlasciciel = karta => !!fromUuidSync(karta.aktor, { strict: false })?.isOwner;

function ustawRozpoczety(id) {
  rozpoczety = id;
  for (const el of document.querySelectorAll(".chat-message[data-message-id]")) el.classList.toggle(KLASA, el.dataset.messageId === id);
}

/** Cele karty: przeciwnicy w teście spornym albo cele ataku. */
const celeKarty = karta => (karta.atak ?? karta.spor)?.cele ?? [];
const wynikPrzeciwnika = cel => cel.obrona ?? cel.odpowiedz;

/** Miejsce obrońcy na karcie: numer wpisu, który jeszcze czeka; -1 gdy go nie ma; null gdy już odpowiedział. */
function miejsceNaKarcie(karta, aktor) {
  const cele = celeKarty(karta);
  const i = cele.findIndex(c => c.aktor === aktor && !wynikPrzeciwnika(c));
  return i < 0 && cele.some(c => c.aktor === aktor) ? null : i;
}

/**
 * Kto się broni. Rzut z karty bestii otwartej z listy aktorów należy do wzoru, a nie do żetonu: szukamy żetonu tej
 * bestii wśród czekających celów, a potem na scenie. Zwraca aktora albo klucz komunikatu.
 */
async function znajdzObronce(karta, message, odpowiedz) {
  const aktor = await fromUuid(odpowiedz.aktor);
  if (!aktor) return "EL.Spor.brakPostaci";
  if (aktor.isToken) return aktor;
  const jegoZeton = t => t && !t.actorLink && t.actorId === aktor.id && t.actor && t.actor.uuid !== karta.aktor;
  const czekajace = celeKarty(karta).filter(c => !wynikPrzeciwnika(c)).map(c => fromUuidSync(c.token, { strict: false })).filter(jegoZeton);
  const { scene, token } = message.speaker;
  const zetony = czekajace.length ? czekajace : token ? (game.scenes.get(scene)?.tokens.filter(jegoZeton) ?? []) : [];
  if (zetony.length > 1) return "EL.Spor.ktoryZeton";
  return zetony[0]?.actor ?? aktor;
}

/** Stan obrońcy z chwili rzutu; starsze karty i rzuty ze wzoru bestii biorą obecny stan postaci albo żetonu. */
const stanZKarty = (odpowiedz, aktor) =>
  (aktor.uuid === odpowiedz.aktor && odpowiedz.obronca) || stanObroncy(aktor, odpowiedz.reakcja ?? "obrona");

/**
 * Zaskoczony, także jako Oślepiony atakowany z niesąsiedniego pola i cel Ataku z Zaskoczenia (Cios w Plecy, Przyczajona
 * Czapla). Zależy od ataku, nie od rzutu obrony.
 */
const zaskoczony = (stan, cel) => stan.migawka.zaskoczony || (stan.oslepiony && !!cel?.niesasiedni) || !!cel?.zZaskoczenia;

/** Ustal obrońcę i jego miejsce na karcie. `uwaga`: klucz komunikatu, gdy rzutów nie wolno połączyć. */
async function ustalObrone(karta, message, odpowiedz) {
  const aktor = await znajdzObronce(karta, message, odpowiedz);
  if (typeof aktor === "string") return { uwaga: aktor };
  const i = miejsceNaKarcie(karta, aktor.uuid);
  if (i === null) return { uwaga: "EL.Spor.juzOdpowiedzial" };
  if (!karta.atak) return { aktor, i };
  // Te same zakazy co przy przyciskach na karcie ataku; Nieprzytomny i tak się nie broni.
  const stan = stanZKarty(odpowiedz, aktor);
  if (!stan.nieprzytomny) {
    if (karta.atak.bron.bezParowania && odpowiedz.reakcja === "parowanie") return { uwaga: "EL.Spor.bezParowania" };
    if (["unik", "parowanie"].includes(odpowiedz.reakcja) && zaskoczony(stan, karta.atak.cele[i])) return { uwaga: "EL.Uwaga.zaskoczonyBezReakcji" };
  }
  return { aktor, i, stan };
}

function rozpocznij(message) {
  const karta = widocznaKarta(message);
  if (!moznaRozpoczacSpor(karta)) return;
  ustawRozpoczety(message.id);
  ui.notifications.info(game.i18n.format(karta.atak ? "EL.Spor.rozpoczetyAtak" : "EL.Spor.rozpoczety", { nazwa: karta.tytul }));
}

async function bron(message) {
  const pierwsza = rozpoczeta();
  const karta = widocznaKarta(pierwsza);
  const odpowiedz = widocznaKarta(message);
  if (!moznaBronicSie(karta, odpowiedz)) return;
  const { aktor, uwaga } = await ustalObrone(karta, message, odpowiedz);
  if (uwaga) return ui.notifications.warn(game.i18n.localize(uwaga));
  const lokalnie = pierwsza.isOwner && message.isOwner && aktor.isOwner;
  // Bez MG prośba nie dojdzie: zostaw rozpoczęty test, żeby nie zaczynać od nowa.
  if (lokalnie || game.users.activeGM) ustawRozpoczety(null);
  await wykonaj("polaczTesty", { pierwsza: pierwsza.id, druga: message.id }, lokalnie);
}

/** Dopisz rzut z karty `druga` jako odpowiedź na karcie `pierwsza`. Działa u właściciela obu wiadomości albo u MG. */
async function polaczTesty({ pierwsza, druga }) {
  const [m1, m2] = [game.messages.get(pierwsza), game.messages.get(druga)];
  if (!m1 || !m2) return;
  const przed = kartaZWiadomosci(m1);
  if (!moznaBronicSie(przed, kartaZWiadomosci(m2))) return;
  const { aktor, i: miejsce, stan, uwaga } = await ustalObrone(przed, m2, kartaZWiadomosci(m2));
  if (uwaga) return;
  const inicjator = (await fromUuid(przed.aktor))?.name ?? m1.speaker.alias;
  if (przed.atak && miejsce >= 0) await zuzyjOdsloniecie(aktor, przed.atak.cele[miejsce], miejsce);
  // Postać na linii strzału nie jest celem ataku, więc zachowuje Rozproszenie (jak w walka/atak.mjs → bronSie).
  if (przed.atak && zuzywaRozproszenie(przed.atak.cele[miejsce]?.linia)) await zuzyjRozproszenie(aktor);

  // Karty czytamy dopiero tuż przed zapisem, żeby nie cofnąć Kości Heroizmu użytej w międzyczasie.
  const odpowiedz = kartaZWiadomosci(m2);
  const i = miejsce >= 0 ? miejsce : celeKarty(przed).length;
  // Po tym polu Kość Heroizmu na drugiej karcie wie, gdzie poprawić wynik.
  odpowiedz.odpowiedz = { wiadomosc: m1.id, cel: i, spor: !przed.atak };
  const sukcesy = ocenKarte(odpowiedz).sukcesy;
  await zapiszKarte(m2, odpowiedz);

  const karta = kartaZWiadomosci(m1);
  if (!karta.atak) karta.spor ??= { test: "", testNazwa: "", zMenu: true, inicjator, cele: [] };
  if (miejsce < 0) dopiszPrzeciwnika(karta, m2, aktor, odpowiedz);
  const cel = celeKarty(karta)[i];
  if (karta.atak) {
    // Reakcję zużył już sam rzut obrony. Nieprzytomny się nie broni: atak trafia automatycznie. Trafienia od atakującego
    // (Krwawe Rany, W Punkt) liczą się teraz, bo rzut z karty postaci nie znał atakującego.
    cel.obrona = {
      ...stan.migawka, ...trafieniaMigawki(aktor, karta.aktor), zaskoczony: zaskoczony(stan, cel), sukcesy, wiadomosc: m2.id,
      ...(stan.nieprzytomny ? { reakcja: "brak", sukcesy: 0, automatyczne: true } : {})
    };
  } else cel.odpowiedz = { sukcesy, wiadomosc: m2.id, test: odpowiedz.tytul };
  await zapiszKarte(m1, karta);
}

/** Nowy przeciwnik na końcu listy celów: nazwa i obraz z żetonu, gdy rzucał żetonem. */
function dopiszPrzeciwnika(karta, message, aktor, odpowiedz) {
  const { scene, token, alias } = message.speaker;
  const zeton = aktor.token ?? (token ? game.scenes.get(scene)?.tokens.get(token) : null);
  const cel = { token: zeton?.uuid ?? "", aktor: aktor.uuid, nazwa: zeton?.name ?? alias ?? aktor.name, img: zeton?.texture.src ?? odpowiedz.img };
  const cele = celeKarty(karta);
  cele.push(cel);
  if (!karta.atak) return Object.assign(cel, { odpowiedz: null });
  // Pula ataku jest już rzucona, więc dystans i Odsłonięcie tego celu nic w niej nie zmieniają.
  Object.assign(cel, { niesasiedni: false, odleglosc: null, odsloniecie: 0, obrona: null, zastosowano: {} });
  karta.podtytul = cele.map(c => c.nazwa).join(", ");
  // Efekty ataku działają na trafionych. Zaklęcie albo okrzyk mogło mieć inny cel niż przeciwnik, więc tam nie dopisujemy.
  for (const n of listaNakladania(karta.nakladanie)) {
    if (!n.cele.some(c => c.aktor === cel.aktor)) n.cele.push({ aktor: cel.aktor, nazwa: cel.nazwa });
  }
}

export function zarejestrujMenuSporu() {
  zarejestruj("polaczTesty", dane => wKolejceKart(() => polaczTesty(dane)));
  zarejestrujPoprawkiKart();

  Hooks.on("getChatMessageContextOptions", (app, pozycje) => {
    const wiadomosc = li => game.messages.get(li.dataset.messageId);
    const zglosBlad = err => {
      console.error(err);
      ui.notifications.error(err.message);
    };
    pozycje.push({
      label: "EL.Karta.koscHeroizmu", icon: "fa-solid fa-star",
      visible: li => {
        const karta = widocznaKarta(wiadomosc(li));
        return !!karta && !karta.trybProg && wlasciciel(karta);
      },
      onClick: (event, li) => uzyjHeroizmu(wiadomosc(li)).catch(zglosBlad)
    }, {
      // Kość Brawury (Leorianie): tylko gdy postać jakąś ma.
      label: "EL.Karta.koscBrawury", icon: "fa-solid fa-fire",
      visible: li => {
        const karta = widocznaKarta(wiadomosc(li));
        const aktor = karta && fromUuidSync(karta.aktor, { strict: false });
        return !!aktor?.isOwner && !karta.trybProg && (aktor.system.heroizm?.brawura ?? 0) > 0;
      },
      onClick: (event, li) => uzyjHeroizmu(wiadomosc(li), { brawura: true }).catch(zglosBlad)
    }, {
      // Łza Svara jako Kość Heroizmu poza limitem z Woli (odpowiedzi graczy, gracze 12 i 35, docs/ODPOWIEDZI-GRACZY.md):
      // tylko gdy postać ma Łzy do wydania.
      label: "EL.Karta.wydajLze", icon: "fa-solid fa-droplet",
      visible: li => {
        const karta = widocznaKarta(wiadomosc(li));
        const aktor = karta && fromUuidSync(karta.aktor, { strict: false });
        return !!aktor?.isOwner && !karta.trybProg && (aktor.system.heroizm?.lzy ?? 0) > 0;
      },
      onClick: (event, li) => uzyjHeroizmu(wiadomosc(li), { lza: true }).catch(zglosBlad)
    }, {
      label: "EL.Recznie.menu", icon: "fa-solid fa-pen",
      visible: li => {
        const karta = widocznaKarta(wiadomosc(li));
        return !!karta && !karta.trybProg && wlasciciel(karta);
      },
      onClick: (event, li) => zmienWynikRecznie(wiadomosc(li)).catch(zglosBlad)
    }, {
      label: "EL.ZmianaCelu.menu", icon: "fa-solid fa-crosshairs",
      visible: li => {
        const karta = widocznaKarta(wiadomosc(li));
        return !!karta && celeKarty(karta).length > 0 && wlasciciel(karta);
      },
      onClick: (event, li) => zmienCelNaWskazany(wiadomosc(li)).catch(zglosBlad)
    }, {
      label: "EL.Spor.rozpocznij", icon: "fa-solid fa-khanda",
      visible: li => !rozpoczeta() && moznaRozpoczacSpor(widocznaKarta(wiadomosc(li))),
      onClick: (event, li) => rozpocznij(wiadomosc(li))
    }, {
      label: "EL.Spor.bron", icon: "fa-solid fa-shield-halved",
      visible: li => {
        const karta = widocznaKarta(rozpoczeta());
        const odpowiedz = widocznaKarta(wiadomosc(li));
        return moznaBronicSie(karta, odpowiedz) && (game.user.isGM || wlasciciel(karta) || wlasciciel(odpowiedz));
      },
      onClick: (event, li) => bron(wiadomosc(li)).catch(zglosBlad)
    }, {
      label: "EL.Spor.przerwij", icon: "fa-solid fa-xmark",
      visible: li => !!rozpoczeta() && !!widocznaKarta(wiadomosc(li)),
      onClick: () => {
        ustawRozpoczety(null);
        ui.notifications.info(game.i18n.localize("EL.Spor.przerwany"));
      }
    });
  });

  Hooks.on("renderChatMessageHTML", (message, html) => html.classList.toggle(KLASA, message.id === rozpoczety));
}
