import type { ReactNode } from "react";
import { QueryClient, QueryClientProvider, type InfiniteData } from "@tanstack/react-query";
import { act, renderHook, waitFor } from "@testing-library/react";
import useAxios from "../../_base/axios/useAxios";
import type { ApiBaseResponseType } from "../../_base/types/ApiBaseResponseType";
import type { ChatMessageResponse } from "../types/ChatMessageResponse";
import { useChatMessages } from "./useChatMessages";
import { useGetChatTranslationUsage } from "./useGetChatTranslationUsage";
import { usePostMessageTranslation } from "./usePostMessageTranslation";
import { useReadMessage } from "./useReadMessage";
import { useSendImage } from "./useSendImage";

jest.mock("../../_base/axios/useAxios", () => ({ __esModule: true, default: jest.fn() }));

const axios = { get: jest.fn(), post: jest.fn(), patch: jest.fn() };
let queryClient: QueryClient;
let invalidate: jest.SpyInstance;

const wrapper = ({ children }: { children: ReactNode }) => (
  <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
);

const invalidatedKeys = () => invalidate.mock.calls.map(([filters]) => filters.queryKey);

const messagesKey = ["chatMessages", 7];
const error = new Error("fail");

beforeEach(() => {
  queryClient = new QueryClient();
  invalidate = jest.spyOn(queryClient, "invalidateQueries");
  Object.values(axios).forEach((method) => method.mockReset().mockResolvedValue({ data: {} }));
  jest
    .mocked(useAxios)
    .mockReset()
    .mockReturnValue(axios as never);
});

afterEach(() => {
  queryClient.clear();
  jest.restoreAllMocks();
});

describe("useChatMessages", () => {
  const page = (ids: number[], nextCursor: number | null) => ({
    data: { result: { messages: ids.map((messageId) => ({ messageId })), nextCursor } },
  });

  it("최신순으로 받은 페이지와 메시지를 오래된 순서로 이어 붙인다", async () => {
    axios.get.mockResolvedValueOnce(page([4, 3], 3)).mockResolvedValueOnce(page([2, 1], null));
    const { result } = renderHook(() => useChatMessages(7), { wrapper });
    const ids = () => result.current.data?.map(({ messageId }) => messageId);

    await waitFor(() => expect(ids()).toEqual([3, 4]));
    expect(useAxios).toHaveBeenCalledWith("auth");
    expect(axios.get).toHaveBeenLastCalledWith("/chats/7/messages", expect.anything());
    expect(queryClient.getQueryData(messagesKey)).toBeDefined();

    await act(() => result.current.fetchNextPage());

    await waitFor(() => expect(ids()).toEqual([1, 2, 3, 4]));
    expect(axios.get).toHaveBeenLastCalledWith("/chats/7/messages?cursor=3", expect.anything());
    expect(result.current.hasNextPage).toBe(false);
  });

  it("enabled가 false이면 요청하지 않는다", () => {
    renderHook(() => useChatMessages(7, { enabled: false }), { wrapper });

    expect(axios.get).not.toHaveBeenCalled();
  });
});

it("useReadMessage는 성공하면 채팅과 알림 캐시를 차례로 무효화한다", async () => {
  const { result } = renderHook(() => useReadMessage(7), { wrapper });

  await act(() => result.current.mutateAsync({}));

  expect(useAxios).toHaveBeenCalledWith("auth");
  expect(axios.patch).toHaveBeenCalledWith("/chats/7/read", {});
  expect(invalidatedKeys()).toEqual([
    ["chatList"],
    ["chatRoomDetail", 7],
    messagesKey,
    ["notificationList"],
  ]);
});

