import { z } from 'zod';

/**
 * Declares Express request as containing a validated body. Shared between the
 * validateBody middleware and route handlers so validation and consumption
 * are connected.
 */
export interface ValidatedRequest<T> {
  validatedBody: T;
}

export type ZodSchema = z.ZodType<unknown, z.ZodTypeDef, unknown>;

/**
 * Validates req.body against a zod schema. The parsed value is attached as
 * req.validatedBody. Invalid payloads are rejected with 400 and a structured
 * error listing each issue path and message.
 */
export function validateBody<T extends ZodSchema>(schema: T) {
  return (req: unknown, _res: unknown, next: (err?: unknown) => void): void => {
    const request = req as { body?: unknown } & ValidatedRequest<z.infer<T>>;
    const result = schema.safeParse(request.body ?? {});
    if (!result.success) {
      next({
        name: 'AppError',
        statusCode: 400,
        code: 'VALIDATION_ERROR',
        message: 'Request validation failed',
        details: result.error.issues.map((issue) => ({
          path: issue.path.join('.'),
          message: issue.message,
        })),
      });
      return;
    }
    request.validatedBody = result.data;
    next();
  };
}
