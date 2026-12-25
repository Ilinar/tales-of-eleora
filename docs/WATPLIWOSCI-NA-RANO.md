# Wątpliwości do rozstrzygnięcia

Tu są tylko sprawy, w których wybrałem jedno rozwiązanie, a sensowne jest też inne. System działa według opisu „Jak
jest teraz”, dopóki nie zdecydujesz inaczej. Po decyzji wpis znika. Drobniejsze wybory są w `docs/DO-DECYZJI.md`,
a rzeczy do sprawdzenia przy stole i znane ograniczenia w `docs/POSTEPY.md`.

## 1. Czy Przekleństwo Kapłana ma się wzmacniać co turę?

- **Jak jest teraz:** na początku każdej swojej tury Kapłan dostaje w czacie kartę z przyciskiem „Nałóż” przy każdym
  wypowiedzianym Wezwaniu. Gdy kliknie go przy Przekleństwie „Mroźny Płomieniu” albo „Poskromicielu Silnych”, cel
  dostaje kolejny poziom Zmrożenia albo Osłabienia, najwyżej do 3.
- **Dlaczego tak:** strona mówi, że efekt Wezwania „jest ponawiany na początku każdej twojej tury”, a efektem jest
  właśnie nałożenie jednego poziomu.
- **Jak może być inaczej:** ponowienie nie podnosi poziomu, który cel już ma. Nakłada stan tylko wtedy, gdy cel
  zdążył się go pozbyć.
- **Co proponuję:** zostawić. To dosłowne brzmienie zasady, a cel może się bronić: jedna akcja Interakcji usuwa całe
  Zmrożenie, a Osłabienie zużywa się w testach. Zmieniłbym to, jeśli przy stole okaże się za mocne.
- Gdzie zmienić: `poczatekTuryWiary` w `module/walka/wiara.mjs`, `stanyPoNalozeniu` w `module/rules/efekty-czasowe.mjs`.

## 2. Czy postać albo towarzysz przy −6 Zdrowia ma ginąć od razu?

- **Jak jest teraz:** postać z −6 Zdrowia od obrażeń Fizycznych traci przytomność i krwawi. Tabelę ran system sprawdza
  dopiero wtedy, gdy ktoś zatamuje krwawienie albo ją uleczy, i dopiero wtedy wychodzi wynik „Śmierć”. MG może sprawdzić
  tabelę wcześniej przyciskiem „Tabela ran”. Wiadomość o śmierci towarzysza też przychodzi dopiero po wyniku.
- **Dlaczego tak:** każda umierająca postać przechodzi tę samą drogę, niezależnie od tego, jak nisko spadło Zdrowie.
- **Jak może być inaczej:** przy −6 i niżej postać ginie od razu, bez krwawienia i bez czekania na tabelę.
- **Co proponuję:** zostawić i dopytać graczy. Odpowiedzieli „kto ma −6, umiera”, ale nie powiedzieli, czy
  natychmiast. Dziś drużyna może tamować krwawienie komuś, kto i tak zginie.
- Gdzie zmienić: `#umieraj` w `module/documents/actor.mjs`.

## 3. Czy zły początek formuły ma ranić maga?

- **Jak jest teraz:** mag nie rzuca żadnego zaklęcia i zaczyna formułę słowem, które powinno paść później. Okno ostrzega
  go przed rzutem. Jeśli mimo to rzuci, zaklęcie się zrywa i czat pokazuje kartę z 3 obrażeniami, których nie da się
  uniknąć.
- **Dlaczego tak:** potraktowałem to jak każde słowo wypowiedziane w złej kolejności.
- **Jak może być inaczej:** zostaje samo ostrzeżenie, a mag traci tylko Akcję.
- **Co proponuję:** samo ostrzeżenie, bo nie ma jeszcze zaklęcia, które mogłoby się zerwać. Kara za złe słowo w środku
  formuły zostaje.
- Gdzie zmienić: koniec `inkantujSlowo` w `module/walka/arkana.mjs`.

## 4. Czy obszar Emanacji ma sam rosnąć za Przesycenia?

- **Jak jest teraz:** „Połóż obszar” kładzie obszar w podstawowym rozmiarze. Gdy strona powiększa go za Przesycenia
  (np. Fala Mocy o 2 metry za każde), gracz sam zaznacza dalsze cele.
- **Dlaczego tak:** system umie powiększać obszar tylko za Wzmocnienia. Przesyceń nie dopisałem.
- **Jak może być inaczej:** system liczy Przesycenia z rzutu i od razu kładzie większy obszar.
- **Co proponuję:** dopisać. Dotyczy to kilkunastu Emanacji, a gracz łatwo zapomni o większym zasięgu.
- Gdzie zmienić: `obszarNaKarte` w `module/walka/magia.mjs` i pole `obszar` w plikach `content/dzika-magia/`.

## 5. Czy dwa słowa „Cięcie” mają mieć różne nazwy?

- **Jak jest teraz:** w Arkanach są dwa różne słowa o nazwie „Cięcie”: Intencja Destrukcji i Projekcja Formy. Na liście
  rozróżnia je grupa podana obok nazwy. Kto wybierze złe, zobaczy przed rzutem ostrzeżenie, że słowo nie pasuje do
  formuły.
- **Dlaczego tak:** trzymam się nazw ze strony autora.
- **Jak może być inaczej:** grupa w nazwie, np. „Cięcie (Projekcja Formy)”. To samo dotyczyłoby Trzaśnięcia, Wygaszenia
  i Ściany.
- **Co proponuję:** zostawić.
- Gdzie zmienić: pliki w `content/arkana/`.

## 6. Czy system ma dokładniej rozróżniać podobne nazwy w wymaganiach atutów?

- **Jak jest teraz:** atut Wyrwanie wymaga atutu Szpon. System uznaje to wymaganie za spełnione także wtedy, gdy postać
  ma atut Szpieg albo Szpetny, więc nie ostrzega o braku.
- **Dlaczego tak:** strona odmienia nazwy („Khar” i „Kharowie”), więc system porównuje głównie początki słów. Przy
  krótkich nazwach to za mało.
- **Jak może być inaczej:** lista wyjątków, czyli par nazw, których system nie może ze sobą mylić. Ostrzejsze
  porównywanie wszystkich nazw odpada, bo system przestałby rozpoznawać odmianę.
- **Co proponuję:** lista wyjątków.
- Gdzie zmienić: `podobneSlowa` w `module/rules/wymagania.mjs`.

## Czeka na autora zasad

Tu nie musisz nic wybierać. Pytania są w `docs/PYTANIA-DO-AUTORA.md`, w części „Zasady ogólne, walka i magia”.

- **Który poziom ma Emanacja, gdy jej wymagania są od niego większe?** Igły Zgorszenia mają poziom 2, a wymagają razem
  5 punktów Mocy. Do czasu odpowiedzi system bierze większą z tych liczb, bo inaczej gracz dostawałby za różnicę
  darmowe Wzmocnienia. Pytanie 69, „Emanacje bez wymagań i z powtórzonymi nazwami”.
- **Gdzie w Formule Zaklinającej staje Stożek ze zdolności Fala Uderzeniowa (Fioletowi Magowie, poziom 8)?** Do czasu
  odpowiedzi system go nie obsługuje: Stożek w tej formule zrywa zaklęcie, a opis zdolności każe rozliczyć go z MG.
  Pytanie 74, „Zdolności Maga”.
