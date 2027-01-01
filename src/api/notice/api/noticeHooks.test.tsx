import type { ReactNode } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { act, renderHook, waitFor } from "@testing-library/react";
import useAxios from "../../_base/axios/useAxios";
import { useDeleteNotice } from "./useDeleteNotice";
import { useDeleteNoticeLike } from "./useDeleteNoticeLike";
import { useGetNoticeDetail } from "./useGetNoticeDetail";
import { useGetNotices } from "./useGetNotices";
import { usePostNoticeLike } from "./usePostNoticeLike";

jest.mock("../../_base/axios/useAxios", () => ({ __esModule: true, default: jest.fn() }));

const axios = { get: jest.fn(), post: jest.fn(), delete: jest.fn() };
let queryClient: QueryClient;
let invalidate: jest.SpyInstance;

const wrapper = ({ children }: { children: ReactNode }) => (
  <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
);

const invalidatedKeys = () => invalidate.mock.calls.map(([filters]) => filters.queryKey);

const detailKey = ["notice-detail", 7];
const listKey = ["notices"];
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

describe("useGetNotices", () => {
  const page = (noticeId: number, nextCursor: number | null) => ({
    data: { result: { content: [{ noticeId }], nextCursor, hasNext: nextCursor !== null } },
  });

  it("검색 조건을 쿼리 키와 주소에 넣고, 커서로 다음 페이지를 이어 붙인다", async () => {
    axios.get.mockResolvedValueOnce(page(1, 5)).mockResolvedValueOnce(page(2, null));
    const { result } = renderHook(
      () => useGetNotices({ category: "EVENT", keyword: "test", sortType: "latest", size: 20 }),
      { wrapper }
    );
    const url = "/notices?size=20&category=EVENT&keyword=test&sortType=LATEST";

    await waitFor(() => expect(result.current.data).toEqual([{ noticeId: 1 }]));
    expect(useAxios).toHaveBeenCalledWith("public");
    expect(axios.get).toHaveBeenLastCalledWith(url, expect.anything());
    expect(queryClient.getQueryData(["notices", "EVENT", "test", "LATEST", 20])).toBeDefined();

    await act(() => result.current.fetchNextPage());

    await waitFor(() => expect(result.current.data).toEqual([{ noticeId: 1 }, { noticeId: 2 }]));
    expect(axios.get).toHaveBeenLastCalledWith(`${url}&cursor=5`, expect.anything());
    expect(result.current.hasNextPage).toBe(false);
  });

  it("조건이 없으면 10개씩 조회한다", async () => {
    axios.get.mockResolvedValue(page(1, null));
    const { result } = renderHook(() => useGetNotices(), { wrapper });

    await waitFor(() => expect(result.current.data).toEqual([{ noticeId: 1 }]));
    expect(axios.get).toHaveBeenCalledWith("/notices?size=10", expect.anything());
    expect(
      queryClient.getQueryData(["notices", undefined, undefined, undefined, 10])
    ).toBeDefined();
  });
});

it("useGetNoticeDetail은 공지 상세를 조회한다", async () => {
  const response = { result: { noticeId: 7 } };
  axios.get.mockResolvedValue({ data: response });
  const { result } = renderHook(() => useGetNoticeDetail({ id: 7 }), { wrapper });

  await waitFor(() => expect(result.current.data).toEqual(response));
  expect(useAxios).toHaveBeenCalledWith("public");
  expect(axios.get).toHaveBeenCalledWith("/notices/7", expect.anything());
  expect(queryClient.getQueryData(detailKey)).toEqual(response);
});

describe.each([
  {
    name: "usePostNoticeLike",
    useHook: usePostNoticeLike,
    method: "post",
    before: { likeStatus: false, likeCount: 3 },
    after: { likeStatus: true, likeCount: 4 },
  },
  {
    name: "useDeleteNoticeLike",
    useHook: useDeleteNoticeLike,
    method: "delete",
    before: { likeStatus: true, likeCount: 3 },
    after: { likeStatus: false, likeCount: 2 },
  },
] as const)("$name", ({ useHook, method, before, after }) => {
  const detail = (like: object) => ({ result: { noticeId: 7, ...like } });
  const cached = () => queryClient.getQueryData(detailKey);

  it("응답 전에 상세 캐시를 바꾸고, 성공하면 캐시를 무효화한 뒤 콜백을 부른다", async () => {
    queryClient.setQueryData(detailKey, detail(before));
    let respond = (_response: object) => {};
    axios[method].mockReturnValue(new Promise((resolve) => (respond = resolve)));
    const onSuccess = jest.fn(() => expect(invalidatedKeys()).toEqual([listKey]));
    const onSettled = jest.fn(() => expect(invalidatedKeys()).toEqual([listKey, detailKey]));
    const { result } = renderHook(() => useHook(7, { onSuccess, onSettled }), { wrapper });

    act(() => result.current.mutate({}));
    await waitFor(() => expect(axios[method]).toHaveBeenCalledTimes(1));
    expect(useAxios).toHaveBeenCalledWith("auth");
    expect(axios[method].mock.calls[0][0]).toBe("/notices/7/like");
    expect(cached()).toEqual(detail(after));
    expect(onSuccess).not.toHaveBeenCalled();

    await act(async () => respond({ data: {} }));
    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(onSuccess).toHaveBeenCalledTimes(1);
    expect(onSettled).toHaveBeenCalledTimes(1);
  });

  it("실패하면 상세 캐시를 되돌린 뒤 onError에 에러를 넘긴다", async () => {
    queryClient.setQueryData(detailKey, detail(before));
    axios[method].mockRejectedValue(error);
    const cachedOnError: unknown[] = [];
    const onError = jest.fn((_error: unknown) => {
      cachedOnError.push(cached());
    });
    const { result } = renderHook(() => useHook(7, { onError }), { wrapper });

    await act(() => expect(result.current.mutateAsync({})).rejects.toBe(error));

    expect(onError).toHaveBeenCalledTimes(1);
    expect(onError.mock.calls[0][0]).toBe(error);
    expect(cachedOnError).toEqual([detail(before)]);
    expect(invalidatedKeys()).toEqual([detailKey]);
  });

  it("이미 반영된 상태이면 추천 수를 다시 바꾸지 않는다", async () => {
    queryClient.setQueryData(detailKey, detail(after));
    const { result } = renderHook(() => useHook(7), { wrapper });

    await act(() => result.current.mutateAsync({}));

    expect(cached()).toEqual(detail(after));
  });
});

describe("useDeleteNotice", () => {
  it("성공하면 상세와 목록 캐시를 무효화한 뒤 onSuccess를 부른다", async () => {
    const onSuccess = jest.fn(() => expect(invalidatedKeys()).toEqual([detailKey, listKey]));
    const { result } = renderHook(() => useDeleteNotice(7, { onSuccess }), { wrapper });

    await act(() => result.current.mutateAsync());

    expect(useAxios).toHaveBeenCalledWith("auth");
    expect(axios.delete).toHaveBeenCalledWith("/admin/notices/7", undefined);
    expect(onSuccess).toHaveBeenCalledTimes(1);
  });

  it("실패하면 캐시를 그대로 두고 onError에 에러를 넘긴다", async () => {
    axios.delete.mockRejectedValue(error);
    const onError = jest.fn();
    const { result } = renderHook(() => useDeleteNotice(7, { onError }), { wrapper });

    await act(() => expect(result.current.mutateAsync()).rejects.toBe(error));

    expect(onError).toHaveBeenCalledTimes(1);
    expect(onError.mock.calls[0][0]).toBe(error);
    expect(invalidate).not.toHaveBeenCalled();
  });
});
