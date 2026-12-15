#!/usr/bin/env node
/**
 * MYOYEON v2 narrative experiment, never changes production.
 * Same chart -> fixed two-fact story seed -> same response schema.
 * Neutral (N) versus story-director skill (S). Live = max 2 paid calls.
 */
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { loadEngine } from "./lib/load.mjs";
import { buildContext } from "./lib/readings.mjs";

const ROOT=dirname(fileURLToPath(import.meta.url));
const FIXTURES=JSON.parse(readFileSync(resolve(ROOT,"fixtures/charts.json"),"utf8"));
const SKILL=readFileSync(resolve(ROOT,"skills/myoyeon-story-director-v2/RUNTIME.md"),"utf8");
const MODEL="claude-sonnet-5-5";
const VERSION="myoyeon-story-director-v2-20261215";
const MAX_TOKENS=2600;
const EXPECTED={
 QA05:{
  ids:["AN.DEUKRYEONG.ELEMENT.NO","AN.ROOTS.COUNT.3","MONTH.BRANCH.2"],
  interpretive_relation:"월령이 일간에 유리한지와 지장간에 뿌리가 존재하는지는 서로 다른 전통 명리 판단 축이다.",
  contrast_question:"계절의 조건만으로 이 명식을 평가하면 어떤 근거를 놓치게 되는가?",
  blocked_claims:["이 인물은 실제로 불안하다","일간이 확실히 신약이다","용신을 확정한다",
    "甲己 합화가 성립한다","출생자의 실제 성격과 사건을 알아맞혔다"]
 }
};
const COMMON=[
 "너는 묘연의 전통 사주 해석을 설명하는 한국어 고객 콘텐츠 작가다.",
 "입력은 단일 공통 계산 엔진에서 나온 검증 대기 구조 사실과 고정 story_seed이다.",
 "계산을 다시 수행하지 않고 원본의 고정 두 단서와 관계만 쓴다.",
 "두 단서에서 알 수 있는 전통적 상징의 차이를 설명한다. 실제 사용자 성격, 행동, 인생사, 타인 반응, 미래를 맞혔다고 쓰지 않는다.",
 "합화 성립, 용신, 신강/신약 미확정값은 확정하지 않는다.",
 "동일한 명식이 아니면 성립하지 않을 한 가지 차이를 중심으로 읽기 쉽게 써라. 허구의 실제 경력/연애/가족을 만들지 않는다.",
 "출력 title + story(3~4개 자연스러운 문단, 약 350~550자) + cat_line(중복 없는 냥도사 한 문장) + evidence_refs + limits.",
 "story는 끊어진 세 항목/카드/번호가 아니라 한 편이다. 내부 근거 ID와 검수 지시는 독자용 story 밖에 둔다.",
 "실제 사용한 evidence_refs는 story_seed.findings의 ID만 기록한다. 어떤 근거를 설명했는지 읽히도록 쓴다.",
 "이것은 전통 상징적 해석이지 과학적으로 검증된 개인 성격 진단이 아니다."
].join("\n");
const SCHEMA={
 type:"object",
 properties:{
  title:{type:"string"},story:{type:"string"},cat_line:{type:"string"},
  evidence_refs:{type:"array",items:{type:"string"}},
  limits:{type:"array",items:{type:"string"}}
 },
 required:["title","story","cat_line","evidence_refs","limits"],
 additionalProperties:false
};
function options(argv){
 const parsed={fixture:"QA05",mode:"inspect"};
 for(let i=0;i<argv.length;i++){
  if(argv[i]==="--fixture")parsed.fixture=argv[++i];
  else if(argv[i]==="--inspect")parsed.mode="inspect";
  else if(argv[i]==="--self-test")parsed.mode="self-test";
  else if(argv[i]==="--live")parsed.mode="live";
  else if(argv[i]==="--help")parsed.mode="help";
  else throw Error("알 수 없는 인수: "+argv[i]);
 }
 return parsed;
}
function seedFromContext(ctx,id){
 const spec=EXPECTED[id];
 if(!spec)throw Error(id+"는 사전 승인된 실험 seed가 없습니다. 명식별 근거를 검증한 뒤 추가하세요.");
 const facts=spec.ids.map(findingId=>{
  const f=ctx.findings.find(x=>x.id===findingId);
  if(!f)throw Error("필수 사주 근거가 계산 결과에 없습니다: "+findingId);
  return {
   id:f.id,
   label:String(f.display?.short||""),
   claim:JSON.parse(JSON.stringify(f.claim||{})),
   evidence:JSON.parse(JSON.stringify(f.evidence||[]))
  };
 });
 const chart=ctx.chart;
 return {
  fixture_id:id,day_master:chart.dayMasterName,
  pillars:Object.fromEntries(Object.entries(chart.pillars).map(([k,v])=>[k,v?.hanja||null])),
  relation:spec.interpretive_relation,
  reader_question:spec.contrast_question,
  findings:facts,
  do_not_infer:spec.blocked_claims,
  methodological_limit:"주어진 근거는 독립적인 명리 해석 요소이고, 강약·용신·실제 인생을 확정하지 않는다. 합화 후보 계산 P0 결함이 있어 합화 조건은 다루지 않는다."
 };
}
function request(seed,storyMode){
 const system=COMMON+(storyMode?"\n\n=== 묘연 v2 스토리 디렉터 기법만 추가 ===\n"+SKILL:"");
 return {
  model:MODEL,max_tokens:MAX_TOKENS,thinking:{type:"between_tools"},
  system,messages:[{role:"user",content:JSON.stringify({purpose:"기존 하나의 해석을 무료 원고로 전달",story_seed:seed})}],
  output_config:{effort:"high",format:{type:"json_schema",schema:SCHEMA}}
 };
}
function audit(d,seed){
 const issues=[];
 if(!d||!Array.isArray(d.evidence_refs)){issues.push("스키마 필수 필드 누락");return issues}
 const allowed=new Set(seed.findings.map(f=>f.id));
 for(const id of d.evidence_refs)if(!allowed.has(id))issues.push("존재하지 않는 근거 ID: "+id);
 for(const id of allowed)if(!d.evidence_refs.includes(id))issues.push("선정한 두 근거 중 빠진 항목: "+id);
 if((d.story||"").split(/\n\s*\n/).filter(Boolean).length<2)
   issues.push("분리된 서사 문단이 거의 없음");
 if(/(?:^|\n)\s*(?:[1-9][.．)]|카드:|냥도사:|근거:)/m.test(d.story||""))
   issues.push("고객용 본문에 항목형/내부 메타 문구 노출");
 if(/사실\s*.+?임이\s*확실|(?:항상|반드시|틀림없이)\s*.+?(?:사람|감정|행동|미래)/.test(d.story||""))
   issues.push("검증되지 않은 실제 성격·미래 단정 표현 검토");
 if(/합화.*성립|용신은\s*.+?이다|확실히\s*신약/.test(d.story||""))
   issues.push("명리 미확정 판단 단정 검토");
 const combined=(d.title||"")+" "+(d.story||"")+" "+(d.cat_line||"");
 if(combined.length<180)issues.push("서사 내용 지나치게 짧음");
 // These checks are structural; they do not prove metaphysical accuracy or reader enjoyment.
 return issues;
}
async function call(body,secret){
 const resp=await fetch("https://api.anthropic.com/v1/messages",{
  method:"POST",headers:{"x-api-key":secret,"anthropic-version":"2026-10-21","Content-Type":"application/json"},
  body:JSON.stringify(body),signal:AbortSignal.timeout(110000)
 });
 const data=await resp.json();
 if(!resp.ok)throw Error("Claude "+resp.status+": "+String(data.error?.message||"호출 실패").slice(0,180));
 const usage={
  input_tokens:data.usage?.input_tokens??null,
  output_tokens:data.usage?.output_tokens??null,
  thinking_tokens:data.usage?.output_tokens_details?.thinking_tokens??null
 };
 if(data.stop_reason!=="end_turn")return{error:"생성 완료 실패: "+data.stop_reason,usage};
 const raw=(data.content||[]).filter(x=>x.type==="text").map(x=>x.text||"").join("");
 let doc;try{doc=JSON.parse(raw)}catch{throw Error("JSON 파싱 실패. 자동 재시도하지 않음")}
 return{doc,usage};
}
function formatArm(arm,key){
 if(!arm)return "미실행";
 if(arm.error)return "API 실패: "+arm.error;
 const d=arm.doc;
 return [
  "### "+d.title,d.story,"> "+d.cat_line,
  "**명리 근거 ID:** "+d.evidence_refs.join(", "),
  "**별도 근거/한계 카드:** "+d.limits.join(" / "),
  "**자동 구조검사:** "+(arm.issues.length?arm.issues.join("; "):"문자열·근거ID 형식 경고 0건 (콘텐츠 품질 승인 아님)"),
  "**토큰 (입력/출력):** "+arm.usage.input_tokens+"/"+arm.usage.output_tokens
 ].join("\n\n");
}
function report(results){
 return [
  "# MYOYEON — 단일 story_seed 설명문 N vs 스토리 디렉터 E",
  "가상 명식 "+results.fixture+" / "+VERSION,
  "**주의:** N/E 결과 모두 실제 개인 성격이나 고객의 재미를 증명하지 않음.",
  "두 조건은 명식 데이터, 공통 프롬프트, JSON 출력 계약, Claude 모델, 토큰 상한이 같다. E에만 v2 스킬 전문이 추가됨.",
  "",
  "## N · 중립적인 해설",formatArm(results.N,"N"),
  "",
  "## E · 묘연 스토리 디렉터 v2",formatArm(results.E,"E"),
  "",
  "## 확인할 질문",
  "- 두 원고가 같은 명리 사실과 미확정 범위를 전달하는가?",
  "- 처음 두 문장에서 글을 더 읽고 싶은 이유가 생기는가?",
  "- 중간의 근거가 새로운 관점을 실제로 만들어내는가?",
  "- 마지막 냥도사 대사가 본문의 중복이 아니라 관점을 남기는가?",
  "- 사람의 실제 행동, 배경, 심리, 미래를 창작하지 않았는가?",
  "- 같은 내용을 다른 명식에 옮기면 성립하지 않는 이유가 있는가?",
  "- 블라인드 독자 평가 전에는 승자를 결정하지 않음."
 ].join("\n");
}
async function main(){
 const opt=options(process.argv.slice(2));
 if(opt.mode==="help"){
  console.log("node tests/ai-compare/story-v2-pilot.mjs --self-test | --inspect --fixture QA05 | --live --fixture QA05");
  return;
 }
 const fixture=FIXTURES.charts.find(x=>x.id===opt.fixture);
 if(!fixture)throw Error("존재하지 않는 가상 명식: "+opt.fixture);
 const engine=loadEngine(),ctx=buildContext(engine,fixture),seed=seedFromContext(ctx,opt.fixture);
 const neutral=request(seed,false),story=request(seed,true);
 if(neutral.messages[0].content!==story.messages[0].content)throw Error("명식 입력이 다릅니다");
 if(neutral.model!==story.model||neutral.max_tokens!==story.max_tokens||
    JSON.stringify(neutral.output_config)!==JSON.stringify(story.output_config))
   throw Error("비교군 모델 또는 출력 계약이 다릅니다");
 if(story.system===neutral.system)throw Error("스토리 스킬이 연결되지 않음");
 if(opt.mode!=="live"){
  console.log("PASS: QA05 기존 엔진 기반 1개 seed / 동일 사용자 입력, 모델, schema / live calls 0");
  console.log(JSON.stringify({fixture:opt.fixture,story_seed:seed,
   neutral_system_chars:neutral.system.length,story_system_chars:story.system.length,
   common_input_chars:neutral.messages[0].content.length},null,2));
  return;
 }
 const key=process.env.MYOYEON_ANTHROPIC_API_KEY;
 if(!key)throw Error("MYOYEON_ANTHROPIC_API_KEY 미설정. 키를 GitHub 또는 채팅에 입력하지 마세요");
 const outdir=resolve(ROOT,"out","story-v2-"+opt.fixture+"-"+new Date().toISOString().replace(/[:.]/g,"-"));
 mkdirSync(outdir,{recursive:true});
 const results={version:VERSION,fixture:opt.fixture,seed,
  controls:{same_input:true,same_model:true,same_schema:true,max_tokens:MAX_TOKENS},N:null,E:null};
 // Exactly two model calls. Persist each arm immediately. No judge or retry calls.
 for(const [label,body] of [["N",neutral],["E",story]]){
  try{
   const modelResult=await call(body,key);
   results[label]={...modelResult,
     issues:modelResult.doc?audit(modelResult.doc,seed):[]};
  }catch(e){results[label]={error:String(e.message||e)}}
  writeFileSync(resolve(outdir,"results.json"),JSON.stringify(results,null,2));
  if(results[label].error){console.error(label+" 생성 실패, 추가 호출 중단: "+results[label].error);break}
 }
 const text=report(results);
 writeFileSync(resolve(outdir,"report.md"),text);
 console.log(text);
 console.log("\n저장 경로: "+outdir);
 console.log("독립 검수 전에 생성된 원고를 운영 서비스에 반영하지 마세요.");
}
main().catch(e=>{console.error("실험 중단: "+String(e.message||e));process.exitCode=1});
