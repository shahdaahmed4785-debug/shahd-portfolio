import { db } from '../../../../lib/db';
import { NextResponse } from 'next/server';
export async function POST(request: Request) {
 const base=new URL('/admin',request.url); const fail=(code:string)=>{base.searchParams.set('error',code);return NextResponse.redirect(base,303)};
 if(request.headers.get('origin') && request.headers.get('origin')!==new URL(request.url).origin)return fail('request');
 try {
 const f=await request.formData(); const email=String(f.get('email')||'').trim().toLowerCase();const password=String(f.get('password')||'');
 if(!email||email.length>254||!password||password.length>1024)return fail('credentials');
 const c=await db();const {data,error}=await c.auth.signInWithPassword({email,password});
 if(error||!data.user)return fail(error?.status===429?'rate':error?.code==='invalid_credentials'?'credentials':'auth');
 const {data:allowed,error:roleError}=await c.from('owners').select('id').eq('id',data.user.id).maybeSingle();
 if(roleError||!allowed){await c.auth.signOut();return fail(roleError?'connection':'permission')}
 return NextResponse.redirect(base,303);
 }catch{return fail('connection')}
}
