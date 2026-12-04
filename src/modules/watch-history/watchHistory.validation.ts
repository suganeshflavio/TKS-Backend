import { z } from "zod";

export const recordWatchHistorySchema = z.object({
  videoId: z.string().min(1, "videoId is required"),
  topicId: z.string().min(1).optional(),
  sessionId: z.string().min(1).max(128).optional(),
  watchedSecondsDelta: z.coerce.number().int().min(0).max(86400).optional(),
  watchedSeconds: z.coerce.number().int().min(0).max(864000).optional(),
  lastPositionSeconds: z.coerce.number().int().min(0).max(864000).default(0),
  videoDurationSeconds: z.coerce.number().int().min(0).max(864000).default(0),
  completed: z.boolean().optional(),
});

export const getWatchHistoryQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(10),
  search: z.string().trim().optional(),
  videoId: z.string().min(1).optional(),
  userId: z.string().min(1).optional(),
});
