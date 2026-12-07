import type { Bindings } from './bindings';
import { json } from './http';

export function proxySocial(req: Request, env: Bindings) {
  const headers = new Headers(req.headers);
  headers.delete('x-eleos-service');
  headers.delete('authorization');
  if (env.ENVIRONMENT === 'staging') headers.set('authorization', 'Bearer ' + env.SOCIAL_KEY);
  else headers.set('x-eleos-service', env.SOCIAL_KEY);
  return env.SOCIAL.fetch(new Request(req, { headers }));
}
export async function servePlayground(req: Request, assets: Fetcher, url: URL) {
  if (!['GET', 'HEAD'].includes(req.method)) return json({ error: 'Method not allowed' }, 405);
  if (url.pathname === '/playground' || url.pathname === '/playground/')
    url.pathname = '/index.html';
  const res = await assets.fetch(new Request(url, req));
  const headers = new Headers(res.headers);
  headers.set(
    'content-security-policy',
    "default-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; connect-src 'self'; base-uri 'none'; frame-ancestors 'none'; form-action 'self'",
  );
  headers.set('referrer-policy', 'no-referrer');
  headers.set('x-content-type-options', 'nosniff');
  return new Response(res.body, { status: res.status, headers });
}
