# Prueba de 20 pistas en Render del 28 de noviembre de 2026

**Primera ronda: 18 de 20 reprodujeron.** Entre las pistas que entregaron
audio, el primer segmento HLS estuvo disponible entre **6,43 y 8,68 segundos**.
La mediana fue **7,71 s** y el percentil 90 fue **8,50 s**. Seis pistas
superaron 8 s. Las 16 publicaciones de YouTube que funcionaron usaron el
relay europeo para el ID solicitado. Las otras dos usaron Audius.

## Método

La primera ronda se ejecutó de 08:15 a 08:21, hora de Bogotá, contra la
revisión `917847d2b6b9` de Render. Cada pista inició una mezcla de dos
pistas por la misma ruta de inicio HLS que usa la PWA de iPhone. Se usó
«Stereo Love» como control y «Fanática Sensual» como control para «Stereo Love».
El cronómetro mide desde la solicitud de inicio en Vercel hasta que
responde el primer segmento en Render. Incluye resolución de ambas pistas,
preparación del HLS y red. FFmpeg decodificó dos segundos del segmento en
memoria. La duración de la tabla es la publicada en el catálogo.

Se inició una sola sesión de prueba a la vez y solo cuando Render indicaba
cero sesiones. Cada sesión se cerró apenas terminó su medición y al salir
Render volvió a informar cero sesiones. La prueba no guardó canciones ni
modificó la PWA, el mezclador o sus despliegues. El servicio ya respondía
antes de arrancar la muestra. Quedan por medir el arranque en frío, la
reproducción completa y el acceso en otro horario.

## Primera ronda

En las filas con HTTP 502, el tiempo indica cuándo regresó el error.

| # | Pista | Artista | ID | Duración | Fuente usada | Resultado |
| ---: | --- | --- | --- | ---: | --- | --- |
| 1 | Stereo Love (Remastered Version) | Edward Maya & Vika Jigulina | `bfl76Sr-Rsk` | 5:21 | Relay europeo | 7,18 s |
| 2 | Fanática Sensual | Plan B | `4oxWnLQZnpk` | 4:01 | Relay europeo | 7,63 s |
| 3 | Despacito | Luis Fonsi, Daddy Yankee | `kJQP7kiw5Fk` | 4:42 | Relay europeo | 6,43 s |
| 4 | Shape of You | Ed Sheeran | `JGwWNGJdvx8` | 4:23 | Relay europeo | 6,94 s |
| 5 | Never Gonna Give You Up | Rick Astley | `dQw4w9WgXcQ` | 3:33 | Relay europeo | 8,01 s |
| 6 | Blinding Lights | The Weeknd | `4NRXx6U8ABQ` | 4:23 | Proxy sin audio | HTTP 502 en 12,17 s |
| 7 | Without Me | Eminem | `YVkUvmDQ3HY` | 4:58 | Relay europeo | 8,16 s |
| 8 | Counting Stars | OneRepublic | `hT_nvWreIhg` | 4:43 | Relay europeo | 7,59 s |
| 9 | Uptown Funk | Mark Ronson, Bruno Mars | `OPf0YbXqDm0` | 4:30 | Relay europeo | 8,68 s |
| 10 | Roar | Katy Perry | `CevxZvSJLk8` | 4:29 | Relay europeo | 8,50 s |
| 11 | Numb | Linkin Park | `kXYiU_JCYtU` | 3:07 | Proxy sin audio | HTTP 502 en 12,50 s |
| 12 | Bohemian Rhapsody | Queen | `fJ9rUzIMcZQ` | 5:59 | Relay europeo | 7,39 s |
| 13 | Smells Like Teen Spirit | Nirvana | `hTWKbfoikeg` | 4:38 | Relay europeo | 8,37 s |
| 14 | Waka Waka (This Time for Africa) | Shakira | `pRpeEdMmmQ0` | 3:31 | Relay europeo | 7,07 s |
| 15 | Mi Gente | J Balvin, Willy William | `wnJ6LuUFpMo` | 3:06 | Relay europeo | 8,38 s |
| 16 | DÁKITI | Bad Bunny, Jhay Cortez | `TmKh7lAwnBI` | 3:34 | Relay europeo | 7,99 s |
| 17 | Bangarang | Skrillex, Sirah | `YJVmu6yttiw` | 3:39 | Relay europeo | 7,89 s |
| 18 | Blank Space | Taylor Swift | `e-ORhEE9VVg` | 4:32 | Relay europeo | 7,80 s |
| 19 | Xsetra - Fragments | Xsetra | `audius:V66vyPP` | 3:32 | Audius | 7,01 s |
| 20 | Overkill | Rubberband$ | `audius:6kPrmyl` | 4:51 | Audius | 6,46 s |

