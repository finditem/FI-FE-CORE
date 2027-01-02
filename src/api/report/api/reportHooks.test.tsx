import type { ReactNode } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { act, renderHook, waitFor } from "@testing-library/react";
import { useAuthStore } from "../../../store/useAuthStore/useAuthStore";
import useAxios from "../../_base/axios/useAxios";
import type { ReportRequest } from "../types/ReportRequest";
import { useBlock } from "./useBlock";
import { useDeleteBlockUser } from "./useDeleteBlockUser";
import { useGetBlockUser } from "./useGetBlockUser";
import { useGetReportById } from "./useGetReportById";
import { useGetUserReports } from "./useGetUserReports";
import { useReport } from "./useReport";

jest.mock("../../_base/axios/useAxios", () => ({ __esModule: true, default: jest.fn() }));

const axios = { get: jest.fn(), post: jest.fn(), delete: jest.fn() };
let queryClient: QueryClient;
let invalidate: jest.SpyInstance;

const wrapper = ({ children }: { children: ReactNode }) => (
  <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
);

const invalidatedKeys = () => invalidate.mock.calls.map(([filters]) => filters.queryKey);

const page = (content: object[], nextCursor: number | null) => ({
  data: { result: { content, nextCursor, hasNext: nextCursor !== null } },
});

const reportRequest: ReportRequest = {
  targetType: "POST",
  targetId: 1,
  reason: "",
  reportType: "SPAM",
};

beforeEach(() => {
  queryClient = new QueryClient();
  invalidate = jest.spyOn(queryClient, "invalidateQueries");
  Object.values(axios).forEach((method) => method.mockReset().mockResolvedValue({ data: {} }));
  jest
    .mocked(useAxios)
    .mockReset()
    .mockReturnValue(axios as never);
  useAuthStore.setState({ isAuthInitialized: true });
});

afterEach(() => {
  expect(jest.mocked(useAxios).mock.calls.every(([apiType]) => apiType === "auth")).toBe(true);
  queryClient.clear();
});

describe("신고와 차단 조회 훅", () => {
  it("useGetBlockUser는 다음 페이지를 커서로 불러와 하나의 목록으로 합친다", async () => {
    axios.get
      .mockResolvedValueOnce(page([{ userId: 1 }], 5))
      .mockResolvedValueOnce(page([{ userId: 2 }], null));
    const { result } = renderHook(() => useGetBlockUser(), { wrapper });

    await waitFor(() => expect(result.current.data).toEqual([{ userId: 1 }]));
    expect(axios.get).toHaveBeenLastCalledWith("/reports/block?size=10", expect.anything());
    expect(queryClient.getQueryData(["user-block-list"])).toBeDefined();

    await act(() => result.current.fetchNextPage());

    await waitFor(() => expect(result.current.data).toEqual([{ userId: 1 }, { userId: 2 }]));
    expect(axios.get).toHaveBeenLastCalledWith(
      "/reports/block?size=10&cursor=5",
      expect.anything()
    );
    expect(result.current.hasNextPage).toBe(false);
  });

  it("useGetReportById는 정해진 쿼리 키와 URL을 쓴다", async () => {
    const response = { result: { reportId: 7 } };
    axios.get.mockResolvedValue({ data: response });

    renderHook(() => useGetReportById({ reportId: 7 }), { wrapper });

    await waitFor(() => expect(queryClient.getQueryData(["/reports/id", 7])).toEqual(response));
    expect(axios.get).toHaveBeenCalledWith("/reports/7", expect.anything());
  });

  it.each([
    ["PENDING", "/reports/me?keyword=bag&status=PENDING&size=10"],
    ["ALL", "/reports/me?keyword=bag&size=10"],
  ] as const)("useGetUserReports는 상태가 %s일 때 %s로 요청한다", async (status, url) => {
    axios.get.mockResolvedValue(page([{ reportId: 1 }], null));
    const { result } = renderHook(() => useGetUserReports({ status, keyword: "bag" }), { wrapper });

    await waitFor(() => expect(result.current.data).toEqual([{ reportId: 1 }]));
    expect(axios.get).toHaveBeenCalledWith(url, expect.anything());
    expect(queryClient.getQueryData(["/reports/me", status, "bag"])).toBeDefined();
  });

  it("useGetUserReports는 인증 초기화가 끝난 뒤에 요청한다", async () => {
    useAuthStore.setState({ isAuthInitialized: false });
    axios.get.mockResolvedValue(page([], null));

    renderHook(() => useGetUserReports({}), { wrapper });
    expect(axios.get).not.toHaveBeenCalled();

    act(() => useAuthStore.setState({ isAuthInitialized: true }));
    await waitFor(() => expect(axios.get).toHaveBeenCalledTimes(1));
  });
});

