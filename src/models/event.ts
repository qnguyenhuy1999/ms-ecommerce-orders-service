// interface Error {
//   message: string;
// }

interface IEventReceiveCommunicationService {
  correlationId: string;
  type: string;
  data: any;
  reply_to?: string;
  timestamp?: string | Date;
}

interface IEventMessageType {
  request: string;
  response: string;
}

export { IEventMessageType, IEventReceiveCommunicationService };
