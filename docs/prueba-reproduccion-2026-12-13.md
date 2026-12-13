# Prueba de reproducción de FreeSong del 13 de diciembre de 2026

## Arranque desde Buscar

En la última ronda de la PWA 3.10.2, 20 de 20 búsquedas devolvieron la pista esperada en el primer puesto y 19 de 20 arrancaron con un toque. Entre los arranques correctos, la mediana fue de 2,76 s y el más lento tardó 9,43 s. Cuatro pistas arrancaron tras un evento de recuperación del reproductor.

«Without Me» de Eminem superó los 30 s tras los intentos automáticos y arrancó en 2,92 s en una prueba aparte. La ronda completa terminó con código de salida 1 para reflejar ese fallo. Quince pistas arrancaron en menos de 5 s. Los 20 identificadores seleccionados coinciden con los de la ronda anterior.

Usamos Chrome con perfil móvil, dimensiones de iPhone y modo de PWA simulados. Cada búsqueda abrió una sesión limpia en producción. El cronómetro empezó al tocar Play. Exigimos que el audio superara 0,2 s en los primeros 30 s y que avanzara hasta 4 s con la misma pista. En la 3.10.2 también contamos como fallo que apareciera el aviso de audio no disponible. Las peticiones de precarga de otros resultados pueden devolver 502. El éxito mide la reproducción de la canción elegida.

La ronda 3.10.1 se completó en dos partes, con 18 pistas antes de la interrupción del equipo y dos después. «Stereo Love» y «Never Gonna Give You Up» arrancaron al repetirlas por separado. Esas repeticiones quedan fuera del resultado original de 18/20. Los tiempos pueden variar por red y proveedor.

La primera ronda en 3.10.2 (`7743f57`) dio 18/20, con mediana de 2,86 s. «Uptown Funk» y «Roar» fallaron. En una prueba separada arrancaron a los 2,78 y 9,46 s. «Peligrosa», fuera de la muestra, arrancó a los 14,39 s. La última ronda usó `a7d9036` con el respaldo oficial de «Uptown Funk». El video oficial de «Roar» dura 270 s frente a los 224 s de la canción, por lo que se descartó como sustituto.

| Canción | Artista | 3.10.1 | 3.10.2 inicial | 3.10.2 final | Evento de recuperación en la última ronda |
| --- | --- | ---: | ---: | ---: | --- |
| Stereo Love (Remastered Version) | Edward Maya | Sin inicio en 30 s | 2,65 s | 7,17 s | Sí |
| Fanática Sensual | Plan B | 2,85 s | 2,53 s | 6,97 s | Sí |
| Despacito | Luis Fonsi | 12,71 s | 2,56 s | 2,75 s | Sin evento |
| Shape of You | Ed Sheeran | 3,31 s | 2,99 s | 2,58 s | Sin evento |
| Never Gonna Give You Up | Rick Astley | Sin inicio en 30 s | 1,81 s | 1,93 s | Sin evento |
| Blinding Lights | The Weeknd | 2,88 s | 2,70 s | 8,77 s | Sí |
| Without Me | Eminem | 2,97 s | 4,09 s | Sin inicio en 30 s | Sí |
| Counting Stars | OneRepublic | 2,57 s | 2,90 s | 2,76 s | Sin evento |
| Uptown Funk | Mark Ronson | 2,47 s | Sin inicio en 30 s | 2,82 s | Sin evento |
| Roar | Katy Perry | 5,41 s | Sin inicio en 30 s | 3,45 s | Sin evento |
| Numb | Linkin Park | 14,31 s | 14,28 s | 9,43 s | Sí |
| Bohemian Rhapsody | Queen | 3,07 s | 8,48 s | 2,70 s | Sin evento |
| Smells Like Teen Spirit | Nirvana | 14,34 s | 9,41 s | 3,17 s | Sin evento |
| Waka Waka (This Time for Africa) | Shakira | 2,58 s | 8,99 s | 2,01 s | Sin evento |
| Mi Gente | J Balvin | 15,55 s | 8,63 s | 3,39 s | Sin evento |
| DÁKITI | Bad Bunny | 3,56 s | 2,96 s | 3,83 s | Sin evento |
| Bangarang | Skrillex | 2,78 s | 2,54 s | 2,46 s | Sin evento |
| Blank Space | Taylor Swift | 2,92 s | 2,53 s | 2,65 s | Sin evento |
| Xsetra - Fragments | Xsetra | 8,24 s | 2,82 s | 2,05 s | Sin evento |
| Overkill | Rubberband$ | 1,77 s | 1,77 s | 1,77 s | Sin evento |

Para repetir la muestra, ejecuta `node tests/production/playback.mjs` con Chrome instalado. La prueba usa el reproductor directo. La siguiente prueba usa el mezclador de Render.

## Mezcla con pantalla oculta

La PWA de producción 3.10.2 recibió un único toque en Play para «Never Gonna Give You Up» y «Overkill» de siguiente. Simulamos el bloqueo ocultando el documento a los 34 ms del toque. Render salió del reposo en 12,34 s y el primer audio llegó a los 18,20 s del toque. La sesión usó el relay europeo y Audius. La mezcla de seis segundos avanzó hasta «Overkill» en la misma URL HLS. No hubo descargas offline.

Se decodificaron 20,99 s de siete segmentos alrededor de la transición. La separación máxima entre marcas de tiempo fue de 0,05 ms y no hubo cortes mayores de 1 ms. La sesión de prueba se cerró con HTTP 200. El control anterior en 3.10.1 también pasó, con inicio a los 17,76 s. El respaldo adicional de «Uptown Funk» en `a7d9036` solo cambia las alternativas del reproductor directo para esa grabación.

Esta simulación comprueba el flujo multimedia y la respuesta de la PWA al ocultarse. No reproduce la suspensión real de Safari ni permite evaluar el comportamiento de los auriculares o de los controles del iPhone.

## Verificación de la entrega

Pasaron las [pruebas de web y mezclador](https://github.com/jimeneztarazonasebastian-netizen/FreeSong/actions/runs/49158294570) y la [compilación del IPA](https://github.com/jimeneztarazonasebastian-netizen/FreeSong/actions/runs/49157592447). La comprobación del archivo público dio el mismo SHA-256 que el [IPA 137](ios.md). Las pruebas automáticas usan también fallos simulados. El resultado de las fuentes reales se refleja por separado en la tabla.

## Criterios antes de cerrar

La prueba del mezclador local con señales sintéticas cubrió 1.808 s, 603 segmentos y 10 fundidos en una misma URL. La suite web también simuló dos cambios de bloque. La prueba con música real cubre una transición. Queda por repetir la muestra en otros horarios y verificar en un iPhone físico el bloqueo, los controles, la continuidad durante media hora y los cambios de conexión.
