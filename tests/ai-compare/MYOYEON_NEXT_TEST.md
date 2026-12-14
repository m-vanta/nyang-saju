# 묘연 다음 실험 · 동일 명식 A/B/C 비교 (2026-12-14)

**현재 질문:** 기존 공통 사주 엔진의 무료 콘텐츠 대비, Claude를 사용하면 더 깊고 재미있는 풀이가 만들어지는가? 그리고 Claude에 기존 CORE→DOMAIN→DEEPEN 해석 *절차*를 추가할 때 추가 개선이 있는가?

이 문서는 기존 엔진을 분리·교체하거나 묘연 운영을 바꾸라는 설계안이 아닙니다. **냥도사 사주 코드를 한 번 계산하고 그 결과를 세 비교군에 재사용**하는 단기 실험입니다. 묘연은 결국 이 공통 엔진을 직접 사용하도록 통합해야 합니다. 코드 통합은 아직 수행하지 않았습니다.

## 비교군과 통제 변수

| 군 | 원문 생성 | 입력 | 모델 호출 |
|---|---|---|---|
| A · 현재 무료 콘텐츠 | `NyangRender.buildFree`의 실 데이터(문장 조립), 명식 엔진과 같은 `buildContext` | 같은 명식 | 0회 |
| B · Claude 기본 | 같은 명식·`analysis`·`Finding`에서 *독립적으로* 풀어쓰기 | A와 계산 근거 같음. **A 원고는 AI에 안 보임** | 1회 |
| C · Claude + 방법론 | B와 **정확히 동일한 JSON 입력**, 동일 모델·출력 규격. CORE→DOMAIN→DEEPEN-v2 판단 순서만 시스템 지시에 추가 | B와 동등 | 1회 |

A의 글자 수·문단 구조는 현재 운영 규칙 원고 그대로이고, B/C는 같은 3관점 무료 원고를 요구합니다. 따라서 **A와 B의 분량까지 완전 동등하게 통제한 실험은 아닙니다.** B와 C 사이에서는 입력 사실과 출력 규격을 동일하게 유지했습니다.

### 해석 방식의 범위

- C가 적용하는 것은 `m-vanta/myoyeon`의 `knowledge-base:experiments/customer-quality/prompts/{CORE,DOMAIN,DEEPEN-v2}.md`에서 추출한 **판단 절차 요약**입니다.
- **명리학 지식베이스 191개 항목을 전부 모델에 전달하지 않습니다.** 2026-12-05 현재 이 항목들은 전부 `APPROVAL=PENDING`; 수집·출처 확인은 운영에 사용할 정확성 승인과 다릅니다.
- 그러므로 이번 B↔C는 *방법론 가설의 효과*만 검증하며, 수집한 **191개 지식 전체의 실효성 검증은 아닙니다.**
- 다음 단계는 B↔C가 실제로 차이를 보이고, 현재 원국 분석의 범위를 더 깊게 할 필요가 확인됐을 때, 같은 학파·직접 출처·적용 조건·독립 검토가 가능한 규칙을 1~3개 선별하여 KB 포함군을 따로 테스트합니다.
- 사주에서 실제 행동·성격의 경험적 타당성이 입증된 것은 아니므로, 검토는 '전통 해석에 대한 근거 충실성'과 '읽는 재미'를 구분합니다.

## 단 한 명식으로 시작 (API 비용 0원 단계)

맥 터미널:

```bash
cd ~
git clone --branch experiment/same-chart-claude-method-20261214 --single-branch https://github.com/m-vanta/nyang-saju.git
cd nyang-saju
node tests/ai-compare/myoyeon-pilot.mjs --self-test
node tests/ai-compare/myoyeon-pilot.mjs --fixture QA05 --inspect
```

- 로컬에 이미 `~/nyang-saju`가 있다면 중복 clone하지 말고 별도 작업트리/브랜치로 진행. 기존 운영 작업 디렉터리나 main 변경 금지.
- `--self-test`는 명식 계산 연결과 B/C 동일 입력을 확인할 뿐, **명식의 외부 정확성이나 AI 품질을 증명하지 않습니다.**
- `--inspect`는 현재 앱의 무료 문장을 확인하며, Claude 호출이 없어 **추가 API 비용 0원**입니다.
- 기본 모드는 `--inspect`로 지정해 실수로 유료 요청을 보내지 않도록 했습니다.

## 딱 한 명식의 Claude 실호출 (2회)

무료 점검 결과가 정상일 때 동일 터미널에서 API 키를 설정:

