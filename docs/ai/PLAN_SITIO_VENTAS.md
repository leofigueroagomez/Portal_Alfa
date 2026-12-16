# Plan: el sitio público como máquina de ventas

Auditoría del 2026-12-16 sobre `www.alfait.com.mx` (código de `main` en `c134223` y sitio en vivo). **Es una propuesta: nada de esto está implementado.** Leo decide qué entra y en qué orden.

Contexto: el portal ALFA OS sale de internet y se trabaja solo en local. En línea quedan el sitio, `/api/leads` y `/api/simulador-audio/*`, con Supabase arriba para esos formularios.

## 0. Resumen en cinco líneas

1. **El sitio no está generando prospectos que alguien vea.** En toda la historia de la tabla `leads` hay 3 registros: 1 del formulario web (2026-06-01), 1 de WhatsApp capturado a mano y 1 del simulador (2026-11-24). El simulador tiene 1 acceso verificado.
2. **Cuando el portal se apague, los prospectos del formulario y del simulador caerán en una tabla que nadie revisa.** Hoy no hay aviso por correo, WhatsApp ni nada: el único lugar donde se veían era `/leads` del portal.
3. **Casi todo el contacto real va por WhatsApp**, y eso no deja registro en la base (solo un evento de analítica, si está configurado).
4. **Falta prueba social**: ningún testimonio, ninguna reseña, 2 casos en el portafolio, ningún número (proyectos, años, metros, clientes).
5. **La portada vende ALFA OS** (seguimiento en línea, botón "Portal", "Acceso Portal") justo cuando el portal deja de estar en línea.

La velocidad no es el problema: la portada carga en ~1 s en el navegador (TTFB 0.4 s, 459 KB en total, LCP es el titular de texto) y PageSpeed móvil dio 94/100 el 2026-11-26.

## 1. Diagnóstico por página

Leyenda: ✅ bien · ⚠️ mejorable · ❌ falta o roto.

### Portada `/`

| Aspecto | Estado | Detalle |
|---|---|---|
| Propuesta de valor | ⚠️ | "Ingeniería e integración tecnológica para proyectos que no admiten concesiones." Habla de ALFA, no del resultado para el cliente. No dice Guadalajara arriba del pliegue. El subtítulo cierra con "seguimiento transparente en ALFA OS". |
| Foto real | ❌ | El hero es degradado y texto; no hay una sola foto de un proyecto terminado arriba del pliegue. Va contra el principio 4 del Design System ("fotografía real"). |
| Llamados a la acción | ⚠️ | "Solicita un diagnóstico" (ancla al formulario) y "WhatsApp Directo", más un botón flotante de WhatsApp (el único del sitio, y no dispara evento: `PublicLandingClient.tsx:1566`). El menú tiene 8 entradas y **el botón destacado en vino es "Portal" → `/login`** (l.509); ninguna dice "Cotizar" o "Contacto". |
| Formulario | ⚠️ | 9 campos, 6 obligatorios (nombre, teléfono, interés, tamaño del proyecto en pesos, plazo y "qué te gustaría lograr"), más Turnstile, y el botón queda inactivo hasta que pasa la verificación. Pedir presupuesto en el primer contacto frena al cliente premium. Es el único formulario de diagnóstico del sitio: los botones "Solicitar diagnóstico" de servicios, Lutron, arquitectos y portafolio mandan a `/#diagnostico` en la portada (`components/PublicLandingClient.tsx:1145-1314`). |
| Prueba social | ❌ | Logos de marcas sí; testimonios, reseñas de Google, número de proyectos o años, no. El portafolio muestra un solo caso. |
| ALFA OS | ❌ | Bloque completo "Nunca tendrás que preguntar: ¿Cómo va mi proyecto?" con un tablero de ejemplo, tarjeta "Plataforma propietaria" y "Soporte y póliza ALFA OS" en el formulario. Con el portal fuera de línea es una promesa que el cliente no puede ver. |
| SEO local | ✅ | Título con servicios, NAP completo en el pie, JSON-LD `LocalBusiness`, texto "Atendemos Guadalajara, Zapopan…". |

