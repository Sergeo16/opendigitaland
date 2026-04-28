'use client';

import { useEffect } from 'react';

/**
 * Composant qui démarre automatiquement les workers au chargement de l'application
 * En production, les workers devraient être dans un processus séparé
 */
export default function WorkersInitializer() {
  useEffect(() => {
    // Désactivé par défaut sur Vercel (serverless). Activer uniquement si vous avez un vrai runner de workers.
    if (process.env.NEXT_PUBLIC_ENABLE_WORKERS_INIT !== 'true') {
      return;
    }

    // Démarrer les workers une seule fois au chargement
    fetch('/api/workers')
      .then((res) => {
        if (res.ok) {
          console.log('✅ Workers démarrés avec succès');
        } else {
          console.warn('⚠️ Impossible de démarrer les workers:', res.statusText);
        }
      })
      .catch((error) => {
        console.warn('⚠️ Erreur lors du démarrage des workers:', error);
      });
  }, []); // Exécuté une seule fois au montage

  return null; // Ce composant ne rend rien
}

