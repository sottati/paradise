# AGENTS.md

- Sitio estático de Astro 7 con islas de React. Gestor de paquetes: pnpm.
- Antes de usar ui-sdk, seguí la skill `ui-sdk` si está instalada y leé `node_modules/@ui-sdk/react/docs/llms.txt`. Para un componente nuevo, buscá por encabezado en `node_modules/@ui-sdk/react/docs/core.md` y leé `rendering.md` al lado.
- Los datos del negocio están en `src/data/`. No inventes datos del alojamiento (camas, precios, horarios, mascotas): si no están ahí, no van en el sitio.
- `src/data/photos.ts` importa imágenes: no lo uses desde código que corre en el navegador.
- Si cambiás herramientas WebMCP, datos o rutas, revisá también `src/lib/content.ts` (markdown, llms.txt, skill) y `vercel.json`.
- Antes de commitear: `pnpm typecheck && pnpm lint && pnpm build`.
