import { Router } from "express";
import { authenticate } from "../../middleware/auth.middleware";
import { requireAdmin } from "../../middleware/admin.middleware";
import {
  getAdminWatchHistory,
  getMyWatchHistory,
  recordWatchHistory,
} from "./watchHistory.controller";

const router = Router();

router.post("/", authenticate, recordWatchHistory);

router.get("/me", authenticate, getMyWatchHistory);

router.get("/", authenticate, requireAdmin, getAdminWatchHistory);

export default router;
