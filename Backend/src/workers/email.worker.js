import {
  closeRabbitMQ,
  connectToRabbitMQ,
  getChannel,
  publishToEmailQueue,
} from "../config/rabbitmq.config.js";
import { deliverEmail } from "../services/mailSender.service.js";

const MAX_ATTEMPTS = Number(process.env.EMAIL_MAX_ATTEMPTS) || 4;

const publishDeadLetter = async (job, reason) => {
  const channel = getChannel();
  await new Promise((resolve, reject) => {
    channel.sendToQueue(
      "email_queue.dead",
      Buffer.from(JSON.stringify({ ...job, failedAt: Date.now(), reason })),
      { persistent: true, contentType: "application/json" },
      (error) => (error ? reject(error) : resolve()),
    );
  });
};

const processMessage = async (channel, message) => {
  if (!message) return;
  let job;
  try {
    job = JSON.parse(message.content.toString());
    if (!job.id || !job.to || !job.type) throw new Error("Invalid email job");
    await deliverEmail(job);
    channel.ack(message);
  } catch (error) {
    const attempts = Number(job?.attempts || 0) + 1;
    try {
      if (!job || attempts >= MAX_ATTEMPTS) {
        await publishDeadLetter(job || { raw: message.content.toString() }, error.message);
      } else {
        await publishToEmailQueue({ ...job, attempts });
      }
      channel.ack(message);
    } catch (publishError) {
      console.error("Email retry/dead-letter publish failed:", publishError.message);
      channel.nack(message, false, true);
    }
    if (job) console.error(`Email job ${job.id} attempt ${attempts} failed:`, error.message);
  }
};

export const startEmailWorker = async () => {
  const connected = await connectToRabbitMQ();
  if (!connected) throw new Error("Email worker could not connect to RabbitMQ");
  const channel = getChannel();
  connected.connection.once("close", () => {
    console.error("Email worker RabbitMQ connection closed; exiting for restart");
    process.exit(1);
  });
  await channel.prefetch(Number(process.env.EMAIL_WORKER_CONCURRENCY) || 5);
  await channel.consume("email_queue", (message) => {
    processMessage(channel, message).catch((error) =>
      console.error("Email worker message handler failed:", error.message),
    );
  });
  const shutdown = async () => {
    await closeRabbitMQ();
    process.exit(0);
  };
  process.once("SIGINT", shutdown);
  process.once("SIGTERM", shutdown);
  console.log("Email worker is consuming email_queue");
  return channel;
};

startEmailWorker().catch((error) => {
  console.error("Email worker failed to start:", error.message);
  process.exitCode = 1;
});
