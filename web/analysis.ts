import { Data, Effect, Schema } from 'effect';

const Analysis = Schema.Struct({
  sentiment: Schema.Literals(['Positive', 'Negative', 'Mixed']),
  flagged: Schema.Boolean,
});

class AnalysisError extends Data.TaggedError('AnalysisError')<{
  readonly kind: 'rate-limited' | 'unavailable';
}> {}

const unavailable = () => new AnalysisError({ kind: 'unavailable' });

/** A single explicit submission. Never retry metered requests. */
export const analyze = Effect.fn('Playground.analyze')(function* (
  text: string,
  request: typeof fetch = fetch,
) {
  const response = yield* Effect.tryPromise({
    try: (signal) =>
      request('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text }),
        signal,
      }),
    catch: unavailable,
  });
  if (!response.ok)
    return yield* new AnalysisError({
      kind: response.status === 429 ? 'rate-limited' : 'unavailable',
    });
  const payload: unknown = yield* Effect.tryPromise({
    try: () => response.json() as Promise<unknown>,
    catch: unavailable,
  });
  return yield* Schema.decodeUnknownEffect(Analysis)(payload).pipe(Effect.mapError(unavailable));
});

export function submitAnalysis(text: string, request: typeof fetch = fetch) {
  return Effect.runPromise(
    analyze(text, request).pipe(
      Effect.match({
        onFailure: ({ kind }) => ({
          result: '',
          error:
            kind === 'rate-limited'
              ? 'The request limit has been reached. Try again later.'
              : 'Analysis is temporarily unavailable.',
        }),
        onSuccess: ({ sentiment, flagged }) => ({
          result: JSON.stringify({ sentiment, flagged }, null, 2).slice(1, -1),
          error: '',
        }),
      }),
    ),
  );
}
