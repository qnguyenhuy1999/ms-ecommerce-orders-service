import { v4 as uuidv4 } from "uuid";

import { IEventReceiveCommunicationService } from "@models";
import { publishEvent } from "@plugins";

interface PendingRequest<T = any> {
  resolve: (value: T) => void;
  reject: (error: Error) => void;
  timeout: NodeJS.Timeout;
  timestamp: number;
}

class EventManager {
  private static instance: EventManager;
  private pendingRequests = new Map<string, PendingRequest>();
  private cleanupInterval: NodeJS.Timeout;

  constructor(
    private defaultTimeoutMs = 15000, // 15 seconds default timeout
    private cleanupIntervalMs = 60000 // 60 seconds cleanup interval
  ) {
    // Periodically clean up expired requests
    this.cleanupInterval = setInterval(() => {
      this.cleanupExpiredRequests();
    }, this.cleanupIntervalMs);
  }

  static getInstance(): EventManager {
    if (!EventManager.instance) {
      EventManager.instance = new EventManager();
    }
    return EventManager.instance;
  }

  /**
   * Send a request and wait for a response
   */
  async sendRequest(
    requestType: string,
    responseType: string,
    data: Pick<IEventReceiveCommunicationService, "data">,
    timeoutMs = this.defaultTimeoutMs
  ): Promise<IEventReceiveCommunicationService> {
    const correlationId = uuidv4();

    const promise = new Promise<IEventReceiveCommunicationService>((resolve, reject) => {
      const timeout = setTimeout(() => {
        this.pendingRequests.delete(correlationId);
        reject(new Error(`Request timeout for ${requestType} after ${timeoutMs}ms`));
      }, timeoutMs);

      this.pendingRequests.set(correlationId, {
        resolve,
        reject,
        timeout,
        timestamp: Date.now(),
      });
    });

    // Publish the request event with consistent structure
    await publishEvent({
      type: requestType,
      correlationId: correlationId,
      data: data.data,
      reply_to: responseType,
    });

    return promise;
  }

  /**
   * Handle incoming response events
   */
  handleResponse(correlationId: string, data: any, error?: string): boolean {
    const pendingRequest = this.pendingRequests.get(correlationId);

    if (!pendingRequest) {
      console.warn(`No pending request found for correlation ID: ${correlationId}`);
      return false;
    }

    clearTimeout(pendingRequest.timeout);
    this.pendingRequests.delete(correlationId);

    if (error) {
      pendingRequest.reject(new Error(error));
    } else {
      pendingRequest.resolve(data);
    }

    return true;
  }

  /**
   * Clean up expired requests (older than 2x timeout)
   */
  private cleanupExpiredRequests(): void {
    const now = Date.now();
    const maxAge = this.defaultTimeoutMs * 2;

    for (const [correlationId, request] of this.pendingRequests.entries()) {
      if (now - request.timestamp > maxAge) {
        clearTimeout(request.timeout);
        this.pendingRequests.delete(correlationId);
        console.warn(`Cleaned up expired request: ${correlationId}`);
      }
    }
  }

  /**
   * Cleanup resources
   */
  destroy(): void {
    clearInterval(this.cleanupInterval);

    // Reject all pending requests
    for (const [, request] of this.pendingRequests.entries()) {
      clearTimeout(request.timeout);
      request.reject(new Error("EventManager destroyed"));
    }

    this.pendingRequests.clear();
  }

  getPendingRequestCount(): number {
    return this.pendingRequests.size;
  }
}

// Singleton instance
const eventManager = EventManager.getInstance();

export { eventManager };
