'use server';

import { db, owner, storedContent } from '../../lib/db';
import { isRecord, invalidFields, normalizePublicContent } from '../../lib/public-content';
import { revision } from '../../lib/revision';
import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';

export async function logout() {
  const { client } = await db('write');
  await client.auth.signOut({ scope: 'local' });
  redirect('/admin');
}

export async function save(raw: string, expected: string, changed: string[]): Promise<{ version?: string; error?: string; fields?: string[] }> {
  try {
    if (typeof raw !== 'string' || Buffer.byteLength(raw) > 500000 || !/^[a-f0-9]{64}$/.test(expected)) {
      return { error: 'حجم المحتوى أو إصدار المسودة غير صالح.' };
    }
    const auth = await owner('write');
    if (!auth) return { error: 'انتهت الجلسة أو لا تملك صلاحية النشر.' };
    const draft: unknown = JSON.parse(raw);
    const errors = invalidFields(draft);
    if (!isRecord(draft) || errors.length) return { error: 'راجع البيانات في الحقول المحددة.', fields: errors };

    const { raw: previous } = await storedContent(auth.client);
    if (revision(previous) !== expected) return { error: 'نُشر إصدار أحدث. احفظ مسودتك وأعد فتح الصفحة لمراجعة التغييرات.' };
    const normalized = normalizePublicContent(draft, true);
    if (!Array.isArray(changed) || !changed.length || changed.some(key => !Object.hasOwn(normalized, key))) {
      return { error: 'لا توجد حقول صالحة للنشر.' };
    }
    const edits = Object.fromEntries((changed as (keyof typeof normalized)[]).map(key => [key, normalized[key]]));
    const data = previous ? { ...previous, ...edits } : normalized;
    const query = await auth.client.rpc('publish_portfolio_v5', { previous, replacement: data });
    if (query.error?.code === 'PGRST202') {
      // Compatibility for an existing installation before its optional V5 SQL migration.
      const write = await auth.client.from('portfolio').upsert({ id: 1, data });
      if (write.error) throw Error('Portfolio write failed');
    } else if (query.error) {
      throw Error('Portfolio write failed');
    } else if (query.data !== true) {
      return { error: 'نُشر إصدار أحدث أثناء الحفظ. أعد فتح الصفحة وراجع التغييرات.' };
    }
    revalidatePath('/', 'layout');
    return { version: revision(data) };
  } catch {
    return { error: 'تعذر النشر. تحقق من الاتصال وأعد المحاولة.' };
  }
}

const types: Readonly<Record<string, string>> = {
  'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp', 'video/mp4': 'mp4', 'application/pdf': 'pdf',
};

export async function upload(form: FormData): Promise<{ url?: string; error?: string }> {
  try {
    const auth = await owner('write');
    if (!auth) return { error: 'انتهت الجلسة أو لا تملك صلاحية الرفع.' };
    const file = form.get('file');
    if (!(file instanceof File)) return { error: 'اختر ملفًا.' };
    const ext = Object.hasOwn(types, file.type) && types[file.type];
    if (!ext || !file.size || file.size > 4 * 1024 * 1024) {
      return { error: 'الحد 4 ميجابايت. الصيغ المدعومة JPG وPNG وWebP وMP4 وPDF.' };
    }
    const prefix = Buffer.from(await file.slice(0, 12).arrayBuffer());
    const header = (start: number, end: number) => prefix.toString('ascii', start, end);
    const valid = {
      jpg: prefix[0] === 255 && prefix[1] === 216 && prefix[2] === 255,
      png: prefix.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10])),
      webp: header(0, 4) === 'RIFF' && header(8, 12) === 'WEBP',
      mp4: header(4, 8) === 'ftyp',
      pdf: header(0, 5) === '%PDF-',
    }[ext];
    if (!valid) return { error: 'محتوى الملف لا يطابق صيغته.' };
    const path = crypto.randomUUID() + '.' + ext;
    const storage = auth.client.storage.from('media');
    const { error } = await storage.upload(path, file, { contentType: file.type, upsert: false });
    if (error) throw Error('Upload failed');
    return { url: storage.getPublicUrl(path).data.publicUrl };
  } catch {
    return { error: 'تعذر رفع الملف. تحقق من اتصال Supabase وصلاحيات التخزين.' };
  }
}
