import type { Params } from 'nestjs-pino';

const isProduction = process.env.NODE_ENV === 'production';

/** Response headers still reach the log, and the session cookie with them. */
const REDACTED_PATHS = [
  'req.headers.cookie',
  'req.headers.authorization',
  'res.headers["set-cookie"]'
];

/** Logged by value. `type` is user text and stays out, but so are `status` and `outcome` now. */
const LOGGABLE_BODY_VALUES = new Set([
  'status',
  'outcome',
  'isProductCompany',
  'appliedAt',
  'enabled',
  'required'
]);

const MAX_LOGGED_VALUE_LENGTH = 64;

/** Field names are schema, not user data, so all are logged; a value only when allow-listed. */
function summarizeBody(body: unknown): Record<string, unknown> | undefined {
  if (
    !body ||
    typeof body !== 'object' ||
    Array.isArray(body) ||
    Buffer.isBuffer(body)
  ) {
    return undefined;
  }

  const source = body as Record<string, unknown>;
  const fields = Object.keys(source);
  if (fields.length === 0) {
    return undefined;
  }

  const values: Record<string, unknown> = {};
  for (const key of fields) {
    const value = source[key];
    // A nested value could carry free text a list of names cannot see.
    if (
      !LOGGABLE_BODY_VALUES.has(key) ||
      (value !== null && typeof value === 'object')
    ) {
      continue;
    }

    values[key] =
      typeof value === 'string'
        ? value.slice(0, MAX_LOGGED_VALUE_LENGTH)
        : value;
  }

  return Object.keys(values).length > 0 ? { fields, values } : { fields };
}

export const loggerOptions: Params = {
  pinoHttp: {
    level: process.env.LOG_LEVEL || (isProduction ? 'info' : 'debug'),
    redact: { paths: REDACTED_PATHS, censor: '[redacted]' },
    customLogLevel: (_req, res, err) => {
      if (err || res.statusCode >= 500) return 'error';
      if (res.statusCode >= 400) return 'warn';
      return 'info';
    },
    // Request headers are left out whole: auth lives there.
    serializers: {
      req: (req: {
        id: unknown;
        method: string;
        url: string;
        body?: unknown;
        raw?: { body?: unknown };
      }) => {
        const body = summarizeBody(req.raw?.body ?? req.body);
        return {
          id: req.id,
          method: req.method,
          url: req.url,
          ...(body && { body })
        };
      }
    },
    // JSON to stdout in prod for the log shipper; human-readable locally.
    transport: isProduction
      ? undefined
      : { target: 'pino-pretty', options: { singleLine: true } }
  }
};
