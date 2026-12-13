import rss from '@astrojs/rss';
import type {APIRoute} from 'astro';
import {articles} from '../lib/content';
export const GET:APIRoute = async ({site}) => rss({title:'Artjom Rodionov · Journal',description:'Cybersecurity journal',site:site!,items:(await articles()).filter(({data})=>data.externalUrl).map(({data})=>({title:data.title,description:data.description,pubDate:data.date ? new Date(data.date) : undefined,link:data.externalUrl!}))});
