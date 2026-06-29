import { Router } from "express";
import { AuthRoute } from "./auth.route";
import DataQualityRoute from "./dataquality.route";
const router = Router();

router.use("/", AuthRoute);
router.use("/api", DataQualityRoute);
export default router;
