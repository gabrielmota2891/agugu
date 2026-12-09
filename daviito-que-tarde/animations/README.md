# animations/

Presets de animación reutilizables documentados como datos. El código vive en `src/`:

| Preset | Dónde | Qué hace |
| --- | --- | --- |
| Cámara 2.5D multiplano | `src/components/Camera.tsx` | `Scene3D` + `Layer depth`: paneo, zoom, rotación, cámara en mano, temblor de impacto y profundidad de campo (blur por distancia al plano de foco → *rack focus*). |
| Capas de imagen | `src/components/ImageScene.tsx` | `PlatePlane`, `PlateImg` (transformaciones rígidas: respiración, balanceo), `PlateSvg` (efectos en coordenadas de la imagen). |
| Deformación por malla | `MeshWarp` en `ImageScene.tsx` | Rejilla de triángulos con transformaciones afines en Canvas. Solo para tela/follaje/palmeras: nunca caras ni manos. |
| Partículas | `Particles` en `src/components/FX.tsx` | pétalos, hojas, polvo, brasas, chispas (deterministas). |
| Iluminación | `Rays`, glows `softGlow` en `FX.tsx` | rayos de luz, halos, destellos con mezcla *screen*. |
| Corazón agrietado | `I02_AmorRoto.tsx` | grietas que crecen + fragmentos luminosos. |
| Transiciones | `src/components/Transition.tsx` | `slash`, `heart-iris`, `glitch-flash`, `panel-slide`, `light-burst`. |
| Kinetic typography | `src/components/KineticLyrics.tsx` | `stamp`, `rise` (máscara), `pop`, `slide`; rojo para frases destacadas; rebote en cada golpe de bombo. |
| Acabado | `Finish` en `FX.tsx` | trama de cómic (halftone), grano de película, viñeta. |
