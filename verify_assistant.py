"""Focused check: assistant answer + documents explain, full-page shots."""
import asyncio
from pathlib import Path
from playwright.async_api import async_playwright

BASE = "http://localhost:5173"
OUT = Path("/home/user/screenshots")

async def main():
    async with async_playwright() as p:
        browser = await p.chromium.launch()
        page = await browser.new_page(viewport={"width": 1440, "height": 900})
        errs = []
        page.on("pageerror", lambda e: errs.append(str(e)))

        # login as elder demo (Nepali) then switch to EN
        await page.goto(BASE + "/auth", wait_until="networkidle")
        await page.click("text=ElderCare demo")
        await page.click("button[type=submit]")
        await page.wait_for_url("**/dashboard", timeout=15000)

        # assistant (this user's language is Nepali — expect Nepali answer)
        await page.goto(BASE + "/assistant", wait_until="networkidle")
        await page.locator("input.input").first.fill("What does high blood pressure mean?")
        await page.keyboard.press("Enter")
        await page.wait_for_selector("text=उच्च रक्तचाप", timeout=15000)
        await page.wait_for_timeout(600)
        await page.screenshot(path=str(OUT / "07-assistant.png"), full_page=True)
        print("assistant answer rendered (Nepali)")

        # check sources rendered
        srcs = await page.locator("a:has-text('WHO')").count()
        print("source links:", srcs)
        bubbles = await page.locator("div.rounded-2xl.px-5.py-4").count()
        print("message bubbles:", bubbles)

        print("pageerrors:", errs or "none")
        await browser.close()

asyncio.run(main())
