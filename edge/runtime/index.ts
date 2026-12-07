import { Effect } from 'effect';
import { analyze } from './analysis';
import { reserve } from './quota';
import { servePlayground, proxySocial } from './routes';
import type { Bindings } from './bindings';
import { json } from './http';
import { readText } from './request';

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
