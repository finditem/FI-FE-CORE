import { AUTH_TOKEN_REFRESHED_EVENT } from "../../_base/auth/_constants/AUTH_EVENTS";
import { isSessionTerminal, refreshSession } from "../../_base/auth/authSession";
import { getCoreConfig } from "../../config/configureCore";
import { Client, type IMessage, type StompSubscription } from "@stomp/stompjs";
import { retryBackoffController } from "../../../utils/retryBackoffController/retryBackoffController";

export type MessageHandler<T = any> = (message: T) => void;

let client: Client | null = null;
const subscriptions = new Map<string, StompSubscription>();
const handlers = new Map<string, Set<MessageHandler>>();

let pendingSubscriptions: Array<() => void> = [];
const savedSubscriptions = new Map<string, Set<MessageHandler>>();

let isReconnecting = false;
const RECONNECT_BASE_DELAY_MS = 1000;
const RECONNECT_MAX_DELAY_MS = 30000;
const RECONNECT_JITTER_RATIO = 0.2;
const reconnectRetryController = retryBackoffController({
  baseDelayMs: RECONNECT_BASE_DELAY_MS,
  maxDelayMs: RECONNECT_MAX_DELAY_MS,
  jitterRatio: RECONNECT_JITTER_RATIO,
});

let tokenRefreshHandler: (() => void) | null = null;

// 모듈이 로드될 때가 아니라 연결할 때 설정을 읽어, 나중에 등록한 configureCore 값도 반영합니다.
const getRemoteChatBrokerURL = (): string => {
  const { realtimeBaseURL } = getCoreConfig();
  return realtimeBaseURL ? `${realtimeBaseURL.replace(/^http/, "ws")}/ws` : "";
};

const toSameOriginWsBrokerUrl = (location: Pick<Location, "protocol" | "host">) => {
  const wsProtocol = location.protocol === "https:" ? "wss:" : "ws:";
  return `${wsProtocol}//${location.host}/api/ws`;
};

const getChatSocketBrokerURL = (): string => {
  if (typeof window === "undefined") return getRemoteChatBrokerURL();

  const { hostname } = window.location;
  const isLocal = hostname === "localhost" || hostname === "127.0.0.1";

  if (process.env.NODE_ENV !== "production" || isLocal) {
    return toSameOriginWsBrokerUrl(window.location);
  }

  return getRemoteChatBrokerURL();
};

let isAuthInvalid = false;

const refreshBeforeReconnect = async (): Promise<boolean> => {
  try {
    await refreshSession();
    console.log("[STOMP] Token refreshed before reconnecting");
    return true;
  } catch (refreshError) {
    console.warn(
      "[STOMP] Token refresh failed. Only invalid sessions stop reconnecting:",
      refreshError
    );
    if (isSessionTerminal()) {
      isAuthInvalid = true;
      disconnectChatSocket();
      return false;
    }
    // 현재 백오프 작업의 finally가 실행 상태를 해제한 다음 다시 예약합니다.
    setTimeout(() => scheduleReconnectChatSocket(), 0);
    return false;
  }
};

const restoreSavedSubscriptions = (): void => {
  savedSubscriptions.forEach((handlerSet, destination) => {
    handlerSet.forEach((handler) => subscribeChatSocket(destination, handler));
  });
  savedSubscriptions.clear();
};

const performReconnectChatSocket = async () => {
  if (isReconnecting) return;
  if (isAuthInvalid) return;
  isReconnecting = true;

  try {
    handlers.forEach((handlerSet, destination) => {
      savedSubscriptions.set(destination, new Set(handlerSet));
    });

    subscriptions.forEach((subscription) => subscription.unsubscribe());
    subscriptions.clear();

    if (client) {
      await client.deactivate();
      client = null;
    }

    const didRefresh = await refreshBeforeReconnect();
    if (!didRefresh) return;

    connectChatSocket();
  } catch {
    // 다음 연결 요청을 허용하도록 진행 상태를 finally에서 해제합니다.
  } finally {
    isReconnecting = false;
  }
};

const scheduleReconnectChatSocket = ({
  immediate = false,
  resetAttempt = false,
}: {
  immediate?: boolean;
  resetAttempt?: boolean;
} = {}) => {
  if (client?.connected) return;
  if (client?.active) return;
  if (handlers.size === 0) return;
  if (isAuthInvalid) return;
  if (isReconnecting) return;

  reconnectRetryController.schedule(performReconnectChatSocket, { immediate, resetAttempt });
};

/**
 * 채팅 소켓을 연결한다. 이미 연결되어 있으면 아무것도 하지 않는다.
 *
 * @example
 * ```ts
 * connectChatSocket();
 * ```
 */
