# Changesets

이 폴더의 마크다운 파일은 다음 배포에 들어갈 변경 기록입니다. 코드를 바꾸는 PR에는 `npx changeset`으로 만든 파일을 하나씩 넣습니다. 배포할 변경이 없는 PR(문서, CI 설정 등)은 `npx changeset --empty`로 빈 파일을 넣습니다.

develop에 머지되면 canary 버전이 배포되고, "Version Packages" PR이 쌓인 변경 기록으로 버전을 올립니다. 자세한 흐름은 `docs/development.md`의 "배포 흐름"을 봅니다.
