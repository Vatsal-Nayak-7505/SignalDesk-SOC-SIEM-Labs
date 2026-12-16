const reply = (body, status = 200) => Response.json(body, {status, headers: {'Cache-Control':'private, no-store'}});
async function workspace(request, env) {
  const user = request.headers.get('oai-authenticated-user-id');
  if (!user) return reply({error:'Sign in to sync.'},401);
  if (request.method === 'GET') {
    const row = await env.DB.prepare('SELECT workspace_json, revision FROM practice_workspaces WHERE user_id=?').bind(user).first();
    return reply({user, revision:row?.revision ?? 0, state:row ? JSON.parse(row.workspace_json) : null});
  }
  if (request.method !== 'PUT') return reply({},405);
  if (request.headers.get('Origin') !== new URL(request.url).origin) return reply({},403);
  if (!request.headers.get('Content-Type')?.startsWith('application/json')) return reply({},415);
  const body = await request.text();
  if (new TextEncoder().encode(body).length > 900000) return reply({},413);
  let input;
  try {input=JSON.parse(body)} catch {return reply({},400)}
  const s=input?.state, rev=input?.revision;
  const object=v=>v && typeof v==='object' && !Array.isArray(v);
  if (!Number.isSafeInteger(rev) || rev<0 || !object(s) || !/^\d{4}-\d{2}-\d{2}$/.test(s.start)
    || !object(s.records) || !object(s.activity) || Object.entries(s.records).some(([k,v])=>!/^([0-9]|1[0-9]|2[0-7])$/.test(k)||!object(v))
    || Object.values(s.activity).some(v=>!Array.isArray(v))
    || (s.workspace && (!Array.isArray(s.workspace.tasks)||!Array.isArray(s.workspace.logs)))) return reply({},400);
  const json=JSON.stringify(s);
  const stmt=rev===0
    ? env.DB.prepare('INSERT INTO practice_workspaces (user_id,workspace_json,revision) VALUES (?,?,1) ON CONFLICT(user_id) DO NOTHING').bind(user,json)
    : env.DB.prepare('UPDATE practice_workspaces SET workspace_json=?,revision=revision+1 WHERE user_id=? AND revision=?').bind(json,user,rev);
  const result=await stmt.run();
  return result.meta.changes ? reply({revision:rev+1}) : reply({},409);
}
export default {async fetch(request,env) {
  const path=new URL(request.url).pathname;
  if(path==='/api/workspace') {
    try{return await workspace(request,env)}catch{return reply({error:'Database unavailable'},503)}
  }
  const asset=assets[path==='/'?'/index.html':path];
  if(!Array.isArray(asset))return new Response('Not found',{status:404});
  return new Response(asset[1],{headers:{'Content-Type':asset[0]+'; charset=utf-8','Cache-Control':'no-cache','X-Content-Type-Options':'nosniff'}});
}};
