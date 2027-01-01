"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { NotificationEventData } from "../types/notificationSSETypes";
import {
  connectNotificationSSE,
  disconnectNotificationSSE,
  setNotificationSSEHandlers,
} from "./notificationSSEClient";

interface UseNotificationSSEOptions {
  enabled?: boolean;
  onConnect?: (message: string) => void;
  onNotification?: (data: NotificationEventData) => void;
}

interface UseNotificationSSEReturn {
  isConnected: boolean;
  connect: () => void;
  disconnect: () => void;
}

/**
 * 알림 SSE 연결을 로그인 상태에 맞춰 관리한다.
 *
 * @remarks
 * - 연결은 앱 전체에서 하나만 유지하고 처리 함수도 마지막에 등록한 것만 불리므로, 앱에서 한 번만 쓴다.
 * - 언마운트해도 연결은 끊기지 않는다. 끊으려면 `enabled`를 `false`로 넘기거나 `disconnect`를 부른다.
 * - `connect`는 이미 연결되어 있어도 새로 연결한다.
 *
 * @example
 * ```ts
 * const { isConnected, connect } = useNotificationSSE({
 *   enabled: isAuthenticated,
 *   onNotification: (notification) => showToast(notification.title),
 * });
 * ```
 */
export const useNotificationSSE = ({
  enabled = true,
  onConnect,
  onNotification,
}: UseNotificationSSEOptions): UseNotificationSSEReturn => {
  const [isConnected, setIsConnected] = useState(false);

  const onConnectRef = useRef(onConnect);
  const onNotificationRef = useRef(onNotification);
  onConnectRef.current = onConnect;
  onNotificationRef.current = onNotification;

  useEffect(() => {
    setNotificationSSEHandlers({
      onConnect: (message) => onConnectRef.current?.(message),
      onNotification: (data) => onNotificationRef.current?.(data),
      onConnectionState: setIsConnected,
    });
    return () => {
      setNotificationSSEHandlers({
        onConnect: undefined,
        onNotification: undefined,
        onConnectionState: undefined,
      });
    };
  }, []);

  useEffect(() => {
    if (enabled) {
      void connectNotificationSSE({ force: false });
    } else {
      disconnectNotificationSSE();
    }
  }, [enabled]);

  // 렌더링 중에 ref를 바꿔 React Compiler가 이 훅을 건너뛰므로, 반환하는 함수의 참조를 직접 고정한다.
  const connect = useCallback(() => {
    void connectNotificationSSE({ force: true });
  }, []);

  const disconnect = useCallback(() => {
    disconnectNotificationSSE();
  }, []);

  return { isConnected, connect, disconnect };
};
