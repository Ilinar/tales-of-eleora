---
typ: typ
nazwa: Róża Cieni
archetyp: Mag
efekty:
  # Poziom 9 – Nierozerwalny Uścisk: 1 darmowe Wzmocnienie przy Inkantacji Intencji Umysłu.
  - inkantacja: wzmocnienie
    wartosc: 1
    forma: arkana
    grupa: intencje-umyslu
    odPoziomu: 9
# Poziom 6 – Uścisk Umysłu: przycisk „Nałóż” zadaje 2 nieuniknione obrażenia Ogłuszające (w systemie Obuchowe).
czasowy:
  - odPoziomu: 6
    nazwa: Uścisk Umysłu
    obrazenia:
      - typ: obuchowe
        wartosc: 2
        nieuniknione: true
# Skrypty zdolności (lista skryptów w CONTRIBUTING.md).
skrypty:
  # Poziom 7 – Smycz: początek tury obok postaci pod twoim Zaklęciem Umysłu liczy się jak Przygotowanie.
  - skrypt: smycz
    odPoziomu: 7
  # Poziom 8 – Niewinność: okno ataku na ciebie ostrzega, gdy stoisz obok postaci pod twoim Zaklęciem Umysłu.
  - skrypt: niewinnosc
    odPoziomu: 8
  # Poziom 1 – Ukryta Inkantacja: po akcji Ukrycie w tej turze Inkantacja nie prowokuje Ataku Okazyjnego.
  - skrypt: ukrytaInkantacja
    odPoziomu: 1
  # Poziom 5 – Ostatni Rozkaz: karta, gdy ktoś wyzwoli się spod twojego Zaklęcia Umysłu; okno Słowa Rozkazu za Reakcję to sprawdza.
  - skrypt: ostatniRozkaz
    odPoziomu: 5
---
## Poziom 1 – Ukryta Inkantacja

> **Ukrycie **(Akcja Interakcji)
> Tej akcji możesz użyć przed Inkantacją, aby ukryć swoje zaklęcie – gdy inkantujesz, nie prowokujesz Ataków Okazyjnych, a przeciwnicy nie zauważają twojej inkantacji.

Możesz używać Ukrytej Inkantacji również poza walką – w takiej sytuacji musisz wykonać test Ukrywania.

*W Foundry: „Ukrycie” jest na liście akcji: zużywa Akcję i pisze w czacie. Gdy po nim w tej samej turze inkantujesz obok uzbrojonego przeciwnika, karta w czacie pisze, że ta zdolność wyklucza Atak Okazyjny. Działa na pierwszą Inkantację po Ukryciu; przed następną użyj Ukrycia znowu. Poza walką rzuć test Ukrywania z karty postaci.*

## Poziom 2 – Potęga Manipulacji

Trudność Wyzwolenia się spod twoich Zaklęć Umysłu jest o 2 wyższa.

*W Foundry: system nie prowadzi testu wyzwolenia spod Zaklęć Umysłu, więc tego nie liczy. Gdy postać próbuje się wyzwolić spod twojego Zaklęcia Umysłu, przypomnij MG o Trudności wyższej o 2.*

## Poziom 3 – Dotyk Róży

Gdy alokujesz Na Dotyk, możesz od razu dotknąć sąsiadującej postaci – w takim przypadku liczbę sukcesów w teście Magii (tej alokacji) uznaj za liczbę sukcesów w teście Ataku Wręcz.

Od tej pory Alokacja Na Dłoń zawsze jest Ukryta, a atak jest atakiem z Zaskoczenia.

*W Foundry: system tego nie liczy. Sukcesy z karty testu Alokacji przyjmij jako wynik Ataku Wręcz, a cel broni się sam przyciskiem obrony. Przy Alokacji Na Dłoń połóż celowi stan Zaskoczenie z HUD-u żetonu, a po teście go zdejmij.*

## Poziom 4 – Jak Cień

Zawsze gdy wymuszasz ruch na postaci pod wpływem twojego Zaklęcia Umysłu, możesz wykonać darmowy Podstawowy Ruch. Jeśli sąsiadujesz z tą postacią, zamiast tego możesz wykonać darmową akcję Ruchu.

*W Foundry: system tego nie liczy. Żeton przesuń sam, bez odejmowania akcji.*

## Poziom 5 – Ostatni Rozkaz

Gdy postać Wyzwala się spod twojego Zaklęcia Umysłu, możesz w ramach reakcji inkantować na nią jedno ze Słów Rozkazu.

*W Foundry: gdy postać udanie wyzwoli się (Hart albo Zwinność przy Wyzwoleniu na liście reakcji) spod efektu twojego Zaklęcia Umysłu, czat pokazuje ci kartę z jej imieniem. Inkantuj wtedy Słowo Rozkazu przyciskiem R w sekcji Arkana: okno napisze, czy w tej turze ktoś wyzwolił się spod twojego zaklęcia. Wyzwolenie rozliczone bez tego przycisku system przeoczy.*

## Poziom 6 – Uścisk Umysłu

Gdy postać próbuje się Wyzwolić spod twoich Zaklęć Umysłu, możesz zadać jej 2 nieuniknione obrażenia Ogłuszające.

*W Foundry: zaznacz żeton tej postaci i kliknij przy zdolności w zakładce Archetyp ikonę „Pokaż na czacie”. Przycisk „Nałóż” zadaje jej 2 obrażenia Obuchowe (w systemie tak nazywają się obrażenia Ogłuszające) bez Pancerza i Odporności.*

## Poziom 7 – Smycz

Gdy rozpoczynasz turę na polu sąsiadującym z postacią pod wpływem twojego Zaklęcia Umysłu, jesteś traktowana tak, jakbyś wykonała akcję Przygotowania.

*W Foundry: gdy zaczynasz turę obok postaci, na której trwa efekt twojego Zaklęcia Umysłu, system zapisuje Przygotowanie w tej turze i pisze o tym w czacie. Zdolności „po Przygotowaniu” działają wtedy same. Działa z żetonami na mapie (siatka kwadratowa albo bez siatki; na heksach nie).*

## Poziom 8 – Niewinność

Gdy sąsiadujesz z postacią pod wpływem twojego Zaklęcia Umysłu, nie możesz być celem Ataków.

*W Foundry: okno ataku na ciebie ostrzega, gdy stoisz obok postaci, na której trwa efekt twojego Zaklęcia Umysłu. Ataku nie blokuje: pilnuje tego MG. Działa z żetonami na mapie (siatka kwadratowa albo bez siatki; na heksach nie).*

## Poziom 9 – Nierozerwalny Uścisk

Twoje Intencje Zaklęć Umysłu otrzymują darmowe Wzmocnienie.

*W Foundry: przy Inkantacji Intencji Umysłu okno dolicza 1 darmowe Wzmocnienie do pola „Liczba Wzmocnień”. Nie podnosi ono Trudności, a karta czatu pokazuje, że było darmowe.*

## Poziom 10 – Władczynie Marionetek

Na początku swojej tury możesz wykonać jedną akcję każdą kontrolowaną przez ciebie (za pomocą Kontroli Umysłu) postacią.

*W Foundry: system tego nie liczy. Akcję kontrolowanej postaci wykonaj z jej karty albo poproś o to MG.*
