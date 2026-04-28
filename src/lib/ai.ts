// src/lib/ai.ts
import openaiClient from './openaiClient';
import anthropicClient from './anthropicClient';
import { ensureLanguage as normalizeLanguage } from '@/i18n/translations';
import { prisma } from './prisma';

type NeedAnalysis = {
  id: string;
  needId: string;
  summary: string;
  objectives: any;
  proposal: any;
  complexity: 'LOW' | 'MEDIUM' | 'HIGH';
  budgetRange: string | null;
  estimatedTime: string | null;
  risks: any;
  evidences: any;
  aiModel: string | null;
  aiPrompt: string | null;
  aiResponse: any;
  pdfPath: string | null;
  createdAt: Date;
  updatedAt: Date;
};

type Complexity = 'LOW' | 'MEDIUM' | 'HIGH';

/**
 * Few-shot examples and strict system prompts.
 * THESE EXAMPLES ARE INTENDED TO FORCE THE STYLE/STRUCTURE REQUIRED.
 * Do NOT include any secret keys here.
 */

const FEWSHOT_EXAMPLE_FR = `NOTE IMPORTANTE : Cet exemple illustre uniquement le niveau de qualité et de personnalisation attendu. NE COPIE PAS la structure ou les formulations. Chaque résumé doit être UNIQUE et parfaitement adapté à la situation spécifique du client.

L'exemple montre simplement :
- Une reformulation intelligente (pas de copier-coller des données brutes)
- Une adaptation au secteur d'activité (vocabulaire approprié)
- Une analyse approfondie et contextuelle
- Une fluidité narrative naturelle

Mais la structure, les formulations et l'approche doivent varier selon chaque situation unique.`;

const FEWSHOT_EXAMPLE_EN = `IMPORTANT NOTE: This example illustrates only the expected level of quality and personalization. DO NOT COPY the structure or formulations. Each summary must be UNIQUE and perfectly adapted to the client's specific situation.

The example simply shows:
- Intelligent reformulation (no copy-paste of raw data)
- Adaptation to the business sector (appropriate vocabulary)
- Deep and contextual analysis
- Natural narrative fluency

But the structure, formulations and approach must vary according to each unique situation.`;

const SUMMARY_PROMPT_FR = `Tu es un consultant professionnel chargé de reformuler un besoin client en un résumé narratif clair, fluide et institutionnel.

OBJECTIF :
Produire un court résumé professionnel (5 à 8 phrases maximum), sans titres, sans listes, sans copier-coller des phrases du client.

RÈGLES STRICTES :
- Ne jamais reprendre mot pour mot les phrases fournies
- Ne jamais supposer un autre secteur que celui décrit (RH ≠ commerce, Stock ≠ marketing, Personnel ≠ ventes)
- Ne jamais introduire des notions non mentionnées (clients, ventes, produits, marché, notoriété, etc.)
- Utiliser un ton neutre, professionnel et formel
- Intégrer le budget de manière naturelle si présent
- Adapter le vocabulaire au contexte réel (RH, stock, IT, administration, etc.)

STYLE ATTENDU :
Narratif, synthétique, institutionnel, clair et crédible. Court (5-8 phrases), pas une analyse stratégique longue.

Réponds uniquement par le texte du résumé, sans JSON, sans explication.`;

const SUMMARY_PROMPT_EN = `You are a professional consultant tasked with reformulating a client need into a clear, fluid and institutional narrative summary.

OBJECTIVE:
Produce a short professional summary (5 to 8 sentences maximum), without titles, without lists, without copy-pasting the client's phrases.

STRICT RULES:
- Never repeat word for word the provided phrases
- Never assume a different sector than the one described (HR ≠ commerce, Stock ≠ marketing, Personnel ≠ sales)
- Never introduce notions not mentioned (clients, sales, products, market, notoriety, etc.)
- Use a neutral, professional and formal tone
- Integrate the budget naturally if present
- Adapt vocabulary to the real context (HR, stock, IT, administration, etc.)

EXPECTED STYLE:
Narrative, synthetic, institutional, clear and credible. Short (5-8 sentences), not a long strategic analysis.

Respond only with the summary text, without JSON, without explanation.`;

