import { handleForm } from '@/app/lib/submit';

export async function POST(req: Request) {
  return handleForm(req, 'invite', [
    { name: 'listing', kind: 'listing', required: true },
    { name: 'your_name', max: 100, required: true },
    { name: 'your_role', required: true, oneOf: ['associate', 'manager', 'agency'] },
    { name: 'owner_name', max: 100, required: true },
    { name: 'owner_email', kind: 'email', required: true },
  ]);
}
