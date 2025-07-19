import amqp from "amqplib";

import { thirdPartyConfig } from "@config";

let channel: amqp.Channel | null = null;
let isConnecting = false;

async function startRabbit() {
  if (isConnecting || channel) return;

  isConnecting = true;
  try {
    const conn = await amqp.connect(thirdPartyConfig.RABBIT.url);
    channel = await conn.createChannel();
    await channel.assertQueue(thirdPartyConfig.RABBIT.queue, { durable: true });
  } catch (error) {
    console.error("Failed to connect to RabbitMQ:", error);
    throw error;
  } finally {
    isConnecting = false;
  }
}

async function sendTask(task: any) {
  if (!channel) {
    console.warn("RabbitMQ channel not available, attempting to reconnect...");
    await startRabbit();

    if (!channel) {
      throw new Error("RabbitMQ channel is not available after reconnection attempt");
    }
  }

  try {
    channel.sendToQueue(thirdPartyConfig.RABBIT.queue, Buffer.from(JSON.stringify(task)), { persistent: true });
    console.log("Task sent to RabbitMQ:", task);
  } catch (error) {
    console.error("Failed to send task to RabbitMQ:", error);
    // Reset channel on error to trigger reconnection on next attempt
    channel = null;
    throw error;
  }
}

export { sendTask, startRabbit };
