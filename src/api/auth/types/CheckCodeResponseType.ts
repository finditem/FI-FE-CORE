import type { ApiBaseResponseType } from "../../_base/types/ApiBaseResponseType";

export interface CheckCodeResponseType extends ApiBaseResponseType<{
  verified: boolean;
}> {}
