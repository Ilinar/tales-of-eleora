# Stan projektu

Zacznij od tego pliku. Mówi, co jest gotowe, co zostało i gdzie czego szukać.

## Kto nad czym pracuje

Przed większą pracą dopisz tu wiersz, a po jej skończeniu usuń go. Inni zobaczą go dopiero po wysłaniu na GitHub.

| Kto | Co robi | Których plików to dotyczy |
|---|---|---|
| Ilinar (Claude) | okrzyki na karcie bestii, obszary Arkanów i Dzikiej Magii na mapie, wydanie 0.15.0; postęp w `.superpowers/sdd/wydanie-0-15/progress.md` | `module/`, `content/arkana/`, `content/dzika-magia/`, `lang/pl.json`, `docs/` |

## Co jest gotowe

Wszystko, co opisuje strona zasad, poza ziołami:

| Dział | Treść | Kod |
|---|---|---|
| Karta, testy, walka, stany, rany | `content/akcje/`, `content/zasady/` | `module/walka/`, `module/rules/`, `module/czat/` |
| Archetypy, typy, plemiona, stany | `content/archetypy/`, `content/plemiona/`, `content/stany/` | `module/postac/rozwoj.mjs` |
| Kreator postaci | | `module/apps/kreator-postaci.mjs`, `module/rules/tworzenie.mjs` |
| Atuty | `content/atuty/` | `module/rules/atuty.mjs`, `EFEKTY_ATUTOW` w `module/config.mjs` |
| Magia: Arkana, Wiara, Dzika Magia, Bard | `content/arkana/`, `content/wiara/`, `content/dzika-magia/`, `content/tabele/` | `module/walka/arkana.mjs`, `wiara.mjs`, `emocje.mjs` |
| Alchemia i okrzyki | `content/receptury/`, `content/okrzyki/` | `module/walka/preparaty.mjs` |
| Obszary na mapie | pole `obszar` we wpisach | `module/walka/obszary.mjs` |
| Bestiariusz i Zwierzęcy Towarzysze | `content/bestiariusz/`, `content/archetypy/wladca-bestii/` | `module/walka/towarzysze.mjs`, `module/rules/towarzysze.mjs`, `module/apps/arkusz-bestii.mjs` |
| Czas wolny, podróż, Oddanie inicjatywy | `content/zasady/`, `content/akcje/` | `module/walka/podroz.mjs`, `module/walka/oddanie.mjs`, `trening.mjs` i `odpoczynek.mjs` w `module/rules/` |
| Ekwipunek | `content/bron/`, `content/pancerze/`, `content/przedmioty/` | `module/rules/bron.mjs`, `module/rules/zakupy.mjs` |

**Jak sprawdzić, czy coś już jest:** porównaj stronę zasad z plikami. Przy każdej pozycji zobaczysz „jest” albo „nowy”.

```
npm run atuty-ze-strony -- --lista
npm run bestie-ze-strony -- --lista
npm run magia-ze-strony -- --forma arkana --lista      # także wiara, emanacje, piesni, tabele
```

- Porównanie sprawdza nazwy, nie to, czy tekst na stronie się zmienił.
- Forma `wiara` pokazuje jako nowe 11 Litanii, które już są. Strona powtarza ich nazwy albo ich nie podaje, więc w plikach
  mają dopisek, np. „Litania Spokojnego Kroku (Płynący Powoli)”.
- Trzy bestie (Utopiec, Dorosła Kikimora, Królowa Kikimor) polecenie pokazuje z błędem, bo ich liczby na stronie nie
  zgadzają się z zasadami. Czekają na autora.

Co system liczy sam, a co zostaje graczowi, mówi dopisek „W Foundry: …” w każdym wpisie. Zbiór tego, czego system nie
przejmie: `docs/LICZENIE-STAN.md`.

## Co zostało

**Czeka na autora zasad**
- Zioła: strona ich nie opisuje.
- Odpowiedzi na pytania z `docs/LISTA-DLA-AUTORA.md`.
- Zapowiedziana przebudowa magii: po niej trzeba przejrzeć zaklęcia, liczby w `MAGIA` i atuty magiczne.
- Limity Akcji i Reakcji bestii rosnące z Intuicją.
- Dosłowne teksty podstawowych akcji: w `content/akcje/` są streszczenia.
- Login na GitHubie (dostęp do repozytorium), imię albo nick do pola `authors` i potwierdzenie zgody na publiczne repozytorium z treścią zasad.

**Czeka na Ilinara**
- Wybory z `docs/DO-DECYZJI.md`.
- Kto stawia serwer Foundry dla grupy.

**Do zrobienia**
- Wydanie: na następną wersję czekają Atak Okazyjny za Przeładowanie i krytyczną porażkę oraz poprawki pola Deszczu
  i własnego archetypu. Po wydaniu usuń te poprawki ze „Znanych ograniczeń” w `docs/POSTEPY.md`.
- Własne ikony bestii, które mają domyślny portret: Puchacz, Puszczyk, Sokół Turiański, Orzeł, Orzeł Biały – Srebrzyc,
  Kruk, Krugar, Bazyliszek, Strzyga, Płanetnik.
- Święty Młot i Grzmot pokazują w oknie ataku po trzy wiersze o wartości 0. Liczą dobrze, ale może to mylić. Trzeba
  zdecydować, czy łączyć je w jeden.
- Sprawdzenie przy stole: lista w `docs/POSTEPY.md`. Tam jest też to, czego nie sprawdził automat.

## Gdzie co jest

| Plik | Po co |
|---|---|
| `README.md` | instalacja, pierwsze uruchomienie, wydanie |
| `CLAUDE.md` | zasady pracy dla Claude i dla ludzi |
| `CONTRIBUTING.md` | jak zmieniać treść w `content/`: wszystkie pola i wzory |
| `docs/DECYZJE.md` | co jest postanowione |
| `docs/DO-DECYZJI.md` | co wybraliśmy na razie i jak to zmienić |
| `docs/PYTANIA-DO-AUTORA.md` | pytania o zasady i to, jak system działa do odpowiedzi; numerów nie zmieniać |
| `docs/LISTA-DLA-AUTORA.md` | te same pytania napisane dla autora; `-SPIS` i `-MAPA` łączą numery, `-GRACZE` to wersja, na którą odpowiadali gracze |
| `docs/OBSZARY-DZIKIEJ-MAGII.md` | dla testerów: jaki obszar mają Emanacje i Pieśni, jaki miały i które go nie mają |
| `docs/ODPOWIEDZI-GRACZY.md` | skąd wzięły się zasady, których nie ma na stronie |
| `docs/ZASADY-NOTATKI.md` | krótki wyciąg zasad; rozstrzyga strona |
| `docs/ATUTY-PROGRAMISTA.md` | jak w kodzie dodać nowy rodzaj efektu |
| `docs/MAGIA-PROJEKT.md` | jak działa magia w systemie |
| `docs/LICZENIE-STAN.md` | czego system nie liczy i dlaczego |
| `docs/POSTEPY.md` | dla testerów: co jest i co sprawdzić |
| `docs/WYDANIE.md` | opis najnowszego wydania; trafia na GitHuba |
| `e2e/README.md` | testy w prawdziwym Foundry |
| `_ref/roll20/` | karta z Roll20, wzór układu i wyliczeń |
