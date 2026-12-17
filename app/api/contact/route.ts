import { handleForm } from '@/app/lib/submit';

export async function POST(req: Request) {
  return handleForm(req, 'contact', [
    { name: 'name', max: 100, required: true },
    { name: 'email', kind: 'email', required: true },
    { name: 'subject', max: 150 },
    { name: 'message', max: 2000, required: true },
  ]);
}
