export interface RecordWatchHistoryDto {
  userId: string;
  videoId: string;
  topicId?: string;
  sessionId: string;
  watchedSecondsDelta?: number;
  watchedSeconds?: number;
  lastPositionSeconds: number;
  videoDurationSeconds: number;
  completed?: boolean;
}

export interface GetWatchHistoryQueryDto {
  page?: number;
  limit?: number;
  search?: string;
  videoId?: string;
  userId?: string;
}
