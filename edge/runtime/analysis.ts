import { Effect, Schema } from 'effect';
import type { Bindings } from './bindings';
import { GatewayError, unavailable } from './http';
const validScores = Schema.is(
  Schema.Array(Schema.Struct({ label: Schema.String, score: Schema.Number })),
);
const validGuard = Schema.is(Schema.Struct({ response: Schema.String }));
export const analyze = Effect.fn('Eleos.analyze')(function* (text: string, ai: Ai) {
  const [scores, guard] = yield* Effect.all(
    [
      Effect.tryPromise({
        try: () => ai.run('@cf/huggingface/distilbert-sst-2-int8', { text }),
        catch: unavailable,
      }),
      Effect.tryPromise({
        try: () =>
          ai.run('@cf/meta/llama-guard-3-8b', {
            messages: [{ role: 'user', content: text }],
            max_tokens: 24,
          }),
        catch: unavailable,
      }),
    ],
    { concurrency: 2 },
  );
  const sentiments: unknown = scores;
  if (!validScores(sentiments) || !validGuard(guard)) return yield* unavailable();
  const score = sentiments.find((item) => item.label.toUpperCase() === 'POSITIVE')?.score;
  const judgment = guard.response.trim().split(/\s/)[0]?.toLowerCase();
  if (
    score === undefined ||
    !Number.isFinite(score) ||
    score < 0 ||
    score > 1 ||
    (judgment !== 'safe' && judgment !== 'unsafe')
  )
    return yield* unavailable();
  return {
    sentiment: score > 0.65 ? 'Positive' : score < 0.35 ? 'Negative' : 'Mixed',
    flagged: judgment === 'unsafe',
  };
});
export const reserve = Effect.fn('Eleos.reserveAnalysis')(function* (env: Bindings, ip: string) {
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
