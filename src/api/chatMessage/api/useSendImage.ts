import useAppMutation from "../../_base/query/useAppMutation";
import { useQueryClient } from "@tanstack/react-query";
import { ChatMessage } from "../types/ChatMessageResponse";
import { addMessageToCache, removeMessageFromCache } from "./chatMessageCache";

interface SendImageContext {
  optimisticId: number;
  imageUrls: string[];
}

interface UseSendImageOptions {
  /** 메시지 캐시를 무효화하고 다음 화면을 그리기 직전에 실행한다. */
  onSuccess?: () => void;
}

/**
 * 채팅방에 사진을 보낸다. 응답을 기다리지 않고 미리보기 메시지를 캐시에 먼저 넣고, 실패하면 지운다.
 *
 * @remarks
 * - 미리보기 메시지의 `messageId`는 음수다. 음수 번호로 아직 확정되지 않은 메시지를 구분한다.
 * - 사진은 `FormData`의 `images` 필드에 담는다.
 *
 * @param roomId - 사진을 보낼 채팅방 번호
 * @param userId - 보내는 사용자의 번호. 미리보기 메시지의 보낸 사람으로 쓴다.
 * @param options - 전송에 성공한 뒤 실행할 콜백
 *
 * @example
 * ```ts
 * const { mutate: sendImage } = useSendImage(roomId, userId, { onSuccess: scrollToBottom });
 *
 * sendImage(formData);
 * ```
 */
export const useSendImage = (roomId: number, userId: number, options?: UseSendImageOptions) => {
  const queryClient = useQueryClient();
  return useAppMutation<FormData, unknown, unknown, SendImageContext>(
    "auth",
    `/chats/${roomId}/images`,
    "post",
    {
      onMutate: (formData) => {
        const optimisticId = -Date.now();
        const imageFiles = Array.from(formData.getAll("images") as File[]);
        const imageUrls = imageFiles.map((file) => URL.createObjectURL(file));

        const optimisticMessage: ChatMessage = {
          messageId: optimisticId,
          messageType: "IMAGE",
          senderId: userId,
          content: "",
          imageUrls,
          createdAt: new Date().toISOString(),
        };

        addMessageToCache(queryClient, roomId, optimisticMessage);
        return { optimisticId, imageUrls };
      },
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: ["chatMessages", roomId] });
        requestAnimationFrame(() => {
          options?.onSuccess?.();
        });
      },
      onError: (error, variables, context) => {
        if (context?.optimisticId) {
          removeMessageFromCache(queryClient, roomId, context.optimisticId);
        }
      },
      onSettled: (data, error, variables, context) => {
        if (context?.imageUrls) {
          context.imageUrls.forEach((url) => URL.revokeObjectURL(url));
        }
      },
    }
  );
};
