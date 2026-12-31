// Suite 243: fixes after the stage 2 review: Ctrl+Z after movement restores Bezpieczeństwo, cards
// after arrow-key movement once per turn (Pogoń, Kontrola, Znienacka, Pętla), Znienacka far away, Wargin Zniknięcie with
// Ctrl+Z, Pętanie on Unieruchomiony, Kopia and Trzecie Oko once, Zasiek, Redest, Klucznik out of hand, Walnięcie Kolbą,
// Przeszkoda with two targets (Błyskawica, Garłacz), MG on another scene (Dźwięk Emocji, Znikające, Lęk przed Magią),
// Szkoła Łasicy and Paraliż Bojowy after combat, free Atak Okazyjny from Litania Walki z Olbrzymami. Only the MG account.
// Run: node straznik.mjs "243::243-poprawki.mjs [step regex]"
import { start, utworz, scena, postaw, przesun, krokami, walka, bezWalki, nastepna, doTury, reset, ileW, wiad, czekajWiad, stan, celuj, uzyj,
  oknoAtaku, obrona, okno, pytanie, zamknijOknoTestu, kosci, czekaj, az, T, MOD, P, S, INNA, ogladaj, postuj, efekty, prawyKlikNapis,
  przyciskiLi, zamknijDialogi, ileDialogow, wRamce, ramki, ile, zListy, inkantuj, SLOWO, zeruj, kontrast, motyw, li, OUT, ZRZUTY } from "./pomoc-243.mjs";

const { R, mg, krok, koniec } = await start("243");
const N = s => P + s;
const OBR = N("Obrońca"), POD = N("Podopieczny"), TUR = N("Turak"), TRES = N("Treser"), RYS = N("Ryś"), RZE = N("Rzezimieszek"), PET = N("Proporzec"),
  SOJ = N("Sojusznik"), WROG = N("Wróg"), WROG2 = N("Wróg 2"), WROG3 = N("Wróg 3"), MAG = N("Mag"), KOP = N("Kopijnik"), STRZ = N("Strzyga"),
  STRW = N("Strzelec"), RED = N("Redest"), KLU = N("Łucznik"), DZIAL = N("Działo"), BARD = N("Bard"), DAL = N("Daleki"), PK = N("Pan Kotów"),
  LEK = N("Lękliwy"), LAS = N("Łasica"), PAR = N("Sparaliżowany"), WARG = N("Wargin"), KAP = N("Kapłan");
const WSZYSCY = [OBR, POD, TUR, TRES, RYS, RZE, PET, SOJ, WROG, WROG2, WROG3, MAG, KOP, STRZ, STRW, RED, KLU, DZIAL, BARD, DAL, PK, LEK, LAS, PAR, WARG, KAP];
const bron = (n, zal = true) => ["bron", n, { system: { zalozona: zal } }];
const arch = (a, t, poziom) => [["archetypy", a, {}, "archetyp"], ["archetypy", t, { system: { poziom } }, "typ"]];
const TRAF = [1, ...ile(14)];
const NIETRAF = Array(40).fill(1);
const teksty = async (n0, re) => (await wiad(mg, n0)).filter(m => re.test(m.t));
/** Park everybody in row 13 except the listed ones, then place listed ones. */
async function uklad(lista) {
  await bezWalki(mg);
  let i = 0;
  for (const n of WSZYSCY) if (!lista.some(l => l[0] === n)) await postaw(mg, n, (i++ % 20), 13);
  for (const [n, x, y] of lista) await postaw(mg, n, x, y);
  await reset(mg, WSZYSCY.filter(n => lista.some(l => l[0] === n)));
  await czekaj(500);
}
const uzbroj = (n, nazwa) => mg.evaluate(([n, nazwa]) => { const a = game.actors.getName(n); return a.updateEmbeddedDocuments("Item", a.items.filter(i => i.type === "bron").map(i => ({ _id: i.id, "system.zalozona": i.name === nazwa }))); }, [n, nazwa]);
const kartaAtaku = (id) => mg.evaluate(([id, T]) => { const k = game.messages.get(id)?.getFlag(T, "karta"); return k ? { efekty: k.atak?.efekty ?? null, okazyjny: k.atak?.efekty?.okazyjny ?? null, cele: (k.atak?.cele ?? []).map(c => ({ wynik: c.wynik ?? null, obrona: !!c.obrona })) } : null; }, [id, T]);

