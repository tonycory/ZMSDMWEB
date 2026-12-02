// Imports
// ------------
import ZamesFormats from '@parts/ZamesFormats';
import ZamesTalk from '@parts/ZamesTalk';
import ZamesWorks from '@parts/ZamesWorks';
import { getProfilePanel, getProjectsPage } from '@/data/content';
import About from './About';
import Introduction from './Introduction';
import Recognition from './Recognition';
import Reviews from './Reviews';
import s from './styles.module.scss';
import Usps from './Usps';

// Component
// ------------
// NOTE • Content comes from Sanity's “Profile panel” singleton (cached, with
// a local fallback); each section's animation and interaction stays in code
const Profile = async () => {
	// Data
	const [content, { featured }] = await Promise.all([getProfilePanel(), getProjectsPage()]);
	const works = featured.map(({ id, name, tags, poster, href }) => ({ id, name, tags, poster, href }));

	// Render
	return (
		<section className={s.jacket}>
			<Introduction
				eyebrow={content.introEyebrow}
				titleLines={content.titleLines}
				paragraphs={content.introduction}
			/>
			<Usps
				designToolkit={content.designToolkit}
				developmentToolkit={content.developmentToolkit}
				keyboards={content.keyboards}
				featuredOn={content.featuredOn}
				cssda={content.cssda}
			/>
			<About paragraphs={content.about} images={content.aboutImages} />
			{/* NOTE • Решение Антона 02.12.2026: блоки по рефам Sidejob и Delta — в панели «Студия», не под главной.
			    «Кино под вашу задачу» встаёт вместо списка услуг, лента «Избранное» — следом */}
			<div className={s.zames}>
				<ZamesFormats />
				<ZamesWorks works={works} />
			</div>
			<Recognition intro={content.recognitionIntro} outro={content.recognitionOutro} awards={content.awards} />
			{content.reviews.length > 0 && <Reviews reviews={content.reviews} />}
			{/* «Обсудим ваш проект?» (приём подвала Delta) — вместо прежнего призыва в конце панели */}
			<div className={s.zames}>
				<ZamesTalk />
			</div>
		</section>
	);
};

// Exports
// ------------
Profile.displayName = 'Profile';
export default Profile;
