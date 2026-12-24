---
typ: typ
nazwa: Żmijołap
archetyp: Władca Bestii
# Efekty nakładane przyciskiem „Nałóż” z karty zdolności w czacie (czasowy, odPoziomu: poziom zdolności).
czasowy:
  # Poziom 5 – Duszenie i Ugryzienie: dwie Komendy jednego poziomu, więc każda pozycja obrażeń ma „pozycja”.
  # Duszenie: 2 obrażenia Ogłuszające za każdy poziom Unieruchomienia celu; Ugryzienie: 1 Obrażenie Fizyczne bez Pancerza.
  - odPoziomu: 5
    wymagaCelu: unieruchomienie
    obrazenia:
      - typ: obuchowe
        wartosc: 2
        zaStanCelu: unieruchomienie
        pozycja: Duszenie
      - typ: fizyczne
        wartosc: 1
        nieuniknione: true
        pozycja: Ugryzienie
# Efekty poziomów: działają od osiągniętego poziomu (odPoziomu). „towarzysz: rzut” = efekt w oknach rzutu
# Zwierzęcego Towarzysza (bestii), nie w twoich.
efekty:
  # Poziom 1 – Oplecenie (reakcja): karta w czacie z opisem z ramki.
  - komenda: opis
    nazwa: Oplecenie
    koszt: reakcja
    odPoziomu: 1
  # Poziom 2 – Wężowy Unik: twoja Intuicja do Obrony na jeden atak (do zaznaczenia w twoim oknie obrony).
  - pula: obrona
    naPoziom: intuicja
    zawsze: false
    odPoziomu: 2
  # Poziom 3 – Oplątanie (reakcja): karta w czacie, a w oknie ataku węża Unieruchomienie do zaznaczenia.
  - komenda: opis
    nazwa: Oplątanie
    koszt: reakcja
    odPoziomu: 3
  - stan: unieruchomienie
    zawsze: false
    towarzysz: rzut
    odPoziomu: 3
  # Poziom 5 – Duszenie i Ugryzienie (reakcje): karty w czacie z opisem z ramek.
  - komenda: opis
    nazwa: Duszenie
    koszt: reakcja
    odPoziomu: 5
  - komenda: opis
    nazwa: Ugryzienie
    koszt: reakcja
    odPoziomu: 5
  # Poziom 9 – Bezpieczny Splot: +2 kości do Obrony węża, gdy Oplątuje przeciwnika (do zaznaczenia w jego oknie obrony).
  - pula: obrona
    wartosc: 2
    zawsze: false
    towarzysz: rzut
    odPoziomu: 9
  # Poziom 6 – Powrót: darmowe Oplecenie, gdy przeciwnik straci przytomność (do wyboru przy Komendzie).
  - ulga: komenda
    nazwa: Oplecenie
    koszt: darmowa
    zawsze: false
    opis: Gdy ty albo twój Zwierzęcy Towarzysz sprawicie, że przeciwnik straci przytomność.
    odPoziomu: 6
# Skrypty zdolności (lista skryptów w CONTRIBUTING.md).
skrypty:
  # Poziom 4 – Skrycie: pierwszy atak węża po Komendzie Broń się w tej turze to atak z Zaskoczenia (pozycja w oknie ataku węża).
  - skrypt: skrycie
    odPoziomu: 4
  # Poziom 7 – Wężowa Flanka: gdy żeton węża stoi na twoim polu, jego atak jest jak z Pełnej Flanki (z mapy).
  - skrypt: wezowaFlanka
    odPoziomu: 7
---
*W Foundry: Wężowego Towarzysza weź z kompendium Bestiariusz, z folderu Gady. Przeciągnij bestię na ramkę „Zwierzęcy Towarzysze” w zakładce Archetyp karty postaci.*

## Poziom 1 – Oplecenie

> **Oplecenie** (reakcja)
> Twój Wężowy Towarzysz oplata się wokół twojej postaci bądź postaci twojego sojusznika, zajmując to samo pole co ona. Gdy ta postać się porusza, Towarzysz przemieszcza się wraz z nią. Gdy twój Wężowy Towarzysz jest Opleciony wokół ciebie, nie może być celem ataku. Tę akcję możesz wykonać także poza walką.

*W Foundry: przycisk „Oplecenie” na liście akcji (reakcja Komendy) ogłasza je w czacie. Żeton węża postaw na polu oplecionej postaci i przesuwaj go razem z nią.*

## Poziom 2 – Wężowy Unik

Gdy twój Wężowy Towarzysz jest Opleciony wokół ciebie, możesz wykonać Przeczucie zamiast Uniku, by w ramach reakcji dodać na czas jednego ataku bonus z Intuicji do swojej Obrony.

