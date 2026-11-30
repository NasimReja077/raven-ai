import crypto from "node:crypto";
import ApiError from "../utils/ApiError.js";
import {
  connectToRabbitMQ,
  isRabbitReady,
  publishToEmailQueue,
} from "../config/rabbitmq.config.js";
import { deliverEmail } from "../services/mailSender.service.js";

export const enqueueEmail = async (type, to, data = {}, { priority = 1 } = {}) => {
  const job = { id: crypto.randomUUID(), type, to, data, priority, attempts: 0, createdAt: Date.now() };
  try {
    if (!isRabbitReady()) await connectToRabbitMQ();
    if (!isRabbitReady()) throw new Error("RabbitMQ is not connected");
    await publishToEmailQueue(job);
    return { queued: true, id: job.id };
  } catch (queueError) {
    console.error(`Email queue unavailable for ${type}:`, queueError.message);
    if (process.env.EMAIL_FALLBACK_DIRECT === "false") {
      throw new ApiError(503, "Email service is temporarily unavailable. Please try again shortly.");
    }
    try {
      await deliverEmail(job);
      return { queued: false, fallback: true, id: job.id };
    } catch (emailError) {
      console.error(`Direct email delivery failed for ${type}:`, emailError.message);
      throw new ApiError(503, "Email could not be sent. Please try again shortly.");
    }
  }
};
