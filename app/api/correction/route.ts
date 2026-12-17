import { handleForm } from '@/app/lib/submit';

export async function POST(req: Request) {
  return handleForm(req, 'correction', [
    { name: 'listing', kind: 'slug', max: 100 },
    { name: 'page', max: 200 },
    { name: 'message', max: 1000, required: true },
    { name: 'email', kind: 'email', max: 120 },
  ]);
}
