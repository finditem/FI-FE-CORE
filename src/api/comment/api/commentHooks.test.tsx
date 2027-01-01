import type { ReactNode } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { act, renderHook, waitFor } from "@testing-library/react";
import useAxios from "../../_base/axios/useAxios";
import { useDeleteComment } from "./useDeleteComment";
import { useDeleteLikeComment } from "./useDeleteLikeComment";
import { useGetPostsComments } from "./useGetPostsComments";
import { useGetRepliesPostsComments } from "./useGetRepliesPostsComments";
import { usePostLikeComment } from "./usePostLikeComment";
import { usePostPostsComments } from "./usePostPostsComments";

jest.mock("../../_base/axios/useAxios", () => ({ __esModule: true, default: jest.fn() }));

const axios = { get: jest.fn(), post: jest.fn(), delete: jest.fn() };
let queryClient: QueryClient;
let invalidate: jest.SpyInstance;

const wrapper = ({ children }: { children: ReactNode }) => (
  <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
);

const invalidatedKeys = () => invalidate.mock.calls.map(([filters]) => filters.queryKey);

const listKey = ["post-comments", 7];
const myCommentsKey = ["/users/me/comments"];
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

describe.each([
  [
    "useGetPostsComments",
    () => useGetPostsComments({ postId: 7 }),
    listKey,
    "/comments/posts/7?postId=7",
  ],
  [
    "useGetRepliesPostsComments",
    () => useGetRepliesPostsComments({ commentId: 3 }),
    ["replies-post-comments", 3, 10],
    "/comments/3/replies?size=10",
  ],
] as const)("%s", (_name, useHook, queryKey, url) => {
  const page = (id: number, hasNext: boolean, remainingCount: number) => ({
    data: {
      result: { comments: [{ id }], hasNext, nextPage: 1, remainingCount, totalCommentCount: 2 },
    },
  });

  it("다음 페이지를 불러와 댓글을 합치고, 나머지 값은 마지막 페이지를 따른다", async () => {
    axios.get.mockResolvedValueOnce(page(1, true, 1)).mockResolvedValueOnce(page(2, false, 0));
    const { result } = renderHook(() => useHook(), { wrapper });

    await waitFor(() => expect(result.current.data?.comments).toEqual([{ id: 1 }]));
    expect(useAxios).toHaveBeenCalledWith("public");
    expect(axios.get).toHaveBeenLastCalledWith(`${url}&page=0`, expect.anything());
    expect(queryClient.getQueryData(queryKey)).toBeDefined();

    await act(() => result.current.fetchNextPage());

    await waitFor(() =>
      expect(result.current.data).toEqual({
        comments: [{ id: 1 }, { id: 2 }],
        hasNext: false,
        nextPage: 1,
        remainingCount: 0,
        totalCommentCount: 2,
      })
    );
    expect(axios.get).toHaveBeenLastCalledWith(`${url}&page=1`, expect.anything());
    expect(result.current.hasNextPage).toBe(false);
  });
});

it("useGetRepliesPostsComments는 enabled가 false이면 요청하지 않는다", () => {
  renderHook(() => useGetRepliesPostsComments({ commentId: 3, enabled: false }), { wrapper });

  expect(axios.get).not.toHaveBeenCalled();
});

describe("usePostPostsComments", () => {
  it("성공하면 댓글 목록과 내가 쓴 댓글 캐시를 무효화한 뒤 onSuccess를 부른다", async () => {
    const formData = new FormData();
    const onSuccess = jest.fn(() => expect(invalidatedKeys()).toEqual([listKey, myCommentsKey]));
    const { result } = renderHook(() => usePostPostsComments(7, { onSuccess }), { wrapper });

    await act(() => result.current.mutateAsync(formData));

    expect(useAxios).toHaveBeenCalledWith("auth");
    expect(axios.post).toHaveBeenCalledWith("/comments/posts/7", formData);
    expect(onSuccess).toHaveBeenCalledTimes(1);
  });

  it("실패하면 캐시를 그대로 두고 onError에 에러를 넘긴다", async () => {
    axios.post.mockRejectedValue(error);
    const onError = jest.fn();
    const { result } = renderHook(() => usePostPostsComments(7, { onError }), { wrapper });

    await act(() => expect(result.current.mutateAsync(new FormData())).rejects.toBe(error));

    expect(onError).toHaveBeenCalledTimes(1);
    expect(onError.mock.calls[0][0]).toBe(error);
    expect(invalidate).not.toHaveBeenCalled();
  });
});

describe("useDeleteComment", () => {
  const variables = { commentId: 3, queryKey: listKey };

  it("목록을 다시 조회하는 일이 모두 끝난 뒤 onSuccess를 부른다", async () => {
    const finishRefetch: (() => void)[] = [];
    invalidate.mockImplementation(
      () => new Promise<void>((resolve) => finishRefetch.push(resolve))
    );
    const onSuccess = jest.fn();
    const { result } = renderHook(() => useDeleteComment({ onSuccess }), { wrapper });

    act(() => result.current.mutate(variables));
    await waitFor(() => expect(invalidatedKeys()).toEqual([listKey, myCommentsKey]));
    expect(useAxios).toHaveBeenCalledWith("auth");
    expect(axios.delete).toHaveBeenCalledWith("/comments/3", undefined);

    await act(async () => finishRefetch[0]());
    expect(onSuccess).not.toHaveBeenCalled();

    await act(async () => finishRefetch[1]());
    await waitFor(() => expect(onSuccess).toHaveBeenCalledTimes(1));
  });

  it("실패하면 캐시를 그대로 두고 onError에 에러와 요청 값을 넘긴다", async () => {
    axios.delete.mockRejectedValue(error);
    const onError = jest.fn();
    const { result } = renderHook(() => useDeleteComment({ onError }), { wrapper });

    await act(() => expect(result.current.mutateAsync(variables)).rejects.toBe(error));

    expect(onError).toHaveBeenCalledTimes(1);
    expect(onError.mock.calls[0].slice(0, 2)).toEqual([error, variables]);
    expect(invalidate).not.toHaveBeenCalled();
  });
});

// 응답 전 캐시를 미리 바꾸는 동작은 지금 적용되지 않는 버그가 있어 고칠 때 테스트를 추가한다.
describe.each([
  ["usePostLikeComment", usePostLikeComment, "post"],
  ["useDeleteLikeComment", useDeleteLikeComment, "delete"],
] as const)("%s", (_name, useHook, method) => {
  const variables = { commentId: 3, queryKey: listKey };

  it("성공하면 내가 쓴 댓글과 넘겨받은 목록 캐시를 무효화한다", async () => {
    const { result } = renderHook(() => useHook(), { wrapper });

    await act(() => result.current.mutateAsync(variables));

    expect(useAxios).toHaveBeenCalledWith("auth");
    expect(axios[method].mock.calls[0][0]).toBe("/comments/3/likes");
    expect(invalidatedKeys()).toEqual([myCommentsKey, listKey]);
  });

  it("실패하면 넘겨받은 목록 캐시만 무효화한다", async () => {
    axios[method].mockRejectedValue(error);
    const { result } = renderHook(() => useHook(), { wrapper });

    await act(() => expect(result.current.mutateAsync(variables)).rejects.toBe(error));

    expect(invalidatedKeys()).toEqual([listKey]);
  });
});
