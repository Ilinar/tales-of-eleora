---
typ: "bron"
nazwa: "Stróżyciel"
img: "icons/weapons/swords/greatsword-blue.webp"
kategoria: "ciezka"
umiejetnosc: "bronCiezka"
atrybut: "sila"
obrazenia: 3
typObrazen: "fizyczne"
rodzaje: ["dwureczna", "sieczna"]
zasieg: "2"
reakcje: "Zamach: Przygotowujesz szeroki atak, który obejmie dodatkowe pole znajdujące się w zasięgu broni i sąsiadujące z pierwszym atakowanym polem."
# Efekt tylko przy Stróżycielu założonym (w ręku): Parowanie daje 1 punkt Obrony więcej.
efektyWRece: true
efekty:
  - statystyka: parowanie
    wartosc: 1
# Obrona na sojusznika w zasięgu i premia z Parowania do następnej tury (skrypt, lista skryptów w CONTRIBUTING.md).
skrypt: "strozyciel"
---
Stróżyciel to pradawny miecz dwuręczny. Według legend jego pierwszym posiadaczem był Samomir, przyjaciel i prawa ręka Bolesława Groźnego, który niejednokrotnie owym mieczem zasłonił swego księcia przed śmiertelnym atakiem. Wiadomo, że po śmierci Samomira oręż trafił do rąk jego syna, lecz ów zapomniany dziś rycerz nie wsławił się niczym szczególnym i pamięć o nim zatarł czas. Dalsze losy miecza są nieznane.

Miecz sam w sobie nie wyróżnia się niczym szczególnym, z wyjątkiem wygrawerowanego na klindze napisu „Strzegącego sam Svar strzeże”.

- Stróżyciel jest Mieczem Dwuręcznym ze wszystkimi jego zasadami.
- Gdy korzystasz ze Stróżyciela, wszystkie akcje Parowania dodają dodatkowy punkt do Obrony.
- Gdy używasz reakcji Obrona, możesz wykonać ją na sojuszniku znajdującym się w zasięgu Stróżyciela.
- Bonus wynikający z Parowania wykonanego za pomocą tego oręża utrzymuje się do początku następnej tury jego użytkownika.

*W Foundry: Stróżyciel liczy się jak Miecz Dwuręczny. Dopóki jest założony, Parowanie daje w oknie obrony o 1 punkt więcej. Reakcja Obrona z listy akcji ostrzega dopiero wtedy, gdy wskazany sojusznik stoi dalej niż zasięg Stróżyciela (2 m). Po Parowaniu w walce postać dostaje efekt „Stróżyciel: Parowanie”: do początku jej następnej tury okno każdej innej obrony ma zaznaczoną pozycję z premią z tego Parowania. Nowe Parowanie daje premię od nowa i zastępuje ten efekt. Którą bronią postać parowała, system nie wie: liczy się założony Stróżyciel.*
