// Imports
// ------------
import PageTransition from '@parts/PageTransition';
import StatusPage, { actionClass } from '@parts/StatusPage';
import type { Metadata } from 'next';
import Link from 'next/link';

// SEO
// ------------
// NOTE • Заглушка для разделов, которых в движке ещё нет (src/utils/pageHref.ts) — в поиск не отдаём
export const metadata: Metadata = {
	title: 'Раздел скоро',
	robots: { index: false, follow: true },
};

// Component
// ------------
const Page = () => {
	// Render
	return (
		<PageTransition>
			<StatusPage
				title='Раздел скоро'
				message='Эта страница ещё в работе. Пока посмотрите наши работы или вернитесь на главную.'
			>
				<Link href='/projects' className={actionClass}>
					Работы
				</Link>
				<Link href='/' className={actionClass}>
					На главную
				</Link>
			</StatusPage>
		</PageTransition>
	);
};

// Exports
// ------------
export default Page;
