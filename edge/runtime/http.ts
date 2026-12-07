import { Data } from 'effect';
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
