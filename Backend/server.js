import 'dotenv/config';

import app from "./src/app.js";
import connectDatabase from "./src/config/database.js";
import { connectToRabbitMQ } from "./src/config/rabbitmq.config.js";
import { closeRabbitMQ } from "./src/config/rabbitmq.config.js";
import { connection as redis } from "./src/config/redis.config.js";
import "./src/config/cloudinary.config.js";

console.log("🚀 SERVER STARTING...");

const startServer = async () => {
  try {
    await connectDatabase();
    await connectToRabbitMQ();

    const PORT = process.env.PORT || 5000;

    const server = app.listen(PORT, () => {
      console.log(`✅ Ravin AI running on port ${PORT}`);
    });

    const shutdown = async () => {
      await new Promise((resolve) => server.close(resolve));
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