await krok("przygotuj", async () => {
  const brak = await utworz(mg, [
    { name: OBR, items: [...arch("Wojownik", "Obrońca", 8), bron("Sztylet")] },
    { name: POD, items: [bron("Sztylet")] },
    { name: TUR, items: [...arch("Kawalerzysta", "Turak", 8), bron("Sztylet")] },
    { name: TRES, items: [...arch("Władca Bestii", "Treser", 8), bron("Sztylet")] },
    { name: RYS, bestia: "Ryś", disp: 1 },
    { name: RZE, items: [...arch("Łotr", "Rzezimieszek", 5), bron("Sztylet")] },
    { name: PET, items: [["atuty", "Pętla"], bron("Sztylet")] },
    { name: SOJ, items: [bron("Sztylet")] },
    { name: WROG, typ: "bn", disp: -1, items: [bron("Sztylet")] },
    { name: WROG2, typ: "bn", disp: -1, items: [bron("Sztylet")] },
    { name: WROG3, typ: "bn", disp: -1, items: [bron("Sztylet")] },
    { name: MAG, atr: { intelekt: 5, wola: 4 }, items: [...arch("Mag", "Brązowi Magowie", 6), ["arkana", "Pętanie"], ["arkana", "Łańcuch"], ["arkana", "Uderzenie"], ["arkana", "Podstawowa Formuła"]] },
    { name: KOP, atr: { sila: 5 }, system: { umiejetnosci: { bronCiezka: { poziom: 5 } } }, items: [bron("Kopia")] },
    { name: STRZ, bestia: "Strzyga", disp: -1 },
    { name: STRW, atr: { zrecznosc: 4 }, items: [...arch("Strzelec", "Strzelec Wyborowy", 5), bron("Kusza")] },
    { name: RED, items: [["receptury", "Redest"], bron("Sztylet")] },
    { name: KLU, atr: { sila: 4 }, items: [bron("Klucznik", false)] },
    { name: DZIAL, atr: { sila: 4 }, items: [bron("Błyskawica"), bron("Garłacz", false)] },
    { name: BARD, items: [...arch("Czarownik", "Bard", 9), ["dzika-magia", "Wyostrzenie Zmysłów"]] },
    { name: DAL, items: [bron("Sztylet")] },
    { name: PK, atr: { sila: 5 }, system: { umiejetnosci: { bronLekka: { poziom: 5 } } }, items: [...arch("Władca Bestii", "Pan Kotów", 6), bron("Sztylet")] },
    { name: LEK, items: [["atuty", "Lęk przed Magią", { name: "Lęk przed Magią (Arkanicznej)" }], bron("Sztylet")] },
    { name: LAS, items: [["atuty", "Szkoła Łasicy"], bron("Szabla")] },
    { name: PAR, items: [["atuty", "Paraliż Bojowy"]] },
    { name: WARG, bestia: "Wargin", disp: -1 },
    { name: KAP, atr: { wola: 4 }, items: [...arch("Kapłan", "Kapelan", 5), ["wiara", "Litania Walki z Olbrzymami"]] }
  ]);
  R.ok("przygotowanie: wszystkie wpisy w kompendiach", !brak.length, brak);
  // Ryś is the companion of the Treser and the Pan Kotów.
  await mg.evaluate(([t, pk, r]) => { const u = game.actors.getName(r).uuid; return Promise.all([t, pk].map(n => game.actors.getName(n).update({ "system.towarzysze": [u] }))); }, [TRES, PK, RYS]);
  await scena(mg, null, WSZYSCY.map((n, i) => [n, i % 20, 13 - Math.floor(i / 20)]));
});

await krok("A1 Bezpieczeństwo: odejście zdejmuje efekt, Ctrl+Z przywraca go i pisze o tym raz", async () => {
  await uklad([[OBR, 15, 9], [POD, 16, 9], [WROG, 3, 3]]);
  await walka(mg, [[POD, 20], [OBR, 15], [WROG, 10]]);
  await mg.evaluate(([n, o]) => game.actors.getName(n).createEmbeddedDocuments("Item", [{ type: "efekt", name: "Bezpieczeństwo", img: "icons/svg/shield.svg",
    system: { uzywajacy: game.actors.getName(o).uuid, tury: 1, koniec: "turaUzywajacego", efekty: [] } }]), [POD, OBR]);
  await czekaj(600);
  const n0 = await ileW(mg);
  await przesun(mg, POD, [17, 9], [18, 9]);
  const zdjety = await az(async () => !(await efekty(mg, POD)).some(e => e.n === "Bezpieczeństwo"), 6000);
  const o = await czekajWiad(mg, n0, /nie stoi już obok postaci .*Bezpieczeństwo/, 4000);
  R.ok("odejście od Obrońcy: Bezpieczeństwo znika, czat o tym pisze", zdjety && !!o, { zdjety, o: o?.t });
  const n1 = await ileW(mg);
  await mg.evaluate(() => canvas.tokens.undoHistory());
  const wrocil = await az(async () => (await efekty(mg, POD)).some(e => e.n === "Bezpieczeństwo"), 6000);
  await czekaj(2500);
  const pozycja = await mg.evaluate(([S, n]) => { const t = game.scenes.getName(S).tokens.find(t => t.name === n); return [t.x / 100, t.y / 100]; }, [S, POD]);
  const pow = await teksty(n1, /Ruch cofnięty.*Bezpieczeństwo/);
  R.ok("Ctrl+Z: żeton wraca, Bezpieczeństwo wraca", wrocil && pozycja[0] === 16 && pozycja[1] === 9, { wrocil, pozycja });
  R.ok("Ctrl+Z: wiadomość o przywróconym efekcie dokładnie raz", pow.length === 1, (await wiad(mg, n1)).map(m => m.t.slice(0, 120)));
  const ef = (await efekty(mg, POD)).filter(e => e.n === "Bezpieczeństwo");
  R.ok("Ctrl+Z: Bezpieczeństwo jest jedno (bez duplikatu)", ef.length === 1, ef);
  await mg.evaluate(n => { const a = game.actors.getName(n); return a.deleteEmbeddedDocuments("Item", a.items.filter(i => i.type === "efekt").map(i => i.id)); }, POD);
});

