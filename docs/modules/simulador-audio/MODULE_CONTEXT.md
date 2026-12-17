# Simulador de Audio

Herramienta publica en `/simulador-audio` para que un prospecto calcule cuantas bocinas de plafon necesita su espacio y donde van. Es captacion de prospectos (inbound): quien no tiene sesion de ALFA deja sus datos y verifica su correo antes de usarla.

Estado: fase 1 en codigo (2026-11-23). La migracion `sql/20261123_simulador_audio.sql` se aplico en produccion el 2026-11-23 y `SIMULADOR_ACCESS_SECRET` existe en Vercel (solo Production). Pendiente de probar el registro de punta a punta ya desplegado.

## Rutas

| Ruta | Que hace |
| --- | --- |
| `app/simulador-audio/page.tsx` | Pagina publica. Decide en el servidor si muestra el simulador o el registro. |
| `app/simulador-audio/AccessGate.tsx` | Formulario de registro, reingreso y captura del codigo. |
| `app/simulador-audio/SimulatorExperience.tsx` | Recorrido completo: primero el asistente, despues el simulador. Guarda las respuestas mientras la pagina esta abierta. |
| `app/simulador-audio/Assistant.tsx` | Asistente de entrada: preguntas por espacio, solucion inicial y solicitud de propuesta sin pasar por el simulador. |
| `app/simulador-audio/Simulator.tsx` | Simulador (modo medidas y modo plano), lista de equipos y solicitud de propuesta. |
| `app/simulador-audio/PlanCanvas.tsx` | Vista de planta en SVG: areas, huella de cobertura, arrastre de bocinas, escala y dibujo. |
| `app/simulador-audio/planFile.ts` | Carga del plano (PDF con `pdfjs-dist`, JPG, PNG) dentro del navegador. |
| `POST /api/simulador-audio/registro` | Alta o reingreso: manda el codigo de 6 digitos por Resend. |
| `POST /api/simulador-audio/verificar` | Valida el codigo, crea el prospecto y entrega el pase (cookie). |
| `POST /api/simulador-audio/propuesta` | Guarda el diseño del visitante, las respuestas del asistente o las dos cosas, y lo deja en su prospecto. |

Logica en `lib/simuladorAudio/`: `assistant.ts` (preguntas y reglas del asistente), `soundbar.ts` (comprobacion de barra de sonido), `geometry.ts` (calculo), `speakers.ts` (catalogo), `design.ts` (modelo y validacion del diseño), `access.ts` (pase y codigos), `leads.ts` (prospecto), `email.ts` (correo). Pruebas en `tests/simuladorAudio.test.ts`.

## Como se llega desde el sitio publico

El simulador se anuncia como novedad (2026-11-23). Si se retira la etiqueta "Nuevo", hay que quitarla en estos lugares:

| Lugar | Archivo |
| --- | --- |
| Franja superior de la portada ("Nuevo · Simulador de Audio…") | `components/PublicLandingClient.tsx` |
| Menu "Sistemas & Soluciones" (escritorio y movil), con insignia "Nuevo" | `navSystems` en `components/PublicLandingClient.tsx` |
| Seccion "Nuevo · Simulador de Audio" de la portada, despues de "Audio premium" | `components/PublicLandingClient.tsx` |
| Pie de la portada, columna Soluciones | `components/PublicLandingClient.tsx` |
| Pagina de audio: boton del encabezado, seccion `#simulador`, pregunta frecuente y pie | `app/servicios/audio-video/page.tsx` |
| Entrada de blog `/blog/simulador-de-audio-cuantas-bocinas-necesita-tu-espacio` (destacada: es la primera de la lista) | `lib/blogData.ts` |

