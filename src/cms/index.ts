// CMS Adapter Entry
// ------------
// NOTE • Application code imports from '@cms' to share the site's Sanity setup.
// Пробный стенд Замескино: fetchContent берётся из локального адаптера,
// явный экспорт ниже перекрывает одноимённый из './sanity'.

export { fetchContent } from './local';
export * from './sanity';
