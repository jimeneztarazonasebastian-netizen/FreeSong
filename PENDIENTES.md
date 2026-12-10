# Pendientes de FreeSong

Estado al 10 de diciembre de 2026. La web y la PWA usan la versión 3.9.61.
La descarga del IPA corresponde a 3.9.59, compilación 130. La [auditoría](docs/auditoria.md) contiene la nota,
la evidencia y los límites. El [historial](docs/historial/) conserva las
decisiones y las comprobaciones de revisiones anteriores.

## Antes de declarar estable la versión

- [ ] Completar la cola de 30 minutos en la PWA instalada, bloqueando el iPhone
  inmediatamente tras tocar Play. Confirmar al menos un paso más allá de la
  tercera pista, el fundido y los controles de bloqueo. Repetir con Wi‑Fi,
  datos móviles y Render en reposo. Si falla, guardar el diagnóstico local.
- [x] Simular el gesto de poner de siguiente con una transición preparada o
  ya publicada. La prueba con la PWA oculta conserva la pista elegida cuando
  termina el bloque y falla la continuación.
- [ ] Confirmar en el iPhone físico el gesto de poner de siguiente con un
  bloque activo y comprobar que la canción en curso sigue sonando.
- [x] Medir 20 pistas variadas en Render y repetir los dos fallos. Registrar
  disponibilidad, tiempo al primer segmento y duración. [Resultados](docs/fuentes-render-2026-11-28.md)
- [x] Medir el arranque en frío del servicio de Render. Respondió en 16,63 s.
  [Registro de arranque](docs/fuentes-render-2026-11-28.md#arranque-en-frío-y-diagnóstico-adicional)
- [x] Medir el primer audio en frío con «Numb» y el fundido a «Peligrosa»
  con la PWA oculta. «Numb» empezó a reproducirse en 29,94 s en Chrome.
  [Medición de la cola](docs/fuentes-render-2026-11-28.md#cola-numb--peligrosa-con-la-pwa-oculta)
- [x] Añadir respaldos verificados para «Numb» y «Peligrosa» en la web y
  el mezclador, y excluir Audius de la precarga de YouTube.
- [x] Adelantar el despertar de Render al abrir la PWA de iPhone con
  crossfade activado. Mantener el inicio HLS dentro del toque de Play.
- [x] Mantener el estado de carga durante la recuperación y respetar la
  pausa ante respuestas tardías del respaldo de YouTube.
- [x] Repetir la muestra de disponibilidad de canciones en otro horario y
  medir el arranque desde Buscar. [Resultados de las 20 canciones y «Peligrosa»](docs/prueba-reproduccion-2026-12-10.md)
- [x] Simular inicios cancelados, dos sesiones simultáneas y un reintento tras
  fallar la fuente inicial. La plaza se recupera sin cortar la otra sesión.
- [ ] Confirmar otra fuente de audio completa para «Numb» y «Peligrosa» que
  funcione desde Render. El arranque en frío documentado en la auditoría
  devolvió 502. El 10 de diciembre se completó el fundido en dos pruebas
  posteriores y la disponibilidad siguió variando entre intentos.
  [Mediciones](docs/prueba-reproduccion-2026-12-10.md)
- [x] Actualizar la [descarga pública del IPA](https://freesong-pied.vercel.app/FreeSong.ipa) a 3.9.59, compilación 130.
- [ ] Probar el IPA vigente en hardware, con controles de bloqueo, auriculares,
  llamadas y descargas ya guardadas en modo avión.
- [ ] Probar listas y Me gusta con una cuenta externa. Confirmar que
  reimportar no duplica y que desconectar retira las copias. Verificar el estado
  del consentimiento de Google antes de abrirlo al público.
- [ ] Documentar el catálogo disponible para distribución, revisar los
  permisos de uso y cerrar los puntos de privacidad y capacidad del mezclador.

## Mejoras después de la validación

- [ ] Revisar áreas seguras, teclado, tamaño de texto y VoiceOver en hardware.
- [ ] Separar partes pequeñas de la interfaz y de la lógica de cola de
  `www/app.js` con sus pruebas, para reducir el coste de mantenimiento.
- [ ] Medir la normalización por pista y evaluar descargas nativas en segundo
  plano, velocidad con control de tono y más fuentes de letras.
- [ ] Alinear los disparadores del workflow iOS con las fuentes de CSS,
  generación de JavaScript e iconos. Revisar el flujo de aprobación de cambios
  y el contexto local de compilación Docker.

La ampliación HLS bajo la misma URL, el gesto para encolar de siguiente,
los respaldos de fuente, el diagnóstico local y la importación opcional de
YouTube ya tienen implementación y pruebas automatizadas. La disponibilidad
real en cada dispositivo y proveedor se valida en los puntos anteriores.
