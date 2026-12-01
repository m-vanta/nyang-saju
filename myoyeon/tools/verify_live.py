#!/usr/bin/env python3
"""묘연(妙緣) V3 라이브 검증 — 390×844 모바일 뷰포트에서 실제 배포 URL을 열어
  · 순백 바탕(#FFFFFF)과 새 팔레트, 태극 감응도·일월오봉도·프레임 그래픽
  · 본문 16px · 모든 텍스트 최소 12px (전수 검사)
  · 콘솔 에러 0건 · 404 0건 · 가로 넘침 0
  · 1차 MVP 기능(온보딩 → 인연 지도 → 궤도 → 상세 → 미리보기 → 개봉 → 링크 → 신청)
을 확인하고 verify-v3-*.png 를 남긴다.

사용법:
    python3 tools/verify_live.py [URL]
기본 URL은 https://m-vanta.github.io/myoyeon/ (Pages 가 열리기 전에는
https://m-vanta.github.io/nyang-saju/myoyeon/ 로 실행)
"""
import asyncio
import os
import sys

from playwright.async_api import async_playwright

BASE = sys.argv[1] if len(sys.argv) > 1 else "https://m-vanta.github.io/myoyeon/"
HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(HERE, "verify-v3-")
problems = []


def check(label, ok, detail=""):
    print(("PASS " if ok else "FAIL ") + label + (" — " + str(detail) if detail else ""))
    if not ok:
        problems.append(label)


async def shot(page, name, full=True):
    await page.wait_for_timeout(320)
    await page.screenshot(path=OUT + name + ".png", full_page=full)


FONT_AUDIT = """() => {
  const out = [];
  const walk = (el) => {
    for (const n of el.childNodes) {
      if (n.nodeType === 3 && n.textContent.trim()) {
        const cs = getComputedStyle(el);
        const size = parseFloat(cs.fontSize);
        if (size < 12) out.push({ text: n.textContent.trim().slice(0, 28), size,
          cls: String(el.className.baseVal !== undefined ? el.className.baseVal : el.className), tag: el.tagName });
      } else if (n.nodeType === 1) walk(n);
    }
  };
  walk(document.getElementById('view'));
  return out;
}"""


