# Paradise Chapadmalal

Sitio de [paradisechapadmalal.com](https://paradisechapadmalal.com): tres cabañas en Chapadmalal con consultas por WhatsApp.

Hecho con el starter de shadcn para Astro con la base ui-sdk (`shadcn init -t astro -b ui-sdk`): Astro 7, React 19 para las islas interactivas, Tailwind CSS 4 y componentes de `@ui-sdk/react`. Es un sitio estático que se publica en Vercel.

## Comandos

Necesita Node 22.23.4 o superior y pnpm 11.

| Comando          | Qué hace                                      |
| :--------------- | :-------------------------------------------- |
| `pnpm install`   | Instala dependencias                          |
| `pnpm dev`       | Servidor local en `localhost:4321`            |
| `pnpm build`     | Genera el sitio en `dist/`                    |
| `pnpm preview`   | Sirve `dist/` localmente                      |
| `pnpm typecheck` | `astro check`                                 |
| `pnpm lint`      | ESLint                                        |
| `pnpm format`    | Prettier                                      |

`pnpm preview` no aplica las reglas de `vercel.json` (encabezados, negociación de markdown, 404 de la API).

## Dónde se edita cada cosa

- `src/data/site.ts`: contacto, servicios, opiniones, reels. La calificación de Google Maps tiene la fecha en que se consultó (`checkedOn`); actualizala junto con el número.
- `src/data/catalog.ts`: nombre, capacidad y descripción de cada cabaña. Se usa también en el navegador.
- `src/data/photos.ts`: fotos de cada cabaña, en orden (la primera es la portada) y con su texto alternativo.
- `src/components/`: secciones del sitio. `Gallery.tsx`, `InquiryForm.tsx` y `MobileNav.tsx` son islas de React con componentes de ui-sdk.
- `src/components/ui/`: componentes de shadcn (estilo `ui-sdk-nova`). Para agregar uno: `pnpm dlx shadcn@latest add <componente>`.

## Accesibilidad

- Idioma `es-AR`, enlace para saltar al contenido, un `h1` por página, regiones `header`, `nav`, `main` y `footer`.
- Menú móvil, galería y formulario con componentes de ui-sdk: foco visible, Escape cierra y devuelve el foco, navegación con teclado.
- Contraste AA, objetivos táctiles de 44 px en las acciones principales, `prefers-reduced-motion` respetado.
- Los reels de Instagram y el mapa sólo cargan contenido de terceros cuando hace falta.

Se verificó con axe-core (WCAG 2.2 AA + buenas prácticas) en todas las páginas a 375 y 1280 px, sin errores, y sin desborde horizontal a 320 px.

## Agentes

El sitio está preparado para agentes de IA y para los evaluadores [isitagentready.com](https://isitagentready.com) (Cloudflare) e [is-agentic.com](https://is-agentic.com) (Vercel).

| Recurso | Ruta |
| --- | --- |
| Índice para LLMs | `/llms.txt`, `/llms-full.txt` |
| Markdown de cada página | `Accept: text/markdown` o la ruta con `.md` (`/index.md`, `/cabanas.md`, `/cabanas/<slug>.md`) |
| API JSON de sólo lectura | `/api/cabanas.json`, `/api/cabanas/<slug>.json`, descrita en `/openapi.json` |
| API catalog (RFC 9727) | `/.well-known/api-catalog` |
| Agent Skills | `/.well-known/agent-skills/index.json` |
| AI catalog (ARD) | `/.well-known/ai-catalog.json` |
| robots.txt con Content Signals | `/robots.txt` |
| Sitemap | `/sitemap.xml` |
| Datos estructurados | JSON-LD `LodgingBusiness`, `Accommodation`, `BreadcrumbList` |

Todo se genera en el build a partir de `src/data/`, en `src/pages/` y `src/lib/content.ts`. Los encabezados `Link`, `Vary` y `Content-Type`, la negociación de markdown y los 404 se definen en `vercel.json` con `routes`, porque las reglas `rewrites` no pueden reemplazar un archivo estático existente.

### WebMCP

`src/agent/webmcp.ts` registra herramientas en `document.modelContext` en cada página:

- `list_cabins`, `get_cabin`, `get_contact_info`: datos de sólo lectura.
- `prepare_availability_inquiry`: arma el mensaje y el enlace de WhatsApp sin enviar nada.
- `navigate_to`: abre una página o sección.
- `snapshot`, `query`, `act`: el puente de ui-sdk, para leer y operar los componentes de la página.

El formulario de consulta además es una herramienta declarativa (`request_availability`). El agente lo completa y la persona lo envía. El botón "Enviar por WhatsApp" tiene `data-agent-confirm`, así que un agente no puede abrirlo sin que la persona confirme.

Para probarlo en Chrome, activá `chrome://flags/#enable-webmcp-testing` y abrí la consola: `await document.modelContext.getTools()`.
