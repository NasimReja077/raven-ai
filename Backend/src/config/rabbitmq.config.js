import amqplib from 'amqplib';


const QUEUE = "email_queue";

// let connection, channel;
let connection, channel;
export const connectToRabbitMQ = async () => {
    try {
        const url = process.env.RABBITMQ_URL;
        connection = await amqplib.connect(url);
        channel = await connection.createChannel();
        await channel.assertQueue(QUEUE, { 
            durable: true 
        });
        console.log("RabbitMQ connected & email_queue asserted");
        return { connection, channel };

        // await channel.assertExchange(EXCHANGE_NAME, 'direct', { durable: true });
        // await channel.bindQueue(QUEUE, EXCHANGE_NAME, QUEUE);
        // console.log('Connected to RabbitMQ');
        // return { connection, channel };
    } catch (error) {
        console.error("RabbitMQ connection error:", error.message);
        // Don't exit — allow app to start without queue in some environments
        return null;
    }
};

// Export the channel for use in other parts of the application
export const getChannel = () => channel;

// Function to publish messages to the email queue
export const publishToEmailQueue = async (payload) => {
  if (!channel) {
    console.warn("RabbitMQ channel not available — email will be skipped");
    return false;
  }

  const message = Buffer.from(JSON.stringify(payload));
  return channel.sendToQueue(QUEUE, message, {
    persistent: true,
    contentType: "application/json",
  });
};

// Function to close the RabbitMQ connection and channel
export const closeRabbitMQ = async () => {
  try {
    if (channel) await channel.close();
    if (connection) await connection.close();
  } catch (err) {
    console.error("Error closing RabbitMQ:", err.message);
  }
};