### Servicios `/servicios/{iluminacion,audio-video,redes,cctv,control-de-acceso}`

| Aspecto | Estado | Detalle |
|---|---|---|
| Propuesta de valor | ✅ | Titulares orientados a la experiencia ("Audio y video diseñado para disfrutarse."). |
| Títulos SEO | ⚠️ | Sin "Guadalajara" (p. ej. "Audio y Video Profesional \| ALFA High End Services"). **Ya lo resuelve el PR 42** (abierto, sin merge): no duplicar. |
| Llamados a la acción | ⚠️ | "Solicitar diagnóstico" lleva a la portada (`/#diagnostico`): el visitante sale de la página que estaba leyendo. WhatsApp prellenado por servicio (`WhatsAppLeadButton`, con evento). Sin botón flotante. Botón "Portal" en el header de 4 de las 5. |
| Prueba social | ❌ | Ninguna página de servicio enlaza a un caso del portafolio del mismo sistema ni trae testimonio. |
| JSON-LD | ✅ | `LocalBusiness` + `ProfessionalService` + `FAQPage`. |
| Fotos | ⚠️ | Reales, pero repetidas o fuera de tema: CCTV reutiliza la foto de iluminación (`residencia-premium.jpeg`) y control de acceso usa la de un estudio de audio (`estudio-hifi.jpeg`). Audio y video no menciona Guadalajara ni una vez. |

### Lutron Guadalajara `/lutron-guadalajara`

La mejor página del sitio para SEO local: H1 con la ciudad, título "Instalación de Sistemas Lutron en Guadalajara y Zapopan", JSON-LD completo (`LocalBusiness`, `Service`, `BreadcrumbList`, `FAQPage`). Le faltan fotos de proyectos Lutron propios (3 imágenes) y un caso concreto. **Es el modelo a replicar** para los demás sistemas (ver plan, P2-3).

### Marcas `/marcas`, `/marcas/[marca]`, `/marcas/[marca]/[modelo]`

- Sin precios, como dicta la regla. ✅
- Cada ficha tiene "Solicitar Cotización Oficial" (modal: nombre y teléfono, a `/api/leads`) y WhatsApp prellenado con el modelo: bien para intención alta. Ninguno de los dos dispara evento de analítica. `/marcas/sonos` tiene 33 enlaces de WhatsApp.
- Es lo que más tráfico trae hoy (búsquedas de modelos de cámara), pero quien busca un modelo suelto suele buscar precio para comprarlo, no un proyecto. Tráfico de bajo valor para ALFA; conviene que cada ficha lleve al visitante hacia el servicio ("¿Lo quieres instalado? Diagnóstico en sitio"), no solo a cotizar la pieza.
- `/marcas/sonos` es la página más pesada (220 KB de HTML, 0.8 s de respuesta); vigilar.

### Blog `/blog`, `/blog/[slug]`

- Artículos con `TechArticle`, `BreadcrumbList` y `FAQPage`. ✅
- Cierre con "Pedir Cotización" a WhatsApp prellenado y enlaces al simulador. ✅
- Hay 4 artículos en `lib/blogData.ts` (la guía SEO del 2026-11-26 habla de 9; hoy son 4). Autor visible: Ing. Leonardo Figueroa. Ningún llamado a la acción del blog dispara evento de analítica.
- Temas de producto (Sonos Arc Ultra, RadioRA 3, lockers Hikvision); falta contenido de decisión local ("cuánto cuesta automatizar una casa en Guadalajara" sin precios: qué define el costo, rangos de alcance, tiempos).

### Portafolio `/portafolio`

- **2 casos** (`salon-de-audio-vm`, `casa-er`), estáticos en `lib/portfolioData.ts`. Es la mayor debilidad comercial: el cliente de alto nivel compra por referencias.
- Cada caso tiene modal de cotización (nombre y teléfono, a `/api/leads`). ✅ Pero el WhatsApp prellenado dice "solución de audio" también en Casa ER.
- Peso: videos de 9.9 MB, 7.4 MB y 3.1 MB y una foto de 1.5 MB; revisar que no se descarguen al abrir la página.
- Sin JSON-LD en el índice.