await krok("A2 ruch strzałkami: Pogoń, Kontrola, Znienacka i Pętla raz na turę; Znienacka z daleka nic", async () => {
  await uklad([[TUR, 2, 2], [WROG, 3, 2], [TRES, 8, 0], [RYS, 8, 2], [WROG2, 12, 6], [SOJ, 13, 6], [RZE, 6, 6], [PET, 2, 9], [WROG3, 4, 10]]);
  await walka(mg, [[TRES, 30], [WROG, 20], [TUR, 15], [RZE, 12], [PET, 11], [SOJ, 10], [WROG2, 5], [WROG3, 4], [RYS, 3]]);
  // Treser: Przygotowanie in own turn (Kontrola needs it).
  const u = await uzyj(mg, TRES, { nazwa: "Przygotowanie" });
  await czekaj(1500); await zamknijDialogi(mg);
  const przyg = await mg.evaluate(n => game.actors.getName(n).warunekZdarzen()({ po: "przygotowanie", okres: "wlasnaTura" }), TRES);
  R.ok("Treser: Przygotowanie zapisane w pamięci walki", !!przyg, { u, przyg });
  await nastepna(mg);
  const n0 = await ileW(mg);
  // Pogoń: out of reach, back, out again.
  await krokami(mg, WROG, [4, 2], [3, 2], [4, 2]);
  // Kontrola: steps next to the companion, away, and back.
  await krokami(mg, WROG, [5, 2], [6, 2], [7, 2], [6, 2], [7, 2]);
  // Znienacka far away: in line with the target and the ally, but 5 fields away.
  const nZ = await ileW(mg);
  await krokami(mg, RZE, [7, 6]);
  await czekaj(800);
  const daleko = await teksty(nZ, /Pełnej Flance/);
  await krokami(mg, RZE, [8, 6], [9, 6], [10, 6], [11, 6], [11, 5], [11, 6]);
  // Pętla: 3 fields next to Wróg 3, then 2 more.
  await krokami(mg, PET, [3, 9], [4, 9], [5, 9], [5, 10], [5, 11]);
  await czekaj(1500);
  const w = await wiad(mg, n0);
  const ile_ = re => w.filter(m => re.test(m.t)).length;
  R.ok("Pogoń: jedna karta mimo dwóch wyjść z zasięgu w tej turze", ile_(/reakcji Pogoń/) === 1, w.filter(m => /Pogoń/.test(m.t)).map(m => m.t.slice(0, 120)));
  R.ok("Kontrola: jedna karta mimo kilku kroków w zasięgu Rysia", ile_(/rusza się w zasięgu ataku towarzysza/) === 1, w.filter(m => /towarzysza/.test(m.t)).map(m => m.t.slice(0, 120)));
  R.ok("Znienacka: brak karty, gdy Rzezimieszek stoi 5 pól od celu", daleko.length === 0, daleko.map(m => m.t));
  R.ok("Znienacka: jedna karta mimo dwukrotnego wejścia na Pełną Flankę", ile_(/Pełnej Flance/) === 1, w.filter(m => /Flance/.test(m.t)).map(m => [m.t.slice(0, 120), m.przyciski]));
  R.ok("Pętla: jedna karta po 3 polach obok przeciwnika, kolejne pola nic nie dają", ile_(/reakcji Pętla/) === 1, w.filter(m => /Pętla/.test(m.t)).map(m => m.t.slice(0, 120)));
  // Next turn: Pogoń again for a new exit.
  await nastepna(mg);
  const n2 = await ileW(mg);
  await krokami(mg, WROG, [3, 2], [4, 2]);
  await czekaj(1000);
  const nowa = await teksty(n2, /reakcji Pogoń/);
  R.ok("Pogoń w następnej turze: znów karta przy wyjściu z zasięgu", nowa.length === 1, (await wiad(mg, n2)).map(m => m.t.slice(0, 100)));
  await bezWalki(mg);
});

