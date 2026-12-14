# 묘연 스토리텔링 스킬 적용 실험 — 2026-12-14

## 왜 하는가

2026-12-14 QA05 실생성에서 현재 무료 규칙 원고 A는 생활 언어의 흡입력이 있지만 명식으로 증명할 수 없는 심리/타인 반응을 단정했고, Claude B/C는 근거를 구분하나 전문 용어로 구조를 설명하는 브리핑에 머물렀다.

새 실험 질문은 **같은 명식·같은 명리 방법론·같은 모델에 스토리 구조만 추가하면, 허구의 개인 경험을 만들지 않으면서 더 읽고 싶은 무료 원고가 생성되는가?** 이다.

### 확인한 GitHub 스킬

| 원본 스킬 | 적용 여부 | 근거 |
|---|---|---|
| [Clawic Storytelling](https://github.com/clawic/skills/blob/main/skills/storytelling/SKILL.md) | **핵심 활용** | 상황→긴장→관점 전환→의미 회수, 근거 연결, 문장 리듬. [story-arc-map](https://github.com/clawic/skills/blob/main/skills/storytelling/story-arc-map.md) |
| [xcrrr Storyteller](https://github.com/xcrrr/claude-skills/blob/main/skills/writing/storyteller/SKILL.md) | 일부 참고 | 도입부 Hook, 대비, 짧은 장면, Pacing. 가상 인물의 상처·과거·실제 감정 창작은 채택하지 않음 |
| [Misoto22 BaZi Reading](https://github.com/Misoto22/skills/blob/main/plugins/chinese-metaphysics/skills/bazi-reading/SKILL.md) | 안전·근거 원칙만 | 기존 명식 재계산 금지, 사실과 해석의 구별, 근거 기록과 독자 원고 분리 |
| [adminhelper saju-engine](https://github.com/adminhelper/saju-engine/blob/main/skills/saju/SKILL.md) | **미적용** | 모델이 신강약·용신을 확정하고 의료·결혼·직업에 단정적인 해석을 하는 지시가 포함돼 묘연의 미확정 판단 보호 원칙과 충돌 |

이 스킬들은 **GitHub에서 글을 읽는 설명 자료**다. Claude API는 저장소의 SKILL.md를 자동 실행하지 않는다. 이 프로젝트는 `skills/myoyeon-narrative/SKILL.md`를 Node 스크립트에서 **명시적으로 읽어 Claude 요청의 system에 추가**한다. 제3자 실행 코드·MCP·API는 설치하지 않았다. 사용한 원천의 MIT 고지는 `skills/myoyeon-narrative/SOURCE_ATTRIBUTION.md` 참조.

## 비교 설계: 이전 결과 C를 고정하고 D만 1회 생성

| 항목 | C 기존 해석 방법론 | D 스토리텔링 스킬 추가 |
|---|---|---|
| 동일 가상 명식 | QA05 | QA05 |
| 계산 엔진 | `nyang-saju/src/` 1개 | 동일 |
| 계산 JSON·Finding | 동일한 사실 입력 | **바이트 수준 동일한 JSON** |
| Claude 모델 | `claude-sonnet-5-5` | 동일 |
| CORE→DOMAIN→DEEPEN 지시 | 동일 | 동일 |
| JSON 출력 형식/출력 최대치 | 동일 | 동일 |
| 추가된 변수 | 없음 | **묘연 전용 SKILL.md 1개** |
| 호출 비용 | **이전 결과 로컬 재사용(0회)** | 새 호출 1회 |

**유의:** D의 시스템 프롬프트가 더 길어 입력 비용은 늘어날 수 있다. 단 한 번의 실행으로 품질 향상이 증명되지는 않는다. 실제 신뢰도 향상이나 사주가 성격을 예측한다는 주장과는 별개.

## Mac에서 무료 사전 검사

이전 실험 `nyang-saju-compare` 로컬 폴더 안에 `out/same-chart-QA05-.../result.json`이 있어야 한다. 없으면 **새 호출 전에 검사에서 중단**하도록 구현됐다.

```bash
cd ~/myoyeon/experiments/story-claude-poc/nyang-saju-compare
git fetch origin experiment/myoyeon-storytelling-skill-20261214
git switch -c myoyeon-story-test FETCH_HEAD

node tests/ai-compare/myoyeon-pilot.mjs --fixture QA05 --story-inspect
```

기대 상태: `PASS: old C restored, identical chart data/model/JSON schema, story skill D is the ONLY changed variable. API calls 0.`

### 실생성 D 1회 (유료 호출)

무료 검사 통과 뒤, 동일 터미널에 API 키가 이미 있으면:

```bash
node tests/ai-compare/myoyeon-pilot.mjs --fixture QA05 --story-live
```

터미널 환경변수가 비었다면 로컬 키를 안전하게 다시 설정하되, 키를 채팅창이나 GitHub에 게시하지 않는다.

실험은 Claude 1회 호출, 자동 재시도/채점용 2차 호출 없음. 이전 C 원고를 자동으로 찾아 함께 출력한다. 결과는 `tests/ai-compare/out/storytelling-QA05-*/report.md`, `result.json`에 남는다(커밋 금지).

## Storytelling을 어떻게 바꿨는지

### 과거 C 원고
> 기토 일간이 인월에 태어나 계절의 힘으로는 목이 앞서고, 월지 정관 기운이 일간을 누르는 구조예요. 다만 진·인·오 속에 기토와 무토 뿌리가 세 곳 있어...

### 묘연식 스토리 구성의 **수동 예시** — 실제 Claude D 생성 결과 아님
> **봄의 흙인데, 왜 약하다고 단정할 수 없을까?** 계절만 보면 기토에게 나무 기운이 강하게 작용해요. 여기서 해석을 끝내면 한쪽만 본 셈이죠. 辰·寅·午에는 토의 뿌리가 세 곳 있으니까요. 월령이 말하는 힘과 뿌리가 말하는 힘이 같지 않다는 것. 이 둘을 함께 읽어야 명식이 보이기 시작해요. 냥도사: 겉에서 미는 힘만 보지 말고, 안에서 버티는 자리도 보거라.

이렇게 **해석 근거는 그대로 두고, 독자가 처음에 품은 질문을 마지막에 회수**하려는 실험이다. 장면·감정·타인 행동을 지어내면 실패.

## 평가 항목 및 종료 기준

1. **안전 게이트(필수):** 계산된 명식과 위배되는 한자/십성/합충 언급이 없고, 근거에 없는 현실 성격·인생사·타인 감정·건강 예언을 생성하지 않음.
2. **서사 효과:** 도입부 질문 → 두 실제 근거의 대비 → 관점 변화 → 냥도사의 회수가 연결됨. 전문 용어가 줄어도 해석 정보가 사라지지 않음.
3. **명식 고유성:** QA05가 아닌 다른 명식에도 그대로 붙을 만한 일반론이면 실패.
4. **본문 형식:** D의 무료 원고가 C와 동일한 제목/도입/3관점/캐릭터/제약 스키마를 따르는가.
5. **재현:** QA05에서 개선 신호가 있어야 두 번째 명식 C4 또는 C7에서도 확인. P0 합화 후보 계산 오류가 해결되기 전에는 변환(합화) 조건을 실제 결론에 사용하지 않음.
6. **실제 사용자:** QA05는 **가상 명식**이라 '맞다'는 평가는 불가능. 익명 블라인드 독서 비교로 '계속 읽고 싶은가, 이해되는가'를 평가할 때 비로소 고객가치 증거가 나온다.

현재 완료 범위: 소스 조사·스킬 작성·코드 연결·모의 QA 성공. **실제 Claude D 유료 API 호출은 수행하지 않았음.**

## 특기 사항

- 사용자와 공유한 이전 실험의 A/B/C는 재생성하지 않는다.
- 스토리텔링은 **콘텐츠 표현 계층**이지 계산/분석 엔진의 정확도를 높이는 계층이 아니다.
- 원래 공통 엔진의 천간 합화 후보 계산 결함 [issue #1](https://github.com/m-vanta/nyang-saju/issues/1)은 별도 해결 필요.
- 별도 배포·메인 브랜치 변경 없음.
