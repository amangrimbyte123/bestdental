import Link from 'next/link';

export default function CityCTA({ secondaryColor }: { secondaryColor: string }) {
  return (
    <section className="rounded-xl p-8 text-center text-white" style={{ backgroundColor: secondaryColor }}>
      <h2 className="text-2xl md:text-3xl font-bold mb-3">Looking for a Dentist Elsewhere?</h2>
      <p className="text-lg mb-6 opacity-90">Browse every California city, or search by treatment.</p>
      <div className="flex flex-col sm:flex-row gap-4 justify-center">
        <Link href="/cities" className="px-8 py-3 bg-white rounded-full font-bold" style={{ color: secondaryColor }}>
          All cities
        </Link>
        <Link href="/treatments" className="px-8 py-3 bg-transparent border-2 border-white rounded-full font-bold hover:bg-white/10 transition-colors">
          Browse treatments
        </Link>
      </div>
    </section>
  );
}
