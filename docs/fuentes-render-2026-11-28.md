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
