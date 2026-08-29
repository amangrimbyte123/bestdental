import { getBasicInfo, getStats, getStates, getCities, getTopics, getFeaturedListings, getExampleSearches } from './lib/database';
import { getSiteUrl } from './lib/site';
import JsonLd from './components/JsonLd';
import HeroSection from './components/HeroSection';
import RecentSearches from './home/RecentSearches';
import PopularTreatments from './home/PopularTreatments';
import FeaturedDentists from './home/FeaturedDentists';
import PopularCities from './home/PopularCities';
import BrowseStates from './home/BrowseStates';
import HowItWorks from './home/OurProcess';
import WhyBestDental from './home/WhyChooseUs';
import Testimonials from './home/Testimonials';
import DentalFAQ from './home/FAQ';
import HomeCTA from './home/CTA';

export const revalidate = false;

export default async function Home() {
  const basicInfo = await getBasicInfo();
  const stats = await getStats();
  const [states, cities, topics, featured, exampleSearches] = await Promise.all([
    getStates(12),
    getCities(300),
    getTopics(),
    getFeaturedListings(9),
    getExampleSearches(12),
  ]);

  const siteData = basicInfo || {};
  const siteUrl = await getSiteUrl();

  const heroCities = cities.slice(0, 60).map((c) => ({ name: c.name, slug: c.slug, state: c.state }));
  const heroTopics = topics.map((t) => ({ topic: t.topic, slug: t.slug }));

  return (
    <div className="min-h-screen bg-white">
      <JsonLd data={{
        '@context': 'https://schema.org',
        '@type': 'WebSite',
        name: basicInfo?.siteName || 'BestDental',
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
      <PopularCities basicInfo={siteData} cities={cities.slice(0, 12)} />
      <HowItWorks basicInfo={siteData} />
      <WhyBestDental basicInfo={siteData} />
      <BrowseStates basicInfo={siteData} states={states} />
      <Testimonials basicInfo={siteData} />
      <DentalFAQ basicInfo={siteData} />
      <HomeCTA basicInfo={siteData} />
    </div>
  );
}
