// Imports
// ------------
import Hero from '@parts/Hero';
import ZamesFormats from '@parts/ZamesFormats';
import ZamesTalk from '@parts/ZamesTalk';
import ZamesWorks from '@parts/ZamesWorks';
import { getHome, getProjectsPage } from '@/data/content';

// Component
// ------------
// NOTE • Content comes from the Sanity “Homepage” singleton, falling back to
// src/data/site.ts — getHome never throws, so the route can't crash on it
const Page = async () => {
	// Data
	const [{ heading, description, logos }, { featured }] = await Promise.all([getHome(), getProjectsPage()]);
	const works = featured.map(({ id, name, tags, poster, href }) => ({ id, name, tags, poster, href }));

	// Render
	// NOTE • Под первым экраном — блоки по рефам details.so (ветка vstavki-refov)
	return (
		<>
			<Hero heading={heading} desc={description} logos={logos} />
			<ZamesWorks works={works} />
			<ZamesFormats />
			<ZamesTalk />
		</>
	);
};

// Exports
// ------------
export default Page;
