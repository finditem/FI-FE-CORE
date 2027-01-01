import useAxios from "../../_base/axios/useAxios";
import type { ApiBaseResponseType } from "../../_base/types/ApiBaseResponseType";
import { ChatRoomResponse } from "../types/ChatRoomResponse";
import { useQuery, UseQueryOptions } from "@tanstack/react-query";

/**
 * 게시글 작성자와의 채팅방을 연다. 조회 훅처럼 쓰지만 POST로 채팅방을 만드는 요청을 보낸다.
 *
 * @param params - 게시글 번호와 요청할지 여부(`enabled`, 기본값 `true`)
 *
 * @example
 * ```ts
 * const { data } = useChatRoom({ postId, enabled: isNewChat });
 * ```
 */
export const useChatRoom = ({ postId, enabled = true }: { postId: number; enabled?: boolean }) => {
  const axios = useAxios("auth");
  return useQuery<ApiBaseResponseType<ChatRoomResponse>, ChatRoomResponse>({
    queryKey: ["chatRoom", postId],
    queryFn: async () => {
      const { data } = await axios.post<ApiBaseResponseType<ChatRoomResponse>>(
        `/posts/${postId}/chats`
      );
      return data;
    },
    enabled,
    retry: 1,
    refetchOnWindowFocus: false,
    staleTime: 1000 * 60,
  });
};
