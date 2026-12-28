# Jak pracujemy

Te zasady obowiązują we wszystkich repozytoriach organizacji.

## Droga zmiany

1. **Załóż gałąź** od najnowszej gałęzi głównej (`main`, a w `admin-os` `master`). Nazwij ją od tego, co robi: `feat/kalendarz-sal`, `fix/logowanie`, `docs/instrukcja`.
2. **Otwórz Pull Request** najpóźniej po tygodniu. Niedokończoną pracę oznacz jako szkic (Draft).
3. **Poczekaj na testy.** Uruchamiają się same. Nie scalamy z czerwonymi.
4. **Poproś o sprawdzenie.** Druga osoba ma na to 2 dni. Po scaleniu gałąź znika sama, a Vercel wdraża zmianę.

Jedna zmiana to jeden PR. Mały PR ktoś sprawdzi dzisiaj, duży będzie czekał.

## Opisy commitów

`feat(obszar): co nowego`, `fix(obszar): co naprawione`, `docs: ...`, `ci: ...`. Pisz po polsku i tak, żeby zrozumiała to osoba spoza projektu: z tych opisów powstaje dziennik wdrożeń.

## Bezpieczeństwo

- Pracujesz na własnym koncie z logowaniem dwuskładnikowym.
- Kluczy, haseł i danych osobowych nie wpisujesz do repozytorium. Klucze są w zmiennych Vercela, w repozytorium leży tylko `.env.example` bez wartości.
- Klucz trafił do repozytorium? Od razu wystaw nowy i powiedz zespołowi. Usunięcie z kodu nie wystarczy, bo zostaje w historii.

## Dokumentacja

Zmieniasz uruchamianie, zmienne albo działanie? Popraw README w tym samym PR. Kolejna osoba ma uruchomić projekt bez pytania.

## Sprawdzasz czyjś PR?

- Uruchom podgląd z Vercela i przejdź zmienione miejsce, także na telefonie.
- Sprawdź nazwiska, tytuły i treści widoczne na zewnątrz.
- Napisz, co jest do poprawy i dlaczego. Pochwal to, co dobre.
