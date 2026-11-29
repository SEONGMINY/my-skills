# my-skills

여러 프로젝트와 에이전트에서 재사용할 Native Agent Skills입니다. 개인 지식은 [my-context](https://github.com/SEONGMINY/my-context), 실수 기록 및 개선 평가는 [Loop Engineering](https://github.com/SEONGMINY/my-context-loop-engineering)이 담당합니다.

| Skill | 목적 |
| --- | --- |
| [product-understanding](skills/product-understanding/SKILL.md) | 현재 제품과 구현 이해 |
| [documentation-review](skills/documentation-review/SKILL.md) | 읽기 전용 문서 검토 |
| [domain-storytelling](skills/domain-storytelling/SKILL.md) | 업무 흐름과 요구사항 탐색 |
| [development-workflow](skills/development-workflow/SKILL.md) | 필요한 경우 작업 분해·조율 및 검증 |

각 Skill은 독립적으로 선택할 수 있습니다. 모든 작업에서 실행할 공통 절차를 요구하지 않습니다.

## 이전 상태

이전 후보의 기준 원본은 [my-context@71c02ca](https://github.com/SEONGMINY/my-context/tree/71c02cab90ee1f1581965f5b0485c7582c71bef5/skills)입니다. Native 설치 및 실제 행동 검증 전에는 기존 MCP 제공을 제거하지 않으며, 기존 원본에 대한 동시 수정을 피합니다. 이 PR은 전환 후보이지 운영 전환 완료를 의미하지 않습니다.

## 설치 및 업데이트 (검증 예정)

Native Agent Skills를 지원하는 호스트에서 필요한 Skill 디렉터리 전체를 설치합니다. `SKILL.md`만 복사하지 않고 `references/` 등 첨부도 함께 유지합니다. 호스트의 공식 설치 방식과 사용자 범위 또는 프로젝트 범위를 선택하고, 동일 이름의 기존 설치본이 있다면 중복을 제거하기 전에 원본 및 수정 사항을 확인합니다.

업데이트할 때는 승인된 저장소 리비전을 기준으로 설치본을 교체하고, 새로운 세션에서 발견과 실제 적용을 확인합니다. 호스트별 구체적인 명령 및 호환성은 실제 Native E2E 이후 확정합니다.

정적 검사: `node scripts/check-skills.mjs` (Node.js 22 개발 환경). 실제 행동 검증은 [Native 평가 기준](test/native-evaluation.md)을 참고하세요.
