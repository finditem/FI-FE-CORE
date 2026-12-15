import { ApiBaseResponseType } from "../../_base/types/ApiBaseResponseType";
import { UserType } from "./UserType";

export interface GetUsersMeResponse extends ApiBaseResponseType<UsersMeType> {}

export interface UsersMeType {
  userId: number;
  nickname: string;
  email: string;
  profileImg: string;
  role: UserType;
  socialUser: boolean;
}