- Los clics de la portada mandan el evento `click_simulador_audio` con `placement` (`home_aviso`, `home_seccion`, `home_imagen`).
- Las capturas de pantalla viven en `public/simulador/capturas/` (`simulador-plano.jpg`, `asistente-solucion.jpg`, `simulador-volumen.jpg`). Se tomaron del simulador en local el 2026-11-23; si la interfaz cambia, hay que volver a tomarlas.
- La entrada de blog no muestra precios y dice que el simulador es "sin costo" y que el plano no se sube al servidor. Si alguna de las dos cosas cambia, corregir el articulo.
- Para que el blog admitiera un segundo articulo, la plantilla `app/blog/[slug]/page.tsx` dejo de traer textos fijos del articulo de lockers: ahora cada articulo define en `lib/blogData.ts` su tema (`topicName`), el recuadro de datos (`quickSpecsTitle`, `fullSpecsTitle`), sus llamadas a la accion (`midCta`, `sidebarCta`, `closingCta`; con `href` son liga interna, sin el abren WhatsApp) y el recuadro del destacado (`spotlight`).

## Acceso

1. **Con sesion de ALFA** (interno o portal cliente, perfil activo): entra directo. Ligas en el menu de ALFA OS (`components/AdminShell.tsx`) y en el portal cliente (`app/portal/page.tsx`). La sesion vive en el host donde se inicio, asi que la liga es relativa.
2. **Visitante**: nombre, correo, telefono y aceptacion del aviso de privacidad. Recibe un codigo de 6 digitos (vence en 15 minutos, 5 intentos). Al validarlo obtiene la cookie `alfa_sim_access` (httpOnly, 30 dias), firmada con HMAC-SHA256 y `SIMULADOR_ACCESS_SECRET`.
3. **Reingreso**: solo el correo; si ya esta verificado se le manda un codigo nuevo. La respuesta es la misma exista o no el correo.

### Por que los visitantes no son usuarios de Supabase Auth

`handle_new_user_profile()` y `ensure_current_user_profile()` dejan como interno `comercial` a cualquier usuario nuevo sin metadata de portal (ver `docs/ai/SECURITY_RULES.md`). Un alta publica sobre Auth daria acceso a ALFA OS. Por eso el visitante es una fila en `simulator_access` mas un pase firmado, sin cuenta. No cambiar esto sin corregir antes ese default.

El candado es de captacion, no de confidencialidad: el simulador corre en el navegador y no expone datos de negocio.

## Datos

- `simulator_access`: una fila por correo. Guarda el hash del codigo vigente, nunca el codigo.
- `simulator_designs`: lo enviado con "Solicitar propuesta". La columna `design` lleva el diseño del simulador en la raiz (validado por `sanitizeDesign`) y, si el visitante paso por el asistente, sus respuestas en `design.assistant` (validadas por `sanitizeAssistantSpaces`). Una solicitud hecha desde el asistente trae solo `design.assistant`, sin `rooms`. No hubo cambio de esquema: la columna ya era JSON.
- `leads`: al verificar el correo se crea el prospecto con `source = 'Simulador de Audio'`, `interest = 'Audio y video'` y el correo en `raw_payload.email` (la tabla no tiene columna de correo). `customer_type` entra como `residencial` y se corrige cuando el visitante pide propuesta. Quien no verifica no genera prospecto.
- Las tres rutas escriben con `service_role`. Las tablas nuevas tienen RLS activo, sin policies y sin grants para `anon`/`authenticated`.
- El plano no se sube a ningun servidor: se queda en el navegador. Pendiente de fase 2 si se quiere recibirlo (requiere bucket privado).

## Asistente de entrada

Antes del simulador, el visitante contesta unas preguntas por espacio y recibe una solucion inicial con los equipos que ALFA instala. Desde ahi puede pedir propuesta, agregar otro espacio o abrir el simulador, que arranca con lo recomendado. "Ir directo al simulador" se lo salta.

Las reglas son fijas, sin IA: viven en `recommendSpace` (`lib/simuladorAudio/assistant.ts`) para que la recomendacion sea predecible y nunca proponga algo que ALFA no vende. Sin precios.

**Preguntas, en orden.**

