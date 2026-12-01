import express from "express";
import helmet from "helmet";
import cors from "cors";
import cookieParser from "cookie-parser";
import morgan from "morgan";
import { apiLimiter } from "./middlewares/rateLimitMiddleware.js";
import errorHandler from "./middlewares/errorMiddleware.js";

import "./models/User.model.js";
import "./models/SaveItem.models.js";
import "./models/Tag.models.js";
import "./models/Collection.models.js";

import authRoutes from "./routes/auth.routes.js";
import userRouter from "./routes/user.routes.js";
import savesRouter from "./routes/saves.routes.js";
import collectionsRouter from "./routes/collections.routes.js";
import tagsRouter from "./routes/tags.routes.js";
import clusteringRouter from "./routes/clustering.routes.js";
import graphRouter from "./routes/graph.routes.js";
import chatRouter from "./routes/chat.routes.js";

const app = express();

app.use(morgan("dev"));
app.use(helmet());

app.use(
  cors({
    origin: [
      "http://localhost:5173",
      "http://127.0.0.1:5173",
      process.env.FRONTEND_URL,
    ].filter(Boolean),
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE"],
    credentials: true,
  }),
);

app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true, limit: "10mb" }));
app.use(cookieParser());

app.use("/api", apiLimiter);

if (process.env.NODE_ENV === "production") {
  app.use(morgan("combined"));
}

app.use("/api/auth", authRoutes);
app.use("/api/users", userRouter);
app.use("/api/saves", savesRouter);
app.use("/api/collections", collectionsRouter);
app.use("/api/tags", tagsRouter);
app.use("/api/clusters", clusteringRouter);
app.use("/api/graph", graphRouter);
app.use("/api/chat", chatRouter);

app.get("/", (req, res) => res.send("Raven AI running..."));

app.get("/health", (req, res) =>
  res.json({ status: "ok", env: process.env.NODE_ENV }),
);

app.use(errorHandler);

export default app;
