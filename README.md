# CalcSolar

Calcula una instalación solar fotovoltaica para una casa, conectada a red o aislada.

- **Ubicación**: GPS, mapa, pueblo, coordenadas o enlace de Google Maps.
- **Radiación**: 5 años de datos horarios de ese punto (Open-Meteo), contrastados con NASA POWER; cada mes se usa la más baja. Sin conexión usa las medias de la NASA de la zona (solo España).
- **Consumo**: potencia contratada, kWh mes a mes, punta/llano/valle, o por aparatos.
- **Resultado**: paneles, inversor, batería, regulador, cables, protecciones, lista de materiales con su porqué, esquema y cálculos paso a paso.

`motor.js` tiene los cálculos, `app.js` la interfaz y `sw.js` el uso sin conexión. Al publicar cambios, sube el número de `VERSION` en `sw.js`.

Es un cálculo previo: la instalación debe ejecutarla y legalizarla una empresa instaladora autorizada.

JDev
