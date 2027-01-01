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
export type { PreferredLanguage } from "./user/types/PreferredLanguageType";
export { useGetUserProfileById } from "./user/api/useGetUserProfileById";
export { useGetUsersMe } from "./user/api/useGetUsersMe";
export { useGetUsersMeTemperature } from "./user/api/useGetUsersMeTemperature";
export { usePatchProfile } from "./user/api/usePatchProfile";
export { useGetUserMeFavorites } from "./user/api/useGetUserMeFavorites";
export { useGetUserMeFavoritePlaces } from "./user/api/useGetUserMeFavoritePlaces";
export { useGetUsersMePosts } from "./user/api/useGetUsersMePosts";
export { usePostVerifyPassword } from "./user/api/usePostVerifyPassword";
export { usePostChangePassword } from "./user/api/usePostChangePassword";
export { useGetUserActivity } from "./user/api/useGetUserActivity";
export { useGetUserComments } from "./user/api/useGetUserComments";
export { useDeleteAccount } from "./user/api/useDeleteAccount";
export { usePatchKakaoTerms } from "./user/api/usePatchKakaoTerms";
export { useGetPreferredLanguage } from "./user/api/useGetPreferredLanguage";
export { usePatchPreferredLanguage } from "./user/api/usePatchPreferredLanguage";
export type { UserDataType, UserTabType, UserUpperTabType } from "./user/types/UserDataType";
export type {
  GetUserProfileDataResponse,
  UserProfileIdDataType,
  UserPostsDataType,
  UserCommentsDataType,
  UserProfileItem,
  UserProfileInfiniteSelectedData,
} from "./user/types/UserProfileIdDataType";
export type {
  MypagePostsResponseType,
  MypagePostsType,
} from "./user/types/MypagePostsResponseType";
export type {
  MypageActivityResponse,
  MypageActivityType,
  ActivityGroupItemType,
  ActivityEachItemType,
  ActivityDetailType,
  ActivityType,
} from "./user/types/MypageActivityResponse";
export type {
  MypageCommentsResponseType,
  UserMeCommentsType,
  CommentItem,
  SimpleSortType,
} from "./user/types/MypageCommentsResponseType";
export type { DeleteAccountType, DeleteType } from "./user/types/DeleteAccountType";
export type {
  FavoritePlacesResult,
  FavoritePlacesResponse,
} from "./user/types/FavoritePlacesResponseType";
export type {
  GetUsersMeTemperatureResponse,
  UsersMeTemperatureType,
} from "./user/types/UserTemperatureType";
export type {
  PreferredLanguageData,
  PreferredLanguageResponse,
  PreferredLanguageUpdateRequest,
} from "./user/types/PreferredLanguageType";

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

export { useGetPosts } from "./post/api/useGetPosts";
export { useGetDetailPost } from "./post/api/useGetDetailPost";
export { useGetMetaData } from "./post/api/useGetMetaData";
export { useGetPostTranslation } from "./post/api/useGetPostTranslation";
export { useGetSearchKeyword } from "./post/api/useGetSearchKeyword";
export { useGetSimilar } from "./post/api/useGetSimilar";
export { usePostPosts } from "./post/api/usePostPosts";
export { usePutPost } from "./post/api/usePutPost";
export { usePutPostStatus } from "./post/api/usePutPostStatus";
export { useDeleteDetailPost } from "./post/api/useDeleteDetailPost";
export { usePostFavorites } from "./post/api/usePostFavorites";
export { useDeletePostFavorites } from "./post/api/useDeleteFavorites";
export type { CategoryType, PostType, ItemStatus } from "./post/types/ItemType";
export type { MypagePostListType } from "./post/types/MypagePostListType";
export type {
  PostDeleteDetailResponse,
  PostDeleteDetailRequestBody,
  PostDeleteDetailResult,
} from "./post/types/PostDeleteDetailType";
export type {
  GetDetailPostResponse,
  PostDetailData,
  PostEditRestriction,
  ImageType,
  ImageResponse,
  userInformation,
} from "./post/types/PostDetailType";
export { POST_EDIT_RATE_LIMIT_CODE, POST_EDIT_LIMIT_COUNT } from "./post/types/PostEditLimitType";
export type { PostEditLimitErrorResult } from "./post/types/PostEditLimitType";
export type {
  PostFavoritesWriteResponse,
  PostFavoritesWriteRequestBody,
  PostFavoriteResult,
} from "./post/types/PostFavoritesType";
export type {
  SortFilterValue,
  GetListResponse,
  ListResult,
  PostItem,
  PostSearchResult,
  PostSearchResponse,
} from "./post/types/PostItemType";
export type { GetMetaDataResponse, PostMetaDataItem } from "./post/types/PostMetaDataType";
export type {
  PostTranslationData,
  PostTranslationResponse,
} from "./post/types/PostTranslationType";
export type {
  PostPostsWriteRequestBody,
  PostPostsWriteResponse,
  PostWriteRequest,
} from "./post/types/PostWriteType";
export type { PutPostEditRequest, PutPostEditRequestBody } from "./post/types/PutPostEditType";
export type { PutPostStatusRequestBody } from "./post/types/PutPostStatusType";
export type { GetSearchKeywordResponse, SearchKeywordResult } from "./post/types/SearchKeywordType";
export type { GetSimilarResponse, SimilarDataItem } from "./post/types/SimilarType";

