import type { ReactNode } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { act, renderHook, waitFor } from "@testing-library/react";
import useAxios from "../../_base/axios/useAxios";
import { useNotificationDelete } from "./useNotificationDelete";
import { useNotificationDeleteAll } from "./useNotificationDeleteAll";
import { useNotificationRead } from "./useNotificationRead";
import { usePutNotificationSetting } from "./usePutNotificationSetting";

jest.mock("../../_base/axios/useAxios", () => ({ __esModule: true, default: jest.fn() }));

const axios = { put: jest.fn(), delete: jest.fn() };
let queryClient: QueryClient;
let invalidate: jest.SpyInstance;

const wrapper = ({ children }: { children: ReactNode }) => (
  <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
);

const invalidatedKeys = () => invalidate.mock.calls.map(([filters]) => filters.queryKey);

const listKey = ["notificationList"];
const settingKey = ["/notifications/settings"];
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

describe("useNotificationRead", () => {
  const variables = { ids: [1] };

  it("성공하면 알림 목록 캐시를 무효화한 뒤 onSuccess를 부른다", async () => {
    const onSuccess = jest.fn(() => expect(invalidatedKeys()).toEqual([listKey]));
    const { result } = renderHook(() => useNotificationRead({ onSuccess }), { wrapper });

    await act(() => result.current.mutateAsync(variables));

    expect(useAxios).toHaveBeenCalledWith("auth");
    expect(axios.put).toHaveBeenCalledWith("/notifications/read-batch", variables);
    expect(onSuccess).toHaveBeenCalledTimes(1);
  });

  it("실패하면 캐시를 그대로 두고 onError에 에러와 요청 값을 넘긴다", async () => {
    axios.put.mockRejectedValue(error);
    const onError = jest.fn();
    const { result } = renderHook(() => useNotificationRead({ onError }), { wrapper });

    await act(() => expect(result.current.mutateAsync(variables)).rejects.toBe(error));

    expect(onError).toHaveBeenCalledTimes(1);
    expect(onError.mock.calls[0].slice(0, 2)).toEqual([error, variables]);
    expect(invalidate).not.toHaveBeenCalled();
  });
});

describe("usePutNotificationSetting", () => {
  const variables = { chatEnabled: false };

  it("설정을 다시 조회할 때까지 isPending을 유지하고, 끝난 뒤 onSuccess를 부른다", async () => {
    let finishRefetch = () => {};
    invalidate.mockReturnValue(new Promise<void>((resolve) => (finishRefetch = resolve)));
    const onSuccess = jest.fn();
    const { result } = renderHook(() => usePutNotificationSetting({ onSuccess }), { wrapper });

    act(() => result.current.mutate(variables));
    await waitFor(() => expect(invalidatedKeys()).toEqual([settingKey]));
    expect(useAxios).toHaveBeenCalledWith("auth");
    expect(axios.put).toHaveBeenCalledWith("/notifications/settings", variables);
    expect(onSuccess).not.toHaveBeenCalled();
    expect(result.current.isPending).toBe(true);

    await act(async () => finishRefetch());
    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(onSuccess).toHaveBeenCalledTimes(1);
  });

  it("실패하면 캐시를 그대로 두고 onError에 에러와 요청 값을 넘긴다", async () => {
    axios.put.mockRejectedValue(error);
    const onError = jest.fn();
    const { result } = renderHook(() => usePutNotificationSetting({ onError }), { wrapper });

    await act(() => expect(result.current.mutateAsync(variables)).rejects.toBe(error));

    expect(onError).toHaveBeenCalledTimes(1);
    expect(onError.mock.calls[0].slice(0, 2)).toEqual([error, variables]);
    expect(invalidate).not.toHaveBeenCalled();
  });
});

it("useNotificationDelete는 삭제할 알림을 요청 본문으로 보내고 알림 목록 캐시를 무효화한다", async () => {
  const variables = { ids: [1, 2] };
  const { result } = renderHook(() => useNotificationDelete(), { wrapper });

  await act(() => result.current.mutateAsync(variables));

  expect(axios.delete).toHaveBeenCalledWith("/notifications/batch", { data: variables });
  expect(invalidatedKeys()).toEqual([listKey]);
});

it("useNotificationDeleteAll은 전체 삭제를 요청하고 알림 목록 캐시를 무효화한다", async () => {
  const { result } = renderHook(() => useNotificationDeleteAll(), { wrapper });

  await act(() => result.current.mutateAsync({}));

  expect(axios.delete).toHaveBeenCalledWith("/notifications/all", undefined);
  expect(invalidatedKeys()).toEqual([listKey]);
});
