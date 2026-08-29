import { getBasicInfo } from '../lib/database';

export default async function LegalPage({ title, children }: { title: string; children: React.ReactNode }) {
  const basicInfo = await getBasicInfo();
  const primaryColor = basicInfo?.primaryColor || '#0E7C7B';

  return (
    <div className="min-h-screen bg-white">
      <section className="pt-[128px] pb-12 text-white" style={{ background: `linear-gradient(135deg, ${primaryColor}, ${primaryColor}cc)` }}>
        <div className="container mx-auto px-4 max-w-3xl">
          <h1 className="text-3xl md:text-4xl font-bold">{title}</h1>
        </div>
      </section>
      <section className="py-12">
        <div className="container mx-auto px-4 max-w-3xl space-y-4 text-gray-700 leading-relaxed [&_h2]:text-xl [&_h2]:font-bold [&_h2]:text-black [&_h2]:mt-8 [&_h2]:mb-2">
          {children}
        </div>
      </section>
    </div>
  );
}
