import { llms } from 'fumadocs-core/source';

import { source } from '@/lib/source';

export const revalidate = false;

export async function GET() {
  // `index()` returns a promise since fumadocs-core 16.15.5; awaiting a plain
  // string is harmless, so this stays correct across both shapes.
  return new Response(await llms(source).index());
}
