import type { ReactNode } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { act, renderHook, waitFor } from "@testing-library/react";
import { AxiosError, AxiosHeaders, type InternalAxiosRequestConfig } from "axios";
import { useAuthStore } from "../../../store/useAuthStore/useAuthStore";
import {
  isSessionTerminal,
  resetClientSession,
  sessionTransport,
  startClientSession,
} from "../../_base/auth/authSession";
import authApi from "../../_base/axios/authApi";
import publicApi from "../../_base/axios/publicApi";
import { configureCore } from "../../config/configureCore";
import { useApiAppleLogin } from "./useApiAppleLogin";
import { useApiCheckCode } from "./useApiCheckCode";
import { useApiCheckNickname } from "./useApiCheckNickname";
import { useApiEmailLogin } from "./useApiEmailLogin";
import { useApiFindPw } from "./useApiFindPw";
import { useApiKakaoLogin } from "./useApiKakaoLogin";
import { useApiLogout } from "./useApiLogout";
import { useApiSendEmail } from "./useApiSendEmail";
import { useApiSignUp } from "./useApiSignUp";
import { useApiSocialLogin } from "./useApiSocialLogin";

const email = "user@example.com";
const password = "fake-password";
const signUpRequest = {
  email,
  password,
  nickname: "테스트",
  privacyPolicyAgreed: true,
  termsOfServiceAgreed: true,
  contentPolicyAgreed: true,
  marketingConsent: false,
};
const socialRequest = { code: "fake-code", environment: "dev" };
const okBody = { isSuccess: true, code: "200", message: "OK", result: null };
const userBody = { ...okBody, result: { userId: 1, nickname: "테스트" } };

const reply = (config: InternalAxiosRequestConfig, data: unknown = okBody, status = 200) => {
  const response = { data, config, status, statusText: "", headers: new AxiosHeaders() };
  if (status >= 400) throw new AxiosError("실패", undefined, config, undefined, response);
  return response;
};

const instances = { auth: authApi, public: publicApi, session: sessionTransport };
const original = Object.entries(instances).map(([, api]) => [api, api.defaults.adapter] as const);
const requests = {
  auth: jest.fn(async (config: InternalAxiosRequestConfig) => reply(config)),
  public: jest.fn(async (config: InternalAxiosRequestConfig) => reply(config)),
  session: jest.fn(async (config: InternalAxiosRequestConfig) => reply(config)),
};

let queryClient: QueryClient;
const wrapper = ({ children }: { children: ReactNode }) => (
  <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
);

beforeEach(async () => {
  configureCore({
    serverBaseURL: "/api",
    isProtectedPath: () => false,
    getSessionExpiredLoginUrl: () => "/login",
    realtimeBaseURL: "https://api.example.com",
    isMocking: false,
  });
  for (const key of ["auth", "public", "session"] as const) {
    requests[key].mockReset().mockImplementation(async (config) => reply(config));
    instances[key].defaults.adapter = requests[key];
  }
  queryClient = new QueryClient();
  await startClientSession();
  useAuthStore.getState().setStatus("anonymous");
});

afterEach(() => queryClient.clear());
afterAll(() => original.forEach(([api, adapter]) => (api.defaults.adapter = adapter)));

it.each([
  ["useApiSendEmail", useApiSendEmail, { email }, "public", "/auth/email/send-code"],
  ["useApiCheckCode", useApiCheckCode, { email, code: "000000" }, "public", "/auth/email/verify"],
  ["useApiFindPw", useApiFindPw, { email }, "public", "/auth/reset/request"],
  ["useApiSignUp", useApiSignUp, signUpRequest, "public", "auth/signup"],
  ["useApiEmailLogin", useApiEmailLogin, { email, password }, "auth", "auth/login"],
  ["useApiKakaoLogin", useApiKakaoLogin, socialRequest, "auth", "/auth/kakao"],
  ["useApiAppleLogin", useApiAppleLogin, socialRequest, "auth", "/auth/apple"],
  ["useApiLogout", useApiLogout, undefined, "auth", "/auth/logout"],
] as const)("%s의 요청을 정해진 주소로 보낸다", async (_, useHook, body, apiType, url) => {
  const { result } = renderHook(() => useHook(), { wrapper });

  await act(async () => {
    await (result.current.mutateAsync as (variables: unknown) => Promise<unknown>)(body);
  });

  const [config] = requests[apiType].mock.calls[0];
  expect(config).toMatchObject({ url, method: "post" });
  expect(config.data && JSON.parse(config.data)).toEqual(body);
  expect(requests[apiType === "auth" ? "public" : "auth"]).not.toHaveBeenCalled();
});

