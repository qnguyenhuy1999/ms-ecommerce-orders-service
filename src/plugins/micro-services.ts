import { ensureIndex } from "./elastic";
import { createKafkaTopic, startKafka } from "./kafka";
import { processEvent } from "./processor";
import { startRabbit } from "./rabbit";

import { thirdPartyConfig } from "@config";

async function main() {
  try {
    // Initialize backends - ensure RabbitMQ and Elasticsearch are ready before Kafka
    await createKafkaTopic(thirdPartyConfig.KAFKA.topic);

    // Initialize RabbitMQ and Elasticsearch first
    await Promise.all([ensureIndex(), startRabbit()]);

    // Then start Kafka (which will start consuming and processing events)
    await startKafka(processEvent);
  } catch (error) {
    console.error("Failed to initialize microservices:", error);
    throw error;
  }
}

export { main, processEvent };
