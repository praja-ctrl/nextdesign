import { getSiteCached } from '@/lib/store';
import { FilterProvider } from '@/components/site/FilterContext';
import SectionRenderer from '@/components/site/Sections';

export const dynamic = 'force-dynamic';

export default async function Home() {
  const site = await getSiteCached();
  const sections = site.sections.filter((s) => s.visible);
  // every property shown on the page – the search filters work across all of them
  const items = sections.filter((s) => s.type === 'properties').flatMap((s) => s.data.items || []);
  return (
    <FilterProvider items={items}>
      {sections.map((s, i) => <SectionRenderer key={s.id} s={s} prevType={i ? sections[i - 1].type : null} />)}
    </FilterProvider>
  );
}
