// src/lib/anthropicClient.ts
let client: any = null;

try {
  // Import dynamique pour éviter les erreurs si le package n'est pas installé
  const Anthropic = require('@anthropic-ai/sdk');
  if (process.env.ANTHROPIC_API_KEY) {
    client = new Anthropic({
      apiKey: process.env.ANTHROPIC_API_KEY,
    });
  }
} catch (error) {
  // Package non installé - le client restera null
  // L'application utilisera OpenAI ou retournera une erreur
  console.warn('[Anthropic] Package @anthropic-ai/sdk non disponible. Installez-le avec: npm install @anthropic-ai/sdk');
}

export default client;