async def main():
    async with async_playwright() as p:
        browser = await p.chromium.launch()
        ctx = await browser.new_context(
            viewport={"width": 390, "height": 844}, device_scale_factor=2,
            is_mobile=True, has_touch=True, accept_downloads=True,
        )
        page = await ctx.new_page()
        errs, bad = [], []
        page.on("console", lambda m: errs.append("console." + m.type + ": " + m.text) if m.type == "error" else None)
        page.on("pageerror", lambda e: errs.append("pageerror: " + str(e)))
        page.on("requestfailed", lambda r: bad.append("failed: " + r.url))
        page.on("response", lambda r: bad.append(str(r.status) + ": " + r.url) if r.status >= 400 else None)

        await page.goto(BASE, wait_until="networkidle")
        await page.evaluate("() => { try { localStorage.clear(); } catch (e) {} }")
        await page.reload(wait_until="networkidle")
        await page.wait_for_timeout(800)

        # ---------- 디자인 시스템 ----------
        fonts = await page.evaluate("""async () => {
          await document.fonts.ready;
          const want = [['16px Pretendard','Pretendard'],['800 30px Paperlogy','Paperlogy'],
                        ['16px "Myoyeon Serif"','Myoyeon Serif'],['16px "Myoyeon Hanja"','Myoyeon Hanja']];
          return want.map(([f,n]) => [n, document.fonts.check(f)]);
        }""")
        for name, ok in fonts:
            check("폰트 로드 · " + name, ok)
        bg = await page.evaluate("() => getComputedStyle(document.body).backgroundColor")
        check("순백 바탕(#FFFFFF)", bg == "rgb(255, 255, 255)", bg)
        body_fs = await page.evaluate("() => getComputedStyle(document.body).fontSize")
        check("본문 16px", body_fs == "16px", body_fs)
        texture = await page.evaluate("() => getComputedStyle(document.body, '::before').backgroundImage")
        check("한지 텍스처 없음", texture == "none", texture)
        radius = await page.evaluate("() => getComputedStyle(document.querySelector('.btn')).borderRadius")
        check("버튼 직각(0px)", radius == "0px", radius)
        shadow = await page.evaluate("() => getComputedStyle(document.querySelector('.btn')).boxShadow")
        check("그림자 없음", shadow == "none", shadow)

        # ---------- 랜딩 ----------
        check("랜딩 워드마크", await page.locator(".wordmark .ko").count() == 1)
        check("랜딩 태극 감응도", await page.locator(".hero-visual .taeguk").count() == 1)
        check("랜딩 아치 프레임", await page.locator(".hero-visual .arch").count() == 1)
        check("일월오봉도 산·해", await page.locator(".ilwol-band .ilwol").count() == 1)
        check("태극 중앙 텍스트", "조화" in (await page.text_content(".tg-phrase") or ""))
        await shot(page, "01-landing")
        await shot(page, "02-landing-fold", full=False)

        # ---------- 온보딩 ----------
        await page.click('button:has-text("묘연 시작하기")')
        await page.wait_for_timeout(320)
        check("온보딩 1단계", await page.locator("#f-name").count() == 1)
        await page.click("[data-example]")
        await page.wait_for_timeout(280)
        await shot(page, "03-onboarding-1")
        await page.click("[data-next]")
        await page.wait_for_timeout(260)
        check("온보딩 2단계(조건)", await page.locator("#f-area").count() == 1)
        await shot(page, "04-onboarding-2")
        await page.click("[data-next]")
        await page.wait_for_timeout(260)
        check("온보딩 3단계(가치관)", await page.locator("[data-must]").count() == 5)
        for axis in ["contact", "space", "conflict", "money", "affection"]:
            await page.locator(f'[data-seg="val_{axis}"]').nth(1).click()
        picked = await page.evaluate("() => (MY.get().onboard.draft.values || {})")
        check("가치관 선택 반영", len(picked) == 5 and all(v == "b" for v in picked.values()), picked)
        await shot(page, "05-onboarding-3")
        await page.click("[data-submit]")
        await page.wait_for_timeout(800)

        # ---------- CORE 01 ----------
        check("인연 지도 라우트", "#/map" in page.url, page.url)
        body = await page.inner_text("#view")
        for kw in ["팔자 고양이", "오행의 균형", "끌리는 결", "관계의 욕구", "연애 주의점", "필수 조건", "인연 카드"]:
            check("인연 지도 · " + kw, kw in body)
        check("인연 지도 · 태극 감응도", await page.locator(".tegs .taeguk").count() == 1)
        check("인연 카드 · 전통 프레임", await page.locator(".share-card").count() == 1)
        check("임의 점수 없음", ("87%" not in body) and ("궁합 점수" not in body))
        await shot(page, "06-map")
        await shot(page, "07-map-fold", full=False)

        try:
            async with page.expect_download(timeout=15000) as dl:
                await page.click("[data-save-card]")
            d = await dl.value
            check("인연 카드 PNG 저장", await d.path() is not None, d.suggested_filename)
        except Exception as e:
            check("인연 카드 PNG 저장", False, e)

        # ---------- CORE 02 ----------
        await page.click('button:has-text("인연궤도 열기")')
        await page.wait_for_timeout(700)
        nodes = await page.locator("[data-node]").count()
        check("인연궤도 노드", nodes >= 6, nodes)
        legs = await page.inner_text("#view")
        for kw in ["공명", "보완", "탐색", "순위가 아니"]:
            check("궤도 · " + kw, kw in legs)
        check("궤도 · 미니 감응도", await page.locator(".person-row .mtg").count() >= 6)
        await shot(page, "08-orbit")

        # ---------- 인연 상세 ----------
        await page.locator("[data-node]").first.click()
        await page.wait_for_timeout(560)
        check("인연 상세 라우트", "#/person/" in page.url, page.url)
        detail = await page.inner_text("#view")
        for kw in ["끌리는 이유", "조율할 점", "관계 한마디", "오행 조화", "1단계 · 조건", "2단계 · 가치관", "3단계 · 사주", "냥도사 해설"]:
            check("인연 상세 · " + kw, kw in detail)
        check("인연 상세 · 나×상대", await page.locator(".split .port").count() == 2)
        check("인연 상세 · 태극 감응도", await page.locator(".tegs .taeguk").count() == 1)
        check("오행 조화 5원", await page.locator(".ering").count() == 1)
        await shot(page, "09-person")
        await shot(page, "10-person-fold", full=False)

        # ---------- CORE 03 ----------
        await page.click('button:has-text("우리의 연애 미리보기")')
        await page.wait_for_timeout(560)
        check("미리보기 배너 일월오봉도", await page.locator(".banner .ilwol").count() == 1)
        tabs = await page.locator("[data-tab]").count()
        check("연애 미리보기 7상황", tabs == 7, tabs)
        seen = []
        for i in range(tabs):
            await page.locator("[data-tab]").nth(i).click()
            await page.wait_for_timeout(260)
            t = await page.inner_text("#view")
            seen.append(("냥도사 해설" in t) and ("확인할 질문" in t) and ("조율할 점" in t) and ("우리의 응답" in t))
        check("7상황 모두 응답·해설·조율·질문", all(seen), seen)
        await shot(page, "11-preview")
        await shot(page, "12-preview-fold", full=False)

        await page.locator("[data-pay]").first.click()
        await page.wait_for_timeout(420)
        modal = await page.inner_text("#modal-root")
        check("결제 준비 중 안내(실결제 OFF)", "결제 준비 중" in modal and "1,900원" in modal)
        await page.screenshot(path=OUT + "13-pay-sheet.png")
        await page.click("[data-preview2]")
        await page.wait_for_timeout(520)
        check("심층 미리보기 열림", "미리보기로 열린 심층 해설" in await page.inner_text("#view"))

        # ---------- CORE 04 ----------
        await page.click('button:has-text("인연 개봉 카드로 대화 시작")')
        await page.wait_for_timeout(560)
        check("인연 개봉 카드 3종", await page.locator("[data-submit]").count() == 3)
        check("감응도 연결선", await page.locator(".conn").count() == 1)
        await shot(page, "14-cards")
        await page.fill('[data-input="gleam"]', "늦은 오후에 동네를 걷고, 조용한 카페에서 오래 이야기하는 데이트요.")
        await page.click('[data-submit="gleam"]')
        await page.wait_for_timeout(700)
        opened = await page.inner_text("#view")
        check("카드 개봉 · 상대 답변", "님의 답변" in opened)
        check("카드 개봉 · 냥도사 요약", "공통점" in opened and "다음에 물어볼 질문" in opened)
        check("연결선 진행", "1 / 3" in opened)
        await shot(page, "15-cards-open")

        # ---------- 링크 궁합 ----------
        await page.evaluate("() => { location.hash = '#/link'; }")
        await page.wait_for_timeout(460)
        await shot(page, "16-link-form")
        await page.fill("#f-you-name", "지후")
        await page.select_option('[data-f="you-y"]', "1992")
        await page.select_option('[data-f="you-m"]', "3")
        await page.select_option('[data-f="you-d"]', "8")
        await page.click("[data-run]")
        await page.wait_for_timeout(600)
        link = await page.inner_text("#view")
        check("링크 궁합 결과", "두 사람의 결" in link and "냥도사 해설" in link)
        check("링크 궁합 · 감응도", await page.locator(".tegs .taeguk").count() == 1)
        await shot(page, "17-link-result")
        await page.click("[data-make]")
        await page.wait_for_timeout(420)
        code = await page.evaluate("() => MY.get().link.code")
        check("익명 코드 생성", bool(code), code)
        check("URL에 생년월일 없음", ("1992" not in page.url) and ("birth" not in page.url), page.url)
        await page.evaluate(f"() => {{ location.hash = '#/u/{code}'; }}")
        await page.wait_for_timeout(420)
        check("초대 링크 열림", "초대받은 인연 궤도" in await page.inner_text("#view"))
        await page.screenshot(path=OUT + "18-invite.png")

        # ---------- 참여 신청 ----------
        await page.evaluate("() => { location.hash = '#/apply'; }")
        await page.wait_for_timeout(420)
        await shot(page, "19-apply-form")
        await page.fill("#a-contact", "kakao: myoyeon_test")
        await page.click('[data-seg="gender"][data-val="여성"]')
        await page.click('[data-seg="purpose"][data-val="진지한 연애"]')
        await page.check("#a-age")
        await page.check("#a-privacy")
        await page.click("[data-apply]")
        await page.wait_for_timeout(520)
        done = await page.inner_text("#view")
        check("참여 신청 완료", "신청이" in done and "접수번호" in done)
        await shot(page, "20-apply-done")

        # ---------- 폰트 전수 검사 (모든 화면) ----------
        routes = ["home", "map", "orbit", "person", "preview", "cards", "link", "apply", "onboard"]
        person = await page.evaluate("() => MY.get().ui.person")
        all_small = []
        for route in routes:
            target = route + ("/" + person if route in ("person", "preview", "cards") and person else "")
            await page.evaluate(f"() => {{ location.hash = '#/{target}'; }}")
            await page.wait_for_timeout(300)
            small = await page.evaluate(FONT_AUDIT)
            if small:
                all_small.extend([dict(s, route=route) for s in small])
        check("12px 미만 텍스트 0건", len(all_small) == 0, all_small[:6])

        # ---------- 넘침 ----------
        for w in (390, 360):
            await page.set_viewport_size({"width": w, "height": 844})
            for route in ["home", "map", "orbit", "person", "preview", "cards", "link", "apply"]:
                await page.evaluate(f"() => {{ location.hash = '#/{route}'; }}")
                await page.wait_for_timeout(240)
                size = await page.evaluate("() => ({sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth})")
                check(f"{w}px 넘침 없음 · {route}", size["sw"] <= size["cw"], size)

        check("콘솔 에러 0건", len(errs) == 0, errs[:4])
        check("실패/404 리소스 0건", len(bad) == 0, bad[:4])
        await browser.close()

    print("\n" + ("모두 통과" if not problems else f"{len(problems)}건 실패: " + ", ".join(problems)))
    sys.exit(0 if not problems else 1)


asyncio.run(main())