it("세션이 종료된 상태에서도 가입 요청을 보낸다", async () => {
  resetClientSession();
  const { result } = renderHook(() => useApiSignUp(), { wrapper });

  await act(async () => {
    await expect(result.current.mutateAsync(signUpRequest)).resolves.toEqual(okBody);
  });

  expect(requests.public).toHaveBeenCalledTimes(1);
  expect(requests.auth).not.toHaveBeenCalled();
  expect(requests.session).not.toHaveBeenCalled();
  expect(isSessionTerminal()).toBe(true);
});

it("이메일 로그인은 사용자 조회와 로그인 상태 확정을 하지 않는다", async () => {
  const { result } = renderHook(() => useApiEmailLogin(), { wrapper });

  await act(async () => {
    await result.current.mutateAsync({ email, password });
  });

  expect(requests.auth).toHaveBeenCalledTimes(1);
  expect(useAuthStore.getState().status).toBe("anonymous");
});

describe("useApiCheckNickname", () => {
  it("닉네임이 비어 있으면 요청하지 않는다", () => {
    const { result } = renderHook(() => useApiCheckNickname(""), { wrapper });

    expect(result.current.fetchStatus).toBe("idle");
    expect(requests.public).not.toHaveBeenCalled();
  });

  it("public으로 조회하고 정해진 쿼리 키에 저장한다", async () => {
    const { result } = renderHook(() => useApiCheckNickname("tester"), { wrapper });
    await waitFor(() => expect(result.current.isSuccess).toBe(true));

    expect(requests.public.mock.calls[0][0]).toMatchObject({
      url: "/auth/check-nickname?nickname=tester",
      method: "get",
    });
    expect(queryClient.getQueryData(["/auth/check-nickname", "tester"])).toEqual(okBody);
    expect(requests.auth).not.toHaveBeenCalled();
  });

  it("실패해도 다시 요청하지 않고 에러 코드를 전달한다", async () => {
    requests.public.mockImplementation(async (config) =>
      reply(config, { ...okBody, isSuccess: false, code: "NICKNAME_DUPLICATE" }, 500)
    );
    const { result } = renderHook(() => useApiCheckNickname("tester"), { wrapper });
    await waitFor(() => expect(result.current.isError).toBe(true));

    expect(result.current.error?.response?.data.code).toBe("NICKNAME_DUPLICATE");
    expect(requests.public).toHaveBeenCalledTimes(1);
  });
});

describe.each(["kakao", "apple"] as const)("useApiSocialLogin(%s)", (provider) => {
  const login = async (options: Parameters<typeof useApiSocialLogin>[1]) => {
    const { result } = renderHook(() => useApiSocialLogin(provider, options), { wrapper });
    await act(async () => {
      await result.current.mutateAsync(socialRequest).catch(() => {});
    });
    await waitFor(() => expect(result.current.isPending).toBe(false));
    return result.current;
  };

  it("사용자 캐시와 인증 상태를 확정한 뒤에 성공 콜백을 부른다", async () => {
    requests.auth.mockImplementation(async (config) =>
      reply(config, config.url === "/users/me" ? userBody : okBody)
    );
    const onSuccess = jest.fn(() => ({
      user: queryClient.getQueryData(["users-me"]),
      status: useAuthStore.getState().status,
    }));

    const result = await login({ onSuccess });

    expect(onSuccess).toHaveReturnedWith({ user: userBody, status: "authenticated" });
    expect(result.isSuccess).toBe(true);
  });

  it("로그인 완료 처리가 실패하면 mutation도 실패하고 onError를 부른다", async () => {
    requests.auth.mockImplementation(async (config) =>
      reply(config, okBody, config.url === "/users/me" ? 401 : 200)
    );
    requests.session.mockImplementation(async (config) => reply(config, okBody, 401));
    const [onSuccess, onError] = [jest.fn(), jest.fn()];

    const result = await login({ onSuccess, onError });

    expect(result.isError).toBe(true);
    expect(onError).toHaveBeenCalledTimes(1);
    expect(onSuccess).not.toHaveBeenCalled();
    expect(useAuthStore.getState().status).not.toBe("authenticated");
  });
});