await krok("A3 Wargin: Zniknięcie po Skoku przy 3 m, Ctrl+Z ruchu na 2 m pozwala spróbować jeszcze raz", async () => {
  await uklad([[WARG, 5, 5], [SOJ, 4, 5], [POD, 12, 12]]);
  await walka(mg, [[WARG, 20], [SOJ, 10], [POD, 5]]);
  await kosci(mg, ile(6));
  const u = await uzyj(mg, WARG, { nazwa: "Skok" });
  const o = await okno(mg).waitFor({ timeout: 6000 }).then(() => true).catch(() => false);
  if (o) { await okno(mg).locator("button[data-action=ok]").click(); await czekaj(1500); }
  const po = await mg.evaluate(n => game.actors.getName(n).warunekZdarzen()({ po: "uzycie:skok", okres: "tura" }), WARG);
  R.ok("Wargin: Skok zapisany w pamięci walki", !!po, { u, okno: o, po });
  const n0 = await ileW(mg);
  // 2 m from Sojusznik (one empty field between): no reminder.
  await przesun(mg, WARG, [6, 5]);
  await czekaj(1000);
  const dwa = await teksty(n0, /kończy Skok/);
  R.ok("Wargin 2 m od przeciwnika: brak przypomnienia", dwa.length === 0, dwa.map(m => m.t));
  await mg.evaluate(() => canvas.tokens.undoHistory());
  await czekaj(1500);
  const n1 = await ileW(mg);
  // 3 m from Sojusznik (two empty fields between).
  await przesun(mg, WARG, [7, 5]);
  const trzy = await czekajWiad(mg, n1, /kończy Skok/, 5000);
  R.ok("Wargin 3 m od przeciwnika (po cofnięciu ruchu na 2 m): przypomnienie o teście Ukrywania", !!trzy, (await wiad(mg, n1)).map(m => m.t.slice(0, 120)));
  await bezWalki(mg);
});

await krok("A4 Pętanie na Unieruchomionym: poziom 1, Siła rośnie; cofnięcie i zdjęcie", async () => {
  await uklad([[MAG, 4, 4], [WROG, 6, 4]]);
  await celuj(mg, WROG);
  let id = await postuj(mg, MAG, "Łańcuch");
  await wRamce(mg, id, null, `Nałóż: ${WROG}`);
  const sila = () => mg.evaluate(n => { const a = game.actors.getName(n); return { sila: a.silaUnieruchomienia, poziom: a.stany?.unieruchomienie ?? 0 }; }, WROG);
  const s1 = await az(async () => { const s = await sila(); return s.poziom && s; }, 6000);
  const idP = await postuj(mg, MAG, "Pętanie");
  await wRamce(mg, idP, null, `Nałóż: ${WROG}`);
  const s2 = await az(async () => { const s = await sila(); return s.sila > (s1?.sila ?? 0) && s; }, 6000) || await sila();
  R.ok("Pętanie: Siła rośnie o 2 (Ile razy 1), poziom Unieruchomienia zostaje 1", !!s1 && s2.sila === s1.sila + 2 && s2.poziom === 1, { s1, s2, ef: await efekty(mg, WROG) });
  await prawyKlikNapis(mg, idP, "Nałożono");
  const s3 = await az(async () => { const s = await sila(); return s.sila === s1?.sila && s; }, 6000) || await sila();
  R.ok("cofnięcie Pętania: Siła wraca, poziom 1", s3.sila === s1?.sila && s3.poziom === 1, { s3, ef: await efekty(mg, WROG) });
  await wRamce(mg, idP, null, `Nałóż: ${WROG}`);
  await az(async () => (await sila()).sila > s1.sila, 5000);
  // Removal: delete every effect with Unieruchomienie.
  await mg.evaluate(n => { const a = game.actors.getName(n); return a.deleteEmbeddedDocuments("Item", a.items.filter(i => i.type === "efekt").map(i => i.id)); }, WROG);
  const s4 = await az(async () => { const s = await sila(); return !s.poziom && s; }, 6000) || await sila();
  const ikonyF = () => mg.evaluate(n => game.actors.getName(n).effects.contents.flatMap(e => [...e.statuses]), WROG);
  const ikony = await az(async () => { const i = await ikonyF(); return !i.includes('unieruchomienie') && i; }, 8000) || await ikonyF();
  R.ok("zdjęcie efektów: bez Unieruchomienia i bez ikony stanu", !s4.poziom && !ikony.includes("unieruchomienie"), { s4, ikony });
});

