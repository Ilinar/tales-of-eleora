---
typ: plemie
nazwa: Leorianie
jezyki: "Leorski, Panorski"
umiejetnosci:
  bieganie: 1
  blef: 1
  etykieta: 1
premie:
  - umiejetnosc: blef
    nazwa: "Leorskie Fajki: zapalona fajka"
    wartosc: 2
  - umiejetnosc: perswazja
    nazwa: "Leorskie Fajki: zapalona fajka"
    wartosc: 2
efekty:
  # Lwia Brawura: 3 Kości Brawury na tydzień, wracają po każdym Odpoczynku (licznik w zakładce Bitwa).
  - statystyka: brawura
    wartosc: 3
  # Współpraca: +1 kość w teście akcji Okna (poza Odpoczynkiem), gdy sojusznik wykonuje tę samą akcję (do zaznaczenia).
  - pula: okno
    wartosc: 1
    zawsze: false
    nazwa: Współpraca
ekwipunek: ["Leorska Fajka"]
# Lwia Brawura: pierwszy Brawurowy Popis jest darmowy (0 PD).
wyborEkwipunku:
  - nazwa: Darmowy Brawurowy Popis
    opcje: ["Brawurowy Popis: A masz!", "Brawurowy Popis: Mam Was!", "Brawurowy Popis: Miałem to przygotowane!", "Brawurowy Popis: Nie rozproszysz mnie!", "Brawurowy Popis: Niedoczekanie twoje!", "Brawurowy Popis: Nigdy mnie nie trafisz!", "Brawurowy Popis: Widzę twój słaby punkt!", "Brawurowy Popis: Zaraz cię dorwę!"]
---
Od Leorian pochodzi drugi człon nazwy Panleoria. Leorianie zamieszkują wyżyny na południe od Wesali, a ich ziemie przecina rzeka Svaran. Ich kraj na południu graniczy ze Spalonym Morzem, a od wschodu z ziemiami Turian.

Dla Leorian najważniejszym wyznacznikiem wartości osoby jest jej sława. Dlatego każdy Leorianin marzy o tym, by kiedyś jego imię było powszechnie znane, a bardowie pisali o nim pieśni. Większość Leorian jest przeczulona na punkcie swego dobrego imienia i każdy przytyk gotowa jest traktować jako obrazę. Z tego powodu w leorskich karczmach bez przerwy dochodzi do bójek i utarczek, a wśród szlachty do pojedynków.

Leorianie są przez resztę ludów Panleorii uznawani za awanturników i pieniaczy. Nieustające pragnienie sławy prowadzi młodych Leorian do brawurowych czynów i nie pozwala im usiedzieć zbyt długo w jednym miejscu. Wielu Leorian w pogoni za sławą staje się wybitnymi żołnierzami i rycerzami, a także specjalistami w różnych dziedzinach.

Leorianie są znani również z produkcji najwspanialszych fajek, które przybierają najwymyślniejsze kształty i wzory. Leorianie często kolekcjonują piękne okazy fajek, szczycą się nimi i nigdy się z nimi nie rozstają.

Symbolem Leorian jest złoty lew na czerwonym tle. Lwy zamieszkujące leorskie wyżyny są bliskie sercu każdego Leorianina i pojawiają się na wielu ozdobach i ubiorach noszonych przez Leorian. Dumą leorskiej armii są Leoryci – wyjątkowi włócznicy tworzący pary z Królewskimi Lwami. Charakterystyczną fryzurą Leorian jest Leorska Grzywa, czyli Leorski Kołtun, który ma nawiązywać do grzyw Królewskich Lwów.

- **Mowa Lwów** – Leorianie rozpoczynają grę z umiejętnością mówienia po Leorsku i Panorsku.

## Cecha – Marsz Legionów

Zaczynasz grę z umiejętnością Bieganie na 1 poziomie. Otrzymujesz premię 1 kostki do testów w czasie długich marszów.

*W Foundry: Bieganie na 1 poziomie postać dostaje razem z plemieniem, bez kosztu PD. W testach w czasie długich marszów wpisz 1 w polu „Dodatkowe kości”.*

## Cecha – Leorskie Fajki

Zaczynasz grę z umiejętnościami Blef i Etykieta na 1 poziomie oraz z ręcznie robioną fajką. Gdy możesz zapalić fajkę (rozpalenie fajki zajmuje chwilę), otrzymujesz premię 2 kostek do testów Blefu i Perswazji.

*W Foundry: Blef i Etykietę na 1 poziomie oraz Leorską Fajkę postać dostaje razem z plemieniem, bez kosztu PD. Gdy możesz zapalić fajkę, zaznacz w oknie testu Blefu albo Perswazji pozycję „Leorskie Fajki: zapalona fajka”.*

## Cecha – Współpraca

Zawsze gdy wykonujesz tę samą akcję Okien (za wyjątkiem Odpoczynku) co twój sojusznik bądź sojusznicy, otrzymujesz premię 1 kostki.

*W Foundry: gdy wykonujesz tę samą akcję Okien co sojusznik, zaznacz w oknie testu pozycję „Leorianie: Współpraca”. Pozycja jest w testach Poszukiwań, Pracy, Opieki Medycznej i Treningu z ramki „Czas wolny (Okno)” na zakładce Postać. Gdy test akcji Okna rzucasz z karty postaci, wpisz 1 w polu „Dodatkowe kości”.*

## Cecha – Lwia Brawura

Leorska pogoń za sławą pcha ich do brawurowych czynów. Leorianie rozpoczynają każdy tydzień z trzema Kośćmi Brawury, które działają tak jak Kości Heroizmu, z tym że niewykorzystane przepadają. Postać może mieć maksymalnie trzy Kości Brawury, które odnawiają się po każdej akcji Odpoczynku. Leorianin otrzymuje dodatkową Kość Brawury zawsze, gdy broni swojego dobrego imienia. Zaczynasz grę z jednym darmowym Brawurowym Popisem – jego opis znajdziesz w Cechach.

*W Foundry: postać ma w zakładce Bitwa licznik 3 Kości Brawury: przycisk „Nowy tydzień” odnawia je, a Odpoczynek odnawia je sam. Dodatkową Kość za obronę dobrego imienia dodaj przyciskiem „+1” przy liczniku; licznik nie przekroczy 3. Kość Brawury wydaj z menu wyniku rzutu w czacie (prawy przycisk myszy), tak jak Kość Heroizmu. Po wybraniu plemienia system zapyta, który Brawurowy Popis postać dostaje za darmo. Trafia on na kartę z kosztem 0 PD. Kolejne Popisy przeciągnij z kompendium atutów (10 PD każdy).*
