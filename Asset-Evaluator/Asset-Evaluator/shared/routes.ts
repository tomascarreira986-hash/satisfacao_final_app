import { z } from "zod";
import { insertFeedbackSchema, feedback } from "./schema";

export const errorSchemas = {
  unauthorized: z.object({ message: z.string() }),
  validation: z.object({ message: z.string() }),
  internal: z.object({ message: z.string() }),
};

export const api = {
  feedback: {
    create: {
      method: "POST" as const,
      path: "/api/feedback",
      input: insertFeedbackSchema,
      responses: {
        201: z.custom<typeof feedback.$inferSelect>(),
        400: errorSchemas.validation,
      },
    },
    list: {
      method: "GET" as const,
      path: "/api/feedback",
      responses: {
        200: z.array(z.custom<typeof feedback.$inferSelect>()),
        401: errorSchemas.unauthorized,
      },
    },
    stats: {
      method: "GET" as const,
      path: "/api/stats",
      responses: {
        200: z.object({
          total: z.number(),
          byType: z.record(z.number()),
          byTypePercentage: z.record(z.number()),
          dailyTrend: z.array(z.object({ date: z.string(), count: z.number() })),
        }),
        401: errorSchemas.unauthorized,
      },
    },
    export: {
      method: "GET" as const,
      path: "/api/export/:format", // format: csv, txt
      responses: {
        200: z.any(), // File download
        401: errorSchemas.unauthorized,
      },
    },
  },
  admin: {
    login: {
      method: "POST" as const,
      path: "/api/admin/login",
      input: z.object({ password: z.string() }),
      responses: {
        200: z.object({ success: z.boolean() }),
        401: errorSchemas.unauthorized,
      },
    },
  },
};