export { useGetMyReviews, type MyReviewsData } from "./review/api/useGetMyReviews";
export { useGetReview } from "./review/api/useGetReview";
export { useHideReview } from "./review/api/useHideReview";
export { usePostReview } from "./review/api/usePostReview";
export type { ReviewEmotionType, ReviewHelpType } from "./review/types/ReviewCommonType";
export type { ReviewCreateRequest, ReviewIdResponse } from "./review/types/ReviewCreateType";
export type {
  ReviewListItem,
  ReviewListResponse,
  ReviewListType,
  ReviewListUser,
} from "./review/types/ReviewListType";
export type { ReviewUser, ReviewPost, ReviewDetailResponse } from "./review/types/ReviewDetailType";

export { useBlock } from "./report/api/useBlock";
export { useDeleteBlockUser } from "./report/api/useDeleteBlockUser";
export { useGetBlockUser } from "./report/api/useGetBlockUser";
export { useGetReportById } from "./report/api/useGetReportById";
export { useGetUserReports } from "./report/api/useGetUserReports";
export { useReport } from "./report/api/useReport";
export type {
  BlockUserResponse,
  BlockUserResult,
  BlockUserItem,
} from "./report/types/BlockUserResponse";
export type {
  GetReportsByIdResponseType,
  ReportByIdType,
} from "./report/types/GetReportsByIdResponseType";
export type {
  GetReportsResponseType,
  MypageReportType,
  ReportItemType,
} from "./report/types/GetReportsResponseType";
export type { ReportRequest } from "./report/types/ReportRequest";
export type {
  ReportStatus,
  ReportTargetType,
  ReportType,
  ReportFilterStatus,
} from "./report/types/ReportType";

export { useGetPostsComments } from "./comment/api/useGetPostsComments";
export { useGetRepliesPostsComments } from "./comment/api/useGetRepliesPostsComments";
export { usePostPostsComments } from "./comment/api/usePostPostsComments";
export { useDeleteComment } from "./comment/api/useDeleteComment";
export { usePostLikeComment } from "./comment/api/usePostLikeComment";
export { useDeleteLikeComment } from "./comment/api/useDeleteLikeComment";
export type { CommentItemType, AuthorResponse, ImageList } from "./comment/types/CommentItemType";
export type {
  GetPostsCommentsResponse,
  GetPostsCommentsData,
} from "./comment/types/GetPostsComments";
export type { PostPostsCommentResponse, CommentData } from "./comment/types/PostPostsComment";
export type {
  PostCommentLikeResponse,
  FavoriteResult,
  ToggleCommentLikeVariables,
} from "./comment/types/CommentType";
export type {
  CommentDeleteResponse,
  CommentDeleteResult,
  DeleteCommentVariables,
} from "./comment/types/CommentDeleteType";

export { useGetNotices } from "./notice/api/useGetNotices";
export { useGetNoticeDetail } from "./notice/api/useGetNoticeDetail";
export { usePostNoticeLike } from "./notice/api/usePostNoticeLike";
export { useDeleteNoticeLike } from "./notice/api/useDeleteNoticeLike";
export { useDeleteNotice } from "./notice/api/useDeleteNotice";
export type { NoticeCategory, NoticeSortType } from "./notice/types/NoticeType";
export type { GetNoticesResult, GetNoticesResponse, NoticeItem } from "./notice/types/NoticesType";
export type { NoticeDetail, NoticeDetailResponse } from "./notice/types/NoticeDetailType";

