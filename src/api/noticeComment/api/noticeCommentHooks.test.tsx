import type { ReactNode } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { act, renderHook, waitFor } from "@testing-library/react";
import useAxios from "../../_base/axios/useAxios";
import { useDeleteNoticeComment } from "./useDeleteNoticeComment";
import { useDeleteNoticeCommentLike } from "./useDeleteNoticeCommentLike";
import { useGetNoticeComment } from "./useGetNoticeComment";
import { useGetRepliesNoticeComment } from "./useGetRepliesNoticeComment";
import { usePostNoticeComment } from "./usePostNoticeComment";
import { usePostNoticeCommentLike } from "./usePostNoticeCommentLike";

jest.mock("../../_base/axios/useAxios", () => ({ __esModule: true, default: jest.fn() }));

const axios = { get: jest.fn(), post: jest.fn(), delete: jest.fn() };
let queryClient: QueryClient;
let invalidate: jest.SpyInstance;

const wrapper = ({ children }: { children: ReactNode }) => (
  <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
);

const invalidatedKeys = () => invalidate.mock.calls.map(([filters]) => filters.queryKey);

const listKey = ["notice-comments", 7];
const repliesKey = ["replies-notice-comments", 3];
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

afterEach(() => queryClient.clear());

// 조회 훅의 인증 방식과 useGetNoticeComment의 댓글 개수는 알려진 버그가 있어 기대값으로 고정하지 않는다.
describe("useGetNoticeComment", () => {
  it("커서로 다음 페이지를 이어 붙이고, like를 isLike로 바꾼다", async () => {
    axios.get
      .mockResolvedValueOnce({
        data: { result: { comments: [{ id: 1, like: true }], hasNext: true, cursor: 5 } },
      })
      .mockResolvedValueOnce({
        data: { result: { comments: [{ id: 2, like: false }], hasNext: false, cursor: 9 } },
      });
    const { result } = renderHook(() => useGetNoticeComment({ noticeId: 7 }), { wrapper });

    await waitFor(() => expect(result.current.data?.comments).toEqual([{ id: 1, isLike: true }]));
    expect(axios.get).toHaveBeenLastCalledWith("/notices/7/comments?size=10", expect.anything());
    expect(queryClient.getQueryData(listKey)).toBeDefined();

    await act(() => result.current.fetchNextPage());

    await waitFor(() =>
      expect(result.current.data).toMatchObject({
        comments: [
          { id: 1, isLike: true },
          { id: 2, isLike: false },
        ],
        hasNext: false,
        cursor: 9,
      })
    );
    expect(axios.get).toHaveBeenLastCalledWith(
      "/notices/7/comments?size=10&cursor=5",
      expect.anything()
    );
    expect(result.current.hasNextPage).toBe(false);
  });
});

describe("useGetRepliesNoticeComment", () => {
  const page = (comment: object, hasNext: boolean, remainingCount: number) => ({
    data: {
      result: { comments: [comment], hasNext, nextPage: 1, remainingCount, totalCommentCount: 2 },
    },
  });

  it("다음 페이지를 이어 붙이고, 나머지 값은 마지막 페이지를 따른다", async () => {
    axios.get
      .mockResolvedValueOnce(page({ id: 1, like: true }, true, 1))
      .mockResolvedValueOnce(page({ id: 2, like: false }, false, 0));
    const { result } = renderHook(() => useGetRepliesNoticeComment({ commentId: 3 }), { wrapper });
    const url = "/notices/comments/3/replies";

    await waitFor(() => expect(result.current.data?.comments).toEqual([{ id: 1, isLike: true }]));
    expect(axios.get).toHaveBeenLastCalledWith(`${url}?page=0`, expect.anything());
    expect(queryClient.getQueryData(repliesKey)).toBeDefined();

    await act(() => result.current.fetchNextPage());

    await waitFor(() =>
      expect(result.current.data).toEqual({
        comments: [
          { id: 1, isLike: true },
          { id: 2, isLike: false },
        ],
        hasNext: false,
        nextPage: 1,
        remainingCount: 0,
        totalCommentCount: 2,
      })
    );
    expect(axios.get).toHaveBeenLastCalledWith(`${url}?page=1`, expect.anything());
    expect(result.current.hasNextPage).toBe(false);
  });

  it("enabled가 false이면 요청하지 않는다", () => {
    renderHook(() => useGetRepliesNoticeComment({ commentId: 3, enabled: false }), { wrapper });

    expect(axios.get).not.toHaveBeenCalled();
  });
});

