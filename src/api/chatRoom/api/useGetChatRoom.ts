import useAppQuery from "../../_base/query/useAppQuery";
import type { ApiBaseResponseType } from "../../_base/types/ApiBaseResponseType";
import { ChatRoomResponse } from "../types/ChatRoomResponse";

/**
 * 이미 있는 채팅방의 상세 정보를 조회한다.
 *
 * @param params - 채팅방 번호. `0`이면 조회하지 않는다.
 *
 * @example
 * ```ts
 * const { data } = useGetChatRoom({ roomId });
 * ```
 */
export const useGetChatRoom = ({ roomId }: { roomId: number }) => {
  return useAppQuery<ApiBaseResponseType<ChatRoomResponse>, ChatRoomResponse>(
    "auth",
    ["chatRoomDetail", roomId],
    `/chats/${roomId}`,
    { enabled: !!roomId }
  );
};
