import prisma from "../../config/prisma";
import { Prisma } from "@prisma/client";
import { GetWatchHistoryQueryDto, RecordWatchHistoryDto } from "./watchHistory.types";

const watchHistoryInclude = {
  user: {
    select: {
      id: true,
      name: true,
      email: true,
      mobile: true,
      class: true,
    },
  },
  video: {
    select: {
      id: true,
      videoName: true,
      duration: true,
    },
  },
  topic: {
    select: {
      id: true,
      name: true,
    },
  },
} as const;

export const videoExistsRepository = async (videoId: string) => {
  return prisma.video.findUnique({
    where: { id: videoId },
    select: { id: true },
  });
};

export const topicExistsRepository = async (topicId: string) => {
  return prisma.topic.findUnique({
    where: { id: topicId },
    select: { id: true },
  });
};

const computeCompleted = (
  payload: Pick<
    RecordWatchHistoryDto,
    "completed" | "lastPositionSeconds" | "videoDurationSeconds"
  >
) =>
  Boolean(payload.completed) ||
  (payload.videoDurationSeconds > 0 &&
    payload.lastPositionSeconds >= Math.floor(payload.videoDurationSeconds * 0.9));

const updateExistingWatchHistory = async (
  existing: {
    id: string;
    watchedSeconds: number;
    videoDurationSeconds: number;
    completed: boolean;
    topicId: string | null;
  },
  payload: RecordWatchHistoryDto,
  isCompleted: boolean
) => {
  let watchedSecondsUpdate: number | { increment: number } | undefined;
  if (payload.watchedSecondsDelta !== undefined) {
    watchedSecondsUpdate = { increment: payload.watchedSecondsDelta };
  } else if (payload.watchedSeconds !== undefined) {
    watchedSecondsUpdate = Math.max(existing.watchedSeconds, payload.watchedSeconds);
  }

  return prisma.videoWatchHistory.update({
    where: { id: existing.id },
    data: {
      ...(watchedSecondsUpdate !== undefined ? { watchedSeconds: watchedSecondsUpdate } : {}),
      lastPositionSeconds: payload.lastPositionSeconds,
      videoDurationSeconds: Math.max(
        existing.videoDurationSeconds,
        payload.videoDurationSeconds
      ),
      completed: existing.completed || isCompleted,
      topicId: payload.topicId ?? existing.topicId,
      lastWatchedAt: new Date(),
    },
    include: watchHistoryInclude,
  });
};

export const upsertWatchHistoryRepository = async (payload: RecordWatchHistoryDto) => {
  const isCompleted = computeCompleted(payload);

  const existing = await prisma.videoWatchHistory.findUnique({
    where: {
      userId_sessionId: {
        userId: payload.userId,
        sessionId: payload.sessionId,
      },
    },
    select: {
      id: true,
      watchedSeconds: true,
      videoDurationSeconds: true,
      completed: true,
      topicId: true,
    },
  });

  if (existing) {
    return updateExistingWatchHistory(existing, payload, isCompleted);
  }

  const initialWatchedSeconds =
    payload.watchedSecondsDelta ?? payload.watchedSeconds ?? 0;

  try {
    return await prisma.videoWatchHistory.create({
      data: {
        userId: payload.userId,
        videoId: payload.videoId,
        topicId: payload.topicId ?? null,
        sessionId: payload.sessionId,
        watchedSeconds: initialWatchedSeconds,
        lastPositionSeconds: payload.lastPositionSeconds,
        videoDurationSeconds: payload.videoDurationSeconds,
        completed: isCompleted,
      },
      include: watchHistoryInclude,
    });
  } catch (err) {
    if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === "P2002") {
      const concurrent = await prisma.videoWatchHistory.findUnique({
        where: {
          userId_sessionId: {
            userId: payload.userId,
            sessionId: payload.sessionId,
          },
        },
        select: {
          id: true,
          watchedSeconds: true,
          videoDurationSeconds: true,
          completed: true,
          topicId: true,
        },
      });
      if (concurrent) {
        return updateExistingWatchHistory(concurrent, payload, isCompleted);
      }
    }
    throw err;
  }
};

export const getWatchHistoryRepository = async (query: GetWatchHistoryQueryDto) => {
  const page = query.page || 1;
  const limit = query.limit || 10;
  const skip = (page - 1) * limit;

  const where: Prisma.VideoWatchHistoryWhereInput = {};

  if (query.videoId) {
    where.videoId = query.videoId;
  }

  if (query.userId) {
    where.userId = query.userId;
  }

  if (query.search) {
    where.OR = [
      {
        user: {
          name: {
            contains: query.search,
            mode: "insensitive",
          },
        },
      },
      {
        user: {
          email: {
            contains: query.search,
            mode: "insensitive",
          },
        },
      },
      {
        user: {
          mobile: {
            contains: query.search,
          },
        },
      },
      {
        video: {
          videoName: {
            contains: query.search,
            mode: "insensitive",
          },
        },
      },
      {
        topic: {
          name: {
            contains: query.search,
            mode: "insensitive",
          },
        },
      },
    ];
  }

  const [records, total] = await Promise.all([
    prisma.videoWatchHistory.findMany({
      where,
      include: watchHistoryInclude,
      skip,
      take: limit,
      orderBy: {
        lastWatchedAt: "desc",
      },
    }),
    prisma.videoWatchHistory.count({ where }),
  ]);

  return {
    records,
    total,
    page,
    limit,
  };
};
