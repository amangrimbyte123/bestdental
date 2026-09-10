import { getBasicInfo, getStats, getCities, getTopics, getFeaturedListings, getExampleSearches } from './lib/database';
import { getSiteUrl } from './lib/site';
import JsonLd from './components/JsonLd';
import HeroSection from './components/HeroSection';
import RecentSearches from './home/RecentSearches';
import PopularTreatments from './home/PopularTreatments';
import FeaturedDentists from './home/FeaturedDentists';
import PopularCities from './home/PopularCities';
import HowItWorks from './home/OurProcess';
import WhyBestDental from './home/WhyChooseUs';
import Testimonials from './home/Testimonials';
import DentalFAQ from './home/FAQ';
import HomeCTA from './home/CTA';

export const revalidate = false;

export default async function Home() {
  const basicInfo = await getBasicInfo();
  const stats = await getStats();
  const [cities, topics, featured, exampleSearches] = await Promise.all([
    getCities(300),
    getTopics(),
    getFeaturedListings(9),
    getExampleSearches(12),
  ]);

  const siteData = basicInfo || {};
  const siteUrl = await getSiteUrl();

  const heroCities = [...cities]
    .sort((a, b) => a.name.localeCompare(b.name))
    .map((c) => ({ name: c.name, slug: c.slug, state: c.state }));
  const heroTopics = topics.map((t) => ({ topic: t.topic, slug: t.slug }));

  return (
    <div className="min-h-screen bg-white">
      <JsonLd data={{
        '@context': 'https://schema.org',
        '@type': 'WebSite',
        name: basicInfo?.siteName || 'Best Dental',
        url: `${siteUrl}/`,
      }} />
      <HeroSection basicInfo={siteData} cities={heroCities} topics={heroTopics} stats={{
        listingCount: Number(stats.listingCount) || undefined,
        cityCount: Number(stats.cityCount) || undefined,
        stateCount: Number(stats.stateCount) || undefined,
      }} />
      <RecentSearches basicInfo={siteData} examples={exampleSearches} />
      <PopularTreatments basicInfo={siteData} topics={topics} />
      <FeaturedDentists basicInfo={siteData} listings={featured} />
      <PopularCities basicInfo={siteData} cities={cities.slice(0, 18)} />
      <HowItWorks basicInfo={siteData} />
      <WhyBestDental basicInfo={siteData} />
      <Testimonials basicInfo={siteData} />
      <DentalFAQ basicInfo={siteData} coverage={{
        cityCount: Number(stats.cityCount) || undefined,
        stateCount: Number(stats.stateCount) || undefined,
        // city slugs end in the state code (`new-york-ny`) — short labels read better here
        topCities: cities.slice(0, 3).map((c) => `${c.name}, ${c.slug.slice(-2).toUpperCase()}`),
      }} />
      <HomeCTA basicInfo={siteData} />
    </div>
  );
}
