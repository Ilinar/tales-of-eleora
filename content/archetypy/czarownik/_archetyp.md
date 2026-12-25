---
typ: archetyp
nazwa: Czarownik
# Efekty poziomów: działają od osiągniętego poziomu (odPoziomu).
efekty:
  # Poziom 4 – Upust Emocji: limit Rozładowania rośnie o 2 (z 2 do 4 punktów Mocy).
  - limit: rozladowanie
    wartosc: 2
    odPoziomu: 4
  # Poziom 8 – Potężne Rozładowanie: limit Rozładowania rośnie o kolejne 2 (do 6 punktów Mocy).
  - limit: rozladowanie
    wartosc: 2
    odPoziomu: 8
  # Poziom 3 – Wzrost Mocy: Empatia o 1 poziom bez PD (przycisk „Podnieś” przy zdolności).
  - kosztRozwoju: darmowyPoziom
    umiejetnosc: empatia
    odPoziomu: 3
  # Poziom 6 – Wzrost Mocy: Empatia o 1 poziom bez PD (przycisk „Podnieś” przy zdolności).
  - kosztRozwoju: darmowyPoziom
    umiejetnosc: empatia
    odPoziomu: 6
  # Poziom 9 – Wzrost Mocy: Empatia o 1 poziom bez PD (przycisk „Podnieś” przy zdolności).
  - kosztRozwoju: darmowyPoziom
    umiejetnosc: empatia
    odPoziomu: 9
# Skrypty zdolności (lista skryptów w CONTRIBUTING.md).
skrypty:
  # Poziom 7 – Świadoma Inkantacja: karta Ataku Okazyjnego po Inkantacji pisze, że ta zdolność go wyklucza.
  - skrypt: swiadomaInkantacja
    odPoziomu: 7
---
Twoją umiejętnością magiczną jest Empatia. Od tego momentu postać może uczyć się Emanacji Mocy (twój poziom Intuicji określa poziom Emanacji, których możesz się uczyć) i otrzymuje dostęp do akcji Skupienie i Wyzwolenie Mocy:

*W Foundry: w panelu Magia na zakładce Bitwa pojawia się sekcja Dzika Magia z Mocą czterech emocji, przyciskami Skupienia przy każdej emocji i przyciskiem „Wyładowanie” (tak system nazywa Wyzwolenie Mocy). W „Ustawieniach magii” wybierz Empatię jako umiejętność dodawaną do Mocy. Emanacje przeciągnij na kartę z kompendium „Dzika Magia” i na liście Emanacji przypisz każdą do poziomu Mocy.*

## Poziom 1 – Rozładowanie Mocy

> **Rozładowanie** (reakcja)
> Tej reakcji możesz użyć tylko wtedy, gdy masz co najmniej 1 punkt Skupionej Mocy. Możesz rozładować 2 punkty Skupionej Mocy.

Gdy używasz reakcji Rozładowanie, możesz wyzwolić efekt zależny od Rozładowywanej Emocji.

- **Gniew**: Twoja moc uderza w sąsiadujące pole (traktuj to jako atak obszarowy), zadając wszystkim, którzy się na nim znajdują, 2 obrażenia ogłuszające za każdy rozładowany punkt Mocy.

- **Strach**: Twój strach tworzy wokół ciebie barierę – do końca tury otrzymujesz 1 kość do testów Obrony za każdy rozładowany punkt Mocy.

- **Radość**: Możesz rozładować ogarniającą cię radość – wybrana postać w zasięgu 3 metrów (lub ty sam) może poruszyć się o 1 metr za każdy rozładowany punkt Mocy.

- **Smutek**: Twój smutek udziela się jednej postaci w zasięgu 3 metrów – zostaje ona Unieruchomiona z Siłą 1 za każdy rozładowany punkt Mocy.

*W Foundry: przy Gniewie i Smutku najpierw wskaż cel klawiszem T. Potem kliknij „Rozładowanie” na liście reakcji albo w sekcji Dzika Magia. Wybierz emocję i liczbę punktów: system zdejmie Moc, zużyje Reakcję, a w czacie pojawi się karta ze skutkiem tej emocji. Kliknij na niej „Nałóż”. Gniew zadaje obrażenia, które zmniejsza Odporność, a Smutek daje Unieruchomienie z Siłą równą liczbie rozładowanych punktów. Przy Strachu „Nałóż” dodaje ci kości do Obrony do końca tury. Przy Radości przesuń żeton sam. Gniew to atak obszarowy: „Połóż obszar” zaznacza pole na mapie, a postać, która na nim stoi, ma przycisk „Odskok”. Kliknij „Nałóż” dopiero po Odskoku i tylko przy postaciach, które zostały na polu. Gdy żadna emocja nie ma już Mocy, zaklęcie się kończy.*