### Arquitectos `/arquitectos`

Buena propuesta ("Tu visión arquitectónica intacta…") y FAQ. Sin formulario propio: solo 2 enlaces de WhatsApp. Para un despacho, una "carpeta técnica descargable" o "agenda una revisión de planos" convierte mejor que un WhatsApp frío.

### Simulador de audio `/simulador-audio`

- Producto diferenciador y bien hecho, pero **la puerta es muy alta**: antes de ver nada pide nombre, correo, teléfono, aviso de privacidad y luego un código por correo. Resultado: 1 acceso verificado en ~3 semanas.
- No tiene ningún enlace de WhatsApp en la página.
- Al terminar, "Solicitar propuesta" guarda el diseño y actualiza el prospecto en `leads`… sin avisar a nadie.

### Páginas del portal enlazadas desde el sitio

`/login` aparece en **19 lugares** de páginas públicas (header de casi todas, menú móvil y pie de la portada, simulador). `/alfa-os` aparece en el menú, tarjetas y JSON-LD de la portada, en los pies de servicios y blog, y en `app/sitemap.ts:60-64`. El modal de producto promete "ALFA OS Cloud". La otra sesión decide qué pasa con esas rutas; el sitio debe dejar de enlazarlas (ver P0-3).

Cada página tiene su propio header y pie (no hay layout de marketing compartido): cualquier cambio de menú hoy se repite en ~15 archivos. Conviene extraer un header y un pie públicos como primer paso de P0-3.

## 2. Embudo actual de contacto

```
Visitante
 ├─ WhatsApp (botón flotante, hero, fichas, blog)  → chat al 33 1857 4884
 │     · no deja registro en la base; solo evento click_whatsapp a GTM/GA4/Meta si las variables están puestas
 ├─ Formulario de la portada → POST /api/leads
 │     · honeypot + límite 5/min por IP + Turnstile
 │     · INSERT en public.leads (source "Landing Web", status "nuevo")
 │     · si la base falla responde {ok:true, stored:false}: el visitante ve "enviado" y el prospecto se pierde sin alerta
 │     · NO manda correo ni WhatsApp a nadie
 ├─ Modales de cotización (fichas /marcas, casos /portafolio) → POST /api/leads, mismo camino que el formulario
 │     · sin evento generate_lead (solo el formulario de la portada lo dispara)
 └─ Simulador de audio
       · /registro: nombre, correo, teléfono → código por correo (Resend)
       · /verificar: crea el prospecto en leads (source "Simulador de Audio")
       · /propuesta: guarda el diseño en simulator_designs y reescribe el mensaje del prospecto
       · NO avisa a ALFA en ningún paso
```

Hasta hoy los prospectos se veían en `/leads` del portal (y El Vigía los enriquecía). **Con el portal fuera de línea, el formulario y el simulador quedan sin dueño.** Por eso el primer punto del plan es el aviso.

## 3. Plan priorizado

Impacto: lo que se espera mover. Esfuerzo: S (horas), M (1–2 días), L (semana o más). Todo va por rama y PR, sin tocar `proxy.ts`, `vercel.json` ni rutas del portal.

### P0 — Que ningún prospecto se pierda (antes o junto con el apagado)

> **Estado 2026-12-16:** P0-1, P0-2 y P0-3 implementados en la rama `claude/happy-noether-a3326f` (PR pendiente de merge). Hallazgo al implementar: los modales de cotización de `/marcas` y `/portafolio` recibían 400 siempre (interés fuera de la lista) y el tipo "Despacho de arquitectura" fallaba en la base por `leads_customer_type_check`; ambos corregidos. P0-4 queda en manos de Leo (GA4).

