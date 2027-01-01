import type { ReactNode } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { act, renderHook, waitFor } from "@testing-library/react";
import { useAgreeStore } from "../../../store/useAgreeStore/useAgreeStore";
import { useAuthStore } from "../../../store/useAuthStore/useAuthStore";
import useAxios from "../../_base/axios/useAxios";
import { useDeleteAccount } from "./useDeleteAccount";
import { useGetPreferredLanguage } from "./useGetPreferredLanguage";
import { useGetUserActivity } from "./useGetUserActivity";
import { useGetUserComments } from "./useGetUserComments";
import { useGetUserMeFavoritePlaces } from "./useGetUserMeFavoritePlaces";
import { useGetUserMeFavorites } from "./useGetUserMeFavorites";
import { useGetUserProfileById } from "./useGetUserProfileById";
import { useGetUsersMe } from "./useGetUsersMe";
import { useGetUsersMePosts } from "./useGetUsersMePosts";
import { useGetUsersMeTemperature } from "./useGetUsersMeTemperature";
import { usePatchKakaoTerms } from "./usePatchKakaoTerms";
import { usePatchPreferredLanguage } from "./usePatchPreferredLanguage";
import { usePatchProfile } from "./usePatchProfile";
import { usePostChangePassword } from "./usePostChangePassword";
import { usePostVerifyPassword } from "./usePostVerifyPassword";

jest.mock("../../_base/axios/useAxios", () => ({ __esModule: true, default: jest.fn() }));

const axios = { get: jest.fn(), post: jest.fn(), patch: jest.fn(), delete: jest.fn() };
const reply = (result: unknown) => ({ data: { isSuccess: true, result } });

let queryClient: QueryClient;
const wrapper = ({ children }: { children: ReactNode }) => (
  <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
);

const requestedUrl = (call = 0) => {
  const [path, query] = axios.get.mock.calls[call][0].split("?");
  return { path, params: Object.fromEntries(new URLSearchParams(query)) };
};

beforeEach(() => {
  jest.resetAllMocks();
  jest.mocked(useAxios).mockReturnValue(axios as never);
  queryClient = new QueryClient();
  useAuthStore.getState().setStatus("authenticated");
});

afterEach(() => queryClient.clear());

const period = { startDate: "2026-01-01", endDate: "2026-01-31" };

describe("목록 조회", () => {
  it.each([
    [
      "useGetUserActivity",
      () => useGetUserActivity({ type: "POST", ...period, keyword: "지갑" }),
      ["/users/me/activities", "POST", "2026-01-01", "2026-01-31", "지갑"],
      { type: "POST", ...period, keyword: "지갑", size: "10" },
      "activities",
    ],
    [
      "useGetUserComments",
      () => useGetUserComments({ ...period, keyword: "지갑" }),
      ["/users/me/comments", "2026-01-01", "2026-01-31", "LATEST", "지갑"],
      { ...period, keyword: "지갑", sort: "LATEST", size: "10" },
      "comments",
    ],
    [
      "useGetUsersMePosts",
      () => useGetUsersMePosts({ postType: "LOST", ...period }),
      [
        "/users/me/posts",
        "LOST",
        undefined,
        undefined,
        "LATEST",
        "2026-01-01",
        "2026-01-31",
        undefined,
        10,
      ],
      { postType: "LOST", ...period, size: "10" },
      "postList",
    ],
    [
      "useGetUserMeFavorites",
      () => useGetUserMeFavorites({ postType: "FOUND" }),
      ["/users/me/favorites", undefined, "FOUND", undefined, "LATEST", undefined, 10],
      { address: "", postType: "FOUND", size: "10" },
      "postList",
    ],
  ] as const)(
    "%s는 조건을 보내고 커서로 다음 페이지를 이어 붙인다",
    async (_, useHook, queryKey, params, listKey) => {
      axios.get
        .mockResolvedValueOnce(reply({ [listKey]: ["첫째"], nextCursor: 7 }))
        .mockResolvedValueOnce(reply({ [listKey]: ["둘째"], nextCursor: null }));
      const { result } = renderHook(() => useHook(), { wrapper });
      await waitFor(() => expect(result.current.hasNextPage).toBe(true));

      await act(async () => {
        await result.current.fetchNextPage();
      });
      await waitFor(() => expect(result.current.data).toEqual(["첫째", "둘째"]));

      expect(useAxios).toHaveBeenCalledWith("auth");
      expect(queryClient.getQueryCache().find({ queryKey: [...queryKey] })).toBeDefined();
      expect(requestedUrl()).toEqual({
        path: queryKey[0],
        params: expect.objectContaining(params),
      });
      expect(requestedUrl(1).params.cursor).toBe("7");
      expect(result.current.hasNextPage).toBe(false);
    }
  );

  it("기간은 시작일과 종료일이 모두 있을 때만 보낸다", async () => {
    axios.get.mockResolvedValue(reply({ comments: [], nextCursor: null }));
    renderHook(() => useGetUserComments({ startDate: "2026-01-01" }), { wrapper });
    await waitFor(() => expect(axios.get).toHaveBeenCalled());

    expect(requestedUrl().params).toEqual({ sort: "LATEST", size: "10" });
  });

  it("찜한 장소는 lastFavoriteUpdatedAt으로 다음 페이지를 조회하고 첫 페이지의 개수를 쓴다", async () => {
    axios.get
      .mockResolvedValueOnce(
        reply({ places: [1], hasNext: true, nextFavoriteUpdatedAt: "cursor-1", totalCount: 2 })
      )
      .mockResolvedValueOnce(
        reply({ places: [2], hasNext: false, nextFavoriteUpdatedAt: "cursor-2" })
      );
    const { result } = renderHook(() => useGetUserMeFavoritePlaces("CAFE"), { wrapper });
    await waitFor(() => expect(result.current.hasNextPage).toBe(true));

    await act(async () => {
      await result.current.fetchNextPage();
    });
    await waitFor(() => expect(result.current.data).toEqual({ places: [1, 2], totalCount: 2 }));

    expect(queryClient.getQueryData(["favorite-places", "CAFE", 20])).toBeDefined();
    expect(requestedUrl(1)).toEqual({
      path: "/users/me/favorite-places",
      params: { size: "20", type: "CAFE", lastFavoriteUpdatedAt: "cursor-1" },
    });
    expect(result.current.hasNextPage).toBe(false);
  });

  it.each([
    ["useGetUserActivity", () => useGetUserActivity({})],
    ["useGetUserComments", () => useGetUserComments({})],
    ["useGetUsersMePosts", () => useGetUsersMePosts({})],
    ["useGetUserMeFavorites", () => useGetUserMeFavorites({})],
    ["useGetUserMeFavoritePlaces", () => useGetUserMeFavoritePlaces()],
  ] as const)("%s는 로그인 상태를 확인하기 전에는 요청하지 않는다", (_, useHook) => {
    useAuthStore.getState().setStatus("checking");

    renderHook(() => useHook(), { wrapper });

    expect(axios.get).not.toHaveBeenCalled();
  });
});

