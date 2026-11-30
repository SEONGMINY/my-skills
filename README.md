# my-skills

여러 프로젝트와 에이전트에서 재사용할 Native Agent Skills입니다. 개인 지식은 [my-context](https://github.com/SEONGMINY/my-context), 실수 기록 및 개선 평가는 [Loop Engineering](https://github.com/SEONGMINY/my-context-loop-engineering)이 담당합니다.

| Skill | 목적 |
| --- | --- |
| [product-understanding](skills/product-understanding/SKILL.md) | 현재 제품과 구현 이해 |
| [documentation-review](skills/documentation-review/SKILL.md) | 읽기 전용 문서 검토 |
| [domain-storytelling](skills/domain-storytelling/SKILL.md) | 업무 흐름과 요구사항 탐색 |
| [development-workflow](skills/development-workflow/SKILL.md) | 필요한 경우 작업 분해·조율 및 검증 |

각 Skill은 독립적으로 선택할 수 있습니다. 모든 작업에서 실행할 공통 절차를 요구하지 않습니다.

## 책임 경계

| 영역 | 관리 주체 |
| --- | --- |
| 제품 이해·문서 검토·요구사항 탐색·작업 조율 절차 | my-skills |
| 개인 철학·판단 원칙·지식 조회 및 명시적 지식 관리 | my-context |
| 경험 수집·개선 후보·평가·보고·승인된 개선 실행 | Loop Engineering |

Native Skill은 현재 작업에 필요한 절차만 제공하며, 별도의 경험 수집·스케줄링·Eval·지식 등록 기능을 소유하지 않습니다. `extract-development-insights`와 `manage-dev-knowledge`는 이번 네 개 Skill의 이전 범위가 아닙니다. 인사이트 추출의 원본 기준은 my-context에 유지하고 Loop Engineering은 승인된 범위에서 해당 기준을 소비합니다. 개인 지식 수정은 명시적으로 승인된 관리 절차를 따릅니다.

## 전환 조건

이전 후보의 기준 원본은 [my-context@71c02ca](https://github.com/SEONGMINY/my-context/tree/71c02cab90ee1f1581965f5b0485c7582c71bef5/skills)입니다. Native 설치 및 실제 행동 검증 전에는 기존 MCP 제공을 제거하지 않으며, 기존 원본에 대한 동시 수정을 피합니다. PR #1은 main에 머지되었지만 이전 후보 준비 완료일 뿐, 운영 전환 완료를 의미하지 않습니다. 세 저장소의 전환 계획과 다음 세션 작업 순서는 [Native Skill 전환 계획](docs/NATIVE-SKILL-MIGRATION.md)을 참고하세요. Native 검증이 완료되기 전에는 기존 my-context 원본을 권위 있는 원본으로 취급합니다. 검증 결과는 호스트별로 기록하며 CLI 성공을 Desktop 성공으로 간주하지 않습니다. 전환은 실제 발견·본문 및 첨부 로딩·행동 품질·권한 경계·중복 전달 회귀가 확인된 호스트를 기준으로 별도 승인하여 수행합니다. 사용 중인 미검증 호스트가 있으면 전역 MCP 제공 제거를 보류합니다. 실패 또는 NOT_RUN이면 기존 제공을 유지합니다.

## 설치 및 업데이트 (검증 예정)

Native Agent Skills를 지원하는 호스트에서 필요한 Skill 디렉터리 전체를 설치합니다. `SKILL.md`만 복사하지 않고 `references/` 등 첨부도 함께 유지합니다. 호스트의 공식 설치 방식과 사용자 범위 또는 프로젝트 범위를 선택하고, 동일 이름의 기존 설치본이 있다면 중복을 제거하기 전에 원본 및 수정 사항을 확인합니다.

업데이트할 때는 승인된 저장소 리비전을 기준으로 설치본을 교체하고, 새로운 세션에서 발견과 실제 적용을 확인합니다. 호스트별 공식 경로, 안전한 설치 명령, 업데이트·Revision 확인·중복 관리·제거·복구는 [Native Skill 설치 및 검증](docs/NATIVE-SKILL-INSTALLATION.md)을 참고하세요. 실제 호환성과 행동은 Native E2E에서 별도로 확인합니다.

정적 검사: `node scripts/check-skills.mjs` (Node.js 22 개발 환경). 실제 행동 검증은 [Native 평가 기준](test/native-evaluation.md)을 참고하세요.
