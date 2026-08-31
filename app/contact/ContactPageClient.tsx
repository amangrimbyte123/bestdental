'use client';

import { useState } from 'react';
import type { BasicInfo } from '../lib/database';

export default function ContactPageClient({ basicInfo }: { basicInfo: Partial<BasicInfo> | null }) {
  const siteName = basicInfo?.siteName || 'Best Dental';
  const supportEmail = basicInfo?.supportEmail || 'hello@bestdental.example.com';
  const businessAddress = basicInfo?.businessAddress || 'California, United States';
  const primaryColor = basicInfo?.primaryColor || '#0E7C7B';
  const secondaryColor = basicInfo?.secondaryColor || '#F4A259';

  const [form, setForm] = useState({ name: '', email: '', subject: '', message: '' });
  const [status, setStatus] = useState<'idle' | 'submitting' | 'success'>('idle');

  const onChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setForm({ ...form, [e.target.id]: e.target.value });

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // No backend — open the visitor's mail client with the message prefilled.
    setStatus('submitting');
    const body = encodeURIComponent(`${form.message}\n\n— ${form.name} (${form.email})`);
    const subject = encodeURIComponent(form.subject || `Message for ${siteName}`);
    window.location.href = `mailto:${supportEmail}?subject=${subject}&body=${body}`;
    setStatus('success');
  };

  return (
    <div className="min-h-screen bg-white">
      <section className="pt-[128px] pb-16 text-white text-center" style={{ background: `linear-gradient(135deg, ${primaryColor}, ${primaryColor}dd 50%, ${secondaryColor})` }}>
        <div className="container mx-auto px-4 max-w-2xl">
          <h1 className="text-4xl md:text-5xl font-bold mb-3">Contact {siteName}</h1>
          <p className="text-lg text-white/90">Questions, corrections to a listing, or a practice that should be added? Let us know.</p>
        </div>
      </section>

      <section className="py-14">
        <div className="container mx-auto px-4 max-w-4xl grid md:grid-cols-2 gap-10">
          <div className="space-y-6">
            <div>
              <h2 className="text-sm font-semibold text-gray-500 mb-1">Email</h2>
              <a href={`mailto:${supportEmail}`} className="text-lg font-medium" style={{ color: primaryColor }}>{supportEmail}</a>
            </div>
            <div>
              <h2 className="text-sm font-semibold text-gray-500 mb-1">Based In</h2>
              <p className="text-lg text-gray-800">{businessAddress}</p>
            </div>
            <div className="p-5 rounded-xl bg-gray-50 border border-gray-100 text-sm text-gray-600">
              {siteName} is a directory. We can&apos;t book appointments or answer clinical questions — contact a
              practice directly for that. To report a wrong or outdated listing, include the practice name and city.
            </div>
          </div>

          <form onSubmit={onSubmit} className="space-y-4">
            <Input id="name" label="Your name" value={form.name} onChange={onChange} required />
            <Input id="email" label="Email" type="email" value={form.email} onChange={onChange} required />
            <Input id="subject" label="Subject" value={form.subject} onChange={onChange} />
            <div>
              <label htmlFor="message" className="block text-sm font-semibold text-black mb-2">Message</label>
              <textarea id="message" rows={6} required value={form.message} onChange={onChange}
                className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:border-gray-500 text-black resize-none" />
            </div>
            {status === 'success' && (
              <p className="p-4 rounded-xl bg-green-50 border border-green-200 text-green-800 text-sm">
                Your email client should open with the message ready to send.
              </p>
            )}
            <button type="submit" disabled={status === 'submitting'}
              className="w-full py-4 rounded-xl font-semibold text-white disabled:opacity-50"
              style={{ backgroundColor: secondaryColor }}>
              Send message
            </button>
          </form>
        </div>
      </section>
    </div>
  );
}

function Input({ id, label, value, onChange, type = 'text', required = false }: {
  id: string; label: string; value: string; type?: string; required?: boolean;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
}) {
  return (
    <div>
      <label htmlFor={id} className="block text-sm font-semibold text-black mb-2">
        {label}{required && <span className="text-red-500"> *</span>}
      </label>
      <input id={id} type={type} required={required} value={value} onChange={onChange}
        className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:border-gray-500 text-black" />
    </div>
  );
}
