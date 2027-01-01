# Oud en nieuw quiz

Alle rondes van de quiz in één site. Iedereen doet mee met de eigen telefoon, zonder account. Per ronde maakt de quiz de teams (solo, tweetallen of groepen; willekeurig of eerlijk op de stand).

- `index.html`: open dit op de laptop bij de tv en start een quiz. Het menu rechtsboven is de regie.
- `index.html?room=CODE&v=regie`: losse regie, bijvoorbeeld op een tablet of tweede scherm.
- `speel.html`: de telefoonpagina; teams komen hier via de QR-code.

De schermen praten met elkaar via een openbare MQTT-server (standaard broker.hivemq.com, reserve test.mosquitto.org), zie `qdb.js`.

`kijk/` is een kijkversie om door te sturen: de echte quiz die zichzelf speelt met verzonnen spelers, zonder quizserver. Hij laadt `index.html`, `speel.html` en `rondes/` van hierboven; `kijk/opslag.js` vervangt de verbinding, `kijk/kijk.js` drukt op de knoppen.

## Politie tegen criminelen

`politie/` is een los bordspel voor 3 tot en met 8 spelers en heeft niets met de quiz te maken. De broncode staat in `politie/bron/` (bouwen met `bash bouw.sh ..`).
