# Jonrón ⚾

Minijuego de béisbol de un toque con los equipos de la pelota dominicana. Es un solo archivo HTML sin dependencias (solo carga la fuente Bebas Neue de Google Fonts y, si no hay conexión, usa una fuente del sistema).

## Cómo se juega
- Eliges tu equipo. El rival sale al azar.
- Tú bateas en la baja de cada entrada. El rival anota sus carreras en la alta, de forma simulada.
- Toca la pantalla cuando la bola llegue a la zona de strike. Con mejor timing, el batazo va más lejos: jonrón, triple, doble, sencillo o foul.
- Los lanzamientos son recta, slider, curva y cambio. **La velocidad sube en cada entrada**: +2 mph y alrededor de 12% menos tiempo de vuelo por entrada. La recta tarda ~700 ms en la 1ª, ~600 ms en la 2ª y ~530 ms en la 3ª. El marcador muestra ⚡ según el nivel de velocidad.
- Los personajes tienen cuerpo con articulaciones: el pitcher hace su windup (levanta la pierna, arma el brazo y suelta), el bateador da el paso y gira al hacer swing, y los corredores **salen corriendo** por las bases desde el batazo.
- **Jonrones difíciles**: necesitas timing casi perfecto (±20 ms) y además una bola buena para batear. Por el medio de la zona hay ~55% de probabilidad; en las esquinas, mucho menos, y baja más en cada entrada. Si no sale, la bola pega en la pared (doble o triple) o la atrapan en la pista de advertencia.
- Se juegan 3 entradas. Si quedan empatados, hay entradas extra. Puedes ganar con walk-off.

## Integración en la app
- **WebView**: carga `jonron/index.html`. Si lo abres como `index.html?team=AGU`, el equipo ya viene elegido. Esto sirve para conectarlo con "Mi Equipo".
  Los IDs son `LIC`, `ESC`, `AGU`, `TOR`, `GIG` y `EST`.
- **Eventos hacia la app**: el juego manda mensajes por `window.ReactNativeWebView.postMessage` (en formato JSON), por `webkit.messageHandlers.jonron` y por `parent.postMessage`:
  - `{type:"jonron:start", team, rival}`
  - `{type:"jonron:end", team, rival, runs, rivalRuns, win, hits, homeRuns}`
- El récord (G-P), el último equipo elegido y la opción de sonido se guardan en `localStorage`.

## Ajustes rápidos (en `index.html`)
- `WIN` define las ventanas de timing en ms y controla la dificultad. En `swing()`, `pHR` es la probabilidad de jonrón con timing perfecto.
- En `nextPitch()`, `speedUp` y `+ 2*lvl` controlan cuánto acelera el pitcher en cada entrada.
- `INNINGS` define cuántas entradas tiene el juego.
- `TEAMS` tiene los nombres y colores de los equipos.
- En `rivalHalf()` está la distribución de carreras del rival.

> Nota: los equipos se muestran con su nombre y colores, pero sin logos oficiales. Para usar logos o marcas de LIDOM y de los equipos hay que tener la licencia correspondiente.
