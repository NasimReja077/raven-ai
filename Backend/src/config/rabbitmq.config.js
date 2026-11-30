import amqplib from "amqplib";

const EMAIL_QUEUE = "email_queue";
const RETRY_QUEUE = "email_queue.retry";
const DEAD_QUEUE = "email_queue.dead";
let connection;
let channel;

export const connectToRabbitMQ = async () => {
  if (channel) return { connection, channel };
  const url = process.env.RABBITMQ_URL;
  if (!url) {
    console.warn("RABBITMQ_URL is not configured; email delivery will use direct SMTP fallback");
    return null;
  }

  try {
    connection = await amqplib.connect(url);
    channel = await connection.createConfirmChannel();
    await channel.assertQueue(EMAIL_QUEUE, { durable: true });
    await channel.assertQueue(DEAD_QUEUE, { durable: true });
    await channel.assertQueue(RETRY_QUEUE, {
      durable: true,
      arguments: {
        "x-message-ttl": Number(process.env.EMAIL_RETRY_DELAY_MS) || 10_000,
        "x-dead-letter-exchange": "",
        "x-dead-letter-routing-key": EMAIL_QUEUE,
      },
    });

    connection.on("error", (error) => {
      console.error("RabbitMQ connection error:", error.message);
    });
    connection.on("close", () => {
      connection = undefined;
      channel = undefined;
      console.error("RabbitMQ connection closed");
    });
    console.log("RabbitMQ connected; email queues are ready");
    return { connection, channel };
  } catch (error) {
    connection = undefined;
    channel = undefined;
    console.error("RabbitMQ connection failed:", error.message);
    return null;
  }
};

export const isRabbitReady = () => Boolean(channel);
export const getChannel = () => channel;

export const publishToEmailQueue = async (payload) => {
  if (!channel) throw new Error("RabbitMQ channel is not available");
  await new Promise((resolve, reject) => {
    channel.sendToQueue(
      payload.attempts ? RETRY_QUEUE : EMAIL_QUEUE,
      Buffer.from(JSON.stringify(payload)),
      {
        persistent: true,
        contentType: "application/json",
        priority: Number(payload.priority) || 1,
        messageId: payload.id,
      },
      (error) => (error ? reject(error) : resolve()),
    );
  });
};

export const closeRabbitMQ = async () => {
  const currentChannel = channel;
  const currentConnection = connection;
  channel = undefined;
  connection = undefined;
  try {
    if (currentChannel) await currentChannel.close();
  } finally {
    if (currentConnection) await currentConnection.close();
  }
};
