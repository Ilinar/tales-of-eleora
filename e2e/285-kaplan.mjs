// Kapłan: karta „Wezwania trwają” mówi o postaciach w obszarze Inwokacji, a ponowione Przekleństwo dokłada poziom Zmrożenia,
// najwyżej do 3. Konta Gamemaster i Gracz; postacie „T17 …” z 160-przygotuj.mjs. Uruchomienie: node 285-kaplan.mjs
import { start, OUT, az, li, ile, znacznik, czekajNa, st, zeruj, inkantuj, wRamce, usunWalki, walka, tura, cel, zKompendiow, dodajPrzedmioty,
  MODLITWA } from "./pomoc-160.mjs";
import { przygotuj, A } from "./160-przygotuj.mjs";

const { R, mg, gr, krok, koniec } = await start("285");
const { KAP, W } = A;
const INW = "Podstawowa Inwokacja", PRZ = "Mroźny Płomieniu";
let nakladanie = null;

await krok("przygotuj", async () => {
  const r = await przygotuj(mg, gr, R); nakladanie = r.nakladanie;
  if (!(await st(mg, KAP)).przedmioty.includes(`modlitwa:${PRZ}`)) {
    const { brak, wynik } = await zKompendiow(mg, [["wiara", PRZ]]);
    R.ok("Przekleństwo jest w kompendium", !brak.length, brak);
    await dodajPrzedmioty(mg, KAP, wynik);
  }
});

await krok("ponowione Przekleństwo dokłada poziom", async () => {
  await usunWalki(mg); await zeruj(mg, KAP, W); await cel(gr);
  const id = await walka(mg, { [W]: 20, [KAP]: 15 }, 2);
  await inkantuj(gr, KAP, INW, { sel: MODLITWA, k: ile(2) });
  await inkantuj(gr, KAP, PRZ, { sel: MODLITWA, k: ile(6) });
  for (const [runda, poziom] of [[1, 1], [2, 2], [3, 3], [4, 3]]) {
    // Tura bez Inkantacji zabiera Koncentrację, a poniżej 0 zrywa Litanię: zestaw ją uzupełnia.
    await mg.evaluate(n => canvas.tokens.placeables.find(t => t.name === n).actor.update({ "system.magia.koncentracjaMod": 0 }), KAP);
    const od = await znacznik(gr);
    let kto = "";
    for (let i = 0; i < 3 && kto !== KAP; i++) kto = (await tura(mg, id))[1];
    R.ok(`tura Kapłana, ${runda}. raz`, kto === KAP, kto);
    const k = await czekajNa(gr, od, /działają ponownie w tej turze: Mroźny Płomieniu\. Zaznacz postacie w obszarze Inwokacji i nałóż Wezwania jeszcze raz\./);
    R.ok("karta mówi o postaciach w obszarze Inwokacji", !!k, k);
    if (!k) return;
    // Zmrożenie może samo spaść w turze celu, więc poziom przed kliknięciem ustawia zestaw.
    await mg.evaluate(async ([n, p]) => { const a = canvas.tokens.placeables.find(t => t.name === n).actor; await a.zmienStan("zmrozenie", p - (a.stany?.zmrozenie ?? 0)); }, [W, Math.min(3, runda - 1)]);
    await cel(gr, W);
    await wRamce(gr, k.id, PRZ, "Nałóż na zaznaczone cele");
    const po = await az(async () => { const s = (await st(mg, W)).stany.zmrozenie ?? 0; return s === poziom && s; });
    R.ok(`Zmrożenie celu po „Nałóż”: ${poziom}`, po === poziom, (await st(mg, W)).stany);
    if (runda === 1) await li(gr, k.id).screenshot({ path: OUT + "285-wezwania-trwaja.png" }).catch(() => {});
  }
  await usunWalki(mg); await cel(gr); await zeruj(mg, KAP, W);
});

await usunWalki(mg).catch(() => {});
if (nakladanie && nakladanie !== "recznie") await mg.evaluate(v => game.settings.set("tales-of-eleora", "nakladanieEfektow", v), nakladanie).catch(() => {});
await koniec();