1. Que espacio es: sala o family, recamara, cocina o comedor, terraza o jardin, oficina o negocio.
2. Si hay television: no; si, que se oiga mejor; si, cine en casa. En terraza no se pregunta.
3. Solo con cine en casa: donde van las bocinas de atras (techo, muro o inalambricas).
4. Solo con television: las medidas del espacio (largo, ancho, distancia del sillon a la tele y tamaño de la tele). Se puede saltar con "No tengo las medidas". Ver "Comprobacion de barra".
5. Ambiente: las mismas tres llaves del simulador (`ambiental`, `uniforme`, `maxima`).
6. Etapa: en obra o remodelacion, o ya terminado. En terraza no se pregunta.

**Reglas de television. PROVISIONALES: las propuso Claude el 2026-11-23 y estan pendientes de que Leo las valide.**

| Caso | Se propone |
| --- | --- |
| Barra de sonido | Con medidas: la que salga de la comprobacion de barra. Sin medidas: Sonos Arc Ultra en sala y negocio; Sonos Beam en recamara y cocina. |
| Cine en casa | La barra mas subwoofer, siempre: Sonos Sub 4 con la Arc Ultra, Sonos Sub Mini con la Beam. |
| Traseras inalambricas | Par de Sonos Era 300 con la Arc Ultra; par de Sonos Era 100 con la Beam. |
| Traseras en techo | Par de KEF Ci160ER mas un Sonos Amp que las mueve. |
| Traseras en muro | Par de B&W AM-1 mas un Sonos Amp que las mueve. |
| Terraza | Nunca barra de sonido; solo musica. |

Si el espacio ya esta terminado y se piden traseras cableadas, la solucion avisa que hay que pasar cable por techo o muro.

El subwoofer y las traseras inalambricas acompañan a la barra elegida, no al tipo de espacio: una sala chica donde la Beam alcanza lleva Sub Mini y Era 100.

### Comprobacion de barra

`lib/simuladorAudio/soundbar.ts`. **PROVISIONAL: la propuso Claude el 2026-11-25 y esta pendiente de que Leo la valide.** Nacio de un caso real: sala de 9 × 5 m (45 m²) donde el cliente solo quiere oir mejor la tele y habia que demostrar si la Beam alcanza o hace falta la Arc Ultra. Antes el asistente daba Arc Ultra a toda "sala" sin preguntar medidas ni explicar por que.

La Beam se propone solo si cumple las tres comprobaciones; si falla una, va la Arc Ultra. El resultado se muestra en la tarjeta del espacio ("¿Por que esta barra?") con las medidas del visitante junto a lo que cubre la Beam, y viaja en el resumen del prospecto con las comprobaciones que fallaron.

| Comprobacion | La Beam cubre | Base |
| --- | --- | --- |
| Tamaño del espacio | hasta 23 m² | Reseñas que lo dan como recomendacion de Sonos. **Pendiente de confirmar en sonos.com** |
| Distancia del sillon a la tele | hasta 3.8 m | Criterio de ALFA, derivado de los 23 m² |
| Tamaño de la tele | hasta 65" | Sonos |

De donde salen los numeros:

- Beam para teles de hasta 65", y Arc Ultra para espacios de 32 m² o mas y teles de 50" o mas: leido en sonos.com el 2026-11-23 (citas abajo, en "Lo que publica Sonos").
- Beam hasta 23 m² (250 pies²): stuff.tv y What Hi-Fi lo dan como recomendacion de Sonos (Beam hasta 250 pies², Beam Ultra hasta 350, Arc Ultra mas de 350). No se pudo confirmar en sonos.com: el 2026-11-23 no se encontro ese dato en la pagina de la Beam, y el 2026-11-25 sonos.com no era accesible desde el entorno de trabajo. Por eso en pantalla la frase dice "esta pensada para" y no "Sonos recomienda", y la nota al pie habla de una guia de seleccion de ALFA.
- Distancia de 3.8 m: radio del medio circulo que tiene 23 m² de area (`√(2·23/π)`), porque la barra va contra un muro y suena hacia el frente. Es la misma idea con la que se saco el alcance de la Era 100 (ahi con su abanico de 240°; aqui con 180°). No es un dato de Sonos.
- Un espacio de 23 a 32 m² caeria en la Beam Ultra que reportan las reseñas, que ALFA no tiene en catalogo: ahi la comprobacion propone la Arc Ultra y la frase no dice que Sonos la recomiende para ese tamaño.

