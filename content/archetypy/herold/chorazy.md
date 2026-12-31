---
typ: typ
nazwa: Chorąży
archetyp: Herold
# Efekty poziomów: działają od osiągniętego poziomu (odPoziomu).
efekty:
  # Poziom 3 – Wybrany Okrzyk: Okrzyk w ramach reakcji (przycisk na liście reakcji).
  - darmowe: okrzykReakcja
    odPoziomu: 3
  # Poziom 4 – Zasłona Sztandarem: Charyzma zamiast premii Tarczy w Zasłonie, gdy na karcie zaznaczysz „korzystam ze Sztandaru”.
  - zamiana: zaslona
    atrybut: charyzma
    zawsze: false
    odPoziomu: 4
warunki:
  - warunek: korzystam ze Sztandaru
    odPoziomu: 4
# Skrypty zdolności (lista skryptów w CONTRIBUTING.md).
skrypty:
  # Poziom 1 – Sztandar: pozycja „Na Sztandar” w oknie Okrzyku i akcja „Wbij albo podnieś Sztandar”.
  - skrypt: sztandar
    odPoziomu: 1
  # Poziom 5 – Siła Symbolu: Okrzyk na Sztandar ma też przyciski „Nałóż” z kością do Ataku albo do Obrony.
  - skrypt: silaSymbolu
    odPoziomu: 5
  # Poziom 7 – Wieczny Sztandar: po Przygotowaniu następny Okrzyk na Sztandar wraca na początku następnej tury.
  - skrypt: wiecznySztandar
    odPoziomu: 7
---
## Poziom 1 – Sztandar

Otrzymujesz Sztandar – może on być zawieszony na wybranej broni drzewcowej lub być osobnym przedmiotem trzymanym w ręce (ten przedmiot nie przeszkadza w używaniu drugiej ręki i nie wpływa na broń Szermierczą), może też zostać wbity w wybranym miejscu (wtedy zajmuje dane pole) za pomocą akcji Interakcji.

Możesz wybrać za cel Okrzyku swój Sztandar – wtedy jego efekt wpływa na wszystkie pola w odległości 1 metra od Sztandaru.

*W Foundry: okno Okrzyku ma pozycję „Na Sztandar”. Gdy ją zaznaczysz, Okrzyk działa na wszystkie żetony w obszarze Sztandaru, także na twój, a karta w czacie ma przycisk „Nałóż” dla każdego z nich. Trzymany Sztandar to obszar wokół twojego żetonu, który jedzie razem z nim. Pozycja „Wbij albo podnieś Sztandar” na liście akcji (akcja Interakcji) kładzie Sztandar na wskazanym polu albo zabiera go z powrotem do żetonu. Obszar Sztandaru widać w panelu „Obszary na mapie” na zakładce Bitwa. Kto wejdzie w obszar później, dostaje efekt przyciskiem w panelu albo przez Obdarowanie.*

## Poziom 2 – Do Sztandaru!

Poznajesz Okrzyk Do Sztandaru:

Do Sztandaru – Wykonaj test Perswazji o trudności 3 – jeśli się powiedzie, twój sojusznik może wykonać darmowy Ruch Podstawowy – ten ruch musi kończyć się obok Sztandaru. Za każde 3 sukcesy ten ruch może być o 1 metr dłuższy.

*W Foundry: przeciągnij Okrzyk „Do Sztandaru” z kompendium Okrzyki na kartę postaci. Poziom go nie dodaje sam. Sojusznik przesuwa żeton sam: Ruch Podstawowy i tyle metrów więcej, ile Zaliczeń pokazuje karta Okrzyku. Ruch musi skończyć się obok Sztandaru.*

## Poziom 3 – Wybrany Okrzyk

Wybierz jeden okrzyk – możesz go używać w ramach reakcji. Zawsze gdy zdobywasz poziom w tym typie, możesz zmienić wybrany Okrzyk.

*W Foundry: na liście reakcji jest przycisk „Wybrany Okrzyk”. Wybierasz w nim Okrzyk z karty, a rzut zużywa Reakcję zamiast Akcji. Okno pamięta ostatni wybór i podsuwa go następnym razem; zmień go, gdy zdobędziesz poziom w tym typie.*

