import { vi } from 'vitest';

export const buildResponse = (
  body: unknown,
  ok = true,
  status = 200,
): Response =>
  ({
    ok,
    status,
    json: vi.fn(async () => body),
  }) as unknown as Response;
