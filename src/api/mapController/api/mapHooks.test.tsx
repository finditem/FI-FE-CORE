import type { ReactNode } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { act, renderHook, waitFor } from "@testing-library/react";
import useAxios from "../../_base/axios/useAxios";
import { useGetMarker } from "./useGetMarker";
import { useMapPostSummary } from "./useMapPostSummary";
import { useNearbyPostMarkers } from "./useNearbyPostMarkers";
import { useNearbyPosts } from "./useNearbyPosts";
import { usePlaceFavorite } from "./usePlaceFavorite";
import { usePlaceSummary } from "./usePlaceSummary";
import { useRecentFound } from "./useRecentFound";
import { useSearchLocation } from "./useSearchLocation";
import { useSearchLocationPlaces } from "./useSearchLocationPlaces";

jest.mock("../../_base/axios/useAxios", () => ({ __esModule: true, default: jest.fn() }));

const axios = { get: jest.fn(), post: jest.fn(), delete: jest.fn() };
let queryClient: QueryClient;

const wrapper = ({ children }: { children: ReactNode }) => (
  <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
);

const requestedUrls = () => axios.get.mock.calls.map(([url]) => url);

// 네이버 줌 15는 서버 레벨 5이다.
const view = { latLng: { lat: 37.5, lng: 127 }, mapZoom: 15 };
const filter = {
  postType: "LOST",
  postStatus: "SEARCHING",
  category: "WALLET",
  keyword: "test",
} as const;
const filterQuery = "postType=LOST&postStatus=SEARCHING&category=WALLET&keyword=test";

beforeEach(() => {
  queryClient = new QueryClient();
  Object.values(axios).forEach((method) =>
    method.mockReset().mockResolvedValue({ data: { result: {} } })
  );
  jest
    .mocked(useAxios)
    .mockReset()
    .mockReturnValue(axios as never);
});

afterEach(() => queryClient.clear());

describe("요청 주소와 쿼리 키", () => {
  it.each<[string, () => unknown, unknown[], string]>([
    [
      "useGetMarker",
      () => useGetMarker(view),
      ["marker", 37.5, 127, 5],
      "/main/posts/marker?latitude=37.5&longitude=127&level=5",
    ],
    [
      "useRecentFound",
      () => useRecentFound(view),
      ["recent-found", 5, 37.5, 127],
      "/main/posts/recent-found?latitude=37.5&longitude=127&level=5",
    ],
    [
      "useSearchLocationPlaces",
      () => useSearchLocationPlaces("CAFE", view),
      ["search-location-places", "CAFE", 5, 37.5, 127],
      "/main/places/search-location?latitude=37.5&longitude=127&level=5&type=CAFE",
    ],
    [
      "useMapPostSummary",
      () => useMapPostSummary(3, { mapZoom: 15, ...filter }),
      ["map-post-summary", 3, 5, "LOST", "SEARCHING", "WALLET", "test"],
      `/main/posts/3/summary?level=5&size=10&${filterQuery}`,
    ],
    [
      "필터가 없는 useMapPostSummary",
      () => useMapPostSummary(3, { mapZoom: 15 }),
      ["map-post-summary", 3, 5, "all", "", "", ""],
      "/main/posts/3/summary?level=5&size=10",
    ],
    [
      "useSearchLocation",
      () => useSearchLocation({ latitude: 37.5, longitude: 127, mapZoom: 15, ...filter }),
      ["search-location-posts", 37.5, 127, 5, "LOST", "SEARCHING", "WALLET", "test"],
      `/main/posts/search-location?latitude=37.5&longitude=127&level=5&size=10&${filterQuery}`,
    ],
    ["usePlaceSummary", () => usePlaceSummary(1), ["place-summary", 1], "/main/places/1/summary"],
    [
      "useNearbyPosts",
      () => useNearbyPosts(1, { postType: "LOST", category: "WALLET" }),
      ["nearby-posts", 1, "LOST", "WALLET"],
      "/main/places/1/nearby-posts?postType=LOST&category=WALLET",
    ],
    [
      "useNearbyPostMarkers",
      () => useNearbyPostMarkers(1, { postType: "LOST", category: "WALLET" }),
      ["nearby-post-markers", 1, "LOST", "WALLET"],
      "/main/places/1/nearby-post-markers?postType=LOST&category=WALLET",
    ],
    [
      "필터가 없는 useNearbyPostMarkers",
      () => useNearbyPostMarkers(1, {}),
      ["nearby-post-markers", 1, "", ""],
      "/main/places/1/nearby-post-markers",
    ],
  ])("%s", async (_name, useHook, queryKey, url) => {
    renderHook(() => useHook(), { wrapper });

    await waitFor(() => expect(queryClient.getQueryData(queryKey)).toBeDefined());
    expect(useAxios).toHaveBeenCalledWith("public");
    expect(requestedUrls()).toEqual([url]);
  });
});