*W Foundry: okno obrony ma pozycję „Wężowy Unik” z twoją Intuicją. Zaznacz ją, gdy wąż jest Opleciony wokół ciebie, i oddaj Reakcję zamiast Uniku.*

## Poziom 3 – Oplątanie

> **Oplątanie** (reakcja)
> Po użyciu tej reakcji następny Atak twojego towarzysza Unieruchomi przeciwnika.

*W Foundry: przycisk „Oplątanie” na liście akcji (reakcja Komendy) ogłasza je w czacie. Okno ataku węża ma pozycję „Oplątanie (twoje imię)”: zaznacz ją, a przy zadaniu obrażeń z karty ataku przeciwnik dostanie też Unieruchomienie.*

## Poziom 4 – Skrycie

> Po użyciu akcji Broń się następny Atak twojego Wężowego Towarzysza w tej turze będzie atakiem z Zaskoczenia.

*W Foundry: po Komendzie „Broń się” okno następnego ataku węża w tej samej turze ma zaznaczoną pozycję „Atak z Zaskoczenia”: cel broni się jak Zaskoczony, a premie do ataków z Zaskoczenia zaznaczają się same. Działa to, gdy wąż jest na liście walki. Inaczej zaznacz tę pozycję sam.*

## Poziom 5 – Duszenie / Ugryzienie

> **Duszenie** (reakcja)
> Tej reakcji możesz użyć tylko na początku swojej tury, jeśli twój Wężowy Towarzysz unieruchamia przeciwnika za pomocą Oplątania – przeciwnik otrzymuje obrażenia Ogłuszające równe 2 za każdy poziom Unieruchomienia na przeciwniku.

> **Ugryzienie** (reakcja)
> Tej reakcji możesz użyć tylko na początku swojej tury, jeśli twój Wężowy Towarzysz unieruchamia przeciwnika za pomocą Oplątania. Twój Wężowy Towarzysz zatapia kły w przeciwniku, zadając jeden punkt Obrażeń Fizycznych – te obrażenia omijają Pancerz przeciwnika.

*W Foundry: wskaż przeciwnika (klawisz T) i kliknij „Duszenie” albo „Ugryzienie” na liście akcji (reakcje Komendy). Karta w czacie ma przycisk „Nałóż”: Duszenie zadaje 2 obrażenia Ogłuszające za każdy poziom Unieruchomienia przeciwnika (przez Odporność), Ugryzienie 1 Obrażenie Fizyczne bez Pancerza. Gdy wskazany przeciwnik nie jest Unieruchomiony, system ostrzega (nie blokuje). Czy unieruchomił go Oplątaniem właśnie twój wąż i czy to początek twojej tury, system nie sprawdza.*

## Poziom 6 – Powrót

> Gdy ty bądź twój Zwierzęcy Towarzysz sprawicie, że przeciwnik straci przytomność, możesz natychmiast wykonać darmowe Oplecenie.

*W Foundry: po kliknięciu Oplecenia okno pyta o koszt. Wybierz „Powrót: Darmowa”, gdy przeciwnik właśnie stracił przytomność przez ciebie albo towarzysza; wtedy Komenda nie zużywa Reakcji.*

## Poziom 7 – Wężowa Flanka

Gdy twój Wężowy Towarzysz jest Opleciony wokół ciebie, wszystkie jego ataki są Atakami z Pełnej Flanki.

*W Foundry: gdy wąż jest Opleciony wokół ciebie, postaw jego żeton na swoim polu. Okno ataku węża ma wtedy zaznaczoną pozycję „Flanka” (Pełna Flanka). Bez żetonów na mapie zaznacz ją sam.*

## Poziom 8 – Uścisk

Jeśli twój towarzysz unieruchamia przeciwnika za pomocą Oplątania, w momencie, gdy używasz Przygotowania, możesz natychmiast wykonać reakcję Duszenia lub Ugryzienia.

*W Foundry: użyj przycisku „Duszenie” albo „Ugryzienie”.*

## Poziom 9 – Bezpieczny Splot

Gdy twój Wężowy Towarzysz Oplątuje przeciwnika, dodaj 2 kostki do jego Obrony.

*W Foundry: okno obrony węża ma pozycję „Bezpieczny Splot (twoje imię)” (+2 kości). Zaznacz ją, gdy wąż Oplątuje przeciwnika.*

## Poziom 10 – Pożarcie

> Użycie akcji Kleszcze nie powoduje przerwania Oplątania.

*W Foundry: system nie zdejmuje sam Unieruchomienia z Oplątania, także po Kleszczach, więc ta zasada działa bez twojego udziału.*