export { useGetNoticeComment } from "./noticeComment/api/useGetNoticeComment";
export { useGetRepliesNoticeComment } from "./noticeComment/api/useGetRepliesNoticeComment";
export { usePostNoticeComment } from "./noticeComment/api/usePostNoticeComment";
export { useDeleteNoticeComment } from "./noticeComment/api/useDeleteNoticeComment";
export { usePostNoticeCommentLike } from "./noticeComment/api/usePostNoticeCommentLike";
export { useDeleteNoticeCommentLike } from "./noticeComment/api/useDeleteNoticeCommentLike";
export type {
  GetNoticeCommentsResponse,
  GetNoticeCommentsApiData,
  NoticeCommentItemApiType,
  GetNoticeCommentsData,
} from "./noticeComment/types/GetNoticeComments";
export type {
  GetRepliesNoticeCommentsResponse,
  GetRepliesNoticeCommentsApiData,
  GetRepliesNoticeCommentsData,
} from "./noticeComment/types/GetRepliesNoticeComments";
export type {
  PostNoticeCommentResponse,
  PostNoticeCommentResponseData,
} from "./noticeComment/types/PostNoticeComments";
export type {
  DeleteNoticeCommentResponse,
  DeleteNoticeCommentVariables,
} from "./noticeComment/types/DeleteNoticeCommentType";

export { useNotificationList } from "./notification/api/useNotificationList";
export { useNotificationUnreadList } from "./notification/api/useNotificationUnreadList";
export { useNotificationRead } from "./notification/api/useNotificationRead";
export { useNotificationDelete } from "./notification/api/useNotificationDelete";
export { useNotificationDeleteAll } from "./notification/api/useNotificationDeleteAll";
export { useGetNotificationSetting } from "./notification/api/useGetNotificationSetting";
export { usePutNotificationSetting } from "./notification/api/usePutNotificationSetting";
export { useNotificationSSE } from "./notification/api/useNotificationSSE";
export {
  connectNotificationSSE,
  disconnectNotificationSSE,
  setNotificationSSEHandlers,
} from "./notification/api/notificationSSEClient";
export { REFERENCE_TYPE } from "./notification/types/notificationSSETypes";
export type {
  ReferenceType,
  NotificationEventData,
} from "./notification/types/notificationSSETypes";
export type {
  NotificationListItem,
  NotificationListCursorPageResponse,
  NotificationListResponse,
  NotificationUnreadListResult,
} from "./notification/types/notificationListType";
export type {
  GetNotificationSetting,
  PutNotificationSetting,
  NotificationSetting,
  notificationSettingRequest,
} from "./notification/types/notificationSettingType";

export { useGetMarker, isMarkerFetchDisabledByZoom } from "./mapController/api/useGetMarker";
export { useRecentFound } from "./mapController/api/useRecentFound";
export { useMapPostSummary } from "./mapController/api/useMapPostSummary";
export { useSearchLocation } from "./mapController/api/useSearchLocation";
export { useSearchLocationPlaces } from "./mapController/api/useSearchLocationPlaces";
export { usePlaceSummary } from "./mapController/api/usePlaceSummary";
export { useNearbyPosts } from "./mapController/api/useNearbyPosts";
export { useNearbyPostMarkers } from "./mapController/api/useNearbyPostMarkers";
export { usePlaceFavorite } from "./mapController/api/usePlaceFavorite";
export type { GetMarkerData, GetMarkerResponse } from "./mapController/types/GetMarkerType";
export type { RecentFoundItem, RecentFoundResponse } from "./mapController/types/RecentFoundType";
export type {
  MapPostSummaryPostItem,
  MapPostSummaryResult,
  MapPostSummaryResponse,
} from "./mapController/types/MapPostSummaryType";
export type { MapView, MapPostFilter } from "./mapController/types/MapQueryType";
export type {
  NearbyPostSummary,
  NearbyPostResult,
  NearbyPostResponse,
  NearbyPostFilter,
} from "./mapController/types/NearbyPostType";
export type {
  PlaceType,
  PlaceOperationStatus,
  PlaceMarker,
  PlaceTimeRange,
  PlaceSummary,
  SearchLocationPlacesResult,
  SearchLocationPlacesResponse,
} from "./mapController/types/SearchLocationPlacesType";