Como se compara:

- Todo a un decimal, igual que se muestra: 4.8 × 4.8 m (23.04 m²) se lee 23 m² y cumple; 3.83 m se lee 3.8 m y cumple. `sanitizeTvRoom` guarda los metros a un decimal y las pulgadas enteras.
- El sillon no puede estar mas lejos de la tele que la diagonal del espacio: el formulario lo avisa y el servidor rechaza esas medidas.
- Si va la Arc Ultra con una tele de menos de 50", se avisa que Sonos la recomienda desde 50" y que un asesor lo revisa.

Lo que la comprobacion **no** hace, a proposito:

- No calcula decibeles en el sillon. Sonos no publica el nivel maximo de sus barras. La unica medicion encontrada es de un tercero (RTINGS: 88.8 dB "SPL @ Max Volume" para la Beam Gen 2, sin poder confirmar a que distancia mide ni el dato de la Arc Ultra sola), y no alcanza para comparar las dos barras. Para tener esa cuenta hay que medirlas: ruido rosa a volumen maximo, sonometro en ponderacion C lenta a 1 m del centro de la barra, las dos en el mismo cuarto. Con ese numero el nivel en el sillon sale con la misma formula de `loudness.ts` (nivel a 1 m menos `20·log10(distancia)`).
- No dice hasta donde alcanza la Arc Ultra: en pantalla no se le pone ninguna comprobacion ni se promete que cubre cualquier espacio. Falta el criterio de ALFA para decir a partir de que distancia o tamaño una barra ya no es la solucion y conviene un sistema con bocinas.

Las medidas viajan en las respuestas como `tvRoom` (opcional, validado por `sanitizeTvRoom`). Si el espacio tambien lleva bocinas de musica, el simulador lo abre con ese largo y ancho; si el visitante los cambia ahi, la barra se vuelve a comprobar con las medidas nuevas. En el mensaje del prospecto, si el resumen es largo se recorta el resumen y no la nota del cliente.

**Lo que publica Sonos sobre estas combinaciones** (sonos.com y support.sonos.com, leido el 2026-11-23). Ninguna regla de la tabla contradice a Sonos; lo que sigue sin validar es que sean el criterio de ALFA.

- Barra: la Arc Ultra es para "Large living rooms and open floor plans", 32 m² o mas y televisiones de 50" o mas. La Beam (Gen 2) es "Powerful compact soundbar for TVs up to 65\""; el 2026-11-23 no se encontro en su pagina un tamaño de cuarto (ver "Comprobacion de barra" para los 23 m² que reportan las reseñas, pendientes de confirmar).
- Subwoofer: el Sub Mini es "ideal for a small or medium-sized room, and low to moderate volume levels" y Sonos lo recomienda con la Beam. El Sub 4 se anuncia con Arc Ultra, Arc o Beam. Los paquetes de Sonos son Beam con Sub Mini y Arc Ultra con Sub 4. El Sub Mini es compatible con la Arc Ultra, pero Sonos no lo recomienda con ella.
- Traseras inalambricas: tienen que ser dos bocinas del mismo modelo. Un par de Era 100 o de Era 300 funciona con la Arc Ultra y con la Beam (Gen 2). La Era 300 exige una barra con Dolby Atmos, asi que no sirve con la Beam de primera generacion.
- Traseras pasivas: "You can also use Amp to power in-wall, in-ceiling, or other passive speakers as surrounds", tanto en la Arc Ultra como en la Beam (Gen 2). Un solo Sonos Amp mueve el canal izquierdo y el derecho. En ese uso se apagan la salida de subwoofer y la entrada de linea del Amp.
- Ojo para la instalacion: los equipos que hacen de traseras se enlazan de forma inalambrica con la barra, y Sonos pide que esten "in the same room and have line-of-sight to your home theater product". Sonos no dice si un Amp de traseras puede ir por cable de red ni dentro de un rack. Pendiente de confirmar antes de prometer el Amp en un site o closet.
- Sonos no publica donde colocar traseras de techo o de muro, ni si unas traseras pasivas reproducen el canal de altura de Dolby Atmos. La unica guia es general: detras y a los lados del lugar donde se sienta la gente.
- Musica: "Sonos products for your TV provide full-theater sound and play music too", que respalda no proponer bocinas de musica aparte cuando ya hay cine en casa.

