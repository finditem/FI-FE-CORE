import type { ReactNode } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { act, renderHook } from "@testing-library/react";
import useAxios from "../../_base/axios/useAxios";
import { useDeleteDetailPost } from "./useDeleteDetailPost";
import { useDeletePostFavorites } from "./useDeleteFavorites";
import { usePostFavorites } from "./usePostFavorites";
import { usePostPosts } from "./usePostPosts";
import { usePutPost } from "./usePutPost";
import { usePutPostStatus } from "./usePutPostStatus";

jest.mock("../../_base/axios/useAxios", () => ({ __esModule: true, default: jest.fn() }));

const axios = { post: jest.fn(), put: jest.fn(), delete: jest.fn() };
let queryClient: QueryClient;
let invalidate: jest.SpyInstance;

const wrapper = ({ children }: { children: ReactNode }) => (
  <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
);

const invalidatedKeys = () => invalidate.mock.calls.map(([filters]) => filters.queryKey);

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

describe("게시글 등록, 수정, 삭제 훅", () => {
  const listKeys = [["posts"], ["/users/me/posts"]];

  it.each([
    [
      "usePutPost",
      (options: object) => usePutPost(7, options),
      new FormData(),
      "put",
      "/posts/7",
      [["post-detail", 7], ["post-translation", 7], ...listKeys],
    ],
    [
      "usePutPostStatus",
      (options: object) => usePutPostStatus(7, options),
      { postStatus: "FOUND" },
      "put",
      "/posts/7/status",
      [["post-detail", 7], ...listKeys],
    ],
    [
      "usePostPosts",
      (options: object) => usePostPosts(options),
      new FormData(),
      "post",
      "/posts",
      [...listKeys, ["similar"]],
    ],
  ] as const)(
    "%s는 요청에 성공하면 캐시를 무효화한 뒤 onSuccess를 부른다",
    async (_name, useHook, variables, method, url, keys) => {
      const onSuccess = jest.fn(() => expect(invalidatedKeys()).toEqual(keys));
      const { result } = renderHook(() => useHook({ onSuccess }), { wrapper });

      await act(() => result.current.mutateAsync(variables as never));

      expect(useAxios).toHaveBeenCalledWith("auth");
      expect(axios[method]).toHaveBeenCalledWith(url, variables);
      expect(onSuccess).toHaveBeenCalledTimes(1);
      expect(invalidatedKeys()).toEqual(keys);
    }
  );

  it("usePostPosts는 임시저장 글로 등록하면 임시저장 캐시도 무효화한다", async () => {
    const formData = new FormData();
    formData.set("tempPostId", "1");
    const { result } = renderHook(() => usePostPosts(), { wrapper });

    await act(() => result.current.mutateAsync(formData));

    expect(invalidatedKeys()).toContainEqual(["temp-post"]);
  });

  it("useDeleteDetailPost는 body와 함께 삭제하고 목록 캐시를 무효화한다", async () => {
    const onSuccess = jest.fn();
    const { result } = renderHook(() => useDeleteDetailPost(7, { onSuccess }), { wrapper });

    await act(() => result.current.mutateAsync({ postId: 7 }));

    expect(axios.delete).toHaveBeenCalledWith("/posts/7", { data: { postId: 7 } });
    expect(invalidatedKeys()).toEqual(listKeys);
    expect(onSuccess).toHaveBeenCalledTimes(1);
  });
});

describe.each([
  ["usePostFavorites", usePostFavorites, "post", false, { favoriteStatus: true, favoriteCount: 4 }],
  [
    "useDeletePostFavorites",
    useDeletePostFavorites,
    "delete",
    true,
    { favoriteStatus: false, favoriteCount: 2 },
  ],
] as const)("%s", (_name, useHook, method, favoriteStatus, optimistic) => {
  const queryKey = ["post-detail", 7];
  const previous = { result: { id: 7, favoriteStatus, favoriteCount: 3 } };

  beforeEach(() => queryClient.setQueryData(queryKey, previous));

  it("응답 전에 상세 캐시를 바꾸고, 성공하면 관련 캐시를 무효화한다", async () => {
    let cacheAtRequest: unknown;
    axios[method].mockImplementation(async () => {
      cacheAtRequest = queryClient.getQueryData(queryKey);
      return { data: {} };
    });
    const onSuccess = jest.fn();
    const { result } = renderHook(() => useHook(7, { onSuccess }), { wrapper });

    await act(() => result.current.mutateAsync({ postId: 7 }));

    expect(axios[method]).toHaveBeenCalledWith(
      "/posts/7/favorites",
      method === "delete" ? { data: { postId: 7 } } : { postId: 7 }
    );
    expect(cacheAtRequest).toEqual({ result: { id: 7, ...optimistic } });
    expect(queryClient.getQueryData(queryKey)).toEqual(cacheAtRequest);
    expect(invalidatedKeys()).toEqual([["/users/me/favorites"], ["posts"], queryKey]);
    expect(onSuccess).toHaveBeenCalledTimes(1);
  });

  it("실패하면 상세 캐시를 되돌린 뒤 onError를 부른다", async () => {
    axios[method].mockRejectedValue(new Error("fail"));
    const onError = jest.fn(() => expect(queryClient.getQueryData(queryKey)).toEqual(previous));
    const { result } = renderHook(() => useHook(7, { onError }), { wrapper });

    await act(() => result.current.mutateAsync({ postId: 7 }).catch(() => undefined));

    expect(onError).toHaveBeenCalledTimes(1);
    expect(queryClient.getQueryData(queryKey)).toEqual(previous);
    expect(invalidatedKeys()).toEqual([queryKey]);
  });

  it("이미 바뀐 상태이면 즐겨찾기 수를 다시 바꾸지 않는다", async () => {
    const already = { result: { id: 7, favoriteStatus: !favoriteStatus, favoriteCount: 3 } };
    queryClient.setQueryData(queryKey, already);
    const { result } = renderHook(() => useHook(7), { wrapper });

    await act(() => result.current.mutateAsync({ postId: 7 }));

    expect(queryClient.getQueryData(queryKey)).toEqual(already);
  });
});
