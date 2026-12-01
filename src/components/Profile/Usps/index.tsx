// Imports
// ------------
import Grid, { Col } from '@waffl';
import type { ProfilePanelContent } from '@/data/site';

// Styles + Interfaces
// ------------
import CssDesignAwards from './CssDesignAwards';
import FeaturedOn from './FeaturedOn';
import GlobeMap from './Map';
import SingleUSP from './SingleUSP';
import s from './styles.module.scss';

// Types
// ------------
type UspsProps = Pick<
	ProfilePanelContent,
	'designToolkit' | 'developmentToolkit' | 'keyboards' | 'featuredOn' | 'cssda'
>;

// Component
// ------------
// NOTE • Tile content comes from the Profile panel's “Highlights” in Sanity;
// the location tile (globe) is fixed artwork
// Bento grid of highlight tiles; on large screens each tile spans a set of the 8 columns
const Usps = ({ featuredOn, cssda }: UspsProps) => {
	// Render
	return (
		<section className={s.usps}>
			{/* NOTE • Замескино: плитки «Design/Development Toolkit» и коллекция клавиатур
			    про автора исходного сайта — у студии их нет, плитки сняты */}
			<Grid columnsDesktop={8}>
				<Col as='div' l='1/5'>
					<SingleUSP linkLabel={featuredOn.linkLabel} href={featuredOn.url ?? undefined}>
						<h3 data-type='bodyL' data-placement='bottom'>
							{featuredOn.eyebrow}
							<span>{featuredOn.title}</span>
						</h3>

						{featuredOn.video && <FeaturedOn video={featuredOn.video} sources={featuredOn.videoSources} />}
					</SingleUSP>
				</Col>

				<Col as='div' l='5/9'>
					<SingleUSP>
						<h3 data-type='bodyL' data-placement='top'>
							Россия
							<span>Калининград</span>
						</h3>
						<GlobeMap />
					</SingleUSP>
				</Col>

				<Col as='div' l='1/9'>
					<SingleUSP linkLabel={cssda.linkLabel} href={cssda.url ?? undefined}>
						<h3 data-type='bodyL' data-placement='bottom'>
							{cssda.title}
						</h3>
						<CssDesignAwards image={cssda.image} alt={cssda.alt} />
					</SingleUSP>
				</Col>
			</Grid>
		</section>
	);
};

// Exports
// ------------
Usps.displayName = 'Usps';
export default Usps;
