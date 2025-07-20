import { initElastic, shutdownElastic } from "./elastic";
import { initKafka, shutdownKafka } from "./kafka";
import { initRabbit, shutdownRabbit } from "./rabbit";
import { initRedis, shutdownRedis } from "./redis";

import { IKafkaEvent } from "@models";
import { kafkaService } from "@services";

function processEvent(event: IKafkaEvent) {
  kafkaService.onHandleKafkaEvent(event);
}

async function startServices() {
  await initRedis();
  await initRabbit();
  await initElastic();
  await initKafka(processEvent);
}

async function shutdownServices() {
  await shutdownKafka();
  await shutdownRabbit();
  await shutdownRedis();
  shutdownElastic();
}

export { shutdownServices, startServices };
