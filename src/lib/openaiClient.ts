// src/lib/openaiClient.ts
import OpenAI from 'openai';

let client: OpenAI | null = null;

try {
  // Initialiser le client seulement si la clé API est disponible
  if (process.env.OPENAI_API_KEY) {
    client = new OpenAI({
      apiKey: process.env.OPENAI_API_KEY,
    });
  }
} catch (error) {
  // En cas d'erreur d'initialisation, le client restera null
  console.warn('[OpenAI] Erreur lors de l\'initialisation du client OpenAI:', error);
}

export default client;