describe("useBlock", () => {
  const blockKeys = [["user-block-list"], ["posts"]];

  it("성공하면 차단 목록과 게시글 캐시를 무효화한 뒤 onSuccess를 부른다", async () => {
    const onSuccess = jest.fn(() => expect(invalidatedKeys()).toEqual(blockKeys));
    const { result } = renderHook(() => useBlock(7, { onSuccess }), { wrapper });

    await act(() => result.current.mutateAsync());

    expect(axios.post).toHaveBeenCalledWith("/reports/7/block", undefined);
    expect(onSuccess).toHaveBeenCalledTimes(1);
  });

  it("실패하면 캐시를 그대로 두고 onError에 에러를 넘긴다", async () => {
    const error = new Error("fail");
    axios.post.mockRejectedValue(error);
    const onError = jest.fn();
    const { result } = renderHook(() => useBlock(7, { onError }), { wrapper });

    await act(() => expect(result.current.mutateAsync()).rejects.toBe(error));

    expect(onError).toHaveBeenCalledTimes(1);
    expect(onError.mock.calls[0][0]).toBe(error);
    expect(invalidate).not.toHaveBeenCalled();
  });

  it("useDeleteBlockUser도 차단 목록과 게시글 캐시를 무효화한다", async () => {
    const { result } = renderHook(() => useDeleteBlockUser(), { wrapper });

    await act(() => result.current.mutateAsync({ userId: 7 }));

    expect(axios.delete).toHaveBeenCalledWith("reports/7/block", undefined);
    expect(invalidatedKeys()).toEqual(blockKeys);
  });
});

describe("useReport", () => {
  // 내 신고 목록의 무효화 키는 조회 훅의 키와 달라 고칠 예정이므로 기대값으로 고정하지 않는다.
  it("성공하면 invalidateKeys를 모두 무효화한 뒤 onSuccess를 부른다", async () => {
    const invalidateKeys = [["chatRoom", 3], ["posts"], ["user-block-list"]];
    let countAtSuccess = 0;
    const onSuccess = jest.fn(() => {
      countAtSuccess = invalidate.mock.calls.length;
      expect(invalidatedKeys()).toEqual(expect.arrayContaining(invalidateKeys));
    });
    const { result } = renderHook(() => useReport({ invalidateKeys }, { onSuccess }), { wrapper });

    await act(() => result.current.mutateAsync(reportRequest));

    expect(axios.post).toHaveBeenCalledWith("/reports", reportRequest);
    expect(onSuccess).toHaveBeenCalledTimes(1);
    expect(invalidate).toHaveBeenCalledTimes(countAtSuccess);
  });

  it("인자 없이도 쓸 수 있다", async () => {
    const { result } = renderHook(() => useReport(), { wrapper });

    await act(() => result.current.mutateAsync(reportRequest));

    expect(axios.post).toHaveBeenCalledTimes(1);
  });

  it("실패하면 캐시를 그대로 두고 onError에 에러와 요청 값을 넘긴다", async () => {
    const error = new Error("fail");
    axios.post.mockRejectedValue(error);
    const onError = jest.fn();
    const { result } = renderHook(() => useReport({ invalidateKeys: [["posts"]] }, { onError }), {
      wrapper,
    });

    await act(() => expect(result.current.mutateAsync(reportRequest)).rejects.toBe(error));

    expect(onError).toHaveBeenCalledTimes(1);
    expect(onError.mock.calls[0].slice(0, 2)).toEqual([error, reportRequest]);
    expect(invalidate).not.toHaveBeenCalled();
  });
});