await krok("A5 Kopia i Trzecie Oko: przycisk znika po użyciu, podwójne kliknięcie rzuca raz", async () => {
  await uklad([[KOP, 4, 4], [WROG, 6, 4], [STRZ, 5, 7], [SOJ, 5, 6]]);
  await celuj(mg, WROG);
  const a = await oknoAtaku(mg, KOP, "Kopia", { wyslij: true, kosc: TRAF });
  await obrona(mg, a.id, 0, "brak");
  const b0 = await przyciskiLi(mg, a.id);
  const n0 = await ileW(mg);
  await mg.evaluate(id => { const b = document.querySelector(`.chat-log li[data-message-id="${id}"] button[data-akcja=kopia]`); b?.click(); b?.click(); }, a.id);
  await czekaj(2500);
  const rzuty = await mg.evaluate(n0 => game.messages.contents.slice(n0).filter(m => /wytrzymała|pękła/.test(m.flavor ?? '')).map(m => m.flavor), n0);
  const b1 = await przyciskiLi(mg, a.id);
  R.ok("Kopia: po trafieniu przycisk rzutu jest", b0.some(t => /Kopia/.test(t)), b0);
  R.ok("Kopia: podwójne kliknięcie daje jeden rzut", rzuty.length === 1, rzuty);
  R.ok("Kopia: przycisk znika po rzucie", !b1.some(t => /^Kopia|kopi/i.test(t) && !/Zadaj/.test(t)), b1);
  // Trzecie Oko: Sojusznik attacks the Strzyga without Celowanie.
  await reset(mg, [SOJ]);
  await celuj(mg, STRZ);
  const t = await oknoAtaku(mg, SOJ, "Sztylet", { wyslij: true, kosc: TRAF });
  const tb = await az(async () => { const b = await przyciskiLi(mg, t.id); return b.some(x => /Test Hartu/.test(x)) && b; }, 5000);
  R.ok("Trzecie Oko: karta ataku na Strzygę ma przycisk testu Hartu", !!tb, await przyciskiLi(mg, t.id));
  const n1 = await ileW(mg);
  const A0 = (await stan(mg, SOJ)).A;
  await kosci(mg, ile(0));
  await mg.evaluate(id => { const b = document.querySelector(`.chat-log li[data-message-id="${id}"] button[data-akcja=trzecieOko]`); const e = () => new MouseEvent("click", { bubbles: true, cancelable: true, shiftKey: true }); b?.dispatchEvent(e()); b?.dispatchEvent(e()); }, t.id);
  await czekaj(3000);
  await zamknijOknoTestu(mg);
  const harty = await mg.evaluate(([n1, T]) => game.messages.contents.slice(n1).filter(m => m.getFlag(T, "karta")).map(m => m.getFlag(T, "karta").podtytul ?? m.flavor ?? ""), [n1, T]);
  const tb2 = await przyciskiLi(mg, t.id);
  const s = await stan(mg, SOJ);
  R.ok("Trzecie Oko: podwójne kliknięcie (Shift) daje jeden test Hartu", harty.length === 1, harty);
  R.ok("Trzecie Oko: przycisk znika po teście, nieudany test zabiera jedną Akcję", !tb2.some(x => /Test Hartu/.test(x)) && s.A === A0 - 1, { tb2, A: [A0, s.A] });
  // Second attack: two clicks 150 ms apart (a real double click).
  await reset(mg, [SOJ]); await celuj(mg, STRZ);
  const t2 = await oknoAtaku(mg, SOJ, 'Sztylet', { wyslij: true, kosc: TRAF });
  await az(async () => (await przyciskiLi(mg, t2.id)).some(x => /Test Hartu/.test(x)), 5000);
  const n2 = await ileW(mg); await kosci(mg, ile(0));
  const klik2 = () => mg.evaluate(id => { const b = document.querySelector(`.chat-log li[data-message-id="${id}"] button[data-akcja=trzecieOko]`); b?.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, shiftKey: true })); return !!b; }, t2.id);
  const k1 = await klik2(); await czekaj(150); const k2 = await klik2();
  await czekaj(3000); await zamknijOknoTestu(mg);
  const harty2 = await mg.evaluate(([n, T]) => game.messages.contents.slice(n).filter(m => m.getFlag(T, 'karta')).length, [n2, T]);
  R.ok('Trzecie Oko: dwa kliknięcia w odstępie 150 ms dają jeden test Hartu', harty2 === 1, { harty2, k1, k2 });
});

await krok("A6 Zasiek: tura bez działań podświetla, przesunięcie żetonu gasi", async () => {
  await uklad([[STRW, 4, 4], [WROG, 10, 4]]);
  await walka(mg, [[STRW, 20], [WROG, 10]]);
  const z1 = await zListy(mg, STRW, "Zasiek", { klik: false });
  await nastepna(mg); await nastepna(mg);
  const z2 = await zListy(mg, STRW, "Zasiek", { klik: false });
  R.ok("Zasiek: w 2. rundzie po turze bez działań podświetlony", !z2.brak && z2.wlaczona, { z1: z1.wlaczona ?? z1, z2 });
  await przesun(mg, STRW, [5, 4]);
  await nastepna(mg); await nastepna(mg);
  await mg.evaluate(n => game.actors.getName(n).sheet.render(), STRW); await czekaj(800);
  const z3 = await zListy(mg, STRW, "Zasiek", { klik: false });
  R.ok("Zasiek: po turze z przesunięciem żetonu nie jest podświetlony", !z3.brak && !z3.wlaczona, z3);
  await mg.evaluate(n => game.actors.getName(n).sheet.close(), STRW);
  await bezWalki(mg);
});

