/**
 * @jest-environment-options {"url": "https://app.example.com/chat"}
 */
import type { StompConfig } from "@stomp/stompjs";
import { configureCore } from "../../config/configureCore";
import {
  connectChatSocket,
  disconnectChatSocket,
  sendChatSocketMessage,
  subscribeChatSocket,
  unsubscribeChatSocket,
} from "./chatSocket";

class FakeClient {
  connected = false;
  activate = jest.fn();
  deactivate = jest.fn(async () => {});
  publish = jest.fn();
  unsubscribe = jest.fn();
  receivers = new Map<string, (message: { body: string }) => void>();
  subscribe = jest.fn((destination: string, receiver: (message: { body: string }) => void) => {
    this.receivers.set(destination, receiver);
    return { unsubscribe: this.unsubscribe };
  });

  constructor(readonly config: StompConfig) {
    mockClients.push(this);
  }

  open() {
    this.connected = true;
    this.config.onConnect?.({} as never);
  }
}

const mockClients: FakeClient[] = [];
jest.mock("@stomp/stompjs", () => ({
  Client: function (config: StompConfig) {
    return new FakeClient(config);
  },
}));

const destination = "/user/queue/messages";

const connect = () => {
  connectChatSocket();
  return mockClients[mockClients.length - 1];
};

beforeEach(() => {
  mockClients.length = 0;
  jest.spyOn(console, "log").mockImplementation(() => {});
  configureCore({
    serverBaseURL: "/api",
    isProtectedPath: () => false,
    getSessionExpiredLoginUrl: () => "/login",
    realtimeBaseURL: "https://api.example.com",
    isMocking: false,
  });
});

afterEach(() => {
  disconnectChatSocket();
  jest.restoreAllMocks();
});

it.each([
  ["development", "wss://app.example.com/api/ws"],
  ["production", "wss://api.example.com/ws"],
])("%s에서는 %s로 연결한다", (nodeEnv, brokerURL) => {
  jest.replaceProperty(process, "env", { ...process.env, NODE_ENV: nodeEnv as "production" });

  const client = connect();

  expect(client.config.brokerURL).toBe(brokerURL);
  expect(client.activate).toHaveBeenCalledTimes(1);
});

it("연결 전에 등록한 수신 함수는 연결된 뒤 구독되어 메시지를 받는다", () => {
  const handler = jest.fn();
  const client = connect();
  subscribeChatSocket(destination, handler);
  expect(client.subscribe).not.toHaveBeenCalled();

  client.open();
  client.receivers.get(destination)?.({ body: '{"messageId":1}' });

  expect(client.subscribe).toHaveBeenCalledTimes(1);
  expect(handler).toHaveBeenCalledWith({ messageId: 1 });
});

it("같은 주소는 한 번만 구독하고, 마지막 수신 함수를 해제하면 구독을 끊는다", () => {
  const [first, second] = [jest.fn(), jest.fn()];
  const client = connect();
  client.open();
  subscribeChatSocket(destination, first);
  subscribeChatSocket(destination, second);
  expect(client.subscribe).toHaveBeenCalledTimes(1);

  unsubscribeChatSocket(destination, first);
  client.receivers.get(destination)?.({ body: "{}" });
  expect(first).not.toHaveBeenCalled();
  expect(second).toHaveBeenCalledTimes(1);
  expect(client.unsubscribe).not.toHaveBeenCalled();

  unsubscribeChatSocket(destination, second);
  expect(client.unsubscribe).toHaveBeenCalledTimes(1);
});

it("연결되지 않았으면 보내지 않고 false를, 연결된 뒤에는 JSON으로 보내고 true를 반환한다", () => {
  const body = { content: "test" };
  expect(sendChatSocketMessage("/app/chats/7/send", body)).toBe(false);
  const client = connect();
  expect(sendChatSocketMessage("/app/chats/7/send", body)).toBe(false);
  expect(client.publish).not.toHaveBeenCalled();

  client.open();

  expect(sendChatSocketMessage("/app/chats/7/send", body)).toBe(true);
  expect(client.publish).toHaveBeenCalledWith({
    destination: "/app/chats/7/send",
    body: '{"content":"test"}',
  });
});

it("연결을 끊으면 구독을 정리하고 더 보내지 않는다", () => {
  const client = connect();
  client.open();
  subscribeChatSocket(destination, jest.fn());

  disconnectChatSocket();

  expect(client.unsubscribe).toHaveBeenCalledTimes(1);
  expect(client.deactivate).toHaveBeenCalledTimes(1);
  expect(sendChatSocketMessage("/app/chats/7/send", {})).toBe(false);
});
