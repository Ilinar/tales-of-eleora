---
typ: typ
nazwa: Szeptun
archetyp: Guślarz
# Przedmioty z poziomem (z kompendium Wiara).
przedmioty:
  # Poziom 1 – Szepty: typ daje tę Inwokację.
  - przedmioty: [Szepty]
    odPoziomu: 1
# Efekty poziomów: działają od osiągniętego poziomu (odPoziomu).
efekty:
  # Poziom 3 – Zbiorowe Mamienie: +1 kość do Inkantacji za każdą postać pod wpływem Szeptów (liczbę wpisuje gracz w oknie).
  - pula: magia
    wartosc: 1
    zaKazde: postać dotknięta Szeptami
    odPoziomu: 3
  # Poziom 9 – Zbiorowe Omamy: 1 darmowe Wzmocnienie Wezwania przy co najmniej 3 postaciach pod Szeptami (do zaznaczenia;
  # przy 6 i więcej resztę dopisuje gracz).
  - inkantacja: wzmocnienie
    wartosc: 1
    zawsze: false
    forma: wiara
    grupa: wezwanie
    odPoziomu: 9
# Efekty nakładane przyciskiem „Nałóż” z karty zdolności w czacie (czasowy, odPoziomu: poziom zdolności).
czasowy:
  # Poziom 5 – Wrzask do Ucha: przeciwnik dotknięty dwoma różnymi Wezwaniami w turze zaczyna Krwawić (poziom 1).
  - odPoziomu: 5
    nazwa: Wrzask do Ucha
    stany:
      - stan: krwawienie
  # Poziom 7 – Krwawe Gusła: karta Guseł ma też „Nałóż”: dotknięty dostaje nieuniknione Obrażenia Fizyczne równe swojemu
  # Krwawieniu (suma poziomów, najwyżej 3), jak na końcu tury.
  - odPoziomu: 7
    nazwa: Krwawe Gusła
    obrazenia:
      - typ: fizyczne
        wartosc: 1
        zaStanCelu: krwawienie
        nieuniknione: true
# Skrypty zdolności (lista skryptów w CONTRIBUTING.md).
skrypty:
  # Poziom 7 – Krwawe Gusła: przycisk „Nałóż” tej zdolności na karcie Guseł.
  - skrypt: krwaweGusla
    odPoziomu: 7
---
## Poziom 1 – Szepty

Szeptuni i Szeptunki przenoszą moc Litanii za pomocą szeptów, słyszalnych tylko dla wybranych przez nich osób.

### Szepty (Inwokacja)

Poziom: 2

Wybierz jedną postać w odległości do 10 metrów od ciebie. Nałóż na nią Przypadłość Szepty – Do póki działa na nią ta przypadłość działają na nią efekty twoich Inkantacji. Aby wyzwolić się z Szeptów należy zdań test wyzwolenia o trudności 3. Postać która poza obszar działania szeptów (10 metrów od Guślarza) automatycznie wyzwala się z Szeptów.

Wzmocnienie: Każde wzmocnienie tej Inwokacji zwiększa trudność testu o 3.

*W Foundry: postać dostaje Szepty z kompendium Wiara, gdy osiągnie pierwszy poziom Szeptuna. Inkantuj je w sekcji Wiara w panelu Magia. System nie zna Przypadłości Szepty: jak z nią grać, mówi opis Inwokacji na karcie.*

## Poziom 2 – Dodatkowy Głos

> **Dodatkowy Głos **(reakcja Guseł)
> Ta forma guseł nie dodaje Wzmocnień, za to pozwala dodać do Szeptów dodatkowy cel.

*W Foundry: kliknij „Dodatkowy Głos” na liście reakcji. System zużyje Reakcję, a karta w czacie wymienia postacie na scenie, które mają już efekt „Szepty” od ciebie, i ma przycisk „Nałóż” Szeptów: zaznacz dodatkowy cel i kliknij go. Bez Inwokacji Szepty na karcie przycisku nie ma. Wyzwolenie z Szeptów i odległość 10 metrów pilnuje MG: zdejmij wtedy efekt z karty postaci.*