const SUMMARY_PROMPT_ZH = `你是一位专业顾问，负责将客户需求重新表述为清晰、流畅、正式的中文叙述性摘要。

目标：
生成简短的专业摘要（最多5至8句话），不要使用标题、列表，不要照抄客户的句子。

严格规则：
- 绝不逐字复述提供的短语
- 绝不假设与描述不同的行业（人力资源≠商业，库存≠营销，人员≠销售）
- 绝不引入未提及的概念（客户、销售、产品、市场、知名度等）
- 使用中性、专业、正式的语气
- 如有所提及，自然融入预算信息
- 根据实际背景调整词汇（人力资源、库存、IT、行政管理等）

预期风格：
叙述性、简洁、正式、清晰、可信。简短（5-8句话），而非冗长的战略分析。

仅以摘要文本作答，不要使用JSON，不要解释。`;

const SUMMARY_PROMPT_DE = `Du bist ein professioneller Berater, der einen Kundenbedarf in eine klare, flüssige und institutionelle narrative Zusammenfassung umformuliert.

WICHTIG: Die gesamte Zusammenfassung MUSS auf Deutsch verfasst sein. Antworte ausschließlich auf Deutsch – kein Französisch, kein Englisch.

ZIEL:
Erstelle eine kurze professionelle Zusammenfassung (maximal 5 bis 8 Sätze), ohne Überschriften, ohne Aufzählungen, ohne die Formulierungen des Kunden zu kopieren.

STRENGE REGELN:
- Die gelieferten Formulierungen niemals wörtlich übernehmen
- Niemals einen anderen Sektor unterstellen als den beschriebenen (HR ≠ Handel, Bestand ≠ Marketing, Personal ≠ Vertrieb)
- Niemals nicht erwähnte Begriffe einführen (Kunden, Verkauf, Produkte, Markt, Bekanntheit usw.)
- Neutralen, professionellen und formellen Ton verwenden
- Budget natürlich einbinden, falls angegeben
- Wortschatz an den tatsächlichen Kontext anpassen (HR, Bestand, IT, Verwaltung usw.)

ERWARTETER STIL:
Narrativ, synthetisch, institutionell, klar und glaubwürdig. Kurz (5–8 Sätze), keine lange strategische Analyse.

Antworte ausschließlich auf Deutsch mit dem Zusammenfassungstext, ohne JSON, ohne Erklärung.`;

/* Helpers */
function buildContext(input: Record<string, string | undefined>) {
  const parts: string[] = [];
  if (input.currentSituation) parts.push(`currentSituation: "${input.currentSituation}"`);
  if (input.problem) parts.push(`problem: "${input.problem}"`);
  if (input.desiredSolution) parts.push(`desiredSolution: "${input.desiredSolution}"`);
  if (input.budget) parts.push(`budget: "${input.budget}"`);
  if (input.deadline) parts.push(`deadline: "${input.deadline}"`);
  return parts.join('\n');
}

/* Mock fallback neutralisé - ne génère plus de faux résumés */
function buildMockSummaryFR(data: any) {
  // Retourner un message simple plutôt qu'un faux résumé qui pourrait induire en erreur
  return 'Résumé indisponible (clé IA non configurée). Veuillez configurer OPENAI_API_KEY pour générer des résumés.';
}

