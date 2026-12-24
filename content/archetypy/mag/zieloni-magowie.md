---
typ: typ
nazwa: Zieloni Magowie
archetyp: Mag
efekty:
  # Poziom 2 – Zielony Dotyk: +2 kości do Inkantacji, gdy dotykasz Konarów Nasycanej Rośliny (pozycja do zaznaczenia).
  - pula: magia
    wartosc: 2
    zawsze: false
    forma: arkana
    odPoziomu: 2
# Poziom 5 – Drzewna Tarcza: przycisk „Nałóż” daje broniącej się postaci tyle kości do Obrony, ile wynosi Intelekt
# maga, do końca bieżącej tury (reakcja w cudzej turze).
czasowy:
  - odPoziomu: 5
    nazwa: Drzewna Tarcza
    tury: 1
    koniec: turaBiezaca
    efekty:
      - pula: obrona
        wartosc: 1
        naPoziom: intelekt
przedmioty:
  # Poziom 1 – Zielona Magia: Formuła Dziewanny i Słowo Intencji Nasycenie.
  - przedmioty: [Formuła Dziewanny, Nasycenie]
    odPoziomu: 1
# Skrypty zdolności (lista skryptów w CONTRIBUTING.md).
skrypty:
  # Poziom 7 – Spokój Lasu: druga Inkantacja Wzrostu w turze to Przygotowanie (wpis w czacie).
  - skrypt: spokojLasu
    odPoziomu: 7
---
https://i.imgur.com/PFRjdY4.jpg

## Poziom 1 – Zielona Magia

Od początku swoich nauk adepci Zielonego Bractwa skupiają się na magii kontrolującej rośliny – zwanej przez nich Zieloną Magią. Zielona Magia opiera się na nasycaniu roślin magią, co stymuluje ich wzrost. Po nasyceniu rośliny magią Zieloni Magowie wpływają na jej wzrost, wykorzystując ją do swych celów.

Zieloni Magowie rozpoczynają grę ze znajomością Formuły Dziewann, Słowa Intencji – Nasycenie i możliwością nauki Słów Wzrostu.

### Nasycenie (Słowo Intencji)

**Poziom: 3**

To Słowo Intencji nasyca roślinę magiczną energią, lecząc ją i pobudzając do wzrostu. Użyte wraz ze Słowem Wzrostu pozwala na nadanie roślinie konkretnego kształtu bądź funkcji.

Tego słowa możesz użyć w dowolnym momencie (nawet jeśli w okolicy nie ma roślin), aby z choćby najmniejszego pyłku roślinnego niemal natychmiast utworzyć roślinę, lecz gdy alokujesz zaklęcie na istniejące już drzewo lub krzak, jego Poziom spada o 1.

**Wzmocnienie:** Za każde wzmocnienie tego słowa otrzymujesz jedno darmowe wzmocnienie do wszystkich wypowiedzianych po nim słów Wzrostu.

> **Formuła Dziewanny**
> Formuła Dziewanny została, jak głosi legenda, stworzona przez samą Dziewannę – Królową Drzew. Opiera się na wyborze rośliny jako celu, przelaniu w nią magicznej mocy za pomocą Słowa Intencji – Nasycenie, a następnie na płynnym stymulowaniu jej Wzrostu. Efekt każdego słowa Wzrostu następuje natychmiast po jego wypowiedzeniu.

**Alokacja** > **Nasycenie > Wzrost **(+)** > Zamknięcie**

*W Foundry: postać dostaje Formułę Dziewanny i Słowo Nasycenie z kompendium „Arkana”, gdy osiągnie ten poziom. Słowa Wzrostu, których się uczy, przeciągnij na kartę z kompendium sam (folder „Słowa Wzrostu”). Niższy Poziom Nasycenia na istniejącym drzewie i darmowe Wzmocnienia słów Wzrostu uwzględnij sam, tak jak mówi dopisek przy Słowie Nasycenie.*

## Poziom 2 – Zielony Dotyk

Gdy dotykasz Konarów Nasycanej Rośliny, otrzymujesz premię 2 kostek do Inkantacji.

*W Foundry: okno Inkantacji Słowa Mocy ma pozycję „Zielony Dotyk” (+2 kości). Zaznacz ją, gdy dotykasz Konarów Nasycanej Rośliny.*

## Poziom 3 – Ciągły Wzrost

Na początku każdej tury możesz inkantować Słowo Pień w ramach reakcji.

*W Foundry: na początku tury inkantuj Pień przyciskiem R w sekcji Arkana.*

## Poziom 4 – Jeździec Konarów

Zawsze gdy tworzysz nowy Konar, możesz poruszyć się o 1 metr po już istniejącym Konarze, jeśli w momencie Inkantacji znajdowałeś się na zajmowanym przez niego polu.

*W Foundry: system tego nie liczy. Żeton przesuń sam.*

## Poziom 5 – Drzewna Tarcza

> **Drzewna Tarcza **(reakcja Parowania)
> Tej reakcji możesz użyć, gdy ty bądź inna postać sąsiadująca z jednym z utworzonych przez ciebie Konarów jest atakowana. Dodaj swój Intelekt do Obrony tej postaci.

*W Foundry: „Drzewna Tarcza” jest na liście reakcji: zużywa Reakcję i pisze w czacie. Zaznacz żeton atakowanej postaci (albo swój) i kliknij na tej karcie „Nałóż”. Do końca bieżącej tury jej okno obrony doda tyle kości, ile wynosi twój Intelekt. Tego, czy postać stoi obok Konaru, system nie sprawdza.*

## Poziom 6 – Nowa Gałąź

Możesz Inkantować Alokację w ramach reakcji, gdy Alokujesz Formułę Dziewanny na już istniejące drzewo (bądź Konar).

*W Foundry: inkantuj Słowo Alokacji przyciskiem R w sekcji Arkana. Tego, czy cel to istniejące drzewo, system nie sprawdza.*

## Poziom 7 – Spokój Lasu

Jeśli wykonałeś dwie Inkantacje Wzrostu w ciągu jednej tury, jesteś traktowany tak, jakbyś wykonał akcję Przygotowania.

*W Foundry: w walce po drugiej Inkantacji zaklęcia Wzrostu w tej samej turze system zapisuje Przygotowanie i pisze o tym w czacie, więc zdolności „po Przygotowaniu” zaznaczą się same.*

## Poziom 8 – Potężne Uderzenie

Gdy roślina, którą Nasycasz magią, ma więcej niż 5 pól Konarów, obrażenia twojego Uderzenia i Przywalenia rosną do 5 i otrzymujesz 1 dodatkowy sukces za każde wzmocnienie.

*W Foundry: system tego nie liczy. Obrażenia i dodatkowe sukcesy dolicz sam.*

## Poziom 9 – Pełen Rozkwit

Słowa Wzrostu powodujące Rozkwit mają o jeden większy zasięg (działają na polach odległych o 2 metry od Konaru).

*W Foundry: system tego nie liczy. Większy zasięg Rozkwitu uwzględnij sam.*

## Poziom 10 – Niepowstrzymany Wzrost

Wzmocnienia wszystkich słów Wzrostu tworzących Konary tworzą 2 pola Konarów zamiast jednego.

*W Foundry: system tego nie liczy. Pola Konarów zaznacz na mapie sam.*
