# Plan: odpowiedzi na pytania do autora z podręcznika na stronie

## Context

`docs/PYTANIA-DO-AUTORA.md` zebrało ok. 190 pytań (117 o atuty, 12 o zasady ogólne, ok. 10 o archetypy
i plemiona, 6 o receptury i okrzyki, 33 o Księgę Bestii, 8 o Zwierzęcych Towarzyszy) oraz 6 pytań
w `docs/ATUTY-PROJEKT-POZIOM-3.md` (części „Pytania do autora zasad”). Użytkownik chce, żeby przed wysłaniem
do autora przeszukać cały podręcznik (https://talesofeleora.com) i rozstrzygnąć wszystko, co się da. Autor dostaje
tylko to, na co tekst nie odpowiada.

Co wiem o stronie (sprawdzone 2026-12-22):
- WordPress, 121 podstron (spis: `https://talesofeleora.com/wp-json/wp/v2/pages`, 2 strony wyników po 100).
  Atuty są już na podstronach `/postac/atuty/cechy/`, `/zdolnosci/`, `/szkoly-fechtunku/`, bestie na
  `/x-ksiega-bestii-i-ziol/spis-bestii/<grupa>/`, magia, alchemia i ekwipunek też mają podstrony.
- Autor zmienia tekst na bieżąco: po napisaniu pytań (17–22.12) zmieniły się m.in. Walka (20.12), Szkoły
  Fechtunku (20.12), Plemiona (20.12), Spotkania (21.12), Cechy i Zdolności (17.12). Część pytań może być
  już nieaktualna.
- Serwer ogranicza liczbę zapytań: po kilku szybkich odpowiada „Too Many Requests” i każe czekać 300 s.

## Decyzje użytkownika (zapisać w pliku postępu)
1. Odpowiedź przez jednoznaczny podobny przypadek (np. inny atut opisuje ten sam ruch dokładniej) **liczy się
   jako odpowiedź**. W raporcie oznaczona osobno („z podobnego przypadku”), żeby było ją widać.
2. Gdy podręcznik mówi co innego niż „Przyjęte”: **najpierw raport**, poprawki kodu i treści dopiero po przejrzeniu
   przez użytkownika, osobnym krokiem z testami.
3. Pytania bez odpowiedzi idą do autora jako **osobna lista napisana dla niego**: bez szczegółów Foundry, z cytatem
   ze strony i tym, jak gramy do czasu odpowiedzi. `docs/PYTANIA-DO-AUTORA.md` zostaje naszą roboczą listą.

## Krok 0. Przygotowanie (główna sesja)
- `git pull` (dwa komputery).
- Plik postępu `.superpowers/sdd/pytania-do-autora/progress.md` z sekcją „Obowiązujące decyzje” (trzy powyżej).
  `.superpowers/` jest już w `.git/info/exclude`.
- `tmp/` nie jest ignorowany przez gita: dopisać `tmp/` do `.git/info/exclude`.
- Katalog roboczy do obejrzenia: `tmp/pytania-do-autora/`.

## Krok 1. Jednorazowe pobranie całego podręcznika (główna sesja)
- Pobieram treść wszystkich stron przez spis WordPressa, czyli 2 zapytania z treścią
  (`/wp-json/wp/v2/pages?per_page=100&page=1|2&_fields=id,link,modified,title,content`), co najmniej minutę
  przerwy między zapytaniami; po odmowie czekam tyle, ile każe serwer (nagłówek Retry-After).
  Sprawdzam też wpisy (`/wp-json/wp/v2/posts`): jeśli są tam poprawki zasad albo odpowiedzi na pytania, dołączam je.
  Szukam w treści odnośników do PDF podręcznika; jeśli jest, pobieram go też.
- **Sprawdzam, czy treść ze spisu jest pełna:** dla dwóch stron (`/i-zasady/wyzwania/walka/`
  i `/postac/atuty/zdolnosci/`) porównuję tekst ze spisu z tekstem zwykłej strony HTML. Jeśli spis gubi treść
  (zakładki, rozwijane bloki), pobieram wszystkie 121 stron HTML po kolei, 15 s przerwy, z wznawianiem po odmowie.
- Skrypt zamiany (Node, w katalogu tymczasowym sesji, nie w repo) zapisuje każdą stronę jako
  `tmp/pytania-do-autora/strona/<ścieżka-adresu>.md`: w pierwszej linii adres i data zmiany, potem tekst
  z nagłówkami (`#`, z kotwicą `id`, jeśli jest), listami i pogrubieniami. Plus `strona/SPIS.md`: adres, tytuł,
  data zmiany, rozmiar. Surowy JSON zostaje obok jako dowód.
- Przy okazji (bez naprawiania): sprawdzam, czy `/postac/` i `/x-ksiega-bestii-i-ziol/` nadal zawierają atuty
  i bestie, bo `tools/atuty-ze-strony.mjs:26` i `tools/bestie-ze-strony.mjs:24` czytają tylko te dwie strony.
  Jeśli nie, zgłaszam to użytkownikowi jako osobną sprawę.

## Krok 2. Spis pytań z numerami (główna sesja)
`tmp/pytania-do-autora/spis-pytan.md`: każde pytanie dostaje stały numer, którego używają agenci i raport:
AT-1…AT-117 (Atuty, numeracja z pliku), ZO-1…ZO-12 (Zasady ogólne), AR-1…AR-10 (Archetypy, plemiona,
tworzenie postaci, w kolejności punktów), RE-1…RE-6 (Receptury i okrzyki), KB-1…KB-33 (Księga Bestii),
ZT-1…ZT-8 (Zwierzęcy Towarzysze), P3-1…P3-6 (`ATUTY-PROJEKT-POZIOM-3.md`: najpierw 3 o towarzyszach, potem
3 o obszarach). Przy każdym: pełna treść pytania z „Przyjęte”. Duplikaty idą do jednego agenta: AT-10 z AT-53
(Dwa Sztychy), AT-19 z AT-54 (Rozpoznanie Gruntu), AT-90 z AT-117 (Wykluczenie).

## Krok 3. Przegląd (6 agentów równolegle, jedna wiadomość)
Przed zleceniem czytam skill `zlecanie-agentom`. Agenci:

| Agent | Pytania | Typ, model, wysiłek |
|---|---|---|
| 1 | AT-1…AT-40 oraz AT-53, AT-54 | general-purpose, opus, high |
| 2 | AT-41…AT-80 (bez 53, 54) | general-purpose, opus, high |
| 3 | AT-81…AT-117, P3-1…P3-6 | general-purpose, opus, high |
| 4 | ZO-1…ZO-12, AR-1…AR-10, RE-1, RE-2, RE-4…RE-6 | general-purpose, opus, high |
| 5 | KB-1…KB-33, ZT-1…ZT-8 | general-purpose, opus, high |
| 6 | RE-3: porównanie 108 receptur (`content/receptury/`) i 9 okrzyków (`content/okrzyki/`) ze stroną: ceny, Zatrucie, działanie | general-purpose, sonnet, medium |

Co dostaje każdy agent w zleceniu:
- Cel, swoje numery pytań, ścieżkę do `spis-pytan.md`, decyzję 1 (podobny przypadek się liczy, ale tylko
  jednoznaczny).
- **Jedyne źródło zasad: `tmp/pytania-do-autora/strona/`.** Nie `content/` (opisy pisał model), nie karta Roll20
  (tylko dla zrozumienia pytania). Internetu nie używa; gdy brakuje strony, do której prowadzi odnośnik, zgłasza to.
- Sposób pracy dla każdego pytania:
  1. odnaleźć cytowany w pytaniu fragment i sprawdzić, czy na stronie brzmi tak samo (strona się zmienia);
  2. przeczytać w całości opis tego atutu, bestii, typu albo zasady oraz zasady ogólne każdej mechaniki, o którą
     chodzi (obowiązkowo przeczytane raz w całości: Rzuty i Kości, Walka, Ściąga, Statystyki, Atrybuty
     i Umiejętności, Rodzaje broni; agent 5 także Statystyki Bestii, Cechy Bestii, Narodziny Bestii; agent 4 także
     Tworzenie postaci, Stan, Plemiona, Testy i Trudności);
  3. przeszukać wszystkie strony po rdzeniach słów, bo polski odmienia (np. `Zasłon`, `Parow`, `Okazyjn`,
     `Krwawi`), także po nazwie pokrewnych atutów i bestii;
  4. poszukać podobnego przypadku (inny atut, bestia albo przykład z tym samym sformułowaniem).
- Wynik zapisuje tylko do swojego pliku `tmp/pytania-do-autora/wyniki/agent-<n>.md`, niczego innego nie zmienia.
  Dla każdego pytania:

  ```
  ### AT-13 Czekota: Wyostrzony Czek
  Wynik: ODPOWIEDŹ WPROST | Z PODOBNEGO PRZYPADKU | TEKST ZMIENIONY | BRAK
  Cytat: „…dosłownie skopiowany z pliku…” (plik strony, nagłówek, adres#kotwica)
  Wniosek: co z tego wynika dla pytania, 1–3 zdania
  Zgodność z „Przyjęte”: zgodne | niezgodne: czym się różni
  Szukane: (przy BRAK) przeczytane strony i szukane rdzenie słów
  ```
  Na końcu osobno: nowe sprzeczności lub błędy w tekście strony, na które trafił (nie szuka ich celowo).
- Agent 6 oddaje tabelę różnic: receptura lub okrzyk, pole, wartość w `content/`, wartość na stronie z cytatem.
  Pozycje, których nie ma na stronie, i pozycje ze strony, których nie ma w `content/`, osobno.

Gdy agenci pracują, przygotowuję skrypt sprawdzający cytaty (krok 4).

## Krok 4. Sprawdzenie wyników (główna sesja)
- Skrypt: każdy cytat z wyników musi wystąpić dosłownie w pobranych stronach (po ujednoliceniu odstępów
  i cudzysłowów). Cytat bez trafienia wraca do agenta przez `SendMessage`.
- Każdy wynik ODPOWIEDŹ WPROST, Z PODOBNEGO PRZYPADKU i TEKST ZMIENIONY czytam sam w kontekście strony.
  Podobny przypadek, który nie jest jednoznaczny, zamieniam na BRAK z dopiskiem, na co wskazuje tekst.
- Kilka wyników BRAK sprawdzam własnym szukaniem po rdzeniach, żeby wyłapać przeoczenia.
- Różnice receptur od agenta 6 sprawdzam wyrywkowo (co najmniej 10 pozycji) w pobranych stronach.

## Krok 5. Raport i zmiany w dokumentach
- `tmp/pytania-do-autora/WYNIK.md`: wszystkie pytania z wynikiem, cytatem i adresem, pogrupowane:
  (a) odpowiedź zgodna z „Przyjęte”, (b) odpowiedź inna niż „Przyjęte”: co trzeba zmienić w systemie,
  (c) tekst strony zmieniony, (d) bez odpowiedzi, dla autora, (e) różnice receptur i okrzyków,
  (f) nowe sprzeczności na stronie.
- `docs/PYTANIA-DO-AUTORA.md` i `docs/ATUTY-PROJEKT-POZIOM-3.md`: usuwam pytania z grupy (a) i te z (c), które
  tekst rozstrzyga zgodnie z „Przyjęte”; poprawiam cytaty w pytaniach, które zostają; dopisuję nowe sprzeczności
  z (f). Pytania z grupy (b) zostają w pliku do czasu poprawki w systemie.
- Lista dla autora `tmp/pytania-do-autora/dla-autora.md` z grup (d) i (f): przed pisaniem czytam skill
  `teksty-dla-klientow`. Piszę od nowa dla osoby, która zna swoje zasady, a nie zna Foundry: przy każdym pytaniu
  nazwa atutu lub bestii, krótki cytat ze strony z adresem, jedno konkretne pytanie, jak gramy do czasu odpowiedzi.
  Pogrupowane jak na stronie (Atuty, Walka, Bestie…). Bez „karta”, „okno testu”, „przycisk”, „kompendium”.
- Zmiany w `docs/` na razie bez commita: commit dopiero po przeglądzie (krok 5a).

## Krok 5a. Niezależny przegląd całego wyniku (jeden, przed commitem)
- `reviewer` (opus, high, tylko odczyt). Dostaje: `spis-pytan.md`, pobrane strony, `WYNIK.md`, `dla-autora.md`,
  zmiany w `docs/` bez commita, trzy decyzje użytkownika i cel. Nie dostaje mojego wniosku, że jest dobrze.
- Ma sprawdzić:
  1. czy każdy cytat z grup (a), (b), (c) naprawdę odpowiada na pytanie i czy podobny przypadek jest jednoznaczny;
  2. czy wnioski w grupie (b) dobrze opisują, czym podręcznik różni się od „Przyjęte”;
  3. czy pytania z listy dla autora naprawdę nie mają odpowiedzi na stronie (własne szukanie po rdzeniach słów);
  4. czy lista dla autora jest zrozumiała dla kogoś, kto nie zna Foundry, czy cytaty i adresy są dokładne i czy
     język spełnia zasady z `~/.claude/CLAUDE.md` (sekcja „Język”) i skilla `teksty-dla-klientow`;
  5. czy z `docs/PYTANIA-DO-AUTORA.md` nie zniknęło pytanie, które powinno zostać.
- Znaleziska poprawiam sam i sprawdzam bez ponownego przeglądu. Potem `npm test` i commit zmian w `docs/` na `main`.

## Krok 5b. Wynik dla użytkownika
- W rozmowie (jeden ekran): ile pytań rozstrzygnął tekst, ile różni się od systemu, ile idzie do autora,
  ścieżki do plików. W części „Czeka na Ciebie”: przejrzenie grupy (b) i zgoda na poprawki, wysłanie listy autorowi.

## Krok 6 (dopiero po decyzji użytkownika, osobno)
Poprawki kodu i treści z grupy (b) oraz różnic receptur: `worker` z testami, `npm test`, potem usunięcie tych
pytań z `docs/PYTANIA-DO-AUTORA.md`. To osobna zmiana w kodzie, więc ma własny jeden przegląd przed ostatnim commitem.

## Pliki
- Czytane: `docs/PYTANIA-DO-AUTORA.md`, `docs/ATUTY-PROJEKT-POZIOM-3.md` (pytania), `content/receptury/`,
  `content/okrzyki/` (agent 6).
- Zmieniane w kroku 5: `docs/PYTANIA-DO-AUTORA.md`, `docs/ATUTY-PROJEKT-POZIOM-3.md`; zmiany w kodzie
  dopiero w kroku 6.
- Poza gitem: `tmp/pytania-do-autora/` (strony, spis pytań, wyniki agentów, WYNIK.md, dla-autora.md),
  `.superpowers/sdd/pytania-do-autora/progress.md`.

## Sprawdzenie końcowe
- Każde pytanie ze spisu ma wynik (skrypt liczy numery ze spisu i z wyników; brak = błąd).
- Każdy cytat znaleziony dosłownie w pobranych stronach.
- Po zmianie dokumentów `npm test` przechodzi, a w `docs/PYTANIA-DO-AUTORA.md` nie zostało żadne pytanie z grupy (a).
- Lista dla autora i odpowiedzi przeszły niezależny przegląd (krok 5a), a znaleziska są poprawione.
