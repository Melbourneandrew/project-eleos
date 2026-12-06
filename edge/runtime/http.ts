import { Data, Effect, Schema } from 'effect';
export class GatewayError extends Data.TaggedError('GatewayError')<{
  readonly message: string;
  readonly status: number;
}> {}
export function json(data: unknown, status = 200) {
  return Response.json(data, {
    status,
    headers: { 'cache-control': 'no-store', 'x-content-type-options': 'nosniff' },
  });
}
export const unavailable = () => new GatewayError({ status: 503, message: 'Analysis unavailable' });
const validPayload = Schema.is(Schema.Struct({ text: Schema.String }));
export const readText = Effect.fn('Eleos.readText')(function* (req: Request) {
  if (!req.body) return yield* new GatewayError({ status: 400, message: 'Missing text' });
  const reader: ReadableStreamDefaultReader<unknown> = req.body.getReader();
  const chunks: Uint8Array<ArrayBuffer>[] = [];
  let size = 0;
  for (;;) {
    const read = yield* Effect.tryPromise({ try: () => reader.read(), catch: unavailable });
    if (read.done) break;
    if (!(read.value instanceof Uint8Array)) return yield* unavailable();
    size += read.value.byteLength;
    if (size > 4096) {
      yield* Effect.tryPromise({ try: () => reader.cancel(), catch: unavailable });
      return yield* new GatewayError({ status: 413, message: 'Text too large' });
    }
    chunks.push(new Uint8Array(read.value));
  }
  const raw = yield* Effect.tryPromise({ try: () => new Blob(chunks).text(), catch: unavailable });
  const invalid = () => new GatewayError({ status: 400, message: 'Enter 1–800 characters' });
  const data = yield* Effect.try({ try: (): unknown => JSON.parse(raw), catch: invalid });
  if (!validPayload(data) || !data.text.trim() || data.text.length > 800) return yield* invalid();
  return data.text;
});
