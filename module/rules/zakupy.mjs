/**
 * Zakupy przy tworzeniu postaci: ceny, suma i limit ze stanu. Kwoty liczymy w groszach (1 Gryf = 100 groszy).
 * Zasady: https://talesofeleora.com/postac/ („Podczas tworzenia postaci możesz wydać do 5 Złotych Gryfów”).
 * Bez globali Foundry (używają tego testy w Node).
 */
import { znacznikPoczatku } from "./plemie.mjs";
import { limitZakupow, naliczone } from "./poczatek.mjs";
import { sztukiZestawu, zestawRzeczy } from "./miejsca.mjs";

const GROSZE_W_GRYFIE = 100;
const TYPY = ["bron", "pancerz", "tarcza", "przedmiot", "receptura"];
const liczba = t => Number(String(t ?? 0).replace(",", "."));

/** „1 G 50 g” → 150 (duże G to Gryfy, małe g to grosze). Pusta cena → 0, nieczytelna → null. */
export function parsujCene(tekst) {
  const t = String(tekst ?? "").replace(/\s+/g, " ").trim();
  if (!t) return 0;
  const m = /^(?:(\d+(?:[.,]\d+)?) ?G(?:ryf[a-zó]*)?)?(?:(?:^| )(\d+(?:[.,]\d+)?) ?g(?:r\.?|rosz[a-zy]*)?)?$/.exec(t);
  return m ? Math.round(liczba(m[1]) * GROSZE_W_GRYFIE + liczba(m[2])) : null;
}

/** 150 → „1 G 50 g”. */
export function formatCeny(grosze) {
  const gryfy = Math.floor(grosze / GROSZE_W_GRYFIE), reszta = grosze % GROSZE_W_GRYFIE;
  return [gryfy || !reszta ? `${gryfy} G` : "", reszta ? `${reszta} g` : ""].filter(Boolean).join(" ");
}

/**
 * Ekwipunek postaci z kosztem. Rzecz od obecnego plemienia, stanu albo atutu (znacznik) jest darmowa w jednej sztuce,
 * poza recepturą: plemię daje jej znajomość, a nie gotowy preparat. Postać, która
 * dostała rzeczy od stanu przed wprowadzeniem znaczników, ma darmową jedną sztukę każdej nazwy z ekwipunku stanu.
 * @param {Iterable<{id: string, name: string, img: string, type: string, system: object, flags?: object}>} przedmioty
 * @returns {{suma: number, limit: number|null, przekroczony: boolean, pozycje: object[]}}  kwoty w groszach; limit null = brak
 *   pozycja: { id, nazwa, img, ilosc, darmowa, koszt, bezCeny, nieczytelna, cena, zestaw }; rzeczy z rozpakowanego
 *   zestawu to jedna pozycja z jego nazwą i ceną, a dokupione sztuki takiej rzeczy liczą się po jej własnej cenie
 */
export function zakupy(przedmioty) {
  const lista = [...przedmioty];
  const stan = lista.find(i => i.type === "stan");
  // Darmowy atut od stanu nie znaczy, że stan dał też ekwipunek.
  const odStanu = stan && (naliczone(stan) || lista.some(i => TYPY.includes(i.type) && znacznikPoczatku(i)?.zrodlo === stan.id));
  const wolne = stan && !odStanu ? [...(stan.system.ekwipunek ?? [])] : [];
  const pozycje = [], zestawy = new Set();
  for (const i of lista) {
    if (!TYPY.includes(i.type) || i.system.bezBroni) continue;
    const ilosc = i.system.ilosc ?? 1;
    if (i.type === "receptura" && !ilosc) continue; // sama znajomość receptury nic nie kosztuje
    const zestaw = zestawRzeczy(i);
    if (zestaw) {
      if (!zestawy.has(zestaw.id)) {
        zestawy.add(zestaw.id);
        let darmowy = lista.some(p => p.id && p.id === znacznikPoczatku(i)?.zrodlo);
        const nr = darmowy ? -1 : wolne.indexOf(zestaw.nazwa);
        if (nr >= 0) { wolne.splice(nr, 1); darmowy = true; }
        const cena = parsujCene(zestaw.cena);
        pozycje.push({ id: i.id, nazwa: zestaw.nazwa, img: zestaw.img || i.img, ilosc: 1, darmowa: darmowy, koszt: darmowy ? 0 : cena ?? 0,
          bezCeny: !darmowy && cena === 0, nieczytelna: !darmowy && cena === null, cena: zestaw.cena, zestaw: zestaw.id });
      }
      const dokupione = ilosc - sztukiZestawu(i);
      if (dokupione < 1) continue;
      const cena = parsujCene(i.system.cena);
      pozycje.push({ id: i.id, nazwa: i.name, img: i.img, ilosc: dokupione, darmowa: false, koszt: (cena ?? 0) * dokupione,
        bezCeny: cena === 0, nieczytelna: cena === null, cena: i.system.cena });
      continue;
    }
    let darmowa = i.type !== "receptura" && lista.some(p => p.id && p.id === znacznikPoczatku(i)?.zrodlo);
    const w = darmowa ? -1 : wolne.indexOf(i.name);
    if (w >= 0) { wolne.splice(w, 1); darmowa = true; }
    const platne = Math.max(0, ilosc - (darmowa ? 1 : 0));
    const cena = parsujCene(i.system.cena);
    pozycje.push({
      id: i.id, nazwa: i.name, img: i.img, ilosc, darmowa: darmowa && !platne, koszt: (cena ?? 0) * platne,
      bezCeny: platne > 0 && cena === 0, nieczytelna: platne > 0 && cena === null, cena: i.system.cena
    });
  }
  const suma = pozycje.reduce((s, p) => s + p.koszt, 0);
  const limit = limitZakupow(stan?.system, lista.filter(i => i.type === "cecha" && i.system.poczatek).map(i => i.system.poczatek));
  return { suma, limit, przekroczony: limit !== null && suma > limit, pozycje };
}
