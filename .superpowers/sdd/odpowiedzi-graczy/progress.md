# Postęp: odpowiedzi doświadczonych graczy na listę pytań do autora

Plan: `C:\Users\luczy\.claude\plans\dla-autora-odpowiedzi-od-glistening-eclipse-of-0e51a397-cc3b-4625-bb68-e5a682c2ea4f.md`
(zatwierdzony). Zapis rozstrzygnięć: `docs/ODPOWIEDZI-GRACZY.md`.

## Obowiązujące decyzje
1. Odpowiedzi graczy to ustalone zasady. Numery odpowiedzi odnoszą się do wersji listy, na którą odpowiadali
   (`docs/LISTA-DLA-AUTORA-GRACZE.md`): 1–9 jak w `docs/LISTA-DLA-AUTORA.md`, 10–36 to tam 11–37.
2. `docs/LISTA-DLA-AUTORA*.md` się nie zmienia (lista zamknięta). Zawężenie tylko w `docs/PYTANIA-DO-AUTORA.md`,
   bez zmiany numeracji: rozstrzygnięte zostaje pod numerem z dopiskiem „Rozstrzygnięte (odpowiedzi graczy…)”.
3. Krwawienie: każde osobny efekt z własnym czasem (model bez zmian); jeden udany test tamuje wszystkie.
4. 0 Zdrowia: utrata przytomności i krwawienie bez zmian, ale bez rany z tabeli; −6 i niżej śmierć.
5. Ogólny czas „do końca następnej tury” mają tylko okrzyki; stan z własnym końcem trwa do niego; bez czasu do
   usunięcia, z wpisem w czacie. Siła Unieruchomienia bez podanej = Siła unieruchamiającego.
6. Łza Szczęścia: przed testem zamiast zwykłej Kości Heroizmu, daje Wola + 1 sukcesów. Stado Nastrok: także Obrona.
7. Rozmiary (użytkownik z podręcznika, Receptury alchemiczne): Oliwa 3 × 3, Pył 5 × 5, Petarda i Mina 5 × 5
   w strefach: pole wybuchu, 1 kratka, 2 kratki.
8. Zasada domowa z odpowiedzi 13: ustawienie świata, domyślnie wyłączone.
9. Pytania 30 (Szczęściarz) i 20 (Stado) zostają dla autora. Do graczy nie ma pytań.
10. Commit tylko własnych plików (`git diff --cached`); pliki postępu są w gicie, cudzych nie dodawać. Bez push i tagu.

## Wpisy
- `git pull`: scalenie 484c44b (c3c9457 listy, e3939e6 pliki postępu w gicie). Sesja „Niespójności z WYNIKI.md”
  skończyła (5e150f7), pliki wolne.
- Trzech `worker` (opus, medium) w osobnych kopiach repo: 1) A Zatamuj, B tabela ran, E stany bez czasu, J rozmiary;
  2) C Celowanie przy kilku celach, D Nacięcie; 3) F Łzy, G towarzysze, H atuty, I zasada domowa. Dokumenty robię sam.
- Dokumenty zrobione, commit f1443e4 (ODPOWIEDZI-GRACZY, LISTA-DLA-AUTORA-GRACZE, PYTANIA, ZASADY-NOTATKI,
  ATUTY-PROJEKT-POZIOM-3, CLAUDE.md). Do poprawy po raportach agentów: wpisy „System: zmiana” w ODPOWIEDZI-GRACZY
  przy 23 (Odsłonienie) i 32 (Akademia), jeśli agent zostawi sam opis.
- C, D: commit 5ae72e6 (514 testów). A, B, E, J: commit 83d56af (520 testów; konflikty w karty.mjs i POSTEPY
  rozwiązane, obie strony). Owinięcie liczy Siłę unieruchamiającego (zgodnie z gracze 9). Czeka agent F, G, H, I.
- F, G, H, I: commit 95077a6 (534 testy, build-packs OK; konflikty DO-DECYZJI, POSTEPY i test rozwiązane, test agenta 3
  w test/odpowiedzi-graczy-atuty.test.mjs). Opisy w ODPOWIEDZI-GRACZY dopasowane do kodu: b30681c.
- Przegląd całości `reviewer` (opus, high) uruchomiony na 68f56a8..95077a6.
- Przegląd: 1 średni (Nacięcie z Łzą Szczęścia zabierało Łzę na każdy cel), 3 drobne (premia Miecznika na każdej karcie
  Nacięcia, „zuzyjPierwsze” bez sprawdzenia nadawcy, brak liczby Przebić w opisie Unieruchomienia), 1 informacja (stare
  światy mają stare kopie Łzy Szczęścia, Stada Nastrok, Przyszpilenia i Gryfa). Wszystkie poprawione sam, 535 testów,
  notatka w POSTEPY. Zostaje: sprawdzenie w Foundry (punkty w POSTEPY), pytania 20, 30, 33 do autora.
- Użytkownik: pytania do autora zapisać bez opisu, jak grają gracze; do testów w Foundry plan. Zrobione e88a02f
  (docs/PLAN-TESTOW-ODPOWIEDZI-GRACZY.md; przy okazji Unieruchomienie Gryfa z reakcji podaje Siłę z pola „Ile razy”).
