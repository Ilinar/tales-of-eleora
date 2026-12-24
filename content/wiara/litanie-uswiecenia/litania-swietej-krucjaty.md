---
# Litania ze strony zasad. Szkielet z narzędzia magia-ze-strony: sprawdź Wezwania i dopisz efekt Doksologii w polu „czasowy”.
typ: litania
nazwa: Litania Świętej Krucjaty
poziom: 3
wezwania:
  - Obrońco Wiernych
  - Wschodzące Słońce
  - Ostrze Światła
# Litania Świętej Krucjaty: dotknięci dostają 1 kość do Ataku za każde 2 metry przebyte w tej turze i 1 kość do Obrony
# za każde 2 metry przebyte w tej rundzie (karta liczy drogę żetonu), do początku następnej tury rzucającego.
czasowy:
  tury: 1
  koniec: nastepnaTuraUzywajacego
  efekty:
    - pula: atak
      wartosc: 1
      zaKazde: metryTura
      coIle: 2
    - pula: obrona
      wartosc: 1
      zaKazde: metryRunda
      coIle: 2
---
Każde dwa przebyte pola w następnym ruchu zwiększa Obronę i Atak o 1.

*W Foundry: przycisk „Doksologia” przy tej Litanii zaczyna test o Trudności 3. Okno testu ostrzega, gdy trzy ostatnie Wezwania nie składają się na tę Litanię. Po udanym teście karta ma przycisk „Nałóż”: dotknięci dostają do początku twojej następnej tury 1 kość do Ataku za każde 2 metry, które ich żeton przebył w tej turze, i 1 kość do Obrony za każde 2 metry przebyte w tej rundzie. System liczy całą drogę żetonu, nie tylko „następny ruch”.*

Źródło: Postać, część „Magia Wiary”.
