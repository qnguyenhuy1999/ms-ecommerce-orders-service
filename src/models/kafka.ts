import { KAFKA_TOPIC } from "@constants";

type Topic = (typeof KAFKA_TOPIC)[keyof typeof KAFKA_TOPIC];

interface IKafkaEvent {
  correlationId?: string;
  topic: Topic;
  data: object;
  timestamp?: Date;
}

export { IKafkaEvent, Topic };
