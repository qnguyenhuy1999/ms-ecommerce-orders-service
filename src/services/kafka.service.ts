import { IKafkaEvent } from "@models";

const onHandleKafkaEvent = (event: IKafkaEvent): void => {
  const { topic, correlationId, data } = event;

  switch (topic) {
    default: {
      console.log(`Received event: ${correlationId || "unknown"} of type: ${topic} with data: ${JSON.stringify(data)}`);
      break;
    }
  }
};

export { onHandleKafkaEvent };
