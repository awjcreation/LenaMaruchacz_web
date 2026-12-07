LENA MARUCHACZ — MODERN CLASSICAL

Aktualna wersja: main, katalog główny (GitHub Pages).
PL: index.html; FR: fr.html; EN: en.html.
Katalog preview/ zachowuje wcześniejsze adresy przez przekierowania.

ŹRÓDŁA I ZALEŻNOŚCI
- HTML: aktualna treść i struktura trzech wersji językowych.
- css/style.css: import tokens.css (wspólne zmienne), layout.css (układ, hero i nawigacja), sections.css (sekcje), components.css (komponenty), motion.css (animacja tekstu).
- css/concerts.css: kalendarium, archiwum i boczna zapowiedź koncertu.
- css/concert-list.css: strony osiągnięć i lista koncertów do druku.
- js/main.js: przewijanie, menu, viewport, ujawnianie tekstu, zmiana języka i pozycjonowanie hero.
- js/concerts.js + data/concerts.json: aktualne kalendarium, archiwum, zapowiedź i metadane portfolio.
- js/about-video.js: wspólny odtwarzacz wideo.
- js/downloads.js: generowanie ZIP zdjęć i biografii; assets/hero.jpg i assets/concert.jpg są potrzebne do ZIP, nawet jeśli nie występują w HTML.
- concert-list.html + js/concert-list.js: drukowana lista udokumentowanych występów z data/concerts.json.
- achievements-{pl,en,fr}.html + downloads/achievements-{pl,en,fr}.txt: pełna lista osiągnięć.
- lena-maruchacz.vcf: wizytówka.
- data/official-names.json: dokumentacja redakcyjna nazw własnych i ich oficjalnych odpowiedników, nie jest źródłem generowania HTML.

ZASADY EDYCJI
Treść edytuj w aktualnych HTML oraz w data/concerts.json dla koncertów. Synchronizuj wszystkie trzy języki i dokumenty do pobrania. Po zmianie CSS lub JS zmień odpowiedni parametr wersji w stronach i importach. Nie przywracaj dawnego generatora ani historycznych plików content/.

AUDYT 2026-12-07
Usunięto nieużywane warianty zdjęcia hero, przestarzałe materiały content/ i data/site.json oraz nieaktywne selektory dawnego daszka i ikony play. Zachowano przekierowania, pakiety prasowe, źródła koncertów i dokumentację nazw własnych. Starsze materiały dostępne w historii Git (stan przed audytem: 4975fb4bee83dc8c1a270d6ab310f0dbe6df3d0d).