it.each<[string, () => unknown]>([
  ["너무 축소한 useGetMarker", () => useGetMarker({ ...view, mapZoom: 11 })],
  ["너무 축소한 useRecentFound", () => useRecentFound({ ...view, mapZoom: 11 })],
  ["장소 종류가 없는 useSearchLocationPlaces", () => useSearchLocationPlaces(null, view)],
  ["게시글 번호가 0인 useMapPostSummary", () => useMapPostSummary(0, { mapZoom: 15 })],
  [
    "좌표가 숫자가 아닌 useSearchLocation",
    () => useSearchLocation({ latitude: NaN, longitude: 127, mapZoom: 15 }),
  ],
  ["장소 번호가 없는 usePlaceSummary", () => usePlaceSummary(null)],
  ["장소 번호가 없는 useNearbyPosts", () => useNearbyPosts(null, {})],
  ["장소 번호가 없는 useNearbyPostMarkers", () => useNearbyPostMarkers(null, {})],
])("%s은 요청하지 않는다", (_name, useHook) => {
  renderHook(() => useHook(), { wrapper });

  expect(axios.get).not.toHaveBeenCalled();
});

describe.each<[string, (latLng: { lat: number; lng: number }) => unknown]>([
  ["useRecentFound", (latLng) => useRecentFound({ latLng, mapZoom: 15 })],
  ["useSearchLocationPlaces", (latLng) => useSearchLocationPlaces("CAFE", { latLng, mapZoom: 15 })],
])("%s", (_name, useHook) => {
  beforeEach(() => jest.useFakeTimers());
  afterEach(() => jest.useRealTimers());

  it("중심이 계속 바뀌면 0.5초 멈춘 뒤 마지막 좌표로 한 번만 조회한다", async () => {
    const advance = (ms: number) => act(() => jest.advanceTimersByTimeAsync(ms));
    const { rerender } = renderHook(useHook, { wrapper, initialProps: view.latLng });
    await advance(500);
    expect(axios.get).toHaveBeenCalledTimes(1);

    rerender({ lat: 37.6, lng: 127 });
    await advance(400);
    rerender({ lat: 37.7, lng: 127 });
    await advance(499);
    expect(axios.get).toHaveBeenCalledTimes(1);

    await advance(1);
    expect(axios.get).toHaveBeenCalledTimes(2);
    expect(requestedUrls()[1]).toContain("latitude=37.7&longitude=127&level=5");
  });
});

it.each<
  [string, () => { data?: unknown[]; fetchNextPage: () => Promise<unknown> }, string, unknown]
