import { rm } from 'node:fs/promises';

// La descarga pública vive en www. Capacitor copia toda esa carpeta, incluido
// el instalador anterior. Quitar únicamente la copia generada para Xcode.
if (process.env.CAPACITOR_PLATFORM_NAME === 'ios') {
  await rm(new URL('../ios/App/App/public/FreeSong.ipa', import.meta.url), { force: true });
}