await krok("A7 Redest: tura z ruchem bez karty, tura bez ruchu daje „Nałóż: Rozkojarzenie”; historia ruchu czyści się co turę", async () => {
  await uklad([[RED, 4, 6], [WROG, 12, 6]]);
  await celuj(mg, RED);
  const id = await postuj(mg, RED, "Redest");
  await wRamce(mg, id, null, `Nałóż: ${RED}`);
  await walka(mg, [[RED, 20], [WROG, 10]]);
  await przesun(mg, RED, [5, 6], [6, 6]);
  const m1 = await mg.evaluate(n => game.actors.getName(n).metryWTurze, RED);
  const n0 = await ileW(mg);
  await nastepna(mg);
  await czekaj(1200);
  const k1 = await teksty(n0, /Rozkojarz/);
  R.ok("Redest: po turze z ruchem (metry > 0) brak karty Rozkojarzenia", m1 > 0 && k1.length === 0, { m1, k1: k1.map(m => m.t) });
  await nastepna(mg);
  const m2 = await mg.evaluate(n => game.actors.getName(n).metryWTurze, RED);
  R.ok("historia ruchu żetonu na początku jego następnej tury jest pusta", m2 === 0, m2);
  const n1 = await ileW(mg);
  await nastepna(mg);
  const k2 = await az(async () => (await wiad(mg, n1)).find(m => m.przyciski.some(b => /Rozkojarz|Nałóż/.test(b)) && /Redest|Rozkojarz/.test(m.t + m.napisy.join(" "))), 6000);
  R.ok("Redest: po turze bez ruchu karta z przyciskiem Rozkojarzenia", !!k2, (await wiad(mg, n1)).map(m => [m.t.slice(0, 100), m.przyciski]));
  await bezWalki(mg);
});

await krok("A8 Klucznik: zdjęty z ręki nie daje darmowej Precyzji przy Potężnym Ataku, w ręku daje", async () => {
  await uklad([[KLU, 4, 8], [WROG, 9, 8]]);
  await celuj(mg, WROG);
  const proba = async () => {
    await mg.evaluate(n => { window.__pa = game.actors.getName(n).poteznyAtak().catch(e => console.error(e)); }, KLU);
    await czekaj(2000);
    const d = await ileDialogow(mg);
    const cele = await mg.evaluate(n => game.actors.getName(n).system.walka.cele.length, KLU);
    await zamknijDialogi(mg);
    await mg.evaluate(n => game.actors.getName(n).update({ "system.walka.cele": [], "system.walka.poteznyAtak": 0, "system.reakcje.wartosc": 1 }), KLU);
    return { dialogi: d, cele };
  };
  const bez = await proba();
  R.ok("Klucznik w plecaku: Potężny Atak bez wyboru celu Precyzji", !bez.dialogi.length && !bez.cele, bez);
  await uzbroj(KLU, "Klucznik");
  const z = await proba();
  R.ok("Klucznik w ręku: Potężny Atak otwiera Precyzję (okno wyboru albo cel na liście)", z.dialogi.length > 0 || z.cele > 0, z);
});

await krok("A9 Walnięcie Kolbą: karta liczy obrażenia Obuchowe", async () => {
  await uklad([[STRW, 4, 4], [WROG, 5, 4]]);
  await celuj(mg, WROG);
  await kosci(mg, TRAF);
  const u = await uzyj(mg, STRW, { nazwa: "Walnięcie Kolbą" });
  const o = okno(mg); await o.waitFor({ timeout: 8000 }); await czekaj(500);
  const n0 = await ileW(mg);
  await o.locator("button[data-action=ok]").click();
  const id = await az(() => mg.evaluate(([n0, T]) => game.messages.contents.slice(n0).find(m => m.getFlag(T, "karta"))?.id, [n0, T]), 10000);
  await czekaj(600);
  await obrona(mg, id, 0, "brak");
  const k = await kartaAtaku(id);
  const txt = await mg.evaluate(id => document.querySelector(`.chat-log li[data-message-id="${id}"]`)?.innerText.replace(/\s+/g, " "), id);
  R.ok("Walnięcie Kolbą: typ obrażeń na karcie Obuchowe", k?.efekty?.typ === "obuchowe" || /Obuchow/.test(txt), { u, typ: k?.efekty?.typ, txt: txt?.slice(0, 400) });
  const przed = await stan(mg, WROG);
  await mg.evaluate(id => document.querySelector(`.chat-log li[data-message-id="${id}"] button[data-akcja=obrazenia]`)?.click(), id);
  const po = await az(async () => { const s = await stan(mg, WROG); return (s.obu !== przed.obu || s.fiz !== przed.fiz) && s; }, 5000);
  R.ok("Walnięcie Kolbą: „Zadaj obrażenia” dodaje Obuchowe, nie Fizyczne", !!po && po.obu > przed.obu && po.fiz === przed.fiz, { przed: [przed.fiz, przed.obu], po: po && [po.fiz, po.obu] });
});

