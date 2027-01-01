import { QueryClient, InfiniteData } from "@tanstack/react-query";
import type { ApiBaseResponseType } from "../../_base/types/ApiBaseResponseType";
import type { ChatMessage, ChatMessageResponse } from "../types/ChatMessageResponse";

/**
 * 메시지를 캐시의 가장 최신 자리에 추가한다. 아직 조회한 메시지가 없으면 아무것도 하지 않는다.
 *
 * @param queryClient - 메시지 캐시를 가진 QueryClient
 * @param roomId - 채팅방 번호
 * @param message - 추가할 메시지
 *
 * @example
 * ```ts
 * addMessageToCache(queryClient, roomId, message);
 * ```
 */
export const addMessageToCache = (
  queryClient: QueryClient,
  roomId: number,
  message: ChatMessage
) => {
  const oldData = queryClient.getQueryData<InfiniteData<ApiBaseResponseType<ChatMessageResponse>>>([
    "chatMessages",
    roomId,
  ]);

  if (!oldData?.pages[0]) return;

  const firstPage = oldData.pages[0];
  queryClient.setQueryData<InfiniteData<ApiBaseResponseType<ChatMessageResponse>>>(
    ["chatMessages", roomId],
    {
      ...oldData,
      pages: [
        {
          ...firstPage,
          result: {
            ...firstPage.result,
            messages: [message, ...firstPage.result.messages],
          },
        },
        ...oldData.pages.slice(1),
      ],
    }
  );
};

/**
 * 캐시의 첫 페이지(가장 최신 메시지들)에서 메시지를 지운다.
 *
 * @param queryClient - 메시지 캐시를 가진 QueryClient
 * @param roomId - 채팅방 번호
 * @param messageId - 지울 메시지 번호
 *
 * @example
 * ```ts
 * removeMessageFromCache(queryClient, roomId, messageId);
 * ```
 */
export const removeMessageFromCache = (
  queryClient: QueryClient,
  roomId: number,
  messageId: number
) => {
  const oldData = queryClient.getQueryData<InfiniteData<ApiBaseResponseType<ChatMessageResponse>>>([
    "chatMessages",
    roomId,
  ]);

  if (!oldData?.pages[0]) return;

  const firstPage = oldData.pages[0];
  const updatedMessages = firstPage.result.messages.filter((m) => m.messageId !== messageId);

  queryClient.setQueryData<InfiniteData<ApiBaseResponseType<ChatMessageResponse>>>(
    ["chatMessages", roomId],
    {
      ...oldData,
      pages: [
        {
          ...firstPage,
          result: {
            ...firstPage.result,
            messages: updatedMessages,
          },
        },
        ...oldData.pages.slice(1),
      ],
    }
  );
};

/**
 * 캐시의 첫 페이지(가장 최신 메시지들)에서 메시지를 바꾼다. 미리 넣은 메시지를 서버가 확정한 메시지로
 * 바꿀 때 쓴다.
 *
 * @param queryClient - 메시지 캐시를 가진 QueryClient
 * @param roomId - 채팅방 번호
 * @param oldMessageId - 바꿀 메시지 번호
 * @param newMessage - 새 메시지
 *
 * @example
 * ```ts
 * replaceMessageInCache(queryClient, roomId, optimisticId, confirmedMessage);
 * ```
 */
export const replaceMessageInCache = (
  queryClient: QueryClient,
  roomId: number,
  oldMessageId: number,
  newMessage: ChatMessage
) => {
  const oldData = queryClient.getQueryData<InfiniteData<ApiBaseResponseType<ChatMessageResponse>>>([
    "chatMessages",
    roomId,
  ]);

  if (!oldData?.pages[0]) return;

  const firstPage = oldData.pages[0];
  const updatedMessages = firstPage.result.messages.map((m) =>
    m.messageId === oldMessageId ? newMessage : m
  );

  queryClient.setQueryData<InfiniteData<ApiBaseResponseType<ChatMessageResponse>>>(
    ["chatMessages", roomId],
    {
      ...oldData,
      pages: [
        {
          ...firstPage,
          result: {
            ...firstPage.result,
            messages: updatedMessages,
          },
        },
        ...oldData.pages.slice(1),
      ],
    }
  );
};
