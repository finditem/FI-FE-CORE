import { AUTH_TOKEN_REFRESHED_EVENT } from "../../_base/auth/_constants/AUTH_EVENTS";
import {
  connectNotificationSSE,
  disconnectNotificationSSE,
  setNotificationSSEHandlers,
} from "./notificationSSEClient";

class FakeEventSource extends EventTarget {
  static CONNECTING = 0;
  static OPEN = 1;
  static instances: FakeEventSource[] = [];
  readyState = FakeEventSource.OPEN;
  onerror?: () => void;
  close = jest.fn();

  constructor(
    readonly url: string,
    readonly init: EventSourceInit
  ) {
    super();
    FakeEventSource.instances.push(this);
  }
}

const { instances } = FakeEventSource;
const latest = () => instances[instances.length - 1];
// 재연결 지연의 상한(30초와 지터 20%)보다 길게 기다린다.
const waitReconnect = () => jest.advanceTimersByTimeAsync(40_000);

beforeEach(() => {
  jest.useFakeTimers();
  instances.length = 0;
  Object.assign(globalThis, {
    EventSource: FakeEventSource,
    fetch: jest.fn(async () => ({
      ok: true,
      json: async () => ({ hasToken: true, tokenHash: "hash" }),
    })),
  });
});

afterEach(() => {
  disconnectNotificationSSE();
  jest.useRealTimers();
});

it("로컬에서는 앱과 같은 주소로 연결하고, 이미 연결되어 있으면 다시 연결하지 않는다", async () => {
  const onNotification = jest.fn();
  setNotificationSSEHandlers({ onNotification });

  await connectNotificationSSE();
  await connectNotificationSSE();

  expect(instances).toHaveLength(1);
  expect(latest().url).toBe("/api/notifications/subscribe");
  expect(latest().init).toEqual({ withCredentials: true });

  latest().dispatchEvent(new MessageEvent("notification", { data: '{"notificationId":1}' }));
  expect(onNotification).toHaveBeenCalledWith({ notificationId: 1 });
});

it("같은 토큰으로 3번 실패하면 재연결을 멈추고, 토큰이 갱신되면 다시 연결한다", async () => {
  await connectNotificationSSE();
  for (const count of [2, 3, 3]) {
    latest().onerror?.();
    await waitReconnect();
    expect(instances).toHaveLength(count);
  }

  window.dispatchEvent(new Event(AUTH_TOKEN_REFRESHED_EVENT));
  await waitReconnect();

  expect(instances).toHaveLength(4);
});

it("연결을 끊으면 토큰이 갱신되어도 다시 연결하지 않는다", async () => {
  await connectNotificationSSE();

  disconnectNotificationSSE();
  window.dispatchEvent(new Event(AUTH_TOKEN_REFRESHED_EVENT));
  await waitReconnect();

  expect(latest().close).toHaveBeenCalled();
  expect(instances).toHaveLength(1);
});