describe("useGetUserProfileById", () => {
  it.each([
    ["POSTS", "posts"],
    ["COMMENTS", "comments"],
    ["FAVORITES", "favorites"],
    ["REVIEWS", "reviews"],
  ] as const)("%s 탭의 목록과 프로필을 public으로 조회한다", async (type, listKey) => {
    const profile = { userId: 3, nickname: "테스트", profileImg: "" };
    const lists = { posts: ["posts"], comments: ["comments"], favorites: ["favorites"] };
    axios.get.mockResolvedValue(
      reply({ ...profile, ...lists, reviews: ["reviews"], hasNext: false, nextCursor: 9 })
    );
    const { result } = renderHook(() => useGetUserProfileById("3", type), { wrapper });
    await waitFor(() => expect(result.current.isSuccess).toBe(true));

    expect(useAxios).toHaveBeenCalledWith("public");
    expect(requestedUrl()).toEqual({ path: "/users/3/page", params: { type, size: "10" } });
    expect(queryClient.getQueryData(["user-data", "3", type, 10])).toBeDefined();
    expect(result.current.data).toEqual({ profile, list: [listKey] });
    expect(result.current.hasNextPage).toBe(false);
  });

  it("사용자 번호가 없으면 요청하지 않는다", () => {
    renderHook(() => useGetUserProfileById(undefined, "POSTS"), { wrapper });

    expect(axios.get).not.toHaveBeenCalled();
  });
});

describe("내 정보 조회", () => {
  it.each([
    ["authenticated", false, true],
    ["checking", true, true],
    ["checking", false, false],
    ["anonymous", true, false],
    ["unavailable", true, false],
  ] as const)(
    "상태가 %s이고 hasToken이 %s이면 요청 여부는 %s이다",
    (status, hasToken, expected) => {
      useAuthStore.getState().setStatus(status);
      axios.get.mockResolvedValue(reply({}));

      renderHook(() => useGetUsersMe(hasToken), { wrapper });

      expect(axios.get).toHaveBeenCalledTimes(expected ? 1 : 0);
    }
  );

  it("내 정보는 users-me 키에 저장하고 실패해도 다시 요청하지 않는다", async () => {
    axios.get.mockRejectedValue(new Error("실패"));
    const { result } = renderHook(() => useGetUsersMe(), { wrapper });
    await waitFor(() => expect(result.current.isError).toBe(true));

    expect(axios.get).toHaveBeenCalledTimes(1);
    expect(requestedUrl().path).toBe("/users/me");
    expect(queryClient.getQueryState(["users-me"])?.status).toBe("error");
  });

  it("온도는 토큰이 있을 때만 조회한다", async () => {
    axios.get.mockResolvedValue(reply({ temperature: 36.5, calculatedAt: null }));
    renderHook(() => useGetUsersMeTemperature(false), { wrapper });
    expect(axios.get).not.toHaveBeenCalled();

    renderHook(() => useGetUsersMeTemperature(), { wrapper });
    await waitFor(() => expect(queryClient.getQueryData(["users-me-temperature"])).toBeDefined());

    expect(requestedUrl().path).toBe("/users/me/temperature");
  });
});

