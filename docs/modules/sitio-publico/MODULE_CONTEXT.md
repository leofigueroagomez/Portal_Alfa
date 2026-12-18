# Módulo: Sitio Público — SEO Técnico e Indexación

Cubre la salud técnica de indexación del sitio público `alfait.com.mx`: dominio
canónico, `robots.txt`, `sitemap.xml`, Open Graph, JSON-LD y redirecciones
heredadas. No cubre el contenido de las páginas (ver
[`../catalogo-marcas/MODULE_CONTEXT.md`](../catalogo-marcas/MODULE_CONTEXT.md) y
[`../portafolio/MODULE_CONTEXT.md`](../portafolio/MODULE_CONTEXT.md)).

## 1. Dominio canónico — regla dura

El sitio público **siempre** se declara bajo `alfait.com.mx`. La única fuente de
verdad es `lib/siteUrl.ts`, que exporta `SITE_URL`.

```
DEFAULT_SITE_URL   = https://www.alfait.com.mx
ALLOWED_SITE_HOSTS = alfait.com.mx, www.alfait.com.mx
```

`SITE_URL` lee `NEXT_PUBLIC_SITE_URL`, pero **valida el host contra la lista
blanca**. Si el valor configurado apunta a otro dominio:

- en producción y en previews de Vercel se ignora y se usa `DEFAULT_SITE_URL`;
- fuera de producción (`NODE_ENV !== "production"`) se respeta, para poder
  probar contra `http://localhost:3000`.

**Por qué existe esta validación (incidente 2026-09-02).** La variable
`NEXT_PUBLIC_SITE_URL` estaba configurada en producción como
`https://alfa-os.vercel.app` (el subdominio de despliegue de Vercel). Efecto
medido en vivo:

| Señal | Valor observado |
| --- | --- |
| `robots.txt` | `Sitemap: https://alfa-os.vercel.app/sitemap.xml` |
| `sitemap.xml` | todas las `<loc>` bajo `alfa-os.vercel.app` |
| `<link rel="canonical">` en `/servicios/iluminacion` | `https://alfa-os.vercel.app/servicios/iluminacion` |

Cada página le decía a Google "la copia auténtica de esto vive en otro dominio",
así que Search Console las clasificaba como *"Duplicada, Google eligió otra
página como canónica"* y ni `alfait.com.mx` ni `alfa-os.vercel.app` quedaban
indexados. El código dejó de depender de esa variable para no repetirlo.

### No confundir con `getAppBaseUrl()`

`lib/appUrl.ts` → `getAppBaseUrl()` resuelve la URL de la **aplicación interna**
(portal / ALFA OS) para enlaces en correos y firmas. Son conceptos distintos:

| | Fuente | Uso |
| --- | --- | --- |
| `SITE_URL` (`lib/siteUrl.ts`) | lista blanca, default `www.alfait.com.mx` | canonical, sitemap, robots, OG, JSON-LD |
| `getAppBaseUrl()` (`lib/appUrl.ts`) | `NEXT_PUBLIC_APP_URL` / `APP_URL` / `VERCEL_URL`, default `portal.alfait.com.mx` | enlaces internos en correos y notificaciones |

`lib/notifications.ts` todavía usa `NEXT_PUBLIC_SITE_URL` directamente para
armar enlaces internos — **pendiente de confirmar** si debería migrar a
`getAppBaseUrl()`; se dejó intacto porque no afecta señales de SEO.

## 2. NAP y datos locales (Fase 3)

`lib/localBusiness.ts` es la fuente unica de verdad del NAP (Name / Address /
Phone) y de la cobertura geografica. Google compara estos datos contra el Perfil
de Negocio y contra los directorios: **si no coinciden caracter por caracter, la
senal local se diluye**. Antes de cambiar cualquier valor aqui, cambiarlo
tambien en el Perfil de Negocio.

| Dato | Valor |
| --- | --- |
| Direccion | Franz Liszt 5160, Col. La Estancia, 45030 Zapopan, Jalisco |
| Telefono | +52 33 1857 4884 |
| Horario | 09:00 - 19:00 |

