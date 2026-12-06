import { Effect } from 'effect';
import { analyze, reserve } from './analysis';
import type { Bindings } from './bindings';
import { json, readText } from './http';

const analyzeRequest = Effect.fn('Eleos.analyzeRequest')(function* (req: Request, env: Bindings) {
  if (req.method !== 'POST') return json({ error: 'POST required' }, 405);
  const origin = req.headers.get('origin');
  if (origin && origin !== new URL(req.url).origin) return json({ error: 'Invalid origin' }, 403);
  if (!req.headers.get('content-type')?.startsWith('application/json'))
    return json({ error: 'JSON required' }, 415);
  const text = yield* readText(req);
  yield* reserve(env, req.headers.get('CF-Connecting-IP') ?? 'unknown');
  return json(yield* analyze(text, env.AI));
});

function proxySocial(req: Request, env: Bindings) {
  const headers = new Headers(req.headers);
  headers.delete('x-eleos-service');
  headers.delete('authorization');
  if (env.ENVIRONMENT === 'staging') headers.set('authorization', 'Bearer ' + env.SOCIAL_KEY);
  else headers.set('x-eleos-service', env.SOCIAL_KEY);
  return env.SOCIAL.fetch(new Request(req, { headers }));
}
async function servePlayground(req: Request, assets: Fetcher, url: URL) {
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
export default {
  fetch(req: Request, env: Bindings) {
    if (
      env.ENVIRONMENT === 'staging' &&
      (!env.STAGING_KEY || req.headers.get('authorization') !== 'Bearer ' + env.STAGING_KEY)
    )
      return json({ error: 'Private staging' }, 401);
    const url = new URL(req.url);
    if (url.pathname === '/api/analyze')
      return Effect.runPromise(
        analyzeRequest(req, env).pipe(
          Effect.catchTag('GatewayError', (error) =>
            Effect.succeed(json({ error: error.message }, error.status)),
          ),
        ),
      );
    if (
      url.pathname === '/playground' ||
      url.pathname === '/playground/' ||
      url.pathname.startsWith('/playground-assets/')
    )
      return servePlayground(req, env.ASSETS, url);
    return proxySocial(req, env);
  },
} satisfies ExportedHandler<Bindings>;
