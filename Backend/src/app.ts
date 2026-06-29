import cors from "cors";
import express, { Application } from "express";
import compression from "compression";
import i18n from "i18n";
import morgan from "morgan";
import swaggerUi from "swagger-ui-express";
import swaggerSpec from "./providers/swagger";
import dotenv from "dotenv";

dotenv.config();

const app: Application = express();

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

app.use(compression());
app.use(morgan("dev"));
app.use(express.json());

i18n.configure({
  locales: ["en", "fr"],
  directory: __dirname + "/locales",
  defaultLocale: "en",
});
app.use(i18n.init);

// Swagger Setup
app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec));

export default app;
