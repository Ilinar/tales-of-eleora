---
typ: cecha
nazwa: Pomocne Przeczucie
img: icons/svg/combat.svg
rodzaj: bojowa
koszt: 10
wymagania: Typ – Żmijołap
skrypt: pomocnePrzeczucie
# Efekt nakładany po Przeczuciu: twoja Intuicja w kościach do Obrony oplatanego sojusznika, do końca bieżącej tury.
czasowy:
  nazwa: Pomocne Przeczucie
  tury: 1
  koniec: turaBiezaca
  efekty:
    - pula: obrona
      wartosc: 1
      naPoziom: intuicja
---
Gdy twój Zwierzęcy Towarzysz jest Opleciony wokół sojusznika, możesz użyć reakcji Przeczucie, aby dodać wynikający z niej bonus do Obrony oplatanej postaci.

*W Foundry: zaznacz oplatanego sojusznika i użyj przycisku „Przeczucie”. Karta w czacie ma przycisk „Nałóż”: sojusznik dostaje w oknie obrony tyle kości, ile wynosi twoja Intuicja, do końca bieżącej tury. Tego, czy towarzysz jest Opleciony, system nie sprawdza.*