## Poziom 4 – Zasłona Sztandarem

Gdy korzystasz ze Sztandaru, twoja Zasłona dodaje do Obrony poziom twojej Charyzmy, zamiast bonusu z Tarczy.

*W Foundry: zaznacz przy tej zdolności na karcie postaci „korzystam ze Sztandaru”. Wtedy po Zasłonie okno obrony samo zaznacza pozycję „Zasłona Sztandarem”, gdy Charyzma daje więcej niż premia Tarczy (bez tarczy: więcej niż 1). Bez zaznaczenia na karcie pozycja czeka w oknie obrony, a zaznaczasz ją sam.*

## Poziom 5 – Siła Symbolu

Zawsze gdy używasz Okrzyku na swoim Sztandarze, możesz zdecydować, aby wszyscy sojusznicy (i ty) w jego obszarze otrzymali 1 kostkę premii do Ataku lub do Obrony.

*W Foundry: karta Okrzyku na Sztandar ma też ramki „Siła Symbolu: Atak” i „Siła Symbolu: Obrona” z przyciskami „Nałóż” dla każdego w obszarze. Wybierz jedną z nich i nałóż ją sojusznikom i sobie. Premia trwa tyle co efekt Okrzyku, a przy Okrzyku bez efektu do początku twojej następnej tury.*

## Poziom 6 – Wielki Sztandar

Twoje okrzyki na twój Sztandar wpływają na wszystkie pola na 2 metry od Sztandaru.

*W Foundry: obszar Sztandaru ma od tego poziomu promień 2 m. Sztandar położony wcześniej zostaje taki, jaki był: podnieś go i wbij jeszcze raz albo usuń go w panelu „Obszary na mapie”.*

## Poziom 7 – Wieczny Sztandar

Po użyciu Przygotowania twój następny Okrzyk na Sztandar jest powtarzany na początku następnej tury. Tylko jeden Okrzyk może zostać w ten sposób przeniesiony na następną turę.

*W Foundry: w walce użyj Przygotowania z listy akcji, a potem rzuć Okrzyk z pozycją „Na Sztandar”. Na początku twojej następnej tury czat pokaże kartę z przyciskami „Nałóż” tego Okrzyku dla wszystkich, którzy stoją wtedy w obszarze Sztandaru. Nowego testu nie ma: liczy się wynik z poprzedniej tury. Gdy przygotujesz tak dwa Okrzyki, wraca nowszy.*

## Poziom 8 – Za mną

Zawsze gdy używasz Okrzyku Do Sztandaru, możesz wykonać Ruch – efekt Okrzyku Do Sztandaru rozliczany jest po tym Ruchu.

*W Foundry: przy tym Okrzyku najpierw przesuń swój żeton. Ten ruch nie zużywa Akcji. Dopiero potem rusza się sojusznik.*

## Poziom 9 – Obdarowanie

Zawsze gdy postać wchodzi w obszar twojego Sztandaru, możesz wykonać na niej reakcję Obdarowania:

> **Obdarowanie** (reakcja)
> W ramach reakcji możesz nałożyć efekty wszystkich Okrzyków użytych w tej turze na Sztandar.

*W Foundry: gdy inna postać wejdzie w obszar twojego Sztandaru, czat pokazuje kartę z przyciskiem „Obdarowanie”. Kliknąć go może MG albo właściciel Chorążego: przycisk wskazuje tę postać jako cel i używa reakcji z twojej listy akcji. Karta reakcji ma przyciski „Nałóż” wszystkich udanych Okrzyków na Sztandar od początku twojej ostatniej tury. System pamięta je tylko w walce. Karta nie przychodzi, gdy to ty podejdziesz Sztandarem do postaci: wtedy wskaż ją klawiszem T i użyj „Obdarowania” z listy reakcji.*

## Poziom 10 – Potęga Wpływu

Twoje Okrzyki na twój Sztandar wpływają na wszystkie pola na 3 metry od Sztandaru.

*W Foundry: obszar Sztandaru ma od tego poziomu promień 3 m. Sztandar położony wcześniej zostaje taki, jaki był: podnieś go i wbij jeszcze raz albo usuń go w panelu „Obszary na mapie”.*