describe("useSendImage", () => {
  const formData = new FormData();
  formData.append("images", new File(["a"], "a.png"));
  formData.append("images", new File(["b"], "b.png"));

  const previewUrls = ["blob:0", "blob:1"];
  const revokeObjectURL = jest.fn();
  let frames: FrameRequestCallback[];

  const cachedMessages = () =>
    queryClient.getQueryData<InfiniteData<ApiBaseResponseType<ChatMessageResponse>>>(messagesKey)
      ?.pages[0].result.messages;

  beforeEach(() => {
    let urlCount = 0;
    Object.assign(URL, {
      createObjectURL: jest.fn(() => `blob:${urlCount++}`),
      revokeObjectURL: revokeObjectURL.mockReset(),
    });
    frames = [];
    jest
      .spyOn(window, "requestAnimationFrame")
      .mockImplementation((callback) => frames.push(callback));
    queryClient.setQueryData(messagesKey, {
      pages: [{ result: { messages: [{ messageId: 1 }], nextCursor: null } }],
      pageParams: [undefined],
    });
  });

  it("미리보기 메시지를 먼저 넣고, 성공하면 무효화한 다음 프레임에서 onSuccess를 부른다", async () => {
    let respond = (_response: object) => {};
    axios.post.mockReturnValue(new Promise((resolve) => (respond = resolve)));
    const onSuccess = jest.fn();
    const { result } = renderHook(() => useSendImage(7, 3, { onSuccess }), { wrapper });

    act(() => result.current.mutate(formData));
    await waitFor(() => expect(axios.post).toHaveBeenCalledWith("/chats/7/images", formData));
    expect(useAxios).toHaveBeenCalledWith("auth");
    expect(cachedMessages()).toEqual([
      expect.objectContaining({ messageType: "IMAGE", senderId: 3, imageUrls: previewUrls }),
      { messageId: 1 },
    ]);
    expect(cachedMessages()?.[0].messageId).toBeLessThan(0);
    expect(revokeObjectURL).not.toHaveBeenCalled();

    await act(async () => respond({ data: {} }));
    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(invalidatedKeys()).toEqual([messagesKey]);
    expect(revokeObjectURL.mock.calls).toEqual(previewUrls.map((url) => [url]));
    expect(onSuccess).not.toHaveBeenCalled();

    frames.forEach((callback) => callback(0));
    expect(onSuccess).toHaveBeenCalledTimes(1);
  });

  it("실패하면 미리보기 메시지를 지우고 onSuccess를 부르지 않는다", async () => {
    axios.post.mockRejectedValue(error);
    const { result } = renderHook(() => useSendImage(7, 3), { wrapper });

    await act(() => expect(result.current.mutateAsync(formData)).rejects.toBe(error));

    expect(cachedMessages()).toEqual([{ messageId: 1 }]);
    expect(revokeObjectURL.mock.calls).toEqual(previewUrls.map((url) => [url]));
    expect(invalidate).not.toHaveBeenCalled();
    expect(frames).toHaveLength(0);
  });
});

it("usePostMessageTranslation은 방과 메시지 번호를 주소에, 나머지를 본문에 담아 요청한다", async () => {
  const request = { requestId: "request", roomVisitId: "visit", targetLanguage: "EN" } as const;
  const response = { result: { translatedText: "hello" } };
  axios.post.mockResolvedValue({ data: response });
  const { result } = renderHook(() => usePostMessageTranslation(7, 5), { wrapper });

  await act(() => expect(result.current.mutateAsync(request)).resolves.toEqual(response));

  expect(useAxios).toHaveBeenCalledWith("auth");
  expect(axios.post).toHaveBeenCalledWith("/chats/7/messages/5/translations", request);
});

it("useGetChatTranslationUsage는 번역 사용량만 꺼내 반환한다", async () => {
  const usage = { usedCount: 3, limit: 20, nextAvailableAt: "2099-01-01T00:00:00+09:00" };
  axios.get.mockResolvedValue({ data: { result: usage } });
  const { result } = renderHook(() => useGetChatTranslationUsage(), { wrapper });

  await waitFor(() => expect(result.current.data).toEqual(usage));
  expect(useAxios).toHaveBeenCalledWith("auth");
  expect(axios.get).toHaveBeenCalledWith("/users/me/chat-translation-usage", expect.anything());
  expect(queryClient.getQueryData(["chatTranslationUsage"])).toBeDefined();
});
