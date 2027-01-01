import type { ReactNode } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { act, renderHook, waitFor } from "@testing-library/react";
import useAxios from "../../_base/axios/useAxios";
import * as chatSocket from "./chatSocket";
import { useChatList } from "./useChatList";
import { useChatRoom } from "./useChatRoom";
import { useChatSocket } from "./useChatSocket";
import { useGetChatRoom } from "./useGetChatRoom";
import { useLeaveChatRoom } from "./useLeaveChatRoom";
import { usePostFindCompletion } from "./usePostFindCompletion";

jest.mock("../../_base/axios/useAxios", () => ({ __esModule: true, default: jest.fn() }));
jest.mock("./chatSocket");

const axios = { get: jest.fn(), post: jest.fn() };
let queryClient: QueryClient;
let invalidate: jest.SpyInstance;

const wrapper = ({ children }: { children: ReactNode }) => (
  <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
);

const invalidatedKeys = () => invalidate.mock.calls.map(([filters]) => filters.queryKey);

const error = new Error("fail");

beforeEach(() => {
  jest.clearAllMocks();
  queryClient = new QueryClient();
  invalidate = jest.spyOn(queryClient, "invalidateQueries");
  Object.values(axios).forEach((method) => method.mockReset().mockResolvedValue({ data: {} }));
  jest
    .mocked(useAxios)
    .mockReset()
    .mockReturnValue(axios as never);
});

afterEach(() => queryClient.clear());

describe("useChatList", () => {
  const page = (roomId: number, nextCursor: string | null) => ({
    data: { result: { chatRooms: [{ roomId }], nextCursor } },
  });

  it("조건을 쿼리 키와 주소에 넣고, 커서로 다음 페이지를 이어 붙인다", async () => {
    axios.get.mockResolvedValueOnce(page(1, "next")).mockResolvedValueOnce(page(2, null));
    const { result } = renderHook(
      () => useChatList({ type: "LOST", address: "강남구", sort: "OLDEST", size: 20 }),
      { wrapper }
    );
    const url = "/users/me/chats?size=20&type=LOST&address=강남구&sort=OLDEST";

    await waitFor(() => expect(result.current.data).toEqual([{ roomId: 1 }]));
    expect(useAxios).toHaveBeenCalledWith("auth");
    expect(axios.get).toHaveBeenLastCalledWith(url, expect.anything());
    expect(queryClient.getQueryData(["chatList", 20, "LOST", "강남구", "OLDEST"])).toBeDefined();

    await act(() => result.current.fetchNextPage());

    await waitFor(() => expect(result.current.data).toEqual([{ roomId: 1 }, { roomId: 2 }]));
    expect(axios.get).toHaveBeenLastCalledWith(`${url}&cursor=next`, expect.anything());
  });

  it("전체 종류는 빈 값으로 보내고, 화면에 들어올 때마다 다시 조회한다", async () => {
    axios.get.mockResolvedValue(page(1, null));
    const mount = () =>
      renderHook(() => useChatList({ type: "ALL", address: "", sort: "LATEST" }), { wrapper });
    const { result, unmount } = mount();
    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(axios.get).toHaveBeenCalledWith(
      "/users/me/chats?size=10&type=&address=&sort=LATEST",
      expect.anything()
    );

    unmount();
    mount();

    await waitFor(() => expect(axios.get).toHaveBeenCalledTimes(2));
  });
});

it("useChatRoom은 POST로 채팅방을 열고 응답을 캐시에 담는다", async () => {
  const response = { result: { roomId: 7 } };
  axios.post.mockResolvedValue({ data: response });
  const { result } = renderHook(() => useChatRoom({ postId: 3 }), { wrapper });

  await waitFor(() => expect(result.current.data).toEqual(response));
  expect(useAxios).toHaveBeenCalledWith("auth");
  expect(axios.post.mock.calls).toEqual([["/posts/3/chats"]]);
  expect(queryClient.getQueryData(["chatRoom", 3])).toEqual(response);
});

it("useGetChatRoom은 채팅방 상세를 조회한다", async () => {
  const response = { result: { roomId: 7 } };
  axios.get.mockResolvedValue({ data: response });
  const { result } = renderHook(() => useGetChatRoom({ roomId: 7 }), { wrapper });

  await waitFor(() => expect(result.current.data).toEqual(response));
  expect(axios.get).toHaveBeenCalledWith("/chats/7", expect.anything());
  expect(queryClient.getQueryData(["chatRoomDetail", 7])).toEqual(response);
});

it("enabled가 false이거나 채팅방 번호가 0이면 요청하지 않는다", () => {
  renderHook(() => useChatRoom({ postId: 3, enabled: false }), { wrapper });
  renderHook(() => useGetChatRoom({ roomId: 0 }), { wrapper });

  expect(axios.post).not.toHaveBeenCalled();
  expect(axios.get).not.toHaveBeenCalled();
});