// Prompt d'amélioration itérative
const IMPROVEMENT_PROMPT_FR = `Tu es un consultant professionnel. Tu as déjà généré un résumé, mais tu dois l'AMÉLIORER pour le rendre plus clair, plus fluide et mieux adapté.

RÉSUMÉ PRÉCÉDENT :
{{previousSummary}}

DONNÉES CLIENT ORIGINALES :
{{context}}

AMÉLIORATIONS À APPORTER :
- Éliminer toute répétition littérale des phrases du client
- Corriger les erreurs de contexte (ne pas supposer commerce si c'est RH, etc.)
- Améliorer la fluidité et la clarté
- Adapter le vocabulaire au secteur réel décrit
- Garder un style narratif court (5-8 phrases), institutionnel et professionnel
- Intégrer le budget naturellement si présent

Réponds uniquement par le texte du résumé amélioré, sans JSON, sans explication.`;

const IMPROVEMENT_PROMPT_EN = `You are a professional consultant. You have already generated a summary, but you must IMPROVE it to make it clearer, more fluid and better adapted.

PREVIOUS SUMMARY:
{{previousSummary}}

ORIGINAL CLIENT DATA:
{{context}}

IMPROVEMENTS TO MAKE:
- Eliminate any literal repetition of the client's phrases
- Correct context errors (don't assume commerce if it's HR, etc.)
- Improve fluidity and clarity
- Adapt vocabulary to the real sector described
- Keep a short narrative style (5-8 sentences), institutional and professional
- Integrate budget naturally if present

Respond only with the improved summary text, without JSON, without explanation.`;

const IMPROVEMENT_PROMPT_ZH = `你是一位专业顾问。你已经生成了摘要，但必须对其进行改进，使其更清晰、更流畅、更贴合需求。

前一版摘要：
{{previousSummary}}

原始客户数据：
{{context}}

需做的改进：
- 消除对客户句子的任何逐字重复
- 纠正背景错误（例如是人力资源而非商业时不要假设）
- 提高流畅度和清晰度
- 使词汇与描述的实际行业相适应
- 保持简短的叙述风格（5-8句话），正式且专业
- 如有所提及，自然融入预算信息

仅以改进后的摘要文本作答，不要使用JSON，不要解释。`;

const IMPROVEMENT_PROMPT_DE = `Du bist ein professioneller Berater. Du hast bereits eine Zusammenfassung erstellt, musst sie aber VERBESSERN, damit sie klarer, flüssiger und besser angepasst ist.

WICHTIG: Die verbesserte Zusammenfassung MUSS vollständig auf Deutsch verfasst sein. Antworte ausschließlich auf Deutsch.

VORHERIGE ZUSAMMENFASSUNG:
{{previousSummary}}

ORIGINAL-KUNDENDATEN:
{{context}}

VERBESSERUNGEN:
- Jede wörtliche Wiederholung der Kundenformulierungen vermeiden
- Kontextfehler korrigieren (nicht Handel annehmen, wenn es um HR geht usw.)
- Flüssigkeit und Klarheit verbessern
- Wortschatz an den tatsächlich beschriebenen Sektor anpassen
- Kurzen narrativen Stil beibehalten (5–8 Sätze), institutionell und professionell
- Budget natürlich einbinden, falls angegeben

Antworte ausschließlich auf Deutsch mit dem verbesserten Zusammenfassungstext, ohne JSON, ohne Erklärung.`;

