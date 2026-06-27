import cors from "cors";
import express from "express";
import { toNodeHandler } from "better-auth/node";
import { auth } from "./auth.js";
import { env } from "./config/env.js";
import { errorHandler, notFoundHandler } from "./middlewares/error.middleware.js";
import { requireAuth } from "./middlewares/auth.middleware.js";
import { apiRoutes } from "./routes/index.js";

const allowedOrigins = env.frontendUrl
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

const devOrigins = [
  "http://localhost:5173",
  "http://localhost:5174",
  "http://localhost:5175",
  "http://127.0.0.1:5173",
  "http://127.0.0.1:5174",
  "http://127.0.0.1:5175",
];

const trustedCorsOrigins =
  env.nodeEnv === "development" ? [...new Set([...allowedOrigins, ...devOrigins])] : allowedOrigins;

export const app = express();

app.use(
  cors({
    credentials: true,
    origin(origin, callback) {
      if (!origin || trustedCorsOrigins.includes("*") || trustedCorsOrigins.includes(origin)) {
        callback(null, true);
        return;
      }

      callback(new Error("Origin is not allowed by CORS"));
    },
  }),
);

app.all(/^\/api\/auth\/.*$/, toNodeHandler(auth));

app.get("/api/health", (_req, res) => {
  res.json({
    success: true,
    data: {
      status: "ok",
      service: "personal-finance-backend",
    },
  });
});

app.use(express.json({ limit: "3mb" }));
app.use(express.urlencoded({ extended: true }));
app.use("/api", requireAuth, apiRoutes);
app.use(notFoundHandler);
app.use(errorHandler);
