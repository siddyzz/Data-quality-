import { Router } from "express";
import { AuthController } from "../controllers/auth.controller";
import logger from "../providers/logger";

export const AuthRoute: Router = Router();

AuthRoute.get("/health", async (req, res) => {
  try {
    logger.info("req");
    res.status(200).send("Service is healthy");
  } catch (error) {
    const errorEntity = error as Error;
    logger.info("Health check failed --> " + errorEntity.message);
    res.status(200).send("Service is unhealthy");
  }
});

AuthRoute.get("/login", async (req, res, next) => {
  try {
    await AuthController.login(req, res);
  } catch (error) {
    next(error);
  }
});

AuthRoute.get("/auth/callback", async (req, res, next) => {
  try {
    await AuthController.authCallback(req, res);
  } catch (error) {
    next(error);
  }
});

// AuthRoute.get("/session", async (req, res, next) => {
//   try {
//     await AuthController.getUUIDdata(req, res);
//   } catch (error) {
//     next(error);
//   }
// });
