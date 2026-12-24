---
typ: "bron"
nazwa: "Krwiopijca"
img: "icons/weapons/daggers/dagger-black.webp"
kategoria: "lekka"
umiejetnosc: "bronLekka"
atrybut: "zrecznosc"
obrazenia: 1
typObrazen: "fizyczne"
rodzaje: ["kolna", "krotka", "miotana"]
zasieg: "1 (rzut 10 m)"
reakcje: |
  Precyzja: W ramach tej reakcji możesz przygotować zabójczy atak. Wybierz przeciwnika – następny atak prócz bonusu z Celowania ominie 1 punkt Pancerza.
  Ofiara Krwi: W ramach tej reakcji na podjęcie Inkantacji możesz zranić siebie lub chętnego sąsiadującego sojusznika, zadając wybraną liczbę obrażeń, albo wykonać Atak Okazyjny na sąsiadującego przeciwnika. Za każdy punkt obrażeń zadany w wyniku tej reakcji otrzymujesz premię 2 kostek do testu tej Inkantacji.
# Łaknienie Krwi: premia zapisana na broni (do 10), rośnie po trafieniu i przepada po chybieniu (walka/znaczniki.mjs).
laknienie: true
---
Legenda głosi, że ten bogato zdobiony krwawoczerwonymi rubinami sztylet wypił całe morze krwi. Nie wiadomo, kto i kiedy go wykuł, za to swą mroczną sławę zdobył w rękach Juchogara, jednego z herezjarchów Kultu Krwi. Plotki głoszą, iż sam Juchogar z zimną krwią zamordował tym sztyletem ponad setkę ludzi, w tym dziesiątki niewinnych dzieci, a jego kolejni właściciele zapewne unurzali go we krwi jeszcze wielokrotnie większej liczby ofiar.

Wśród Magów Krwi uznawany jest za Relikwię.

- Krwiopijca jest sztyletem ze wszystkimi jego zasadami, z wyjątkiem podstawowych obrażeń, które wynoszą 1.
- Łaknienie Krwi – Zawsze gdy twoje trafienie zada co najmniej 1 punkt Obrażeń Fizycznych, twój następny atak otrzymuje premię 1 kostki. Jeśli trafisz, premia wynikająca z Łaknienia nie przepada, lecz kumuluje się do 10 kostek. Spudłowanie powoduje utratę premii. Jeśli nie trafisz lub nie masz celu do zaatakowania, gdy masz co najmniej pięć kostek premii na Krwiopijcy, sztylet wiedziony Głodem Krwi natychmiast spróbuje cię zaatakować – wykonaj atak pulą kości równą premii z Łaknienia. Jeśli atak trafi, w kolejnej turze sztylet znów spróbuje cię zaatakować. Jeśli nie trafi, premia przepada, a sztylet usypia.
- Używając Krwiopijcy, masz dostęp do reakcji Ofiara Krwi.

*W Foundry: Krwiopijca liczy się jak Sztylet. Okno ataku Krwiopijcą ma pozycję „Łaknienie Krwi” z premią zapisaną na broni, zaznaczoną, gdy premia jest większa od 0. Po obronie celu system sam podnosi premię o 1 przy trafieniu (najwyżej do 10) i zeruje ją przy chybieniu, a czat o tym pisze. Przy chybieniu z premią co najmniej 5 czat ogłasza atak sztyletu na właściciela: rzuć go sam, a gdy trafi, w następnej turze rzuć go znowu. System nie sprawdza, czy trafienie zadało co najmniej 1 punkt Obrażeń Fizycznych: gdy Pancerz zatrzymał całe obrażenia, premia na broni i tak wzrośnie, więc w oknie następnego ataku zmniejsz ją o 1. Gdy nie masz kogo zaatakować, Głód Krwi rozstrzygasz sam. Przycisk „Ofiara Krwi” na liście reakcji tylko ogłasza reakcję w czacie: obrażenia zadaj sam, a premię 2 kostek za każdy punkt dodaj w oknie zaklęcia. Atak Okazyjny wykonaj zwykłym przyciskiem.*
