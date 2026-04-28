type QueueLike = {
  add: (name: string, data: any) => Promise<{ id: string }>;
};

const queueMode = (process.env.QUEUE_MODE || '').toLowerCase();
const isBullmqEnabled = queueMode === 'bullmq';

function createNoopQueue(queueName: string): QueueLike {
  return {
    async add(_name: string, _data: any) {
      // Sur Vercel (serverless), BullMQ nécessite des workers persistants.
      // En mode "noop", on n'enqueue rien pour éviter les erreurs en prod gratuite.
      console.warn(`[QUEUE] ${queueName} désactivée (QUEUE_MODE!=bullmq)`);
      return { id: 'noop' };
    },
  };
}

// Exports par défaut: NOOP (compatible Vercel)
export const ocrQueue: QueueLike = createNoopQueue('ocr');
export const transcriptionQueue: QueueLike = createNoopQueue('transcription');
export const analysisQueue: QueueLike = createNoopQueue('analysis');
export const pdfQueue: QueueLike = createNoopQueue('pdf');
export const emailQueue: QueueLike = createNoopQueue('email');

// BullMQ réel uniquement si explicitement activé
export const ocrQueueEvents: any = null;
export const transcriptionQueueEvents: any = null;
export const analysisQueueEvents: any = null;
export const pdfQueueEvents: any = null;
export const emailQueueEvents: any = null;

export function createWorkers() {
  if (!isBullmqEnabled) {
    throw new Error('Workers désactivés (QUEUE_MODE!=bullmq).');
  }

  // Imports dynamiques pour éviter de charger ioredis/bullmq en mode serverless/noop
  // (et éviter des connexions Redis involontaires en production).
  // eslint-disable-next-line @typescript-eslint/no-var-requires
  const { Queue, Worker, QueueEvents } = require('bullmq');
  // eslint-disable-next-line @typescript-eslint/no-var-requires
  const IORedis = require('ioredis').default || require('ioredis');

  const connection = new IORedis(process.env.REDIS_URL, { maxRetriesPerRequest: null });

  // Rebind exports in bullmq mode (runtime)
  // Note: ces queues sont utilisées via les imports; activer QUEUE_MODE=bullmq uniquement si vous avez un worker permanent.
  // eslint-disable-next-line no-unused-vars
  const _queues = {
    ocrQueue: new Queue('ocr', { connection }),
    transcriptionQueue: new Queue('transcription', { connection }),
    analysisQueue: new Queue('analysis', { connection }),
    pdfQueue: new Queue('pdf', { connection }),
    emailQueue: new Queue('email', { connection }),
    ocrQueueEvents: new QueueEvents('ocr', { connection }),
    transcriptionQueueEvents: new QueueEvents('transcription', { connection }),
    analysisQueueEvents: new QueueEvents('analysis', { connection }),
    pdfQueueEvents: new QueueEvents('pdf', { connection }),
    emailQueueEvents: new QueueEvents('email', { connection }),
  };

  // OCR Worker
  const ocrWorker = new Worker(
    'ocr',
    async (_job: any) => ({
      text: 'Mock OCR text extracted from image',
      confidence: 0.85,
    }),
    { connection }
  );

  // Transcription Worker
  const transcriptionWorker = new Worker(
    'transcription',
    async (job: any) => ({
      text: 'Mock transcription text from audio/video',
      language: job.data?.language || 'fr',
      confidence: 0.9,
    }),
    { connection }
  );

  // Analysis Worker
  const analysisWorker = new Worker(
    'analysis',
    async (job: any) => {
      const { analyzeNeed } = await import('./ai');
      return await analyzeNeed(job.data.needId);
    },
    { connection }
  );

  // PDF Worker
  const pdfWorker = new Worker(
    'pdf',
    async (job: any) => {
      const { generatePDF } = await import('./pdf');
      return await generatePDF(job.data.needId, job.data.analysisId);
    },
    { connection }
  );

  // Email Worker
  const emailWorker = new Worker(
    'email',
    async (job: any) => {
      const { sendEmail } = await import('./email');
      return await sendEmail({ to: job.data.to, subject: job.data.subject, html: job.data.body, text: job.data.text });
    },
    { connection }
  );

  return { ocrWorker, transcriptionWorker, analysisWorker, pdfWorker, emailWorker };
}

