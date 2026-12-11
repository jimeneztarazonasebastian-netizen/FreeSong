# Disponibilidad de reproducción en FreeSong, 10 de diciembre de 2026

En producción, las 20 búsquedas por título y artista devolvieron la pista esperada en primer lugar. En el primer intento, 18 pistas comenzaron a reproducirse en menos de 30 segundos. Su mediana de arranque fue 3,13 s. «Waka Waka» y «Mi Gente» superaron el límite en la primera ronda y arrancaron en la segunda. «Peligrosa», incluida aparte, también arrancó.

## Resultados por pista

En la PWA 3.9.60 se buscó cada canción en una sesión nueva sin cuenta. La prueba pulsó el primer resultado, midió desde el toque hasta el primer avance de 0,2 s y esperó al menos cuatro segundos de reproducción con la misma pista seleccionada. Se usó Chrome móvil emulado con la configuración de PWA de iPhone. Esta muestra mide arranques en primer plano.

En Render se usó cada ID de la [muestra original](fuentes-render-2026-11-28.md) junto a una pista de control de Audius. El tiempo cubre la generación y llegada del primer segmento HLS. Se decodificaron dos segundos por pista. La PWA puede encontrar una publicación de álbum distinta del vídeo empleado en la muestra de Render.

| N.º | Canción | Artista buscado | Inicio desde Buscar | Primer segmento en Render |
| ---: | --- | --- | --- | --- |
| 1 | Stereo Love (Remastered Version) | Edward Maya | 5,89 s | 8,38 s |
| 2 | Fanática Sensual | Plan B | 7,26 s | 6,84 s |
| 3 | Despacito | Luis Fonsi | 2,48 s | 502 en 15,54 s |
| 4 | Shape of You | Ed Sheeran | 2,79 s | 502 en 15,57 s |
| 5 | Never Gonna Give You Up | Rick Astley | 3,92 s | 9,41 s |
| 6 | Blinding Lights | The Weeknd | 5,90 s | 6,52 s |
| 7 | Without Me | Eminem | 5,69 s | 502 en 18,02 s |
| 8 | Counting Stars | OneRepublic | 5,54 s | 502 en 10,00 s |
| 9 | Uptown Funk | Mark Ronson | 2,92 s | 502 en 13,97 s |
| 10 | Roar | Katy Perry | 4,13 s | 502 en 11,95 s |
| 11 | Numb | Linkin Park | 2,49 s | 6,62 s |
| 12 | Bohemian Rhapsody | Queen | 2,49 s | Inicio en silencio |
| 13 | Smells Like Teen Spirit | Nirvana | 16,54 s | 7,74 s |
| 14 | Waka Waka (This Time for Africa) | Shakira | >30 s; reintento 1,79 s | 11,26 s |
| 15 | Mi Gente | J Balvin | >30 s; reintento 2,78 s | 7,53 s |
| 16 | DÁKITI | Bad Bunny | 2,73 s | 502 en 10,35 s |
| 17 | Bangarang | Skrillex | 3,01 s | 6,71 s |
| 18 | Blank Space | Taylor Swift | 2,69 s | 9,21 s |
| 19 | Xsetra - Fragments | Xsetra | 3,26 s | 5,23 s |
| 20 | Overkill | Rubberband$ | 1,33 s | 6,12 s |
| Adicional | Peligrosa | FloyyMenor | 3,79 s | 502 en 11,51 s |

En Render, 12 de los 20 IDs históricos entregaron audio con señal y siete devolvieron HTTP 502. Dos muestras de los primeros dos segundos de «Bohemian Rhapsody» quedaron en silencio. Un intento adicional para comprobar un segmento posterior devolvió 502. El control adicional de «Peligrosa» devolvió 502 en esa ronda.

## Reproducción con bloqueo simulado

En dos pruebas separadas, «Numb» pasó a «Peligrosa» con seis segundos de fundido y un solo toque. El primer audio tardó 11,33 s en la PWA 3.9.59 y 20,73 s en la 3.9.60. En la segunda prueba se simuló el bloqueo 46 ms después de tocar reproducir. El navegador mantuvo el mismo flujo, avanzó hasta el segundo 191 y no hizo descargas ni lecturas de audio sin conexión. Se verificaron 20,99 s de audio continuo alrededor de la transición. Estas pruebas no midieron un arranque en frío confirmado.

Una prueba de reproducción directa con «Peligrosa», con el fundido desactivado, reveló que un fallo de la fuente inicial al bloquear podía hacer que FreeSong saltara a otra canción. La PWA 3.9.61 da a la pista elegida la oportunidad de usar su respaldo en el mismo reproductor. Sigue pendiente la validación en un iPhone físico con Wi‑Fi y datos móviles.

## Comprobaciones del 10 y 11 de diciembre

Se repitió la muestra de Buscar en la 3.9.61 entre los dos días. Se verificó que el reloj avanzaba al menos cuatro segundos en el reproductor asociado al ID elegido. Las 20 canciones aparecieron en primer lugar. Dieciocho arrancaron en el primer intento. «Roar» y «Mi Gente» superaron el límite de 30 s y arrancaron en 5,44 s y 2,66 s al reintentar. «Peligrosa», medida aparte, arrancó en 4,87 s.

En reproducción directa de «Peligrosa» se ocultó la PWA 28 ms después del toque. Arrancó en 8,44 s y conservó la misma pista hasta el segundo 133,74 de 134,93. En el mezclador también se observó un HTTP 502 al preparar esa pista. Un arranque satisfactorio en otra sesión no garantiza la disponibilidad del proveedor.

### Salir de la app en la 3.9.62

La prueba de interrupción de audio con la página oculta falló con el JavaScript publicado en la 3.9.61. En la 3.9.62, el reproductor retomó la misma pista después de dos interrupciones simuladas y respetó la pausa enviada desde la pantalla de bloqueo. Otra prueba hizo fallar tanto la mezcla como la primera fuente de la canción. El respaldo reprodujo la pista elegida con la página oculta. Las comprobaciones automatizadas de web e iOS pasaron para el [cambio de reproducción](https://github.com/jimeneztarazonasebastian-netizen/FreeSong/commit/c192090).

En producción, dos grabaciones guardadas anteriormente arrancaron en 19,35 y 8,58 s y avanzaron otros 15 s después de ocultar la PWA. Para «Numb» seguida de «Peligrosa», la primera solicitud de mezcla recibió HTTP 502. En el segundo intento se simuló el bloqueo 110 ms después del toque. El audio arrancó en 7,51 s, el fundido de 6 s empezó en 181,20 s y el reproductor llegó al segundo 191,45 bajo la misma URL. Se decodificaron 20,99 s alrededor del fundido, sin saltos mayores de 1 ms ni archivos de audio sin conexión. El navegador de prueba emula la visibilidad del iPhone. La suspensión real de iOS requiere validación en el dispositivo.
