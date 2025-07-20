import { Kafka, logLevel } from "kafkajs";
import { v4 as uuidv4 } from "uuid";

import { thirdPartyConfig } from "@config";
import { KAFKA_TOPIC } from "@constants";
import { IKafkaEvent, Topic } from "@models";

const kafka = new Kafka({
  clientId: thirdPartyConfig.KAFKA.clientId,
  brokers: thirdPartyConfig.KAFKA.brokers,
  logLevel: logLevel.INFO,
});
const producer = kafka.producer();
const consumer = kafka.consumer({ groupId: `${thirdPartyConfig.KAFKA.clientId}-group` });

async function initKafka(onMessage: (event: IKafkaEvent, topic: Topic) => void) {
  await producer.connect();
  await consumer.connect();

  Object.values(KAFKA_TOPIC).forEach(async (topic) => {
    await consumer.subscribe({ topic, fromBeginning: false });
  });

  await consumer.run({
    eachMessage: async ({ message, topic, ...rest }) => {
      try {
        await rest.heartbeat();
        const event: IKafkaEvent | null = message.value ? JSON.parse(message.value.toString()) : null;
        if (event) {
          onMessage(event, topic);
        }
        await rest.heartbeat();
      } catch (err) {
        console.error("Kafka message processing error:", err);
      }
    },
  });
  console.log("Kafka consumer started");
}

async function publishEvent(event: IKafkaEvent) {
  const { topic, data } = event;

  const eventToSend: IKafkaEvent = {
    topic,
    data,
    correlationId: event.correlationId || uuidv4(),
  };

  await producer.send({
    topic: topic,
    messages: [{ value: JSON.stringify(eventToSend) }],
  });
}

async function shutdownKafka() {
  await consumer.disconnect();
  await producer.disconnect();
  console.log("Kafka disconnected");
}

export { initKafka, publishEvent, shutdownKafka };
