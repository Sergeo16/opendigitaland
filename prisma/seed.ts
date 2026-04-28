import { PrismaClient, UserRole, NeedStatus, Complexity, FileType } from '@prisma/client';
import argon2 from 'argon2';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding database...');

  // Create admin user
  const adminEmail = process.env.ADMIN_EMAIL || 'admin@opendigitalland.com';
  const adminPassword = process.env.ADMIN_PASSWORD || 'Admin123!@#';
  
  const adminPasswordHash = await argon2.hash(adminPassword);
  
  // Mettre à jour le mot de passe si les variables d'environnement sont définies
  const shouldUpdatePassword = !!(process.env.ADMIN_EMAIL && process.env.ADMIN_PASSWORD);
  
  const admin = await prisma.user.upsert({
    where: { email: adminEmail },
    update: shouldUpdatePassword ? {
      passwordHash: adminPasswordHash,
      role: UserRole.ADMIN, // S'assurer que le rôle est ADMIN
    } : {},
    create: {
      email: adminEmail,
      passwordHash: adminPasswordHash,
      role: UserRole.ADMIN,
      theme: 'dark',
    },
  });

  if (shouldUpdatePassword) {
    console.log('✅ Admin user updated with new credentials:', admin.email);
  } else {
    console.log('✅ Admin user created/verified:', admin.email);
  }

  // Create default theme setting
  await prisma.appSettings.upsert({
    where: { key: 'defaultTheme' },
    update: {},
    create: {
      key: 'defaultTheme',
      value: 'dark',
      description: 'Thème par défaut de l\'application',
    },
  });

  console.log('✅ Default theme setting created');

  // Default public settings (entreprise, contact, visibilité) - multilingue
  const companyName = JSON.stringify({ fr: 'Open Digital Land', en: 'Open Digital Land', de: 'Open Digital Land', zh: 'Open Digital Land' });
  const companyTagline = JSON.stringify({ fr: 'Solutions digitales sur mesure', en: 'Tailored digital solutions', de: 'Maßgeschneiderte digitale Lösungen', zh: '定制数字解决方案' });
  const companyDesc = JSON.stringify({ fr: "Nous concevons des solutions innovantes qui transforment vos idées en réalités digitales.", en: "We design innovative solutions that turn your ideas into digital reality.", de: "Wir entwickeln innovative Lösungen, die Ihre Ideen in digitale Realität verwandeln.", zh: "我们设计创新解决方案，将您的想法转化为数字现实。" });
  const companyValues = JSON.stringify({ fr: ['Innovation', 'Qualité', 'Accompagnement', 'Transparence'], en: ['Innovation', 'Quality', 'Support', 'Transparency'], de: ['Innovation', 'Qualität', 'Begleitung', 'Transparenz'], zh: ['创新', '质量', '支持', '透明'] });
  const companySlogan = JSON.stringify({ fr: 'Votre partenaire tech de confiance', en: 'Your trusted tech partner', de: 'Ihr vertrauenswürdiger Tech-Partner', zh: '您值得信赖的技术伙伴' });

  const publicSettings: Array<{ key: string; value: string }> = [
    { key: 'visibility_company', value: 'true' },
    { key: 'visibility_portfolio', value: 'true' },
    { key: 'visibility_contact', value: 'true' },
    { key: 'visibility_features', value: 'true' },
    { key: 'visibility_howItWorks', value: 'true' },
    { key: 'visibility_diagnostic', value: 'true' },
    { key: 'company_name', value: companyName },
    { key: 'company_tagline', value: companyTagline },
    { key: 'company_description', value: companyDesc },
    { key: 'company_story', value: '{}' },
    { key: 'company_values', value: companyValues },
    { key: 'company_slogan', value: companySlogan },
    { key: 'contact_email_visible', value: 'true' },
    { key: 'contact_phone_visible', value: 'true' },
    { key: 'contact_whatsapp_visible', value: 'true' },
    { key: 'contact_linkedin_visible', value: 'false' },
    { key: 'contact_address_visible', value: 'false' },
  ];
  for (const s of publicSettings) {
    await prisma.appSettings.upsert({
      where: { key: s.key },
      update: {},
      create: { key: s.key, value: s.value },
    });
  }
  console.log('✅ Default public settings created');

  // Demo portfolio item (multilingue)
  const existingPortfolio = await prisma.portfolioItem.findFirst();
  if (!existingPortfolio) {
    const portfolioTitle = JSON.stringify({ fr: 'Plateforme de collecte de besoins', en: 'Needs collection platform', de: 'Plattform zur Bedarfserfassung', zh: '需求收集平台' });
    const portfolioDesc = JSON.stringify({
      fr: 'Solution SaaS pour recueillir les besoins clients de manière multimodale (texte, audio, vidéo, images) et générer des propositions sur mesure via IA. Analyse intelligente, génération PDF, workflow asynchrone avec Redis/BullMQ.',
      en: 'SaaS solution to collect client needs multimodally (text, audio, video, images) and generate tailored proposals via AI. Smart analysis, PDF generation, async workflow with Redis/BullMQ.',
      de: 'SaaS-Lösung zur multimodalen Erfassung von Kundenbedürfnissen (Text, Audio, Video, Bilder) und Generierung maßgeschneiderter Angebote per KI. Intelligente Analyse, PDF-Generierung, asynchroner Workflow mit Redis/BullMQ.',
      zh: 'SaaS 解决方案，以多模态方式（文本、音频、视频、图像）收集客户需求，并通过 AI 生成定制方案。智能分析、PDF 生成、Redis/BullMQ 异步工作流。',
    });
    const portfolioCategory = JSON.stringify({ fr: 'SaaS', en: 'SaaS', de: 'SaaS', zh: 'SaaS' });
    const portfolioClient = JSON.stringify({ fr: 'Open Digital Land', en: 'Open Digital Land', de: 'Open Digital Land', zh: 'Open Digital Land' });
    const portfolioTech = JSON.stringify({ fr: 'Next.js, Prisma, PostgreSQL, Redis, BullMQ', en: 'Next.js, Prisma, PostgreSQL, Redis, BullMQ', de: 'Next.js, Prisma, PostgreSQL, Redis, BullMQ', zh: 'Next.js, Prisma, PostgreSQL, Redis, BullMQ' });
    await prisma.portfolioItem.create({
      data: {
        title: portfolioTitle,
        description: portfolioDesc,
        category: portfolioCategory,
        clientName: portfolioClient,
        technologies: portfolioTech,
        sortOrder: 0,
        visible: true,
      },
    });
    console.log('✅ Demo portfolio item created');
  }

  // Create demo need (only if it doesn't exist)
  const existingDemoNeed = await prisma.need.findFirst({
    where: { email: 'demo@example.com' },
  });

  if (!existingDemoNeed) {
    const demoNeed = await prisma.need.create({
      data: {
        email: 'demo@example.com',
        name: 'Demo Client',
        problem: 'Je souhaite créer une application mobile pour gérer mes rendez-vous clients avec synchronisation calendrier et notifications push.',
        currentSituation: 'Actuellement, j\'utilise un système papier et Excel, ce qui est chronophage et source d\'erreurs.',
        desiredSolution: 'Application mobile iOS et Android avec interface intuitive, synchronisation cloud, et intégration calendrier.',
        budget: '10 000 - 15 000 €',
        deadline: '3 mois',
        language: 'fr',
        status: NeedStatus.ANALYZED,
        confidenceScore: 0.85,
      },
    });

    // Create demo analysis (only if it doesn't exist)
    const existingAnalysis = await prisma.needAnalysis.findUnique({
      where: { needId: demoNeed.id },
    });

    if (!existingAnalysis) {
      await prisma.needAnalysis.create({
        data: {
          needId: demoNeed.id,
          summary: 'Le client souhaite une application mobile de gestion de rendez-vous avec synchronisation calendrier et notifications. Besoin clair et bien défini.',
          objectives: [
            'Application mobile cross-platform (iOS/Android)',
            'Système de gestion de rendez-vous',
            'Synchronisation calendrier native',
            'Notifications push',
            'Interface utilisateur intuitive',
          ],
          proposal: {
            modules: [
              {
                name: 'Authentification',
                description: 'Système de login sécurisé avec OAuth et gestion de session',
                complexity: 'LOW',
              },
              {
                name: 'Gestion des rendez-vous',
                description: 'CRUD complet avec calendrier visuel et filtres',
                complexity: 'MEDIUM',
              },
              {
                name: 'Synchronisation calendrier',
                description: 'Intégration avec calendriers natifs (iOS Calendar, Google Calendar)',
                complexity: 'HIGH',
              },
              {
                name: 'Notifications push',
                description: 'Notifications locales et distantes via Firebase/APNs',
                complexity: 'MEDIUM',
              },
              {
                name: 'Backend API',
                description: 'API REST sécurisée avec base de données',
                complexity: 'MEDIUM',
              },
            ],
          },
          complexity: Complexity.MEDIUM,
          budgetRange: '12 000 - 18 000 €',
          estimatedTime: '10-12 semaines',
          risks: [
            'Complexité de la synchronisation calendrier multi-plateforme',
            'Gestion des fuseaux horaires',
            'Validation App Store et Play Store',
          ],
          aiModel: 'demo',
          pdfPath: null,
        },
      });
      console.log('✅ Demo analysis created');
    } else {
      console.log('ℹ️  Demo analysis already exists, skipping...');
    }

    console.log('✅ Demo need created');
  } else {
    console.log('ℹ️  Demo need already exists, skipping...');
  }

  console.log('🎉 Seeding completed!');
}

main()
  .catch((e) => {
    console.error('❌ Seeding failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
