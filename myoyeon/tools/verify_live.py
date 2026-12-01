#!/usr/bin/env python3
"""묘연(妙緣) 라이브 검증 — 390×844 모바일 뷰포트에서 실제 배포 URL을 열어
콘솔 에러 0건 · 404 0건 · 폰트 로드 · 핵심 화면 동작을 확인하고 verify-v2-*.png 를 남긴다.

사용법:
    python3 tools/verify_live.py [URL]
기본 URL은 https://m-vanta.github.io/myoyeon/
"""
import asyncio
import os
import sys

from playwright.async_api import async_playwright

BASE = sys.argv[1] if len(sys.argv) > 1 else "https://m-vanta.github.io/myoyeon/"
HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(HERE, "verify-v2-")
problems = []


def check(label, ok, detail=""):
    print(("PASS " if ok else "FAIL ") + label + (" — " + str(detail) if detail else ""))
    if not ok:
        problems.append(label)


async def shot(page, name, full=True):
    await page.wait_for_timeout(320)
    await page.add_style_tag(content=".tabbar{display:none!important} #toast{display:none!important}")
    await page.screenshot(path=OUT + name + ".png", full_page=full)
    await page.evaluate("() => { const t=document.querySelector('.tabbar'); if(t) t.style.display=''; }")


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
        await page.wait_for_timeout(700)

        # 폰트 · 컬러 토큰
        fonts = await page.evaluate("""async () => {
          await document.fonts.ready;
          const want = [['16px Pretendard','Pretendard'],['700 20px Paperlogy','Paperlogy'],
                        ['16px "Myoyeon Serif"','Myoyeon Serif'],['16px "Myoyeon Hanja"','Myoyeon Hanja']];
          return want.map(([f,n]) => [n, document.fonts.check(f)]);
        }""")
        for name, ok in fonts:
            check("폰트 로드 · " + name, ok)
        paper = await page.evaluate("() => getComputedStyle(document.body).backgroundColor")
        check("한지 바탕색 적용", paper == "rgb(243, 237, 226)", paper)
        radius = await page.evaluate("() => getComputedStyle(document.querySelector('.btn')).borderRadius")
        check("버튼 직각(0px)", radius == "0px", radius)

        # 랜딩
        check("랜딩 렌더", await page.locator(".display").count() == 1)
        check("슬릿 그래픽", await page.locator(".slit svg").count() == 1)
        check("낙관 인장", await page.locator(".stamp").count() >= 1)
        await shot(page, "01-landing")

        # 온보딩 3단계
        await page.click('button:has-text("나의 인연 지도 만들기")')
        await page.wait_for_timeout(300)
        check("온보딩 1단계", await page.locator("#f-name").count() == 1)
        await page.click("[data-example]")
        await page.wait_for_timeout(250)
        await shot(page, "02-onboarding-1")
        await page.click("[data-next]")
        await page.wait_for_timeout(250)
        check("온보딩 2단계(조건)", await page.locator("#f-area").count() == 1)
        await shot(page, "03-onboarding-2")
        await page.click("[data-next]")
        await page.wait_for_timeout(250)
        check("온보딩 3단계(가치관)", await page.locator("[data-must]").count() == 5)
        for axis in ["contact", "space", "conflict", "money", "affection"]:
            await page.locator(f'[data-seg="val_{axis}"]').nth(1).click()
        picked = await page.evaluate("() => (MY.get().onboard.draft.values || {})")
        check("가치관 선택 반영", len(picked) == 5 and all(v == "b" for v in picked.values()), picked)
        await shot(page, "04-onboarding-3")
        await page.click("[data-submit]")
        await page.wait_for_timeout(700)

        # CORE 01
        check("인연 지도 라우트", "#/map" in page.url, page.url)
        body = await page.inner_text("#view")
        for kw in ["팔자 고양이", "오행의 균형", "끌림의 유형", "관계의 욕구", "연애 주의점", "필수 조건", "인연 카드"]:
            check("인연 지도 · " + kw, kw in body)
        check("임의 점수 없음", ("92점" not in body) and ("궁합 점수" not in body))
        await shot(page, "05-map")

        # PNG 카드 다운로드
        try:
            async with page.expect_download(timeout=8000) as dl:
                await page.click("[data-save-card]")
            d = await dl.value
            check("인연 카드 PNG 저장", await d.path() is not None, d.suggested_filename)
        except Exception as e:
            check("인연 카드 PNG 저장", False, e)

        # CORE 02
        await page.click('button:has-text("인연궤도 열기")')
        await page.wait_for_timeout(600)
        nodes = await page.locator("[data-node]").count()
        check("인연궤도 노드", nodes >= 6, nodes)
        legs = await page.inner_text("#view")
        for kw in ["공명", "보완", "탐색", "순위가 아니"]:
            check("궤도 · " + kw, kw in legs)
        await shot(page, "06-orbit")

        # 인연 상세
        await page.locator("[data-node]").first.click()
        await page.wait_for_timeout(500)
        check("인연 상세 라우트", "#/person/" in page.url, page.url)
        detail = await page.inner_text("#view")
        for kw in ["1단계 · 조건", "2단계 · 가치관", "3단계 · 사주", "냥도사 해설"]:
            check("인연 상세 · " + kw, kw in detail)
        await shot(page, "07-person")

        # CORE 03
        await page.click('button:has-text("우리의 연애 미리보기")')
        await page.wait_for_timeout(500)
        tabs = await page.locator("[data-tab]").count()
        check("연애 미리보기 7상황", tabs == 7, tabs)
        seen = []
        for i in range(tabs):
            await page.locator("[data-tab]").nth(i).click()
            await page.wait_for_timeout(260)
            t = await page.inner_text("#view")
            seen.append(("냥도사 해설" in t) and ("확인할 질문" in t) and ("조율 방법" in t))
        check("7상황 모두 해설·조율·질문", all(seen), seen)
        await shot(page, "08-preview")

        await page.locator("[data-tab]").nth(3).click()
        await page.wait_for_timeout(300)
        busy = await page.inner_text("#view")
        for kw in ["나의 응답", "상대의 응답", "어긋날 수 있는 지점", "냥도사 해설", "조율 방법", "확인할 질문"]:
            check("바쁜 일상 · " + kw, kw in busy)
        await shot(page, "09-preview-busy")

        # 심층 잠금 → 결제 준비 중 → 미리보기
        await page.locator("[data-pay]").first.click()
        await page.wait_for_timeout(400)
        modal = await page.inner_text("#modal-root")
        check("결제 준비 중 안내", "결제 준비 중" in modal and "1,900원" in modal)
        await page.screenshot(path=OUT + "10-pay-sheet.png")
        await page.click("[data-preview2]")
        await page.wait_for_timeout(500)
        check("심층 미리보기 열림", "미리보기로 열린 심층 해설" in await page.inner_text("#view"))
        await shot(page, "11-depth-preview", full=False)

        # CORE 04
        await page.click('button:has-text("인연 개봉 카드로 대화 시작")')
        await page.wait_for_timeout(500)
        check("인연 개봉 카드 3종", await page.locator("[data-submit]").count() == 3)
        await shot(page, "12-cards")
        await page.fill('[data-input="gleam"]', "늦은 오후에 동네를 걷고, 조용한 카페에서 오래 이야기하는 데이트요.")
        await page.click('[data-submit="gleam"]')
        await page.wait_for_timeout(600)
        opened = await page.inner_text("#view")
        check("카드 개봉 · 상대 답변", "님의 답변" in opened)
        check("카드 개봉 · 냥도사 요약", "공통점" in opened and "다음에 물어볼 질문" in opened)
        await shot(page, "13-cards-open")

        # 링크 궁합
        await page.evaluate("() => { location.hash = '#/link'; }")
        await page.wait_for_timeout(400)
        await shot(page, "14-link-form")
        await page.fill("#f-you-name", "지후")
        await page.select_option('[data-f="you-y"]', "1992")
        await page.select_option('[data-f="you-m"]', "3")
        await page.select_option('[data-f="you-d"]', "8")
        await page.click("[data-run]")
        await page.wait_for_timeout(500)
        link = await page.inner_text("#view")
        check("링크 궁합 결과", "두 사람의 결" in link and "냥도사 해설" in link)
        await shot(page, "15-link-result")
        await page.click("[data-make]")
        await page.wait_for_timeout(400)
        code = await page.evaluate("() => MY.get().link.code")
        check("익명 코드 생성", bool(code), code)
        check("URL에 생년월일 없음", ("1992" not in page.url) and ("birth" not in page.url), page.url)
        await shot(page, "16-link-code")
        await page.evaluate(f"() => {{ location.hash = '#/u/{code}'; }}")
        await page.wait_for_timeout(400)
        check("초대 링크 열림", "초대받은 인연 궤도" in await page.inner_text("#view"))
        await page.screenshot(path=OUT + "17-invite.png")

        # 참여 신청
        await page.evaluate("() => { location.hash = '#/apply'; }")
        await page.wait_for_timeout(400)
        await shot(page, "18-apply-form")
        await page.fill("#a-contact", "kakao: myoyeon_test")
        await page.click('[data-seg="gender"][data-val="여성"]')
        await page.click('[data-seg="purpose"][data-val="진지한 연애"]')
        await page.check("#a-age")
        await page.check("#a-privacy")
        await page.click("[data-apply]")
        await page.wait_for_timeout(500)
        done = await page.inner_text("#view")
        check("참여 신청 완료", "신청이 접수됐어요" in done and "접수번호" in done)
        await shot(page, "19-apply-done")

        # 가로 넘침 검사 (390 / 360)
        for w in (390, 360):
            await page.set_viewport_size({"width": w, "height": 844})
            routes = ["home", "map", "orbit", "preview/" + (await page.evaluate("() => MY.get().ui.person")),
                      "cards/" + (await page.evaluate("() => MY.get().ui.person")), "link", "apply"]
            for route in routes:
                await page.evaluate(f"() => {{ location.hash = '#/{route}'; }}")
                await page.wait_for_timeout(220)
                size = await page.evaluate("() => ({sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth})")
                check(f"{w}px 넘침 없음 · {route.split('/')[0]}", size["sw"] <= size["cw"], size)

        check("콘솔 에러 0건", len(errs) == 0, errs[:4])
        check("실패/404 리소스 0건", len(bad) == 0, bad[:4])

        await browser.close()

    print("\n" + ("모두 통과" if not problems else f"{len(problems)}건 실패: " + ", ".join(problems)))
    sys.exit(0 if not problems else 1)


asyncio.run(main())
