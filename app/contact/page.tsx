import { getBasicInfo } from '../lib/database';
import ContactPageClient from './ContactPageClient';
import type { Metadata } from 'next';

export const revalidate = false;

export async function generateMetadata(): Promise<Metadata> {
  const basicInfo = await getBasicInfo();
  return {
    title: `Contact | ${basicInfo?.siteName || 'Best Dental'}`,
    description: 'Contact Best Dental with questions or listing corrections.',
    alternates: { canonical: '/contact' },
  };
}

export default async function ContactPage() {
  const basicInfo = await getBasicInfo();
  return <ContactPageClient basicInfo={basicInfo} />;
}
