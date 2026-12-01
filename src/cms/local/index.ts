// Local CMS Adapter
// ------------
// NOTE • Пробный стенд Замескино: тот же вход, что у Sanity-адаптера
// (fetchContent + константы запросов), но ответы берутся из ./zameskino.
// Запрос узнаётся по самой строке GROQ — она одна и та же константа.

// Imports
// ------------
import {
	GET_GLOBAL,
	GET_HOME,
	GET_PROFILE_PANEL,
	GET_PROJECT,
	GET_PROJECT_SLUGS,
	GET_PROJECTS_PAGE,
} from '../sanity/queries';
import { global, home, profilePanel, project, projectSlugs, projectsPage } from './zameskino';

// Constants
// ------------
const ANSWERS: Record<string, (params: Record<string, unknown>) => unknown> = {
	[GET_GLOBAL]: () => global,
	[GET_HOME]: () => home,
	[GET_PROFILE_PANEL]: () => profilePanel,
	[GET_PROJECTS_PAGE]: () => projectsPage,
	[GET_PROJECT_SLUGS]: () => projectSlugs,
	[GET_PROJECT]: ({ slug }) => project(slug),
};

// Exports
// ------------
// NOTE • Как и Sanity-версия, никогда не бросает: неизвестный запрос — null,
// и геттер покажет свой запасной контент
export const fetchContent = async <T = unknown>(query: string, params?: Record<string, unknown>): Promise<T | null> =>
	(ANSWERS[query]?.(params ?? {}) as T | undefined) ?? null;
