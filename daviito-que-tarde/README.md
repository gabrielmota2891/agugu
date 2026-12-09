# DAVIITO — QUE TARDE · Estudio de motion comic musical

Estudio de producción audiovisual automatizado y 100 % local (Remotion + React + TypeScript + FFmpeg + Python/OpenCV/librosa) para los vídeos de **DAVIITO**. No usa servicios externos de generación de vídeo.

Primera producción: promo vertical de 30 s de **«Qué tarde»**, en tres versiones (oficial, lyric video y limpia).

| Especificación | Valor |
| --- | --- |
| Resolución | 1080 × 1920 (9:16) |
| Fotogramas | 30 fps · 900 fotogramas · 30 s |
| Vídeo / audio | H.264 (CRF 18) / AAC |
| Paleta | `#FF172B` rojo · `#FFF4E4` crema · `#101015` negro · `#FF9345` naranja · `#182B49` azul noche |

## Entregables

| Archivo | Contenido |
| --- | --- |
| `renders/DAVIITO_QUE_TARDE_OFFICIAL.mp4` | Videoclip con kinetic typography y rótulos de escena |
| `renders/DAVIITO_QUE_TARDE_LYRICS.mp4` | Lyric video |
| `renders/DAVIITO_QUE_TARDE_CLEAN.mp4` | Versión sin letra |
| `lyrics-timestamps.json` | Letra palabra a palabra (inicio/fin en s, palabras en rojo) |
| `storyboard.json` | Escenas, cortes, cámaras, capas, transiciones y eventos de sincronía |
| `src/` | Proyecto Remotion editable |
| `src/template/MusicVideo.tsx` | Plantilla reutilizable para futuros videoclips |

## Requisitos

- Node 18+ y npm
- FFmpeg / ffprobe en el `PATH`
- Python 3.10+ con `opencv-python-headless`, `librosa`, `soundfile` y `numpy`
- Opcional: `faster-whisper` para alinear la letra con la voz (ver «Limitaciones»)

```bash
npm install
pip install opencv-python-headless librosa soundfile numpy
```

Remotion usa el Chromium headless local si existe (`remotion.config.ts`); si no, descarga el suyo.

## Flujo de producción

```bash
# 1. Audio: elige la ventana de 30 s del máster y analiza BPM, beats, downbeats, golpes, intensidad y entradas vocales
python3 scripts/analyze_audio.py --start 140.7     # sin --start elige la ventana de más energía

# 2. Letra: tiempos por palabra → lyrics-timestamps.json
python3 scripts/align_lyrics.py

# 3. Capas: separa cada ilustración en fondo + personajes + objetos (OpenCV GrabCut + inpainting)
python3 scripts/layerize.py                         # o: python3 scripts/layerize.py s06_nuevo_camino

# 4. Revisión: fotogramas de prueba + hoja de contacto en out/stills/
npm run stills                                      # node scripts/stills.mjs Official 30 240 830 --scale=1

# 5. Pruebas: TypeScript + coherencia de datos y especificaciones de los MP4
npm test

# 6. Render final (los tres MP4 en out/)
npm run render:all                                  # o render:official / render:lyrics / render:clean

# Editor visual
npm run studio
```

## Estructura

```
assets/                 ← fuentes originales (no se sirven al navegador)
  audio/                  máster de la canción (que_tarde_master.mp3)
  images/scenes/          ilustraciones por escena + layers.json (pistas de recorte)
  images/characters/      referencias de personajes y recortes
  images/references/      storyboard y hoja de estilo oficiales
  logos/                  logo oficial (extraído) y portada de referencia
  lyrics/                 (letras de futuras canciones)
public/                 ← lo que Remotion carga
  audio/track.wav         ventana de 30 s recortada del máster
  images/scenes/<escena>/ bg.jpg (placa rellenada), capas PNG, manifest.json
  images/logos/           logo con transparencia
  images/characters/      la ex (recortada del panel 1 del storyboard)
src/
  Root.tsx                composiciones Official / Lyrics / Clean
  template/MusicVideo.tsx plantilla: escenas, transiciones, letra, rótulos, acabado
  scenes/image/           escenas I01–I06 construidas con las ilustraciones oficiales
  scenes/vector/          escenas S01–S06 dibujadas en SVG (respaldo sin imágenes)
  components/             Camera (2.5D), ImageScene (capas + MeshWarp), FX, KineticLyrics,
                          Transition, Characters/Barcelona/Suitcase/Logo (vectoriales)
  lib/                    sync (envolventes de beat/bombo), noise, ease
  data/                   storyboard.json, audio-analysis.json, lyrics*.json
scripts/                  analyze_audio, align_lyrics, layerize, stills, validate, make_placeholder_audio
animations/               catálogo de presets de animación
renders/                  vídeos finales
```

