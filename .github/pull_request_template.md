# Pull Request

## 관련 이슈

- close #이슈번호
  <!-- 또는 issue #이슈번호 -->

## 연결된 앱 PR

- 없음
  <!-- core와 앱을 함께 고쳤다면 앱 PR 링크를 적습니다. pr:both로 만들면 자동으로 들어갑니다. 이 PR이 먼저 머지되어야 합니다. -->

## 작업 내용

- <!-- 변경된 내용을 간단히 요약해주세요. 어느 서랍(utils, react, store, api, next, mocks)을 바꿨는지 적습니다. -->

## 참고 사항

- <!-- 리뷰어가 알아야 할 맥락이나 주의할 점이 있다면 작성해주세요. FI-FE에서 옮기면서 경로만 바뀐 테스트가 있으면 여기에 적습니다. -->

## 체크리스트

- [ ] `npm run typecheck`, `npm run lint`, `npm test`, `npm run build`, `npm run check:pack` 통과
- [ ] changeset 추가(배포할 변경이 없으면 `npx changeset --empty`)
- [ ] 공개 패키지에 들어가면 안 되는 것(비밀 값, 내부 전용 로직, 실제 개인정보)이 없음
- [ ] 공개 API를 지우거나 바꿨다면 `@deprecated` 표시를 먼저 배포함
- [ ] 불필요한 코드/주석 제거
