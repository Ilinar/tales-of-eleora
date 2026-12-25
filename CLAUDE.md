# Tales of Eleora: system Foundry VTT

Własny **system** Foundry (id `tales-of-eleora`, nie moduł) do autorskiej gry fabularnej. Zasady są na
https://talesofeleora.com. Wydana wersja jest w `system.json`, a gracze dostają ją z wydań na GitHubie.

## Zanim zaczniesz
1. `git pull`, a gdy zmienił się `package-lock.json`, także `npm ci`.
2. Przeczytaj `docs/STAN.md`: co jest gotowe, co zostało, kto nad czym pracuje i spis dokumentów.
3. Pierwszy raz na tym komputerze: część „Praca nad projektem” w `README.md`.

Przed zmianą działania sprawdź `docs/DECYZJE.md` i `docs/DO-DECYZJI.md`. Pola i wzory treści opisuje `CONTRIBUTING.md`.

## Kto decyduje
- **O zasadach gry autor zasad.** Zasad nie zgadujemy i nie poprawiamy: źródłem jest strona albo odpowiedź autora.
  Gdy strona jest niejasna, wybierz rozsądne rozwiązanie, pracuj dalej i dopisz pytanie z „Przyjęte: …” do
  `docs/PYTANIA-DO-AUTORA.md`. Numerów tam nie zmieniaj; rozstrzygnięte pytania zostają pod numerem.
- **O wyglądzie, działaniu i wydaniach Ilinar**, właściciel projektu. Wątpliwość nie zatrzymuje pracy: wybierz i dopisz do
  `docs/DO-DECYZJI.md`, co wybrano, jakie są inne możliwości i gdzie to zmienić. Po decyzji przenieś ją do `docs/DECYZJE.md`.
- Inne osoby poprawiają błędy i treść i mogą proponować zmiany, ale tego, co jest w `docs/DECYZJE.md`, bez Ilinara nie zmieniają.

## Praca kilku osób
- Zmiany idą prosto na `main`. Przed większą pracą dopisz w `docs/STAN.md` („Kto nad czym pracuje”), kto i co robi,
  a po skończeniu usuń wpis. Zapisz go od razu w osobnym commicie i zapytaj, czy go wysłać: bez wysłania inni go nie zobaczą.
- Gdy GitHub odrzuci wysyłkę, bo ktoś był szybszy: `git pull --rebase`, `npm test` i wyślij jeszcze raz.
- Zapisz commit po każdej skończonej zmianie, po `npm test`, bez pytania. Opis po polsku. Dodawaj pliki po nazwie, nigdy
  `git add -A` ani `git add .`: w folderze może leżeć niezapisana praca innej osoby albo sesji. Jej nie zapisuj bez pytania.
- **Wysyłka na GitHub (`git push`) tylko na prośbę.** Na koniec sesji powiedz, ile zmian czeka na wysłanie, i przypomnij,
  że bez tego inni ich nie zobaczą.
- **Wydanie (tag `v*`) tylko na prośbę Ilinara**, bo nowa wersja od razu trafia do graczy.
- Każdy zapisuje zmiany pod swoją nazwą z GitHuba i adresem `…@users.noreply.github.com`. Repozytorium jest publiczne:
  nie wpisuj do niego prywatnych adresów, danych osób ani ścieżek z własnego komputera. Autorem systemu
  w manifestach i licencji jest Ilinar.
- Wszystko, co potrzebne następnej osobie, zapisz w repozytorium: wynik w `docs/`, postęp trwającej dużej pracy
  w `.superpowers/sdd/<temat>/progress.md`. Folder skończonej pracy usuń. `tmp/` i pamięć Claude zostają na jednym komputerze.

## Język i teksty
- Rozmowa, interfejs, dokumenty i opisy commitów po polsku: krótkie, zwykłe zdania, zrozumiałe dla kogoś, kto nie zna
  kodu. Bez kalk z angielskiego i bez żargonu.
- W kodzie nazwy i komentarze są w większości po polsku. Pisz tak jak w pliku, który zmieniasz.
- W dokumentach i w tym pliku jest tylko to, co obowiązuje: bez dat, przebiegu prac i odhaczonych list. Co zrobiono i dlaczego,
  mówi historia gita. Gdy coś się zmienia, przepisz zdanie na nowo.
- `docs/POSTEPY.md` jest dla testerów: uzupełnij go przy każdej większej zmianie. `docs/WYDANIE.md` to opis wydania na GitHubie.

## Zasady projektu
- **Zero zależności od modułów** (bez lib-wrapper, socketlib itp.).
- Obsługa jak w WFRP4e: okno testu, karty czatu z przyciskami, testy sporne, stany w HUD. Wzorujemy się na działaniu,
  kodu wfrp4e nie kopiujemy.
