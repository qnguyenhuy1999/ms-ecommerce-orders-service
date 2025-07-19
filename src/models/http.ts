import { EHttpStatusCode, EServiceResponseCode } from "@enums";

export interface IResponseService<T = Record<string, any> | Record<string, any>[] | null> {
  status: EHttpStatusCode;
  statusCode?: EServiceResponseCode;
  message: string;
  data: T;
  error?: string;
}
