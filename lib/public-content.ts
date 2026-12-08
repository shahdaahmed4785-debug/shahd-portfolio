import { updatedInitial, type Content } from './content';

type RecordValue = Record<string, unknown>;
export const isRecord = (value: unknown): value is RecordValue => !!value && typeof value === 'object' && !Array.isArray(value);
const text = (value: unknown): value is string => typeof value === 'string';
const pair = (value: unknown) => isRecord(value) && text(value.ar) && text(value.en);
const count = (value: unknown) => typeof value === 'number' && Number.isSafeInteger(value) && value >= 0;
const array = (value: unknown, valid: (item: unknown) => boolean) => Array.isArray(value) && value.every(valid);
const slug = (value: unknown) => text(value) && /^[a-z0-9-]+$/.test(value);
export const validEmail = (value: unknown): value is string =>
  text(value) && value.length <= 254 && /^[^\s@<>()]+@[^\s@<>()]+\.[^\s@<>()]+$/.test(value);

function safeUrl(value: unknown): value is string {
  if (!text(value) || /[\\\s\u0000-\u001f\u007f]/.test(value)) return false;
  if (value === '') return true;
  if (value.startsWith('/') && !value.startsWith('//')) return true;
  try {
    const parsed = new URL(value);
    return /^https:\/\//i.test(value) && parsed.protocol === 'https:' && !parsed.username && !parsed.password;
  } catch {
    return false;
  }
}

const project = (value: unknown) => isRecord(value) &&
  slug(value.slug) && ['name', 'category', 'about', 'challenge', 'role'].every(key => pair(value[key])) &&
  array(value.steps, pair) && (value.result == null || pair(value.result)) &&
  (value.image == null || safeUrl(value.image)) && (value.url == null || safeUrl(value.url)) &&
  (value.samples == null || array(value.samples, pair)) && (value.videos == null || array(value.videos, safeUrl));

const performance = (item: unknown) => isRecord(item) && pair(item.title) &&
  count(item.views) && count(item.engagement) && safeUrl(item.image) && !!item.image;

const validators: Record<keyof Content, (value: unknown) => boolean> = {
  name: pair, title: pair, tagline: pair, bio: pair, seo: pair, philosophy: pair,
  portrait: safeUrl, whatsapp: safeUrl, linkedin: safeUrl, instagram: safeUrl, pdf: safeUrl,
  email: validEmail,
  skills: value => array(value, pair),
  workflow: value => array(value, pair),
  samples: value => array(value, pair),
  tools: value => array(value, text),
  stats: value => array(value, item => isRecord(item) && text(item.value) && pair(item.label)),
  testimonials: value => array(value, item => isRecord(item) && text(item.name) && pair(item.quote)),
  projects: value => Array.isArray(value) && value.every(project) && new Set(value.map(item => item.slug)).size === value.length,
  performance: value => array(value, performance),
};

export function invalidFields(value: unknown): (keyof Content)[] {
  return (Object.keys(validators) as (keyof Content)[]).filter(key => !isRecord(value) || !validators[key](value[key]));
}

export function normalizePublicContent(value: unknown, forEditor = false): Content {
  const out = { ...updatedInitial };
  if (!isRecord(value)) return out;
  for (const key of Object.keys(validators) as (keyof Content)[]) {
    if (validators[key](value[key])) {
      (out as RecordValue)[key] = value[key];
    } else if (!forEditor && (key === 'projects' || key === 'performance') && Array.isArray(value[key])) {
      const clean = value[key].filter(key === 'projects' ? project : performance);
      if (key === 'projects') {
        const bySlug = new Map(clean.map(item => [item.slug, item]));
        (out as RecordValue)[key] = [...bySlug.values()];
      } else {
        (out as RecordValue)[key] = clean;
      }
    }
  }
  return out;
}
