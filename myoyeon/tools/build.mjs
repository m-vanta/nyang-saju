#!/usr/bin/env node
/* ==========================================================================
   tools/build.mjs — 정적 빌드 점검
   --------------------------------------------------------------------------
   이 앱은 빌드 산출물 없이 그대로 배포되는 정적 사이트입니다. 대신 배포 전에
   ① 모든 로컬 참조 파일이 있는지 ② 모든 스크립트가 문법적으로 유효한지
   ③ 화면에서 쓰는 고양이 자산이 모두 있는지 ④ 개인정보가 콘솔/URL로 새지
   않는지 를 확인하고, build-info.json 을 남깁니다.
   ========================================================================== */
import { readFileSync, writeFileSync, existsSync, statSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { dirname, join, resolve } from 'node:path';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const problems = [];
const notes = [];

function fail(msg) { problems.push(msg); }

/* 1) index.html 참조 확인 ------------------------------------------------ */
const html = readFileSync(join(root, 'index.html'), 'utf8');
const refRe = /(?:src|href)="([^"#][^"]*)"/g;
const refs = new Set();
let m;
while ((m = refRe.exec(html))) {
  const url = m[1];
  if (/^(https?:)?\/\//.test(url) || url.startsWith('data:')) continue;
  refs.add(url);
}
let totalBytes = 0;
for (const ref of refs) {
  const p = join(root, ref);
  if (!existsSync(p)) { fail(`index.html 이 참조하는 파일이 없습니다: ${ref}`); continue; }
  totalBytes += statSync(p).size;
}
notes.push(`index.html 로컬 참조 ${refs.size}개 확인`);

/* 2) 스크립트 문법 ------------------------------------------------------- */
const scripts = [...refs].filter((r) => r.endsWith('.js'));
for (const s of scripts) {
  try {
    execFileSync(process.execPath, ['--check', join(root, s)], { stdio: 'pipe' });
  } catch (e) {
    fail(`문법 오류: ${s}\n${e.stderr ? e.stderr.toString() : e.message}`);
  }
}
notes.push(`스크립트 ${scripts.length}개 문법 확인`);

/* 3) 팔자 고양이 10종 자산 ---------------------------------------------- */
const typesSrc = readFileSync(join(root, 'data/types.js'), 'utf8');
const faces = [...typesSrc.matchAll(/face:\s*'([^']+)'/g)].map((x) => x[1]);
if (faces.length !== 10) fail(`팔자 고양이 자산이 10개가 아닙니다: ${faces.length}`);
for (const f of faces) {
  if (!existsSync(join(root, 'assets/faces/white', f))) fail(`흰 배경 고양이 자산이 없습니다: assets/faces/white/${f}`);
}
notes.push(`팔자 고양이 자산 ${faces.length}종 확인`);

/* 4) 개인정보가 콘솔·URL로 새지 않는지 ---------------------------------- */
const appFiles = ['app/core.js', 'app/taeguk.js', 'app/views-home.js', 'app/views-core.js', 'app/views-more.js', 'app/boot.js'];
for (const f of appFiles) {
  const src = readFileSync(join(root, f), 'utf8');
  if (/console\.(log|info|debug|warn)\(/.test(src)) fail(`${f}: console 출력이 남아 있습니다`);
  if (/location\.search|URLSearchParams/.test(src)) fail(`${f}: 쿼리스트링 사용 흔적이 있습니다`);
  const hashLines = src.split('\n').filter((l) => l.includes('location.hash') && l.includes('='));
  for (const line of hashLines) {
    if (/birth|profile\.(name|area)|values|musts/.test(line)) fail(`${f}: 해시에 개인정보가 들어갈 수 있는 식이 있습니다 → ${line.trim()}`);
  }
}
notes.push('콘솔 출력 · 쿼리스트링 · 개인정보 해시 노출 점검');

/* 5) 필수 화면 라우트 ---------------------------------------------------- */
for (const route of ['home', 'onboard', 'map', 'orbit', 'person', 'preview', 'cards', 'link', 'invite', 'apply']) {
  const all = appFiles.map((f) => readFileSync(join(root, f), 'utf8')).join('\n');
  if (!all.includes(`define('${route}'`)) fail(`라우트가 정의되지 않았습니다: ${route}`);
}
notes.push('라우트 10개 정의 확인');

/* 결과 ------------------------------------------------------------------- */
const info = {
  name: 'myoyeon',
  version: '3.0.0-mvp-v3',
  built_at: new Date().toISOString(),
  files_referenced: refs.size,
  scripts_checked: scripts.length,
  cat_assets: faces.length,
  total_bytes: totalBytes,
  notes
};
writeFileSync(join(root, 'build-info.json'), JSON.stringify(info, null, 2) + '\n');

if (problems.length) {
  console.error('✗ 빌드 점검 실패');
  for (const p of problems) console.error('  - ' + p);
  process.exit(1);
}
console.log('✓ 빌드 점검 통과');
for (const n of notes) console.log('  · ' + n);
console.log(`  · 참조 파일 합계 ${(totalBytes / 1024).toFixed(0)}KB`);
