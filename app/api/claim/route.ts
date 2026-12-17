import { handleForm } from '@/app/lib/submit';

// Only owners and dentist-owners can claim. Everyone else is sent to the invite flow and nothing is stored.
export async function POST(req: Request) {
  return handleForm(
    req,
    'claim',
    [
      { name: 'listing', kind: 'listing', required: true },
      { name: 'name', max: 100, required: true },
      { name: 'role', required: true, oneOf: ['owner', 'associate', 'manager', 'agency'] },
      { name: 'email', kind: 'email', required: true },
      { name: 'mobile', kind: 'phone', max: 30 },
      { name: 'consent', kind: 'check', required: true },
    ],
    { refuse: (v) => (v.role !== 'owner' ? '/thanks/invite-only' : null) },
  );
}
