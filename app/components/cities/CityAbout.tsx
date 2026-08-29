import type { City } from '@/app/lib/database';

export default function CityAbout({ city }: { city: City }) {
  return (
    <div className="bg-white rounded-xl shadow-md p-8 mb-12 border border-gray-100">
      <h2 className="text-2xl font-bold text-black mb-4">Dentists in {city.name}, {city.state}</h2>
      <p className="text-gray-700 text-lg leading-relaxed">{city.description}</p>
    </div>
  );
}
