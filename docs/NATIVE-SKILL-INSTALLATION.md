# Native Skill 설치 및 검증 (N01–N06)

조사일: 2026-12-01 KST. 아래는 공식 문서 기반 절차이며 실제 설치 및 행동 검증은 NOT_RUN. 기존 MCP 원본은 유지한다.

## Host별 지원

| Host | 사용자 / 프로젝트 | 발견 및 호출 | 충돌 |
| --- | --- | --- | --- |
| Codex CLI | ~/.agents/skills / .agents/skills (CWD부터 repo root) | /skills, $name, 자율 선택 | 동명 항목 모두 노출 가능 |
| Claude Code | ~/.claude/skills / .claude/skills | /name, 자율 선택 | enterprise > personal > project; nested/플러그인 별도 |
| Pi | ~/.agents/skills / .agents/skills; Pi 자체 경로 및 package도 지원 | /skill:name, 자율 선택 | 최초 발견 항목, 경고 |
| ChatGPT Desktop (Chat/Work) | Standalone Skill, Skills 사이드바 | @ 선택, 자율 선택 | 로컬 Codex 경로의 자동 공유는 가정하지 않음 |
| Desktop Codex | 로컬 Codex 작업 환경 | 해당 세션 Skill 선택, 자율 선택 | CLI와 별도 검증; cloud 별도 |
| Claude Desktop Chat/Cowork | 계정 Customize > Skills ZIP; 조직 정책 적용 | 명시 요청 또는 자율 선택 | 계정 및 조직 제공 목록 확인 |
| Claude Code Desktop | 로컬 Code 세션과 cloud/Cowork 구분 | 해당 세션 Skill 목록 확인 | 로컬 경로의 cloud 동기화 가정 금지 |