Pendiente de confirmar: la investigacion reporto que Sonos ya vende una "Beam Ultra" (cuartos de 23 a 32 m²) entre la Beam y la Arc Ultra. No esta en el catalogo interno; si ALFA la va a vender, seria la barra natural para una sala mediana.

**Reglas de musica.**

- Bocina: B&W AM-1 en terraza; KEF Ci160ER de plafon si esta en obra; inalambrica si ya esta terminado (Sonos Era 300 en sala y negocio, Era 100 en recamara y cocina).
- Se propone musica aparte de la television cuando no hay television, o cuando hay barra sola y el ambiente pedido es convivencia o fiesta. Con barra sola y ambiente ambiental, la barra basta. Con cine en casa, el mismo sistema sirve para musica.
- La cantidad de bocinas de musica no la decide el asistente: depende del tamaño del espacio y sale del simulador.
- En "Oficina o negocio" se avisa que puede convenir audio comercial (70/100 V), que no esta modelado.

**Como llega al simulador.** Cada espacio con bocinas de musica se abre como un espacio del simulador con el modelo y el ambiente recomendados. El equipo de television no se dibuja en el plano: aparece en "Tu sistema" como "Para la television", por espacio. El amplificador de las traseras se lista ahi y no entra en `amplifierPlan`.

**Solicitud de propuesta.** El navegador manda solo las respuestas (`assistant`); la ruta las valida y vuelve a calcular la recomendacion en el servidor para escribir el resumen del prospecto (`summarizeAssistant`). Hasta 12 espacios.

Pendiente: segunda capa en la que el visitante escribe su necesidad en texto libre y una IA la traduce a estas mismas respuestas.

## Calculo

- Diametro de cobertura: `D = 2·(H−h)·tan(A/2)`. `H` = altura del plafon, `h` = oido (sentado 1.30 m, de pie 1.75 m), `A` = angulo de cobertura del fabricante.
- `A` se limita a 120° (`MAX_EFFECTIVE_DISPERSION_DEG`): en ese borde el nivel ya cae 6 dB solo por distancia. Decision de modelado de la fase 1, pendiente de validar con Leo.
- Reparto en reticula sobre la caja envolvente del area; se descartan las celdas cuyo centro cae fuera. La separacion depende del ambiente (ver "Ambientes y volumen").
- "Area cubierta" se estima por muestreo. Es una estimacion geometrica, no un estudio acustico; el texto del simulador lo dice.

## Las bocinas van en pares

Regla de Leo (2026-11-23): en un sistema residencial las bocinas siempre van en pares, izquierda y derecha, porque es estereo. El reparto automatico nunca propone un numero impar.

- `suggestLayout` y `suggestWallLayout` reciben `{ pairs: true }`. En plafon se agrega una columna o una fila para completar el par; en muro el reparto ordenado solo prueba cantidades pares y el reparto libre agrega la pareja que falta.
- Unica excepcion: una bocina estereo de una sola pieza (`amplifierChannels: 2`, hoy la KEF Ci160CRds), que recibe los dos canales. `speakerGoesInPairs` en `speakers.ts` decide.
- Si el visitante deja un numero impar a mano, el panel le avisa que complete el par.
- Audio comercial (lineas de 70/100 V) no sigue esta regla y usa otras bocinas; no esta modelado.

