# Native Skill 설치 및 검증 (N01–N06)

조사일: 2026-12-01 KST. 아래는 공식 문서 기반 절차이며 실제 설치 및 행동 검증은 NOT_RUN. 기존 MCP 원본은 유지한다.

## Host별 지원

| Host | 사용자 / 프로젝트 | 발견 및 호출 | 충돌 |
| --- | --- | --- | --- |
| Codex CLI | ~/.agents/skills / .agents/skills (CWD부터 repo root) | /skills, $name, 자율 선택 | 동명 항목 모두 노출 가능 |
| Claude Code | ~/.claude/skills / .claude/skills | /name, 자율 선택 | enterprise > personal > project; nested/플러그인 별도 |
| Pi | ~/.agents/skills / .agents/skills; Pi 자체 경로 및 package도 지원 | /skill:name, 자율 선택 | 최초 발견 항목, 경고 |
| ChatGPT Desktop/Codex | Skills 사이드바, 로컬 Codex 프로젝트/사용자 Skill 및 공식 installer | UI에서 Skill 선택, 자율 선택 | UI에서 실제 출처 확인; CLI 결과 재사용 금지 |
| Claude Desktop Chat/Cowork | 계정 Customize > Skills ZIP; 조직 정책 적용 | 명시 요청 또는 자율 선택 | 계정 및 조직 제공 목록 확인 |
| Claude Code Desktop | 로컬 Code 세션과 cloud/Cowork 구분 | 해당 세션 Skill 목록 확인 | 로컬 경로의 cloud 동기화 가정 금지 |

