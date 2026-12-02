---
name: create-pr
description: 사용자가 FI-FE-CORE에서 PR(풀 리퀘스트) 생성을 요청했을 때 이 스킬을 실행한다. .github/pull_request_template.md 구조에 맞춰 본문을 작성하고, 변경 기록(changeset)과 검사 명령을 확인한 뒤 gh pr create로 올린다. PR 리뷰나 목록 조회 등 생성이 아닌 요청에는 사용하지 않는다.
---

# create-pr (FI-FE-CORE)

## 절차

1. `.github/pull_request_template.md`를 읽어 최신 템플릿 구조를 확인한다(관련 이슈 / 연결된 앱 PR / 작업 내용 / 참고 사항 / 체크리스트).
2. 대상 브랜치의 모든 커밋과 diff(`git log origin/develop..HEAD`, `git diff origin/develop...HEAD`)를 근거로 삼는다. 마지막 커밋만 보지 않는다.
3. 올리기 전에 확인한다.
   - `.changeset/`에 이 브랜치가 추가한 변경 기록이 있는가. 없으면 사용자에게 알리고 `npx changeset`(배포할 변경이 없으면 `npx changeset --empty`)으로 만든다. 종류는 `docs/code-guide.md` 8절을 따른다.
   - `npm run typecheck`, `npm run lint`, `npm test`, `npm run build`, `npm run check:pack`이 통과하는가.
4. 제목은 `브랜치 앞 키워드: 간단한 요약` 형식이다. 브랜치가 `feature/utils-pilot`이면 `feature: utils 서랍에 parseNumber 추가`처럼 `/` 앞부분을 키워드로 쓰고, 콜론 뒤는 명사구로 요약한다.
5. 템플릿 섹션별로 본문을 쓴다.
   - **관련 이슈**: 사용자가 번호를 알려 준 경우에만 채운다. 모르면 템플릿 형식만 남긴다.
   - **연결된 앱 PR**: 앱(FI-FE, FI-FE-PC)과 함께 고친 작업이면 앱 PR 링크를 적고, 이 PR이 먼저 머지되어야 한다고 적는다. 없으면 "없음".
   - **작업 내용**: 어느 서랍을 바꿨는지, 앱에서 무엇을 import하게 되는지 적는다. 표를 쓰면 읽기 쉽다.
   - **참고 사항**: 변경 기록 종류, FI-FE에서 옮긴 코드인지(옮겼다면 원본과 같은지 확인한 방법), 경로만 바뀐 테스트 포함 여부, 머지 후 확인할 것.
   - **체크리스트**: 템플릿 항목을 그대로 둔다. 체크는 사람이 한다.
6. 제목과 본문을 사용자에게 보여 주고 확인을 받은 뒤 실행한다. push와 PR 생성은 원격에 영향을 주므로 사용자 확인 없이 하지 않는다.

```bash
gh pr create -R finditem/FI-FE-CORE --base develop --head <브랜치> --title "<제목>" --body-file <본문 파일>
```

- 작업자 본인 계정으로 올린다. `gh auth status`로 활성 계정을 먼저 확인하고, 여러 계정이 있으면 `GH_TOKEN=$(gh auth token -u <계정>) gh pr create ...`로 계정을 지정한다.

## 주의

- 이모티콘 없이 온전한 문장으로, 본문 어미는 "~습니다"체로 통일한다.
- 워크플로 파일(`.github/workflows/`)을 바꾼 브랜치를 push하려면 토큰에 `workflow` 권한이 있어야 한다. 거절되면 사용자에게 `gh auth refresh -h github.com -s workflow`를 요청한다.
- core PR은 김준열만 머지할 수 있다. 머지는 사용자에게 맡긴다.
