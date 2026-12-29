# Zasady i szablony Zespołu IT

- [Jak pracujemy](CONTRIBUTING.md)
- [Projekty i dokumentacja](profile/README.md)
- [Zgłaszanie luk](SECURITY.md)

GitHub używa szablonów PR i zgłoszeń z tego repozytorium we wszystkich projektach organizacji, które nie mają własnych.

## Strażnik stron

Co kwadrans [strażnik](straznik/straznik.mjs) sprawdza strony z [listy](straznik/strony.json). Gdy strona nie odpowie trzy razy z rzędu, zakłada zgłoszenie z etykietą `awaria`, a gdy wróci, sam je zamyka. Nową stronę dopisz do listy.

Przy okazji mierzy czas odpowiedzi. Pomiary leżą na gałęzi `pomiary`, zawsze jako jeden commit - nie scalaj jej i nie usuwaj. Po każdym obiegu strażnik budzi D.E.C.K., który wysyła powiadomienia o awariach na telefon.

Nakręca go [zegar](.github/workflows/zegar.yml): co 15 minut uruchamia strażnika i samego siebie. Gdyby stanął: Actions, Zegar strażnika, Run workflow.
