import { Request, Response } from "express";
import { AuthService } from "../services/auth.service";
// import logger from "../providers/logger";

export class AuthController {
  static async login(req: Request, res: Response) {
    try {
      const authUrl = await AuthService.getAuthUrl();
      res.redirect(authUrl);
    } catch (error) {
      console.error("Auth Error:", error);
      res.status(500).json({ error: "Failed to initiate login" });
    }
  }

  static async authCallback(req: Request, res: Response) {
    try {
      console.log("Auth Callback Triggered");
      if (!req.query.code) {
        return res.status(400).json({ error: "Authorization code missing" });
      }
      console.log("Authorization Code Received:", req.query.code);
      const tokenResponse = await AuthService.getTokenFromCode(
        req.query.code as string
      );
      console.log("Access Token Response:", tokenResponse);
      res.json({ accessToken: tokenResponse.accessToken });
      res.json({ accessToken: tokenResponse.accessToken });
    } catch (error) {
      console.error("Callback Error:", error);

      res.status(500).json({ error: "Authentication failed" });
    }
  }
}
