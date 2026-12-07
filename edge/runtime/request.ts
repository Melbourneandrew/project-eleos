import { Effect, Schema } from 'effect';
import { GatewayError, unavailable } from './http';

const validPayload = Schema.is(Schema.Struct({ text: Schema.String }));
const readBoundedBody = Effect.fn('Eleos.readBoundedBody')(function* (
  reader: ReadableStreamDefaultReader<unknown>,
) {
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
  return yield* Effect.tryPromise({ try: () => new Blob(chunks).text(), catch: unavailable });
});

export const readText = Effect.fn('Eleos.readText')(function* (req: Request) {
  const body = req.body;
  if (!body) return yield* new GatewayError({ status: 400, message: 'Missing text' });
  const raw = yield* Effect.acquireUseRelease(
    Effect.try({ try: () => body.getReader(), catch: unavailable }),
    readBoundedBody,
    (reader) => Effect.sync(() => reader.releaseLock()),
  );
  const invalid = () => new GatewayError({ status: 400, message: 'Enter 1–800 characters' });
  const data = yield* Effect.try({ try: (): unknown => JSON.parse(raw), catch: invalid });
  if (!validPayload(data) || !data.text.trim() || data.text.length > 800) return yield* invalid();
  return data.text;
});