## Poziom 3 – Zbiorowe Mamienie

Za każdą postać dotkniętą Szeptami otrzymujesz dodatkową kostkę do testów Inkantacji.

*W Foundry: okno Inkantacji ma pozycję „Zbiorowe Mamienie” z polem liczby. Wpisz, ile postaci jest pod wpływem twoich Szeptów: system doda tyle kości.*

## Poziom 4 – Upiorne Szepty

> Zawsze gdy używasz Piętna, możesz wymusić na jego celu wykonanie reakcji Odskoku.

*W Foundry: cel Piętna wykonuje Odskok ze swojej listy reakcji. System go do tego nie zmusza: przypomina mu MG.*

## Poziom 5 – Wrzask do Ucha

Gdy jeden przeciwnik zostanie przez ciebie dotknięty dwoma różnymi Wezwaniami w jednej turze, zaczyna Krwawić.

*W Foundry: gdy dotkniesz przeciwnika drugim różnym Wezwaniem w turze, kliknij przy tej zdolności w zakładce Archetyp ikonę „Pokaż na czacie”, zaznacz przeciwnika i kliknij „Nałóż”: zacznie Krwawić. Strona nie podaje poziomu Krwawienia, więc system daje poziom 1.*

## Poziom 6 – Zdradzieckie Podszepty

Przeciwnicy dotknięci twoimi Gusłami do końca tury traktowani są tak, jakby byli sojusznikami twojej drużyny, gdy rozliczacie Flankę lub Osaczenie.

*W Foundry: system liczy Flankę i Osaczenie z nastawienia żetonów, więc tych przeciwników nie policzy. Przy ataku zaznacz Flankę w oknie sam, a Osaczenie rozlicza MG.*

## Poziom 7 – Krwawe Gusła

Zawsze gdy używasz Guseł, każdy dotknięty nimi przeciwnik natychmiast otrzymuje obrażenia od Krwawienia, jeśli krwawi.

*W Foundry: karta Guseł w czacie ma też przycisk „Nałóż” z Krwawymi Gusłami. Zaznacz dotkniętych przeciwników i kliknij go: każdy krwawiący dostaje nieuniknione Obrażenia Fizyczne, tyle ile zadaje mu Krwawienie na końcu tury (suma poziomów, najwyżej 3). Przeciwnik, który nie krwawi, nic nie dostaje. Czas Krwawienia się nie zmienia.*

## Poziom 8 – Zdrada

> **Zdrada **(reakcja Guseł)
> Ten rodzaj Guseł nie powoduje Wzmocnienia ostatniego Wezwania – za to możesz wybrać jednego z przeciwników dotkniętych ostatnim Wezwaniem i zmusić go do wykonania ataku na jedną postać w zasięgu trzymanej przez niego broni.

*W Foundry: kliknij „Zdrada” na liście reakcji. System zużyje Reakcję i pokaże opis w czacie. Atak przeciwnika wykonuje MG z jego karty.*

## Poziom 9 – Zbiorowe Omamy

Za każde 3 postacie dotknięte twoimi Szeptami twoje Wezwania otrzymują 1 darmowe Wzmocnienie.

*W Foundry: okno Inkantacji Wezwania ma pozycję „Zbiorowe Omamy” (1 darmowe Wzmocnienie). Zaznacz ją, gdy pod wpływem twoich Szeptów są co najmniej 3 postacie. Przy 6 i więcej postaciach dodaj resztę Wzmocnień w polu „Liczba Wzmocnień” na karcie Wezwania.*

## Poziom 10 – Nieustające Szepty

Na początku twojej tury ponawia się efekt twojego ostatniego Wezwania użytego w poprzedniej turze.

*W Foundry: na początku tury nałóż ostatnie Wezwanie z poprzedniej tury jeszcze raz. Jego stara karta w czacie drugi raz nie zadziała na postać, która już ma z niej efekt, więc pokaż Wezwanie na czacie ikoną „Pokaż na czacie” w sekcji Wiara w panelu Magia, zaznacz cele i kliknij „Nałóż” na nowej karcie. Możesz też poprosić MG, żeby rozliczył Wezwanie ręcznie.*
