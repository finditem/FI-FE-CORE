import useAppInfiniteQuery from "../../_base/query/useAppInfiniteQuery";
import type { ApiBaseResponseType } from "../../_base/types/ApiBaseResponseType";
import { ChatMessageResponse, ChatMessage } from "../types/ChatMessageResponse";

interface UseChatMessagesOptions {
  enabled?: boolean;
}

/**
 * 채팅방의 메시지를 커서 방식으로 이어서 조회한다. 서버는 최신순으로 주지만, 화면에 그대로 그릴 수 있게
 * 오래된 메시지부터 반환한다. `fetchNextPage`는 이전 대화를 불러온다.
 *
 * @param roomId - 채팅방 번호
 * @param options - `enabled`를 `false`로 넘기면 조회하지 않는다.
 *
 * @example
 * ```ts
 * const { data: messages, fetchNextPage } = useChatMessages(roomId, { enabled: !!roomId });
 * ```
 */
export const useChatMessages = (roomId: number, options?: UseChatMessagesOptions) => {
  return useAppInfiniteQuery<ApiBaseResponseType<ChatMessageResponse>, unknown, ChatMessage[]>(
    "auth",
    ["chatMessages", roomId],
    `/chats/${roomId}/messages`,
    {
      enabled: options?.enabled ?? true,
      select: (data) =>
        data.pages
          .slice()
          .reverse()
          .flatMap((page) => page.result.messages.slice().reverse()),
    }
  );
};
