import * as amqp from "amqplib";

import { thirdPartyConfig } from "@config";

let channel: amqp.Channel | null = null;
let connection: amqp.ChannelModel | null = null;

async function initRabbit() {
  connection = await amqp.connect(thirdPartyConfig.RABBIT.url);
  channel = await connection.createChannel();

  // Declare a durable topic‐exchange
  await channel.assertExchange(thirdPartyConfig.RABBIT.exchange, "topic", { durable: true });
  console.log(`Exchange "${thirdPartyConfig.RABBIT.exchange}" ready`);
}

async function sendTask(eventType: string, payload: any) {
  if (!channel) await initRabbit();
  channel!.publish(
    thirdPartyConfig.RABBIT.exchange,
    eventType, // e.g. "order.created"
    Buffer.from(JSON.stringify(payload)),
    { persistent: true }
  );
}

async function consumeTasks(
  serviceQueue: string,
  bindingKeys: string[], // e.g. ["order.*", "payment.failed"]
  onMessage: (msg: any) => Promise<void>
) {
  if (!channel) await initRabbit();

  await channel!.assertQueue(serviceQueue, { durable: true });

  for (const key of bindingKeys) {
    await channel!.bindQueue(serviceQueue, thirdPartyConfig.RABBIT.exchange, key);
  }

  await channel!.prefetch(thirdPartyConfig.RABBIT.prefetchCount || 10);
  await channel!.consume(serviceQueue, (rawMsg) => {
    if (!rawMsg) return;
    (async () => {
      try {
        const data = JSON.parse(rawMsg.content.toString());
        await onMessage(data);
        channel!.ack(rawMsg);
      } catch (err) {
        console.error("Error handling RabbitMQ message:", err);
        // dead‐letter or drop
        channel!.nack(rawMsg, false, false);
      }
    })();
  });
  console.log(`Consumer bound to queue "${serviceQueue}" [${bindingKeys.join(", ")}]`);
}

async function shutdownRabbit() {
  if (!channel || !connection) return;

  await channel.close();
  await connection.close();
  console.log("RabbitMQ disconnected");
}

export { consumeTasks, initRabbit, sendTask, shutdownRabbit };