## Ambientes y volumen

El visitante no elige un "tipo de cobertura": elige un ambiente. Las llaves internas siguen siendo `ambiental`, `uniforme` y `maxima` (ya viajan en los diseños guardados); lo que cambia es como se presentan y que cada una trae un nivel objetivo.

| Llave | Se muestra como | Separacion entre bocinas | Nivel objetivo |
| --- | --- | --- | --- |
| `ambiental` | Ambiental | `D` | 65 dB |
| `uniforme` | Convivencia | `D/√2` | 78 dB |
| `maxima` | Fiesta | `D/2` | 90 dB |

Los niveles objetivo son referencias de diseño de ALFA, no una norma. Pendiente de validar con Leo.

`lib/simuladorAudio/loudness.ts` estima que tan fuerte se va a escuchar:

- Sonido directo: sensibilidad de la bocina + potencia que le toca − distancia al oyente, sumando todas las bocinas del espacio. Fuera del cono o abanico de cobertura se restan 6 dB.
- Potencia por bocina: la del canal del amplificador repartida entre las bocinas de ese canal, con tope en la potencia maxima que recomienda el fabricante de la bocina. No se cuenta la potencia extra a 4 Ω porque Sonos no la publica.
- Se restan 10 dB (`MUSIC_HEADROOM_DB`) para que el nivel sea el sostenido con musica y no el pico.
- El nivel del espacio es el que se alcanza en al menos 90% del area. Veredicto contra el objetivo: 6 dB o mas arriba "llega con margen", entre 0 y 6 "llega justo", abajo "se queda corto".
- No cuenta el rebote del cuarto. En interiores se queda corto; en exteriores se acerca mas. El texto del medidor lo dice.

En pantalla: el medidor "Asi se va a escuchar" debajo del plano, y el interruptor Cobertura / Volumen que cambia las huellas por un mapa de volumen (escala del propio espacio: del punto mas suave al mas fuerte).

Pendiente: demo de audio para comparar ambientes de oido. Necesita una pista de musica con derechos de uso.

## Presentacion

- Las fotos de los equipos viven en `public/simulador/` y se copiaron del bucket publico `product-images` de ALFA OS. Cada modelo guarda su ruta en `image`. En el catalogo interno la KEF Ci160ER y la Ci160TR tienen la misma foto.
- `app/simulador-audio/SimulatorParts.tsx`: tarjetas de bocina con foto, tarjetas de ambiente, medidor de volumen y miniaturas de "Tu sistema".
- El panel se lee en tres pasos: Tu espacio, El ambiente, Tus bocinas.

## Bocinas de muro

Un modelo con `mount: "muro"` cubre un abanico en lugar de un circulo: apertura `dispersionDeg` y alcance `reachM`. La altura del plafon y la postura no entran en ese calculo y el panel las oculta.

- La bocina vive pegada a una pared (`snapToWall`) y guarda hacia donde apunta (`angle`, en grados). Al arrastrarla se desliza sobre la pared mas cercana y queda perpendicular; el punto pequeño la gira.
- Reparto automatico (`suggestWallLayout`): busca cubrir 75% (ambiental), 90% (convivencia) o 98% (fiesta) del area. Primero arma un reparto libre sobre todo el perimetro; despues prefiere uno ordenado sobre una sola pared solo si no usa mas bocinas.
- **B&W AM-1: 90° de apertura y 6 m de alcance son criterio de diseño de ALFA**, aprobado por Leo el 2026-11-23. B&W no publica angulo, grafica polar ni archivo de simulacion de ese modelo. El simulador lo dice junto al selector y en la nota de "Tu sistema". Si Dextra consigue el dato real, se cambia en `speakers.ts` y se pone `coverageBasis: "fabricante"`.

## Bocinas inalambricas (Sonos Era)

