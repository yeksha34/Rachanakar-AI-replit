import { z } from 'zod';
import { insertWorldSchema, insertBotSchema, insertBotPlatformContentSchema, insertBotImageSchema, worlds, bots, botPlatformContent, botImages } from './schema';

export const errorSchemas = {
  validation: z.object({
    message: z.string(),
    field: z.string().optional(),
  }),
  notFound: z.object({
    message: z.string(),
  }),
  internal: z.object({
    message: z.string(),
  }),
};

export const api = {
  worlds: {
    list: {
      method: 'GET' as const,
      path: '/api/worlds',
      responses: {
        200: z.array(z.custom<typeof worlds.$inferSelect>()),
      },
    },
    create: {
      method: 'POST' as const,
      path: '/api/worlds',
      input: insertWorldSchema,
      responses: {
        201: z.custom<typeof worlds.$inferSelect>(),
        400: errorSchemas.validation,
      },
    },
    get: {
      method: 'GET' as const,
      path: '/api/worlds/:id',
      responses: {
        200: z.custom<typeof worlds.$inferSelect>(),
        404: errorSchemas.notFound,
      },
    },
    delete: {
      method: 'DELETE' as const,
      path: '/api/worlds/:id',
      responses: {
        204: z.void(),
        404: errorSchemas.notFound,
      },
    },
  },
  bots: {
    list: {
      method: 'GET' as const,
      path: '/api/bots',
      responses: {
        200: z.array(z.custom<typeof bots.$inferSelect>()),
      },
    },
    create: {
      method: 'POST' as const,
      path: '/api/bots',
      input: insertBotSchema,
      responses: {
        201: z.custom<typeof bots.$inferSelect>(),
        400: errorSchemas.validation,
      },
    },
    get: {
      method: 'GET' as const,
      path: '/api/bots/:id',
      responses: {
        200: z.custom<typeof bots.$inferSelect & { platformContent: typeof botPlatformContent.$inferSelect[], images: typeof botImages.$inferSelect[] }>(),
        404: errorSchemas.notFound,
      },
    },
    update: {
      method: 'PUT' as const,
      path: '/api/bots/:id',
      input: insertBotSchema.partial(),
      responses: {
        200: z.custom<typeof bots.$inferSelect>(),
        404: errorSchemas.notFound,
      },
    },
    delete: {
      method: 'DELETE' as const,
      path: '/api/bots/:id',
      responses: {
        204: z.void(),
        404: errorSchemas.notFound,
      },
    },
    generateContent: {
      method: 'POST' as const,
      path: '/api/bots/:id/generate',
      input: z.object({
        platform: z.string(),
      }),
      responses: {
        200: z.custom<typeof botPlatformContent.$inferSelect>(),
        404: errorSchemas.notFound,
      },
    },
    generateImage: {
      method: 'POST' as const,
      path: '/api/bots/:id/images/generate',
      input: z.object({
        type: z.enum(['character', 'background', 'scenario']),
        prompt: z.string(),
      }),
      responses: {
        200: z.custom<typeof botImages.$inferSelect>(),
        404: errorSchemas.notFound,
      },
    },
  },
};

export function buildUrl(path: string, params?: Record<string, string | number>): string {
  let url = path;
  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (url.includes(`:${key}`)) {
        url = url.replace(`:${key}`, String(value));
      }
    });
  }
  return url;
}
