import type { ReactNode } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { act, renderHook, waitFor } from "@testing-library/react";
import { useAuthStore } from "../../../store/useAuthStore/useAuthStore";
import useAxios from "../../_base/axios/useAxios";
import { useGetDetailPost } from "./useGetDetailPost";
import { useGetMetaData } from "./useGetMetaData";
import { useGetPosts } from "./useGetPosts";
import { useGetPostTranslation } from "./useGetPostTranslation";
import { useGetSearchKeyword } from "./useGetSearchKeyword";
import { useGetSimilar } from "./useGetSimilar";

jest.mock("../../_base/axios/useAxios", () => ({ __esModule: true, default: jest.fn() }));

const get = jest.fn();
let queryClient: QueryClient;

const wrapper = ({ children }: { children: ReactNode }) => (
  <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
);

const page = (ids: number[], nextCursor: string | null) => ({
  data: { result: { postList: ids.map((id) => ({ id })), nextCursor, hasNext: !!nextCursor } },
});

beforeEach(() => {
  queryClient = new QueryClient();
  get.mockReset();
  jest
    .mocked(useAxios)
    .mockReset()
    .mockReturnValue({ get } as never);
  useAuthStore.setState({ isAuthInitialized: true });
});

afterEach(() => queryClient.clear());

describe("게시글 단건 조회 훅", () => {
  it.each([
    [
      "useGetDetailPost",
      () => useGetDetailPost({ id: 7 }),
      "public",
      ["post-detail", 7],
      "/posts/7",
    ],
    [
      "useGetMetaData",
      () => useGetMetaData({ postId: 7 }),
      "public",
      ["postMeta", 7],
      "/posts/7/share",
    ],
    [
      "useGetSimilar",
      () => useGetSimilar({ postId: 7 }),
      "public",
      ["similar", 7],
      "/posts/7/similar",
    ],
    [
      "useGetPostTranslation",
      () => useGetPostTranslation({ postId: 7 }),
      "auth",
      ["post-translation", 7],
      "/posts/7/translate",
    ],
  ])("%s는 정해진 쿼리 키와 URL을 쓴다", async (_name, useHook, apiType, queryKey, url) => {
    const response = { result: { id: 7 } };
    get.mockResolvedValue({ data: response });

    renderHook(() => useHook(), { wrapper });

    await waitFor(() => expect(queryClient.getQueryData(queryKey)).toEqual(response));
    expect(useAxios).toHaveBeenCalledWith(apiType);
    expect(get).toHaveBeenCalledWith(url, expect.anything());
  });

  it("useGetPostTranslation은 enabled가 false이면 요청하지 않는다", () => {
    renderHook(() => useGetPostTranslation({ postId: 7, enabled: false }), { wrapper });

    expect(get).not.toHaveBeenCalled();
  });
});

describe("useGetPosts", () => {
  it("필터를 쿼리 키와 URL에 넣고, 다음 페이지를 커서로 불러와 하나의 목록으로 합친다", async () => {
    get.mockResolvedValueOnce(page([1, 2], "c2")).mockResolvedValueOnce(page([3], null));

    const { result } = renderHook(
      () =>
        useGetPosts({
          address: "seoul",
          postType: "LOST",
          postStatus: "SEARCHING",
          category: "BAG",
          sortType: "OLDEST",
        }),
      { wrapper }
    );

    const url =
      "/posts/search?address=seoul&size=10&postStatus=SEARCHING&sortType=OLDEST&postType=LOST&category=BAG";
    await waitFor(() => expect(result.current.data).toEqual([{ id: 1 }, { id: 2 }]));
    expect(get).toHaveBeenLastCalledWith(url, expect.anything());
    expect(
      queryClient.getQueryData(["posts", "seoul", "LOST", "SEARCHING", "BAG", "OLDEST", 10])
    ).toBeDefined();

    await act(() => result.current.fetchNextPage());

    await waitFor(() => expect(result.current.data).toEqual([{ id: 1 }, { id: 2 }, { id: 3 }]));
    expect(get).toHaveBeenLastCalledWith(`${url}&cursor=c2`, expect.anything());
    expect(result.current.hasNextPage).toBe(false);
  });

  it("인증 초기화가 끝난 뒤에 요청한다", async () => {
    useAuthStore.setState({ isAuthInitialized: false });
    get.mockResolvedValue(page([], null));

    renderHook(() => useGetPosts({}), { wrapper });
    expect(get).not.toHaveBeenCalled();

    act(() => useAuthStore.setState({ isAuthInitialized: true }));
    await waitFor(() => expect(get).toHaveBeenCalledTimes(1));
  });
});

describe("useGetSearchKeyword", () => {
  it("검색어를 쿼리 키와 URL에 넣는다", async () => {
    get.mockResolvedValue(page([1], null));

    const { result } = renderHook(() => useGetSearchKeyword({ keyword: "bag" }), { wrapper });

    await waitFor(() => expect(result.current.data).toEqual([{ id: 1 }]));
    expect(get).toHaveBeenCalledWith(
      "/posts/search/keyword?size=10&keyword=bag",
      expect.anything()
    );
    expect(queryClient.getQueryData(["posts", "bag", 10])).toBeDefined();
  });
});
