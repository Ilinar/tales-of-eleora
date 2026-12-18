/**
 * Opis w trybie „kliknij ołówek, żeby edytować” (<prose-mirror toggled>). Gdy arkusz odświeża się podczas pisania
 * (np. postać dostaje obrażenia), Foundry zamyka edytor i gubi niezapisany tekst. Te dwie funkcje, wołane
 * z _preSyncPartState i _syncPartState arkusza, przenoszą tekst do nowego edytora i otwierają go ponownie.
 */
import { zmianaPola } from "../rules/sciezki.mjs";
import { poZapisieOpisu } from "../postac/rozwoj.mjs";

/** Przed podmianą HTML: zapamiętaj tekst otwartych edytorów (`_value`: tekst sprzed pisania). */
export function zapamietajEdytory(poprzedni, stan) {
  stan.edytory = Array.from(poprzedni.querySelectorAll("prose-mirror[open]"), el => ({ nazwa: el.name, tekst: el.value, zmieniony: el.value !== el._value }));
}

/** Po podmianie HTML: zapisz tekst bez odświeżania (inaczej powstałaby pętla) i otwórz edytory. */
export function przywrocEdytory(arkusz, nowy, stan) {
  if (!arkusz.isEditable) return;
  for (const { nazwa, tekst, zmieniony } of stan.edytory ?? []) {
    const el = nowy.querySelector(`prose-mirror[name="${nazwa}"]`);
    if (!el) continue;
    const dokument = arkusz.document;
    // Bez przenoszenia do archetypu albo zdolności: dwa otwarte edytory nadpisywałyby się bez końca. Przenosi zamknięcie.
    if (zmieniony && foundry.utils.getProperty(dokument._source, nazwa) !== tekst) {
      dokument.update(zmianaPola(dokument._source, nazwa, tekst), { render: false, eleoraSynchronizacja: true });
    }
    if (zmieniony) el._setValue(tekst);
    el.open = true;
    // Tekst jest już zapisany, więc samo zamknięcie edytora nie odświeży arkusza, a podgląd pochodzi sprzed zmian.
    el.addEventListener("close", () => {
      poZapisieOpisu(dokument);
      if (el.isConnected) arkusz.render();
    }, { once: true });
  }
}
