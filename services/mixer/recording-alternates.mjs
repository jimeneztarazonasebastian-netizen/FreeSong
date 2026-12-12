// Publicaciones verificadas con el mismo artista, grabación y duración.
export const verifiedRecordingAlternates = Object.freeze({
  kXYiU_JCYtU: 'u-IcadiJCrE', // Linkin Park, Numb de Meteora.
  '5qZQEq_C3vc': 'u-IcadiJCrE', // Numb en Meteora (Bonus Edition), también 3:08.
  '3Z8vF0Ppwa4': 'o_ROEXRusYA'  // FloyyMenor, Peligrosa de EL COMIENZO.
});

export function verifiedRecordingAlternate(videoId) {
  return Object.hasOwn(verifiedRecordingAlternates, videoId) ? verifiedRecordingAlternates[videoId] : null;
}
