import useAppMutation from "../../_base/query/useAppMutation";
import { useQueryClient } from "@tanstack/react-query";

/**
 * 채팅방의 메시지를 읽음 처리한다. 성공하면 채팅 목록, 채팅방 정보, 메시지, 알림 목록 캐시를 무효화한다.
 *
 * @param roomId - 읽음 처리할 채팅방 번호
 *
 * @example
 * ```ts
 * const { mutate: readMessage } = useReadMessage(roomId);
 *
 * readMessage({});
 * ```
 */
export const useReadMessage = (roomId: number) => {
  const queryClient = useQueryClient();

  return useAppMutation("auth", `/chats/${roomId}/read`, "patch", {
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["chatList"] });
      queryClient.invalidateQueries({ queryKey: ["chatRoomDetail", roomId] });
      queryClient.invalidateQueries({ queryKey: ["chatMessages", roomId] });
      // 서버가 채팅 읽음과 함께 그 방의 채팅 알림도 읽음 처리하므로 안 읽은 알림 점을 다시 맞춘다.
      queryClient.invalidateQueries({ queryKey: ["notificationList"] });
    },
  });
};
