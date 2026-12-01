import 'dotenv/config';

import { createServer } from "node:http";
import { Server } from "socket.io";
import app from "./src/app.js";
import connectDatabase from "./src/config/database.js";
import { connectToRabbitMQ } from "./src/config/rabbitmq.config.js";
import { closeRabbitMQ } from "./src/config/rabbitmq.config.js";
import { connection as redis } from "./src/config/redis.config.js";
import { configureChatSocket } from "./src/sockets/chat.socket.js";
import "./src/config/cloudinary.config.js";

console.log("🚀 SERVER STARTING...");

const startServer = async () => {
  try {
    await connectDatabase();
    await connectToRabbitMQ();

    const PORT = process.env.PORT || 5000;
    const server = createServer(app);
    const allowedOrigins = [
      "http://localhost:5173",
      "http://127.0.0.1:5173",
      process.env.FRONTEND_URL,
    ].filter(Boolean);
    const io = new Server(server, {
      cors: {
        origin: allowedOrigins,
        credentials: true,
      },
    });
    configureChatSocket(io);

    server.listen(PORT, () => {
      console.log(`✅ Ravin AI running on port ${PORT}`);
    });

    if (process.env.RUN_WORKERS === "true") {
      await import("./src/workers/processItem.worker.js");
      if (process.env.RABBITMQ_URL) {
        await import("./src/workers/email.worker.js");
      } else {
        console.warn("RABBITMQ_URL is not configured; email worker is disabled");
      }
    }

    const shutdown = async () => {
      await new Promise((resolve) => io.close(resolve));
      await closeRabbitMQ();
      const mongoose = await import("mongoose");
      await mongoose.default.disconnect();
      if (redis.status !== "wait" && redis.status !== "end") await redis.quit();
      process.exit(0);
    };
    process.once("SIGINT", shutdown);
    process.once("SIGTERM", shutdown);
  } catch (error) {
    console.error("❌ SERVER START ERROR:", error.message);
    process.exitCode = 1;
  }
};

startServer();