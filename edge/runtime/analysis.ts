import { Effect, Schema } from 'effect';
import { unavailable } from './http';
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
