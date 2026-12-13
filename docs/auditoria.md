# Auditoría de FreeSong

## Revisión del 13 de diciembre de 2026 · PWA 3.10.2

El [informe de reproducción](prueba-reproduccion-2026-12-13.md) separa los
arranques con un toque de las repeticiones manuales. En la última ronda
arrancaron 19 de 20 pistas, con una mediana de 2,76 s. «Without Me» necesitó
otro intento. La mezcla real pasó con la página oculta y el primer audio
con Render en reposo tardó 18,20 s.

Pasaron las pruebas locales de la web y el mezclador. La auditoría de
dependencias de npm no informó vulnerabilidades conocidas. Se comprobó
el [IPA 137](ios.md) y la huella del archivo público. Quedan las pruebas
de hardware y los [criterios para cerrar la beta](../PENDIENTES.md).

## Simulaciones del 8 de diciembre de 2026 · PWA 3.9.59

- Un inicio sin audio conservaba su plaza y el reintento recibía HTTP 429.
  El mezclador reutiliza esa plaza cuando hace falta y conserva los segmentos
  de la sesión que ya está sonando.
- Cancelar explícitamente un inicio detiene la consulta a la fuente. Una
  respuesta tardía del intento antiguo conserva la nueva sesión. Dos
  solicitudes HLS duplicadas comparten la mezcla si una se desconecta.
- La PWA conserva la canción deslizada si termina el bloque HLS mientras
  se prepara la continuación. La simulación oculta la página antes de que
  termine el bloque y comprueba el siguiente título.
- Al desconectar YouTube se retiran las copias locales y se espera la
  respuesta de Google antes de volver a autorizar, con un plazo de diez
  segundos. La prueba reproduce una revocación demorada con una cuenta
  simulada.

## Actualización del 7 de diciembre de 2026 · PWA 3.9.58

**Estado de publicación.** Beta funcional en las rutas verificadas. La
disponibilidad de audio comercial y la prueba física de iOS siguen siendo
criterios de salida. La nota de 7,7/10 corresponde a la revisión anterior.

| Comprobación | Resultado |
| --- | --- |
| Búsqueda pública | Seis consultas encontraron el título y el artista esperados en el primer resultado. La API respondió en **1,57–2,50 s** y devolvió 19–20 resultados por consulta. Tres primeros resultados eran publicaciones distintas de los IDs de referencia. |
| «Numb» → «Peligrosa», Render dormido | Render respondió a los **8,41 s** de la solicitud HLS. El arranque devolvió **502 a los 23,63 s**. Las conexiones de los dos relays y sus respaldos fallaron antes de entregar audio. |
| PWA con Render activo y pistas de Audius | «Off Kilter» empezó a sonar **5,75 s** después de Play. La página se ocultó **26 ms** después del toque. «Jump In» entró con un fundido de **6 s**, una sola llamada a Play, la misma URL HLS, cero pausas y cero descargas. Se comprobaron 18,02 s alrededor del fundido en memoria, sin discontinuidades de audio mayores a 1 ms. |
| Mezclador con fuentes de prueba | 11 pistas, **30:08** de audio y diez fundidos bajo una URL. El cambio de cola conserva los segmentos ya publicados. |
| Dependencias | Se actualizaron `minimatch` de **11.0.8** a **11.0.11** y `terser` de **5.51.2** a **5.51.4**. La instalación limpia y `npm audit --audit-level=low` informaron **0 avisos** en el árbol completo. |