## Repetición de los fallos

| Pista | Publicación | ID | Resultado |
| --- | --- | --- | --- |
| Blinding Lights | Mismo videoclip | `4NRXx6U8ABQ` | Relay europeo en 8,07 s |
| Blinding Lights | Audio de álbum en Canciones (3:22) | `J7p4bzqLvCw` | Relay europeo en 7,87 s |
| Numb | Mismo videoclip | `kXYiU_JCYtU` | HTTP 502 en 9,61 s |
| Numb | Audio de Meteora en Canciones (3:08) | `u-IcadiJCrE` | Relay europeo en 8,37 s |

Los dos fallos iniciales compartieron el diagnóstico `metadata_no_aac` en
el relay europeo y `source_unavailable` al intentar reproducir por el proxy.
En «Blinding Lights» el mismo ID funcionó en la repetición. En «Numb»
el videoclip falló en ambos intentos, pero el audio de álbum que FreeSong
muestra primero bajo **Canciones** sí funcionó en Render. Revisar la
selección de esa publicación al recuperarse de un error. En «Blinding
Lights», álbum y videoclip tienen 61 s de diferencia. El criterio
actual del proxy excluye sustituciones con más de 10 s de diferencia.
[Filtro de publicaciones](../api/stream.js)

En paralelo se ejecutó `npm run test:pwa`. Pasaron la cola simulada de
30 minutos, los dos cambios de bloque y el inicio del fundido con la PWA
oculta. La validación de una cola real con la pantalla bloqueada sigue en
[pendientes](../PENDIENTES.md).

## Arranque en frío y diagnóstico adicional