Tercer tipo de montaje, `mount: "mueble"`: una bocina con amplificador integrado que se apoya en un mueble junto a una pared. Usa el mismo motor de abanico que las de muro (`snapToWall`, `suggestWallLayout`), con estas diferencias:

- `selfPowered: true`: no ocupa zonas de amplificador y no entra en `amplifierPlan`. Si todo el diseño es inalambrico, "Tu sistema" no muestra amplificador ni sus opciones, y explica que cada bocina necesita un contacto electrico.
- El volumen no sale de sensibilidad y potencia sino de `maxSplDb`, el nivel sostenido a 1 m. Por eso no cambia al elegir otro amplificador.
- Una sola pieza ya reproduce estereo (`amplifierChannels: 2`), asi que no aplica la regla de pares.

De donde salen los numeros (investigacion del 2026-11-23): Sonos no publica angulo ni volumen de la Era 100 ni de la Era 300 de consumo.

| Modelo | Apertura | Alcance | Nivel a 1 m | Base |
| --- | --- | --- | --- | --- |
| Sonos Era 100 | 240° | 3.3 m | 90 dB | Ficha de la Era 100 Pro, que Sonos describe como la misma Era 100 con PoE: "Nominal Coverage Angle: 240° horizontal x 140° vertical", "Maximum Long-Term SPL: 90dB @ 1 meter". El alcance equivale a los 23 m² de "A single Sonos speaker covers up to 250 square feet" (paginas de Sonos Pro). |
| Sonos Era 300 | 240° | 3.3 m | 90 dB | **Criterio de ALFA**, aprobado por Leo: Sonos no publica nada equivalente y se le dan los numeros de la Era 100, que es el caso conservador. El simulador lo dice en pantalla. |

Pendiente: decidir si las Era tambien deben proponerse siempre en par, y si se ofrece la Era 100 Pro (la unica con ficha completa; RDA la vende).

## Catalogo de bocinas

`lib/simuladorAudio/speakers.ts`. Regla dura: `dispersionDeg` solo lleva el angulo que publica el fabricante, con su fuente. Sin precios.

- Activos de plafon: KEF Ci160ER (110°), KEF Ci160TR (160°), KEF Ci160CRds (120°), Bose DesignMax DM6C (120°).
- Activo de muro: B&W AM-1 (90° y 6 m, criterio de ALFA).
- Activos inalambricos: Sonos Era 100 (240° y 3.3 m, datos de Sonos) y Sonos Era 300 (mismos numeros, criterio de ALFA).
- Pendientes (`PENDING_SIMULATOR_SPEAKERS`): B&W CCM665, Sonance VPXT6R y Klipsch CS-18C (el fabricante no publica angulo); Yamaha VS4 (de muro; Yamaha publica 110° × 110°, falta definir su alcance); Sonance VXXT8RW (la ficha dice que es subwoofer; pendiente de confirmar contra el catalogo interno).

## Amplificacion

`lib/simuladorAudio/amplifiers.ts`. El simulador propone el amplificador ademas de las bocinas, y el visitante puede cambiarlo en "Opciones de amplificador". El de linea es el Sonos Amp (producto 19).

**De donde sale la lista.** GrokBot lleno el formulario con el catalogo publico de RDA y de Dextra; los tres CSV estan en [`datos/`](./datos/) y no traen precios. Al simulador solo entran los de baja impedancia con streaming integrado, que son los que sirven para un sistema estereo por zonas:

| Amplificador | Proveedor | Zonas | W por canal a 8 Ω | Bocinas de 8 Ω por zona |
| --- | --- | --- | --- | --- |
| Sonos Amp | RDA | 1 | 125 | 4 (tope de Sonos) |
| Sonos Amp Multi | RDA | 4 | 125 | 2 |
| Marantz MODEL M1 | Dextra | 1 | 100 | 4 |
| Marantz MODEL M4 | Dextra | 4 | 100 | 4 |
| Marantz MODEL 60n | Dextra | 1 | 60 | 4 |
| NAD C 700 V2 | RDA | 1 | 80 | 4 |
| Bluesound POWERNODE N331 | RDA | 1 | 100 | 2 |

