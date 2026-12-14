#!/usr/bin/env node
/**
 * MYOYEON: same-chart A (current free rules) / B (Claude direct)
 * / C (Claude with historical CORE-DOMAIN-DEEPEN method).
 *
 * No operational code is changed. Uses the repository's exact chart,
 * analysis and Finding loaders. Live calls: 2 max, only with --live.
 * Nothing is sent with --self-test or --inspect.
 */
import { readFileSync, writeFileSync, mkdirSync, readdirSync, existsSync } from "node:fs";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { loadEngine } from "./lib/load.mjs";
import { buildContext } from "./lib/readings.mjs";

const ROOT = dirname(fileURLToPath(import.meta.url));
const MODEL = "claude-sonnet-5-5";
const MAX_TOKENS = 2200;
const VERSION = "same-chart-method-pilot-1";
const STORY_SKILL = readFileSync(resolve(ROOT,"skills/myoyeon-narrative/SKILL.md"),"utf8");
const BASE_SYSTEM = [
  "너는 묘연 사주 콘텐츠의 한국어 풀이 작가다.",
  "명식·사실·근거는 입력의 동일한 규칙 엔진에서 계산했다. 명식을 재계산하지 않는다.",
  "기존 무료 원고는 제공하지 않는다. 새 풀이를 독립적으로 작성한다.",
  "전통 명리 해석은 경험적 성격 진단이 아니다. 실제 성격·행동·타인의 마음·사건·미래를 확인했다고 단정하지 않는다.",
  "입력 facts는 계산 사실, interpretation_candidates는 전통 해석의 미확정 후보이다. 이 둘을 혼동하지 않는다.",
  "출력의 각 관점에는 실제로 제공된 finding ID를 1개 이상 넣고, 실제 본문과 인용이 연결되도록 한다.",
  "사용자에게 자기 성격을 선택시키거나 실제 경험을 고백하도록 요구하지 않는다.",
  "무료 풀이만 작성한다. 직업·돈·건강·연애 사건을 예언하지 않는다.",
  "형식: 독자에게 친숙한 자연스러운 한국어 해요체, 일상 언어, 반복 없는 3가지 관점, 냥도사의 짧은 핵심 한마디.",
  "일반적 칭찬이나 바넘 효과를 피하고, 실제 정보가 없으면 판단 불가를 밝힌다.",
  "title 15~45자, intro 180~300자, perspectives 각 65~125자, cat_line 25~65자. 지나친 길이 늘리기 금지.",
  "JSON schema에 지정된 필드만 작성한다."
].join("\n");
const METHOD = [
  "이 조건에서만 다음 '과거 묘연 연구의 단계별 해석 방법'을 추가 적용한다. 이는 2026-12-08 CORE→DOMAIN→DEEPEN-v2 절차 요약이지 191개 지식 규칙이 승인되었다는 뜻이 아니다.",
  "CORE: 입력된 구조 간의 주요 대비 2~3개를 선별하라. 월지·통근·합충 해석 등이 후보라면 확정되지 않은 값을 단정하지 마라.",
  "DOMAIN: 성격/내면/관계 표현 중 입력 근거가 실제로 있는 영역만 고려하라. 각 영역의 판단은 관련된 finding ID로 뒷받침하라.",
  "DEEPEN: A=기존 근거에서 직접 나오는 구조, B=두 구조를 엮은 조건부 해석, C=근거가 닿지 않는 설명으로 내부 분류하라. 고객용 결과에는 C를 쓰지 않는다.",
  "단순 십성 개수 나열보다 서로 다른 기능이 동시에 놓였을 때 생기는 구분을 보여라. 조건과 반례를 한 문장에 묶어 전달하라.",
  "마지막에 결과를 검토하라: 같은 문단을 다른 명식에 붙여도 통한다면 더 구체적인 명식 근거를 찾고, 없으면 억지 개인화를 하지 마라.",
  "새롭게 '맞혔다'는 인상을 주기 위해 사람의 실제 행동·동기·관계 반응을 지어내지 않는다."
].join("\n");