## Poziom 2 – Mieszanka Emocji

Możesz skupiać kilka Emocji jednocześnie – w trakcie Wyzwolenia decydujesz, jaką emocję Wyzwolić. Pamiętaj, że dopóki nie Wyzwolisz, nie Rozładujesz bądź nie Oczyścisz wszystkich emocji (całej Mocy w każdej z emocji), inkantacja wciąż trwa, a ty musisz zachować Koncentrację.

*W Foundry: z tą zdolnością okno Skupienia nie ostrzega, gdy inna emocja ma już Moc. Przy Wyładowaniu wybierz Emanację tej emocji, którą chcesz wyzwolić. Zaklęcie trwa, dopóki któraś emocja ma Moc.*

## Poziom 3 – Wzrost Mocy

Podnieś poziom umiejętności Empatia o jeden Poziom.

*W Foundry: w zakładce Archetyp kliknij „Podnieś: Empatia” przy tej zdolności. Karta podniesie poziom Empatii o 1 i nie policzy za ten poziom PD. Umiejętność może mieć najwyżej 2 × poziom swojego atrybutu: gdy podniesienie przekroczy ten limit, przycisk ma znak ostrzeżenia, a karta po kliknięciu ostrzeże, ale poziom podniesie.*

## Poziom 4 – Upust Emocji

Od tej pory możesz Rozładować do 4 punktów Skupionej Mocy w ramach jednej reakcji.

*W Foundry: przycisk „Rozładowanie” pozwala zdjąć do 4 punktów Mocy naraz.*

## Poziom 5 – Oczyszczenie

> **Oczyszczenie** (reakcja)
> Ta reakcja pozwala ci oczyścić umysł z wybranej emocji – cała skumulowana przez ciebie Moc tej emocji znika.

*W Foundry: kliknij „Oczyszczenie” na liście reakcji albo w sekcji Dzika Magia i wybierz emocję. Jej Moc spada do 0 bez Wybuchu Mocy, a system zużyje Reakcję. Gdy żadna emocja nie ma już Mocy, zaklęcie się kończy.*

## Poziom 6 – Wzrost Mocy

Podnieś poziom umiejętności Empatia o jeden Poziom.

*W Foundry: w zakładce Archetyp kliknij „Podnieś: Empatia” przy tej zdolności. Karta podniesie poziom Empatii o 1 i nie policzy za ten poziom PD. Umiejętność może mieć najwyżej 2 × poziom swojego atrybutu: gdy podniesienie przekroczy ten limit, przycisk ma znak ostrzeżenia, a karta po kliknięciu ostrzeże, ale poziom podniesie.*

## Poziom 7 – Świadoma Inkantacja

Gdy wykonujesz akcję Inkantacji, nie prowokujesz Ataku Okazyjnego.

*W Foundry: w walce, gdy inkantujesz obok uzbrojonego przeciwnika, czat pokazuje kartę z jego imieniem i z tym, że ta zdolność wyklucza Atak Okazyjny, więc na karcie nie ma przycisku ataku. Bez żetonów na mapie karty nie ma: przypomnij wtedy o zdolności MG.*

## Poziom 8 – Potężne Rozładowanie

Od tej pory możesz Rozładować do 6 punktów Skupionej Mocy w ramach jednej reakcji.

*W Foundry: przycisk „Rozładowanie” pozwala zdjąć do 6 punktów Mocy naraz.*

## Poziom 9 – Wzrost Mocy

Podnieś poziom umiejętności Empatia o jeden Poziom.

*W Foundry: w zakładce Archetyp kliknij „Podnieś: Empatia” przy tej zdolności. Karta podniesie poziom Empatii o 1 i nie policzy za ten poziom PD. Umiejętność może mieć najwyżej 2 × poziom swojego atrybutu: gdy podniesienie przekroczy ten limit, przycisk ma znak ostrzeżenia, a karta po kliknięciu ostrzeże, ale poziom podniesie.*

## Poziom 10 – Kontrolowany Wybuch

Zawsze gdy następuje Wybuch Mocy, możesz wylosować wynik dwa razy i wybrać ten, który bardziej ci odpowiada.

*W Foundry: rzut na Wybuch Mocy (przycisk na karcie Zerwania albo „Wybuch Mocy” w sekcji Dzika Magia) losuje z tabeli dwa razy, a każda karta w czacie ma numer losowania. Wybierz jeden wynik i powiedz MG, który.*
