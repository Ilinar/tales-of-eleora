---
typ: plemie
nazwa: Beregowie
jezyki: "Panorski, dialekt Beregu"
umiejetnosci:
  plywanie: 1
  handel: 1
  perswazja: 1
premie:
  - umiejetnosc: sterowanie
    nazwa: "Dzieci Morza: sterowanie statkiem"
    wartosc: 1
  - umiejetnosc: perswazja
    nazwa: "Portowe życie: rozmowa z nieznajomym"
    wartosc: 1
  - umiejetnosc: blef
    nazwa: "Portowe życie: rozmowa z nieznajomym"
    wartosc: 1
ekwipunek: ["Łza Svara"]
efekty:
  # Krąg Walki: w ramach Pracy także Plotkowanie, oba testy z karą 2 kości (pole w oknie Pracy).
  - okno: plotkowanieWPracy
  # Gniew Morza: reakcja z ramki podświetlona w pierwszej rundzie walki; użycie kładzie Szał, który mija po rundzie bez ataku.
  - reakcja: Gniew Morza
    gdy: pierwszaRunda
---
Beregowie to plemię zamieszkujące wybrzeże Bladego Morza, okalającego Panleorię od północy. Ich ziemie graniczą od południa z Luborem, Panorią i Mazarem. Jako lud morza Beregowie są najlepszymi żeglarzami i pływakami w Panleorii.

Większość kmieci wywodzących się z tego ludu to rybacy i poszukiwacze bursztynów, lecz nawet pośród nich zdarzają się podróżnicy i morscy kupcy, choć to drugie zajęcie jest zdecydowanie zdominowane przez stan mieszczański. Szlachta Beregu to posiadacze większych i mniejszych flot, zarówno handlowych, jak i wojskowych.

Porty Beregu, wraz ze stolicą tego nadmorskiego kraju – Galarem – to jedno z nielicznych miejsc w całej Panleorii, gdzie można spotkać przedstawicieli innych ras. Najczęściej są to zamaskowane Elfy z położonego na wyspach Illfaru, lecz zdarzają się również Półorkowie z Moskaru, a czasem, choć bardzo rzadko, do któregoś z portów zawitają Trolle z dalekiej północy.

Dzięki obcowaniu z innymi rasami, a także handlowi – porty Beregu są centrum handlu całej Panleorii – Beregowie są najbardziej otwartym z jej ludów. O Beregach mówi się, że są jak morze: na co dzień spokojni i uśmiechnięci, lecz mają też drugą stronę – rozjuszeni wybuchają strasznym i niepowstrzymanym gniewem.

Beregowie uwielbiają biżuterię, a zwłaszcza kamienie morza – bursztyny, które sami nazywają Łzami Svara lub Łzami Morza. Uważają, że przynoszą im one szczęście. Stan majątkowy Berega można rozpoznać po ilości noszonej biżuterii. Szlachta czy mieszczaństwo zwykle nosi pięknie obrobione kamienie w postaci naszyjników, kolczyków czy pierścieni, a także ozdobne zapony, szkofie czy guziki u stroju. Kmiecie również lubią obwieszać się bursztynami, choć w ich przypadku to często proste sznury bursztynu czy chałupniczo robione pierścionki.

Symbolem Beregów jest dorsz na granatowym tle.

- **Mowa Wybrzeża** – Beregowie rozpoczynają grę z umiejętnością mówienia po Panorsku i w dialekcie Beregu.

## Cecha – Dzieci Morza

Zaczynasz grę z umiejętnością Pływanie na 1 poziomie. Otrzymujesz premię 1 kostki do testów Sterowania statkiem.

*W Foundry: Pływanie na 1 poziomie postać dostaje razem z plemieniem, bez kosztu PD. Gdy sterujesz statkiem, zaznacz w oknie testu Sterowania pozycję „Dzieci Morza: sterowanie statkiem”.*

## Cecha – Portowe życie

Zaczynasz grę z umiejętnościami Handel i Perswazja na 1 poziomie. Otrzymujesz premię 1 kostki do testów Perswazji i Blefu, gdy rozmawiasz z nieznajomymi.

*W Foundry: Handel i Perswazję na 1 poziomie postać dostaje razem z plemieniem, bez kosztu PD. Gdy rozmawiasz z nieznajomym, zaznacz w oknie testu Perswazji albo Blefu pozycję „Portowe życie: rozmowa z nieznajomym”.*

## Cecha – Krąg Walki

Gdy wykonujesz okno Pracy, możesz w jego ramach wykonać też Plotkowanie. Otrzymujesz wtedy karę 2 kostek do każdego z nich.

*W Foundry: w oknie „Praca” (ramka „Czas wolny (Okno)” na zakładce Postać) zaznacz „Także Plotkowanie”. Test Pracy dostanie karę 2 kości, a po nim system otworzy test Plotkowania, też z karą 2 kości. Plotkowanie nie zwiększa licznika akcji Okna.*

## Cecha – Gniew Morza

Rozgniewani wpadają w niepowstrzymany szał bojowy. Beregowie mogą użyć reakcji Gniew Morza.

> **Gniew Morza** (reakcja)
> W pierwszej turze każdej walki możesz zdecydować się użyć tej reakcji – jeśli jej użyjesz, wpadasz w Szał. Pod wpływem Gniewu Morza postać nie musi wykonywać akcji ataku, bądź ruchu na początku swojej tury, jednak jeśli przez całą rundę nie wykona akcji ataku, Gniew Morza się kończy.

*W Foundry: przycisk „Gniew Morza” na liście reakcji w zakładce Bitwa zużywa Reakcję i kładzie na postać efekt „Gniew Morza” ze stanem Szał. W walce przycisk jest podświetlony w pierwszej rundzie (gdy byłeś zaskoczony w Turze Zaskoczenia, także w drugiej); później użycie tylko ostrzega. Na początku twojej tury system sprawdza, czy od poprzedniej twojej tury zaatakowałeś: jeśli nie, zdejmuje efekt i pisze o tym w czacie. Gdy użyjesz reakcji po swojej turze w rundzie, najbliższa twoja tura efektu jeszcze nie zdejmuje. Atak liczy się z przycisków ataku na karcie.*

## Cecha – Łzy Svara

Posiadane Bursztyny dają Beregom dużo pewności siebie. Za każdy posiadany bursztyn Bereg rozpoczyna przygodę z jedną kością Heroizmu. Zaczynasz grę z jedną Łzą Svara, następnie podczas gry możesz dokupić kolejne za 5 Gryfów każda. Łzy Svara odnawiają się co drugą akcję Odpoczynku.

*W Foundry: postać zaczyna grę z jedną Łzą Svara w ekwipunku. Kolejne przeciągnij z kompendium przedmiotów. Licznik „Łzy Svara” w zakładce Bitwa pokazuje, ile Łez możesz wydać, a co drugi Odpoczynek odnawia je sam. Łzę możesz też wydać jak Kość Heroizmu, poza limitem z Woli: prawy klik na karcie testu w czacie i „Wydaj Łzę Svara (jak Kość Heroizmu)”.*