describe("선호 언어", () => {
  it("한 번 조회한 값을 계속 쓰고, 저장하면 응답으로 바꾼다", async () => {
    axios.get.mockResolvedValue(reply({ preferredLanguage: "KO" }));
    axios.patch.mockResolvedValue(reply({ preferredLanguage: "EN" }));
    const { result } = renderHook(
      () => ({ query: useGetPreferredLanguage(), patch: usePatchPreferredLanguage() }),
      { wrapper }
    );
    await waitFor(() => expect(result.current.query.isSuccess).toBe(true));
    expect(
      queryClient.getQueryCache().find({ queryKey: ["preferred-language"] })?.options
    ).toMatchObject({ staleTime: Infinity, gcTime: Infinity });

    await act(async () => {
      await result.current.patch.mutateAsync({ preferredLanguage: "EN" });
    });

    await waitFor(() => expect(result.current.query.data?.result.preferredLanguage).toBe("EN"));
    expect(axios.patch).toHaveBeenCalledWith("/users/me/preferred-language", {
      preferredLanguage: "EN",
    });
    expect(axios.get).toHaveBeenCalledTimes(1);
  });

  it("enabled가 false이면 조회하지 않는다", () => {
    renderHook(() => useGetPreferredLanguage(false), { wrapper });

    expect(axios.get).not.toHaveBeenCalled();
  });
});

describe("계정 변경", () => {
  const passwords = { newPassword: "fake-password", newPasswordConfirm: "fake-password" };

  it.each([
    [
      "usePostVerifyPassword",
      usePostVerifyPassword,
      "post",
      "/users/me/password/verify",
      { currentPassword: "fake-password" },
    ],
    ["usePostChangePassword", usePostChangePassword, "patch", "/users/me/password", passwords],
  ] as const)("%s의 요청을 정해진 주소로 보낸다", async (_, useHook, method, url, body) => {
    axios[method].mockResolvedValue(reply("ok"));
    const { result } = renderHook(() => useHook(), { wrapper });

    await act(async () => {
      await (result.current.mutateAsync as (variables: unknown) => Promise<unknown>)(body);
    });

    expect(useAxios).toHaveBeenCalledWith("auth");
    expect(axios[method]).toHaveBeenCalledWith(url, body);
  });

  it("탈퇴 사유를 DELETE 본문으로 보낸다", async () => {
    axios.delete.mockResolvedValue(reply(null));
    const { result } = renderHook(() => useDeleteAccount(), { wrapper });

    await act(async () => {
      await result.current.mutateAsync({ reasons: ["NOT_USING"] });
    });

    expect(axios.delete).toHaveBeenCalledWith("/users/me", { data: { reasons: ["NOT_USING"] } });
  });

  it("프로필을 수정하면 내 정보 캐시를 바꾼 뒤 성공 콜백을 부른다", async () => {
    const response = reply({ userId: 1, nickname: "새이름" });
    axios.patch.mockResolvedValue(response);
    const onSuccess = jest.fn(() => queryClient.getQueryData(["users-me"]));
    const { result } = renderHook(() => usePatchProfile({ onSuccess }), { wrapper });
    const formData = new FormData();

    await act(async () => {
      await result.current.mutateAsync(formData);
    });

    expect(axios.patch).toHaveBeenCalledWith("/users/me", formData);
    expect(onSuccess).toHaveReturnedWith(response.data);
  });

  it("약관 동의를 저장하면 동의 상태를 바꾼 뒤 성공 콜백을 부른다", async () => {
    useAgreeStore.getState().logout();
    axios.patch.mockResolvedValue(reply(undefined));
    const onSuccess = jest.fn(() => useAgreeStore.getState().termsAgreed);
    const { result } = renderHook(() => usePatchKakaoTerms({ onSuccess }), { wrapper });

    await act(async () => {
      await result.current.mutateAsync({ privacyPolicyAgreed: true });
    });

    expect(axios.patch).toHaveBeenCalledWith("/users/me/terms", { privacyPolicyAgreed: true });
    expect(onSuccess).toHaveReturnedWith(true);
  });

  it.each([
    ["usePatchProfile", usePatchProfile, new FormData()],
    ["usePatchKakaoTerms", usePatchKakaoTerms, { privacyPolicyAgreed: true }],
    ["usePostChangePassword", usePostChangePassword, passwords],
  ] as const)("%s가 실패하면 onError만 부르고 상태를 바꾸지 않는다", async (_, useHook, body) => {
    useAgreeStore.getState().logout();
    const error = new Error("실패");
    axios.patch.mockRejectedValue(error);
    const options = { onSuccess: jest.fn(), onError: jest.fn() };
    const { result } = renderHook(() => useHook(options as never), { wrapper });

    await act(async () => {
      await (result.current.mutateAsync as (variables: unknown) => Promise<unknown>)(body).catch(
        () => {}
      );
    });

    expect(options.onError.mock.calls[0][0]).toBe(error);
    expect(options.onSuccess).not.toHaveBeenCalled();
    expect(queryClient.getQueryData(["users-me"])).toBeUndefined();
    expect(useAgreeStore.getState().termsAgreed).toBe(false);
  });
});