El CP 45030 lo confirmo Leo el 2026-09-02. Queda **un campo pendiente de
confirmar**, marcado como tal en el codigo:

- `openDays`: se asumio lunes a viernes. Si ALFA atiende sabados, corregir
  `NAP.openDays` **y** el texto visible "Lunes a viernes, 9:00 a 19:00" en
  `app/lutron-guadalajara/page.tsx` y en el footer de
  `components/PublicLandingClient.tsx`.

`formatAddressOneLine()` arma la direccion visible en pantalla, para que el NAP
que ve la persona y el que lee Google sean el mismo texto.

`buildLocalBusinessJsonLd()` arma el JSON-LD `LocalBusiness` y lo inserta el
componente `components/LocalBusinessJsonLd.tsx`. Todas las paginas comparten el
mismo `@id` (`${SITE_URL}/#localbusiness`) para que Google las entienda como un
solo negocio y no como negocios distintos por pagina.

Va solo en paginas publicas de marketing: home, las 5 de `/servicios/*` y la
landing de ciudad. **No usarlo** en portal, ALFA OS ni rutas administrativas.

### Landings de ciudad

- `app/lutron-guadalajara/page.tsx` ataca "Lutron Guadalajara" / "Lutron Zapopan".
  Ademas del `LocalBusiness` lleva JSON-LD `Service`, `BreadcrumbList` y `FAQPage`
  (este ultimo lo emite `FaqAccordion`). Esta enlazada desde el footer de la
  landing y desde `/servicios/iluminacion` para que no quede huerfana, y esta dada
  de alta en `app/sitemap.ts`.
- `app/unifi-guadalajara/page.tsx` ataca "UniFi Guadalajara" / "Ubiquiti Zapopan".
  Sigue el mismo esquema de JSON-LD (`LocalBusiness`, `Service`, `BreadcrumbList`
  y `FAQPage`), esta enlazada desde el footer de la landing y desde
  `/servicios/redes`, conecta con `/marcas/unifi` y esta dada de alta en
  `app/sitemap.ts`.
- `app/robots/page.tsx` (`/robots`) ataca "robots para empresas México", "robot mesero" y
  "robot de limpieza". Organiza por tarea (restaurantes y hoteles, limpieza, almacén,
  manufactura, exteriores, eventos) y enlaza a las fichas del catálogo. Los prospectos
  llegan con el interés "Robótica de servicio e industrial". No confundir con
  `app/robots.ts`, que genera `/robots.txt`.
- `app/hikvision-guadalajara/page.tsx` ataca "Hikvision Guadalajara" /
  "camaras Hikvision Zapopan". Sigue el mismo esquema de JSON-LD
  (`LocalBusiness`, `Service`, `BreadcrumbList` y `FAQPage`), esta enlazada
  desde el footer de la landing y desde `/servicios/cctv`, conecta con
  `/marcas/hikvision` y esta dada de alta en `app/sitemap.ts`.

### Titulos: usar `absolute`

El layout raiz define `title.template = "%s | ALFA"`. Ese template **no** aplica
a `app/page.tsx` (mismo segmento de ruta que el layout) pero **si** a todo
segmento hijo. Las 5 paginas de `/servicios/*` traian un titulo que ya incluia
la marca, asi que renderizaban `... | ALFA | ALFA`. Se corrigio pasando a
`title: { absolute: "..." }`. Cualquier pagina publica nueva bajo un segmento
hijo debe hacer lo mismo. Los titulos dinamicos del catalogo y el portafolio
pasan ademas por `lib/seoTitle.ts`, que deja la marca una sola vez.

### `/login`, `robots.txt` y `lastmod` (informe de Search Console 2026-11-09)

- `/login` lleva `noindex` en `app/login/layout.tsx` y **no** va en `app/robots.ts`:
  si se bloquea, Google no puede leer el `noindex` y puede indexar la URL igual.
