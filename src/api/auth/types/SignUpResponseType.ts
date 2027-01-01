import type { ApiBaseResponseType } from "../../_base/types/ApiBaseResponseType";

export interface SignUpResponseType extends ApiBaseResponseType<{
  id: string;
  temporaryPassword: boolean;
}> {}