## Cómo está animado

- **Capas reales**: `layerize.py` separa cada ilustración con GrabCut (cajas, más polígonos de «primer plano seguro» para caras y manos), suaviza los bordes y rellena por *inpainting* lo que queda detrás. Así el parallax nunca muestra huecos. Las imágenes se reescalan con Lanczos a 1296 × 2304 para dejar margen a la cámara.
- **2.5D**: cada capa tiene profundidad, y la cámara (paneo, zoom, rotación, cámara en mano) desplaza más las capas cercanas. La profundidad de campo desenfoca según la distancia al plano de foco: en la escena 04 el foco salta de ella a él y vuelve.
- **Mallas**: la cortina (S02), el follaje (S03) y la palmera (S06) se deforman con una malla de triángulos afines en Canvas. Los personajes solo reciben transformaciones rígidas (respiración, balanceo al caminar), así que caras, manos y proporciones no se deforman.
- **Efectos**: llamas y halos de velas, luces de la ciudad, rayos de luna y de sol, grietas del corazón que crecen con fragmentos luminosos, vapor, hojas y pétalos, brillo del móvil, destellos de lágrimas, reflejos en la maleta de acrílico, polvo y brasas, más trama de cómic, grano y viñeta.
- **Sincronía musical**: los cortes de escena se ajustan a los downbeats detectados. El bombo y el pulso de beat mueven los latidos del corazón, los halos y el rebote de la letra. El paso de la escena 06 sigue la rejilla de beats, y el cierre (logo + «QUE TARDE») entra en el último golpe fuerte.
- **Letra**: Anton (Extra Bold condensada), mayúsculas inclinadas, con animaciones de impacto, máscara, *pop* y desplazamiento. En rojo: MUCHO TE ESPERÉ, MUCHO TE NECESITÉ, AHORA SÍ, PERDERME, QUERERME y QUE TARDE.

## Limitaciones conocidas (léelas)

1. **Sin transcripción automática.** Whisper no pudo descargar su modelo porque la red del entorno bloquea Hugging Face. Por eso:
   - El fragmento se eligió por análisis de señal: la sección más intensa y repetida, que empieza en **2:20,7** del máster. Si «Mucho te esperé» empieza en otro punto, ejecuta `python3 scripts/analyze_audio.py --start <segundos>`, luego `align_lyrics.py`, y vuelve a renderizar.
   - Los tiempos de cada palabra son **estimados**: compases detectados más ajuste a las entradas vocales detectadas (`"timingSource": "estimated-beat-grid+vocal-onsets"`). Con `faster-whisper` instalado y su modelo disponible, `align_lyrics.py` los sustituye por tiempos reales de la voz.
   - Las 12 líneas caben en 30 s (una por compás; las dos últimas comparten compás). Si en la canción real ocupan más, elimina líneas de `src/data/lyrics.json` y ajusta `placementBars`.
2. **Cierre de la maleta (S05).** La ilustración muestra la tapa abierta y cerrarla con una sola imagen no quedaría natural. Se resuelve con un recurso cinematográfico: barrido de luz en el acrílico y, en el downbeat, un destello de cierre con golpe de cámara.
3. **Restos de recorte.** Las placas rellenadas son borrosas en las zonas grandes. Solo asoman en los bordes cuando hay mucho parallax, por eso los desplazamientos de las capas de personaje son contenidos.

## Plantilla para futuros videoclips

1. Copia el proyecto y sustituye `assets/audio/*` y `assets/images/scenes/*`.
2. Edita `assets/images/scenes/layers.json`: cajas de GrabCut, `fgHint`, polígonos, profundidades y puntos de efectos.
3. Edita `src/data/storyboard.json` (escenas, transiciones, logo) y `src/data/lyrics.json`.
4. Crea las escenas en `src/scenes/image/` a partir de un archivo existente (`I01`… usan `useClock`, `PlatePlane`, `PlateImg`, `MeshWarp` y `FX`) y regístralas en `RENDERERS` (`src/Root.tsx`).
5. `analyze_audio.py` → `align_lyrics.py` → `layerize.py` → `npm test` → `npm run render:all`.

Sin imágenes, pon `"renderer": "vector"` en `storyboard.json` para usar las escenas SVG. `scripts/make_placeholder_audio.py` genera una base instrumental original de prueba.
