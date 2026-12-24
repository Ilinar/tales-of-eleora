---
# Emanacja ze strony zasad. Szkielet z narzędzia magia-ze-strony: dopisz efekty w polu „czasowy”.
typ: emanacja
nazwa: Miecz Gniewu
rodzajZaklecia: umyslu
poziom: 4
obszar: { ksztalt: aura, metry: 1 }   # pola w odległości 1 m od ciebie: aura o promieniu 1 m; rośnie o 1 m za Przesycenie, a tego pole nie liczy (liczy tylko Wzmocnienia)
# Karta w czacie, gdy ktoś wejdzie w aurę albo poruszy się w niej: przycisk z 4 Obrażeniami Fizycznymi za trafienie ostrza.
skutkiObszaru:
  ruch:
    - opis: Ostrze Gniewu atakuje tę postać. Kliknij „Nałóż”, jeśli trafiło.
    - obrazenia: 4
      typ: fizyczne
---
W twoje dłoni materializuje się krwawe Ostrze Gniewu, samoczynnie atakujące każdego kto wejdzie bądź poruszy się po polach w odległości 1 metra od ciebie. Możesz również skorzystać z Miecza Gniewu jako broni – trafienie Ostrzem Gniewu, zadaje 4 Obrażeń Fizycznych.

**Wzmocnienie:** Każde wzmocnienie zaklęcia zwiększa Trudność Wyzwolenia o 1 i wydłuża czas jego działania o 1 Turę (bądź minutę).

**Przesycenie:** Każde przesycenie zasięg miecza o 1 metr.

*W Foundry: karta Wyładowania ma przycisk „Połóż obszar”: aura o promieniu 1 metra idzie razem z twoim żetonem i pokazuje, dokąd sięga ostrze (dalszy zasięg z Przesyceń zaznacza gracz). Gdy inna postać wejdzie w aurę albo poruszy się w niej, czat pokazuje kartę z przyciskiem „Nałóż”: 4 Obrażenia Fizyczne, jeśli ostrze trafiło. Jeden ruch daje jedną kartę. Karta nie przychodzi, gdy to ty podejdziesz do kogoś, bo aura jedzie z tobą. Ostrze nie jest bronią na karcie: czy atak trafił, rozstrzyga MG. Zaklęcie trwa, dopóki cel się nie wyzwoli (Trudność Wyzwolenia 4 i 1 więcej za każde Wzmocnienie).*

Źródło: Postać, część „Emanacje”.