```bash
if [[ -z "$MYOYEON_ANTHROPIC_API_KEY" ]]; then
  read -rs 'MYOYEON_ANTHROPIC_API_KEY?Claude API 키 입력: '
  echo
  export MYOYEON_ANTHROPIC_API_KEY
fi
node tests/ai-compare/myoyeon-pilot.mjs --fixture QA05 --live
```

- **한 번** 실행하면 B와 C 각각 1건, 최대 **2회** Claude 요청. 자동 재시도와 유료 AI 자기채점 없음.
- 결과는 로컬 `tests/ai-compare/out/same-chart-*/report.md`와 `result.json`에 저장. 개인정보/키는 API 메시지에 포함하지 않음. 실험 후 파일은 GitHub에 커밋하지 말 것.
- 성공/실패 및 토큰 수를 표기하고, **일반적 표현·실제 해석 심화·무근거 행동 추론**을 분리해 비교해야 함. 코드의 근거 ID 검사만으로 품질 승인하지 않음.
- C만 실패하면 추가 비용을 써서 재시도하지 않고 출력·토큰·오류 원인을 먼저 확인.
- 초회 QA05 이후 결과가 의미 있으면 **C4(합·충 동시에)**, **C7(표면 0·지장간 존재)** 순으로 사례를 확장. 실제 성격 데이터로 검증하기 전까지는 전부 가상 명식.
- **Claude 비용 2회 발생**: 정확한 원화 비용은 호출 뒤 사용한 입력·출력 토큰과 Anthropic Console 청구 내역으로 계산.

## 사전 결함과 근거

1. `tests/ai-compare/run.mjs --mode live`는 기존 Worker `/api/compare`가 필요하고 judge 실호출도 미구현이라 **그대로 실행하면 안 됩니다.** 이번 `myoyeon-pilot.mjs`는 독립적 Node API 호출 두 번만 사용하며 기존 하네스를 수정하지 않습니다.
2. 묘연 main 앱 V3는 사주 계산 정보를 풍부하게 콘텐츠에 반영하지 못했습니다(2026-12-04 감사, 같은 일간 2명 텍스트 유사도 97.92%). 따라서 A는 *냥도사 규칙 엔진 현재 무료*입니다. **이 A가 곧 묘연 운영 V3와 완전히 동일한 결과라는 뜻이 아닙니다.**
3. M-1B 수정 엔진 `natal/2.4`는 `m-vanta/myoyeon` 검증 브랜치에서 68/68 통과로 기록됐지만 운영 main에 병합되지 않은 상태입니다. 이번 비교는 `nyang-saju` repo의 코드 1개로 B/C 조건을 통제하는 시험이지, **M-1B가 묘연 운영에 통합되었다는 검증이 아닙니다.**
4. 실제 출생정보 없이 가상 입력만 사용. KST 절기 경계·진태양시·자시 규약에 따른 불확실성은 별도 검토.

## 사람이 비교할 때 체크할 질문

| 평가 축 | 합격 판단 |
|---|---|
| 사실 보존 | 만세력 계산 및 근거 ID, 전통 해석/미확정 구분 |
| 개인화 | 일간/오행 숫자만 나열하지 않고 명식 고유 요소의 대비가 있는가 |
| 새로운 통찰 | 같은 명리 구조에서 새로운 조건/관계 해석이 실제로 생겼는가 |
| 환각 | 근거 없는 실제 성향·과거·타인 반응·미래 사건을 단정하지 않는가 |
| 가독성 | 뜻이 명료하고 흥미로우며 문장 반복이 적은가 |
| 비용 대비 가치 | B→C 개선이 단순한 분량 증가가 아니며 다음 명식에서도 재현되는가 |

**첫 실험 종료 조건:** A/B/C 원고와 각 인용 근거를 확보해 사람 검수 결과를 기록한다. 모델 자기평가나 내부 한 번의 성공을 고객 적중/운영 승인으로 간주하지 않는다.

## 참조

- 묘연 지식베이스: https://github.com/m-vanta/myoyeon/tree/knowledge-base/knowledge/myeongri
- 기존 CORE/DOMAIN/DEEPEN-v2:
  - https://github.com/m-vanta/myoyeon/tree/knowledge-base/experiments/customer-quality/prompts
- 냥도사 동일 계산 기반 비교: `tests/ai-compare/lib/{load,readings}.mjs`
- 현재 규칙 무료 원고: `src/render/select.js`의 `buildFree()`
- 이번 진단 파일: `tests/ai-compare/myoyeon-pilot.mjs`