La muestra de búsqueda cubrió «Numb», «Peligrosa», «Stereo Love»,
«Fanática Sensual», «Waka Waka» y «Bohemian Rhapsody». Encontrar una pista
confirma sus metadatos. La reproducción depende de que una fuente entregue
la grabación. El relay principal reportó una caída de su API el mismo día.
Las instancias públicas alternativas evaluadas fallaron o requirieron acceso.
Audius sirve el catálogo que sus creadores habilitan y no se encontró allí
una copia oficial verificable de las dos grabaciones solicitadas. Audiomack
publica ambas y su API de reproducción requiere credenciales OAuth.
[Incidente del relay](https://status.chocolatemoo53.com/) ·
[API de Audius](https://docs.audius.co/api/) ·
[API de Audiomack](https://audiomack.com/data-api/docs)

### Cambios y riesgos abiertos

- Si falla la búsqueda principal, el API devuelve los resultados válidos de
  la consulta alternativa que ya estaba en curso. Así se conserva la búsqueda
  y el ID encontrado durante un error transitorio.
- La API de audio valida HTTPS, origen y ruta al recibir enlaces de los relays
  y antes de seguir cada redirección. La lista pública de relays descarta
  valores con credenciales o consultas. El importador y el API solo aceptan
  cookies de YouTube en exportaciones con dominio.
- El respaldo HLS heredado y las conexiones de FFmpeg requieren una revisión
  de redirecciones y tamaño de respuesta independiente. Las dos plazas de
  Render y la limitación de solicitudes en memoria siguen siendo factores de
  disponibilidad si se amplía el acceso.
- El navegador automatizado ocultó la página. Todavía queda por verificar
  bloqueo, interrupciones y controles del sistema en un iPhone físico. El
  navegador emitió avisos `stalled` y el reloj de audio siguió avanzando. Hace
  falta acceso a un catálogo con permiso de mezcla en servidor antes de
  prometer cobertura para distribución. [Política de YouTube](https://developers.google.com/youtube/terms/developer-policies)

## Revisión anterior del 28 de noviembre

Revisión del 28 de noviembre de 2026 sobre la versión publicada en Vercel y
Render, el código de la PWA y el IPA compilado por GitHub Actions. La base de
reproducción es el commit `917847d`. Esta revisión reorganiza los documentos y
las pruebas sin modificar el motor.

La calificación técnica es **7,7/10**. FreeSong está en beta utilizable para uso
personal. Quedan pruebas y correcciones antes de ofrecerla al público como
estable.

| Área | Peso | Nota | Evidencia |
| --- | ---: | ---: | --- |
| Funciones del reproductor | 30 % | 8,5 | Cola, crossfade, controles multimedia, biblioteca, descargas e importación tienen cobertura automatizada. La prueba física de la cola larga sigue pendiente. |
| Disponibilidad y rendimiento | 25 % | 6,5 | Producción amplió cuatro pistas con el mismo flujo. El arranque en frío, las fuentes externas y la capacidad del mezclador siguen condicionando el resultado. |
| Pruebas y compilación | 20 % | 9,0 | GitHub Actions verifica web, FFmpeg, políticas Swift y compilación iOS. El navegador automatizado usa Chromium. |
| Mantenimiento | 15 % | 8,0 | Las capas y pruebas tienen ubicaciones claras. El cliente principal aún concentra más de 10.000 líneas. |
| Preparación para publicar | 10 % | 5,0 | Faltan un enlace al IPA vigente, cobertura de catálogo medible, revisión de permisos y validación física. |

## Qué quedó verificado

- La estructura nueva pasó `npm run build`, `npm test` y
  `npm run test:mixer`. La compilación reproduce el mismo contenido de
  `www/` y el código de ejecución en iOS, Vercel y Render sigue igual.
- FFmpeg sirvió y decodificó 30:08 de audio de prueba, con 11 pistas y diez
  transiciones con solapamiento. La prueba conserva el segmento ya publicado y
  comprueba que el audio siga bajo la misma URL. Una fuente inaccesible al
  ampliar la cola conserva el bloque inicial.
- La prueba de la PWA simuló una pestaña oculta con perfil de iPhone y recorrió
  la cola de 30 minutos sin cambiar el elemento de audio ni guardar
  descargas. Chromium no simula la suspensión de procesos al bloquear un
  iPhone y la prueba no mide el tiempo de carga en ese dispositivo.
- La prueba de producción obtuvo la ampliación de tres a cuatro pistas bajo
  la misma URL y verificó el primer segmento. El tramo completo de 30:08
  se verificó con las pistas de prueba. [CI web y mezclador de 3.9.56](https://github.com/jimeneztarazonasebastian-netizen/FreeSong/actions/runs/46145857471)
- Compilaron el proyecto iOS y el IPA 3.9.56. Las pruebas Swift cubren el
  resolvedor y las políticas de audio. [CI y artefacto iOS de 3.9.56](https://github.com/jimeneztarazonasebastian-netizen/FreeSong/actions/runs/46145857482)
- La descarga que servía el IPA 1.0 se actualizó a 3.9.56, compilación 124.
  La prueba de navegador verifica los bytes del IPA con el service worker
  activo. [Descarga pública](https://freesong-pied.vercel.app/FreeSong.ipa)
- `npm audit` devolvió cero avisos de dependencias en la revisión. El
  resultado cubre los paquetes registrados en npm.

## Hallazgos abiertos

| Prioridad | Hallazgo | Evidencia e impacto |
| --- | --- | --- |
| Alta | Reproducción con un iPhone bloqueado | Falta completar una sesión física de 30 minutos, con el bloqueo desde el primer toque y el paso del bloque inicial. Quedan por comprobar los controles del sistema, las interrupciones y el retorno desde segundo plano. [Prueba de PWA](../tests/browser/test-pwa.mjs) |
| Alta | Arranque y capacidad de Render | Hay dos sesiones simultáneas y una preparación de reemplazo a la vez. El arranque nativo espera hasta 54 segundos, cerca del minuto que puede tardar Render Free en salir del reposo. Si la variante tarda demasiado o la pista falla, se conserva el bloque inicial. [Puente de Vercel](../api/_mixer.js) · [Servidor del mezclador](../services/mixer/server.mjs) · [Límites de Render Free](https://render.com/docs/free#spinning-down-on-idle) |
| Alta para distribución | Dependencia del catálogo | Superar una prueba de resolución confirma esa grabación en ese momento. Disponibilidad, tiempos y permisos dependen del proveedor. Hace falta una muestra repetible y revisar qué catálogo se puede ofrecer. [Resolución de audio](../api/stream.js) · [Relays](../api/_relay.js) |
| Media | Protección y recuperación de sesiones | La admisión del mezclador usa límites en memoria. Un inicio cancelado antes de recibir el primer segmento puede retener una de las dos sesiones durante su limpieza por inactividad. Revisar cancelación y admisión antes de ampliar el acceso. [Puente](../api/_mixer.js) · [Caducidad](../services/mixer/hls.mjs) |
| Media | Credenciales operativas | El respaldo heredado usa una cookie de sesión de YouTube. Si el archivo no contiene cookies reconocidas como YouTube, el importador acepta otras cookies del archivo. Esa ruta merece revisión antes de usarla para distribuir la app. El acceso opcional de usuarios usa OAuth de solo lectura. [Importador operativo](../scripts/set-cookie.mjs) · [Conexión de usuarios](../www/youtube-account.js) |
| Media | Rendimiento y accesibilidad sin medir en hardware | La suite comprueba tamaños de pantalla, arranque offline y solicitudes por rango. Falta medir el primer audio en Wi‑Fi y datos, revisar la Isla Dinámica con el teclado abierto y recorrer la interfaz con VoiceOver. [Pruebas de diseño](../tests/browser/test-layout.mjs) · [Pruebas de PWA](../tests/browser/test-pwa.mjs) |

## Criterios para cerrar la beta

1. Completar la cola de 30 minutos en una PWA instalada. Bloquear el iPhone al
   tocar Play y verificar audio, fundido y controles después de la tercera
   pista. Repetir en Wi‑Fi y datos móviles, con Render caliente y en reposo.
2. Medir el arranque y la disponibilidad con 20 pistas variadas. Registrar
   publicación exacta, tiempo hasta audio, duración y fallo. Repetir la muestra
   otro día y comprobar recuperación al cambiar rápido de canción.
3. Probar el IPA vigente en hardware con el iPhone bloqueado, auriculares e
   interrupciones. Comprobar por separado importación de listas
   y Me gusta, reimportación y desconexión de la cuenta.
4. Revisar los permisos del catálogo y la capacidad del servicio antes de
   distribuirlo públicamente. Ver [pendientes vigentes](../PENDIENTES.md).
