# agugu

**El álbum de tu bebé. Tuyo para siempre.** Sin suscripciones, sin anuncios, sin cuenta y en español.

## Por qué existe

Revisamos las quejas sobre las apps de álbum de bebé más usadas (Qeepsake, Tinybeans, Baby Notebook, BabyPage…). Estos son los problemas que más se repiten:

| Problema real | Cómo lo resuelve agugu |
|---|---|
| Los recuerdos quedan **bloqueados tras un muro de pago** si dejas de pagar la suscripción | Todo es gratis y se guarda en tu dispositivo. Nadie puede bloquearlo |
| Hay que **pagar para exportar** o para imprimir el libro | El libro se descarga en PDF gratis y sin límite de páginas |
| **Se pierde lo escrito** si sales de la app a medias | El borrador se guarda automáticamente |
| **Solo un padre puede ser administrador** | No hay cuentas: cada persona usa su móvil y «Combinar copia» junta los recuerdos de ambos |
| **Las preguntas guía se repiten** | Las ideas cambian según la edad del bebé y se eligen al azar |
| Casi todo está pensado en **inglés** | Hecha en español desde el principio: hitos, edades («3 meses y 5 días») y textos |

## Qué hace

- **Álbum**: recuerdos con fotos, texto y autor, agrupados por capítulos (Mes 1, Mes 2…, Primer cumpleaños), con buscador.
- **Hitos**: 21 hitos predefinidos (primera sonrisa, primer diente, primeros pasos…) más los que quieras añadir.
- **Crecimiento**: peso, altura y perímetro de la cabeza, con gráficas.
- **Libro**: el álbum en PDF (A4), generado en el propio navegador y listo para guardar o imprimir.
- **Copias**: exportar e importar un único archivo con todo, incluidas las fotos. Se puede restaurar o combinar.
- **PWA**: se instala en iPhone y Android desde el navegador y funciona sin conexión.

## Desarrollo

```bash
npm install
npm run dev      # servidor de desarrollo
npm test         # tests
npm run build    # compilación de producción en dist/
```

Stack: React + TypeScript + Vite. Los datos se guardan en IndexedDB y no hay backend.

## Próximos pasos posibles

- Compartir en tiempo real con la familia (por ejemplo, un enlace privado de solo lectura para los abuelos).
- Recordatorio mensual para hacer la copia de seguridad.
- Vídeos cortos y notas de voz.
- Plantillas de libro y portada personalizables.

## Publicación

Hay dos versiones generadas con el mismo código:

- **App instalable (GitHub Pages)**: `npm run build:pages` la genera en `docs/`. Los datos se guardan en el dispositivo (IndexedDB) y funciona sin conexión.
- **Artefacto de Claude**: `npm run build:artifact` genera un único `dist-artifact/index.html`. Dentro de Claude, la app guarda los datos en la base de datos del artefacto y las fotos como archivos del artefacto, de modo que el álbum se ve igual desde cualquier dispositivo. Usa las capacidades `db`, `assets` y `downloads` para descargar la copia y el PDF.

La app detecta sola en qué entorno está (`src/platform.ts`) y elige dónde guardar (`src/db.ts`).
