import { IEventReceiveCommunicationService } from "@models";

const onHandleKafkaEvent = (event: IEventReceiveCommunicationService): void => {
  const { type, correlationId } = event;

  switch (type) {
    default: {
      console.log(`Received event: ${correlationId || "unknown"} of type: ${type}`);
      break;
    }
  }
};

export { onHandleKafkaEvent };
