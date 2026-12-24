---
typ: plemie
nazwa: Turianie
jezyki: "Turiański, Panorski"
umiejetnosci:
  ukrywanie: 1
  zastraszanie: 1
  handel: 1
premie:
  - umiejetnosc: perswazja
    nazwa: "Uparty jak byk: bronisz swojego zdania"
    wartosc: 2
  - umiejetnosc: blef
    nazwa: "Uparty jak byk: bronisz swojego zdania"
    wartosc: 2
  - umiejetnosc: zastraszanie
    nazwa: "Uparty jak byk: bronisz swojego zdania"
    wartosc: 2
  - umiejetnosc: handel
    nazwa: "Uparty jak byk: bronisz swojego zdania"
    wartosc: 2
# Efekty plemienia.
efekty:
  # Dziki Ruch: raz w turze akcja w ramach reakcji (Reakcja → Akcja), 1 poziom Zmęczenia w efekcie „Wyczerpanie”
  # do końca następnej tury (pozycja na liście reakcji).
  - darmowe: akcjaZaReakcje
    nazwa: Dziki Ruch
    opis: Raz podczas swojej tury. Każde użycie dodaje 1 poziom Wyczerpania do końca następnej tury.
  # Niespokojna dusza: +1 kość w teście akcji Okna, gdy żadna akcja w tym Oknie się nie powtarza (rules/okno.mjs;
  # pozycja do zaznaczenia, bo tylko gracz wie, czy to ostatnia akcja).
  - pula: oknoBezPowtorzen
    wartosc: 1
    zawsze: false
    nazwa: Niespokojna dusza
---
Turianie to lud stepu, zamieszkujący wielki step na wschód od Mazaru i Leorii. Ich ziemie graniczą ze Skrajcem – dzikimi polami zamieszkanymi przez awanturników i renegatów, oddzielającymi Panleorię od Moskaru i stepów Ur. Ich miano pochodzi od turów, które hodują i z których żyją.

Przez większość roku Turianie żyją w niewielkich, rozsianych po stepie społecznościach zwanych Stadami, wypasając bydło. Stada to wędrowne wioski, zwykle rządzone przez lokalną rodzinę szlachecką i przemieszczające się w obrębie jej dziedziny. Bardzo często rodzina szlachecka mieszka we dworze w centrum dziedziny, a tylko część jej członków towarzyszy któremuś ze Stad. Jako że miejsca wypasu bydła powtarzają się co roku, niektóre miejsca postoju Stad mają stałe punkty takie jak studnia, karczma, a czasem nawet część budynków.

Turianie co roku spędzają całe bydło do Wełkowyi, stolicy Turii, by sprzedać je na Wielkim Targu – największym targu w całej Panleorii. Wielki Targ prócz czysto handlowej funkcji, jest również świeckim świętem.

Podobnie jak Panorianie, Turianie są wspaniałymi jeźdźcami, choć jeżdżą na mniejszych, za to bardzo wytrzymałych konikach stepowych. Ich rozrywką nie są wyścigi, ani pojedynki, lecz wykonywanie sztuczek akrobatycznych na koniach, w trakcie których strzelają z krótkich łuków. Wyjątkową dla Turian jednostką wojskową są Turacy – konni strzelcy.

Turianie są znani wśród innych ludów Panleorii ze swego uporu. Podjęcie jakiejś decyzji zajmuje im więcej czasu niż ludziom z innych plemion, za to gdy już ją podejmą, prawie niemożliwe jest przekonanie ich do zmiany zdania. Powszechne w Panleorii powiedzenie „Uparty jak tur” prawdopodobnie pochodzi właśnie od turiańskiego uporu.

Ich symbolem jest brązowa głowa byka na żółtym tle. Ich charakterystyczną cechą są tak zwane Ogony, czyli pozostawione z tyłu lub z przodu głowy pojedyncze pasma włosów na wygolonej głowie.

- **Mowa Stepu** – Turianie rozpoczynają grę z umiejętnością mówienia po Turiańsku i Panorsku.

## Cecha – Dzieci Stepu

Zaczynasz grę z umiejętnością Ukrywanie na 1 poziomie. Otrzymujesz premię 1 kostki do testów odnajdywania drogi.

*W Foundry: Ukrywanie na 1 poziomie postać dostaje razem z plemieniem, bez kosztu PD. W testach odnajdywania drogi wpisz 1 w polu „Dodatkowe kości”.*

## Cecha – Uparty jak byk

Żyjący w dziczy Turianie częściej sięgają po argument siły, niż próbują przekonać kogoś do swoich racji. Zaczynasz grę z umiejętnościami Zastraszanie i Handel na 1 poziomie. Otrzymujesz premię 2 kostek do wszystkich testów Charyzmy, gdy bronisz swojego zdania.

*W Foundry: Zastraszanie i Handel na 1 poziomie postać dostaje razem z plemieniem, bez kosztu PD. Gdy bronisz swojego zdania, zaznacz w oknie testu Perswazji, Blefu, Zastraszania albo Handlu pozycję „Uparty jak byk: bronisz swojego zdania”. W innym teście Charyzmy wpisz 2 w polu „Dodatkowe kości”.*

## Cecha – Niespokojna dusza

Jeśli żadna z twoich akcji okien się nie powtarza, otrzymujesz premię 1 kostki do ostatniej z nich.

*W Foundry: ramka „Czas wolny (Okno)” na zakładce Postać zapisuje akcje w tym Oknie. Gdy żadna z nich się nie powtarza, test Poszukiwań, Pracy, Opieki Medycznej i Treningu pokazuje pozycję „Turianie: Niespokojna dusza”: zaznacz ją w teście ostatniej akcji. Gdy ostatnią akcję rzucasz z karty postaci, wpisz 1 w polu „Dodatkowe kości”.*

## Cecha – Dziki Ruch

Raz podczas swojej tury możesz wykonać akcję w ramach reakcji. Po użyciu otrzymujesz znacznik Wyczerpania do końca następnej tury. Jeśli użyjesz tej zdolności ponownie, mając już znacznik Wyczerpania, dodaj kolejny. Gdy tracisz znacznik Wyczerpania, tracisz wszystkie.

*W Foundry: na liście reakcji (zakładka Bitwa) kliknij „Dziki Ruch”. Ubywa Reakcja, wraca Akcja, a postać dostaje efekt „Wyczerpanie” z 1 poziomem Zmęczenia. Każde kolejne użycie dodaje w nim poziom i przedłuża go do końca twojej następnej tury, a gdy efekt minie, znikają wszystkie poziomy naraz. Poziomy liczą się do Zmęczenia, więc przy 5 poziomach postać traci przytomność.*