공식 근거:
- [OpenAI Build skills](https://learn.chatgpt.com/docs/build-skills): standalone Skill, desktop UI, 로컬 경로, symlink, 중복, 명시/자율 선택.
- [Claude Code Skills](https://code.claude.com/docs/en/skills): 범위, symlink, 우선순위, 동기화, 제거.
- [Pi Skills](https://github.com/earendil-works/pi/blob/main/packages/coding-agent/docs/skills.md): 공통 경로, 상대 참조, 충돌, reload.
- [Pi packages](https://github.com/earendil-works/pi/blob/main/packages/coding-agent/docs/packages.md): git ref pin, local scope, list/remove/update.
- [Claude account skills](https://support.claude.com/en/articles/12512180-use-skills-in-claude): ZIP, 다운로드, 제거, CLI 계정 동기화(2.1.273+, API key/cloud provider 제외).
- [Claude ZIP structure](https://support.claude.com/en/articles/12512198-how-to-create-custom-skills).

Codex는 관리자 경로 /etc/codex/skills, 시스템 내장 및 plugin도 확인한다. 동일 이름은 병합되지 않는다. 정확한 path를 대상으로 한 skills.config 비활성화는 사용자 승인 후에만 사용한다. Claude Code는 중첩 프로젝트, --add-dir, plugin namespace, 계정 sync를 별도 확인한다. 동일 symlink target은 한 번 로드될 수 있으며 계정 sync는 해당 계정 로그인 및 정책 조건에 따른다. Cowork/cloud는 로컬 개인 경로를 읽지 않는다. Pi는 CWD부터 repository root까지 .agents/skills를 탐색하며 수정 후 /reload 또는 새 세션을 사용한다. 공식 지원은 실제 설치 성공을 보증하지 않는다.

## 설치: 공식 발견 경로 + Git

macOS/POSIX shell 예시. Git, Node.js 22, diff 및 ZIP 사용 시 zip/unzip 필요. Windows는 Host 공식 경로 및 shell에 맞춰 별도 검증한다. Host를 종료하고 관리자·plugin·상위 경로·계정 sync·MCP까지 중복을 먼저 확인한다. 사용자 또는 프로젝트 한 범위를 선택한다. Codex/Pi 공통 경로에는 한 번만 설치한다. 각 블록을 통째로 실행하며 실패하면 다음 블록 또는 UI 업로드를 진행하지 않는다.

### 1. 승인 원본 준비

REV에 승인된 40자리 소문자 전체 SHA를 입력한다. Revision별 독립 checkout을 사용한다. 미머지 PR 커밋을 검증하려면 해당 브랜치를 fetch할 수 있어야 한다.

```sh
(
  set -eu
  REV='<approved full commit SHA>'
  case "$REV" in ''|*[!0-9a-f]*) exit 1;; esac
  [ "${#REV}" -eq 40 ] || exit 1
  SRC="$HOME/.local/share/my-skills/$REV"
  [ ! -e "$SRC" ] && [ ! -L "$SRC" ] || {
    echo 'Existing checkout: stop and inspect' >&2; exit 1;
  }
  mkdir -p "$(dirname "$SRC")"
  git clone https://github.com/SEONGMINY/my-skills.git "$SRC"
  git -C "$SRC" checkout --detach "$REV"
  HEAD_SHA=$(git -C "$SRC" rev-parse HEAD)
  [ "$HEAD_SHA" = "$REV" ] || exit 1
  DIRTY=$(git -C "$SRC" status --porcelain --untracked-files=all --ignored)
  [ -z "$DIRTY" ] || exit 1
  (cd "$SRC" && node scripts/check-skills.mjs)
  printf 'Verified source: %s %s\n' "$SRC" "$HEAD_SHA"
)
```

기존 checkout은 자동 재사용·삭제하지 않는다. remote URL, HEAD, ignored/untracked 포함 dirty 상태 및 정적 검사를 확인한 뒤에만 재사용한다. 실패한 clone 잔여물은 discovery 밖에서 확인한다.

### 2. 로컬 설치

한 Skill씩 실행한다. NAME은 네 대상 중 하나로 변경한다. DEST는 Codex/Pi 사용자 $HOME/.agents/skills, Claude Code 사용자 $HOME/.claude/skills, 프로젝트는 실제 root의 .agents/skills 또는 .claude/skills로 변경한다. 팀 정책과 기존 경로를 먼저 확인한다.

```sh
(
  set -eu
  REV='<approved full commit SHA>'
  case "$REV" in ''|*[!0-9a-f]*) exit 1;; esac
  [ "${#REV}" -eq 40 ] || exit 1
  SRC="$HOME/.local/share/my-skills/$REV"
  NAME=development-workflow
  DEST="$HOME/.agents/skills"
  case "$NAME" in product-understanding|documentation-review|domain-storytelling|development-workflow) ;; *) exit 1;; esac
  REMOTE=$(git -C "$SRC" remote get-url origin)
  [ "$REMOTE" = https://github.com/SEONGMINY/my-skills.git ] || exit 1
  HEAD_SHA=$(git -C "$SRC" rev-parse HEAD)
  [ "$HEAD_SHA" = "$REV" ] || exit 1
  DIRTY=$(git -C "$SRC" status --porcelain --untracked-files=all --ignored)
  [ -z "$DIRTY" ] || exit 1
  (cd "$SRC" && node scripts/check-skills.mjs)
  [ -f "$SRC/skills/$NAME/SKILL.md" ] || exit 1
  mkdir -p "$DEST"
  # Existing file, directory or dangling link must fail.
  mkdir "$DEST/$NAME"
  cp -R "$SRC/skills/$NAME/." "$DEST/$NAME/"
  diff -r "$SRC/skills/$NAME" "$DEST/$NAME"
  printf 'Installed: %s (%s)\n' "$DEST/$NAME" "$REV"
)
```

cp/diff 실패 시 부분 설치가 남을 수 있다. Host를 시작하지 말고 이번 실행에서 새로 생성한 정확한 폴더만 discovery 밖으로 격리한다. 기존 경로 때문에 mkdir이 실패했다면 기존 경로는 건드리지 않는다. 성공 후에도 새 세션에서 실제 출처를 확인한다.

Codex/Claude Code에서 symlink를 선택하면 위 블록의 mkdir "$DEST/$NAME" 및 cp 두 줄 대신 다음 세 줄을 사용한다. 동시 설치하지 않는다.

```sh
[ ! -e "$DEST/$NAME" ] && [ ! -L "$DEST/$NAME" ] || exit 1
ln -s "$SRC/skills/$NAME" "$DEST/$NAME"
[ "$(readlink "$DEST/$NAME")" = "$SRC/skills/$NAME" ] || exit 1
```

링크 대상은 Revision별 checkout으로 유지한다. Pi는 복사를 기본으로 하고 symlink 및 Git package 호환성은 NOT_RUN으로 둔다. 프로젝트 공유는 팀 Git 절차를 따르며 개인 절대경로 symlink를 커밋하지 않는다.

### 3. Desktop / 계정 설치

ChatGPT Desktop은 Skills 사이드바에서 실제 항목을 확인하고 Chat/Work의 @ 호출과 Codex의 선택을 별도 검증한다. 로컬 설치가 Chat/Work/cloud에 자동 전달된다고 가정하지 않는다. 해당 환경에 공식 UI 또는 plugin 제공이 필요한 경우 현재 저장소의 별도 plugin 패키징은 범위 밖이며 검증 전 NOT_RUN이다.

Claude Chat/Cowork는 1단계 성공 후 아래 블록으로 한 Skill씩 ZIP을 생성한다. 실패 시 업로드하지 않는다.

```sh
(
  set -eu
  REV='<approved full commit SHA>'
  case "$REV" in ''|*[!0-9a-f]*) exit 1;; esac
  [ "${#REV}" -eq 40 ] || exit 1
  SRC="$HOME/.local/share/my-skills/$REV"
  NAME=development-workflow
  case "$NAME" in product-understanding|documentation-review|domain-storytelling|development-workflow) ;; *) exit 1;; esac
  REMOTE=$(git -C "$SRC" remote get-url origin)
  [ "$REMOTE" = https://github.com/SEONGMINY/my-skills.git ] || exit 1
  HEAD_SHA=$(git -C "$SRC" rev-parse HEAD)
  [ "$HEAD_SHA" = "$REV" ] || exit 1
  DIRTY=$(git -C "$SRC" status --porcelain --untracked-files=all --ignored)
  [ -z "$DIRTY" ] || exit 1
  (cd "$SRC" && node scripts/check-skills.mjs)
  TMP=$(mktemp -d)
  ZIP="$TMP/$NAME.zip"
  (cd "$SRC/skills" && zip -r "$ZIP" "$NAME")
  unzip -t "$ZIP"
  mkdir "$TMP/extracted"
  unzip -q "$ZIP" -d "$TMP/extracted"
  diff -r "$SRC/skills/$NAME" "$TMP/extracted/$NAME"
  printf 'Upload only this verified ZIP: %s\n' "$ZIP"
)
```

코드 실행과 조직 권한 및 기존 계정 항목을 확인한다. Customize > Skills > + > Create skill > Upload a skill에서 검증된 ZIP을 업로드하고 활성화한 뒤 새 세션에서 확인한다. Claude Code 계정 sync는 /skills에서 확인하고 synced 디렉터리를 직접 편집하지 않는다. 업로드 성공은 실제 설치 Revision 검증이 아니다.

## Revision, 업데이트, 제거 및 복구

Host가 Git SHA를 일관되게 노출하지 않으므로 별도 런타임 대신 Git과 평가 기록을 사용한다. 설치마다 Host/범위/실제 경로/원본 전체 SHA/날짜/검증 결과를 기록한다. 복사본은 해당 SHA의 깨끗한 checkout과 전체 파일 비교(diff -r), 링크는 실제 target 및 git HEAD와 dirty 상태 확인, ZIP은 다운로드 가능한 실제 설치본을 풀어 비교한다. ZIP 다운로드/실제 경로 확인 불가 시 설치 Revision은 미확인으로 남긴다. 기록한 SHA만으로 실제 설치본 검증을 대체하지 않는다.

업데이트 전 Host를 종료하고 기존 승인 SHA와 현재 설치본 전체를 비교한다. ignored/untracked, 추가·누락 파일과 symlink 종류 및 대상도 확인한다. diff -r은 내용 비교이며 링크 종류나 권한까지 보증하지 않는다. 수정, 추가, 누락, dangling link 또는 원본 불명 시 중단하고 사용자의 수정 사항을 보존한다. 새 SHA로 위 1단계를 반복해 독립 checkout을 준비한다. 실패하면 기존 설치를 그대로 유지한다. 기존 복사본을 discovery 경로 밖의 새 임시 복구 위치로 이동한 후 2단계를 수행한다. 이동 실패 시 새 설치를 하지 않는다. 확인된 DEST/NAME에 대해 새 복구 디렉터리 BACKUP에 mv "$DEST/$NAME" "$BACKUP/$NAME" (목적지가 존재하지 않아야 함). 원래 경로와 복구 경로를 기록한다. 링크는 영향 받는 Host/프로젝트를 모두 확인한 후 승인된 checkout으로 교체한다. ZIP은 기존 내용을 다운로드하고 확인 후 비활성화/교체한다. 덮어쓰기나 전체 폴더 삭제 자동화 금지. 설치 후 새 세션에서 발견 및 행동을 확인하고 실패하면 새 설치만 비활성화/격리한 뒤 이전 승인 SHA로 복원한다. 복사본은 새 설치를 격리한 후 원래 경로가 비어 있는지 확인하고 mv로 복구하거나 이전 SHA로 2단계를 반복한다. 링크는 원래 target으로 다시 생성하고 계정은 이전 다운로드 ZIP 또는 승인 checkout의 ZIP을 사용한다. 계정 sync 전파까지 확인하고 실패 및 복구 결과를 별도로 기록한다. 복구용 임시 복사본은 검증 후 사용자 판단으로 정리하며 영구 이중 원본은 만들지 않는다.

제거는 기록된 정확한 Skill 경로만 대상으로 한다. 프로젝트 Git 관리 파일은 팀 변경 절차, symlink는 링크만 제거, 계정 Skill은 UI 비활성화/삭제, Pi package는 해당 source의 pi remove (범위 확인). 새 세션에서 제거한 Native 출처만 사라졌는지 확인한다. 다른 Native/MCP 출처는 남을 수 있으므로 이름 자체의 미발견을 요구하지 않는다. 기존 MCP Skill은 제거하지 않는다.

## 충돌 및 검증

설치 전후 사용자/프로젝트/상위 디렉터리, 관리자, plugin, package, 계정 sync 및 기존 MCP의 동명 노출을 확인한다. Host 목록 및 실제 로딩 경로를 기록한다. 충돌 시 원본/수정/범위를 확인하고 승인된 Native 설치 한 개만 노출되게 비활성화하거나 discovery 경로 밖으로 이동한다. 관리자/조직 설정과 MCP 변경은 별도 승인 필요. 파일명만으로 같은 내용을 가정하지 않는다.

정적 검사 node scripts/check-skills.mjs는 원본 frontmatter와 참조 검사이며 설치본 비교 및 행동 테스트가 아니다. [행동 평가](../test/native-evaluation.md) 양식을 사용한다. 실제 테스트는 사용자 담당. 공식 기능이 설치·발견·실행을 제공하므로 자체 설치 관리자, 백그라운드 런타임 또는 Host adapter는 추가하지 않는다. 부족한 Revision 증거는 Git 비교와 기록으로 해결하며 자동화 필요성이 실제로 드러나면 별도 검토한다.
