---
# Modlitwa ze strony zasad. Szkielet z narzędzia magia-ze-strony: dopisz efekty w polu „czasowy”.
typ: modlitwa
nazwa: Gładzicielu Nierównych
rodzajZaklecia: swiatla
poziom: 5
# Gładzicielu Nierównych: −1 kość do testów wybranym atrybutem i 1 więcej za każde Wzmocnienie, do końca rundy.
# Atrybut wybiera klikający „Nałóż”.
czasowy:
  tury: 1
  koniec: nastepnaTuraUzywajacego
  efekty:
    - pula: wybrany
      wartosc: -1
    - pula: wybrany
      wartosc: -1
      rosnie: true
---
Wezwania tej Litanii zmniejszają dają karę 1 kostki do wszystkich testów opartych na wybranym atrybucie (w tym testów obronnych w przypadku Zręczności i Intuicji)

**Wzmocnienie:** Każde wzmocnienie zwiększa karę o 1.

*W Foundry: zaznacz postacie w obszarze Inwokacji i kliknij „Nałóż” na karcie, która pojawi się po udanej Inkantacji, a w okienku wybierz atrybut: do początku twojej następnej tury mają karę 1 kości i 1 więcej za każde Wzmocnienie (pole „Liczba Wzmocnień” jest już wypełnione) do testów z tym atrybutem. Karę do obrony przy Zręczności i Intuicji wpisuje gracz albo MG w oknie obrony. U Kapłana, który trzyma kolejność Litanii, karta z przyciskiem „Nałóż” wraca na początku każdej jego tury, aż do Doksologii, bez Wzmocnień.*

Źródło: Postać, część „Magia Wiary”.