A las 13:51, hora de Bogotá, Render devolvió el `robots.txt` reservado a
instancias dormidas. Se inició la mezcla con «Stereo Love» y «Fanática
Sensual» por la ruta normal de la PWA. El servicio respondió con su
diagnóstico JSON a los **16,63 s**. El inicio devolvió HTTP 502 a los
**27,80 s** y un intento en caliente devolvió HTTP 502 a los **6,49 s**.
El arranque del servicio quedó medido. Esa ronda no produjo un primer
segmento que permitiera medir el tiempo hasta el audio en frío.
[Cómo reconoce Render una instancia dormida](https://render.com/docs/free#automatic-robotstxt-responses)

El informe de la PWA 3.9.56 en Chrome para Android registra dos fallos a
0:00 para «Peligrosa» (`3Z8vF0Ppwa4`), al usar el relay directo y el proxy.
El audio oficial de *EL COMIENZO* (`o_ROEXRusYA`) entregó audio desde la
red de prueba y difiere en 0,024 s frente al original cuando ambas
publicaciones responden. El informe de Android también registró intentos
de precargar pistas de Audius por el relay de YouTube. Al exportarlo no
había una mezcla HLS activa. [Audio de EL COMIENZO](https://www.youtube.com/watch?v=o_ROEXRusYA)

La versión 3.9.57 prueba primero la publicación elegida y ofrece un
respaldo verificado para esos dos IDs. La interfaz y la cola conservan
el ID original. El mezclador usa la duración del audio que encontró.
La PWA precarga las pistas de YouTube y deja que Audius use su propia ruta.
[Equivalencias verificadas](../services/mixer/recording-alternates.mjs)

## Cola Numb → Peligrosa con la PWA oculta

La prueba usa la PWA publicada en Chrome con un perfil de iPhone. La página
pasa a oculta inmediatamente después de un toque real en Play. El navegador
usa el flujo HLS de producción. Para medir el arranque en frío, se intercepta
la precarga de `/health` en el navegador y se confirma el reposo mediante
`/robots.txt`. El clic inicia el flujo habitual y despierta el servicio.

La primera ejecución en frío se descartó. El script de medición trataba
`startAt` como obligatorio aunque la PWA lo omite al partir de 0:00.
Después de corregir la comprobación se probó la reanudación en caliente
cerca del final de «Numb». Empezó a reproducir con la página oculta
en **33,74 s**. La prueba de reanudación alcanzó el tiempo de espera
sin confirmar el cambio de pista en Chrome. La sesión de prueba se
cerró antes de iniciar otro periodo de reposo.

A las **14:41** de Bogotá, Render volvió a confirmar el reposo. La PWA 3.9.57
inició desde 0:00 la cola `kXYiU_JCYtU` → `3Z8vF0Ppwa4` con la revisión
`a0fbcdf4fabe`.

| Hito | Tiempo |
| --- | ---: |
| Página oculta desde el toque de Play | 0,14 s |
| Render respondió tras la solicitud HLS | 22,79 s |
| Primer segmento recibido tras la solicitud HLS | 29,27 s |
| «Numb» empezó a reproducirse desde el toque de Play | **29,94 s** |

«Numb» usó su publicación original y «Peligrosa» usó el audio de
*EL COMIENZO* a través del relay europeo. El navegador llegó a
«Peligrosa» con la página todavía oculta, un solo toque y la misma
sesión y URL HLS. El fundido configurado de 6 s abarcó del segundo
181,199 al 187,199 de la mezcla. FFmpeg decodificó en memoria 20,016 s
alrededor de la transición a partir de cinco segmentos. La revisión
de 862 cuadros AAC no detectó saltos mayores a 1 ms, y cada ventana
de 100 ms del fundido contenía audio.

Chrome emitió 23 avisos `stalled` después del arranque. El reloj siguió
avanzando, y no se registraron pausas. La caché de audio offline, la
biblioteca de descargas y las solicitudes de descarga quedaron en cero.
Se cerró la sesión de prueba. La visibilidad de pantalla bloqueada fue
simulada en Chrome. La suspensión real de iOS sigue pendiente de probar.

## Mejora de arranque del 29 de noviembre

FreeSong 3.9.58 empieza a despertar Render desde la cabecera de la PWA
instalada en iPhone si Crossfade está activado, la app está visible y hay
red. Al cargar el reproductor se reutiliza esa solicitud. La preparación
del audio y el flujo HLS siguen comenzando con el toque de Play.
La función de Vercel comprueba antes si el primer segmento está disponible.
La mejora adelanta parte de la espera al tiempo de navegación y deja a
Render Free dormir cuando termina el uso. [Comportamiento de Render Free](https://render.com/docs/free#spinning-down-on-idle)

El diagnóstico 3.9.57 del 29 de noviembre provenía de Android y registró
dos fallos de reproducción a 0:00, avisos de sondeos `HEAD` y un intento de
respaldo de YouTube. La 3.9.58 conserva el indicador de carga mientras
existan intentos pendientes y respeta una pausa o un cambio de pista si
una respuesta de un intento anterior llega tarde.

En producción, el 29 de noviembre a las 09:51 de Bogotá, Render estaba
dormido al abrir la PWA 3.9.58. El navegador inició una sola solicitud
de despertar. Play se tocó **12,11 s** después de iniciar esa solicitud.
«Numb» empezó a reproducirse **8,15 s** después de Play, con la página
oculta desde los primeros **0,03 s** tras el toque. La respuesta válida de
Render llegó **12,39 s** después de la primera solicitud al abrir.
La espera se repartió entre la apertura y la reproducción.

La medición anterior de 29,94 s iniciaba el despertar justo al tocar
Play y ocurrió en otro ciclo de reposo. Cada cifra corresponde a su
ejecución, ya que el tiempo de despertar de Render Free varía.

La reproducción avanzó a «Peligrosa» con la página oculta y la misma URL
HLS. El navegador usó un toque, una sesión y una solicitud de despertar.
FFmpeg decodificó 20,016 s alrededor del fundido de 6 s, sin saltos de
audio mayores a 1 ms ni ventanas de silencio en el fundido. La PWA
terminó con cero descargas y cero fragmentos en la caché offline. Chrome
emitió avisos de carga y siguió avanzando sin pausas. La comprobación
del bloqueo físico de iOS sigue pendiente.

## Play inmediato del 3 de diciembre

La PWA 3.9.58 verificó que Render estaba dormido. Se tocó Play en cuanto
apareció el reproductor, con «Numb» y «Peligrosa» en cola, y se simuló
el bloqueo ocultando la página. Desde la solicitud de audio, Render
respondió en **9,89 s** y el inicio HLS devolvió **HTTP 502 a los 21,93 s**.
La reproducción quedó en 0:00. La espera de audio de este intento se
registró como un fallo.

Un reintento en caliente también devolvió 502, en **10,29 s**. Render
registró `metadata_unavailable` para ambos IDs, pasó por el proxy de
respaldo y el codificador informó `source_unavailable`. Los relays
entregaron audio verificable para ambas pistas desde la red de prueba.
Esto deja identificada la etapa del fallo y muestra que la disponibilidad
depende de la red de origen. Las sesiones de prueba se cerraron.

Se redujeron a **3 s** los segmentos del flujo nativo que comienza al tocar
Play. El reemplazo de una cola usa la misma segmentación y conserva unos
12 s de audio preparado antes de sustituir el render. En dos ensayos
locales por configuración, con fuentes a velocidad de reproducción y
fundido de 6 s, el primer segmento se publicó en **9,17 s** con segmentos
de 3 s y en **10,20 s** con segmentos de 4 s. Esa diferencia mide el
codificador. La prueba local de cola larga conservó la URL y decodificó
30:08 de audio con diez fundidos.

Con `a780384` activo en Render, «Numb» → «Peligrosa» volvió a devolver
502 en **9,55 s** con el mismo diagnóstico de fuentes. La solicitud
directa a los IDs de los dos álbumes también devolvió 502 en **12,20 s**.
El inicio HLS con «Xsetra - Fragments» → «Overkill» (Audius) obtuvo una
redirección en **4,75 s** y un primer segmento de **3,02 s** con HTTP 200.
Al repetir esa cola desde la PWA con la página oculta, el inicio
devolvió 502 a los **17,07 s**. El control verifica que Render
publica los segmentos de 3 s y muestra que el inicio sigue siendo
intermitente en producción. Sigue pendiente verificar el fundido de
esta revisión con el iPhone bloqueado.

## Revisión de las fuentes de Numb y Peligrosa del 3 de diciembre

- `2ce3854` permite probar las publicaciones de *Meteora* y *EL COMIENZO*
  en ambos relays. Los cuatro intentos por pista fallaron en Render con
  `metadata_network`, incluso para los IDs originales. La PWA obtuvo 502
  a los **13,84 s** con la página oculta desde Play.
- `1860b23` reintenta un fallo de conexión con un socket IPv4 nuevo, dentro
  del plazo original. Ese transporte obtuvo MP4 válido en un rango de
  1.024 bytes para ambas pistas desde la red local. Desde Render, las
  conexiones también fallaron con IPv4 y el proxy de respaldo no entregó
  audio. La solicitud directa devolvió 502 a los **9,68 s**.
- Con `1860b23` en Render Free, la PWA 3.9.58 volvió a recibir 502 a los
  **14,08 s**. La página se ocultó inmediatamente después del toque y
  «Numb» quedó en 0:00. Se cerró cada sesión de prueba. Sigue pendiente el
  fundido de estas dos canciones en producción. La prueba local del
  mezclador pasó **30:08**, diez fundidos y una única URL HLS.