export { useChatMessages } from "./chatMessage/api/useChatMessages";
export { useReadMessage } from "./chatMessage/api/useReadMessage";
export { useSendImage } from "./chatMessage/api/useSendImage";
export { usePostMessageTranslation } from "./chatMessage/api/usePostMessageTranslation";
export { useGetChatTranslationUsage } from "./chatMessage/api/useGetChatTranslationUsage";
export {
  addMessageToCache,
  removeMessageFromCache,
  replaceMessageInCache,
} from "./chatMessage/api/chatMessageCache";
export type { ChatMessage, ChatMessageResponse } from "./chatMessage/types/ChatMessageResponse";
export type { ChatTranslationUsage } from "./chatMessage/types/ChatTranslationUsage";
export type {
  TranslationTargetLanguage,
  MessageTranslationRequest,
} from "./chatMessage/types/MessageTranslationRequest";
export type { MessageTranslationResponse } from "./chatMessage/types/MessageTranslationResponse";

export { useChatList } from "./chatRoom/api/useChatList";
export { useChatRoom } from "./chatRoom/api/useChatRoom";
export { useGetChatRoom } from "./chatRoom/api/useGetChatRoom";
export { useLeaveChatRoom } from "./chatRoom/api/useLeaveChatRoom";
export { usePostFindCompletion } from "./chatRoom/api/usePostFindCompletion";
export { useChatSocket } from "./chatRoom/api/useChatSocket";
export { sendChatSocketMessage, disconnectChatSocket } from "./chatRoom/api/chatSocket";
export type {
  MessageType,
  ChatRoomPostInfo,
  ChatRoom,
  ChatListFilter,
  ChatListType,
  WebSocketChatMessage,
  ChatListUpdateResponse,
  FindCompletionStatus,
  FindCompletionInfo,
  ChatRoomResponse,
  FindCompletionResponse,
} from "./chatRoom/types/ChatRoomResponse";

export { useApiCheckCode } from "./auth/api/useApiCheckCode";
export { useApiCheckNickname } from "./auth/api/useApiCheckNickname";
export { useApiFindPw } from "./auth/api/useApiFindPw";
export { useApiSendEmail } from "./auth/api/useApiSendEmail";
export { useApiSignUp } from "./auth/api/useApiSignUp";
export { useApiKakaoLogin } from "./auth/api/useApiKakaoLogin";
export { useApiAppleLogin } from "./auth/api/useApiAppleLogin";
export { useApiLogout } from "./auth/api/useApiLogout";
export { useApiEmailLogin } from "./auth/api/useApiEmailLogin";
export type { ApiFindPwType } from "./auth/types/ApiFindPwType";
export type { ApiSignUpType } from "./auth/types/ApiSignUpType";
export type { AppleLoginResponseType, AppleLoginType } from "./auth/types/AppleLoginResponseType";
export type { CheckCodeResponseType } from "./auth/types/CheckCodeResponseType";
export type { KakaoLoginResponseType, KakaoLoginType } from "./auth/types/KakaoLoginResponseType";
export type { SignUpResponseType } from "./auth/types/SignUpResponseType";

export { useVWorldAddressSearch } from "./vworld/api/useVWorldAddressSearch";
export type { VWorldAddressItem } from "./vworld/types/VWorldAddressItem";
export type { PublicDataItem, PublicDataResponse } from "./publicData/types/PublicDataType";

export { isWebPushSupported } from "./webPush/isWebPushSupported/isWebPushSupported";
export { registerWebPushServiceWorker } from "./webPush/registerWebPushServiceWorker/registerWebPushServiceWorker";
export { syncWebPushSubscription } from "./webPush/syncWebPushSubscription/syncWebPushSubscription";
export { unsubscribeWebPushFromServer } from "./webPush/unsubscribeWebPushFromServer/unsubscribeWebPushFromServer";

// 전환 기간 예외: 앱에 남아 있는 auth 도메인 테스트가 axios 인스턴스를 직접 씁니다.
// 이 인스턴스를 쓰는 코드가 모두 core로 옮겨지면(D13) export를 지웁니다.
export { default as authApi } from "./_base/axios/authApi";
export { default as publicApi } from "./_base/axios/publicApi";
export { sessionTransport } from "./_base/auth/authSession";