export const connectChatSocket = () => {
  if (client?.connected) return;

  if (client && !client.connected) {
    client.deactivate();
    client = null;
  }

  // 성공적으로 연결할 것이므로 재시도 상태(백오프/대기 타이머)를 초기화합니다.
  reconnectRetryController.reset();

  client = new Client({
    brokerURL: getChatSocketBrokerURL(),
    reconnectDelay: 0,

    debug: (message) => {
      if (process.env.NODE_ENV === "development") {
        console.log("[STOMP]", message);
      }
    },

    onConnect: () => {
      console.log("[STOMP] connected");
      isReconnecting = false;
      isAuthInvalid = false;
      reconnectRetryController.reset();

      pendingSubscriptions.forEach((subscribe) => subscribe());
      pendingSubscriptions = [];

      restoreSavedSubscriptions();
    },

    onStompError: (frame) => {
      const errorMessage = frame.headers["message"] || "";
      if (
        errorMessage.includes("401") ||
        errorMessage.includes("403") ||
        errorMessage.includes("Unauthorized")
      ) {
        console.log("[STOMP] Authentication error detected, reconnecting...");
        scheduleReconnectChatSocket({ immediate: true, resetAttempt: true });
      }
    },

    onDisconnect: () => {
      console.log("[STOMP] disconnected");
      if (client && !client.connected && handlers.size > 0) {
        scheduleReconnectChatSocket();
      }
    },

    onWebSocketError: () => {
      if (client && !client.connected && handlers.size > 0) {
        scheduleReconnectChatSocket();
      }
    },
  });

  if (typeof window !== "undefined") {
    if (tokenRefreshHandler) {
      window.removeEventListener(AUTH_TOKEN_REFRESHED_EVENT, tokenRefreshHandler);
    }

    tokenRefreshHandler = () => {
      console.log("[STOMP] Token refreshed event received, reconnecting...");
      scheduleReconnectChatSocket({ immediate: true, resetAttempt: true });
    };

    window.addEventListener(AUTH_TOKEN_REFRESHED_EVENT, tokenRefreshHandler);
  }

  client.activate();
};

/**
 * 채팅 소켓을 끊고 구독, 수신 함수, 예약된 재연결을 모두 정리한다. 로그아웃처럼 세션이 끝날 때 부른다.
 *
 * @example
 * ```ts
 * disconnectChatSocket();
 * ```
 */
export const disconnectChatSocket = () => {
  subscriptions.forEach((subscription) => subscription.unsubscribe());
  subscriptions.clear();
  handlers.clear();
  savedSubscriptions.clear();

  pendingSubscriptions = [];
  isReconnecting = false;
  reconnectRetryController.cancel();

  if (typeof window !== "undefined" && tokenRefreshHandler) {
    window.removeEventListener(AUTH_TOKEN_REFRESHED_EVENT, tokenRefreshHandler);
    tokenRefreshHandler = null;
  }

  client?.deactivate();
  client = null;
};

/**
 * 받을 주소에 수신 함수를 등록한다. 아직 연결되지 않았으면 연결된 뒤 구독한다.
 *
 * @param destination - 구독할 주소
 * @param handler - 받은 메시지를 처리할 함수
 *
 * @example
 * ```ts
 * subscribeChatSocket("/user/queue/messages", handleMessage);
 * ```
 */
export const subscribeChatSocket = <T>(destination: string, handler: MessageHandler<T>) => {
  const subscribe = () => {
    if (!client) return;

    if (!handlers.has(destination)) {
      handlers.set(destination, new Set());
    }
    handlers.get(destination)!.add(handler);

    if (subscriptions.has(destination)) {
      return;
    }

    const subscription = client.subscribe(destination, (message: IMessage) => {
      try {
        const parsedMessage = JSON.parse(message.body);
        handlers.get(destination)?.forEach((handler) => handler(parsedMessage));
      } catch {}
    });

    subscriptions.set(destination, subscription);
  };

  if (!client?.connected) {
    pendingSubscriptions.push(subscribe);
    return;
  }

  subscribe();
};

/**
 * 등록한 수신 함수를 해제한다. 그 주소에 남은 함수가 없으면 구독도 끊는다.
 *
 * @param destination - 구독한 주소
 * @param handler - 등록할 때 넘긴 것과 같은 함수
 *
 * @example
 * ```ts
 * unsubscribeChatSocket("/user/queue/messages", handleMessage);
 * ```
 */
export const unsubscribeChatSocket = (destination: string, handler: MessageHandler) => {
  handlers.get(destination)?.delete(handler);
  savedSubscriptions.get(destination)?.delete(handler);
  if (handlers.get(destination)?.size === 0) {
    const subscription = subscriptions.get(destination);
    if (subscription) {
      subscription.unsubscribe();
      subscriptions.delete(destination);
      handlers.delete(destination);
      savedSubscriptions.delete(destination);
    }
  }
};

/**
 * 채팅 소켓으로 메시지를 보낸다.
 *
 * @param destination - 보낼 주소
 * @param body - JSON으로 바꿔 보낼 내용
 *
 * @returns 보냈으면 `true`, 연결되지 않았거나 보내지 못했으면 `false`
 *
 * @example
 * ```ts
 * const sendSucceeded = sendChatSocketMessage(`/app/chats/${roomId}/send`, { content });
 * ```
 */
export const sendChatSocketMessage = (destination: string, body: unknown): boolean => {
  if (!client?.connected) {
    return false;
  }

  try {
    client.publish({
      destination,
      body: JSON.stringify(body),
    });
    return true;
  } catch {
    return false;
  }
};
