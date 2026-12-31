import { configureCore, type CoreConfig } from "../../config/configureCore";
import { shouldRegisterWebPushServiceWorker } from "./shouldRegisterWebPushServiceWorker";

describe("shouldRegisterWebPushServiceWorker", () => {
  const original: CoreConfig = {
    serverBaseURL: "",
    isProtectedPath: () => false,
    getSessionExpiredLoginUrl: () => "",
    isMocking: false,
  };

  afterEach(() => {
    configureCore(original);
  });

  it("configureCore의 isMocking이 true이면 false다", () => {
    configureCore({ ...original, isMocking: true });
    expect(shouldRegisterWebPushServiceWorker()).toBe(false);
  });

  it("모킹이 아니면 true다", () => {
    configureCore({ ...original, isMocking: false });
    expect(shouldRegisterWebPushServiceWorker()).toBe(true);
  });
});