await krok("A10 Błyskawica i Garłacz na dwa cele: „Przeszkoda” nie zaznacza się sama", async () => {
  await uklad([[DZIAL, 5, 2], [WROG, 5, 4], [WROG2, 5, 7]]);
  await celuj(mg, WROG2, WROG);
  const o = await oknoAtaku(mg, DZIAL, "Błyskawica");
  const p = o.wiersze.find(w => /Przeszkod/.test(w.n));
  R.ok("Błyskawica, dwa cele w linii: „Przeszkoda” niezaznaczona", !p?.on, { p, wiersze: o.wiersze.map(w => `${w.n}:${w.on}`), uwaga: o.uwaga });
  await uzbroj(DZIAL, "Garłacz");
  await uklad([[DZIAL, 5, 5], [WROG, 6, 5], [WROG2, 7, 5]]);
  await celuj(mg, WROG, WROG2);
  const g = await oknoAtaku(mg, DZIAL, "Garłacz");
  const pg = g.wiersze.find(w => /Przeszkod/.test(w.n));
  R.ok("Garłacz, dwa cele w stożku: „Przeszkoda” niezaznaczona i brak ostrzeżenia o celu obok", !pg?.on && !/obok/.test(g.uwaga), { pg, uwaga: g.uwaga });
  await uzbroj(DZIAL, "Błyskawica");
});

await krok("A11 MG na innej scenie: Lęk przed Magią, Dźwięk Emocji, Znikające", async () => {
  await uklad([[MAG, 4, 4], [LEK, 5, 4], [BARD, 9, 4], [POD, 10, 4], [DAL, 14, 4], [PK, 4, 8], [WROG, 5, 8], [RYS, 6, 9]]);
  await walka(mg, [[MAG, 20], [LEK, 18], [BARD, 15], [POD, 12], [DAL, 11], [PK, 10], [WROG, 5], [RYS, 4]]);
  // Dźwięk Emocji: card posted while MG still sees the scene (targets), clicked from the other scene.
  await celuj(mg, POD, DAL);
  const idB = await postuj(mg, BARD, "Wyostrzenie Zmysłów", { razy: 1, dane: { wzmocnienieSasiadow: "Dźwięk Emocji" } });
  await mg.evaluate(() => { for (const t of [...game.user.targets]) t.setTarget(false, { releaseOthers: false }); });
  await ogladaj(mg, INNA);
  await zeruj(mg, MAG);
  const n0 = await ileW(mg);
  const r = await inkantuj(mg, MAG, "Uderzenie", { sel: SLOWO, k: ile(4), przedOknem: async p => { const d = pytanie(p); if (await d.waitFor({ timeout: 4000 }).then(() => true).catch(() => false)) await d.locator("footer button").first().click(); } }).catch(e => ({ blad: e.message }));
  const lek = await czekajWiad(mg, n0, /musi wykonać reakcję Ucieczki/, 5000);
  R.ok("Lęk przed Magią: MG na innej scenie inkantuje Słowo obok Lękliwego, czat przypomina o Ucieczce", !!lek, { r: r.blad ?? "", w: (await wiad(mg, n0)).map(m => m.t.slice(0, 100)) });
  await wRamce(mg, idB, null, `Nałóż: ${POD}`);
  await wRamce(mg, idB, null, `Nałóż: ${DAL}`);
  await czekaj(800);
  const eP = (await efekty(mg, POD)).find(e => e.n === "Wyostrzenie Zmysłów"), eD = (await efekty(mg, DAL)).find(e => e.n === "Wyostrzenie Zmysłów");
  const suma = e => (e?.e ?? []).reduce((s, x) => s + Number(x.match(/wartosc=(-?\d+)/)?.[1] ?? 0), 0);
  R.ok("Dźwięk Emocji (MG na innej scenie): sąsiad Barda dostaje jedno Wzmocnienie więcej niż postać daleko", !!eP && !!eD && suma(eP) === suma(eD) + 2, { obok: eP?.e, daleko: eD?.e });
  // Znikające: Pan Kotów knocks the enemy out; MG applies damage from the other scene.
  await mg.evaluate(n => { const a = game.actors.getName(n); return a.update({ "system.zdrowie.fizyczne": Math.max(0, (a.system.zdrowie.max ?? 10) - 1) }); }, WROG);
  await ogladaj(mg, S);
  await celuj(mg, WROG);
  const a = await oknoAtaku(mg, PK, "Sztylet", { wyslij: true, kosc: TRAF });
  await obrona(mg, a.id, 0, "brak");
  await mg.evaluate(() => { for (const t of [...game.user.targets]) t.setTarget(false, { releaseOthers: false }); });
  await ogladaj(mg, INNA);
  const n1 = await ileW(mg);
  await mg.evaluate(id => document.querySelector(`.chat-log li[data-message-id="${id}"] button[data-akcja=obrazenia]`)?.click(), a.id);
  const zn = await czekajWiad(mg, n1, /Kociego Towarzysza/, 7000);
  R.ok("Znikające (MG na innej scenie): wiadomość pisze o zasięgu Rysia", !!zn && /Ryś stoi .* m dalej/.test(zn.t), zn?.t ?? (await wiad(mg, n1)).map(m => m.t.slice(0, 120)));
  await ogladaj(mg, S);
  await bezWalki(mg);
});

