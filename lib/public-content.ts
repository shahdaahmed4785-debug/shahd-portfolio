import { updatedInitial, type Content } from './content';

type RecordValue = Record<string, unknown>;
const record = (v: unknown): v is RecordValue => !!v && typeof v === 'object' && !Array.isArray(v);
const text = (v: unknown): v is string => typeof v === 'string';
const pair = (v: unknown): boolean => record(v) && text(v.ar) && text(v.en);
const url = (v: unknown): boolean => text(v) && !/[\\\u0000-\u001f\u007f]/.test(v) && (v === '' || /^https:\/\/[^\s]+$|^\/(?!\/)[^\s]*$/.test(v));
const array = (v: unknown, valid: (x: unknown) => boolean): boolean => Array.isArray(v) && v.every(valid);
const count = (v: unknown): boolean => typeof v === 'number' && Number.isSafeInteger(v) && v >= 0;
const project = (v: unknown): boolean => record(v) && text(v.slug) && /^[a-z0-9-]+$/.test(v.slug) && ['name','category','about','challenge','role'].every(k=>pair(v[k])) && array(v.steps,pair) && (v.result == null || pair(v.result)) && (v.image == null || url(v.image)) && (v.url == null || url(v.url)) && (v.samples == null || array(v.samples,pair)) && (v.videos == null || array(v.videos,url));

// Public rendering only. Never write repaired or fallback values into Supabase.
export function normalizePublicContent(value: unknown): Content {
  const out = {...updatedInitial};
  if (!record(value)) return out;
  const validators: Record<string,(x:unknown)=>boolean> = {};
  for (const k of ['name','title','tagline','bio','seo','philosophy']) validators[k]=pair;
  for (const k of ['portrait','whatsapp','linkedin','instagram','pdf']) validators[k]=url;
  validators.email=text;
  for (const k of ['skills','workflow','samples']) validators[k]=v=>array(v,pair);
  validators.tools=v=>array(v,text);
  validators.stats=v=>array(v,x=>record(x)&&text(x.value)&&pair(x.label));
  validators.testimonials=v=>array(v,x=>record(x)&&text(x.name)&&pair(x.quote));
  validators.projects=v=>array(v,project);
  validators.performance=v=>array(v,x=>record(x)&&pair(x.title)&&count(x.views)&&count(x.engagement)&&url(x.image)&&!!x.image);
  for (const k of Object.keys(validators)) {
    if (validators[k](value[k])) (out as unknown as RecordValue)[k]=value[k];
  }
  return out;
}
