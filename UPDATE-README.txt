V2 PATCH — merge folders into repository root, do not delete existing files.
Includes lib/db.ts with the previously applied TypeScript fix; middleware.ts intentionally unchanged.
After deployment run supabase/update-v2.sql only if you have saved older content in admin (safe if no row exists). This replaces title, tagline, bio, SEO, skills, workflow, philosophy and performance but preserves other fields.
No client attribution, sales, revenue or organic claims added. Original PDF remains unchanged.
Build not run here; confirm Vercel deployment.