Los siete se verificaron contra la ficha del fabricante el 2026-11-23 y coinciden con los CSV, con una salvedad: el CSV de RDA anota 250 W a 4 Ω para el Sonos Amp, pero la ficha lo da como potencia pico, no continua, asi que el simulador no la usa. Para el Sonos Amp Multi y el Powernode el fabricante no dice cuantas bocinas de otra marca acepta cada salida; se tomo una bocina de 8 Ω por salida.

**Como se calcula.**

- Cada espacio es una zona (su propio volumen y su propia musica). Si lleva mas bocinas de las que mueve una zona, ocupa otra.
- Bocinas por zona: en paralelo sin bajar de la carga minima del canal. La carga minima es 4 Ω cuando el fabricante lo dice o cuando publica potencia a 4 Ω, y 8 Ω cuando solo publica potencia a 8 Ω. Una bocina estereo de doble bobina (KEF Ci160CRds) ocupa los dos canales.
- Equipos = zonas del diseño ÷ zonas del amplificador, redondeado hacia arriba. Por eso un Marantz M4 cubre tres espacios con un solo equipo y con Sonos Amp son tres.
- Potencia por bocina (para el medidor de volumen): la del canal entre las bocinas de ese canal. Con dos bocinas por canal se usa la potencia a 4 Ω solo si el fabricante la publica.
- El amplificador elegido viaja en el diseño (`amplifierId`) y sale en el resumen del prospecto.

**Fuera del simulador por ahora.**

- Mezcladores y amplificadores de 70/100 V de los CSV (Apart MA y REVAMP, Biamp Voltera, ALC y Tesira, Q-SYS SPA, Bose Veritas, JBL CSMA, Crown, LEA, Fonestar, Episode 70 V): son para audio comercial. Necesitan bocinas con transformador y un calculo por watts de linea, sin regla de pares.
- Autonomic M-120e y Episode EA-MINI y EA-DYN: baja impedancia pero sin streaming propio.
- Episode ECA-70MIXAMP-1-120: la ficha vigente es de otro SKU; sin datos.
- Solo el Sonos Amp tiene foto; los demas muestran la marca.

**Bocinas que siguen sin angulo.** `datos/bocinas_faltantes.csv` confirma que ni B&W (AM-1, CCM665), ni Sonance (VPXT6R y su reemplazo VXXT6R), ni Klipsch (CS-18C) publican angulo de cobertura. La AM-1 entra con criterio de ALFA; las demas siguen pendientes.

## Variables de entorno

| Variable | Uso |
| --- | --- |
| `SIMULADOR_ACCESS_SECRET` | Firma del pase y de los codigos. Minimo 32 caracteres. Sin ella el registro responde 503. |
| `RESEND_API_KEY`, `EMAIL_FROM` | Envio del codigo (ya existen para otros correos). |
| `UPSTASH_REDIS_REST_URL` / `KV_REST_API_URL` | Opcional. Sin Redis el limite de intentos es por instancia. |
| `NEXT_PUBLIC_TURNSTILE_SITE_KEY` + `TURNSTILE_SECRET_KEY` | Opcional. Con las dos, el registro exige Cloudflare Turnstile (ver `docs/ai/SECURITY_RULES.md`). |

## Pendientes

- Probar el registro de punta a punta en produccion: correo real, codigo, prospecto en `/leads` y solicitud de propuesta (no se pudo probar en local: sin Resend ni base).
- Fase 2: mapa de nivel sonoro, bocinas de muro (B&W AM-1), amplificadores de Dextra y Biamp, recibir el plano.
- Turnstile esta en codigo (`components/TurnstileWidget.tsx`) pero apagado hasta que existan sus dos variables en Vercel. Sin ellas el registro se protege con campo trampa, limite por IP, por correo y global.
