# Oud en nieuw quiz

Alle rondes van de quiz in één site. Teams doen mee met hun telefoon, zonder account.

- `index.html`: open dit op de laptop bij de tv en start een quiz. Het menu rechtsboven is de regie.
- `index.html?room=CODE&v=regie`: losse regie, bijvoorbeeld op een tablet of tweede scherm.
- `speel.html`: de telefoonpagina; teams komen hier via de QR-code.

De schermen praten met elkaar via een openbare MQTT-server (standaard broker.hivemq.com, reserve test.mosquitto.org), zie `qdb.js`.
