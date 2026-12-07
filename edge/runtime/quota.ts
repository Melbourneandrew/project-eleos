import { Effect } from 'effect';
import type { Bindings } from './bindings';
import { GatewayError, unavailable } from './http';

export const reserve = Effect.fn('Eleos.reserveAnalysis')(function* (
  env: Pick<Bindings, 'RATE' | 'BUDGET' | 'DAILY_LIMIT'>,
  ip: string,
) {
  const limited = () => new GatewayError({ status: 429, message: 'Try later' });
  const rate = yield* Effect.tryPromise({
    try: () => env.RATE.limit({ key: ip }),
    catch: unavailable,
  });
  if (!rate.success) return yield* limited();
  const claimed = yield* Effect.tryPromise({
    try: () =>
      env.BUDGET.prepare(
        "INSERT INTO daily_usage(day,calls) VALUES(date('now'),1) ON CONFLICT(day) DO UPDATE SET calls=calls+1 WHERE calls < ?",
      )
        .bind(Number(env.DAILY_LIMIT))
        .run(),
    catch: unavailable,
  });
  if (!claimed.meta.changes) return yield* limited();
});
