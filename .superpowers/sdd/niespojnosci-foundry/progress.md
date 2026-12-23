# Postęp: 18 niespójności z testów w Foundry + cofanie obrażeń

Plan: `C:\Users\luczy\.claude\plans\pasted-content-id-d8c3-agenci-gentle-spindle-of-ac763ab0-e404-44e1-93c9-24196910757f.md`
Lista: `.superpowers/sdd/testy-foundry/WYNIKI.md`, sekcja „Do decyzji”.

## Obowiązujące decyzje (użytkownik, 2026-12-23)
- P1 Łaknienie Krwi „zranionego” (Lew, Wargin, Krugar, Kruk): okno ataku zaznacza samo, gdy cel ma obrażenia.
- P2 Maść z Zakrzypu: pozycja w oknie Odpoczynku, +3 do leczenia, zużywa 1 sztukę maści z ekwipunku.
- P3 Wygaszenie: zostaje, pytanie do autora.
- P4 „Rozpoznanie Gruntu”, „Potężne Cięcie” wielkimi literami.
- P6 Przytrzymanie: poprawić opisy (przycisk „Nałóż”), działanie bez zmian.
- P7 Kontra: działanie bez zmian, poprawić opis w POSTEPY.
- P8 Drugi Pies z kompendium: dodaje drugiego, bez pytania, bez zmian.
- P9 Więź + wszystkie przyciski obrażeń/stanów: po kliknięciu „Zadano…”, prawy klik cofa (obrażenia, stany z tego
  kliknięcia, utrata przytomności i umieranie od niego; tabeli ran nie). Cofa MG i ten, kto kliknął. Osobny etap 2.
- Moje (bez pytania, użytkownik zatwierdził plan): P5 popr. PODRECZNIK-STAN; P10, P17, P18 bez zmian; P11 kara za dystans
  w metrach; P12 Rozproszenie nie znika na linii strzału; P13 migrujTarcze bez pola parowanie; P14 zbadać i naprawić;
  P15, P16 pytania do autora.
- Wspólne pliki: kolejność uzgadniam wprost z „Krwawienie i trudności w Bajarzu”; przed commitem git diff. Foundry: uzgodnić
  z tą sesją i użytkownikiem. „Otwarte wątki w sesji” już nie pilnuje: bez meldunków.

## Wpisy
- Start etapu 1 na cad8b3e.
- Strona zasad (agent web-fetch): Zerwanie Wiary = 1 Zmęczenie, nowa Inwokacja zrywa Litanię → P16 zgodne, bez pytania.
  Wygaszenie: dwa wpisy (Słowo Mocy Intencji i Wolne Słowo). Na Kogoś: brak reguły o Wzmocnieniach w sporze.
- Commit 2201a49: opisy (P4–P7), pytania do autora (P3, P15).
- Kolejność z sesją „Krwawienie i trudności w Bajarzu”: ona teraz docs, jej kod po moim etapie 2 (dać znać po etapie 1 i 2).
- Agent worker (opus, medium) robi kod etapu 1: P1, P2, P11, P12, P13, P14.
- Agent etapu 1 skończył: 496/496 testów, build-packs OK. Przyczyna P14: karty Wiary i efektów formuły bez `uzycie`
  i `razy` → `reczny`. Dodatkowo poprawił metryWTurze (ten sam błąd jednostek). Punkty POSTEPY przeniosłam do nowej
  części „Poprawki po testach automatem (jeszcze niesprawdzone w Foundry)”.
- Commit f2d377d (kod etapu 1). Przegląd etapu 1 (reviewer, czyta z commitów, bez testów) i agent etapu 2 (worker) ruszyli
  równolegle. Sesja Krwawienie powiadomiona.
- Przegląd etapu 1: 1 ważne (karta formuły nakładała stare słowa ponownie; Wywołanie zastępowało mocniejsze efekty),
  5 drobnych. Poprawki sama → commit 94917ce (migracja tarczy wycofana: częściowy zapis nadpisałby Parowanie).
  Zawijanie wiersza w DO-DECYZJI (Zmiana: kartaEfektow…) poprawione, niezacommitowane: wejdzie z etapem 2.
- Agent etapu 2 skończył: 505/505. Commit 059ab2d (napisy „Zadano…”, cofanie, kolejka u MG). Nie cofa: tabeli ran,
  pamięci walki atakującego, wysłanych wiadomości, zużytej maści. Przegląd etapu 2 (reviewer) ruszył. Sesja Krwawienie
  czeka na „wolne” po poprawkach z przeglądu.
