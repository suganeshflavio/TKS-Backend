-- CreateTable
CREATE TABLE "VideoWatchHistory" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "videoId" TEXT NOT NULL,
    "topicId" TEXT,
    "sessionId" TEXT NOT NULL,
    "watchedSeconds" INTEGER NOT NULL DEFAULT 0,
    "lastPositionSeconds" INTEGER NOT NULL DEFAULT 0,
    "videoDurationSeconds" INTEGER NOT NULL DEFAULT 0,
    "completed" BOOLEAN NOT NULL DEFAULT false,
    "startedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "lastWatchedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "VideoWatchHistory_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "VideoWatchHistory_userId_idx" ON "VideoWatchHistory"("userId");

-- CreateIndex
CREATE INDEX "VideoWatchHistory_videoId_idx" ON "VideoWatchHistory"("videoId");

-- CreateIndex
CREATE INDEX "VideoWatchHistory_topicId_idx" ON "VideoWatchHistory"("topicId");

-- CreateIndex
CREATE INDEX "VideoWatchHistory_lastWatchedAt_idx" ON "VideoWatchHistory"("lastWatchedAt");

-- CreateIndex
CREATE UNIQUE INDEX "VideoWatchHistory_userId_sessionId_key" ON "VideoWatchHistory"("userId", "sessionId");

-- AddForeignKey
ALTER TABLE "VideoWatchHistory" ADD CONSTRAINT "VideoWatchHistory_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "VideoWatchHistory" ADD CONSTRAINT "VideoWatchHistory_videoId_fkey" FOREIGN KEY ("videoId") REFERENCES "Video"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "VideoWatchHistory" ADD CONSTRAINT "VideoWatchHistory_topicId_fkey" FOREIGN KEY ("topicId") REFERENCES "Topic"("id") ON DELETE SET NULL ON UPDATE CASCADE;
