import { randomUUID } from "node:crypto";
import { AppError } from "../../utils/errors/AppError";
import { GetWatchHistoryQueryDto, RecordWatchHistoryDto } from "./watchHistory.types";
import {
  getWatchHistoryRepository,
  topicExistsRepository,
  upsertWatchHistoryRepository,
  videoExistsRepository,
} from "./watchHistory.repository";

export const recordWatchHistoryService = async (
  payload: Omit<RecordWatchHistoryDto, "sessionId"> & { sessionId?: string }
) => {
  const [video, topic] = await Promise.all([
    videoExistsRepository(payload.videoId),
    payload.topicId ? topicExistsRepository(payload.topicId) : Promise.resolve(null),
  ]);

  if (!video) {
    throw new AppError("Video not found", 404);
  }

  if (payload.topicId && !topic) {
    throw new AppError("Topic not found", 404);
  }

  return upsertWatchHistoryRepository({
    ...payload,
    sessionId: payload.sessionId || randomUUID(),
  });
};

export const getWatchHistoryService = async (query: GetWatchHistoryQueryDto) => {
  const { records, total, page, limit } = await getWatchHistoryRepository(query);

  return {
    records,
    page,
    limit,
    total,
    totalPages: Math.ceil(total / limit),
  };
};
