# 묘연 Story Director v2 — 장점 추출 및 실제 연결 기록
작업일: 2026-12-15. 위치: `tests/ai-compare/`. 실험 브랜치 전용, 운영 미반영.

## 새 스킬을 다시 만든 근본 이유
QA05의 이전 C는 명식 구조를 자세히 설명했으나 읽는 이유/서사/발견이 약했다. D는 외부 서사 기법을 더해 비유가 조금 개선됐지만 그대로 3개의 별도 구조 설명으로 출력되어 **하나의 이야기로 전환하지 못했다.** 추가 입력량이 +2,931 tokens였고, 품질 우수성이 입증되지 않았다.

'더 그럴듯하게 쓰자'가 아니라 **똑같은 명리 해석을 어떻게 한 편으로 읽게 할지**가 이번의 검증 질문이다.

## 실제 확인한 GitHub 스킬의 장점과 제외한 부분
| 확인 원본 | 채택한 기술 | 제외한 지시 및 이유 |
|---|---|---|
| [Clawic Storytelling](https://github.com/clawic/skills/blob/main/skills/storytelling/SKILL.md), [Arc Map](https://github.com/clawic/skills/blob/main/skills/storytelling/story-arc-map.md), [Voice Consistency](https://github.com/clawic/skills/blob/main/skills/storytelling/voice-consistency.md) | Audience-first hook, tension→turn→payoff, 근거 수반, 목소리 균일화 | 실제 출생자의 삶을 아는 것처럼 장소·손실·선택 결과 꾸미기 |
| [xcrrr Storyteller](https://github.com/xcrrr/claude-skills/blob/main/skills/writing/storyteller/SKILL.md) | 짧은 도입, 한 이미지, 템포 조절, 대사 역할 분리 | 전형적 영웅서사/상처·실제 비밀·가상 개인 행동을 실제로 주장하기 |
| [Misoto22 BaZi Reading](https://github.com/Misoto22/skills/blob/main/plugins/chinese-metaphysics/skills/bazi-reading/SKILL.md) | 계산된 명식을 다시 계산하지 않음, 고객 원고와 출처 장부 분리, 전통 해석의 조건/불확실성 | 외부 엔진/단일 보고서 형식을 새 운영 표준으로 도입하기 |
| 기존 [MYOYEON Narrative Skill v1](../skills/myoyeon-narrative/SKILL.md) | 냥도사·근거/가설 구분·정보 외삽 금지 | 3개 독립 `perspectives` 강제 출력 |

원천의 MIT 고지는 [기존 SOURCE_ATTRIBUTION](skills/myoyeon-narrative/SOURCE_ATTRIBUTION.md)에 유지.

## 만든 산출물
- `skills/myoyeon-story-director-v2/SKILL.md`: 역할, 적용 범위, 장점 선택 이유, 근거·개인화 안전선, 인간 검수 조건. **원천을 감사할 수 있는 전체 계약서**.
- `skills/myoyeon-story-director-v2/RUNTIME.md`: Claude에 보내는 **짧은 실행 규칙 1,105자**. 기존 v1 스킬 3,270자 대비 문자 수 **66.2% 감소** (`(3270-1105)/3270*100`). 이는 토큰 과금 감소율이 아니며 실제 계정 토큰 사용량은 별도 확인 필요.
- `story-v2-pilot.mjs`: 기존 냥도사 엔진 `loadEngine → buildContext`를 **그대로 재사용**한 2군 비교 실행기.

## 비교군을 다시 설계한 이유
기존 C(해석 설명)와 D(스토리)의 출력 형식이 둘 다 3개 `perspectives`여서, 이야기 작성 능력을 테스트하면서 구조적 병목을 그대로 유지했다.

새 실험은 먼저 QA05 **같은 seed**를 1회 고정한다.
- 찾을 실제 근거 ID: `AN.DEUKRYEONG.ELEMENT.NO`, `AN.ROOTS.COUNT.3`, `MONTH.BRANCH.2`. **가상 QA05만** 이 seed로 실험하고, 다른 명식에는 재사용/자동 일반화하지 않는다.
- 핵심 질문: **계절의 조건만으로 이 명식을 평가하면 어떤 근거를 놓치는가?**
- 해석 한계: 신강약/용신/합화 성립을 확정하지 않고, 현재 `src/domain/analysis.js`의 P0 합화 후보 계산 이슈의 영향을 받는 결론은 쓰지 않는다.
- **N 중립 해설**: 주어진 seed를 담백하고 읽기 쉽게 설명.
- **E Story Director v2**: N과 동일한 입력, 동일 모델, 동일 출력 스키마·출력 상한에서만 `RUNTIME.md`를 추가.
- 출력은 두 군 **모두** `title/story/cat_line/evidence_refs/limits`, 3~4 문단의 한 편. 3개 독립 설명 목록 금지.
- 따라서 **같은 소재에 대한 전달 방식**의 차이를 검토할 수 있다. 두 번의 비결정적 LLM 생성이라 스킬의 인과효과를 한 번으로 증명할 수는 없다.

## 실행
기존 `nyang-saju-compare` 로컬 폴더:

```bash
git fetch origin experiment/myoyeon-story-director-v2-20261215
git switch -c myoyeon-story-v2 FETCH_HEAD

node tests/ai-compare/story-v2-pilot.mjs --self-test
node tests/ai-compare/story-v2-pilot.mjs --fixture QA05 --inspect
```

사전검사 결과는 비교할 두 입력의 동일성, 근거 ID 존재, 모델/형식 동일성, 스킬 연결을 확인하고 **Anthropic API 비용 0원**. 다른 테스트용 명식은 이 버전에서 지원하지 않음.

실제 호출은 별도의 명시적 선택이 필요:

```bash
node tests/ai-compare/story-v2-pilot.mjs --fixture QA05 --live
```

Claude **2회 유료 호출(N 1회/E 1회)**, 자동 재시도·AI 심판 호출 없음. 키는 현재 터미널의 `MYOYEON_ANTHROPIC_API_KEY`만 사용. 결과가 1회라도 실패하면 추가 호출을 중단한다.

파일은 `tests/ai-compare/out/story-v2-QA05-*/results.json`, `report.md`에 로컬 저장된다. 모델 출력과 개인정보를 무심코 GitHub에 올리지 않는다.

## 현재 검수 범위
- GitHub 원천 스킬을 다시 읽고 실제 장점/위험을 분리했음.
- 새 v2 SKILL.md, 실행형 RUNTIME.md, 독립 비교 실행기를 생성했음.
- **모의 테스트**: 문법·명식 증거 ID 연결, N/E 공통 입력·동일 JSON 계약, 스킬의 단독 추가, inspect 비용 0회, live 두 API 호출, 로컬 보고서 작성, 근거 ID 스키마 점검을 확인함.
- **실제 Anthropic 호출 0회**: 새 스킬이 C/D보다 더 재미있고 명료한 글을 쓴다는 것은 아직 확인하지 못함.
- 사람의 실제 성격·과거 적중률과 구매 가치도 미검증.

## 다음 종료 기준
1. QA05에서 **N/E 둘 다 근거 오류 0건**을 사람이 대조.
2. E에 독자의 질문→근거 대비→관점 전환→냥도사의 회수가 실제로 연결됐는지 확인.
3. E가 기존 D보다 **전문 용어를 더 어렵게 만들지 않고** 단일 이야기로 읽히는가.
4. 괜찮으면 다음 명식의 다른 seed를 별도 검증한 뒤 블라인드 독자 평가. 단순히 재미있는 한 문장/한 번의 생성으로 엔진 채택 금지.

**이 실험은 공통 사주 엔진의 계산·학파 판단을 변경하거나 새 엔진을 도입한 것이 아니다.** 콘텐츠 표현 계층만 개선한다.
