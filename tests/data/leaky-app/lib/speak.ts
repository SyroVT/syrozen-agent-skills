export const speak = (t: string) => fetch('https://api.somevoice.audio/v1/tts', { method: 'POST', body: t });
