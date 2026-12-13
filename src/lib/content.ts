import { getCollection } from 'astro:content';

export const url = (path = '') => `${import.meta.env.BASE_URL.replace(/\/$/, '')}/${path.replace(/^\//, '')}`;
export const ordered = <T extends {order:number}>(items:T[]) => [...items].sort((a,b)=>a.order-b.order);
export const projects = async () => (await getCollection('projects', ({data})=>data.published)).sort((a,b)=>a.data.order-b.data.order);
export const categories = async () => ordered((await getCollection('categories')).map(({data})=>data));
export const articleDate = (date:string) => new Intl.DateTimeFormat('en-GB',{dateStyle:'medium',timeZone:'UTC'}).format(new Date(date));
export const articles = async () => {
  const entries = await getCollection('articles', ({data})=>data.published);
  const categoryIds = new Set((await categories()).map(item=>item.slug));
  const projectIds = new Set((await getCollection('projects')).map(item=>item.data.slug));
  for (const {data} of entries) {
    if (!categoryIds.has(data.category)) throw new Error(`Unknown category for ${data.slug}`);
    if (data.project && !projectIds.has(data.project)) throw new Error(`Unknown project for ${data.slug}`);
  }
  return entries.sort((a,b)=>(a.data.seriesOrder ?? Infinity) - (b.data.seriesOrder ?? Infinity) || (b.data.date || '').localeCompare(a.data.date || '') || a.data.slug.localeCompare(b.data.slug));
};
