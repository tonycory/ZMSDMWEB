import type { RibbonProject } from '@/data/site';

export interface ZamesWorksProps {
	/** Избранные работы — в том же порядке, что на странице «Работы» */
	works: Pick<RibbonProject, 'id' | 'name' | 'tags' | 'poster' | 'href'>[];
}