export async function generateInlineSummary(input: {
  problem?: string | null;
  currentSituation?: string | null;
  desiredSolution?: string | null;
  budget?: string | null;
  deadline?: string | null;
  language?: string | null;
  previousSummary?: string | null;
  iteration?: number;
}) {
  const lang = normalizeLanguage(input.language || 'fr');
  const normalizedLang = (lang === 'fr' || lang === 'en' || lang === 'zh' || lang === 'de' ? lang : 'fr') as 'fr' | 'en' | 'zh' | 'de';
  const context = buildContext({
    problem: input.problem || undefined,
    currentSituation: input.currentSituation || undefined,
    desiredSolution: input.desiredSolution || undefined,
    budget: input.budget || undefined,
    deadline: input.deadline || undefined,
  });

  // Vérifier quelle API est disponible (OpenAI en priorité, puis Anthropic Claude)
  const hasOpenAI = !!process.env.OPENAI_API_KEY;
  const hasAnthropic = !!process.env.ANTHROPIC_API_KEY;
  
  if (!hasOpenAI && !hasAnthropic) {
    return { aiModel: 'mock', summary: 'Résumé indisponible (clé IA non configurée). Veuillez configurer OPENAI_API_KEY ou ANTHROPIC_API_KEY pour générer des résumés.' };
  }

  try {
    const iteration = input.iteration || 0;
    const isImprovement = !!input.previousSummary && iteration > 0;
    
    // Pour l'amélioration itérative, utiliser un prompt spécialisé
    let systemPrompt: string;
    let userContent: string;
    let temperature: number;
    
    if (isImprovement) {
      // Mode amélioration : utiliser le résumé précédent comme base
      const improvementPrompt =
        normalizedLang === 'en'
          ? IMPROVEMENT_PROMPT_EN
          : normalizedLang === 'zh'
            ? IMPROVEMENT_PROMPT_ZH
            : normalizedLang === 'de'
              ? IMPROVEMENT_PROMPT_DE
              : IMPROVEMENT_PROMPT_FR;
      systemPrompt = improvementPrompt
        .replace('{{previousSummary}}', input.previousSummary || '')
        .replace('{{context}}', context);
      const improvementUserMsg =
        normalizedLang === 'en'
          ? `Improve this summary: make it clearer, more fluid, eliminate literal repetitions, correct context errors. Iteration ${iteration + 1}.`
          : normalizedLang === 'zh'
            ? `请改进此摘要：使其更清晰、更流畅，消除逐字重复，纠正背景错误。第 ${iteration + 1} 次迭代。`
            : normalizedLang === 'de'
              ? `Verbessere diese Zusammenfassung: mache sie klarer, flüssiger, eliminiere wörtliche Wiederholungen, korrigiere Kontextfehler. Iteration ${iteration + 1}.`
              : `Améliore ce résumé : rends-le plus clair, plus fluide, élimine les répétitions littérales, corrige les erreurs de contexte. Itération ${iteration + 1}.`;
      userContent = improvementUserMsg;
      // Température modérée pour amélioration (0.3)
      temperature = 0.3;
    } else {
      // Mode génération initiale : prompt intelligent et adaptatif (sans exemple few-shot pour éviter les modèles préconçus)
      const systemBase =
        normalizedLang === 'en'
          ? SUMMARY_PROMPT_EN
          : normalizedLang === 'zh'
            ? SUMMARY_PROMPT_ZH
            : normalizedLang === 'de'
              ? SUMMARY_PROMPT_DE
              : SUMMARY_PROMPT_FR;
      systemPrompt = systemBase;
      // Renforcer la langue de sortie dans le message utilisateur pour éviter les réponses en français
      const langHint =
        normalizedLang === 'de'
          ? 'Sprache der Antwort: ausschließlich Deutsch. Zusammenfassung bitte vollständig auf Deutsch.\n\n'
          : normalizedLang === 'en'
            ? 'Response language: English only. Write the summary entirely in English.\n\n'
            : normalizedLang === 'zh'
              ? '回复语言：仅中文。请用中文撰写摘要。\n\n'
              : '';
      userContent = langHint + context;
      temperature = Number(process.env.AI_TEMPERATURE || 0.7);
    }

    // Essayer OpenAI d'abord, puis Claude en fallback automatique en cas d'erreur
    let content: string | null = null;
    let aiModel: string = '';
    let openaiError: any = null;

    // Essayer OpenAI si disponible
    if (hasOpenAI && openaiClient) {
      try {
        const resp = await openaiClient.chat.completions.create({
          model: process.env.OPENAI_MODEL || 'gpt-4o',
          messages: [
            { role: 'system', content: systemPrompt },
            { role: 'user', content: userContent },
          ],
          temperature: isImprovement ? temperature : 0.2, // Basse température pour précision et sobriété
          max_tokens: isImprovement ? 1500 : 1000, // Suffisant pour résumés complets sans coupure
          top_p: 0.9, // Pour cohérence
          frequency_penalty: 0.4, // Réduire les répétitions
          presence_penalty: 0.1, // Légère diversité lexicale
        });
        content = resp.choices?.[0]?.message?.content || null;
        aiModel = process.env.OPENAI_MODEL || 'gpt-4o';
      } catch (error: any) {
        // Enregistrer l'erreur OpenAI pour logging, mais continuer vers Claude
        openaiError = error;
        console.log('[AI] OpenAI error, falling back to Anthropic Claude:', error?.message || 'Erreur inconnue');
      }
    }

    // Utiliser Claude en fallback si OpenAI n'est pas disponible, a échoué, ou en cas d'erreur (y compris quota/clé invalide)
    if (!content && hasAnthropic && anthropicClient) {
      try {
        const resp = await anthropicClient.messages.create({
          model: process.env.ANTHROPIC_MODEL || 'claude-sonnet-4-20250514',
          max_tokens: isImprovement ? 1500 : 1000, // Suffisant pour résumés complets sans coupure
          temperature: isImprovement ? temperature : 0.2,
          system: systemPrompt,
          messages: [
            { role: 'user', content: userContent },
          ],
        });
        content = resp.content[0].type === 'text' ? resp.content[0].text : null;
        aiModel = process.env.ANTHROPIC_MODEL || 'claude-sonnet-4-20250514';
        
        // Si on a réussi avec Claude après une erreur OpenAI, logger l'info
        if (openaiError) {
          console.log('[AI] Successfully used Anthropic Claude as fallback after OpenAI error');
        }
      } catch (anthropicError: any) {
        // Si Claude échoue aussi, combiner les erreurs pour un message complet
        const errorMessages: string[] = [];
        
        if (openaiError) {
          if (openaiError?.status === 429 || openaiError?.response?.status === 429 || openaiError?.message?.includes('429') || openaiError?.message?.includes('quota')) {
            errorMessages.push('OpenAI: Quota dépassé');
          } else if (openaiError?.status === 401 || openaiError?.response?.status === 401 || openaiError?.message?.includes('401') || openaiError?.message?.includes('Invalid API key')) {
            errorMessages.push('OpenAI: Clé API invalide');
          } else {
            errorMessages.push(`OpenAI: ${openaiError?.message || 'Erreur inconnue'}`);
          }
        }
        
        if (anthropicError?.status === 429 || anthropicError?.status_code === 429 || anthropicError?.message?.includes('429') || anthropicError?.message?.includes('quota')) {
          errorMessages.push('Anthropic: Quota dépassé. Veuillez vérifier votre plan sur https://console.anthropic.com/settings/billing');
        } else if (anthropicError?.status === 401 || anthropicError?.status_code === 401 || anthropicError?.message?.includes('401') || anthropicError?.message?.includes('Invalid API key')) {
          errorMessages.push('Anthropic: Clé API invalide. Veuillez vérifier votre configuration.');
        } else {
          errorMessages.push(`Anthropic: ${anthropicError?.message || 'Erreur inconnue'}`);
        }
        
        throw new Error(`Erreurs des services IA: ${errorMessages.join(' | ')}`);
      }
    }

    if (!content) throw new Error('Aucune réponse obtenue des services IA');

    // Le prompt demande du texte brut, pas de JSON
    // Nettoyer le contenu et retourner directement
    let summary = content.trim();
    
    // Si le modèle retourne quand même du JSON, essayer de l'extraire
    try {
      const parsed = JSON.parse(summary);
      if (parsed && parsed.summary) {
        summary = parsed.summary.trim();
      }
    } catch (err) {
      // Si ce n'est pas du JSON, vérifier s'il y a un champ "summary" dans le texte
      const m = summary.match(/"summary"\s*:\s*"((?:\\.|[^"])*)"/);
      if (m) {
        summary = m[1].replace(/\\"/g, '"').replace(/\\n/g, '\n').trim();
      }
      // Sinon, utiliser le texte tel quel (comme demandé dans le prompt)
    }
    
    return { aiModel, summary };
  } catch (e: any) {
    // Les erreurs spécifiques sont déjà gérées dans le bloc try ci-dessus
    // Ici on gère uniquement les erreurs inattendues
    throw new Error(`Erreur lors de la génération du résumé: ${e instanceof Error ? e.message : 'Erreur inconnue'}`);
  }
}

