export { hasValidToken } from "./hasValidToken/hasValidToken";

// 인증 Route Handler입니다. 앱의 라우트 파일은 HTTP 메서드 이름으로 다시 내보냅니다.
// 예: src/app/api/auth/access-token/route.ts
//   export { accessTokenRouteGET as GET } from "@finditem/core/next";
export { GET as accessTokenRouteGET } from "./accessTokenRoute/accessTokenRoute";
export { DELETE as sessionRouteDELETE } from "./sessionRoute/sessionRoute";

// 외부 API 프록시 Route Handler입니다. core는 환경 변수를 읽지 않으므로 앱의 라우트 파일이 API 키를 넘깁니다.
// 예: src/app/api/vworld/route.ts
//   export const GET = (request: NextRequest) => vworldRouteGET(request, process.env.VWORLD_API_KEY);
export { GET as publicFoundRouteGET } from "./publicFoundRoute/publicFoundRoute";
export { GET as publicLostRouteGET } from "./publicLostRoute/publicLostRoute";
export { GET as vworldRouteGET } from "./vworldRoute/vworldRoute";
