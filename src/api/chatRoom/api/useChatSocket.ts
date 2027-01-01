"use client";

import { useEffect } from "react";
import type { MessageHandler } from "./chatSocket";
import { ChatListUpdateResponse, WebSocketChatMessage } from "../types/ChatRoomResponse";

interface UseChatSocketOptions {
  /** 채팅 메시지를 받았을 때 실행한다. */
  onMessage?: (data: WebSocketChatMessage) => void;
  /** 채팅 목록의 변경을 받았을 때 실행한다. */
  onListUpdate?: (data: ChatListUpdateResponse) => void;
  /** 소켓을 연결하고 끊는 역할을 맡을지 여부 (default: false) */
  manageConnection?: boolean;
}

const scheduleDeferredConnect = (task: () => void) => {
  if (typeof window !== "undefined" && "requestIdleCallback" in window) {
    const idleId = window.requestIdleCallback(task);
    return () => window.cancelIdleCallback(idleId);
  }

  const timeoutId = setTimeout(task, 0);
  return () => clearTimeout(timeoutId);
};

/**
 * 채팅 소켓의 메시지와 목록 변경을 받는다.
 *
 * @remarks
 * - `manageConnection`이 `true`인 곳은 연결과 해제만 하고 메시지는 받지 않는다. 채팅 화면을 감싸는 곳에서 한 번만 쓴다.
 * - 넘긴 함수의 참조가 바뀌면 다시 구독하므로, 렌더링마다 새로 만들지 않은 함수를 넘긴다.
 *
 * @example
 * ```ts
 * // 채팅 레이아웃: 연결 관리
 * useChatSocket({ manageConnection: true });
 *
 * // 채팅 화면: 메시지 받기
 * useChatSocket({ onMessage: handleMessage });
 * ```
 */
export const useChatSocket = ({
  onMessage,
  onListUpdate,
  manageConnection = false,
}: UseChatSocketOptions = {}) => {
  useEffect(() => {
    let cancelled = false;
    let cancelDeferredConnect: (() => void) | undefined;
    let chatSocketModule: typeof import("./chatSocket") | null = null;

    const subscriptions = [
      { destination: "/user/queue/messages", handler: onMessage },
      { destination: "/user/queue/list-updates", handler: onListUpdate },
    ];

    const init = async () => {
      chatSocketModule = await import("./chatSocket");
      if (cancelled) return;

      if (manageConnection) {
        cancelDeferredConnect = scheduleDeferredConnect(() => {
          if (!cancelled) {
            chatSocketModule?.connectChatSocket();
          }
        });
        return;
      }

      subscriptions.forEach(({ destination, handler }) => {
        if (handler) {
          chatSocketModule?.subscribeChatSocket(destination, handler as MessageHandler);
        }
      });
    };

    init();

    return () => {
      cancelled = true;
      cancelDeferredConnect?.();

      if (!chatSocketModule) return;

      if (manageConnection) {
        chatSocketModule.disconnectChatSocket();
        return;
      }

      subscriptions.forEach(({ destination, handler }) => {
        if (handler) {
          chatSocketModule?.unsubscribeChatSocket(destination, handler as MessageHandler);
        }
      });
    };
  }, [onMessage, onListUpdate, manageConnection]);
};
