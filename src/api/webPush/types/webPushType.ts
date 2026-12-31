import type { ApiBaseResponseType } from "../../_base/types/ApiBaseResponseType";

export interface PostPushSubscribeRequest {
  endpoint: string;
  p256dh: string;
  auth: string;
}

export type PushVapidKeyResult = Record<string, string>;

export interface GetPushVapidKeyResponse extends ApiBaseResponseType<PushVapidKeyResult> {}
