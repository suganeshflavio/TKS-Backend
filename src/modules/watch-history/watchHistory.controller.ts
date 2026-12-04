import { Request, Response } from "express";
import { asyncHandler } from "../../utils/asyncHandler";
import { successResponse } from "../../utils/response";
import {
  getWatchHistoryQuerySchema,
  recordWatchHistorySchema,
} from "./watchHistory.validation";
import {
  getWatchHistoryService,
  recordWatchHistoryService,
} from "./watchHistory.service";

export const recordWatchHistory = asyncHandler(async (req: Request, res: Response) => {
  const payload = recordWatchHistorySchema.parse(req.body ?? {});

  const record = await recordWatchHistoryService({
    ...payload,
    userId: req.user!.userId,
  });

  return successResponse(res, "Watch history recorded successfully", record);
});

export const getMyWatchHistory = asyncHandler(async (req: Request, res: Response) => {
  const query = getWatchHistoryQuerySchema.parse(req.query);

  const data = await getWatchHistoryService({
    ...query,
    userId: req.user!.userId,
  });

  return successResponse(res, "My watch history fetched successfully", data);
});

export const getAdminWatchHistory = asyncHandler(async (req: Request, res: Response) => {
  const query = getWatchHistoryQuerySchema.parse(req.query);

  const data = await getWatchHistoryService(query);

  return successResponse(res, "Watch history fetched successfully", data);
});
