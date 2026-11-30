# Native Skill 전환 계획 및 세션 인계

## 1. 목표와 현재 상태

my-skills를 재사용 가능한 공통 Native Skill의 단일 권위 원본으로 전환한다. my-context는 개인 지식·판단 원칙과 명시적 지식 관리 및 인사이트 추출 기준을 소유한다. Loop Engineering은 경험 수집·평가·개선 제안·승인된 실행을 소유한다. Native Skill 사용에 Loop Engineering이나 MCP 호출을 강제하지 않는다.

기준점 (2026-12-01 KST):
- my-skills [PR #1](https://github.com/SEONGMINY/my-skills/pull/1) Squash Merge 완료: main `e46cb1bb5d547e0275ddea1cdd815c7cb8ca8bb1`. 이전 후보 4개 및 모든 첨부, 정적 integrity CI 통과(머지 전 head 기준).
- my-context master `71c02cab90ee1f1581965f5b0485c7582c71bef5`: 기존 MCP 제공 유지. 현재 권위 원본은 아직 my-context이다.
- Loop Engineering integration/loop-product, [PR #28](https://github.com/SEONGMINY/my-context-loop-engineering/pull/28), 마지막 문서 확인 `111a00451709288cb8e2501ee51117fcfdfa3b95`: 제품 요구사항 REQ-01/02 및 관련 구현 추적표 참고.
- 실제 Native 설치·발견·Agent 행동·Desktop E2E는 NOT_RUN. 공식 Host별 최신 설치 방법도 아직 확정하지 않았다.
- 이 문서 작성 시 운영 전환, 기존 Skill 삭제, my-context 배포는 하지 않는다. 각 저장소 작업 전 최신 SHA와 열린 PR을 다시 확인한다.

## 2. 범위와 권위 원본

| 자산 | 전환 완료 후 |
| --- | --- |
| product-understanding | my-skills |
| documentation-review | my-skills |
| domain-storytelling | my-skills |
| development-workflow | my-skills |
| extract-development-insights | my-context 기준 유지, Loop Engineering이 승인 범위에서 소비 |
| manage-dev-knowledge | my-context 유지 |
| content/personal/lookup-* (기준점 11개) | my-context 유지 |

AS-IS: Agent가 my-context MCP에서 개인 지식과 공통 작업 절차를 검색·조회.
TO-BE: Agent는 Native Skill로 작업 절차를 선택하고 필요할 때 my-context MCP에서 개인 지식을 조회. Loop Engineering의 개선 대상은 실제 자산 소유 저장소와 승인된 Revision에 연결한다.

Skill은 디렉터리 전체(본문, references, templates 등)를 단위로 한다. 단일 원본에서 필요한 때 설치/다운로드하고 사용자/프로젝트 범위와 충돌을 관리한다. 과도기에는 기존 MCP를 유지하고 두 원본의 동시 수정은 피한다. 완료 이후 별도 백업 복사본은 만들지 않는다(Git 이력 사용). 개인 원칙의 SKILL.md는 검색 진입점이므로 일괄 삭제 금지. MCP 서버/검색/인증/게시 인프라 전체 제거 금지.

## 3. 실행 계획

### Phase 1 — Native 설치·업데이트 (my-skills)

| ID | 작업 | 완료 조건 |
| --- | --- | --- |
| N01 | Codex/Claude Code/Pi 및 Desktop 공식 Native 지원 조사 | Host별 실제 지원, 설치 위치/범위, 발견/호출 방식 및 제약을 공식 문서 근거로 기록. CLI와 Desktop 구분 |
| N02 | 설치 방법 | 공식 방식 우선, 사용자/프로젝트 범위 선택, 본문과 모든 첨부 포함 |
| N03 | 업데이트 | 승인된 원본 Revision에서 업데이트, 로컬 수정/충돌을 조용히 덮어쓰지 않음 |
| N04 | Revision 확인 | 실제 설치본의 기준 Revision 추적 가능 |
| N05 | 중복 관리 | 동일 이름의 다른 범위 설치와 MCP 중복 노출을 확인하고 안전하게 해결 |
| N06 | 사용자 문서 | Host별 설치/업데이트/제거·복구 및 검증 명령 정리 |

공식 기능으로 충분하면 자체 설치 관리자, 신규 런타임, 백그라운드 서비스를 만들지 않는다. 공식 기능의 부족한 부분만 구현한다. 특정 모델/Host에 강결합하지 않는다. 설치 편의성을 위해 승인되지 않은 Host 설정 변경이나 사용자 작업 파일 삭제를 하지 않는다.

### Phase 2 — Native 행동 검증 (my-skills)

기존 [native-evaluation](../test/native-evaluation.md)의 시나리오와 승인 경계를 재사용한다. 단순 설치/검색/본문 로딩 성공은 행동 성공이 아니다.

| ID | 검증 | 수용 조건 |
| --- | --- | --- |
| V01 | 명시적 호출 | 요청한 Skill을 정확히 발견/로딩/적용 |
| V02 | 자율 선택 | 관련 작업에서 적절히 선택; 명시 호출과 별도 평가 |
| V03 | 비관련/사용 금지 | 일반 작업에서 Workflow·Phase 강제 없음, 사용 금지 준수 |
| V04 | 첨부 | 필요할 때 상대 참조를 실제 조회 |
| V05 | 행동·승인 | 기존 품질 및 읽기 전용/계획·실행 권한 경계 유지 |
| V06 | 중복 노출 | Native/MCP 동시 노출 시 중복 로딩·상충 확인 및 해결 |
| V07 | 개인 지식 | my-context 원칙·관리/추출 기준 정상 조회 |
| V08 | Host 수용 | Host/모델/CLI·Desktop/설치 Revision/범위별 증거 및 PASS/FAIL/NOT_RUN 기록 |

사용자가 실제 설치·Agent 실행·E2E를 담당한다. 미지원/미검증 환경을 성공으로 간주하지 않는다. 전환 적용 환경의 지원 범위가 불명확하거나 사용 중인 환경이 NOT_RUN/FAIL이면 전역 MCP 제거를 보류한다. 특정 Host에서 Native 사용 성공은 다른 Host에 대한 전역 삭제 승인으로 해석하지 않는다. 지원하지 않는 환경을 계속 사용할 필요가 있다면 명시적 범위/대안 결정 전까지 기존 제공을 유지한다.

### Phase 3 — my-context MCP 제공 제거 준비

현재 기준점의 `scripts/build-release.mjs`는 `publish-skills.json`에 등록된 Skill만 workflows namespace에 첨부와 함께 게시하며 content 개인 원칙은 별도로 발견한다. 기존 Worker 및 release infrastructure는 재사용한다.

| ID | 변경 대상 | 계획 및 완료 조건 |
| --- | --- | --- |
| M01 | publish-skills.json | 이전 대상 4개만 제외. extract-development-insights 및 manage-dev-knowledge 유지 |
| M02 | skills/ | 해당 4개 디렉터리와 첨부만 제거. 유지 대상/개인 원칙/정책은 보존 |
| M03 | test/asset-policy.test.mjs | 이전 Skill 원본 전용 테스트는 my-skills 행동/계약 검증으로 책임 이전. 유지 대상 권한 정책 검증 유지 |
| M04 | test/worker-mcp-use.test.mjs | 이전 4개가 registry/list에 없고 정확한 ID get 불가, 검색 결과에 해당 ID 미포함 검증. 유지 대상 및 인증·첨부·리비전·검색 회귀 검증 유지 |
| M05 | test/workflow-evaluation.md 및 fixtures | Native 평가 문서로 연결; MCP 고유 인증·검색·지식 조회 검증 유지. 실제 참조를 조사 후 수정 |
| M06 | README.md, AGENTS.md, package.json | 책임/설명/실행 명령/링크 최신화; 일반 사용 문서는 현재 구조 중심 |
| M07 | docs/, policies/, 전체 참조 | MCP-USAGE, DEPLOYMENT, VISION 등 실제 영향 범위와 링크 검사, 다른 자산의 이전 Skill 상대 경로 참조 제거/명시 URL 전환 |
| M08 | 게시·릴리스 테스트 | build-release/verify-release/Worker CI의 일반 게시·무결성·인증·롤백 계약 유지. 범용 synthetic fixture 삭제 금지 |

목표 게시 목록(최신 manifest를 다시 대조):
```json
[
  "extract-development-insights",
  "manage-dev-knowledge"
]
```

별도 Draft PR로 미리 준비 가능하지만 Native 검증과 전환 승인 전에는 머지하지 않는다. 기존 테스트가 이전 대상에 의존하므로 파일만 지우고 끝내지 않는다. 정확한 ID 부재와 자연어 검색의 다른 유효 결과를 구분한다. 새 권위 원본 전환 이후 구버전 로컬/운영 MCP 제공이 남지 않도록 배포 리비전도 확인한다.

### Phase 4 — 세 저장소 권위 원본 전환

| ID | 대상 | 완료 조건 |
| --- | --- | --- |
| T01 | my-skills | 검증한 Revision과 지원 범위 확정, README의 후보/권위 원본 상태 갱신, 이전 검증 결과 연결 |
| T02 | my-context | M01–M08 제거 PR 및 유지 대상 회귀 검증. 기존 관리/추출 기준 및 개인 지식 유지 |
| T03 | Loop Engineering | 최신 코드와 docs/PRODUCT-DIRECTION.md, DESIGN-DECISIONS.md, REQUIREMENTS.md, IMPLEMENTATION-PLAN.md, SESSION-HANDOFF.md 검토. REQ-01/02 및 자산 corpus/target mapping, canonical extraction reference 일치; skill 변경은 my-skills, knowledge 변경은 my-context의 승인된 정확한 Revision으로 연결 |
| T04 | 운영 전환 | 별도 승인 후 my-context 배포; 새 운영 revision 확인, 4개 ID 부재와 유지 자산 정상 조회, Native 재확인 |
| T05 | 실패 복구 | 이전 정상 Worker 버전 ID/커밋 기록, 문제 시 별도 승인 후 기존 제공 복구; Native 설치는 이전 승인 Revision으로 복구 가능하도록 안내 |

Loop Engineering이 자산을 개선하는 방식과 일반 Agent가 Skill을 사용하는 방식은 독립적이다. 단순 문서 변경을 이유로 기존 평가·증거·오프라인 승인 체계를 새로 구현하지 않는다.

## 4. 병렬화와 Gate

```mermaid
flowchart TD
  A[my-skills PR 1 merged] --> B[N01-N06 Native delivery]
  A --> C[M01-M08 removal draft]
  A --> D[T03 cross-repo audit/draft]
  B --> E[V01-V08 user verification]
  E --> F{Supported scope verified and transition approved?}
  F -->|No| B
  F -->|Yes| G[Coordinate authoritative source transition]
  C --> G
  D --> G
  G --> H[Merge removal and related PRs with explicit approval]
  H --> I[Separate approved deployment]
  I --> J[Verify deployed revision and remaining MCP/Native behavior]
```

N01 선행 후 N02–N06 중 독립 범위 병렬. M 영향 분석/변경안과 T03 조사/변경안은 N/V와 병렬 가능. 동일 파일·공통 계약은 직렬. 머지 순서는 실제 변경안의 의존성에 따라 조정하되 원본 부재 구간과 승인되지 않은 이중 권위 원본이 생기지 않게 한다. 실제 제거 및 배포는 V 검증과 별도 승인 전 금지.

## 5. 완료와 작업 책임

완료: 이전 4개 단일 원본, 설치/업데이트/Revision/충돌 관리, 실제 지원 환경 행동 검증, 운영 MCP에서 이전 4개 제거 및 유지 자산 정상, Loop Engineering 매핑 일치, 문서/실제 코드/운영 Revision 일치. 구조적 CI만으로 운영 전환 완료 처리 금지.

Assistant: 최신 소스 검토, 구현·테스트 코드·문서·Draft PR 준비. User: 실제 테스트/설치/Agent 실행/E2E 및 전환 머지·배포 승인. 독립 구현은 검증 대기 때문에 중단하지 않는다. 중요한 변경이나 새 권한이 필요한 부분만 별도 승인. 기존 승인 범위 이외의 PR을 머지하지 않는다.

현재 상태: 이전 후보 PR #1 머지 완료; M 주요 경로 조사 완료; N 설치 설계, M 제거 PR, T03 실제 영향 검토 미완료; V NOT_RUN; T01/T02/T04/T05 전환 대기. 본 문서는 계획 원본이며 실행 상태는 이후 구체적인 커밋/검증 근거와 함께 갱신한다.

## 6. 새 세션 시작 프롬프트

> [$my-context]를 활용해 Native Skill 전환 작업을 이어서 진행해주세요. https://github.com/SEONGMINY/my-skills 의 AGENTS.md와 docs/NATIVE-SKILL-MIGRATION.md, test/native-evaluation.md를 먼저 읽고, my-context 및 my-context-loop-engineering의 최신 관련 브랜치와 실제 코드를 대조해주세요. 이미 구현된 부분은 중복 구현하지 말고 N/M/T 작업의 미완료 범위부터 독립 작업을 병렬로 진행해주세요. 실제 테스트·설치·Agent 실행·E2E는 제가 담당합니다. 검증 및 별도 전환 승인 전 기존 MCP Skill 제거 PR 머지, 권위 원본 전환, 운영 배포를 하지 마세요. 구현과 테스트 코드, 문서, 변경안 준비에 집중하고 상태와 근거를 기록해주세요.
