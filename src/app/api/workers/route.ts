import { createWorkers } from '@/lib/queue';

// This endpoint starts the workers
// In production, run workers in a separate process
export async function GET() {
  try {
    const workers = createWorkers();
    return Response.json({ status: 'workers started' });
  } catch (error: any) {
    return Response.json(
      { error: error.message },
      { status: 500 }
    );
  }
}

