import type { ApiBaseResponseType } from "../../_base/types/ApiBaseResponseType";

export interface KakaoLoginResponseType extends ApiBaseResponseType<KakaoLoginType> {}

export interface KakaoLoginType {
  userId: number;
  isTemporaryPassword: boolean;
  termsAgreed: boolean;
}
