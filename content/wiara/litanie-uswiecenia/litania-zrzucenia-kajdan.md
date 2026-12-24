---
# Litania ze strony zasad. Szkielet z narzędzia magia-ze-strony: sprawdź Wezwania i dopisz efekt Doksologii w polu „czasowy”.
typ: litania
nazwa: Litania Zrzucenia Kajdan
poziom: 2
wezwania:
  - Świetlista Tarcza
  - Ostrze Światła
  - Nieustające Natchnienie
# Litania Zrzucenia Kajdan: Atak Okazyjny po Zasłonie (lista reakcji) i Zasłona za Reakcję (gracz wybiera koszt, warunek Ataku sprawdza sam) do końca rundy.
czasowy:
  tury: 1
  efekty:
    - reakcja: Atak Okazyjny (Litania Zrzucenia Kajdan)
      atak: okazyjny
      gdy: zaslonaWRundzie
      opis: Po twojej Zasłonie w tej rundzie, Atak Okazyjny na wybrany cel w zasięgu.
    - ulga: akcja
      nazwa: Zasłona
      koszt: reakcja
      zawsze: false
      opis: Po twoim Ataku w tej rundzie Zasłona za Reakcję.
---
Do końca rundy każdy w obszarze zaklęcia może wykonać Atak Okazyjny na wybrany cel w zasięgu, jeśli wykona Zasłonę lub może wykonać zasłonę w ramach reakcji jeśli wykonał Ataku.

*W Foundry: przycisk „Doksologia” przy tej Litanii zaczyna test o Trudności 3. Okno testu ostrzega, gdy trzy ostatnie Wezwania nie składają się na tę Litanię. Po udanej Doksologii zaznacz postacie w obszarze Inwokacji i kliknij „Nałóż” na karcie Doksologii: do początku twojej następnej tury mają na liście reakcji Atak Okazyjny, który ostrzega, gdy w tej rundzie nie było Zasłony. Przy Zasłonie mogą wybrać koszt Reakcji zamiast Akcji. Czy w tej rundzie był już Atak, sprawdzasz sam.*

Źródło: Postać, część „Magia Wiary”.