공식 근거:
- [OpenAI Build skills](https://learn.chatgpt.com/docs/build-skills): standalone Skill, desktop UI, 로컬 경로, symlink, 중복, 명시/자율 선택.
- [Claude Code Skills](https://code.claude.com/docs/en/skills): 범위, symlink, 우선순위, 동기화, 제거.
- [Pi Skills](https://github.com/earendil-works/pi/blob/main/packages/coding-agent/docs/skills.md): 공통 경로, 상대 참조, 충돌, reload.
- [Pi packages](https://github.com/earendil-works/pi/blob/main/packages/coding-agent/docs/packages.md): git ref pin, local scope, list/remove/update.
- [Claude account skills](https://support.claude.com/en/articles/12512180-use-skills-in-claude): ZIP, 다운로드, 제거, CLI 계정 동기화(2.1.273+, API key/cloud provider 제외).
- [Claude ZIP structure](https://support.claude.com/en/articles/12512198-how-to-create-custom-skills).

## 설치: 공식 발견 경로 + Git

macOS/POSIX 예시. 사용자 또는 프로젝트 중 한 범위만 선택한다. Codex와 Pi는 공통 .agents 경로를 사용하므로 두 번 설치하지 않는다. Claude Code는 별도 경로를 사용한다. 특정 Host 버전의 공식 지원 및 권한을 먼저 확인한다. 아래 명령은 사용자가 직접 실행한다.

승인된 전체 SHA를 지정하고 기존 작업 checkout과 분리된 checkout을 준비한다. 최초 설치 예시:

```sh
REV='<approved full commit SHA>'
SRC="$HOME/.local/share/my-skills"
git clone https://github.com/SEONGMINY/my-skills.git "$SRC"
git -C "$SRC" checkout --detach "$REV"
git -C "$SRC" rev-parse HEAD
git -C "$SRC" status --porcelain
(cd "$SRC" && node scripts/check-skills.mjs)
```

clone 대상이 이미 있다면 중단하고 기존 checkout의 remote, HEAD, dirty 상태를 조사한다. 승인 SHA와 일치하고 dirty 상태가 없으며 정적 검사 통과 시에만 다음 단계로 간다.

Codex/Claude Code는 공식 symlink 지원을 이용할 수 있다. Pi는 공통 경로의 실제 디렉터리 복사를 기본으로 하고 symlink 발견은 별도 검증한다. 아래 예시는 한 Skill을 복사하며 네 대상(product-understanding, documentation-review, domain-storytelling, development-workflow)에 필요할 때 반복한다.

```sh
NAME=development-workflow
DEST="$HOME/.agents/skills" # Claude Code: "$HOME/.claude/skills"
# 프로젝트 범위라면 프로젝트 root에서 DEST="$PWD/.agents/skills" 또는 "$PWD/.claude/skills"
mkdir -p "$DEST"
if [ -e "$DEST/$NAME" ] || [ -L "$DEST/$NAME" ]; then
  echo 'Existing installation: stop and inspect' >&2
else
  cp -R "$SRC/skills/$NAME" "$DEST/$NAME"
fi
diff -r "$SRC/skills/$NAME" "$DEST/$NAME"
```

복사 대신 Codex/Claude Code에서 검토된 기존 checkout의 Skill 전체 디렉터리에 ln -s를 사용할 수 있다. 동일 checkout을 바라보는 모든 링크의 영향 범위를 기록한다. 프로젝트 공유는 실제 폴더를 Git에 기록하고 팀의 승인 절차를 따른다. 개인 절대경로 symlink를 팀 저장소에 커밋하지 않는다.

Pi package는 공식 git ref pin 및 --local을 지원하지만 이 저장소의 package 호환성과 실제 설치가 검증되지 않아 기본 경로는 파일 기반으로 유지한다. package를 선택할 경우 pi list 및 실제 checkout HEAD 확인, pin 변경 시 기존 선언 제거 후 새 pin 등록, pi remove를 사용한다. 다른 설치 경로와 중복하지 않는다.

Desktop: ChatGPT Desktop Skills 사이드바에서 실제 발견과 선택을 확인한다. 로컬 Codex Skill 설치와 별개인 cloud 세션에 자동 전달된다고 가정하지 않는다. Claude Chat/Cowork는 승인 checkout의 각 Skill 폴더를 통째로 ZIP으로 만들어 Customize > Skills에서 업로드한다. 예: (cd "$SRC/skills" && zip -r /tmp/my-skills-development-workflow.zip development-workflow) (기존 ZIP이 없는 경로만 사용). 코드 실행 및 조직 권한 확인. Claude Code 계정 동기화를 사용하면 로컬 복사본과 중복 여부를 확인한다. 로컬 synced 경로는 직접 편집하지 않는다.

## Revision, 업데이트, 제거 및 복구

Host가 Git SHA를 일관되게 노출하지 않으므로 별도 런타임 대신 Git과 평가 기록을 사용한다. 설치마다 Host/범위/실제 경로/원본 전체 SHA/날짜/검증 결과를 기록한다. 복사본은 해당 SHA의 깨끗한 checkout과 전체 파일 비교(diff -r), 링크는 실제 target 및 git HEAD와 dirty 상태 확인, ZIP은 다운로드 가능한 실제 설치본을 풀어 비교한다. ZIP 다운로드/실제 경로 확인 불가 시 설치 Revision은 미확인으로 남긴다. 기록한 SHA만으로 실제 설치본 검증을 대체하지 않는다.

업데이트 전 기존 승인 SHA와 현재 설치본 전체를 비교한다. 수정, 추가, 누락, dangling link 또는 원본 불명 시 중단하고 사용자의 수정 사항을 보존한다. 새 SHA를 fetch하고 별도 깨끗한 checkout에서 check-skills 및 비교를 준비한다. 기존 복사본을 discovery 경로 밖의 임시 복구 위치로 이동한 후 새 폴더를 설치한다. 링크는 영향 받는 Host/프로젝트를 모두 확인한 후 승인된 checkout으로 교체한다. ZIP은 기존 내용을 다운로드하고 확인 후 비활성화/교체한다. 덮어쓰기나 전체 폴더 삭제 자동화 금지. 설치 후 새 세션에서 발견 및 행동을 확인하고 실패하면 새 설치만 비활성화/격리한 뒤 이전 승인 SHA로 복원한다. 복구용 임시 복사본은 검증 후 사용자 판단으로 정리하며 영구 이중 원본은 만들지 않는다.

제거는 기록된 정확한 Skill 경로만 대상으로 한다. 프로젝트 Git 관리 파일은 팀 변경 절차, symlink는 링크만 제거, 계정 Skill은 UI 비활성화/삭제, Pi package는 해당 source의 pi remove (범위 확인). 기존 MCP Skill은 제거하지 않는다.

## 충돌 및 검증

설치 전후 사용자/프로젝트/상위 디렉터리, 관리자, plugin, package, 계정 sync 및 기존 MCP의 동명 노출을 확인한다. Host 목록 및 실제 로딩 경로를 기록한다. 충돌 시 원본/수정/범위를 확인하고 승인된 설치 한 개만 노출되게 비활성화하거나 discovery 경로 밖으로 이동한다. 관리자/조직 설정과 MCP 변경은 별도 승인 필요. 파일명만으로 같은 내용을 가정하지 않는다.

정적 검사 node scripts/check-skills.mjs는 원본 frontmatter와 참조 검사이며 설치본 비교 및 행동 테스트가 아니다. [행동 평가](../test/native-evaluation.md) 양식을 사용한다. 실제 테스트는 사용자 담당. 공식 기능이 설치·발견·실행을 제공하므로 자체 설치 관리자, 백그라운드 런타임 또는 Host adapter는 추가하지 않는다. 부족한 Revision 증거는 Git 비교와 기록으로 해결하며 자동화 필요성이 실제로 드러나면 별도 검토한다.
