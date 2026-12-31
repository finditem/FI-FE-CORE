import type { ReactNode } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { act, renderHook, waitFor } from "@testing-library/react";
import { useAuthStore } from "../../../store/useAuthStore/useAuthStore";
import useAxios from "../../_base/axios/useAxios";
import { useGetMyReviews } from "./useGetMyReviews";
import { useGetReview } from "./useGetReview";
import { useHideReview } from "./useHideReview";
import { usePostReview } from "./usePostReview";

jest.mock("../../_base/axios/useAxios", () => ({ __esModule: true, default: jest.fn() }));

const axios = { get: jest.fn(), post: jest.fn() };
let queryClient: QueryClient;

const wrapper = ({ children }: { children: ReactNode }) => (
  <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
);

const page = (ids: number[], nextCursor: number | null) => ({
  data: {
    result: {
      reviewList: ids.map((reviewId) => ({ reviewId })),
      reviewCount: 3,
      nextCursor,
      hasNext: nextCursor !== null,
    },
  },
});

beforeEach(() => {
  queryClient = new QueryClient();
  Object.values(axios).forEach((method) => method.mockReset());
  jest
    .mocked(useAxios)
    .mockReset()
    .mockReturnValue(axios as never);
  useAuthStore.setState({ isAuthInitialized: true });
});

afterEach(() => queryClient.clear());

describe("useGetMyReviews", () => {
  it("다음 페이지를 커서로 불러와 하나의 목록으로 합친다", async () => {
    axios.get.mockResolvedValueOnce(page([1, 2], 2)).mockResolvedValueOnce(page([3], null));
    const { result } = renderHook(() => useGetMyReviews({ type: "RECEIVED" }), { wrapper });

    const url = "/users/me/reviews?type=RECEIVED&size=10";
    await waitFor(() =>
      expect(result.current.data).toEqual({
        reviewList: [{ reviewId: 1 }, { reviewId: 2 }],
        reviewCount: 3,
      })
    );
    expect(useAxios).toHaveBeenCalledWith("auth");
    expect(axios.get).toHaveBeenLastCalledWith(url, expect.anything());
    expect(queryClient.getQueryData(["/users/me/reviews", "RECEIVED", 10])).toBeDefined();

    await act(() => result.current.fetchNextPage());

    await waitFor(() => expect(result.current.data?.reviewList).toHaveLength(3));
    expect(axios.get).toHaveBeenLastCalledWith(`${url}&cursor=2`, expect.anything());
    expect(result.current.hasNextPage).toBe(false);
  });

  it("인증 초기화가 끝난 뒤에 요청한다", async () => {
    useAuthStore.setState({ isAuthInitialized: false });
    axios.get.mockResolvedValue(page([], null));

    renderHook(() => useGetMyReviews({ type: "SENT" }), { wrapper });
    expect(axios.get).not.toHaveBeenCalled();

    act(() => useAuthStore.setState({ isAuthInitialized: true }));
    await waitFor(() => expect(axios.get).toHaveBeenCalledTimes(1));
  });
});

it("useGetReview는 정해진 쿼리 키와 URL을 쓴다", async () => {
  const response = { result: { reviewId: 7 } };
  axios.get.mockResolvedValue({ data: response });

  renderHook(() => useGetReview({ reviewId: 7 }), { wrapper });

  await waitFor(() => expect(queryClient.getQueryData(["review-detail", 7])).toEqual(response));
  expect(useAxios).toHaveBeenCalledWith("auth");
  expect(axios.get).toHaveBeenCalledWith("/reviews/7", expect.anything());
});

describe.each([
  ["useHideReview", useHideReview, undefined, "/reviews/7/hide", ["/users/me/reviews"]],
  [
    "usePostReview",
    usePostReview,
    { findCompletionId: 1, emotion: "MOVED", helpTypes: ["QUICK_RESPONSE"] },
    "/reviews",
    ["chatRoomDetail", 7],
  ],
] as const)("%s", (_name, useHook, variables, url, queryKey) => {
  it("성공하면 캐시를 무효화한 뒤 응답과 함께 onSuccess를 부른다", async () => {
    const response = { result: null };
    axios.post.mockResolvedValue({ data: response });
    const invalidate = jest.spyOn(queryClient, "invalidateQueries");
    const onSuccess = jest.fn((..._args: unknown[]) =>
      expect(invalidate.mock.calls).toEqual([[{ queryKey }]])
    );
    const { result } = renderHook(() => useHook(7, { onSuccess }), { wrapper });

    await act(async () => {
      await result.current.mutateAsync(variables as never);
    });

    expect(useAxios).toHaveBeenCalledWith("auth");
    expect(axios.post).toHaveBeenCalledWith(url, variables);
    expect(onSuccess).toHaveBeenCalledTimes(1);
    expect(onSuccess.mock.calls[0].slice(0, 2)).toEqual([response, variables]);
  });

  it("실패하면 캐시를 그대로 두고 onError에 에러를 넘긴다", async () => {
    const error = new Error("fail");
    axios.post.mockRejectedValue(error);
    const invalidate = jest.spyOn(queryClient, "invalidateQueries");
    const onError = jest.fn();
    const { result } = renderHook(() => useHook(7, { onError }), { wrapper });

    await act(async () => {
      await expect(result.current.mutateAsync(variables as never)).rejects.toBe(error);
    });

    expect(onError).toHaveBeenCalledTimes(1);
    expect(onError.mock.calls[0].slice(0, 2)).toEqual([error, variables]);
    expect(invalidate).not.toHaveBeenCalled();
  });
});