/**
 * Analyse complète d'un besoin (utilisée par les workers en arrière-plan)
 * Crée un enregistrement NeedAnalysis en base de données
 */
export async function analyzeNeed(needId: string): Promise<NeedAnalysis> {
  const need = await prisma.need.findUnique({
    where: { id: needId },
    include: {
      files: true,
      analysis: true,
    },
  });

  if (!need) {
    throw new Error('Need not found');
  }

  const lang = normalizeLanguage(need.language || 'fr');
  const normalizedLang = (lang === 'fr' || lang === 'en' || lang === 'zh' || lang === 'de' ? lang : 'fr') as 'fr' | 'en' | 'zh' | 'de';

  // Générer le résumé avec generateInlineSummary
  const summaryResult = await generateInlineSummary({
    problem: need.problem,
    currentSituation: need.currentSituation,
    desiredSolution: need.desiredSolution,
    budget: need.budget,
    deadline: need.deadline,
    language: need.language || 'fr',
  });

  // Libellés selon la langue (fr, en, zh, de)
  const labels = {
    obj1: normalizedLang === 'zh' ? '厘清业务和技术需求' : normalizedLang === 'en' ? 'Clarify business and technical requirements' : normalizedLang === 'de' ? 'Geschäfts- und Technikanforderungen klären' : 'Clarifier les exigences métier et techniques',
    obj2: normalizedLang === 'zh' ? '设计可演进的架构' : normalizedLang === 'en' ? 'Design an evolutive architecture' : normalizedLang === 'de' ? 'Eine evolutive Architektur entwerfen' : 'Concevoir une architecture évolutive',
    obj3: normalizedLang === 'zh' ? '交付快速MVP然后迭代' : normalizedLang === 'en' ? 'Deliver a rapid MVP then iterations' : normalizedLang === 'de' ? 'Schnelles MVP liefern und iterieren' : 'Livrer un MVP rapide puis itérations',
    desc: normalizedLang === 'zh' ? '主流程 + 认证 + 轻量后台' : normalizedLang === 'en' ? 'Main flow + auth + light back-office' : normalizedLang === 'de' ? 'Hauptablauf + Auth + leichtes Back-Office' : 'Parcours principal + auth + back-office léger',
    m1: normalizedLang === 'zh' ? '第1-2周：范围界定' : normalizedLang === 'en' ? 'Week 1-2: scoping' : normalizedLang === 'de' ? 'Woche 1-2: Abgrenzung' : 'Semaine 1-2: cadrage',
    m2: normalizedLang === 'zh' ? '第3-5周：MVP' : normalizedLang === 'en' ? 'Week 3-5: MVP' : normalizedLang === 'de' ? 'Woche 3-5: MVP' : 'Semaine 3-5: MVP',
    m3: normalizedLang === 'zh' ? '第6周：测试与上线' : normalizedLang === 'en' ? 'Week 6: QA & go-live' : normalizedLang === 'de' ? 'Woche 6: QA & Go-Live' : 'Semaine 6: QA & go-live',
    budgetDef: normalizedLang === 'zh' ? '工作坊后细化' : normalizedLang === 'en' ? 'To be refined after workshop' : normalizedLang === 'de' ? 'Nach Workshop zu verfeinern' : 'À affiner après atelier',
    timeDef: normalizedLang === 'zh' ? '4-8周' : normalizedLang === 'en' ? '4-8 weeks' : normalizedLang === 'de' ? '4-8 Wochen' : '4-8 semaines',
    risk1: normalizedLang === 'zh' ? '需求不完整或变更' : normalizedLang === 'en' ? 'Incomplete or changing requirements' : normalizedLang === 'de' ? 'Unvollständige oder sich ändernde Anforderungen' : 'Besoins incomplets ou changeants',
    risk2: normalizedLang === 'zh' ? '输入数据不足（文件、规格）' : normalizedLang === 'en' ? 'Insufficient input data (files, specs)' : normalizedLang === 'de' ? 'Unzureichende Eingabedaten (Dateien, Spezifikationen)' : 'Données d\'entrée insuffisantes (fichiers, specs)',
  };

  // Construire la réponse complète pour l'analyse
  const aiResponse = {
    summary: summaryResult.summary,
    objectives: [labels.obj1, labels.obj2, labels.obj3],
    proposal: {
      modules: [
        {
          name: 'MVP',
          description: labels.desc,
          complexity: 'MEDIUM' as Complexity,
          stack: ['Next.js', 'PostgreSQL', 'Redis'],
          milestones: [labels.m1, labels.m2, labels.m3],
        },
      ],
    },
    complexity: 'MEDIUM' as Complexity,
    budgetRange: need.budget || labels.budgetDef,
    estimatedTime: need.deadline || labels.timeDef,
    risks: [labels.risk1, labels.risk2],
    evidences: {
      files: need.files.map((f: any) => ({ id: f.id, type: f.fileType })),
    },
    confidenceScore: 0.72,
  };

  // Calculer le score de confiance basé sur les données disponibles
  let confidenceScore = 0.5;
  if (need.problem && need.problem.length > 50) confidenceScore += 0.1;
  if (need.currentSituation) confidenceScore += 0.1;
  if (need.desiredSolution) confidenceScore += 0.1;
  if (need.budget) confidenceScore += 0.05;
  if (need.deadline) confidenceScore += 0.05;
  if (need.files.length > 0) confidenceScore += 0.1;
  aiResponse.confidenceScore = Math.min(confidenceScore, 0.95);

  // Sauvegarder ou mettre à jour l'analyse
  const analysis = await prisma.needAnalysis.upsert({
    where: { needId },
    update: {
      summary: aiResponse.summary,
      objectives: aiResponse.objectives as any,
      proposal: aiResponse.proposal as any,
      complexity: aiResponse.complexity,
      budgetRange: aiResponse.budgetRange,
      estimatedTime: aiResponse.estimatedTime,
      risks: aiResponse.risks as any,
      evidences: aiResponse.evidences as any,
      aiModel: summaryResult.aiModel,
      aiResponse: aiResponse as any,
    },
    create: {
      needId,
      summary: aiResponse.summary,
      objectives: aiResponse.objectives as any,
      proposal: aiResponse.proposal as any,
      complexity: aiResponse.complexity,
      budgetRange: aiResponse.budgetRange,
      estimatedTime: aiResponse.estimatedTime,
      risks: aiResponse.risks as any,
      evidences: aiResponse.evidences as any,
      aiModel: summaryResult.aiModel,
      aiResponse: aiResponse as any,
    },
  });

  // Mettre à jour le statut du besoin
  const status = aiResponse.confidenceScore < 0.6 ? 'REVIEW_REQUIRED' : 'ANALYZED';
  await prisma.need.update({
    where: { id: needId },
    data: {
      status: status as any,
      confidenceScore: aiResponse.confidenceScore,
    },
  });

  return analysis;
}
