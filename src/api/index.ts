export { configureCore, getCoreConfig, type CoreConfig } from "./config/configureCore";

export { default as useAxios } from "./_base/axios/useAxios";
export { default as useAppQuery } from "./_base/query/useAppQuery";
export { default as useAppMutation, type AppMutationOptions } from "./_base/query/useAppMutation";
export { default as useAppInfiniteQuery } from "./_base/query/useAppInfiniteQuery";
export {
  default as useAppCompositeInfiniteQuery,
  type UseAppCompositeInfiniteQueryOptions,
} from "./_base/query/useAppCompositeInfiniteQuery";

export type { ApiBaseResponseType } from "./_base/types/ApiBaseResponseType";
export type {
  SortInfo,
  PageableSortInfo,
  PageableInfo,
  PageResponse,
} from "./_base/types/ApiBasePageableInfoType";

export { completeLogin } from "./_base/auth/completeLogin";
export {
  expireSession,
  getSessionEpoch,
  getTokenVersion,
  isAuthenticationError,
  isSessionTerminal,
  refreshSession,
  resetClientSession,
  startClientSession,
  type RefreshResponse,
} from "./_base/auth/authSession";
export {
  AUTH_LOGIN_SUCCESS_EVENT,
  AUTH_SESSION_ENDED_EVENT,
  AUTH_TOKEN_REFRESHED_EVENT,
} from "./_base/auth/_constants/AUTH_EVENTS";
export { USERS_ME_QUERY_KEY } from "./_base/auth/_constants/USER_QUERY_KEYS";

export type { GetUsersMeResponse, UsersMeType } from "./user/types/UserMeType";
export type { UserType } from "./user/types/UserType";

export { usePostInquiry } from "./inquiry/api/usePostInquiry";
export { useGetUserInquiries } from "./inquiry/api/useGetUserInquiries";
export { useGetUserInquiryById } from "./inquiry/api/useGetUserInquiryById";
export { usePostUserInquiry } from "./inquiry/api/usePostUserInquiry";
export type { PostInquiryRequest } from "./inquiry/types/PostInquiryRequestType";
export type {
  GetInquiriesResponseType,
  InquiryItemType,
  MypageInquiryType,
} from "./inquiry/types/GetInquiriesResponseType";
export type {
  GetByIdInquiryResponseType,
  InquiriesCommentType,
  MypageInquiriesType,
} from "./inquiry/types/GetByIdInquiryResponseType";
export type { PostUserInquiryResponseType } from "./inquiry/types/PostUserInquiryResponseType";
export type {
  InquiryFilterStatus,
  InquiryStatus,
  InquiryTargetType,
  InquiryType,
} from "./inquiry/types/InquiryType";

// 전환 기간 예외: 앱에 남아 있는 webPush 유틸과 auth 도메인 테스트가 axios 인스턴스를 직접 씁니다.
// 이 인스턴스를 쓰는 코드가 모두 core로 옮겨지면(D3, D13) export를 지웁니다.
export { default as authApi } from "./_base/axios/authApi";
export { default as publicApi } from "./_base/axios/publicApi";
export { sessionTransport } from "./_base/auth/authSession";