| # | Cambio | Impacto | Esfuerzo |
|---|---|---|---|
| P0-1 | **Aviso inmediato de cada prospecto** desde `/api/leads` y `/api/simulador-audio/verificar` y `/propuesta`: correo a Leo con Resend (ya está configurado para el simulador), con nombre, teléfono, interés, mensaje, página de origen y un botón "Responder por WhatsApp" con el número del prospecto. Opcional después: WhatsApp a Leo. | Sin esto, cualquier mejora de conversión se desperdicia. | S |
| P0-2 | **No mentir al visitante si falla la base**: si el INSERT falla, mandar el correo igual (el correo pasa a ser el respaldo) y solo responder éxito si al menos uno de los dos salió. | Cero prospectos perdidos en silencio. | S |
| P0-3 | **Quitar el portal del sitio**: sacar "Portal", "Portal de Clientes", "Acceso Portal" y "ALFA OS" del menú y pie; reescribir el bloque ALFA OS de la portada como "Así trabajamos: bitácora fotográfica, avances semanales y documentación de entrega" (sin prometer acceso en línea); quitar "Soporte y póliza ALFA OS" del formulario. Decidir con la otra sesión si `/alfa-os` se queda como página de marketing o redirige a la portada, y sacarla del sitemap si se va. | Evita enlaces rotos y promesas que no se cumplen. | S |
| P0-4 | **Revisar en producción las variables de analítica** (`NEXT_PUBLIC_GTM_ID`, GA4, Pixel, Google Ads y la etiqueta de conversión de `generate_lead`) y marcar `generate_lead` y `click_whatsapp` como conversiones en GA4. | Saber qué página y qué campaña traen contactos. | S (lo hace Leo en GA4) |

### P1 — Convertir mejor lo que ya llega (2–3 semanas)

| # | Cambio | Impacto | Esfuerzo |
|---|---|---|---|
| P1-1 | **Hero con foto real y propuesta en términos del cliente**: una foto grande de un proyecto propio terminado (sala con Lutron + audio), titular tipo "Iluminación, audio y redes que simplemente funcionan. Residencias y empresas en Guadalajara." y dos botones: "Agenda un diagnóstico" y "WhatsApp". | Primer impacto alineado al Design System; dice ciudad y resultado. | M (necesita fotos de Leo) |
| P1-2 | **Formulario corto**: nombre, WhatsApp, qué quieres resolver (una lista corta) y mensaje opcional. Tamaño y plazo pasan a un segundo paso opcional después de enviar. Turnstile en modo invisible para que el botón no aparezca bloqueado. | Menos abandono; típico +20–50 % en envíos al pasar de 7 a 3–4 campos. | S |
| P1-3 | **Bloque de prueba social** reutilizable en portada, servicios y Lutron: 3 testimonios reales (nombre y tipo de proyecto, con permiso), calificación del Perfil de Negocio de Google, y cifras reales (años, proyectos entregados). **Leo tiene que darlas; no se inventa nada.** | El cliente de alto nivel decide por referencias. | M |
| P1-4 | **Menú más corto con un botón "Cotizar" fijo**: Sistemas · Portafolio · Marcas · Arquitectos · Blog · [Cotizar]. | Llamado a la acción visible en cada página. | S |
| P1-5 | **Bajar la puerta del simulador**: dejar usar el simulador sin registro y pedir los datos solo para "Recibir mi propuesta" o "Guardar / descargar el plano". Mantener Turnstile y verificación de correo en ese paso. Agregar WhatsApp en la página. | El simulador pasa de muro a imán; hoy 1 acceso verificado. | M |
| P1-6 | **Medir todos los contactos**: `generate_lead` en los modales de marcas y portafolio y en la propuesta del simulador; `click_whatsapp` (con página de origen) en el botón flotante, marcas, portafolio y blog. El número ya es el mismo en todo el sitio (33 1857 4884); centralizarlo en `lib/localBusiness.ts`. | Leo sabe de dónde viene cada chat y cada formulario. | S |
| P1-7 | **Botón flotante de WhatsApp en todas las páginas públicas** (hoy solo en la portada) y formulario corto en la propia página de servicio, en vez de mandar a `/#diagnostico`. | Menos clics y no se pierde el contexto de la página. | S |
| P1-8 | **Fotos correctas por servicio**: CCTV y control de acceso con fotos propias de cámaras y accesos instalados. | Coherencia y confianza; Design System. | S (fotos de Leo) |