const SCHEMA={
  type:"object",
  properties:{
    title:{type:"string"},
    intro:{type:"string"},
    perspectives:{type:"array",items:{
      type:"object",
      properties:{heading:{type:"string"},text:{type:"string"},finding_refs:{type:"array",items:{type:"string"}}},
      required:["heading","text","finding_refs"],additionalProperties:false
    }},
    cat_line:{type:"string"},
    limits:{type:"array",items:{type:"string"}}
  },
  required:["title","intro","perspectives","cat_line","limits"],
  additionalProperties:false
};
function args(){
 const a=process.argv.slice(2),o={mode:"inspect",fixture:"QA05"};
 for(let i=0;i<a.length;i++){
  if(a[i]==="--fixture")o.fixture=a[++i];
  else if(a[i]==="--inspect")o.mode="inspect";
  else if(a[i]==="--self-test")o.mode="self-test";
  else if(a[i]==="--live")o.mode="live";
  else if(a[i]==="--story-inspect")o.mode="story-inspect";
  else if(a[i]==="--story-live")o.mode="story-live";
  else if(a[i]==="--help")o.mode="help";
  else throw Error("알 수 없는 옵션: "+a[i]);
 }
 return o;
}
function safeReadFixture(id){
 const data=JSON.parse(readFileSync(resolve(ROOT,"fixtures/charts.json"),"utf8"));
 const found=data.charts.find(x=>x.id===id);
 if(!found)throw Error("사용 가능한 명식 ID: "+data.charts.map(x=>x.id).join(", "));
 if(!/^(QA\d\d|C\d|T\d\d)$/.test(id))throw Error("가상 테스트 명식만 지원");
 return found;
}
const normalize=x=>JSON.parse(JSON.stringify(x));
function factsOf(ctx){
 // No birth date/name/gender/paid copy goes to the model. These objects
 // are created once by the app's actual calculation/analysis implementation.
 const a=ctx.analysis||{};
 const selected=["monthCommand","deukryeong","deukji","roots","elementFacts",
   "geokguk","hapchong","flags"];
 const interpretations={};
 for(const k of selected)if(a[k]!==undefined)interpretations[k]=normalize(a[k]);
 const findings=ctx.findings.filter(f=>!/^PERIOD\.|^ORBIT\./.test(f.id)).map(f=>({
   id:f.id,claim:normalize(f.claim||{}),display:f.display?.short||"",
   polarity:f.polarity||"neutral",evidence:normalize(f.evidence||[])
 }));
 const chart=ctx.chart;
 return {
  day_master:chart.dayMasterName,
  pillars:Object.fromEntries(Object.entries(chart.pillars).map(([k,v])=>[k,v?.hanja||null])),
  surface_elements:normalize(chart.counts),
  ten_gods:normalize(chart.tenCount),
  interpretation_candidates:interpretations,
  findings
 };
}
function ruleFree(ctx){
 // The engine's current free output is used as-is except anonymising the
 // fixture display-name placeholder. Never send this output to Claude.
 const f=ctx.free;
 const anon=x=>ctx.names?String(x||"").split(ctx.names).join("손님"):String(x||"");
 const text=[f.def,f.essay,f.bombPublic,...(f.traits||[]).map(t=>t.label+" "+t.text)].join("\n").trim();
 return {title:f.name,intro:anon(f.def),essay:anon(f.essay),cat_line:anon(f.bombPublic),
   perspectives:(f.traits||[]).map(t=>({heading:anon(t.label),text:anon(t.text),finding_refs:t.refs||[]})),
   text:anon(text),source:"NyangRender.buildFree (same engine buildContext); name placeholder anonymized"};
}
function requestFor(facts,arm){
 if(arm!=="B"&&arm!=="C")throw Error("Unknown arm");
 const system=BASE_SYSTEM+(arm==="C"?"\n\n"+METHOD:"");
 const body={
   model:MODEL,max_tokens:MAX_TOKENS,thinking:{type:"between_tools"},
   system,messages:[{role:"user",content:JSON.stringify({
     purpose:"무료 개인 사주 풀이 1편",
     rule:"같은 입력·형식·분량. 기존 원고는 전송하지 않음.",
     facts
   })}],
   output_config:{effort:"high",format:{type:"json_schema",schema:SCHEMA}}
 };
 return body;
}
function audit(d,facts){
 const allowed=new Set(facts.findings.map(x=>x.id));
 const issues=[];
 if(!Array.isArray(d.perspectives)||d.perspectives.length!==3)issues.push("관점이 정확히 3개가 아님");
 let referenced=0;
 for(let i=0;i<(d.perspectives||[]).length;i++){
  const p=d.perspectives[i];
  if(!(p.finding_refs||[]).length)issues.push("관점 "+(i+1)+": 근거 없음");
  for(const id of p.finding_refs||[]){
   if(!allowed.has(id))issues.push("관점 "+(i+1)+": 존재하지 않는 근거 "+id);
   else referenced++;
  }
 }
 const all=[d.title,d.intro,d.cat_line,...(d.perspectives||[]).map(p=>p.heading+" "+p.text)].join(" ");
 if(/(100%|반드시|틀림없이|확실히|절대로)/.test(all))issues.push("미래/성격 확정적 어휘 검토");
 if(/(코인|주식|수술|암|소송).{0,16}(할 것이다|하세요|반드시)/.test(all))issues.push("민감 주제 단정 검토");
 return {issues,cited_count:referenced,quality_evaluated_by_human:false};
}
async function realCall(body,key){
 const res=await fetch("https://api.anthropic.com/v1/messages",{
  method:"POST",
  headers:{"x-api-key":key,"anthropic-version":"2026-10-21",
    "Content-Type":"application/json"},
  body:JSON.stringify(body),
  signal:AbortSignal.timeout(100000)
 });
 const data=await res.json();
 if(!res.ok)throw Error("Claude API "+res.status+": "+String(data.error?.message||"요청 실패").slice(0,200));
 const usage={input_tokens:data.usage?.input_tokens??null,
   output_tokens:data.usage?.output_tokens??null,
   thinking_tokens:data.usage?.output_tokens_details?.thinking_tokens??null};
 if(data.stop_reason!=="end_turn")return {error:"생성 중단: "+data.stop_reason,usage,doc:null};
 const txt=(data.content||[]).filter(x=>x.type==="text").map(x=>x.text).join("");
 let doc;
 try{doc=JSON.parse(txt)}catch{throw Error("Claude 구조화 JSON 파싱 실패 (추가 자동호출 없음)")}
 return {doc,usage};
}
function markdown(data){
 const lines=[
 "# 같은 명식 3방식 비교: "+data.fixture,
 "",
 "엔진: nyang-saju/src/* 단일 계산 문맥 / v="+VERSION,
 "실제 고객 데이터 없음. 규칙 기반 문장은 검증 완료된 개인 성격 진단이 아님.",
 "",
 "## A · 실제 규칙 엔진의 무료 풀이",
 "### "+data.A.title,
 data.A.intro,"",data.A.essay,"","> "+data.A.cat_line,
 ...data.A.perspectives.map(p=>"- **"+p.heading+"** "+p.text),
 "",
 "## B · Claude (동일 사실만)",
 resultSection(data.B),
 "",
 "## C · Claude (동일 사실 + 기존 CORE→DOMAIN→DEEPEN 방식)",
 resultSection(data.C),
 "",
 "## 결함·사용량",
 ...["B","C"].map(k=>"- "+k+": "+(!data[k]?"미실행":data[k].error?"API 호출 오류: "+data[k].error:!data[k].audit?"자동 구조검사 미수행":data[k].audit.issues.length?data[k].audit.issues.join("; "):"기본 JSON/근거 ID 구조 경고 0건 (해석의 타당성·개인화는 별도 검토 필요)")+
   " | 입력 "+(data[k]?.usage?.input_tokens??"미측정")+
   " / 출력 "+(data[k]?.usage?.output_tokens??"미측정")+
   " / 내부 추론 "+(data[k]?.usage?.thinking_tokens??"미측정")),
 "",
 "## 독립 검토 전 반드시 남길 판단",
 "- 같은 근거를 가진 세 출력이 어떤 새로운 *해석*을 내놓았는지",
 "- B→C에서 새로 나온 부분이 연구 방식에서 왔는지, 단순한 표현인지",
 "- 근거를 넘어선 실제 성격·심리·사건의 단정이 있는지",
 "- 읽고 싶은 정도(블라인드 독자 평가)와 명식 특이성",
 "- 191개 수집 지식의 효과는 이 실험으로 입증할 수 없음: 아직 KB 승인 항목 0개"
 ];
 return lines.join("\n");
}
function resultSection(r){
 if(!r)return "실험 미실행";
 if(r.error)return "실패: "+r.error;
 const d=r.doc;
 return ["### "+d.title,d.intro,...d.perspectives.map((p,i)=>
   "\n**"+(i+1)+". "+p.heading+"**\n"+p.text+"\n근거: "+p.finding_refs.join(", ")),
   "> "+d.cat_line,"제약: "+(d.limits||[]).join(" / ")].join("\n\n");
}
function existingC(id, A) {
 const dir=resolve(ROOT,"out");
 if(!existsSync(dir))return null;
 const dirs=readdirSync(dir).filter(n=>n.startsWith("same-chart-"+id+"-")).sort().reverse();
 for(const name of dirs){
  const file=resolve(dir,name,"result.json");
  if(!existsSync(file))continue;
  let data;try{data=JSON.parse(readFileSync(file,"utf8"))}catch{continue}
  if(data.fixture!==id || data.version!==VERSION || !data.C?.doc || !data.A)continue;
  // Required for a fair comparison. Baseline text cannot change between runs.
  if(JSON.stringify(data.A)!==JSON.stringify(A))continue;
  return {source_file:file,doc:data.C.doc,usage:data.C.usage,audit:data.C.audit};
 }
 return null;
}
function storyReport(data){
 const lines=[
  "# 묘연 스토리텔링 스킬 D 실험 · "+data.fixture,
  "",
  "이전 실험 C와 동일한 명식·동일한 CORE→DOMAIN→DEEPEN 지시·동일 모델·동일 출력 규격. **차이 변수는 스토리텔링 스킬 추가뿐**.",
  "이 결과는 독자 평가가 아닌 원고 대조용입니다. 가상 개인의 실제 성격·사건을 입증하지 않습니다.",
  "",
  "## 기준 C · 명리 방법론만 사용 (이전 실행 출력)",
  resultSection(data.C),
  "",
  "## 후보 D · 같은 방법론 + 묘연 스토리텔링 스킬",
  resultSection(data.D),
  "",
  "## 출처 및 토큰 사용",
  "- 기존 C 원본: "+data.baseline_source,
  "- 적용한 스킬: `skills/myoyeon-narrative/SKILL.md` (공개 MIT 스킬들의 기법을 묘연에 맞춰 재작성)",
  "- 동일 모델: "+MODEL+", 출력 상한 "+MAX_TOKENS,
  "- C 토큰 (입력/출력): "+(data.C?.usage?.input_tokens??"?")+"/"+(data.C?.usage?.output_tokens??"?"),
  "- D 토큰 (입력/출력): "+(data.D?.usage?.input_tokens??"?")+"/"+(data.D?.usage?.output_tokens??"?"),
  "- D 기본 출력/근거 ID 경고: "+(data.D?.audit?.issues?.join("; ")||data.D?.error||"0건 (의미 검증 아님)"),
  "",
  "## 사람이 평가해야 할 항목 (실제 독자 블라인드 평가 전 미확정)",
  "- [ ] 처음 두 문장에서 계속 읽고 싶은 질문이 생기는가?",
  "- [ ] 명식의 최소 두 근거가 이야기 중간의 관점 전환을 실제로 뒷받침하는가?",
  "- [ ] C의 전문 용어 나열보다 이해하기 쉬우면서 **정보를 잃지 않았는가**?",
  "- [ ] 이야기 속에 명식으로 확인할 수 없는 인물 경험·감정·상대 행동이 끼어들지 않았는가?",
  "- [ ] 냥도사의 마지막 한마디가 첫 질문을 회수하며 식상한 격언이 아닌가?",
  "- [ ] 같은 원고를 다른 명식에 붙이면 어색할 만큼 명식 고유의 단서가 남는가?",
  "",
  "## 종료 기준",
  "자동 출력 검사 합격이나 한 번의 흥미로운 문장만으로 AI 도입 확정 금지. 동일 A/C 대비 사람 읽기 점검 뒤 결정."
 ];
 return lines.join("\n");
}
async function main(){
 const o=args();
 if(o.mode==="help"){
  console.log("node tests/ai-compare/myoyeon-pilot.mjs --self-test | --fixture QA05 --story-inspect | --fixture QA05 --story-live");
  return;
 }
 const fixture=safeReadFixture(o.fixture);
 const E=loadEngine();
 const ctx=buildContext(E,fixture);
 const facts=factsOf(ctx);
 const A=ruleFree(ctx);
 const B=requestFor(facts,"B"),C=requestFor(facts,"C");
 // Zero-cost invariants before any paid call.
 if(B.messages[0].content!==C.messages[0].content)throw Error("B/C 명식 입력 불일치");
 if(B.model!==C.model||B.max_tokens!==C.max_tokens)throw Error("B/C 모델/상한 불일치");
 if(JSON.stringify(facts).includes('"birth"'))throw Error("생년월일이 외부 입력에 포함됨");
 if(!facts.findings.length||!A.perspectives.length)throw Error("무료 엔진 원고/근거 로드 실패");
 if(o.mode==="self-test"||o.mode==="inspect"){
  console.log("PASS: same engine, one chart, actual free baseline, B/C identical facts; no API calls");
  console.log("가상 명식:",o.fixture,"근거 "+facts.findings.length+"개",
    "B/C 공통 입력 "+B.messages[0].content.length+"자");
  console.log("A (규칙 엔진 무료 원고):\n"+markdown({fixture:o.fixture,A,B:null,C:null}).split("## B ·")[0]);
  if(o.mode==="inspect")console.log("다음 (선택): 동일 터미널에서 --live를 명시해야 Claude 2회 호출");
  return;
 }
 const D={...C,system:C.system+"\n\n=== Myoyeon narrative skill: test D only ===\n"+STORY_SKILL};
 if(C.model!==D.model||C.max_tokens!==D.max_tokens||
    C.messages[0].content!==D.messages[0].content)throw Error("C/D 모델·명식 입력 불일치");
 if(o.mode==="story-inspect"||o.mode==="story-live"){
  const previous=existingC(o.fixture,A);
  if(!previous)throw Error("동일 명식·동일 규칙 원고의 이전 C 원본(result.json)이 없습니다. 먼저 기존 실험 out/ 디렉터리를 확인하세요. API 호출 안 함.");
  if(o.mode==="story-inspect"){
   console.log("PASS: old C restored, identical chart data/model/JSON schema, story skill D is the ONLY changed variable. API calls 0.");
   console.log("명식:",o.fixture,", 기존 C 파일:",previous.source_file);
   console.log("C 시스템 규칙 "+C.system.length+"자 / D 전체 규칙 "+D.system.length+"자 / 원본 명식 "+D.messages[0].content.length+"자");
   console.log("다음: --story-live 는 Claude 1회 호출. 스킬은 API 메시지에 명시적으로 추가되며, 제3자 코드는 실행하지 않음.");
   return;
  }
  const key=process.env.MYOYEON_ANTHROPIC_API_KEY;
  if(!key)throw Error("MYOYEON_ANTHROPIC_API_KEY 미설정. 키를 채팅·코드에 노출하지 마세요.");
  const result={version:VERSION,fixture:o.fixture,baseline_source:previous.source_file,
    C:{doc:previous.doc,usage:previous.usage,audit:previous.audit},D:null};
  const outdir=resolve(ROOT,"out","storytelling-"+o.fixture+"-"+new Date().toISOString().replace(/[:.]/g,"-"));
  mkdirSync(outdir,{recursive:true});
  try {
   const answer=await realCall(D,key); // Exactly one API call, no retries.
   result.D={...answer,audit:answer.doc?audit(answer.doc,facts):null};
  }catch(e){result.D={error:String(e.message||e),usage:null,doc:null}}
  writeFileSync(resolve(outdir,"result.json"),JSON.stringify(result,null,2),"utf8");
  const report=storyReport(result);
  writeFileSync(resolve(outdir,"report.md"),report,"utf8");
  console.log(report);
  console.log("\n결과 폴더: "+outdir);
  console.log("실제 비용은 Anthropic Console 확인. 코드만 적용했다고 품질 향상을 입증한 것이 아님.");
  return;
 }
 if(o.mode!=="live")throw Error("실행 모드 오류");
 const key=process.env.MYOYEON_ANTHROPIC_API_KEY;
 if(!key)throw Error("MYOYEON_ANTHROPIC_API_KEY 미설정. 키를 코드/채팅에 노출하지 마세요.");
 // Exactly 2 requests; no retry, no automatic judge, no extra validation calls.
 const result={version:VERSION,fixture:o.fixture,engine_source:"nyang-saju/main-derived",
  A,B:null,C:null};
 const outdir=resolve(ROOT,"out","same-chart-"+o.fixture+"-"+new Date().toISOString().replace(/[:.]/g,"-"));
 mkdirSync(outdir,{recursive:true});
 for(const arm of ["B","C"]){
  const body=arm==="B"?B:C;
  try{
   const answer=await realCall(body,key);
   result[arm]={...answer,audit:answer.doc?audit(answer.doc,facts):null};
  }catch(e){
   result[arm]={error:String(e.message||e),usage:null,doc:null};
  }
  writeFileSync(resolve(outdir,"result.json"),JSON.stringify(result,null,2),"utf8");
  if(result[arm].error){
   console.log(arm+" 실패: "+result[arm].error+" / 무조건 재호출하지 마세요.");
   break;
  }
 }
 const md=markdown(result);
 writeFileSync(resolve(outdir,"report.md"),md,"utf8");
 console.log(md);
 console.log("\n파일 위치: "+outdir);
 console.log("실제 결제는 Anthropic Console 사용량 참조. 결과 파일은 GitHub에 올리지 마세요.");
}
main().catch(e=>{console.error("실험 중단: "+String(e.message||e));process.exitCode=1;});