await krok("A12 Szkoła Łasicy i Paraliż Bojowy znikają po zakończeniu walki", async () => {
  await uklad([[LAS, 3, 3], [PAR, 6, 6], [WROG, 12, 3]]);
  await walka(mg, [[LAS, 20], [PAR, 15], [WROG, 10]]);
  const par = await az(async () => (await efekty(mg, PAR)).some(e => e.n === "Paraliż Bojowy"), 6000);
  await nastepna(mg);
  const flaga = () => mg.evaluate(([n, T]) => Object.keys(game.actors.getName(n).flags?.[T] ?? {}), [LAS, T]);
  const f1 = await az(async () => { const f = await flaga(); return f.some(k => /przeciw/i.test(k)) && f; }, 5000) || await flaga();
  R.ok("Szkoła Łasicy: flaga po turze bez przeciwnika obok", f1.some(k => /przeciw/i.test(k)), f1);
  R.ok("Paraliż Bojowy: efekt na starcie walki", par, await efekty(mg, PAR));
  await bezWalki(mg);
  const f2 = await az(async () => { const f = await flaga(); return !f.some(k => /przeciw/i.test(k)) && f; }, 6000);
  const p2 = await az(async () => !(await efekty(mg, PAR)).some(e => e.n === "Paraliż Bojowy"), 6000);
  R.ok("po zakończeniu walki: flaga Szkoły Łasicy znika", !!f2, await flaga());
  R.ok("po zakończeniu walki: Paraliż Bojowy znika", p2, await efekty(mg, PAR));
});

await krok("A13 Litania Walki z Olbrzymami: darmowy Atak Okazyjny liczy się jako Atak Okazyjny", async () => {
  await uklad([[KAP, 3, 10], [POD, 5, 10], [WROG, 6, 10]]);
  await walka(mg, [[WROG, 20], [POD, 15], [KAP, 10]]);
  await celuj(mg, POD);
  const id = await postuj(mg, KAP, "Litania Walki z Olbrzymami");
  await wRamce(mg, id, null, `Nałóż: ${POD}`);
  const ef = await az(async () => (await efekty(mg, POD)).find(e => /Olbrzym/.test(e.n)), 5000);
  R.ok("Litania: efekt na Podopiecznym", !!ef, await efekty(mg, POD));
  await celuj(mg, POD);
  const a = await oknoAtaku(mg, WROG, "Sztylet", { wyslij: true, kosc: NIETRAF });
  await obrona(mg, a.id, 0, "obrona", ile(3)).catch(() => {});
  const b = await az(async () => { const b = await przyciskiLi(mg, a.id); return b.some(t => /Okazyjn/.test(t)) && b; }, 6000);
  R.ok("chybiony atak na dotkniętego: przycisk darmowego Ataku Okazyjnego", !!b, await przyciskiLi(mg, a.id));
  if (!b) return;
  const przed = await stan(mg, POD);
  await kosci(mg, TRAF);
  await mg.evaluate(id => { const x = [...document.querySelectorAll(`.chat-log li[data-message-id="${id}"] button`)].find(b => /Darmowy Atak Okazyjny/.test(b.textContent)); x?.click(); }, a.id);
  const o = okno(mg); await o.waitFor({ timeout: 8000 }); await czekaj(500);
  const tytul = await o.evaluate(el => el.querySelector(".window-title")?.textContent.trim());
  const n0 = await ileW(mg);
  await o.locator("button[data-action=ok]").click();
  const kid = await az(() => mg.evaluate(([n0, T]) => game.messages.contents.slice(n0).find(m => m.getFlag(T, "karta")?.atak)?.id, [n0, T]), 10000);
  await czekaj(1200);
  const k = await kartaAtaku(kid);
  const po = await stan(mg, POD);
  const pm = await mg.evaluate(n => { const a = game.actors.getName(n); return { ma: !!a.pamiec, l: a.licznikZdarzen()('atakOkazyjny', 'runda') }; }, POD); const l = pm.ma ? pm.l : 1;
  R.ok("darmowy Atak Okazyjny: karta oznaczona jako Okazyjny, Reakcja nietknięta (pamięć zapisuje zdarzenie tylko, gdy postać go potrzebuje)", k?.okazyjny === true && po.R === przed.R, { tytul, okazyjny: k?.okazyjny, pamiec: pm, R: [przed.R, po.R] });
  await bezWalki(mg);
});

await krok("sprzątanie", async () => { await bezWalki(mg); await zamknijDialogi(mg); });
await koniec();