- `app/sitemap.ts` solo declara `lastModified` cuando existe una fecha real (blog).
  No volver a usar `new Date()`: marca todo como modificado en cada build y Google
  deja de confiar en la senal.

## 3. Consumidores de `SITE_URL`

| Archivo | Señal que emite |
| --- | --- |
| `app/layout.tsx` | `metadataBase` (base de todos los canonical y OG relativos) |
| `app/robots.ts` | línea `Sitemap:` de `/robots.txt` |
| `app/sitemap.ts` | todas las `<loc>` de `/sitemap.xml` |
| `app/page.tsx` | JSON-LD `Organization` / `LocalBusiness` de la home |
| `app/blog/page.tsx`, `app/blog/[slug]/page.tsx` | canonical + JSON-LD de blog |
| `app/marcas/**` | canonical + JSON-LD `Brand` / `Product` |
| `app/portafolio/**` | canonical + JSON-LD de proyectos |
| `lib/blog.ts`, `lib/catalog.ts`, `lib/portfolio.ts` | default del parámetro `siteUrl` de los generadores JSON-LD |

Al agregar una página pública nueva, importar `SITE_URL` desde `@/lib/siteUrl`.
**Nunca** volver a leer `process.env.NEXT_PUBLIC_SITE_URL` directo en `app/`.

## 4. Redirecciones del sitio anterior

El sitio HTML estático previo dejó URLs que Google todavía conserva indexadas
bajo `http://` y que hoy responderían 404. Se redirigen con **301 explícito**
desde `legacyRedirects` en `next.config.ts`:

| Origen | Destino |
| --- | --- |
| `/domotica.html` | `/servicios/iluminacion` |
| `/camarasdeseguridad.html` | `/servicios/cctv` |
| `/cercaelectrica.html`, `/controldeacceso.html` | `/servicios/control-de-acceso` |
| `/audiovideo.html` | `/servicios/audio-video` |
| `/redes.html` | `/servicios/redes` |
| `/automatizacion.html` | `/servicios/iluminacion` |
| `/index.html`, `/nosotros.html`, `/contacto.html` | `/` |
| `/products/<slug>` de Sonos Move 2, Arc y Roam (tienda anterior) | `/marcas/sonos/<modelo>` (Roam va a Roam 2) |
| `/products/<slug>` de cables, `/collections/cables-de-interconexion` | `/servicios/audio-video` |
| `/collections/sonos` | `/marcas/sonos` |
| `/pages/contact` | `/` |

Las `/products/<slug>` se redirigen una por una porque `/products` es una ruta
interna de ALFA OS: un comodín rompería el módulo de productos. Los restos sin
equivalente (`/cart`, `/wpm`, `/b`, `/search/suggest`) se quedan en error a propósito.

Se usa `statusCode: 301` y no `permanent: true`, porque `permanent` emite **308**
y el trabajo de recuperación de indexación se apoya en 301.

El paso apex → `www` y `http` → `https` ya lo resuelve Vercel con 308; no se
duplica en el código.

## 5. Cómo verificar

```
npx tsc --noEmit
npm run build
```

Comprobaciones sobre el build (no requieren desplegar):

```
grep -i sitemap .next/server/app/robots.txt.body
grep -o "<loc>[^<]*</loc>" .next/server/app/sitemap.xml.body | head -3
grep -o 'rel="canonical" href="[^"]*"' .next/server/app/servicios/iluminacion.html
node -e "console.log(require('./.next/routes-manifest.json').redirects.filter(r=>r.source.endsWith('.html')))"
```

Prueba de regresión de la lista blanca — con la variable envenenada, el build
debe seguir emitiendo `www.alfait.com.mx`:

```
NEXT_PUBLIC_SITE_URL="https://alfa-os.vercel.app" npm run build
grep -rl "alfa-os.vercel.app" .next/server/app --include="*.html"   # sin resultados
```

En vivo, tras desplegar:

```
curl -s https://www.alfait.com.mx/robots.txt | grep -i sitemap
curl -s https://www.alfait.com.mx/servicios/iluminacion | grep -o '<link rel="canonical"[^>]*>'
curl -s -o /dev/null -w "%{http_code} -> %{redirect_url}\n" https://www.alfait.com.mx/domotica.html
```

## Analítica (GA4) solo en el sitio público

Desde el 2026-11-26 (PR 38) el sitio mide visitas con GA4 (`G-KTWNZVD8G6`, propiedad "ALFA AV" `223313825`), cargado por `components/AnalyticsScripts.tsx` desde el layout raíz.

- Ese layout también sirve a ALFA OS, al portal de clientes y al login. Para que sus títulos y rutas (clientes, folios, montos) no lleguen a Google ni a Meta, `lib/analyticsScope.ts` define una **lista blanca** de rutas públicas. Fuera de ella no se cargan GA4, GTM ni Meta Pixel, y al navegar a una ruta privada se pone `ga-disable-<ID>`.
- `send_page_view: false` en el config: las vistas las manda `AnalyticsScripts` solo en rutas públicas. En el flujo de GA4 está apagada la medición mejorada de "cambios de historial del navegador"; no la reactives.
- Una ruta pública nueva no se mide hasta agregarla a `lib/analyticsScope.ts`.
- Variable en Vercel: `NEXT_PUBLIC_GA_MEASUREMENT_ID` (Preview y Producción). Al ser `NEXT_PUBLIC_`, cambiarla requiere un despliegue nuevo.
- Verificación: `curl -s https://www.alfait.com.mx/ | grep -o 'gtag/js?id=G-[A-Z0-9]*'` debe devolver el ID; en `/login` no debe aparecer.

## Prospectos del sitio: aviso por correo

Desde el 2026-12-16 el portal ya no está en línea, así que la tabla `leads`
deja de tener quien la revise. Cada prospecto manda un correo con
`notifyNewLead()` (`lib/leadNotification.ts`, vía Resend):

| Origen | Ruta | Cuándo avisa |
| --- | --- | --- |
| Formulario de diagnóstico y modales de cotización (marcas, portafolio) | `POST /api/leads` | Siempre. |
| Simulador de audio | `POST /api/simulador-audio/verificar` | La primera vez que el visitante verifica su correo. |
| Simulador de audio | `POST /api/simulador-audio/propuesta` | Cada vez que pide propuesta, con el resumen de su diseño. |

- Destinatarios: `LEAD_NOTIFY_TO` (lista separada por comas); si no existe,
  `VIGIA_BRIEF_TO`; si no, `leo@alfait.com.mx`. Remitente: `EMAIL_FROM`.
- El correo trae un botón "Responder por WhatsApp" al número del prospecto.
- `/api/leads` responde éxito solo si el prospecto quedó en la base **o** salió
  el correo. Si fallan los dos responde 503 y pide escribir por WhatsApp: el
  visitante nunca ve "enviado" por un prospecto perdido.
- `leads_customer_type_check` no acepta `arquitecto_interiorista`: la API lo
  guarda como `residencial` y deja el tipo real en el mensaje y en
  `raw_payload`. Un interés fuera de la lista ya no se rechaza (los modales de
  marcas y portafolio mandan textos propios y antes recibían 400): se guarda en
  el mensaje.

## 6. Pendiente (fuera del código)

Requiere acceso de Leo, no se puede hacer desde el repo:

- Limpiar/eliminar `NEXT_PUBLIC_SITE_URL` en el proyecto de Vercel de producción
  (el código ya la ignora, pero deja la configuración coherente). **Ojo:** si se
  cambia su valor, también cambian los enlaces que arma `lib/notifications.ts`.
- Confirmar en Vercel → Settings → Domains que `alfait.com.mx` es dominio de
  producción del proyecto, no solo apuntado por DNS.
- Alta y verificación de la propiedad de dominio en Google Search Console
  (TXT en DNS cubre `http`, `https`, `www` y no-`www` a la vez).
- Reenviar `sitemap.xml` y solicitar indexación manual de las páginas clave.