describe("useLeaveChatRoom", () => {
  const removedKeys = [
    ["chatRoomDetail", 7],
    ["chatMessages", 7],
  ];
  const otherRoomKeys = [
    ["chatRoomDetail", 8],
    ["chatMessages", 8],
  ];
  const hasCache = (keys: unknown[][]) =>
    keys.map((key) => queryClient.getQueryData(key) !== undefined);

  beforeEach(() =>
    [...removedKeys, ...otherRoomKeys].forEach((key) => queryClient.setQueryData(key, {}))
  );

  it("성공하면 목록을 무효화하고 나간 방의 캐시만 지운 뒤 onSuccess를 부른다", async () => {
    const onSuccess = jest.fn(() => {
      expect(invalidatedKeys()).toEqual([["chatList"], ["chatRoom"]]);
      expect(hasCache(removedKeys)).toEqual([false, false]);
      expect(hasCache(otherRoomKeys)).toEqual([true, true]);
    });
    const { result } = renderHook(() => useLeaveChatRoom(7, { onSuccess }), { wrapper });

    await act(() => result.current.mutateAsync(undefined));

    expect(useAxios).toHaveBeenCalledWith("auth");
    expect(axios.post).toHaveBeenCalledWith("/chats/7/leave", undefined);
    expect(onSuccess).toHaveBeenCalledTimes(1);
  });

  it("실패하면 캐시를 그대로 두고 onError에 에러를 넘긴다", async () => {
    axios.post.mockRejectedValue(error);
    const onError = jest.fn();
    const { result } = renderHook(() => useLeaveChatRoom(7, { onError }), { wrapper });

    await act(() => expect(result.current.mutateAsync(undefined)).rejects.toBe(error));

    expect(onError).toHaveBeenCalledTimes(1);
    expect(onError.mock.calls[0][0]).toBe(error);
    expect(invalidate).not.toHaveBeenCalled();
    expect(hasCache(removedKeys)).toEqual([true, true]);
  });
});

describe("usePostFindCompletion", () => {
  it("성공하면 채팅방과 게시글 캐시를 무효화한 뒤 onSuccess를 부른다", async () => {
    const onSuccess = jest.fn(() =>
      expect(invalidatedKeys()).toEqual([
        ["chatRoomDetail", 7],
        ["post-detail", 3],
        ["posts"],
        ["/users/me/posts"],
      ])
    );
    const { result } = renderHook(() => usePostFindCompletion(7, 3, { onSuccess }), { wrapper });

    await act(() => result.current.mutateAsync(undefined));

    expect(useAxios).toHaveBeenCalledWith("auth");
    expect(axios.post).toHaveBeenCalledWith("/chats/7/find-completion", undefined);
    expect(onSuccess).toHaveBeenCalledTimes(1);
  });

  it("실패하면 캐시를 그대로 두고 onError에 에러를 넘긴다", async () => {
    axios.post.mockRejectedValue(error);
    const onError = jest.fn();
    const { result } = renderHook(() => usePostFindCompletion(7, 3, { onError }), { wrapper });

    await act(() => expect(result.current.mutateAsync(undefined)).rejects.toBe(error));

    expect(onError).toHaveBeenCalledTimes(1);
    expect(onError.mock.calls[0][0]).toBe(error);
    expect(invalidate).not.toHaveBeenCalled();
  });
});

describe("useChatSocket", () => {
  it("manageConnection이면 연결만 하고, 언마운트하면 연결을 끊는다", async () => {
    const { unmount } = renderHook(() =>
      useChatSocket({ manageConnection: true, onMessage: jest.fn() })
    );
    await waitFor(() => expect(chatSocket.connectChatSocket).toHaveBeenCalledTimes(1));
    expect(chatSocket.subscribeChatSocket).not.toHaveBeenCalled();
    expect(chatSocket.disconnectChatSocket).not.toHaveBeenCalled();

    unmount();

    expect(chatSocket.disconnectChatSocket).toHaveBeenCalledTimes(1);
  });

  it("넘긴 함수만 정해진 주소로 구독하고, 언마운트하면 해제한다", async () => {
    const onMessage = jest.fn();
    const onListUpdate = jest.fn();
    const first = renderHook(() => useChatSocket({ onMessage }));
    await waitFor(() =>
      expect(jest.mocked(chatSocket.subscribeChatSocket).mock.calls).toEqual([
        ["/user/queue/messages", onMessage],
      ])
    );
    renderHook(() => useChatSocket({ onListUpdate }));
    await waitFor(() =>
      expect(chatSocket.subscribeChatSocket).toHaveBeenLastCalledWith(
        "/user/queue/list-updates",
        onListUpdate
      )
    );

    first.unmount();

    expect(jest.mocked(chatSocket.unsubscribeChatSocket).mock.calls).toEqual([
      ["/user/queue/messages", onMessage],
    ]);
    expect(chatSocket.connectChatSocket).not.toHaveBeenCalled();
    expect(chatSocket.disconnectChatSocket).not.toHaveBeenCalled();
  });
});
