import { defineCollection } from 'astro:content';
import { glob, file } from 'astro/loaders';
import { z } from 'astro/zod';

const text = z.string().trim().min(1);
const slug = z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
const optional = <T extends z.ZodType>(value: T) => z.union([value, z.literal('')]).nullish();
const media = optional(z.string().regex(/^\/media\/(?:[\w.-]+\/)*[\w.-]+$/).refine(path => !path.split('/').some(part => part === '..' || part === '.')));
const https = z.url().refine(url => url.startsWith('https://'));
const date = z.preprocess(value => value instanceof Date ? value.toISOString().slice(0,10) : typeof value === 'string' ? value.replace(/T00:00(?::00(?:\.000)?)?Z$/, '') : value, z.iso.date());
const validDestination = (value: string, allowLinkedIn = false) => {
  const target = new URL(value);
  const depth = target.pathname.split('/').filter(Boolean).length;
  if (target.username || target.password || target.port || depth < 2) return false;
  return target.hostname === 'github.com' || (allowLinkedIn && /(^|\.)linkedin\.com$/.test(target.hostname));
};
const order = z.number().int().default(0);
const common = z.object({ title:text, slug, cover:media, alt:optional(text), externalUrl:optional(https), published:z.boolean().default(false) });
const singleton = (name: string) => file(`src/content/${name}.json`, { parser: raw => ({ main: JSON.parse(raw) }) });
export const collections = {
  projects: defineCollection({loader:glob({base:'src/content/projects',pattern:'*.md'}),schema:common.extend({
    summary:text, category:optional(text), status:optional(text), dates:optional(text), order, technologies:z.array(text).default([]),
    links:z.array(z.object({label:text,url:https})).default([]),
  }).refine(data => data.externalUrl ? validDestination(data.externalUrl) : !data.published, {
    path:['externalUrl'], message:'A published project requires an HTTPS GitHub repository URL.',
  })}),
  articles: defineCollection({loader:glob({base:'src/content/articles',pattern:'*.md'}),schema:common.extend({
    description:text, thumbnail:media, category:z.preprocess(v=>v || undefined,slug.default("technical-notes")), tags:z.array(text).default([]), date:optional(date), updated:optional(date),
    project:optional(slug), seo:optional(text), upcoming:z.boolean().default(false),
    seriesOrder:z.number().int().optional(), thumbnailTile:z.number().int().min(0).max(7).optional(),
  }).refine(data => data.externalUrl ? validDestination(data.externalUrl,true) : (!data.published || data.upcoming), {
    path:['externalUrl'], message:'A published article requires an HTTPS LinkedIn or GitHub URL.',
  })}),
  categories: defineCollection({loader:glob({base:'src/content/category',pattern:'*.md'}),schema:z.object({name:text,slug,description:optional(text),order})}),
  settings: defineCollection({loader:singleton('settings'),schema:z.object({
    title:text,description:text,share:media,theme:z.enum(['system','light','dark']),footer:text,
  })}),
  profile: defineCollection({loader:singleton('profile'),schema:z.object({
    name:text,title:text,intro:text,biography:text,objective:text,email:z.email(),github:https,linkedin:https,photo:media,resumeUK:media,resumeEstonia:media,
    activities:z.array(text).default([]),
    hackathons:z.array(z.union([text,z.object({title:text,date:text,detail:optional(text),result:optional(text),description:optional(text)})])).default([]),
    education:z.array(z.object({institution:text,qualification:text,dates:text,description:optional(text),order})).default([]),
    experience:z.array(z.object({employer:text,position:text,dates:text,description:optional(text),order})).default([]),
    skills:z.array(z.object({category:text,name:text,order})).default([]),
    certifications:z.array(z.object({title:text,issuer:text,date:text,url:optional(https),image:media})).default([]),
  })}),
};
