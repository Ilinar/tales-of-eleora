Poprawki po pierwszych testach w Foundry v14 (wersja 0.2.0 przeszła automatyczne testy wszystkich funkcji):
- **Czytelna karta w ciemnym motywie Foundry:** nagłówki sekcji Cech, etykieta „Opis”, imię i ikony stanów były
  prawie niewidoczne na jasnym tle.
- **Udźwig liczony z Siły** (plus ręczna poprawka). Nowe efekty atutów: `ciezar` (zmniejsza ciężar wyposażenia)
  i `udzwig` (podnosi limit).
- Karta obrony w trybie „stały próg” nie pokazuje już „Kości Heroizmu: 0”.
- Redukcja obrażeń z atutu (np. Mocna Głowa) jest opisana na karcie jako atut, a nie jako Odporność.
- Atak bestii nazywa się na karcie „Atak naturalny”.
- Zgodność z Foundry v14 i v16: tryb wiadomości ustawiany nowym sposobem.

**Uwaga przy aktualizacji:** dawne pole „Udźwig” na karcie znika; limit liczy się teraz z Siły. Jeśli ktoś miał
wpisany inny udźwig, wpiszcie różnicę w polu poprawki obok.

**To wersja testowa.** Co jest, co sprawdzić i jak zgłaszać błędy:
[docs/POSTEPY.md](https://github.com/Ilinar/tales-of-eleora/blob/main/docs/POSTEPY.md).

## Aktualizacja
Ekran startowy Foundry → **Systemy gry** → przy Tales of Eleora kliknij **Aktualizuj**.

## Instalacja (MG, w Foundry v13 lub v14)
1. Ekran startowy Foundry → **Systemy gry** → **Zainstaluj system**.
2. Na dole okna, w polu **Adres URL manifestu**, wklej:
   `https://github.com/Ilinar/tales-of-eleora/releases/latest/download/system.json`
3. Kliknij **Zainstaluj**, potem utwórz nowy świat z systemem **Tales of Eleora**.

Gracze niczego nie instalują. Nowe wersje Foundry pokaże jako aktualizację systemu.
