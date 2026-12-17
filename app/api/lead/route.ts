import { handleForm } from '@/app/lib/submit';

export async function POST(req: Request) {
  return handleForm(req, 'lead', [
    { name: 'city', kind: 'slug', required: true },
    { name: 'zip', max: 10, required: true },
    { name: 'need', max: 60, required: true },
    { name: 'insurance', max: 60, required: true },
    { name: 'timing', max: 60, required: true },
    { name: 'contact', max: 120, required: true },
    { name: 'consent', kind: 'check', required: true },
  ]);
}
