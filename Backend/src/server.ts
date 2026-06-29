import dotenv from "dotenv";
import express, { Express, NextFunction, Request, Response } from "express";
import "reflect-metadata";
import helmet from "helmet";
import cors from "cors";
import { i18nextMiddleware } from "./config/i18n";
import { setupSwagger } from "./config/swagger";
import router from "./routes";
import { AuthRoute } from "./routes/auth.route";
// import DataQualityRoute from "./routes/";
import logger from "./providers/logger";

dotenv.config();

const app: Express = express();
const corsOrigins = process.env.CORS_ORIGINS
  ? process.env.CORS_ORIGINS.split(",").map((origin) => origin.trim())
  : [];
app.use(
  cors({
    origin: corsOrigins,
    credentials: true, // Allow credentials (cookies, auth headers)
    methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS", "PATCH"],
    allowedHeaders: [
      "Content-Type",
      "Authorization",
      "X-Requested-With",
      "Accept",
      "Origin",
    ],
  })
);
// Then apply other middleware
app.use(express.json());
setupSwagger(app);
const urlValidator = (req: Request, res: Response, next: NextFunction) => {
  const url = req.url;

  if (!url || typeof url !== "string") {
    res.status(400).json({ error: "Invalid URL" });
  } else if (req.path === "/auth/callback") {
    next();
  } else {
    const sanitizedUrl = url.replace(/[^a-zA-Z0-9:/?&%=.-]/g, "");

    if (sanitizedUrl !== url) {
      res.status(400).json({ error: "Invalid URL" });
    } else {
      next();
    }
  }
};

// Apply URL validation middleware to all routes
app.use(urlValidator);

app.use("/auth", AuthRoute);
// app.use("/api/", DataQualityRoute);

app.use(i18nextMiddleware);
app.use("/", router);

// Move helmet configuration after CORS
const helmetOptions = {
  contentSecurityPolicy: {
    directives: {
      "default-src": ["'self'"],
      "script-src": ["'self'", "https://cdn.example.com"],
      "style-src": ["'self'", "https://fonts.googleapis.com"],
      "font-src": ["'self'", "https://fonts.gstatic.com"],
      "img-src": ["'self'", "https://example.com"],
      "connect-src": [
        "'self'",
        "https://api.example.com",
        "http://localhost:5173",
      ],
      "object-src": ["'none'"],
      "upgrade-insecure-requests": [],
    },
  },
  crossOriginResourcePolicy: { policy: "cross-origin" as const },
  crossOriginEmbedderPolicy: false,
};

app.use(helmet(helmetOptions));
app.use(helmet.xssFilter());

if (process.env.NODE_ENV !== "lambda") {
  const PORT = process.env.PORT ?? 3000;
  app.listen(PORT, () => {
    logger.info(`Server running locally on ${PORT}`);
  });
}

export default app;
