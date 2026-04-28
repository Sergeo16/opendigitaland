// src/lib/__tests__/ai.mock.test.ts
import { generateInlineSummary } from '@/lib/ai';

describe('AI mock summary', () => {
  it('returns multi-paragraph French summary with Prochaine étape', async () => {
    const out = await generateInlineSummary({
      currentSituation: "Le client est propriétaire d'une boutique physique de vente de téléphones portables",
      problem: "faible visibilité et mévente",
      desiredSolution: "digitalisation, présence en ligne et canaux numériques",
      budget: "200 000 - 1 000 000 FCFA",
      deadline: "1 mois",
      language: "fr",
    });
    expect(typeof out.summary).toBe('string');
    expect(out.summary).toContain('Prochaine étape');
    expect(out.summary.length).toBeGreaterThan(80);
  });
});
