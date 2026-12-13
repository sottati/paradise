# Recorrido 3D de Paradise Chapadmalal

La portada en `/` abre con las tres cabañas. Se puede seleccionar una casa o su nombre, arrastrar para girar y usar la rueda o dos dedos para acercarse. El fogonero y la pérgola abren la ficha del complejo. Desde el teclado, Tab recorre los controles, las flechas mueven la cámara, + y − cambian el zoom, Inicio restablece la vista y Escape cierra la foto o la ficha.

Las fotos de las fichas son las originales del sitio. La vista general es una ilustración con distancias aproximadas. El croquis sitúa el portón a la derecha, visto desde la calle. A la izquierda, la pérgola y el fogonero comparten un rincón del [jardín de Casa Paradise](https://www.instagram.com/reel/CzYaTLPrh3e/). La casa cruza el centro del terreno. Al fondo, ubicamos Rincón de costado a la izquierda y Del Mar de frente a la derecha a partir del [recorrido por el jardín de las cabañas](https://www.instagram.com/reel/DDe7CMVR5dP/) y las fotos de sus fachadas. El horizonte evoca la costa de Chapadmalal. Para llegar, el enlace de [Google Maps](https://www.google.com/maps/dir/?api=1&destination=-38.1759253%2C-57.6533759) usa las coordenadas del mapa original.

## Desarrollo

```sh
pnpm install --frozen-lockfile
pnpm dev
```

La portada se genera con Astro. El navegador muestra una captura del modelo mientras se carga Three.js. Si falta WebGL 2 o se pierde el contexto, la captura conserva las zonas clicables, el cambio de iluminación y las galerías. Sin JavaScript, los nombres enlazan a las fichas de `/cabanas/`.

Las rutas `/#casa-paradise`, `/#del-mar`, `/#rincon`, `/#complejo`, `/#ubicacion` y `/#opiniones` abren directamente cada ficha.

| Cambio | Archivo |
| --- | --- |
| Nombres, capacidad, descripción, orden y textos alternativos de las fotos | [cabanas.ts](../src/data/cabanas.ts) |
| WhatsApp, Instagram, indicaciones y mapa | [contacto.ts](../src/data/contacto.ts) |
| Reseñas publicadas en el sitio | [opiniones.ts](../src/data/opiniones.ts) |
| Posiciones, orientación y dimensiones de las casas | [plan.ts](../src/scene/plan.ts) |
| Geometría y vegetación | [cabins.ts](../src/scene/cabins.ts), [garden.ts](../src/scene/garden.ts), [planting.ts](../src/scene/planting.ts) |
| Encuadre y selección de edificios | [camera.ts](../src/scene/camera.ts) y [markers.ts](../src/scene/markers.ts) |
| Interfaz | [Componentes](../src/components/explore/) y [estilos](../src/styles/explore/) |

## Imágenes de la portada

Los dos panoramas del horizonte se generaron con la herramienta integrada de generación de imágenes de OpenAI. Se guardaron en WebP. Las casas, los árboles y los objetos del jardín se construyen en Three.js.

Indicaciones de arte para reproducir los fondos en el mismo encuadre de 3:1.

- [coast.webp](../public/scene/coast.webp) · Very wide panoramic 3:1 background vista for a miniature 3D travel diorama of Chapadmalal on the Argentine Atlantic coast. Warm summer golden hour with sunlight from the left, pastel blue and cream sky, parallel Atlantic waves with white foam, one tiny sailboat, golden dunes and coastal pines. Keep the horizon level. No buildings, people or text.
- [dusk.webp](../public/scene/dusk.webp) · Use the daylight panorama as reference. Change only the lighting to deep blue hour after sunset. Keep the exact scene, framing, shoreline and horizon. Indigo, lavender and pink sky, sparse stars, dark teal water and cool shadowed dunes. No moon, sun disk, people or text.

Si cambia el modelo o el encuadre inicial, regenerá los archivos `public/scene/garden*.webp` desde la versión compilada. El [script](../scripts/render-garden.mjs) captura la cámara real de día y de noche en los cinco tamaños de [posters.json](../src/scene/posters.json). Volvé a compilar para incluir las imágenes nuevas en `dist/`.

```sh
pnpm exec playwright install chromium --only-shell
pnpm build
pnpm posters
pnpm build
```

## Verificación

`pnpm check` revisa los tipos de Astro y TypeScript. `pnpm test` compila el sitio y ejecuta [las pruebas de Playwright](../tests/landing.spec.ts) con Chromium. Las pruebas cubren los accesos por casa, la galería, la navegación con teclado y gestos, el historial, la carga del mapa y las alternativas sin WebGL y sin JavaScript.