- System **śledzi, nie blokuje**: ostrzega, ale pozwala grać dalej.
- **Teksty ma móc zmieniać autor zasad**, który nie zna JavaScriptu ani Foundry. Treść jest w `content/` jako Markdown
  z nagłówkiem YAML i z niej budujemy kompendia. Napisy interfejsu są w `lang/pl.json`, karta w HBS i CSS.
- Treść pochodzi ze strony zasad, słowo w słowo. `_ref/roll20/sheet.html` to wzór układu karty i wyliczeń; jego treść jest
  przestarzała. To, co system liczy sam, i to, co zostaje graczowi, mówi dopisek „W Foundry: …” we wpisie.
- Magia działa według obecnej strony, a liczby, które autor zapowiedział zmienić, są w jednym miejscu (`MAGIA` w `module/config.mjs`).

## Dwa pakiety z jednego repozytorium
- System `tales-of-eleora`: kod, karta, kompendia `akcje` i `zasady`. Moduł `tales-of-eleora-core` w `core/`: pozostałe
  kompendia, manifest `core/module.json`.
- Kompendium należy do pakietu, którego manifest je deklaruje. Kod szuka kompendiów przez `kompendium()` z
  `module/kompendia.mjs`, nigdy po samym `SYSTEM_ID`. Nie przenoś kompendium między pakietami: zmienia się jego adres
  i zrywają się powiązania w światach graczy.
- `packs/` i `core/packs/` nie są w repozytorium: buduje je `npm run build-packs`, a przy wydaniu GitHub.
- Pliku w `content/`, który był już w wydaniu, nie przenoś i nie zmieniaj mu nazwy: ze ścieżki powstaje adres wpisu
  w światach graczy.
- Nowe pole w `module/data/items.mjs` dopisz też w `tools/pola.mjs`.

## Polecenia
| Polecenie | Co robi |
|---|---|
| `npm test` | testy zasad, bez Foundry |
| `npm run build-packs` | `content/` → `packs/` i `core/packs/` |
| `npm run deploy` | kopiuje system i moduł do Foundry na tym komputerze; najpierw zamknij Foundry |
| `npm run build` | oba powyższe |
| `npm run import-tresci -- <plik.json> [--nadpisz]` | wpisy zapisane w Foundry → `content/`; potem przejrzyj zmiany |
| `npm run atuty-ze-strony -- --lista` | co ze strony już jest; `--kategoria <k>` albo `--nazwy "A,B"` tworzy brakujące szkielety |
| `npm run bestie-ze-strony -- --lista` | to samo dla bestii; `--grupa <g>` albo `--nazwy "A,B"` |
| `npm run magia-ze-strony -- --forma arkana --lista` | to samo dla magii; `--grupa <g>` albo `--nazwy "A,B"` |

Skrypty `…-ze-strony` nie nadpisują istniejących plików. Strona zasad odrzuca zbyt częste zapytania: zapisz ją raz
i podawaj plik przez `--plik`. Nie uruchamiaj dwóch `build-packs` naraz, bo popsują `packs/`.

## Wygląd
- Cały system ma wygląd karty postaci. Kolory, czcionki i wspólne elementy są w `styles/pergamin.css` (kolory tylko ze
  zmiennych `--el-*` z bloku `:root`), układ części w `styles/eleora.css`.
- Nowe okno otwieraj przez `oknoDialogu()` z `module/wyglad.mjs`, a arkusz niech ma klasy `eleora themed theme-light`.
  Inaczej dostanie ciemny motyw Foundry i ciemne napisy wypadną na ciemnym tle.
- Po zmianie CSS obejrzyj okna, czat i tracker na zrzutach przy ciemnym motywie interfejsu. Test, który sprawdza samo
  działanie, nieczytelnego napisu nie wykryje.

## Testy w Foundry
- Opis i skrypty: `e2e/README.md`. Tylko świat testowy `eleora-testy`, po polsku.
- **Claude nie uruchamia Foundry bez zgody osoby, do której należy licencja.** Po testach od razu wyłącz serwer i powiedz,
  że licencja jest wolna. Nie czytaj pliku `Config/admin.txt`.
- Gdy w folderze jest niezapisana praca innej osoby albo sesji, kopiuj do Foundry z czystej kopii (`git worktree`).

## Wydanie
Na prośbę Ilinara: podnieś `version` w `system.json` (tylko tam), napisz `docs/WYDANIE.md`, zapisz commit, wyślij `main`
i tag `v<wersja>`. GitHub sprawdzi testy, zbuduje kompendia i opublikuje system z modułem w tej samej wersji. Wydania
nie da się cofnąć u graczy, którzy je zainstalowali: błąd naprawia się kolejną wersją.
