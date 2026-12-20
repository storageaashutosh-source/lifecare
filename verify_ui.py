"""Headless UI verification: load pages, collect console errors, screenshot."""
import asyncio
from pathlib import Path
from playwright.async_api import async_playwright

BASE = "http://localhost:5173"
OUT = Path("/home/user/screenshots")
OUT.mkdir(exist_ok=True)

errors = []

async def main():
    async with async_playwright() as p:
        browser = await p.chromium.launch()
        page = await browser.new_page(viewport={"width": 1440, "height": 900})
        page.on("console", lambda m: errors.append(f"[{m.type}] {m.text}") if m.type == "error" else None)
        page.on("pageerror", lambda e: errors.append(f"[pageerror] {e}"))

        # 1. Landing
        await page.goto(BASE + "/", wait_until="networkidle")
        await page.screenshot(path=str(OUT / "01-landing.png"), full_page=False)
        print("landing title:", await page.title())

        # 2. Auth + demo login
        await page.goto(BASE + "/auth", wait_until="networkidle")
        await page.screenshot(path=str(OUT / "02-auth.png"))
        await page.click("text=ElderCare demo")
        await page.click("button[type=submit]")
        await page.wait_for_url("**/dashboard", timeout=15000)
        await page.wait_for_load_state("networkidle")
        await page.wait_for_timeout(1200)
        await page.screenshot(path=str(OUT / "03-dashboard.png"))
        print("dashboard reached")

        # 3. YouthCare (myths tab)
        await page.goto(BASE + "/youth", wait_until="networkidle")
        await page.screenshot(path=str(OUT / "04-youthcare.png"))

        # 4. ElderCare
        await page.goto(BASE + "/elder", wait_until="networkidle")
        await page.screenshot(path=str(OUT / "05-eldercare.png"))

        # 5. ConditionCare
        await page.goto(BASE + "/condition", wait_until="networkidle")
        await page.screenshot(path=str(OUT / "06-conditioncare.png"))

        # 6. Assistant — send a question (language-agnostic input)
        await page.goto(BASE + "/assistant", wait_until="networkidle")
        await page.locator("input.input").first.fill("What does high blood pressure mean?")
        await page.keyboard.press("Enter")
        await page.wait_for_timeout(1500)
        await page.screenshot(path=str(OUT / "07-assistant.png"))

        # 7. Documents — switch to English first (elder demo defaults to Nepali)
        await page.locator("button[aria-label='Switch language to en']").click()
        await page.goto(BASE + "/documents", wait_until="networkidle")
        await page.locator("button[aria-label='Switch language to en']").click()
        await page.wait_for_timeout(300)
        await page.click("text=SAMPLE – Routine Blood Test Report")
        await page.wait_for_timeout(800)
        await page.click("text=Explain simply")
        await page.wait_for_timeout(1500)
        await page.screenshot(path=str(OUT / "08-documents.png"), full_page=False)

        # 8. Directory
        await page.goto(BASE + "/directory", wait_until="networkidle")
        await page.screenshot(path=str(OUT / "09-directory.png"))

        # 9. Profile
        await page.goto(BASE + "/profile", wait_until="networkidle")
        await page.screenshot(path=str(OUT / "10-profile.png"))

        # 10. Mobile viewport landing
        mob = await browser.new_page(viewport={"width": 390, "height": 844})
        await mob.goto(BASE + "/", wait_until="networkidle")
        await mob.screenshot(path=str(OUT / "11-landing-mobile.png"))

        await browser.close()

    if errors:
        print("\nCONSOLE/PAGE ERRORS:")
        for e in errors:
            print(" ", e)
    else:
        print("\nNO CONSOLE ERRORS")

asyncio.run(main())