### P2 — Atraer más tráfico que compra (1–2 meses)

| # | Cambio | Impacto | Esfuerzo |
|---|---|---|---|
| P2-1 | **Portafolio de 2 a 8–10 casos**: uno por sistema y por tipo de cliente (residencia, corporativo, comercial), con fotos reales, reto, solución y equipos. Enlazar cada caso desde su página de servicio. | La prueba más fuerte para el cliente premium; también contenido único para Google. | L (fotos y datos de Leo) |
| P2-2 | **Perfil de Negocio de Google**: categorías, servicios, fotos de proyectos y pedir reseña a cada cliente entregado (enlace directo). Es la fase 4 de la guía SEO. | Aparecer en el mapa para "automatización Guadalajara", "instalación de cámaras Zapopan". | M (continuo) |
| P2-3 | **Landings locales por sistema** con el patrón de `/lutron-guadalajara`: "Audio residencial en Guadalajara (Sonos, KEF, B&W)", "Cámaras de seguridad en Zapopan", "WiFi para residencias en Guadalajara". Contenido propio, no plantillas en masa. | Presencia en búsquedas de servicio, hoy casi nula. | M c/u |
| P2-4 | **Artículos de decisión** (sin precios): "Qué define el costo de automatizar una casa", "Cuántos puntos de WiFi necesita una casa de 400 m²", "Lutron Caséta vs RadioRA 3", "Cómo elegir cámaras para un fraccionamiento". Cada uno cierra con diagnóstico o simulador. | Tráfico con intención de compra, no de comparar precios de piezas. | M c/u |
| P2-5 | **Fichas de `/marcas` hacia el servicio**: en cada ficha, bloque "¿Lo quieres instalado y configurado? Diagnóstico en sitio en Guadalajara" y enlace al servicio y caso correspondientes. | Convierte el tráfico de modelos sueltos que ya existe. | S |
| P2-6 | **Arquitectos**: formulario "Revisemos tus planos" (subir PDF opcional) y una carpeta técnica descargable a cambio de correo. | Canal B2B recurrente: cada despacho trae varios proyectos. | M |

### P3 — Medir y ajustar (continuo)

- Reporte semanal (guía SEO, fase 1): clics y posiciones por página de servicio, envíos de formulario, clics a WhatsApp, accesos al simulador.
- PageSpeed por API con la llave del proyecto `alfa-seo-agent` (la cuota anónima se agotó durante esta auditoría): portada, 5 servicios, Lutron, una ficha de marca y un artículo.
- Revisar cada mes qué páginas traen chats y reforzar esas.

## 4. Lo que necesito de Leo para avanzar

1. Aprobar o recortar el plan (sugerido: P0 completo ya; P1-1 a P1-4 enseguida).
2. Correo donde quieres recibir los avisos de prospecto (P0-1).
3. Para P1 y P2: 6–10 fotos de proyectos terminados con permiso, 3 testimonios con permiso, años en el mercado y número de proyectos entregados.
4. Decidir el destino de `/alfa-os` y `/login` con la sesión que apaga el portal.
5. Confirmar si atiendes sábados (pendiente desde septiembre en `lib/localBusiness.ts`).

## 5. Qué no se duplica

- **PR 42** (abierto): "Guadalajara" en los títulos de las 5 páginas de servicio. Este plan no toca esos títulos; conviene revisarlo y mergearlo.
- **PR 34 y 35** (borradores): mejoras del simulador; P1-5 se coordina con ellos.
- Guía del agente SEO (`GUIA_SEO_GROKBOT.md`): P2-2 y P3 son sus fases 1 y 4.
