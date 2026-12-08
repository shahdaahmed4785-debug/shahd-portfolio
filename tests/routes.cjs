// Unit-test route handlers with mocked Supabase. No live credentials used.
const assert=require('node:assert/strict'),fs=require('fs');
const ts=require(process.env.TYPESCRIPT_PATH||'typescript');
function load(file,mocks){const r=ts.transpileModule(fs.readFileSync(file,'utf8'),{fileName:file,reportDiagnostics:true,compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2017}});assert.equal(r.diagnostics.length,0);const mod={exports:{}};new Function('require','module','exports',r.outputText)(x=>Object.hasOwn(mocks,x)?mocks[x]:require(x),mod,mod.exports);return mod.exports;}
const origin='https://shahdsaleh.vercel.app';let state={},signedOut=false,received;
const db=async()=>({auth:{signInWithPassword:async x=>{received=x;return state.authError?{data:{user:null},error:state.authError}:{data:{user:{id:'mock-id'}},error:null}},signOut:async()=>{signedOut=true}},from:()=>({select:()=>({eq:()=>({maybeSingle:async()=>({data:state.allowed?{id:'mock-id'}:null,error:state.roleError||null})})})})});
const {POST:login}=load('app/api/admin/login/route.ts',{'../../../../lib/db':{db},'next/server':{NextResponse:{redirect:(u,s)=>Response.redirect(u,s)}}});
const {POST:contact}=load('app/api/contact/route.ts',{'../../../lib/db':{service:()=>({rpc:async(_,args)=>{received=args;return {error:state.rpcError||null}}})}});
function request(path,data,from=origin,json=false){return new Request(origin+path,{method:'POST',headers:{origin:from,'content-type':json?'application/json':'application/x-www-form-urlencoded'},body:json?JSON.stringify(data):new URLSearchParams(data)})}
async function main(){const creds={email:'  OTHER@EXAMPLE.COM ',password:'TestPassword123'};
 state={allowed:true};let r=await login(request('/api/admin/login',creds));assert.equal(r.status,303);assert.equal(r.headers.get('location'),origin+'/admin');assert.equal(received.email,'other@example.com');assert.equal(received.password,creds.password);
 state={allowed:false};signedOut=false;r=await login(request('/api/admin/login',creds));assert(r.headers.get('location').endsWith('error=permission'));assert(signedOut);
 state={authError:{code:'invalid_credentials',status:400}};r=await login(request('/api/admin/login',creds));assert(r.headers.get('location').endsWith('error=credentials'));
 state={authError:{status:429}};r=await login(request('/api/admin/login',creds));assert(r.headers.get('location').endsWith('error=rate'));
 state={roleError:{message:'mock unavailable'}};r=await login(request('/api/admin/login',creds));assert(r.headers.get('location').endsWith('error=connection'));
 r=await login(request('/api/admin/login',creds,'https://other.example'));assert(r.headers.get('location').endsWith('error=request'));
 state={};const form={name:'Test',email:'test@example.com',message:'Hello',company:'Company',service:'Strategy',phone:'123',lang:'en'};r=await contact(request('/api/contact',form));assert.equal(r.status,303);assert(r.headers.get('location').includes('contact=sent'));assert(received.p_message.includes('company: Company'));assert(received.p_message.includes('service: Strategy'));assert.equal(received.p_key.length,64);
 r=await contact(request('/api/contact',form,origin,true));assert.equal(r.status,200);
 r=await contact(request('/api/contact',{...form,email:'bad'},origin,true));assert.equal(r.status,400);
 r=await contact(request('/api/contact',form,'https://other.example',true));assert.equal(r.status,403);
 state={rpcError:{message:'rate limit'}};r=await contact(request('/api/contact',form,origin,true));assert.equal(r.status,429);
 r=await contact(request('/api/contact',{...form,website:'bot'},origin,true));assert.equal(r.status,200);
 console.log('PASS 12 mocked login/contact scenarios');}
main().catch(e=>{console.error(e);process.exit(1)});