>([
  ["useMapPostSummary", () => useMapPostSummary(3, { mapZoom: 15 }), "postId", { postId: 2 }],
  [
    "useSearchLocation",
    () => useSearchLocation({ latitude: 37.5, longitude: 127, mapZoom: 15 }),
    "postId",
    { postId: 2 },
  ],
  ["useNearbyPosts", () => useNearbyPosts(1, {}), "id", { id: 2 }],
])(
  "%s는 마지막 거리와 게시글 번호로 다음 페이지를 이어 붙인다",
  async (_name, useHook, idKey, last) => {
    const page = (postId: number, hasNext: boolean) => ({
      data: { result: { posts: [{ postId }], hasNext, nextDistance: 1.5, nextPostId: postId } },
    });
    axios.get.mockResolvedValueOnce(page(1, true)).mockResolvedValueOnce(page(2, false));
    const { result } = renderHook(() => useHook(), { wrapper });
    await waitFor(() => expect(result.current.data).toEqual([{ [idKey]: 1 }]));

    await act(() => result.current.fetchNextPage());

    await waitFor(() => expect(result.current.data).toEqual([{ [idKey]: 1 }, last]));
    expect(requestedUrls()[1]).toContain("lastDistance=1.5&lastPostId=1");
  }
);

describe("usePlaceFavorite", () => {
  const error = new Error("fail");
  const summaryKey = ["place-summary", 1];
  const listKeys = [
    ["search-location-places", "CAFE"],
    ["neighborhood-places", "ALL"],
  ];
  const cachedFavorites = () => [
    queryClient.getQueryData<{ result: { isFavorite: boolean } }>(summaryKey)?.result.isFavorite,
    ...listKeys.map(
      (key) =>
        queryClient.getQueryData<{ result: { places: { isFavorite: boolean }[] } }>(key)?.result
          .places[0].isFavorite
    ),
  ];
  const seed = (isFavorite: boolean) => {
    queryClient.setQueryData(summaryKey, { result: { placeId: 1, isFavorite } });
    listKeys.forEach((key) =>
      queryClient.setQueryData(key, { result: { places: [{ placeId: 1, isFavorite }] } })
    );
  };

  it.each([
    ["추가", "post", false],
    ["취소", "delete", true],
  ] as const)(
    "%s는 응답 전에 세 캐시를 바꾸고, 성공하면 onSuccess를 부른 뒤 무효화한다",
    async (_name, method, isFavorite) => {
      seed(isFavorite);
      const invalidate = jest.spyOn(queryClient, "invalidateQueries");
      let respond = (_response: object) => {};
      axios[method].mockReturnValue(new Promise((resolve) => (respond = resolve)));
      const onSuccess = jest.fn(() => expect(invalidate).not.toHaveBeenCalled());
      const { result } = renderHook(() => usePlaceFavorite(1, { onSuccess }), { wrapper });

      act(() => result.current.toggleFavorite(isFavorite));
      await waitFor(() => expect(axios[method]).toHaveBeenCalledTimes(1));
      expect(useAxios).toHaveBeenCalledWith("auth");
      expect(axios[method].mock.calls[0][0]).toBe("/places/1/favorites");
      expect(cachedFavorites()).toEqual([!isFavorite, !isFavorite, !isFavorite]);
      expect(onSuccess).not.toHaveBeenCalled();

      await act(async () => respond({ data: {} }));
      await waitFor(() => expect(result.current.isPending).toBe(false));
      expect(onSuccess).toHaveBeenCalledTimes(1);
      expect(onSuccess).toHaveBeenCalledWith(!isFavorite);
      expect(invalidate.mock.calls.map(([filters]) => filters?.queryKey)).toEqual([
        summaryKey,
        undefined,
        ["favorite-places"],
      ]);
      listKeys.forEach((key) => expect(queryClient.getQueryState(key)?.isInvalidated).toBe(true));
    }
  );

  it("실패하면 세 캐시를 되돌린 뒤 onError에 에러와 바꾸려던 상태를 넘긴다", async () => {
    seed(false);
    axios.post.mockRejectedValue(error);
    const favoritesOnError: unknown[] = [];
    const onError = jest.fn(() => {
      favoritesOnError.push(cachedFavorites());
    });
    const { result } = renderHook(() => usePlaceFavorite(1, { onError }), { wrapper });

    act(() => result.current.toggleFavorite(false));

    await waitFor(() => expect(onError).toHaveBeenCalledTimes(1));
    expect(onError).toHaveBeenCalledWith(error, true);
    expect(favoritesOnError).toEqual([[false, false, false]]);
  });
});