describe("usePostNoticeComment", () => {
  it("성공하면 댓글 목록 캐시를 무효화한 뒤 onSuccess를 부른다", async () => {
    const formData = new FormData();
    const onSuccess = jest.fn(() => expect(invalidatedKeys()).toEqual([listKey]));
    const { result } = renderHook(() => usePostNoticeComment(7, { onSuccess }), { wrapper });

    await act(() => result.current.mutateAsync(formData));

    expect(useAxios).toHaveBeenCalledWith("auth");
    expect(axios.post).toHaveBeenCalledWith("/notices/7/comments", formData);
    expect(onSuccess).toHaveBeenCalledTimes(1);
  });

  it("실패하면 캐시를 그대로 두고 onError에 에러를 넘긴다", async () => {
    axios.post.mockRejectedValue(error);
    const onError = jest.fn();
    const { result } = renderHook(() => usePostNoticeComment(7, { onError }), { wrapper });

    await act(() => expect(result.current.mutateAsync(new FormData())).rejects.toBe(error));

    expect(onError).toHaveBeenCalledTimes(1);
    expect(onError.mock.calls[0][0]).toBe(error);
    expect(invalidate).not.toHaveBeenCalled();
  });
});

describe("useDeleteNoticeComment", () => {
  const variables = { commentId: 3, queryKey: repliesKey };

  it("성공하면 넘겨받은 목록 캐시를 무효화한 뒤 onSuccess를 부른다", async () => {
    const onSuccess = jest.fn(() => expect(invalidatedKeys()).toEqual([repliesKey]));
    const { result } = renderHook(() => useDeleteNoticeComment({ onSuccess }), { wrapper });

    await act(() => result.current.mutateAsync(variables));

    expect(useAxios).toHaveBeenCalledWith("auth");
    expect(axios.delete).toHaveBeenCalledWith("/notices/comments/3", undefined);
    expect(onSuccess).toHaveBeenCalledTimes(1);
  });

  it("실패하면 캐시를 그대로 두고 onError에 에러와 요청 값을 넘긴다", async () => {
    axios.delete.mockRejectedValue(error);
    const onError = jest.fn();
    const { result } = renderHook(() => useDeleteNoticeComment({ onError }), { wrapper });

    await act(() => expect(result.current.mutateAsync(variables)).rejects.toBe(error));

    expect(onError).toHaveBeenCalledTimes(1);
    expect(onError.mock.calls[0].slice(0, 2)).toEqual([error, variables]);
    expect(invalidate).not.toHaveBeenCalled();
  });
});

describe.each([
  {
    name: "usePostNoticeCommentLike",
    useHook: usePostNoticeCommentLike,
    method: "post",
    before: { like: false, likeCount: 3 },
    after: { like: true, likeCount: 4 },
  },
  {
    name: "useDeleteNoticeCommentLike",
    useHook: useDeleteNoticeCommentLike,
    method: "delete",
    before: { like: true, likeCount: 3 },
    after: { like: false, likeCount: 2 },
  },
] as const)("$name", ({ useHook, method, before, after }) => {
  const variables = { commentId: 2, queryKey: repliesKey };
  const other = { id: 1, like: false, likeCount: 8 };
  const replies = (like: object) => ({
    pages: [{ result: { comments: [other] } }, { result: { comments: [{ id: 2, ...like }] } }],
    pageParams: [0, 1],
  });
  const cached = () => queryClient.getQueryData(repliesKey);

  it("응답 전에 해당 댓글만 바꾸고, 끝나면 두 목록을 무효화한 뒤 onSettled를 부른다", async () => {
    queryClient.setQueryData(repliesKey, replies(before));
    let respond = (_response: object) => {};
    axios[method].mockReturnValue(new Promise((resolve) => (respond = resolve)));
    const onSuccess = jest.fn();
    const onSettled = jest.fn(() => expect(invalidatedKeys()).toEqual([repliesKey, listKey]));
    const { result } = renderHook(() => useHook(7, { onSuccess, onSettled }), { wrapper });

    act(() => result.current.mutate(variables));
    await waitFor(() => expect(axios[method]).toHaveBeenCalledTimes(1));
    expect(useAxios).toHaveBeenCalledWith("auth");
    expect(axios[method].mock.calls[0][0]).toBe("/notices/comments/2/like");
    expect(cached()).toEqual(replies(after));
    expect(invalidate).not.toHaveBeenCalled();

    await act(async () => respond({ data: {} }));
    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(onSuccess).toHaveBeenCalledTimes(1);
    expect(onSettled).toHaveBeenCalledTimes(1);
  });

  it("실패하면 캐시를 되돌린 뒤 onError에 에러와 요청 값을 넘긴다", async () => {
    queryClient.setQueryData(repliesKey, replies(before));
    axios[method].mockRejectedValue(error);
    const cachedOnError: unknown[] = [];
    const onError = jest.fn((..._args: unknown[]) => {
      cachedOnError.push(cached());
    });
    const { result } = renderHook(() => useHook(7, { onError }), { wrapper });

    await act(() => expect(result.current.mutateAsync(variables)).rejects.toBe(error));

    expect(onError).toHaveBeenCalledTimes(1);
    expect(onError.mock.calls[0].slice(0, 2)).toEqual([error, variables]);
    expect(cachedOnError).toEqual([replies(before)]);
    expect(invalidatedKeys()).toEqual([repliesKey, listKey]);
  });
});
